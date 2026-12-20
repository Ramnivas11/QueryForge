import React, { useEffect, useReducer, useRef, useState, useMemo } from 'react';
import { Question, TableDef, ExecutionResult } from '../types/sql';
import { getDatabaseSchema } from '../data/schemas';
import {
  createDatabaseInstance,
  DatabaseInstance,
  executeQueryOnDb,
} from '../engine/sqlEngine';
import { getRelevantTablesForQuestion } from '../utils/questionEnricher';
import {
  createInitialVisualExampleState,
  visualExampleReducer,
} from '../state/visualExampleReducer';
import {
  Database,
  Table as TableIcon,
  Search,
  Key,
  Link2,
  Check,
  Columns,
  Rows,
  Plus,
} from 'lucide-react';

interface VisualExampleSectionProps {
  question: Question;
  isDark?: boolean;
  onInsertSqlSnippet?: (snippet: string) => void;
}

const expectedResultCache = new Map<string, ExecutionResult>();
const tableRowsCache = new Map<string, Record<string, ExecutionResult>>();

export const VisualExampleSection: React.FC<VisualExampleSectionProps> = ({
  question,
  onInsertSqlSnippet,
}) => {
  const schema = useMemo(
    () => getDatabaseSchema(question.databaseId),
    [question.databaseId]
  );

  const relevantTables = useMemo(
    () => getRelevantTablesForQuestion(question, schema),
    [question, schema]
  );

  const relevantTableNames = useMemo(
    () => new Set(relevantTables.map((t) => t.name)),
    [relevantTables]
  );

  const defaultTableName =
    relevantTables[0]?.name || schema.tables[0]?.name || '';

  const [state, dispatch] = useReducer(
    visualExampleReducer,
    {
      questionId: question.id,
      databaseId: question.databaseId,
      defaultTableName,
      cachedExpected: expectedResultCache.get(question.id) ?? null,
      cachedTables: tableRowsCache.get(question.databaseId) ?? null,
    },
    createInitialVisualExampleState
  );

  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const requestIdRef = useRef(0);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let isCancelled = false;
    const requestId = ++requestIdRef.current;

    const cachedExpected = expectedResultCache.get(question.id) ?? null;
    const cachedTables = tableRowsCache.get(question.databaseId) ?? null;

    dispatch({
      type: 'SYNC_QUESTION',
      questionId: question.id,
      databaseId: question.databaseId,
      defaultTableName,
      requestId,
      cachedExpected,
      cachedTables,
    });

    if (cachedExpected && cachedTables) {
      return undefined;
    }

    async function loadLiveTablesAndOutput() {
      let db: DatabaseInstance | null = null;
      try {
        db = await createDatabaseInstance(question.databaseId);

        if (!cachedTables) {
          const tableMap: Record<string, ExecutionResult> = {};
          for (const tbl of schema.tables) {
            tableMap[tbl.name] = await executeQueryOnDb(
              db,
              `SELECT * FROM ${tbl.name};`
            );
          }
          tableRowsCache.set(question.databaseId, tableMap);
          if (!isCancelled) {
            dispatch({
              type: 'LOAD_TABLES_READY',
              questionId: question.id,
              requestId,
              liveTableData: tableMap,
            });
          }
        }

        if (!cachedExpected) {
          const expRes = await executeQueryOnDb(db, question.solutionQuery);
          expectedResultCache.set(question.id, expRes);
          if (!isCancelled) {
            dispatch({
              type: 'LOAD_EXPECTED_READY',
              questionId: question.id,
              requestId,
              expectedOutput: expRes,
            });
          }
        }

        if (!isCancelled) {
          dispatch({
            type: 'LOAD_COMPLETE',
            questionId: question.id,
            requestId,
          });
        }
      } catch (err: unknown) {
        console.warn('Failed to load live table input or expected output:', err);
        if (!isCancelled) {
          dispatch({
            type: 'LOAD_ERROR',
            questionId: question.id,
            requestId,
            error: err instanceof Error ? err.message : String(err),
          });
        }
      } finally {
        if (db) {
          try {
            db.close();
          } catch {
            // ignore
          }
        }
      }
    }

    void loadLiveTablesAndOutput();

    return () => {
      isCancelled = true;
    };
  }, [question.id, question.databaseId, question.solutionQuery, schema.tables, defaultTableName]);

  const {
    status,
    selectedTableName,
    inspectorMode,
    rowSearchQuery,
    showAllExpectedRows,
    expectedOutput,
    liveTableData,
  } = state;
  const isLoading = status === 'loading';

  const activeTableDef: TableDef | undefined = useMemo(
    () =>
      schema.tables.find((t) => t.name === selectedTableName) ||
      relevantTables[0] ||
      schema.tables[0],
    [schema.tables, selectedTableName, relevantTables]
  );

  const activeTableResult: ExecutionResult | undefined = activeTableDef
    ? liveTableData[activeTableDef.name]
    : undefined;

  const filteredInputRows = useMemo(() => {
    if (!activeTableResult || !activeTableResult.values) return [];
    if (!rowSearchQuery.trim()) return activeTableResult.values;
    const q = rowSearchQuery.toLowerCase();
    return activeTableResult.values.filter((row) =>
      row.some((cell) =>
        cell !== null && String(cell).toLowerCase().includes(q)
      )
    );
  }, [activeTableResult, rowSearchQuery]);

  const derivationSteps = useMemo(() => {
    const steps: Array<{ label: string; detail: string }> = [];
    const sol = question.solutionQuery.trim().replace(/;+$/, '');

    const tableList = relevantTables.map((t) => {
      const count = liveTableData[t.name]?.rowCount ?? t.sampleDataPreview.length;
      return `${t.name} (${count} rows)`;
    });
    steps.push({
      label: 'Source Input',
      detail: `Read from ${tableList.join(' + ')} in the ${schema.name} schema.`,
    });

    if (/\bLEFT\s+(?:OUTER\s+)?JOIN\b/i.test(sol)) {
      steps.push({
        label: 'Outer Join',
        detail:
          'Perform a LEFT JOIN to retain all records from the left table even when no matching foreign key exists on the right.',
      });
    } else if (/\bJOIN\b/i.test(sol)) {
      steps.push({
        label: 'Relational Join',
        detail:
          'Match foreign key relationships across tables to combine related entity attributes.',
      });
    }

    const whereMatch = sol.match(
      /\bWHERE\s+([^;]+?)(?=\bGROUP\s+BY\b|\bHAVING\b|\bORDER\s+BY\b|\bLIMIT\b|\bUNION\b|\bEXCEPT\b|$)/i
    );
    if (whereMatch) {
      steps.push({
        label: 'Row Filter',
        detail: `Keep only rows satisfying: ${whereMatch[1]
          .replace(/\s+/g, ' ')
          .trim()}`,
      });
    }

    const groupMatch = sol.match(
      /\bGROUP\s+BY\s+([^;]+?)(?=\bHAVING\b|\bORDER\s+BY\b|\bLIMIT\b|$)/i
    );
    if (groupMatch) {
      steps.push({
        label: 'Aggregation',
        detail: `Group records by ${groupMatch[1]
          .replace(/\s+/g, ' ')
          .trim()} and compute summary metrics per bucket.`,
      });
    }

    const havingMatch = sol.match(
      /\bHAVING\s+([^;]+?)(?=\bORDER\s+BY\b|\bLIMIT\b|$)/i
    );
    if (havingMatch) {
      steps.push({
        label: 'Group Filter',
        detail: `Filter aggregated buckets where ${havingMatch[1]
          .replace(/\s+/g, ' ')
          .trim()}.`,
      });
    }

    if (/\bOVER\s*\(/i.test(sol)) {
      steps.push({
        label: 'Window Evaluation',
        detail:
          'Compute analytical window rankings/aggregates across partitions using OVER (...) without collapsing rows.',
      });
    }

    if (expectedOutput && expectedOutput.success) {
      steps.push({
        label: 'Final Output',
        detail: `Project ${expectedOutput.columns.join(', ')} (${
          expectedOutput.rowCount
        } ${expectedOutput.rowCount === 1 ? 'row' : 'rows'} returned).`,
      });
    }

    return steps;
  }, [question.solutionQuery, relevantTables, liveTableData, schema.name, expectedOutput]);

  const handleCopyOrInsert = (token: string) => {
    if (onInsertSqlSnippet) {
      onInsertSqlSnippet(token);
    } else {
      navigator.clipboard.writeText(token);
    }
    setCopiedToken(token);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopiedToken(null), 1400);
  };

  const expectedRowsToDisplay = useMemo(() => {
    if (!expectedOutput || !expectedOutput.values) return [];
    return showAllExpectedRows
      ? expectedOutput.values
      : expectedOutput.values.slice(0, 6);
  }, [expectedOutput, showAllExpectedRows]);

  return (
    <div className="space-y-4">
      {/* 1. INTERACTIVE TABLE INPUT INSPECTOR */}
      <div className="border border-ide-hairline bg-ide-surface overflow-hidden">
        {/* Inspector Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 ledger-rule bg-ide-canvas">
          <div className="flex items-center gap-2 font-mono text-xs">
            <Database className="w-3.5 h-3.5 text-flame-500" />
            <span className="font-semibold uppercase tracking-wider text-[11px] text-ide-primary">
              Interactive Table Input Inspector
            </span>
            <span className="text-ide-muted">·</span>
            <span className="text-[11px] text-ide-secondary">
              {schema.tables.length} tables in {question.databaseId}
            </span>
          </div>

          <div className="flex items-center border border-ide-hairline bg-ide-editor p-0.5 font-mono text-[11px]">
            <button
              onClick={() => dispatch({ type: 'SET_INSPECTOR_MODE', mode: 'data' })}
              className={`flex items-center gap-1 px-2 py-0.5 transition-colors cursor-pointer ${
                inspectorMode === 'data'
                  ? 'bg-flame-500 text-[#14110e] font-bold'
                  : 'text-ide-secondary hover:text-ide-primary'
              }`}
            >
              <Rows className="w-3 h-3" />
              <span>Input Rows</span>
            </button>
            <button
              onClick={() => dispatch({ type: 'SET_INSPECTOR_MODE', mode: 'schema' })}
              className={`flex items-center gap-1 px-2 py-0.5 transition-colors cursor-pointer ${
                inspectorMode === 'schema'
                  ? 'bg-flame-500 text-[#14110e] font-bold'
                  : 'text-ide-secondary hover:text-ide-primary'
              }`}
            >
              <Columns className="w-3 h-3" />
              <span>Column Types</span>
            </button>
          </div>
        </div>

        {/* Source Table Selector Tabs */}
        <div className="flex items-center gap-1 px-2.5 py-1.5 ledger-rule bg-ide-editor overflow-x-auto">
          {schema.tables.map((tbl) => {
            const isSelected = activeTableDef?.name === tbl.name;
            const isProblemTable = relevantTableNames.has(tbl.name);
            const rowCount =
              liveTableData[tbl.name]?.rowCount ?? tbl.sampleDataPreview.length;

            return (
              <button
                key={tbl.name}
                onClick={() => {
                  dispatch({ type: 'SELECT_TABLE', tableName: tbl.name });
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono whitespace-nowrap transition-colors cursor-pointer border ${
                  isSelected
                    ? 'bg-ide-surface border-flame-500 text-ide-primary font-semibold'
                    : 'border-transparent text-ide-secondary hover:text-ide-primary hover:bg-ide-surface/60'
                }`}
              >
                <span
                  className={`ide-dot ${
                    isProblemTable ? 'ide-dot-green' : 'ide-dot-blue'
                  }`}
                  title={
                    isProblemTable
                      ? 'Primary table used in this problem'
                      : 'Additional table in database schema'
                  }
                />
                <span>{tbl.name}</span>
                <span className="text-[10px] text-ide-muted tabular-nums">
                  ({rowCount})
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Table Metadata & Search Bar */}
        {activeTableDef && (
          <div className="p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 font-mono">
                <TableIcon className="w-3.5 h-3.5 text-flame-500" />
                <span className="font-semibold text-ide-primary">{activeTableDef.name}</span>
                <span className="text-ide-muted">·</span>
                <span className="text-ide-secondary font-sans text-[11px]">
                  {activeTableDef.description}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {inspectorMode === 'data' && (
                  <div className="relative">
                    <Search className="w-3 h-3 text-ide-muted absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={rowSearchQuery}
                      onChange={(e) =>
                        dispatch({ type: 'SET_ROW_SEARCH', query: e.target.value })
                      }
                      placeholder={`Filter ${activeTableDef.name} rows...`}
                      className="pl-6 pr-5 py-0.5 border border-ide-hairline bg-ide-editor text-ide-primary placeholder:text-ide-muted text-[11px] font-mono outline-none w-40 sm:w-48 focus:border-flame-500"
                    />
                    {rowSearchQuery && (
                      <button
                        onClick={() => dispatch({ type: 'SET_ROW_SEARCH', query: '' })}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-ide-muted hover:text-ide-primary cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                )}

                <button
                  onClick={() =>
                    handleCopyOrInsert(
                      `SELECT * FROM ${activeTableDef.name} LIMIT 10;`
                    )
                  }
                  title="Insert SELECT query into editor"
                  className="flex items-center gap-1 px-2 py-0.5 border border-ide-hairline bg-ide-editor text-ide-secondary hover:text-ide-primary hover:border-flame-500/50 text-[11px] font-mono transition-colors cursor-pointer"
                >
                  {copiedToken ===
                  `SELECT * FROM ${activeTableDef.name} LIMIT 10;` ? (
                    <Check className="w-3 h-3 text-olive-500" />
                  ) : (
                    <Plus className="w-3 h-3 text-flame-500" />
                  )}
                  <span>Query Table</span>
                </button>
              </div>
            </div>

            {/* Mode A: Live Table Input Rows */}
            {inspectorMode === 'data' ? (
              <div className="border border-ide-hairline bg-ide-editor overflow-hidden">
                <div className="max-h-60 overflow-auto" role="region" aria-label="Table data rows" tabIndex={0}>
                  <table className="w-full text-left font-mono text-[11px] border-collapse forge-zebra-table">
                    <thead className="sticky top-0 z-10 ledger-rule bg-ide-surface">
                      <tr>
                        {activeTableDef.columns.map((col) => (
                          <th
                            key={col.name}
                            onClick={() => handleCopyOrInsert(col.name)}
                            title={`Click to copy/insert ${col.name} (${col.type})`}
                            className="px-2.5 py-1.5 font-semibold whitespace-nowrap border-r last:border-r-0 border-ide-hairline text-ide-primary hover:bg-ide-canvas cursor-pointer transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1">
                                {col.isPrimary && (
                                  <Key className="w-2.5 h-2.5 text-flame-500 shrink-0" />
                                )}
                                {col.isForeign && (
                                  <Link2 className="w-2.5 h-2.5 text-steel-500 shrink-0" />
                                )}
                                <span>{col.name}</span>
                              </div>
                              <span className="text-[9px] font-normal text-ide-muted uppercase">
                                {col.type}
                              </span>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {isLoading && filteredInputRows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={activeTableDef.columns.length}
                            className="px-3 py-4 text-center text-ide-muted"
                          >
                            Loading live table rows...
                          </td>
                        </tr>
                      ) : filteredInputRows.length > 0 ? (
                        filteredInputRows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className="ledger-rule hover:bg-ide-surface/50 transition-colors"
                          >
                            {row.map((val, cIdx) => (
                              <td
                                key={cIdx}
                                className="px-2.5 py-1.5 whitespace-nowrap tabular-nums border-r last:border-r-0 border-ide-hairline/50 text-ide-primary"
                              >
                                {val === null ? (
                                  <span className="text-ide-muted italic text-[10px]">
                                    null
                                  </span>
                                ) : (
                                  String(val)
                                )}
                              </td>
                            ))}
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={activeTableDef.columns.length}
                            className="px-3 py-4 text-center text-ide-muted italic"
                          >
                            No rows match "{rowSearchQuery}"
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Footer caption */}
                <div className="px-2.5 py-1 ledger-rule-top bg-ide-surface flex items-center justify-between text-[10px] font-mono text-ide-muted">
                  <span>
                    Showing {filteredInputRows.length} of{' '}
                    {activeTableResult?.rowCount ??
                      activeTableDef.sampleDataPreview.length}{' '}
                    total seed rows
                  </span>
                  <span>Click any column header to insert identifier</span>
                </div>
              </div>
            ) : (
              /* Mode B: Schema & Column Types Matrix */
              <div className="border border-ide-hairline bg-ide-editor overflow-hidden">
                <table className="w-full text-left font-mono text-[11px] border-collapse">
                  <thead className="ledger-rule bg-ide-surface text-ide-secondary">
                    <tr>
                      <th className="px-2.5 py-1.5 font-semibold">Column</th>
                      <th className="px-2.5 py-1.5 font-semibold">Type</th>
                      <th className="px-2.5 py-1.5 font-semibold">Constraint</th>
                      <th className="px-2.5 py-1.5 font-semibold">
                        Description / Sample
                      </th>
                      <th className="px-2.5 py-1.5 text-right font-semibold">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeTableDef.columns.map((col, idx) => {
                      const sampleVal =
                        activeTableDef.sampleDataPreview[0]?.[col.name];
                      return (
                        <tr
                          key={idx}
                          className="ledger-rule hover:bg-ide-surface/50"
                        >
                          <td className="px-2.5 py-1.5 font-semibold text-ide-primary whitespace-nowrap">
                            {col.name}
                          </td>
                          <td className="px-2.5 py-1.5 text-ide-secondary whitespace-nowrap">
                            {col.type}
                          </td>
                          <td className="px-2.5 py-1.5 whitespace-nowrap">
                            {col.isPrimary ? (
                              <span className="text-flame-500 flex items-center gap-1 font-bold">
                                <Key className="w-3 h-3" />
                                <span>PRIMARY KEY</span>
                              </span>
                            ) : col.isForeign && col.ref ? (
                              <span className="text-steel-500 flex items-center gap-1 font-bold">
                                <Link2 className="w-3 h-3" />
                                <span>FK → {col.ref}</span>
                              </span>
                            ) : (
                              <span className="text-ide-muted">—</span>
                            )}
                          </td>
                          <td className="px-2.5 py-1.5 font-sans text-ide-secondary">
                            {col.description ||
                              (sampleVal !== undefined
                                ? `e.g. ${
                                    sampleVal === null ? 'NULL' : sampleVal
                                  }`
                                : 'Standard attribute')}
                          </td>
                          <td className="px-2.5 py-1.5 text-right">
                            <button
                              onClick={() => handleCopyOrInsert(col.name)}
                              className="px-1.5 py-0.5 border border-ide-hairline bg-ide-surface text-[10px] text-ide-primary hover:border-flame-500/50 cursor-pointer"
                            >
                              {copiedToken === col.name ? 'Copied' : 'Insert'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. WORKED EXAMPLE & STEP-BY-STEP DERIVATION */}
      <div className="border border-ide-hairline bg-ide-surface p-3.5 space-y-3.5">
        <div className="flex items-center justify-between pb-2 ledger-rule">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold text-ide-primary">
            <span className="ide-dot ide-dot-green" />
            <span className="uppercase tracking-wider text-[11px]">
              Expected Output &amp; Worked Derivation
            </span>
          </div>
          {expectedOutput && expectedOutput.success && (
            <div className="flex items-center gap-2 font-mono text-[11px]">
              <span className="text-olive-500 font-bold tabular-nums">
                {expectedOutput.rowCount}{' '}
                {expectedOutput.rowCount === 1 ? 'row' : 'rows'} expected
              </span>
              {expectedOutput.values.length > 6 && (
                <button
                  onClick={() => dispatch({ type: 'TOGGLE_SHOW_ALL_EXPECTED' })}
                  className="text-ide-secondary hover:text-ide-primary underline cursor-pointer"
                >
                  {showAllExpectedRows
                    ? 'Show top 6'
                    : `Show all ${expectedOutput.values.length}`}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Expected Output Table */}
        <div className="border border-ide-hairline bg-ide-editor overflow-hidden text-xs">
          <div className="overflow-x-auto max-h-64" role="region" aria-label="Expected output rows" tabIndex={0}>
            {isLoading && !expectedOutput ? (
              <div className="p-4 text-center text-ide-muted font-mono text-xs">
                Computing expected output table...
              </div>
            ) : expectedOutput &&
              expectedOutput.success &&
              expectedOutput.columns.length > 0 ? (
              <table className="w-full text-left font-mono text-[11px] border-collapse forge-zebra-table">
                <thead className="sticky top-0 ledger-rule bg-ide-surface">
                  <tr>
                    {expectedOutput.columns.map((col, idx) => (
                      <th
                        key={idx}
                        className="px-2.5 py-1.5 font-semibold text-olive-500 whitespace-nowrap border-r last:border-r-0 border-ide-hairline"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {expectedRowsToDisplay.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className="ledger-rule hover:bg-ide-surface/50"
                    >
                      {row.map((val, cIdx) => (
                        <td
                          key={cIdx}
                          className="px-2.5 py-1.5 whitespace-nowrap tabular-nums border-r last:border-r-0 border-ide-hairline/40 text-ide-primary"
                        >
                          {val === null ? (
                            <span className="text-ide-muted italic">null</span>
                          ) : typeof val === 'number' &&
                            !Number.isInteger(val) ? (
                            Number(val.toFixed(4))
                          ) : (
                            String(val)
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-3 text-center text-ide-muted font-mono text-xs">
                Run or check your query to inspect output rows.
              </div>
            )}
          </div>
        </div>

        {/* Step-by-Step Transformation Pipeline Trace */}
        <div className="space-y-1.5 pt-1">
          <div className="text-[11px] font-mono uppercase tracking-wider text-ide-secondary font-semibold">
            How Input Transforms to Expected Output:
          </div>
          <div className="space-y-1.5">
            {derivationSteps.map((step, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 p-2 border border-ide-hairline bg-ide-editor text-xs"
              >
                <span className="font-mono text-[10px] font-semibold text-flame-500 uppercase px-1.5 py-0.5 bg-ide-surface border border-ide-hairline shrink-0">
                  {idx + 1}. {step.label}
                </span>
                <span className="font-sans leading-relaxed text-ide-primary">
                  {step.detail}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
