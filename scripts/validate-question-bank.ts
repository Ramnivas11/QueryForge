import assert from 'node:assert/strict';
import { allQuestionsFull } from './generated/fullBank';
import { getDatabaseSchema } from '../src/data/schemas';
import { isAnswerLeakingOrInvalid } from '../src/utils/starterQueries';
import { Difficulty } from '../src/types/sql';

const difficulties = new Set<Difficulty>(['Easy', 'Medium', 'Hard']);
const ids = new Set<string>();
const slugs = new Set<string>();
const issues: string[] = [];

for (const question of allQuestionsFull) {
  const fail = (field: string, reason: string) =>
    issues.push(`${question.id || '<missing id>'}.${field}: ${reason}`);

  if (!question.id?.trim()) fail('id', 'required');
  else if (ids.has(question.id)) fail('id', 'duplicate');
  else ids.add(question.id);
  if (!question.slug?.trim()) fail('slug', 'required');
  else if (slugs.has(question.slug)) fail('slug', 'duplicate');
  else slugs.add(question.slug);
  if (!question.title?.trim()) fail('title', 'required');
  if (!difficulties.has(question.difficulty)) fail('difficulty', 'unknown value');
  if (!question.description?.trim()) fail('description', 'required');
  if (!question.databaseId || !getDatabaseSchema(question.databaseId)) {
    fail('databaseId', `unknown schema ${String(question.databaseId)}`);
  }
  if (!question.solutionQuery?.trim()) fail('solutionQuery', 'required');
  if (!question.hint?.trim()) fail('hint', 'required');
  if (!question.explanation?.trim()) fail('explanation', 'required');
  if (question.requiredColumns?.some((column) => !column.trim())) {
    fail('requiredColumns', 'contains an empty column name');
  }
  if (
    question.starterQuery &&
    isAnswerLeakingOrInvalid(question.starterQuery, question.solutionQuery)
  ) {
    fail('starterQuery', 'unsafe or answer leaking');
  }
}

assert.equal(allQuestionsFull.length, 368, 'Unexpected question count');
if (issues.length > 0) {
  console.error(`Question validation failed (${issues.length} issue(s)):`);
  for (const issue of issues) console.error(`- ${issue}`);
  process.exitCode = 1;
} else {
  console.log(
    `✓ Validated ${allQuestionsFull.length} questions, ${ids.size} unique IDs, ${slugs.size} unique slugs, and schema references.`
  );
}
