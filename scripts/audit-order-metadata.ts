import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { allQuestionsFull } from './generated/fullBank';
import { inferOrderByColumns } from './orderByInference';

const orderedQuestions = allQuestionsFull.filter((question) => question.orderMatters);
const inferred = orderedQuestions
  .map((question) => ({
    question,
    columns: inferOrderByColumns(question.solutionQuery, question.requiredColumns),
  }));
const supported = inferred.filter((entry) => entry.columns);
const unresolved = inferred.filter((entry) => !entry.columns);

const lines = [
  '# ORDER BY metadata inference audit',
  '',
  `Reviewed ${orderedQuestions.length} order-sensitive questions: ${supported.length} had simple output-column ordering inferred; ${unresolved.length} remain positional and require manual review.`,
  '',
  '## Safely inferred',
  '',
  '| Question | Inferred output columns |',
  '|---|---|',
  ...supported.map(
    ({ question, columns }) => `| ${question.id} — ${question.title} | ${columns!.join(', ')} |`
  ),
  '',
  '## Not inferred',
  '',
  'These questions keep their existing strict positional behavior. The query either lacks a simple top-level ORDER BY made only of output columns or requires an expression/identifier form that the conservative parser does not support.',
  '',
  '| Question | Reason / ORDER BY excerpt |',
  '|---|---|',
  ...unresolved.map(({ question }) => {
    const match = /\border\s+by\b[\s\S]{0,100}/i.exec(question.solutionQuery);
    const excerpt = (match?.[0] ?? 'No recognizable ORDER BY text')
      .replaceAll('|', '\\|')
      .replaceAll('\n', ' ');
    return `| ${question.id} — ${question.title} | ${excerpt} |`;
  }),
  '',
  'Inference uses only simple identifier terms that match required output columns. It does not parse arbitrary SQL expressions, collations, or quoted output aliases. Generated metadata lists the output columns; expected result groups preserve the reference query’s ASC/DESC and SQLite NULL ordering. Questions with deterministic tie-breakers retain those columns in the metadata, making those groups positional at that level.',
  '',
];

const here = path.dirname(fileURLToPath(import.meta.url));
const outputDir = path.resolve(here, 'generated');
fs.mkdirSync(outputDir, { recursive: true });
const output = path.join(outputDir, 'ORDER_BY_INFERENCE.md');
fs.writeFileSync(output, lines.join('\n'), 'utf8');
console.log(`ORDER_BY_TOTAL=${orderedQuestions.length} INFERRED=${supported.length} UNRESOLVED=${unresolved.length}`);
console.log(`Wrote ${output}`);
