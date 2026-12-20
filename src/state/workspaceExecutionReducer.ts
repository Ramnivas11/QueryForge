import { ExecutionResult, ValidationResult } from '../types/sql';

export type WorkspaceRightTab =
  | 'output'
  | 'pipeline'
  | 'diff'
  | 'diagnostics'
  | 'plan'
  | 'expected';

export type WorkspaceMobileTab = 'problem' | 'editor' | 'output';

export type WorkspaceExecutionPhase =
  | 'idle'
  | 'running_query'
  | 'explaining_plan'
  | 'validating_submission'
  | 'previewing_expected';

export interface WorkspaceExecutionState {
  phase: WorkspaceExecutionPhase;
  questionId: string;
  activeRequestSeq: number;
  queryResult: ExecutionResult | null;
  expectedResult: ExecutionResult | null;
  validationResult: ValidationResult | null;
  planResult: ExecutionResult | null;
  showSolvedStamp: boolean;
  activeRightTab: WorkspaceRightTab;
  mobileTab: WorkspaceMobileTab;
}

export type WorkspaceExecutionAction =
  | {
      type: 'SWITCH_QUESTION';
      questionId: string;
      requestSeq: number;
    }
  | {
      type: 'BEGIN_RUN_QUERY';
      questionId: string;
      requestSeq: number;
    }
  | {
      type: 'RESOLVE_RUN_QUERY';
      questionId: string;
      requestSeq: number;
      result: ExecutionResult;
    }
  | {
      type: 'FAIL_RUN_QUERY';
      questionId: string;
      requestSeq: number;
      error: string;
    }
  | {
      type: 'BEGIN_EXPLAIN_PLAN';
      questionId: string;
      requestSeq: number;
    }
  | {
      type: 'RESOLVE_EXPLAIN_PLAN';
      questionId: string;
      requestSeq: number;
      result: ExecutionResult;
    }
  | {
      type: 'FAIL_EXPLAIN_PLAN';
      questionId: string;
      requestSeq: number;
      error: string;
    }
  | {
      type: 'BEGIN_VALIDATION';
      questionId: string;
      requestSeq: number;
    }
  | {
      type: 'RESOLVE_VALIDATION';
      questionId: string;
      requestSeq: number;
      validationResult: ValidationResult;
    }
  | {
      type: 'FAIL_VALIDATION';
      questionId: string;
      requestSeq: number;
      error: string;
    }
  | {
      type: 'BEGIN_PREVIEW_EXPECTED';
      questionId: string;
      requestSeq: number;
    }
  | {
      type: 'RESOLVE_PREVIEW_EXPECTED';
      questionId: string;
      requestSeq: number;
      result: ExecutionResult;
    }
  | {
      type: 'FAIL_PREVIEW_EXPECTED';
      questionId: string;
      requestSeq: number;
    }
  | {
      type: 'ABORT_INFLIGHT';
      questionId: string;
      requestSeq: number;
    }
  | {
      type: 'RESET_DB_SUCCESS';
      questionId: string;
    }
  | {
      type: 'RESET_DB_ERROR';
      questionId: string;
      error: string;
    }
  | { type: 'SET_RIGHT_TAB'; tab: WorkspaceRightTab }
  | { type: 'SET_MOBILE_TAB'; tab: WorkspaceMobileTab }
  | { type: 'SET_SHOW_SOLVED_STAMP'; show: boolean }
  | { type: 'OPEN_PIPELINE_DEBUGGER' };

export function createInitialWorkspaceExecutionState(
  questionId: string
): WorkspaceExecutionState {
  return {
    phase: 'idle',
    questionId,
    activeRequestSeq: 0,
    queryResult: null,
    expectedResult: null,
    validationResult: null,
    planResult: null,
    showSolvedStamp: false,
    activeRightTab: 'output',
    mobileTab: 'problem',
  };
}

export function selectIsExecuting(state: WorkspaceExecutionState): boolean {
  return (
    state.phase === 'running_query' || state.phase === 'explaining_plan'
  );
}

export function selectIsValidating(state: WorkspaceExecutionState): boolean {
  return state.phase === 'validating_submission';
}

export function selectIsPreviewingExpected(
  state: WorkspaceExecutionState
): boolean {
  return state.phase === 'previewing_expected';
}

function isMatchingActiveRequest(
  state: WorkspaceExecutionState,
  questionId: string,
  requestSeq: number,
  expectedPhase: WorkspaceExecutionPhase
): boolean {
  return (
    state.phase === expectedPhase &&
    state.questionId === questionId &&
    state.activeRequestSeq === requestSeq
  );
}

function buildErrorExecutionResult(error: string): ExecutionResult {
  return {
    success: false,
    columns: [],
    values: [],
    executionTimeMs: 0,
    rowCount: 0,
    error,
  };
}

export function workspaceExecutionReducer(
  state: WorkspaceExecutionState,
  action: WorkspaceExecutionAction
): WorkspaceExecutionState {
  switch (action.type) {
    case 'SWITCH_QUESTION': {
      return {
        ...state,
        phase: 'idle',
        questionId: action.questionId,
        activeRequestSeq: Math.max(state.activeRequestSeq, action.requestSeq),
        queryResult: null,
        expectedResult: null,
        validationResult: null,
        planResult: null,
        showSolvedStamp: false,
        activeRightTab: 'output',
      };
    }

    case 'BEGIN_RUN_QUERY': {
      if (
        action.questionId !== state.questionId ||
        action.requestSeq <= state.activeRequestSeq
      ) {
        return state;
      }
      return {
        ...state,
        phase: 'running_query',
        activeRequestSeq: action.requestSeq,
        showSolvedStamp: false,
        activeRightTab: 'output',
        mobileTab: 'output',
      };
    }

    case 'RESOLVE_RUN_QUERY': {
      if (
        !isMatchingActiveRequest(
          state,
          action.questionId,
          action.requestSeq,
          'running_query'
        )
      ) {
        return state;
      }
      return {
        ...state,
        phase: 'idle',
        queryResult: action.result,
      };
    }

    case 'FAIL_RUN_QUERY': {
      if (
        !isMatchingActiveRequest(
          state,
          action.questionId,
          action.requestSeq,
          'running_query'
        )
      ) {
        return state;
      }
      return {
        ...state,
        phase: 'idle',
        queryResult: buildErrorExecutionResult(action.error),
      };
    }

    case 'BEGIN_EXPLAIN_PLAN': {
      if (
        action.questionId !== state.questionId ||
        action.requestSeq <= state.activeRequestSeq
      ) {
        return state;
      }
      return {
        ...state,
        phase: 'explaining_plan',
        activeRequestSeq: action.requestSeq,
        showSolvedStamp: false,
        activeRightTab: 'plan',
        mobileTab: 'output',
      };
    }

    case 'RESOLVE_EXPLAIN_PLAN': {
      if (
        !isMatchingActiveRequest(
          state,
          action.questionId,
          action.requestSeq,
          'explaining_plan'
        )
      ) {
        return state;
      }
      return {
        ...state,
        phase: 'idle',
        planResult: action.result,
      };
    }

    case 'FAIL_EXPLAIN_PLAN': {
      if (
        !isMatchingActiveRequest(
          state,
          action.questionId,
          action.requestSeq,
          'explaining_plan'
        )
      ) {
        return state;
      }
      return {
        ...state,
        phase: 'idle',
        planResult: buildErrorExecutionResult(action.error),
      };
    }

    case 'BEGIN_VALIDATION': {
      if (
        action.questionId !== state.questionId ||
        action.requestSeq <= state.activeRequestSeq
      ) {
        return state;
      }
      return {
        ...state,
        phase: 'validating_submission',
        activeRequestSeq: action.requestSeq,
        showSolvedStamp: false,
        activeRightTab: 'diagnostics',
        mobileTab: 'output',
      };
    }

    case 'RESOLVE_VALIDATION': {
      if (
        !isMatchingActiveRequest(
          state,
          action.questionId,
          action.requestSeq,
          'validating_submission'
        )
      ) {
        return state;
      }
      const isPass = action.validationResult.status === 'correct';
      return {
        ...state,
        phase: 'idle',
        validationResult: action.validationResult,
        expectedResult:
          action.validationResult.expectedResult ?? state.expectedResult,
        queryResult: action.validationResult.userResult ?? state.queryResult,
        showSolvedStamp: isPass,
        activeRightTab: isPass ? state.activeRightTab : 'diff',
      };
    }

    case 'FAIL_VALIDATION': {
      if (
        !isMatchingActiveRequest(
          state,
          action.questionId,
          action.requestSeq,
          'validating_submission'
        )
      ) {
        return state;
      }
      return {
        ...state,
        phase: 'idle',
        validationResult: {
          status: 'error',
          message: action.error,
          executionTimeMs: 0,
        },
        showSolvedStamp: false,
      };
    }

    case 'BEGIN_PREVIEW_EXPECTED': {
      if (
        action.questionId !== state.questionId ||
        action.requestSeq <= state.activeRequestSeq
      ) {
        return state;
      }
      return {
        ...state,
        phase: 'previewing_expected',
        activeRequestSeq: action.requestSeq,
        activeRightTab: 'expected',
      };
    }

    case 'RESOLVE_PREVIEW_EXPECTED': {
      if (
        !isMatchingActiveRequest(
          state,
          action.questionId,
          action.requestSeq,
          'previewing_expected'
        )
      ) {
        return state;
      }
      return {
        ...state,
        phase: 'idle',
        expectedResult: action.result,
      };
    }

    case 'FAIL_PREVIEW_EXPECTED': {
      if (
        !isMatchingActiveRequest(
          state,
          action.questionId,
          action.requestSeq,
          'previewing_expected'
        )
      ) {
        return state;
      }
      return {
        ...state,
        phase: 'idle',
      };
    }

    case 'ABORT_INFLIGHT': {
      if (
        action.questionId !== state.questionId ||
        action.requestSeq !== state.activeRequestSeq ||
        state.phase === 'idle'
      ) {
        return state;
      }
      return {
        ...state,
        phase: 'idle',
      };
    }

    case 'RESET_DB_SUCCESS': {
      if (action.questionId !== state.questionId) {
        return state;
      }
      return {
        ...state,
        queryResult: null,
      };
    }

    case 'RESET_DB_ERROR': {
      if (action.questionId !== state.questionId) {
        return state;
      }
      return {
        ...state,
        queryResult: buildErrorExecutionResult(action.error),
        activeRightTab: 'output',
        mobileTab: 'output',
      };
    }

    case 'SET_RIGHT_TAB': {
      if (state.activeRightTab === action.tab) return state;
      return {
        ...state,
        activeRightTab: action.tab,
      };
    }

    case 'SET_MOBILE_TAB': {
      if (state.mobileTab === action.tab) return state;
      return {
        ...state,
        mobileTab: action.tab,
      };
    }

    case 'SET_SHOW_SOLVED_STAMP': {
      if (state.showSolvedStamp === action.show) return state;
      return {
        ...state,
        showSolvedStamp: action.show,
      };
    }

    case 'OPEN_PIPELINE_DEBUGGER': {
      return {
        ...state,
        activeRightTab: 'pipeline',
        mobileTab: 'output',
      };
    }

    default:
      return state;
  }
}
