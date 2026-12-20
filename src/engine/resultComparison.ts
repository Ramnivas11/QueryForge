import {
  ExecutionResult,
  Question,
  SqlPrimitive,
  ValidationResult,
} from '../types/sql';

export const MAX_RETURNED_ROWS = 1000;
export const MAX_VALIDATION_ROWS = 50000;

export interface SqliteDatabaseLike {
  exec: (sql: string) => Array<{ columns: string[]; values: unknown[][] }>;
}

export interface DatasetComparisonOutcome {
  passed: boolean;
  unverifiable?: boolean;
  mismatchDetails?: ValidationResult['mismatchDetails'];
  message: string;
}

export interface WorkerValidationPayload {
  userResult: ExecutionResult;
  expectedResult: ExecutionResult;
  outcome?: DatasetComparisonOutcome;
}

export function countStatements(sql: string): number {
  let count = 0;
  let hasToken = false;
  let state: 'normal' | 'single' | 'double' | 'backtick' | 'bracket' | 'line' | 'block' = 'normal';

  for (let i = 0; i < sql.length; i++) {
    const char = sql[i];
    const next = sql[i + 1];

    if (state === 'line') {
      if (char === '\n' || char === '\r') state = 'normal';
      continue;
    }
    if (state === 'block') {
      if (char === '*' && next === '/') { state = 'normal'; i++; }
      continue;
    }
    if (state === 'single' || state === 'double' || state === 'backtick') {
      const delimiter = state === 'single' ? "'" : state === 'double' ? '"' : '`';
      if (char === delimiter) {
        if (next === delimiter) i++;
        else state = 'normal';
      }
      continue;
    }
    if (state === 'bracket') {
      if (char === ']') state = 'normal';
      continue;
    }

    if (char === '-' && next === '-') { state = 'line'; i++; continue; }
    if (char === '/' && next === '*') { state = 'block'; i++; continue; }
    if (char === "'") { state = 'single'; hasToken = true; continue; }
    if (char === '"') { state = 'double'; hasToken = true; continue; }
    if (char === '`') { state = 'backtick'; hasToken = true; continue; }
    if (char === '[') { state = 'bracket'; hasToken = true; continue; }
    if (char === ';') {
      if (hasToken) count++;
      hasToken = false;
      continue;
    }
    if (!/\s/.test(char)) hasToken = true;
  }

  return count + (hasToken ? 1 : 0);
}

/**
 * Executes a SQL query against a sql.js Database instance and caps returned rows at `rowLimit`.
 * When `rowLimit` is `MAX_RETURNED_ROWS` (1,000), this produces the standard UI-truncated result.
 * When `rowLimit` is `MAX_VALIDATION_ROWS`, full results up to the validation ceiling are preserved.
 */
export function executeSqliteQuery(
  db: SqliteDatabaseLike | null,
  query: string,
  rowLimit = MAX_RETURNED_ROWS
): {
  result: ExecutionResult;
  statementCount: number;
} {
  const startTime = performance.now();
  const trimmed = query.trim();

  if (!trimmed) {
    return {
      statementCount: 0,
      result: {
        success: false,
        columns: [],
        values: [],
        executionTimeMs: 0,
        rowCount: 0,
        error: 'Query is empty. Please enter a valid SQL statement.',
      },
    };
  }

  if (!db) {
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

  const statementCount = countStatements(trimmed);

  try {
    const results = db.exec(trimmed);
    const executionTimeMs =
      Math.round((performance.now() - startTime) * 100) / 100;

    const multiStmtNotice =
      statementCount > 1
        ? "Multiple statements detected; earlier statements' results were ignored."
        : undefined;

    if (results.length === 0) {
      return {
        statementCount,
        result: {
          success: true,
          columns: [],
          values: [],
          executionTimeMs,
          rowCount: 0,
          totalRowCount: 0,
          truncated: false,
          notice: multiStmtNotice,
        },
      };
    }

    const lastResult = results[results.length - 1];
    const totalRowCount = lastResult.values.length;
    const truncated = totalRowCount > rowLimit;
    const cappedValues = (
      truncated ? lastResult.values.slice(0, rowLimit) : lastResult.values
    ) as SqlPrimitive[][];

    const notices: string[] = [];
    if (multiStmtNotice) notices.push(multiStmtNotice);
    if (truncated) {
      notices.push(`Showing first ${rowLimit} of ${totalRowCount} rows`);
    }

    return {
      statementCount: Math.max(statementCount, results.length),
      result: {
        success: true,
        columns: lastResult.columns,
        values: cappedValues,
        executionTimeMs,
        rowCount: cappedValues.length,
        totalRowCount,
        truncated,
        notice: notices.length > 0 ? notices.join(' · ') : undefined,
      },
    };
  } catch (err: unknown) {
    const executionTimeMs =
      Math.round((performance.now() - startTime) * 100) / 100;
    const message = err instanceof Error ? err.message : String(err);
    return {
      statementCount,
      result: {
        success: false,
        columns: [],
        values: [],
        executionTimeMs,
        rowCount: 0,
        error: message,
      },
    };
  }
}

/**
 * Truncates a full ExecutionResult down to `maxRows` (default 1,000) for UI display
 * and cross-worker transfer while preserving `totalRowCount` and setting `truncated: true`.
 */
export function truncateExecutionResult(
  result: ExecutionResult,
  maxRows = MAX_RETURNED_ROWS
): ExecutionResult {
  if (!result.success) {
    return result;
  }

  const totalRowCount = result.totalRowCount ?? result.values.length;
  const isTruncated = Boolean(result.truncated) || totalRowCount > maxRows;

  if (result.values.length <= maxRows && !isTruncated) {
    return {
      ...result,
      rowCount: result.values.length,
      totalRowCount,
      truncated: false,
    };
  }

  const cappedValues =
    result.values.length > maxRows
      ? result.values.slice(0, maxRows)
      : result.values;

  const truncationNotice = `Showing first ${maxRows} of ${totalRowCount} rows`;
  let notice = result.notice;
  if (!notice) {
    notice = truncationNotice;
  } else if (!notice.includes('Showing first')) {
    notice = `${notice} · ${truncationNotice}`;
  }

  return {
    ...result,
    values: cappedValues,
    rowCount: cappedValues.length,
    totalRowCount,
    truncated: true,
    notice,
  };
}

/**
 * Strict, type-aware cell equality:
 * - Strings compared exactly (no lowercasing, no trimming).
 * - 1 and '1' are NOT equal (type + value compared).
 * - Integer pairs compare exactly; floats use 1e-8 relative and 1e-9 absolute tolerance.
 */
export function valuesEqualStrict(
  valA: SqlPrimitive | undefined,
  valB: SqlPrimitive | undefined
): boolean {
  const a = valA === undefined ? null : valA;
  const b = valB === undefined ? null : valB;

  if (a === null && b === null) return true;
  if (a === null || b === null) return false;

  if (typeof a !== typeof b) return false;

  if (typeof a === 'number' && typeof b === 'number') {
    if (Number.isNaN(a) && Number.isNaN(b)) return true;
    if (Number.isInteger(a) && Number.isInteger(b)) return a === b;
    const difference = Math.abs(a - b);
    return difference <= Math.max(1e-9, 1e-8 * Math.max(Math.abs(a), Math.abs(b)));
  }

  if (typeof a === 'string' && typeof b === 'string') {
    return a === b;
  }

  if (a instanceof Uint8Array && b instanceof Uint8Array) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }

  return a === b;
}

export function rowsEqualStrict(
  rowA: SqlPrimitive[],
  rowB: SqlPrimitive[]
): boolean {
  if (rowA.length !== rowB.length) return false;
  for (let i = 0; i < rowA.length; i++) {
    if (!valuesEqualStrict(rowA[i], rowB[i])) return false;
  }
  return true;
}

function orderingKeysEqual(
  rowA: SqlPrimitive[],
  rowB: SqlPrimitive[],
  indexes: number[]
): boolean {
  return indexes.every((index) => valuesEqualStrict(rowA[index], rowB[index]));
}

/**
 * Exact row key for the fast multiset path. Near-equal floats are handled by the
 * secondary valuesEqualStrict pass so rounding never makes a distinct value match.
 */
export function canonicalRowKey(row: SqlPrimitive[]): string {
  return row
    .map((cell) => {
      if (cell === null || cell === undefined) return 'N';
      if (typeof cell === 'string') return `S:${JSON.stringify(cell)}`;
      if (typeof cell === 'number') {
        const normalizedZero = Object.is(cell, -0) ? 0 : cell;
        return `D:${String(normalizedZero)}`;
      }
      if (cell instanceof Uint8Array) {
        return `B:${Array.from(cell).join(',')}`;
      }
      return `U:${String(cell)}`;
    })
    .join('|');
}

function formatRowPreview(row: SqlPrimitive[]): string {
  return `(${row
    .map((v) =>
      v === null ? 'NULL' : typeof v === 'string' ? `'${v}'` : String(v)
    )
    .join(', ')})`;
}

/**
 * Compares user and expected query results.
 * Never treats truncated results as complete proof of equality:
 * - If totalRowCounts differ on truncated results, reports a row_count mismatch.
 * - If either result is truncated (or values.length < totalRowCount), refuses to mark passed: true
 *   and instead marks the outcome as `unverifiable: true`.
 */
export function compareResultSets(
  question: Pick<Question, 'requiredColumns' | 'orderMatters' | 'orderBy'>,
  userResult: ExecutionResult,
  expectedResult: ExecutionResult
): DatasetComparisonOutcome {
  // 1. Check requiredColumns if defined (case-insensitive, in order)
  if (question.requiredColumns && question.requiredColumns.length > 0) {
    const reqCols = question.requiredColumns;
    const actCols = userResult.columns;
    const matchesRequired =
      actCols.length === reqCols.length &&
      reqCols.every(
        (col, idx) => col.toLowerCase() === (actCols[idx] ?? '').toLowerCase()
      );

    if (!matchesRequired) {
      const explanation = `Column mismatch: expected columns [${reqCols.join(
        ', '
      )}] in order, but got [${actCols.join(', ')}].`;
      return {
        passed: false,
        message: explanation,
        mismatchDetails: {
          type: 'columns',
          explanation,
          expectedColumns: reqCols,
          actualColumns: actCols,
        },
      };
    }
  } else if (userResult.columns.length !== expectedResult.columns.length) {
    const explanation = `Column count mismatch: expected ${
      expectedResult.columns.length
    } columns (${expectedResult.columns.join(', ')}), but got ${
      userResult.columns.length
    } (${userResult.columns.join(', ')}).`;
    return {
      passed: false,
      message: explanation,
      mismatchDetails: {
        type: 'columns',
        explanation,
        expectedColumns: expectedResult.columns,
        actualColumns: userResult.columns,
      },
    };
  }

  const expectedRows = expectedResult.values;
  const userRows = userResult.values;

  const expectedTotalCount =
    expectedResult.totalRowCount ?? expectedRows.length;
  const userTotalCount = userResult.totalRowCount ?? userRows.length;

  const isExpectedTruncated =
    Boolean(expectedResult.truncated) ||
    expectedRows.length < expectedTotalCount;
  const isUserTruncated =
    Boolean(userResult.truncated) || userRows.length < userTotalCount;

  // 2. Guard against truncated / incomplete result sets
  if (isExpectedTruncated || isUserTruncated) {
    if (expectedTotalCount !== userTotalCount) {
      const explanation = `Expected ${expectedTotalCount} row(s), but got ${userTotalCount}.`;
      return {
        passed: false,
        message: explanation,
        mismatchDetails: {
          type: 'row_count',
          explanation,
          expectedCount: expectedTotalCount,
          actualCount: userTotalCount,
        },
      };
    }

    const explanation =
      'Validation error: query result is truncated and cannot be fully validated from partial display rows.';
    return {
      passed: false,
      unverifiable: true,
      message: explanation,
    };
  }

  // 3. Complete multiset comparison using Map of canonical row keys
  const expectedMultiset = new Map<
    string,
    { count: number; rows: SqlPrimitive[][] }
  >();
  for (const r of expectedRows) {
    const key = canonicalRowKey(r);
    const existing = expectedMultiset.get(key);
    if (existing) {
      existing.count++;
      existing.rows.push(r);
    } else {
      expectedMultiset.set(key, { count: 1, rows: [r] });
    }
  }

  const unmatchedUserRows: SqlPrimitive[][] = [];
  for (const r of userRows) {
    const key = canonicalRowKey(r);
    const bucket = expectedMultiset.get(key);
    if (bucket && bucket.count > 0) {
      bucket.count--;
      bucket.rows.shift();
    } else {
      unmatchedUserRows.push(r);
    }
  }

  const unmatchedExpectedRows: SqlPrimitive[][] = [];
  for (const bucket of expectedMultiset.values()) {
    for (const r of bucket.rows) {
      unmatchedExpectedRows.push(r);
    }
  }

  // Match only genuinely close floating-point rows after exact multiset comparison.
  if (unmatchedExpectedRows.length > 0 && unmatchedUserRows.length > 0) {
    for (let i = unmatchedExpectedRows.length - 1; i >= 0; i--) {
      const expRow = unmatchedExpectedRows[i];
      if (!expRow.some((cell) => typeof cell === 'number')) {
        continue;
      }
      const matchIdx = unmatchedUserRows.findIndex((uRow) =>
        rowsEqualStrict(expRow, uRow)
      );
      if (matchIdx !== -1) {
        unmatchedExpectedRows.splice(i, 1);
        unmatchedUserRows.splice(matchIdx, 1);
      }
    }
  }

  const missingRows = unmatchedExpectedRows.slice(0, 5);
  const unexpectedRows = unmatchedUserRows.slice(0, 5);

  // If multiset contents differ (either row count mismatch or value mismatch)
  if (unmatchedExpectedRows.length > 0 || unmatchedUserRows.length > 0) {
    const isRowCountDiff = expectedTotalCount !== userTotalCount;
    const diffParts: string[] = [];

    if (isRowCountDiff) {
      diffParts.push(
        `Expected ${expectedTotalCount} row(s), but got ${userTotalCount}.`
      );
    } else {
      diffParts.push('Query returned different row values than expected.');
    }

    if (missingRows.length > 0) {
      diffParts.push(
        `Missing row(s) (${unmatchedExpectedRows.length} total, showing up to 5): ${missingRows
          .map(formatRowPreview)
          .join('; ')}`
      );
    }

    if (unexpectedRows.length > 0) {
      diffParts.push(
        `Unexpected row(s) (${unmatchedUserRows.length} total, showing up to 5): ${unexpectedRows
          .map(formatRowPreview)
          .join('; ')}`
      );
    }

    const explanation = diffParts.join(' ');
    return {
      passed: false,
      message: explanation,
      mismatchDetails: {
        type: isRowCountDiff ? 'row_count' : 'value_mismatch',
        explanation,
        expectedCount: expectedTotalCount,
        actualCount: userTotalCount,
        missingRows,
        unexpectedRows,
        sampleDifference: {
          rowIndex: 0,
          expectedRow: missingRows[0] ?? expectedRows[0] ?? [],
          actualRow: unexpectedRows[0] ?? userRows[0],
        },
      },
    };
  }

  // 4. Preserve strict position checks unless safe ORDER BY output columns are known.
  if (question.orderMatters) {
    const orderIndexes = question.orderBy?.map((column) =>
      expectedResult.columns.findIndex(
        (expectedColumn) => expectedColumn.toLowerCase() === column.toLowerCase()
      )
    );
    const canCheckTieGroups =
      Boolean(orderIndexes?.length) &&
      orderIndexes?.every((index) => index >= 0) &&
      userResult.columns.length === expectedResult.columns.length &&
      userResult.columns.every(
        (column, index) =>
          column.toLowerCase() === expectedResult.columns[index].toLowerCase()
      );

    const orderDiffs: Array<{
      index: number;
      expected: SqlPrimitive[];
      actual: SqlPrimitive[];
    }> = [];

    for (let i = 0; i < expectedRows.length; i++) {
      const matchesExpectedOrder = canCheckTieGroups
        ? orderingKeysEqual(expectedRows[i], userRows[i], orderIndexes!)
        : rowsEqualStrict(expectedRows[i], userRows[i]);
      if (!matchesExpectedOrder) {
        if (orderDiffs.length < 5) {
          orderDiffs.push({
            index: i,
            expected: expectedRows[i],
            actual: userRows[i],
          });
        }
      }
    }

    if (orderDiffs.length > 0) {
      const first = orderDiffs[0];
      const detailsText = orderDiffs
        .map(
          (d) =>
            `Row #${d.index + 1}: expected ${formatRowPreview(
              d.expected
            )}, got ${formatRowPreview(d.actual)}`
        )
        .join('; ');
      const explanation = `Row order mismatch (check your ORDER BY clause). ${detailsText}`;
      return {
        passed: false,
        message: explanation,
        mismatchDetails: {
          type: 'order_mismatch',
          explanation,
          missingRows: orderDiffs.map((d) => d.expected),
          unexpectedRows: orderDiffs.map((d) => d.actual),
          sampleDifference: {
            rowIndex: first.index,
            expectedRow: first.expected,
            actualRow: first.actual,
          },
        },
      };
    }
  }

  return {
    passed: true,
    message: 'Correct! Your query output matches the expected result.',
  };
}
