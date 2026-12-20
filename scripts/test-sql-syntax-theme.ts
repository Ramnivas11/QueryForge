import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  extractSchemaTableSet,
  getContrastRatio,
  getSqlTokenClassName,
  resolveSqlSyntaxTheme,
  SQL_SYNTAX_THEMES,
  tokenizeSql,
} from '../src/utils/sqlSyntaxTheme';
import { getDatabaseSchema } from '../src/data/schemas';

function testThemeResolutionAndColors(): void {
  assert.equal(resolveSqlSyntaxTheme(false), 'paper');
  assert.equal(resolveSqlSyntaxTheme(true), 'ink');

  assert.equal(SQL_SYNTAX_THEMES.paper.id, 'paper');
  assert.equal(SQL_SYNTAX_THEMES.ink.id, 'ink');
  assert.equal(SQL_SYNTAX_THEMES.paper.surface.editor, '#fffbf2');
  assert.equal(SQL_SYNTAX_THEMES.ink.surface.editor, '#181410');

  // Verify every token color in both Paper and Ink themes meets WCAG AA (>= 4.5:1)
  for (const themeId of ['paper', 'ink'] as const) {
    const theme = SQL_SYNTAX_THEMES[themeId];
    const bg = theme.surface.editor;
    for (const [tokenName, fg] of Object.entries(theme.tokens)) {
      const ratio = getContrastRatio(fg, bg);
      assert.ok(
        ratio >= 4.5,
        `Theme "${themeId}" token "${tokenName}" (${fg} on ${bg}) contrast ${ratio.toFixed(
          2
        )}:1 is below WCAG AA 4.5:1`
      );
    }
  }
  console.log('✓ Test 1 passed: Paper & Ink syntax tokens meet WCAG AA contrast (>= 4.5:1)');
}

function testTokenizerAccuracyAndRoundTrip(): void {
  const schema = getDatabaseSchema('company_hr');
  const tableSet = extractSchemaTableSet(schema);

  const sampleSql = [
    '-- Active staff salary report',
    '/* Multi-line',
    '   comment block */',
    'SELECT',
    '  e.emp_id,',
    '  e."first_name",',
    "  COALESCE(e.status, 'O''Brien') AS emp_status,",
    '  CAST(e.salary AS NUMERIC) AS numeric_salary,',
    '  ROW_NUMBER() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS rnk',
    'FROM employees AS e',
    'WHERE e.dept_id >= 10 AND e.salary <> 0 AND e.manager_id = :mgr_id;',
  ].join('\n');

  const tokens = tokenizeSql(sampleSql, tableSet);
  assert.equal(
    tokens.map((t) => t.value).join(''),
    sampleSql,
    'Tokenization must preserve exact round-trip input string'
  );

  const byType = (type: string) =>
    tokens.filter((t) => t.type === type).map((t) => t.value);

  assert.ok(byType('comment').includes('-- Active staff salary report'));
  assert.ok(byType('comment').some((c) => c.startsWith('/* Multi-line')));
  assert.ok(byType('keyword').includes('SELECT'));
  assert.ok(byType('keyword').includes('OVER'));
  assert.ok(byType('keyword').includes('PARTITION'));
  assert.ok(byType('function').includes('COALESCE'));
  assert.ok(byType('function').includes('ROW_NUMBER'));
  assert.ok(byType('type').includes('NUMERIC'));
  assert.ok(byType('string').includes("'O''Brien'"));
  assert.ok(byType('quotedIdentifier').includes('"first_name"'));
  assert.ok(byType('table').includes('employees'));
  assert.ok(byType('number').includes('10'));
  assert.ok(byType('number').includes('0'));
  assert.ok(byType('operator').includes('>='));
  assert.ok(byType('operator').includes('<>'));
  assert.ok(byType('parameter').includes(':mgr_id'));
  assert.ok(byType('punctuation').includes(';'));
  assert.equal(getSqlTokenClassName('keyword'), 'sql-tok-keyword');
  assert.equal(getSqlTokenClassName('whitespace'), undefined);
  console.log('✓ Test 2 passed: SQL tokenizer classifies all SQLite constructs & preserves round-trip text');
}

function testCssTokenSynchronization(): void {
  const cssPath = path.resolve(process.cwd(), 'src', 'index.css');
  const css = fs.readFileSync(cssPath, 'utf8');

  assert.ok(css.includes("[data-sql-theme='paper']"), 'index.css must define [data-sql-theme=\'paper\']');
  assert.ok(css.includes("[data-sql-theme='ink']"), 'index.css must define [data-sql-theme=\'ink\']');

  for (const [key, value] of [
    ['--sql-syntax-keyword', SQL_SYNTAX_THEMES.paper.tokens.keyword],
    ['--sql-syntax-function', SQL_SYNTAX_THEMES.paper.tokens.function],
    ['--sql-syntax-string', SQL_SYNTAX_THEMES.paper.tokens.string],
    ['--sql-syntax-number', SQL_SYNTAX_THEMES.paper.tokens.number],
    ['--sql-syntax-keyword', SQL_SYNTAX_THEMES.ink.tokens.keyword],
    ['--sql-syntax-function', SQL_SYNTAX_THEMES.ink.tokens.function],
    ['--sql-syntax-string', SQL_SYNTAX_THEMES.ink.tokens.string],
    ['--sql-syntax-number', SQL_SYNTAX_THEMES.ink.tokens.number],
  ]) {
    assert.ok(
      css.includes(`${key}: ${value};`),
      `index.css missing synced variable ${key}: ${value};`
    );
  }
  console.log('✓ Test 3 passed: index.css custom properties stay synchronized with sqlSyntaxTheme');
}

testThemeResolutionAndColors();
testTokenizerAccuracyAndRoundTrip();
testCssTokenSynchronization();
