import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { inferOrderByColumns } from './orderByInference';
import { extendedInterviewQuestions } from '../src/data/questions/extendedQuestions';
import {
  generateContextualStarterHeader,
  isAnswerLeakingOrInvalid,
} from '../src/utils/starterQueries';
import { getQuestionDomain } from '../src/utils/questionEnricher';
import {
  DatabaseId,
  Difficulty,
  Question,
  QuestionCatalogEntry,
  QuestionDetail,
  Topic,
} from '../src/types/sql';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

function slugifyTitle(title: string): string {
  return title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x00-\x7F]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}


export function buildAuthoritativeQuestions(): Question[] {
  const baseQuestions: Question[] = [];
  let currentId = 1;

  function addQ(
    title: string,
    difficulty: Difficulty,
    topic: Topic,
    databaseId: DatabaseId,
    description: string,
    requiredColumns: string[],
    orderMatters: boolean,
    starterQuery: string,
    solutionQuery: string,
    hint: string,
    explanation: string
  ) {
    const id = `q-${String(currentId).padStart(3, '0')}`;
    currentId++;
    baseQuestions.push({
      id,
      title,
      difficulty,
      topic,
      databaseId,
      description,
      requiredColumns,
      orderMatters,
      starterQuery: starterQuery || '',
      solutionQuery,
      hint,
      explanation,
    });
  }

  const loadDefAll = require('./questions_def_all.cjs');
  loadDefAll(addQ);

  const combined: Question[] = [...baseQuestions, ...extendedInterviewQuestions];

  // Assign deterministic slugs and ensure non-leaking starter queries
  const seenBaseSlugs = new Set<string>();
  const finalSlugs = new Set<string>();

  for (const q of combined) {
    const cleanId = q.id.trim().toLowerCase();
    const base = slugifyTitle(q.title) || cleanId;
    const candidate = seenBaseSlugs.has(base) ? `${base}-${cleanId}` : base;
    seenBaseSlugs.add(base);

    if (finalSlugs.has(candidate)) {
      throw new Error(`Duplicate slug "${candidate}" detected for question ${q.id}`);
    }
    finalSlugs.add(candidate);
    q.slug = candidate;

    q.domain = getQuestionDomain(q);
    if (q.numericId === undefined) {
      q.numericId = parseInt(q.id.replace(/\D/g, ''), 10) || 0;
    }
    if (isAnswerLeakingOrInvalid(q.starterQuery, q.solutionQuery)) {
      q.starterQuery = generateContextualStarterHeader(q);
    }
  }

  return combined;
}

export function generateQuestionBankFiles() {
  const questions = buildAuthoritativeQuestions();
  console.log(`Processing ${questions.length} authoritative questions...`);

  if (questions.length !== 368) {
    throw new Error(`Expected exactly 368 questions, got ${questions.length}`);
  }

  const questionsDir = path.resolve(__dirname, '../src/data/questions');
  const detailsDir = path.resolve(questionsDir, 'details');
  fs.mkdirSync(detailsDir, { recursive: true });

  const catalog: QuestionCatalogEntry[] = [];

  for (const q of questions) {
    const orderBy = q.orderMatters
      ? inferOrderByColumns(q.solutionQuery, q.requiredColumns)
      : undefined;
    const catalogEntry: QuestionCatalogEntry = {
      id: q.id,
      slug: q.slug,
      title: q.title,
      difficulty: q.difficulty,
      topic: q.topic,
      databaseId: q.databaseId,
      domain: q.domain,
      numericId: q.numericId,
      orderMatters: q.orderMatters,
      ...(orderBy ? { orderBy } : {}),
    };
    catalog.push(catalogEntry);

    const detail: QuestionDetail = {
      id: q.id,
      description: q.description,
      requiredColumns: q.requiredColumns,
      orderMatters: q.orderMatters,
      ...(orderBy ? { orderBy } : {}),
      starterQuery: q.starterQuery,
      solutionQuery: q.solutionQuery,
      hint: q.hint,
      explanation: q.explanation,
      scenario: q.scenario,
      constraints: q.constraints,
      hints: q.hints,
      pitfalls: q.pitfalls,
      walkthroughSteps: q.walkthroughSteps,
    };

    const detailFilePath = path.join(detailsDir, `${q.id}.ts`);
    const detailContent = `import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = ${JSON.stringify(detail, null, 2)};

export default detail;
`;
    fs.writeFileSync(detailFilePath, detailContent, 'utf8');
  }

  // Write catalog.ts
  const catalogFilePath = path.join(questionsDir, 'catalog.ts');
  const catalogContent = `// Auto-generated lightweight question catalog (368 questions)
import { QuestionCatalogEntry, Topic } from '../../types/sql';

export const questionCatalog: QuestionCatalogEntry[] = ${JSON.stringify(catalog, null, 2)};

const catalogByIdMap = new Map<string, QuestionCatalogEntry>();
const catalogBySlugMap = new Map<string, QuestionCatalogEntry>();

for (const entry of questionCatalog) {
  catalogByIdMap.set(entry.id, entry);
  if (entry.slug) {
    catalogBySlugMap.set(entry.slug, entry);
  }
}

export function getCatalogEntryById(id: string): QuestionCatalogEntry | undefined {
  return catalogByIdMap.get(id);
}

export function getCatalogEntryBySlug(slug: string): QuestionCatalogEntry | undefined {
  if (!slug) return undefined;
  const normalized = decodeURIComponent(slug).trim().toLowerCase();
  return catalogBySlugMap.get(normalized);
}

export const questionTopics: Topic[] = Array.from(
  new Set(questionCatalog.map((q) => q.topic))
) as Topic[];
`;
  fs.writeFileSync(catalogFilePath, catalogContent, 'utf8');

  // Keep full prompt text out of the initial catalog; search loads this index on demand.
  const searchIndexFilePath = path.join(questionsDir, 'searchIndex.ts');
  const questionDescriptions = Object.fromEntries(
    questions.map((question) => [question.id, question.description])
  );
  const searchIndexContent = `// Generated by scripts/generate-question-bank.ts. Loaded only when question search is used.
export const questionDescriptions: Record<string, string> = ${JSON.stringify(questionDescriptions, null, 2)};
`;
  fs.writeFileSync(searchIndexFilePath, searchIndexContent, 'utf8');

  // Write fullBank.ts for synchronous testing and full validation
  const generatedDir = path.resolve(__dirname, 'generated');
  fs.mkdirSync(generatedDir, { recursive: true });
  const fullBankFilePath = path.join(generatedDir, 'fullBank.ts');
  const fullBankContent = `// Auto-generated complete question bank with 368 questions for testing and validation
import { Question } from '../../src/types/sql';

export const allQuestionsFull: Question[] = ${JSON.stringify(questions, null, 2)};

const fullByIdMap = new Map<string, Question>();
for (const q of allQuestionsFull) {
  fullByIdMap.set(q.id, q);
}

export function getFullQuestionById(id: string): Question | undefined {
  return fullByIdMap.get(id);
}
`;
  fs.writeFileSync(fullBankFilePath, fullBankContent, 'utf8');

  console.log(`Successfully generated:`);
  console.log(` - ${catalog.length} catalog entries in src/data/questions/catalog.ts`);
  console.log(` - ${questions.length} detail modules in src/data/questions/details/*.ts`);
  console.log(` - Full question bank in scripts/generated/fullBank.ts`);
}

if (process.argv[1] && process.argv[1].endsWith('generate-question-bank.ts')) {
  generateQuestionBankFiles();
}
