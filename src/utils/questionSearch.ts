import type { Question, QuestionCatalogEntry } from '../types/sql';

const searchTextCache = new Map<string, string>();
const indexedDescriptionIds = new Set<string>();

export function getQuestionSearchText(
  question: QuestionCatalogEntry | Question,
  indexedDescription?: string
): string {
  const hasIndexedDescription = indexedDescription !== undefined;
  const description = hasIndexedDescription
    ? indexedDescription
    : 'description' in question
      ? question.description
      : undefined;
  const cached = searchTextCache.get(question.id);
  if (cached && (description === undefined || indexedDescriptionIds.has(question.id))) {
    return cached;
  }

  const haystack = [
    question.id,
    question.title,
    question.topic,
    question.databaseId,
    question.domain ?? '',
    description ?? '',
  ]
    .join(' ')
    .toLowerCase();

  searchTextCache.set(question.id, haystack);
  if (description !== undefined) indexedDescriptionIds.add(question.id);
  return haystack;
}
