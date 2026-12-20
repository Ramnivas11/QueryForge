import React, { useState } from 'react';
import { ExecutionResult, ValidationResult } from '../types/sql';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Layers,
  Copy,
  Check,
} from 'lucide-react';

interface DataDiffViewerProps {
  userResult: ExecutionResult | null;
  expectedResult: ExecutionResult | null;
  validationResult: ValidationResult | null;
  isDark?: boolean;
}

export const DataDiffViewer: React.FC<DataDiffViewerProps> = React.memo(({
  userResult,
  expectedResult,
  validationResult,
}) => {
  const [viewMode, setViewMode] = useState<'side-by-side' | 'unified'>('side-by-side');
  const [copied, setCopied] = useState(false);

  if (!expectedResult) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-ide-editor text-ide-primary">
        <Layers className="w-8 h-8 text-ide-muted mb-2" />
        <h4 className="text-sm font-display italic font-semibold text-ide-primary">
          No Expected Result Loaded
        </h4>
        <p className="text-xs text-ide-secondary max-w-sm mt-1">
          Click &ldquo;Submit&rdquo; to compare your query output against the official solution table.
        </p>
      </div>
    );
  }

  const isPassed = validationResult?.status === 'correct';
  const isError = validationResult?.status === 'error';

  const userCols = userResult?.columns || [];
  const expectedCols = expectedResult.columns || [];

  const userRows = userResult?.values || [];
  const expectedRows = expectedResult.values || [];

  const userRowCount = userRows.length;
  const expectedRowCount = expectedRows.length;

  const maxRows = Math.max(userRowCount, expectedRowCount);

  const columnMatch =
    userCols.length === expectedCols.length &&
    userCols.every((col, i) => col.toLowerCase() === expectedCols[i]?.toLowerCase());

  const handleCopySummary = () => {
    const text = `Diff Summary:\nStatus: ${
      isPassed ? 'PASSED' : 'MISMATCH'
    }\nUser Rows: ${userRowCount}, Expected Rows: ${expectedRowCount}\nUser Columns: [${userCols.join(
      ', '
    )}]\nExpected Columns: [${expectedCols.join(', ')}]`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex flex-col h-full w-full bg-ide-editor text-ide-primary overflow-y-auto">
      {/* Diff Verdict Bar */}
      <div
        className={`p-3.5 ledger-rule flex flex-wrap items-center justify-between gap-3 ${
          isPassed
            ? 'bg-olive-500/10'
            : isError
            ? 'bg-crimson-500/10'
            : 'bg-flame-500/10'
        }`}
      >
        <div className="flex items-center gap-2.5">
          {isPassed ? (
            <CheckCircle2 className="w-5 h-5 text-olive-500 flex-shrink-0" />
          ) : isError ? (
            <XCircle className="w-5 h-5 text-crimson-500 flex-shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-flame-500 flex-shrink-0" />
          )}

          <div>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-bold font-mono uppercase tracking-wider ${
                  isPassed
                    ? 'text-olive-500'
                    : isError
                    ? 'text-crimson-500'
                    : 'text-flame-500'
                }`}
              >
                {isPassed
                  ? 'All Test Cases Passed'
                  : isError
                  ? 'Execution Error'
                  : 'Output Mismatch Detected'}
              </span>
              {validationResult && (
                <span className="text-[11px] font-mono text-ide-secondary tabular-nums">
                  · {validationResult.executionTimeMs} ms
                </span>
              )}
            </div>
            <p className="text-[11px] text-ide-primary mt-0.5 font-sans">
              {validationResult?.message ||
                (isPassed
                  ? 'Your query output matches expected records.'
                  : 'Review the highlighted differences below.')}
            </p>
          </div>
        </div>

        {/* View Mode & Actions */}
        <div className="flex items-center gap-2">
          <div className="inline-flex bg-ide-canvas border border-ide-hairline p-0.5 text-[11px] font-mono">
            <button
              onClick={() => setViewMode('side-by-side')}
              className={`px-2 py-1 transition-colors cursor-pointer ${
                viewMode === 'side-by-side'
                  ? 'bg-flame-500 text-[#14110e] font-bold'
                  : 'text-ide-secondary hover:text-ide-primary'
              }`}
            >
              Side-by-Side
            </button>
            <button
              onClick={() => setViewMode('unified')}
              className={`px-2 py-1 transition-colors cursor-pointer ${
                viewMode === 'unified'
                  ? 'bg-flame-500 text-[#14110e] font-bold'
                  : 'text-ide-secondary hover:text-ide-primary'
              }`}
            >
              Unified Diff
            </button>
          </div>

          <button
            onClick={handleCopySummary}
            className="p-1.5 bg-ide-surface hover:border-flame-500/50 text-ide-primary border border-ide-hairline text-xs cursor-pointer transition-colors"
            title="Copy Diff Summary"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-olive-500" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Structural Stats Comparison Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-ide-surface ledger-rule text-xs font-mono">
        <div className="p-2 bg-ide-editor border border-ide-hairline">
          <div className="text-[10px] text-ide-muted uppercase">Your Rows</div>
          <div
            className={`font-bold mt-0.5 tabular-nums ${
              userRowCount === expectedRowCount ? 'text-ide-primary' : 'text-flame-500'
            }`}
          >
            {userRowCount} rows
          </div>
        </div>

        <div className="p-2 bg-ide-editor border border-ide-hairline">
          <div className="text-[10px] text-ide-muted uppercase">Expected Rows</div>
          <div className="font-bold text-ide-primary mt-0.5 tabular-nums">
            {expectedRowCount} rows
          </div>
        </div>

        <div className="p-2 bg-ide-editor border border-ide-hairline">
          <div className="text-[10px] text-ide-muted uppercase">Columns Match</div>
          <div
            className={`font-bold mt-0.5 ${
              columnMatch ? 'text-olive-500' : 'text-crimson-500'
            }`}
          >
            {columnMatch
              ? 'Identical'
              : `${userCols.length} vs ${expectedCols.length}`}
          </div>
        </div>

        <div className="p-2 bg-ide-editor border border-ide-hairline">
          <div className="text-[10px] text-ide-muted uppercase">Row Delta</div>
          <div
            className={`font-bold mt-0.5 tabular-nums ${
              userRowCount === expectedRowCount
                ? 'text-olive-500'
                : 'text-flame-500'
            }`}
          >
            {userRowCount === expectedRowCount
              ? '0 rows'
              : `${userRowCount > expectedRowCount ? '+' : ''}${
                  userRowCount - expectedRowCount
                } rows`}
          </div>
        </div>
      </div>

      {/* Table Comparison Body */}
      <div className="p-4 flex-1">
        {viewMode === 'side-by-side' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* User Actual Result Table */}
            <div className="bg-ide-editor border border-ide-hairline overflow-hidden flex flex-col">
              <div className="p-2.5 bg-ide-surface ledger-rule flex items-center justify-between text-xs font-mono">
                <span className="font-semibold text-ide-primary flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-steel-500" />
                  Your Query Output
                </span>
                <span className="text-[11px] text-ide-secondary tabular-nums">
                  {userRowCount} rows
                </span>
              </div>
              <div className="overflow-x-auto max-h-[420px]">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="bg-ide-surface ledger-rule text-[10px] uppercase text-ide-secondary sticky top-0">
                      <th className="py-2 px-3 w-10 text-ide-muted">#</th>
                      {userCols.map((c, i) => (
                        <th key={i} className="py-2 px-3">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {userRows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={Math.max(1, userCols.length + 1)}
                          className="py-8 text-center text-ide-muted"
                        >
                          (Empty result set)
                        </td>
                      </tr>
                    ) : (
                      userRows.map((row, rIdx) => {
                        const expRow = expectedRows[rIdx];
                        return (
                          <tr key={rIdx} className="ledger-rule hover:bg-ide-surface/50">
                            <td className="py-1.5 px-3 text-ide-muted text-[10px] tabular-nums">
                              {rIdx + 1}
                            </td>
                            {row.map((cell, cIdx) => {
                              const expCell = expRow ? expRow[cIdx] : undefined;
                              const isDiff =
                                expCell !== undefined &&
                                String(cell) !== String(expCell);

                              return (
                                <td
                                  key={cIdx}
                                  className={`py-1.5 px-3 transition-colors tabular-nums ${
                                    isDiff
                                      ? 'bg-crimson-500/20 text-crimson-500 font-bold'
                                      : 'text-ide-primary'
                                  }`}
                                  title={
                                    isDiff
                                      ? `Expected: ${String(expCell)}`
                                      : undefined
                                  }
                                >
                                  {cell === null ? (
                                    <span className="text-ide-muted italic">null</span>
                                  ) : (
                                    String(cell)
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Expected Result Table */}
            <div className="bg-ide-editor border border-ide-hairline overflow-hidden flex flex-col">
              <div className="p-2.5 bg-ide-surface ledger-rule flex items-center justify-between text-xs font-mono">
                <span className="font-semibold text-olive-500 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-olive-500" />
                  Expected Official Output
                </span>
                <span className="text-[11px] text-ide-secondary tabular-nums">
                  {expectedRowCount} rows
                </span>
              </div>
              <div className="overflow-x-auto max-h-[420px]">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="bg-ide-surface ledger-rule text-[10px] uppercase text-ide-secondary sticky top-0">
                      <th className="py-2 px-3 w-10 text-ide-muted">#</th>
                      {expectedCols.map((c, i) => (
                        <th key={i} className="py-2 px-3">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {expectedRows.map((row, rIdx) => {
                      const userRow = userRows[rIdx];
                      return (
                        <tr key={rIdx} className="ledger-rule hover:bg-ide-surface/50">
                          <td className="py-1.5 px-3 text-ide-muted text-[10px] tabular-nums">
                            {rIdx + 1}
                          </td>
                          {row.map((cell, cIdx) => {
                            const userCell = userRow ? userRow[cIdx] : undefined;
                            const isDiff =
                              userCell !== undefined &&
                              String(cell) !== String(userCell);

                            return (
                              <td
                                key={cIdx}
                                className={`py-1.5 px-3 transition-colors tabular-nums ${
                                  isDiff
                                    ? 'bg-olive-500/20 text-olive-500 font-bold'
                                    : 'text-ide-primary'
                                }`}
                              >
                                {cell === null ? (
                                  <span className="text-ide-muted italic">null</span>
                                ) : (
                                  String(cell)
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          /* Unified Diff View */
          <div className="bg-ide-editor border border-ide-hairline overflow-hidden flex flex-col">
            <div className="p-2.5 bg-ide-surface ledger-rule flex items-center justify-between text-xs font-mono">
              <span className="font-semibold text-ide-primary">
                Unified Row-by-Row Diff
              </span>
              <span className="text-[11px] text-ide-secondary">
                <span className="text-crimson-500 mr-2 font-bold">- User Output</span>
                <span className="text-olive-500 font-bold">+ Expected Output</span>
              </span>
            </div>
            <div className="overflow-x-auto max-h-[460px]">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="bg-ide-surface ledger-rule text-[10px] uppercase text-ide-secondary sticky top-0">
                    <th className="py-2 px-3 w-12 text-center">Type</th>
                    <th className="py-2 px-3 w-10 text-ide-muted">Row</th>
                    {expectedCols.map((col, idx) => (
                      <th key={idx} className="py-2 px-3">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: maxRows }).map((_, rIdx) => {
                    const uRow = userRows[rIdx];
                    const eRow = expectedRows[rIdx];
                    const matches =
                      uRow &&
                      eRow &&
                      uRow.length === eRow.length &&
                      uRow.every((val, i) => String(val) === String(eRow[i]));

                    if (matches) {
                      return (
                        <tr
                          key={`match-${rIdx}`}
                          className="ledger-rule hover:bg-ide-surface/40 text-ide-secondary"
                        >
                          <td className="py-1.5 px-3 text-center text-ide-muted font-bold">
                            =
                          </td>
                          <td className="py-1.5 px-3 text-ide-muted text-[10px] tabular-nums">
                            {rIdx + 1}
                          </td>
                          {eRow.map((cell, cIdx) => (
                            <td key={cIdx} className="py-1.5 px-3 tabular-nums">
                              {cell === null ? (
                                <span className="text-ide-muted italic">null</span>
                              ) : (
                                String(cell)
                              )}
                            </td>
                          ))}
                        </tr>
                      );
                    }

                    return (
                      <React.Fragment key={`diff-${rIdx}`}>
                        {uRow && (
                          <tr className="ledger-rule bg-crimson-500/15 text-crimson-500">
                            <td className="py-1.5 px-3 text-center font-bold">
                              -
                            </td>
                            <td className="py-1.5 px-3 text-ide-muted text-[10px] tabular-nums">
                              {rIdx + 1}
                            </td>
                            {uRow.map((cell, cIdx) => (
                              <td key={cIdx} className="py-1.5 px-3 tabular-nums">
                                {cell === null ? (
                                  <span className="text-ide-muted italic">null</span>
                                ) : (
                                  String(cell)
                                )}
                              </td>
                            ))}
                          </tr>
                        )}
                        {eRow && (
                          <tr className="ledger-rule bg-olive-500/15 text-olive-500">
                            <td className="py-1.5 px-3 text-center font-bold">
                              +
                            </td>
                            <td className="py-1.5 px-3 text-ide-muted text-[10px] tabular-nums">
                              {rIdx + 1}
                            </td>
                            {eRow.map((cell, cIdx) => (
                              <td key={cIdx} className="py-1.5 px-3 tabular-nums">
                                {cell === null ? (
                                  <span className="text-ide-muted italic">null</span>
                                ) : (
                                  String(cell)
                                )}
                              </td>
                            ))}
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});
