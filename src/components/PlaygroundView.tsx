import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  DatabaseId,
  DatabaseSchema,
  ExecutionResult,
  TableDef,
} from '../types/sql';
import { allSchemas, getDatabaseSchema } from '../data/schemas';
import {
  createDatabaseInstance,
  DatabaseInstance,
  executeQueryOnDb,
} from '../engine/sqlEngine';
import {
  buildCsvScratchTable,
  decodePlaygroundHash,
  encodePlaygroundHash,
  parseCsvText,
  sanitizeTableName,
} from '../utils/playgroundHelper';
import { formatSql } from '../utils/sqlFormatter';
import { SqlEditor } from './SqlEditor';
import { ResultsTable } from './ResultsTable';
import { SchemaExplorer } from './SchemaExplorer';
import { ResizableSplitter } from './ResizableSplitter';
import { useModalAccessibility } from './ForgeUI';
import {
  Play,
  Share2,
  Upload,
  RotateCcw,
  Check,
  Database,
  FileSpreadsheet,
  Table2,
  X,
} from 'lucide-react';

interface PlaygroundViewProps {
  isDark?: boolean;
  onPreviewTable: (table: TableDef) => void;
}

const DEFAULT_PLAYGROUND_SQL = `-- QueryForge SQL Sandbox
-- Switch schemas, inspect tables, import CSVs, or share queries via URL.
SELECT
  d.dept_name,
  COUNT(e.emp_id) AS employee_count,
  ROUND(AVG(e.salary), 2) AS avg_salary
FROM departments d
LEFT JOIN employees e ON d.dept_id = e.dept_id
GROUP BY d.dept_id, d.dept_name
ORDER BY avg_salary DESC;
`;

const VALID_SANDBOX_DB_IDS = new Set<string>(allSchemas.map((s) => s.id));

export const PlaygroundView: React.FC<PlaygroundViewProps> = ({
  isDark = true,
  onPreviewTable,
}) => {
  const [searchParams] = useSearchParams();
  const initialDbParam = searchParams.get('db');
  const initialSqlParam = searchParams.get('sql');

  const [selectedDbId, setSelectedDbId] = useState<DatabaseId>(() =>
    initialDbParam && VALID_SANDBOX_DB_IDS.has(initialDbParam)
      ? (initialDbParam as DatabaseId)
      : 'company_hr'
  );
  const [sql, setSql] = useState<string>(
    initialSqlParam || DEFAULT_PLAYGROUND_SQL
  );
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [scratchTables, setScratchTables] = useState<TableDef[]>([]);
  const [shareCopied, setShareCopied] = useState(false);
  const [horizontalRatio, setHorizontalRatio] = useState(0.32);
  const [verticalRatio, setVerticalRatio] = useState(0.54);
  const [mobilePlaygroundPane, setMobilePlaygroundPane] = useState<
    'schema' | 'editor' | 'results'
  >('editor');
  const [showPlaygroundToolsMenu, setShowPlaygroundToolsMenu] = useState(false);

  // CSV Import Modal state
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [csvRawText, setCsvRawText] = useState('');
  const [csvTableName, setCsvTableName] = useState('scratch_data');
  const [csvError, setCsvError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const csvModalRef = useModalAccessibility(isCsvModalOpen, () =>
    setIsCsvModalOpen(false)
  );

  const dbRef = useRef<DatabaseInstance | null>(null);
  const initCounterRef = useRef(0);

  const baseSchema = useMemo(
    () => getDatabaseSchema(selectedDbId),
    [selectedDbId]
  );

  const combinedSchema = useMemo<DatabaseSchema>(
    () => ({
      ...baseSchema,
      tables: [...scratchTables, ...baseSchema.tables],
    }),
    [baseSchema, scratchTables]
  );

  const initPlaygroundDb = useCallback(async (dbId: DatabaseId) => {
    const reqId = ++initCounterRef.current;
    if (dbRef.current) {
      dbRef.current.close();
      dbRef.current = null;
    }
    try {
      const instance = await createDatabaseInstance(dbId);
      if (reqId !== initCounterRef.current) {
        instance.close();
        return;
      }
      dbRef.current = instance;
      setScratchTables([]);
    } catch (err) {
      console.error('Failed to init playground DB:', err);
      if (reqId === initCounterRef.current) {
        setResult({
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error:
            err instanceof Error
              ? err.message
              : 'Failed to initialize playground database.',
        });
      }
    }
  }, []);

  const handleResetPlaygroundDb = useCallback(async () => {
    try {
      if (dbRef.current && dbRef.current.databaseId === selectedDbId) {
        await dbRef.current.reset();
        setScratchTables([]);
        setResult(null);
      } else {
        await initPlaygroundDb(selectedDbId);
        setResult(null);
      }
    } catch (err: unknown) {
      setResult({
        success: false,
        columns: [],
        values: [],
        executionTimeMs: 0,
        rowCount: 0,
        error:
          err instanceof Error
            ? err.message
            : 'Failed to reset playground database.',
      });
      setMobilePlaygroundPane('results');
    }
  }, [selectedDbId, initPlaygroundDb]);

  useEffect(() => {
    let active = true;
    async function restoreFromUrl() {
      if (window.location.hash.startsWith('#pg=')) {
        const decoded = await decodePlaygroundHash(window.location.hash);
        if (active && decoded) {
          setSelectedDbId(decoded.db);
          setSql(decoded.sql);
        }
        return;
      }

      const qpSql = searchParams.get('sql');
      const qpDb = searchParams.get('db');
      if (active && qpDb && VALID_SANDBOX_DB_IDS.has(qpDb)) {
        setSelectedDbId(qpDb as DatabaseId);
      }
      if (active && qpSql) {
        setSql(qpSql);
      }
    }
    void restoreFromUrl();
    return () => {
      active = false;
    };
  }, [searchParams]);

  useEffect(() => {
    void initPlaygroundDb(selectedDbId);
    return () => {
      if (dbRef.current) {
        dbRef.current.close();
        dbRef.current = null;
      }
    };
  }, [selectedDbId, initPlaygroundDb]);

  const handleRun = async () => {
    if (!dbRef.current) {
      await initPlaygroundDb(selectedDbId);
    }
    if (!dbRef.current) return;

    setIsExecuting(true);
    try {
      const res = await executeQueryOnDb(dbRef.current, sql);
      setResult(res);
      setMobilePlaygroundPane('results');
    } finally {
      setIsExecuting(false);
    }
  };

  const handleShareUrl = async () => {
    const hash = await encodePlaygroundHash({
      db: selectedDbId,
      sql,
    });
    window.history.replaceState(null, '', `/playground${hash}`);
    const fullUrl = `${window.location.origin}/playground${hash}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = fullUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2000);
  };

  const handleCsvFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvTableName(sanitizeTableName(file.name));
    setCsvError(null);

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setCsvRawText(content);
    };
    reader.readAsText(file);
  };

  const handleConfirmCsvImport = async () => {
    setCsvError(null);
    const parsed = parseCsvText(csvRawText);
    if (parsed.headers.length === 0) {
      setCsvError('CSV must include a header row with column names.');
      return;
    }

    const built = buildCsvScratchTable(
      csvTableName,
      parsed.headers,
      parsed.rows
    );

    if (!dbRef.current) {
      await initPlaygroundDb(selectedDbId);
    }
    if (!dbRef.current) return;

    const execRes = await executeQueryOnDb(dbRef.current, built.sql);
    if (!execRes.success) {
      setCsvError(execRes.error || 'Failed to create scratch table.');
      return;
    }

    setScratchTables((prev) => [
      built.tableDef,
      ...prev.filter((t) => t.name !== built.tableDef.name),
    ]);
    const previewQuery = `SELECT * FROM "${built.sanitizedTable}" LIMIT 50;`;
    setSql(previewQuery);
    setIsCsvModalOpen(false);
    setCsvRawText('');

    const selectRes = await executeQueryOnDb(dbRef.current, previewQuery);
    setResult(selectRes);
    setMobilePlaygroundPane('results');
  };

  return (
    <div className="flex-1 flex flex-col h-full w-full overflow-hidden bg-ide-canvas text-ide-primary">
      {/* Sandbox Top Control Bar */}
      <div className="px-2.5 sm:px-3.5 py-2 border-b ledger-rule bg-ide-surface flex flex-wrap items-center justify-between gap-2 text-xs font-mono shrink-0 select-none">
        <div className="flex items-center flex-wrap gap-2 min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 font-display font-bold text-sm shrink-0">
            <Database className="w-3.5 h-3.5 text-flame-500" />
            <span>SQL Sandbox</span>
          </div>

          <select
            value={selectedDbId}
            onChange={(e) => setSelectedDbId(e.target.value as DatabaseId)}
            aria-label="Select Sandbox Database Schema"
            className="min-h-[40px] lg:min-h-0 max-w-[155px] min-[380px]:max-w-[200px] sm:max-w-none px-2 sm:px-2.5 py-1 border border-ide-hairline bg-ide-editor text-ide-primary text-xs font-mono outline-none truncate cursor-pointer focus:border-flame-500"
          >
            {allSchemas.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.tables.length} tables)
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              if (combinedSchema.tables[0]) {
                onPreviewTable(combinedSchema.tables[0]);
              }
            }}
            disabled={combinedSchema.tables.length === 0}
            title="Inspect sample rows for tables in this schema"
            className="hidden md:flex min-h-[38px] lg:min-h-0 items-center gap-1.5 px-2.5 py-1 border border-ide-hairline bg-ide-editor text-ide-primary hover:border-flame-500/50 transition-colors cursor-pointer disabled:opacity-40"
          >
            <Table2 className="w-3.5 h-3.5 text-steel-500" />
            <span>Inspect Tables</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setCsvError(null);
              setIsCsvModalOpen(true);
            }}
            className="hidden sm:flex min-h-[38px] lg:min-h-0 items-center gap-1.5 px-2.5 py-1 border border-ide-hairline bg-ide-editor text-ide-primary hover:border-flame-500/50 transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-olive-500" />
            <span>Import CSV</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Desktop/Tablet Inline Secondary Actions */}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSql((prev) => formatSql(prev))}
              className="min-h-[38px] lg:min-h-0 px-2.5 py-1 border border-ide-hairline bg-ide-editor text-ide-secondary hover:text-ide-primary hover:border-flame-500/50 transition-colors cursor-pointer"
            >
              Format
            </button>

            <button
              type="button"
              onClick={() => void handleResetPlaygroundDb()}
              title="Reset Sandbox Database"
              className="min-h-[38px] lg:min-h-0 px-2.5 py-1 border border-ide-hairline bg-ide-editor text-ide-secondary hover:text-ide-primary hover:border-flame-500/50 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset DB</span>
            </button>

            <button
              type="button"
              onClick={() => void handleShareUrl()}
              title="Compress query into URL hash (#pg=...) and copy share link"
              className="min-h-[38px] lg:min-h-0 flex items-center gap-1.5 px-2.5 py-1 border border-ide-hairline bg-ide-editor text-ide-primary hover:border-flame-500/50 transition-colors cursor-pointer"
            >
              {shareCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-olive-500" />
                  <span className="text-olive-500">Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-steel-500" />
                  <span>Share URL</span>
                </>
              )}
            </button>
          </div>

          {/* Mobile Secondary Actions Overflow (<640px) */}
          <div className="relative sm:hidden">
            <button
              onClick={() => setShowPlaygroundToolsMenu((prev) => !prev)}
              aria-label="Playground secondary tools"
              aria-expanded={showPlaygroundToolsMenu}
              className="min-h-[40px] px-2.5 py-1 border border-ide-hairline bg-ide-editor text-ide-primary text-xs font-mono cursor-pointer"
            >
              Tools ▾
            </button>

            {showPlaygroundToolsMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowPlaygroundToolsMenu(false)}
                  aria-hidden="true"
                />
                <div className="stamp absolute right-0 mt-1 w-52 bg-ide-elevated text-ide-primary p-1.5 z-50 font-mono text-xs space-y-1">
                  <button
                    onClick={() => {
                      setCsvError(null);
                      setIsCsvModalOpen(true);
                      setShowPlaygroundToolsMenu(false);
                    }}
                    className="w-full min-h-[44px] flex items-center gap-2 px-2.5 py-2 text-left hover:bg-ide-active cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-olive-500" />
                    <span>Import CSV Table</span>
                  </button>
                  <button
                    onClick={() => {
                      setSql((prev) => formatSql(prev));
                      setShowPlaygroundToolsMenu(false);
                    }}
                    className="w-full min-h-[44px] flex items-center gap-2 px-2.5 py-2 text-left hover:bg-ide-active cursor-pointer"
                  >
                    <span>Format SQL</span>
                  </button>
                  <button
                    onClick={() => {
                      void handleResetPlaygroundDb();
                      setShowPlaygroundToolsMenu(false);
                    }}
                    className="w-full min-h-[44px] flex items-center gap-2 px-2.5 py-2 text-left hover:bg-ide-active cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-ide-secondary" />
                    <span>Reset DB</span>
                  </button>
                  <button
                    onClick={() => {
                      void handleShareUrl();
                      setShowPlaygroundToolsMenu(false);
                    }}
                    className="w-full min-h-[44px] flex items-center gap-2 px-2.5 py-2 text-left hover:bg-ide-active cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5 text-steel-500" />
                    <span>{shareCopied ? 'Link Copied!' : 'Share URL'}</span>
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Primary Action Always Visible */}
          <button
            onClick={() => void handleRun()}
            disabled={isExecuting}
            className="min-h-[40px] lg:min-h-0 flex items-center gap-1.5 px-3 py-1 btn-forge-primary text-xs font-mono cursor-pointer disabled:opacity-50"
          >
            <Play className="w-3 h-3 fill-current" />
            <span>Run Query</span>
          </button>
        </div>
      </div>

      {/* Mobile/Tablet Playground Pane Switcher (<1024px) */}
      <div className="flex lg:hidden border-b border-ide-hairline bg-ide-surface text-xs font-mono shrink-0 select-none">
        {(
          [
            { id: 'schema', label: `Schema (${combinedSchema.tables.length})` },
            { id: 'editor', label: 'SQL Editor' },
            {
              id: 'results',
              label: result?.rowCount !== undefined ? `Results (${result.rowCount})` : 'Results',
            },
          ] as const
        ).map((tab) => {
          const isActive = mobilePlaygroundPane === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setMobilePlaygroundPane(tab.id)}
              className={`flex-1 min-h-[44px] py-2 text-center transition-colors relative cursor-pointer ${
                isActive
                  ? 'bg-ide-editor text-ide-primary font-bold ide-tab-active-accent'
                  : 'text-ide-secondary hover:text-ide-primary'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Split Body */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <div
          style={{ '--split-w': `${horizontalRatio * 100}%` } as React.CSSProperties}
          className={`w-full lg-split-w flex-col h-full overflow-hidden ${
            mobilePlaygroundPane === 'schema' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <SchemaExplorer
            schema={combinedSchema}
            isDark={isDark}
            onPreviewTable={onPreviewTable}
            onInsertSqlSnippet={(snippet) => {
              setSql((prev) => `${prev.trimEnd()}\n${snippet}`);
              setMobilePlaygroundPane('editor');
            }}
          />
        </div>

        <ResizableSplitter
          direction="horizontal"
          splitRatio={horizontalRatio}
          onSplitChange={setHorizontalRatio}
          minRatio={0.2}
          maxRatio={0.6}
          defaultRatio={0.32}
          isDark={isDark}
          className="hidden lg:flex"
        />

        <div
          style={{ '--split-w': `${(1 - horizontalRatio) * 100}%` } as React.CSSProperties}
          className={`w-full lg-split-w flex-1 flex-col h-full overflow-hidden ${
            mobilePlaygroundPane === 'schema' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div
            style={{ '--split-h': `${verticalRatio * 100}%` } as React.CSSProperties}
            className={`w-full h-full lg-split-h flex-col overflow-hidden ${
              mobilePlaygroundPane === 'results' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <SqlEditor
              value={sql}
              onChange={setSql}
              onRun={() => void handleRun()}
              onCheck={() => void handleRun()}
              isDark={isDark}
              schema={combinedSchema}
            />
          </div>

          <ResizableSplitter
            direction="vertical"
            splitRatio={verticalRatio}
            onSplitChange={setVerticalRatio}
            minRatio={0.25}
            maxRatio={0.75}
            defaultRatio={0.54}
            isDark={isDark}
            className="hidden lg:flex"
          />

          <div
            style={{ '--split-h': `${(1 - verticalRatio) * 100}%` } as React.CSSProperties}
            className={`w-full h-full lg-split-h flex-1 overflow-hidden ${
              mobilePlaygroundPane === 'editor' ? 'hidden lg:block' : 'block'
            }`}
          >
            <ResultsTable
              result={result}
              isLoading={isExecuting}
              isDark={isDark}
              onInsertSqlFilter={(clause) => {
                setSql((prev) => `${prev.trimEnd()}\nWHERE ${clause}`);
                setMobilePlaygroundPane('editor');
              }}
            />
          </div>
        </div>
      </div>

      {/* CSV Scratch Table Importer Modal */}
      {isCsvModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Import CSV into Scratch Table"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75"
          onClick={() => setIsCsvModalOpen(false)}
        >
          <div
            ref={csvModalRef}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90dvh] flex flex-col stamp bg-ide-editor text-ide-primary overflow-hidden font-mono text-xs"
          >
            <div className="px-4 py-3 ledger-rule bg-ide-surface flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 font-display font-bold text-sm">
                <FileSpreadsheet className="w-4 h-4 text-olive-500" />
                <span>Import CSV into Scratch Table</span>
              </div>
              <button
                onClick={() => setIsCsvModalOpen(false)}
                aria-label="Close CSV import modal"
                className="min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 p-2 lg:p-1 flex items-center justify-center text-ide-muted hover:text-ide-primary cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              data-lenis-prevent
              className="p-4 space-y-3.5 overflow-y-auto flex-1"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[44px] lg:min-h-0 flex items-center gap-1.5 px-3 py-1.5 border border-ide-hairline bg-ide-surface text-ide-primary hover:border-flame-500/50 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-flame-500" />
                  <span>Choose .csv file</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleCsvFileUpload}
                  className="hidden"
                />
                <span className="text-[11px] text-ide-muted">
                  Auto-infers INTEGER, REAL, or TEXT columns
                </span>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] text-ide-secondary">
                  Target SQLite Scratch Table Name
                </label>
                <input
                  type="text"
                  value={csvTableName}
                  onChange={(e) => setCsvTableName(e.target.value)}
                  placeholder="scratch_table"
                  className="w-full min-h-[44px] lg:min-h-0 px-2.5 py-1.5 border border-ide-hairline bg-ide-canvas text-ide-primary outline-none focus:border-flame-500"
                />
                <div className="text-[10px] text-ide-muted">
                  Sanitized identifier:{' '}
                  <code className="text-olive-500 font-bold">
                    {sanitizeTableName(csvTableName)}
                  </code>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] text-ide-secondary">
                  CSV Content (First row as column headers)
                </label>
                <textarea
                  value={csvRawText}
                  onChange={(e) => setCsvRawText(e.target.value)}
                  rows={6}
                  placeholder={
                    'id,name,score\n1,Alice,95.5\n2,Bob,88.0\n3,Charlie,91.2'
                  }
                  className="w-full p-2.5 border border-ide-hairline bg-ide-canvas text-ide-primary placeholder:text-ide-muted outline-none font-mono text-xs focus:border-flame-500"
                />
              </div>

              {csvError && (
                <div className="p-2.5 border border-crimson-500/40 bg-crimson-500/10 text-crimson-500 text-[11px]">
                  {csvError}
                </div>
              )}
            </div>

            <div className="px-4 py-2.5 border-t ledger-rule bg-ide-surface flex items-center justify-end gap-2 shrink-0">
              <button
                onClick={() => setIsCsvModalOpen(false)}
                className="min-h-[44px] lg:min-h-0 px-3 py-1 border border-ide-hairline bg-ide-editor text-ide-secondary hover:text-ide-primary cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => void handleConfirmCsvImport()}
                disabled={!csvRawText.trim()}
                className="min-h-[44px] lg:min-h-0 px-3 py-1 btn-forge-primary disabled:opacity-40 cursor-pointer"
              >
                Create Scratch Table
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
