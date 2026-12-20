import React, { useState, useEffect, useMemo } from 'react';
import { Question } from '../types/sql';
import { VisualExampleSection } from './VisualExampleSection';
import { enrichQuestionSpec } from '../utils/questionEnricher';
import {
  ChevronDown,
  ChevronRight,
  Copy,
  Check,
  Code2,
  Database,
  Layers,
  AlertTriangle,
  Lightbulb,
  BookOpen,
  FileCode,
  Lock,
} from 'lucide-react';
import { DifficultyHeat } from './ForgeUI';
import { SqlCodeBlock } from './SqlCodeBlock';
import { SmoothScrollArea } from './SmoothScroll';

interface ProblemDescriptionProps {
  question: Question;
  isLoading?: boolean;
  isDark?: boolean;
  sessionLocked?: boolean;
  onLoadSolution: (sql: string) => void;
  onInsertSqlSnippet?: (snippet: string) => void;
  onSelectSchemaTab?: () => void;
}

export const ProblemDescription: React.FC<ProblemDescriptionProps> = React.memo(({
  question,
  isLoading = false,
  isDark = true,
  sessionLocked = false,
  onLoadSolution,
  onInsertSqlSnippet,
  onSelectSchemaTab,
}) => {
  const [unlockedHintTier, setUnlockedHintTier] = useState<number>(0);
  const [showPitfalls, setShowPitfalls] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [showWalkthrough, setShowWalkthrough] = useState(false);
  const [copiedSolution, setCopiedSolution] = useState(false);
  const [copiedCols, setCopiedCols] = useState(false);
  const [loadedSkeletonToast, setLoadedSkeletonToast] = useState(false);

  const maxAllowedHints = sessionLocked ? 2 : 3;

  // Reset disclosure states when switching questions or locking session
  useEffect(() => {
    setUnlockedHintTier(0);
    setShowPitfalls(false);
    setShowSolution(false);
    setShowWalkthrough(false);
    setLoadedSkeletonToast(false);
  }, [question.id]);

  useEffect(() => {
    if (sessionLocked) {
      setShowSolution(false);
      setShowWalkthrough(false);
      setUnlockedHintTier((prev) => Math.min(prev, 2));
    }
  }, [sessionLocked]);

  const enriched = useMemo(() => enrichQuestionSpec(question), [question]);

  const handleCopySolution = () => {
    navigator.clipboard.writeText(question.solutionQuery);
    setCopiedSolution(true);
    setTimeout(() => setCopiedSolution(false), 2000);
  };

  const handleCopyColumns = () => {
    if (question.requiredColumns) {
      navigator.clipboard.writeText(question.requiredColumns.join(', '));
      setCopiedCols(true);
      setTimeout(() => setCopiedCols(false), 2000);
    }
  };

  const handleLoadSkeleton = () => {
    onLoadSolution(enriched.skeletonSql);
    setLoadedSkeletonToast(true);
    setTimeout(() => setLoadedSkeletonToast(false), 1800);
  };

  return (
    <SmoothScrollArea
      className="h-full w-full overflow-y-auto bg-ide-editor text-ide-primary"
      contentClassName="flex flex-col p-4 sm:p-5 space-y-5"
    >
      {/* 1. Question Header & Technical Ledger Metadata */}
      <div className="space-y-2.5 pb-3.5 ledger-rule">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center flex-wrap gap-2 text-xs font-mono text-ide-secondary">
            <span className="font-semibold text-ide-primary tabular-nums">
              {question.id}
            </span>
            <span aria-hidden="true" className="text-ide-muted">
              ·
            </span>
            <DifficultyHeat difficulty={question.difficulty} />
            <span aria-hidden="true" className="text-ide-muted">
              ·
            </span>
            <span className="text-ide-primary font-medium">
              {enriched.domain}
            </span>
            <span aria-hidden="true" className="text-ide-muted">
              ·
            </span>
            <span>{question.topic}</span>
            <span aria-hidden="true" className="text-ide-muted">
              ·
            </span>
            <button
              onClick={onSelectSchemaTab}
              title="Inspect full database schema"
              className="inline-flex items-center gap-1 text-ide-primary hover:text-flame-500 hover:underline transition-colors cursor-pointer"
            >
              <Database className="w-3 h-3 text-ide-muted" />
              <span>{question.databaseId}</span>
            </button>
          </div>

          {sessionLocked ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-flame-500 select-none">
              <Lock className="w-3 h-3" />
              <span>Locked during timed session</span>
            </span>
          ) : (
            <button
              onClick={handleLoadSkeleton}
              title="Populate SQL editor with a non-spoiling query scaffold"
              className="flex items-center gap-1.5 px-2.5 py-1 border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-primary text-[11px] font-mono transition-colors cursor-pointer select-none"
            >
              {loadedSkeletonToast ? (
                <>
                  <Check className="w-3 h-3 text-olive-500" />
                  <span className="text-olive-500 font-semibold">
                    Skeleton Loaded
                  </span>
                </>
              ) : (
                <>
                  <FileCode className="w-3 h-3 text-ide-secondary" />
                  <span>Load SQL Skeleton</span>
                </>
              )}
            </button>
          )}
        </div>

        <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-ide-primary">
          {question.title}
        </h1>
      </div>

      {isLoading || !question.solutionQuery ? (
        <div
          role="status"
          aria-label="Loading problem details"
          className="space-y-4 animate-pulse pt-2 select-none"
        >
          <div className="space-y-2">
            <div className="h-3 w-28 bg-ide-surface border border-ide-hairline" />
            <div className="h-4 w-full bg-ide-surface/80 border border-ide-hairline" />
            <div className="h-4 w-5/6 bg-ide-surface/60" />
            <div className="h-4 w-2/3 bg-ide-surface/60" />
          </div>
          <div className="h-28 w-full border border-ide-hairline bg-ide-surface/40 p-3 space-y-2">
            <div className="h-3 w-36 bg-ide-surface" />
            <div className="h-3 w-4/5 bg-ide-surface/60" />
            <div className="h-3 w-3/5 bg-ide-surface/60" />
          </div>
          <div className="h-20 w-full border border-ide-hairline bg-ide-surface/30 p-3" />
        </div>
      ) : (
        <>
          {/* 2. Business Scenario & Problem Specification */}
      <div className="space-y-3">
        {question.scenario && (
          <div className="text-xs leading-relaxed p-3 border border-ide-hairline bg-ide-surface text-ide-secondary">
            <span className="font-mono text-[10px] uppercase tracking-wider font-semibold block mb-1 text-ide-primary">
              Business Scenario &amp; Context
            </span>
            {question.scenario}
          </div>
        )}

        <div className="leading-relaxed text-xs sm:text-sm font-sans space-y-2 text-ide-primary">
          <div className="text-[11px] font-mono uppercase tracking-wider text-ide-muted font-semibold">
            Problem Statement
          </div>
          <p className="whitespace-pre-wrap">{question.description}</p>
        </div>
      </div>

      {/* 3. Expected Schema & Output Contract + Constraints */}
      <div className="border border-ide-hairline bg-ide-surface p-3.5 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-mono font-semibold uppercase tracking-wider text-[11px] text-ide-secondary">
            <Layers className="w-3.5 h-3.5 text-flame-500" />
            <span>Output Contract &amp; Constraints</span>
          </div>
          {question.requiredColumns && question.requiredColumns.length > 0 && (
            <button
              onClick={handleCopyColumns}
              className="flex items-center gap-1 font-mono text-[11px] text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer"
            >
              {copiedCols ? (
                <Check className="w-3 h-3 text-olive-500" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
              <span>{copiedCols ? 'Copied' : 'Copy projection'}</span>
            </button>
          )}
        </div>

        {question.requiredColumns && question.requiredColumns.length > 0 && (
          <div>
            <div className="text-[11px] font-mono text-ide-muted mb-1.5">
              Required Output Columns (in order):
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs">
              {question.requiredColumns.map((col, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <span className="text-ide-muted">·</span>}
                  <code
                    onClick={() =>
                      onInsertSqlSnippet && onInsertSqlSnippet(col)
                    }
                    title="Click to insert column identifier"
                    className="cursor-pointer px-1.5 py-0.5 border border-ide-hairline bg-ide-canvas text-ide-primary font-semibold hover:border-flame-500 hover:text-flame-500 transition-colors"
                  >
                    {col}
                  </code>
                </React.Fragment>
              ))}
            </div>
          </div>
        )}

        {/* Constraints & Evaluation Rules */}
        <div className="pt-2.5 border-t border-dashed border-ide-hairline space-y-1.5">
          <div className="text-[11px] font-mono text-ide-muted">
            Evaluation Rules &amp; Edge Cases:
          </div>
          <ul className="space-y-1 text-xs text-ide-primary list-disc list-inside font-sans">
            {enriched.constraints.map((rule, idx) => (
              <li key={idx}>{rule}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* 4. Interactive Table Input Inspector & Worked Example */}
      <VisualExampleSection
        question={question}
        isDark={isDark}
        onInsertSqlSnippet={onInsertSqlSnippet}
      />

      {/* 5. Progressive Learning Deck: 3-Tier Hints, Pitfalls, Walkthrough, Reference SQL */}
      <div className="space-y-2.5 pt-1">
        {/* A. 3-Tier Progressive Hints */}
        <div className="border border-ide-hairline bg-ide-surface overflow-hidden">
          <div className="flex items-center justify-between p-2.5 text-xs font-mono select-none">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-3.5 h-3.5 text-flame-500" />
              <span className="font-semibold text-ide-primary">
                Progressive Hints ({unlockedHintTier}/{maxAllowedHints} Unlocked)
              </span>
            </div>
            <div className="flex items-center gap-2">
              {sessionLocked && unlockedHintTier >= 2 && (
                <span className="inline-flex items-center gap-1 text-[11px] text-flame-500">
                  <Lock className="w-3 h-3" />
                  <span>Tier 3: Locked during timed session</span>
                </span>
              )}
              {unlockedHintTier < maxAllowedHints ? (
                <button
                  onClick={() =>
                    setUnlockedHintTier((prev) =>
                      Math.min(maxAllowedHints, prev + 1)
                    )
                  }
                  className="px-2 py-0.5 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-primary text-[11px] transition-colors cursor-pointer"
                >
                  Unlock Hint {unlockedHintTier + 1}
                </button>
              ) : unlockedHintTier > 0 ? (
                <button
                  onClick={() => setUnlockedHintTier(0)}
                  className="text-[11px] text-ide-secondary hover:text-ide-primary cursor-pointer"
                >
                  Collapse Hints
                </button>
              ) : null}
            </div>
          </div>

          {unlockedHintTier > 0 && (
            <div className="p-3 border-t border-ide-hairline bg-ide-editor space-y-2.5 text-xs">
              {/* Tier 1: Conceptual Strategy */}
              <div className="space-y-1">
                <div className="font-mono text-[10px] uppercase tracking-wider text-ide-secondary font-semibold">
                  Tier 1 · Conceptual Strategy &amp; Target Tables
                </div>
                <p className="leading-relaxed text-ide-primary">
                  {enriched.hints[0]}
                </p>
              </div>

              {/* Tier 2: Clause & Operator Blueprint */}
              {unlockedHintTier >= 2 && (
                <div className="pt-2.5 border-t border-dashed border-ide-hairline space-y-1">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-ide-secondary font-semibold">
                    Tier 2 · SQL Clauses &amp; Operator Blueprint
                  </div>
                  <p className="leading-relaxed text-ide-primary">
                    {enriched.hints[1]}
                  </p>
                </div>
              )}

              {/* Tier 3: Guided SQL Skeleton (hidden when sessionLocked) */}
              {!sessionLocked && unlockedHintTier >= 3 && (
                <div className="pt-2.5 border-t border-dashed border-ide-hairline space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-ide-secondary font-semibold">
                      Tier 3 · Guided SQL Skeleton (No Spoiler)
                    </span>
                    <button
                      onClick={handleLoadSkeleton}
                      className="px-2 py-0.5 border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-[11px] font-mono text-ide-primary cursor-pointer select-none"
                    >
                      Load Skeleton into Editor
                    </button>
                  </div>
                  <SqlCodeBlock
                    code={enriched.hints[2]}
                    isDark={isDark}
                    className="p-2.5 text-[11px]"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* B. Common Pitfalls & Edge Cases */}
        <div className="border border-ide-hairline bg-ide-surface overflow-hidden">
          <button
            onClick={() => setShowPitfalls(!showPitfalls)}
            className="w-full flex items-center justify-between p-2.5 text-left text-xs font-mono hover:bg-ide-elevated transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 font-semibold text-ide-primary">
              {showPitfalls ? (
                <ChevronDown className="w-3.5 h-3.5 text-ide-secondary" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-ide-secondary" />
              )}
              <AlertTriangle className="w-3.5 h-3.5 text-flame-500" />
              <span>Common Pitfalls &amp; Edge Cases</span>
            </span>
            <span className="text-[11px] text-ide-muted">
              {showPitfalls ? 'Hide' : `${enriched.pitfalls.length} tips`}
            </span>
          </button>
          {showPitfalls && (
            <div className="p-3 border-t border-ide-hairline bg-ide-editor text-ide-primary space-y-2 text-xs">
              <ul className="space-y-1.5 list-disc list-inside leading-relaxed">
                {enriched.pitfalls.map((pitfall, idx) => (
                  <li key={idx}>{pitfall}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* C. Line-by-Line Solution Walkthrough */}
        <div className="border border-ide-hairline bg-ide-surface overflow-hidden">
          <button
            disabled={sessionLocked}
            onClick={() => {
              if (!sessionLocked) setShowWalkthrough(!showWalkthrough);
            }}
            className={`w-full flex items-center justify-between p-2.5 text-left text-xs font-mono transition-colors select-none ${
              sessionLocked
                ? 'opacity-60 cursor-not-allowed'
                : 'hover:bg-ide-elevated cursor-pointer'
            }`}
          >
            <span className="flex items-center gap-2 font-semibold text-ide-primary">
              {!sessionLocked && showWalkthrough ? (
                <ChevronDown className="w-3.5 h-3.5 text-ide-secondary" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-ide-secondary" />
              )}
              <BookOpen className="w-3.5 h-3.5 text-ide-secondary" />
              <span>Line-by-Line Solution Walkthrough</span>
            </span>
            {sessionLocked ? (
              <span className="inline-flex items-center gap-1 text-[11px] text-flame-500">
                <Lock className="w-3 h-3" />
                <span>Locked during timed session</span>
              </span>
            ) : (
              <span className="text-[11px] text-ide-muted">
                {showWalkthrough
                  ? 'Hide'
                  : `${enriched.walkthroughSteps.length} steps`}
              </span>
            )}
          </button>
          {!sessionLocked && showWalkthrough && (
            <div className="p-3 border-t border-ide-hairline bg-ide-editor space-y-3 text-xs">
              {enriched.walkthroughSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="p-2.5 border border-ide-hairline bg-ide-surface space-y-1.5"
                >
                  <div className="font-mono text-[11px] font-semibold text-ide-primary">
                    {step.title}
                  </div>
                  <SqlCodeBlock
                    code={step.code}
                    isDark={isDark}
                    className="p-2 text-[11px]"
                  />
                  <p className="leading-relaxed font-sans text-ide-secondary">
                    {step.explanation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* D. Complete Reference SQL Solution */}
        <div className="border border-ide-hairline bg-ide-surface overflow-hidden">
          <button
            disabled={sessionLocked}
            onClick={() => {
              if (!sessionLocked) setShowSolution(!showSolution);
            }}
            className={`w-full flex items-center justify-between p-2.5 text-left text-xs font-mono transition-colors select-none ${
              sessionLocked
                ? 'opacity-60 cursor-not-allowed'
                : 'hover:bg-ide-elevated cursor-pointer'
            }`}
          >
            <span className="flex items-center gap-2 font-semibold text-ide-primary">
              {!sessionLocked && showSolution ? (
                <ChevronDown className="w-3.5 h-3.5 text-ide-secondary" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-ide-secondary" />
              )}
              <Code2 className="w-3.5 h-3.5 text-ide-secondary" />
              <span>Complete Reference SQL</span>
            </span>
            {sessionLocked ? (
              <span className="inline-flex items-center gap-1 text-[11px] text-flame-500">
                <Lock className="w-3 h-3" />
                <span>Locked during timed session</span>
              </span>
            ) : (
              <span className="text-[11px] text-ide-muted">
                {showSolution ? 'Hide' : 'Reveal Answer'}
              </span>
            )}
          </button>
          {!sessionLocked && showSolution && (
            <div className="p-3 space-y-2.5 border-t border-ide-hairline bg-ide-editor">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-ide-muted uppercase">
                  Verified SQLite Query
                </span>
                <div className="flex items-center gap-1.5 select-none">
                  <button
                    onClick={handleCopySolution}
                    className="flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-primary transition-colors cursor-pointer"
                  >
                    {copiedSolution ? (
                      <Check className="w-3 h-3 text-olive-500" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedSolution ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    onClick={() => onLoadSolution(question.solutionQuery)}
                    className="btn-forge-primary flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-mono cursor-pointer"
                  >
                    <Code2 className="w-3 h-3" />
                    <span>Load into Editor</span>
                  </button>
                </div>
              </div>
              <SqlCodeBlock
                code={question.solutionQuery}
                isDark={isDark}
                className="p-3 text-xs"
              />
            </div>
          )}
        </div>
      </div>
    </>
  )}
    </SmoothScrollArea>
  );
});
