import { allQuestionsFull } from './generated/fullBank';
import { getDatabaseSchema } from '../src/data/schemas';
import { Question } from '../src/types/sql';
import { normalizeSql } from '../src/utils/starterQueries';

export interface TitleMismatchFinding {
  id: string;
  title: string;
  description: string;
  reasons: string[];
}

export interface HintLeakFinding {
  id: string;
  title: string;
  hint: string;
  reasons: string[];
}

export interface ShortExplanationFinding {
  id: string;
  title: string;
  length: number;
  explanation: string;
}

export interface DuplicateDescriptionFinding {
  normalizedDescription: string;
  questions: Array<{ id: string; title: string; description: string }>;
}

export interface QuestionAuditReport {
  totalQuestions: number;
  titleMismatches: TitleMismatchFinding[];
  hintLeaks: HintLeakFinding[];
  shortExplanations: ShortExplanationFinding[];
  duplicateDescriptions: DuplicateDescriptionFinding[];
}

const EXPLICIT_SQL_TOKENS: Array<{
  label: string;
  titlePattern: RegExp;
  sqlPattern: RegExp;
}> = [
  { label: 'FIRST_VALUE', titlePattern: /\bFIRST_VALUE\b/, sqlPattern: /\bFIRST_VALUE\s*\(/i },
  { label: 'LAST_VALUE', titlePattern: /\bLAST_VALUE\b/, sqlPattern: /\bLAST_VALUE\s*\(/i },
  { label: 'LEAD', titlePattern: /\bLEAD\b/, sqlPattern: /\bLEAD\s*\(/i },
  { label: 'LAG', titlePattern: /\bLAG\b/, sqlPattern: /\bLAG\s*\(/i },
  { label: 'DENSE_RANK', titlePattern: /\bDENSE_RANK\b/, sqlPattern: /\bDENSE_RANK\s*\(/i },
  { label: 'ROW_NUMBER', titlePattern: /\bROW_NUMBER\b/, sqlPattern: /\bROW_NUMBER\s*\(/i },
  { label: 'NTILE', titlePattern: /\bNTILE\b/, sqlPattern: /\bNTILE\s*\(/i },
  { label: 'UNION ALL', titlePattern: /\bUNION\s+ALL\b/, sqlPattern: /\bUNION\s+ALL\b/i },
  { label: 'UNION', titlePattern: /\bUNION\b/, sqlPattern: /\bUNION\b/i },
  { label: 'INTERSECT', titlePattern: /\bINTERSECT\b/, sqlPattern: /\bINTERSECT\b/i },
  { label: 'EXCEPT', titlePattern: /\bEXCEPT\b/, sqlPattern: /\bEXCEPT\b/i },
  { label: 'EXISTS', titlePattern: /\bEXISTS\b/, sqlPattern: /\bEXISTS\s*\(/i },
  { label: 'COALESCE', titlePattern: /\bCOALESCE\b/i, sqlPattern: /\bCOALESCE\s*\(/i },
  { label: 'IFNULL', titlePattern: /\bIFNULL\b/, sqlPattern: /\bIFNULL\s*\(/i },
  { label: 'NULLIF', titlePattern: /\bNULLIF\b/, sqlPattern: /\bNULLIF\s*\(/i },
  { label: 'RECURSIVE', titlePattern: /\bRECURSIVE\b/i, sqlPattern: /\bRECURSIVE\b/i },
  { label: 'DELETE', titlePattern: /\bDELETE\b/i, sqlPattern: /\bDELETE\s+FROM\b/i },
  { label: 'LIKE', titlePattern: /\bwith\s+LIKE\b/i, sqlPattern: /\bLIKE\b/i },
];

interface TermRule {
  label: string;
  titlePattern: RegExp;
  supportedBy: (ctx: {
    descLower: string;
    sqlLower: string;
    colsLower: string;
    combinedLower: string;
    question: Question;
  }) => boolean;
  reason: string;
}

const TERM_RULES: TermRule[] = [
  {
    label: 'director',
    titlePattern: /\bdirectors?\b/i,
    supportedBy: ({ combinedLower }) => /\bdirectors?\b/.test(combinedLower),
    reason: 'Title mentions "director(s)" which does not appear in description or SQL',
  },
  {
    label: 'manager',
    titlePattern: /\bmanagers?\b/i,
    supportedBy: ({ combinedLower }) => /\bmanager(_id)?\b/.test(combinedLower),
    reason: 'Title mentions "manager(s)" which is absent from description and SQL',
  },
  {
    label: 'employee',
    titlePattern: /\bemployees?\b/i,
    supportedBy: ({ combinedLower, question }) =>
      question.databaseId === 'company_hr' || /\b(employee|employees|emp_id|staff)\b/.test(combinedLower),
    reason: 'Title mentions "employee(s)" outside company_hr and absent from description/SQL',
  },
  {
    label: 'department',
    titlePattern: /\bdepartments?\b/i,
    supportedBy: ({ combinedLower }) => /\b(department|departments|dept_id|dept_name|dept)\b/.test(combinedLower),
    reason: 'Title mentions "department(s)" which is absent from description and SQL',
  },
  {
    label: 'budget',
    titlePattern: /\bbudget\b/i,
    supportedBy: ({ combinedLower }) => /\bbudget(_millions)?\b/.test(combinedLower),
    reason: 'Title mentions "budget" which is absent from description and SQL',
  },
  {
    label: 'box office',
    titlePattern: /\bbox office\b/i,
    supportedBy: ({ combinedLower }) => /\bbox[\s_]+office(_millions)?\b/.test(combinedLower),
    reason: 'Title mentions "box office" while description/SQL does not query box office',
  },
  {
    label: 'monthly',
    titlePattern: /\bmonthly\b/i,
    supportedBy: ({ combinedLower }) =>
      /\b(monthly|month|strftime\(['"]%m|strftime\(['"]%y-%m|monthly_payment|monthly_price)\b/.test(combinedLower),
    reason: 'Title claims "monthly" scope without monthly grouping or monthly column in description/SQL',
  },
  {
    label: 'current term',
    titlePattern: /\bcurrent term\b/i,
    supportedBy: ({ combinedLower }) => /\bterm\b/.test(combinedLower),
    reason: 'Title specifies "Current Term" while description/SQL checks all terms/records',
  },
  {
    label: 'electronics',
    titlePattern: /\belectronics\b/i,
    supportedBy: ({ combinedLower }) => /\belectronics\b/.test(combinedLower),
    reason: 'Title specifies "Electronics" which does not match description/SQL category',
  },
  {
    label: 'failing or D grade',
    titlePattern: /\bfailing or d grade\b/i,
    supportedBy: ({ sqlLower }) => !sqlLower.includes("'c'"),
    reason: 'Title says "Failing or D Grade" while SQL also includes grade C',
  },
  {
    label: 'ratio/rate/conversion',
    titlePattern: /\b(ratio|turnover rate|conversion)\b/i,
    supportedBy: ({ combinedLower, sqlLower }) =>
      sqlLower.includes('/') || /\b(ratio|rate|pct|percentage)\b/.test(combinedLower),
    reason: 'Title promises a ratio/rate/conversion calculation while SQL only returns raw counts or totals',
  },
  {
    label: 'common (intersection)',
    titlePattern: /\bcommon\b/i,
    supportedBy: ({ sqlLower, descLower }) =>
      /\bintersect\b/.test(sqlLower) || /\bcommon\b/.test(descLower),
    reason: 'Title says "Common" (implying intersection) while SQL uses UNION or differs from description',
  },
  {
    label: 'active',
    titlePattern: /\bactive\b/i,
    supportedBy: ({ combinedLower, sqlLower }) =>
      /\b(active|is_active|is_fraud)\b/.test(combinedLower) ||
      /\breturn_date\s+is\s+null\b/.test(sqlLower) ||
      /\bend_date\s+is\s+null\b/.test(sqlLower),
    reason: 'Title claims "Active" filter while neither description nor SQL filters for active records',
  },
  {
    label: 'contractors',
    titlePattern: /\bcontractors?\b/i,
    supportedBy: ({ combinedLower }) => /\bcontractors?\b/.test(combinedLower),
    reason: 'Title mentions "Contractors" which does not appear in description or SQL',
  },
  {
    label: 'revenue (in banking)',
    titlePattern: /\brevenue\b/i,
    supportedBy: ({ combinedLower, question }) =>
      question.databaseId !== 'fintech_banking' || /\brevenue\b/.test(combinedLower),
    reason: 'Title mentions "Revenue" in fintech_banking while task measures transaction volume',
  },
  {
    label: 'publishers countries',
    titlePattern: /\bpublishers?\s+countr(y|ies)\b/i,
    supportedBy: ({ sqlLower, descLower }) =>
      /publishers[\s\S]{0,30}country|country[\s\S]{0,30}publishers/.test(descLower) ||
      !/city[\s\S]{0,40}\bfrom\s+publishers\b/.test(sqlLower),
    reason: 'Title says "Publishers Countries" while description/SQL queries publisher cities',
  },
  {
    label: 'masking/masked',
    titlePattern: /\bmask(ing|ed)\b/i,
    supportedBy: ({ combinedLower }) => /\bmask(ing|ed)?\b/.test(combinedLower),
    reason: 'Title says "Masking/Masked" while task performs prefix removal or ID prefix formatting',
  },
];

function checkTitleMismatch(q: Question): string[] {
  const reasons: string[] = [];
  const descLower = q.description.toLowerCase();
  const sqlLower = q.solutionQuery.toLowerCase();
  const colsLower = (q.requiredColumns ?? []).join(' ').toLowerCase();
  const combinedLower = `${descLower} ${sqlLower} ${colsLower}`;

  // 1. Explicit SQL keyword in title absent from solutionQuery
  for (const tok of EXPLICIT_SQL_TOKENS) {
    if (tok.titlePattern.test(q.title) && !tok.sqlPattern.test(q.solutionQuery)) {
      reasons.push(`Title names SQL keyword "${tok.label}" which is not used in solutionQuery`);
    }
  }

  // 2. Domain entity / qualifier / metric mismatch rules
  for (const rule of TERM_RULES) {
    if (rule.titlePattern.test(q.title) && !rule.supportedBy({ descLower, sqlLower, colsLower, combinedLower, question: q })) {
      reasons.push(rule.reason);
    }
  }

  // 3. Universal "All <X>" in title vs "at least N" threshold in description
  if (/\ball\b/i.test(q.title) && /at least \d+/i.test(q.description) && !/\ball\b/i.test(q.description)) {
    reasons.push('Title claims "All ..." while description specifies an "at least N" threshold');
  }

  // 4. Title implies combined AND filter when description & SQL use OR
  if (
    /\bOR\b/.test(q.solutionQuery) &&
    /\bor\b/i.test(q.description) &&
    !/\b(or|either)\b/i.test(q.title) &&
    !/\bwithout\b/i.test(q.title)
  ) {
    reasons.push('Description and SQL use a logical OR condition, but title omits "or"');
  }

  // 5. Numeric Top-N or specific 3+ digit / year literal in title missing from description/SQL
  const topMatch = q.title.match(/\bTop\s+(\d+)\b/i);
  if (topMatch) {
    const n = topMatch[1];
    const hasN =
      new RegExp(`LIMIT\\s+${n}\\b`, 'i').test(q.solutionQuery) ||
      new RegExp(`<=\\s*${n}\\b`).test(q.solutionQuery) ||
      q.description.includes(n);
    if (!hasN) {
      reasons.push(`Title specifies "Top ${n}" which does not match description/SQL`);
    }
  }

  const numMatches = q.title.match(/\b(\d{3,}|20\d\d)\b/g);
  if (numMatches) {
    for (const num of numMatches) {
      if (!q.description.includes(num) && !q.solutionQuery.includes(num)) {
        reasons.push(`Title references number "${num}" missing from description and SQL`);
      }
    }
  }

  // 6. Cross-schema table check: if title explicitly names a table from another schema that doesn't exist in this question's schema
  try {
    const schema = getDatabaseSchema(q.databaseId);
    const schemaTableNames = new Set(schema.tables.map((t) => t.name.toLowerCase()));
    const foreignTableChecks: Array<{ word: RegExp; table: string }> = [
      { word: /\bemployees?\b/i, table: 'employees' },
      { word: /\bprofessors?\b/i, table: 'professors' },
      { word: /\bstudents?\b/i, table: 'students' },
      { word: /\bwarehouses?\b/i, table: 'warehouses' },
      { word: /\bshipments?\b/i, table: 'shipments' },
      { word: /\bsuppliers?\b/i, table: 'suppliers' },
      { word: /\bmerchants?\b/i, table: 'merchants' },
    ];
    for (const check of foreignTableChecks) {
      if (check.word.test(q.title) && !schemaTableNames.has(check.table) && !combinedLower.includes(check.table.slice(0, -1))) {
        const msg = `Title references "${check.table}" which does not exist in schema "${q.databaseId}"`;
        if (!reasons.some((r) => r.includes('employee(s)'))) {
          reasons.push(msg);
        }
      }
    }
  } catch {
    // ignore unknown schema
  }

  return Array.from(new Set(reasons));
}

function checkHintLeak(q: Question): string[] {
  const reasons: string[] = [];
  const normHint = normalizeSql(q.hint);
  const normSol = normalizeSql(q.solutionQuery);

  if (!q.hint || !q.hint.trim()) {
    reasons.push('Hint is empty');
    return reasons;
  }

  if (normHint === normSol) {
    reasons.push('Hint equals normalized solutionQuery');
  } else if (normSol.length > 10 && normHint.includes(normSol)) {
    reasons.push('Hint contains the entire normalized solutionQuery');
  }

  if (/\bSELECT\b[\s\S]*\bFROM\b/i.test(q.hint)) {
    reasons.push('Hint contains a SELECT ... FROM SQL statement');
  }

  if (/\bWITH\s+\w+\s+AS\s*\(/i.test(q.hint)) {
    reasons.push('Hint contains a WITH ... AS (...) CTE clause');
  }

  // Check for substantial multi-clause SQL snippets copied from solutionQuery
  const clauseMatch = normSol.match(/\b(where|join|group by|order by|having|over)\b.{18,}/);
  if (clauseMatch && clauseMatch[0].length >= 28 && normHint.includes(clauseMatch[0].slice(0, 28))) {
    reasons.push('Hint leaks a verbatim multi-clause SQL fragment from solutionQuery');
  }

  return reasons;
}

export function auditQuestionContent(questions: Question[] = allQuestionsFull): QuestionAuditReport {
  const titleMismatches: TitleMismatchFinding[] = [];
  const hintLeaks: HintLeakFinding[] = [];
  const shortExplanations: ShortExplanationFinding[] = [];
  const descBuckets = new Map<string, Array<{ id: string; title: string; description: string }>>();

  for (const q of questions) {
    const titleReasons = checkTitleMismatch(q);
    if (titleReasons.length > 0) {
      titleMismatches.push({
        id: q.id,
        title: q.title,
        description: q.description,
        reasons: titleReasons,
      });
    }

    const hintReasons = checkHintLeak(q);
    if (hintReasons.length > 0) {
      hintLeaks.push({
        id: q.id,
        title: q.title,
        hint: q.hint,
        reasons: hintReasons,
      });
    }

    const expLen = (q.explanation || '').trim().length;
    if (expLen < 100) {
      shortExplanations.push({
        id: q.id,
        title: q.title,
        length: expLen,
        explanation: q.explanation || '',
      });
    }

    const normDesc = q.description
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, ' ');
    const list = descBuckets.get(normDesc) ?? [];
    list.push({ id: q.id, title: q.title, description: q.description });
    descBuckets.set(normDesc, list);
  }

  const duplicateDescriptions: DuplicateDescriptionFinding[] = [];
  for (const [normalizedDescription, group] of descBuckets.entries()) {
    if (group.length > 1) {
      duplicateDescriptions.push({
        normalizedDescription,
        questions: group,
      });
    }
  }

  return {
    totalQuestions: questions.length,
    titleMismatches,
    hintLeaks,
    shortExplanations,
    duplicateDescriptions,
  };
}

export function formatMarkdownReport(report: QuestionAuditReport): string {
  const lines: string[] = [];
  const totalFlags =
    report.titleMismatches.length +
    report.hintLeaks.length +
    report.shortExplanations.length +
    report.duplicateDescriptions.length;

  lines.push('# Question Content Audit Report');
  lines.push('');
  lines.push(`Audited **${report.totalQuestions}** questions. Total flagged findings: **${totalFlags}**.`);
  lines.push('');
  lines.push('| Audit Category | Flagged Count |');
  lines.push('| --- | ---: |');
  lines.push(`| Title / Description Intent Mismatches | ${report.titleMismatches.length} |`);
  lines.push(`| Hints Containing Solution Text | ${report.hintLeaks.length} |`);
  lines.push(`| Explanations Under 100 Characters | ${report.shortExplanations.length} |`);
  lines.push(`| Duplicate Description Groups | ${report.duplicateDescriptions.length} |`);
  lines.push('');

  lines.push('## 1. Title vs. Description Intent Mismatches');
  lines.push('');
  if (report.titleMismatches.length === 0) {
    lines.push('No title/description mismatches detected.');
  } else {
    lines.push('| ID | Title | Description | Reasons |');
    lines.push('| --- | --- | --- | --- |');
    for (const item of report.titleMismatches) {
      const esc = (s: string) => s.replace(/\|/g, '\\|').replace(/\n/g, ' ');
      lines.push(
        `| ${item.id} | ${esc(item.title)} | ${esc(item.description)} | ${esc(item.reasons.join('; '))} |`
      );
    }
  }
  lines.push('');

  lines.push('## 2. Hints Containing Solution Text');
  lines.push('');
  if (report.hintLeaks.length === 0) {
    lines.push('No hints containing solution text detected.');
  } else {
    for (const item of report.hintLeaks) {
      lines.push(`- **${item.id}** (${item.title}): ${item.reasons.join('; ')} — \`${item.hint}\``);
    }
  }
  lines.push('');

  lines.push('## 3. Explanations Under 100 Characters');
  lines.push('');
  if (report.shortExplanations.length === 0) {
    lines.push('All explanations meet the >= 100 character minimum.');
  } else {
    for (const item of report.shortExplanations) {
      lines.push(`- **${item.id}** (${item.title}): ${item.length} chars — "${item.explanation}"`);
    }
  }
  lines.push('');

  lines.push('## 4. Duplicate Descriptions');
  lines.push('');
  if (report.duplicateDescriptions.length === 0) {
    lines.push('No duplicate descriptions detected.');
  } else {
    for (const group of report.duplicateDescriptions) {
      const ids = group.questions.map((q) => `${q.id} (${q.title})`).join(', ');
      lines.push(`- **Group**: ${ids}`);
      lines.push(`  - Description: "${group.questions[0].description}"`);
    }
  }
  lines.push('');

  return lines.join('\n');
}

const isMain = process.argv[1] && process.argv[1].endsWith('audit-question-content.ts');
if (isMain) {
  const report = auditQuestionContent();
  const markdown = formatMarkdownReport(report);
  console.log(markdown);

  const strictMode = process.argv.includes('--strict');
  const hasIssues =
    report.titleMismatches.length > 0 ||
    report.hintLeaks.length > 0 ||
    report.shortExplanations.length > 0 ||
    report.duplicateDescriptions.length > 0;
  if (strictMode && hasIssues) {
    process.exit(1);
  }
}
