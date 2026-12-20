import React, { useReducer, useEffect, useRef } from 'react';
import { ExecutionResult } from '../types/sql';
import {
  PipelineStage,
  INITIAL_PIPELINE_STATE,
  pipelineReducer,
} from '../state/pipelineReducer';
import {
  GitCommitHorizontal,
  ArrowRight,
  AlertCircle,
  Loader2,
} from 'lucide-react';

export type { PipelineStage };

interface QueryPipelineDebuggerProps {
  userSql: string;
  onExecuteStageSql: (sql: string) => Promise<ExecutionResult> | ExecutionResult;
  isDark?: boolean;
}

/**
 * Extracts top-level SQL clauses (outside parentheses and string literals)
 * and synthesizes executable intermediate SQLite queries for step-by-step debugging.
 */
async function buildPipelineStages(
  rawSql: string,
  runSql: (sql: string) => Promise<ExecutionResult> | ExecutionResult
): Promise<PipelineStage[]> {
  const cleaned = rawSql
    .replace(/--.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .trim()
    .replace(/;+$/, '')
    .trim();

  if (!cleaned) return [];

  let depth = 0;
  let inSingleQuote = false;
  let inDoubleQuote = false;

  const topLevelPositions: Array<{ keyword: string; index: number; length: number }> = [];
  const clauseRegex =
    /\b(WITH|SELECT|FROM|LEFT\s+OUTER\s+JOIN|LEFT\s+JOIN|INNER\s+JOIN|RIGHT\s+JOIN|CROSS\s+JOIN|JOIN|WHERE|GROUP\s+BY|HAVING|WINDOW|ORDER\s+BY|LIMIT)\b/gi;

  const depths = new Int32Array(cleaned.length);
  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (ch === "'" && !inDoubleQuote) {
      inSingleQuote = !inSingleQuote;
    } else if (ch === '"' && !inSingleQuote) {
      inDoubleQuote = !inDoubleQuote;
    } else if (!inSingleQuote && !inDoubleQuote) {
      if (ch === '(') depth++;
      else if (ch === ')') depth = Math.max(0, depth - 1);
    }
    depths[i] = inSingleQuote || inDoubleQuote ? -1 : depth;
  }

  let match: RegExpExecArray | null;
  while ((match = clauseRegex.exec(cleaned)) !== null) {
    const idx = match.index;
    if (depths[idx] === 0) {
      const kw = match[0].replace(/\s+/g, ' ').toUpperCase();
      topLevelPositions.push({
        keyword: kw,
        index: idx,
        length: match[0].length,
      });
    }
  }

  const selectIdx = topLevelPositions.findIndex((p) => p.keyword === 'SELECT');
  const fromIdx = topLevelPositions.findIndex(
    (p, i) => i > selectIdx && p.keyword === 'FROM'
  );

  if (selectIdx === -1 || fromIdx === -1) {
    const res = await runSql(cleaned);
    return [
      {
        id: 'stage-full',
        stepNumber: 1,
        clauseName: 'QUERY EXECUTION',
        clauseSnippet: cleaned,
        synthesizedSql: cleaned,
        description: 'Direct query evaluation against in-memory SQLite engine.',
        result: res,
        inputRowCount: null,
        outputRowCount: res.rowCount,
      },
    ];
  }

  const ctePrefix =
    selectIdx > 0 ? cleaned.slice(0, topLevelPositions[selectIdx].index).trim() + '\n' : '';

  const selectPos = topLevelPositions[selectIdx];
  const fromPos = topLevelPositions[fromIdx];

  const selectExpr = cleaned
    .slice(selectPos.index + selectPos.length, fromPos.index)
    .trim();

  const afterFrom = topLevelPositions.slice(fromIdx);

  const getSlice = (startItemIdx: number, endItemIdx?: number) => {
    const start = afterFrom[startItemIdx].index;
    const end =
      endItemIdx !== undefined && endItemIdx < afterFrom.length
        ? afterFrom[endItemIdx].index
        : cleaned.length;
    return cleaned.slice(start, end).trim();
  };

  const firstJoinIdx = afterFrom.findIndex((p) => p.keyword.includes('JOIN'));
  const whereIdx = afterFrom.findIndex((p) => p.keyword === 'WHERE');
  const groupIdx = afterFrom.findIndex((p) => p.keyword === 'GROUP BY');
  const havingIdx = afterFrom.findIndex((p) => p.keyword === 'HAVING');
  const orderIdx = afterFrom.findIndex((p) => p.keyword === 'ORDER BY');
  const limitIdx = afterFrom.findIndex((p) => p.keyword === 'LIMIT');

  const nextBoundaryAfter = (idx: number) => {
    const candidates = [
      firstJoinIdx,
      whereIdx,
      groupIdx,
      havingIdx,
      orderIdx,
      limitIdx,
    ].filter((c) => c > idx);
    return candidates.length > 0 ? Math.min(...candidates) : afterFrom.length;
  };

  const nextBoundaryAfterJoins = () => {
    const candidates = [whereIdx, groupIdx, havingIdx, orderIdx, limitIdx].filter(
      (c) => c > 0
    );
    return candidates.length > 0 ? Math.min(...candidates) : afterFrom.length;
  };

  const stages: PipelineStage[] = [];
  let prevRowCount: number | null = null;

  // STAGE 1: FROM
  const baseFromClause = getSlice(0, nextBoundaryAfter(0));
  const stage1Sql = `${ctePrefix}SELECT * ${baseFromClause}`;
  const stage1Res = await runSql(stage1Sql);
  stages.push({
    id: 'stage-from',
    stepNumber: stages.length + 1,
    clauseName: 'FROM',
    clauseSnippet: baseFromClause,
    synthesizedSql: stage1Sql,
    description: 'Loads base table records into the working set.',
    result: stage1Res,
    inputRowCount: prevRowCount,
    outputRowCount: stage1Res.rowCount,
  });
  if (stage1Res.success) prevRowCount = stage1Res.rowCount;

  // STAGE 2: JOINs
  const fromWithJoinsClause = getSlice(0, nextBoundaryAfterJoins());
  if (firstJoinIdx !== -1) {
    const joinSnippet = cleaned
      .slice(
        afterFrom[firstJoinIdx].index,
        nextBoundaryAfterJoins() < afterFrom.length
          ? afterFrom[nextBoundaryAfterJoins()].index
          : cleaned.length
      )
      .trim();
    const stage2Sql = `${ctePrefix}SELECT * ${fromWithJoinsClause}`;
    const stage2Res = await runSql(stage2Sql);
    stages.push({
      id: 'stage-join',
      stepNumber: stages.length + 1,
      clauseName: 'JOIN',
      clauseSnippet: joinSnippet,
      synthesizedSql: stage2Sql,
      description: 'Combines related rows across joined tables based on join predicates.',
      result: stage2Res,
      inputRowCount: prevRowCount,
      outputRowCount: stage2Res.rowCount,
    });
    if (stage2Res.success) prevRowCount = stage2Res.rowCount;
  }

  // STAGE 3: WHERE
  if (whereIdx !== -1) {
    const endOfWhere = [groupIdx, havingIdx, orderIdx, limitIdx].filter(
      (c) => c > whereIdx
    );
    const whereBoundary =
      endOfWhere.length > 0 ? Math.min(...endOfWhere) : afterFrom.length;
    const whereSnippet = getSlice(whereIdx, whereBoundary);
    const fromThroughWhere = getSlice(0, whereBoundary);
    const stage3Sql = `${ctePrefix}SELECT * ${fromThroughWhere}`;
    const stage3Res = await runSql(stage3Sql);
    stages.push({
      id: 'stage-where',
      stepNumber: stages.length + 1,
      clauseName: 'WHERE',
      clauseSnippet: whereSnippet,
      synthesizedSql: stage3Sql,
      description: 'Filters working rows where the boolean predicate evaluates to true.',
      result: stage3Res,
      inputRowCount: prevRowCount,
      outputRowCount: stage3Res.rowCount,
    });
    if (stage3Res.success) prevRowCount = stage3Res.rowCount;
  }

  // STAGE 4: GROUP BY & HAVING
  if (groupIdx !== -1) {
    const endOfGroup = [orderIdx, limitIdx].filter((c) => c > groupIdx);
    const groupBoundary =
      endOfGroup.length > 0 ? Math.min(...endOfGroup) : afterFrom.length;
    const groupSnippet = getSlice(groupIdx, groupBoundary);
    const fromThroughGroup = getSlice(0, groupBoundary);
    const stage4Sql = `${ctePrefix}SELECT ${selectExpr} ${fromThroughGroup}`;
    const stage4Res = await runSql(stage4Sql);
    stages.push({
      id: 'stage-group',
      stepNumber: stages.length + 1,
      clauseName: havingIdx !== -1 ? 'GROUP BY · HAVING' : 'GROUP BY',
      clauseSnippet: groupSnippet,
      synthesizedSql: stage4Sql,
      description:
        'Collapses matching rows into summary buckets and computes aggregate functions.',
      result: stage4Res,
      inputRowCount: prevRowCount,
      outputRowCount: stage4Res.rowCount,
    });
    if (stage4Res.success) prevRowCount = stage4Res.rowCount;
  }

  // STAGE 5: SELECT Projection
  if (groupIdx === -1) {
    const preOrderBoundary = [orderIdx, limitIdx].filter((c) => c > 0);
    const selectBoundary =
      preOrderBoundary.length > 0 ? Math.min(...preOrderBoundary) : afterFrom.length;
    const fromBeforeOrder = getSlice(0, selectBoundary);
    const stage5Sql = `${ctePrefix}SELECT ${selectExpr} ${fromBeforeOrder}`;
    const stage5Res = await runSql(stage5Sql);
    stages.push({
      id: 'stage-select',
      stepNumber: stages.length + 1,
      clauseName: 'SELECT',
      clauseSnippet: `SELECT ${selectExpr}`,
      synthesizedSql: stage5Sql,
      description: 'Projects requested columns, aliases, scalar expressions, and window functions.',
      result: stage5Res,
      inputRowCount: prevRowCount,
      outputRowCount: stage5Res.rowCount,
    });
    if (stage5Res.success) prevRowCount = stage5Res.rowCount;
  }

  // STAGE 6: ORDER BY / LIMIT
  if (orderIdx !== -1 || limitIdx !== -1) {
    const startClause =
      orderIdx !== -1 && limitIdx !== -1
        ? Math.min(orderIdx, limitIdx)
        : orderIdx !== -1
        ? orderIdx
        : limitIdx;
    const orderLimitSnippet = getSlice(startClause, afterFrom.length);
    const finalRes = await runSql(cleaned);
    stages.push({
      id: 'stage-order-limit',
      stepNumber: stages.length + 1,
      clauseName:
        orderIdx !== -1 && limitIdx !== -1
          ? 'ORDER BY · LIMIT'
          : orderIdx !== -1
          ? 'ORDER BY'
          : 'LIMIT',
      clauseSnippet: orderLimitSnippet,
      synthesizedSql: cleaned,
      description: 'Sorts projected result rows and slices the final row window.',
      result: finalRes,
      inputRowCount: prevRowCount,
      outputRowCount: finalRes.rowCount,
    });
  }

  return stages;
}

export const QueryPipelineDebugger: React.FC<QueryPipelineDebuggerProps> = ({
  userSql,
  onExecuteStageSql,
}) => {
  const [pipelineState, dispatch] = useReducer(
    pipelineReducer,
    INITIAL_PIPELINE_STATE
  );
  const requestIdRef = useRef(0);

  useEffect(() => {
    const requestId = ++requestIdRef.current;
    const trimmed = userSql.trim();

    if (!trimmed) {
      dispatch({ type: 'SET_EMPTY', requestId });
      return;
    }

    let cancelled = false;
    dispatch({ type: 'START_BUILD', requestId });

    buildPipelineStages(userSql, onExecuteStageSql)
      .then((built) => {
        if (!cancelled) {
          dispatch({ type: 'BUILD_SUCCESS', requestId, stages: built });
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          dispatch({
            type: 'BUILD_ERROR',
            requestId,
            error:
              err instanceof Error
                ? err.message
                : 'Failed to build SQL execution pipeline.',
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [userSql, onExecuteStageSql]);

  const { stages, selectedStageIdx, status, error } = pipelineState;

  if (status === 'building' && stages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center font-mono bg-ide-editor text-ide-primary">
        <Loader2 className="w-6 h-6 text-flame-500 animate-spin mb-2" />
        <p className="text-xs font-medium text-ide-secondary">
          Evaluating SQL execution pipeline stages...
        </p>
      </div>
    );
  }

  if (status === 'error' && stages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center font-mono bg-ide-editor text-ide-primary">
        <AlertCircle className="w-6 h-6 text-crimson-500 mb-2" />
        <p className="text-xs font-semibold text-crimson-500 mb-1">
          Pipeline Evaluation Failed
        </p>
        <p className="text-[11px] text-ide-secondary max-w-md">{error}</p>
      </div>
    );
  }

  if (status === 'empty' || stages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center font-mono bg-ide-editor text-ide-primary">
        <GitCommitHorizontal className="w-6 h-6 text-ide-muted mb-2" />
        <p className="text-xs font-medium text-ide-secondary">
          Write a SQL query in the editor to inspect its step-by-step execution pipeline.
        </p>
      </div>
    );
  }

  const activeStage = stages[Math.min(selectedStageIdx, stages.length - 1)] || stages[0];
  const stageResult = activeStage.result;

  const getDeltaLabel = (stage: PipelineStage) => {
    if (stage.inputRowCount === null || !stage.result?.success) return null;
    const diff = stage.outputRowCount - stage.inputRowCount;
    if (diff === 0) return '100% kept';
    if (diff < 0) {
      const pct =
        stage.inputRowCount > 0
          ? Math.round((stage.outputRowCount / stage.inputRowCount) * 100)
          : 0;
      return `${diff} rows (${pct}%)`;
    }
    return `+${diff} rows`;
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden font-sans bg-ide-editor text-ide-primary">
      {/* Top Pipeline Stepper Rail */}
      <div className="px-3.5 py-2.5 ledger-rule bg-ide-surface overflow-x-auto shrink-0">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-[11px] font-mono">
            <span className="font-semibold text-ide-primary uppercase tracking-wider">
              Logical SQL Execution Pipeline
            </span>
            <span className="text-ide-muted">·</span>
            <span className="text-ide-secondary">
              Click any stage to inspect live intermediate rows
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-mono text-ide-muted tabular-nums">
            {status === 'building' && (
              <span className="inline-flex items-center gap-1 text-flame-500">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>Updating...</span>
              </span>
            )}
            <span>
              {stages.length} stage{stages.length === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 min-w-max">
          {stages.map((stage, idx) => {
            const isSelected = idx === selectedStageIdx;
            const isError = stage.result && !stage.result.success;
            const delta = getDeltaLabel(stage);

            return (
              <React.Fragment key={stage.id}>
                <button
                  onClick={() => dispatch({ type: 'SELECT_STAGE', index: idx })}
                  className={`group flex flex-col items-start px-3 py-2 border text-left transition-all cursor-pointer min-w-[132px] ${
                    isSelected
                      ? 'bg-ide-editor border-flame-500 text-ide-primary stamp'
                      : 'bg-ide-canvas border-ide-hairline text-ide-secondary hover:border-flame-500/40 hover:text-ide-primary'
                  }`}
                >
                  <div className="flex items-center justify-between w-full gap-2 mb-1">
                    <span className="text-[10px] font-mono font-bold tracking-wider uppercase flex items-center gap-1.5">
                      <span
                        className={`ide-dot ${
                          isError
                            ? 'ide-dot-rose'
                            : isSelected
                            ? 'ide-dot-amber'
                            : 'ide-dot-blue'
                        }`}
                      />
                      {stage.stepNumber}. {stage.clauseName}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between w-full gap-2 font-mono">
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        isError
                          ? 'text-crimson-500'
                          : isSelected
                          ? 'text-ide-primary'
                          : 'text-ide-secondary'
                      }`}
                    >
                      {isError ? 'Error' : `${stage.outputRowCount} rows`}
                    </span>
                    {delta && (
                      <span className="text-[10px] text-ide-muted tabular-nums">
                        {delta}
                      </span>
                    )}
                  </div>
                </button>

                {idx < stages.length - 1 && (
                  <ArrowRight className="w-3.5 h-3.5 text-ide-muted shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Active Stage Inspector Header */}
      <div className="px-3.5 py-2 ledger-rule bg-ide-canvas flex flex-wrap items-center justify-between gap-2 text-xs font-mono shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-1.5 py-0.5 bg-flame-500 text-[#14110e] text-[10px] font-bold shrink-0">
            STAGE {activeStage.stepNumber}
          </span>
          <code className="text-xs text-ide-primary truncate font-mono">
            {activeStage.clauseSnippet}
          </code>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-ide-secondary shrink-0 tabular-nums">
          {activeStage.inputRowCount !== null && (
            <span>
              In: <strong className="text-ide-primary">{activeStage.inputRowCount}</strong>
            </span>
          )}
          <span>
            Out: <strong className="text-ide-primary">{activeStage.outputRowCount}</strong> rows
          </span>
          {stageResult?.executionTimeMs !== undefined && (
            <span>{stageResult.executionTimeMs} ms</span>
          )}
        </div>
      </div>

      {/* Intermediate Data Table Preview */}
      <div className="flex-1 overflow-auto">
        {!stageResult ? (
          <div className="p-8 text-center text-xs font-mono text-ide-muted">
            No stage data available.
          </div>
        ) : !stageResult.success ? (
          <div className="p-4 m-3.5 border border-crimson-500/40 bg-crimson-500/10 text-xs font-mono text-crimson-500 space-y-1.5">
            <div className="font-semibold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-crimson-500" />
              <span>Stage Evaluation Error</span>
            </div>
            <p className="text-[11px] text-ide-primary">{stageResult.error}</p>
          </div>
        ) : stageResult.columns.length === 0 ? (
          <div className="p-8 text-center text-xs font-mono text-ide-muted">
            Stage returned 0 columns.
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs font-mono forge-zebra-table">
            <thead>
              <tr className="ledger-rule bg-ide-surface text-[10px] uppercase tracking-wider text-ide-secondary sticky top-0 z-10">
                <th className="py-2 px-3 w-10 text-right text-ide-muted">#</th>
                {stageResult.columns.map((col, cIdx) => (
                  <th key={cIdx} className="py-2 px-3 font-semibold text-ide-primary">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stageResult.values.length === 0 ? (
                <tr>
                  <td
                    colSpan={stageResult.columns.length + 1}
                    className="py-10 text-center text-ide-muted"
                  >
                    0 rows survived at stage [{activeStage.clauseName}]. Check your join or filter condition.
                  </td>
                </tr>
              ) : (
                stageResult.values.slice(0, 100).map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className="ledger-rule hover:bg-ide-surface/50"
                  >
                    <td className="py-1.5 px-3 text-right text-[10px] text-ide-muted tabular-nums">
                      {rIdx + 1}
                    </td>
                    {row.map((val, cIdx) => (
                      <td
                        key={cIdx}
                        className="py-1.5 px-3 whitespace-nowrap text-ide-primary tabular-nums"
                      >
                        {val === null ? (
                          <span className="text-ide-muted italic">null</span>
                        ) : (
                          String(val)
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
