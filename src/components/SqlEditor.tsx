import React, { useRef, useState, useReducer, useMemo, useEffect } from 'react';
import { DatabaseSchema } from '../types/sql';
import {
  getAutocompleteSuggestions,
  AutocompleteSuggestion,
} from '../utils/sqlAutocomplete';
import {
  autocompleteReducer,
  INITIAL_AUTOCOMPLETE_STATE,
} from '../state/autocompleteReducer';
import {
  getDetectedSqliteVersion,
  subscribeSqliteVersion,
} from '../engine/sqlEngine';
import {
  Table,
  Columns,
  Sparkles,
  Plus,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import {
  extractSchemaTableSet,
  getSqlTokenClassName,
  resolveSqlSyntaxTheme,
  SQL_SYNTAX_THEMES,
  tokenizeSql,
} from '../utils/sqlSyntaxTheme';

interface SqlEditorProps {
  value: string;
  onChange: (val: string) => void;
  onRun: () => void;
  onCheck: () => void;
  isDark?: boolean;
  schema?: DatabaseSchema | null;
}

const AUTO_CLOSE_PAIRS: Record<string, string> = {
  '(': ')',
  '[': ']',
  "'": "'",
  '"': '"',
};

const CLOSING_CHARS = new Set([')', ']', "'", '"']);

/**
 * Renders tokenized SQL spans styled via Paper (light) / Ink (dark) CSS tokens.
 */
function renderHighlightedSql(
  code: string,
  schemaTableNames: ReadonlySet<string>
): React.ReactNode[] {
  const tokens = tokenizeSql(code, schemaTableNames);
  const nodes: React.ReactNode[] = tokens.map((token, idx) => {
    const className = getSqlTokenClassName(token.type);
    if (!className) {
      return token.value;
    }
    return (
      <span key={idx} className={className}>
        {token.value}
      </span>
    );
  });

  if (code.endsWith('\n')) {
    nodes.push(' ');
  }

  return nodes;
}

/**
 * Replaces a text range in a textarea using document.execCommand('insertText') when supported
 * so browser native undo/redo history is preserved, falling back to controlled state update.
 */
function replaceRangePreservingUndo(
  textarea: HTMLTextAreaElement,
  currentValue: string,
  rangeStart: number,
  rangeEnd: number,
  replacement: string,
  onChange: (val: string) => void,
  nextSelStart?: number,
  nextSelEnd?: number
): void {
  textarea.focus();
  textarea.setSelectionRange(rangeStart, rangeEnd);

  let execSucceeded = false;
  try {
    if (typeof document.execCommand === 'function') {
      execSucceeded = document.execCommand('insertText', false, replacement);
    }
  } catch {
    execSucceeded = false;
  }

  const expectedValue =
    currentValue.slice(0, rangeStart) +
    replacement +
    currentValue.slice(rangeEnd);

  if (!execSucceeded || textarea.value !== expectedValue) {
    onChange(expectedValue);
  }

  const finalStart = nextSelStart ?? rangeStart + replacement.length;
  const finalEnd = nextSelEnd ?? finalStart;

  requestAnimationFrame(() => {
    textarea.focus();
    textarea.setSelectionRange(finalStart, finalEnd);
  });
}

export const SqlEditor: React.FC<SqlEditorProps> = React.memo(({
  value,
  onChange,
  onRun,
  onCheck,
  isDark = true,
  schema = null,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const highlightPreRef = useRef<HTMLPreElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);
  const activeLineRef = useRef<HTMLDivElement>(null);

  const sqlTheme = resolveSqlSyntaxTheme(isDark);
  const schemaTableSet = useMemo(() => extractSchemaTableSet(schema), [schema]);

  const [sqliteVersion, setSqliteVersion] = useState<string>(() =>
    getDetectedSqliteVersion()
  );

  useEffect(() => {
    return subscribeSqliteVersion((ver) => {
      setSqliteVersion(ver);
    });
  }, []);

  // Cursor line & col tracking
  const [cursorPos, setCursorPos] = useState<{ line: number; col: number }>({
    line: 1,
    col: 1,
  });
  const [activeTokenTable, setActiveTokenTable] = useState<string | null>(null);
  const [showTokenBar, setShowTokenBar] = useState(true);

  // Autocomplete state machine
  const [autocomplete, dispatchAutocomplete] = useReducer(
    autocompleteReducer,
    INITIAL_AUTOCOMPLETE_STATE
  );
  const {
    suggestions,
    selectedIndex,
    hasMovedDownInPopup,
    wordRange,
    popupPos,
  } = autocomplete;
  const showAutocomplete = autocomplete.status === 'open';

  const lineCount = useMemo(() => {
    let count = 1;
    for (let i = 0; i < value.length; i++) {
      if (value.charCodeAt(i) === 10) count++;
    }
    return count;
  }, [value]);

  const highlightedNodes = useMemo(
    () => renderHighlightedSql(value, schemaTableSet),
    [value, schemaTableSet]
  );

  useEffect(() => {
    if (activeLineRef.current) {
      const scrollTop = textareaRef.current?.scrollTop ?? 0;
      const offsetY = 12 + (cursorPos.line - 1) * 24 - scrollTop;
      activeLineRef.current.style.transform = `translate3d(0, ${offsetY}px, 0)`;
    }
  }, [cursorPos.line]);

  // Synchronize scroll between textarea, highlight layer, active line, and line numbers
  const handleScroll = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = ta.scrollTop;
    }
    if (highlightPreRef.current) {
      highlightPreRef.current.scrollTop = ta.scrollTop;
      highlightPreRef.current.scrollLeft = ta.scrollLeft;
    }
    if (activeLineRef.current) {
      const offsetY = 12 + (cursorPos.line - 1) * 24 - ta.scrollTop;
      activeLineRef.current.style.transform = `translate3d(0, ${offsetY}px, 0)`;
    }
  };

  const updateCursorTelemetry = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    const pos = ta.selectionStart || 0;
    const text = ta.value;
    let line = 1;
    let lastNewlineIdx = -1;
    for (let i = 0; i < pos; i++) {
      if (text.charCodeAt(i) === 10) {
        line++;
        lastNewlineIdx = i;
      }
    }
    const col = pos - lastNewlineIdx;
    setCursorPos((prev) =>
      prev.line === line && prev.col === col ? prev : { line, col }
    );
  };

  const insertTokenAtCursor = (tokenText: string) => {
    const ta = textareaRef.current;
    if (!ta) {
      onChange(value + (value.endsWith(' ') ? '' : ' ') + tokenText);
      return;
    }
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const before = value.slice(0, start);
    const needsLeadingSpace =
      before.length > 0 && !/[\s(,.]$/.test(before);
    const insertStr = (needsLeadingSpace ? ' ' : '') + tokenText;
    const nextCursor = start + insertStr.length;

    replaceRangePreservingUndo(
      ta,
      value,
      start,
      end,
      insertStr,
      onChange,
      nextCursor,
      nextCursor
    );
    updateCursorTelemetry();
  };

  const updateAutocomplete = (force = false) => {
    updateCursorTelemetry();
    const textarea = textareaRef.current;
    if (!textarea) return;

    const currentText = textarea.value;
    const pos = textarea.selectionStart;
    const {
      suggestions: list,
      wordStart,
      wordEnd,
      queryWord,
    } = getAutocompleteSuggestions(currentText, pos, schema);

    if (list.length > 0 && queryWord.length >= 1) {
      const textBeforeCursor = currentText.substring(0, pos);
      const currentLines = textBeforeCursor.split('\n');
      const currentLineIdx = currentLines.length - 1;
      const currentCol = currentLines[currentLineIdx].length;

      const lineHeight = 24;
      const charWidth = 8.4;

      const containerWidth = textarea.clientWidth || 260;
      const popupWidth = Math.min(280, Math.max(180, containerWidth - 16));
      const rawLeft = 12 + currentCol * charWidth - textarea.scrollLeft;
      const clampedLeft = Math.max(
        8,
        Math.min(rawLeft, Math.max(8, containerWidth - popupWidth - 8))
      );

      const top = Math.min(
        (currentLineIdx + 1) * lineHeight + 12 - textarea.scrollTop,
        Math.max(48, (textarea.clientHeight || 240) - 180)
      );

      dispatchAutocomplete({
        type: 'OPEN_OR_UPDATE',
        suggestions: list,
        wordRange: { start: wordStart, end: wordEnd },
        popupPos: { top: Math.max(top, 36), left: clampedLeft },
        cursorPos: pos,
        force,
      });
    } else {
      dispatchAutocomplete({ type: 'CLOSE' });
    }
  };

  const applySuggestion = (suggestion: AutocompleteSuggestion) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const newCursor = wordRange.start + suggestion.insertText.length;
    dispatchAutocomplete({ type: 'ACCEPT' });

    replaceRangePreservingUndo(
      textarea,
      value,
      wordRange.start,
      wordRange.end,
      suggestion.insertText,
      onChange,
      newCursor,
      newCursor
    );
    updateCursorTelemetry();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    // 1. Autocomplete keyboard navigation
    if (showAutocomplete && suggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        dispatchAutocomplete({ type: 'MOVE_DOWN' });
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        dispatchAutocomplete({ type: 'MOVE_UP' });
        return;
      }
      if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        applySuggestion(suggestions[selectedIndex]);
        return;
      }
      if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        if (hasMovedDownInPopup) {
          e.preventDefault();
          applySuggestion(suggestions[selectedIndex]);
          return;
        } else {
          dispatchAutocomplete({ type: 'CLOSE' });
        }
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        dispatchAutocomplete({ type: 'SUPPRESS', cursorPos: start });
        return;
      }
    }

    // 2. Run Query: Ctrl+Enter or Cmd+Enter
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      dispatchAutocomplete({ type: 'CLOSE' });
      onRun();
      return;
    }

    // 3. Check Answer: Ctrl+Shift+Enter or Cmd+Shift+Enter
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && e.shiftKey) {
      e.preventDefault();
      dispatchAutocomplete({ type: 'CLOSE' });
      onCheck();
      return;
    }

    // 4. Toggle '--' line comments on selected lines: Ctrl+/ or Cmd+/
    if ((e.ctrlKey || e.metaKey) && e.key === '/') {
      e.preventDefault();
      const lineStart = value.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
      const effectiveEnd =
        end > start && value[end - 1] === '\n' ? end - 1 : end;
      const nextNewline = value.indexOf('\n', effectiveEnd);
      const lineEnd = nextNewline === -1 ? value.length : nextNewline;

      const block = value.slice(lineStart, lineEnd);
      const blockLines = block.split('\n');
      const nonEmptyLines = blockLines.filter((l) => l.trim().length > 0);
      const allCommented =
        nonEmptyLines.length > 0 &&
        nonEmptyLines.every((l) => /^\s*--/.test(l));

      const toggledLines = blockLines.map((line) => {
        if (allCommented) {
          return line.replace(/^(\s*)--\s?/, '$1');
        }
        return `-- ${line}`;
      });

      const replacement = toggledLines.join('\n');
      replaceRangePreservingUndo(
        textarea,
        value,
        lineStart,
        lineEnd,
        replacement,
        onChange,
        lineStart,
        lineStart + replacement.length
      );
      updateCursorTelemetry();
      return;
    }

    // 5. Tab / Shift+Tab indentation and multi-line block indent/outdent
    if (e.key === 'Tab') {
      e.preventDefault();
      const isMultiLine =
        start !== end && value.slice(start, end).includes('\n');

      if (e.shiftKey || isMultiLine) {
        const lineStart = value.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
        const effectiveEnd =
          end > start && value[end - 1] === '\n' ? end - 1 : end;
        const nextNewline = value.indexOf('\n', effectiveEnd);
        const lineEnd = nextNewline === -1 ? value.length : nextNewline;

        const block = value.slice(lineStart, lineEnd);
        const blockLines = block.split('\n');

        const transformedLines = blockLines.map((line) => {
          if (e.shiftKey) {
            if (line.startsWith('  ')) return line.slice(2);
            if (line.startsWith(' ')) return line.slice(1);
            if (line.startsWith('\t')) return line.slice(1);
            return line;
          }
          return `  ${line}`;
        });

        const replacement = transformedLines.join('\n');
        const nextSelStart =
          start === end
            ? Math.max(
                lineStart,
                start - (blockLines[0].length - transformedLines[0].length)
              )
            : lineStart;
        const nextSelEnd =
          start === end ? nextSelStart : lineStart + replacement.length;

        replaceRangePreservingUndo(
          textarea,
          value,
          lineStart,
          lineEnd,
          replacement,
          onChange,
          nextSelStart,
          nextSelEnd
        );
        updateCursorTelemetry();
        return;
      }

      // Single-line Tab (2 spaces)
      replaceRangePreservingUndo(
        textarea,
        value,
        start,
        end,
        '  ',
        onChange,
        start + 2,
        start + 2
      );
      updateCursorTelemetry();
      return;
    }

    // 6. Auto-close pairs for ( [ ' " with skip-over and selection wrapping
    if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      if (
        start === end &&
        CLOSING_CHARS.has(e.key) &&
        value[start] === e.key
      ) {
        e.preventDefault();
        textarea.setSelectionRange(start + 1, start + 1);
        updateCursorTelemetry();
        return;
      }

      const closeChar = AUTO_CLOSE_PAIRS[e.key];
      if (closeChar) {
        if (start !== end) {
          e.preventDefault();
          const selectedText = value.slice(start, end);
          const wrapped = `${e.key}${selectedText}${closeChar}`;
          replaceRangePreservingUndo(
            textarea,
            value,
            start,
            end,
            wrapped,
            onChange,
            start + 1,
            end + 1
          );
          updateCursorTelemetry();
          return;
        }

        e.preventDefault();
        const pair = `${e.key}${closeChar}`;
        replaceRangePreservingUndo(
          textarea,
          value,
          start,
          end,
          pair,
          onChange,
          start + 1,
          start + 1
        );
        updateCursorTelemetry();
        return;
      }
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', 'Tab', 'Escape'].includes(e.key)) {
      updateCursorTelemetry();
      return;
    }
    updateAutocomplete();
  };

  const selectedTableObj = useMemo(() => {
    if (!schema) return null;
    if (activeTokenTable) {
      return (
        schema.tables.find((t) => t.name === activeTokenTable) ||
        schema.tables[0] ||
        null
      );
    }
    return schema.tables[0] || null;
  }, [schema, activeTokenTable]);

  return (
    <div
      data-sql-theme={sqlTheme}
      className="relative flex flex-col flex-1 h-full w-full font-mono overflow-hidden select-text bg-ide-editor text-ide-primary"
    >
      {/* Interactive Quick-Insert Schema Token Strip */}
      {schema && schema.tables.length > 0 && (
        <div className="flex flex-col border-b border-ide-hairline bg-ide-surface shrink-0 select-none">
          <div className="flex items-center justify-between px-2.5 sm:px-3 py-1 text-[11px] gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar min-w-0">
              <button
                onClick={() => setShowTokenBar(!showTokenBar)}
                aria-expanded={showTokenBar}
                className="min-h-[36px] lg:min-h-0 flex items-center gap-1 text-ide-secondary hover:text-ide-primary mr-1 cursor-pointer shrink-0"
                title="Toggle Click-to-Insert Schema Tokens"
              >
                {showTokenBar ? (
                  <ChevronDown className="w-3 h-3" />
                ) : (
                  <ChevronRight className="w-3 h-3" />
                )}
                <span className="uppercase tracking-wider text-[10px] font-semibold">
                  Tokens
                </span>
              </button>

              {schema.tables.map((t) => {
                const isSelected = selectedTableObj?.name === t.name;
                return (
                  <button
                    key={t.name}
                    onClick={() => {
                      setActiveTokenTable(t.name);
                      if (!showTokenBar) setShowTokenBar(true);
                    }}
                    onDoubleClick={() => insertTokenAtCursor(t.name)}
                    title="Click to view columns · Double-click to insert table name"
                    className={`min-h-[36px] lg:min-h-0 px-2 py-1 lg:py-0.5 border text-[11px] transition-colors cursor-pointer shrink-0 ${
                      isSelected
                        ? 'bg-ide-elevated border-ide-hairline text-ide-primary font-semibold'
                        : 'border-transparent text-ide-secondary hover:text-ide-primary'
                    }`}
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>

            {selectedTableObj && (
              <button
                onClick={() => insertTokenAtCursor(selectedTableObj.name)}
                className="min-h-[36px] lg:min-h-0 px-1.5 text-[10px] text-ide-secondary hover:text-flame-500 flex items-center gap-0.5 shrink-0 cursor-pointer"
                title={`Insert ${selectedTableObj.name} at cursor`}
              >
                <Plus className="w-3 h-3" />
                <span className="hidden min-[380px]:inline">Insert table</span>
              </button>
            )}
          </div>

          {showTokenBar && selectedTableObj && (
            <div className="flex items-center gap-1 px-2.5 sm:px-3 py-1 border-t border-ide-hairline bg-ide-canvas overflow-x-auto">
              <span className="text-[10px] text-ide-muted mr-1 shrink-0">
                Insert column:
              </span>
              {selectedTableObj.columns.map((col) => (
                <button
                  key={col.name}
                  onClick={() => insertTokenAtCursor(col.name)}
                  title={`Click to insert "${col.name}" (${col.type}) at cursor`}
                  className="min-h-[36px] lg:min-h-0 inline-flex items-center gap-1 px-2 py-1 lg:py-0.5 border border-ide-hairline bg-ide-surface text-ide-primary hover:border-flame-500 hover:text-flame-500 text-[11px] transition-colors cursor-pointer shrink-0"
                >
                  <span>{col.name}</span>
                  <span className="text-[9px] text-ide-muted">{col.type}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Editor Body with Synchronized Syntax Highlight Backdrop */}
      <div className="relative flex flex-1 h-full w-full overflow-hidden">
        {/* Gutter Line Numbers (--forge-canvas) */}
        <div
          ref={lineNumbersRef}
          aria-hidden="true"
          className="w-10 sm:w-11 py-3 px-1.5 sm:px-2 text-right select-none font-mono text-xs overflow-hidden shrink-0 border-r border-ide-hairline bg-ide-canvas text-ide-muted tabular-nums"
        >
          {Array.from({ length: lineCount }).map((_, i) => {
            const isCurrentLine = cursorPos.line === i + 1;
            return (
              <div
                key={i}
                className={`leading-6 transition-colors ${
                  isCurrentLine ? 'text-flame-500 font-bold' : ''
                }`}
              >
                {i + 1}
              </div>
            );
          })}
        </div>

        {/* Overlaid Code Canvas */}
        <div className="relative flex-1 h-full overflow-hidden bg-ide-editor">
          {/* Active Cursor Line Highlight */}
          <div
            ref={activeLineRef}
            aria-hidden="true"
            className="sql-editor-active-line pointer-events-none absolute left-0 right-0 top-0 h-6"
            style={{ transform: 'translate3d(0, 12px, 0)' }}
          />

          {/* Underlying Highlighted Pre Layer */}
          <pre
            ref={highlightPreRef}
            aria-hidden="true"
            className="absolute inset-0 m-0 p-3 font-mono text-xs sm:text-sm leading-6 whitespace-pre overflow-hidden pointer-events-none select-none text-ide-primary"
            style={{ tabSize: 2 }}
          >
            <code>{highlightedNodes}</code>
          </pre>

          {/* Transparent Editable Textarea with Theme-Synchronized Caret & Selection */}
          <textarea
            ref={textareaRef}
            data-lenis-prevent
            value={value}
            onChange={(e) => {
              onChange(e.target.value);
              updateCursorTelemetry();
            }}
            onScroll={handleScroll}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            onClick={() => updateAutocomplete()}
            aria-label="SQL Query Editor"
            placeholder="-- Write your SQL query here (Ctrl+Enter to Run, Ctrl+K for Commands)"
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            className="sql-editor-textarea relative z-10 w-full h-full p-3 font-mono text-xs sm:text-sm leading-6 resize-none outline-none focus-visible:outline-none whitespace-pre overflow-auto bg-transparent text-transparent placeholder:text-ide-muted"
            style={{ tabSize: 2, WebkitTextFillColor: 'transparent' }}
          />

          {/* Autocomplete Suggestions Popover (.stamp) */}
          {showAutocomplete && suggestions.length > 0 && (
            <div
              className="absolute z-30 w-[min(17.5rem,calc(100%-1rem))] bg-ide-surface text-ide-primary overflow-hidden font-mono text-xs select-none stamp"
              style={{
                top: `${popupPos.top}px`,
                left: `${popupPos.left}px`,
              }}
            >
              <div className="px-2.5 py-1 text-[10px] border-b border-ide-hairline bg-ide-canvas text-ide-secondary flex items-center justify-between font-mono">
                <span>SUGGESTIONS</span>
                <span>Tab to accept · ↓↵</span>
              </div>

              <div
                data-lenis-prevent
                className="max-h-48 overflow-y-auto divide-y divide-ide-hairline"
              >
                {suggestions.map((item, idx) => {
                  const isSelected = idx === selectedIndex;
                  return (
                    <div
                      key={idx}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        applySuggestion(item);
                      }}
                      className={`flex items-center justify-between px-2.5 py-1.5 cursor-pointer text-xs transition-colors ${
                        isSelected
                          ? 'bg-flame-500 text-[#14110e] font-bold'
                          : 'hover:bg-ide-elevated text-ide-primary'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        {item.type === 'table' ? (
                          <Table className="w-3 h-3 shrink-0 opacity-80" />
                        ) : item.type === 'column' ? (
                          <Columns className="w-3 h-3 shrink-0 opacity-80" />
                        ) : item.type === 'function' ? (
                          <Sparkles className="w-3 h-3 shrink-0 opacity-80" />
                        ) : (
                          <span className="text-[10px] font-bold opacity-80">
                            KW
                          </span>
                        )}
                        <span className="font-medium truncate">
                          {item.label}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] truncate ml-2 ${
                          isSelected ? 'text-[#14110e]/80' : 'text-ide-muted'
                        }`}
                      >
                        {item.detail}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Editor Status Bar */}
      <div className="flex items-center justify-between gap-2 px-2.5 sm:px-3 py-1 text-[11px] font-mono border-t border-ide-hairline bg-ide-canvas text-ide-secondary shrink-0 select-none">
        <div className="flex items-center gap-1.5 sm:gap-2.5 tabular-nums truncate">
          <span className="text-ide-primary">
            Ln {cursorPos.line}, Col {cursorPos.col}
          </span>
          <span className="hidden min-[360px]:inline">·</span>
          <span className="hidden min-[360px]:inline">{lineCount} lines</span>
          <span className="hidden sm:inline">·</span>
          <span className="hidden sm:inline">{value.length} chars</span>
        </div>

        <div className="flex items-center gap-3 text-[10px] shrink-0">
          <span className="hidden md:inline">
            <kbd className="px-1 py-0.5 border border-ide-hairline bg-ide-surface text-ide-primary">
              Ctrl+↵
            </kbd>{' '}
            Run
          </span>
          <span className="hidden md:inline">
            <kbd className="px-1 py-0.5 border border-ide-hairline bg-ide-surface text-ide-primary">
              Ctrl+⇧+↵
            </kbd>{' '}
            Submit
          </span>
          <span className="hidden sm:inline text-ide-muted">
            {SQL_SYNTAX_THEMES[sqlTheme].label}
          </span>
          <span className="hidden sm:inline text-ide-muted" aria-hidden="true">
            ·
          </span>
          <div className="flex items-center gap-1.5">
            <span className="ide-dot ide-dot-green" />
            <span className="text-ide-primary">
              SQLite {sqliteVersion || '…'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
});

