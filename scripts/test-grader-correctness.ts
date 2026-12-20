import assert from 'node:assert/strict';
import { countStatements, valuesEqualStrict } from '../src/engine/resultComparison';
import { compareResultSets } from '../src/engine/resultComparison';
import { inferOrderByColumns } from './orderByInference';
import { ExecutionResult } from '../src/types/sql';

assert.equal(valuesEqualStrict(5, 5), true);
assert.equal(valuesEqualStrict(5, 5.01), false);
assert.equal(valuesEqualStrict(100000, 100000.01), false);
assert.equal(valuesEqualStrict(0.1 + 0.2, 0.3), true);
assert.equal(valuesEqualStrict(-1.000000001, -1), true);
assert.equal(valuesEqualStrict(-100000, -100000.01), false);
assert.equal(valuesEqualStrict(0, 1e-8), false);
assert.equal(valuesEqualStrict(null, null), true);
assert.equal(valuesEqualStrict(null, 0), false);
assert.equal(valuesEqualStrict('1', 1), false);

assert.equal(countStatements("SELECT 'a--b'; SELECT 2;"), 2);
assert.equal(countStatements('SELECT "semi;colon"; SELECT 2'), 2);
assert.equal(countStatements("SELECT 'it''s; fine';"), 1);
assert.equal(countStatements('SELECT "escaped""; quote";'), 1);
assert.equal(countStatements('SELECT `semi;colon`; SELECT 2'), 2);
assert.equal(countStatements('SELECT [semi;colon]; SELECT 2'), 2);
assert.equal(countStatements('SELECT 1; -- ; ignored\n SELECT 2;'), 2);
assert.equal(countStatements('SELECT 1 /* ; ignored */; SELECT 2'), 2);
assert.equal(countStatements(';;; SELECT 1;;;'), 1);
assert.equal(countStatements(' -- only a comment\n /* no statement */ '), 0);

const expected: ExecutionResult = {
  success: true,
  columns: ['priority', 'name', 'region'],
  values: [
    [2, 'D', 'west'],
    [1, 'A', 'north'],
    [1, 'B', 'north'],
    [1, 'C', 'south'],
    [null, 'E', 'west'],
  ],
  executionTimeMs: 0,
  rowCount: 5,
};
const result = (values: ExecutionResult['values']): ExecutionResult => ({
  ...expected,
  values,
  rowCount: values.length,
});
const orderedQuestion = {
  requiredColumns: ['priority', 'name', 'region'],
  orderMatters: true,
  orderBy: ['priority', 'region'],
};
assert.equal(
  compareResultSets(
    orderedQuestion,
    result([[2, 'D', 'west'], [1, 'B', 'north'], [1, 'A', 'north'], [1, 'C', 'south'], [null, 'E', 'west']]),
    expected
  ).passed,
  true,
  'Rows within a multi-column tie group may be permuted'
);
assert.equal(
  compareResultSets(
    orderedQuestion,
    result([[2, 'D', 'west'], [1, 'C', 'south'], [1, 'A', 'north'], [1, 'B', 'north'], [null, 'E', 'west']]),
    expected
  ).passed,
  false,
  'Multiple sort columns and DESC direction must retain reference ordering'
);
assert.equal(
  compareResultSets(
    { requiredColumns: orderedQuestion.requiredColumns, orderMatters: true },
    result([[2, 'D', 'west'], [1, 'B', 'north'], [1, 'A', 'north'], [1, 'C', 'south'], [null, 'E', 'west']]),
    expected
  ).passed,
  false,
  'Questions without safe metadata retain strict positional behavior'
);
assert.deepEqual(
  inferOrderByColumns(
    'WITH x AS (SELECT 1 AS n ORDER BY n) SELECT n AS priority FROM x ORDER BY priority DESC, region ASC;',
    ['priority', 'region']
  ),
  ['priority', 'region']
);
assert.equal(
  inferOrderByColumns("SELECT 'ORDER BY fake' AS x, score FROM t ORDER BY lower(score)", ['x', 'score']),
  undefined,
  'Expressions that cannot be inferred safely are left without metadata'
);

const floatOrderedExpected: ExecutionResult = {
  success: true,
  columns: ['score', 'label'],
  values: [
    [0.3, 'a'],
    [0.3, 'b'],
  ],
  executionTimeMs: 0,
  rowCount: 2,
};
assert.equal(
  compareResultSets(
    { requiredColumns: ['score', 'label'], orderMatters: true, orderBy: ['score'] },
    { ...floatOrderedExpected, values: [[0.1 + 0.2, 'b'], [0.3, 'a']] },
    floatOrderedExpected
  ).passed,
  true,
  'Float ordering keys within tolerance should be treated as equal tie keys'
);

console.log('✓ Numeric, tokenizer, tie-aware ordering, and safe inference regressions passed.');
