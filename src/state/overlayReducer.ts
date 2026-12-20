import { TableDef } from '../types/sql';

export type OverlayState =
  | { kind: 'none' }
  | { kind: 'sidebar' }
  | { kind: 'shortcuts' }
  | { kind: 'command_palette' }
  | { kind: 'sample_data'; table: TableDef }
  | { kind: 'interview_setup' }
  | { kind: 'speed_run_setup' };

export type OverlayKind = OverlayState['kind'];

export type OverlayAction =
  | { type: 'OPEN_SIDEBAR' }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'OPEN_SHORTCUTS' }
  | { type: 'OPEN_COMMAND_PALETTE' }
  | { type: 'TOGGLE_COMMAND_PALETTE' }
  | { type: 'OPEN_SAMPLE_DATA'; table: TableDef }
  | { type: 'OPEN_INTERVIEW_SETUP' }
  | { type: 'OPEN_SPEED_RUN_SETUP' }
  | { type: 'CLOSE_IF_KIND'; kind: Exclude<OverlayKind, 'none'> }
  | { type: 'CLOSE_ALL' }
  | { type: 'PRESS_ESCAPE' };

export const INITIAL_OVERLAY_STATE: OverlayState = { kind: 'none' };

export function overlayReducer(
  state: OverlayState,
  action: OverlayAction
): OverlayState {
  switch (action.type) {
    case 'OPEN_SIDEBAR':
      return state.kind === 'sidebar' ? state : { kind: 'sidebar' };

    case 'TOGGLE_SIDEBAR':
      return state.kind === 'sidebar' ? { kind: 'none' } : { kind: 'sidebar' };

    case 'OPEN_SHORTCUTS':
      return state.kind === 'shortcuts' ? state : { kind: 'shortcuts' };

    case 'OPEN_COMMAND_PALETTE':
      return state.kind === 'command_palette'
        ? state
        : { kind: 'command_palette' };

    case 'TOGGLE_COMMAND_PALETTE':
      return state.kind === 'command_palette'
        ? { kind: 'none' }
        : { kind: 'command_palette' };

    case 'OPEN_SAMPLE_DATA':
      return { kind: 'sample_data', table: action.table };

    case 'OPEN_INTERVIEW_SETUP':
      return state.kind === 'interview_setup'
        ? state
        : { kind: 'interview_setup' };

    case 'OPEN_SPEED_RUN_SETUP':
      return state.kind === 'speed_run_setup'
        ? state
        : { kind: 'speed_run_setup' };

    case 'CLOSE_IF_KIND':
      return state.kind === action.kind ? { kind: 'none' } : state;

    case 'CLOSE_ALL':
    case 'PRESS_ESCAPE':
      return state.kind === 'none' ? state : { kind: 'none' };

    default:
      return state;
  }
}
