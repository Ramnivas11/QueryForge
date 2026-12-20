import type { Database as SqlJsDatabase, SqlJsStatic } from 'sql.js';
import {
  getSqlWasmAssetUrl,
  preloadSqlWasm,
  resolveSqlWasmAssetUrl,
  scheduleIdleSqlWasmPreload,
  setSqlWasmAssetUrl,
} from './wasmPreload';
import {
  DatabaseId,
  ExecutionResult,
  Question,
  ValidationResult,
} from '../types/sql';
import { getDatabaseSchema } from '../data/schemas';
import {
  buildReferenceCacheKey,
  clearReferenceResultCache,
  configureReferenceResultCache,
  DEFAULT_REFERENCE_CACHE_MAX_ENTRIES,
  DEFAULT_REFERENCE_CACHE_MAX_ROWS_PER_ENTRY,
  DEFAULT_REFERENCE_CACHE_MAX_TOTAL_ROWS,
  getReferenceCacheStats,
  getValidationDbCreationStats,
  hashSqlContent,
  isCacheableReferenceResult,
  recordValidationDbCreated,
  REFERENCE_CACHE_FORMAT_VERSION,
  ReferenceCacheConfig,
  ReferenceCacheKeyParams,
  ReferenceCacheStats,
  ReferenceResultCache,
  resetValidationDbCreationStats,
  sharedReferenceResultCache,
  ValidationDbCreationStats,
} from './referenceResultCache';
import {
  canonicalRowKey,
  compareResultSets,
  DatasetComparisonOutcome,
  executeSqliteQuery,
  MAX_RETURNED_ROWS,
  MAX_VALIDATION_ROWS,
  rowsEqualStrict,
  truncateExecutionResult,
  valuesEqualStrict,
  WorkerValidationPayload,
} from './resultComparison';
import type {
  WorkerRequestMessage,
  WorkerResponseMessage,
} from './sql.worker';
import {
  buildSnapshotCacheKey,
  clearSeedSqlOverridesForTesting,
  clearSnapshotL1Cache,
  clearSqliteSnapshotCache,
  configureSqliteSnapshotCache,
  createMockIndexedDbForTesting,
  CustomSqlSnapshotPolicy,
  DEFAULT_SNAPSHOT_IDB_TIMEOUT_MS,
  DEFAULT_SNAPSHOT_MAX_CUSTOM_SQL_LENGTH,
  DEFAULT_SNAPSHOT_MAX_ENTRIES,
  DEFAULT_SNAPSHOT_MAX_TOTAL_BYTES,
  detectSqliteVersionFromSqlJs,
  flushPendingSnapshotWrites,
  getSeedSqlOverrideForTesting,
  getSnapshotCacheStats,
  hasValidSqliteHeader,
  hashBinaryBytes,
  MockIndexedDbController,
  PersistedSnapshotRecord,
  resetSnapshotCacheStats,
  resolveSnapshotSeedSql,
  setIndexedDbFactoryForTesting,
  setSeedSqlOverrideForTesting,
  sharedSqliteSnapshotCache,
  SNAPSHOT_FORMAT_VERSION,
  SNAPSHOT_IDB_DATABASE_NAME,
  SNAPSHOT_IDB_SCHEMA_VERSION,
  SNAPSHOT_IDB_STORE_NAME,
  SNAPSHOT_SCHEMA_CATALOG_VERSION,
  SnapshotCacheConfig,
  SnapshotCacheKeyInfo,
  SnapshotCacheKeyParams,
  SnapshotCacheStats,
  SnapshotDatasetVariant,
  SqliteSnapshotCache,
} from './sqliteSnapshotCache';

export {
  buildReferenceCacheKey,
  buildSnapshotCacheKey,
  canonicalRowKey,
  clearReferenceResultCache,
  clearSeedSqlOverridesForTesting,
  clearSnapshotL1Cache,
  clearSqliteSnapshotCache,
  compareResultSets,
  configureReferenceResultCache,
  configureSqliteSnapshotCache,
  createMockIndexedDbForTesting,
  DEFAULT_REFERENCE_CACHE_MAX_ENTRIES,
  DEFAULT_REFERENCE_CACHE_MAX_ROWS_PER_ENTRY,
  DEFAULT_REFERENCE_CACHE_MAX_TOTAL_ROWS,
  DEFAULT_SNAPSHOT_IDB_TIMEOUT_MS,
  DEFAULT_SNAPSHOT_MAX_CUSTOM_SQL_LENGTH,
  DEFAULT_SNAPSHOT_MAX_ENTRIES,
  DEFAULT_SNAPSHOT_MAX_TOTAL_BYTES,
  detectSqliteVersionFromSqlJs,
  flushPendingSnapshotWrites,
  getReferenceCacheStats,
  getSeedSqlOverrideForTesting,
  getSnapshotCacheStats,
  getValidationDbCreationStats,
  hasValidSqliteHeader,
  hashBinaryBytes,
  hashSqlContent,
  isCacheableReferenceResult,
  MAX_RETURNED_ROWS,
  MAX_VALIDATION_ROWS,
  REFERENCE_CACHE_FORMAT_VERSION,
  ReferenceResultCache,
  resetSnapshotCacheStats,
  resetValidationDbCreationStats,
  resolveSnapshotSeedSql,
  rowsEqualStrict,
  setIndexedDbFactoryForTesting,
  setSeedSqlOverrideForTesting,
  sharedReferenceResultCache,
  sharedSqliteSnapshotCache,
  SNAPSHOT_FORMAT_VERSION,
  SNAPSHOT_IDB_DATABASE_NAME,
  SNAPSHOT_IDB_SCHEMA_VERSION,
  SNAPSHOT_IDB_STORE_NAME,
  SNAPSHOT_SCHEMA_CATALOG_VERSION,
  SqliteSnapshotCache,
  truncateExecutionResult,
  valuesEqualStrict,
};
export type {
  CustomSqlSnapshotPolicy,
  DatasetComparisonOutcome,
  MockIndexedDbController,
  PersistedSnapshotRecord,
  ReferenceCacheConfig,
  ReferenceCacheKeyParams,
  ReferenceCacheStats,
  SnapshotCacheConfig,
  SnapshotCacheKeyInfo,
  SnapshotCacheKeyParams,
  SnapshotCacheStats,
  SnapshotDatasetVariant,
  ValidationDbCreationStats,
  WorkerValidationPayload,
};

const WATCHDOG_TIMEOUT_MS = 5000;

let sqlPromise: Promise<SqlJsStatic> | null = null;
let detectedSqliteVersion = '';
const versionSubscribers = new Set<(version: string) => void>();

function notifySqliteVersion(version: string): void {
  if (!version || version === detectedSqliteVersion) return;
  detectedSqliteVersion = version;
  versionSubscribers.forEach((cb) => cb(version));
}

export function getDetectedSqliteVersion(): string {
  return detectedSqliteVersion;
}

export function subscribeSqliteVersion(
  callback: (version: string) => void
): () => void {
  if (detectedSqliteVersion) {
    callback(detectedSqliteVersion);
  }
  versionSubscribers.add(callback);
  return () => {
    versionSubscribers.delete(callback);
  };
}

export {
  getSqlWasmAssetUrl,
  preloadSqlWasm,
  resolveSqlWasmAssetUrl,
  scheduleIdleSqlWasmPreload,
  setSqlWasmAssetUrl,
};

export async function getSqlJs(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = (async () => {
      const sqlJsMod = await import('sql.js');
      const initSqlJs =
        typeof sqlJsMod.default === 'function'
          ? sqlJsMod.default
          : (sqlJsMod as unknown as typeof import('sql.js').default);
      if (typeof window !== 'undefined') {
        const resolvedWasmUrl = await resolveSqlWasmAssetUrl();
        if (resolvedWasmUrl) {
          return initSqlJs({
            locateFile: () => resolvedWasmUrl,
          });
        }
      }
      return initSqlJs();
    })().catch((err: unknown) => {
      sqlPromise = null;
      throw err;
    });
  }
  return sqlPromise;
}

function ensureInMemorySqliteVersion(SQL: SqlJsStatic): string {
  if (!detectedSqliteVersion) {
    const version = detectSqliteVersionFromSqlJs(SQL);
    notifySqliteVersion(version);
  }
  return detectedSqliteVersion || '3.x';
}

async function createCleanInMemoryDatabase(
  SQL: SqlJsStatic,
  databaseId: DatabaseId,
  useAltDataset: boolean,
  customInitSql?: string
): Promise<SqlJsDatabase> {
  const sqliteVersion = ensureInMemorySqliteVersion(SQL);
  const { db } = await sharedSqliteSnapshotCache.createCleanDatabase({
    SQL,
    databaseId,
    useAltDataset,
    customInitSql,
    sqliteVersion,
  });
  return db;
}

export interface DatabaseValidationOptions {
  databaseId?: DatabaseId;
  useAltDataset?: boolean;
  customInitSql?: string;
}

export interface ReconfigureDatabaseOptions {
  useAltDataset?: boolean;
  customInitSql?: string;
}

export interface DatabaseInstance {
  readonly databaseId: DatabaseId;
  exec: (sql: string) => Promise<ExecutionResult>;
  validate?: (
    question: Question,
    userSql: string,
    solutionSql: string,
    options?: DatabaseValidationOptions
  ) => Promise<WorkerValidationPayload>;
  reset: (customInitSql?: string) => Promise<void>;
  reconfigure?: (
    databaseId: DatabaseId,
    options?: ReconfigureDatabaseOptions
  ) => Promise<void>;
  close: () => void;
}

export interface CreateDatabaseOptions {
  useAltDataset?: boolean;
  customInitSql?: string;
  timeoutMs?: number;
}

interface PendingWorkerRequest {
  expectedType: WorkerRequestMessage['type'];
  epoch: number;
  resolve: (msg: WorkerResponseMessage) => void;
  reject: (err: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

export type WorkerLifecyclePhase =
  | 'uninitialized'
  | 'initializing'
  | 'ready'
  | 'reconfiguring'
  | 'recovering'
  | 'closed';

export interface WorkerLifecycleHooks {
  onWorkerSpawned?: () => void;
  onWorkerTerminated?: () => void;
  onSupersededExec?: () => void;
}

export class WorkerDatabaseInstance implements DatabaseInstance {
  private _databaseId: DatabaseId;
  private useAltDataset: boolean;
  private customInitSql: string | undefined;
  private readonly timeoutMs: number;
  private readonly lifecycleHooks?: WorkerLifecycleHooks;
  private worker: Worker | null = null;
  private nextRequestId = 1;
  private lifecyclePhase: WorkerLifecyclePhase = 'uninitialized';
  private targetEpoch = 0;
  private reconfigurePromise: Promise<void> | null = null;
  private pending = new Map<number, PendingWorkerRequest>();
  private initReadyPromise: Promise<void> | null = null;

  constructor(
    databaseId: DatabaseId,
    useAltDataset = false,
    customInitSql?: string,
    timeoutMs = WATCHDOG_TIMEOUT_MS,
    lifecycleHooks?: WorkerLifecycleHooks
  ) {
    this._databaseId = databaseId;
    this.useAltDataset = useAltDataset;
    this.customInitSql = customInitSql;
    this.timeoutMs = timeoutMs;
    this.lifecycleHooks = lifecycleHooks;
  }

  public get databaseId(): DatabaseId {
    return this._databaseId;
  }

  public getEpoch(): number {
    return this.targetEpoch;
  }

  public getPendingRequestCount(): number {
    return this.pending.size;
  }

  public getLifecyclePhase(): WorkerLifecyclePhase {
    return this.lifecyclePhase;
  }

  public isHealthy(): boolean {
    return (
      (this.lifecyclePhase === 'ready' ||
        this.lifecyclePhase === 'reconfiguring') &&
      this.worker !== null
    );
  }

  private get isClosed(): boolean {
    return this.lifecyclePhase === 'closed';
  }

  private get isInitialized(): boolean {
    return (
      this.lifecyclePhase === 'ready' ||
      this.lifecyclePhase === 'reconfiguring'
    );
  }

  private transitionLifecyclePhase(nextPhase: WorkerLifecyclePhase): void {
    if (this.lifecyclePhase === 'closed' && nextPhase !== 'closed') {
      return;
    }
    this.lifecyclePhase = nextPhase;
  }

  private terminateActiveWorker(): void {
    const w = this.worker;
    this.worker = null;
    if (w) {
      w.onmessage = null;
      w.onerror = null;
      if ('onmessageerror' in w) {
        w.onmessageerror = null;
      }
      try {
        w.terminate();
      } catch {
        // ignore termination error
      }
      this.lifecycleHooks?.onWorkerTerminated?.();
    }
  }

  private rejectAllPending(error: Error): void {
    const entries = Array.from(this.pending.values());
    this.pending.clear();
    for (const entry of entries) {
      clearTimeout(entry.timer);
      entry.reject(error);
    }
  }

  private rejectStalePendingExecs(minValidEpoch: number): void {
    for (const [reqId, entry] of Array.from(this.pending.entries())) {
      if (entry.expectedType === 'exec' && entry.epoch < minValidEpoch) {
        clearTimeout(entry.timer);
        this.pending.delete(reqId);
        this.lifecycleHooks?.onSupersededExec?.();
        entry.reject(
          new Error('Query superseded by database reconfiguration.')
        );
      }
    }
  }

  private spawnWorker(): Worker {
    this.terminateActiveWorker();
    preloadSqlWasm();

    const w = new Worker(new URL('./sql.worker.ts', import.meta.url), {
      type: 'module',
    });
    this.lifecycleHooks?.onWorkerSpawned?.();

    w.onmessage = (event: MessageEvent<WorkerResponseMessage>) => {
      if (this.isClosed || this.worker !== w) return;
      const msg = event?.data;
      if (!msg || typeof msg !== 'object' || typeof msg.id !== 'number') {
        return;
      }

      const entry = this.pending.get(msg.id);
      if (!entry) return;

      clearTimeout(entry.timer);
      this.pending.delete(msg.id);

      if (msg.type !== entry.expectedType) {
        entry.reject(
          new Error(
            `Unexpected worker response: expected "${
              entry.expectedType
            }", got "${String((msg as { type?: unknown }).type)}".`
          )
        );
        return;
      }

      entry.resolve(msg);
    };

    w.onerror = (err: ErrorEvent) => {
      if (this.isClosed || this.worker !== w) return;
      const error = new Error(err?.message || 'SQLite worker error');
      this.transitionLifecyclePhase('uninitialized');
      this.terminateActiveWorker();
      this.rejectAllPending(error);
    };

    if ('onmessageerror' in w) {
      w.onmessageerror = () => {
        if (this.isClosed || this.worker !== w) return;
        const error = new Error('SQLite worker message deserialization error');
        this.transitionLifecyclePhase('uninitialized');
        this.terminateActiveWorker();
        this.rejectAllPending(error);
      };
    }

    this.worker = w;
    return w;
  }

  private sendRequest(
    payload:
      | {
          type: 'init';
          databaseId: DatabaseId;
          useAltDataset?: boolean;
          customInitSql?: string;
          epoch?: number;
        }
      | {
          type: 'exec';
          sql: string;
          expectedDatabaseId?: DatabaseId;
          expectedUseAltDataset?: boolean;
          expectedEpoch?: number;
        }
      | {
          type: 'validate';
          question: Question;
          userSql: string;
          solutionSql: string;
          databaseId?: DatabaseId;
          useAltDataset?: boolean;
          customInitSql?: string;
        }
      | {
          type: 'reset';
          databaseId?: DatabaseId;
          useAltDataset?: boolean;
          customInitSql?: string;
          clearCustomInitSql?: boolean;
          epoch?: number;
        },
    timeoutMs = this.timeoutMs,
    isInitRequest = false,
    requestEpoch = this.targetEpoch
  ): Promise<WorkerResponseMessage> {
    if (this.isClosed) {
      return Promise.reject(new Error('Database instance is closed.'));
    }

    const activeWorker = this.worker ?? this.spawnWorker();
    const id = this.nextRequestId++;

    return new Promise<WorkerResponseMessage>((resolve, reject) => {
      const timer = setTimeout(() => {
        if (!this.pending.has(id)) return;
        this.pending.delete(id);
        this.handleWatchdogTimeout(activeWorker, isInitRequest);
        reject(new Error('WATCHDOG_TIMEOUT'));
      }, timeoutMs);

      this.pending.set(id, {
        expectedType: payload.type,
        epoch: requestEpoch,
        resolve,
        reject,
        timer,
      });

      const message: WorkerRequestMessage = {
        ...payload,
        id,
      } as WorkerRequestMessage;

      try {
        activeWorker.postMessage(message);
      } catch (err: unknown) {
        clearTimeout(timer);
        this.pending.delete(id);
        reject(
          err instanceof Error
            ? err
            : new Error(String(err || 'Failed to post message to worker.'))
        );
      }
    });
  }

  private handleWatchdogTimeout(
    timedOutWorker: Worker,
    isInitRequest: boolean
  ): void {
    if (this.isClosed || this.worker !== timedOutWorker) return;

    this.transitionLifecyclePhase(
      !isInitRequest && !this.isClosed ? 'recovering' : 'uninitialized'
    );
    this.initReadyPromise = null;
    this.terminateActiveWorker();

    // Reject any other queued calls on the hung worker
    this.rejectAllPending(new Error('WATCHDOG_TIMEOUT'));

    // Re-seed a fresh replacement worker in the background unless it was init itself that timed out
    if (!isInitRequest && !this.isClosed) {
      void this.initialize().catch(() => {
        // Next operation will retry initialization via ensureInitialized() if background recovery fails
      });
    }
  }

  public async initialize(): Promise<void> {
    if (this.isClosed) {
      throw new Error('Database instance is closed.');
    }

    if (this.initReadyPromise) {
      return this.initReadyPromise;
    }

    if (this.lifecyclePhase !== 'recovering') {
      this.transitionLifecyclePhase('initializing');
    }
    const currentWorker = this.spawnWorker();
    const initEpoch = this.targetEpoch;

    const initPayload: {
      type: 'init';
      databaseId: DatabaseId;
      useAltDataset?: boolean;
      customInitSql?: string;
      epoch?: number;
    } = {
      type: 'init',
      databaseId: this._databaseId,
      useAltDataset: this.useAltDataset,
      customInitSql: this.customInitSql,
    };
    if (initEpoch > 0) {
      initPayload.epoch = initEpoch;
    }

    const p = this.sendRequest(initPayload, this.timeoutMs, true, initEpoch)
      .then((res) => {
        if (this.isClosed || this.worker !== currentWorker) {
          throw new Error(
            'Database instance was closed or replaced during initialization.'
          );
        }
        if (res.type !== 'init') {
          throw new Error('Unexpected worker response during initialization.');
        }
        if (!res.ok) {
          throw new Error(
            res.error || 'Failed to initialize database worker.'
          );
        }
        if (res.sqliteVersion) {
          notifySqliteVersion(res.sqliteVersion);
        }
        this.transitionLifecyclePhase('ready');
      })
      .catch((err: unknown) => {
        if (this.worker === currentWorker) {
          this.transitionLifecyclePhase('uninitialized');
          this.terminateActiveWorker();
        } else if (!this.isClosed && this.lifecyclePhase !== 'ready') {
          this.transitionLifecyclePhase('uninitialized');
        }
        if (err instanceof Error && err.message === 'WATCHDOG_TIMEOUT') {
          throw new Error('Database worker initialization timed out.');
        }
        throw err instanceof Error ? err : new Error(String(err));
      })
      .finally(() => {
        if (this.initReadyPromise === p) {
          this.initReadyPromise = null;
        }
      });

    this.initReadyPromise = p;
    return p;
  }

  private async ensureInitialized(): Promise<void> {
    if (this.isClosed) {
      throw new Error('Database instance is closed.');
    }
    if (this.isInitialized && this.worker) {
      return;
    }
    await this.initialize();
  }

  public async reconfigure(
    databaseId: DatabaseId,
    options?: ReconfigureDatabaseOptions
  ): Promise<void> {
    if (this.isClosed) {
      throw new Error('Database instance is closed.');
    }

    const nextEpoch = ++this.targetEpoch;
    const nextUseAlt = Boolean(options?.useAltDataset);
    const nextCustomInitSql = options?.customInitSql;
    const clearCustomInitSql = options?.customInitSql === undefined;

    // Immediately cancel any in-flight exec requests from older epochs so they cannot return stale results
    this.rejectStalePendingExecs(nextEpoch);

    if (this.lifecyclePhase === 'ready' && this.worker !== null) {
      this.transitionLifecyclePhase('reconfiguring');
    }

    const prevReconfigure = this.reconfigurePromise ?? Promise.resolve();
    const task = prevReconfigure
      .catch(() => undefined)
      .then(async () => {
        if (this.isClosed) {
          throw new Error('Database instance is closed.');
        }
        if (this.targetEpoch !== nextEpoch) {
          // A newer reconfigure call arrived while waiting in line; skip intermediate reset
          return;
        }

        // Update target configuration before ensureInitialized so if a worker needs to spawn, it uses the target database
        const prevDatabaseId = this._databaseId;
        const prevUseAlt = this.useAltDataset;
        const prevCustomInitSql = this.customInitSql;

        if (!this.isInitialized || !this.worker) {
          this._databaseId = databaseId;
          this.useAltDataset = nextUseAlt;
          this.customInitSql = nextCustomInitSql;
          await this.ensureInitialized();
          return;
        }

        try {
          this.transitionLifecyclePhase('reconfiguring');
          const res = await this.sendRequest(
            {
              type: 'reset',
              databaseId,
              useAltDataset: nextUseAlt,
              customInitSql: nextCustomInitSql,
              clearCustomInitSql,
              epoch: nextEpoch,
            },
            this.timeoutMs,
            false,
            nextEpoch
          );

          if (res.type !== 'reset') {
            throw new Error('Unexpected worker response during reconfigure.');
          }

          if (!res.ok) {
            throw new Error(
              res.error || 'Failed to reconfigure database worker.'
            );
          }

          if (this.targetEpoch === nextEpoch) {
            this._databaseId = databaseId;
            this.useAltDataset = nextUseAlt;
            this.customInitSql = nextCustomInitSql;
          }
          if (!this.isClosed && this.worker !== null) {
            this.transitionLifecyclePhase('ready');
          }
        } catch (err: unknown) {
          // Restore previous config if this epoch was the latest and failed
          if (this.targetEpoch === nextEpoch) {
            this._databaseId = prevDatabaseId;
            this.useAltDataset = prevUseAlt;
            this.customInitSql = prevCustomInitSql;
          }

          if (err instanceof Error && err.message === 'WATCHDOG_TIMEOUT') {
            if (this.initReadyPromise) {
              try {
                await this.initReadyPromise;
              } catch {
                // ignore background recovery failure here; surface reset timeout to caller
              }
            }
            throw new Error('Database reset exceeded 5s and was stopped.');
          }
          if (!this.isClosed && this.lifecyclePhase === 'reconfiguring') {
            this.transitionLifecyclePhase(
              this.worker !== null ? 'ready' : 'uninitialized'
            );
          }
          throw err instanceof Error ? err : new Error(String(err));
        }
      });

    const tracked = task.finally(() => {
      if (this.reconfigurePromise === tracked) {
        this.reconfigurePromise = null;
      }
    });

    this.reconfigurePromise = tracked;
    return tracked;
  }

  public async exec(sql: string): Promise<ExecutionResult> {
    if (this.isClosed) {
      return {
        success: false,
        columns: [],
        values: [],
        executionTimeMs: 0,
        rowCount: 0,
        error: 'Database instance is closed.',
      };
    }

    const trimmed = sql.trim();
    if (!trimmed) {
      return {
        success: false,
        columns: [],
        values: [],
        executionTimeMs: 0,
        rowCount: 0,
        error: 'Query is empty. Please enter a valid SQL statement.',
      };
    }

    const callEpoch = this.targetEpoch;

    try {
      if (this.reconfigurePromise) {
        await this.reconfigurePromise;
      }

      if (this.isClosed) {
        return {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: 'Database instance is closed.',
        };
      }

      if (this.targetEpoch !== callEpoch) {
        this.lifecycleHooks?.onSupersededExec?.();
        return {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: 'Query superseded by database reconfiguration.',
        };
      }

      await this.ensureInitialized();

      if (this.isClosed) {
        return {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: 'Database instance is closed.',
        };
      }

      if (this.targetEpoch !== callEpoch) {
        this.lifecycleHooks?.onSupersededExec?.();
        return {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: 'Query superseded by database reconfiguration.',
        };
      }

      const execPayload: {
        type: 'exec';
        sql: string;
        expectedDatabaseId?: DatabaseId;
        expectedUseAltDataset?: boolean;
        expectedEpoch?: number;
      } = {
        type: 'exec',
        sql: trimmed,
      };

      if (callEpoch > 0) {
        execPayload.expectedDatabaseId = this._databaseId;
        execPayload.expectedUseAltDataset = this.useAltDataset;
        execPayload.expectedEpoch = callEpoch;
      }

      const response = await this.sendRequest(
        execPayload,
        this.timeoutMs,
        false,
        callEpoch
      );

      if (this.targetEpoch !== callEpoch) {
        this.lifecycleHooks?.onSupersededExec?.();
        return {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: 'Query superseded by database reconfiguration.',
        };
      }

      if (response.type === 'exec') {
        return response.result;
      }

      return {
        success: false,
        columns: [],
        values: [],
        executionTimeMs: 0,
        rowCount: 0,
        error: 'Unexpected worker response.',
      };
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'WATCHDOG_TIMEOUT') {
        // Wait for replacement worker re-seeding to complete before returning
        if (this.initReadyPromise) {
          try {
            await this.initReadyPromise;
          } catch {
            // ignore background recovery failure here; next call will retry via ensureInitialized()
          }
        }
        return {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: this.timeoutMs,
          rowCount: 0,
          error:
            'Query exceeded 5s and was stopped (possible infinite recursion)',
        };
      }

      return {
        success: false,
        columns: [],
        values: [],
        executionTimeMs: 0,
        rowCount: 0,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  public async validate(
    question: Question,
    userSql: string,
    solutionSql: string,
    options?: DatabaseValidationOptions
  ): Promise<WorkerValidationPayload> {
    if (this.isClosed) {
      return {
        userResult: {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: 'Database instance is closed.',
        },
        expectedResult: {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: 'Database instance is closed.',
        },
      };
    }

    const trimmedUser = userSql.trim();
    if (!trimmedUser) {
      return {
        userResult: {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: 'Query is empty. Please enter a valid SQL statement.',
        },
        expectedResult: {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: 'Skipped expected query because user query is empty.',
        },
      };
    }

    try {
      await this.ensureInitialized();

      const response = await this.sendRequest(
        {
          type: 'validate',
          question,
          userSql: trimmedUser,
          solutionSql: solutionSql.trim(),
          databaseId: options?.databaseId,
          useAltDataset: options?.useAltDataset,
          customInitSql: options?.customInitSql,
        },
        this.timeoutMs
      );

      if (response.type === 'validate') {
        return response.payload;
      }

      return {
        userResult: {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: 'Unexpected worker response.',
        },
        expectedResult: {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: 'Unexpected worker response.',
        },
      };
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'WATCHDOG_TIMEOUT') {
        if (this.initReadyPromise) {
          try {
            await this.initReadyPromise;
          } catch {
            // ignore background recovery failure here; next call will retry via ensureInitialized()
          }
        }
        return {
          userResult: {
            success: false,
            columns: [],
            values: [],
            executionTimeMs: this.timeoutMs,
            rowCount: 0,
            error:
              'Query exceeded 5s and was stopped (possible infinite recursion)',
          },
          expectedResult: {
            success: false,
            columns: [],
            values: [],
            executionTimeMs: 0,
            rowCount: 0,
            error: 'Validation timed out.',
          },
        };
      }

      const message = err instanceof Error ? err.message : String(err);
      return {
        userResult: {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: message,
        },
        expectedResult: {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: message,
        },
      };
    }
  }

  public async reset(customInitSql?: string): Promise<void> {
    if (this.isClosed) {
      throw new Error('Database instance is closed.');
    }

    if (this.reconfigurePromise) {
      await this.reconfigurePromise;
    }

    await this.ensureInitialized();

    const nextCustomInitSql =
      customInitSql !== undefined ? customInitSql : this.customInitSql;

    try {
      const res = await this.sendRequest(
        {
          type: 'reset',
          databaseId: this._databaseId,
          useAltDataset: this.useAltDataset,
          customInitSql: nextCustomInitSql,
        },
        this.timeoutMs
      );

      if (res.type !== 'reset') {
        throw new Error('Unexpected worker response during reset.');
      }

      if (!res.ok) {
        throw new Error(res.error || 'Failed to reset database worker.');
      }

      this.customInitSql = nextCustomInitSql;
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'WATCHDOG_TIMEOUT') {
        if (this.initReadyPromise) {
          try {
            await this.initReadyPromise;
          } catch {
            // ignore background recovery failure here; surface reset timeout to caller
          }
        }
        throw new Error('Database reset exceeded 5s and was stopped.');
      }
      throw err instanceof Error ? err : new Error(String(err));
    }
  }

  public close(): void {
    this.lifecyclePhase = 'closed';
    this.initReadyPromise = null;
    this.reconfigurePromise = null;
    this.terminateActiveWorker();
    this.rejectAllPending(new Error('Database closed'));
  }
}

export class InMemoryDatabaseInstance implements DatabaseInstance {
  private _databaseId: DatabaseId;
  private useAltDataset: boolean;
  private customInitSql: string | undefined;
  private readonly lifecycleHooks?: WorkerLifecycleHooks;
  private db: SqlJsDatabase | null = null;
  private lifecyclePhase: WorkerLifecyclePhase = 'uninitialized';
  private targetEpoch = 0;
  private reconfigurePromise: Promise<void> | null = null;

  constructor(
    databaseId: DatabaseId,
    useAltDataset = false,
    customInitSql?: string,
    lifecycleHooks?: WorkerLifecycleHooks
  ) {
    this._databaseId = databaseId;
    this.useAltDataset = useAltDataset;
    this.customInitSql = customInitSql;
    this.lifecycleHooks = lifecycleHooks;
  }

  public get databaseId(): DatabaseId {
    return this._databaseId;
  }

  public getEpoch(): number {
    return this.targetEpoch;
  }

  public getLifecyclePhase(): WorkerLifecyclePhase {
    return this.lifecyclePhase;
  }

  private get isClosed(): boolean {
    return this.lifecyclePhase === 'closed';
  }

  public isHealthy(): boolean {
    return !this.isClosed && this.db !== null;
  }

  public async initialize(): Promise<void> {
    if (this.isClosed) {
      throw new Error('Database instance is closed.');
    }
    this.lifecyclePhase = 'initializing';
    this.lifecycleHooks?.onWorkerSpawned?.();
    await this.seed();
    if (!this.isClosed && this.db) {
      this.lifecyclePhase = 'ready';
    }
  }

  private async seed(
    overrideCustomInitSql?: string,
    clearCustomInitSql = false,
    targetDatabaseId = this._databaseId,
    targetUseAltDataset = this.useAltDataset
  ): Promise<void> {
    if (this.isClosed) {
      throw new Error('Database instance is closed.');
    }
    const SQL = await getSqlJs();
    if (this.isClosed) {
      throw new Error('Database instance is closed.');
    }

    const effectiveCustomInitSql = clearCustomInitSql
      ? undefined
      : overrideCustomInitSql !== undefined
      ? overrideCustomInitSql
      : this.customInitSql;

    const nextDb = await createCleanInMemoryDatabase(
      SQL,
      targetDatabaseId,
      targetUseAltDataset,
      effectiveCustomInitSql
    );

    try {
      if (this.isClosed) {
        nextDb.close();
        throw new Error('Database instance is closed.');
      }

      if (this.db) {
        try {
          this.db.close();
        } catch {
          // ignore
        }
      }

      this.db = nextDb;
      this._databaseId = targetDatabaseId;
      this.useAltDataset = targetUseAltDataset;
      this.customInitSql = effectiveCustomInitSql;
    } catch (err) {
      try {
        nextDb.close();
      } catch {
        // ignore
      }
      throw err;
    }
  }

  public async reconfigure(
    databaseId: DatabaseId,
    options?: ReconfigureDatabaseOptions
  ): Promise<void> {
    if (this.isClosed) {
      throw new Error('Database instance is closed.');
    }

    const nextEpoch = ++this.targetEpoch;
    const nextUseAlt = Boolean(options?.useAltDataset);
    const nextCustomInitSql = options?.customInitSql;
    const clearCustomInitSql = options?.customInitSql === undefined;

    const prevReconfigure = this.reconfigurePromise ?? Promise.resolve();
    const task = prevReconfigure
      .catch(() => undefined)
      .then(async () => {
        if (this.isClosed) {
          throw new Error('Database instance is closed.');
        }
        if (this.targetEpoch !== nextEpoch) {
          return;
        }
        this.lifecyclePhase = 'reconfiguring';
        try {
          await this.seed(
            nextCustomInitSql,
            clearCustomInitSql,
            databaseId,
            nextUseAlt
          );
          if (!this.isClosed && this.db) {
            this.lifecyclePhase = 'ready';
          }
        } catch (err) {
          if (!this.isClosed) {
            this.lifecyclePhase = this.db ? 'ready' : 'uninitialized';
          }
          throw err;
        }
      });

    const tracked = task.finally(() => {
      if (this.reconfigurePromise === tracked) {
        this.reconfigurePromise = null;
      }
    });

    this.reconfigurePromise = tracked;
    return tracked;
  }

  public async exec(sql: string): Promise<ExecutionResult> {
    if (this.isClosed) {
      return {
        success: false,
        columns: [],
        values: [],
        executionTimeMs: 0,
        rowCount: 0,
        error: 'Database instance is closed.',
      };
    }

    const trimmed = sql.trim();

    if (!trimmed) {
      return {
        success: false,
        columns: [],
        values: [],
        executionTimeMs: 0,
        rowCount: 0,
        error: 'Query is empty. Please enter a valid SQL statement.',
      };
    }

    const callEpoch = this.targetEpoch;

    if (this.reconfigurePromise) {
      try {
        await this.reconfigurePromise;
      } catch (err: unknown) {
        return {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: err instanceof Error ? err.message : String(err),
        };
      }
    }

    if (this.isClosed) {
      return {
        success: false,
        columns: [],
        values: [],
        executionTimeMs: 0,
        rowCount: 0,
        error: 'Database instance is closed.',
      };
    }

    if (this.targetEpoch !== callEpoch) {
      this.lifecycleHooks?.onSupersededExec?.();
      return {
        success: false,
        columns: [],
        values: [],
        executionTimeMs: 0,
        rowCount: 0,
        error: 'Query superseded by database reconfiguration.',
      };
    }

    if (!this.db) {
      return {
        success: false,
        columns: [],
        values: [],
        executionTimeMs: 0,
        rowCount: 0,
        error: 'Database is not initialized.',
      };
    }

    return executeSqliteQuery(this.db, trimmed, MAX_RETURNED_ROWS).result;
  }

  public async validate(
    question: Question,
    userSql: string,
    solutionSql: string,
    options?: DatabaseValidationOptions
  ): Promise<WorkerValidationPayload> {
    if (this.isClosed) {
      return {
        userResult: {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: 'Database instance is closed.',
        },
        expectedResult: {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: 'Database instance is closed.',
        },
      };
    }

    if (!this.db) {
      return {
        userResult: {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: 'Database is not initialized.',
        },
        expectedResult: {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: 'Database is not initialized.',
        },
      };
    }

    const SQL = await getSqlJs();
    if (this.isClosed) {
      return {
        userResult: {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: 'Database instance is closed.',
        },
        expectedResult: {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: 'Database instance is closed.',
        },
      };
    }

    const targetDatabaseId = options?.databaseId ?? this._databaseId;
    const targetUseAltDataset =
      options?.useAltDataset !== undefined
        ? options.useAltDataset
        : this.useAltDataset;
    const targetCustomInitSql =
      options?.customInitSql !== undefined
        ? options.customInitSql
        : options?.databaseId !== undefined &&
          options.databaseId !== this._databaseId
        ? undefined
        : this.customInitSql;

    return executeIsolatedInMemoryValidation(
      SQL,
      question,
      userSql,
      solutionSql,
      targetDatabaseId,
      targetUseAltDataset,
      targetCustomInitSql
    );
  }

  public async reset(customInitSql?: string): Promise<void> {
    if (this.isClosed) {
      throw new Error('Database instance is closed.');
    }
    if (this.reconfigurePromise) {
      await this.reconfigurePromise;
    }
    await this.seed(customInitSql, false);
  }

  public close(): void {
    const hadDb = this.db !== null;
    this.lifecyclePhase = 'closed';
    this.reconfigurePromise = null;
    if (this.db) {
      try {
        this.db.close();
      } catch {
        // ignore
      }
      this.db = null;
    }
    if (hadDb) {
      this.lifecycleHooks?.onWorkerTerminated?.();
    }
  }
}

async function executeIsolatedInMemoryValidation(
  SQL: SqlJsStatic,
  question: Question,
  userSql: string,
  solutionSql: string,
  databaseId: DatabaseId,
  useAltDataset: boolean,
  customInitSql?: string
): Promise<WorkerValidationPayload> {
  let userDb: SqlJsDatabase | null = null;

  try {
    userDb = await createCleanInMemoryDatabase(
      SQL,
      databaseId,
      useAltDataset,
      customInitSql
    );
    recordValidationDbCreated('user');

    const userFull = executeSqliteQuery(userDb, userSql, MAX_VALIDATION_ROWS);

    const seedOverride =
      customInitSql === undefined
        ? getSeedSqlOverrideForTesting(databaseId, useAltDataset)
        : undefined;

    const cacheKeyInfo = buildReferenceCacheKey({
      questionId: question.id,
      databaseId,
      solutionSql,
      useAltDataset,
      customInitSql,
      seedSqlOverride: seedOverride,
      sqliteVersion: ensureInMemorySqliteVersion(SQL),
      maxValidationRows: MAX_VALIDATION_ROWS,
    });

    const { result: expectedFullResult } =
      await sharedReferenceResultCache.getOrCompute(
        cacheKeyInfo?.key ?? null,
        async () => {
          const expectedDb = await createCleanInMemoryDatabase(
            SQL,
            databaseId,
            useAltDataset,
            customInitSql
          );
          recordValidationDbCreated('expected');
          try {
            return executeSqliteQuery(
              expectedDb,
              solutionSql,
              MAX_VALIDATION_ROWS
            ).result;
          } finally {
            try {
              expectedDb.close();
            } catch {
              // ignore
            }
          }
        },
        cacheKeyInfo
          ? {
              solutionSqlNormalized: cacheKeyInfo.solutionSqlNormalized,
              seedHash: cacheKeyInfo.seedHash,
            }
          : undefined
      );

    const outcome =
      userFull.result.success && expectedFullResult.success
        ? compareResultSets(question, userFull.result, expectedFullResult)
        : undefined;

    return {
      userResult: truncateExecutionResult(userFull.result, MAX_RETURNED_ROWS),
      expectedResult: truncateExecutionResult(
        expectedFullResult,
        MAX_RETURNED_ROWS
      ),
      outcome,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      userResult: {
        success: false,
        columns: [],
        values: [],
        executionTimeMs: 0,
        rowCount: 0,
        error: message,
      },
      expectedResult: {
        success: false,
        columns: [],
        values: [],
        executionTimeMs: 0,
        rowCount: 0,
        error: message,
      },
    };
  } finally {
    if (userDb) {
      try {
        userDb.close();
      } catch {
        // ignore
      }
    }
  }
}

class SharedValidationWorkerManager {
  private instance: WorkerDatabaseInstance | null = null;
  private workerCtor: typeof Worker | undefined = undefined;
  private queue: Promise<unknown> = Promise.resolve();

  public runValidation(
    question: Question,
    userSql: string,
    useAltDataset: boolean
  ): Promise<WorkerValidationPayload> {
    const task = async (): Promise<WorkerValidationPayload> => {
      if (
        typeof Worker === 'undefined' ||
        this.workerCtor !== globalThis.Worker ||
        !this.instance ||
        !this.instance.isHealthy()
      ) {
        this.close();
        this.workerCtor = globalThis.Worker;
        const nextInstance = new WorkerDatabaseInstance(
          question.databaseId,
          false
        );
        try {
          await nextInstance.initialize();
          this.instance = nextInstance;
        } catch (err) {
          nextInstance.close();
          throw err;
        }
      }

      const activeInstance = this.instance;
      const payload = await activeInstance.validate(
        question,
        userSql,
        question.solutionQuery,
        {
          databaseId: question.databaseId,
          useAltDataset,
        }
      );

      if (!activeInstance.isHealthy()) {
        this.close();
      }

      return payload;
    };

    const next = this.queue.then(task, task);
    this.queue = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  }

  public close(): void {
    if (this.instance) {
      try {
        this.instance.close();
      } catch {
        // ignore
      }
      this.instance = null;
    }
  }
}

const sharedValidationWorker = new SharedValidationWorkerManager();

export function closeSharedValidationWorker(): void {
  sharedValidationWorker.close();
}

export async function previewExpectedOutput(
  question: Question
): Promise<ExecutionResult> {
  if (typeof Worker !== 'undefined') {
    const payload = await sharedValidationWorker.runValidation(
      question,
      question.solutionQuery,
      false
    );
    return payload.expectedResult;
  }

  const SQL = await getSqlJs();
  const payload = await executeIsolatedInMemoryValidation(
    SQL,
    question,
    question.solutionQuery,
    question.solutionQuery,
    question.databaseId,
    false
  );
  return payload.expectedResult;
}

export interface WorkspaceWorkerStats {
  workersSpawned: number;
  workersTerminated: number;
  coldInitializations: number;
  warmReconfigurations: number;
  supersededAcquisitions: number;
  supersededExecutions: number;
  activeDatabaseId: DatabaseId | null;
  activeEpoch: number;
  hasWarmWorker: boolean;
}

export interface WorkspaceDatabaseLease extends DatabaseInstance {
  readonly leaseId: number;
  isCurrent: () => boolean;
}

class ManagedWorkspaceLease implements WorkspaceDatabaseLease {
  public readonly leaseId: number;
  private _databaseId: DatabaseId;
  private readonly backing: WorkerDatabaseInstance | InMemoryDatabaseInstance;
  private readonly isCurrentCheck: (leaseId: number) => boolean;
  private readonly onSupersededExec: () => void;
  private closed = false;
  private pendingCancelers = new Set<(reason: string) => void>();

  constructor(
    leaseId: number,
    databaseId: DatabaseId,
    backing: WorkerDatabaseInstance | InMemoryDatabaseInstance,
    isCurrentCheck: (leaseId: number) => boolean,
    onSupersededExec: () => void
  ) {
    this.leaseId = leaseId;
    this._databaseId = databaseId;
    this.backing = backing;
    this.isCurrentCheck = isCurrentCheck;
    this.onSupersededExec = onSupersededExec;
  }

  public get databaseId(): DatabaseId {
    return this._databaseId;
  }

  public isCurrent(): boolean {
    return !this.closed && this.isCurrentCheck(this.leaseId);
  }

  public invalidate(reason: string): void {
    if (this.closed) return;
    this.closed = true;
    const cancelers = Array.from(this.pendingCancelers);
    this.pendingCancelers.clear();
    for (const cancel of cancelers) {
      cancel(reason);
    }
  }

  public async exec(sql: string): Promise<ExecutionResult> {
    if (!this.isCurrent()) {
      this.onSupersededExec();
      return {
        success: false,
        columns: [],
        values: [],
        executionTimeMs: 0,
        rowCount: 0,
        error: 'Database instance is closed or superseded.',
      };
    }

    return new Promise<ExecutionResult>((resolve) => {
      let settled = false;
      const cancel = (reason: string) => {
        if (settled) return;
        settled = true;
        this.pendingCancelers.delete(cancel);
        this.onSupersededExec();
        resolve({
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: reason,
        });
      };

      this.pendingCancelers.add(cancel);

      this.backing
        .exec(sql)
        .then((res) => {
          if (settled) return;
          settled = true;
          this.pendingCancelers.delete(cancel);
          if (!this.isCurrent()) {
            this.onSupersededExec();
            resolve({
              success: false,
              columns: [],
              values: [],
              executionTimeMs: 0,
              rowCount: 0,
              error: 'Query superseded by database reconfiguration.',
            });
            return;
          }
          resolve(res);
        })
        .catch((err: unknown) => {
          if (settled) return;
          settled = true;
          this.pendingCancelers.delete(cancel);
          resolve({
            success: false,
            columns: [],
            values: [],
            executionTimeMs: 0,
            rowCount: 0,
            error: err instanceof Error ? err.message : String(err),
          });
        });
    });
  }

  public async validate(
    question: Question,
    userSql: string,
    solutionSql: string,
    options?: DatabaseValidationOptions
  ): Promise<WorkerValidationPayload> {
    if (!this.isCurrent()) {
      return {
        userResult: {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: 'Database instance is closed or superseded.',
        },
        expectedResult: {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: 'Database instance is closed or superseded.',
        },
      };
    }

    return this.backing.validate(question, userSql, solutionSql, {
      databaseId: options?.databaseId ?? this._databaseId,
      useAltDataset: options?.useAltDataset,
      customInitSql: options?.customInitSql,
    });
  }

  public async reset(customInitSql?: string): Promise<void> {
    if (!this.isCurrent()) {
      throw new Error('Database instance is closed or superseded.');
    }

    return new Promise<void>((resolve, reject) => {
      let settled = false;
      const cancel = (reason: string) => {
        if (settled) return;
        settled = true;
        this.pendingCancelers.delete(cancel);
        reject(new Error(reason));
      };

      this.pendingCancelers.add(cancel);

      this.backing
        .reset(customInitSql)
        .then(() => {
          if (settled) return;
          settled = true;
          this.pendingCancelers.delete(cancel);
          if (!this.isCurrent()) {
            reject(
              new Error('Database reset superseded by workspace transition.')
            );
            return;
          }
          resolve();
        })
        .catch((err: unknown) => {
          if (settled) return;
          settled = true;
          this.pendingCancelers.delete(cancel);
          reject(err instanceof Error ? err : new Error(String(err)));
        });
    });
  }

  public async reconfigure(
    databaseId: DatabaseId,
    options?: ReconfigureDatabaseOptions
  ): Promise<void> {
    if (!this.isCurrent()) {
      throw new Error('Database instance is closed or superseded.');
    }
    await this.backing.reconfigure(databaseId, options);
    if (!this.isCurrent()) {
      throw new Error('Database reconfiguration superseded.');
    }
    this._databaseId = databaseId;
  }

  public close(): void {
    this.invalidate('Database closed');
  }
}

class WorkspaceDatabaseManager {
  private backingInstance:
    | WorkerDatabaseInstance
    | InMemoryDatabaseInstance
    | null = null;
  private workerCtor: typeof Worker | undefined = undefined;
  private currentTimeoutMs: number = WATCHDOG_TIMEOUT_MS;
  private currentLeaseId = 0;
  private activeLease: ManagedWorkspaceLease | null = null;
  private transitionQueue: Promise<unknown> = Promise.resolve();

  private stats = {
    workersSpawned: 0,
    workersTerminated: 0,
    coldInitializations: 0,
    warmReconfigurations: 0,
    supersededAcquisitions: 0,
    supersededExecutions: 0,
  };

  private readonly lifecycleHooks: WorkerLifecycleHooks = {
    onWorkerSpawned: () => {
      this.stats.workersSpawned++;
    },
    onWorkerTerminated: () => {
      this.stats.workersTerminated++;
    },
    onSupersededExec: () => {
      this.stats.supersededExecutions++;
    },
  };

  public acquire(
    databaseId: DatabaseId,
    options?: CreateDatabaseOptions
  ): Promise<WorkspaceDatabaseLease> {
    const leaseId = ++this.currentLeaseId;
    const requestedTimeoutMs = options?.timeoutMs ?? WATCHDOG_TIMEOUT_MS;

    // Immediately invalidate any previous workspace lease so in-flight calls on the previous question cannot resolve stale data
    if (this.activeLease) {
      this.activeLease.invalidate(
        'Database lease superseded by question switch.'
      );
      this.activeLease = null;
    }

    const task = async (): Promise<WorkspaceDatabaseLease> => {
      if (leaseId !== this.currentLeaseId) {
        this.stats.supersededAcquisitions++;
        throw new Error(
          'Workspace database acquisition superseded by a newer request.'
        );
      }

      const useWorker = typeof Worker !== 'undefined';
      const needsNewBacking =
        !this.backingInstance ||
        !this.backingInstance.isHealthy() ||
        this.currentTimeoutMs !== requestedTimeoutMs ||
        (useWorker && this.workerCtor !== globalThis.Worker) ||
        (useWorker &&
          !(this.backingInstance instanceof WorkerDatabaseInstance)) ||
        (!useWorker &&
          !(this.backingInstance instanceof InMemoryDatabaseInstance));

      if (needsNewBacking) {
        this.terminateBackingInstance();
        this.workerCtor = useWorker ? globalThis.Worker : undefined;
        this.currentTimeoutMs = requestedTimeoutMs;

        const nextBacking = useWorker
          ? new WorkerDatabaseInstance(
              databaseId,
              options?.useAltDataset ?? false,
              options?.customInitSql,
              requestedTimeoutMs,
              this.lifecycleHooks
            )
          : new InMemoryDatabaseInstance(
              databaseId,
              options?.useAltDataset ?? false,
              options?.customInitSql,
              this.lifecycleHooks
            );

        try {
          await nextBacking.initialize();
          this.backingInstance = nextBacking;
          this.stats.coldInitializations++;
        } catch (err) {
          nextBacking.close();
          throw err;
        }
      } else {
        // Reuse the warm interactive worker / instance and restore a clean database from the immutable baseline snapshot
        await this.backingInstance!.reconfigure(databaseId, {
          useAltDataset: options?.useAltDataset ?? false,
          customInitSql: options?.customInitSql,
        });
        this.stats.warmReconfigurations++;
      }

      if (leaseId !== this.currentLeaseId) {
        this.stats.supersededAcquisitions++;
        throw new Error(
          'Workspace database acquisition superseded by a newer request.'
        );
      }

      const lease = new ManagedWorkspaceLease(
        leaseId,
        databaseId,
        this.backingInstance!,
        (id) => this.currentLeaseId === id && this.activeLease?.leaseId === id,
        () => {
          this.stats.supersededExecutions++;
        }
      );
      this.activeLease = lease;
      return lease;
    };

    const next = this.transitionQueue.then(task, task);
    this.transitionQueue = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  }

  private terminateBackingInstance(): void {
    if (this.backingInstance) {
      try {
        this.backingInstance.close();
      } catch {
        // ignore
      }
      this.backingInstance = null;
    }
  }

  public close(): void {
    this.currentLeaseId++;
    if (this.activeLease) {
      this.activeLease.invalidate('Database closed');
      this.activeLease = null;
    }
    this.terminateBackingInstance();
  }

  public getStats(): WorkspaceWorkerStats {
    return {
      workersSpawned: this.stats.workersSpawned,
      workersTerminated: this.stats.workersTerminated,
      coldInitializations: this.stats.coldInitializations,
      warmReconfigurations: this.stats.warmReconfigurations,
      supersededAcquisitions: this.stats.supersededAcquisitions,
      supersededExecutions: this.stats.supersededExecutions,
      activeDatabaseId: this.backingInstance?.databaseId ?? null,
      activeEpoch: this.backingInstance?.getEpoch() ?? 0,
      hasWarmWorker: Boolean(
        this.backingInstance && this.backingInstance.isHealthy()
      ),
    };
  }

  public resetStats(): void {
    this.stats = {
      workersSpawned: 0,
      workersTerminated: 0,
      coldInitializations: 0,
      warmReconfigurations: 0,
      supersededAcquisitions: 0,
      supersededExecutions: 0,
    };
  }
}

const sharedWorkspaceDatabaseManager = new WorkspaceDatabaseManager();

export function acquireWorkspaceDatabase(
  databaseId: DatabaseId,
  options?: CreateDatabaseOptions
): Promise<WorkspaceDatabaseLease> {
  return sharedWorkspaceDatabaseManager.acquire(databaseId, options);
}

export function closeSharedWorkspaceWorker(): void {
  sharedWorkspaceDatabaseManager.close();
}

export function getWorkspaceWorkerStats(): WorkspaceWorkerStats {
  return sharedWorkspaceDatabaseManager.getStats();
}

export function resetWorkspaceWorkerStats(): void {
  sharedWorkspaceDatabaseManager.resetStats();
}

export async function createDatabaseInstance(
  databaseId: DatabaseId,
  options?: CreateDatabaseOptions
): Promise<DatabaseInstance> {
  const instance =
    typeof Worker !== 'undefined'
      ? new WorkerDatabaseInstance(
          databaseId,
          options?.useAltDataset ?? false,
          options?.customInitSql,
          options?.timeoutMs ?? WATCHDOG_TIMEOUT_MS
        )
      : new InMemoryDatabaseInstance(
          databaseId,
          options?.useAltDataset ?? false,
          options?.customInitSql
        );

  try {
    await instance.initialize();
    return instance;
  } catch (err) {
    instance.close();
    throw err;
  }
}

export async function executeQueryOnDb(
  db: DatabaseInstance,
  query: string
): Promise<ExecutionResult> {
  return db.exec(query);
}

function safeClose(db: DatabaseInstance | null): void {
  if (!db) return;
  try {
    db.close();
  } catch {
    // Ensure closing one database instance never prevents closing other instances
  }
}

export interface ValidateAnswerOptions {
  createDb?: (
    databaseId: DatabaseId,
    options?: { useAltDataset?: boolean; customInitSql?: string }
  ) => Promise<DatabaseInstance>;
}

async function evaluateDataset(
  createDb:
    | ((
        databaseId: DatabaseId,
        options?: { useAltDataset?: boolean; customInitSql?: string }
      ) => Promise<DatabaseInstance>)
    | undefined,
  question: Question,
  userSql: string,
  useAltDataset: boolean
): Promise<WorkerValidationPayload> {
  if (!createDb) {
    if (typeof Worker !== 'undefined') {
      const payload = await sharedValidationWorker.runValidation(
        question,
        userSql,
        useAltDataset
      );
      const outcome =
        payload.outcome ??
        (payload.userResult.success && payload.expectedResult.success
          ? compareResultSets(
              question,
              payload.userResult,
              payload.expectedResult
            )
          : undefined);
      return {
        userResult: payload.userResult,
        expectedResult: payload.expectedResult,
        outcome,
      };
    }

    const SQL = await getSqlJs();
    return executeIsolatedInMemoryValidation(
      SQL,
      question,
      userSql,
      question.solutionQuery,
      question.databaseId,
      useAltDataset
    );
  }

  let primaryDb: DatabaseInstance | null = null;
  let fallbackExpectedDb: DatabaseInstance | null = null;

  try {
    primaryDb = await createDb(
      question.databaseId,
      useAltDataset ? { useAltDataset: true } : undefined
    );

    if (typeof primaryDb.validate === 'function') {
      const payload = await primaryDb.validate(
        question,
        userSql,
        question.solutionQuery,
        {
          databaseId: question.databaseId,
          useAltDataset,
        }
      );
      const outcome =
        payload.outcome ??
        (payload.userResult.success && payload.expectedResult.success
          ? compareResultSets(
              question,
              payload.userResult,
              payload.expectedResult
            )
          : undefined);
      return {
        userResult: payload.userResult,
        expectedResult: payload.expectedResult,
        outcome,
      };
    }

    // Fallback when a custom DatabaseInstance only implements exec()
    fallbackExpectedDb = await createDb(
      question.databaseId,
      useAltDataset ? { useAltDataset: true } : undefined
    );

    const [userResult, expectedResult] = await Promise.all([
      executeQueryOnDb(primaryDb, userSql),
      executeQueryOnDb(fallbackExpectedDb, question.solutionQuery),
    ]);

    const outcome =
      userResult.success && expectedResult.success
        ? compareResultSets(question, userResult, expectedResult)
        : undefined;

    return {
      userResult,
      expectedResult,
      outcome,
    };
  } finally {
    safeClose(primaryDb);
    safeClose(fallbackExpectedDb);
  }
}

export async function validateUserAnswer(
  question: Question,
  userSql: string,
  options?: ValidateAnswerOptions
): Promise<ValidationResult> {
  const startTime = performance.now();
  const customCreateDb = options?.createDb;

  let datasetsTotal = 1;
  let hasAltDataset = false;
  try {
    const schema = getDatabaseSchema(question.databaseId);
    hasAltDataset = Boolean(schema?.altInitSql);
    datasetsTotal = hasAltDataset ? 2 : 1;
  } catch (err: unknown) {
    const totalTime = Math.round((performance.now() - startTime) * 100) / 100;
    return {
      status: 'error',
      message:
        err instanceof Error
          ? err.message
          : 'Failed to resolve database schema for validation.',
      executionTimeMs: totalTime,
      datasetsPassed: 0,
      datasetsTotal: 1,
    };
  }

  let datasetsPassed = 0;
  let userResult: ExecutionResult | undefined;
  let expectedResult: ExecutionResult | undefined;

  try {
    const primaryPayload = await evaluateDataset(
      customCreateDb,
      question,
      userSql,
      false
    );
    userResult = primaryPayload.userResult;
    expectedResult = primaryPayload.expectedResult;

    const multiStatementNotice = userResult.notice?.includes(
      'Multiple statements detected'
    )
      ? "Multiple statements detected; earlier statements' results were ignored."
      : undefined;

    if (!userResult.success) {
      return {
        status: 'error',
        message: userResult.error || 'SQL execution error.',
        executionTimeMs: userResult.executionTimeMs,
        userResult,
        expectedResult: expectedResult.success ? expectedResult : undefined,
        datasetsPassed: 0,
        datasetsTotal,
        notice: multiStatementNotice,
      };
    }

    if (!expectedResult.success) {
      const totalTime =
        Math.round((performance.now() - startTime) * 100) / 100;
      return {
        status: 'error',
        message:
          'Internal validation error: reference solution failed on primary dataset.',
        executionTimeMs: totalTime,
        userResult,
        expectedResult,
        datasetsPassed: 0,
        datasetsTotal,
        notice: multiStatementNotice,
      };
    }

    const primaryOutcome =
      primaryPayload.outcome ??
      compareResultSets(question, userResult, expectedResult);

    if (primaryOutcome.unverifiable) {
      const totalTime =
        Math.round((performance.now() - startTime) * 100) / 100;
      return {
        status: 'error',
        message: primaryOutcome.message,
        executionTimeMs: totalTime,
        userResult,
        expectedResult,
        datasetsPassed: 0,
        datasetsTotal,
        notice: multiStatementNotice,
      };
    }

    if (!primaryOutcome.passed) {
      const totalTime =
        Math.round((performance.now() - startTime) * 100) / 100;
      const msgWithNotice = multiStatementNotice
        ? `${primaryOutcome.message} (${multiStatementNotice})`
        : primaryOutcome.message;

      return {
        status: 'wrong',
        message: msgWithNotice,
        executionTimeMs: totalTime,
        userResult,
        expectedResult,
        datasetsPassed: 0,
        datasetsTotal,
        notice: multiStatementNotice,
        mismatchDetails: primaryOutcome.mismatchDetails,
      };
    }

    // Primary dataset evaluated and passed
    datasetsPassed = 1;

    // If schema defines altInitSql, validate on hidden second dataset
    if (hasAltDataset) {
      const altPayload = await evaluateDataset(
        customCreateDb,
        question,
        userSql,
        true
      );
      const altUserRes = altPayload.userResult;
      const altExpectedRes = altPayload.expectedResult;

      if (!altExpectedRes.success) {
        const totalTime =
          Math.round((performance.now() - startTime) * 100) / 100;
        return {
          status: 'error',
          message:
            'Internal validation error: reference solution failed on alternate dataset.',
          executionTimeMs: totalTime,
          userResult,
          expectedResult,
          datasetsPassed,
          datasetsTotal,
          notice: multiStatementNotice,
        };
      }

      if (!altUserRes.success) {
        const totalTime =
          Math.round((performance.now() - startTime) * 100) / 100;
        return {
          status: 'wrong',
          message:
            'Your query worked on the sample data but not on a second dataset. Check for hard-coded values.',
          executionTimeMs: totalTime,
          userResult,
          expectedResult,
          datasetsPassed,
          datasetsTotal,
          notice: multiStatementNotice,
          mismatchDetails: {
            type: 'second_dataset',
            explanation: `Second dataset error: ${
              altUserRes.error || 'Execution failed on hidden dataset.'
            }`,
          },
        };
      }

      const altOutcome =
        altPayload.outcome ??
        compareResultSets(question, altUserRes, altExpectedRes);

      if (altOutcome.unverifiable) {
        const totalTime =
          Math.round((performance.now() - startTime) * 100) / 100;
        return {
          status: 'error',
          message: altOutcome.message,
          executionTimeMs: totalTime,
          userResult,
          expectedResult,
          datasetsPassed,
          datasetsTotal,
          notice: multiStatementNotice,
        };
      }

      if (!altOutcome.passed) {
        const totalTime =
          Math.round((performance.now() - startTime) * 100) / 100;
        const failMsg =
          'Your query worked on the sample data but not on a second dataset. Check for hard-coded values.';
        return {
          status: 'wrong',
          message: multiStatementNotice
            ? `${failMsg} (${multiStatementNotice})`
            : failMsg,
          executionTimeMs: totalTime,
          userResult,
          expectedResult,
          datasetsPassed,
          datasetsTotal,
          notice: multiStatementNotice,
          mismatchDetails: {
            type: 'second_dataset',
            explanation: `${failMsg} (${altOutcome.message})`,
            missingRows: altOutcome.mismatchDetails?.missingRows,
            unexpectedRows: altOutcome.mismatchDetails?.unexpectedRows,
          },
        };
      }

      datasetsPassed = 2;
    }

    if (datasetsPassed !== datasetsTotal) {
      const totalTime =
        Math.round((performance.now() - startTime) * 100) / 100;
      return {
        status: 'error',
        message:
          'Internal validation error: not all required datasets were verified.',
        executionTimeMs: totalTime,
        userResult,
        expectedResult,
        datasetsPassed,
        datasetsTotal,
        notice: multiStatementNotice,
      };
    }

    const totalTime = Math.round((performance.now() - startTime) * 100) / 100;
    const datasetBadge = hasAltDataset
      ? 'Passed 2/2 datasets'
      : 'Passed 1/1 dataset';
    const baseSuccessMsg = `Correct! ${datasetBadge} — your query output matches the expected result.`;

    return {
      status: 'correct',
      message: multiStatementNotice
        ? `${baseSuccessMsg} (${multiStatementNotice})`
        : baseSuccessMsg,
      executionTimeMs: totalTime,
      userResult,
      expectedResult,
      datasetsPassed,
      datasetsTotal,
      notice: multiStatementNotice,
    };
  } catch (err: unknown) {
    const totalTime = Math.round((performance.now() - startTime) * 100) / 100;
    const errMsg =
      err instanceof Error && err.message
        ? err.message
        : 'Database worker initialization or execution failed.';
    return {
      status: 'error',
      message: errMsg,
      executionTimeMs: totalTime,
      userResult,
      expectedResult: expectedResult?.success ? expectedResult : undefined,
      datasetsPassed,
      datasetsTotal,
    };
  }
}


