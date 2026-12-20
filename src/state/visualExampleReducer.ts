import { DatabaseId, ExecutionResult } from '../types/sql';

export type VisualExampleStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface VisualExampleState {
  status: VisualExampleStatus;
  questionId: string;
  databaseId: DatabaseId;
  requestId: number;
  selectedTableName: string;
  inspectorMode: 'data' | 'schema';
  rowSearchQuery: string;
  showAllExpectedRows: boolean;
  expectedOutput: ExecutionResult | null;
  liveTableData: Record<string, ExecutionResult>;
  error: string | null;
}

export type VisualExampleAction =
  | {
      type: 'SYNC_QUESTION';
      questionId: string;
      databaseId: DatabaseId;
      defaultTableName: string;
      requestId: number;
      cachedExpected: ExecutionResult | null;
      cachedTables: Record<string, ExecutionResult> | null;
    }
  | {
      type: 'LOAD_TABLES_READY';
      questionId: string;
      requestId: number;
      liveTableData: Record<string, ExecutionResult>;
    }
  | {
      type: 'LOAD_EXPECTED_READY';
      questionId: string;
      requestId: number;
      expectedOutput: ExecutionResult;
    }
  | {
      type: 'LOAD_COMPLETE';
      questionId: string;
      requestId: number;
    }
  | {
      type: 'LOAD_ERROR';
      questionId: string;
      requestId: number;
      error: string;
    }
  | {
      type: 'SELECT_TABLE';
      tableName: string;
    }
  | {
      type: 'SET_INSPECTOR_MODE';
      mode: 'data' | 'schema';
    }
  | {
      type: 'SET_ROW_SEARCH';
      query: string;
    }
  | {
      type: 'TOGGLE_SHOW_ALL_EXPECTED';
    };

export function createInitialVisualExampleState(params: {
  questionId: string;
  databaseId: DatabaseId;
  defaultTableName: string;
  cachedExpected: ExecutionResult | null;
  cachedTables: Record<string, ExecutionResult> | null;
}): VisualExampleState {
  const isReady = Boolean(params.cachedExpected && params.cachedTables);
  return {
    status: isReady ? 'ready' : 'idle',
    questionId: params.questionId,
    databaseId: params.databaseId,
    requestId: 0,
    selectedTableName: params.defaultTableName,
    inspectorMode: 'data',
    rowSearchQuery: '',
    showAllExpectedRows: false,
    expectedOutput: params.cachedExpected,
    liveTableData: params.cachedTables ?? {},
    error: null,
  };
}

export function visualExampleReducer(
  state: VisualExampleState,
  action: VisualExampleAction
): VisualExampleState {
  switch (action.type) {
    case 'SYNC_QUESTION': {
      const hasBothCaches = Boolean(action.cachedExpected && action.cachedTables);
      return {
        ...state,
        status: hasBothCaches ? 'ready' : 'loading',
        questionId: action.questionId,
        databaseId: action.databaseId,
        requestId: Math.max(state.requestId, action.requestId),
        selectedTableName: action.defaultTableName,
        rowSearchQuery: '',
        showAllExpectedRows: false,
        expectedOutput: action.cachedExpected,
        liveTableData: action.cachedTables ?? {},
        error: null,
      };
    }

    case 'LOAD_TABLES_READY': {
      if (
        action.questionId !== state.questionId ||
        action.requestId !== state.requestId
      ) {
        return state;
      }
      return {
        ...state,
        liveTableData: action.liveTableData,
      };
    }

    case 'LOAD_EXPECTED_READY': {
      if (
        action.questionId !== state.questionId ||
        action.requestId !== state.requestId
      ) {
        return state;
      }
      return {
        ...state,
        expectedOutput: action.expectedOutput,
      };
    }

    case 'LOAD_COMPLETE': {
      if (
        action.questionId !== state.questionId ||
        action.requestId !== state.requestId
      ) {
        return state;
      }
      return {
        ...state,
        status: 'ready',
        error: null,
      };
    }

    case 'LOAD_ERROR': {
      if (
        action.questionId !== state.questionId ||
        action.requestId !== state.requestId
      ) {
        return state;
      }
      return {
        ...state,
        status: 'error',
        error: action.error,
      };
    }

    case 'SELECT_TABLE': {
      if (state.selectedTableName === action.tableName && state.rowSearchQuery === '') {
        return state;
      }
      return {
        ...state,
        selectedTableName: action.tableName,
        rowSearchQuery: '',
      };
    }

    case 'SET_INSPECTOR_MODE': {
      if (state.inspectorMode === action.mode) {
        return state;
      }
      return {
        ...state,
        inspectorMode: action.mode,
      };
    }

    case 'SET_ROW_SEARCH': {
      if (state.rowSearchQuery === action.query) {
        return state;
      }
      return {
        ...state,
        rowSearchQuery: action.query,
      };
    }

    case 'TOGGLE_SHOW_ALL_EXPECTED': {
      return {
        ...state,
        showAllExpectedRows: !state.showAllExpectedRows,
      };
    }

    default:
      return state;
  }
}
