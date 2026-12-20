import type { Database as SqlJsDatabase, SqlJsStatic } from 'sql.js';
import { getDatabaseSchema } from '../data/schemas';
import { DatabaseId } from '../types/sql';
import { hashSqlContent } from './referenceResultCache';

export const SNAPSHOT_IDB_DATABASE_NAME = 'queryforge_sqlite_snapshots_v1';
export const SNAPSHOT_IDB_STORE_NAME = 'baseline_snapshots';
export const SNAPSHOT_IDB_SCHEMA_VERSION = 1;
export const SNAPSHOT_FORMAT_VERSION = 'sqlite-snapshot-v1';
export const SNAPSHOT_SCHEMA_CATALOG_VERSION = 'schema-catalog-v1';

export const DEFAULT_SNAPSHOT_MAX_ENTRIES = 32;
export const DEFAULT_SNAPSHOT_MAX_TOTAL_BYTES = 32 * 1024 * 1024; // 32 MB
export const DEFAULT_SNAPSHOT_MAX_CUSTOM_SQL_LENGTH = 256 * 1024; // 256 KB
export const DEFAULT_SNAPSHOT_IDB_TIMEOUT_MS = 1200;

export type SnapshotDatasetVariant = 'primary' | 'alt' | 'custom';
export type CustomSqlSnapshotPolicy = 'fingerprint' | 'bypass';

export interface SnapshotCacheConfig {
  maxEntries: number;
  maxTotalBytes: number;
  maxCustomSqlLength: number;
  customSqlPolicy: CustomSqlSnapshotPolicy;
  idbTimeoutMs: number;
  enableL1MemoryCache: boolean;
  enableIndexedDbCache: boolean;
  schemaVersion: string;
  snapshotFormatVersion: string;
}

export interface SnapshotCacheStats {
  l1Size: number;
  l1TotalBytes: number;
  l1Hits: number;
  idbHits: number;
  misses: number;
  seedExecutions: number;
  snapshotImports: number;
  idbWrites: number;
  idbWriteFailures: number;
  idbReadFailures: number;
  corruptedEvictions: number;
  evictions: number;
  bypasses: number;
}

export interface SnapshotCacheKeyParams {
  databaseId: DatabaseId;
  useAltDataset: boolean;
  customInitSql?: string;
  seedSqlOverride?: string;
  schemaVersion?: string;
  snapshotFormatVersion?: string;
  sqliteVersion?: string;
  customSqlPolicy?: CustomSqlSnapshotPolicy;
  maxCustomSqlLength?: number;
}

export interface SnapshotCacheKeyInfo {
  key: string;
  databaseId: DatabaseId;
  variant: SnapshotDatasetVariant;
  seedHash: string;
  effectiveSeedSql: string;
  schemaVersion: string;
  snapshotFormatVersion: string;
  sqliteVersion: string;
}

export interface PersistedSnapshotRecord {
  key: string;
  databaseId: DatabaseId;
  variant: SnapshotDatasetVariant;
  seedHash: string;
  schemaVersion: string;
  snapshotFormatVersion: string;
  sqliteVersion: string;
  byteLength: number;
  byteChecksum: string;
  createdAt: number;
  lastAccessedAt: number;
  snapshotBytes: Uint8Array;
}

const SQLITE3_MAGIC_HEADER = [
  0x53, 0x51, 0x4c, 0x69, 0x74, 0x65, 0x20, 0x66, 0x6f, 0x72, 0x6d, 0x61, 0x74,
  0x20, 0x33, 0x00,
];

/**
 * Computes a deterministic 64-bit dual-FNV-1a checksum of a binary buffer.
 */
export function hashBinaryBytes(bytes: Uint8Array): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    const b = bytes[i];
    h1 ^= b;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= b ^ (i & 0xff);
    h2 = Math.imul(h2, 0x811c9dc5);
  }
  const u1 = (h1 >>> 0).toString(36);
  const u2 = (h2 >>> 0).toString(36);
  return `${len}:${u1}:${u2}`;
}

/**
 * Checks whether a binary buffer has a valid SQLite 3 file header and page alignment.
 */
export function hasValidSqliteHeader(bytes: unknown): bytes is Uint8Array {
  if (!(bytes instanceof Uint8Array)) {
    return false;
  }
  if (bytes.byteLength < 512 || bytes.byteLength % 512 !== 0) {
    return false;
  }
  for (let i = 0; i < SQLITE3_MAGIC_HEADER.length; i++) {
    if (bytes[i] !== SQLITE3_MAGIC_HEADER[i]) {
      return false;
    }
  }
  return true;
}

/**
 * Normalizes binary data retrieved from IndexedDB (Uint8Array, ArrayBuffer, or ArrayBufferView)
 * into an isolated Uint8Array copy.
 */
function normalizeSnapshotBytes(raw: unknown): Uint8Array | null {
  if (raw instanceof Uint8Array) {
    return raw.slice();
  }
  if (raw instanceof ArrayBuffer) {
    return new Uint8Array(raw.slice(0));
  }
  if (ArrayBuffer.isView(raw)) {
    return new Uint8Array(
      raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)
    );
  }
  return null;
}

/**
 * Resolves the initialization SQL and dataset variant for a database configuration.
 */
export function resolveSnapshotSeedSql(
  databaseId: DatabaseId,
  useAltDataset: boolean,
  customInitSql?: string,
  seedSqlOverride?: string
): { sql: string; variant: SnapshotDatasetVariant } | null {
  if (customInitSql !== undefined) {
    return {
      sql: customInitSql,
      variant: 'custom',
    };
  }

  if (seedSqlOverride !== undefined) {
    return {
      sql: seedSqlOverride,
      variant: useAltDataset ? 'alt' : 'primary',
    };
  }

  try {
    const schema = getDatabaseSchema(databaseId);
    if (!schema) {
      return null;
    }
    const useAlt = Boolean(useAltDataset && schema.altInitSql);
    const sqlToRun = useAlt ? schema.altInitSql! : schema.initSql;
    return {
      sql: sqlToRun ?? '',
      variant: useAltDataset ? 'alt' : 'primary',
    };
  } catch {
    return null;
  }
}

/**
 * Builds a deterministic, versioned cache identity for a SQLite baseline snapshot.
 * Standard ('primary') and alternate ('alt') datasets are strictly isolated by variant
 * and by their respective initialization SQL fingerprints.
 */
export function buildSnapshotCacheKey(
  params: SnapshotCacheKeyParams
): SnapshotCacheKeyInfo | null {
  const customPolicy = params.customSqlPolicy ?? 'fingerprint';
  const maxCustomLen =
    params.maxCustomSqlLength ?? DEFAULT_SNAPSHOT_MAX_CUSTOM_SQL_LENGTH;

  if (params.customInitSql !== undefined) {
    if (
      customPolicy === 'bypass' ||
      params.customInitSql.length > maxCustomLen
    ) {
      return null;
    }
  }

  const resolved = resolveSnapshotSeedSql(
    params.databaseId,
    params.useAltDataset,
    params.customInitSql,
    params.seedSqlOverride
  );
  if (!resolved) {
    return null;
  }

  const effectiveSeedSql = resolved.sql;
  if (!effectiveSeedSql.trim()) {
    return null;
  }

  // SQLite binary export (db.export()) only serializes the 'main' database schema,
  // not TEMP tables/views or ATTACHed databases. Bypass snapshot caching if present.
  if (/\bCREATE\s+(?:TEMP|TEMPORARY)\b|\bATTACH\s+DATABASE\b/i.test(effectiveSeedSql)) {
    return null;
  }

  const variant: SnapshotDatasetVariant =
    params.customInitSql !== undefined
      ? 'custom'
      : params.useAltDataset
      ? 'alt'
      : 'primary';

  const snapshotFormatVersion =
    (params.snapshotFormatVersion || SNAPSHOT_FORMAT_VERSION).trim() ||
    SNAPSHOT_FORMAT_VERSION;
  const schemaVersion =
    (params.schemaVersion || SNAPSHOT_SCHEMA_CATALOG_VERSION).trim() ||
    SNAPSHOT_SCHEMA_CATALOG_VERSION;
  const sqliteVersion = (params.sqliteVersion || '3.x').trim() || '3.x';
  const seedHash = hashSqlContent(effectiveSeedSql);

  const key = [
    `fmt=${snapshotFormatVersion}`,
    `schema=${schemaVersion}`,
    `sqlite=${sqliteVersion}`,
    `db=${params.databaseId}`,
    `ds=${variant}`,
    `seed=${seedHash}`,
  ].join('|');

  return {
    key,
    databaseId: params.databaseId,
    variant,
    seedHash,
    effectiveSeedSql,
    schemaVersion,
    snapshotFormatVersion,
    sqliteVersion,
  };
}

/**
 * Validates that a candidate SQLite binary snapshot can be safely imported into sql.js
 * and passes SQLite quick_check and schema sanity checks.
 */
function importAndValidateSnapshotDatabase(
  SQL: SqlJsStatic,
  snapshotBytes: Uint8Array,
  expectNonEmptySchema: boolean
): SqlJsDatabase | null {
  if (!hasValidSqliteHeader(snapshotBytes)) {
    return null;
  }

  let db: SqlJsDatabase | null = null;
  try {
    db = new SQL.Database(snapshotBytes.slice());
    const quickCheck = db.exec('PRAGMA quick_check;');
    const status =
      quickCheck.length > 0 &&
      quickCheck[0].values.length > 0 &&
      quickCheck[0].values[0].length > 0
        ? String(quickCheck[0].values[0][0]).toLowerCase()
        : '';
    if (status !== 'ok') {
      db.close();
      return null;
    }

    const masterRes = db.exec(
      "SELECT count(*) FROM sqlite_master WHERE type IN ('table', 'view');"
    );
    const objectCount =
      masterRes.length > 0 &&
      masterRes[0].values.length > 0 &&
      masterRes[0].values[0].length > 0
        ? Number(masterRes[0].values[0][0])
        : 0;

    if (expectNonEmptySchema && (!Number.isFinite(objectCount) || objectCount < 1)) {
      db.close();
      return null;
    }

    return db;
  } catch {
    if (db) {
      try {
        db.close();
      } catch {
        // ignore close error on corrupt db
      }
    }
    return null;
  }
}

/**
 * Validates a persisted IndexedDB record against the expected key metadata and binary checksum.
 */
function validatePersistedRecordMetadata(
  record: unknown,
  expected: SnapshotCacheKeyInfo
): Uint8Array | null {
  if (!record || typeof record !== 'object') {
    return null;
  }
  const rec = record as Partial<PersistedSnapshotRecord>;
  if (
    rec.key !== expected.key ||
    rec.databaseId !== expected.databaseId ||
    rec.variant !== expected.variant ||
    rec.seedHash !== expected.seedHash ||
    rec.schemaVersion !== expected.schemaVersion ||
    rec.snapshotFormatVersion !== expected.snapshotFormatVersion ||
    rec.sqliteVersion !== expected.sqliteVersion
  ) {
    return null;
  }

  const bytes = normalizeSnapshotBytes(rec.snapshotBytes);
  if (!bytes || !hasValidSqliteHeader(bytes)) {
    return null;
  }

  if (
    typeof rec.byteLength !== 'number' ||
    rec.byteLength !== bytes.byteLength
  ) {
    return null;
  }

  if (
    typeof rec.byteChecksum !== 'string' ||
    rec.byteChecksum !== hashBinaryBytes(bytes)
  ) {
    return null;
  }

  return bytes;
}

function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  timeoutMessage = 'SNAPSHOT_IDB_TIMEOUT'
): Promise<T> {
  if (timeoutMs <= 0 || !Number.isFinite(timeoutMs)) {
    return promise;
  }
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(timeoutMessage));
    }, timeoutMs);

    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

let customIdbFactoryOverride: IDBFactory | null | undefined = undefined;
let seedSqlOverrideMap = new Map<string, string>();

/**
 * Allows tests to override the IndexedDB factory (or simulate IndexedDB unavailability by passing null).
 * Pass `undefined` to restore default `globalThis.indexedDB` resolution.
 */
export function setIndexedDbFactoryForTesting(
  factory: IDBFactory | null | undefined
): void {
  customIdbFactoryOverride = factory;
}

/**
 * Allows tests to override the seed SQL for a specific databaseId + variant ('primary' | 'alt')
 * to test seed SQL change invalidation without mutating static schema constants.
 */
export function setSeedSqlOverrideForTesting(
  databaseId: DatabaseId,
  useAltDataset: boolean,
  sqlOverride: string | undefined
): void {
  const mapKey = `${databaseId}:${useAltDataset ? 'alt' : 'primary'}`;
  if (sqlOverride === undefined) {
    seedSqlOverrideMap.delete(mapKey);
  } else {
    seedSqlOverrideMap.set(mapKey, sqlOverride);
  }
}

export function clearSeedSqlOverridesForTesting(): void {
  seedSqlOverrideMap.clear();
}

export function getSeedSqlOverrideForTesting(
  databaseId: DatabaseId,
  useAltDataset: boolean
): string | undefined {
  return seedSqlOverrideMap.get(
    `${databaseId}:${useAltDataset ? 'alt' : 'primary'}`
  );
}

/**
 * Queries SQLite version once using a minimal throwaway in-memory database.
 */
export function detectSqliteVersionFromSqlJs(SQL: SqlJsStatic): string {
  let db: SqlJsDatabase | null = null;
  try {
    db = new SQL.Database();
    const verRes = db.exec('SELECT sqlite_version();');
    if (verRes.length > 0 && verRes[0].values.length > 0) {
      const v = String(verRes[0].values[0][0]).trim();
      if (v) return v;
    }
  } catch {
    // ignore
  } finally {
    if (db) {
      try {
        db.close();
      } catch {
        // ignore
      }
    }
  }
  return '3.x';
}

function resolveIndexedDbFactory(): IDBFactory | null {
  if (customIdbFactoryOverride !== undefined) {
    return customIdbFactoryOverride;
  }
  try {
    if (
      typeof globalThis !== 'undefined' &&
      'indexedDB' in globalThis &&
      globalThis.indexedDB
    ) {
      return globalThis.indexedDB;
    }
  } catch {
    // Accessing globalThis.indexedDB can throw SecurityError in restricted contexts
  }
  return null;
}

function openSnapshotIndexedDb(
  idbFactory: IDBFactory
): Promise<IDBDatabase> {
  return new Promise<IDBDatabase>((resolve, reject) => {
    let request: IDBOpenDBRequest;
    try {
      request = idbFactory.open(
        SNAPSHOT_IDB_DATABASE_NAME,
        SNAPSHOT_IDB_SCHEMA_VERSION
      );
    } catch (err) {
      reject(err instanceof Error ? err : new Error(String(err)));
      return;
    }

    request.onupgradeneeded = () => {
      try {
        const db = request.result;
        if (!db.objectStoreNames.contains(SNAPSHOT_IDB_STORE_NAME)) {
          db.createObjectStore(SNAPSHOT_IDB_STORE_NAME, { keyPath: 'key' });
        }
      } catch (err) {
        reject(err instanceof Error ? err : new Error(String(err)));
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      if (!db) {
        reject(new Error('IndexedDB open returned empty database result.'));
        return;
      }
      resolve(db);
    };

    request.onerror = () => {
      reject(
        request.error || new Error('Failed to open SQLite snapshot IndexedDB.')
      );
    };

    request.onblocked = () => {
      reject(new Error('SQLite snapshot IndexedDB open was blocked.'));
    };
  });
}

function readRecordFromIndexedDb(
  idbFactory: IDBFactory,
  key: string
): Promise<unknown> {
  return new Promise<unknown>((resolve, reject) => {
    openSnapshotIndexedDb(idbFactory)
      .then((db) => {
        let settled = false;
        const closeDb = () => {
          try {
            db.close();
          } catch {
            // ignore
          }
        };

        try {
          const tx = db.transaction([SNAPSHOT_IDB_STORE_NAME], 'readonly');
          const store = tx.objectStore(SNAPSHOT_IDB_STORE_NAME);
          const getReq = store.get(key);

          getReq.onsuccess = () => {
            if (!settled) {
              settled = true;
              const res = getReq.result;
              closeDb();
              resolve(res);
            }
          };

          getReq.onerror = () => {
            if (!settled) {
              settled = true;
              const err =
                getReq.error || new Error('IndexedDB get request failed.');
              closeDb();
              reject(err);
            }
          };

          tx.onabort = () => {
            if (!settled) {
              settled = true;
              const err =
                tx.error || new Error('IndexedDB readonly transaction aborted.');
              closeDb();
              reject(err);
            }
          };

          tx.onerror = () => {
            if (!settled) {
              settled = true;
              const err =
                tx.error || new Error('IndexedDB readonly transaction failed.');
              closeDb();
              reject(err);
            }
          };
        } catch (err) {
          closeDb();
          reject(err instanceof Error ? err : new Error(String(err)));
        }
      })
      .catch(reject);
  });
}

function deleteRecordFromIndexedDb(
  idbFactory: IDBFactory,
  key: string
): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    openSnapshotIndexedDb(idbFactory)
      .then((db) => {
        let settled = false;
        const closeDb = () => {
          try {
            db.close();
          } catch {
            // ignore
          }
        };

        try {
          const tx = db.transaction([SNAPSHOT_IDB_STORE_NAME], 'readwrite');
          const store = tx.objectStore(SNAPSHOT_IDB_STORE_NAME);
          store.delete(key);

          tx.oncomplete = () => {
            if (!settled) {
              settled = true;
              closeDb();
              resolve();
            }
          };

          tx.onabort = () => {
            if (!settled) {
              settled = true;
              const err =
                tx.error || new Error('IndexedDB delete transaction aborted.');
              closeDb();
              reject(err);
            }
          };

          tx.onerror = () => {
            if (!settled) {
              settled = true;
              const err =
                tx.error || new Error('IndexedDB delete transaction failed.');
              closeDb();
              reject(err);
            }
          };
        } catch (err) {
          closeDb();
          reject(err instanceof Error ? err : new Error(String(err)));
        }
      })
      .catch(reject);
  });
}

function writeRecordToIndexedDbTransactionally(
  idbFactory: IDBFactory,
  record: PersistedSnapshotRecord,
  maxEntries: number,
  maxTotalBytes: number
): Promise<{ evictedCount: number }> {
  return new Promise<{ evictedCount: number }>((resolve, reject) => {
    openSnapshotIndexedDb(idbFactory)
      .then((db) => {
        let settled = false;
        let evictedCount = 0;
        const closeDb = () => {
          try {
            db.close();
          } catch {
            // ignore
          }
        };

        try {
          const tx = db.transaction([SNAPSHOT_IDB_STORE_NAME], 'readwrite');
          const store = tx.objectStore(SNAPSHOT_IDB_STORE_NAME);

          // If getAll is supported, enforce bounded LRU storage inside the same atomic transaction
          if (typeof store.getAll === 'function') {
            const getAllReq = store.getAll();
            getAllReq.onsuccess = () => {
              try {
                const rawList = Array.isArray(getAllReq.result)
                  ? (getAllReq.result as PersistedSnapshotRecord[])
                  : [];
                const others = rawList
                  .filter(
                    (item) =>
                      item &&
                      typeof item === 'object' &&
                      typeof item.key === 'string' &&
                      item.key !== record.key
                  )
                  .sort(
                    (a, b) =>
                      (a.lastAccessedAt ?? a.createdAt ?? 0) -
                      (b.lastAccessedAt ?? b.createdAt ?? 0)
                  );

                let totalBytes = others.reduce(
                  (sum, item) =>
                    sum +
                    (typeof item.byteLength === 'number' && item.byteLength > 0
                      ? item.byteLength
                      : 0),
                  0
                );

                while (
                  others.length > 0 &&
                  (others.length >= maxEntries ||
                    totalBytes + record.byteLength > maxTotalBytes)
                ) {
                  const oldest = others.shift()!;
                  store.delete(oldest.key);
                  totalBytes = Math.max(
                    0,
                    totalBytes - (oldest.byteLength || 0)
                  );
                  evictedCount++;
                }

                store.put(record);
              } catch (err) {
                try {
                  tx.abort();
                } catch {
                  // ignore
                }
                if (!settled) {
                  settled = true;
                  closeDb();
                  reject(err instanceof Error ? err : new Error(String(err)));
                }
              }
            };

            getAllReq.onerror = () => {
              // Still attempt to put the record if getAll failed
              try {
                store.put(record);
              } catch (err) {
                if (!settled) {
                  settled = true;
                  closeDb();
                  reject(err instanceof Error ? err : new Error(String(err)));
                }
              }
            };
          } else {
            store.put(record);
          }

          tx.oncomplete = () => {
            if (!settled) {
              settled = true;
              closeDb();
              resolve({ evictedCount });
            }
          };

          tx.onabort = () => {
            if (!settled) {
              settled = true;
              const err =
                tx.error || new Error('IndexedDB write transaction aborted.');
              closeDb();
              reject(err);
            }
          };

          tx.onerror = () => {
            if (!settled) {
              settled = true;
              const err =
                tx.error || new Error('IndexedDB write transaction failed.');
              closeDb();
              reject(err);
            }
          };
        } catch (err) {
          closeDb();
          reject(err instanceof Error ? err : new Error(String(err)));
        }
      })
      .catch(reject);
  });
}

function clearIndexedDbStore(idbFactory: IDBFactory): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    openSnapshotIndexedDb(idbFactory)
      .then((db) => {
        let settled = false;
        const closeDb = () => {
          try {
            db.close();
          } catch {
            // ignore
          }
        };

        try {
          const tx = db.transaction([SNAPSHOT_IDB_STORE_NAME], 'readwrite');
          const store = tx.objectStore(SNAPSHOT_IDB_STORE_NAME);
          store.clear();

          tx.oncomplete = () => {
            if (!settled) {
              settled = true;
              closeDb();
              resolve();
            }
          };

          tx.onabort = () => {
            if (!settled) {
              settled = true;
              closeDb();
              reject(
                tx.error || new Error('IndexedDB clear transaction aborted.')
              );
            }
          };

          tx.onerror = () => {
            if (!settled) {
              settled = true;
              closeDb();
              reject(
                tx.error || new Error('IndexedDB clear transaction failed.')
              );
            }
          };
        } catch (err) {
          closeDb();
          reject(err instanceof Error ? err : new Error(String(err)));
        }
      })
      .catch(reject);
  });
}

export class SqliteSnapshotCache {
  private l1Entries = new Map<string, PersistedSnapshotRecord>();
  private l1TotalBytes = 0;
  private inFlight = new Map<string, Promise<Uint8Array>>();
  private pendingWrites = new Set<Promise<void>>();

  private config: SnapshotCacheConfig = {
    maxEntries: DEFAULT_SNAPSHOT_MAX_ENTRIES,
    maxTotalBytes: DEFAULT_SNAPSHOT_MAX_TOTAL_BYTES,
    maxCustomSqlLength: DEFAULT_SNAPSHOT_MAX_CUSTOM_SQL_LENGTH,
    customSqlPolicy: 'fingerprint',
    idbTimeoutMs: DEFAULT_SNAPSHOT_IDB_TIMEOUT_MS,
    enableL1MemoryCache: true,
    enableIndexedDbCache: true,
    schemaVersion: SNAPSHOT_SCHEMA_CATALOG_VERSION,
    snapshotFormatVersion: SNAPSHOT_FORMAT_VERSION,
  };

  private l1Hits = 0;
  private idbHits = 0;
  private misses = 0;
  private seedExecutions = 0;
  private snapshotImports = 0;
  private idbWrites = 0;
  private idbWriteFailures = 0;
  private idbReadFailures = 0;
  private corruptedEvictions = 0;
  private evictions = 0;
  private bypasses = 0;

  public configure(partial: Partial<SnapshotCacheConfig>): void {
    if (partial.maxEntries !== undefined) {
      this.config.maxEntries = Math.max(1, partial.maxEntries);
    }
    if (partial.maxTotalBytes !== undefined) {
      this.config.maxTotalBytes = Math.max(1024, partial.maxTotalBytes);
    }
    if (partial.maxCustomSqlLength !== undefined) {
      this.config.maxCustomSqlLength = Math.max(0, partial.maxCustomSqlLength);
    }
    if (partial.customSqlPolicy !== undefined) {
      this.config.customSqlPolicy = partial.customSqlPolicy;
    }
    if (partial.idbTimeoutMs !== undefined) {
      this.config.idbTimeoutMs = Math.max(1, partial.idbTimeoutMs);
    }
    if (partial.enableL1MemoryCache !== undefined) {
      this.config.enableL1MemoryCache = partial.enableL1MemoryCache;
      if (!this.config.enableL1MemoryCache) {
        this.clearL1Memory();
      }
    }
    if (partial.enableIndexedDbCache !== undefined) {
      this.config.enableIndexedDbCache = partial.enableIndexedDbCache;
    }
    if (partial.schemaVersion !== undefined) {
      this.config.schemaVersion =
        partial.schemaVersion.trim() || SNAPSHOT_SCHEMA_CATALOG_VERSION;
    }
    if (partial.snapshotFormatVersion !== undefined) {
      this.config.snapshotFormatVersion =
        partial.snapshotFormatVersion.trim() || SNAPSHOT_FORMAT_VERSION;
    }
    this.evictL1ToBounds(0);
  }

  public getConfig(): SnapshotCacheConfig {
    return { ...this.config };
  }

  public getStats(): SnapshotCacheStats {
    return {
      l1Size: this.l1Entries.size,
      l1TotalBytes: this.l1TotalBytes,
      l1Hits: this.l1Hits,
      idbHits: this.idbHits,
      misses: this.misses,
      seedExecutions: this.seedExecutions,
      snapshotImports: this.snapshotImports,
      idbWrites: this.idbWrites,
      idbWriteFailures: this.idbWriteFailures,
      idbReadFailures: this.idbReadFailures,
      corruptedEvictions: this.corruptedEvictions,
      evictions: this.evictions,
      bypasses: this.bypasses,
    };
  }

  public resetStats(): void {
    this.l1Hits = 0;
    this.idbHits = 0;
    this.misses = 0;
    this.seedExecutions = 0;
    this.snapshotImports = 0;
    this.idbWrites = 0;
    this.idbWriteFailures = 0;
    this.idbReadFailures = 0;
    this.corruptedEvictions = 0;
    this.evictions = 0;
    this.bypasses = 0;
  }

  public clearL1Memory(): void {
    this.l1Entries.clear();
    this.l1TotalBytes = 0;
  }

  public async clearAll(resetCounters = true): Promise<void> {
    this.clearL1Memory();
    this.inFlight.clear();
    await this.flushPendingWrites();
    const idbFactory = resolveIndexedDbFactory();
    if (idbFactory) {
      try {
        await withTimeout(
          clearIndexedDbStore(idbFactory),
          this.config.idbTimeoutMs
        );
      } catch {
        // Ignore clear errors when IndexedDB is unavailable or restricted
      }
    }
    if (resetCounters) {
      this.resetStats();
    }
  }

  public async flushPendingWrites(): Promise<void> {
    if (this.pendingWrites.size === 0) return;
    await Promise.allSettled(Array.from(this.pendingWrites));
  }

  private getFromL1(keyInfo: SnapshotCacheKeyInfo): Uint8Array | null {
    if (!this.config.enableL1MemoryCache) {
      return null;
    }
    const existing = this.l1Entries.get(keyInfo.key);
    if (!existing) {
      return null;
    }

    if (
      existing.key !== keyInfo.key ||
      existing.databaseId !== keyInfo.databaseId ||
      existing.variant !== keyInfo.variant ||
      existing.seedHash !== keyInfo.seedHash ||
      existing.schemaVersion !== keyInfo.schemaVersion ||
      existing.snapshotFormatVersion !== keyInfo.snapshotFormatVersion ||
      existing.sqliteVersion !== keyInfo.sqliteVersion ||
      !hasValidSqliteHeader(existing.snapshotBytes) ||
      existing.byteLength !== existing.snapshotBytes.byteLength
    ) {
      this.deleteFromL1(keyInfo.key);
      this.corruptedEvictions++;
      return null;
    }

    existing.lastAccessedAt = Date.now();
    this.l1Entries.delete(keyInfo.key);
    this.l1Entries.set(keyInfo.key, existing);
    return existing.snapshotBytes;
  }

  private setInL1(record: PersistedSnapshotRecord): void {
    if (!this.config.enableL1MemoryCache) {
      return;
    }
    if (record.byteLength > this.config.maxTotalBytes) {
      return;
    }
    this.deleteFromL1(record.key);
    this.evictL1ToBounds(record.byteLength);
    const clonedRecord: PersistedSnapshotRecord = {
      ...record,
      snapshotBytes: record.snapshotBytes.slice(),
    };
    this.l1Entries.set(record.key, clonedRecord);
    this.l1TotalBytes += clonedRecord.byteLength;
  }

  private deleteFromL1(key: string): void {
    const prev = this.l1Entries.get(key);
    if (prev) {
      this.l1Entries.delete(key);
      this.l1TotalBytes = Math.max(0, this.l1TotalBytes - prev.byteLength);
    }
  }

  private evictL1ToBounds(incomingBytes: number): void {
    while (
      this.l1Entries.size > 0 &&
      (this.l1Entries.size >= this.config.maxEntries ||
        (incomingBytes > 0 &&
          this.l1TotalBytes + incomingBytes > this.config.maxTotalBytes) ||
        this.l1TotalBytes > this.config.maxTotalBytes)
    ) {
      const oldestKey = this.l1Entries.keys().next().value;
      if (oldestKey === undefined) break;
      this.deleteFromL1(oldestKey);
      this.evictions++;
    }
  }

  private scheduleIndexedDbDelete(key: string): void {
    const idbFactory = resolveIndexedDbFactory();
    if (!idbFactory || !this.config.enableIndexedDbCache) {
      return;
    }
    const p = withTimeout(
      deleteRecordFromIndexedDb(idbFactory, key),
      this.config.idbTimeoutMs
    ).catch(() => {
      // Ignore background delete errors
    });
    this.pendingWrites.add(p);
    void p.finally(() => {
      this.pendingWrites.delete(p);
    });
  }

  private scheduleIndexedDbWrite(record: PersistedSnapshotRecord): void {
    const idbFactory = resolveIndexedDbFactory();
    if (!idbFactory || !this.config.enableIndexedDbCache) {
      return;
    }
    if (
      !hasValidSqliteHeader(record.snapshotBytes) ||
      record.byteLength !== record.snapshotBytes.byteLength ||
      record.byteLength > this.config.maxTotalBytes
    ) {
      this.bypasses++;
      return;
    }

    const clonedForIdb: PersistedSnapshotRecord = {
      ...record,
      snapshotBytes: record.snapshotBytes.slice(),
    };

    const writePromise = withTimeout(
      writeRecordToIndexedDbTransactionally(
        idbFactory,
        clonedForIdb,
        this.config.maxEntries,
        this.config.maxTotalBytes
      ),
      this.config.idbTimeoutMs
    )
      .then(({ evictedCount }) => {
        this.idbWrites++;
        this.evictions += evictedCount;
      })
      .catch(() => {
        this.idbWriteFailures++;
      });

    this.pendingWrites.add(writePromise);
    void writePromise.finally(() => {
      this.pendingWrites.delete(writePromise);
    });
  }

  /**
   * Creates an isolated, cleanly seeded SQLite database instance.
   * Checks L1 memory and L2 IndexedDB for a verified binary snapshot first,
   * and falls back to executing the seed SQL and exporting a fresh baseline snapshot.
   */
  public async createCleanDatabase(params: {
    SQL: SqlJsStatic;
    databaseId: DatabaseId;
    useAltDataset: boolean;
    customInitSql?: string;
    sqliteVersion: string;
  }): Promise<{
    db: SqlJsDatabase;
    source: 'l1' | 'idb' | 'seeded';
    key: string | null;
  }> {
    const { SQL, databaseId, useAltDataset, customInitSql, sqliteVersion } =
      params;

    const seedOverride =
      customInitSql === undefined
        ? getSeedSqlOverrideForTesting(databaseId, useAltDataset)
        : undefined;

    const keyInfo = buildSnapshotCacheKey({
      databaseId,
      useAltDataset,
      customInitSql,
      seedSqlOverride: seedOverride,
      schemaVersion: this.config.schemaVersion,
      snapshotFormatVersion: this.config.snapshotFormatVersion,
      sqliteVersion,
      customSqlPolicy: this.config.customSqlPolicy,
      maxCustomSqlLength: this.config.maxCustomSqlLength,
    });

    if (!keyInfo) {
      this.bypasses++;
      const resolved = resolveSnapshotSeedSql(
        databaseId,
        useAltDataset,
        customInitSql,
        seedOverride
      );
      const db = this.seedDatabaseDirectly(SQL, resolved?.sql ?? '');
      return { db, source: 'seeded', key: null };
    }

    const expectNonEmptySchema = /\bCREATE\s+(?:TEMP\s+|TEMPORARY\s+)?(?:TABLE|VIEW)\b/i.test(
      keyInfo.effectiveSeedSql
    );

    // 1. Check L1 in-memory snapshot cache (already verified via export or IndexedDB quick_check)
    const l1Bytes = this.getFromL1(keyInfo);
    if (l1Bytes) {
      try {
        const importedDb = new SQL.Database(l1Bytes.slice());
        this.l1Hits++;
        this.snapshotImports++;
        return { db: importedDb, source: 'l1', key: keyInfo.key };
      } catch {
        // L1 snapshot failed SQLite import: evict from L1 & IndexedDB
        this.deleteFromL1(keyInfo.key);
        this.scheduleIndexedDbDelete(keyInfo.key);
        this.corruptedEvictions++;
      }
    }

    // 2. Check L2 IndexedDB snapshot cache
    const idbFactory = resolveIndexedDbFactory();
    if (idbFactory && this.config.enableIndexedDbCache) {
      try {
        const rawRecord = await withTimeout(
          readRecordFromIndexedDb(idbFactory, keyInfo.key),
          this.config.idbTimeoutMs
        );
        if (rawRecord !== undefined && rawRecord !== null) {
          const validatedBytes = validatePersistedRecordMetadata(
            rawRecord,
            keyInfo
          );
          if (!validatedBytes) {
            this.corruptedEvictions++;
            this.deleteFromL1(keyInfo.key);
            this.scheduleIndexedDbDelete(keyInfo.key);
          } else {
            const importedDb = importAndValidateSnapshotDatabase(
              SQL,
              validatedBytes,
              expectNonEmptySchema
            );
            if (importedDb) {
              this.idbHits++;
              this.snapshotImports++;
              const now = Date.now();
              this.setInL1({
                key: keyInfo.key,
                databaseId: keyInfo.databaseId,
                variant: keyInfo.variant,
                seedHash: keyInfo.seedHash,
                schemaVersion: keyInfo.schemaVersion,
                snapshotFormatVersion: keyInfo.snapshotFormatVersion,
                sqliteVersion: keyInfo.sqliteVersion,
                byteLength: validatedBytes.byteLength,
                byteChecksum: hashBinaryBytes(validatedBytes),
                createdAt:
                  (rawRecord as Partial<PersistedSnapshotRecord>).createdAt ??
                  now,
                lastAccessedAt: now,
                snapshotBytes: validatedBytes,
              });
              return { db: importedDb, source: 'idb', key: keyInfo.key };
            } else {
              // Binary header & checksum matched, but SQLite import / quick_check failed
              this.corruptedEvictions++;
              this.deleteFromL1(keyInfo.key);
              this.scheduleIndexedDbDelete(keyInfo.key);
            }
          }
        }
      } catch {
        this.idbReadFailures++;
        // Gracefully fall back to normal seeding
      }
    }

    // 3. Cache miss (or evicted corrupt entry): seed from SQL, export immutable baseline, and persist
    this.misses++;

    // Deduplicate concurrent cold baseline creations for the same cache key
    const existingInFlight = this.inFlight.get(keyInfo.key);
    if (existingInFlight) {
      try {
        const sharedBytes = await existingInFlight;
        const importedDb = importAndValidateSnapshotDatabase(
          SQL,
          sharedBytes,
          expectNonEmptySchema
        );
        if (importedDb) {
          this.snapshotImports++;
          return { db: importedDb, source: 'l1', key: keyInfo.key };
        }
      } catch {
        // Fall through to direct seeding if the shared in-flight promise failed
      }
    }

    let resolveInFlight!: (bytes: Uint8Array) => void;
    let rejectInFlight!: (err: unknown) => void;
    const inFlightPromise = new Promise<Uint8Array>((resolve, reject) => {
      resolveInFlight = resolve;
      rejectInFlight = reject;
    });
    // Prevent unhandled rejection warnings if no concurrent caller awaits inFlightPromise
    inFlightPromise.catch(() => {});
    this.inFlight.set(keyInfo.key, inFlightPromise);

    try {
      const seededDb = this.seedDatabaseDirectly(SQL, keyInfo.effectiveSeedSql);
      try {
        const exported = seededDb.export();
        if (hasValidSqliteHeader(exported)) {
          const immutableBytes = exported.slice();
          const now = Date.now();
          const record: PersistedSnapshotRecord = {
            key: keyInfo.key,
            databaseId: keyInfo.databaseId,
            variant: keyInfo.variant,
            seedHash: keyInfo.seedHash,
            schemaVersion: keyInfo.schemaVersion,
            snapshotFormatVersion: keyInfo.snapshotFormatVersion,
            sqliteVersion: keyInfo.sqliteVersion,
            byteLength: immutableBytes.byteLength,
            byteChecksum: hashBinaryBytes(immutableBytes),
            createdAt: now,
            lastAccessedAt: now,
            snapshotBytes: immutableBytes,
          };

          this.setInL1(record);
          this.scheduleIndexedDbWrite(record);
          resolveInFlight(immutableBytes);
        } else {
          this.bypasses++;
          rejectInFlight(new Error('Exported snapshot did not contain a valid SQLite header.'));
        }
      } catch (exportErr) {
        // Even if export fails, return the working seededDb so user workflow never breaks
        this.bypasses++;
        rejectInFlight(exportErr);
      }

      return { db: seededDb, source: 'seeded', key: keyInfo.key };
    } catch (seedErr) {
      rejectInFlight(seedErr);
      throw seedErr;
    } finally {
      this.inFlight.delete(keyInfo.key);
    }
  }

  private seedDatabaseDirectly(
    SQL: SqlJsStatic,
    sqlToRun: string
  ): SqlJsDatabase {
    const db = new SQL.Database();
    try {
      if (sqlToRun) {
        db.run(sqlToRun);
      }
      this.seedExecutions++;
      return db;
    } catch (err) {
      try {
        db.close();
      } catch {
        // ignore close errors
      }
      throw err;
    }
  }
}

export const sharedSqliteSnapshotCache = new SqliteSnapshotCache();

export function getSnapshotCacheStats(): SnapshotCacheStats {
  return sharedSqliteSnapshotCache.getStats();
}

export function resetSnapshotCacheStats(): void {
  sharedSqliteSnapshotCache.resetStats();
}

export function clearSnapshotL1Cache(): void {
  sharedSqliteSnapshotCache.clearL1Memory();
}

export async function clearSqliteSnapshotCache(
  resetCounters = true
): Promise<void> {
  await sharedSqliteSnapshotCache.clearAll(resetCounters);
}

export function configureSqliteSnapshotCache(
  config: Partial<SnapshotCacheConfig>
): void {
  sharedSqliteSnapshotCache.configure(config);
}

export async function flushPendingSnapshotWrites(): Promise<void> {
  await sharedSqliteSnapshotCache.flushPendingWrites();
}

/**
 * Spec-compliant in-memory IndexedDB mock with fault-injection hooks for automated verification
 * in Node.js and offline/corruption/quota tests.
 */
export interface MockIndexedDbController {
  factory: IDBFactory;
  getRawRecord: (key: string) => PersistedSnapshotRecord | undefined;
  setRawRecord: (key: string, record: unknown) => void;
  getAllKeys: () => string[];
  setFailOpenWith: (error: Error | null) => void;
  setFailGetWith: (error: Error | null) => void;
  setFailPutWith: (error: Error | null) => void;
  setDelayMs: (delayMs: number) => void;
}

export function createMockIndexedDbForTesting(): MockIndexedDbController {
  const stores = new Map<string, Map<string, unknown>>();
  let failOpenError: Error | null = null;
  let failGetError: Error | null = null;
  let failPutError: Error | null = null;
  let artificialDelayMs = 0;

  const scheduleCallback = (fn: () => void) => {
    if (artificialDelayMs > 0) {
      setTimeout(fn, artificialDelayMs);
    } else {
      queueMicrotask(fn);
    }
  };

  const ensureStore = (name: string): Map<string, unknown> => {
    let store = stores.get(name);
    if (!store) {
      store = new Map<string, unknown>();
      stores.set(name, store);
    }
    return store;
  };

  const cloneForIdb = (val: unknown): unknown => {
    if (val === undefined || val === null) return val;
    if (val instanceof Uint8Array) return val.slice();
    if (Array.isArray(val)) return val.map(cloneForIdb);
    if (typeof val === 'object') {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
        out[k] = cloneForIdb(v);
      }
      return out;
    }
    return val;
  };

  const factory = {
    open(name: string, _version?: number): IDBOpenDBRequest {
      void name;
      const req: Record<string, unknown> = {
        result: null,
        error: null,
        onsuccess: null,
        onerror: null,
        onupgradeneeded: null,
        onblocked: null,
      };

      scheduleCallback(() => {
        if (failOpenError) {
          req.error = failOpenError;
          if (typeof req.onerror === 'function') {
            (req.onerror as () => void)();
          }
          return;
        }

        const dbObj = {
          objectStoreNames: {
            contains: (storeName: string) => stores.has(storeName),
          },
          createObjectStore: (storeName: string) => {
            ensureStore(storeName);
            return {};
          },
          close: () => {},
          transaction: (storeNames: string[], mode: IDBTransactionMode = 'readonly') => {
            const targetStoreName = storeNames[0] || SNAPSHOT_IDB_STORE_NAME;
            const liveStore = ensureStore(targetStoreName);
            // Stage changes on a transactional copy so aborted writes never corrupt valid entries
            const stagedStore = new Map<string, unknown>(liveStore);
            let aborted = false;
            let pendingOps = 0;
            let completionScheduled = false;

            const txObj: Record<string, unknown> = {
              error: null,
              oncomplete: null,
              onerror: null,
              onabort: null,
              abort: () => {
                if (aborted) return;
                aborted = true;
                scheduleCallback(() => {
                  if (typeof txObj.onabort === 'function') {
                    (txObj.onabort as () => void)();
                  }
                });
              },
              objectStore: () => {
                const checkComplete = () => {
                  if (aborted || pendingOps > 0 || completionScheduled) return;
                  completionScheduled = true;
                  scheduleCallback(() => {
                    if (aborted) return;
                    if (mode === 'readwrite') {
                      liveStore.clear();
                      for (const [k, v] of stagedStore.entries()) {
                        liveStore.set(k, v);
                      }
                    }
                    if (typeof txObj.oncomplete === 'function') {
                      (txObj.oncomplete as () => void)();
                    }
                  });
                };

                // Schedule transaction completion if no ops remain pending on next microtask
                scheduleCallback(checkComplete);

                return {
                  get: (key: string) => {
                    pendingOps++;
                    const getReq: Record<string, unknown> = {
                      result: undefined,
                      error: null,
                      onsuccess: null,
                      onerror: null,
                    };
                    scheduleCallback(() => {
                      pendingOps--;
                      if (aborted) return;
                      if (failGetError) {
                        getReq.error = failGetError;
                        txObj.error = failGetError;
                        if (typeof getReq.onerror === 'function') {
                          (getReq.onerror as () => void)();
                        }
                        if (typeof txObj.onerror === 'function') {
                          (txObj.onerror as () => void)();
                        }
                        return;
                      }
                      getReq.result = cloneForIdb(stagedStore.get(key));
                      if (typeof getReq.onsuccess === 'function') {
                        (getReq.onsuccess as () => void)();
                      }
                      checkComplete();
                    });
                    return getReq;
                  },
                  getAll: () => {
                    pendingOps++;
                    const getAllReq: Record<string, unknown> = {
                      result: [],
                      error: null,
                      onsuccess: null,
                      onerror: null,
                    };
                    scheduleCallback(() => {
                      pendingOps--;
                      if (aborted) return;
                      if (failGetError) {
                        getAllReq.error = failGetError;
                        if (typeof getAllReq.onerror === 'function') {
                          (getAllReq.onerror as () => void)();
                        }
                        checkComplete();
                        return;
                      }
                      getAllReq.result = Array.from(stagedStore.values()).map(
                        cloneForIdb
                      );
                      if (typeof getAllReq.onsuccess === 'function') {
                        (getAllReq.onsuccess as () => void)();
                      }
                      checkComplete();
                    });
                    return getAllReq;
                  },
                  put: (value: { key: string }) => {
                    pendingOps++;
                    const putReq: Record<string, unknown> = {
                      result: undefined,
                      error: null,
                      onsuccess: null,
                      onerror: null,
                    };
                    scheduleCallback(() => {
                      pendingOps--;
                      if (aborted) return;
                      if (failPutError) {
                        aborted = true;
                        putReq.error = failPutError;
                        txObj.error = failPutError;
                        if (typeof putReq.onerror === 'function') {
                          (putReq.onerror as () => void)();
                        }
                        if (typeof txObj.onerror === 'function') {
                          (txObj.onerror as () => void)();
                        }
                        if (typeof txObj.onabort === 'function') {
                          (txObj.onabort as () => void)();
                        }
                        return;
                      }
                      if (!value || typeof value.key !== 'string') {
                        aborted = true;
                        const err = new Error('Invalid record key for IndexedDB put.');
                        txObj.error = err;
                        if (typeof txObj.onabort === 'function') {
                          (txObj.onabort as () => void)();
                        }
                        return;
                      }
                      stagedStore.set(value.key, cloneForIdb(value));
                      putReq.result = value.key;
                      if (typeof putReq.onsuccess === 'function') {
                        (putReq.onsuccess as () => void)();
                      }
                      checkComplete();
                    });
                    return putReq;
                  },
                  delete: (key: string) => {
                    pendingOps++;
                    const delReq: Record<string, unknown> = {
                      result: undefined,
                      error: null,
                      onsuccess: null,
                      onerror: null,
                    };
                    scheduleCallback(() => {
                      pendingOps--;
                      if (aborted) return;
                      stagedStore.delete(key);
                      if (typeof delReq.onsuccess === 'function') {
                        (delReq.onsuccess as () => void)();
                      }
                      checkComplete();
                    });
                    return delReq;
                  },
                  clear: () => {
                    pendingOps++;
                    const clearReq: Record<string, unknown> = {
                      result: undefined,
                      error: null,
                      onsuccess: null,
                      onerror: null,
                    };
                    scheduleCallback(() => {
                      pendingOps--;
                      if (aborted) return;
                      stagedStore.clear();
                      if (typeof clearReq.onsuccess === 'function') {
                        (clearReq.onsuccess as () => void)();
                      }
                      checkComplete();
                    });
                    return clearReq;
                  },
                };
              },
            };

            return txObj;
          },
        };

        req.result = dbObj;
        if (!stores.has(SNAPSHOT_IDB_STORE_NAME)) {
          if (typeof req.onupgradeneeded === 'function') {
            (req.onupgradeneeded as () => void)();
          }
        }
        if (typeof req.onsuccess === 'function') {
          (req.onsuccess as () => void)();
        }
      });

      return req as unknown as IDBOpenDBRequest;
    },
  } as unknown as IDBFactory;

  return {
    factory,
    getRawRecord: (key: string) => {
      const store = ensureStore(SNAPSHOT_IDB_STORE_NAME);
      return store.get(key) as PersistedSnapshotRecord | undefined;
    },
    setRawRecord: (key: string, record: unknown) => {
      const store = ensureStore(SNAPSHOT_IDB_STORE_NAME);
      store.set(key, record);
    },
    getAllKeys: () => {
      const store = ensureStore(SNAPSHOT_IDB_STORE_NAME);
      return Array.from(store.keys());
    },
    setFailOpenWith: (error: Error | null) => {
      failOpenError = error;
    },
    setFailGetWith: (error: Error | null) => {
      failGetError = error;
    },
    setFailPutWith: (error: Error | null) => {
      failPutError = error;
    },
    setDelayMs: (delayMs: number) => {
      artificialDelayMs = Math.max(0, delayMs);
    },
  };
}
