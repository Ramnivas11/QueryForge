import { getDatabaseSchema } from '../data/schemas';
import { DatabaseId, ExecutionResult } from '../types/sql';
import { MAX_VALIDATION_ROWS } from './resultComparison';

export const REFERENCE_CACHE_FORMAT_VERSION = 'v1';
export const DEFAULT_REFERENCE_CACHE_MAX_ENTRIES = 128;
export const DEFAULT_REFERENCE_CACHE_MAX_ROWS_PER_ENTRY = 10_000;
export const DEFAULT_REFERENCE_CACHE_MAX_TOTAL_ROWS = 250_000;

export interface ReferenceCacheConfig {
  maxEntries: number;
  maxRowsPerEntry: number;
  maxTotalRows: number;
}

export interface ReferenceCacheStats extends ReferenceCacheConfig {
  size: number;
  totalCachedRows: number;
  hits: number;
  misses: number;
  evictions: number;
  bypasses: number;
  inFlightDeduplications: number;
}

export interface ValidationDbCreationStats {
  userDbCreated: number;
  expectedDbCreated: number;
  totalDbCreated: number;
}

export interface ReferenceCacheKeyParams {
  questionId: string;
  databaseId: DatabaseId;
  solutionSql: string;
  useAltDataset: boolean;
  customInitSql?: string;
  seedSqlOverride?: string;
  sqliteVersion?: string;
  maxValidationRows?: number;
  cacheFormatVersion?: string;
}

export interface ReferenceCacheVerification {
  solutionSqlNormalized?: string;
  seedHash?: string;
}

interface CachedReferenceEntry {
  key: string;
  result: ExecutionResult;
  rowCount: number;
  solutionSqlNormalized?: string;
  seedHash?: string;
}

/**
 * Computes a fast deterministic 64-bit dual-FNV-1a fingerprint plus byte/char length
 * for SQL seed scripts and solution queries.
 */
export function hashSqlContent(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch ^ (i & 0xff);
    h2 = Math.imul(h2, 0x811c9dc5);
  }
  const u1 = (h1 >>> 0).toString(36);
  const u2 = (h2 >>> 0).toString(36);
  return `${input.length}:${u1}:${u2}`;
}

/**
 * Resolves the effective initialization SQL for a given database and dataset variant.
 * Returns null if the database schema cannot be resolved.
 */
export function resolveEffectiveSeedSql(
  databaseId: DatabaseId,
  useAltDataset: boolean,
  customInitSql?: string
): string | null {
  if (customInitSql !== undefined) {
    return customInitSql;
  }

  try {
    const schema = getDatabaseSchema(databaseId);
    if (!schema) {
      return null;
    }
    const sqlToRun =
      useAltDataset && schema.altInitSql ? schema.altInitSql : schema.initSql;
    return sqlToRun ?? '';
  } catch {
    return null;
  }
}

/**
 * Builds a composite cache key that uniquely identifies a canonical reference output
 * across question ID, database ID, dataset variant, schema/seed revision, normalized
 * solution query, SQLite version, validation row cap, and cache format version.
 */
export function buildReferenceCacheKey(params: ReferenceCacheKeyParams): {
  key: string;
  solutionSqlNormalized: string;
  seedHash: string;
} | null {
  const solutionSqlNormalized = (params.solutionSql ?? '').trim();
  if (!solutionSqlNormalized) {
    return null;
  }

  const effectiveSeedSql =
    params.seedSqlOverride !== undefined
      ? params.seedSqlOverride
      : resolveEffectiveSeedSql(
          params.databaseId,
          params.useAltDataset,
          params.customInitSql
        );

  if (effectiveSeedSql === null) {
    return null;
  }

  const datasetVariant =
    params.customInitSql !== undefined
      ? 'custom'
      : params.useAltDataset
      ? 'alt'
      : 'primary';

  const formatVersion =
    params.cacheFormatVersion || REFERENCE_CACHE_FORMAT_VERSION;
  const engineVersion = (params.sqliteVersion || '3.x').trim() || '3.x';
  const maxRows = params.maxValidationRows ?? MAX_VALIDATION_ROWS;
  const seedHash = hashSqlContent(effectiveSeedSql);
  const solutionHash = hashSqlContent(solutionSqlNormalized);

  const key = [
    `fmt=${formatVersion}`,
    `sqlite=${engineVersion}`,
    `cap=${maxRows}`,
    `q=${params.questionId}`,
    `db=${params.databaseId}`,
    `ds=${datasetVariant}`,
    `seed=${seedHash}`,
    `sol=${solutionHash}`,
  ].join('|');

  return {
    key,
    solutionSqlNormalized,
    seedHash,
  };
}

/**
 * Deep-clones an ExecutionResult so cached reference rows and columns can never be
 * mutated in-place by downstream callers or UI truncation.
 */
export function cloneExecutionResult(result: ExecutionResult): ExecutionResult {
  return {
    ...result,
    columns: [...result.columns],
    values: result.values.map((row) => [...row]),
  };
}

/**
 * Determines whether a reference query ExecutionResult is eligible for canonical caching.
 * Only complete, non-truncated, successful reference outputs within the per-entry row bound
 * may be cached.
 */
export function isCacheableReferenceResult(
  result: ExecutionResult | null | undefined,
  maxRowsPerEntry = DEFAULT_REFERENCE_CACHE_MAX_ROWS_PER_ENTRY
): boolean {
  if (!result || !result.success) {
    return false;
  }
  if (result.truncated) {
    return false;
  }
  if (!Array.isArray(result.columns) || !Array.isArray(result.values)) {
    return false;
  }
  const rowCount = result.values.length;
  const totalRowCount = result.totalRowCount ?? rowCount;
  if (totalRowCount !== rowCount) {
    return false;
  }
  if (rowCount > maxRowsPerEntry) {
    return false;
  }
  return true;
}

export class ReferenceResultCache {
  private entries = new Map<string, CachedReferenceEntry>();
  private inFlight = new Map<string, Promise<ExecutionResult>>();
  private maxEntries: number;
  private maxRowsPerEntry: number;
  private maxTotalRows: number;
  private totalCachedRows = 0;

  private hits = 0;
  private misses = 0;
  private evictions = 0;
  private bypasses = 0;
  private inFlightDeduplications = 0;

  constructor(config?: Partial<ReferenceCacheConfig>) {
    this.maxEntries = Math.max(
      1,
      config?.maxEntries ?? DEFAULT_REFERENCE_CACHE_MAX_ENTRIES
    );
    this.maxRowsPerEntry = Math.max(
      1,
      config?.maxRowsPerEntry ?? DEFAULT_REFERENCE_CACHE_MAX_ROWS_PER_ENTRY
    );
    this.maxTotalRows = Math.max(
      this.maxRowsPerEntry,
      config?.maxTotalRows ?? DEFAULT_REFERENCE_CACHE_MAX_TOTAL_ROWS
    );
  }

  public configure(config: Partial<ReferenceCacheConfig>): void {
    if (config.maxEntries !== undefined) {
      this.maxEntries = Math.max(1, config.maxEntries);
    }
    if (config.maxRowsPerEntry !== undefined) {
      this.maxRowsPerEntry = Math.max(1, config.maxRowsPerEntry);
    }
    if (config.maxTotalRows !== undefined) {
      this.maxTotalRows = Math.max(1, config.maxTotalRows);
    }
    this.evictToBounds(0);
  }

  public get(
    key: string,
    verification?: ReferenceCacheVerification
  ): ExecutionResult | undefined {
    const existing = this.entries.get(key);
    if (!existing) {
      this.misses++;
      return undefined;
    }

    if (
      (verification?.solutionSqlNormalized !== undefined &&
        existing.solutionSqlNormalized !== undefined &&
        existing.solutionSqlNormalized !==
          verification.solutionSqlNormalized) ||
      (verification?.seedHash !== undefined &&
        existing.seedHash !== undefined &&
        existing.seedHash !== verification.seedHash)
    ) {
      this.entries.delete(key);
      this.totalCachedRows = Math.max(
        0,
        this.totalCachedRows - existing.rowCount
      );
      this.misses++;
      return undefined;
    }

    // Refresh LRU order by deleting and re-inserting at the end of the Map
    this.entries.delete(key);
    this.entries.set(key, existing);
    this.hits++;
    return cloneExecutionResult(existing.result);
  }

  public set(
    key: string,
    result: ExecutionResult,
    verification?: ReferenceCacheVerification
  ): boolean {
    if (!isCacheableReferenceResult(result, this.maxRowsPerEntry)) {
      this.bypasses++;
      return false;
    }

    const rowCount = result.values.length;
    if (rowCount > this.maxTotalRows) {
      this.bypasses++;
      return false;
    }

    const prev = this.entries.get(key);
    if (prev) {
      this.entries.delete(key);
      this.totalCachedRows = Math.max(0, this.totalCachedRows - prev.rowCount);
    }

    this.evictToBounds(rowCount);

    const normalizedResult: ExecutionResult = {
      ...cloneExecutionResult(result),
      rowCount,
      totalRowCount: rowCount,
      truncated: false,
    };

    this.entries.set(key, {
      key,
      result: normalizedResult,
      rowCount,
      solutionSqlNormalized: verification?.solutionSqlNormalized,
      seedHash: verification?.seedHash,
    });
    this.totalCachedRows += rowCount;
    return true;
  }

  public async getOrCompute(
    key: string | null,
    computeFn: () => Promise<ExecutionResult> | ExecutionResult,
    verification?: ReferenceCacheVerification
  ): Promise<{ result: ExecutionResult; fromCache: boolean }> {
    if (!key) {
      this.bypasses++;
      const uncached = await computeFn();
      return { result: uncached, fromCache: false };
    }

    const cached = this.get(key, verification);
    if (cached) {
      return { result: cached, fromCache: true };
    }

    const existingPromise = this.inFlight.get(key);
    if (existingPromise) {
      this.inFlightDeduplications++;
      this.hits++;
      // Undo the miss recorded in this.get(key) above since this joined an in-flight computation
      this.misses = Math.max(0, this.misses - 1);
      const sharedResult = await existingPromise;
      return {
        result: cloneExecutionResult(sharedResult),
        fromCache: true,
      };
    }

    const promise = (async () => {
      return await computeFn();
    })();

    this.inFlight.set(key, promise);

    try {
      const computed = await promise;
      this.set(key, computed, verification);
      return {
        result: cloneExecutionResult(computed),
        fromCache: false,
      };
    } finally {
      this.inFlight.delete(key);
    }
  }

  public getOrComputeSync(
    key: string | null,
    computeFn: () => ExecutionResult,
    verification?: ReferenceCacheVerification
  ): { result: ExecutionResult; fromCache: boolean } {
    if (!key) {
      this.bypasses++;
      return { result: computeFn(), fromCache: false };
    }

    const cached = this.get(key, verification);
    if (cached) {
      return { result: cached, fromCache: true };
    }

    const computed = computeFn();
    this.set(key, computed, verification);
    return {
      result: cloneExecutionResult(computed),
      fromCache: false,
    };
  }

  public has(key: string): boolean {
    return this.entries.has(key);
  }

  public clear(resetCounters = true): void {
    this.entries.clear();
    this.inFlight.clear();
    this.totalCachedRows = 0;
    if (resetCounters) {
      this.resetStats();
    }
  }

  public resetStats(): void {
    this.hits = 0;
    this.misses = 0;
    this.evictions = 0;
    this.bypasses = 0;
    this.inFlightDeduplications = 0;
  }

  public getStats(): ReferenceCacheStats {
    return {
      size: this.entries.size,
      totalCachedRows: this.totalCachedRows,
      hits: this.hits,
      misses: this.misses,
      evictions: this.evictions,
      bypasses: this.bypasses,
      inFlightDeduplications: this.inFlightDeduplications,
      maxEntries: this.maxEntries,
      maxRowsPerEntry: this.maxRowsPerEntry,
      maxTotalRows: this.maxTotalRows,
    };
  }

  private evictToBounds(incomingRows: number): void {
    while (
      this.entries.size > 0 &&
      (this.entries.size >= this.maxEntries ||
        (incomingRows > 0 &&
          this.totalCachedRows + incomingRows > this.maxTotalRows) ||
        this.totalCachedRows > this.maxTotalRows)
    ) {
      const oldestKey = this.entries.keys().next().value;
      if (oldestKey === undefined) {
        break;
      }
      const oldestEntry = this.entries.get(oldestKey);
      this.entries.delete(oldestKey);
      if (oldestEntry) {
        this.totalCachedRows = Math.max(
          0,
          this.totalCachedRows - oldestEntry.rowCount
        );
      }
      this.evictions++;
    }
  }
}

export const sharedReferenceResultCache = new ReferenceResultCache();

let userDbCreatedCount = 0;
let expectedDbCreatedCount = 0;

export function recordValidationDbCreated(role: 'user' | 'expected'): void {
  if (role === 'user') {
    userDbCreatedCount++;
  } else {
    expectedDbCreatedCount++;
  }
}

export function getValidationDbCreationStats(): ValidationDbCreationStats {
  return {
    userDbCreated: userDbCreatedCount,
    expectedDbCreated: expectedDbCreatedCount,
    totalDbCreated: userDbCreatedCount + expectedDbCreatedCount,
  };
}

export function resetValidationDbCreationStats(): void {
  userDbCreatedCount = 0;
  expectedDbCreatedCount = 0;
}

export function getReferenceCacheStats(): ReferenceCacheStats {
  return sharedReferenceResultCache.getStats();
}

export function clearReferenceResultCache(resetCounters = true): void {
  sharedReferenceResultCache.clear(resetCounters);
}

export function configureReferenceResultCache(
  config: Partial<ReferenceCacheConfig>
): void {
  sharedReferenceResultCache.configure(config);
}
