import React, { useState, useMemo, useEffect } from 'react';
import { ExecutionResult, SqlPrimitive } from '../types/sql';
import {
  Download,
  Copy,
  Check,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  X,
  AlertCircle,
  BarChart2,
  Filter,
  ChevronDown,
  Info,
  Lightbulb,
} from 'lucide-react';
import { AnvilEmptyIllustration, SolvedStampOverlay } from './ForgeUI';
import { DatabaseSchema } from '../types/sql';
import { explainSqlError } from '../utils/sqlErrorExplainer';

interface ResultsTableProps {
  result: ExecutionResult | null;
  isLoading: boolean;
  isDark?: boolean;
  onInsertSqlFilter?: (snippet: string) => void;
  showSolvedStamp?: boolean;
  onDismissSolvedStamp?: () => void;
  schema?: DatabaseSchema | null;
}

interface ColumnProfile {
  name: string;
  inferredType: 'INT' | 'FLOAT' | 'TEXT' | 'NULL';
  totalCount: number;
  nullCount: number;
  nullPct: number;
  distinctCount: number;
  minVal?: number;
  maxVal?: number;
  avgVal?: number;
  topValues: Array<{ val: string; count: number; pct: number }>;
}

export const PAGE_STEP = 100;
export const MAX_RENDERED_ROWS = 1000;
const MAX_PROFILE_SAMPLE_ROWS = 2000;
const FORMULA_PREFIX_REGEX = /^[=+\-@]/;

/**
 * Formats a cell for CSV export:
 * - null/undefined -> empty string
 * - finite numbers -> unquoted numeric string
 * - strings starting with =, +, -, @ -> prefixed with a single quote (')
 * - strings containing commas, quotes,newlines, or prefixed -> wrapped in double quotes with "" escaping
 */
export function formatCsvCell(val: SqlPrimitive): string {
  if (val === null || val === undefined) return '';
  if (typeof val === 'number') {
    return Number.isFinite(val) ? String(val) : '';
  }

  let str =
    val instanceof Uint8Array ? `[BLOB ${val.byteLength}B]` : String(val);

  if (FORMULA_PREFIX_REGEX.test(str)) {
    str = `'${str}`;
  }

  return `"${str.replace(/"/g, '""')}"`;
}

export const ResultsTable: React.FC<ResultsTableProps> = React.memo(({
  result,
  isLoading,
  onInsertSqlFilter,
  showSolvedStamp = false,
  onDismissSolvedStamp,
  schema,
}) => {
  const [filterText, setFilterText] = useState('');
  const [sortCol, setSortCol] = useState<number | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [visibleLimit, setVisibleLimit] = useState<number>(PAGE_STEP);
  const [copiedType, setCopiedType] = useState<
    'json' | 'csv' | 'cell' | 'row' | null
  >(null);
  const [showColumnStats, setShowColumnStats] = useState(true);
  const [selectedCell, setSelectedCell] = useState<{
    rowIdx: number;
    colIdx: number;
  } | null>(null);

  const [showGridOverflow, setShowGridOverflow] = useState(false);

  // Reset visible row pagination when result or filter/sort changes
  useEffect(() => {
    setVisibleLimit(PAGE_STEP);
    setSelectedCell(null);
  }, [result, filterText, sortCol, sortDir]);

  const handleSort = (colIdx: number) => {
    if (sortCol === colIdx) {
      if (sortDir === 'asc') {
        setSortDir('desc');
      } else {
        setSortCol(null);
        setSortDir('asc');
      }
    } else {
      setSortCol(colIdx);
      setSortDir('asc');
    }
  };

  const processedValues = useMemo(() => {
    if (!result || !result.values) return [];
    let rows = [...result.values];

    if (filterText.trim()) {
      const q = filterText.toLowerCase();
      rows = rows.filter((r) =>
        r.some((val) =>
          val === null ? false : String(val).toLowerCase().includes(q)
        )
      );
    }

    if (sortCol !== null && sortCol < (result.columns?.length || 0)) {
      rows.sort((a, b) => {
        const valA = a[sortCol];
        const valB = b[sortCol];

        if (valA === null && valB === null) return 0;
        if (valA === null) return 1;
        if (valB === null) return -1;

        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortDir === 'asc' ? valA - valB : valB - valA;
        }

        const strA = String(valA).toLowerCase();
        const strB = String(valB).toLowerCase();
        if (strA < strB) return sortDir === 'asc' ? -1 : 1;
        if (strA > strB) return sortDir === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return rows;
  }, [result, filterText, sortCol, sortDir]);

  const cappedDisplayLimit = Math.min(visibleLimit, MAX_RENDERED_ROWS);

  const visibleRows = useMemo(
    () => processedValues.slice(0, cappedDisplayLimit),
    [processedValues, cappedDisplayLimit]
  );

  // Compute rich column distributions & profiles (bounded sample for O(1) UI work on huge inputs)
  const columnProfiles = useMemo<ColumnProfile[]>(() => {
    if (!result || !result.columns || !result.values) return [];
    const total = Math.min(result.values.length, MAX_PROFILE_SAMPLE_ROWS);

    return result.columns.map((colName, cIdx) => {
      let nullCount = 0;
      let numCount = 0;
      let floatCount = 0;
      let sum = 0;
      let minVal = Infinity;
      let maxVal = -Infinity;
      const freqMap = new Map<string, number>();

      for (let r = 0; r < total; r++) {
        const v = result.values[r][cIdx];
        if (v === null || v === undefined) {
          nullCount++;
          continue;
        }
        const key = String(v);
        freqMap.set(key, (freqMap.get(key) || 0) + 1);

        if (typeof v === 'number') {
          const n = v;
          numCount++;
          if (!Number.isInteger(n)) floatCount++;
          sum += n;
          if (n < minVal) minVal = n;
          if (n > maxVal) maxVal = n;
        }
      }

      const nonNull = total - nullCount;
      let inferredType: ColumnProfile['inferredType'] = 'TEXT';
      if (nonNull === 0) {
        inferredType = 'NULL';
      } else if (numCount === nonNull) {
        inferredType = floatCount > 0 ? 'FLOAT' : 'INT';
      }

      const topValues = Array.from(freqMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2)
        .map(([val, count]) => ({
          val,
          count,
          pct: total > 0 ? Math.round((count / total) * 100) : 0,
        }));

      return {
        name: colName,
        inferredType,
        totalCount: total,
        nullCount,
        nullPct: total > 0 ? Math.round((nullCount / total) * 100) : 0,
        distinctCount: freqMap.size,
        minVal: numCount > 0 ? Math.round(minVal * 100) / 100 : undefined,
        maxVal: numCount > 0 ? Math.round(maxVal * 100) / 100 : undefined,
        avgVal:
          numCount > 0 ? Math.round((sum / numCount) * 100) / 100 : undefined,
        topValues,
      };
    });
  }, [result]);

  const handleCopyJson = () => {
    if (!result) return;
    const objects = processedValues.map((row) => {
      const obj: Record<string, SqlPrimitive> = {};
      result.columns.forEach((col, i) => {
        obj[col] = row[i];
      });
      return obj;
    });
    navigator.clipboard.writeText(JSON.stringify(objects, null, 2));
    setCopiedType('json');
    setTimeout(() => setCopiedType(null), 1800);
  };

  const handleDownloadCsv = () => {
    if (!result) return;
    const headers = result.columns
      .map((c) => {
        const safeCol = FORMULA_PREFIX_REGEX.test(c) ? `'${c}` : c;
        return `"${safeCol.replace(/"/g, '""')}"`;
      })
      .join(',');
    const rows = processedValues.map((row) =>
      row.map((val) => formatCsvCell(val)).join(',')
    );
    const csvContent = '\uFEFF' + [headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `queryforge_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-xs font-mono text-ide-secondary bg-ide-editor">
        <span className="inline-flex items-center gap-2">
          <span className="ide-dot ide-dot-amber animate-pulse" />
          <span>Cooling... executing against SQLite</span>
        </span>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="relative flex flex-col items-center justify-center h-full p-6 text-center select-none bg-ide-editor">
        {showSolvedStamp && (
          <SolvedStampOverlay onDismiss={onDismissSolvedStamp} />
        )}
        <AnvilEmptyIllustration className="w-24 h-16 mb-3 opacity-90" />
        <p className="font-display text-sm font-semibold text-ide-primary">
          Nothing on the anvil yet. Run a query to see rows.
        </p>
        <p className="text-xs font-mono text-ide-secondary mt-1.5">
          Press{' '}
          <kbd className="px-1.5 py-0.5 border border-ide-hairline bg-ide-surface text-ide-primary">
            Ctrl+↵
          </kbd>{' '}
          to execute against the active schema.
        </p>
      </div>
    );
  }

  if (!result.success) {
    const explanation = explainSqlError(result.error, schema);

    return (
      <div
        data-lenis-prevent
        className="p-4 h-full overflow-auto bg-ide-editor space-y-3"
      >
        {explanation && (
          <div className="border border-flame-500/50 bg-flame-500/10 p-3.5 font-mono text-xs space-y-2 stamp">
            <div className="flex items-center gap-2 font-bold text-flame-500 uppercase tracking-wider">
              <Lightbulb className="w-4 h-4 shrink-0" />
              <span>Diagnostic: {explanation.title}</span>
            </div>
            <p className="text-xs font-sans text-ide-primary leading-relaxed">
              {explanation.explanation}
            </p>
            <div className="pt-2 border-t border-flame-500/20 text-xs font-sans text-ide-secondary leading-relaxed">
              <span className="font-semibold text-flame-500">Learning Tip: </span>
              {explanation.suggestion}
            </div>
          </div>
        )}

        <div className="border-2 border-crimson-500/70 bg-crimson-500/10 p-3.5 font-mono text-xs space-y-2 stamp">
          <div className="flex items-center gap-2 font-bold text-crimson-500 uppercase tracking-wider">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>SQLite Execution Error</span>
          </div>
          <p className="leading-relaxed whitespace-pre-wrap pl-6 text-ide-primary">
            {result.error}
          </p>
        </div>
      </div>
    );
  }

  if (result.columns.length === 0) {
    return (
      <div className="relative flex flex-col items-center justify-center h-full p-6 text-center space-y-2 bg-ide-editor">
        {showSolvedStamp && (
          <SolvedStampOverlay onDismiss={onDismissSolvedStamp} />
        )}
        <p className="font-display text-sm font-bold text-ide-primary">
          Query executed cleanly — 0 rows returned
        </p>
        <p className="text-xs font-sans text-ide-secondary max-w-md">
          Completed in{' '}
          <span className="font-mono tabular-nums text-ide-primary">
            {result.executionTimeMs} ms
          </span>
          . If you ran a <code className="font-mono">SELECT</code> query, check
          your <code className="font-mono">WHERE</code>,{' '}
          <code className="font-mono">JOIN</code>, or{' '}
          <code className="font-mono">HAVING</code> filters; if you ran DDL or
          DML, inspect the updated tables in the Schema tab.
        </p>
        {result.notice && (
          <p className="text-[11px] font-mono text-flame-500">
            {result.notice}
          </p>
        )}
      </div>
    );
  }

  const activeCellData =
    selectedCell &&
    processedValues[selectedCell.rowIdx] &&
    result.columns[selectedCell.colIdx] !== undefined
      ? {
          colName: result.columns[selectedCell.colIdx],
          value: processedValues[selectedCell.rowIdx][selectedCell.colIdx],
          rowObj: result.columns.reduce(
            (acc, col, idx) => {
              acc[col] = processedValues[selectedCell.rowIdx][idx];
              return acc;
            },
            {} as Record<string, SqlPrimitive>
          ),
        }
      : null;

  const renderableTotal = Math.min(processedValues.length, MAX_RENDERED_ROWS);
  const hasMoreRows = cappedDisplayLimit < renderableTotal;
  const isUiCapped =
    Boolean(result.truncated) || processedValues.length > MAX_RENDERED_ROWS;

  return (
    <div className="relative flex flex-col h-full w-full overflow-hidden bg-ide-editor text-ide-primary">
      {/* Rotated SOLVED Stamp Overlay */}
      {showSolvedStamp && (
        <SolvedStampOverlay onDismiss={onDismissSolvedStamp} />
      )}

      {/* Top Spec-Sheet Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 sm:px-3 py-1.5 border-b border-ide-hairline bg-ide-surface text-ide-secondary text-xs font-mono shrink-0 select-none">
        <div className="flex items-center flex-wrap gap-1.5 sm:gap-2 min-w-0 flex-1">
          <div className="flex items-center gap-1.5 tabular-nums shrink-0">
            <span className="ide-dot ide-dot-green" />
            <span className="font-semibold text-ide-primary">
              {processedValues.length}
              {filterText.trim() ? ` / ${result.rowCount}` : ''} rows
            </span>
            <span className="text-ide-muted">·</span>
            <span>{result.columns.length} cols</span>
            <span className="text-ide-muted">·</span>
            <span>{result.executionTimeMs} ms</span>
          </div>

          {result.notice && (
            <div className="flex items-center gap-1 px-2 py-0.5 border border-flame-500/40 bg-flame-500/10 text-flame-500 text-[10px]">
              <Info className="w-3 h-3 shrink-0" />
              <span>{result.notice}</span>
            </div>
          )}

          <div className="relative flex items-center ml-0.5">
            <Search className="w-3 h-3 absolute left-2 text-ide-muted pointer-events-none" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter rows..."
              aria-label="Filter result rows"
              className="min-h-[36px] lg:min-h-0 pl-6 pr-6 py-1 lg:py-0.5 text-[11px] border border-ide-hairline bg-ide-canvas text-ide-primary placeholder:text-ide-muted outline-none w-28 sm:w-40 focus:border-flame-500 transition-colors"
            />
            {filterText && (
              <button
                onClick={() => setFilterText('')}
                aria-label="Clear row filter"
                className="absolute right-1 p-1 text-ide-muted hover:text-ide-primary cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Grid Utilities: Inline on >=640px, Overflow dropdown on <640px */}
        <div className="hidden sm:flex items-center gap-1.5 text-[11px] shrink-0">
          <button
            onClick={() => setShowColumnStats(!showColumnStats)}
            title="Toggle Column Distribution & Null Ratios"
            className={`min-h-[36px] lg:min-h-0 flex items-center gap-1 px-2 py-0.5 border transition-colors cursor-pointer ${
              showColumnStats
                ? 'bg-ide-elevated border-ide-hairline text-ide-primary font-semibold'
                : 'bg-ide-canvas border-ide-hairline text-ide-secondary hover:text-ide-primary'
            }`}
          >
            <BarChart2 className="w-3 h-3" />
            <span>Col Stats</span>
          </button>

          <button
            onClick={handleCopyJson}
            className="min-h-[36px] lg:min-h-0 flex items-center gap-1 px-2 py-0.5 border border-ide-hairline bg-ide-canvas text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer"
          >
            {copiedType === 'json' ? (
              <Check className="w-3 h-3 text-olive-500" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
            <span>JSON</span>
          </button>

          <button
            onClick={handleDownloadCsv}
            title="Export filtered/sorted rows to CSV with UTF-8 BOM and formula protection"
            className="min-h-[36px] lg:min-h-0 flex items-center gap-1 px-2 py-0.5 border border-ide-hairline bg-ide-canvas text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span>Export CSV</span>
          </button>
        </div>

        {/* Mobile Grid Overflow Menu (<640px) */}
        <div className="relative sm:hidden shrink-0">
          <button
            onClick={() => setShowGridOverflow((prev) => !prev)}
            aria-label="Result table export and column stats options"
            aria-expanded={showGridOverflow}
            className="min-h-[38px] px-2.5 py-1 border border-ide-hairline bg-ide-canvas text-ide-primary flex items-center gap-1 text-[11px] font-mono cursor-pointer"
          >
            <span>Tools</span>
            <ChevronDown className="w-3 h-3" />
          </button>

          {showGridOverflow && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowGridOverflow(false)}
                aria-hidden="true"
              />
              <div className="stamp absolute right-0 mt-1 w-48 bg-ide-elevated text-ide-primary p-1.5 z-50 font-mono text-xs space-y-1">
                <button
                  onClick={() => {
                    setShowColumnStats(!showColumnStats);
                    setShowGridOverflow(false);
                  }}
                  className="w-full min-h-[44px] flex items-center justify-between px-2.5 py-2 text-left hover:bg-ide-active cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <BarChart2 className="w-3.5 h-3.5 text-flame-500" />
                    <span>Col Stats</span>
                  </span>
                  <span className="text-[10px] text-ide-muted">
                    {showColumnStats ? 'ON' : 'OFF'}
                  </span>
                </button>
                <button
                  onClick={() => {
                    handleCopyJson();
                    setShowGridOverflow(false);
                  }}
                  className="w-full min-h-[44px] flex items-center gap-2 px-2.5 py-2 text-left hover:bg-ide-active cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 text-ide-secondary" />
                  <span>Copy JSON</span>
                </button>
                <button
                  onClick={() => {
                    handleDownloadCsv();
                    setShowGridOverflow(false);
                  }}
                  className="w-full min-h-[44px] flex items-center gap-2 px-2.5 py-2 text-left hover:bg-ide-active cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-ide-secondary" />
                  <span>Export CSV</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Main Printed Spec-Sheet Data Grid */}
      <div data-lenis-prevent className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse font-mono text-xs forge-zebra-table">
          <thead className="sticky top-0 z-10 select-none">
            <tr className="border-b border-ide-hairline bg-ide-surface text-ide-primary">
              <th className="py-2 px-2.5 border-r border-ide-hairline w-10 text-right text-[10px] text-ide-muted">
                #
              </th>
              {result.columns.map((col, idx) => {
                const isSorted = sortCol === idx;
                const prof = columnProfiles[idx];
                const isNumericCol =
                  prof?.inferredType === 'INT' || prof?.inferredType === 'FLOAT';
                return (
                  <th
                    key={idx}
                    onClick={() => handleSort(idx)}
                    className="py-2 px-3 border-r border-ide-hairline font-semibold whitespace-nowrap cursor-pointer transition-colors group hover:bg-ide-elevated"
                  >
                    <div
                      className={`flex items-center justify-between gap-2 ${
                        isNumericCol ? 'flex-row-reverse' : ''
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span>{col}</span>
                        {prof && (
                          <span className="text-[9px] uppercase tracking-wider font-normal px-1 py-0.2 border border-ide-hairline bg-ide-canvas text-ide-secondary">
                            {prof.inferredType}
                          </span>
                        )}
                      </div>
                      <span className="inline-flex">
                        {isSorted ? (
                          sortDir === 'asc' ? (
                            <ArrowUp className="w-3 h-3 text-flame-500" />
                          ) : (
                            <ArrowDown className="w-3 h-3 text-flame-500" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3 h-3 opacity-0 group-hover:opacity-50 text-ide-secondary" />
                        )}
                      </span>
                    </div>
                  </th>
                );
              })}
            </tr>

            {/* Optional Column Distribution & Null Ratio Sub-Header */}
            {showColumnStats && columnProfiles.length > 0 && (
              <tr className="border-b border-ide-hairline bg-ide-canvas text-ide-secondary text-[10px] font-normal">
                <td className="py-1.5 px-2 border-r border-ide-hairline text-right uppercase text-[9px] text-ide-muted">
                  stat
                </td>
                {columnProfiles.map((prof, idx) => (
                  <td
                    key={idx}
                    className="py-1.5 px-3 border-r border-ide-hairline align-top min-w-[130px]"
                  >
                    <div className="flex items-center justify-between gap-2 tabular-nums">
                      <span>{prof.distinctCount} distinct</span>
                      <span
                        className={
                          prof.nullPct > 0
                            ? 'text-flame-500 font-medium'
                            : 'text-ide-muted'
                        }
                      >
                        {prof.nullPct}% null
                      </span>
                    </div>

                    {/* Mini completeness heat bar */}
                    <div className="w-full h-1 bg-ide-surface border border-ide-hairline mt-1 overflow-hidden flex">
                      <div
                        className="h-full heat-bar"
                        style={{ width: `${100 - prof.nullPct}%` }}
                      />
                    </div>

                    {prof.avgVal !== undefined ? (
                      <div className="text-[9px] text-ide-muted mt-1 tabular-nums truncate">
                        min {prof.minVal} · avg {prof.avgVal} · max{' '}
                        {prof.maxVal}
                      </div>
                    ) : prof.topValues.length > 0 ? (
                      <div className="text-[9px] text-ide-muted mt-1 truncate">
                        top: {prof.topValues[0].val} ({prof.topValues[0].pct}%)
                      </div>
                    ) : null}
                  </td>
                ))}
              </tr>
            )}
          </thead>

          <tbody>
            {result.values.length === 0 ? (
              <tr>
                <td
                  colSpan={result.columns.length + 1}
                  className="py-10 px-4 text-center"
                >
                  <div className="max-w-md mx-auto flex flex-col items-center space-y-2">
                    <p className="font-display text-sm font-bold text-ide-primary">
                      Query executed cleanly — 0 rows returned
                    </p>
                    <p className="text-xs font-sans text-ide-secondary">
                      Projected {result.columns.length} column
                      {result.columns.length === 1 ? '' : 's'} in{' '}
                      <span className="font-mono tabular-nums">
                        {result.executionTimeMs} ms
                      </span>
                      . Check your <code className="font-mono">WHERE</code>,{' '}
                      <code className="font-mono">JOIN</code>, or{' '}
                      <code className="font-mono">HAVING</code> filters if you
                      expected rows.
                    </p>
                  </div>
                </td>
              </tr>
            ) : visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={result.columns.length + 1}
                  className="py-10 px-4 text-center"
                >
                  <div className="max-w-md mx-auto flex flex-col items-center space-y-2.5">
                    <p className="font-display text-sm font-bold text-ide-primary">
                      No rows match &ldquo;{filterText.trim()}&rdquo;
                    </p>
                    <p className="text-xs font-sans text-ide-secondary tabular-nums">
                      Filtered out all {result.values.length} returned row
                      {result.values.length === 1 ? '' : 's'}.
                    </p>
                    <button
                      type="button"
                      onClick={() => setFilterText('')}
                      className="min-h-[36px] px-3 py-1 border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-primary text-xs font-mono font-semibold cursor-pointer"
                    >
                      Clear row filter
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              visibleRows.map((row, rIdx) => {
                const isRowSelected = selectedCell?.rowIdx === rIdx;
                return (
                  <tr
                    key={rIdx}
                    className={`results-row-cv transition-colors ledger-rule ${
                      isRowSelected
                        ? 'bg-flame-500/10'
                        : 'hover:bg-ide-surface'
                    }`}
                  >
                    <td className="py-1.5 px-2.5 border-r border-ide-hairline text-right text-[10px] select-none tabular-nums text-ide-muted bg-ide-canvas/60">
                      {rIdx + 1}
                    </td>
                    {row.map((val, cIdx) => {
                      const isCellSelected =
                        selectedCell?.rowIdx === rIdx &&
                        selectedCell?.colIdx === cIdx;
                      const prof = columnProfiles[cIdx];
                      const isNumericCell =
                        typeof val === 'number' ||
                        prof?.inferredType === 'INT' ||
                        prof?.inferredType === 'FLOAT';
                      return (
                        <td
                          key={cIdx}
                          onClick={() =>
                            setSelectedCell({ rowIdx: rIdx, colIdx: cIdx })
                          }
                          title={
                            val !== null && String(val).length > 48
                              ? String(val)
                              : undefined
                          }
                          className={`py-1.5 px-3 border-r border-ide-hairline max-w-[340px] truncate whitespace-nowrap cursor-pointer tabular-nums ${
                            isNumericCell ? 'text-right' : 'text-left'
                          } ${
                            isCellSelected
                              ? 'bg-flame-500/15 text-ide-primary outline-1 outline-flame-500 font-semibold'
                              : 'text-ide-primary'
                          }`}
                        >
                          {val === null ? (
                            <span className="italic text-ide-muted">null</span>
                          ) : (
                            String(val)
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

        {/* Load More Pagination & Large-Result Cap Footer */}
        {(hasMoreRows || cappedDisplayLimit > PAGE_STEP || isUiCapped) &&
          visibleRows.length > 0 && (
            <div className="p-2.5 border-t border-ide-hairline bg-ide-surface flex flex-wrap items-center justify-center gap-3 font-mono text-xs text-ide-secondary select-none">
              <span className="tabular-nums text-[11px]">
                Showing {visibleRows.length} of {processedValues.length} row
                {processedValues.length === 1 ? '' : 's'}
                {result.totalRowCount &&
                result.totalRowCount > processedValues.length
                  ? ` (${result.totalRowCount.toLocaleString()} total from query)`
                  : ''}
              </span>
              {hasMoreRows && (
                <button
                  type="button"
                  onClick={() =>
                    setVisibleLimit((prev) =>
                      Math.min(prev + PAGE_STEP, MAX_RENDERED_ROWS)
                    )
                  }
                  className="flex items-center gap-1 px-3 py-1 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-primary font-semibold transition-colors cursor-pointer"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>
                    Load more (
                    {Math.min(PAGE_STEP, renderableTotal - visibleRows.length)}
                    )
                  </span>
                </button>
              )}
              {cappedDisplayLimit > PAGE_STEP && (
                <button
                  type="button"
                  onClick={() => setVisibleLimit(PAGE_STEP)}
                  className="px-2.5 py-1 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer text-[11px]"
                >
                  Collapse to {PAGE_STEP}
                </button>
              )}
              {isUiCapped && visibleRows.length >= MAX_RENDERED_ROWS && (
                <span className="text-[11px] text-flame-500">
                  UI grid capped at {MAX_RENDERED_ROWS.toLocaleString()} rows ·
                  export CSV/JSON for full rows
                </span>
              )}
            </div>
          )}
      </div>

      {/* Interactive Cell Inspector Bar */}
      {activeCellData && (
        <div className="px-3 py-1.5 border-t border-ide-hairline bg-ide-surface text-ide-primary flex flex-wrap items-center justify-between gap-2 text-xs font-mono shrink-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="text-[10px] px-1.5 py-0.5 border border-ide-hairline bg-ide-elevated text-ide-primary shrink-0 select-none">
              {activeCellData.colName}
            </span>
            <span className="truncate font-semibold">
              {activeCellData.value === null
                ? 'NULL'
                : String(activeCellData.value)}
            </span>
            {activeCellData.value !== null && (
              <span className="text-[10px] text-ide-muted shrink-0 tabular-nums">
                ({String(activeCellData.value).length} chars)
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-[11px] shrink-0 select-none">
            <button
              onClick={() => {
                navigator.clipboard.writeText(
                  activeCellData.value === null
                    ? 'NULL'
                    : String(activeCellData.value)
                );
                setCopiedType('cell');
                setTimeout(() => setCopiedType(null), 1500);
              }}
              className="px-2 py-0.5 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-primary cursor-pointer"
            >
              {copiedType === 'cell' ? 'Copied' : 'Copy Value'}
            </button>

            <button
              onClick={() => {
                navigator.clipboard.writeText(
                  JSON.stringify(activeCellData.rowObj)
                );
                setCopiedType('row');
                setTimeout(() => setCopiedType(null), 1500);
              }}
              className="px-2 py-0.5 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-primary cursor-pointer"
            >
              {copiedType === 'row' ? 'Copied JSON' : 'Copy Row'}
            </button>

            {onInsertSqlFilter && (
              <button
                onClick={() => {
                  const clause =
                    activeCellData.value === null
                      ? `${activeCellData.colName} IS NULL`
                      : typeof activeCellData.value === 'number'
                      ? `${activeCellData.colName} = ${activeCellData.value}`
                      : `${activeCellData.colName} = '${String(
                          activeCellData.value
                        ).replace(/'/g, "''")}'`;
                  onInsertSqlFilter(clause);
                }}
                className="px-2 py-0.5 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-primary flex items-center gap-1 cursor-pointer"
                title="Append filter condition to SQL editor"
              >
                <Filter className="w-3 h-3" />
                <span>Filter by value</span>
              </button>
            )}

            <button
              onClick={() => setSelectedCell(null)}
              aria-label="Close cell inspector"
              className="p-0.5 text-ide-muted hover:text-ide-primary cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
});
