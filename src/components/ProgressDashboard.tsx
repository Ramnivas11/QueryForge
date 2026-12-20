import React, { useMemo, useRef, useState } from 'react';
import {
  AttemptsMap,
  Question,
  QuestionCatalogEntry,
  QueryForgeBackupData,
  SrsScheduleMap,
  Topic,
} from '../types/sql';
import {
  MAX_BACKUP_FILE_BYTES,
  validateAndParseBackupJson,
  getDueReviewQuestionIds,
} from '../utils/srsHelper';
import { useQuestionSearchIndex } from '../hooks/useQuestionSearchIndex';
import { getQuestionSearchText } from '../utils/questionSearch';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Upload,
  AlertTriangle,
  Flame,
  ArrowRight,
  RotateCcw,
  Target,
  Layers,
  Check,
  Search,
  Play,
} from 'lucide-react';

interface ProgressDashboardProps {
  questions: (QuestionCatalogEntry | Question)[];
  solvedIds: Set<string>;
  attemptsMap: AttemptsMap;
  srsSchedule: SrsScheduleMap;
  isDark?: boolean;
  onSelectQuestionById: (id: string) => void;
  onReviewNextDue: () => void;
  onExportBackup: () => void;
  onImportBackup: (data: QueryForgeBackupData) => void;
}

interface TopicStat {
  topic: Topic;
  totalQuestions: number;
  solvedCount: number;
  completionPct: number;
  totalAttempts: number;
  totalPassedAttempts: number;
  accuracyPct: number | null;
  avgAttemptsPerQuestion: number | null;
  avgSolveSeconds: number | null;
  unsolvedQuestions: (QuestionCatalogEntry | Question)[];
}

function formatSeconds(sec: number | null | undefined): string {
  if (sec === null || sec === undefined || !Number.isFinite(sec) || sec <= 0) {
    return '—';
  }
  if (sec < 60) return `${Math.round(sec)}s`;
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const ProgressDashboard: React.FC<ProgressDashboardProps> = React.memo(({
  questions,
  solvedIds,
  attemptsMap,
  srsSchedule,
  onSelectQuestionById,
  onReviewNextDue,
  onExportBackup,
  onImportBackup,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importFeedback, setImportFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [attemptSearch, setAttemptSearch] = useState('');
  const questionSearchDescriptions = useQuestionSearchIndex(attemptSearch.trim().length > 0);

  const dueQuestionIds = useMemo(
    () => getDueReviewQuestionIds(srsSchedule),
    [srsSchedule]
  );

  // Compute per-topic statistics
  const topicStats = useMemo<TopicStat[]>(() => {
    const map = new Map<
      Topic,
      {
        questions: (QuestionCatalogEntry | Question)[];
        solvedCount: number;
        totalAttempts: number;
        totalPassedAttempts: number;
        attemptedQuestionsCount: number;
        solveSecondsSum: number;
        solveSecondsCount: number;
        unsolvedQuestions: (QuestionCatalogEntry | Question)[];
      }
    >();

    for (const q of questions) {
      let entry = map.get(q.topic);
      if (!entry) {
        entry = {
          questions: [],
          solvedCount: 0,
          totalAttempts: 0,
          totalPassedAttempts: 0,
          attemptedQuestionsCount: 0,
          solveSecondsSum: 0,
          solveSecondsCount: 0,
          unsolvedQuestions: [],
        };
        map.set(q.topic, entry);
      }

      entry.questions.push(q);
      const isSolved = solvedIds.has(q.id);
      if (isSolved) {
        entry.solvedCount++;
      } else {
        entry.unsolvedQuestions.push(q);
      }

      const rec = attemptsMap[q.id];
      if (rec && rec.attempts > 0) {
        entry.attemptedQuestionsCount++;
        entry.totalAttempts += rec.attempts;
        const solvesForQ = rec.solveCount ?? (isSolved ? 1 : 0);
        entry.totalPassedAttempts += solvesForQ;

        if (rec.bestSeconds !== undefined && rec.bestSeconds > 0) {
          entry.solveSecondsSum += rec.bestSeconds;
          entry.solveSecondsCount++;
        }
      }
    }

    const result: TopicStat[] = [];
    for (const [topic, data] of map.entries()) {
      const totalQ = data.questions.length;
      const completionPct =
        totalQ > 0 ? Math.round((data.solvedCount / totalQ) * 100) : 0;
      const accuracyPct =
        data.totalAttempts > 0
          ? Math.min(
              100,
              Math.round((data.totalPassedAttempts / data.totalAttempts) * 100)
            )
          : null;
      const avgAttemptsPerQuestion =
        data.attemptedQuestionsCount > 0
          ? Math.round(
              (data.totalAttempts / data.attemptedQuestionsCount) * 10
            ) / 10
          : null;
      const avgSolveSeconds =
        data.solveSecondsCount > 0
          ? Math.round(data.solveSecondsSum / data.solveSecondsCount)
          : null;

      result.push({
        topic,
        totalQuestions: totalQ,
        solvedCount: data.solvedCount,
        completionPct,
        totalAttempts: data.totalAttempts,
        totalPassedAttempts: data.totalPassedAttempts,
        accuracyPct,
        avgAttemptsPerQuestion,
        avgSolveSeconds,
        unsolvedQuestions: data.unsolvedQuestions,
      });
    }

    return result.sort((a, b) => b.completionPct - a.completionPct);
  }, [questions, solvedIds, attemptsMap]);

  // Weakest topics: topics with unsolved questions ranked by lowest completionPct & lowest accuracyPct
  const weakestTopics = useMemo<TopicStat[]>(() => {
    return [...topicStats]
      .filter((t) => t.unsolvedQuestions.length > 0)
      .sort((a, b) => {
        const accA = a.accuracyPct ?? a.completionPct;
        const accB = b.accuracyPct ?? b.completionPct;
        if (accA !== accB) return accA - accB;
        return a.completionPct - b.completionPct;
      })
      .slice(0, 5);
  }, [topicStats]);

  // Global telemetry aggregates
  const globalStats = useMemo(() => {
    let totalAttempts = 0;
    let totalSolves = 0;
    let solveTimeSum = 0;
    let solveTimeCount = 0;

    for (const rec of Object.values(attemptsMap)) {
      if (!rec) continue;
      totalAttempts += rec.attempts || 0;
      totalSolves += rec.solveCount ?? (rec.solvedAt ? 1 : 0);
      if (rec.bestSeconds !== undefined && rec.bestSeconds > 0) {
        solveTimeSum += rec.bestSeconds;
        solveTimeCount++;
      }
    }

    const overallAccuracy =
      totalAttempts > 0
        ? Math.min(100, Math.round((totalSolves / totalAttempts) * 100))
        : 0;
    const avgSolveSeconds =
      solveTimeCount > 0 ? Math.round(solveTimeSum / solveTimeCount) : null;

    return {
      totalAttempts,
      overallAccuracy,
      avgSolveSeconds,
    };
  }, [attemptsMap]);

  // 12-Week (84-day) Streak Calendar
  const calendarData = useMemo(() => {
    const countsByDate = new Map<string, number>();

    for (const rec of Object.values(attemptsMap)) {
      if (!rec) continue;
      if (rec.history && rec.history.length > 0) {
        for (const h of rec.history) {
          if (h.timestamp) {
            const d = new Date(h.timestamp);
            if (!Number.isNaN(d.getTime())) {
              const key = toLocalDateKey(d);
              countsByDate.set(key, (countsByDate.get(key) || 0) + 1);
            }
          }
        }
      } else if (rec.solvedAt) {
        const d = new Date(rec.solvedAt);
        if (!Number.isNaN(d.getTime())) {
          const key = toLocalDateKey(d);
          countsByDate.set(key, (countsByDate.get(key) || 0) + 1);
        }
      }
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const days: Array<{
      dateKey: string;
      label: string;
      count: number;
    }> = [];

    for (let i = 83; i >= 0; i--) {
      const dt = new Date(today);
      dt.setDate(today.getDate() - i);
      const key = toLocalDateKey(dt);
      const label = dt.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });
      days.push({
        dateKey: key,
        label,
        count: countsByDate.get(key) || 0,
      });
    }

    // Group into 12 columns of 7 days
    const weeks: Array<typeof days> = [];
    for (let w = 0; w < 12; w++) {
      weeks.push(days.slice(w * 7, (w + 1) * 7));
    }

    let currentStreak = 0;
    for (let i = days.length - 1; i >= 0; i--) {
      if (days[i].count > 0) {
        currentStreak++;
      } else if (i === days.length - 1) {
        continue;
      } else {
        break;
      }
    }

    let maxStreak = 0;
    let running = 0;
    for (const d of days) {
      if (d.count > 0) {
        running++;
        if (running > maxStreak) maxStreak = running;
      } else {
        running = 0;
      }
    }

    const activeDaysCount = days.filter((d) => d.count > 0).length;

    return {
      weeks,
      currentStreak,
      maxStreak,
      activeDaysCount,
    };
  }, [attemptsMap]);

  // Attempts per question table rows
  const questionAttemptRows = useMemo(() => {
    const qNeedle = attemptSearch.trim().toLowerCase();
    const rows: Array<{
      question: QuestionCatalogEntry | Question;
      attempts: number;
      bestSeconds?: number;
      solvedAt?: string;
      isSolved: boolean;
      srsInterval?: number;
      nextReviewAt?: number;
    }> = [];

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const rec = attemptsMap[q.id];
      const attempts = rec?.attempts ?? 0;
      const isSolved = solvedIds.has(q.id);

      if (qNeedle) {
        if (!getQuestionSearchText(q, questionSearchDescriptions?.[q.id]).includes(qNeedle)) continue;
      } else if (attempts === 0 && !isSolved) {
        continue;
      }

      const srs = srsSchedule[q.id];
      rows.push({
        question: q,
        attempts,
        bestSeconds: rec?.bestSeconds,
        solvedAt: rec?.solvedAt,
        isSolved,
        srsInterval: srs?.intervalDays,
        nextReviewAt: srs?.nextReviewAt,
      });
    }

    rows.sort((a, b) => b.attempts - a.attempts);
    return rows;
  }, [questions, attemptsMap, srsSchedule, solvedIds, attemptSearch, questionSearchDescriptions]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_BACKUP_FILE_BYTES) {
      setImportFeedback({
        type: 'error',
        message: `Backup file is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum allowed size is 5 MB.`,
      });
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const validation = validateAndParseBackupJson(content);
      if (!validation.ok) {
        setImportFeedback({
          type: 'error',
          message: validation.error,
        });
      } else {
        onImportBackup(validation.data);
        setImportFeedback({
          type: 'success',
          message: `Imported ${validation.data.solvedIds.length} solved questions, ${
            Object.keys(validation.data.attempts).length
          } attempt logs, and ${
            Object.keys(validation.data.reviewSchedule).length
          } review schedules.`,
        });
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="px-4 sm:px-6 py-6 max-w-6xl mx-auto space-y-6 font-sans text-ide-primary">
      {/* Header & Spaced Repetition / Backup Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 ledger-rule">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-ide-secondary">
            <BarChart3 className="w-4 h-4 text-flame-500" />
            <span>Analytics &amp; Spaced Repetition</span>
            <span aria-hidden="true" className="text-ide-muted">
              ·
            </span>
            <span className="tabular-nums text-ide-primary font-semibold">
              {solvedIds.size}/{questions.length} Solved
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-1 text-ide-primary">
            Progress &amp; <span className="italic text-flame-500">Review</span>{' '}
            Schedule
          </h1>
        </div>

        {/* Action Controls: Review Due (N) + Export / Import JSON */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs select-none">
          <button
            onClick={onReviewNextDue}
            disabled={dueQuestionIds.length === 0}
            className={`min-h-[44px] lg:min-h-0 flex items-center gap-1.5 px-3 py-1.5 border font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              dueQuestionIds.length > 0
                ? 'btn-forge-primary'
                : 'border-ide-hairline bg-ide-surface text-ide-muted'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="tabular-nums">
              Review due ({dueQuestionIds.length})
            </span>
          </button>

          <button
            onClick={onExportBackup}
            title="Download JSON backup of solved IDs, drafts, attempts, high scores, and review schedule"
            className="min-h-[44px] lg:min-h-0 flex items-center gap-1.5 px-3 py-1.5 border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-primary transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-ide-secondary" />
            <span>Export JSON</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            title="Restore progress from a QueryForge JSON backup file"
            className="min-h-[44px] lg:min-h-0 flex items-center gap-1.5 px-3 py-1.5 border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-primary transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-ide-secondary" />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>

      {importFeedback && (
        <div
          className={`p-3 border-2 font-mono text-xs flex items-center justify-between stamp ${
            importFeedback.type === 'success'
              ? 'border-olive-500 bg-olive-500/10 text-olive-500'
              : 'border-crimson-500 bg-crimson-500/10 text-crimson-500'
          }`}
        >
          <div className="flex items-center gap-2">
            {importFeedback.type === 'success' ? (
              <Check className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{importFeedback.message}</span>
          </div>
          <button
            onClick={() => setImportFeedback(null)}
            className="min-h-[36px] text-[11px] underline ml-4 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Top KPI Summary Strip */}
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 border border-ide-hairline bg-ide-surface divide-y lg:divide-y-0 min-[420px]:divide-x divide-ide-hairline font-mono">
        <div className="p-3.5 sm:p-4">
          <div className="text-[10px] uppercase tracking-wider text-ide-muted">
            Problems Solved
          </div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1 text-ide-primary">
            {solvedIds.size}
            <span className="text-xs font-mono font-normal text-ide-muted">
              {' '}
              / {questions.length}
            </span>
          </div>
        </div>

        <div className="p-3.5 sm:p-4">
          <div className="text-[10px] uppercase tracking-wider text-ide-muted">
            Overall Accuracy
          </div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1 text-olive-500">
            {globalStats.totalAttempts > 0
              ? `${globalStats.overallAccuracy}%`
              : '—'}
            <span className="text-xs font-mono font-normal text-ide-muted ml-1.5">
              ({globalStats.totalAttempts} attempts)
            </span>
          </div>
        </div>

        <div className="p-3.5 sm:p-4">
          <div className="text-[10px] uppercase tracking-wider text-ide-muted">
            Avg Best Solve Time
          </div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1 text-ide-primary">
            {formatSeconds(globalStats.avgSolveSeconds)}
          </div>
        </div>

        <div className="p-3.5 sm:p-4">
          <div className="text-[10px] uppercase tracking-wider text-ide-muted">
            Spaced Repetition Queue
          </div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1 text-flame-500">
            {dueQuestionIds.length}{' '}
            <span className="text-xs font-mono font-normal text-ide-muted">
              due ({Object.keys(srsSchedule).length} scheduled)
            </span>
          </div>
        </div>
      </div>

      {/* Zero-Activity Onboarding Empty State */}
      {solvedIds.size === 0 && globalStats.totalAttempts === 0 && (
        <div className="border border-ide-hairline bg-ide-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-flame-500 uppercase tracking-wider">
              <BarChart3 className="w-4 h-4 shrink-0" />
              <span>No practice activity recorded yet</span>
            </div>
            <p className="font-display text-base sm:text-lg font-bold text-ide-primary">
              Submit your first query to unlock accuracy, solve times, and SRS review intervals.
            </p>
            <p className="text-xs font-sans text-ide-secondary leading-relaxed">
              Every submission updates your local 12-week activity heatmap, per-topic completion metrics, and SM-2 spaced repetition queue—stored offline in your browser.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onSelectQuestionById(questions[0]?.id ?? 'q-001')}
              className="btn-forge-primary min-h-[44px] lg:min-h-[38px] px-4 py-2 text-xs font-mono uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current shrink-0" />
              <span>Start with #001</span>
            </button>
          </div>
        </div>
      )}

      {/* 12-Week Streak Calendar & Weakest Topics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 12-Week Streak Calendar */}
        <div className="lg:col-span-7 border border-ide-hairline bg-ide-surface p-4 sm:p-5 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-ide-primary">
                <Calendar className="w-4 h-4 text-flame-500" />
                <span>12-Week Practice Streak Calendar</span>
              </div>
              <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                <span className="flex items-center gap-1 text-flame-500 font-semibold">
                  <Flame className="w-3.5 h-3.5" />
                  {calendarData.currentStreak}d streak
                </span>
                <span className="text-ide-muted">·</span>
                <span className="text-ide-secondary">
                  Best: {calendarData.maxStreak}d
                </span>
                <span className="text-ide-muted">·</span>
                <span className="text-ide-secondary">
                  {calendarData.activeDaysCount}/84 active days
                </span>
              </div>
            </div>

            <div className="pt-2 overflow-x-auto">
              <div className="inline-flex gap-1.5">
                {calendarData.weeks.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-1.5">
                    {week.map((day) => {
                      const intensity =
                        day.count === 0
                          ? 'bg-ide-canvas border-ide-hairline'
                          : day.count === 1
                          ? 'bg-flame-500/25 border-flame-500/50'
                          : day.count <= 3
                          ? 'bg-flame-500/60 border-flame-500'
                          : 'bg-flame-500 border-flame-400';

                      return (
                        <div
                          key={day.dateKey}
                          title={`${day.label} (${day.dateKey}): ${day.count} attempt(s)`}
                          className={`w-4 h-4 border transition-colors ${intensity}`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 mt-4 border-t border-dashed border-ide-hairline text-[11px] font-mono text-ide-secondary">
            <span>Last 84 days of local SQL submissions</span>
            <div className="flex items-center gap-1.5">
              <span>Less</span>
              <span className="w-3 h-3 border bg-ide-canvas border-ide-hairline" />
              <span className="w-3 h-3 border bg-flame-500/25 border-flame-500/50" />
              <span className="w-3 h-3 border bg-flame-500/60 border-flame-500" />
              <span className="w-3 h-3 border bg-flame-500 border-flame-400" />
              <span>More</span>
            </div>
          </div>
        </div>

        {/* Topics to Practice Next with Direct Unsolved Question Links */}
        <div className="lg:col-span-5 border border-ide-hairline bg-ide-surface p-4 sm:p-5 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-ide-primary">
                <Target className="w-4 h-4 text-flame-500" />
                <span>Topics to Practice Next</span>
              </div>
              <span className="text-[11px] font-mono text-ide-muted">
                Direct unsolved links
              </span>
            </div>

            <div className="space-y-2.5">
              {weakestTopics.map((wt) => {
                const nextUnsolved = wt.unsolvedQuestions.slice(0, 2);
                return (
                  <div
                    key={wt.topic}
                    className="p-2.5 border border-ide-hairline bg-ide-canvas space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-semibold text-ide-primary truncate">
                        {wt.topic}
                      </span>
                      <span className="tabular-nums text-[11px] text-ide-secondary shrink-0">
                        {wt.solvedCount}/{wt.totalQuestions} ({wt.completionPct}
                        %)
                        {wt.accuracyPct !== null
                          ? ` · ${wt.accuracyPct}% acc`
                          : ''}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {nextUnsolved.map((uq) => (
                        <button
                          key={uq.id}
                          onClick={() => onSelectQuestionById(uq.id)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 border border-ide-hairline bg-ide-surface text-ide-primary hover:border-flame-500 hover:text-flame-500 text-[11px] font-mono transition-colors cursor-pointer"
                        >
                          <span className="text-ide-muted tabular-nums">
                            {uq.id.replace('q-', '#')}
                          </span>
                          <span className="truncate max-w-[160px]">
                            {uq.title}
                          </span>
                          <ArrowRight className="w-3 h-3 text-ide-muted" />
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Topic Mastery Breakdown Table */}
      <div className="border border-ide-hairline bg-ide-editor overflow-hidden">
        <div className="px-4 py-3 border-b border-ide-hairline bg-ide-surface flex items-center justify-between font-mono text-xs">
          <div className="flex items-center gap-2 font-semibold text-ide-primary">
            <Layers className="w-4 h-4 text-flame-500" />
            <span>Solved per Topic, Accuracy &amp; Average Solve Time</span>
          </div>
          <span className="text-[11px] text-ide-secondary tabular-nums">
            {topicStats.length} SQL Topics
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="border-b border-ide-hairline bg-ide-surface text-ide-secondary text-[10px] uppercase tracking-wider select-none">
                <th className="py-2.5 px-3">Topic</th>
                <th className="py-2.5 px-3 w-36">Solved</th>
                <th className="py-2.5 px-3 w-28 text-right">Accuracy</th>
                <th className="py-2.5 px-3 w-32 text-right">
                  Attempts / Question
                </th>
                <th className="py-2.5 px-3 w-28 text-right">Avg Solve Time</th>
                <th className="py-2.5 px-3 w-40 text-right">Next Unsolved</th>
              </tr>
            </thead>
            <tbody>
              {topicStats.map((ts) => {
                const firstUnsolved = ts.unsolvedQuestions[0];
                return (
                  <tr
                    key={ts.topic}
                    className="ledger-rule hover:bg-ide-surface transition-colors"
                  >
                    <td className="py-2.5 px-3 font-medium text-ide-primary">
                      {ts.topic}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums">
                      <div className="flex items-center gap-2">
                        <span>
                          {ts.solvedCount}/{ts.totalQuestions}
                        </span>
                        <div className="w-16 h-1.5 bg-ide-canvas border border-ide-hairline overflow-hidden">
                          <div
                            className="h-full heat-bar"
                            style={{ width: `${ts.completionPct}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums">
                      {ts.accuracyPct !== null ? `${ts.accuracyPct}%` : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-ide-secondary">
                      {ts.avgAttemptsPerQuestion !== null
                        ? `${ts.avgAttemptsPerQuestion} (${ts.totalAttempts} total)`
                        : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-ide-secondary">
                      {formatSeconds(ts.avgSolveSeconds)}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {firstUnsolved ? (
                        <button
                          onClick={() => onSelectQuestionById(firstUnsolved.id)}
                          className="text-[11px] text-flame-500 hover:underline inline-flex items-center gap-1 cursor-pointer font-semibold"
                        >
                          <span className="tabular-nums">
                            {firstUnsolved.id.replace('q-', '#')}
                          </span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      ) : (
                        <span className="text-olive-500 text-[11px] inline-flex items-center gap-1 font-semibold">
                          <CheckCircle2 className="w-3 h-3" />
                          Complete
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Per-Question Attempts & Spaced Repetition Interval Log */}
      <div className="border border-ide-hairline bg-ide-editor overflow-hidden">
        <div className="px-4 py-3 border-b border-ide-hairline bg-ide-surface flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <div className="flex items-center gap-2 font-semibold text-ide-primary">
            <Clock className="w-4 h-4 text-ide-secondary" />
            <span>Attempts per Question &amp; Spaced Repetition Schedule</span>
          </div>

          <input
            type="text"
            value={attemptSearch}
            onChange={(e) => setAttemptSearch(e.target.value)}
            placeholder="Search question attempts..."
            className="px-2.5 py-1 border border-ide-hairline bg-ide-canvas text-ide-primary placeholder:text-ide-muted text-xs font-mono outline-none focus:border-flame-500"
          />
        </div>

        <div className="overflow-x-auto max-h-80">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead className="sticky top-0 z-10">
              <tr className="border-b border-ide-hairline bg-ide-surface text-ide-secondary text-[10px] uppercase tracking-wider select-none">
                <th className="py-2 px-3">Question</th>
                <th className="py-2 px-3">Topic</th>
                <th className="py-2 px-3 text-right">Attempts</th>
                <th className="py-2 px-3 text-right">Best Time</th>
                <th className="py-2 px-3 text-right">SRS Interval</th>
                <th className="py-2 px-3 text-right">Next Review</th>
              </tr>
            </thead>
            <tbody>
              {questionAttemptRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 px-4 text-center">
                    {attemptSearch.trim() !== '' ? (
                      <div className="max-w-sm mx-auto flex flex-col items-center space-y-2.5">
                        <Search className="w-4 h-4 text-ide-muted" />
                        <p className="font-display text-sm font-bold text-ide-primary">
                          No attempts match &ldquo;{attemptSearch.trim()}&rdquo;
                        </p>
                        <button
                          type="button"
                          onClick={() => setAttemptSearch('')}
                          className="min-h-[36px] px-3 py-1 border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-primary text-xs font-mono font-semibold cursor-pointer"
                        >
                          Clear search
                        </button>
                      </div>
                    ) : (
                      <div className="max-w-md mx-auto flex flex-col items-center space-y-2.5">
                        <Clock className="w-4 h-4 text-ide-muted" />
                        <p className="font-display text-sm font-bold text-ide-primary">
                          No question attempts logged yet
                        </p>
                        <p className="text-xs font-sans text-ide-secondary">
                          Submit a query in the SQL workspace to populate
                          per-problem attempt counts, solve times, and SRS next
                          review dates.
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            onSelectQuestionById(questions[0]?.id ?? 'q-001')
                          }
                          className="min-h-[36px] px-3 py-1 border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-primary text-xs font-mono font-semibold cursor-pointer"
                        >
                          Open first problem
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ) : (
                questionAttemptRows.slice(0, 100).map((row) => {
                  const isDue =
                    row.nextReviewAt !== undefined &&
                    row.nextReviewAt <= Date.now();
                  return (
                    <tr
                      key={row.question.id}
                      onClick={() => onSelectQuestionById(row.question.id)}
                      className="cursor-pointer ledger-rule hover:bg-ide-surface transition-colors"
                    >
                      <td className="py-2 px-3">
                        <span className="text-ide-muted mr-2 tabular-nums">
                          {row.question.id.replace('q-', '#')}
                        </span>
                        <span className="font-sans font-medium text-ide-primary">
                          {row.question.title}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-ide-secondary text-[11px]">
                        {row.question.topic}
                      </td>
                      <td className="py-2 px-3 text-right tabular-nums">
                        {row.attempts}
                      </td>
                      <td className="py-2 px-3 text-right tabular-nums text-ide-secondary">
                        {formatSeconds(row.bestSeconds)}
                      </td>
                      <td className="py-2 px-3 text-right tabular-nums">
                        {row.srsInterval ? `+${row.srsInterval}d` : '—'}
                      </td>
                      <td className="py-2 px-3 text-right tabular-nums text-[11px]">
                        {row.nextReviewAt ? (
                          <span
                            className={
                              isDue
                                ? 'text-flame-500 font-semibold'
                                : 'text-ide-secondary'
                            }
                          >
                            {isDue
                              ? 'Due now'
                              : new Date(row.nextReviewAt).toLocaleDateString()}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
});

