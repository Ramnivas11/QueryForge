import React from 'react';
import { MockInterviewProfile, InterviewSession } from '../types/sql';
import { mockInterviewProfiles } from '../data/interviews';
import {
  Clock,
  Play,
  X,
  Target,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useModalAccessibility } from './ForgeUI';

interface MockInterviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartProfile: (profile: MockInterviewProfile) => void;
  completedSession: InterviewSession | null;
  onDismissScorecard: () => void;
  onReviewQuestion: (questionId: string) => void;
  isDark?: boolean;
}

export const MockInterviewModal: React.FC<MockInterviewModalProps> = ({
  isOpen,
  onClose,
  onStartProfile,
  completedSession,
  onDismissScorecard,
  onReviewQuestion,
}) => {
  const isModalActive = Boolean(isOpen || completedSession);
  const handleDismiss = completedSession ? onDismissScorecard : onClose;
  const modalRef = useModalAccessibility(isModalActive, handleDismiss);

  if (!isModalActive) return null;

  // If there is a completed session, render the Scorecard
  if (completedSession) {
    const totalQ = completedSession.profile.questionIds.length;
    const passedCount = Object.values(completedSession.answers).filter(
      (a) => a.passed
    ).length;
    const passRate = Math.round((passedCount / totalQ) * 100);
    const isPassing = passRate >= 70;
    const elapsedSeconds =
      completedSession.totalTimeSeconds - completedSession.timeRemainingSeconds;
    const elapsedMinutes = Math.floor(elapsedSeconds / 60);
    const elapsedSecsRemainder = elapsedSeconds % 60;

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70"
        onClick={onDismissScorecard}
      >
        <div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mock Interview Assessment Report"
          onClick={(e) => e.stopPropagation()}
          className="relative flex flex-col w-full max-w-2xl max-h-[90dvh] bg-ide-surface text-ide-primary overflow-hidden stamp"
        >
          {/* Scorecard Header */}
          <div className="px-4 sm:px-5 py-3.5 bg-ide-canvas ledger-rule flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-ide-secondary">
                  Assessment Report
                </span>
                <span aria-hidden="true" className="text-ide-muted">
                  ·
                </span>
                <span className="text-xs font-mono text-flame-500 font-semibold">
                  {completedSession.profile.role}
                </span>
              </div>
              <h2 className="font-display text-base sm:text-lg font-bold tracking-tight text-ide-primary truncate">
                {completedSession.profile.title}
              </h2>
            </div>
            <button
              onClick={onDismissScorecard}
              aria-label="Close assessment report"
              className="min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 p-2 lg:p-1 flex items-center justify-center border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scorecard Summary Metrics */}
          <div
            data-lenis-prevent
            className="p-4 sm:p-5 space-y-5 overflow-y-auto bg-ide-editor flex-1"
          >
            <div
              className={`p-4 border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 stamp ${
                isPassing
                  ? 'border-olive-500 bg-olive-500/10'
                  : 'border-flame-500 bg-flame-500/10'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-mono text-sm font-bold">
                  {isPassing ? (
                    <CheckCircle2 className="w-4 h-4 text-olive-500" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-flame-500" />
                  )}
                  <span
                    className={
                      isPassing ? 'text-olive-500' : 'text-flame-500'
                    }
                  >
                    {isPassing ? 'ROUND PASSED' : 'BENCHMARK NOT MET'}
                  </span>
                </div>
                <p className="text-xs text-ide-secondary">
                  {isPassing
                    ? 'Excellent performance! You answered the required majority of interview questions correctly within the time limit.'
                    : 'Target benchmark is 70% accuracy. Review the failed questions below to sharpen your queries.'}
                </p>
              </div>
              <div className="sm:text-right shrink-0 font-mono">
                <div className="font-display text-3xl font-black tabular-nums text-ide-primary">
                  {passRate}%
                </div>
                <div className="text-[11px] text-ide-secondary">
                  {passedCount}/{totalQ} Solved
                </div>
              </div>
            </div>

            {/* Time Taken & Stats Ribbon */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-center font-mono text-xs">
              <div className="p-3 border border-ide-hairline bg-ide-surface">
                <div className="text-[10px] text-ide-muted uppercase">
                  Time Elapsed
                </div>
                <div className="font-display text-base font-bold mt-1 tabular-nums text-ide-primary">
                  {elapsedMinutes}m {elapsedSecsRemainder}s
                </div>
              </div>
              <div className="p-3 border border-ide-hairline bg-ide-surface">
                <div className="text-[10px] text-ide-muted uppercase">
                  Allocated
                </div>
                <div className="font-display text-base font-bold mt-1 tabular-nums text-ide-primary">
                  {completedSession.profile.timeLimitMinutes}m 00s
                </div>
              </div>
              <div className="p-3 border border-ide-hairline bg-ide-surface">
                <div className="text-[10px] text-ide-muted uppercase">
                  Success Rate
                </div>
                <div className="font-display text-base font-bold mt-1 text-olive-500 tabular-nums">
                  {passRate}%
                </div>
              </div>
            </div>

            {/* Question by Question Review */}
            <div className="space-y-2">
              <div className="text-xs font-mono font-semibold uppercase text-ide-secondary">
                Problem Breakdown
              </div>
              <div className="border border-ide-hairline bg-ide-surface">
                {completedSession.profile.questionIds.map((qId, idx) => {
                  const ans = completedSession.answers[qId];
                  const passed = ans?.passed;

                  return (
                    <div
                      key={qId}
                      className="flex items-center justify-between gap-2 p-2.5 ledger-rule"
                    >
                      <div className="flex items-center gap-2 font-mono text-xs min-w-0">
                        <span
                          className={`ide-dot ${
                            passed ? 'ide-dot-green' : 'ide-dot-rose'
                          }`}
                        />
                        <span className="font-semibold text-ide-primary truncate">
                          Question #{idx + 1}
                        </span>
                        <span className="text-[11px] text-ide-muted">{qId}</span>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span
                          className={`text-xs font-mono font-medium ${
                            passed ? 'text-olive-500' : 'text-crimson-500'
                          }`}
                        >
                          {passed ? 'Passed' : 'Failed'}
                        </span>
                        <button
                          onClick={() => {
                            onDismissScorecard();
                            onReviewQuestion(qId);
                          }}
                          className="min-h-[38px] lg:min-h-0 px-2.5 py-1 text-xs font-mono border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-primary transition-colors cursor-pointer"
                        >
                          Inspect
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="px-4 sm:px-5 py-3 border-t border-ide-hairline bg-ide-surface text-right shrink-0">
            <button
              onClick={onDismissScorecard}
              className="min-h-[44px] lg:min-h-0 btn-forge-primary px-4 py-1.5 text-xs font-mono cursor-pointer"
            >
              Close &amp; Return to Workspace
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Profile Selector View
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Technical SQL Interview Simulator"
        onClick={(e) => e.stopPropagation()}
        className="relative flex flex-col w-full max-w-3xl max-h-[90dvh] bg-ide-surface text-ide-primary overflow-hidden stamp"
      >
        {/* Modal Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-ide-canvas ledger-rule flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Target className="w-5 h-5 text-flame-500 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-bold tracking-tight text-ide-primary truncate">
                Technical SQL Interview Simulator
              </h2>
              <p className="text-xs text-ide-secondary font-sans line-clamp-1">
                Choose a timed technical screen simulating live engineering
                interview rounds
              </p>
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

        {/* Profiles List */}
        <div
          data-lenis-prevent
          className="p-4 sm:p-5 space-y-4 overflow-y-auto bg-ide-editor flex-1"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {mockInterviewProfiles.map((profile) => {
              const levelDot =
                profile.level === 'Junior'
                  ? 'ide-dot-green'
                  : profile.level === 'Mid'
                  ? 'ide-dot-blue'
                  : profile.level === 'Senior'
                  ? 'ide-dot-amber'
                  : 'ide-dot-rose';

              return (
                <div
                  key={profile.id}
                  className="p-3.5 border border-ide-hairline bg-ide-surface hover:border-flame-500/60 flex flex-col justify-between space-y-3 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-1.5">
                        <span className={`ide-dot ${levelDot}`} />
                        <span className="font-semibold text-ide-primary">
                          {profile.level} Round
                        </span>
                      </div>
                      <span className="flex items-center gap-1 text-ide-secondary">
                        <Clock className="w-3.5 h-3.5 text-ide-muted" />
                        <span className="tabular-nums">
                          {profile.timeLimitMinutes} mins
                        </span>
                      </span>
                    </div>

                    <h3 className="font-display text-base font-bold text-ide-primary">
                      {profile.title}
                    </h3>

                    <p className="text-xs text-ide-secondary leading-relaxed font-sans">
                      {profile.description}
                    </p>

                    <div className="text-[11px] text-ide-muted font-mono pt-1">
                      Target: {profile.targetCompanyTypes}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-dashed border-ide-hairline flex items-center justify-between">
                    <span className="text-xs font-mono text-ide-secondary tabular-nums">
                      {profile.questionIds.length} challenges
                    </span>

                    <button
                      onClick={() => onStartProfile(profile)}
                      className="min-h-[44px] lg:min-h-0 btn-forge-primary flex items-center gap-1.5 px-3 py-1.5 lg:py-1 text-xs font-mono cursor-pointer"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Start Round</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
