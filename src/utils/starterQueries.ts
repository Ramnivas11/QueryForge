import { DatabaseSchema, Question } from '../types/sql';
import { getDatabaseSchema } from '../data/schemas';

/**
 * Normalizes SQL code for comparison:
 * - Strips line and block comments
 * - Collapses consecutive whitespace characters into a single space
 * - Trims leading/trailing whitespace and semicolons
 * - Converts to lower-case
 */
export function normalizeSql(sql: string): string {
  if (!sql) return '';
  return sql
    .replace(/--[^\n]*/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/;+\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Evaluates whether a starterQuery reveals the reference solution
 * or represents an invalid/broken query stub (e.g. `...` or empty CTE syntax).
 */
export function isAnswerLeakingOrInvalid(
  starter: string | undefined | null,
  solution: string
): boolean {
  if (!starter || !starter.trim()) {
    return true;
  }

  const rawStarter = starter.trim();
  const rawSolution = solution.trim();

  // Exact verbatim match
  if (rawStarter === rawSolution) {
    return true;
  }

  // Normalized structural equality (comments & spacing ignored)
  const normStarter = normalizeSql(rawStarter);
  const normSolution = normalizeSql(rawSolution);

  if (normStarter === normSolution) {
    return true;
  }

  // Broken stub checks (e.g. "SELECT * FROM employees WHERE status = ...;")
  if (/\.{3,}/.test(rawStarter)) {
    return true;
  }

  // Empty CTE syntax that produces SQLite syntax error: "WITH name AS ()"
  if (/WITH\s+\w+\s+AS\s*\(\s*(?:--[^\n]*\s*)*\)/i.test(rawStarter)) {
    return true;
  }

  // If the normalized starter query is long enough and contains the complete solution query
  if (normSolution.length > 20 && normStarter.includes(normSolution)) {
    return true;
  }

  return false;
}

/**
 * Builds a contextual SQL comment header with target schema, table hints,
 * and required output columns.
 */
export function generateContextualStarterHeader(
  question: Question,
  schema?: DatabaseSchema | null
): string {
  let activeSchema = schema;
  if (!activeSchema && question.databaseId) {
    try {
      activeSchema = getDatabaseSchema(question.databaseId);
    } catch {
      // ignore
    }
  }

  const schemaName = activeSchema?.name ?? question.databaseId;
  const allTables = activeSchema?.tables.map((t) => t.name) ?? [];

  // Identify relevant tables by matching against the solution query and question description
  const combinedContext = `${question.solutionQuery} ${question.description} ${question.scenario ?? ''}`.toLowerCase();
  const matchedTables = allTables.filter((tableName) => {
    const tableRegex = new RegExp(`\\b${tableName}\\b`, 'i');
    return tableRegex.test(combinedContext);
  });

  const targetTables =
    matchedTables.length > 0 ? matchedTables : allTables;
  const tableListStr =
    targetTables.length > 0 ? targetTables.join(', ') : 'See Schema tab';

  const lines: string[] = [
    `-- Problem: ${question.title}`,
    `-- Database: ${schemaName} | Target Table(s): ${tableListStr}`,
  ];

  if (question.requiredColumns && question.requiredColumns.length > 0) {
    lines.push(`-- Required Output Columns: ${question.requiredColumns.join(', ')}`);
  }

  if (question.orderMatters) {
    lines.push(`-- Note: Row ordering is evaluated for this problem.`);
  }

  lines.push('-- Write your SQL query below:');
  lines.push('');

  return lines.join('\n');
}

/**
 * Retrieves the safe starter query for any question:
 * - If the question has a valid, non-leaking custom scaffold, returns the scaffold.
 * - If the question's starterQuery matches the solution or is a broken stub,
 *   returns a clean contextual comment header with table hints.
 */
export function getQuestionStarterQuery(
  question: Question,
  schema?: DatabaseSchema | null
): string {
  if (
    question.starterQuery &&
    !isAnswerLeakingOrInvalid(question.starterQuery, question.solutionQuery)
  ) {
    return question.starterQuery.trim() + '\n';
  }

  return generateContextualStarterHeader(question, schema);
}
