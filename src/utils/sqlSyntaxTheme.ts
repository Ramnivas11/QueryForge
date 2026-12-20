import { DatabaseSchema } from '../types/sql';

export type SqlSyntaxThemeId = 'paper' | 'ink';

export type SqlTokenType =
  | 'keyword'
  | 'function'
  | 'string'
  | 'number'
  | 'type'
  | 'parameter'
  | 'operator'
  | 'punctuation'
  | 'comment'
  | 'quotedIdentifier'
  | 'table'
  | 'identifier'
  | 'whitespace';

export interface SqlToken {
  type: SqlTokenType;
  value: string;
}

export interface SqlSyntaxThemeSpec {
  id: SqlSyntaxThemeId;
  label: string;
  surface: {
    canvas: string;
    editor: string;
    surface: string;
    gutterBg: string;
    gutterText: string;
    border: string;
    activeLineBg: string;
    selectionBg: string;
    caret: string;
  };
  tokens: {
    keyword: string;
    function: string;
    string: string;
    number: string;
    type: string;
    parameter: string;
    operator: string;
    punctuation: string;
    comment: string;
    quotedIdentifier: string;
    table: string;
    identifier: string;
  };
}

export const SQL_SYNTAX_THEMES: Record<SqlSyntaxThemeId, SqlSyntaxThemeSpec> = {
  paper: {
    id: 'paper',
    label: 'Paper (Light)',
    surface: {
      canvas: '#f6f0e2',
      editor: '#fffbf2',
      surface: '#efe7d6',
      gutterBg: '#f6f0e2',
      gutterText: '#6e6250',
      border: '#d9cfbb',
      activeLineBg: 'rgba(27, 21, 16, 0.045)',
      selectionBg: 'rgba(255, 90, 31, 0.22)',
      caret: '#e04a12',
    },
    tokens: {
      keyword: '#b83a0b',
      function: '#8a4b08',
      string: '#426625',
      number: '#385264',
      type: '#7a3b1e',
      parameter: '#b83220',
      operator: '#5e5344',
      punctuation: '#6e6250',
      comment: '#6e6250',
      quotedIdentifier: '#2c231b',
      table: '#274357',
      identifier: '#1b1510',
    },
  },
  ink: {
    id: 'ink',
    label: 'Ink (Dark)',
    surface: {
      canvas: '#14110e',
      editor: '#181410',
      surface: '#1c1712',
      gutterBg: '#14110e',
      gutterText: '#9e917c',
      border: '#3a3027',
      activeLineBg: 'rgba(241, 234, 219, 0.05)',
      selectionBg: 'rgba(255, 90, 31, 0.28)',
      caret: '#ff5a1f',
    },
    tokens: {
      keyword: '#ff7a2f',
      function: '#f0b35e',
      string: '#9bc879',
      number: '#8db7d2',
      type: '#e09f7d',
      parameter: '#ec8e80',
      operator: '#c4b89f',
      punctuation: '#9e917c',
      comment: '#9e917c',
      quotedIdentifier: '#fffbf2',
      table: '#b9d2e3',
      identifier: '#f1eadb',
    },
  },
};

export function resolveSqlSyntaxTheme(isDark: boolean): SqlSyntaxThemeId {
  return isDark ? 'ink' : 'paper';
}

export const SQL_KEYWORDS = new Set([
  'SELECT', 'FROM', 'WHERE', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'OUTER',
  'CROSS', 'NATURAL', 'ON', 'USING', 'AS', 'AND', 'OR', 'NOT', 'IN', 'IS',
  'NULL', 'LIKE', 'ILIKE', 'GLOB', 'REGEXP', 'MATCH', 'BETWEEN', 'EXISTS',
  'GROUP', 'BY', 'HAVING', 'ORDER', 'ASC', 'DESC', 'LIMIT', 'OFFSET', 'UNION',
  'ALL', 'INTERSECT', 'EXCEPT', 'DISTINCT', 'CASE', 'WHEN', 'THEN', 'ELSE',
  'END', 'WITH', 'RECURSIVE', 'MATERIALIZED', 'OVER', 'WINDOW', 'PARTITION',
  'ROWS', 'RANGE', 'GROUPS', 'UNBOUNDED', 'PRECEDING', 'FOLLOWING', 'CURRENT',
  'ROW', 'EXCLUDE', 'TIES', 'OTHERS', 'FILTER', 'NULLS', 'FIRST', 'LAST',
  'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'INSERT', 'REPLACE', 'RETURNING',
  'CREATE', 'TEMP', 'TEMPORARY', 'TABLE', 'VIEW', 'INDEX', 'TRIGGER', 'IF',
  'DROP', 'ALTER', 'ADD', 'COLUMN', 'RENAME', 'TO', 'PRIMARY', 'KEY', 'FOREIGN',
  'REFERENCES', 'DEFAULT', 'CHECK', 'UNIQUE', 'CONSTRAINT', 'AUTOINCREMENT',
  'COLLATE', 'NOCASE', 'EXPLAIN', 'QUERY', 'PLAN', 'ANALYZE', 'PRAGMA', 'VACUUM',
  'INDEXED', 'CONFLICT', 'IGNORE', 'ABORT', 'FAIL', 'ROLLBACK', 'BEGIN',
  'COMMIT', 'TRANSACTION', 'SAVEPOINT', 'RELEASE', 'TRUE', 'FALSE', 'CAST',
  'GENERATED', 'ALWAYS', 'STORED', 'VIRTUAL', 'CASCADE', 'RESTRICT', 'ACTION',
]);

export const SQL_FUNCTIONS = new Set([
  'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'TOTAL', 'GROUP_CONCAT', 'STRING_AGG',
  'ROUND', 'ABS', 'CEIL', 'CEILING', 'FLOOR', 'MOD', 'POWER', 'POW', 'SQRT',
  'SIGN', 'EXP', 'LN', 'LOG', 'LOG10', 'COALESCE', 'IFNULL', 'NULLIF', 'IIF',
  'ROW_NUMBER', 'RANK', 'DENSE_RANK', 'NTILE', 'LAG', 'LEAD', 'FIRST_VALUE',
  'LAST_VALUE', 'NTH_VALUE', 'CUME_DIST', 'PERCENT_RANK', 'STRFTIME', 'DATE',
  'TIME', 'DATETIME', 'JULIANDAY', 'UNIXEPOCH', 'TIMEDIFF', 'UPPER', 'LOWER',
  'LENGTH', 'OCTET_LENGTH', 'SUBSTR', 'SUBSTRING', 'TRIM', 'LTRIM', 'RTRIM',
  'INSTR', 'PRINTF', 'FORMAT', 'UNICODE', 'CHAR', 'HEX', 'UNHEX', 'TYPEOF',
  'LIKELY', 'UNLIKELY', 'LIKELIHOOD', 'RANDOM', 'ZEROBLOB', 'JSON',
  'JSON_EXTRACT', 'JSON_TYPE', 'JSON_VALID', 'JSON_ARRAY', 'JSON_OBJECT',
  'JSON_GROUP_ARRAY', 'JSON_GROUP_OBJECT', 'JSON_EACH', 'JSON_TREE',
]);

export const SQL_TYPES = new Set([
  'INTEGER', 'INT', 'BIGINT', 'SMALLINT', 'TINYINT', 'MEDIUMINT', 'TEXT',
  'VARCHAR', 'CHAR', 'CHARACTER', 'CLOB', 'REAL', 'FLOAT', 'DOUBLE', 'NUMERIC',
  'DECIMAL', 'BOOLEAN', 'BOOL', 'DATE', 'DATETIME', 'TIMESTAMP', 'BLOB', 'ANY',
]);

const TOKEN_CLASS_MAP: Record<SqlTokenType, string | undefined> = {
  keyword: 'sql-tok-keyword',
  function: 'sql-tok-function',
  string: 'sql-tok-string',
  number: 'sql-tok-number',
  type: 'sql-tok-type',
  parameter: 'sql-tok-parameter',
  operator: 'sql-tok-operator',
  punctuation: 'sql-tok-punctuation',
  comment: 'sql-tok-comment',
  quotedIdentifier: 'sql-tok-quoted-id',
  table: 'sql-tok-table',
  identifier: 'sql-tok-identifier',
  whitespace: undefined,
};

export function getSqlTokenClassName(type: SqlTokenType): string | undefined {
  return TOKEN_CLASS_MAP[type];
}

export function extractSchemaTableSet(schema?: DatabaseSchema | null): Set<string> {
  if (!schema || !schema.tables.length) {
    return new Set();
  }
  return new Set(schema.tables.map((t) => t.name.toLowerCase()));
}

const SQL_TOKEN_REGEX =
  /(--[^\n]*|\/\*[\s\S]*?\*\/|'(?:[^']|'')*'|"(?:[^"]|"")*"|`(?:[^`]|``)*`|\[[^\]\n]+\]|\?|\$\d+|[:@$][A-Za-z_][A-Za-z0-9_]*|\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b|<>|!=|<=|>=|\|\||==|<<|>>|->>|->|[=<>+\-*/%&|~]|[(),;.]|\b[A-Za-z_][A-Za-z0-9_]*\b|\s+)/g;

export function tokenizeSql(
  code: string,
  schemaTableNames?: ReadonlySet<string>
): SqlToken[] {
  if (!code) return [];

  const tokens: SqlToken[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  SQL_TOKEN_REGEX.lastIndex = 0;

  while ((match = SQL_TOKEN_REGEX.exec(code)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({
        type: 'identifier',
        value: code.slice(lastIndex, match.index),
      });
    }

    const value = match[0];
    let type: SqlTokenType = 'identifier';

    if (/^\s+$/.test(value)) {
      type = 'whitespace';
    } else if (value.startsWith('--') || value.startsWith('/*')) {
      type = 'comment';
    } else if (value.startsWith("'")) {
      type = 'string';
    } else if (
      value.startsWith('"') ||
      value.startsWith('`') ||
      (value.startsWith('[') && value.endsWith(']'))
    ) {
      type = 'quotedIdentifier';
    } else if (
      value === '?' ||
      value.startsWith(':') ||
      value.startsWith('@') ||
      value.startsWith('$')
    ) {
      type = 'parameter';
    } else if (/^\d/.test(value)) {
      type = 'number';
    } else if (/^[(),;.]$/.test(value)) {
      type = 'punctuation';
    } else if (/^(<>|!=|<=|>=|\|\||==|<<|>>|->>|->|[=<>+\-*/%&|~])$/.test(value)) {
      type = 'operator';
    } else {
      const upper = value.toUpperCase();
      if (SQL_KEYWORDS.has(upper)) {
        type = 'keyword';
      } else if (SQL_FUNCTIONS.has(upper)) {
        type = 'function';
      } else if (SQL_TYPES.has(upper)) {
        type = 'type';
      } else if (schemaTableNames?.has(value.toLowerCase())) {
        type = 'table';
      } else {
        type = 'identifier';
      }
    }

    tokens.push({ type, value });
    lastIndex = SQL_TOKEN_REGEX.lastIndex;
  }

  if (lastIndex < code.length) {
    tokens.push({
      type: 'identifier',
      value: code.slice(lastIndex),
    });
  }

  return tokens;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean;
  const num = Number.parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function getRelativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const srgb = channel / 255;
    return srgb <= 0.03928
      ? srgb / 12.92
      : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = getRelativeLuminance(fgHex);
  const l2 = getRelativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
