import { Question, QuestionCatalogEntry } from '../types/sql';
import { allQuestions } from '../data/questions';

/**
 * Pure helper: deterministically converts a question title into a lowercase,
 * ASCII, hyphen-separated URL slug.
 * Example: "All Active Employees" -> "all-active-employees"
 */
export function slugifyTitle(title: string): string {
  return title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x00-\x7F]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

/**
 * Pure, test-friendly function that assigns deterministic slugs to a list of questions.
 * If two titles produce the same base slug, the colliding question appends `-${id}` (e.g. `q-045`).
 * Ensures all resulting slugs are unique and throws in development if any collision remains.
 */
export function buildQuestionSlugs<
  T extends { id: string; title: string; slug?: string }
>(questions: readonly T[]): Array<T & { slug: string }> {
  const seenBaseSlugs = new Set<string>();
  const finalSlugs = new Set<string>();

  return questions.map((q) => {
    const cleanId = q.id.trim().toLowerCase();
    const base = slugifyTitle(q.title) || cleanId;

    const candidate = seenBaseSlugs.has(base) ? `${base}-${cleanId}` : base;
    seenBaseSlugs.add(base);

    if (finalSlugs.has(candidate)) {
      const isDev =
        typeof import.meta !== 'undefined' && import.meta.env
          ? Boolean(import.meta.env.DEV)
          : true;
      if (isDev) {
        throw new Error(
          `[QueryForge] Duplicate question slug detected: "${candidate}" (question id: ${q.id})`
        );
      }
    }

    finalSlugs.add(candidate);
    (q as T & { slug: string }).slug = candidate;
    return Object.assign(q, { slug: candidate });
  });
}

// Initialize slugs across allQuestions once at module load
const enrichedQuestions = buildQuestionSlugs(allQuestions);

const slugByIdMap = new Map<string, string>();
const questionBySlugMap = new Map<string, QuestionCatalogEntry>();

for (const q of enrichedQuestions) {
  slugByIdMap.set(q.id, q.slug);
  questionBySlugMap.set(q.slug, q);
}

/**
 * Returns the deterministic URL slug for a given question.
 */
export function getSlug(
  question: Pick<QuestionCatalogEntry, 'id' | 'title'> & { slug?: string }
): string {
  if (question.slug) {
    return question.slug;
  }
  const mapped = slugByIdMap.get(question.id);
  if (mapped) {
    return mapped;
  }
  return slugifyTitle(question.title) || question.id.toLowerCase();
}

/**
 * Looks up a question by its URL slug. Returns undefined if the slug does not exist.
 */
export function getQuestionBySlug(
  slug: string | undefined
): QuestionCatalogEntry | undefined {
  if (!slug) return undefined;
  const normalized = decodeURIComponent(slug).trim().toLowerCase();
  return questionBySlugMap.get(normalized);
}
