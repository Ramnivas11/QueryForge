import React, { useEffect, useRef } from 'react';
import { Difficulty } from '../types/sql';
import { Play, Zap, CheckCircle2 } from 'lucide-react';

/**
 * Inline SVG Anvil with an Orange Spark for Navbar Brand & Empty States
 */
export const AnvilSparkIcon: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Molten Orange Spark */}
    <path
      d="M15.5 2L16.4 4.6L19 5.5L16.4 6.4L15.5 9L14.6 6.4L12 5.5L14.6 4.6L15.5 2Z"
      fill="#ff5a1f"
    />
    <circle cx="19.5" cy="2.8" r="1" fill="#ff7a2f" />
    {/* Anvil Horn & Face */}
    <path
      d="M2 11.5L7 9.5H20.5V12.5C20.5 13.8 18.8 14.5 16.5 14.5H15L16.5 18.5H19V21H5V18.5H7.5L9 14.5H7C4.5 14.5 2 13 2 11.5Z"
      fill="currentColor"
    />
  </svg>
);

/**
 * Empty Results Panel Inline SVG Illustration (Anvil + Molten Sparks)
 */
export const AnvilEmptyIllustration: React.FC<{ className?: string }> = ({
  className = 'w-14 h-14',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Blueprint crosshairs */}
    <line
      x1="8"
      y1="52"
      x2="56"
      y2="52"
      stroke="currentColor"
      strokeOpacity="0.3"
      strokeWidth="1.5"
      strokeDasharray="3 3"
    />
    {/* Sparks */}
    <path
      d="M38 8L40 14L46 16L40 18L38 24L36 18L30 16L36 14L38 8Z"
      fill="#ff5a1f"
    />
    <path
      d="M49 15L50 18L53 19L50 20L49 23L48 20L45 19L48 18L49 15Z"
      fill="#ff7a2f"
    />
    <circle cx="26" cy="18" r="2" fill="#ff5a1f" />
    {/* Anvil Body */}
    <path
      d="M8 31L20 26H54V33C54 36.5 49.5 38.5 44 38.5H40L44 47H50V52H16V47H22L26 38.5H20C14 38.5 8 34.8 8 31Z"
      stroke="currentColor"
      strokeWidth="2.5"
      fill="currentColor"
      fillOpacity="0.12"
    />
  </svg>
);

/**
 * Single Flame / Ember SVG Glyph
 */
const EmberGlyph: React.FC<{ active: boolean; colorClass: string }> = ({
  active,
  colorClass,
}) => (
  <svg
    viewBox="0 0 12 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`w-2.5 h-3 shrink-0 ${
      active ? colorClass : 'text-ink-500/30'
    }`}
    aria-hidden="true"
  >
    <path
      d="M6.5 0.8C6.5 0.8 10.5 4.2 10.5 8.1C10.5 10.8 8.5 13 6 13C3.5 13 1.5 10.8 1.5 8.1C1.5 6.1 2.8 4.2 4.1 3.2C4.1 4.6 5 5.4 5.6 5.7C5.1 3.7 6.5 0.8 6.5 0.8Z"
      fill="currentColor"
    />
  </svg>
);

/**
 * Difficulty "Heat" Markers: 1 / 2 / 3 Ember/Flame SVG Glyphs + Text Label
 * Never relies on color alone.
 */
export const DifficultyHeat: React.FC<{
  difficulty: Difficulty;
  showLabel?: boolean;
  compact?: boolean;
}> = ({ difficulty, showLabel = true, compact = false }) => {
  const heatLevel =
    difficulty === 'Easy' ? 1 : difficulty === 'Medium' ? 2 : 3;

  const glyphColor =
    difficulty === 'Easy'
      ? 'text-olive-600 dark:text-olive-400'
      : difficulty === 'Medium'
      ? 'text-flame-600 dark:text-flame-400'
      : 'text-crimson-600 dark:text-crimson-400';

  const labelColor =
    difficulty === 'Easy'
      ? 'text-olive-700 dark:text-olive-400'
      : difficulty === 'Medium'
      ? 'text-flame-700 dark:text-flame-400'
      : 'text-crimson-700 dark:text-crimson-400';

  return (
    <span
      className="inline-flex items-center gap-1 font-mono select-none"
      title={`Difficulty: ${difficulty} (Heat ${heatLevel}/3)`}
    >
      <span className="inline-flex items-center -space-x-0.5" aria-hidden="true">
        <EmberGlyph active={heatLevel >= 1} colorClass={glyphColor} />
        {(!compact || heatLevel >= 2) && (
          <EmberGlyph active={heatLevel >= 2} colorClass={glyphColor} />
        )}
        {(!compact || heatLevel >= 3) && (
          <EmberGlyph active={heatLevel >= 3} colorClass={glyphColor} />
        )}
      </span>
      {showLabel && (
        <span className={`text-[11px] font-semibold ${labelColor}`}>
          {difficulty}
        </span>
      )}
    </span>
  );
};

/**
 * Rotated Square "SOLVED" .stamp Overlay for Results Panel
 */
export const SolvedStampOverlay: React.FC<{
  executionTimeMs?: number;
  onDismiss?: () => void;
}> = ({ executionTimeMs, onDismiss }) => (
  <button
    type="button"
    onClick={onDismiss}
    aria-label="Query verified! Click or press Enter to dismiss solved stamp"
    title="Query verified! Click to dismiss stamp"
    className="pointer-events-auto cursor-pointer select-none absolute top-11 right-3 sm:right-5 z-20 animate-forge-stamp stamp bg-ide-elevated px-3.5 py-2 border-2 border-olive-600 dark:border-olive-400 text-olive-700 dark:text-olive-400 font-mono text-left"
  >
    <div className="flex items-center gap-1.5 text-xs font-bold tracking-widest uppercase">
      <CheckCircle2 className="w-4 h-4 shrink-0" />
      <span>SOLVED</span>
    </div>
    <div className="text-[10px] tracking-wider uppercase border-t border-dashed border-olive-600/40 dark:border-olive-400/40 mt-0.5 pt-0.5 text-ide-secondary tabular-nums">
      {executionTimeMs !== undefined ? `VERIFIED · ${executionTimeMs}MS` : 'VERIFIED'}
    </div>
  </button>
);

/**
 * Forge Hero Section (Problems Catalog Header & Empty Workspace State)
 */
interface ForgeHeroBannerProps {
  solvedCount: number;
  totalCount: number;
  streakDays: number;
  topicsMastered: number;
  totalTopics: number;
  continueQuestionTitle?: string;
  continueQuestionId?: string;
  onContinue: () => void;
  onStartSpeedDrill: () => void;
}

export const ForgeHeroBanner: React.FC<ForgeHeroBannerProps> = ({
  solvedCount,
  totalCount,
  streakDays,
  topicsMastered,
  totalTopics,
  continueQuestionTitle,
  continueQuestionId,
  onContinue,
  onStartSpeedDrill,
}) => {
  const solvedPct =
    totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;
  const topicsPct =
    totalTopics > 0 ? Math.round((topicsMastered / totalTopics) * 100) : 0;

  return (
    <section className="stamp bg-ide-surface forge-blueprint-grid p-4 sm:p-6 relative overflow-hidden">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6">
        {/* Left: Editorial Display Headline & Subhead */}
        <div className="space-y-2.5 max-w-2xl min-w-0">
          <div className="inline-flex items-center gap-2 px-2 py-0.5 border border-ide-hairline bg-ide-canvas text-[10px] sm:text-[11px] font-mono uppercase tracking-widest text-ide-secondary max-w-full">
            <AnvilSparkIcon className="w-3.5 h-3.5 text-flame-500 shrink-0" />
            <span className="truncate">In-Browser SQLite Workbench · WebAssembly</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-ide-primary leading-tight">
            Write and test real <span className="italic text-flame-500">SQL</span> locally.
          </h1>
          <p className="text-xs sm:text-sm text-ide-secondary leading-relaxed max-w-xl font-sans">
            Practice relational queries against in-memory SQLite datasets with
            step-by-step execution pipelines, cell-level result diffs, and
            spaced repetition.
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="pt-2 flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              onClick={onContinue}
              className="btn-forge-primary min-h-[44px] lg:min-h-[38px] px-4 py-2 text-xs font-mono uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current shrink-0" />
              <span>Continue where you left off</span>
              {continueQuestionId && (
                <span className="opacity-80 font-normal normal-case hidden sm:inline truncate max-w-[200px]">
                  ({continueQuestionId.replace('q-', '#')}
                  {continueQuestionTitle ? `: ${continueQuestionTitle}` : ''})
                </span>
              )}
            </button>

            <button
              onClick={onStartSpeedDrill}
              className="stamp bg-ide-editor hover:bg-ide-active text-ide-primary min-h-[44px] lg:min-h-[38px] px-3.5 py-2 text-xs font-mono font-semibold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-flame-500 shrink-0" />
              <span>Speed drill</span>
            </button>
          </div>
        </div>

        {/* Right: 3 Stamped Ledger Stat Blocks (Reflows cleanly at 320px/390px) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4 shrink-0 w-full lg:w-[410px]">
          {/* Block 1: Solved */}
          <div className="border border-ide-hairline bg-ide-editor p-3 flex flex-col justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-ide-muted">
              Solved
            </span>
            <div className="my-1 flex items-baseline gap-1">
              <span className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-ide-primary">
                {solvedCount}
              </span>
              <span className="text-[11px] font-mono text-ide-muted tabular-nums">
                /{totalCount}
              </span>
            </div>
            <div className="w-full h-1.5 bg-ide-surface overflow-hidden">
              <div
                className="h-full heat-bar"
                style={{ width: `${solvedPct}%` }}
              />
            </div>
          </div>

          {/* Block 2: Streak */}
          <div className="border border-ide-hairline bg-ide-editor p-3 flex flex-col justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-ide-muted">
              Streak
            </span>
            <div className="my-1 flex items-baseline gap-1">
              <span className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-flame-500">
                {streakDays}
              </span>
              <span className="text-[11px] font-mono text-ide-muted">
                {streakDays === 1 ? 'day' : 'days'}
              </span>
            </div>
            <div className="text-[10px] font-mono text-ide-secondary truncate">
              {streakDays > 0 ? 'Active streak' : 'Run a query today'}
            </div>
          </div>

          {/* Block 3: Topics Mastered */}
          <div className="border border-ide-hairline bg-ide-editor p-3 flex flex-col justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-ide-muted">
              Topics Mastered
            </span>
            <div className="my-1 flex items-baseline gap-1">
              <span className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-ide-primary">
                {topicsMastered}
              </span>
              <span className="text-[11px] font-mono text-ide-muted tabular-nums">
                /{totalTopics}
              </span>
            </div>
            <div className="w-full h-1.5 bg-ide-surface overflow-hidden">
              <div
                className="h-full heat-bar"
                style={{ width: `${topicsPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * Accessible Modal Hook: Focus Trap, Escape to Close, and Focus Restoration
 */
export function useModalAccessibility(
  isOpen: boolean,
  onClose: () => void,
  initialFocusRef?: React.RefObject<HTMLElement | null>
): React.RefObject<HTMLDivElement | null> {
  const modalRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const timer = setTimeout(() => {
      if (initialFocusRef?.current) {
        initialFocusRef.current.focus();
        return;
      }
      const container = modalRef.current;
      if (!container) return;
      const focusable = container.querySelectorAll<HTMLElement>(
        'input:not([disabled]), button:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length > 0) {
        focusable[0].focus();
      } else {
        container.focus();
      }
    }, 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }

      if (e.key === 'Tab') {
        const container = modalRef.current;
        if (!container) return;
        const focusable = Array.from(
          container.querySelectorAll<HTMLElement>(
            'input:not([disabled]), button:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
      if (
        previousFocusRef.current &&
        typeof previousFocusRef.current.focus === 'function'
      ) {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  return modalRef;
}

/**
 * Small skeleton fallback for lazy-loaded routes
 */
export const RouteSkeleton: React.FC = () => {
  return (
    <div
      role="status"
      aria-label="Loading view"
      className="flex-1 w-full h-full overflow-hidden bg-ide-canvas p-4 sm:p-6 flex flex-col gap-4 select-none"
    >
      <div className="h-24 w-full border border-ide-hairline bg-ide-surface animate-pulse p-4 flex flex-col justify-between">
        <div className="h-3 w-32 bg-ide-elevated" />
        <div className="h-5 w-64 max-w-full bg-ide-elevated" />
      </div>
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0">
        <div className="lg:col-span-5 border border-ide-hairline bg-ide-surface animate-pulse p-4 space-y-3">
          <div className="h-4 w-40 bg-ide-elevated" />
          <div className="h-3 w-full bg-ide-elevated" />
          <div className="h-3 w-5/6 bg-ide-elevated" />
          <div className="h-32 w-full bg-ide-editor border border-ide-hairline mt-4" />
        </div>
        <div className="lg:col-span-7 border border-ide-hairline bg-ide-editor animate-pulse p-4 flex flex-col justify-between">
          <div className="space-y-2.5">
            <div className="h-4 w-36 bg-ide-surface" />
            <div className="h-28 w-full bg-ide-surface border border-ide-hairline" />
          </div>
          <div className="h-36 w-full bg-ide-surface border border-ide-hairline" />
        </div>
      </div>
    </div>
  );
};

