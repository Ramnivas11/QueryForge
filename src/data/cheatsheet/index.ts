import { Topic } from '../../types/sql';
import { allQuestions } from '../questions';
import { CheatSection } from './types';
import { cheatSectionsPart1 } from './sectionsPart1';
import { cheatSectionsPart2 } from './sectionsPart2';
import { cheatSectionsPart3 } from './sectionsPart3';

export * from './types';

export const VALID_SQL_TOPICS: ReadonlySet<Topic> = new Set<Topic>([
  'Fundamentals & SELECT',
  'WHERE & Filtering',
  'Sorting & Pagination',
  'Aggregate Functions',
  'GROUP BY & HAVING',
  'INNER & Multi-Table Joins',
  'LEFT & Outer Joins',
  'Subqueries & EXISTS',
  'Common Table Expressions',
  'CASE & Conditionals',
  'NULL Handling & Coalesce',
  'String Functions',
  'Date & Time Functions',
  'Set Operations (UNION/EXCEPT)',
  'Window Functions & Ranking',
  'Window Offsets (LEAD/LAG)',
  'Duplicates & Data Cleansing',
  'Business Analytics',
  'Interview Challenges',
]);

export const allCheatSections: CheatSection[] = [
  ...cheatSectionsPart1,
  ...cheatSectionsPart2,
  ...cheatSectionsPart3,
];

const sectionByIdMap = new Map<string, CheatSection>(
  allCheatSections.map((sec) => [sec.id, sec])
);

export function getCheatSectionById(id: string): CheatSection | undefined {
  return sectionByIdMap.get(id);
}

export interface FlashcardItem {
  id: string;
  sectionId: string;
  sectionNumber: string;
  sectionTitle: string;
  term: string;
  definition: string;
  dialectNote?: string;
}

/**
 * Extracts all key terms and definitions across all cheatsheet sections for Spaced Flashcard mode.
 */
export function extractAllFlashcards(
  sections: CheatSection[] = allCheatSections
): FlashcardItem[] {
  const cards: FlashcardItem[] = [];
  sections.forEach((sec) => {
    sec.blocks.forEach((block, bIdx) => {
      if (block.type === 'definition') {
        block.terms.forEach((t, tIdx) => {
          cards.push({
            id: `${sec.id}-def-${bIdx}-${tIdx}`,
            sectionId: sec.id,
            sectionNumber: sec.number,
            sectionTitle: sec.title,
            term: t.term,
            definition: t.definition,
            dialectNote: t.dialectNote,
          });
        });
      }
    });
  });
  return cards;
}

export interface CheatsheetValidationReport {
  valid: boolean;
  sectionCount: number;
  quizQuestionCount: number;
  flashcardCount: number;
  errors: string[];
}

/**
 * Pure validation function that verifies:
 * 1. Every section has a unique non-empty id, title, and summary.
 * 2. Every section has at least one valid relatedTopic in VALID_SQL_TOPICS.
 * 3. Every relatedQuestionId exists in allQuestions.
 * 4. Every quiz question has options.length >= 2, a valid correctIndex (0 <= correctIndex < options.length), and an explanation.
 */
export function validateCheatsheetSections(
  sections: CheatSection[] = allCheatSections
): CheatsheetValidationReport {
  const errors: string[] = [];
  const seenIds = new Set<string>();
  const validQuestionIds = new Set(allQuestions.map((q) => q.id));
  let quizQuestionCount = 0;

  if (sections.length < 14) {
    errors.push(`Expected at least 14 cheatsheet sections, found ${sections.length}.`);
  }

  for (const sec of sections) {
    if (!sec.id || typeof sec.id !== 'string' || !sec.id.trim()) {
      errors.push(`Section is missing a valid id.`);
    } else if (seenIds.has(sec.id)) {
      errors.push(`Duplicate cheatsheet section id: "${sec.id}".`);
    } else {
      seenIds.add(sec.id);
    }

    if (!sec.title || !sec.title.trim()) {
      errors.push(`Section "${sec.id}" is missing a title.`);
    }

    if (!sec.summary || !sec.summary.trim()) {
      errors.push(`Section "${sec.id}" is missing a 30-second summary.`);
    }

    if (!Array.isArray(sec.relatedTopics) || sec.relatedTopics.length === 0) {
      errors.push(`Section "${sec.id}" must specify at least one relatedTopic.`);
    } else {
      for (const topic of sec.relatedTopics) {
        if (!VALID_SQL_TOPICS.has(topic)) {
          errors.push(
            `Section "${sec.id}" has invalid relatedTopic "${String(topic)}".`
          );
        }
      }
    }

    if (sec.relatedQuestionIds) {
      for (const qId of sec.relatedQuestionIds) {
        if (!validQuestionIds.has(qId)) {
          errors.push(
            `Section "${sec.id}" references non-existent questionId "${qId}".`
          );
        }
      }
    }

    for (const block of sec.blocks) {
      if (block.type === 'quiz') {
        if (!block.questions || block.questions.length < 3) {
          errors.push(
            `Quiz block "${block.title}" in section "${sec.id}" has fewer than 3 MCQs.`
          );
        }
        for (const q of block.questions) {
          quizQuestionCount++;
          if (!q.question || !q.question.trim()) {
            errors.push(`Quiz question "${q.id}" in "${sec.id}" has empty prompt.`);
          }
          if (!Array.isArray(q.options) || q.options.length < 2) {
            errors.push(
              `Quiz question "${q.id}" in "${sec.id}" must have at least 2 options.`
            );
          }
          if (
            typeof q.correctIndex !== 'number' ||
            q.correctIndex < 0 ||
            q.correctIndex >= q.options.length ||
            !q.options[q.correctIndex]
          ) {
            errors.push(
              `Quiz question "${q.id}" in "${sec.id}" has invalid correctIndex ${String(
                q.correctIndex
              )}.`
            );
          }
          if (!q.explanation || !q.explanation.trim()) {
            errors.push(
              `Quiz question "${q.id}" in "${sec.id}" is missing an explanation.`
            );
          }
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    sectionCount: sections.length,
    quizQuestionCount,
    flashcardCount: extractAllFlashcards(sections).length,
    errors,
  };
}

if (import.meta.env?.DEV) {
  const report = validateCheatsheetSections(allCheatSections);
  if (!report.valid) {
    throw new Error(
      `Cheatsheet data validation failed:\n${report.errors.join('\n')}`
    );
  }
}
