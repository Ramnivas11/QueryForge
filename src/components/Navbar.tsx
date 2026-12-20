import React, { useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Question,
  InterviewSession,
  SpeedRunSession,
  QueryForgeBackupData,
} from '../types/sql';
import { getSlug } from '../utils/slug';
import {
  ChevronLeft,
  ChevronRight,
  Shuffle,
  Keyboard,
  Moon,
  Sun,
  Menu,
  Columns,
  Code2,
  BookOpen,
  Compass,
  Clock,
  Target,
  Flag,
  Zap,
  Flame,
  Trophy,
  LayoutGrid,
  Search,
  BarChart3,
  Terminal,
  RotateCcw,
  Settings,
  Download,
  Upload,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { OfflineIndicator } from './OfflineIndicator';
import { calculateStreakBonus } from '../utils/speedRunHelper';
import {
  MAX_BACKUP_FILE_BYTES,
  validateAndParseBackupJson,
} from '../utils/srsHelper';
import { AnvilSparkIcon, DifficultyHeat } from './ForgeUI';

export type ViewLayout = 'split' | 'editor' | 'problem';
export type AppNavigationMode =
  | 'problems'
  | 'practice'
  | 'roadmap'
  | 'cheatsheet'
  | 'progress'
  | 'playground';

interface NavbarProps {
  currentQuestion: Question;
  currentIndex: number;
  totalQuestions: number;
  onPrev: () => void;
  onNext: () => void;
  onRandom: () => void;
  onToggleSidebar: () => void;
  isSidebarOpen?: boolean;
  onOpenShortcuts: () => void;
  onOpenCommandPalette?: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  viewLayout: ViewLayout;
  onChangeViewLayout: (layout: ViewLayout) => void;
  activeNavMode: AppNavigationMode;
  onSelectNavMode: (mode: AppNavigationMode) => void;
  onOpenInterviewModal: () => void;
  interviewSession: InterviewSession | null;
  onSelectInterviewQuestionIndex: (idx: number) => void;
  onFinishInterview: () => void;
  onOpenSpeedRunModal: () => void;
  speedRunSession: SpeedRunSession | null;
  onSelectSpeedRunQuestionIndex: (idx: number) => void;
  onFinishSpeedRun: () => void;
  dueReviewCount?: number;
  onReviewNextDue?: () => void;
  onExportBackup?: () => void;
  onImportBackup?: (data: QueryForgeBackupData) => void;
}

export const Navbar: React.FC<NavbarProps> = React.memo(({
  currentQuestion,
  currentIndex,
  totalQuestions,
  onPrev,
  onNext,
  onRandom,
  onToggleSidebar,
  isSidebarOpen = false,
  onOpenShortcuts,
  onOpenCommandPalette,
  isDark,
  onToggleTheme,
  viewLayout,
  onChangeViewLayout,
  activeNavMode,
  onSelectNavMode,
  onOpenInterviewModal,
  interviewSession,
  onSelectInterviewQuestionIndex,
  onFinishInterview,
  onOpenSpeedRunModal,
  speedRunSession,
  onSelectSpeedRunQuestionIndex,
  onFinishSpeedRun,
  dueReviewCount = 0,
  onReviewNextDue,
  onExportBackup,
  onImportBackup,
}) => {
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Under 60s -> brick-red pulsing opacity per Forge HUD spec
  const isInterviewCriticalTime =
    interviewSession && interviewSession.timeRemainingSeconds < 60;

  const isSpeedRunCriticalTime =
    speedRunSession && speedRunSession.timeRemainingSeconds < 60;

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onImportBackup) return;

    if (file.size > MAX_BACKUP_FILE_BYTES) {
      setBackupNotice(
        `Backup file is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum allowed size is 5 MB.`
      );
      setTimeout(() => setBackupNotice(null), 4000);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const res = validateAndParseBackupJson(content);
      if (res.ok) {
        onImportBackup(res.data);
        setBackupNotice('Backup restored!');
      } else {
        setBackupNotice(res.error);
      }
      setTimeout(() => setBackupNotice(null), 3000);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <header className="print:hidden min-h-12 border-b border-ide-hairline bg-ide-surface text-ide-primary flex items-center justify-between gap-1.5 px-2 sm:px-3.5 shrink-0 select-none z-30 transition-colors max-w-full">
      {/* Zone 1: Brand Anvil + Wordmark + Mode Switcher */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-0">
        {!interviewSession?.active && !speedRunSession?.active && (
          <button
            onClick={onToggleSidebar}
            aria-label="Toggle Problem Drawer"
            title="Toggle Problem Drawer (Alt+B)"
            aria-expanded={isSidebarOpen}
            className={`min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 p-2 lg:p-1.5 flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
              isSidebarOpen
                ? 'bg-ide-active border-ide-subtle text-ide-primary'
                : 'border-transparent text-ide-secondary hover:text-ide-primary hover:bg-ide-editor'
            }`}
          >
            <Menu className="w-4 h-4" />
          </button>
        )}

        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            to="/problems"
            onClick={() => {
              onSelectNavMode('problems');
            }}
            className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap group min-h-[44px] lg:min-h-0"
          >
            <div className="w-7 h-7 flex items-center justify-center border border-ide-subtle bg-ide-editor text-ide-primary group-hover:border-flame-500 transition-colors shrink-0">
              <AnvilSparkIcon className="w-4 h-4" />
            </div>
            <div className="flex flex-col leading-none">
              <div className="font-display text-sm sm:text-base tracking-tight">
                <span className="font-bold text-ide-primary">Query</span>
                <span className="italic font-bold text-flame-500">Forge</span>
              </div>
              <span className="text-[9px] font-mono uppercase tracking-widest text-ide-muted hidden sm:inline">
                sqlite · wasm · offline
              </span>
            </div>
          </Link>

          {!interviewSession?.active && !speedRunSession?.active && (
            <nav
              aria-label="Primary Navigation"
              className="hidden md:flex items-center ml-1 border border-ide-hairline bg-ide-canvas p-0.5 text-xs font-mono"
            >
              {(
                [
                  {
                    mode: 'problems',
                    label: 'Problems',
                    icon: LayoutGrid,
                    to: '/problems',
                    end: true,
                  },
                  {
                    mode: 'practice',
                    label: 'Workspace',
                    icon: Code2,
                    to: `/problems/${getSlug(currentQuestion)}`,
                    end: false,
                  },
                  {
                    mode: 'roadmap',
                    label: 'Roadmap',
                    icon: Compass,
                    to: '/roadmap',
                    end: false,
                  },
                  {
                    mode: 'cheatsheet',
                    label: 'Cheatsheet',
                    icon: BookOpen,
                    to: '/cheatsheet',
                    end: false,
                  },
                  {
                    mode: 'progress',
                    label: 'Progress',
                    icon: BarChart3,
                    to: '/progress',
                    end: false,
                  },
                  {
                    mode: 'playground',
                    label: 'Sandbox',
                    icon: Terminal,
                    to: '/playground',
                    end: false,
                  },
                ] as const
              ).map(({ mode, label, icon: Icon, to, end }) => {
                return (
                  <NavLink
                    key={mode}
                    to={to}
                    end={end}
                    onClick={() => onSelectNavMode(mode)}
                    className={({ isActive }) => {
                      const active =
                        mode === 'practice'
                          ? activeNavMode === 'practice'
                          : isActive && activeNavMode === mode;
                      return `min-h-[36px] lg:min-h-0 px-2 xl:px-2.5 py-1 transition-colors flex items-center gap-1.5 cursor-pointer relative ${
                        active
                          ? 'bg-ide-editor text-ide-primary font-semibold ide-tab-active-accent'
                          : 'text-ide-secondary hover:text-ide-primary'
                      }`;
                    }}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </NavLink>
                );
              })}
            </nav>
          )}
        </div>
      </div>

      {/* Zone 2: Contextual Center Bar / Speed Run & Interview HUD */}
      {speedRunSession?.active ? (
        <div className="flex items-center gap-1 sm:gap-2 font-mono text-xs min-w-0">
          <div className="hidden lg:flex items-center gap-1 px-2 py-0.5 bg-flame-500/15 border border-flame-500/40 text-flame-600 dark:text-flame-400 font-bold text-[11px] uppercase tracking-wider shrink-0">
            <Zap className="w-3 h-3" />
            <span>SPEED DRILL</span>
          </div>

          {/* Large Plex Mono Timer (brick-red pulsing opacity under 60s) */}
          <div
            className={`stamp flex items-center gap-1 px-2 py-0.5 bg-ide-editor tabular-nums text-xs sm:text-base font-bold transition-all shrink-0 ${
              isSpeedRunCriticalTime
                ? 'text-crimson-600 dark:text-crimson-400 border-crimson-600 animate-pulse'
                : 'text-ide-primary'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-ide-muted hidden min-[380px]:inline" />
            <span>{formatTimer(speedRunSession.timeRemainingSeconds)}</span>
          </div>

          {/* Stamped Score Badge */}
          <div className="stamp hidden min-[420px]:flex items-center gap-1 px-2 py-0.5 bg-ide-editor shrink-0">
            <Trophy className="w-3.5 h-3.5 text-flame-500" />
            <span className="font-bold text-ide-primary tabular-nums">
              {speedRunSession.score}
            </span>
            <span className="text-[10px] text-ide-muted hidden md:inline">
              PTS
            </span>
          </div>

          {/* Stamped Streak Badge */}
          <div className="stamp hidden sm:flex items-center gap-1 px-2 py-0.5 bg-ide-editor text-ide-primary shrink-0">
            <Flame
              className={`w-3.5 h-3.5 ${
                speedRunSession.streak > 0
                  ? 'text-flame-500 fill-flame-500'
                  : 'text-ide-muted'
              }`}
            />
            <span className="font-bold tabular-nums">
              {speedRunSession.streak > 0 ? `${speedRunSession.streak}x` : '0x'}
            </span>
            {speedRunSession.streak > 1 && (
              <span className="text-[10px] text-flame-600 dark:text-flame-400 hidden lg:inline">
                (+{calculateStreakBonus(speedRunSession.streak)})
              </span>
            )}
          </div>

          {/* Compact mobile question select (<640px) */}
          <select
            aria-label="Select Speed Drill Question"
            value={speedRunSession.currentIndex}
            onChange={(e) =>
              onSelectSpeedRunQuestionIndex(Number(e.target.value))
            }
            className="sm:hidden min-h-[38px] px-1.5 py-0.5 border border-ide-hairline bg-ide-editor text-ide-primary text-xs font-mono"
          >
            {speedRunSession.questionIds.map((qId, idx) => {
              const isPassed = speedRunSession.answers[qId]?.passed;
              return (
                <option key={qId} value={idx}>
                  Q{idx + 1} {isPassed ? '✓' : ''}
                </option>
              );
            })}
          </select>

          {/* Desktop/Tablet Question Buttons */}
          <div className="hidden sm:flex items-center gap-1">
            {speedRunSession.questionIds.map((qId, idx) => {
              const isSelected = idx === speedRunSession.currentIndex;
              const ans = speedRunSession.answers[qId];
              const isPassed = ans?.passed;

              return (
                <button
                  key={qId}
                  onClick={() => onSelectSpeedRunQuestionIndex(idx)}
                  className={`min-h-[36px] lg:min-h-0 flex items-center gap-1 px-2 py-0.5 border text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-flame-500 bg-ide-active text-ide-primary font-bold'
                      : isPassed
                      ? 'border-olive-600/50 bg-olive-500/15 text-olive-700 dark:text-olive-400 font-semibold'
                      : 'border-ide-hairline bg-ide-editor text-ide-secondary hover:text-ide-primary'
                  }`}
                >
                  <span>Q{idx + 1}</span>
                  {isPassed && <span className="ide-dot ide-dot-green ml-0.5" />}
                </button>
              );
            })}
          </div>

          <button
            onClick={onFinishSpeedRun}
            aria-label="Finish Speed Drill"
            className="btn-forge-ink min-h-[38px] lg:min-h-0 flex items-center gap-1 px-2.5 py-1 lg:py-0.5 text-xs cursor-pointer shrink-0"
          >
            <Flag className="w-3 h-3" />
            <span className="hidden min-[380px]:inline">Finish</span>
          </button>
        </div>
      ) : interviewSession?.active ? (
        <div className="flex items-center gap-1.5 sm:gap-2.5 font-mono text-xs min-w-0">
          {/* Large Plex Mono Timer (brick-red pulsing opacity under 60s) */}
          <div
            className={`stamp flex items-center gap-1 px-2 py-0.5 bg-ide-editor tabular-nums text-xs sm:text-base font-bold shrink-0 ${
              isInterviewCriticalTime
                ? 'text-crimson-600 dark:text-crimson-400 border-crimson-600 animate-pulse'
                : 'text-ide-primary'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-ide-muted hidden min-[380px]:inline" />
            <span>{formatTimer(interviewSession.timeRemainingSeconds)}</span>
          </div>

          {/* Compact mobile question select (<640px) */}
          <select
            aria-label="Select Interview Question"
            value={interviewSession.currentIndex}
            onChange={(e) =>
              onSelectInterviewQuestionIndex(Number(e.target.value))
            }
            className="sm:hidden min-h-[38px] px-1.5 py-0.5 border border-ide-hairline bg-ide-editor text-ide-primary text-xs font-mono"
          >
            {interviewSession.profile.questionIds.map((qId, idx) => {
              const isPassed = interviewSession.answers[qId]?.passed;
              return (
                <option key={qId} value={idx}>
                  Q{idx + 1} {isPassed ? '✓' : ''}
                </option>
              );
            })}
          </select>

          <div className="hidden sm:flex items-center gap-1">
            {interviewSession.profile.questionIds.map((qId, idx) => {
              const isSelected = idx === interviewSession.currentIndex;
              const ans = interviewSession.answers[qId];
              const isPassed = ans?.passed;

              return (
                <button
                  key={qId}
                  onClick={() => onSelectInterviewQuestionIndex(idx)}
                  className={`min-h-[36px] lg:min-h-0 flex items-center gap-1 px-2 py-0.5 border text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-flame-500 bg-ide-active text-ide-primary font-bold'
                      : 'border-ide-hairline bg-ide-editor text-ide-secondary hover:text-ide-primary'
                  }`}
                >
                  <span>Q{idx + 1}</span>
                  {isPassed && <span className="ide-dot ide-dot-green ml-0.5" />}
                </button>
              );
            })}
          </div>

          <button
            onClick={onFinishInterview}
            aria-label="Finish Mock Interview"
            className="min-h-[38px] lg:min-h-0 flex items-center gap-1 px-2.5 py-1 lg:py-0.5 border border-crimson-700 bg-crimson-600 hover:bg-crimson-500 text-paper font-semibold transition-colors cursor-pointer shrink-0"
          >
            <Flag className="w-3 h-3" />
            <span className="hidden min-[380px]:inline">Finish</span>
          </button>
        </div>
      ) : activeNavMode === 'practice' ? (
        <div className="hidden xl:flex items-center justify-center gap-0.5 sm:gap-1 min-w-0 flex-1 overflow-hidden">
          <button
            onClick={onPrev}
            disabled={currentIndex <= 0}
            aria-label="Previous question"
            title="Previous question (Alt + Left)"
            className={`flex p-1 items-center justify-center transition-colors cursor-pointer shrink-0 ${
              currentIndex <= 0
                ? 'opacity-30 cursor-not-allowed'
                : 'text-ide-secondary hover:text-ide-primary hover:bg-ide-editor'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={onToggleSidebar}
            title="Browse Problem Drawer (Alt+B)"
            aria-expanded={isSidebarOpen}
            className={`flex items-center gap-1.5 px-2 py-1 border text-xs font-mono transition-colors min-w-0 max-w-[140px] 2xl:max-w-sm truncate cursor-pointer ${
              isSidebarOpen
                ? 'bg-ide-active border-flame-500 text-ide-primary'
                : 'bg-ide-editor border-ide-hairline text-ide-primary hover:border-ide-subtle'
            }`}
          >
            <span className="text-ide-muted shrink-0 tabular-nums">
              {currentIndex + 1}/{totalQuestions}
            </span>
            <span aria-hidden="true" className="text-ide-muted hidden 2xl:inline">
              ·
            </span>
            <span className="hidden 2xl:inline-flex shrink-0">
              <DifficultyHeat difficulty={currentQuestion.difficulty} compact />
            </span>
            <span aria-hidden="true" className="text-ide-muted hidden 2xl:inline">
              ·
            </span>
            <span className="hidden 2xl:inline font-semibold truncate text-ide-primary">
              {currentQuestion.title}
            </span>
          </button>

          <button
            onClick={onNext}
            disabled={currentIndex >= totalQuestions - 1}
            aria-label="Next question"
            title="Next question (Alt + Right)"
            className={`flex p-1 items-center justify-center transition-colors cursor-pointer shrink-0 ${
              currentIndex >= totalQuestions - 1
                ? 'opacity-30 cursor-not-allowed'
                : 'text-ide-secondary hover:text-ide-primary hover:bg-ide-editor'
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={onRandom}
            aria-label="Random Problem"
            title="Random Problem"
            className="flex items-center gap-1 px-1.5 py-1 text-xs font-mono text-ide-secondary hover:text-ide-primary hover:bg-ide-editor transition-colors cursor-pointer shrink-0"
          >
            <Shuffle className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : activeNavMode === 'problems' ? (
        <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-ide-secondary truncate">
          <span className="ide-dot ide-dot-amber" />
          <span className="text-ide-primary font-semibold">Problem Catalog</span>
          <span className="text-ide-muted hidden md:inline">·</span>
          <span className="text-ide-muted hidden md:inline tabular-nums">
            {totalQuestions} SQL Challenges
          </span>
        </div>
      ) : activeNavMode === 'progress' ? (
        <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-ide-secondary truncate">
          <span className="ide-dot ide-dot-green" />
          <span className="text-ide-primary font-semibold">
            Progress &amp; Spaced Repetition
          </span>
        </div>
      ) : activeNavMode === 'playground' ? (
        <div className="hidden lg:flex items-center gap-2 text-xs font-mono text-ide-secondary truncate">
          <span className="ide-dot ide-dot-amber" />
          <span className="text-ide-primary font-semibold">
            SQL Sandbox
          </span>
        </div>
      ) : activeNavMode === 'cheatsheet' ? (
        <div className="hidden lg:flex items-center gap-2 text-xs font-mono text-ide-secondary truncate">
          <span className="ide-dot ide-dot-amber" />
          <span className="text-ide-primary font-semibold">
            DBMS &amp; SQL Cheatsheet
          </span>
        </div>
      ) : (
        <div className="hidden lg:flex items-center gap-2 text-xs font-mono text-ide-secondary truncate">
          <span className="ide-dot ide-dot-blue" />
          <span className="text-ide-primary font-semibold">
            Curriculum Roadmap
          </span>
        </div>
      )}

      {/* Zone 3: Command Palette Trigger, Review Due, Drills & Utility Controls */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        {/* Spaced Repetition Review Due Button (Desktop >=1024px inline, <1024px in overflow menu) */}
        {!interviewSession?.active &&
          !speedRunSession?.active &&
          onReviewNextDue && (
            <button
              onClick={onReviewNextDue}
              disabled={dueReviewCount === 0}
              title={
                dueReviewCount > 0
                  ? `Open next spaced repetition review (${dueReviewCount} due)`
                  : 'No spaced repetition reviews due right now'
              }
              className={`hidden lg:flex items-center gap-1.5 px-2 py-1 text-xs font-mono border transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                dueReviewCount > 0
                  ? 'border-flame-500/60 bg-flame-500/15 text-flame-700 dark:text-flame-300 hover:bg-flame-500/25 font-semibold'
                  : 'border-ide-hairline bg-ide-editor text-ide-muted'
              }`}
            >
              <RotateCcw className="w-3 h-3" />
              <span className="tabular-nums">
                <span className="hidden 2xl:inline">Review due</span>
                <span className="2xl:hidden">Due</span> ({dueReviewCount})
              </span>
            </button>
          )}

        {/* Command Palette Trigger */}
        {onOpenCommandPalette && (
          <button
            onClick={onOpenCommandPalette}
            aria-label="Open Command Palette"
            title="Open Command Palette (Ctrl+K / ⌘K)"
            className="min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 flex items-center justify-center gap-1.5 px-2.5 lg:px-2 py-1 border border-ide-hairline bg-ide-editor text-ide-secondary hover:text-ide-primary hover:border-ide-subtle text-xs font-mono transition-colors cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden xl:inline text-[11px]">Search</span>
            <kbd className="hidden sm:inline px-1 py-0.2 text-[10px] border border-ide-hairline bg-ide-surface text-ide-secondary">
              ⌘K
            </kbd>
          </button>
        )}

        {/* Speed Run Launcher (Desktop >=1024px inline, <1024px in overflow menu) */}
        {!interviewSession?.active && !speedRunSession?.active && (
          <button
            onClick={onOpenSpeedRunModal}
            className="hidden lg:flex items-center gap-1.5 px-2 py-1 text-xs font-mono border border-ide-hairline bg-ide-editor text-ide-primary hover:border-flame-500 transition-colors cursor-pointer"
            title="Start 10-Minute Rapid-Fire Speed Drill"
          >
            <Zap className="w-3 h-3 text-flame-500" />
            <span>Drill</span>
          </button>
        )}

        {!interviewSession?.active && !speedRunSession?.active && (
          <button
            onClick={onOpenInterviewModal}
            className="hidden lg:flex items-center gap-1.5 px-2 py-1 text-xs font-mono border border-ide-hairline bg-ide-editor text-ide-primary hover:border-ide-subtle transition-colors cursor-pointer"
            title="Start Role-Based Mock Interview"
          >
            <Target className="w-3 h-3 text-ide-secondary" />
            <span className="hidden xl:inline">Interview</span>
          </button>
        )}

        {/* Desktop Layout Segmented Switcher */}
        {!interviewSession?.active &&
          !speedRunSession?.active &&
          activeNavMode === 'practice' && (
            <div className="hidden lg:flex items-center p-0.5 border border-ide-hairline bg-ide-canvas">
              <button
                onClick={() => onChangeViewLayout('problem')}
                aria-label="Focus Problem Description"
                title="Focus Problem Description"
                className={`p-1 text-xs transition-colors cursor-pointer ${
                  viewLayout === 'problem'
                    ? 'bg-ide-active text-ide-primary'
                    : 'text-ide-muted hover:text-ide-primary'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onChangeViewLayout('split')}
                aria-label="Split Workspace View"
                title="Split Workspace View"
                className={`p-1 text-xs transition-colors cursor-pointer ${
                  viewLayout === 'split'
                    ? 'bg-ide-active text-ide-primary'
                    : 'text-ide-muted hover:text-ide-primary'
                }`}
              >
                <Columns className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onChangeViewLayout('editor')}
                aria-label="Focus SQL Editor & Output"
                title="Focus SQL Editor & Output"
                className={`p-1 text-xs transition-colors cursor-pointer ${
                  viewLayout === 'editor'
                    ? 'bg-ide-active text-ide-primary'
                    : 'text-ide-muted hover:text-ide-primary'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

        <OfflineIndicator />
        <PWAInstallButton isDark={isDark} />

        {/* Secondary Actions & Settings Overflow Menu */}
        <div className="relative">
          <button
            onClick={() => setShowSettingsMenu((prev) => !prev)}
            title="More Actions & Progress Backup"
            aria-label="More Actions & Progress Backup"
            aria-expanded={showSettingsMenu}
            className="min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 p-2 lg:p-1.5 flex items-center justify-center text-ide-secondary hover:text-ide-primary hover:bg-ide-editor transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
          </button>

          {showSettingsMenu && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowSettingsMenu(false)}
                aria-hidden="true"
              />
              <div className="stamp absolute right-0 mt-1.5 w-[min(17rem,calc(100vw-1rem))] bg-ide-elevated text-ide-primary p-2 z-50 font-mono text-xs space-y-1">
                {!interviewSession?.active && !speedRunSession?.active && (
                  <div className="lg:hidden space-y-1 pb-2 mb-1 border-b ledger-rule">
                    <div className="px-2 py-1 text-[10px] uppercase tracking-wider text-ide-muted">
                      Session &amp; Drills
                    </div>
                    {onReviewNextDue && (
                      <button
                        onClick={() => {
                          onReviewNextDue();
                          setShowSettingsMenu(false);
                        }}
                        disabled={dueReviewCount === 0}
                        className="w-full min-h-[44px] flex items-center justify-between px-2.5 py-2 text-left hover:bg-ide-active transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        <span className="flex items-center gap-2">
                          <RotateCcw className="w-3.5 h-3.5 text-flame-500" />
                          <span>Review Due</span>
                        </span>
                        <span className="tabular-nums font-bold">
                          ({dueReviewCount})
                        </span>
                      </button>
                    )}
                    <button
                      onClick={() => {
                        onOpenSpeedRunModal();
                        setShowSettingsMenu(false);
                      }}
                      className="w-full min-h-[44px] flex items-center gap-2 px-2.5 py-2 text-left hover:bg-ide-active transition-colors cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5 text-flame-500" />
                      <span>Start 10m Speed Drill</span>
                    </button>
                    <button
                      onClick={() => {
                        onOpenInterviewModal();
                        setShowSettingsMenu(false);
                      }}
                      className="w-full min-h-[44px] flex items-center gap-2 px-2.5 py-2 text-left hover:bg-ide-active transition-colors cursor-pointer"
                    >
                      <Target className="w-3.5 h-3.5 text-ide-secondary" />
                      <span>Role Mock Interview</span>
                    </button>
                    <button
                      onClick={() => {
                        onRandom();
                        setShowSettingsMenu(false);
                      }}
                      className="w-full min-h-[44px] flex items-center gap-2 px-2.5 py-2 text-left hover:bg-ide-active transition-colors cursor-pointer"
                    >
                      <Shuffle className="w-3.5 h-3.5 text-ide-secondary" />
                      <span>Random SQL Problem</span>
                    </button>
                    <button
                      onClick={() => {
                        onOpenShortcuts();
                        setShowSettingsMenu(false);
                      }}
                      className="w-full min-h-[44px] flex items-center gap-2 px-2.5 py-2 text-left hover:bg-ide-active transition-colors cursor-pointer"
                    >
                      <Keyboard className="w-3.5 h-3.5 text-ide-secondary" />
                      <span>Keyboard Shortcuts</span>
                    </button>
                  </div>
                )}

                {onExportBackup && onImportBackup && (
                  <>
                    <div className="px-2 py-1 text-[10px] uppercase tracking-wider text-ide-muted border-b ledger-rule">
                      Progress Backup (v1 JSON)
                    </div>
                    <button
                      onClick={() => {
                        onExportBackup();
                        setShowSettingsMenu(false);
                      }}
                      className="w-full min-h-[44px] lg:min-h-0 flex items-center gap-2 px-2.5 py-2 lg:py-1.5 text-left hover:bg-ide-active transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-olive-600 dark:text-olive-400" />
                      <span>Export Progress JSON</span>
                    </button>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full min-h-[44px] lg:min-h-0 flex items-center gap-2 px-2.5 py-2 lg:py-1.5 text-left hover:bg-ide-active transition-colors cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5 text-steel-600 dark:text-steel-400" />
                      <span>Import Progress JSON</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/json,.json"
                      onChange={handleFileImport}
                      className="hidden"
                    />
                    {backupNotice && (
                      <div className="px-2 py-1 text-[10px] text-flame-600 dark:text-flame-400">
                        {backupNotice}
                      </div>
                    )}
                  </>
                )}
              </div>
            </>
          )}
        </div>

        <button
          onClick={onOpenShortcuts}
          aria-label="Keyboard Shortcuts"
          title="Keyboard Shortcuts"
          className="hidden lg:flex p-1.5 text-ide-secondary hover:text-ide-primary hover:bg-ide-editor transition-colors cursor-pointer"
        >
          <Keyboard className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onToggleTheme}
          aria-label={
            isDark ? 'Switch to Paper (Light) Mode' : 'Switch to Ink (Dark) Mode'
          }
          title={
            isDark ? 'Switch to Paper (Light) Mode' : 'Switch to Ink (Dark) Mode'
          }
          className="min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 p-2 lg:p-1.5 flex items-center justify-center text-ide-secondary hover:text-ide-primary hover:bg-ide-editor transition-colors cursor-pointer"
        >
          {isDark ? (
            <Sun className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
          ) : (
            <Moon className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
          )}
        </button>
      </div>
    </header>
  );
});

