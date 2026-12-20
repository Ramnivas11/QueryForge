import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import type { LenisRef } from 'lenis/react';
import {
  SmoothScrollArea,
  scrollElementWithLenis,
  useMediaQuery,
  useSmoothScroll,
} from './SmoothScroll';
import {
  Play,
  CheckCircle2,
  RotateCcw,
  Copy,
  Check,
  Database,
  FileCode,
  Rows,
  Eye,
  PanelLeftClose,
  PanelLeftOpen,
  Zap,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  GitCommitHorizontal,
  Activity,
  Layers,
  Columns,
  Wand2,
  RefreshCw,
  MoreHorizontal,
} from 'lucide-react';
import {
  DatabaseSchema,
  ExecutionResult,
  Question,
  SpeedRunSession,
  TableDef,
  ValidationResult,
} from '../types/sql';
import { ViewLayout } from './Navbar';
import { ProblemDescription } from './ProblemDescription';
import { SchemaExplorer } from './SchemaExplorer';
import { InteractiveSchemaVisualizer } from './InteractiveSchemaVisualizer';
import { ResizableSplitter } from './ResizableSplitter';
import { SqlEditor } from './SqlEditor';
import { ResultsTable } from './ResultsTable';
import { QueryPipelineDebugger } from './QueryPipelineDebugger';
import { DataDiffViewer } from './DataDiffViewer';
import { QueryPlanViewer } from './QueryPlanViewer';
import { AnswerDiagnostics } from './AnswerDiagnostics';
import { SolvedStampOverlay } from './ForgeUI';
import { NotFoundPage } from './RoutePages';
import { ErrorBoundary } from './ErrorBoundary';
import { getQuestionBySlug } from '../utils/slug';
import {
  SqlEditorDraftStore,
  useSqlEditorDraft,
} from '../hooks/useSqlEditorDraft';

export interface WorkspaceViewProps {
  currentQuestion: Question;
  isLoadingDetail?: boolean;
  activeSchema: DatabaseSchema;
  isDark: boolean;
  isTimedSessionLocked: boolean;
  viewLayout: ViewLayout;
  setViewLayout: (layout: ViewLayout) => void;
  mobileTab: 'problem' | 'editor' | 'output';
  setMobileTab: (tab: 'problem' | 'editor' | 'output') => void;
  activeLeftTab: 'description' | 'schema' | 'visualizer';
  setActiveLeftTab: (tab: 'description' | 'schema' | 'visualizer') => void;
  activeRightTab:
    | 'output'
    | 'pipeline'
    | 'diff'
    | 'diagnostics'
    | 'plan'
    | 'expected';
  setActiveRightTab: (
    tab: 'output' | 'pipeline' | 'diff' | 'diagnostics' | 'plan' | 'expected'
  ) => void;
  horizontalSplitRatio: number;
  handleHorizontalSplitChange: (ratio: number) => void;
  verticalSplitRatio: number;
  handleVerticalSplitChange: (ratio: number) => void;
  draftStore?: SqlEditorDraftStore;
  editorSql?: string;
  handleEditorChange?: (newSql: string) => void;
  handleRunQuery: () => Promise<void>;
  handleCheckAnswer: () => Promise<void>;
  handleFormatSql: () => void;
  handleDebugPipeline: () => Promise<void>;
  handleExplainQuery: () => Promise<void>;
  handleCopyQuery: () => void;
  copiedQuery: boolean;
  handleResetQuery: () => void;
  handleResetDatabase: () => Promise<void>;
  dbResetToast: boolean;
  isExecuting: boolean;
  isValidating: boolean;
  speedRunSession: SpeedRunSession | null;
  autoAdvanceOnSolve: boolean;
  setAutoAdvanceOnSolve: (val: boolean) => void;
  handleSelectSpeedRunQuestionIndex: (idx: number) => void;
  queryResult: ExecutionResult | null;
  expectedResult: ExecutionResult | null;
  validationResult: ValidationResult | null;
  planResult: ExecutionResult | null;
  showSolvedStamp: boolean;
  setShowSolvedStamp: (val: boolean) => void;
  handleLoadSolution: (sql: string) => void;
  handleInsertSqlSnippet: (snippet: string) => void;
  setPreviewTable: (tbl: TableDef | null) => void;
  handlePreviewExpected: () => Promise<void>;
  handleExecuteStageSql: (stageSql: string) => Promise<ExecutionResult>;
  undoResetDraft?: { questionId: string; previousSql: string } | null;
  handleUndoReset?: () => void;
}

export const WorkspaceView: React.FC<WorkspaceViewProps> = ({
  currentQuestion,
  isLoadingDetail = false,
  activeSchema,
  isDark,
  isTimedSessionLocked,
  viewLayout,
  setViewLayout,
  mobileTab,
  setMobileTab,
  activeLeftTab,
  setActiveLeftTab,
  activeRightTab,
  setActiveRightTab,
  horizontalSplitRatio,
  handleHorizontalSplitChange,
  verticalSplitRatio,
  handleVerticalSplitChange,
  draftStore,
  editorSql: editorSqlProp,
  handleEditorChange: handleEditorChangeProp,
  handleRunQuery,
  handleCheckAnswer,
  handleFormatSql,
  handleDebugPipeline,
  handleExplainQuery,
  handleCopyQuery,
  copiedQuery,
  handleResetQuery,
  handleResetDatabase,
  dbResetToast,
  isExecuting,
  isValidating,
  speedRunSession,
  autoAdvanceOnSolve,
  setAutoAdvanceOnSolve,
  handleSelectSpeedRunQuestionIndex,
  queryResult,
  expectedResult,
  validationResult,
  planResult,
  showSolvedStamp,
  setShowSolvedStamp,
  handleLoadSolution,
  handleInsertSqlSnippet,
  setPreviewTable,
  handlePreviewExpected,
  handleExecuteStageSql,
  undoResetDraft,
  handleUndoReset,
}) => {
  const { slug } = useParams<{ slug: string }>();
  const [isEditorToolsOpen, setIsEditorToolsOpen] = useState(false);
  const [isProblemCollapsedMobile, setIsProblemCollapsedMobile] =
    useState(false);
  const editorToolsRef = useRef<HTMLDivElement>(null);
  const problemPaneRef = useRef<HTMLElement>(null);
  const editorPaneRef = useRef<HTMLDivElement>(null);
  const resultsPaneRef = useRef<HTMLDivElement>(null);

  const [subscribedSql, setDraftInStore] = useSqlEditorDraft(
    draftStore,
    currentQuestion,
    editorSqlProp ?? ''
  );

  const editorSql = draftStore ? subscribedSql : (editorSqlProp ?? '');

  const handleEditorChange = useCallback(
    (newSql: string) => {
      if (draftStore) {
        setDraftInStore(newSql);
      } else {
        handleEditorChangeProp?.(newSql);
      }
    },
    [draftStore, setDraftInStore, handleEditorChangeProp]
  );

  const handleSelectSchemaTab = useCallback(() => {
    setActiveLeftTab('schema');
  }, [setActiveLeftTab]);

  const handleRunFromEditor = useCallback(() => {
    void handleRunQuery();
  }, [handleRunQuery]);

  const handleCheckFromEditor = useCallback(() => {
    void handleCheckAnswer();
  }, [handleCheckAnswer]);

  const handleDismissSolvedStamp = useCallback(() => {
    setShowSolvedStamp(false);
  }, [setShowSolvedStamp]);

  const handleRevealSolution = useCallback(() => {
    if (viewLayout === 'editor') {
      setViewLayout('split');
    }
    setMobileTab('problem');
    setActiveLeftTab('description');
  }, [viewLayout, setViewLayout, setMobileTab, setActiveLeftTab]);

  const handleViewExpected = useCallback(() => {
    void handlePreviewExpected();
  }, [handlePreviewExpected]);

  const workspaceLenisRef = useRef<LenisRef | null>(null);
  const isDesktopSplit = useMediaQuery('(min-width: 1024px)');
  const { prefersReducedMotion } = useSmoothScroll();

  const scrollToMobilePane = useCallback(
    (pane: 'problem' | 'editor' | 'output') => {
      setMobileTab(pane);
      if (pane === 'problem') {
        setIsProblemCollapsedMobile(false);
      }
      requestAnimationFrame(() => {
        const target =
          pane === 'problem'
            ? problemPaneRef.current
            : pane === 'editor'
            ? editorPaneRef.current
            : resultsPaneRef.current;
        scrollElementWithLenis(
          workspaceLenisRef.current?.lenis,
          target,
          prefersReducedMotion,
          0.5
        );
      });
    },
    [setMobileTab, prefersReducedMotion]
  );

  const handleMobileRun = useCallback(() => {
    void handleRunQuery();
    requestAnimationFrame(() => {
      scrollElementWithLenis(
        workspaceLenisRef.current?.lenis,
        resultsPaneRef.current,
        prefersReducedMotion,
        0.5
      );
    });
  }, [handleRunQuery, prefersReducedMotion]);

  const handleMobileSubmit = useCallback(() => {
    void handleCheckAnswer();
    requestAnimationFrame(() => {
      scrollElementWithLenis(
        workspaceLenisRef.current?.lenis,
        resultsPaneRef.current,
        prefersReducedMotion,
        0.5
      );
    });
  }, [handleCheckAnswer, prefersReducedMotion]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        editorToolsRef.current &&
        !editorToolsRef.current.contains(e.target as Node)
      ) {
        setIsEditorToolsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (slug && !getQuestionBySlug(slug)) {
    return <NotFoundPage invalidSlug={slug} />;
  }

  return (
    <SmoothScrollArea
      lenisRef={workspaceLenisRef}
      disabled={isDesktopSplit}
      role="main"
      aria-label="SQL Workbench"
      className="flex-1 flex flex-col h-full min-h-0 overflow-y-auto lg:overflow-hidden bg-ide-canvas relative"
      contentClassName="flex flex-col lg:flex-row w-full lg:h-full lg:min-h-0"
    >
      {/* Pane 1 (Stacked on <1024px, Left Split on Desktop): Problem Specification & Schema & Visualizer */}
      <section
        id="mobile-pane-problem"
        ref={problemPaneRef}
        style={
          viewLayout === 'split'
            ? ({
                '--split-w': `${horizontalSplitRatio * 100}%`,
              } as React.CSSProperties)
            : undefined
        }
        className={`scroll-mt-2 flex-col shrink-0 lg:shrink overflow-hidden transition-none w-full lg:flex-none lg:h-full bg-ide-surface border-b-2 lg:border-b-0 border-ide-hairline ${
          viewLayout === 'split' ? 'lg-split-w' : ''
        } ${viewLayout === 'editor' ? 'flex lg:hidden' : 'flex'}`}
      >
        {/* Left Panel Tabs Bar */}
        <div className="flex items-center justify-between pl-2 border-b border-ide-hairline bg-ide-surface shrink-0 select-none">
          <div className="flex items-center gap-0.5 min-w-0 flex-1 overflow-x-auto pr-2">
            <button
              type="button"
              onClick={() => {
                setActiveLeftTab('description');
                setIsProblemCollapsedMobile(false);
              }}
              className={`min-h-[44px] lg:min-h-[36px] flex items-center gap-1.5 px-2 sm:px-3 py-2 text-xs font-mono border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeLeftTab === 'description'
                  ? 'border-flame-500 text-ide-primary font-semibold bg-ide-editor'
                  : 'border-transparent text-ide-secondary hover:text-ide-primary'
              }`}
            >
              <FileCode className="w-3.5 h-3.5 text-current opacity-80 shrink-0" />
              <span>Specification</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveLeftTab('schema');
                setIsProblemCollapsedMobile(false);
              }}
              className={`min-h-[44px] lg:min-h-[36px] flex items-center gap-1.5 px-2 sm:px-3 py-2 text-xs font-mono border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeLeftTab === 'schema'
                  ? 'border-flame-500 text-ide-primary font-semibold bg-ide-editor'
                  : 'border-transparent text-ide-secondary hover:text-ide-primary'
              }`}
            >
              <Database className="w-3.5 h-3.5 text-current opacity-80 shrink-0" />
              <span>Schema</span>
              <span className="text-[10px] font-mono text-ide-muted tabular-nums">
                {activeSchema.tables.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveLeftTab('visualizer');
                setIsProblemCollapsedMobile(false);
              }}
              className={`min-h-[44px] lg:min-h-[36px] flex items-center gap-1.5 px-2 sm:px-3 py-2 text-xs font-mono border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeLeftTab === 'visualizer'
                  ? 'border-flame-500 text-ide-primary font-semibold bg-ide-editor'
                  : 'border-transparent text-ide-secondary hover:text-ide-primary'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-current opacity-80 shrink-0" />
              <span>Lineage &amp; ERD</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsProblemCollapsedMobile((prev) => !prev)}
            aria-expanded={!isProblemCollapsedMobile}
            aria-label={
              isProblemCollapsedMobile
                ? 'Expand problem specification'
                : 'Collapse problem specification'
            }
            className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center border-l border-ide-hairline bg-ide-surface text-ide-secondary hover:text-ide-primary cursor-pointer shrink-0"
          >
            {isProblemCollapsedMobile ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronUp className="w-4 h-4" />
            )}
          </button>

          {viewLayout === 'problem' && (
            <button
              type="button"
              onClick={() => setViewLayout('split')}
              className="hidden lg:flex items-center gap-1 text-[11px] font-mono text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer shrink-0 ml-2"
            >
              <span>Split Workspace</span>
              <PanelLeftOpen className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Left Panel Content */}
        <div
          className={`bg-ide-editor overflow-hidden ${
            isProblemCollapsedMobile
              ? 'hidden lg:block lg:flex-1'
              : 'h-[320px] sm:h-[360px] lg:h-auto lg:flex-1'
          }`}
        >
          {activeLeftTab === 'description' ? (
            <ProblemDescription
              question={currentQuestion}
              isLoading={isLoadingDetail}
              isDark={isDark}
              sessionLocked={isTimedSessionLocked}
              onLoadSolution={handleLoadSolution}
              onInsertSqlSnippet={handleInsertSqlSnippet}
              onSelectSchemaTab={handleSelectSchemaTab}
            />
          ) : activeLeftTab === 'schema' ? (
            <SchemaExplorer
              schema={activeSchema}
              isDark={isDark}
              onPreviewTable={setPreviewTable}
              onInsertSqlSnippet={handleInsertSqlSnippet}
            />
          ) : (
            <InteractiveSchemaVisualizer
              schema={activeSchema}
              onSelectTablePreview={setPreviewTable}
              onInsertQuery={handleInsertSqlSnippet}
              isDark={isDark}
            />
          )}
        </div>
      </section>

      {/* Draggable Horizontal Splitter (Desktop) */}
      {viewLayout === 'split' && (
        <ResizableSplitter
          direction="horizontal"
          splitRatio={horizontalSplitRatio}
          onSplitChange={handleHorizontalSplitChange}
          minRatio={0.25}
          maxRatio={0.75}
          defaultRatio={0.44}
          isDark={isDark}
          className="hidden lg:flex"
        />
      )}

      {/* Pane 2 & 3 (Stacked on <1024px, Right Split on Desktop): SQL Editor & Output Results */}
      <section
        id="mobile-pane-editor"
        ref={editorPaneRef}
        style={
          viewLayout === 'split'
            ? ({
                '--split-w': `${(1 - horizontalSplitRatio) * 100}%`,
              } as React.CSSProperties)
            : undefined
        }
        className={`scroll-mt-2 flex-col shrink-0 lg:shrink w-full lg:flex-none lg:h-full lg:overflow-hidden bg-ide-editor ${
          viewLayout === 'split' ? 'lg-split-w' : ''
        } ${viewLayout === 'problem' ? 'flex lg:hidden' : 'flex'}`}
      >
        {/* Editor Workspace Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 sm:px-3 py-1.5 border-b border-ide-hairline bg-ide-surface shrink-0 select-none">
            <div className="flex items-center gap-1.5 sm:gap-2 text-xs font-mono text-ide-secondary min-w-0">
              {viewLayout === 'editor' && (
                <button
                  type="button"
                  onClick={() => setViewLayout('split')}
                  title="Show Problem Specification"
                  aria-label="Show Problem Specification"
                  className="hidden lg:block p-1 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
              )}
              <span className="font-semibold text-ide-primary">
                Solution.sql
              </span>
              <span aria-hidden="true" className="text-ide-muted">
                ·
              </span>
              <span className="truncate text-[11px] text-ide-secondary max-w-[90px] sm:max-w-none">
                {currentQuestion.databaseId}
              </span>
              {dbResetToast && (
                <span className="text-[11px] text-olive-500 font-mono flex items-center gap-1 shrink-0">
                  <span className="ide-dot ide-dot-green" />
                  <span>DB reset</span>
                </span>
              )}
            </div>

            {/* Editor Actions */}
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
              <div className="hidden sm:flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleFormatSql}
                  title="Format SQL indentation"
                  aria-label="Format SQL indentation"
                  className="min-h-[36px] lg:min-h-[28px] flex items-center gap-1 px-2 py-1 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">Format</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleDebugPipeline()}
                  title="Step-by-step Visual Query Pipeline Debugger"
                  aria-label="Open Pipeline Debugger"
                  className="min-h-[36px] lg:min-h-[28px] flex items-center gap-1 px-2 py-1 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer"
                >
                  <GitCommitHorizontal className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">Pipeline</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleExplainQuery()}
                  disabled={isExecuting}
                  title="Run SQLite EXPLAIN QUERY PLAN"
                  aria-label="Run EXPLAIN QUERY PLAN"
                  className="min-h-[36px] lg:min-h-[28px] flex items-center gap-1 px-2 py-1 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer"
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">Explain</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyQuery}
                  title="Copy current query"
                  aria-label="Copy current query"
                  className="min-h-[36px] min-w-[36px] lg:min-h-[28px] lg:min-w-[28px] flex items-center justify-center p-1.5 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer"
                >
                  {copiedQuery ? (
                    <Check className="w-3.5 h-3.5 text-olive-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleResetQuery}
                  title="Reset query to starter template"
                  aria-label="Reset query to starter template"
                  className="min-h-[36px] min-w-[36px] lg:min-h-[28px] lg:min-w-[28px] flex items-center justify-center p-1.5 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => void handleResetDatabase()}
                  title="Reset sample database to pristine state"
                  aria-label="Reset sample database"
                  className="min-h-[36px] lg:min-h-[28px] flex items-center gap-1 px-2 py-1 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span className="hidden 2xl:inline">Reset DB</span>
                </button>

                <div className="h-4 w-px mx-0.5 bg-ide-hairline" />
              </div>

              {/* Mobile Overflow Menu for Secondary Editor Actions (< 640px) */}
              <div className="relative sm:hidden" ref={editorToolsRef}>
                <button
                  type="button"
                  onClick={() => setIsEditorToolsOpen((prev) => !prev)}
                  aria-label="Editor tools menu"
                  aria-expanded={isEditorToolsOpen}
                  className="min-h-[40px] min-w-[40px] px-2 flex items-center justify-center gap-1 border border-ide-hairline bg-ide-canvas text-ide-secondary hover:text-ide-primary cursor-pointer"
                >
                  <MoreHorizontal className="w-4 h-4" />
                  <span className="text-[11px]">Tools</span>
                </button>

                {isEditorToolsOpen && (
                  <div className="absolute right-0 top-full mt-1 w-48 max-w-[calc(100vw-1rem)] stamp bg-ide-surface p-1.5 z-40 font-mono text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        handleFormatSql();
                        setIsEditorToolsOpen(false);
                      }}
                      className="w-full min-h-[40px] px-2.5 py-1.5 text-left flex items-center gap-2 text-ide-secondary hover:text-ide-primary hover:bg-ide-elevated cursor-pointer"
                    >
                      <Wand2 className="w-3.5 h-3.5 text-flame-500" />
                      <span>Format SQL</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void handleDebugPipeline();
                        setIsEditorToolsOpen(false);
                      }}
                      className="w-full min-h-[40px] px-2.5 py-1.5 text-left flex items-center gap-2 text-ide-secondary hover:text-ide-primary hover:bg-ide-elevated cursor-pointer"
                    >
                      <GitCommitHorizontal className="w-3.5 h-3.5 text-steel-500" />
                      <span>Pipeline Debugger</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void handleExplainQuery();
                        setIsEditorToolsOpen(false);
                      }}
                      className="w-full min-h-[40px] px-2.5 py-1.5 text-left flex items-center gap-2 text-ide-secondary hover:text-ide-primary hover:bg-ide-elevated cursor-pointer"
                    >
                      <Activity className="w-3.5 h-3.5 text-flame-500" />
                      <span>Explain Query Plan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleCopyQuery();
                        setIsEditorToolsOpen(false);
                      }}
                      className="w-full min-h-[40px] px-2.5 py-1.5 text-left flex items-center gap-2 text-ide-secondary hover:text-ide-primary hover:bg-ide-elevated cursor-pointer"
                    >
                      {copiedQuery ? (
                        <Check className="w-3.5 h-3.5 text-olive-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedQuery ? 'Copied!' : 'Copy Query'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleResetQuery();
                        setIsEditorToolsOpen(false);
                      }}
                      className="w-full min-h-[40px] px-2.5 py-1.5 text-left flex items-center gap-2 text-ide-secondary hover:text-ide-primary hover:bg-ide-elevated cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Query</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void handleResetDatabase();
                        setIsEditorToolsOpen(false);
                      }}
                      className="w-full min-h-[40px] px-2.5 py-1.5 text-left flex items-center gap-2 text-ide-secondary hover:text-ide-primary hover:bg-ide-elevated cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Reset Sample DB</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Desktop Primary Action: Run Query (<1024px uses Sticky Run Bar below) */}
              <button
                type="button"
                onClick={() => void handleRunQuery()}
                disabled={isExecuting}
                className="hidden lg:flex min-h-[28px] btn-forge-primary items-center gap-1.5 px-3 py-1 text-xs cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Run</span>
              </button>

              {/* Desktop Primary Action: Submit / Score Answer */}
              <button
                type="button"
                onClick={() => void handleCheckAnswer()}
                disabled={isValidating}
                className="hidden lg:flex min-h-[28px] btn-forge-ink items-center gap-1.5 px-3 py-1 text-xs cursor-pointer"
              >
                {speedRunSession?.active ? (
                  <Zap className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                <span>
                  {speedRunSession?.active ? 'Score Query' : 'Submit'}
                </span>
              </button>
            </div>
          </div>

          {/* Speed Drill Sub-Bar when active */}
          {speedRunSession?.active && (
            <div className="px-3 py-1.5 border-b border-ide-hairline bg-flame-500/10 flex flex-wrap items-center justify-between gap-2 text-xs font-mono shrink-0 select-none">
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 font-bold text-flame-500">
                  <Zap className="w-3.5 h-3.5 fill-flame-500 text-flame-500" />
                  <span>
                    Speed Drill: Q{speedRunSession.currentIndex + 1} of 5
                  </span>
                </span>
                <span aria-hidden="true" className="text-ide-muted">
                  ·
                </span>
                {speedRunSession.answers[currentQuestion.id]?.passed ? (
                  <span className="text-olive-500 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      Solved (+
                      {speedRunSession.answers[currentQuestion.id].scoreEarned}{' '}
                      pts)
                    </span>
                  </span>
                ) : (
                  <span className="text-ide-secondary flex items-center gap-1 text-[11px]">
                    <span>Submit query to earn speed bonus &amp; streak</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                {speedRunSession.lastScoreEvent &&
                  Date.now() - speedRunSession.lastScoreEvent.timestamp <
                    5000 && (
                    <div
                      className={`px-2 py-0.5 text-[11px] font-bold border ${
                        speedRunSession.lastScoreEvent.type === 'correct'
                          ? 'border-olive-500/50 bg-olive-500/15 text-olive-500 animate-pulse'
                          : 'border-crimson-500/50 bg-crimson-500/15 text-crimson-500 animate-pulse'
                      }`}
                    >
                      {speedRunSession.lastScoreEvent.message}
                    </div>
                  )}

                <label className="flex items-center gap-1.5 cursor-pointer text-[11px] text-ide-secondary hover:text-ide-primary">
                  <input
                    type="checkbox"
                    checked={autoAdvanceOnSolve}
                    onChange={(e) => setAutoAdvanceOnSolve(e.target.checked)}
                    className="border-ide-hairline bg-ide-canvas text-flame-500 focus:ring-0 w-3 h-3"
                  />
                  <span>Auto-advance</span>
                </label>

                {speedRunSession.answers[currentQuestion.id]?.passed && (
                  <button
                    type="button"
                    onClick={() => {
                      const nextUnsolved =
                        speedRunSession.questionIds.findIndex(
                          (id) => !speedRunSession.answers[id]?.passed
                        );
                      if (nextUnsolved !== -1) {
                        handleSelectSpeedRunQuestionIndex(nextUnsolved);
                      } else if (speedRunSession.currentIndex < 4) {
                        handleSelectSpeedRunQuestionIndex(
                          speedRunSession.currentIndex + 1
                        );
                      }
                    }}
                    className="px-2 py-0.5 bg-flame-500/20 hover:bg-flame-500/30 text-flame-500 font-bold border border-flame-500/40 text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span>Next Query</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Code Editor Container (explicit height on <1024px so stacked panes never collapse) */}
          <div
            style={
              {
                '--split-h': `${verticalSplitRatio * 100}%`,
              } as React.CSSProperties
            }
            className="relative flex flex-col overflow-hidden h-[240px] sm:h-[280px] lg:h-auto lg:flex-none lg-split-h shrink-0 lg:shrink"
          >
            <ErrorBoundary
              variant="inline"
              name="SQL Editor"
              title="SQL Editor encountered an error"
              resetKey={currentQuestion.id}
            >
              <SqlEditor
                value={editorSql}
                onChange={handleEditorChange}
                onRun={handleRunFromEditor}
                onCheck={handleCheckFromEditor}
                isDark={isDark}
                schema={activeSchema}
              />
            </ErrorBoundary>

            {/* Undo Reset Toast Banner */}
            {undoResetDraft &&
              undoResetDraft.questionId === currentQuestion.id && (
                <div
                  role="status"
                  aria-live="polite"
                  className="absolute bottom-4 right-4 z-30 flex items-center gap-3 px-3.5 py-2.5 border border-flame-500/60 bg-ide-surface/95 backdrop-blur-sm shadow-xl text-xs font-mono stamp animate-in fade-in slide-in-from-bottom-2"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-flame-500 shrink-0 animate-spin-reverse" />
                  <span className="text-ide-primary font-sans text-xs">
                    Reset to starter template.
                  </span>
                  {handleUndoReset && (
                    <button
                      type="button"
                      onClick={handleUndoReset}
                      className="px-2.5 py-1 font-bold text-xs uppercase tracking-wider text-[#14110e] bg-flame-500 hover:bg-flame-400 border border-flame-600 transition-colors cursor-pointer rounded-xs"
                    >
                      Undo
                    </button>
                  )}
                </div>
              )}
          </div>

          {/* Vertical Resizable Splitter (Desktop) */}
          <ResizableSplitter
            direction="vertical"
            splitRatio={verticalSplitRatio}
            onSplitChange={handleVerticalSplitChange}
            minRatio={0.25}
            maxRatio={0.75}
            defaultRatio={0.52}
            isDark={isDark}
            className="hidden lg:flex"
          />

          {/* Pane 3: Results & Verification Panel Container */}
          <div
            id="mobile-pane-output"
            ref={resultsPaneRef}
            style={
              {
                '--split-h': `${(1 - verticalSplitRatio) * 100}%`,
              } as React.CSSProperties
            }
            className="scroll-mt-2 flex flex-col overflow-hidden border-t-2 lg:border-t-0 border-ide-hairline bg-ide-editor h-[340px] sm:h-[380px] lg:h-auto lg:flex-none lg-split-h shrink-0 lg:shrink"
          >
            {/* Results Navigation Tabs Bar */}
            <div className="flex items-center justify-between px-2.5 py-1 xl:py-0 border-b border-ide-hairline bg-ide-surface shrink-0 select-none">
              <div className="hidden xl:flex items-center gap-0.5 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setActiveRightTab('output')}
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    activeRightTab === 'output'
                      ? 'border-flame-500 text-ide-primary font-semibold bg-ide-editor'
                      : 'border-transparent text-ide-secondary hover:text-ide-primary'
                  }`}
                >
                  <Rows className="w-3.5 h-3.5 text-current opacity-80" />
                  <span>Results</span>
                  {queryResult && queryResult.success && (
                    <span className="text-[10px] font-mono text-ide-muted tabular-nums">
                      {queryResult.rowCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveRightTab('pipeline')}
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    activeRightTab === 'pipeline'
                      ? 'border-flame-500 text-ide-primary font-semibold bg-ide-editor'
                      : 'border-transparent text-ide-secondary hover:text-ide-primary'
                  }`}
                >
                  <GitCommitHorizontal className="w-3.5 h-3.5 text-current opacity-80" />
                  <span>Pipeline</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveRightTab('diff')}
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    activeRightTab === 'diff'
                      ? 'border-flame-500 text-ide-primary font-semibold bg-ide-editor'
                      : 'border-transparent text-ide-secondary hover:text-ide-primary'
                  }`}
                >
                  <Columns className="w-3.5 h-3.5 text-current opacity-80" />
                  <span>Diff</span>
                  {validationResult && (
                    <span
                      className={`ide-dot ${
                        validationResult.status === 'correct'
                          ? 'ide-dot-green'
                          : 'ide-dot-rose'
                      }`}
                    />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveRightTab('plan')}
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    activeRightTab === 'plan'
                      ? 'border-flame-500 text-ide-primary font-semibold bg-ide-editor'
                      : 'border-transparent text-ide-secondary hover:text-ide-primary'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5 text-current opacity-80" />
                  <span>Explain Plan</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveRightTab('diagnostics')}
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    activeRightTab === 'diagnostics'
                      ? 'border-flame-500 text-ide-primary font-semibold bg-ide-editor'
                      : 'border-transparent text-ide-secondary hover:text-ide-primary'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-current opacity-80" />
                  <span>Diagnostics</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handlePreviewExpected()}
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    activeRightTab === 'expected'
                      ? 'border-flame-500 text-ide-primary font-semibold bg-ide-editor'
                      : 'border-transparent text-ide-secondary hover:text-ide-primary'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5 text-current opacity-80" />
                  <span>Expected</span>
                </button>
              </div>

              {/* Narrow screens (< 1280px): Segmented Control for Results Tabs */}
              <div className="flex xl:hidden items-center justify-between w-full gap-2">
                <div className="inline-flex flex-wrap border border-ide-hairline bg-ide-canvas p-0.5 font-mono text-[11px]">
                  {(
                    [
                      { id: 'output', label: 'Results' },
                      { id: 'pipeline', label: 'Pipeline' },
                      { id: 'diff', label: 'Diff' },
                      { id: 'plan', label: 'Plan' },
                      { id: 'diagnostics', label: 'Check' },
                      { id: 'expected', label: 'Expected' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        if (tab.id === 'expected') {
                          void handlePreviewExpected();
                        } else {
                          setActiveRightTab(tab.id);
                        }
                      }}
                      className={`px-2 py-1 transition-colors cursor-pointer ${
                        activeRightTab === tab.id
                          ? 'bg-flame-500 text-[#14110e] font-bold'
                          : 'text-ide-secondary hover:text-ide-primary'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Tab Output Views */}
            <div className="relative flex-1 overflow-hidden flex flex-col">
              <ErrorBoundary
                variant="inline"
                name="SQL Results Panel"
                title="SQL Results panel encountered an error"
                resetKey={`${currentQuestion.id}:${activeRightTab}`}
              >
                {activeRightTab === 'output' && (
                  <ResultsTable
                    result={queryResult}
                    isLoading={isExecuting}
                    isDark={isDark}
                    onInsertSqlFilter={handleInsertSqlSnippet}
                    showSolvedStamp={showSolvedStamp}
                    onDismissSolvedStamp={handleDismissSolvedStamp}
                    schema={activeSchema}
                  />
                )}

                {activeRightTab === 'pipeline' && (
                  <QueryPipelineDebugger
                    userSql={editorSql}
                    onExecuteStageSql={handleExecuteStageSql}
                    isDark={isDark}
                  />
                )}

                {activeRightTab === 'diff' && (
                  <DataDiffViewer
                    userResult={queryResult}
                    expectedResult={expectedResult}
                    validationResult={validationResult}
                    isDark={isDark}
                  />
                )}

                {activeRightTab === 'plan' && (
                  <QueryPlanViewer
                    planResult={planResult}
                    userSql={editorSql}
                    isDark={isDark}
                  />
                )}

                {activeRightTab === 'diagnostics' && (
                  <div className="relative h-full overflow-auto">
                    {showSolvedStamp && (
                      <SolvedStampOverlay
                        onDismiss={handleDismissSolvedStamp}
                      />
                    )}
                    {validationResult ? (
                      <AnswerDiagnostics
                        validation={validationResult}
                        isDark={isDark}
                        schema={activeSchema}
                        onRevealSolution={
                          isTimedSessionLocked
                            ? undefined
                            : handleRevealSolution
                        }
                        onViewExpected={handleViewExpected}
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center h-48 text-center p-6 space-y-2 select-none">
                        <CheckCircle2 className="w-6 h-6 text-ide-muted" />
                        <p className="text-xs font-medium text-ide-secondary">
                          Answer not checked yet
                        </p>
                        <p className="text-[11px] text-ide-muted font-mono">
                          Press{' '}
                          <kbd className="px-1 py-0.5 border border-ide-hairline bg-ide-surface text-ide-primary">
                            Ctrl+Shift+Enter
                          </kbd>{' '}
                          to submit
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {activeRightTab === 'expected' && (
                  <ResultsTable
                    result={expectedResult}
                    isLoading={false}
                    isDark={isDark}
                  />
                )}
              </ErrorBoundary>
            </div>
          </div>
      </section>

      {/* Sticky Mobile/Tablet Execution Bar (<1024px) */}
      <div
        role="region"
        aria-label="Workspace quick navigation and execution bar"
        className="lg:hidden sticky bottom-0 left-0 right-0 z-30 mt-auto border-t-2 border-ide-hairline bg-ide-surface/95 backdrop-blur-sm px-2 sm:px-3 py-1 flex items-center justify-between gap-1.5 shrink-0 select-none font-mono text-xs"
      >
        <div className="flex items-center border border-ide-hairline bg-ide-canvas p-0.5 min-w-0">
          <button
            type="button"
            onClick={() => scrollToMobilePane('problem')}
            aria-label="Scroll to Problem pane"
            className={`min-h-[40px] px-2 flex items-center gap-1 text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
              mobileTab === 'problem'
                ? 'bg-ide-elevated text-ide-primary font-bold'
                : 'text-ide-secondary hover:text-ide-primary'
            }`}
          >
            <FileCode className="w-3 h-3 shrink-0" />
            <span className="hidden min-[360px]:inline">Spec</span>
          </button>
          <button
            type="button"
            onClick={() => scrollToMobilePane('editor')}
            aria-label="Scroll to SQL Editor pane"
            className={`min-h-[40px] px-2 flex items-center gap-1 text-[11px] border-x border-ide-hairline transition-colors cursor-pointer whitespace-nowrap ${
              mobileTab === 'editor'
                ? 'bg-ide-elevated text-ide-primary font-bold'
                : 'text-ide-secondary hover:text-ide-primary'
            }`}
          >
            <Database className="w-3 h-3 shrink-0" />
            <span>SQL</span>
          </button>
          <button
            type="button"
            onClick={() => scrollToMobilePane('output')}
            aria-label="Scroll to Results pane"
            className={`min-h-[40px] px-2 flex items-center gap-1 text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
              mobileTab === 'output'
                ? 'bg-ide-elevated text-ide-primary font-bold'
                : 'text-ide-secondary hover:text-ide-primary'
            }`}
          >
            <Rows className="w-3 h-3 shrink-0" />
            <span>Out</span>
            {queryResult?.success && (
              <span className="text-[10px] px-1 border border-ide-hairline bg-ide-surface tabular-nums">
                {queryResult.rowCount}
              </span>
            )}
            {queryResult && !queryResult.success && (
              <span className="ide-dot ide-dot-rose" aria-label="Query error" />
            )}
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleMobileRun}
            disabled={isExecuting}
            className="min-h-[44px] btn-forge-primary flex items-center gap-1.5 px-3 py-1.5 text-xs whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Play className="w-3 h-3 fill-current shrink-0" />
            <span>{isExecuting ? 'Running' : 'Run'}</span>
          </button>

          <button
            type="button"
            onClick={handleMobileSubmit}
            disabled={isValidating}
            className="min-h-[44px] btn-forge-ink flex items-center gap-1.5 px-3 py-1.5 text-xs whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            {speedRunSession?.active ? (
              <Zap className="w-3.5 h-3.5 fill-current shrink-0" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>
              {isValidating
                ? 'Checking'
                : speedRunSession?.active
                ? 'Score'
                : 'Submit'}
            </span>
          </button>
        </div>
      </div>
    </SmoothScrollArea>
  );
};
