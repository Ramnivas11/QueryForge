// Lightweight question catalog and on-demand detail loader
import { QuestionCatalogEntry } from '../../types/sql';
import {
  getCatalogEntryById,
  getCatalogEntryBySlug,
  questionCatalog,
  questionTopics,
} from './catalog';

export {
  questionCatalog,
  questionTopics,
  getCatalogEntryById,
  getCatalogEntryBySlug,
};

// Backwards-compatible alias for catalog consumers
export const allQuestions: QuestionCatalogEntry[] = questionCatalog;

export function getQuestionById(
  id: string
): QuestionCatalogEntry | undefined {
  return getCatalogEntryById(id);
}

// Lazy question detail loaders
export {
  loadQuestionDetail,
  getCachedQuestion,
  preloadQuestionDetail,
  preloadQuestionDetails,
  clearQuestionDetailCache,
} from './loader';
