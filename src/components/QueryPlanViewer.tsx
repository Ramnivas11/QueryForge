import React, { useMemo } from 'react';
import { ExecutionResult } from '../types/sql';
import {
  Activity,
  Zap,
  TrendingUp,
  Cpu,
} from 'lucide-react';

interface QueryPlanStep {
  id: number;
  parent: number;
  detail: string;
  category: 'index' | 'scan' | 'sort' | 'subquery' | 'other';
  impact: 'low' | 'medium' | 'high';
  explanation: string;
}

interface QueryPlanViewerProps {
  planResult: ExecutionResult | null;
  userSql: string;
  isDark?: boolean;
}

export const QueryPlanViewer: React.FC<QueryPlanViewerProps> = ({
  planResult,
}) => {
  const steps: QueryPlanStep[] = useMemo(() => {
    if (!planResult || !planResult.values || planResult.values.length === 0) {
      return [];
    }

    return planResult.values.map((row) => {
      const id = typeof row[0] === 'number' ? row[0] : 0;
      const parent = typeof row[1] === 'number' ? row[1] : 0;
      const detail = String(row[row.length - 1] || '');

      let category: QueryPlanStep['category'] = 'other';
      let impact: QueryPlanStep['impact'] = 'low';
      let explanation = 'Database engine internal execution operation.';

      const upper = detail.toUpperCase();

      if (upper.includes('USING INDEX') || upper.includes('SEARCH')) {
        category = 'index';
        impact = 'low';
        explanation = 'Fast index seek/scan utilizing B-Tree index pointers (O(log N)).';
      } else if (upper.includes('SCAN')) {
        category = 'scan';
        impact = 'high';
        explanation = 'Full table sequential scan. Examines every row in the table (O(N)).';
      } else if (upper.includes('TEMP B-TREE')) {
        category = 'sort';
        impact = 'medium';
        explanation = 'Materializes an in-memory B-Tree to evaluate ORDER BY, GROUP BY, or DISTINCT.';
      } else if (upper.includes('SUBQUERY') || upper.includes('COMPOUND')) {
        category = 'subquery';
        impact = 'medium';
        explanation = 'Subquery or compound union evaluation block.';
      }

      return {
        id,
        parent,
        detail,
        category,
        impact,
        explanation,
      };
    });
  }, [planResult]);

  const hasTableScan = steps.some((s) => s.category === 'scan');
  const hasTempBTree = steps.some((s) => s.category === 'sort');

  const assessment = useMemo(() => {
    if (steps.length === 0) return null;
    if (hasTableScan && hasTempBTree) {
      return {
        grade: 'Needs Optimization',
        color: 'text-flame-500',
        bgColor: 'bg-flame-500/10',
        description:
          'Query performs both sequential full table scans and temporary in-memory sorting.',
      };
    }
    if (hasTableScan) {
      return {
        grade: 'Moderate Efficiency',
        color: 'text-steel-500',
        bgColor: 'bg-steel-500/10',
        description:
          'Full table scan detected. In small practice tables this runs in <1ms, but in production would benefit from indexes.',
      };
    }
    return {
      grade: 'High Performance',
      color: 'text-olive-500',
      bgColor: 'bg-olive-500/10',
      description:
        'Query structure is well-optimized with efficient index seek operations and minimal memory overhead.',
    };
  }, [steps, hasTableScan, hasTempBTree]);

  if (!planResult || !planResult.success || steps.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-ide-editor text-ide-primary">
        <Cpu className="w-8 h-8 text-ide-muted mb-2" />
        <h4 className="text-sm font-display italic font-semibold text-ide-primary">
          No Query Plan Available
        </h4>
        <p className="text-xs text-ide-secondary max-w-sm mt-1">
          Execute a query or click &ldquo;Explain&rdquo; in the editor toolbar to inspect the SQLite query planner decisions.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full bg-ide-editor text-ide-primary overflow-y-auto">
      {/* Assessment Banner */}
      {assessment && (
        <div className={`p-4 ledger-rule ${assessment.bgColor}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className={`w-4 h-4 ${assessment.color}`} />
              <span className={`text-xs font-bold font-mono ${assessment.color}`}>
                Plan Assessment: {assessment.grade}
              </span>
            </div>
            <span className="text-[11px] font-mono text-ide-secondary tabular-nums">
              {steps.length} execution step{steps.length === 1 ? '' : 's'}
            </span>
          </div>
          <p className="text-xs text-ide-primary mt-1 font-sans">
            {assessment.description}
          </p>
        </div>
      )}

      {/* Steps Timeline Tree */}
      <div className="p-4 space-y-3 flex-1">
        <div className="text-[11px] font-mono text-ide-secondary uppercase tracking-wider flex items-center gap-1.5 mb-1">
          <Activity className="w-3.5 h-3.5 text-flame-500" />
          Execution Step Hierarchy (EXPLAIN QUERY PLAN)
        </div>

        <div className="space-y-2.5">
          {steps.map((step, idx) => {
            const isScan = step.category === 'scan';
            const isIdx = step.category === 'index';
            const isSort = step.category === 'sort';

            const badgeBg = isScan
              ? 'bg-flame-500/15 text-flame-500 border-flame-500/35'
              : isIdx
              ? 'bg-olive-500/15 text-olive-500 border-olive-500/35'
              : isSort
              ? 'bg-steel-500/15 text-steel-500 border-steel-500/35'
              : 'bg-ide-surface text-ide-secondary border-ide-hairline';

            return (
              <div
                key={idx}
                className="bg-ide-surface border border-ide-hairline p-3.5 flex flex-col gap-2 hover:border-flame-500/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono text-ide-muted px-1.5 py-0.5 bg-ide-editor border border-ide-hairline">
                      Step #{step.id || idx + 1}
                    </span>

                    <span
                      className={`text-[10px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 border ${badgeBg}`}
                    >
                      {step.category}
                    </span>

                    <span className="text-xs font-mono font-semibold text-ide-primary">
                      {step.detail}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 ${
                      step.impact === 'high'
                        ? 'text-flame-500 bg-flame-500/10'
                        : step.impact === 'medium'
                        ? 'text-steel-500 bg-steel-500/10'
                        : 'text-olive-500 bg-olive-500/10'
                    }`}
                  >
                    {step.impact} cost
                  </span>
                </div>

                <p className="text-[11px] text-ide-secondary font-sans pl-1">
                  {step.explanation}
                </p>
              </div>
            );
          })}
        </div>

        {/* Database Tuning & Interview Tips Box */}
        <div className="mt-4 p-3.5 bg-ide-surface border border-ide-hairline">
          <div className="flex items-center gap-2 text-xs font-semibold text-ide-primary font-mono mb-1.5">
            <TrendingUp className="w-4 h-4 text-flame-500" />
            Interview &amp; Production Insights
          </div>
          <ul className="text-[11px] text-ide-secondary space-y-1.5 list-disc list-inside">
            <li>
              <strong className="text-ide-primary">Full Table Scans:</strong> Expected on small SQLite fixtures, but in SQL interviews explain how a composite B-tree index on <code className="text-flame-500 bg-ide-editor px-1 py-0.5 border border-ide-hairline">WHERE</code> and <code className="text-flame-500 bg-ide-editor px-1 py-0.5 border border-ide-hairline">JOIN</code> columns turns this into an index seek.
            </li>
            {hasTempBTree && (
              <li>
                <strong className="text-ide-primary">Temp B-Trees:</strong> Used for sorting. If queried frequently, creating an index matching the <code className="text-flame-500 bg-ide-editor px-1 py-0.5 border border-ide-hairline">ORDER BY</code> direction allows retrieving pre-sorted index leaves directly.
              </li>
            )}
            <li>
              <strong className="text-ide-primary">Execution Speed:</strong> SQLite in-memory execution completed in{' '}
              <span className="text-olive-500 font-mono tabular-nums">
                {planResult.executionTimeMs} ms
              </span>.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
