import React, { useEffect, useState } from 'react';
import {
  Zap,
  Flame,
  Clock,
  Trophy,
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  X,
  Target,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { SpeedRunSession, SpeedRunHighScore } from '../types/sql';
import { allQuestions } from '../data/questions';
import {
  getSpeedRunHighScore,
  calculateGrade,
  getGradeDescription,
} from '../utils/speedRunHelper';
import { useModalAccessibility } from './ForgeUI';

interface SpeedRunModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartDrill: () => void;
  completedSession: SpeedRunSession | null;
  onDismissScorecard: () => void;
  onReviewQuestion: (questionId: string) => void;
  isDark?: boolean;
}

export const SpeedRunModal: React.FC<SpeedRunModalProps> = ({
  isOpen,
  onClose,
  onStartDrill,
  completedSession,
  onDismissScorecard,
  onReviewQuestion,
}) => {
  const [highScore, setHighScore] = useState<SpeedRunHighScore | null>(null);
  const isModalActive = Boolean(isOpen || completedSession);
  const handleDismiss = completedSession ? onDismissScorecard : onClose;

  const modalRef = useModalAccessibility(isModalActive, handleDismiss);

  useEffect(() => {
    if (isOpen || completedSession) {
      setHighScore(getSpeedRunHighScore());
    }
  }, [isOpen, completedSession]);

  if (!isModalActive) return null;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // 1. Post-Drill Scorecard View
  if (completedSession) {
    const totalQ = completedSession.questionIds.length;
    const solvedAnswers = Object.values(completedSession.answers).filter(
      (a) => a.passed
    );
    const solvedCount = solvedAnswers.length;
    const elapsedSeconds =
      completedSession.totalTimeSeconds - completedSession.timeRemainingSeconds;
    const grade = calculateGrade(completedSession.score, solvedCount);
    const gradeMeta = getGradeDescription(grade);
    const isNewBest = highScore && completedSession.score >= highScore.score;

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70"
        onClick={onDismissScorecard}
      >
        <div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-label="Speed Run Drill Scorecard"
          onClick={(e) => e.stopPropagation()}
          className="relative flex flex-col w-full max-w-2xl max-h-[92dvh] bg-ide-surface text-ide-primary overflow-hidden stamp"
        >
          {/* Header */}
          <div className="px-4 sm:px-5 py-3 bg-ide-canvas ledger-rule flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 bg-flame-500/20 border border-flame-500/50 text-flame-500 flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4 fill-flame-500 text-flame-500" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-flame-500">
                    Speed Run Complete
                  </span>
                  <span aria-hidden="true" className="text-ide-muted hidden sm:inline">
                    ·
                  </span>
                  <span className="text-[11px] font-mono text-ide-secondary hidden sm:inline">
                    10-Min Rapid-Fire
                  </span>
                </div>
                <h2 className="font-display text-base sm:text-lg font-bold tracking-tight text-ide-primary truncate">
                  Drill Performance Scorecard
                </h2>
              </div>
            </div>
            <button
              onClick={onDismissScorecard}
              aria-label="Close scorecard"
              className="min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 p-2 lg:p-1 flex items-center justify-center border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div
            data-lenis-prevent
            className="p-4 sm:p-5 space-y-4 overflow-y-auto bg-ide-editor flex-1"
          >
            {/* New High Score Banner */}
            {isNewBest && (
              <div className="p-2.5 border-2 border-flame-500 bg-flame-500/10 flex items-center justify-between text-xs font-mono text-flame-500 stamp">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-flame-500 shrink-0" />
                  <span className="font-bold">NEW PERSONAL RECORD!</span>
                  <span className="text-ide-secondary hidden sm:inline">
                    You achieved your highest speed drill score yet.
                  </span>
                </div>
                <Trophy className="w-4 h-4 text-flame-500 shrink-0" />
              </div>
            )}

            {/* Performance Grade & Primary Score Hero */}
            <div className="p-4 border border-ide-hairline bg-ide-surface flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1.5 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <span
                    className={`px-2 py-0.5 text-xs font-mono font-bold border ${gradeMeta.color}`}
                  >
                    {grade}
                  </span>
                  <span className="font-display text-base font-bold text-ide-primary">
                    {gradeMeta.title}
                  </span>
                </div>
                <p className="text-xs text-ide-secondary max-w-md">
                  {gradeMeta.desc}
                </p>
              </div>

              {/* Big Score Counter */}
              <div className="text-center sm:text-right shrink-0 font-mono px-4 py-2 bg-ide-canvas stamp">
                <div className="font-display text-3xl font-black text-flame-500 tabular-nums tracking-tight">
                  {completedSession.score}
                </div>
                <div className="text-[10px] text-ide-muted uppercase tracking-wider font-semibold">
                  Total Points
                </div>
              </div>
            </div>

            {/* Metrics Ribbon */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs">
              <div className="p-2.5 border border-ide-hairline bg-ide-surface text-center">
                <div className="text-[10px] text-ide-muted uppercase font-semibold">
                  Queries Solved
                </div>
                <div className="font-display text-lg font-bold mt-1 text-olive-500 tabular-nums">
                  {solvedCount} / {totalQ}
                </div>
              </div>
              <div className="p-2.5 border border-ide-hairline bg-ide-surface text-center">
                <div className="text-[10px] text-ide-muted uppercase font-semibold">
                  Time Elapsed
                </div>
                <div className="font-display text-lg font-bold mt-1 text-ide-primary tabular-nums">
                  {formatTime(elapsedSeconds)}
                </div>
              </div>
              <div className="p-2.5 border border-ide-hairline bg-ide-surface text-center">
                <div className="text-[10px] text-ide-muted uppercase font-semibold">
                  Max Streak
                </div>
                <div className="font-display text-lg font-bold mt-1 text-flame-500 tabular-nums flex items-center justify-center gap-1">
                  <Flame className="w-3.5 h-3.5 fill-flame-500" />
                  <span>{completedSession.maxStreak}x</span>
                </div>
              </div>
              <div className="p-2.5 border border-ide-hairline bg-ide-surface text-center">
                <div className="text-[10px] text-ide-muted uppercase font-semibold">
                  Time Remaining
                </div>
                <div className="font-display text-lg font-bold mt-1 text-steel-500 tabular-nums">
                  {formatTime(completedSession.timeRemainingSeconds)}
                </div>
              </div>
            </div>

            {/* Question Breakdown Table */}
            <div className="space-y-2">
              <div className="text-xs font-mono font-semibold text-ide-secondary uppercase tracking-wider flex items-center justify-between">
                <span>Query Drill Breakdown</span>
                <span className="text-[11px] text-ide-muted hidden sm:inline">
                  Click to inspect in workspace
                </span>
              </div>
              <div className="border border-ide-hairline bg-ide-surface overflow-hidden">
                {completedSession.questionIds.map((qId, idx) => {
                  const q = allQuestions.find((item) => item.id === qId);
                  const ans = completedSession.answers[qId];
                  const isPassed = ans?.passed;

                  return (
                    <div
                      key={qId}
                      className="p-2.5 flex items-center justify-between gap-2 sm:gap-3 text-xs font-mono transition-colors ledger-rule hover:bg-ide-elevated"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-6 h-6 flex items-center justify-center text-xs font-bold shrink-0 border ${
                            isPassed
                              ? 'bg-olive-500/15 text-olive-500 border-olive-500/40'
                              : 'bg-crimson-500/15 text-crimson-500 border-crimson-500/40'
                          }`}
                        >
                          {isPassed ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-ide-primary truncate">
                              Q{idx + 1}: {q?.title || qId}
                            </span>
                            <span className="text-[10px] text-ide-muted uppercase hidden sm:inline">
                              {q?.databaseId}
                            </span>
                          </div>
                          <div className="text-[11px] text-ide-secondary flex items-center gap-3 mt-0.5">
                            <span>Attempts: {ans?.attempts || 0}</span>
                            {ans?.timeSpentSeconds !== undefined && (
                              <span>Time: {ans.timeSpentSeconds}s</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                        <div className="text-right">
                          <div
                            className={`font-bold tabular-nums ${
                              isPassed ? 'text-flame-500' : 'text-ide-muted'
                            }`}
                          >
                            +{ans?.scoreEarned || 0} pts
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            onReviewQuestion(qId);
                            onDismissScorecard();
                          }}
                          className="min-h-[38px] lg:min-h-0 px-2.5 py-1 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-primary text-[11px] font-medium transition-colors cursor-pointer"
                        >
                          Review
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="px-4 sm:px-5 py-3 border-t border-ide-hairline bg-ide-surface flex flex-wrap items-center justify-between gap-2 shrink-0">
            <button
              onClick={onDismissScorecard}
              className="min-h-[44px] lg:min-h-0 px-3 py-1.5 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-primary text-xs font-mono font-medium transition-colors cursor-pointer"
            >
              Back to Practice
            </button>
            <button
              onClick={() => {
                onDismissScorecard();
                onStartDrill();
              }}
              className="min-h-[44px] lg:min-h-0 btn-forge-primary px-4 py-1.5 text-xs font-mono flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Start New Drill</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Pre-Drill Launch Modal View
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Speed Run Timed Drill Mode"
        onClick={(e) => e.stopPropagation()}
        className="relative flex flex-col w-full max-w-xl max-h-[92dvh] bg-ide-surface text-ide-primary overflow-hidden stamp"
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-ide-canvas ledger-rule flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 bg-flame-500/20 border border-flame-500/50 text-flame-500 flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4 fill-flame-500 text-flame-500" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-flame-500">
                Rapid-Fire Challenge
              </div>
              <h2 className="font-display text-base sm:text-lg font-bold tracking-tight text-ide-primary truncate">
                Speed Run / Timed Drill Mode
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 p-2 lg:p-1 flex items-center justify-center border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div
          data-lenis-prevent
          className="p-4 sm:p-5 space-y-4 overflow-y-auto bg-ide-editor flex-1"
        >
          {/* Challenge Description Card */}
          <div className="p-4 border border-ide-hairline bg-ide-surface space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-mono font-bold text-ide-primary flex items-center gap-1.5">
                <Target className="w-4 h-4 text-flame-500" />
                <span>The 10-Minute Challenge</span>
              </div>
              <div className="flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono font-bold text-flame-500 bg-flame-500/10 border border-flame-500/30">
                <Clock className="w-3 h-3" />
                <span>10:00 Countdown</span>
              </div>
            </div>
            <p className="text-xs text-ide-secondary leading-relaxed font-sans">
              Sharpen your SQL muscle memory with a rapid-fire drill. You will
              be served <strong className="text-ide-primary">5 easy queries</strong> across
              diverse production schemas. Solve them correctly as fast as
              possible to maximize your score and maintain a multiplier streak!
            </p>
          </div>

          {/* Scoring Rules Breakdown */}
          <div className="space-y-2">
            <div className="text-xs font-mono font-semibold text-ide-secondary uppercase tracking-wider">
              Scoring &amp; Streak Mechanics
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-3 border border-ide-hairline bg-ide-surface space-y-1">
                <div className="text-olive-500 font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Base Score: +200 pts</span>
                </div>
                <div className="text-[11px] text-ide-secondary font-sans">
                  Awarded instantly for every correctly validated SQL query.
                </div>
              </div>

              <div className="p-3 border border-ide-hairline bg-ide-surface space-y-1">
                <div className="text-steel-500 font-bold flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Speed Bonus: Up to +150 pts</span>
                </div>
                <div className="text-[11px] text-ide-secondary font-sans">
                  Scales directly with how much time remains on the 10-minute
                  clock.
                </div>
              </div>

              <div className="p-3 border border-ide-hairline bg-ide-surface space-y-1">
                <div className="text-flame-500 font-bold flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 fill-flame-500" />
                  <span>Streak Multiplier</span>
                </div>
                <div className="text-[11px] text-ide-secondary font-sans">
                  Consecutive solves grant bonus multipliers (+50, +100, +175,
                  up to +250 pts).
                </div>
              </div>

              <div className="p-3 border border-ide-hairline bg-ide-surface space-y-1">
                <div className="text-crimson-500 font-bold flex items-center gap-1.5">
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Penalty: -25 pts &amp; Reset</span>
                </div>
                <div className="text-[11px] text-ide-secondary font-sans">
                  Syntax errors or wrong outputs deduct 25 pts and break your
                  streak.
                </div>
              </div>
            </div>
          </div>

          {/* Personal Best Record */}
          {highScore ? (
            <div className="p-3 border border-flame-500/40 bg-flame-500/10 flex items-center justify-between font-mono text-xs">
              <div className="flex items-center gap-2.5">
                <Trophy className="w-4 h-4 text-flame-500" />
                <div>
                  <div className="text-[11px] text-ide-secondary">
                    Personal Best
                  </div>
                  <div className="text-sm font-bold text-flame-500 tabular-nums">
                    {highScore.score} pts · {highScore.grade}
                  </div>
                </div>
              </div>
              <div className="text-right text-[11px] text-ide-secondary">
                <div>
                  {highScore.solvedCount}/{highScore.totalQuestions} Solved
                </div>
                <div>Streak: {highScore.maxStreak}x</div>
              </div>
            </div>
          ) : (
            <div className="p-3 border border-ide-hairline bg-ide-surface text-center text-xs font-mono text-ide-muted">
              No drills recorded yet. Complete your first speed run to set a
              benchmark!
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-5 py-3 border-t border-ide-hairline bg-ide-surface flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button
            onClick={onClose}
            className="min-h-[44px] lg:min-h-0 px-3 py-1.5 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-primary text-xs font-mono font-medium transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={onStartDrill}
            className="min-h-[44px] lg:min-h-0 btn-forge-primary px-5 py-2 text-xs font-mono flex items-center gap-2 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Launch 10-Min Speed Drill</span>
          </button>
        </div>
      </div>
    </div>
  );
};
