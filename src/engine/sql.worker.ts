import initSqlJs, { Database, SqlJsStatic } from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import { DatabaseId, ExecutionResult, Question } from '../types/sql';
import {
  buildReferenceCacheKey,
  recordValidationDbCreated,
  sharedReferenceResultCache,
} from './referenceResultCache';
import {
  compareResultSets,
  countStatements,
  executeSqliteQuery,
  MAX_RETURNED_ROWS,
  MAX_VALIDATION_ROWS,
  truncateExecutionResult,
  WorkerValidationPayload,
} from './resultComparison';
import {
  detectSqliteVersionFromSqlJs,
  getSeedSqlOverrideForTesting,
  sharedSqliteSnapshotCache,
} from './sqliteSnapshotCache';

export { countStatements, MAX_RETURNED_ROWS, MAX_VALIDATION_ROWS };

export type WorkerRequestMessage =
  | {
      id: number;
      type: 'init';
      databaseId: DatabaseId;
      useAltDataset?: boolean;
      customInitSql?: string;
      epoch?: number;
    }
  | {
      id: number;
      type: 'exec';
      sql: string;
      expectedDatabaseId?: DatabaseId;
      expectedUseAltDataset?: boolean;
      expectedEpoch?: number;
    }
  | {
      id: number;
      type: 'validate';
      question: Question;
      userSql: string;
      solutionSql: string;
      databaseId?: DatabaseId;
      useAltDataset?: boolean;
      customInitSql?: string;
    }
  | {
      id: number;
      type: 'reset';
      databaseId?: DatabaseId;
      useAltDataset?: boolean;
      customInitSql?: string;
      clearCustomInitSql?: boolean;
      epoch?: number;
    };

export type WorkerResponseMessage =
  | {
      id: number;
      type: 'init';
      ok: boolean;
      sqliteVersion?: string;
      error?: string;
    }
  | {
      id: number;
      type: 'exec';
      result: ExecutionResult;
      statementCount: number;
    }
  | {
      id: number;
      type: 'validate';
      payload: WorkerValidationPayload;
    }
  | {
      id: number;
      type: 'reset';
      ok: boolean;
      error?: string;
    };

let sqlPromise: Promise<SqlJsStatic> | null = null;
let activeDb: Database | null = null;
let activeDatabaseId: DatabaseId = 'company_hr';
let activeUseAltDataset = false;
let activeCustomInitSql: string | undefined = undefined;
let activeEpoch = 0;
let cachedSqliteVersion: string | undefined = undefined;

async function getSqlJs(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = initSqlJs({
      locateFile: () => wasmUrl,
    }).catch((err: unknown) => {
      sqlPromise = null;
      throw err;
    });
  }
  return sqlPromise;
}

// In a real browser Web Worker context, start loading/compiling the WASM binary
// as soon as the worker module evaluates instead of waiting for the first message round-trip.
if (
  typeof self !== 'undefined' &&
  typeof window === 'undefined' &&
  typeof (self as { postMessage?: unknown }).postMessage === 'function'
) {
  void getSqlJs().catch(() => undefined);
}

function ensureWorkerSqliteVersion(SQL: SqlJsStatic): string {
  if (!cachedSqliteVersion) {
    cachedSqliteVersion = detectSqliteVersionFromSqlJs(SQL);
  }
  return cachedSqliteVersion;
}

async function createCleanDatabase(
  SQL: SqlJsStatic,
  databaseId: DatabaseId,
  useAltDataset: boolean,
  customInitSql?: string
): Promise<Database> {
  const sqliteVersion = ensureWorkerSqliteVersion(SQL);
  const { db } = await sharedSqliteSnapshotCache.createCleanDatabase({
    SQL,
    databaseId,
    useAltDataset,
    customInitSql,
    sqliteVersion,
  });
  return db;
}

async function seedDatabase(
  databaseId: DatabaseId,
  useAltDataset?: boolean,
  customInitSql?: string,
  epoch?: number
): Promise<string> {
  const SQL = await getSqlJs();
  const db = await createCleanDatabase(
    SQL,
    databaseId,
    Boolean(useAltDataset),
    customInitSql
  );

  try {
    const sqliteVersion = ensureWorkerSqliteVersion(SQL);

    if (activeDb) {
      try {
        activeDb.close();
      } catch {
        // ignore close errors
      }
    }

    activeDb = db;
    activeDatabaseId = databaseId;
    activeUseAltDataset = Boolean(useAltDataset);
    activeCustomInitSql = customInitSql;
    if (epoch !== undefined) {
      activeEpoch = epoch;
    }

    return sqliteVersion;
  } catch (err) {
    try {
      db.close();
    } catch {
      // ignore close errors
    }
    throw err;
  }
}

function executeOnActiveDb(
  query: string,
  expectedDatabaseId?: DatabaseId,
  expectedUseAltDataset?: boolean,
  expectedEpoch?: number
): {
  result: ExecutionResult;
  statementCount: number;
} {
  if (!activeDb) {
    return {
      statementCount: 0,
      result: {
        success: false,
        columns: [],
        values: [],
        executionTimeMs: 0,
        rowCount: 0,
        error: 'Database is not initialized.',
      },
    };
  }

  if (
    expectedDatabaseId !== undefined &&
    expectedDatabaseId !== activeDatabaseId
  ) {
    return {
      statementCount: 0,
      result: {
        success: false,
        columns: [],
        values: [],
        executionTimeMs: 0,
        rowCount: 0,
        error: `Stale or mismatched database state: expected "${expectedDatabaseId}", active is "${activeDatabaseId}".`,
      },
    };
  }

  if (
    expectedUseAltDataset !== undefined &&
    expectedUseAltDataset !== activeUseAltDataset
  ) {
    return {
      statementCount: 0,
      result: {
        success: false,
        columns: [],
        values: [],
        executionTimeMs: 0,
        rowCount: 0,
        error: 'Stale or mismatched dataset variant on worker.',
      },
    };
  }

  if (expectedEpoch !== undefined && expectedEpoch !== activeEpoch) {
    return {
      statementCount: 0,
      result: {
        success: false,
        columns: [],
        values: [],
        executionTimeMs: 0,
        rowCount: 0,
        error: 'Query superseded by database reconfiguration.',
      },
    };
  }

  return executeSqliteQuery(activeDb, query, MAX_RETURNED_ROWS);
}

async function validateOnWorker(
  question: Question,
  userSql: string,
  solutionSql: string,
  databaseIdOverride?: DatabaseId,
  useAltDatasetOverride?: boolean,
  customInitSqlOverride?: string
): Promise<WorkerValidationPayload> {
  if (!activeDb) {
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
  let userDb: Database | null = null;

  const targetDatabaseId = databaseIdOverride ?? activeDatabaseId;
  const targetUseAltDataset =
    useAltDatasetOverride !== undefined
      ? useAltDatasetOverride
      : activeUseAltDataset;
  const targetCustomInitSql =
    customInitSqlOverride !== undefined
      ? customInitSqlOverride
      : databaseIdOverride !== undefined &&
        databaseIdOverride !== activeDatabaseId
      ? undefined
      : activeCustomInitSql;

  try {
    userDb = await createCleanDatabase(
      SQL,
      targetDatabaseId,
      targetUseAltDataset,
      targetCustomInitSql
    );
    recordValidationDbCreated('user');

    const userFull = executeSqliteQuery(userDb, userSql, MAX_VALIDATION_ROWS);

    const seedOverride =
      targetCustomInitSql === undefined
        ? getSeedSqlOverrideForTesting(targetDatabaseId, targetUseAltDataset)
        : undefined;

    const cacheKeyInfo = buildReferenceCacheKey({
      questionId: question.id,
      databaseId: targetDatabaseId,
      solutionSql,
      useAltDataset: targetUseAltDataset,
      customInitSql: targetCustomInitSql,
      seedSqlOverride: seedOverride,
      sqliteVersion: ensureWorkerSqliteVersion(SQL),
      maxValidationRows: MAX_VALIDATION_ROWS,
    });

    const { result: expectedFullResult } =
      await sharedReferenceResultCache.getOrCompute(
        cacheKeyInfo?.key ?? null,
        async () => {
          const expectedDb = await createCleanDatabase(
            SQL,
            targetDatabaseId,
            targetUseAltDataset,
            targetCustomInitSql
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
              // ignore close errors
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
        // ignore close errors
      }
    }
  }
}

let messageQueue: Promise<void> = Promise.resolve();

async function processWorkerMessage(msg: WorkerRequestMessage): Promise<void> {
  if (!msg || typeof msg !== 'object' || typeof msg.id !== 'number') {
    return;
  }

  if (msg.type === 'init') {
    try {
      const sqliteVersion = await seedDatabase(
        msg.databaseId,
        msg.useAltDataset,
        msg.customInitSql,
        msg.epoch
      );
      const response: WorkerResponseMessage = {
        id: msg.id,
        type: 'init',
        ok: true,
        sqliteVersion,
      };
      self.postMessage(response);
    } catch (err: unknown) {
      const response: WorkerResponseMessage = {
        id: msg.id,
        type: 'init',
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      };
      self.postMessage(response);
    }
    return;
  }

  if (msg.type === 'reset') {
    try {
      const nextCustomInitSql = msg.clearCustomInitSql
        ? undefined
        : msg.customInitSql !== undefined
        ? msg.customInitSql
        : activeCustomInitSql;
      await seedDatabase(
        msg.databaseId ?? activeDatabaseId,
        msg.useAltDataset ?? activeUseAltDataset,
        nextCustomInitSql,
        msg.epoch
      );
      const response: WorkerResponseMessage = {
        id: msg.id,
        type: 'reset',
        ok: true,
      };
      self.postMessage(response);
    } catch (err: unknown) {
      const response: WorkerResponseMessage = {
        id: msg.id,
        type: 'reset',
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      };
      self.postMessage(response);
    }
    return;
  }

  if (msg.type === 'exec') {
    const { result, statementCount } = executeOnActiveDb(
      msg.sql,
      msg.expectedDatabaseId,
      msg.expectedUseAltDataset,
      msg.expectedEpoch
    );
    const response: WorkerResponseMessage = {
      id: msg.id,
      type: 'exec',
      result,
      statementCount,
    };
    self.postMessage(response);
    return;
  }

  if (msg.type === 'validate') {
    const payload = await validateOnWorker(
      msg.question,
      msg.userSql,
      msg.solutionSql,
      msg.databaseId,
      msg.useAltDataset,
      msg.customInitSql
    );
    const response: WorkerResponseMessage = {
      id: msg.id,
      type: 'validate',
      payload,
    };
    self.postMessage(response);
    return;
  }

  // Unknown request type: respond with an error so the caller rejects immediately
  const fallbackId = (msg as { id: number }).id;
  self.postMessage({
    id: fallbackId,
    type: 'reset',
    ok: false,
    error: `Unknown worker request type: "${String(
      (msg as { type?: unknown }).type
    )}".`,
  } satisfies WorkerResponseMessage);
}

self.onmessage = (event: MessageEvent<WorkerRequestMessage>) => {
  const msg = event.data;
  messageQueue = messageQueue
    .then(() => processWorkerMessage(msg))
    .catch(() => {
      // Errors are handled and reported per-message inside processWorkerMessage
    });
};


