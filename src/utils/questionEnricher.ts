import {
  Question,
  DatabaseSchema,
  TableDef,
  WalkthroughStep,
} from '../types/sql';
import { getDatabaseSchema } from '../data/schemas';

export interface EnrichedQuestionSpec {
  domain: string;
  scenario: string;
  relevantTables: TableDef[];
  constraints: string[];
  hints: [string, string, string];
  skeletonSql: string;
  pitfalls: string[];
  walkthroughSteps: WalkthroughStep[];
}

export const DATABASE_DOMAIN_LABELS: Record<string, string> = {
  company_hr: 'HR',
  ecommerce: 'E-commerce',
  university: 'University',
  fintech_banking: 'Banking',
  cinema_streaming: 'Streaming',
  library_system: 'Library',
  saas_analytics: 'SaaS',
  logistics_supply: 'Logistics',
};

const DOMAIN_ROLES: Record<string, string> = {
  company_hr:
    'People Analytics & Workforce Planning team at a global technology enterprise',
  ecommerce:
    'Growth & Merchandising Analytics team for an online retail marketplace',
  university:
    'Institutional Research & Academic Registry team at a research university',
  fintech_banking:
    'Risk, Ledger & Financial Intelligence team at a digital banking platform',
  cinema_streaming:
    'Content Data Science & Audience Telemetry team at a streaming studio',
  library_system:
    'Catalog Operations & Circulation Analytics team for a municipal library network',
  saas_analytics:
    'Product Analytics & Revenue Operations team at a B2B cloud SaaS platform',
  logistics_supply:
    'Supply Chain Optimization & Freight Telemetry team at a global logistics carrier',
};

export function getQuestionDomain(
  question: Pick<Question, 'databaseId'> & { domain?: string }
): string {
  if (question.domain) return question.domain;
  return DATABASE_DOMAIN_LABELS[question.databaseId] || 'SQL';
}

export function getRelevantTablesForQuestion(
  question: Question,
  schema?: DatabaseSchema
): TableDef[] {
  const activeSchema = schema || getDatabaseSchema(question.databaseId);
  if (!activeSchema || !activeSchema.tables.length) return [];

  const sqlLower = question.solutionQuery.toLowerCase();
  const descLower = question.description.toLowerCase();

  const matched = activeSchema.tables.filter((tbl) => {
    const regex = new RegExp(`\\b${tbl.name.toLowerCase()}\\b`, 'i');
    return regex.test(sqlLower) || regex.test(descLower);
  });

  return matched.length > 0 ? matched : [activeSchema.tables[0]];
}

function buildGuidedSkeleton(
  question: Question,
  relevantTables: TableDef[]
): string {
  const sol = question.solutionQuery.trim().replace(/;+$/, '');
  const upper = sol.toUpperCase();
  const cols =
    question.requiredColumns && question.requiredColumns.length > 0
      ? question.requiredColumns.join(',\n  ')
      : '*';
  const baseTable = relevantTables[0]?.name || 'table_name';

  const lines: string[] = [
    `-- Problem ${question.id}: ${question.title}`,
    `-- Expected Output Columns: ${
      question.requiredColumns?.join(', ') || '*'
    }`,
  ];

  if (upper.includes('WITH ')) {
    const cteMatch = sol.match(/WITH\s+(?:RECURSIVE\s+)?([A-Za-z0-9_]+)\s+AS/i);
    const cteName = cteMatch ? cteMatch[1] : 'cte_stage';
    lines.push(`WITH ${cteName} AS (`);
    lines.push(`  SELECT`);
    lines.push(`    /* TODO: define intermediate columns or window functions */`);
    lines.push(`  FROM ${baseTable}`);
    lines.push(`)`);
  }

  lines.push(`SELECT`);
  lines.push(`  ${cols}`);
  lines.push(`FROM ${baseTable}`);

  if (relevantTables.length > 1 || /\bJOIN\b/i.test(sol)) {
    const joinType = /\bLEFT\s+(?:OUTER\s+)?JOIN\b/i.test(sol)
      ? 'LEFT JOIN'
      : 'JOIN';
    const secondTable = relevantTables[1]?.name || 'joined_table';
    lines.push(`${joinType} ${secondTable} ON /* TODO: join condition */`);
  }

  if (/\bWHERE\b/i.test(sol)) {
    lines.push(`WHERE /* TODO: filter condition */`);
  }

  if (/\bGROUP\s+BY\b/i.test(sol)) {
    lines.push(`GROUP BY /* TODO: grouping column(s) */`);
  }

  if (/\bHAVING\b/i.test(sol)) {
    lines.push(`HAVING /* TODO: aggregate filter condition */`);
  }

  if (/\bORDER\s+BY\b/i.test(sol)) {
    lines.push(`ORDER BY /* TODO: sort column(s) and direction */`);
  }

  if (/\bLIMIT\b/i.test(sol)) {
    const limitMatch = sol.match(/\bLIMIT\s+(\d+)/i);
    lines.push(`LIMIT ${limitMatch ? limitMatch[1] : '/* N */'};`);
  } else {
    lines[lines.length - 1] = `${lines[lines.length - 1]};`;
  }

  return lines.join('\n');
}

function buildWalkthroughSteps(
  question: Question,
  relevantTables: TableDef[]
): WalkthroughStep[] {
  if (question.walkthroughSteps && question.walkthroughSteps.length > 0) {
    return question.walkthroughSteps;
  }

  const sol = question.solutionQuery.trim().replace(/;+$/, '');
  const steps: WalkthroughStep[] = [];

  // 1. CTE extraction if present
  const cteMatch = sol.match(
    /^(WITH\s+[\s\S]+?\))\s*(SELECT\s+[\s\S]+)$/i
  );
  const mainSelect = cteMatch ? cteMatch[2] : sol;

  if (cteMatch) {
    steps.push({
      title: 'Step 1 · Common Table Expression (CTE) Staging',
      code: cteMatch[1].trim(),
      explanation:
        'Materializes an intermediate logical result set first so the outer query can filter, rank, or aggregate cleanly without deeply nested subqueries.',
    });
  }

  // 2. FROM & JOINs
  const fromJoinMatch = mainSelect.match(
    /\bFROM\s+([\s\S]+?)(?=\bWHERE\b|\bGROUP\s+BY\b|\bHAVING\b|\bORDER\s+BY\b|\bLIMIT\b|\bUNION\b|\bEXCEPT\b|\bINTERSECT\b|$)/i
  );
  if (fromJoinMatch) {
    const fromClause = `FROM ${fromJoinMatch[1].trim()}`;
    const hasLeftJoin = /\bLEFT\s+(?:OUTER\s+)?JOIN\b/i.test(fromClause);
    const hasInnerJoin =
      !hasLeftJoin && /\bJOIN\b/i.test(fromClause);
    const tableNames = relevantTables.map((t) => `\`${t.name}\``).join(', ');

    steps.push({
      title: `Step ${steps.length + 1} · Data Source & Relational Joins`,
      code: fromClause,
      explanation: hasLeftJoin
        ? `Reads from ${tableNames} using a LEFT JOIN so records from the primary table are preserved even when no matching child rows exist.`
        : hasInnerJoin
        ? `Joins ${tableNames} on their shared relational keys to combine attributes across normalized tables.`
        : `Reads source records directly from ${tableNames}.`,
    });
  }

  // 3. WHERE filter
  const whereMatch = mainSelect.match(
    /\bWHERE\s+([\s\S]+?)(?=\bGROUP\s+BY\b|\bHAVING\b|\bORDER\s+BY\b|\bLIMIT\b|\bUNION\b|\bEXCEPT\b|\bINTERSECT\b|$)/i
  );
  if (whereMatch) {
    steps.push({
      title: `Step ${steps.length + 1} · Row-Level Predicate Filtering (WHERE)`,
      code: `WHERE ${whereMatch[1].trim()}`,
      explanation:
        'Filters individual rows prior to any grouping or window calculation, reducing the working dataset to records satisfying the business criteria.',
    });
  }

  // 4. GROUP BY & HAVING
  const groupMatch = mainSelect.match(
    /\bGROUP\s+BY\s+([\s\S]+?)(?=\bHAVING\b|\bORDER\s+BY\b|\bLIMIT\b|$)/i
  );
  const havingMatch = mainSelect.match(
    /\bHAVING\s+([\s\S]+?)(?=\bORDER\s+BY\b|\bLIMIT\b|$)/i
  );
  if (groupMatch) {
    const groupCode = havingMatch
      ? `GROUP BY ${groupMatch[1].trim()}\nHAVING ${havingMatch[1].trim()}`
      : `GROUP BY ${groupMatch[1].trim()}`;
    steps.push({
      title: `Step ${steps.length + 1} · Bucketing & Post-Aggregate Filtering`,
      code: groupCode,
      explanation: havingMatch
        ? 'Collapses rows into distinct groups and applies HAVING to filter the aggregated buckets after summary metrics are computed.'
        : 'Collapses rows into unique groups so aggregate functions (COUNT, SUM, AVG, MIN, MAX) compute one summary value per bucket.',
    });
  }

  // 5. SELECT Projection & Window / Expressions
  const selectMatch = mainSelect.match(/\bSELECT\s+([\s\S]+?)(?=\bFROM\b)/i);
  if (selectMatch) {
    const selectClause = `SELECT ${selectMatch[1].trim()}`;
    const hasWindow = /\bOVER\s*\(/i.test(selectClause);
    const hasCase = /\bCASE\s+WHEN\b/i.test(selectClause);
    steps.push({
      title: `Step ${steps.length + 1} · Column Projection & Expressions (SELECT)`,
      code: selectClause,
      explanation: hasWindow
        ? `${question.explanation} Computes analytical window values across partitions using OVER (...) without collapsing individual detail rows.`
        : hasCase
        ? `${question.explanation} Evaluates conditional branching logic via CASE WHEN to derive the required output columns.`
        : `${question.explanation} Projects and aliases the exact columns required by the output contract (${
            question.requiredColumns?.join(', ') || '*'
          }).`,
    });
  }

  // 6. ORDER BY & LIMIT
  const orderLimitMatch = mainSelect.match(
    /(\bORDER\s+BY\s+[\s\S]+|\bLIMIT\s+\d+[\s\S]*)$/i
  );
  if (orderLimitMatch) {
    steps.push({
      title: `Step ${steps.length + 1} · Final Sorting & Row Bounding`,
      code: orderLimitMatch[1].trim(),
      explanation: question.orderMatters
        ? 'Applies deterministic ordering and row bounding so the final output matches the required rank sequence.'
        : 'Formats the final result order for clean presentation.',
    });
  }

  if (steps.length === 0) {
    steps.push({
      title: 'Step 1 · Full Query Execution',
      code: sol,
      explanation: question.explanation,
    });
  }

  return steps;
}

export function enrichQuestionSpec(
  question: Question,
  schema?: DatabaseSchema
): EnrichedQuestionSpec {
  const activeSchema = schema || getDatabaseSchema(question.databaseId);
  const relevantTables = getRelevantTablesForQuestion(question, activeSchema);
  const domain = getQuestionDomain(question);
  const skeletonSql = buildGuidedSkeleton(question, relevantTables);

  // 1. Scenario
  const roleContext =
    DOMAIN_ROLES[question.databaseId] || 'Data Engineering & Analytics team';
  const tableListText = relevantTables.map((t) => `\`${t.name}\``).join(' and ');
  const scenario =
    question.scenario ||
    `You are working with the ${roleContext} on the **${activeSchema.name}** database (${tableListText}). ${question.description}`;

  // 2. Constraints & Edge-Case Contract
  const sol = question.solutionQuery;
  const constraints: string[] = question.constraints
    ? [...question.constraints]
    : [];

  if (constraints.length === 0) {
    if (question.requiredColumns && question.requiredColumns.length > 0) {
      constraints.push(
        `Output must project exact column names: ${question.requiredColumns
          .map((c) => `\`${c}\``)
          .join(', ')}.`
      );
    }
    if (question.orderMatters) {
      const orderMatch = sol.match(/\bORDER\s+BY\s+([^;]+?)(?:\s+LIMIT|$)/i);
      constraints.push(
        orderMatch
          ? `Result ordering is strictly evaluated (` +
              `ORDER BY ${orderMatch[1].trim()}` +
              `).`
          : 'Result row order is strictly evaluated as specified in the problem statement.'
      );
    } else {
      constraints.push(
        'Row ordering is flexible — results may be returned in any order unless LIMIT is used.'
      );
    }
    if (/\bROUND\s*\(/i.test(sol)) {
      constraints.push(
        'Floating-point metrics should be rounded using ROUND(..., 2) where applicable.'
      );
    }
    if (/\bDISTINCT\b/i.test(sol)) {
      constraints.push(
        'Duplicate values must be eliminated using DISTINCT where specified.'
      );
    }
    if (/\bLEFT\s+(?:OUTER\s+)?JOIN\b/i.test(sol)) {
      constraints.push(
        'Preserve parent records with zero matching child rows (handle NULLs appropriately).'
      );
    }
  }

  // 3. Progressive 3-Tier Hints
  let hints: [string, string, string];
  if (question.hints && question.hints.length === 3) {
    hints = question.hints;
  } else {
    const tier1 = `Target Table(s): Query ${relevantTables
      .map((t) => `\`${t.name}\` (${t.columns.map((c) => c.name).join(', ')})`)
      .join(' and ')}. ${question.hint}`;

    const clausesUsed: string[] = [];
    if (/\bWITH\b/i.test(sol)) clausesUsed.push('CTE (`WITH ... AS (...)`)');
    if (/\bLEFT\s+(?:OUTER\s+)?JOIN\b/i.test(sol))
      clausesUsed.push('`LEFT JOIN`');
    else if (/\bJOIN\b/i.test(sol)) clausesUsed.push('`INNER JOIN`');
    if (/\bWHERE\b/i.test(sol)) clausesUsed.push('`WHERE` predicate');
    if (/\bGROUP\s+BY\b/i.test(sol)) clausesUsed.push('`GROUP BY`');
    if (/\bHAVING\b/i.test(sol)) clausesUsed.push('`HAVING`');
    if (/\bOVER\s*\(/i.test(sol))
      clausesUsed.push('Window function (`OVER (...)`)');
    if (/\bCASE\s+WHEN\b/i.test(sol))
      clausesUsed.push('Conditional `CASE WHEN ... END`');
    if (/\bORDER\s+BY\b/i.test(sol)) clausesUsed.push('`ORDER BY`');
    if (/\bLIMIT\b/i.test(sol)) clausesUsed.push('`LIMIT`');

    const tier2 =
      clausesUsed.length > 0
        ? `SQL Blueprint: Combine ${clausesUsed.join(
            ' ➔ '
          )} and alias your output columns as ${
            question.requiredColumns?.map((c) => `\`${c}\``).join(', ') ||
            'requested'
          }.`
        : `SQL Blueprint: Project ${
            question.requiredColumns?.map((c) => `\`${c}\``).join(', ') || '*'
          } from \`${relevantTables[0]?.name || 'table'}\`.`;

    const tier3 = skeletonSql;
    hints = [tier1, tier2, tier3];
  }

  // 4. Common Pitfalls
  const pitfalls: string[] = question.pitfalls ? [...question.pitfalls] : [];
  if (pitfalls.length === 0) {
    if (/\bLEFT\s+(?:OUTER\s+)?JOIN\b/i.test(sol)) {
      pitfalls.push(
        'When using `LEFT JOIN`, count a column from the right-hand table (`COUNT(right_table.id)`) rather than `COUNT(*)`, otherwise unmatched rows will return a count of 1 instead of 0.'
      );
      pitfalls.push(
        'Avoid filtering columns of the right-hand table in the `WHERE` clause (unless checking `IS NULL`), as that converts a `LEFT JOIN` into an `INNER JOIN`.'
      );
    }
    if (/\bHAVING\b/i.test(sol)) {
      pitfalls.push(
        'Aggregate conditions (`COUNT`, `SUM`, `AVG`) cannot be placed inside a `WHERE` clause — always filter grouped aggregates inside `HAVING`.'
      );
    }
    if (/\bOVER\s*\(/i.test(sol)) {
      pitfalls.push(
        'Remember that `ROW_NUMBER()` assigns unique sequential integers even on ties, `RANK()` leaves gaps after ties, and `DENSE_RANK()` preserves contiguous ranks without gaps.'
      );
    }
    if (/\bNULL\b/i.test(sol) || /\bCOALESCE\b/i.test(sol)) {
      pitfalls.push(
        'In SQL three-valued logic, `col = NULL` and `col != NULL` always evaluate to UNKNOWN. Always use `IS NULL`, `IS NOT NULL`, or `COALESCE(col, default)`.'
      );
    }
    if (/\* 100\.0|\* 1\.0|CAST\(/i.test(sol)) {
      pitfalls.push(
        'SQLite performs integer division when both operands are integers (e.g., `1 / 2 = 0`). Multiply by `1.0` or `100.0` before dividing to preserve decimal precision.'
      );
    }
    if (pitfalls.length === 0) {
      pitfalls.push(
        `Ensure your projected column aliases match the Output Contract (${
          question.requiredColumns?.join(', ') || '*'
        }) and verify string literals are enclosed in single quotes.`
      );
    }
  }

  // 5. Walkthrough Steps
  const walkthroughSteps = buildWalkthroughSteps(question, relevantTables);

  return {
    domain,
    scenario,
    relevantTables,
    constraints,
    hints,
    skeletonSql,
    pitfalls,
    walkthroughSteps,
  };
}
