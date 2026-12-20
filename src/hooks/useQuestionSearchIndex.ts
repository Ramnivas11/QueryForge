import { useEffect, useState } from 'react';

let questionSearchIndexPromise: Promise<Record<string, string>> | undefined;

/** Loads the larger description index only after a user starts searching. */
export function useQuestionSearchIndex(enabled: boolean): Record<string, string> | null {
  const [index, setIndex] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    if (!enabled || index) return;
    let active = true;
    questionSearchIndexPromise ??= import('../data/questions/searchIndex')
      .then((module) => module.questionDescriptions)
      .catch((error: unknown) => {
        questionSearchIndexPromise = undefined;
        console.error('Unable to load question search descriptions.', error);
        return {};
      });

    void questionSearchIndexPromise.then((loadedIndex) => {
      if (active) setIndex(loadedIndex);
    });

    return () => {
      active = false;
    };
  }, [enabled, index]);

  return index;
}
