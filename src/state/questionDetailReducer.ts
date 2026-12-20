import { Question } from '../types/sql';

export type QuestionDetailEntryState =
  | { status: 'loading' }
  | { status: 'ready'; question: Question }
  | { status: 'error'; error: string };

export interface QuestionDetailState {
  activeQuestionId: string;
  entriesById: Record<string, QuestionDetailEntryState>;
}

export type QuestionDetailAction =
  | {
      type: 'ACTIVATE_QUESTION';
      questionId: string;
      cachedQuestion?: Question;
    }
  | {
      type: 'START_LOAD';
      questionId: string;
    }
  | {
      type: 'LOAD_SUCCESS';
      questionId: string;
      question: Question;
    }
  | {
      type: 'LOAD_ERROR';
      questionId: string;
      error: string;
    };

export function createInitialQuestionDetailState(
  initialQuestionId: string,
  cachedQuestion?: Question
): QuestionDetailState {
  return {
    activeQuestionId: initialQuestionId,
    entriesById: cachedQuestion
      ? {
          [initialQuestionId]: {
            status: 'ready',
            question: cachedQuestion,
          },
        }
      : {},
  };
}

export function selectActiveQuestionDetail(
  state: QuestionDetailState,
  questionId: string = state.activeQuestionId
): Question | undefined {
  const entry = state.entriesById[questionId];
  return entry?.status === 'ready' ? entry.question : undefined;
}

export function selectIsQuestionDetailLoading(
  state: QuestionDetailState,
  questionId: string,
  isWorkspaceRoute: boolean
): boolean {
  const entry = state.entriesById[questionId];
  if (entry?.status === 'ready' || entry?.status === 'error') {
    return false;
  }
  if (entry?.status === 'loading') {
    return true;
  }
  return isWorkspaceRoute;
}

export function questionDetailReducer(
  state: QuestionDetailState,
  action: QuestionDetailAction
): QuestionDetailState {
  switch (action.type) {
    case 'ACTIVATE_QUESTION': {
      const existing = state.entriesById[action.questionId];
      const nextEntries =
        action.cachedQuestion && existing?.status !== 'ready'
          ? {
              ...state.entriesById,
              [action.questionId]: {
                status: 'ready' as const,
                question: action.cachedQuestion,
              },
            }
          : state.entriesById;

      if (
        state.activeQuestionId === action.questionId &&
        nextEntries === state.entriesById
      ) {
        return state;
      }

      return {
        activeQuestionId: action.questionId,
        entriesById: nextEntries,
      };
    }

    case 'START_LOAD': {
      const existing = state.entriesById[action.questionId];
      if (existing?.status === 'ready' || existing?.status === 'loading') {
        return state;
      }
      return {
        ...state,
        entriesById: {
          ...state.entriesById,
          [action.questionId]: { status: 'loading' },
        },
      };
    }

    case 'LOAD_SUCCESS': {
      return {
        ...state,
        entriesById: {
          ...state.entriesById,
          [action.questionId]: {
            status: 'ready',
            question: action.question,
          },
        },
      };
    }

    case 'LOAD_ERROR': {
      const existing = state.entriesById[action.questionId];
      if (existing?.status === 'ready') {
        return state;
      }
      return {
        ...state,
        entriesById: {
          ...state.entriesById,
          [action.questionId]: {
            status: 'error',
            error: action.error,
          },
        },
      };
    }

    default:
      return state;
  }
}
