import React from 'react';
import { DatabaseSchema, SqlPrimitive, ValidationResult } from '../types/sql';
import { Eye, Lightbulb, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { explainSqlError } from '../utils/sqlErrorExplainer';

interface AnswerDiagnosticsProps {
  validation: ValidationResult;
  isDark?: boolean;
  onRevealSolution?: () => void;
  onViewExpected?: () => void;
  schema?: DatabaseSchema | null;
}

function formatTuple(row: SqlPrimitive[]): string {
  return `[${row
    .map((v) =>
      v === null ? 'NULL' : typeof v === 'string' ? `'${v}'` : String(v)
    )
    .join(', ')}]`;
}

export const AnswerDiagnostics: React.FC<AnswerDiagnosticsProps> = React.memo(({
  validation,
  onRevealSolution,
  onViewExpected,
  schema,
}) => {
  const isCorrect = validation.status === 'correct';
  const isError = validation.status === 'error';
  const errorExplanation = isError ? explainSqlError(validation.message, schema) : null;

  return (
    <div className="flex flex-col h-full w-full overflow-auto p-4 sm:p-5 space-y-4 bg-ide-editor text-ide-primary">
      {/* Primary Status Banner with Icon + Text (Never rely on color alone) */}
      <div
        className={`p-3.5 stamp transition-colors ${
          isCorrect
            ? 'border-olive-500/60 bg-olive-500/10 text-olive-500'
            : isError
            ? 'border-crimson-500/60 bg-crimson-500/10 text-crimson-500'
            : 'border-flame-500/60 bg-flame-500/10 text-flame-500'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            {isCorrect ? (
              <CheckCircle2 className="w-4 h-4 text-olive-500 shrink-0 mt-0.5" />
            ) : isError ? (
              <XCircle className="w-4 h-4 text-crimson-500 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-flame-500 shrink-0 mt-0.5" />
            )}
            <div>
              <div className="flex items-center flex-wrap gap-2 font-mono text-xs font-bold">
                <span>
                  {isCorrect
                    ? 'ACCEPTED'
                    : isError
                    ? 'EXECUTION ERROR'
                    : 'WRONG ANSWER'}
                </span>
                <span aria-hidden="true" className="text-ide-muted">
                  ·
                </span>
                <span className="text-[11px] font-normal tabular-nums text-ide-secondary">
                  {validation.executionTimeMs}ms execution
                </span>
                {validation.datasetsTotal && validation.datasetsTotal > 1 && (
                  <>
                    <span aria-hidden="true" className="text-ide-muted">
                      ·
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-ide-primary">
                      Passed {validation.datasetsPassed ?? 0}/
                      {validation.datasetsTotal} datasets
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs mt-1 leading-relaxed font-sans text-ide-primary">
                {validation.message}
              </p>
              {validation.notice &&
                !validation.message.includes(validation.notice) && (
                  <p className="text-[11px] mt-1 font-mono text-flame-500">
                    {validation.notice}
                  </p>
                )}
            </div>
          </div>

          {/* Quick Actions */}
          {!isCorrect && (
            <div className="flex items-center gap-1.5 shrink-0 select-none">
              {onViewExpected && (
                <button
                  onClick={onViewExpected}
                  className="flex items-center gap-1 px-2.5 py-1 text-xs font-mono border border-ide-hairline bg-ide-surface text-ide-primary hover:border-flame-500/50 transition-colors cursor-pointer"
                >
                  <Eye className="w-3 h-3 text-steel-500" />
                  <span className="hidden sm:inline">Expected Output</span>
                </button>
              )}
              {onRevealSolution && (
                <button
                  onClick={onRevealSolution}
                  className="flex items-center gap-1 px-2.5 py-1 text-xs font-mono border border-ide-hairline bg-ide-surface text-ide-primary hover:border-flame-500/50 transition-colors cursor-pointer"
                >
                  <Lightbulb className="w-3 h-3 text-flame-500" />
                  <span className="hidden sm:inline">Inspect Solution</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Pedagogical Error Explainer Card if execution error matched */}
      {errorExplanation && (
        <div className="border border-flame-500/50 bg-flame-500/10 p-3.5 font-mono text-xs space-y-2 stamp">
          <div className="flex items-center gap-2 font-bold text-flame-500 uppercase tracking-wider">
            <Lightbulb className="w-4 h-4 shrink-0" />
            <span>Diagnostic: {errorExplanation.title}</span>
          </div>
          <p className="text-xs font-sans text-ide-primary leading-relaxed">
            {errorExplanation.explanation}
          </p>
          <div className="pt-2 border-t border-flame-500/20 text-xs font-sans text-ide-secondary leading-relaxed">
            <span className="font-semibold text-flame-500">Learning Tip: </span>
            {errorExplanation.suggestion}
          </div>
        </div>
      )}

      {/* Diagnostics Comparison Breakdown */}
      {!isCorrect && validation.mismatchDetails && (
        <div className="border border-ide-hairline bg-ide-surface p-3.5 space-y-3 font-mono text-xs">
          <div className="font-semibold uppercase tracking-wider text-[11px] flex items-center gap-1.5 text-ide-primary">
            <span>Diagnosis Breakdown</span>
          </div>

          <p className="text-ide-secondary font-sans leading-relaxed text-xs">
            {validation.mismatchDetails.explanation}
          </p>

          {/* Column Mismatch Details */}
          {validation.mismatchDetails.expectedColumns &&
            validation.mismatchDetails.actualColumns && (
              <div className="pt-2 ledger-rule-top grid grid-cols-1 md:grid-cols-2 gap-2">
                <div className="p-2.5 border border-olive-500/35 bg-ide-editor space-y-1">
                  <div className="text-[10px] font-bold uppercase text-olive-500">
                    Expected Columns
                  </div>
                  <div className="text-xs text-ide-primary">
                    {validation.mismatchDetails.expectedColumns.join(', ')}
                  </div>
                </div>
                <div className="p-2.5 border border-crimson-500/35 bg-ide-editor space-y-1">
                  <div className="text-[10px] font-bold uppercase text-crimson-500">
                    Actual Columns
                  </div>
                  <div className="text-xs text-ide-primary">
                    {validation.mismatchDetails.actualColumns.join(', ')}
                  </div>
                </div>
              </div>
            )}

          {/* Missing & Unexpected Rows (up to 5 each) */}
          {((validation.mismatchDetails.missingRows &&
            validation.mismatchDetails.missingRows.length > 0) ||
            (validation.mismatchDetails.unexpectedRows &&
              validation.mismatchDetails.unexpectedRows.length > 0)) && (
            <div className="pt-2 ledger-rule-top grid grid-cols-1 md:grid-cols-2 gap-2">
              {validation.mismatchDetails.missingRows &&
                validation.mismatchDetails.missingRows.length > 0 && (
                  <div className="p-2.5 border border-olive-500/35 bg-ide-editor space-y-1.5">
                    <div className="text-[10px] font-bold uppercase text-olive-500 flex items-center gap-1">
                      <span className="ide-dot ide-dot-green" />
                      <span>
                        Missing Expected Rows (up to{' '}
                        {validation.mismatchDetails.missingRows.length})
                      </span>
                    </div>
                    <div className="space-y-1">
                      {validation.mismatchDetails.missingRows.map(
                        (row, idx) => (
                          <pre
                            key={idx}
                            className="font-mono text-xs overflow-x-auto whitespace-pre-wrap text-ide-primary"
                          >
                            {formatTuple(row)}
                          </pre>
                        )
                      )}
                    </div>
                  </div>
                )}

              {validation.mismatchDetails.unexpectedRows &&
                validation.mismatchDetails.unexpectedRows.length > 0 && (
                  <div className="p-2.5 border border-crimson-500/35 bg-ide-editor space-y-1.5">
                    <div className="text-[10px] font-bold uppercase text-crimson-500 flex items-center gap-1">
                      <span className="ide-dot ide-dot-rose" />
                      <span>
                        Unexpected Output Rows (up to{' '}
                        {validation.mismatchDetails.unexpectedRows.length})
                      </span>
                    </div>
                    <div className="space-y-1">
                      {validation.mismatchDetails.unexpectedRows.map(
                        (row, idx) => (
                          <pre
                            key={idx}
                            className="font-mono text-xs overflow-x-auto whitespace-pre-wrap text-ide-primary"
                          >
                            {formatTuple(row)}
                          </pre>
                        )
                      )}
                    </div>
                  </div>
                )}
            </div>
          )}
        </div>
      )}
    </div>
  );
});
