import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from 'react';
import { Question } from '../types/sql';
import { getQuestionStarterQuery } from '../utils/starterQueries';
import { getJSON, safeLocalStorage } from '../utils/safeStorage';

export const DRAFTS_STORAGE_KEY = 'queryforge_drafts_v2';
export const DEFAULT_DRAFT_DEBOUNCE_MS = 400;
export const DEFAULT_QUERY_TEMPLATE =
  '-- Write your SQL query below\nSELECT \n  *\nFROM \n  ;';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export interface DraftStorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface SqlEditorDraftMetrics {
  keystrokeCount: number;
  commitCount: number;
  storageWriteCount: number;
  subscriberNotificationCount: number;
}

export interface SqlEditorDraftStoreOptions {
  initialQuestion: Question;
  initialDrafts?: Record<string, string>;
  storageKey?: string;
  debounceMs?: number;
  storage?: DraftStorageAdapter | null;
  onCommitDrafts?: (
    drafts: Record<string, string>,
    questionId: string,
    sql: string
  ) => void;
}

export interface SqlEditorDraftStore {
  /** Synchronously returns the latest SQL text in the active editor. */
  getSql(): string;
  /**
   * Returns the SQL to display for `question` during render.
   * If `question.id` matches the active question, returns `currentSql`.
   * If `question.id` just changed on this render pass before `switchQuestion` effect runs,
   * returns the saved draft or starter query for `question` without mutating state during render.
   */
  getSqlForRender(question: Question): string;
  /** Returns the currently active question ID. */
  getActiveQuestionId(): string;
  /** Returns the latest draft for a given question (including uncommitted active text). */
  getDraftForQuestion(questionId: string): string | undefined;
  /** Returns all drafts, including any uncommitted active draft. */
  getAllDrafts(): Record<string, string>;
  /** Returns the committed drafts map reference without cloning. */
  getCommittedDrafts(): Record<string, string>;
  /** True when a debounced draft write is currently pending. */
  hasPendingWrite(): boolean;
  /** Returns the configured debounce delay in milliseconds. */
  getDebounceMs(): number;
  /** Updates the debounce delay in milliseconds (300–500 ms recommended). */
  setDebounceMs(ms: number): void;
  /**
   * Updates the active SQL draft on keystroke:
   * - Updates `currentSql` synchronously
   * - Notifies editor subscribers immediately
   * - Debounces saving to `draftsMap`, parent state, and `localStorage`
   */
  setDraft(newSql: string): void;
  /**
   * Immediately updates the SQL draft and flushes it to `draftsMap` and `localStorage`
   * (used for Format, Reset, Undo Reset, Load Solution, and Snippet Insertion).
   */
  setDraftImmediate(newSql: string, targetQuestionId?: string): void;
  /**
   * Immediately flushes any pending debounced draft write for the active question
   * to `draftsMap`, parent callback, and `localStorage`.
   */
  flush(): boolean;
  /**
   * Flushes any pending draft for the outgoing question, switches the active question ID,
   * and restores the saved draft or starter query for `nextQuestion`.
   */
  switchQuestion(nextQuestion: Question): string;
  /**
   * Inserts a SQL snippet into the current editor SQL and flushes immediately.
   */
  insertSnippet(snippet: string): string;
  /**
   * Formats the current SQL using the provided formatter function and flushes immediately.
   */
  formatCurrentSql(formatter: (sql: string) => string): string;
  /**
   * Resets the current question's SQL back to its safe starter query and flushes immediately.
   */
  resetCurrentSql(question: Question): {
    starterSql: string;
    previousSql: string;
    didChange: boolean;
  };
  /**
   * Replaces the entire drafts map (e.g. on backup import) and updates the active editor.
   */
  replaceAllDrafts(
    newDrafts: Record<string, string>,
    currentQuestion: Question
  ): void;
  /** Subscribes a listener to active editor SQL changes. */
  subscribe(listener: () => void): () => void;
  /** Returns diagnostic counters for performance and regression tests. */
  getMetrics(): SqlEditorDraftMetrics;
  /** Resets diagnostic counters. */
  resetMetrics(): void;
  /** Flushes pending work and clears timers. */
  dispose(): void;
}

function getDefaultStorage(): DraftStorageAdapter | null {
  return typeof window !== 'undefined' ? safeLocalStorage : null;
}

export function loadDraftsFromStorage(
  storage: DraftStorageAdapter | null = getDefaultStorage(),
  storageKey: string = DRAFTS_STORAGE_KEY
): Record<string, string> {
  if (!storage) return {};
  const parsed = getJSON<unknown>(storageKey, {}, storage);
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
    ? (parsed as Record<string, string>)
    : {};
}

export function createSqlEditorDraftStore(
  options: SqlEditorDraftStoreOptions
): SqlEditorDraftStore {
  const storageKey = options.storageKey ?? DRAFTS_STORAGE_KEY;
  const storage =
    options.storage !== undefined ? options.storage : getDefaultStorage();
  let debounceMs = Math.max(
    0,
    options.debounceMs ?? DEFAULT_DRAFT_DEBOUNCE_MS
  );
  const onCommitDrafts = options.onCommitDrafts;

  let draftsMap: Record<string, string> = options.initialDrafts
    ? { ...options.initialDrafts }
    : loadDraftsFromStorage(storage, storageKey);

  let activeQuestionId: string = options.initialQuestion.id;
  const initialSavedDraft = draftsMap[activeQuestionId];
  let currentSql: string =
    initialSavedDraft !== undefined
      ? initialSavedDraft
      : getQuestionStarterQuery(options.initialQuestion);

  let isDirty = false;
  let hasUserEditedCurrentQuestion = initialSavedDraft !== undefined;
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;

  const listeners = new Set<() => void>();

  const metrics: SqlEditorDraftMetrics = {
    keystrokeCount: 0,
    commitCount: 0,
    storageWriteCount: 0,
    subscriberNotificationCount: 0,
  };

  function notifySubscribers(): void {
    metrics.subscriberNotificationCount++;
    for (const listener of listeners) {
      listener();
    }
  }

  function persistToStorage(mapToSave: Record<string, string>): void {
    if (!storage) return;
    try {
      storage.setItem(storageKey, JSON.stringify(mapToSave));
      metrics.storageWriteCount++;
    } catch {
      // ignore quota errors
    }
  }

  function clearPendingTimer(): void {
    if (debounceTimer !== null) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
  }

  function commitQuestionDraft(questionId: string, sql: string): boolean {
    if (draftsMap[questionId] === sql) {
      return false;
    }
    draftsMap = {
      ...draftsMap,
      [questionId]: sql,
    };
    metrics.commitCount++;
    persistToStorage(draftsMap);
    onCommitDrafts?.(draftsMap, questionId, sql);
    return true;
  }

  function flush(): boolean {
    clearPendingTimer();
    if (!isDirty) {
      return false;
    }
    isDirty = false;
    return commitQuestionDraft(activeQuestionId, currentSql);
  }

  function setDraft(newSql: string): void {
    if (newSql === currentSql) {
      return;
    }
    currentSql = newSql;
    isDirty = true;
    hasUserEditedCurrentQuestion = true;
    metrics.keystrokeCount++;

    notifySubscribers();

    clearPendingTimer();
    if (debounceMs <= 0) {
      flush();
    } else {
      debounceTimer = setTimeout(() => {
        debounceTimer = null;
        flush();
      }, debounceMs);
    }
  }

  function setDraftImmediate(newSql: string, targetQuestionId?: string): void {
    clearPendingTimer();
    const qId = targetQuestionId ?? activeQuestionId;

    if (qId === activeQuestionId) {
      const sqlChanged = currentSql !== newSql;
      currentSql = newSql;
      isDirty = false;
      hasUserEditedCurrentQuestion = true;
      if (sqlChanged) {
        notifySubscribers();
      }
    }

    commitQuestionDraft(qId, newSql);
  }

  function switchQuestion(nextQuestion: Question): string {
    if (nextQuestion.id === activeQuestionId) {
      // If details for the current question just finished loading and the user
      // has not yet edited or saved a draft for this question, refresh starter SQL.
      if (
        !hasUserEditedCurrentQuestion &&
        !isDirty &&
        draftsMap[activeQuestionId] === undefined
      ) {
        const refreshedStarter = getQuestionStarterQuery(nextQuestion);
        if (refreshedStarter !== currentSql) {
          currentSql = refreshedStarter;
          notifySubscribers();
        }
      }
      return currentSql;
    }

    // 1. Flush any pending debounced draft for the outgoing question first
    flush();

    // 2. Switch active question ID and restore saved draft or starter query
    activeQuestionId = nextQuestion.id;
    const saved = draftsMap[activeQuestionId];
    const nextSql =
      saved !== undefined ? saved : getQuestionStarterQuery(nextQuestion);

    const sqlChanged = currentSql !== nextSql;
    currentSql = nextSql;
    isDirty = false;
    hasUserEditedCurrentQuestion = saved !== undefined;

    if (sqlChanged) {
      notifySubscribers();
    }
    return currentSql;
  }

  function getSqlForRender(question: Question): string {
    if (question.id === activeQuestionId) {
      return currentSql;
    }
    const saved = draftsMap[question.id];
    return saved !== undefined ? saved : getQuestionStarterQuery(question);
  }

  function insertSnippet(snippet: string): string {
    const prev = currentSql;
    const trimmed = prev.trim();
    const isStarterOnly =
      !trimmed || trimmed === DEFAULT_QUERY_TEMPLATE.trim();
    const isFullStatement = /^\s*(SELECT|WITH)\b/i.test(snippet);
    const nextSql =
      isStarterOnly || isFullStatement
        ? snippet
        : `${prev.trimEnd()}\n${snippet}`;

    setDraftImmediate(nextSql);
    return nextSql;
  }

  function formatCurrentSql(formatter: (sql: string) => string): string {
    const formatted = formatter(currentSql);
    setDraftImmediate(formatted);
    return formatted;
  }

  function resetCurrentSql(question: Question): {
    starterSql: string;
    previousSql: string;
    didChange: boolean;
  } {
    const previousSql = currentSql;
    const starterSql = getQuestionStarterQuery(question);
    const didChange = previousSql.trim() !== starterSql.trim();
    setDraftImmediate(starterSql, question.id);
    return { starterSql, previousSql, didChange };
  }

  function replaceAllDrafts(
    newDrafts: Record<string, string>,
    currentQuestion: Question
  ): void {
    clearPendingTimer();
    isDirty = false;
    draftsMap = { ...newDrafts };
    metrics.commitCount++;
    persistToStorage(draftsMap);
    onCommitDrafts?.(draftsMap, activeQuestionId, currentSql);

    activeQuestionId = currentQuestion.id;
    const saved = draftsMap[activeQuestionId];
    const nextSql =
      saved !== undefined ? saved : getQuestionStarterQuery(currentQuestion);
    const sqlChanged = currentSql !== nextSql;
    currentSql = nextSql;
    hasUserEditedCurrentQuestion = saved !== undefined;
    if (sqlChanged) {
      notifySubscribers();
    }
  }

  function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  function getAllDrafts(): Record<string, string> {
    if (isDirty && draftsMap[activeQuestionId] !== currentSql) {
      return {
        ...draftsMap,
        [activeQuestionId]: currentSql,
      };
    }
    return draftsMap;
  }

  function getDraftForQuestion(questionId: string): string | undefined {
    if (
      questionId === activeQuestionId &&
      (isDirty || hasUserEditedCurrentQuestion)
    ) {
      return currentSql;
    }
    return draftsMap[questionId];
  }

  return {
    getSql: () => currentSql,
    getSqlForRender,
    getActiveQuestionId: () => activeQuestionId,
    getDraftForQuestion,
    getAllDrafts,
    getCommittedDrafts: () => draftsMap,
    hasPendingWrite: () => isDirty || debounceTimer !== null,
    getDebounceMs: () => debounceMs,
    setDebounceMs: (ms: number) => {
      debounceMs = Math.max(0, ms);
    },
    setDraft,
    setDraftImmediate,
    flush,
    switchQuestion,
    insertSnippet,
    formatCurrentSql,
    resetCurrentSql,
    replaceAllDrafts,
    subscribe,
    getMetrics: () => ({ ...metrics }),
    resetMetrics: () => {
      metrics.keystrokeCount = 0;
      metrics.commitCount = 0;
      metrics.storageWriteCount = 0;
      metrics.subscriberNotificationCount = 0;
    },
    dispose: () => {
      flush();
      listeners.clear();
    },
  };
}

/**
 * Root-level hook that creates and manages the SqlEditorDraftStore without subscribing
 * the root component (`App.tsx`) to keystroke-level re-renders.
 */
export function useSqlEditorDraftStore(options: {
  currentQuestion: Question;
  debounceMs?: number;
  onCommitDrafts?: (
    drafts: Record<string, string>,
    questionId: string,
    sql: string
  ) => void;
}): SqlEditorDraftStore {
  const onCommitRef = useRef(options.onCommitDrafts);
  onCommitRef.current = options.onCommitDrafts;

  const storeRef = useRef<SqlEditorDraftStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = createSqlEditorDraftStore({
      initialQuestion: options.currentQuestion,
      debounceMs: options.debounceMs ?? DEFAULT_DRAFT_DEBOUNCE_MS,
      onCommitDrafts: (drafts, qId, sql) => {
        onCommitRef.current?.(drafts, qId, sql);
      },
    });
  }

  const store = storeRef.current;

  useEffect(() => {
    if (options.debounceMs !== undefined) {
      store.setDebounceMs(options.debounceMs);
    }
  }, [store, options.debounceMs]);

  // Synchronize question switches before paint so outgoing drafts flush immediately
  // and incoming question drafts/starters restore deterministically.
  useIsomorphicLayoutEffect(() => {
    store.switchQuestion(options.currentQuestion);
  }, [
    store,
    options.currentQuestion.id,
    options.currentQuestion.solutionQuery,
  ]);

  // Flush any pending draft changes when the user leaves, reloads, or hides the page
  useEffect(() => {
    const handleFlushOnLeave = () => {
      store.flush();
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        store.flush();
      }
    };

    window.addEventListener('beforeunload', handleFlushOnLeave);
    window.addEventListener('pagehide', handleFlushOnLeave);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      store.flush();
      window.removeEventListener('beforeunload', handleFlushOnLeave);
      window.removeEventListener('pagehide', handleFlushOnLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [store]);

  return store;
}

/**
 * Workspace-level hook that subscribes `WorkspaceView` to the active SQL draft.
 * Typing in `SqlEditor` only triggers re-renders in the subscribed workspace component,
 * keeping `App.tsx` and unrelated navigation/sidebar trees idle.
 */
export function useSqlEditorDraft(
  store: SqlEditorDraftStore | undefined,
  currentQuestion: Question,
  fallbackSql: string = ''
): [string, (newSql: string) => void] {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (!store) return () => {};
      return store.subscribe(onStoreChange);
    },
    [store]
  );

  const getSnapshot = useCallback(() => {
    if (!store) return fallbackSql;
    return store.getSqlForRender(currentQuestion);
  }, [store, currentQuestion, fallbackSql]);

  const editorSql = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  // Flush any pending draft if WorkspaceView unmounts (e.g. route navigation to /problems or /roadmap)
  useEffect(() => {
    return () => {
      store?.flush();
    };
  }, [store]);

  const setDraft = useCallback(
    (newSql: string) => {
      store?.setDraft(newSql);
    },
    [store]
  );

  return [editorSql, setDraft];
}
