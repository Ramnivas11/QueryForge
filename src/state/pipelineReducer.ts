import { ExecutionResult } from '../types/sql';

export interface PipelineStage {
  id: string;
  stepNumber: number;
  clauseName: string;
  clauseSnippet: string;
  synthesizedSql: string;
  description: string;
  result: ExecutionResult | null;
  inputRowCount: number | null;
  outputRowCount: number;
}

export type PipelineDebuggerState =
  | {
      status: 'empty';
      requestId: number;
      stages: [];
      selectedStageIdx: 0;
      error: null;
    }
  | {
      status: 'building';
      requestId: number;
      stages: PipelineStage[];
      selectedStageIdx: number;
      error: null;
    }
  | {
      status: 'ready';
      requestId: number;
      stages: PipelineStage[];
      selectedStageIdx: number;
      error: null;
    }
  | {
      status: 'error';
      requestId: number;
      stages: PipelineStage[];
      selectedStageIdx: number;
      error: string;
    };

export type PipelineAction =
  | { type: 'SET_EMPTY'; requestId: number }
  | { type: 'START_BUILD'; requestId: number }
  | { type: 'BUILD_SUCCESS'; requestId: number; stages: PipelineStage[] }
  | { type: 'BUILD_ERROR'; requestId: number; error: string }
  | { type: 'SELECT_STAGE'; index: number };

export const INITIAL_PIPELINE_STATE: PipelineDebuggerState = {
  status: 'empty',
  requestId: 0,
  stages: [],
  selectedStageIdx: 0,
  error: null,
};

export function pipelineReducer(
  state: PipelineDebuggerState,
  action: PipelineAction
): PipelineDebuggerState {
  switch (action.type) {
    case 'SET_EMPTY': {
      if (action.requestId < state.requestId) {
        return state;
      }
      return {
        status: 'empty',
        requestId: action.requestId,
        stages: [],
        selectedStageIdx: 0,
        error: null,
      };
    }

    case 'START_BUILD': {
      if (action.requestId <= state.requestId) {
        return state;
      }
      return {
        status: 'building',
        requestId: action.requestId,
        stages: state.stages,
        selectedStageIdx: Math.min(
          state.selectedStageIdx,
          Math.max(0, state.stages.length - 1)
        ),
        error: null,
      };
    }

    case 'BUILD_SUCCESS': {
      if (action.requestId !== state.requestId) {
        return state;
      }
      if (action.stages.length === 0) {
        return {
          status: 'empty',
          requestId: action.requestId,
          stages: [],
          selectedStageIdx: 0,
          error: null,
        };
      }
      return {
        status: 'ready',
        requestId: action.requestId,
        stages: action.stages,
        selectedStageIdx: action.stages.length - 1,
        error: null,
      };
    }

    case 'BUILD_ERROR': {
      if (action.requestId !== state.requestId) {
        return state;
      }
      return {
        status: 'error',
        requestId: action.requestId,
        stages: [],
        selectedStageIdx: 0,
        error: action.error,
      };
    }

    case 'SELECT_STAGE': {
      if (state.status === 'empty' || state.stages.length === 0) {
        return state;
      }
      const clamped = Math.max(
        0,
        Math.min(action.index, state.stages.length - 1)
      );
      if (clamped === state.selectedStageIdx) {
        return state;
      }
      return {
        ...state,
        selectedStageIdx: clamped,
      };
    }

    default:
      return state;
  }
}
