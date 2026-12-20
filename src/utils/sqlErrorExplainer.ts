import { DatabaseSchema } from '../types/sql';

export interface SqlErrorExplanation {
  title: string;
  explanation: string;
  suggestion: string;
  affectedIdentifier?: string;
}

/**
 * Translates raw SQLite error messages into pedagogical, actionable explanations
 * for learners, contextualized with the current database schema when available.
 */
export function explainSqlError(
  errorMessage: string | undefined | null,
  schema?: DatabaseSchema | null
): SqlErrorExplanation | null {
  if (!errorMessage || typeof errorMessage !== 'string') {
    return null;
  }

  const raw = errorMessage.trim();

  // 1. Missing / mistyped table: "no such table: <tableName>"
  const noTableMatch = raw.match(/no such table:\s*([^\s,;]+)/i);
  if (noTableMatch) {
    const tableName = noTableMatch[1].replace(/['"`]/g, '');
    const availableTables = schema?.tables.map((t) => t.name) ?? [];
    const suggestion =
      availableTables.length > 0
        ? `Available tables in this database are: ${availableTables.map((t) => `\`${t}\``).join(', ')}.`
        : 'Double-check the table name spelling in the Schema tab.';

    return {
      title: 'Table Not Found',
      affectedIdentifier: tableName,
      explanation: `SQLite could not find a table named "${tableName}".`,
      suggestion: `Check for spelling mistakes or plural vs singular differences. ${suggestion}`,
    };
  }

  // 2. Missing / mistyped column: "no such column: <colName>"
  const noColMatch = raw.match(/no such column:\s*([^\s,;]+)/i);
  if (noColMatch) {
    const colName = noColMatch[1].replace(/['"`]/g, '');
    return {
      title: 'Column Not Found',
      affectedIdentifier: colName,
      explanation: `The column "${colName}" does not exist on the queried table(s).`,
      suggestion:
        'Verify the column name spelling in the Schema tab. If you are using table aliases (e.g., `e.salary`), ensure the alias matches your FROM or JOIN clause. Also note that strings in SQL must use single quotes (\'value\'), not double quotes.',
    };
  }

  // 3. Ambiguous column in joins: "ambiguous column name: <colName>"
  const ambiguousMatch = raw.match(/ambiguous column name:\s*([^\s,;]+)/i);
  if (ambiguousMatch) {
    const colName = ambiguousMatch[1].replace(/['"`]/g, '');
    return {
      title: 'Ambiguous Column Name',
      affectedIdentifier: colName,
      explanation: `Column "${colName}" exists in more than one joined table, so SQLite does not know which one to select.`,
      suggestion: `Disambiguate by prefixing the column with the table name or alias (e.g., \`table_name.${colName}\`).`,
    };
  }

  // 4. Aggregate misuse in WHERE: "misuse of aggregate: <func>" or "misuse of aggregate function <func>()"
  const aggMatch = raw.match(/misuse of aggregate(?: function)?:\s*([^\s,;()]+)/i);
  if (aggMatch || /misuse of aggregate/i.test(raw)) {
    const funcName = aggMatch ? aggMatch[1] : 'aggregate';
    return {
      title: 'Misuse of Aggregate Function',
      affectedIdentifier: funcName,
      explanation: `Aggregate functions like ${funcName}() cannot be placed inside a WHERE clause because WHERE filters individual rows before aggregation occurs.`,
      suggestion:
        'To filter based on an aggregated value, place the condition in a `HAVING` clause after `GROUP BY`, or wrap the aggregation inside a CTE / subquery first.',
    };
  }

  // 5. Syntax error near token: "near "...": syntax error"
  const syntaxMatch = raw.match(/near "([^"]+)": syntax error/i);
  if (syntaxMatch) {
    const token = syntaxMatch[1];
    let customTip =
      'Look closely right before this token. Common culprits: a trailing comma before FROM, a missing comma between columns, an unclosed parenthesis `()`, or a missing keyword.';

    if (token.toUpperCase() === 'FROM') {
      customTip =
        'Check if you left a trailing comma right before `FROM` in your SELECT column list (e.g., `SELECT id, name, FROM ...`).';
    } else if (token === ')' || token === ';') {
      customTip =
        'Check for an empty clause, incomplete expression, or unmatched parenthesis right before this point.';
    } else if (token.toUpperCase() === 'WHERE' || token.toUpperCase() === 'JOIN') {
      customTip =
        'Check the clause preceding this keyword for missing commas or incomplete expressions.';
    }

    return {
      title: 'SQL Syntax Error',
      affectedIdentifier: token,
      explanation: `SQLite could not parse the query near "${token}".`,
      suggestion: customTip,
    };
  }

  // 6. Incomplete input / unclosed quote
  if (/incomplete input/i.test(raw) || /unrecognized token/i.test(raw)) {
    return {
      title: 'Incomplete Statement',
      explanation: 'The SQL statement is incomplete or contains an unclosed quotation mark or bracket.',
      suggestion:
        'Make sure all opening quotes (`\'`), double quotes (`"`), and parentheses `()` have matching closing pairs.',
    };
  }

  // 7. Data type mismatch
  if (/datatype mismatch/i.test(raw)) {
    return {
      title: 'Datatype Mismatch',
      explanation: 'An operation received a data type it cannot process (e.g., performing arithmetic on text).',
      suggestion:
        'Check your expressions or use `CAST(column AS REAL)` or `CAST(column AS INTEGER)` to convert types appropriately.',
    };
  }

  return null;
}
