import assert from 'node:assert/strict';
import { getDatabaseSchema } from '../src/data/schemas';
import {
  acquireWorkspaceDatabase,
  buildReferenceCacheKey,
  buildSnapshotCacheKey,
  clearReferenceResultCache,
  clearSeedSqlOverridesForTesting,
  clearSnapshotL1Cache,
  clearSqliteSnapshotCache,
  closeSharedValidationWorker,
  closeSharedWorkspaceWorker,
  compareResultSets,
  configureReferenceResultCache,
  configureSqliteSnapshotCache,
  createDatabaseInstance,
  createMockIndexedDbForTesting,
  DatabaseInstance,
  DEFAULT_REFERENCE_CACHE_MAX_ENTRIES,
  DEFAULT_REFERENCE_CACHE_MAX_ROWS_PER_ENTRY,
  DEFAULT_REFERENCE_CACHE_MAX_TOTAL_ROWS,
  DEFAULT_SNAPSHOT_IDB_TIMEOUT_MS,
  DEFAULT_SNAPSHOT_MAX_CUSTOM_SQL_LENGTH,
  DEFAULT_SNAPSHOT_MAX_ENTRIES,
  DEFAULT_SNAPSHOT_MAX_TOTAL_BYTES,
  executeQueryOnDb,
  flushPendingSnapshotWrites,
  getDetectedSqliteVersion,
  getReferenceCacheStats,
  getSnapshotCacheStats,
  getValidationDbCreationStats,
  getWorkspaceWorkerStats,
  hasValidSqliteHeader,
  hashBinaryBytes,
  InMemoryDatabaseInstance,
  isCacheableReferenceResult,
  MAX_RETURNED_ROWS,
  previewExpectedOutput,
  ReferenceResultCache,
  resetSnapshotCacheStats,
  resetValidationDbCreationStats,
  resetWorkspaceWorkerStats,
  setIndexedDbFactoryForTesting,
  setSeedSqlOverrideForTesting,
  sharedReferenceResultCache,
  SNAPSHOT_FORMAT_VERSION,
  SNAPSHOT_SCHEMA_CATALOG_VERSION,
  SqliteSnapshotCache,
  validateUserAnswer,
  WorkerDatabaseInstance,
} from '../src/engine/sqlEngine';
import type {
  WorkerRequestMessage,
  WorkerResponseMessage,
} from '../src/engine/sql.worker';
import {
  DatabaseId,
  ExecutionResult,
  MockInterviewProfile,
  Question,
  ValidationResult,
} from '../src/types/sql';
import {
  completeSession,
  computeRemainingMs,
  computeRemainingSeconds,
  createInterviewSession,
  createSessionCompletionTracker,
  createSpeedRunSession,
  finalizeInterviewSessionOnce,
  finalizeSpeedRunSessionOnce,
  pauseSession,
  reduceInterviewAnswer,
  reduceSessionTimerTick,
  reduceSpeedRunAnswer,
  reduceToggleSessionPause,
  resetSessionCompletionTrackerForId,
  resumeSession,
} from '../src/utils/sessionReducers';
import {
  SPEED_RUN_BASE_SCORE,
  calculateSpeedBonus,
  calculateStreakBonus,
  clearSavedSpeedRunSession,
  getSpeedRunHighScore,
  getSpeedRunHistory,
  saveSpeedRunHighScore,
} from '../src/utils/speedRunHelper';

const baseQuestion: Question = {
  id: 'q-test-001',
  title: 'Active Employees Test',
  difficulty: 'Easy',
  topic: 'Fundamentals & SELECT',
  databaseId: 'company_hr',
  description: 'Retrieve all columns for active employees.',
  requiredColumns: [
    'emp_id',
    'first_name',
    'last_name',
    'dept_id',
    'manager_id',
    'hire_date',
    'salary',
    'status',
  ],
  orderMatters: false,
  starterQuery: 'SELECT * FROM employees;',
  solutionQuery: "SELECT * FROM employees WHERE status = 'Active';",
  hint: 'Filter by status.',
  explanation: 'Select active employees.',
};

interface TrackedDbFactory {
  createDb: (
    databaseId: DatabaseId,
    options?: { useAltDataset?: boolean; customInitSql?: string }
  ) => Promise<DatabaseInstance>;
  instances: Array<{
    databaseId: DatabaseId;
    useAltDataset: boolean;
    closedCount: number;
  }>;
}

function createTrackedDbFactory(
  customHandler?: (
    callIndex: number,
    databaseId: DatabaseId,
    options?: { useAltDataset?: boolean; customInitSql?: string }
  ) => Promise<DatabaseInstance> | undefined,
  includeValidate = true
): TrackedDbFactory {
  const instances: TrackedDbFactory['instances'] = [];
  let callCount = 0;

  const createDb = async (
    databaseId: DatabaseId,
    options?: { useAltDataset?: boolean; customInitSql?: string }
  ): Promise<DatabaseInstance> => {
    const currentCall = ++callCount;
    if (customHandler) {
      const override = customHandler(currentCall, databaseId, options);
      if (override) {
        const inst = await override;
        const record = {
          databaseId,
          useAltDataset: Boolean(options?.useAltDataset),
          closedCount: 0,
        };
        instances.push(record);
        const origClose = inst.close.bind(inst);
        return {
          ...inst,
          databaseId: inst.databaseId,
          exec: inst.exec.bind(inst),
          validate:
            includeValidate && inst.validate
              ? inst.validate.bind(inst)
              : undefined,
          reset: inst.reset.bind(inst),
          close: () => {
            record.closedCount++;
            origClose();
          },
        };
      }
    }

    const realDb = await createDatabaseInstance(databaseId, options);
    const record = {
      databaseId,
      useAltDataset: Boolean(options?.useAltDataset),
      closedCount: 0,
    };
    instances.push(record);

    return {
      databaseId: realDb.databaseId,
      exec: (sql: string) => realDb.exec(sql),
      validate:
        includeValidate && realDb.validate
          ? (q: Question, u: string, s: string) => realDb.validate!(q, u, s)
          : undefined,
      reset: (customInitSql?: string) => realDb.reset(customInitSql),
      close: () => {
        record.closedCount++;
        realDb.close();
      },
    };
  };

  return { createDb, instances };
}

async function testCorrectQueryOnBothDatasets(): Promise<void> {
  const tracker = createTrackedDbFactory();
  const res = await validateUserAnswer(
    baseQuestion,
    "SELECT * FROM employees WHERE status = 'Active';",
    { createDb: tracker.createDb }
  );

  assert.equal(res.status, 'correct');
  assert.equal(res.datasetsPassed, 2);
  assert.equal(res.datasetsTotal, 2);
  assert.equal(res.userResult?.success, true);
  assert.equal(res.expectedResult?.success, true);
  assert.equal(tracker.instances.length, 2);
  for (const inst of tracker.instances) {
    assert.equal(
      inst.closedCount,
      1,
      'Every created database instance must be closed exactly once'
    );
  }
}

async function testIncorrectQueryOnPrimaryDataset(): Promise<void> {
  // 1. Query that returns wrong rows on primary dataset
  const trackerWrong = createTrackedDbFactory();
  const wrongRes = await validateUserAnswer(
    baseQuestion,
    "SELECT * FROM employees WHERE status = 'Inactive';",
    { createDb: trackerWrong.createDb }
  );

  assert.equal(wrongRes.status, 'wrong');
  assert.equal(wrongRes.datasetsPassed, 0);
  assert.equal(wrongRes.datasetsTotal, 2);
  assert.ok(wrongRes.mismatchDetails);
  assert.equal(trackerWrong.instances.length, 1);
  for (const inst of trackerWrong.instances) {
    assert.equal(inst.closedCount, 1);
  }

  // 2. Query with SQL syntax error on primary dataset
  const trackerErr = createTrackedDbFactory();
  const errRes = await validateUserAnswer(
    baseQuestion,
    'SELECT * FORM employees;',
    { createDb: trackerErr.createDb }
  );

  assert.equal(errRes.status, 'error');
  assert.equal(errRes.datasetsPassed, 0);
  assert.equal(errRes.datasetsTotal, 2);
  assert.equal(trackerErr.instances.length, 1);
  for (const inst of trackerErr.instances) {
    assert.equal(inst.closedCount, 1);
  }
}

async function testPassPrimaryFailAlternateDataset(): Promise<void> {
  const emp101Question: Question = {
    ...baseQuestion,
    id: 'q-test-emp101',
    requiredColumns: ['first_name'],
    solutionQuery: 'SELECT first_name FROM employees WHERE emp_id = 101;',
  };

  // Hardcoded 'Sarah' matches primary dataset (emp_id 101 is Sarah)
  // but fails alternate dataset (emp_id 101 is Elena)
  const tracker = createTrackedDbFactory();
  const res = await validateUserAnswer(
    emp101Question,
    "SELECT 'Sarah' AS first_name;",
    { createDb: tracker.createDb }
  );

  assert.equal(res.status, 'wrong');
  assert.equal(res.datasetsPassed, 1);
  assert.equal(res.datasetsTotal, 2);
  assert.equal(res.mismatchDetails?.type, 'second_dataset');
  assert.equal(tracker.instances.length, 2);
  for (const inst of tracker.instances) {
    assert.equal(inst.closedCount, 1);
  }

  // User query that throws a SQLite runtime error (integer overflow) only on alternate dataset
  const trackerRuntime = createTrackedDbFactory();
  const runtimeSql = `
    SELECT first_name FROM employees
    WHERE emp_id = 101
      AND (SELECT CASE WHEN COUNT(*) > 0 THEN 1 ELSE ABS(-9223372036854775808) END FROM employees WHERE first_name = 'Sarah') = 1;
  `;
  const runtimeRes = await validateUserAnswer(emp101Question, runtimeSql, {
    createDb: trackerRuntime.createDb,
  });

  assert.equal(runtimeRes.status, 'wrong');
  assert.equal(runtimeRes.datasetsPassed, 1);
  assert.equal(runtimeRes.datasetsTotal, 2);
  assert.equal(runtimeRes.mismatchDetails?.type, 'second_dataset');
  assert.equal(trackerRuntime.instances.length, 2);
  for (const inst of trackerRuntime.instances) {
    assert.equal(inst.closedCount, 1);
  }
}

async function testReferenceSolutionFailsOnPrimaryDataset(): Promise<void> {
  const brokenPrimaryQuestion: Question = {
    ...baseQuestion,
    id: 'q-test-broken-primary',
    requiredColumns: ['dept_id', 'dept_name'],
    solutionQuery:
      'SELECT dept_id, dept_name FROM non_existent_reference_table;',
  };

  const tracker = createTrackedDbFactory();
  const res = await validateUserAnswer(
    brokenPrimaryQuestion,
    'SELECT dept_id, dept_name FROM departments;',
    { createDb: tracker.createDb }
  );

  assert.equal(res.status, 'error');
  assert.notEqual(res.status, 'correct');
  assert.equal(res.datasetsPassed, 0);
  assert.equal(res.datasetsTotal, 2);
  assert.match(res.message, /Internal validation error/i);
  assert.match(res.message, /primary dataset/i);
  assert.ok(
    !res.message.includes('non_existent_reference_table'),
    'Should not leak internal reference SQL table names in user-facing error message'
  );
  assert.equal(tracker.instances.length, 1);
  for (const inst of tracker.instances) {
    assert.equal(inst.closedCount, 1);
  }
}

async function testReferenceSolutionFailsOnAlternateDataset(): Promise<void> {
  const brokenAltRefQuestion: Question = {
    ...baseQuestion,
    id: 'q-test-broken-alt-ref',
    requiredColumns: ['dept_id', 'dept_name'],
    solutionQuery: `
      SELECT dept_id, dept_name FROM departments
      WHERE (
        SELECT CASE WHEN COUNT(*) > 0 THEN 1 ELSE ABS(-9223372036854775808) END
        FROM employees
        WHERE first_name = 'Sarah'
      ) = 1;
    `,
  };

  const tracker = createTrackedDbFactory();
  const res = await validateUserAnswer(
    brokenAltRefQuestion,
    'SELECT dept_id, dept_name FROM departments;',
    { createDb: tracker.createDb }
  );

  assert.equal(
    res.status,
    'error',
    'Must return error when reference solution fails on alternate dataset, never correct'
  );
  assert.notEqual(res.status, 'correct');
  assert.equal(res.datasetsPassed, 1);
  assert.equal(res.datasetsTotal, 2);
  assert.match(res.message, /Internal validation error/i);
  assert.match(res.message, /alternate dataset/i);
  assert.equal(tracker.instances.length, 2);
  for (const inst of tracker.instances) {
    assert.equal(inst.closedCount, 1);
  }
}

async function testWorkerInitializationAndExecutionFailures(): Promise<void> {
  // 1. Fallback path: Primary dataset initialization failure on second DB creation (ensuring first DB is closed)
  const trackerPrimaryInitFail = createTrackedDbFactory((callIndex) => {
    if (callIndex === 2) {
      return Promise.reject(
        new Error('Worker failed to initialize on primary')
      );
    }
    return undefined;
  }, false);

  const primaryInitFailRes = await validateUserAnswer(
    baseQuestion,
    "SELECT * FROM employees WHERE status = 'Active';",
    { createDb: trackerPrimaryInitFail.createDb }
  );

  assert.equal(primaryInitFailRes.status, 'error');
  assert.equal(primaryInitFailRes.datasetsPassed, 0);
  assert.equal(primaryInitFailRes.datasetsTotal, 2);
  assert.match(primaryInitFailRes.message, /Worker failed to initialize/i);
  assert.equal(trackerPrimaryInitFail.instances.length, 1);
  assert.equal(
    trackerPrimaryInitFail.instances[0].closedCount,
    1,
    'First DB instance must be closed in finally when second DB initialization throws'
  );

  // 2. Alternate dataset initialization failure after primary dataset passed
  const trackerAltInitFail = createTrackedDbFactory((callIndex) => {
    if (callIndex === 2) {
      return Promise.reject(
        new Error('Worker failed to initialize on alternate dataset')
      );
    }
    return undefined;
  }, true);

  const altInitFailRes = await validateUserAnswer(
    baseQuestion,
    "SELECT * FROM employees WHERE status = 'Active';",
    { createDb: trackerAltInitFail.createDb }
  );

  assert.equal(altInitFailRes.status, 'error');
  assert.equal(altInitFailRes.datasetsPassed, 1);
  assert.equal(altInitFailRes.datasetsTotal, 2);
  assert.match(
    altInitFailRes.message,
    /Worker failed to initialize on alternate dataset/i
  );
  assert.equal(trackerAltInitFail.instances.length, 1);
  for (const inst of trackerAltInitFail.instances) {
    assert.equal(
      inst.closedCount,
      1,
      'Opened primary DB instance must be closed when alternate init throws'
    );
  }

  // 3. Simulated global Worker testing WorkerDatabaseInstance init failure & termination
  const originalWorker = globalThis.Worker;
  let terminatedCount = 0;

  class FailingInitMockWorker {
    public onmessage:
      | ((ev: MessageEvent<WorkerResponseMessage>) => void)
      | null = null;
    public onerror: ((ev: ErrorEvent) => void) | null = null;

    postMessage(msg: WorkerRequestMessage): void {
      setTimeout(() => {
        if (msg.type === 'init') {
          this.onmessage?.({
            data: {
              id: msg.id,
              type: 'init',
              ok: false,
              error: 'Simulated WASM worker boot failure',
            },
          } as MessageEvent<WorkerResponseMessage>);
        }
      }, 5);
    }

    terminate(): void {
      terminatedCount++;
    }
  }

  try {
    globalThis.Worker = FailingInitMockWorker as unknown as typeof Worker;
    const workerFailRes = await validateUserAnswer(
      baseQuestion,
      "SELECT * FROM employees WHERE status = 'Active';"
    );
    assert.equal(workerFailRes.status, 'error');
    assert.equal(workerFailRes.datasetsPassed, 0);
    assert.match(
      workerFailRes.message,
      /Simulated WASM worker boot failure/i
    );
    assert.equal(
      terminatedCount,
      1,
      'Worker must be terminated when WorkerDatabaseInstance.initialize() fails'
    );
  } finally {
    globalThis.Worker = originalWorker;
  }

  // 4. Simulated global Worker testing WorkerDatabaseInstance execution error during validate
  let execWorkerTerminatedCount = 0;
  class FailingExecMockWorker {
    public onmessage:
      | ((ev: MessageEvent<WorkerResponseMessage>) => void)
      | null = null;
    public onerror: ((ev: ErrorEvent) => void) | null = null;

    postMessage(msg: WorkerRequestMessage): void {
      setTimeout(() => {
        if (msg.type === 'init') {
          this.onmessage?.({
            data: {
              id: msg.id,
              type: 'init',
              ok: true,
              sqliteVersion: '3.45.0',
            },
          } as MessageEvent<WorkerResponseMessage>);
        } else if (msg.type === 'exec' || msg.type === 'validate') {
          this.onerror?.({
            message: 'Simulated worker crash during query execution',
          } as ErrorEvent);
        }
      }, 5);
    }

    terminate(): void {
      execWorkerTerminatedCount++;
    }
  }

  try {
    globalThis.Worker = FailingExecMockWorker as unknown as typeof Worker;
    const execFailRes = await validateUserAnswer(
      baseQuestion,
      "SELECT * FROM employees WHERE status = 'Active';"
    );
    assert.equal(execFailRes.status, 'error');
    assert.equal(execFailRes.datasetsPassed, 0);
    assert.match(
      execFailRes.message,
      /Simulated worker crash during query execution/i
    );
    assert.equal(
      execWorkerTerminatedCount,
      1,
      'Validation worker must be terminated in finally'
    );
  } finally {
    globalThis.Worker = originalWorker;
  }
}

async function testMatchingFirst1000RowsDifferentBeyondLimit(): Promise<void> {
  // Query generating 1,200 rows:
  // Expected: rows 1..1200 have val = n
  // User: rows 1..1000 have val = n, but rows 1001..1200 have val = n + 999999
  const largeQuestion: Question = {
    ...baseQuestion,
    id: 'q-test-large-diff-beyond-1000',
    requiredColumns: ['n', 'val'],
    orderMatters: false,
    solutionQuery: `
      WITH RECURSIVE seq(n) AS (
        SELECT 1
        UNION ALL
        SELECT n + 1 FROM seq WHERE n < 1200
      )
      SELECT n, n AS val FROM seq;
    `,
  };

  const userDifferentAfter1000Sql = `
    WITH RECURSIVE seq(n) AS (
      SELECT 1
      UNION ALL
      SELECT n + 1 FROM seq WHERE n < 1200
    )
    SELECT n, CASE WHEN n <= 1000 THEN n ELSE n + 999999 END AS val FROM seq;
  `;

  const res = await validateUserAnswer(
    largeQuestion,
    userDifferentAfter1000Sql
  );

  assert.equal(
    res.status,
    'wrong',
    'Query matching first 1,000 rows but differing at row 1,001+ must be graded wrong'
  );
  assert.equal(res.datasetsPassed, 0);
  assert.equal(res.mismatchDetails?.type, 'value_mismatch');
  // Display results transferred back are still capped at 1,000 rows
  assert.equal(res.userResult?.values.length, MAX_RETURNED_ROWS);
  assert.equal(res.userResult?.totalRowCount, 1200);
  assert.equal(res.userResult?.truncated, true);
  assert.equal(res.expectedResult?.values.length, MAX_RETURNED_ROWS);
  assert.equal(res.expectedResult?.totalRowCount, 1200);
  assert.equal(res.expectedResult?.truncated, true);
}

async function testResultsWithDifferentTotalRowCounts(): Promise<void> {
  // Expected produces 1,500 rows; user produces 1,200 rows (both exceed 1,000-row display limit)
  const countQuestion: Question = {
    ...baseQuestion,
    id: 'q-test-diff-total-row-counts',
    requiredColumns: ['n'],
    orderMatters: false,
    solutionQuery: `
      WITH RECURSIVE seq(n) AS (
        SELECT 1
        UNION ALL
        SELECT n + 1 FROM seq WHERE n < 1500
      )
      SELECT n FROM seq;
    `,
  };

  const user1200Sql = `
    WITH RECURSIVE seq(n) AS (
      SELECT 1
      UNION ALL
      SELECT n + 1 FROM seq WHERE n < 1200
    )
    SELECT n FROM seq;
  `;

  const res = await validateUserAnswer(countQuestion, user1200Sql);
  assert.equal(res.status, 'wrong');
  assert.equal(res.mismatchDetails?.type, 'row_count');
  assert.equal(res.mismatchDetails?.expectedCount, 1500);
  assert.equal(res.mismatchDetails?.actualCount, 1200);
  assert.match(res.message, /Expected 1500 row\(s\), but got 1200/);

  // Also verify direct compareResultSets when truncated UI results have different totalRowCount
  const truncatedUser: ExecutionResult = {
    success: true,
    columns: ['n'],
    values: Array.from({ length: 1000 }, (_, i) => [i + 1]),
    executionTimeMs: 1,
    rowCount: 1000,
    totalRowCount: 1200,
    truncated: true,
  };
  const truncatedExpected: ExecutionResult = {
    success: true,
    columns: ['n'],
    values: Array.from({ length: 1000 }, (_, i) => [i + 1]),
    executionTimeMs: 1,
    rowCount: 1000,
    totalRowCount: 1500,
    truncated: true,
  };

  const directOutcome = compareResultSets(
    countQuestion,
    truncatedUser,
    truncatedExpected
  );
  assert.equal(directOutcome.passed, false);
  assert.equal(directOutcome.unverifiable, undefined);
  assert.equal(directOutcome.mismatchDetails?.type, 'row_count');
  assert.equal(directOutcome.mismatchDetails?.expectedCount, 1500);
  assert.equal(directOutcome.mismatchDetails?.actualCount, 1200);
}

async function testIdenticalCompleteResultsExceeding1000Rows(): Promise<void> {
  const largeCorrectQuestion: Question = {
    ...baseQuestion,
    id: 'q-test-large-correct',
    requiredColumns: ['n', 'label'],
    orderMatters: false,
    solutionQuery: `
      WITH RECURSIVE seq(n) AS (
        SELECT 1
        UNION ALL
        SELECT n + 1 FROM seq WHERE n < 1500
      )
      SELECT n, 'row_' || n AS label FROM seq;
    `,
  };

  // Normal UI query execution still caps returned display rows to 1,000
  const db = await createDatabaseInstance('company_hr');
  try {
    const uiExecRes = await executeQueryOnDb(
      db,
      largeCorrectQuestion.solutionQuery
    );
    assert.equal(uiExecRes.success, true);
    assert.equal(uiExecRes.values.length, MAX_RETURNED_ROWS);
    assert.equal(uiExecRes.rowCount, MAX_RETURNED_ROWS);
    assert.equal(uiExecRes.totalRowCount, 1500);
    assert.equal(uiExecRes.truncated, true);
  } finally {
    db.close();
  }

  // Validation compares all 1,500 rows before truncating display output to 1,000 rows
  const res = await validateUserAnswer(
    largeCorrectQuestion,
    largeCorrectQuestion.solutionQuery
  );

  assert.equal(res.status, 'correct');
  assert.equal(res.datasetsPassed, 2);
  assert.equal(res.datasetsTotal, 2);
  assert.equal(res.userResult?.values.length, MAX_RETURNED_ROWS);
  assert.equal(res.userResult?.totalRowCount, 1500);
  assert.equal(res.userResult?.truncated, true);
  assert.equal(res.expectedResult?.values.length, MAX_RETURNED_ROWS);
  assert.equal(res.expectedResult?.totalRowCount, 1500);
  assert.equal(res.expectedResult?.truncated, true);
}

async function testDuplicateRowsAndUnorderedComparisons(): Promise<void> {
  // 1. Unordered > 1,000 rows with duplicate values, NULLs, and float tolerance
  const unorderedLargeQuestion: Question = {
    ...baseQuestion,
    id: 'q-test-unordered-duplicates',
    requiredColumns: ['bucket', 'nullable_col', 'metric'],
    orderMatters: false,
    solutionQuery: `
      WITH RECURSIVE seq(n) AS (
        SELECT 1
        UNION ALL
        SELECT n + 1 FROM seq WHERE n < 1300
      )
      SELECT
        n % 50 AS bucket,
        CASE WHEN n % 3 = 0 THEN NULL ELSE 'val_' || (n % 10) END AS nullable_col,
        ROUND(n * 0.1, 2) AS metric
      FROM seq
      ORDER BY n ASC;
    `,
  };

  // Same multiset returned in reverse order with only floating-point representation noise.
  const userReverseOrderSql = `
    WITH RECURSIVE seq(n) AS (
      SELECT 1
      UNION ALL
      SELECT n + 1 FROM seq WHERE n < 1300
    )
    SELECT
      n % 50 AS bucket,
      CASE WHEN n % 3 = 0 THEN NULL ELSE 'val_' || (n % 10) END AS nullable_col,
      ROUND(n * 0.1, 2) + 0.000000001 AS metric
    FROM seq
    ORDER BY n DESC;
  `;

  const passRes = await validateUserAnswer(
    unorderedLargeQuestion,
    userReverseOrderSql
  );
  assert.equal(passRes.status, 'correct');
  assert.equal(passRes.datasetsPassed, 2);

  // 2. Duplicate multiplicity mismatch (same distinct values, different duplicate counts beyond row 1,000)
  const userWrongMultiplicitySql = `
    WITH RECURSIVE seq(n) AS (
      SELECT 1
      UNION ALL
      SELECT n + 1 FROM seq WHERE n < 1300
    )
    SELECT
      CASE WHEN n = 1250 THEN 999 ELSE n % 50 END AS bucket,
      CASE WHEN n % 3 = 0 THEN NULL ELSE 'val_' || (n % 10) END AS nullable_col,
      ROUND(n * 0.1, 2) AS metric
    FROM seq
    ORDER BY n ASC;
  `;

  const failMultiplicityRes = await validateUserAnswer(
    unorderedLargeQuestion,
    userWrongMultiplicitySql
  );
  assert.equal(failMultiplicityRes.status, 'wrong');
  assert.equal(failMultiplicityRes.mismatchDetails?.type, 'value_mismatch');

  // 3. Type-aware equality: number 1 vs string '1' must not match
  const typeQuestion: Question = {
    ...baseQuestion,
    id: 'q-test-types',
    requiredColumns: ['v'],
    orderMatters: false,
    solutionQuery: 'SELECT 1 AS v;',
  };
  const typeMismatchRes = await validateUserAnswer(
    typeQuestion,
    "SELECT '1' AS v;"
  );
  assert.equal(typeMismatchRes.status, 'wrong');
}

async function testOrderSensitiveComparisons(): Promise<void> {
  // Order matters: 1,200 rows where rows 1..1000 are in the exact same order,
  // but rows 1,001 and 1,002 are swapped!
  const orderedLargeQuestion: Question = {
    ...baseQuestion,
    id: 'q-test-ordered-large',
    requiredColumns: ['n'],
    orderMatters: true,
    solutionQuery: `
      WITH RECURSIVE seq(n) AS (
        SELECT 1
        UNION ALL
        SELECT n + 1 FROM seq WHERE n < 1200
      )
      SELECT n FROM seq ORDER BY n ASC;
    `,
  };

  const swappedBeyond1000Sql = `
    WITH RECURSIVE seq(n) AS (
      SELECT 1
      UNION ALL
      SELECT n + 1 FROM seq WHERE n < 1200
    )
    SELECT
      CASE
        WHEN n = 1001 THEN 1002
        WHEN n = 1002 THEN 1001
        ELSE n
      END AS n
    FROM seq
    ORDER BY seq.n ASC;
  `;

  const failOrderRes = await validateUserAnswer(
    orderedLargeQuestion,
    swappedBeyond1000Sql
  );
  assert.equal(
    failOrderRes.status,
    'wrong',
    'Order mismatch beyond row 1,000 must be detected when orderMatters is true'
  );
  assert.equal(failOrderRes.mismatchDetails?.type, 'order_mismatch');
  assert.equal(failOrderRes.mismatchDetails?.sampleDifference?.rowIndex, 1000);

  // Correct order across all 1,200 rows passes
  const passOrderRes = await validateUserAnswer(
    orderedLargeQuestion,
    orderedLargeQuestion.solutionQuery
  );
  assert.equal(passOrderRes.status, 'correct');
  assert.equal(passOrderRes.datasetsPassed, 2);
}

async function testTruncatedUiResultsNeverFalsePositive(): Promise<void> {
  const largeQuestion: Question = {
    ...baseQuestion,
    id: 'q-test-truncated-ui-guard',
    requiredColumns: ['n'],
    orderMatters: false,
    solutionQuery: `
      WITH RECURSIVE seq(n) AS (
        SELECT 1
        UNION ALL
        SELECT n + 1 FROM seq WHERE n < 1500
      )
      SELECT n FROM seq;
    `,
  };

  // 1. Direct compareResultSets call with two truncated 1,000-row results that have identical
  // first 1,000 rows and identical totalRowCount (1,500) must NOT return passed: true
  const truncatedA: ExecutionResult = {
    success: true,
    columns: ['n'],
    values: Array.from({ length: 1000 }, (_, i) => [i + 1]),
    executionTimeMs: 1,
    rowCount: 1000,
    totalRowCount: 1500,
    truncated: true,
  };
  const truncatedB: ExecutionResult = {
    success: true,
    columns: ['n'],
    values: Array.from({ length: 1000 }, (_, i) => [i + 1]),
    executionTimeMs: 1,
    rowCount: 1000,
    totalRowCount: 1500,
    truncated: true,
  };

  const directComparison = compareResultSets(
    largeQuestion,
    truncatedA,
    truncatedB
  );
  assert.equal(
    directComparison.passed,
    false,
    'compareResultSets must never declare truncated results equivalent'
  );
  assert.equal(directComparison.unverifiable, true);
  assert.match(directComparison.message, /truncated/i);

  // 2. End-to-end validateUserAnswer when using a custom DatabaseInstance that only provides
  // truncated UI exec() (no full-result validate() method) must return status: 'error', never 'correct'
  const execOnlyTracker = createTrackedDbFactory(undefined, false);
  const res = await validateUserAnswer(
    largeQuestion,
    largeQuestion.solutionQuery,
    { createDb: execOnlyTracker.createDb }
  );

  assert.equal(
    res.status,
    'error',
    'validateUserAnswer must return status: error when only truncated UI results are available'
  );
  assert.notEqual(res.status, 'correct');
  assert.equal(res.datasetsPassed, 0);
  assert.match(res.message, /truncated/i);
  for (const inst of execOnlyTracker.instances) {
    assert.equal(inst.closedCount, 1);
  }
}

async function testSuccessfulReset(): Promise<void> {
  // 1. InMemoryDatabaseInstance: reset after destructive mutation and reset with customInitSql & altDataset
  const db = await createDatabaseInstance('company_hr');
  try {
    const initialCount = await db.exec('SELECT COUNT(*) AS cnt FROM employees;');
    assert.equal(initialCount.success, true);
    const originalRows = initialCount.values[0][0];
    assert.ok(typeof originalRows === 'number' && originalRows > 0);

    // Mutate table destructively
    const delRes = await db.exec('DELETE FROM employees;');
    assert.equal(delRes.success, true);
    const afterDel = await db.exec('SELECT COUNT(*) AS cnt FROM employees;');
    assert.equal(afterDel.values[0][0], 0);

    // Reset restores original seed data
    await db.reset();
    const afterReset = await db.exec('SELECT COUNT(*) AS cnt FROM employees;');
    assert.equal(afterReset.values[0][0], originalRows);

    // Reset with customInitSql replaces schema with custom seed
    await db.reset(
      'CREATE TABLE custom_items (id INTEGER PRIMARY KEY, name TEXT); INSERT INTO custom_items VALUES (1, "bolt"), (2, "nut");'
    );
    const customRes = await db.exec(
      'SELECT id, name FROM custom_items ORDER BY id ASC;'
    );
    assert.equal(customRes.success, true);
    assert.deepEqual(customRes.values, [
      [1, 'bolt'],
      [2, 'nut'],
    ]);

    // Subsequent reset() without arguments preserves the customInitSql
    await db.exec('DELETE FROM custom_items;');
    await db.reset();
    const customAfterReset = await db.exec('SELECT COUNT(*) FROM custom_items;');
    assert.equal(customAfterReset.values[0][0], 2);
  } finally {
    db.close();
  }

  // 2. Alternate dataset preservation across reset()
  const altDb = await createDatabaseInstance('company_hr', {
    useAltDataset: true,
  });
  try {
    const beforeMut = await altDb.exec(
      'SELECT first_name FROM employees WHERE emp_id = 101;'
    );
    assert.equal(beforeMut.values[0][0], 'Elena');

    await altDb.exec("UPDATE employees SET first_name = 'Changed' WHERE emp_id = 101;");
    await altDb.reset();

    const afterReset = await altDb.exec(
      'SELECT first_name FROM employees WHERE emp_id = 101;'
    );
    assert.equal(afterReset.values[0][0], 'Elena');
  } finally {
    altDb.close();
  }

  // 3. WorkerDatabaseInstance: successful reset and customInitSql forwarding
  const originalWorker = globalThis.Worker;
  const receivedResetMessages: WorkerRequestMessage[] = [];

  class ResetSuccessMockWorker {
    public onmessage:
      | ((ev: MessageEvent<WorkerResponseMessage>) => void)
      | null = null;
    public onerror: ((ev: ErrorEvent) => void) | null = null;

    postMessage(msg: WorkerRequestMessage): void {
      setTimeout(() => {
        if (msg.type === 'init') {
          this.onmessage?.({
            data: {
              id: msg.id,
              type: 'init',
              ok: true,
              sqliteVersion: '3.45.0',
            },
          } as MessageEvent<WorkerResponseMessage>);
        } else if (msg.type === 'reset') {
          receivedResetMessages.push(msg);
          this.onmessage?.({
            data: {
              id: msg.id,
              type: 'reset',
              ok: true,
            },
          } as MessageEvent<WorkerResponseMessage>);
        }
      }, 5);
    }

    terminate(): void {}
  }

  try {
    globalThis.Worker = ResetSuccessMockWorker as unknown as typeof Worker;
    const workerDb = (await createDatabaseInstance('company_hr', {
      useAltDataset: true,
    })) as WorkerDatabaseInstance;
    try {
      await workerDb.reset('CREATE TABLE t(x INT);');
      assert.equal(receivedResetMessages.length, 1);
      const firstReset = receivedResetMessages[0];
      assert.equal(firstReset.type, 'reset');
      if (firstReset.type === 'reset') {
        assert.equal(firstReset.databaseId, 'company_hr');
        assert.equal(firstReset.useAltDataset, true);
        assert.equal(firstReset.customInitSql, 'CREATE TABLE t(x INT);');
      }
      assert.equal(workerDb.getPendingRequestCount(), 0);
    } finally {
      workerDb.close();
    }
  } finally {
    globalThis.Worker = originalWorker;
  }
}

async function testFailedResetAndUnexpectedResponses(): Promise<void> {
  // 1. InMemoryDatabaseInstance: failed reset with invalid SQL throws and preserves prior DB state
  const memDb = await createDatabaseInstance('company_hr');
  try {
    await assert.rejects(
      () => memDb.reset('THIS IS INVALID SQL SYNTAX;'),
      /syntax error/i,
      'InMemoryDatabaseInstance.reset must reject on invalid SQL'
    );

    // Existing database state must still be intact and usable
    const checkAfterFailedReset = await memDb.exec(
      'SELECT first_name FROM employees WHERE emp_id = 101;'
    );
    assert.equal(checkAfterFailedReset.success, true);
    assert.equal(checkAfterFailedReset.values[0][0], 'Sarah');
  } finally {
    memDb.close();
  }

  // 2. WorkerDatabaseInstance: worker reports ok: false on reset -> rejects visibly, does not overwrite customInitSql
  const originalWorker = globalThis.Worker;
  let resetMode: 'fail_ok_false' | 'unexpected_type' | 'succeed' =
    'fail_ok_false';
  const resetPayloads: Array<string | undefined> = [];

  class ResetFailureMockWorker {
    public onmessage:
      | ((ev: MessageEvent<WorkerResponseMessage>) => void)
      | null = null;
    public onerror: ((ev: ErrorEvent) => void) | null = null;

    postMessage(msg: WorkerRequestMessage): void {
      setTimeout(() => {
        if (msg.type === 'init') {
          this.onmessage?.({
            data: {
              id: msg.id,
              type: 'init',
              ok: true,
              sqliteVersion: '3.45.0',
            },
          } as MessageEvent<WorkerResponseMessage>);
          return;
        }

        if (msg.type === 'reset') {
          resetPayloads.push(msg.customInitSql);
          if (resetMode === 'fail_ok_false') {
            this.onmessage?.({
              data: {
                id: msg.id,
                type: 'reset',
                ok: false,
                error: 'near "BROKEN": syntax error during reset',
              },
            } as MessageEvent<WorkerResponseMessage>);
          } else if (resetMode === 'unexpected_type') {
            this.onmessage?.({
              data: {
                id: msg.id,
                type: 'init',
                ok: true,
              } as unknown as WorkerResponseMessage,
            } as MessageEvent<WorkerResponseMessage>);
          } else {
            this.onmessage?.({
              data: {
                id: msg.id,
                type: 'reset',
                ok: true,
              },
            } as MessageEvent<WorkerResponseMessage>);
          }
        }
      }, 5);
    }

    terminate(): void {}
  }

  try {
    globalThis.Worker = ResetFailureMockWorker as unknown as typeof Worker;
    const workerDb = (await createDatabaseInstance('company_hr', {
      customInitSql: 'SELECT 1;',
    })) as WorkerDatabaseInstance;

    try {
      // Case A: worker responds with ok: false
      resetMode = 'fail_ok_false';
      await assert.rejects(
        () => workerDb.reset('BROKEN SQL'),
        /near "BROKEN": syntax error during reset/,
        'WorkerDatabaseInstance.reset must reject when worker returns ok: false'
      );
      assert.equal(workerDb.getPendingRequestCount(), 0);

      // Case B: worker responds with unexpected message type
      resetMode = 'unexpected_type';
      await assert.rejects(
        () => workerDb.reset(),
        /Unexpected worker response/i,
        'WorkerDatabaseInstance.reset must reject when worker returns unexpected response type'
      );
      assert.equal(workerDb.getPendingRequestCount(), 0);

      // Verify failed reset('BROKEN SQL') did not overwrite original customInitSql ('SELECT 1;')
      resetMode = 'succeed';
      await workerDb.reset();
      assert.equal(
        resetPayloads[resetPayloads.length - 1],
        'SELECT 1;',
        'Failed reset must not corrupt stored customInitSql'
      );
    } finally {
      workerDb.close();
    }
  } finally {
    globalThis.Worker = originalWorker;
  }
}

async function testWorkerTerminationAndStaleIsolation(): Promise<void> {
  const originalWorker = globalThis.Worker;
  const createdWorkers: StaleSimulatingWorker[] = [];

  class StaleSimulatingWorker {
    public onmessage:
      | ((ev: MessageEvent<WorkerResponseMessage>) => void)
      | null = null;
    public onerror: ((ev: ErrorEvent) => void) | null = null;
    public terminated = false;
    public readonly workerIndex: number;
    public savedHandler:
      | ((ev: MessageEvent<WorkerResponseMessage>) => void)
      | null = null;

    constructor() {
      this.workerIndex = createdWorkers.length + 1;
      createdWorkers.push(this);
    }

    postMessage(msg: WorkerRequestMessage): void {
      this.savedHandler = this.onmessage;
      if (msg.type === 'init') {
        setTimeout(() => {
          this.onmessage?.({
            data: {
              id: msg.id,
              type: 'init',
              ok: true,
              sqliteVersion: '3.45.0',
            },
          } as MessageEvent<WorkerResponseMessage>);
        }, 5);
        return;
      }

      if (msg.type === 'exec') {
        // Worker 1 hangs on exec so it times out; Worker 2 responds promptly
        if (this.workerIndex === 1) {
          return;
        }
        setTimeout(() => {
          this.onmessage?.({
            data: {
              id: msg.id,
              type: 'exec',
              statementCount: 1,
              result: {
                success: true,
                columns: ['source_worker'],
                values: [[this.workerIndex]],
                executionTimeMs: 1,
                rowCount: 1,
                totalRowCount: 1,
                truncated: false,
              },
            },
          } as MessageEvent<WorkerResponseMessage>);
        }, 10);
      }
    }

    terminate(): void {
      this.terminated = true;
    }
  }

  try {
    globalThis.Worker = StaleSimulatingWorker as unknown as typeof Worker;
    const db = (await createDatabaseInstance('company_hr', {
      timeoutMs: 30,
    })) as WorkerDatabaseInstance;

    try {
      assert.equal(createdWorkers.length, 1);
      const worker1 = createdWorkers[0];

      // Trigger timeout on worker1
      const timeoutRes = await db.exec('SELECT * FROM infinite_loop;');
      assert.equal(timeoutRes.success, false);
      assert.match(timeoutRes.error || '', /Query exceeded 5s/);
      assert.equal(worker1.terminated, true);
      assert.equal(
        worker1.onmessage,
        null,
        'Terminated worker must have onmessage handler detached'
      );
      assert.equal(
        worker1.onerror,
        null,
        'Terminated worker must have onerror handler detached'
      );
      assert.equal(db.getPendingRequestCount(), 0);

      // Worker 2 should have been spawned during recovery
      assert.equal(createdWorkers.length, 2);

      // Simulate a stale callback from worker1 firing using its captured reference while worker2 is running a request
      const freshExecPromise = db.exec('SELECT 1;');
      worker1.savedHandler?.({
        data: {
          id: 4, // Attempt to spoof request ID on worker2
          type: 'exec',
          statementCount: 1,
          result: {
            success: true,
            columns: ['spoofed'],
            values: [['STALE_WORKER_1']],
            executionTimeMs: 1,
            rowCount: 1,
          },
        },
      } as MessageEvent<WorkerResponseMessage>);

      const freshRes = await freshExecPromise;
      assert.equal(freshRes.success, true);
      assert.deepEqual(
        freshRes.values,
        [[2]],
        'Result must come from Worker 2, never from stale Worker 1'
      );
      assert.equal(db.getPendingRequestCount(), 0);
    } finally {
      db.close();
    }
  } finally {
    globalThis.Worker = originalWorker;
  }
}

async function testTimeoutConcurrentRequestsAndPredictableRecovery(): Promise<void> {
  const originalWorker = globalThis.Worker;
  let spawnedWorkerCount = 0;
  let terminatedWorkerCount = 0;
  let failNextInit = false;
  const initMessages: WorkerRequestMessage[] = [];

  class RecoveryMockWorker {
    public onmessage:
      | ((ev: MessageEvent<WorkerResponseMessage>) => void)
      | null = null;
    public onerror: ((ev: ErrorEvent) => void) | null = null;
    private readonly id: number;

    constructor() {
      this.id = ++spawnedWorkerCount;
    }

    postMessage(msg: WorkerRequestMessage): void {
      if (msg.type === 'init') {
        initMessages.push(msg);
        if (failNextInit) {
          failNextInit = false;
          setTimeout(() => {
            this.onmessage?.({
              data: {
                id: msg.id,
                type: 'init',
                ok: false,
                error: 'Transient recovery init failure',
              },
            } as MessageEvent<WorkerResponseMessage>);
          }, 5);
          return;
        }
        setTimeout(() => {
          this.onmessage?.({
            data: {
              id: msg.id,
              type: 'init',
              ok: true,
              sqliteVersion: '3.45.0',
            },
          } as MessageEvent<WorkerResponseMessage>);
        }, 5);
        return;
      }

      if (msg.type === 'exec') {
        if (msg.sql.includes('HANG')) {
          // Never respond -> trigger watchdog timeout
          return;
        }
        setTimeout(() => {
          this.onmessage?.({
            data: {
              id: msg.id,
              type: 'exec',
              statementCount: 1,
              result: {
                success: true,
                columns: ['worker_id', 'sql'],
                values: [[this.id, msg.sql]],
                executionTimeMs: 1,
                rowCount: 1,
              },
            },
          } as MessageEvent<WorkerResponseMessage>);
        }, 5);
        return;
      }

      if (msg.type === 'reset') {
        if (msg.customInitSql?.includes('HANG_RESET')) {
          return;
        }
        setTimeout(() => {
          this.onmessage?.({
            data: {
              id: msg.id,
              type: 'reset',
              ok: true,
            },
          } as MessageEvent<WorkerResponseMessage>);
        }, 5);
      }
    }

    terminate(): void {
      terminatedWorkerCount++;
    }
  }

  try {
    globalThis.Worker = RecoveryMockWorker as unknown as typeof Worker;
    const db = (await createDatabaseInstance('company_hr', {
      useAltDataset: true,
      customInitSql: 'CREATE TABLE seed_check(v INT);',
      timeoutMs: 35,
    })) as WorkerDatabaseInstance;

    try {
      // 1. Concurrent requests when one hangs: both must resolve with timeout error and 0 leaked pending entries
      const [resHang, resQueued] = await Promise.all([
        db.exec('SELECT /* HANG */ 1;'),
        db.exec('SELECT /* QUEUED_BEHIND_HANG */ 2;'),
      ]);

      assert.equal(resHang.success, false);
      assert.match(resHang.error || '', /Query exceeded 5s/);
      assert.equal(resQueued.success, false);
      assert.match(resQueued.error || '', /Query exceeded 5s/);
      assert.equal(db.getPendingRequestCount(), 0);
      assert.equal(terminatedWorkerCount, 1);

      // 2. Subsequent query runs on recovered Worker #2 with preserved init options
      const recoveredRes = await db.exec('SELECT 42;');
      assert.equal(recoveredRes.success, true);
      assert.deepEqual(recoveredRes.values, [[2, 'SELECT 42;']]);
      const secondInit = initMessages[1];
      assert.equal(secondInit.type, 'init');
      if (secondInit.type === 'init') {
        assert.equal(secondInit.databaseId, 'company_hr');
        assert.equal(secondInit.useAltDataset, true);
        assert.equal(
          secondInit.customInitSql,
          'CREATE TABLE seed_check(v INT);'
        );
      }

      // 3. Reset timeout & recovery when background recovery init fails once, then succeeds on next operation
      failNextInit = true;
      await assert.rejects(
        () => db.reset('/* HANG_RESET */'),
        /Database reset exceeded 5s/,
        'Timed-out reset must reject visibly'
      );
      assert.equal(db.getPendingRequestCount(), 0);

      // Background init failed (because failNextInit was true), so next exec() should automatically retry init and succeed on Worker #4
      const retryAfterFailedRecovery = await db.exec('SELECT 99;');
      assert.equal(retryAfterFailedRecovery.success, true);
      assert.deepEqual(retryAfterFailedRecovery.values, [[4, 'SELECT 99;']]);
      assert.equal(db.getPendingRequestCount(), 0);
    } finally {
      db.close();
    }
  } finally {
    globalThis.Worker = originalWorker;
  }
}

async function testCloseDatabaseWithPendingWork(): Promise<void> {
  const originalWorker = globalThis.Worker;
  let terminatedCount = 0;

  class SlowMockWorker {
    public onmessage:
      | ((ev: MessageEvent<WorkerResponseMessage>) => void)
      | null = null;
    public onerror: ((ev: ErrorEvent) => void) | null = null;

    postMessage(msg: WorkerRequestMessage): void {
      if (msg.type === 'init') {
        setTimeout(() => {
          this.onmessage?.({
            data: {
              id: msg.id,
              type: 'init',
              ok: true,
              sqliteVersion: '3.45.0',
            },
          } as MessageEvent<WorkerResponseMessage>);
        }, 5);
      }
      // exec, validate, and reset intentionally stay pending until close() is called
    }

    terminate(): void {
      terminatedCount++;
    }
  }

  try {
    globalThis.Worker = SlowMockWorker as unknown as typeof Worker;
    const db = (await createDatabaseInstance('company_hr', {
      timeoutMs: 5000,
    })) as WorkerDatabaseInstance;

    // Start exec, validate, and reset concurrently so all 3 are pending in-flight
    const pendingExec = db.exec('SELECT * FROM employees;');
    const pendingValidate = db.validate!(
      baseQuestion,
      'SELECT * FROM employees;',
      baseQuestion.solutionQuery
    );
    const pendingReset = db.reset();

    // Wait a tick so ensureInitialized() resolves and all 3 requests are registered in db.pending
    await new Promise((r) => setTimeout(r, 15));
    assert.equal(
      db.getPendingRequestCount(),
      3,
      'All 3 in-flight requests must be registered in pending map before close()'
    );

    // Close the database while all 3 requests are pending
    db.close();

    assert.equal(
      db.getPendingRequestCount(),
      0,
      'close() must immediately clear all pending requests and timeout handles'
    );
    assert.equal(terminatedCount, 1, 'close() must terminate the active worker');

    const execOutcome = await pendingExec;
    assert.equal(execOutcome.success, false);
    assert.match(execOutcome.error || '', /Database closed/i);

    const validateOutcome = await pendingValidate;
    assert.equal(validateOutcome.userResult.success, false);
    assert.match(validateOutcome.userResult.error || '', /Database closed/i);

    await assert.rejects(
      () => pendingReset,
      /Database closed/i,
      'Pending reset() must reject when database is closed'
    );

    // Subsequent calls after close() fail immediately without spawning a new worker
    const postCloseExec = await db.exec('SELECT 1;');
    assert.equal(postCloseExec.success, false);
    assert.match(postCloseExec.error || '', /closed/i);

    await assert.rejects(
      () => db.reset(),
      /closed/i,
      'Calling reset() on a closed database must reject'
    );
    assert.equal(
      terminatedCount,
      1,
      'No new worker should be spawned after close()'
    );
  } finally {
    globalThis.Worker = originalWorker;
  }
}

async function runAllTests(): Promise<void> {
  await testCorrectQueryOnBothDatasets();
  console.log('✓ Test 1 passed: Correct query on both datasets');

  await testIncorrectQueryOnPrimaryDataset();
  console.log('✓ Test 2 passed: Incorrect query on primary dataset');

  await testPassPrimaryFailAlternateDataset();
  console.log(
    '✓ Test 3 passed: Query passes primary dataset but fails alternate dataset'
  );

  await testReferenceSolutionFailsOnPrimaryDataset();
  console.log(
    '✓ Test 4 passed: Reference solution fails on primary dataset -> error (never correct)'
  );

  await testReferenceSolutionFailsOnAlternateDataset();
  console.log(
    '✓ Test 5 passed: Reference solution fails on alternate dataset -> error (never correct)'
  );

  await testWorkerInitializationAndExecutionFailures();
  console.log(
    '✓ Test 6 passed: Worker initialization and execution failures handled & all DB instances closed'
  );

  await testMatchingFirst1000RowsDifferentBeyondLimit();
  console.log(
    '✓ Test 7 passed: Two results matching first 1,000 rows but differing beyond limit -> wrong'
  );

  await testResultsWithDifferentTotalRowCounts();
  console.log(
    '✓ Test 8 passed: Results with different total row counts -> wrong with accurate counts'
  );

  await testIdenticalCompleteResultsExceeding1000Rows();
  console.log(
    '✓ Test 9 passed: Identical complete results exceeding 1,000 rows -> correct while UI display stays capped at 1,000'
  );

  await testDuplicateRowsAndUnorderedComparisons();
  console.log(
    '✓ Test 10 passed: Duplicate rows, NULLs, float tolerance, type-aware equality, and unordered comparisons'
  );

  await testOrderSensitiveComparisons();
  console.log(
    '✓ Test 11 passed: Order-sensitive comparisons (including order differences beyond row 1,000)'
  );

  await testTruncatedUiResultsNeverFalsePositive();
  console.log(
    '✓ Test 12 passed: Truncated UI results rejected as unverifiable and never produce a false positive'
  );

  await testSuccessfulReset();
  console.log(
    '✓ Test 13 passed: Successful reset restores state, preserves altDataset, and applies customInitSql'
  );

  await testFailedResetAndUnexpectedResponses();
  console.log(
    '✓ Test 14 passed: Failed reset (ok: false, bad SQL, unexpected response type) rejects visibly & preserves state'
  );

  await testWorkerTerminationAndStaleIsolation();
  console.log(
    '✓ Test 15 passed: Terminated workers detach handlers and cannot leak stale results into subsequent operations'
  );

  await testTimeoutConcurrentRequestsAndPredictableRecovery();
  console.log(
    '✓ Test 16 passed: Watchdog timeout cleans up concurrent requests and predictably recovers worker state'
  );

  await testCloseDatabaseWithPendingWork();
  console.log(
    '✓ Test 17 passed: Closing a database with pending work cleans up timers, rejects pending calls, and terminates worker'
  );

  await testSessionTimerPauseAndResume();
  console.log(
    '✓ Test 18 passed: Session timer pause and resume preserves exact remaining time without drift'
  );

  await testSessionTimerBackgroundDelays();
  console.log(
    '✓ Test 19 passed: Session timer handles background-tab delays accurately using deadline timestamps'
  );

  await testSessionTimerExpiryAndCompletedState();
  console.log(
    '✓ Test 20 passed: Session timer handles expiry and completed sessions cleanly and rejects late answers'
  );

  await testImmediateCompletionAndDuplicateGuards();
  console.log(
    '✓ Test 21 passed: Immediate completion, score calculation, duplicate completion/score/confetti prevention'
  );

  await testRepeatedRendersAndTimerStability();
  console.log(
    '✓ Test 22 passed: Repeated renders and sub-second ticks preserve referential identity'
  );

  await testRestartingNewSession();
  console.log(
    '✓ Test 23 passed: Restarting a new session resets trackers, timer deadline, and high-score persistence'
  );

  await testWarmValidationWorkerReuseAndConcurrentIsolation();
  console.log(
    '✓ Test 24 passed: Warm validation worker reuses single worker, serializes runs, and isolates concurrent destructive queries'
  );

  await testReferenceResultCachingColdAndWarm();
  console.log(
    '✓ Test 25 passed: Canonical reference cache cold vs warm submissions, DB instance counts (4 -> 2 and 2 -> 1), and primary/alt independence'
  );

  await testReferenceResultCacheInvalidationAndEdgeCases();
  console.log(
    '✓ Test 26 passed: Reference cache rejects failed user/reference queries and invalidates on solution, schema seed, or version changes'
  );

  await testReferenceResultCacheLargeTruncatedAndLruBounds();
  console.log(
    '✓ Test 27 passed: Reference cache handles >1,000-row full grading, bypasses truncated/>10,000-row sets, deduplicates concurrent runs, and enforces LRU bounds'
  );

  await testSqliteSnapshotCacheColdWarmAndDatasetIsolation();
  console.log(
    '✓ Test 28 passed: SQLite IndexedDB snapshot cold seed, warm binary import, and strict primary vs alternate dataset isolation'
  );

  await testSqliteSnapshotInvalidationAndCustomSql();
  console.log(
    '✓ Test 29 passed: SQLite snapshot invalidation on seed SQL / version change and custom initialization SQL fingerprinting & bypass'
  );

  await testSqliteSnapshotCorruptionAndIdbFailureRecovery();
  console.log(
    '✓ Test 30 passed: Corrupted/incompatible snapshot recovery, IndexedDB unavailability/QuotaExceeded/timeout fallback, user mutation reset isolation, and offline reuse'
  );

  await benchmarkColdVsWarmDatabaseInitialization();
  console.log(
    '✓ Test 31 passed: Measured cold vs warm (IndexedDB & L1) SQLite database initialization across all schemas'
  );

  await testWorkspaceWorkerReuseAndMutationIsolation();
  console.log(
    '✓ Test 32 passed: Persistent workspace worker reuse across same-schema & cross-schema questions prevents DDL/DML/transaction/TEMP table leakage'
  );

  await testWorkspaceOverlappingRequestsAndStaleGuard();
  console.log(
    '✓ Test 33 passed: Overlapping workspace requests and rapid question switches reject superseded queries and never execute against the wrong database'
  );

  await testConcurrentWorkspaceAndValidationIsolation();
  console.log(
    '✓ Test 34 passed: Concurrent workspace mutations, resets, watchdog timeouts, previewExpectedOutput, and dual-dataset validations remain strictly isolated'
  );

  await benchmarkWorkerRecreationVsPersistentWorkerReuse();
  console.log(
    '✓ Test 35 passed: Measured and verified persistent worker reuse vs worker recreation latency across question switches'
  );
}

const sampleInterviewProfile: MockInterviewProfile = {
  id: 'interview-test-profile',
  title: 'Data Engineer Technical Screen',
  role: 'Data Engineer',
  level: 'Mid',
  timeLimitMinutes: 30,
  description: '30-minute technical screen.',
  targetCompanyTypes: 'SaaS & FinTech',
  questionIds: ['q-101', 'q-102', 'q-103'],
};

const sampleSpeedRunQuestionIds = ['q-101', 'q-102', 'q-103', 'q-104', 'q-105'];

const sampleCorrectValidation: ValidationResult = {
  status: 'correct',
  message: 'Correct answer',
  executionTimeMs: 4.2,
  datasetsPassed: 2,
  datasetsTotal: 2,
};

function installMockLocalStorage(): {
  store: Map<string, string>;
  restore: () => void;
} {
  const originalLocalStorage = (globalThis as { localStorage?: Storage }).localStorage;
  const store = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(globalThis, 'localStorage', {
    value: mockStorage,
    configurable: true,
    writable: true,
  });

  return {
    store,
    restore: () => {
      if (originalLocalStorage === undefined) {
        delete (globalThis as { localStorage?: Storage }).localStorage;
      } else {
        Object.defineProperty(globalThis, 'localStorage', {
          value: originalLocalStorage,
          configurable: true,
          writable: true,
        });
      }
    },
  };
}

async function testSessionTimerPauseAndResume(): Promise<void> {
  // 1. Speed Run pause & resume with sub-second precision
  let speedRun = createSpeedRunSession(sampleSpeedRunQuestionIds, 10_000, 600);
  assert.equal(speedRun.timeRemainingSeconds, 600);
  assert.equal(speedRun.deadlineAt, 610_000);
  assert.equal(speedRun.isPaused, false);

  // Advance 15.4 seconds -> 584,600ms remaining -> displays 585s
  speedRun = reduceSessionTimerTick(speedRun, 25_400)!;
  assert.equal(speedRun.timeRemainingSeconds, 585);
  assert.equal(computeRemainingMs(speedRun, 25_400), 584_600);

  // Pause at t = 25,400
  const pausedSpeedRun = reduceToggleSessionPause(speedRun, 25_400)!;
  assert.equal(pausedSpeedRun.isPaused, true);
  assert.equal(pausedSpeedRun.pausedAt, 25_400);
  assert.equal(pausedSpeedRun.remainingMs, 584_600);
  assert.equal(pausedSpeedRun.timeRemainingSeconds, 585);
  assert.equal(pausedSpeedRun.deadlineAt, undefined);

  // While paused, wall-clock advances by over 6 minutes (to t = 400,000)
  const tickedWhilePaused1 = reduceSessionTimerTick(pausedSpeedRun, 50_000)!;
  const tickedWhilePaused2 = reduceSessionTimerTick(pausedSpeedRun, 400_000)!;
  assert.equal(
    Object.is(tickedWhilePaused1, pausedSpeedRun),
    true,
    'Ticking while paused must return the exact same reference'
  );
  assert.equal(Object.is(tickedWhilePaused2, pausedSpeedRun), true);
  assert.equal(computeRemainingSeconds(pausedSpeedRun, 400_000), 585);
  assert.equal(computeRemainingMs(pausedSpeedRun, 400_000), 584_600);

  // Resume at t = 400,000
  let resumedSpeedRun = reduceToggleSessionPause(pausedSpeedRun, 400_000)!;
  assert.equal(resumedSpeedRun.isPaused, false);
  assert.equal(resumedSpeedRun.pausedAt, undefined);
  assert.equal(resumedSpeedRun.remainingMs, 584_600);
  assert.equal(resumedSpeedRun.timeRemainingSeconds, 585);
  assert.equal(resumedSpeedRun.deadlineAt, 400_000 + 584_600);

  // 400ms after resume (15.8s total active time): still 585s (584,200ms remaining)
  const after400ms = reduceSessionTimerTick(resumedSpeedRun, 400_400)!;
  assert.equal(
    Object.is(after400ms, resumedSpeedRun),
    true,
    'Sub-second tick that does not cross a whole-second boundary must preserve reference'
  );
  assert.equal(after400ms.timeRemainingSeconds, 585);

  // 600ms after resume (16.0s total active time: 15.4s + 0.6s): drops to 584s
  resumedSpeedRun = reduceSessionTimerTick(resumedSpeedRun, 400_600)!;
  assert.equal(resumedSpeedRun.timeRemainingSeconds, 584);
  assert.equal(resumedSpeedRun.remainingMs, 584_000);

  // 2. Five rapid sub-second pause/resume cycles (5 x 200ms active = 1,000ms active across 26,000ms wall-clock)
  let currentNow = 400_600;
  for (let i = 0; i < 5; i++) {
    currentNow += 200; // 200ms active run
    resumedSpeedRun = pauseSession(resumedSpeedRun, currentNow)!;
    assert.equal(resumedSpeedRun.isPaused, true);
    currentNow += 5_000; // 5s paused
    resumedSpeedRun = resumeSession(resumedSpeedRun, currentNow)!;
    assert.equal(resumedSpeedRun.isPaused, false);
  }
  assert.equal(
    resumedSpeedRun.timeRemainingSeconds,
    583,
    '5 cycles of 200ms active + 5000ms paused must equal exactly 1 second of elapsed active time'
  );
  assert.equal(resumedSpeedRun.remainingMs, 583_000);

  // 3. Mock Interview pause & resume
  let interview = createInterviewSession(sampleInterviewProfile, 5_000);
  assert.equal(interview.totalTimeSeconds, 1800);
  assert.equal(interview.timeRemainingSeconds, 1800);

  interview = reduceSessionTimerTick(interview, 65_000)!; // 60s elapsed
  assert.equal(interview.timeRemainingSeconds, 1740);

  interview = pauseSession(interview, 65_000)!;
  assert.equal(interview.isPaused, true);
  interview = reduceSessionTimerTick(interview, 365_000)!; // 300s paused
  assert.equal(interview.timeRemainingSeconds, 1740);

  interview = resumeSession(interview, 365_000)!;
  assert.equal(interview.isPaused, false);
  interview = reduceSessionTimerTick(interview, 375_000)!; // 10s more active (70s total active)
  assert.equal(interview.timeRemainingSeconds, 1730);
}

async function testSessionTimerBackgroundDelays(): Promise<void> {
  let speedRun = createSpeedRunSession(
    sampleSpeedRunQuestionIds,
    1_000_000,
    600
  );
  let interview = createInterviewSession(sampleInterviewProfile, 1_000_000);

  // Normal 1s ticks for 3 seconds
  for (let sec = 1; sec <= 3; sec++) {
    speedRun = reduceSessionTimerTick(speedRun, 1_000_000 + sec * 1_000)!;
    interview = reduceSessionTimerTick(interview, 1_000_000 + sec * 1_000)!;
  }
  assert.equal(speedRun.timeRemainingSeconds, 597);
  assert.equal(interview.timeRemainingSeconds, 1797);

  // Tab goes to background for 187 seconds (no interval ticks occur until t = 1,190,000)
  speedRun = reduceSessionTimerTick(speedRun, 1_190_000)!;
  interview = reduceSessionTimerTick(interview, 1_190_000)!;

  assert.equal(
    speedRun.timeRemainingSeconds,
    410,
    'Speed Run timer must jump directly to 410s after a 187s background delay'
  );
  assert.equal(
    interview.timeRemainingSeconds,
    1610,
    'Interview timer must jump directly to 1610s after a 187s background delay'
  );

  // Submitting an answer at t = 1,300,000 (300s elapsed -> 300s remaining) BEFORE a timer tick runs
  speedRun = reduceSpeedRunAnswer(speedRun, {
    questionId: 'q-101',
    sql: 'SELECT 1;',
    passed: true,
    timeSpentSeconds: 12,
    now: 1_300_000,
    validationResult: sampleCorrectValidation,
  })!;

  const expectedBonusAt300s = calculateSpeedBonus(300, 600);
  assert.equal(speedRun.timeRemainingSeconds, 300);
  assert.equal(
    speedRun.answers['q-101']?.solvedAtSecondsRemaining,
    300,
    'Answer submitted after background delay must record true timestamp-based remaining seconds'
  );
  assert.equal(
    speedRun.score,
    SPEED_RUN_BASE_SCORE + expectedBonusAt300s + calculateStreakBonus(1)
  );

  // Background delay that overshoots the 600s deadline (t = 1,800,000 -> 800s elapsed)
  speedRun = reduceSessionTimerTick(speedRun, 1_800_000)!;
  assert.equal(speedRun.timeRemainingSeconds, 0);
  assert.equal(speedRun.remainingMs, 0);
}

async function testSessionTimerExpiryAndCompletedState(): Promise<void> {
  // 1. Speed Run expiry
  let speedRun = createSpeedRunSession(sampleSpeedRunQuestionIds, 10_000, 30);
  speedRun = reduceSessionTimerTick(speedRun, 39_000)!;
  assert.equal(speedRun.timeRemainingSeconds, 1);

  // Reach exact deadline t = 40,000
  speedRun = reduceSessionTimerTick(speedRun, 40_000)!;
  assert.equal(speedRun.timeRemainingSeconds, 0);
  assert.equal(speedRun.remainingMs, 0);

  // Further ticks at t = 41,000 or 50,000 are no-ops and preserve reference
  const postExpiryTick = reduceSessionTimerTick(speedRun, 50_000)!;
  assert.equal(Object.is(postExpiryTick, speedRun), true);

  // Late answer after expiry is rejected
  const afterLateSpeedRunAnswer = reduceSpeedRunAnswer(speedRun, {
    questionId: 'q-101',
    sql: 'SELECT 1;',
    passed: true,
    timeSpentSeconds: 5,
    now: 40_500,
    validationResult: sampleCorrectValidation,
  })!;
  assert.equal(
    Object.is(afterLateSpeedRunAnswer, speedRun),
    true,
    'Expired Speed Run must reject late answers'
  );
  assert.equal(afterLateSpeedRunAnswer.score, 0);

  // Late answer when timeRemainingSeconds > 0 in stale state, but action.now >= deadlineAt
  const staleUnTickedSession = createSpeedRunSession(
    sampleSpeedRunQuestionIds,
    10_000,
    30
  );
  const lateOnUnTicked = reduceSpeedRunAnswer(staleUnTickedSession, {
    questionId: 'q-101',
    sql: 'SELECT 1;',
    passed: true,
    timeSpentSeconds: 5,
    now: 45_000, // 5s past deadlineAt (40,000)
    validationResult: sampleCorrectValidation,
  })!;
  assert.equal(
    Object.is(lateOnUnTicked, staleUnTickedSession),
    true,
    'Answer submitted past deadlineAt must be rejected even if interval tick has not run yet'
  );

  // Complete session and verify idempotency
  const completedSr = completeSession(speedRun, 40_000)!;
  assert.equal(completedSr.completed, true);
  assert.equal(completedSr.active, false);
  assert.equal(completedSr.isPaused, false);
  assert.equal(completedSr.finishedAt, 40_000);

  const completedSrAgain = completeSession(completedSr, 99_000)!;
  assert.equal(
    Object.is(completedSrAgain, completedSr),
    true,
    'completeSession must be idempotent and preserve original finishedAt'
  );
  assert.equal(completedSrAgain.finishedAt, 40_000);

  // Pause/resume on completed session must be no-ops
  assert.equal(Object.is(pauseSession(completedSr, 50_000), completedSr), true);
  assert.equal(
    Object.is(resumeSession(completedSr, 50_000), completedSr),
    true
  );
  assert.equal(
    Object.is(reduceToggleSessionPause(completedSr, 50_000), completedSr),
    true
  );

  // 2. Mock Interview expiry and late answer rejection
  const interview = createInterviewSession(sampleInterviewProfile, 10_000);
  const afterLateInterviewAnswer = reduceInterviewAnswer(interview, {
    questionId: 'q-101',
    sql: 'SELECT 1;',
    passed: true,
    executionTimeMs: 3,
    validationResult: sampleCorrectValidation,
    now: 10_000 + 1800 * 1000 + 1, // 1ms past 30-min deadline
  })!;
  assert.equal(
    Object.is(afterLateInterviewAnswer, interview),
    true,
    'Mock Interview must reject answers submitted after deadlineAt'
  );
}

async function testImmediateCompletionAndDuplicateGuards(): Promise<void> {
  const mockStorage = installMockLocalStorage();
  clearSavedSpeedRunSession();

  try {
    const tracker = createSessionCompletionTracker();
    let confettiCount = 0;

    // 1. Immediate completion of a 0-second session (e.g., immediate expiry on start)
    const zeroSecSession = createSpeedRunSession(
      sampleSpeedRunQuestionIds,
      50_000,
      0
    );
    assert.equal(zeroSecSession.timeRemainingSeconds, 0);

    const zeroOutcome1 = finalizeSpeedRunSessionOnce(zeroSecSession, tracker, {
      now: 50_000,
      triggerConfetti: true,
      onConfetti: () => {
        confettiCount++;
      },
    })!;
    assert.equal(zeroOutcome1.alreadyHandled, false);
    assert.equal(zeroOutcome1.confettiTriggered, true);
    assert.equal(zeroOutcome1.completedSession.completed, true);
    assert.equal(zeroOutcome1.completedSession.active, false);
    assert.equal(zeroOutcome1.completedSession.timeRemainingSeconds, 0);
    assert.equal(confettiCount, 1);
    assert.equal(getSpeedRunHistory().length, 1);

    // Duplicate finalize call for the same 0-second session
    const zeroOutcome2 = finalizeSpeedRunSessionOnce(zeroSecSession, tracker, {
      now: 50_100,
      triggerConfetti: true,
      onConfetti: () => {
        confettiCount++;
      },
    })!;
    assert.equal(zeroOutcome2.alreadyHandled, true);
    assert.equal(zeroOutcome2.confettiTriggered, false);
    assert.equal(confettiCount, 1, 'Confetti must not fire a second time');
    assert.equal(
      getSpeedRunHistory().length,
      1,
      'High score history must not be written a second time'
    );

    // 2. Full 5-question flawless Speed Run solved & completed with duplicate triggers
    let flawlessRun = createSpeedRunSession(
      sampleSpeedRunQuestionIds,
      100_000,
      600
    );
    for (let i = 0; i < sampleSpeedRunQuestionIds.length; i++) {
      const qId = sampleSpeedRunQuestionIds[i];
      const solveNow = 100_000 + (i + 1) * 10_000; // solved at 10s, 20s, 30s, 40s, 50s
      flawlessRun = reduceSpeedRunAnswer(flawlessRun, {
        questionId: qId,
        sql: `SELECT ${i + 1};`,
        passed: true,
        timeSpentSeconds: 10,
        now: solveNow,
        validationResult: sampleCorrectValidation,
      })!;
    }

    assert.equal(flawlessRun.streak, 5);
    assert.equal(flawlessRun.maxStreak, 5);
    assert.equal(flawlessRun.timeRemainingSeconds, 550);
    assert.equal(
      Object.values(flawlessRun.answers).filter((a) => a.passed).length,
      5
    );

    // Simulate 4 concurrent/duplicate completion attempts (allSolved timeout, manual finish, expiry effect, StrictMode re-run)
    const flawlessRes1 = finalizeSpeedRunSessionOnce(flawlessRun, tracker, {
      now: 150_900,
      triggerConfetti: true,
      onConfetti: () => {
        confettiCount++;
      },
    })!;
    const flawlessRes2 = finalizeSpeedRunSessionOnce(flawlessRun, tracker, {
      now: 151_000,
      triggerConfetti: true,
      onConfetti: () => {
        confettiCount++;
      },
    })!;
    const flawlessRes3 = finalizeSpeedRunSessionOnce(flawlessRun, tracker, {
      now: 151_100,
      triggerConfetti: false,
      onConfetti: () => {
        confettiCount++;
      },
    })!;
    const directDuplicateSave = saveSpeedRunHighScore(
      flawlessRes1.completedSession
    );

    assert.equal(flawlessRes1.alreadyHandled, false);
    assert.equal(flawlessRes1.isNewHighScore, true);
    assert.equal(flawlessRes1.confettiTriggered, true);
    assert.equal(flawlessRes2.alreadyHandled, true);
    assert.equal(flawlessRes2.isNewHighScore, false);
    assert.equal(flawlessRes2.confettiTriggered, false);
    assert.equal(flawlessRes3.alreadyHandled, true);
    assert.equal(directDuplicateSave, false);
    assert.equal(
      confettiCount,
      2,
      'Confetti must fire exactly once for flawlessRun (total 2 across both sessions)'
    );
    assert.equal(
      getSpeedRunHistory().length,
      2,
      'History must contain exactly 2 entries (one per distinct session)'
    );
    assert.equal(getSpeedRunHighScore()?.score, flawlessRun.score);
    assert.equal(getSpeedRunHighScore()?.grade, 'S-Tier');

    // 3. Mock Interview duplicate completion guard
    const interviewTracker = createSessionCompletionTracker();
    const interview = createInterviewSession(sampleInterviewProfile, 200_000);
    const intOut1 = finalizeInterviewSessionOnce(
      interview,
      interviewTracker,
      260_000
    )!;
    const intOut2 = finalizeInterviewSessionOnce(
      interview,
      interviewTracker,
      290_000
    )!;
    assert.equal(intOut1.alreadyHandled, false);
    assert.equal(intOut1.completedSession.completed, true);
    assert.equal(intOut1.completedSession.timeRemainingSeconds, 1740);
    assert.equal(intOut2.alreadyHandled, true);
  } finally {
    clearSavedSpeedRunSession();
    mockStorage.restore();
  }
}

async function testRepeatedRendersAndTimerStability(): Promise<void> {
  const session = createSpeedRunSession(sampleSpeedRunQuestionIds, 100_000, 600);

  // Simulate 20 repeated renders / 250ms interval checks during the first second [100_000 .. 100_999]
  const subSecondTimestamps = [
    100_000, 100_001, 100_050, 100_100, 100_250, 100_400, 100_500, 100_750,
    100_900, 100_999,
  ];
  for (const ts of subSecondTimestamps) {
    const next = reduceSessionTimerTick(session, ts);
    assert.equal(
      Object.is(next, session),
      true,
      `Tick at ${ts}ms (within first second) must return identical reference to prevent unnecessary re-renders`
    );
  }

  // Cross 1-second boundary at t = 101_000
  const afterOneSec = reduceSessionTimerTick(session, 101_000)!;
  assert.equal(Object.is(afterOneSec, session), false);
  assert.equal(afterOneSec.timeRemainingSeconds, 599);

  // Repeated renders within the second [101_000 .. 101_999] preserve afterOneSec reference
  for (const offset of [0, 100, 250, 500, 750, 999]) {
    const next = reduceSessionTimerTick(afterOneSec, 101_000 + offset);
    assert.equal(
      Object.is(next, afterOneSec),
      true,
      `Tick at 101_${offset}ms must return identical reference`
    );
  }
}

async function testRestartingNewSession(): Promise<void> {
  const mockStorage = installMockLocalStorage();
  clearSavedSpeedRunSession();

  try {
    const tracker = createSessionCompletionTracker();
    let confettiCount = 0;

    // Session 1: Start, solve 1 question, and finish manually
    let session1 = createSpeedRunSession(sampleSpeedRunQuestionIds, 500_000, 600);
    resetSessionCompletionTrackerForId(tracker, session1.startedAt);

    session1 = reduceSpeedRunAnswer(session1, {
      questionId: 'q-101',
      sql: 'SELECT 1;',
      passed: true,
      timeSpentSeconds: 15,
      now: 515_000,
      validationResult: sampleCorrectValidation,
    })!;
    assert.ok(session1.score > 0);
    const session1Score = session1.score;

    const finish1 = finalizeSpeedRunSessionOnce(session1, tracker, {
      now: 520_000,
      triggerConfetti: false,
      onConfetti: () => {
        confettiCount++;
      },
    })!;
    assert.equal(finish1.alreadyHandled, false);
    assert.equal(finish1.isNewHighScore, true);
    assert.equal(confettiCount, 0);
    assert.equal(getSpeedRunHighScore()?.score, session1Score);
    assert.equal(getSpeedRunHistory().length, 1);

    // Session 2: Restart a new session (even if started at the exact same timestamp or later)
    let session2 = createSpeedRunSession(sampleSpeedRunQuestionIds, 500_000, 600);
    resetSessionCompletionTrackerForId(tracker, session2.startedAt);

    assert.equal(session2.active, true);
    assert.equal(session2.completed, false);
    assert.equal(session2.isPaused, false);
    assert.equal(session2.score, 0);
    assert.equal(session2.streak, 0);
    assert.equal(session2.timeRemainingSeconds, 600);
    assert.equal(Object.keys(session2.answers).length, 0);

    // Tick session 2 timer for 10 seconds
    session2 = reduceSessionTimerTick(session2, 510_000)!;
    assert.equal(session2.timeRemainingSeconds, 590);

    // Solve 2 questions in session 2 to beat session 1's score
    session2 = reduceSpeedRunAnswer(session2, {
      questionId: 'q-101',
      sql: 'SELECT 1;',
      passed: true,
      timeSpentSeconds: 5,
      now: 510_000,
      validationResult: sampleCorrectValidation,
    })!;
    session2 = reduceSpeedRunAnswer(session2, {
      questionId: 'q-102',
      sql: 'SELECT 2;',
      passed: true,
      timeSpentSeconds: 5,
      now: 515_000,
      validationResult: sampleCorrectValidation,
    })!;
    assert.ok(session2.score > session1Score);

    const finish2 = finalizeSpeedRunSessionOnce(session2, tracker, {
      now: 516_000,
      triggerConfetti: true,
      onConfetti: () => {
        confettiCount++;
      },
    })!;
    assert.equal(finish2.alreadyHandled, false);
    assert.equal(finish2.isNewHighScore, true);
    assert.equal(finish2.confettiTriggered, true);
    assert.equal(confettiCount, 1);
    assert.equal(getSpeedRunHighScore()?.score, session2.score);
    assert.equal(getSpeedRunHistory().length, 2);

    // Session 3: Auto-allocated timestamps on rapid consecutive restarts never collide
    const autoSessionA = createSpeedRunSession(sampleSpeedRunQuestionIds);
    const autoSessionB = createSpeedRunSession(sampleSpeedRunQuestionIds);
    assert.ok(
      autoSessionB.startedAt > autoSessionA.startedAt,
      'Rapid consecutive session creations must receive strictly increasing startedAt timestamps'
    );
  } finally {
    clearSavedSpeedRunSession();
    mockStorage.restore();
  }
}

async function testWarmValidationWorkerReuseAndConcurrentIsolation(): Promise<void> {
  // 1. Concurrent in-memory validations with destructive SQL must never contaminate each other
  const [destructiveRes, validRes1, validRes2] = await Promise.all([
    validateUserAnswer(
      baseQuestion,
      'DROP TABLE employees; SELECT * FROM employees;'
    ),
    validateUserAnswer(
      baseQuestion,
      "SELECT * FROM employees WHERE status = 'Active';"
    ),
    validateUserAnswer(
      baseQuestion,
      "SELECT * FROM employees WHERE status = 'Active';"
    ),
  ]);

  assert.equal(destructiveRes.status, 'error');
  assert.equal(validRes1.status, 'correct');
  assert.equal(validRes1.datasetsPassed, 2);
  assert.equal(validRes2.status, 'correct');
  assert.equal(validRes2.datasetsPassed, 2);

  // 2. Shared warm Worker reuse: multiple dual-dataset validations reuse 1 worker instance
  const originalWorker = globalThis.Worker;
  let spawnedWorkerCount = 0;
  const validateRequests: Array<{
    databaseId?: DatabaseId;
    useAltDataset?: boolean;
  }> = [];

  class WarmReusableMockWorker {
    public onmessage:
      | ((ev: MessageEvent<WorkerResponseMessage>) => void)
      | null = null;
    public onerror: ((ev: ErrorEvent) => void) | null = null;

    constructor() {
      spawnedWorkerCount++;
    }

    postMessage(msg: WorkerRequestMessage): void {
      setTimeout(() => {
        if (msg.type === 'init') {
          this.onmessage?.({
            data: {
              id: msg.id,
              type: 'init',
              ok: true,
              sqliteVersion: '3.45.0',
            },
          } as MessageEvent<WorkerResponseMessage>);
          return;
        }
        if (msg.type === 'validate') {
          validateRequests.push({
            databaseId: msg.databaseId,
            useAltDataset: msg.useAltDataset,
          });
          const isDrop = /DROP\s+TABLE/i.test(msg.userSql);
          this.onmessage?.({
            data: {
              id: msg.id,
              type: 'validate',
              payload: isDrop
                ? {
                    userResult: {
                      success: false,
                      columns: [],
                      values: [],
                      executionTimeMs: 0.2,
                      rowCount: 0,
                      error: 'no such table: employees',
                    },
                    expectedResult: {
                      success: true,
                      columns: ['emp_id'],
                      values: [[1]],
                      executionTimeMs: 0.2,
                      rowCount: 1,
                    },
                    comparison: { isMatch: false, reason: 'User error' },
                  }
                : {
                    userResult: {
                      success: true,
                      columns: baseQuestion.requiredColumns,
                      values: [[101, 'Sarah', 'Connor', 1, null, '2020-01-01', 150000, 'Active']],
                      executionTimeMs: 0.2,
                      rowCount: 1,
                      totalRowCount: 1,
                      truncated: false,
                    },
                    expectedResult: {
                      success: true,
                      columns: baseQuestion.requiredColumns,
                      values: [[101, 'Sarah', 'Connor', 1, null, '2020-01-01', 150000, 'Active']],
                      executionTimeMs: 0.2,
                      rowCount: 1,
                      totalRowCount: 1,
                      truncated: false,
                    },
                    comparison: { isMatch: true },
                  },
            },
          } as unknown as MessageEvent<WorkerResponseMessage>);
        }
      }, 2);
    }

    terminate(): void {}
  }

  try {
    closeSharedValidationWorker();
    globalThis.Worker = WarmReusableMockWorker as unknown as typeof Worker;

    const [r1, r2, r3] = await Promise.all([
      validateUserAnswer(
        baseQuestion,
        "SELECT * FROM employees WHERE status = 'Active';"
      ),
      validateUserAnswer(baseQuestion, 'DROP TABLE employees;'),
      validateUserAnswer(
        baseQuestion,
        "SELECT * FROM employees WHERE status = 'Active';"
      ),
    ]);

    assert.equal(r1.status, 'correct');
    assert.equal(r1.datasetsPassed, 2);
    assert.equal(r2.status, 'error');
    assert.equal(r3.status, 'correct');
    assert.equal(r3.datasetsPassed, 2);
    assert.equal(
      spawnedWorkerCount,
      1,
      'SharedValidationWorkerManager must reuse a single warm worker across serialized validations'
    );
    // r1 ran primary + alt (2), r2 failed on primary (1), r3 ran primary + alt (2) = 5 validate messages
    assert.equal(validateRequests.length, 5);
    assert.equal(
      validateRequests.filter((r) => r.useAltDataset === false).length,
      3
    );
    assert.equal(
      validateRequests.filter((r) => r.useAltDataset === true).length,
      2
    );
  } finally {
    closeSharedValidationWorker();
    globalThis.Worker = originalWorker;
  }
}

async function testReferenceResultCachingColdAndWarm(): Promise<void> {
  clearReferenceResultCache(true);
  resetValidationDbCreationStats();

  const cacheQuestion: Question = {
    ...baseQuestion,
    id: 'q-test-cache-cold-warm-dual',
  };

  // 1. Cold submission on dual-dataset question (primary + alternate)
  const coldStart = performance.now();
  const coldRes = await validateUserAnswer(
    cacheQuestion,
    "SELECT * FROM employees WHERE status = 'Active';"
  );
  const coldElapsedMs = performance.now() - coldStart;

  assert.equal(coldRes.status, 'correct');
  assert.equal(coldRes.datasetsPassed, 2);
  assert.equal(coldRes.datasetsTotal, 2);

  const afterColdCache = getReferenceCacheStats();
  const afterColdDbs = getValidationDbCreationStats();
  assert.equal(
    afterColdCache.misses,
    2,
    'Cold dual-dataset submission must record 2 reference cache misses (primary + alt)'
  );
  assert.equal(afterColdCache.hits, 0);
  assert.equal(
    afterColdCache.size,
    2,
    'Cold dual-dataset submission must populate 2 independent cache entries (primary + alt)'
  );
  assert.equal(
    afterColdDbs.userDbCreated,
    2,
    'Cold dual-dataset submission must create 2 user DB instances'
  );
  assert.equal(
    afterColdDbs.expectedDbCreated,
    2,
    'Cold dual-dataset submission must create 2 expected reference DB instances'
  );
  assert.equal(
    afterColdDbs.totalDbCreated,
    4,
    'Cold dual-dataset submission must create 4 total DB instances'
  );

  // 2. Warm submission on the same dual-dataset question
  resetValidationDbCreationStats();
  const warmStart = performance.now();
  const warmRes = await validateUserAnswer(
    cacheQuestion,
    "SELECT * FROM employees WHERE status = 'Active';"
  );
  const warmElapsedMs = performance.now() - warmStart;

  assert.equal(warmRes.status, 'correct');
  assert.equal(warmRes.datasetsPassed, 2);
  assert.equal(warmRes.datasetsTotal, 2);
  assert.deepEqual(warmRes.expectedResult?.values, coldRes.expectedResult?.values);
  assert.deepEqual(
    warmRes.expectedResult?.columns,
    coldRes.expectedResult?.columns
  );

  const afterWarmCache = getReferenceCacheStats();
  const afterWarmDbs = getValidationDbCreationStats();
  assert.equal(
    afterWarmCache.hits,
    2,
    'Warm dual-dataset submission must record 2 reference cache hits'
  );
  assert.equal(afterWarmCache.misses, 2);
  assert.equal(
    afterWarmDbs.userDbCreated,
    2,
    'Warm dual-dataset submission must still create 2 fresh user DB instances'
  );
  assert.equal(
    afterWarmDbs.expectedDbCreated,
    0,
    'Warm dual-dataset submission must create 0 expected reference DB instances'
  );
  assert.equal(
    afterWarmDbs.totalDbCreated,
    2,
    'Warm dual-dataset submission must create only 2 total DB instances (down from 4)'
  );
  assert.ok(coldElapsedMs >= 0 && warmElapsedMs >= 0);

  // 3. Destructive user SQL on warm cache still runs on an isolated user DB and never corrupts subsequent runs
  resetValidationDbCreationStats();
  const destructiveRes = await validateUserAnswer(
    cacheQuestion,
    'DELETE FROM employees; SELECT * FROM employees;'
  );
  assert.equal(destructiveRes.status, 'wrong');
  assert.equal(destructiveRes.datasetsPassed, 0);
  const afterDestructiveDbs = getValidationDbCreationStats();
  assert.equal(
    afterDestructiveDbs.userDbCreated,
    1,
    'Failing on primary creates 1 user DB instance'
  );
  assert.equal(
    afterDestructiveDbs.expectedDbCreated,
    0,
    'Warm primary reference result is served from cache (0 expected DB instances)'
  );

  const recoveryRes = await validateUserAnswer(
    cacheQuestion,
    "SELECT * FROM employees WHERE status = 'Active';"
  );
  assert.equal(recoveryRes.status, 'correct');
  assert.equal(recoveryRes.datasetsPassed, 2);

  // 4. Primary-only dataset: 2 DB instances on cold submission -> 1 DB instance on warm submission
  const hrSchema = getDatabaseSchema('company_hr')!;
  const savedAltInitSql = hrSchema.altInitSql;
  try {
    hrSchema.altInitSql = undefined;
    clearReferenceResultCache(true);
    resetValidationDbCreationStats();

    const primaryOnlyQuestion: Question = {
      ...baseQuestion,
      id: 'q-test-cache-primary-only',
    };

    const coldPrimaryOnly = await validateUserAnswer(
      primaryOnlyQuestion,
      "SELECT * FROM employees WHERE status = 'Active';"
    );
    assert.equal(coldPrimaryOnly.status, 'correct');
    assert.equal(coldPrimaryOnly.datasetsPassed, 1);
    assert.equal(coldPrimaryOnly.datasetsTotal, 1);
    assert.equal(getReferenceCacheStats().misses, 1);
    assert.equal(getReferenceCacheStats().hits, 0);
    assert.equal(getReferenceCacheStats().size, 1);
    assert.equal(
      getValidationDbCreationStats().totalDbCreated,
      2,
      'Cold primary-only submission must create 2 DB instances (1 user + 1 expected)'
    );

    resetValidationDbCreationStats();
    const warmPrimaryOnly = await validateUserAnswer(
      primaryOnlyQuestion,
      "SELECT * FROM employees WHERE status = 'Active';"
    );
    assert.equal(warmPrimaryOnly.status, 'correct');
    assert.equal(warmPrimaryOnly.datasetsPassed, 1);
    assert.equal(warmPrimaryOnly.datasetsTotal, 1);
    assert.equal(getReferenceCacheStats().hits, 1);
    assert.equal(getValidationDbCreationStats().userDbCreated, 1);
    assert.equal(getValidationDbCreationStats().expectedDbCreated, 0);
    assert.equal(
      getValidationDbCreationStats().totalDbCreated,
      1,
      'Warm primary-only submission must create 1 DB instance (1 user + 0 expected)'
    );
  } finally {
    hrSchema.altInitSql = savedAltInitSql;
  }

  // 5. Partial warm cache: first submission fails on primary (caches primary only), second passes primary (hits primary, misses & caches alt)
  clearReferenceResultCache(true);
  resetValidationDbCreationStats();
  const partialQuestion: Question = {
    ...baseQuestion,
    id: 'q-test-cache-partial-progression',
  };

  const firstAttemptWrong = await validateUserAnswer(
    partialQuestion,
    "SELECT * FROM employees WHERE status = 'Inactive';"
  );
  assert.equal(firstAttemptWrong.status, 'wrong');
  assert.equal(getReferenceCacheStats().size, 1);
  assert.equal(getReferenceCacheStats().misses, 1);
  assert.equal(getReferenceCacheStats().hits, 0);

  resetValidationDbCreationStats();
  const secondAttemptCorrect = await validateUserAnswer(
    partialQuestion,
    "SELECT * FROM employees WHERE status = 'Active';"
  );
  assert.equal(secondAttemptCorrect.status, 'correct');
  assert.equal(secondAttemptCorrect.datasetsPassed, 2);
  assert.equal(
    getReferenceCacheStats().hits,
    1,
    'Primary dataset must hit cache on second attempt'
  );
  assert.equal(
    getReferenceCacheStats().misses,
    2,
    'Alternate dataset must miss and populate cache on second attempt'
  );
  assert.equal(getReferenceCacheStats().size, 2);
  assert.equal(
    getValidationDbCreationStats().userDbCreated,
    2,
    '2 user DB instances created on second attempt'
  );
  assert.equal(
    getValidationDbCreationStats().expectedDbCreated,
    1,
    'Only 1 expected DB instance (for alt dataset) created on second attempt'
  );
}

async function testReferenceResultCacheInvalidationAndEdgeCases(): Promise<void> {
  clearReferenceResultCache(true);
  resetValidationDbCreationStats();

  // 1. Failed user queries never pollute the reference cache, while preserving expectedResult for diagnostics
  const userFailQuestion: Question = {
    ...baseQuestion,
    id: 'q-test-user-fail-no-pollution',
  };
  const syntaxErrRes = await validateUserAnswer(
    userFailQuestion,
    'SELECT * FORM employees;'
  );
  assert.equal(syntaxErrRes.status, 'error');
  assert.equal(syntaxErrRes.expectedResult?.success, true);
  assert.equal(
    getReferenceCacheStats().size,
    1,
    'Reference output for primary dataset is cached, never the user error'
  );

  // Subsequent correct user query hits the valid cached reference output
  const followUpCorrect = await validateUserAnswer(
    userFailQuestion,
    "SELECT * FROM employees WHERE status = 'Active';"
  );
  assert.equal(followUpCorrect.status, 'correct');
  assert.equal(followUpCorrect.datasetsPassed, 2);

  // 2. Failed reference queries are never cached
  clearReferenceResultCache(true);
  resetValidationDbCreationStats();
  const brokenRefQuestion: Question = {
    ...baseQuestion,
    id: 'q-test-broken-ref-never-cached',
    solutionQuery: 'SELECT * FROM missing_reference_table_xyz;',
  };

  const brokenRes1 = await validateUserAnswer(
    brokenRefQuestion,
    'SELECT * FROM employees;'
  );
  assert.equal(brokenRes1.status, 'error');
  assert.equal(
    getReferenceCacheStats().size,
    0,
    'Failed reference query must never be stored in cache'
  );
  assert.equal(
    getReferenceCacheStats().bypasses,
    1,
    'Failed reference query must increment cache bypass counter'
  );

  const brokenRes2 = await validateUserAnswer(
    brokenRefQuestion,
    'SELECT * FROM employees;'
  );
  assert.equal(brokenRes2.status, 'error');
  assert.equal(getReferenceCacheStats().size, 0);
  assert.equal(getReferenceCacheStats().hits, 0);
  assert.equal(
    getValidationDbCreationStats().expectedDbCreated,
    2,
    'Failed reference query must be re-executed on subsequent call since it was not cached'
  );

  // 3. Invalidation when solutionQuery changes for the same question ID
  clearReferenceResultCache(true);
  const mutableQuestion: Question = {
    ...baseQuestion,
    id: 'q-test-mutable-solution',
    requiredColumns: ['cnt'],
    solutionQuery:
      "SELECT COUNT(*) AS cnt FROM employees WHERE status = 'Active';",
  };

  const solV1Res = await validateUserAnswer(
    mutableQuestion,
    "SELECT COUNT(*) AS cnt FROM employees WHERE status = 'Active';"
  );
  assert.equal(solV1Res.status, 'correct');
  assert.equal(getReferenceCacheStats().misses, 2);
  assert.equal(getReferenceCacheStats().hits, 0);

  // Modify solutionQuery on the same question ID -> must miss cache and evaluate new solutionQuery
  const updatedQuestion: Question = {
    ...mutableQuestion,
    solutionQuery:
      "SELECT COUNT(*) AS cnt FROM employees WHERE status = 'Inactive';",
  };
  const solV2WithOldAnswer = await validateUserAnswer(
    updatedQuestion,
    "SELECT COUNT(*) AS cnt FROM employees WHERE status = 'Active';"
  );
  assert.equal(
    solV2WithOldAnswer.status,
    'wrong',
    'Changing solutionQuery must invalidate/miss old cached reference result'
  );
  assert.equal(getReferenceCacheStats().misses, 3);

  const solV2WithNewAnswer = await validateUserAnswer(
    updatedQuestion,
    "SELECT COUNT(*) AS cnt FROM employees WHERE status = 'Inactive';"
  );
  assert.equal(solV2WithNewAnswer.status, 'correct');

  // 4. Invalidation when schema seed SQL (initSql / altInitSql) changes
  const hrSchema = getDatabaseSchema('company_hr')!;
  const originalInitSql = hrSchema.initSql;
  try {
    clearReferenceResultCache(true);
    const seedQuestion: Question = {
      ...baseQuestion,
      id: 'q-test-seed-invalidation',
      requiredColumns: ['has_quantum'],
      solutionQuery:
        'SELECT COUNT(*) AS has_quantum FROM departments WHERE dept_id = 99;',
    };

    const beforeSeedChange = await validateUserAnswer(
      seedQuestion,
      'SELECT 0 AS has_quantum;'
    );
    assert.equal(beforeSeedChange.status, 'correct');
    assert.deepEqual(beforeSeedChange.expectedResult?.values, [[0]]);
    assert.equal(getReferenceCacheStats().misses, 2);

    // Append dept_id = 99 to initSql
    hrSchema.initSql = `${originalInitSql}\nINSERT INTO departments (dept_id, dept_name, location, budget) VALUES (99, 'Quantum Research', 'Floor 9', 1000000);`;

    const afterSeedChangeOldZero = await validateUserAnswer(
      seedQuestion,
      'SELECT 0 AS has_quantum;'
    );
    assert.equal(
      afterSeedChangeOldZero.status,
      'wrong',
      'Modifying schema initSql must miss the previous primary reference cache and reflect new seed data'
    );
    assert.deepEqual(afterSeedChangeOldZero.expectedResult?.values, [[1]]);
  } finally {
    hrSchema.initSql = originalInitSql;
  }

  // 5. Key differentiation across cacheFormatVersion, sqliteVersion, and maxValidationRows
  const keyBase = buildReferenceCacheKey({
    questionId: 'q-1',
    databaseId: 'company_hr',
    solutionSql: 'SELECT 1;',
    useAltDataset: false,
    sqliteVersion: '3.45.0',
    maxValidationRows: 50000,
    cacheFormatVersion: 'v1',
  })!;
  const keyAlt = buildReferenceCacheKey({
    questionId: 'q-1',
    databaseId: 'company_hr',
    solutionSql: 'SELECT 1;',
    useAltDataset: true,
    sqliteVersion: '3.45.0',
    maxValidationRows: 50000,
    cacheFormatVersion: 'v1',
  })!;
  const keyFormatV2 = buildReferenceCacheKey({
    questionId: 'q-1',
    databaseId: 'company_hr',
    solutionSql: 'SELECT 1;',
    useAltDataset: false,
    sqliteVersion: '3.45.0',
    maxValidationRows: 50000,
    cacheFormatVersion: 'v2',
  })!;
  const keySqliteVer = buildReferenceCacheKey({
    questionId: 'q-1',
    databaseId: 'company_hr',
    solutionSql: 'SELECT 1;',
    useAltDataset: false,
    sqliteVersion: '3.46.0',
    maxValidationRows: 50000,
    cacheFormatVersion: 'v1',
  })!;
  assert.notEqual(keyBase.key, keyAlt.key);
  assert.notEqual(keyBase.key, keyFormatV2.key);
  assert.notEqual(keyBase.key, keySqliteVer.key);
}

async function testReferenceResultCacheLargeTruncatedAndLruBounds(): Promise<void> {
  try {
    clearReferenceResultCache(true);
    configureReferenceResultCache({
      maxEntries: DEFAULT_REFERENCE_CACHE_MAX_ENTRIES,
      maxRowsPerEntry: DEFAULT_REFERENCE_CACHE_MAX_ROWS_PER_ENTRY,
      maxTotalRows: DEFAULT_REFERENCE_CACHE_MAX_TOTAL_ROWS,
    });

    // 1. Complete result set exceeding 1,000 UI display rows (1,500 rows) is cached in full
    // and grades row 1,450 accurately on warm cache while returning 1,000-row truncated expectedResult for UI
    const question1500: Question = {
      ...baseQuestion,
      id: 'q-test-cache-1500-rows',
      requiredColumns: ['n', 'val'],
      orderMatters: true,
      solutionQuery: `
        WITH RECURSIVE seq(n) AS (
          SELECT 1
          UNION ALL
          SELECT n + 1 FROM seq WHERE n < 1500
        )
        SELECT n, n * 10 AS val FROM seq ORDER BY n ASC;
      `,
    };

    const cold1500 = await validateUserAnswer(
      question1500,
      question1500.solutionQuery
    );
    assert.equal(cold1500.status, 'correct');
    assert.equal(cold1500.expectedResult?.values.length, MAX_RETURNED_ROWS);
    assert.equal(cold1500.expectedResult?.totalRowCount, 1500);
    assert.equal(cold1500.expectedResult?.truncated, true);
    assert.equal(getReferenceCacheStats().size, 2);
    assert.equal(
      getReferenceCacheStats().totalCachedRows,
      3000,
      'Both primary and alt 1,500-row canonical results (3,000 rows total) must be stored in full'
    );

    // Warm submission with mismatch at row 1,450 (beyond the 1,000 UI display cap) must be caught!
    resetValidationDbCreationStats();
    const warmMismatchAt1450 = await validateUserAnswer(
      question1500,
      `
        WITH RECURSIVE seq(n) AS (
          SELECT 1
          UNION ALL
          SELECT n + 1 FROM seq WHERE n < 1500
        )
        SELECT n, CASE WHEN n = 1450 THEN -999 ELSE n * 10 END AS val FROM seq ORDER BY n ASC;
      `
    );
    assert.equal(
      warmMismatchAt1450.status,
      'wrong',
      'Warm cached 1,500-row reference result must catch mismatch at row 1,450'
    );
    assert.equal(warmMismatchAt1450.mismatchDetails?.type, 'value_mismatch');
    assert.equal(
      getValidationDbCreationStats().expectedDbCreated,
      0,
      'Warm 1,500-row validation must not recreate expectedDb'
    );
    assert.equal(
      warmMismatchAt1450.expectedResult?.values.length,
      MAX_RETURNED_ROWS,
      'UI expectedResult must still be capped at 1,000 rows'
    );
    assert.equal(warmMismatchAt1450.expectedResult?.totalRowCount, 1500);

    // 2. Results exceeding maxRowsPerEntry or marked truncated bypass the cache while still validating accurately
    clearReferenceResultCache(true);
    configureReferenceResultCache({
      maxRowsPerEntry: 1200,
    });
    resetValidationDbCreationStats();

    const bypass1500 = await validateUserAnswer(
      question1500,
      question1500.solutionQuery
    );
    assert.equal(
      bypass1500.status,
      'correct',
      'Oversized reference result (> maxRowsPerEntry) must still grade accurately via complete-result validation'
    );
    assert.equal(
      getReferenceCacheStats().size,
      0,
      'Reference result exceeding maxRowsPerEntry must bypass caching'
    );
    assert.equal(getReferenceCacheStats().bypasses, 2);

    // Explicitly truncated ExecutionResult is rejected by isCacheableReferenceResult and ReferenceResultCache.set
    const truncatedExecResult: ExecutionResult = {
      success: true,
      columns: ['n'],
      values: [[1], [2]],
      executionTimeMs: 1,
      rowCount: 2,
      totalRowCount: 500,
      truncated: true,
    };
    assert.equal(isCacheableReferenceResult(truncatedExecResult), false);
    assert.equal(
      sharedReferenceResultCache.set('manual-truncated-key', truncatedExecResult),
      false
    );

    // Restore default bounds
    configureReferenceResultCache({
      maxEntries: DEFAULT_REFERENCE_CACHE_MAX_ENTRIES,
      maxRowsPerEntry: DEFAULT_REFERENCE_CACHE_MAX_ROWS_PER_ENTRY,
      maxTotalRows: DEFAULT_REFERENCE_CACHE_MAX_TOTAL_ROWS,
    });

    // 3. Preserve duplicate rows, NULLs, float tolerance (0.01), requiredColumns, and orderMatters on warm cache hits
    clearReferenceResultCache(true);
    const semanticsQuestion: Question = {
      ...baseQuestion,
      id: 'q-test-cache-semantics',
      requiredColumns: ['grp', 'nullable_label', 'score'],
      orderMatters: true,
      solutionQuery: `
        SELECT 'A' AS grp, NULL AS nullable_label, 10.00 AS score
        UNION ALL
        SELECT 'A' AS grp, NULL AS nullable_label, 10.00 AS score
        UNION ALL
        SELECT 'B' AS grp, 'beta' AS nullable_label, 20.50 AS score;
      `,
    };

    // Cold populate
    const semCold = await validateUserAnswer(
      semanticsQuestion,
      semanticsQuestion.solutionQuery
    );
    assert.equal(semCold.status, 'correct');

    // Warm: small floating-point representation noise passes.
    const semWarmFloatPass = await validateUserAnswer(
      semanticsQuestion,
      `
        SELECT 'A' AS grp, NULL AS nullable_label, 10.000000001 AS score
        UNION ALL
        SELECT 'A' AS grp, NULL AS nullable_label, 9.999999999 AS score
        UNION ALL
        SELECT 'B' AS grp, 'beta' AS nullable_label, 20.500000001 AS score;
      `
    );
    assert.equal(semWarmFloatPass.status, 'correct');

    // Warm: missing duplicate row fails with row_count
    const semWarmMissingDup = await validateUserAnswer(
      semanticsQuestion,
      `
        SELECT 'A' AS grp, NULL AS nullable_label, 10.00 AS score
        UNION ALL
        SELECT 'B' AS grp, 'beta' AS nullable_label, 20.50 AS score;
      `
    );
    assert.equal(semWarmMissingDup.status, 'wrong');
    assert.equal(semWarmMissingDup.mismatchDetails?.type, 'row_count');

    // Warm: wrong row order fails with order_mismatch
    const semWarmWrongOrder = await validateUserAnswer(
      semanticsQuestion,
      `
        SELECT 'B' AS grp, 'beta' AS nullable_label, 20.50 AS score
        UNION ALL
        SELECT 'A' AS grp, NULL AS nullable_label, 10.00 AS score
        UNION ALL
        SELECT 'A' AS grp, NULL AS nullable_label, 10.00 AS score;
      `
    );
    assert.equal(semWarmWrongOrder.status, 'wrong');
    assert.equal(semWarmWrongOrder.mismatchDetails?.type, 'order_mismatch');

    // Warm: missing required column fails with columns mismatch
    const semWarmMissingCol = await validateUserAnswer(
      semanticsQuestion,
      `SELECT 'A' AS grp, 10.00 AS score;`
    );
    assert.equal(semWarmMissingCol.status, 'wrong');
    assert.equal(semWarmMissingCol.mismatchDetails?.type, 'columns');
    assert.match(semWarmMissingCol.message, /nullable_label/i);

    // 4. Bounded LRU eviction order and concurrent in-flight deduplication
    const unitCache = new ReferenceResultCache({
      maxEntries: 3,
      maxRowsPerEntry: 100,
      maxTotalRows: 500,
    });
    const makeResult = (val: number): ExecutionResult => ({
      success: true,
      columns: ['v'],
      values: [[val]],
      executionTimeMs: 0.1,
      rowCount: 1,
      totalRowCount: 1,
      truncated: false,
    });

    unitCache.set('k1', makeResult(1));
    unitCache.set('k2', makeResult(2));
    unitCache.set('k3', makeResult(3));
    assert.equal(unitCache.getStats().size, 3);

    // Touch k1 so k2 becomes the least-recently-used entry
    assert.deepEqual(unitCache.get('k1')?.values, [[1]]);

    // Insert k4 -> must evict k2
    unitCache.set('k4', makeResult(4));
    assert.equal(unitCache.getStats().size, 3);
    assert.equal(unitCache.getStats().evictions, 1);
    assert.equal(unitCache.has('k2'), false, 'k2 (LRU) must be evicted');
    assert.equal(unitCache.has('k1'), true);
    assert.equal(unitCache.has('k3'), true);
    assert.equal(unitCache.has('k4'), true);

    // Concurrent in-flight deduplication on getOrCompute
    let computeCalls = 0;
    const concurrentOutcomes = await Promise.all(
      Array.from({ length: 5 }, () =>
        unitCache.getOrCompute('k-concurrent', async () => {
          computeCalls++;
          await new Promise((r) => setTimeout(r, 10));
          return makeResult(42);
        })
      )
    );
    assert.equal(
      computeCalls,
      1,
      'Concurrent getOrCompute calls for the same key must execute computeFn only once'
    );
    assert.equal(unitCache.getStats().inFlightDeduplications, 4);
    for (const outcome of concurrentOutcomes) {
      assert.deepEqual(outcome.result.values, [[42]]);
    }
  } finally {
    clearReferenceResultCache(true);
    configureReferenceResultCache({
      maxEntries: DEFAULT_REFERENCE_CACHE_MAX_ENTRIES,
      maxRowsPerEntry: DEFAULT_REFERENCE_CACHE_MAX_ROWS_PER_ENTRY,
      maxTotalRows: DEFAULT_REFERENCE_CACHE_MAX_TOTAL_ROWS,
    });
    resetValidationDbCreationStats();
  }
}

async function testSqliteSnapshotCacheColdWarmAndDatasetIsolation(): Promise<void> {
  const mockIdb = createMockIndexedDbForTesting();
  setIndexedDbFactoryForTesting(mockIdb.factory);
  configureSqliteSnapshotCache({
    maxEntries: DEFAULT_SNAPSHOT_MAX_ENTRIES,
    maxTotalBytes: DEFAULT_SNAPSHOT_MAX_TOTAL_BYTES,
    maxCustomSqlLength: DEFAULT_SNAPSHOT_MAX_CUSTOM_SQL_LENGTH,
    customSqlPolicy: 'fingerprint',
    idbTimeoutMs: DEFAULT_SNAPSHOT_IDB_TIMEOUT_MS,
    enableL1MemoryCache: true,
    enableIndexedDbCache: true,
    schemaVersion: SNAPSHOT_SCHEMA_CATALOG_VERSION,
    snapshotFormatVersion: SNAPSHOT_FORMAT_VERSION,
  });
  await clearSqliteSnapshotCache(true);

  try {
    // 1. First initialization with no cached snapshot (cold miss)
    assert.equal(mockIdb.getAllKeys().length, 0);
    const coldPrimaryDb = await createDatabaseInstance('company_hr');
    await flushPendingSnapshotWrites();

    const primaryResCold = await coldPrimaryDb.exec(
      'SELECT COUNT(*) AS cnt FROM employees;'
    );
    assert.equal(primaryResCold.success, true);
    const primaryCount = Number(primaryResCold.values[0][0]);
    assert.ok(primaryCount > 0);
    coldPrimaryDb.close();

    const statsAfterColdPrimary = getSnapshotCacheStats();
    assert.equal(
      statsAfterColdPrimary.misses,
      1,
      'First initialization with no snapshot must record 1 cache miss'
    );
    assert.equal(
      statsAfterColdPrimary.seedExecutions,
      1,
      'First initialization must execute seed SQL once'
    );
    assert.equal(
      statsAfterColdPrimary.idbWrites,
      1,
      'First initialization must persist exported binary snapshot to IndexedDB'
    );
    assert.equal(mockIdb.getAllKeys().length, 1);

    const primaryIdbKey = mockIdb.getAllKeys()[0];
    const primaryIdbRecord = mockIdb.getRawRecord(primaryIdbKey);
    assert.ok(primaryIdbRecord, 'Persisted primary snapshot record must exist');
    assert.equal(primaryIdbRecord.databaseId, 'company_hr');
    assert.equal(primaryIdbRecord.variant, 'primary');
    assert.equal(hasValidSqliteHeader(primaryIdbRecord.snapshotBytes), true);

    // 2. Initialization from a valid IndexedDB snapshot (clear L1 memory to simulate fresh worker / reload)
    clearSnapshotL1Cache();
    resetSnapshotCacheStats();

    const warmIdbPrimaryDb = await createDatabaseInstance('company_hr');
    const primaryResWarmIdb = await warmIdbPrimaryDb.exec(
      'SELECT COUNT(*) AS cnt FROM employees;'
    );
    assert.equal(primaryResWarmIdb.success, true);
    assert.equal(Number(primaryResWarmIdb.values[0][0]), primaryCount);
    warmIdbPrimaryDb.close();

    const statsAfterWarmIdb = getSnapshotCacheStats();
    assert.equal(
      statsAfterWarmIdb.idbHits,
      1,
      'Initialization after clearing L1 must hit IndexedDB snapshot'
    );
    assert.equal(
      statsAfterWarmIdb.snapshotImports,
      1,
      'Must initialize database from saved binary buffer'
    );
    assert.equal(
      statsAfterWarmIdb.seedExecutions,
      0,
      'Must NOT re-execute the seed SQL script when a valid IndexedDB snapshot exists'
    );

    // 3. Subsequent initialization in same session hits L1 memory snapshot
    resetSnapshotCacheStats();
    const warmL1PrimaryDb = await createDatabaseInstance('company_hr');
    const primaryResWarmL1 = await warmL1PrimaryDb.exec(
      'SELECT COUNT(*) AS cnt FROM employees;'
    );
    assert.equal(Number(primaryResWarmL1.values[0][0]), primaryCount);
    warmL1PrimaryDb.close();

    const statsAfterWarmL1 = getSnapshotCacheStats();
    assert.equal(statsAfterWarmL1.l1Hits, 1);
    assert.equal(statsAfterWarmL1.seedExecutions, 0);

    // 4. Standard versus alternate dataset isolation
    resetSnapshotCacheStats();
    const coldAltDb = await createDatabaseInstance('company_hr', {
      useAltDataset: true,
    });
    await flushPendingSnapshotWrites();

    const altResCold = await coldAltDb.exec(
      "SELECT first_name, last_name FROM employees ORDER BY emp_id ASC;"
    );
    assert.equal(altResCold.success, true);
    coldAltDb.close();

    const statsAfterColdAlt = getSnapshotCacheStats();
    assert.equal(
      statsAfterColdAlt.misses,
      1,
      'Alternate dataset must not share the primary snapshot (must miss on first alt init)'
    );
    assert.equal(statsAfterColdAlt.seedExecutions, 1);
    assert.equal(statsAfterColdAlt.idbWrites, 1);
    assert.equal(
      mockIdb.getAllKeys().length,
      2,
      'IndexedDB must store separate snapshot entries for primary and alt datasets'
    );

    // Verify primary and alt snapshots have distinct keys, variants, seed hashes, and row contents
    const checkPrimaryDb = await createDatabaseInstance('company_hr', {
      useAltDataset: false,
    });
    const checkAltDb = await createDatabaseInstance('company_hr', {
      useAltDataset: true,
    });
    const primaryNames = await checkPrimaryDb.exec(
      'SELECT first_name, last_name FROM employees ORDER BY emp_id ASC;'
    );
    const altNames = await checkAltDb.exec(
      'SELECT first_name, last_name FROM employees ORDER BY emp_id ASC;'
    );
    checkPrimaryDb.close();
    checkAltDb.close();

    assert.notDeepEqual(
      primaryNames.values,
      altNames.values,
      'Standard and alternate snapshots must preserve their distinct dataset contents'
    );
  } finally {
    await clearSqliteSnapshotCache(true);
    clearSeedSqlOverridesForTesting();
    setIndexedDbFactoryForTesting(undefined);
  }
}

async function testSqliteSnapshotInvalidationAndCustomSql(): Promise<void> {
  const mockIdb = createMockIndexedDbForTesting();
  setIndexedDbFactoryForTesting(mockIdb.factory);
  await clearSqliteSnapshotCache(true);

  try {
    // 1. Seed initial primary snapshot for company_hr
    const dbV1 = await createDatabaseInstance('company_hr');
    await flushPendingSnapshotWrites();
    const v1CountRes = await dbV1.exec('SELECT COUNT(*) FROM employees;');
    const v1Count = Number(v1CountRes.values[0][0]);
    dbV1.close();
    assert.equal(getSnapshotCacheStats().seedExecutions, 1);

    // 2. Snapshot invalidation after changing the seed SQL
    const modifiedSeedSql = `
      CREATE TABLE employees (
        emp_id INTEGER PRIMARY KEY,
        first_name TEXT,
        last_name TEXT,
        dept_id INTEGER,
        manager_id INTEGER,
        hire_date TEXT,
        salary REAL,
        status TEXT
      );
      INSERT INTO employees VALUES
        (901, 'Ada', 'Lovelace', 1, NULL, '2024-01-01', 210000, 'Active'),
        (902, 'Grace', 'Hopper', 1, 901, '2024-02-01', 195000, 'Active');
    `;
    setSeedSqlOverrideForTesting('company_hr', false, modifiedSeedSql);
    resetSnapshotCacheStats();

    const dbV2 = await createDatabaseInstance('company_hr');
    await flushPendingSnapshotWrites();
    const v2CountRes = await dbV2.exec('SELECT COUNT(*) FROM employees;');
    const v2Count = Number(v2CountRes.values[0][0]);
    dbV2.close();

    assert.equal(
      v2Count,
      2,
      'Modified seed SQL must initialize with the updated 2-row dataset, not the old snapshot'
    );
    assert.notEqual(v2Count, v1Count);
    assert.equal(
      getSnapshotCacheStats().misses,
      1,
      'Changing seed SQL must invalidate/miss the old snapshot key'
    );
    assert.equal(getSnapshotCacheStats().seedExecutions, 1);
    assert.equal(getSnapshotCacheStats().idbWrites, 1);

    clearSeedSqlOverridesForTesting();

    // 3. Snapshot invalidation when schemaVersion or snapshotFormatVersion changes
    resetSnapshotCacheStats();
    configureSqliteSnapshotCache({
      schemaVersion: 'schema-catalog-v2-test',
    });
    const dbSchemaV2 = await createDatabaseInstance('company_hr');
    await flushPendingSnapshotWrites();
    dbSchemaV2.close();
    assert.equal(
      getSnapshotCacheStats().misses,
      1,
      'Changing schemaVersion must miss old snapshot and create a new versioned entry'
    );
    assert.equal(getSnapshotCacheStats().seedExecutions, 1);

    configureSqliteSnapshotCache({
      schemaVersion: SNAPSHOT_SCHEMA_CATALOG_VERSION,
      snapshotFormatVersion: SNAPSHOT_FORMAT_VERSION,
    });

    // 4. Custom initialization SQL: content fingerprinting & isolation from standard/alt datasets
    resetSnapshotCacheStats();
    const customSqlA = `
      CREATE TABLE custom_metrics (metric_id INTEGER PRIMARY KEY, label TEXT, val INTEGER);
      INSERT INTO custom_metrics VALUES (1, 'alpha', 100), (2, 'beta', 200);
    `;
    const customSqlB = `
      CREATE TABLE custom_metrics (metric_id INTEGER PRIMARY KEY, label TEXT, val INTEGER);
      INSERT INTO custom_metrics VALUES (1, 'gamma', 999);
    `;

    const customDbA1 = await createDatabaseInstance('company_hr', {
      customInitSql: customSqlA,
    });
    await flushPendingSnapshotWrites();
    const resA1 = await customDbA1.exec(
      'SELECT label, val FROM custom_metrics ORDER BY metric_id;'
    );
    assert.deepEqual(resA1.values, [
      ['alpha', 100],
      ['beta', 200],
    ]);
    // Verify standard employees table is NOT present in custom database
    const noEmployeesRes = await customDbA1.exec('SELECT * FROM employees;');
    assert.equal(noEmployeesRes.success, false);
    customDbA1.close();

    assert.equal(getSnapshotCacheStats().misses, 1);
    assert.equal(getSnapshotCacheStats().seedExecutions, 1);
    assert.equal(getSnapshotCacheStats().idbWrites, 1);

    // Warm customSqlA initialization from IndexedDB after clearing L1
    clearSnapshotL1Cache();
    resetSnapshotCacheStats();
    const customDbA2 = await createDatabaseInstance('company_hr', {
      customInitSql: customSqlA,
    });
    const resA2 = await customDbA2.exec(
      'SELECT label, val FROM custom_metrics ORDER BY metric_id;'
    );
    assert.deepEqual(resA2.values, [
      ['alpha', 100],
      ['beta', 200],
    ]);
    customDbA2.close();
    assert.equal(
      getSnapshotCacheStats().idbHits,
      1,
      'Identical customInitSql must reuse its cached IndexedDB snapshot'
    );
    assert.equal(getSnapshotCacheStats().seedExecutions, 0);

    // Different customInitSql (customSqlB) must not share customSqlA's snapshot
    resetSnapshotCacheStats();
    const customDbB = await createDatabaseInstance('company_hr', {
      customInitSql: customSqlB,
    });
    await flushPendingSnapshotWrites();
    const resB = await customDbB.exec(
      'SELECT label, val FROM custom_metrics ORDER BY metric_id;'
    );
    assert.deepEqual(resB.values, [['gamma', 999]]);
    customDbB.close();
    assert.equal(getSnapshotCacheStats().misses, 1);
    assert.equal(getSnapshotCacheStats().seedExecutions, 1);

    // Custom SQL bypass policy option ('bypass') and TEMP table bypass
    configureSqliteSnapshotCache({ customSqlPolicy: 'bypass' });
    resetSnapshotCacheStats();
    const bypassedCustomDb = await createDatabaseInstance('company_hr', {
      customInitSql: customSqlA,
    });
    const resBypass = await bypassedCustomDb.exec(
      'SELECT COUNT(*) FROM custom_metrics;'
    );
    assert.equal(Number(resBypass.values[0][0]), 2);
    bypassedCustomDb.close();
    assert.equal(getSnapshotCacheStats().bypasses, 1);
    assert.equal(getSnapshotCacheStats().seedExecutions, 1);
  } finally {
    configureSqliteSnapshotCache({
      maxEntries: DEFAULT_SNAPSHOT_MAX_ENTRIES,
      maxTotalBytes: DEFAULT_SNAPSHOT_MAX_TOTAL_BYTES,
      maxCustomSqlLength: DEFAULT_SNAPSHOT_MAX_CUSTOM_SQL_LENGTH,
      customSqlPolicy: 'fingerprint',
      idbTimeoutMs: DEFAULT_SNAPSHOT_IDB_TIMEOUT_MS,
      enableL1MemoryCache: true,
      enableIndexedDbCache: true,
      schemaVersion: SNAPSHOT_SCHEMA_CATALOG_VERSION,
      snapshotFormatVersion: SNAPSHOT_FORMAT_VERSION,
    });
    clearSeedSqlOverridesForTesting();
    await clearSqliteSnapshotCache(true);
    setIndexedDbFactoryForTesting(undefined);
  }
}

async function testSqliteSnapshotCorruptionAndIdbFailureRecovery(): Promise<void> {
  const mockIdb = createMockIndexedDbForTesting();
  setIndexedDbFactoryForTesting(mockIdb.factory);
  await clearSqliteSnapshotCache(true);

  try {
    // Seed a valid snapshot into IndexedDB
    const initialDb = await createDatabaseInstance('ecommerce');
    await flushPendingSnapshotWrites();
    const baselineOrdersRes = await initialDb.exec(
      'SELECT COUNT(*) FROM orders;'
    );
    const baselineOrdersCount = Number(baselineOrdersRes.values[0][0]);
    assert.ok(baselineOrdersCount > 0);
    initialDb.close();

    const keys = mockIdb.getAllKeys();
    assert.equal(keys.length, 1);
    const ecomKey = keys[0];
    const validRecord = mockIdb.getRawRecord(ecomKey)!;
    assert.ok(validRecord);

    // 1A. Corrupted magic header in IndexedDB -> must evict, reseed, and replace with valid snapshot
    clearSnapshotL1Cache();
    resetSnapshotCacheStats();
    const badHeaderBytes = validRecord.snapshotBytes.slice();
    badHeaderBytes[0] = 0x00;
    badHeaderBytes[1] = 0xff;
    mockIdb.setRawRecord(ecomKey, {
      ...validRecord,
      snapshotBytes: badHeaderBytes,
      byteChecksum: hashBinaryBytes(badHeaderBytes),
    });

    const recoveredHeaderDb = await createDatabaseInstance('ecommerce');
    await flushPendingSnapshotWrites();
    const recHeaderRes = await recoveredHeaderDb.exec(
      'SELECT COUNT(*) FROM orders;'
    );
    assert.equal(Number(recHeaderRes.values[0][0]), baselineOrdersCount);
    recoveredHeaderDb.close();

    const statsAfterBadHeader = getSnapshotCacheStats();
    assert.equal(
      statsAfterBadHeader.corruptedEvictions,
      1,
      'Corrupted SQLite header must trigger corruptedEvictions'
    );
    assert.equal(
      statsAfterBadHeader.seedExecutions,
      1,
      'Must reseed from SQL when stored snapshot header is invalid'
    );
    assert.equal(
      statsAfterBadHeader.idbWrites,
      1,
      'Must replace the corrupted IndexedDB entry with a fresh valid snapshot'
    );

    // Confirm replacement snapshot in IndexedDB now works on next warm load
    clearSnapshotL1Cache();
    resetSnapshotCacheStats();
    const postRecoveryWarmDb = await createDatabaseInstance('ecommerce');
    const postRecoveryRes = await postRecoveryWarmDb.exec(
      'SELECT COUNT(*) FROM orders;'
    );
    assert.equal(Number(postRecoveryRes.values[0][0]), baselineOrdersCount);
    postRecoveryWarmDb.close();
    assert.equal(getSnapshotCacheStats().idbHits, 1);
    assert.equal(getSnapshotCacheStats().seedExecutions, 0);

    // 1B. Corrupted B-tree / empty schema payload that has a valid 16-byte header & matching checksum,
    //     or truncated buffer -> must fail import/validation, evict, reseed, and replace
    clearSnapshotL1Cache();
    resetSnapshotCacheStats();
    const fakeHeaderButGarbagePages = new Uint8Array(4096);
    // Copy valid 16-byte SQLite header but fill rest of page 1 with 0xFF (corrupt B-tree page header)
    fakeHeaderButGarbagePages.set(validRecord.snapshotBytes.subarray(0, 100), 0);
    fakeHeaderButGarbagePages.fill(0xff, 100);
    mockIdb.setRawRecord(ecomKey, {
      ...validRecord,
      byteLength: fakeHeaderButGarbagePages.byteLength,
      byteChecksum: hashBinaryBytes(fakeHeaderButGarbagePages),
      snapshotBytes: fakeHeaderButGarbagePages,
    });

    const recoveredBtreeDb = await createDatabaseInstance('ecommerce');
    await flushPendingSnapshotWrites();
    const recBtreeRes = await recoveredBtreeDb.exec(
      'SELECT COUNT(*) FROM orders;'
    );
    assert.equal(Number(recBtreeRes.values[0][0]), baselineOrdersCount);
    recoveredBtreeDb.close();
    assert.equal(
      getSnapshotCacheStats().corruptedEvictions,
      1,
      'Corrupt SQLite page failing quick_check/sqlite_master must be evicted and reseeded'
    );
    assert.equal(getSnapshotCacheStats().seedExecutions, 1);
    assert.equal(getSnapshotCacheStats().idbWrites, 1);

    // 2. IndexedDB unavailable, permission denied (SecurityError), read error, QuotaExceededError, or hung request
    // 2A: IndexedDB completely unavailable (null)
    clearSnapshotL1Cache();
    setIndexedDbFactoryForTesting(null);
    resetSnapshotCacheStats();

    const noIdbInstance = await createDatabaseInstance('ecommerce');
    const noIdbRes = await noIdbInstance.exec('SELECT COUNT(*) FROM orders;');
    assert.equal(Number(noIdbRes.values[0][0]), baselineOrdersCount);
    noIdbInstance.close();
    assert.equal(getSnapshotCacheStats().seedExecutions, 1);

    // 2B: IndexedDB open fails with SecurityError (storage denied)
    setIndexedDbFactoryForTesting(mockIdb.factory);
    clearSnapshotL1Cache();
    resetSnapshotCacheStats();
    mockIdb.setFailOpenWith(
      new Error('SecurityError: The operation is insecure.')
    );

    const deniedIdbDb = await createDatabaseInstance('ecommerce');
    await flushPendingSnapshotWrites();
    const deniedRes = await deniedIdbDb.exec('SELECT COUNT(*) FROM orders;');
    assert.equal(Number(deniedRes.values[0][0]), baselineOrdersCount);
    deniedIdbDb.close();
    assert.equal(getSnapshotCacheStats().idbReadFailures, 1);
    assert.equal(getSnapshotCacheStats().seedExecutions, 1);
    mockIdb.setFailOpenWith(null);

    // 2C: IndexedDB put fails with QuotaExceededError -> initialization still succeeds & L1 remains usable
    await clearSqliteSnapshotCache(true);
    mockIdb.setFailPutWith(
      new Error('QuotaExceededError: The quota has been exceeded.')
    );
    const quotaDb = await createDatabaseInstance('ecommerce');
    await flushPendingSnapshotWrites();
    const quotaRes = await quotaDb.exec('SELECT COUNT(*) FROM orders;');
    assert.equal(Number(quotaRes.values[0][0]), baselineOrdersCount);
    quotaDb.close();
    assert.equal(
      getSnapshotCacheStats().idbWriteFailures,
      1,
      'QuotaExceededError on write must be caught and counted without failing database initialization'
    );
    assert.equal(
      mockIdb.getAllKeys().length,
      0,
      'Aborted QuotaExceeded transaction must not leave a partial entry in IndexedDB'
    );
    mockIdb.setFailPutWith(null);

    // 2D: Slow/hung IndexedDB does not block initialization indefinitely
    await clearSqliteSnapshotCache(true);
    configureSqliteSnapshotCache({ idbTimeoutMs: 25 });
    mockIdb.setDelayMs(150);

    const timeoutStart = performance.now();
    const timedOutIdbDb = await createDatabaseInstance('ecommerce');
    const timeoutElapsed = performance.now() - timeoutStart;
    const timedOutRes = await timedOutIdbDb.exec('SELECT COUNT(*) FROM orders;');
    assert.equal(Number(timedOutRes.values[0][0]), baselineOrdersCount);
    timedOutIdbDb.close();
    assert.ok(
      timeoutElapsed < 140,
      `Initialization must not block waiting on slow IndexedDB (took ${timeoutElapsed.toFixed(1)}ms)`
    );
    assert.equal(getSnapshotCacheStats().idbReadFailures, 1);

    mockIdb.setDelayMs(0);
    configureSqliteSnapshotCache({
      idbTimeoutMs: DEFAULT_SNAPSHOT_IDB_TIMEOUT_MS,
    });
    await flushPendingSnapshotWrites();

    // 3. User mutations (INSERT, UPDATE, DELETE, DROP TABLE, ALTER TABLE) followed by database reset
    await clearSqliteSnapshotCache(true);
    const mutatingDb = await createDatabaseInstance('company_hr');
    await flushPendingSnapshotWrites();

    const origEmpRes = await mutatingDb.exec(
      'SELECT emp_id, salary, status FROM employees ORDER BY emp_id ASC;'
    );
    const origDepartmentsRes = await mutatingDb.exec(
      'SELECT COUNT(*) FROM departments;'
    );
    assert.equal(origEmpRes.success, true);
    assert.equal(origDepartmentsRes.success, true);

    // Mutate heavily via user queries
    await mutatingDb.exec("DELETE FROM employees WHERE status = 'Active';");
    await mutatingDb.exec(
      "INSERT INTO employees VALUES (9999, 'Rogue', 'User', 1, NULL, '2025-01-01', 999999, 'Active');"
    );
    await mutatingDb.exec('ALTER TABLE employees ADD COLUMN hacked_flag INT;');
    await mutatingDb.exec('DROP TABLE departments;');

    const mutatedEmpRes = await mutatingDb.exec(
      'SELECT emp_id FROM employees WHERE emp_id = 9999;'
    );
    assert.equal(mutatedEmpRes.values.length, 1);
    const droppedDeptRes = await mutatingDb.exec(
      'SELECT COUNT(*) FROM departments;'
    );
    assert.equal(droppedDeptRes.success, false);

    // Reset Database -> must restore original dataset from immutable snapshot without re-running seed SQL
    resetSnapshotCacheStats();
    await mutatingDb.reset();
    assert.equal(
      getSnapshotCacheStats().seedExecutions,
      0,
      'Resetting database must restore from cached immutable baseline snapshot without re-running seed SQL'
    );
    assert.equal(getSnapshotCacheStats().snapshotImports, 1);

    const restoredEmpRes = await mutatingDb.exec(
      'SELECT emp_id, salary, status FROM employees ORDER BY emp_id ASC;'
    );
    const restoredDeptRes = await mutatingDb.exec(
      'SELECT COUNT(*) FROM departments;'
    );
    const hackedColRes = await mutatingDb.exec(
      'SELECT hacked_flag FROM employees;'
    );
    assert.deepEqual(
      restoredEmpRes.values,
      origEmpRes.values,
      'Reset must restore exact original employee rows'
    );
    assert.deepEqual(
      restoredDeptRes.values,
      origDepartmentsRes.values,
      'Reset must restore dropped tables'
    );
    assert.equal(
      hackedColRes.success,
      false,
      'Reset must remove DDL columns added by user queries'
    );
    mutatingDb.close();

    // 4. Offline initialization after a previously successful online visit
    await clearSqliteSnapshotCache(true);
    clearReferenceResultCache(true);

    // Simulate "Online visit": initialize & validate a question so primary + alt snapshots are saved in IndexedDB
    const onlineValidation = await validateUserAnswer(
      baseQuestion,
      baseQuestion.solutionQuery
    );
    await flushPendingSnapshotWrites();
    assert.equal(onlineValidation.status, 'correct');
    assert.equal(onlineValidation.datasetsPassed, 2);
    assert.equal(
      mockIdb.getAllKeys().length,
      2,
      'Online visit must persist both primary and alternate snapshots to IndexedDB'
    );

    // Simulate closing the browser tab and reopening offline (clear L1 memory & reference cache)
    clearSnapshotL1Cache();
    clearReferenceResultCache(true);
    resetSnapshotCacheStats();

    const offlineSessionDb = await createDatabaseInstance('company_hr');
    const offlineQueryRes = await offlineSessionDb.exec(
      baseQuestion.solutionQuery
    );
    assert.equal(offlineQueryRes.success, true);
    offlineSessionDb.close();

    const offlineValidation = await validateUserAnswer(
      baseQuestion,
      baseQuestion.solutionQuery
    );
    assert.equal(offlineValidation.status, 'correct');
    assert.equal(offlineValidation.datasetsPassed, 2);

    const offlineStats = getSnapshotCacheStats();
    assert.equal(
      offlineStats.seedExecutions,
      0,
      'Offline revisit must initialize both primary and alternate databases from IndexedDB snapshots with 0 SQL seed executions'
    );
    assert.ok(
      offlineStats.idbHits >= 2,
      'Offline revisit must load both primary and alternate snapshots from IndexedDB'
    );
  } finally {
    mockIdb.setFailOpenWith(null);
    mockIdb.setFailGetWith(null);
    mockIdb.setFailPutWith(null);
    mockIdb.setDelayMs(0);
    configureSqliteSnapshotCache({
      maxEntries: DEFAULT_SNAPSHOT_MAX_ENTRIES,
      maxTotalBytes: DEFAULT_SNAPSHOT_MAX_TOTAL_BYTES,
      maxCustomSqlLength: DEFAULT_SNAPSHOT_MAX_CUSTOM_SQL_LENGTH,
      customSqlPolicy: 'fingerprint',
      idbTimeoutMs: DEFAULT_SNAPSHOT_IDB_TIMEOUT_MS,
      enableL1MemoryCache: true,
      enableIndexedDbCache: true,
      schemaVersion: SNAPSHOT_SCHEMA_CATALOG_VERSION,
      snapshotFormatVersion: SNAPSHOT_FORMAT_VERSION,
    });
    await clearSqliteSnapshotCache(true);
    setIndexedDbFactoryForTesting(undefined);
  }
}

async function benchmarkColdVsWarmDatabaseInitialization(): Promise<void> {
  const mockIdb = createMockIndexedDbForTesting();
  setIndexedDbFactoryForTesting(mockIdb.factory);
  await clearSqliteSnapshotCache(true);

  const databaseIds: DatabaseId[] = [
    'company_hr',
    'ecommerce',
    'university',
    'fintech_banking',
    'cinema_streaming',
    'library_system',
    'saas_analytics',
    'logistics_supply',
  ];

  try {
    // Ensure sql.js WASM is already loaded so we measure database seeding vs snapshot import accurately
    const warmupDb = await createDatabaseInstance('company_hr');
    warmupDb.close();
    await clearSqliteSnapshotCache(true);

    let totalColdMs = 0;
    let totalWarmIdbMs = 0;
    let totalWarmL1Ms = 0;
    let variantCount = 0;

    for (const dbId of databaseIds) {
      for (const useAlt of [false, true]) {
        variantCount++;

        // Cold initialization (no snapshot in L1 or IndexedDB)
        const tCold0 = performance.now();
        const coldDb = await createDatabaseInstance(dbId, {
          useAltDataset: useAlt,
        });
        totalColdMs += performance.now() - tCold0;
        coldDb.close();
        await flushPendingSnapshotWrites();

        // Warm IndexedDB initialization (L1 cleared, loaded & validated from IndexedDB binary buffer)
        clearSnapshotL1Cache();
        const tIdb0 = performance.now();
        const warmIdbDb = await createDatabaseInstance(dbId, {
          useAltDataset: useAlt,
        });
        totalWarmIdbMs += performance.now() - tIdb0;
        warmIdbDb.close();

        // Warm L1 initialization (loaded & validated from in-memory binary buffer)
        const tL10 = performance.now();
        const warmL1Db = await createDatabaseInstance(dbId, {
          useAltDataset: useAlt,
        });
        totalWarmL1Ms += performance.now() - tL10;
        warmL1Db.close();
      }
    }

    const avgColdMs = totalColdMs / variantCount;
    const avgWarmIdbMs = totalWarmIdbMs / variantCount;
    const avgWarmL1Ms = totalWarmL1Ms / variantCount;

    console.log(
      `  [Benchmark across ${variantCount} schema variants (${databaseIds.length} primary + ${databaseIds.length} alt)]: ` +
        `Cold seed total=${totalColdMs.toFixed(2)}ms (avg=${avgColdMs.toFixed(2)}ms) | ` +
        `Warm IndexedDB total=${totalWarmIdbMs.toFixed(2)}ms (avg=${avgWarmIdbMs.toFixed(2)}ms) | ` +
        `Warm L1 total=${totalWarmL1Ms.toFixed(2)}ms (avg=${avgWarmL1Ms.toFixed(2)}ms)`
    );

    const stats = getSnapshotCacheStats();
    assert.equal(
      stats.seedExecutions,
      variantCount,
      'Each schema variant must be seeded from SQL only once during the cold pass'
    );
    assert.equal(
      stats.idbHits,
      variantCount,
      'Every warm IndexedDB pass must hit the IndexedDB snapshot store'
    );
    assert.equal(
      stats.l1Hits,
      variantCount,
      'Every warm L1 pass must hit the in-memory snapshot store'
    );

    // Also verify buildSnapshotCacheKey determinism
    const sqliteVer = getDetectedSqliteVersion() || '3.x';
    const kPrimary = buildSnapshotCacheKey({
      databaseId: 'company_hr',
      useAltDataset: false,
      sqliteVersion: sqliteVer,
    });
    const kAlt = buildSnapshotCacheKey({
      databaseId: 'company_hr',
      useAltDataset: true,
      sqliteVersion: sqliteVer,
    });
    assert.ok(kPrimary && kAlt);
    assert.notEqual(kPrimary.key, kAlt.key);
  } finally {
    await clearSqliteSnapshotCache(true);
    setIndexedDbFactoryForTesting(undefined);
  }
}

async function testWorkspaceWorkerReuseAndMutationIsolation(): Promise<void> {
  closeSharedWorkspaceWorker();
  resetWorkspaceWorkerStats();

  // Part A: In-memory workspace lease reuse & full SQLite baseline restoration (DDL, DML, TEMP tables, open transactions, SAVEPOINTs)
  try {
    // Question 1 on company_hr: run destructive DML, DDL, TEMP table creation, and leave an open transaction
    const leaseQ1 = await acquireWorkspaceDatabase('company_hr');
    assert.equal(leaseQ1.databaseId, 'company_hr');
    assert.equal(leaseQ1.isCurrent(), true);

    const initialCountRes = await leaseQ1.exec(
      'SELECT COUNT(*) AS cnt FROM employees;'
    );
    assert.equal(initialCountRes.success, true);
    const baselineEmpCount = Number(initialCountRes.values[0][0]);
    assert.ok(baselineEmpCount > 0, 'company_hr must have baseline employees');

    // Mutate rows, create TEMP table, alter schema, open transaction and savepoint
    await leaseQ1.exec(`
      DELETE FROM employees WHERE emp_id = 101;
      UPDATE employees SET salary = -999999;
      CREATE TEMP TABLE leaked_temp_q1 (secret TEXT);
      INSERT INTO leaked_temp_q1 VALUES ('must_not_leak');
      BEGIN TRANSACTION;
      SAVEPOINT sp_user;
      DROP TABLE projects;
    `);

    const afterMutateQ1 = await leaseQ1.exec(
      'SELECT COUNT(*) FROM leaked_temp_q1;'
    );
    assert.equal(afterMutateQ1.success, true);
    assert.deepEqual(afterMutateQ1.values, [[1]]);

    // Navigate to Question 2 sharing the SAME schema (company_hr)
    // Note: SAVEPOINT/ROLLBACK alone would fail here due to user's open transaction/savepoint and TEMP table,
    // whereas full snapshot restoration replaces the entire SqlJsDatabase instance cleanly.
    const leaseQ2 = await acquireWorkspaceDatabase('company_hr');
    assert.equal(
      leaseQ1.isCurrent(),
      false,
      'Previous question lease must be invalidated on question switch'
    );
    assert.equal(leaseQ2.isCurrent(), true);

    // Confirm Q1 lease can no longer execute against Q2's database
    const staleQ1Exec = await leaseQ1.exec('DELETE FROM employees;');
    assert.equal(staleQ1Exec.success, false);
    assert.match(staleQ1Exec.error || '', /closed or superseded/i);

    // Confirm Q2 has a 100% clean baseline company_hr database
    const q2EmpCountRes = await leaseQ2.exec(
      'SELECT COUNT(*) AS cnt, MIN(salary) AS min_sal FROM employees;'
    );
    assert.equal(q2EmpCountRes.success, true);
    assert.equal(
      Number(q2EmpCountRes.values[0][0]),
      baselineEmpCount,
      'Deleted employee in Q1 must be restored in Q2'
    );
    assert.ok(
      Number(q2EmpCountRes.values[0][1]) > 0,
      'Modified salaries in Q1 must not leak into Q2'
    );

    const q2ProjectsRes = await leaseQ2.exec(
      'SELECT COUNT(*) FROM projects;'
    );
    assert.equal(
      q2ProjectsRes.success,
      true,
      'Dropped projects table in Q1 must exist in Q2'
    );

    const q2TempCheck = await leaseQ2.exec(
      'SELECT * FROM leaked_temp_q1;'
    );
    assert.equal(
      q2TempCheck.success,
      false,
      'TEMP table from Q1 must not exist in Q2'
    );

    // Verify no open transaction leaked from Q1 by starting a new BEGIN TRANSACTION
    const q2BeginTx = await leaseQ2.exec('BEGIN TRANSACTION; COMMIT;');
    assert.equal(
      q2BeginTx.success,
      true,
      'Open transaction from Q1 must not leak into Q2'
    );

    // Test customInitSql on Q2 and verify it is cleared when switching to Q3
    await leaseQ2.reset(
      'CREATE TABLE custom_q2_marker (marker_val INT); INSERT INTO custom_q2_marker VALUES (42);'
    );
    const q2MarkerCheck = await leaseQ2.exec(
      'SELECT marker_val FROM custom_q2_marker;'
    );
    assert.equal(q2MarkerCheck.success, true);
    assert.deepEqual(q2MarkerCheck.values, [[42]]);

    // Navigate to Question 3 on a different schema (ecommerce)
    const leaseQ3 = await acquireWorkspaceDatabase('ecommerce');
    assert.equal(leaseQ2.isCurrent(), false);
    assert.equal(leaseQ3.databaseId, 'ecommerce');
    const q3OrdersRes = await leaseQ3.exec('SELECT COUNT(*) FROM orders;');
    assert.equal(q3OrdersRes.success, true);
    assert.ok(Number(q3OrdersRes.values[0][0]) > 0);

    // Navigate to Question 4 back on company_hr and confirm custom_q2_marker is gone
    const leaseQ4 = await acquireWorkspaceDatabase('company_hr');
    assert.equal(leaseQ3.isCurrent(), false);
    const q4MarkerCheck = await leaseQ4.exec(
      'SELECT * FROM custom_q2_marker;'
    );
    assert.equal(
      q4MarkerCheck.success,
      false,
      'customInitSql from Q2 must be cleared when switching questions'
    );

    const stats = getWorkspaceWorkerStats();
    assert.equal(
      stats.workersSpawned,
      1,
      'Only 1 workspace backing instance should be created across all 4 question acquisitions'
    );
    assert.equal(stats.workersTerminated, 0);
    assert.equal(stats.coldInitializations, 1);
    assert.equal(stats.warmReconfigurations, 3);
    assert.equal(stats.hasWarmWorker, true);
  } finally {
    closeSharedWorkspaceWorker();
  }
}

async function testWorkspaceOverlappingRequestsAndStaleGuard(): Promise<void> {
  const originalWorker = globalThis.Worker;
  closeSharedWorkspaceWorker();
  resetWorkspaceWorkerStats();

  let spawnedWorkers = 0;
  let terminatedWorkers = 0;
  const executedQueriesLog: Array<{
    databaseId: DatabaseId;
    epoch: number;
    sql: string;
  }> = [];

  class StatefulSimulatedWorker {
    public onmessage:
      | ((ev: MessageEvent<WorkerResponseMessage>) => void)
      | null = null;
    public onerror: ((ev: ErrorEvent) => void) | null = null;

    private activeDatabaseId: DatabaseId = 'company_hr';
    private activeUseAltDataset = false;
    private activeCustomInitSql: string | undefined = undefined;
    private activeEpoch = 0;
    private queue: Promise<void> = Promise.resolve();

    constructor() {
      spawnedWorkers++;
    }

    postMessage(msg: WorkerRequestMessage): void {
      this.queue = this.queue.then(async () => {
        if (msg.type === 'init') {
          await new Promise((r) => setTimeout(r, 8));
          this.activeDatabaseId = msg.databaseId;
          this.activeUseAltDataset = Boolean(msg.useAltDataset);
          this.activeCustomInitSql = msg.customInitSql;
          if (typeof msg.epoch === 'number') {
            this.activeEpoch = msg.epoch;
          }
          this.onmessage?.({
            data: {
              id: msg.id,
              type: 'init',
              ok: true,
              sqliteVersion: '3.45.0',
            },
          } as MessageEvent<WorkerResponseMessage>);
          return;
        }

        if (msg.type === 'reset') {
          await new Promise((r) => setTimeout(r, 6));
          if (msg.databaseId !== undefined) {
            this.activeDatabaseId = msg.databaseId;
          }
          if (msg.useAltDataset !== undefined) {
            this.activeUseAltDataset = msg.useAltDataset;
          }
          if (msg.clearCustomInitSql) {
            this.activeCustomInitSql = undefined;
          } else if (msg.customInitSql !== undefined) {
            this.activeCustomInitSql = msg.customInitSql;
          }
          if (typeof msg.epoch === 'number') {
            this.activeEpoch = msg.epoch;
          }
          this.onmessage?.({
            data: {
              id: msg.id,
              type: 'reset',
              ok: true,
            },
          } as MessageEvent<WorkerResponseMessage>);
          return;
        }

        if (msg.type === 'exec') {
          const delayMs = msg.sql.includes('SLOW_QUERY') ? 35 : 4;
          await new Promise((r) => setTimeout(r, delayMs));

          if (
            (msg.expectedDatabaseId !== undefined &&
              msg.expectedDatabaseId !== this.activeDatabaseId) ||
            (msg.expectedUseAltDataset !== undefined &&
              msg.expectedUseAltDataset !== this.activeUseAltDataset) ||
            (msg.expectedEpoch !== undefined &&
              msg.expectedEpoch !== this.activeEpoch)
          ) {
            this.onmessage?.({
              data: {
                id: msg.id,
                type: 'exec',
                statementCount: 0,
                result: {
                  success: false,
                  columns: [],
                  values: [],
                  executionTimeMs: 0,
                  rowCount: 0,
                  error: 'Stale query rejected by worker epoch guard.',
                },
              },
            } as unknown as MessageEvent<WorkerResponseMessage>);
            return;
          }

          executedQueriesLog.push({
            databaseId: this.activeDatabaseId,
            epoch: this.activeEpoch,
            sql: msg.sql,
          });

          this.onmessage?.({
            data: {
              id: msg.id,
              type: 'exec',
              statementCount: 1,
              result: {
                success: true,
                columns: ['db_id', 'epoch', 'custom_sql', 'query'],
                values: [
                  [
                    this.activeDatabaseId,
                    this.activeEpoch,
                    this.activeCustomInitSql ?? null,
                    msg.sql,
                  ],
                ],
                executionTimeMs: 1,
                rowCount: 1,
              },
            },
          } as MessageEvent<WorkerResponseMessage>);
        }
      });
    }

    terminate(): void {
      terminatedWorkers++;
    }
  }

  try {
    globalThis.Worker = StatefulSimulatedWorker as unknown as typeof Worker;

    // 1. Acquire Q1 (company_hr) and start an in-flight slow query
    const leaseQ1 = await acquireWorkspaceDatabase('company_hr');
    const inFlightSlowQ1 = leaseQ1.exec(
      'SELECT * FROM employees; /* SLOW_QUERY */'
    );

    // Immediately switch rapidly: Q1 -> Q2 (ecommerce) -> Q3 (university) before Q1's query finishes
    const acquireQ2Promise = acquireWorkspaceDatabase('ecommerce');
    const acquireQ3Promise = acquireWorkspaceDatabase('university');

    const [q1Result, q2Settled, leaseQ3] = await Promise.all([
      inFlightSlowQ1,
      acquireQ2Promise.then(
        () => 'resolved',
        (err: Error) => err.message
      ),
      acquireQ3Promise,
    ]);

    // Q1's slow query must be immediately rejected as superseded
    assert.equal(q1Result.success, false);
    assert.match(
      q1Result.error || '',
      /superseded/i,
      'In-flight query from Q1 must not return stale data after switching questions'
    );

    // Q2 acquisition was superseded by Q3 before executing
    assert.match(
      q2Settled,
      /superseded/i,
      'Intermediate rapid question switch Q2 must be superseded by Q3'
    );

    // Q3 is active and executes against university
    assert.equal(leaseQ3.isCurrent(), true);
    assert.equal(leaseQ3.databaseId, 'university');
    const q3Res = await leaseQ3.exec('SELECT * FROM students;');
    assert.equal(q3Res.success, true);
    assert.equal(q3Res.values[0][0], 'university');

    // Verify only 1 worker was spawned and 0 terminated across rapid switches
    const stats = getWorkspaceWorkerStats();
    assert.equal(stats.workersSpawned, 1);
    assert.equal(stats.workersTerminated, 0);
    assert.ok(stats.supersededAcquisitions >= 1);
    assert.ok(stats.supersededExecutions >= 1);
  } finally {
    closeSharedWorkspaceWorker();
    globalThis.Worker = originalWorker;
  }
}

async function testConcurrentWorkspaceAndValidationIsolation(): Promise<void> {
  closeSharedWorkspaceWorker();
  closeSharedValidationWorker();
  resetWorkspaceWorkerStats();

  try {
    // 1. Acquire interactive workspace on company_hr and mutate it heavily
    const lease = await acquireWorkspaceDatabase('company_hr');
    const initialActiveRes = await lease.exec(
      "SELECT COUNT(*) FROM employees WHERE status = 'Active';"
    );
    const baselineActiveCount = Number(initialActiveRes.values[0][0]);
    assert.equal(baselineActiveCount, 15);

    await lease.exec("DELETE FROM employees WHERE status = 'Active';");

    const emp101Question: Question = {
      ...baseQuestion,
      id: 'q-test-emp101-concurrent',
      requiredColumns: ['first_name'],
      solutionQuery: 'SELECT first_name FROM employees WHERE emp_id = 101;',
    };

    // Run interactive workspace queries, previewExpectedOutput, and dual-dataset validateUserAnswer concurrently
    const [workspaceCountAfterDelete, previewRes, valCorrect, valHardcoded] =
      await Promise.all([
        lease.exec("SELECT COUNT(*) FROM employees WHERE status = 'Active';"),
        previewExpectedOutput(baseQuestion),
        validateUserAnswer(
          baseQuestion,
          "SELECT * FROM employees WHERE status = 'Active';"
        ),
        // Hardcoded query that passes primary dataset (emp_id 101 is Sarah) but fails alternate dataset (emp_id 101 is Elena)
        validateUserAnswer(emp101Question, "SELECT 'Sarah' AS first_name;"),
      ]);

    // Interactive workspace still reflects its local deletion (0 active employees)
    assert.equal(workspaceCountAfterDelete.success, true);
    assert.deepEqual(workspaceCountAfterDelete.values, [[0]]);

    // Preview Expected Output is completely unaffected by interactive workspace deletions
    assert.equal(previewRes.success, true);
    assert.equal(previewRes.rowCount, baselineActiveCount);

    // Correct validation passes both primary and alternate datasets despite interactive workspace deletions
    assert.equal(valCorrect.status, 'correct');
    assert.equal(valCorrect.datasetsPassed, 2);
    assert.equal(valCorrect.datasetsTotal, 2);

    // Hardcoded validation passes primary (1) and fails alternate (1/2)
    assert.equal(valHardcoded.status, 'wrong');
    assert.equal(valHardcoded.datasetsPassed, 1);
    assert.equal(valHardcoded.datasetsTotal, 2);

    // Resetting the interactive workspace restores all active employees cleanly
    await lease.reset();
    const afterResetCount = await lease.exec(
      "SELECT COUNT(*) FROM employees WHERE status = 'Active';"
    );
    assert.equal(afterResetCount.success, true);
    assert.deepEqual(afterResetCount.values, [[baselineActiveCount]]);

    // 2. Verify watchdog timeout recovery on the reusable workspace worker
    const originalWorker = globalThis.Worker;
    let workerInstanceCounter = 0;

    class TimeoutRecoveryWorker {
      public onmessage:
        | ((ev: MessageEvent<WorkerResponseMessage>) => void)
        | null = null;
      public onerror: ((ev: ErrorEvent) => void) | null = null;
      private readonly instanceNum = ++workerInstanceCounter;
      private dbId: DatabaseId = 'company_hr';

      postMessage(msg: WorkerRequestMessage): void {
        if (msg.type === 'init') {
          this.dbId = msg.databaseId;
          setTimeout(() => {
            this.onmessage?.({
              data: {
                id: msg.id,
                type: 'init',
                ok: true,
                sqliteVersion: '3.45.0',
              },
            } as MessageEvent<WorkerResponseMessage>);
          }, 4);
          return;
        }
        if (msg.type === 'reset') {
          if (msg.databaseId) this.dbId = msg.databaseId;
          setTimeout(() => {
            this.onmessage?.({
              data: { id: msg.id, type: 'reset', ok: true },
            } as MessageEvent<WorkerResponseMessage>);
          }, 4);
          return;
        }
        if (msg.type === 'exec') {
          if (msg.sql.includes('INFINITE_RECURSION')) {
            // Hang intentionally to trigger watchdog timeout
            return;
          }
          setTimeout(() => {
            this.onmessage?.({
              data: {
                id: msg.id,
                type: 'exec',
                statementCount: 1,
                result: {
                  success: true,
                  columns: ['worker_num', 'db_id'],
                  values: [[this.instanceNum, this.dbId]],
                  executionTimeMs: 1,
                  rowCount: 1,
                },
              },
            } as MessageEvent<WorkerResponseMessage>);
          }, 4);
        }
      }

      terminate(): void {}
    }

    try {
      closeSharedWorkspaceWorker();
      resetWorkspaceWorkerStats();
      globalThis.Worker = TimeoutRecoveryWorker as unknown as typeof Worker;

      const timedLease = await acquireWorkspaceDatabase('company_hr', {
        timeoutMs: 35,
      });
      const hungRes = await timedLease.exec(
        'WITH RECURSIVE r(x) AS (SELECT 1 UNION ALL SELECT x+1 FROM r) SELECT * FROM r; /* INFINITE_RECURSION */'
      );
      assert.equal(hungRes.success, false);
      assert.match(hungRes.error || '', /Query exceeded 5s/i);

      // Next query on the same lease or next question switch must work on the recovered worker #2
      const recoveredRes = await timedLease.exec('SELECT 1;');
      assert.equal(recoveredRes.success, true);
      assert.deepEqual(recoveredRes.values, [[2, 'company_hr']]);

      const nextLease = await acquireWorkspaceDatabase('ecommerce', {
        timeoutMs: 35,
      });
      const nextRes = await nextLease.exec('SELECT 1;');
      assert.equal(nextRes.success, true);
      assert.deepEqual(nextRes.values, [[2, 'ecommerce']]);

      const timeoutStats = getWorkspaceWorkerStats();
      assert.equal(
        timeoutStats.workersSpawned,
        2,
        'Hung worker #1 must be replaced by worker #2 and then reused for ecommerce'
      );
      assert.equal(timeoutStats.workersTerminated, 1);
      assert.equal(timeoutStats.warmReconfigurations, 1);
    } finally {
      closeSharedWorkspaceWorker();
      globalThis.Worker = originalWorker;
    }
  } finally {
    closeSharedWorkspaceWorker();
    closeSharedValidationWorker();
  }
}

async function benchmarkWorkerRecreationVsPersistentWorkerReuse(): Promise<void> {
  const originalWorker = globalThis.Worker;
  const mockIdb = createMockIndexedDbForTesting();
  setIndexedDbFactoryForTesting(mockIdb.factory);
  await clearSqliteSnapshotCache(true);
  closeSharedWorkspaceWorker();
  resetWorkspaceWorkerStats();

  const questionSwitchSequence: DatabaseId[] = [
    'company_hr',
    'company_hr',
    'ecommerce',
    'ecommerce',
    'university',
    'fintech_banking',
    'company_hr',
    'cinema_streaming',
    'library_system',
    'saas_analytics',
    'logistics_supply',
    'ecommerce',
    'company_hr',
    'fintech_banking',
    'university',
    'saas_analytics',
  ];

  // Pre-populate IndexedDB snapshots so both strategies run WITH snapshot caching enabled
  for (const dbId of new Set(questionSwitchSequence)) {
    const warmup = await createDatabaseInstance(dbId);
    warmup.close();
  }
  await flushPendingSnapshotWrites();

  // Realistic Worker simulation modeling browser Web Worker startup + WASM init + worker-scoped L1 snapshot cache
  // When a Worker is terminated and recreated, its worker-scoped L1 memory cache and WASM runtime are destroyed,
  // requiring worker thread spawn + WASM init (~3ms simulated) + IndexedDB snapshot read on the new worker.
  // When a persistent Worker is reused, its WASM runtime and worker-scoped L1 cache stay warm in memory.
  const WORKER_SPAWN_AND_WASM_INIT_OVERHEAD_MS = 3.0;

  class RealisticSqliteBrowserWorker {
    public onmessage:
      | ((ev: MessageEvent<WorkerResponseMessage>) => void)
      | null = null;
    public onerror: ((ev: ErrorEvent) => void) | null = null;

    private activeDb: DatabaseInstance | null = null;
    private activeDatabaseId: DatabaseId = 'company_hr';
    private activeUseAltDataset = false;
    private activeCustomInitSql: string | undefined = undefined;
    private activeEpoch = 0;
    private wasmInitialized = false;
    private queue: Promise<void> = Promise.resolve();

    constructor() {
      // A newly spawned Web Worker starts with an empty worker-scoped L1 snapshot cache
      clearSnapshotL1Cache();
    }

    postMessage(msg: WorkerRequestMessage): void {
      this.queue = this.queue.then(async () => {
        if (!this.wasmInitialized) {
          // Simulate browser Worker thread startup + sql.js WASM compilation/instantiation
          await new Promise((r) =>
            setTimeout(r, WORKER_SPAWN_AND_WASM_INIT_OVERHEAD_MS)
          );
          this.wasmInitialized = true;
        }

        if (msg.type === 'init' || msg.type === 'reset') {
          const targetDbId =
            msg.type === 'init'
              ? msg.databaseId
              : msg.databaseId ?? this.activeDatabaseId;
          const targetUseAlt =
            msg.useAltDataset !== undefined
              ? Boolean(msg.useAltDataset)
              : msg.type === 'init'
              ? false
              : this.activeUseAltDataset;
          const targetCustomSql =
            msg.type === 'reset' && msg.clearCustomInitSql
              ? undefined
              : msg.customInitSql !== undefined
              ? msg.customInitSql
              : msg.type === 'init'
              ? undefined
              : this.activeCustomInitSql;

          const sqliteVer = getDetectedSqliteVersion() || '3.x';

          // Create clean DB instance from baseline (uses worker's L1 cache if warm, or IndexedDB if worker is cold)
          if (this.activeDb) {
            this.activeDb.close();
          }
          const nextInMemDb = new InMemoryDatabaseInstance(
            targetDbId,
            targetUseAlt,
            targetCustomSql
          );
          await nextInMemDb.initialize();
          this.activeDb = nextInMemDb;
          this.activeDatabaseId = targetDbId;
          this.activeUseAltDataset = targetUseAlt;
          this.activeCustomInitSql = targetCustomSql;
          if (typeof msg.epoch === 'number') {
            this.activeEpoch = msg.epoch;
          }

          this.onmessage?.({
            data:
              msg.type === 'init'
                ? {
                    id: msg.id,
                    type: 'init',
                    ok: true,
                    sqliteVersion: sqliteVer,
                  }
                : {
                    id: msg.id,
                    type: 'reset',
                    ok: true,
                  },
          } as MessageEvent<WorkerResponseMessage>);
          return;
        }

        if (msg.type === 'exec') {
          const res = await this.activeDb!.exec(msg.sql);
          this.onmessage?.({
            data: {
              id: msg.id,
              type: 'exec',
              statementCount: 1,
              result: res,
            },
          } as MessageEvent<WorkerResponseMessage>);
        }
      });
    }

    terminate(): void {
      if (this.activeDb) {
        this.activeDb.close();
        this.activeDb = null;
      }
      clearSnapshotL1Cache();
    }
  }

  try {
    globalThis.Worker =
      RealisticSqliteBrowserWorker as unknown as typeof Worker;

    // Strategy A: Recreate Worker on every question switch (previous design)
    let recreateTotalMs = 0;
    for (const dbId of questionSwitchSequence) {
      const t0 = performance.now();
      const db = await createDatabaseInstance(dbId);
      const qRes = await db.exec(
        "SELECT COUNT(*) FROM sqlite_master WHERE type = 'table';"
      );
      assert.equal(qRes.success, true);
      db.close();
      recreateTotalMs += performance.now() - t0;
    }

    // Strategy B: Persistent Reusable Workspace Worker (new design)
    closeSharedWorkspaceWorker();
    resetWorkspaceWorkerStats();
    let reuseTotalMs = 0;
    for (const dbId of questionSwitchSequence) {
      const t0 = performance.now();
      const lease = await acquireWorkspaceDatabase(dbId);
      const qRes = await lease.exec(
        "SELECT COUNT(*) FROM sqlite_master WHERE type = 'table';"
      );
      assert.equal(qRes.success, true);
      lease.close();
      reuseTotalMs += performance.now() - t0;
    }

    const stats = getWorkspaceWorkerStats();
    const avgRecreateMs = recreateTotalMs / questionSwitchSequence.length;
    const avgReuseMs = reuseTotalMs / questionSwitchSequence.length;
    const speedupRatio = recreateTotalMs / Math.max(0.01, reuseTotalMs);

    console.log(
      `  [Worker Reuse Benchmark across ${questionSwitchSequence.length} question switches]: ` +
        `Recreate-Worker total=${recreateTotalMs.toFixed(2)}ms (avg=${avgRecreateMs.toFixed(2)}ms/switch, workers=${questionSwitchSequence.length}) | ` +
        `Reusable-Worker total=${reuseTotalMs.toFixed(2)}ms (avg=${avgReuseMs.toFixed(2)}ms/switch, workers=${stats.workersSpawned}, warmReconfigs=${stats.warmReconfigurations}) | ` +
        `Speedup=${speedupRatio.toFixed(2)}x`
    );

    assert.equal(stats.workersSpawned, 1);
    assert.equal(stats.workersTerminated, 0);
    assert.equal(stats.coldInitializations, 1);
    assert.equal(
      stats.warmReconfigurations,
      questionSwitchSequence.length - 1
    );
    assert.ok(
      reuseTotalMs < recreateTotalMs,
      'Persistent worker reuse must achieve lower total latency than recreating a worker on every question switch'
    );
  } finally {
    closeSharedWorkspaceWorker();
    globalThis.Worker = originalWorker;
    await clearSqliteSnapshotCache(true);
    setIndexedDbFactoryForTesting(undefined);
  }
}

runAllTests().catch((err) => {
  console.error('SQL validation regression tests failed:', err);
  process.exit(1);
});



