import { AutocompleteSuggestion } from '../utils/sqlAutocomplete';

export type AutocompleteState =
  | {
      status: 'closed';
      suggestions: [];
      selectedIndex: 0;
      hasMovedDownInPopup: false;
      wordRange: { start: number; end: number };
      popupPos: { top: number; left: number };
      suppressedAtPos: null;
    }
  | {
      status: 'open';
      suggestions: AutocompleteSuggestion[];
      selectedIndex: number;
      hasMovedDownInPopup: boolean;
      wordRange: { start: number; end: number };
      popupPos: { top: number; left: number };
      suppressedAtPos: null;
    }
  | {
      status: 'suppressed';
      suggestions: [];
      selectedIndex: 0;
      hasMovedDownInPopup: false;
      wordRange: { start: number; end: number };
      popupPos: { top: number; left: number };
      suppressedAtPos: number;
    };

export type AutocompleteAction =
  | {
      type: 'OPEN_OR_UPDATE';
      suggestions: AutocompleteSuggestion[];
      wordRange: { start: number; end: number };
      popupPos: { top: number; left: number };
      cursorPos: number;
      force?: boolean;
    }
  | { type: 'MOVE_DOWN' }
  | { type: 'MOVE_UP' }
  | { type: 'SUPPRESS'; cursorPos: number }
  | { type: 'ACCEPT' }
  | { type: 'CLOSE' };

export const INITIAL_AUTOCOMPLETE_STATE: AutocompleteState = {
  status: 'closed',
  suggestions: [],
  selectedIndex: 0,
  hasMovedDownInPopup: false,
  wordRange: { start: 0, end: 0 },
  popupPos: { top: 40, left: 60 },
  suppressedAtPos: null,
};

export function autocompleteReducer(
  state: AutocompleteState,
  action: AutocompleteAction
): AutocompleteState {
  switch (action.type) {
    case 'OPEN_OR_UPDATE': {
      if (action.suggestions.length === 0) {
        return state.status === 'closed' ? state : INITIAL_AUTOCOMPLETE_STATE;
      }
      if (
        state.status === 'suppressed' &&
        state.suppressedAtPos === action.cursorPos &&
        !action.force
      ) {
        return state;
      }
      return {
        status: 'open',
        suggestions: action.suggestions,
        selectedIndex: 0,
        hasMovedDownInPopup: false,
        wordRange: action.wordRange,
        popupPos: action.popupPos,
        suppressedAtPos: null,
      };
    }

    case 'MOVE_DOWN': {
      if (state.status !== 'open' || state.suggestions.length === 0) {
        return state;
      }
      return {
        ...state,
        hasMovedDownInPopup: true,
        selectedIndex:
          state.suggestions.length > 1
            ? (state.selectedIndex + 1) % state.suggestions.length
            : 0,
      };
    }

    case 'MOVE_UP': {
      if (state.status !== 'open' || state.suggestions.length === 0) {
        return state;
      }
      return {
        ...state,
        hasMovedDownInPopup: true,
        selectedIndex:
          state.selectedIndex === 0
            ? state.suggestions.length - 1
            : state.selectedIndex - 1,
      };
    }

    case 'SUPPRESS': {
      return {
        status: 'suppressed',
        suggestions: [],
        selectedIndex: 0,
        hasMovedDownInPopup: false,
        wordRange: { start: 0, end: 0 },
        popupPos: state.popupPos,
        suppressedAtPos: action.cursorPos,
      };
    }

    case 'ACCEPT':
    case 'CLOSE': {
      return state.status === 'closed' ? state : INITIAL_AUTOCOMPLETE_STATE;
    }

    default:
      return state;
  }
}
