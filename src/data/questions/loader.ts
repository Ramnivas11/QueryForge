import { Question, QuestionDetail } from '../../types/sql';
import { getCatalogEntryById } from './catalog';

let detailModules: Record<
  string,
  () => Promise<{ default: QuestionDetail }>
> = {};
try {
  // Vite statically transforms `import.meta.glob(...)` into a map of chunk loaders.
  // Direct Node.js execution (`tsx`) skips Vite transforms and hits the catch fallback cleanly.
  detailModules = import.meta.glob<{ default: QuestionDetail }>('./details/*.ts');
} catch {
  detailModules = {};
}

// In-memory bounded cache for loaded details and full question composite objects
const MAX_CACHED_DETAILS = 128;
const detailCache = new Map<string, QuestionDetail>();
const fullQuestionCache = new Map<string, Question>();
const inflightLoads = new Map<string, Promise<Question>>();

function touchLru(id: string) {
  const detail = detailCache.get(id);
  const full = fullQuestionCache.get(id);
  if (detail && full) {
    // Re-insert at end of Map to maintain LRU eviction order
    detailCache.delete(id);
    detailCache.set(id, detail);
    fullQuestionCache.delete(id);
    fullQuestionCache.set(id, full);
  }
}

function enforceCacheLimits() {
  while (detailCache.size > MAX_CACHED_DETAILS) {
    const oldestKey = detailCache.keys().next().value;
    if (!oldestKey) break;
    detailCache.delete(oldestKey);
    fullQuestionCache.delete(oldestKey);
  }
}

/**
 * Synchronous lookup for already-loaded questions.
 * Returns undefined if the question detail has not yet been fetched.
 */
export function getCachedQuestion(id: string): Question | undefined {
  if (fullQuestionCache.has(id)) {
    touchLru(id);
    return fullQuestionCache.get(id);
  }
  return undefined;
}

/**
 * Asynchronously loads the complete Question (catalog metadata + lazy problem detail)
 * using static module discovery and in-memory caching with inflight deduplication.
 */
export async function loadQuestionDetail(id: string): Promise<Question> {
  const cached = getCachedQuestion(id);
  if (cached) {
    return cached;
  }

  const existingInflight = inflightLoads.get(id);
  if (existingInflight) {
    return existingInflight;
  }

  const loadPromise = (async () => {
    try {
      const catalogEntry = getCatalogEntryById(id);
      if (!catalogEntry) {
        throw new Error(`[QueryForge] Question "${id}" not found in catalog.`);
      }

      let detail = detailCache.get(id);
      if (!detail) {
        const modulePath = `./details/${id}.ts`;
        const importer = detailModules[modulePath];
        if (importer) {
          const mod = await importer();
          detail = mod.default;
        } else {
          // Node.js test environment fallback
          const mod = (await import(/* @vite-ignore */ modulePath)) as {
            default?: QuestionDetail;
            detail?: QuestionDetail;
          };
          detail = mod.default || mod.detail;
          if (!detail) {
            throw new Error(
              `[QueryForge] Detail module not found for question ID: "${id}" (path: ${modulePath})`
            );
          }
        }
        detailCache.set(id, detail);
      }

      const fullQuestion: Question = {
        ...catalogEntry,
        ...detail,
      };

      fullQuestionCache.set(id, fullQuestion);
      enforceCacheLimits();
      return fullQuestion;
    } finally {
      inflightLoads.delete(id);
    }
  })();

  inflightLoads.set(id, loadPromise);
  return loadPromise;
}

/**
 * Preloads question details in the background without blocking the UI.
 * Useful for preloading adjacent questions in problem sequences.
 */
export function preloadQuestionDetail(id: string): void {
  if (!fullQuestionCache.has(id) && !inflightLoads.has(id)) {
    loadQuestionDetail(id).catch(() => {
      // Background preload failures are non-fatal
    });
  }
}

/**
 * Preloads a batch of question details (e.g., next 3 questions).
 */
export function preloadQuestionDetails(ids: string[]): void {
  for (const id of ids) {
    preloadQuestionDetail(id);
  }
}

/**
 * Resets the in-memory question detail cache (primarily for test environments).
 */
export function clearQuestionDetailCache(): void {
  detailCache.clear();
  fullQuestionCache.clear();
  inflightLoads.clear();
}
