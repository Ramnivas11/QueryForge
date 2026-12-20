import { DatabaseSchema } from '../types/sql';

export interface AutocompleteSuggestion {
  label: string;
  type: 'keyword' | 'table' | 'column' | 'function';
  detail: string;
  insertText: string;
}

const SQL_KEYWORDS = [
  'SELECT',
  'FROM',
  'WHERE',
  'GROUP BY',
  'HAVING',
  'ORDER BY',
  'LIMIT',
  'OFFSET',
  'INNER JOIN',
  'LEFT JOIN',
  'RIGHT JOIN',
  'CROSS JOIN',
  'JOIN',
  'ON',
  'AND',
  'OR',
  'NOT',
  'IN',
  'BETWEEN',
  'LIKE',
  'IS NULL',
  'IS NOT NULL',
  'DISTINCT',
  'AS',
  'CASE',
  'WHEN',
  'THEN',
  'ELSE',
  'END',
  'WITH',
  'UNION ALL',
  'UNION',
  'EXCEPT',
  'INTERSECT',
  'PARTITION BY',
  'OVER',
  'ASC',
  'DESC',
  'CREATE TABLE',
  'INSERT INTO',
  'VALUES',
];

const SQL_FUNCTIONS = [
  { name: 'COUNT()', insert: 'COUNT()', detail: 'Count matching rows' },
  { name: 'COUNT(*)', insert: 'COUNT(*)', detail: 'Count total rows' },
  { name: 'SUM()', insert: 'SUM()', detail: 'Sum of numeric column' },
  { name: 'AVG()', insert: 'AVG()', detail: 'Average of numeric column' },
  { name: 'MIN()', insert: 'MIN()', detail: 'Minimum column value' },
  { name: 'MAX()', insert: 'MAX()', detail: 'Maximum column value' },
  { name: 'ROUND()', insert: 'ROUND(, 2)', detail: 'Round decimal precision' },
  { name: 'COALESCE()', insert: 'COALESCE(, )', detail: 'First non-null expression' },
  { name: 'NULLIF()', insert: 'NULLIF(, )', detail: 'Return NULL if equal' },
  { name: 'ROW_NUMBER()', insert: 'ROW_NUMBER() OVER (PARTITION BY  ORDER BY )', detail: 'Sequential row index' },
  { name: 'RANK()', insert: 'RANK() OVER (PARTITION BY  ORDER BY )', detail: 'Rank with gaps for ties' },
  { name: 'DENSE_RANK()', insert: 'DENSE_RANK() OVER (PARTITION BY  ORDER BY )', detail: 'Rank without gaps' },
  { name: 'LEAD()', insert: 'LEAD(, 1) OVER (PARTITION BY  ORDER BY )', detail: 'Value from subsequent row' },
  { name: 'LAG()', insert: 'LAG(, 1) OVER (PARTITION BY  ORDER BY )', detail: 'Value from preceding row' },
  { name: 'strftime()', insert: "strftime('%Y-%m', )", detail: 'Format date timestamp' },
  { name: 'julianday()', insert: 'julianday()', detail: 'Julian day calculation' },
];

export function getAutocompleteSuggestions(
  sql: string,
  cursorPosition: number,
  schema?: DatabaseSchema | null
): { suggestions: AutocompleteSuggestion[]; wordStart: number; wordEnd: number; queryWord: string } {
  if (!sql || cursorPosition < 0 || cursorPosition > sql.length) {
    return { suggestions: [], wordStart: 0, wordEnd: 0, queryWord: '' };
  }

  // Find word boundary around cursor
  let start = cursorPosition;
  while (start > 0 && /[a-zA-Z0-9_]/.test(sql[start - 1])) {
    start--;
  }

  let end = cursorPosition;
  while (end < sql.length && /[a-zA-Z0-9_]/.test(sql[end])) {
    end++;
  }

  const queryWord = sql.substring(start, cursorPosition).trim();

  // If user hasn't typed at least 1 character of a word, do not display popup
  if (!queryWord || queryWord.length < 1) {
    return { suggestions: [], wordStart: start, wordEnd: end, queryWord: '' };
  }

  const lowerQuery = queryWord.toLowerCase();

  // Determine preceding context token (e.g. are we after FROM or JOIN?)
  const textBefore = sql.substring(0, start).trimEnd();
  const tokens = textBefore.split(/\s+/);
  const lastToken = tokens.length > 0 ? tokens[tokens.length - 1].toUpperCase() : '';
  const isTableContext = lastToken === 'FROM' || lastToken === 'JOIN' || lastToken === 'INTO' || lastToken === 'TABLE';

  const results: AutocompleteSuggestion[] = [];

  // 1. Table suggestions from active schema
  if (schema?.tables) {
    for (const table of schema.tables) {
      if (table.name.toLowerCase().includes(lowerQuery)) {
        results.push({
          label: table.name,
          type: 'table',
          detail: `Table (${table.columns.length} cols)`,
          insertText: table.name,
        });
      }
    }
  }

  // 2. Column suggestions from active schema
  if (schema?.tables) {
    const seenCols = new Set<string>();
    for (const table of schema.tables) {
      for (const col of table.columns) {
        const key = `${col.name}_${table.name}`;
        if (!seenCols.has(key) && col.name.toLowerCase().includes(lowerQuery)) {
          seenCols.add(key);
          const pkFk = col.isPrimary ? ' · PK' : col.isForeign ? ' · FK' : '';
          results.push({
            label: col.name,
            type: 'column',
            detail: `${col.type}${pkFk} · ${table.name}`,
            insertText: col.name,
          });
        }
      }
    }
  }

  // 3. SQL Keywords
  for (const kw of SQL_KEYWORDS) {
    if (kw.toLowerCase().startsWith(lowerQuery) || kw.toLowerCase().includes(lowerQuery)) {
      results.push({
        label: kw,
        type: 'keyword',
        detail: 'SQL Keyword',
        insertText: kw + ' ',
      });
    }
  }

  // 4. SQL Analytical & Aggregate Functions
  for (const fn of SQL_FUNCTIONS) {
    if (fn.name.toLowerCase().includes(lowerQuery)) {
      results.push({
        label: fn.name,
        type: 'function',
        detail: fn.detail,
        insertText: fn.insert,
      });
    }
  }

  // Sort suggestions:
  // - If table context (after FROM / JOIN), prioritize tables
  // - Otherwise, prioritize exact prefix matches, then columns, then keywords
  results.sort((a, b) => {
    const aStartsWith = a.label.toLowerCase().startsWith(lowerQuery);
    const bStartsWith = b.label.toLowerCase().startsWith(lowerQuery);

    if (isTableContext) {
      if (a.type === 'table' && b.type !== 'table') return -1;
      if (b.type === 'table' && a.type !== 'table') return 1;
    }

    if (aStartsWith && !bStartsWith) return -1;
    if (!aStartsWith && bStartsWith) return 1;

    // Prioritize columns over generic keywords
    if (a.type === 'column' && b.type === 'keyword') return -1;
    if (b.type === 'column' && a.type === 'keyword') return 1;

    return a.label.localeCompare(b.label);
  });

  return {
    suggestions: results.slice(0, 10),
    wordStart: start,
    wordEnd: end,
    queryWord,
  };
}
