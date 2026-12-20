import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Question, QuestionCatalogEntry, Difficulty, AttemptsMap } from '../types/sql';
import { getQuestionDomain } from '../utils/questionEnricher';
import { getSlug } from '../utils/slug';
import { useQuestionSearchIndex } from '../hooks/useQuestionSearchIndex';
import { getQuestionSearchText } from '../utils/questionSearch';
import {
  Search,
  CheckCircle2,
  Circle,
  Shuffle,
  Database,
  Zap,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  X,
} from 'lucide-react';
import { DifficultyHeat, ForgeHeroBanner } from './ForgeUI';

interface ProblemsCatalogProps {
  questions: (QuestionCatalogEntry | Question)[];
  solvedIds: Set<string>;
  attemptsMap?: AttemptsMap;
  initialTopicFilter?: string;
  initialStatusFilter?: 'All' | 'Solved' | 'Unsolved';
  onSelectQuestion: (index: number) => void;
  onPickRandom: () => void;
  onStartSpeedRun?: () => void;
  isDark?: boolean;
}

type SortField =
  | 'id'
  | 'title'
  | 'difficulty'
  | 'attempts'
  | 'bestTime'
  | 'status';
type SortOrder = 'asc' | 'desc';

function formatBestTime(seconds?: number): string {
  if (seconds === undefined || seconds === null || seconds < 0) return '—';
  if (seconds < 60) return `${Math.round(seconds)}s`;
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

function calculateStreakDays(attemptsMap: AttemptsMap): number {
  const activeDates = new Set<string>();
  Object.values(attemptsMap).forEach((rec) => {
    rec?.history?.forEach((h) => {
      if (h.timestamp) {
        const d = new Date(h.timestamp);
        if (!Number.isNaN(d.getTime())) {
          activeDates.add(d.toISOString().slice(0, 10));
        }
      }
    });
  });

  if (activeDates.size === 0) return 0;

  let streak = 0;
  const cursor = new Date();
  const todayStr = cursor.toISOString().slice(0, 10);
  if (!activeDates.has(todayStr)) {
    cursor.setDate(cursor.getDate() - 1);
    const yesterdayStr = cursor.toISOString().slice(0, 10);
    if (!activeDates.has(yesterdayStr)) return 0;
  }

  while (activeDates.has(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

const DIFFICULTY_SORT_RANK: Record<Difficulty, number> = {
  Easy: 1,
  Medium: 2,
  Hard: 3,
};

export const ProblemsCatalog: React.FC<ProblemsCatalogProps> = React.memo(({
  questions,
  solvedIds,
  attemptsMap = {},
  initialTopicFilter = 'All',
  initialStatusFilter = 'All',
  onSelectQuestion,
  onPickRandom,
  onStartSpeedRun,
}) => {
  const [searchParams] = useSearchParams();
  const urlTopicParam = searchParams.get('topic');

  const [searchQuery, setSearchQuery] = useState('');
  const questionSearchDescriptions = useQuestionSearchIndex(searchQuery.trim().length > 0);
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | Difficulty>(
    'All'
  );
  const [statusFilter, setStatusFilter] = useState<
    'All' | 'Solved' | 'Unsolved'
  >(initialStatusFilter);
  const [topicFilter, setTopicFilter] = useState<string>(
    urlTopicParam || initialTopicFilter
  );
  const [databaseFilter, setDatabaseFilter] = useState<string>('All');
  const [sortField, setSortField] = useState<SortField>('id');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 50;

  useEffect(() => {
    if (urlTopicParam) {
      setTopicFilter(urlTopicParam);
      setCurrentPage(1);
    } else if (initialTopicFilter) {
      setTopicFilter(initialTopicFilter);
      setCurrentPage(1);
    }
  }, [urlTopicParam, initialTopicFilter]);

  useEffect(() => {
    if (initialStatusFilter) {
      setStatusFilter(initialStatusFilter);
      setCurrentPage(1);
    }
  }, [initialStatusFilter]);

  const {
    allTopics,
    allDatabases,
    solvedCount,
    easyTotal,
    easySolved,
    mediumTotal,
    mediumSolved,
    hardTotal,
    hardSolved,
    masteredTopicsCount,
  } = useMemo(() => {
    const topicSet = new Set<string>();
    const dbSet = new Set<string>();
    const topicProgress = new Map<string, { total: number; solved: number }>();

    let solved = 0;
    let eTotal = 0;
    let eSolved = 0;
    let mTotal = 0;
    let mSolved = 0;
    let hTotal = 0;
    let hSolved = 0;

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const isSolved = solvedIds.has(q.id);
      if (isSolved) solved++;

      if (q.difficulty === 'Easy') {
        eTotal++;
        if (isSolved) eSolved++;
      } else if (q.difficulty === 'Medium') {
        mTotal++;
        if (isSolved) mSolved++;
      } else if (q.difficulty === 'Hard') {
        hTotal++;
        if (isSolved) hSolved++;
      }

      if (q.topic) {
        topicSet.add(q.topic);
        let tEntry = topicProgress.get(q.topic);
        if (!tEntry) {
          tEntry = { total: 0, solved: 0 };
          topicProgress.set(q.topic, tEntry);
        }
        tEntry.total++;
        if (isSolved) tEntry.solved++;
      }

      if (q.databaseId) {
        dbSet.add(q.databaseId);
      }
    }

    let mastered = 0;
    for (const tEntry of topicProgress.values()) {
      if (tEntry.total > 0 && tEntry.total === tEntry.solved) {
        mastered++;
      }
    }

    return {
      allTopics: Array.from(topicSet).sort(),
      allDatabases: Array.from(dbSet).sort(),
      solvedCount: solved,
      easyTotal: eTotal,
      easySolved: eSolved,
      mediumTotal: mTotal,
      mediumSolved: mSolved,
      hardTotal: hTotal,
      hardSolved: hSolved,
      masteredTopicsCount: mastered,
    };
  }, [questions, solvedIds]);

  const totalCount = questions.length;

  const streakDays = useMemo(
    () => calculateStreakDays(attemptsMap),
    [attemptsMap]
  );

  // Determine the best target question for "Continue where you left off"
  const continueTarget = useMemo(() => {
    let latestQuestionIdx = -1;
    let latestTime = 0;

    for (let idx = 0; idx < questions.length; idx++) {
      const q = questions[idx];
      const rec = attemptsMap[q.id];
      if (rec?.history && rec.history.length > 0) {
        const lastAttempt = rec.history[rec.history.length - 1];
        const ts = Date.parse(lastAttempt.timestamp);
        if (!Number.isNaN(ts) && ts > latestTime) {
          latestTime = ts;
          latestQuestionIdx = idx;
        }
      }
    }

    // If the latest attempted question is already solved, prefer the next unsolved question
    if (latestQuestionIdx !== -1) {
      const latestQ = questions[latestQuestionIdx];
      if (!solvedIds.has(latestQ.id)) {
        return { index: latestQuestionIdx, question: latestQ };
      }
      const nextUnsolvedIdx = questions.findIndex(
        (q, idx) => idx > latestQuestionIdx && !solvedIds.has(q.id)
      );
      if (nextUnsolvedIdx !== -1) {
        return {
          index: nextUnsolvedIdx,
          question: questions[nextUnsolvedIdx],
        };
      }
    }

    const firstUnsolvedIdx = questions.findIndex((q) => !solvedIds.has(q.id));
    if (firstUnsolvedIdx !== -1) {
      return {
        index: firstUnsolvedIdx,
        question: questions[firstUnsolvedIdx],
      };
    }

    return { index: 0, question: questions[0] };
  }, [questions, attemptsMap, solvedIds]);

  const filteredQuestions = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    const matched: Array<
      QuestionCatalogEntry & {
        originalIndex: number;
        attempts: number;
        bestSeconds?: number;
        isSolved: boolean;
        domain: string;
        resolvedNumericId: number;
      }
    > = [];

    for (let originalIdx = 0; originalIdx < questions.length; originalIdx++) {
      const q = questions[originalIdx];
      if (difficultyFilter !== 'All' && q.difficulty !== difficultyFilter) {
        continue;
      }
      if (topicFilter !== 'All' && q.topic !== topicFilter) {
        continue;
      }
      if (databaseFilter !== 'All' && q.databaseId !== databaseFilter) {
        continue;
      }
      const isSolved = solvedIds.has(q.id);
      if (statusFilter === 'Solved' && !isSolved) continue;
      if (statusFilter === 'Unsolved' && isSolved) continue;

      const domain = q.domain || getQuestionDomain(q);
      if (needle) {
        const searchText = getQuestionSearchText(q, questionSearchDescriptions?.[q.id]);
        if (!searchText.includes(needle)) continue;
      }

      const record = attemptsMap[q.id];
      matched.push({
        ...q,
        originalIndex: originalIdx,
        attempts: record?.attempts ?? 0,
        bestSeconds: record?.bestSeconds,
        isSolved,
        domain,
        resolvedNumericId:
          q.numericId ?? (parseInt(q.id.replace(/\D/g, ''), 10) || originalIdx),
      });
    }

    matched.sort((a, b) => {
      let diff = 0;
      if (sortField === 'id') {
        diff = a.resolvedNumericId - b.resolvedNumericId;
      } else if (sortField === 'title') {
        diff = a.title.localeCompare(b.title);
      } else if (sortField === 'difficulty') {
        diff =
          (DIFFICULTY_SORT_RANK[a.difficulty] || 0) -
          (DIFFICULTY_SORT_RANK[b.difficulty] || 0);
      } else if (sortField === 'attempts') {
        diff = a.attempts - b.attempts;
      } else if (sortField === 'bestTime') {
        const tA = a.bestSeconds ?? Number.POSITIVE_INFINITY;
        const tB = b.bestSeconds ?? Number.POSITIVE_INFINITY;
        diff = tA - tB;
      } else if (sortField === 'status') {
        diff = (a.isSolved ? 1 : 0) - (b.isSolved ? 1 : 0);
      }
      return sortOrder === 'asc' ? diff : -diff;
    });

    return matched;
  }, [
    questions,
    solvedIds,
    attemptsMap,
    searchQuery,
    difficultyFilter,
    statusFilter,
    topicFilter,
    databaseFilter,
    sortField,
    sortOrder,
    questionSearchDescriptions,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / pageSize));
  const paginatedQuestions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredQuestions.slice(start, start + pageSize);
  }, [filteredQuestions, currentPage, pageSize]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setDifficultyFilter('All');
    setStatusFilter('All');
    setTopicFilter('All');
    setDatabaseFilter('All');
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchQuery !== '' ||
    difficultyFilter !== 'All' ||
    statusFilter !== 'All' ||
    topicFilter !== 'All' ||
    databaseFilter !== 'All';

  return (
    <div className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col space-y-5 font-sans text-ide-primary">
      {/* Forge Blueprint Hero Banner */}
      <ForgeHeroBanner
        solvedCount={solvedCount}
        totalCount={totalCount}
        streakDays={streakDays}
        topicsMastered={masteredTopicsCount}
        totalTopics={allTopics.length}
        onContinue={() => onSelectQuestion(continueTarget.index)}
        onStartSpeedDrill={onStartSpeedRun ?? onPickRandom}
        continueQuestionId={continueTarget.question?.id}
        continueQuestionTitle={continueTarget.question?.title}
      />

      {/* Difficulty Heat Breakdown Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 border border-ide-hairline bg-ide-surface divide-y lg:divide-y-0 lg:divide-x divide-ide-hairline">
        <div className="lg:col-span-4 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-ide-muted">
              Difficulty Breakdown
            </div>
            <div className="text-xs font-mono text-ide-secondary mt-0.5">
              Select a problem or start a timed drill
            </div>
          </div>

          <div className="flex items-center gap-1.5 select-none">
            <button
              onClick={onPickRandom}
              className="min-h-[44px] lg:min-h-0 flex items-center gap-1.5 px-2.5 py-1.5 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-primary text-xs font-mono transition-colors cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5 text-ide-secondary" />
              <span>Random</span>
            </button>

            {onStartSpeedRun && (
              <button
                onClick={onStartSpeedRun}
                className="min-h-[44px] lg:min-h-0 flex items-center gap-1.5 px-2.5 py-1.5 border border-ide-hairline bg-ide-elevated hover:bg-flame-500/15 text-ide-primary text-xs font-mono font-semibold transition-colors cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 text-flame-500" />
                <span>10m Drill</span>
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-8 p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4 font-mono">
          <div>
            <div className="flex items-center justify-between text-xs">
              <DifficultyHeat difficulty="Easy" />
              <span className="tabular-nums text-ide-primary font-semibold">
                {easySolved}
                <span className="text-ide-muted font-normal">/{easyTotal}</span>
              </span>
            </div>
            <div className="w-full h-1.5 bg-ide-canvas border border-ide-hairline mt-2 overflow-hidden">
              <div
                className="h-full heat-bar"
                style={{
                  width: `${
                    easyTotal > 0 ? (easySolved / easyTotal) * 100 : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <DifficultyHeat difficulty="Medium" />
              <span className="tabular-nums text-ide-primary font-semibold">
                {mediumSolved}
                <span className="text-ide-muted font-normal">
                  /{mediumTotal}
                </span>
              </span>
            </div>
            <div className="w-full h-1.5 bg-ide-canvas border border-ide-hairline mt-2 overflow-hidden">
              <div
                className="h-full heat-bar"
                style={{
                  width: `${
                    mediumTotal > 0 ? (mediumSolved / mediumTotal) * 100 : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <DifficultyHeat difficulty="Hard" />
              <span className="tabular-nums text-ide-primary font-semibold">
                {hardSolved}
                <span className="text-ide-muted font-normal">/{hardTotal}</span>
              </span>
            </div>
            <div className="w-full h-1.5 bg-ide-canvas border border-ide-hairline mt-2 overflow-hidden">
              <div
                className="h-full heat-bar"
                style={{
                  width: `${
                    hardTotal > 0 ? (hardSolved / hardTotal) * 100 : 0
                  }%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div className="relative flex-1 max-w-full md:max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-ide-muted pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter problems by title, ID, topic, or schema"
            placeholder="Filter by title, #id, topic, or schema..."
            className="w-full min-h-[44px] lg:min-h-0 pl-8 pr-8 py-2 lg:py-1.5 border border-ide-hairline bg-ide-surface text-ide-primary placeholder:text-ide-muted text-xs font-mono outline-none focus:border-flame-500 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('');
                setCurrentPage(1);
              }}
              aria-label="Clear search query"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center text-ide-muted hover:text-ide-primary cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs select-none">
          {/* Difficulty Segmented Filter */}
          <div className="inline-flex border border-ide-hairline bg-ide-surface p-0.5">
            {(['All', 'Easy', 'Medium', 'Hard'] as const).map((diff) => (
              <button
                key={diff}
                onClick={() => {
                  setDifficultyFilter(diff);
                  setCurrentPage(1);
                }}
                className={`min-h-[40px] lg:min-h-0 px-2.5 py-1 text-[11px] transition-colors cursor-pointer ${
                  difficultyFilter === diff
                    ? 'bg-ide-elevated text-ide-primary font-semibold border border-ide-hairline'
                    : 'text-ide-secondary hover:text-ide-primary'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>

          {/* Status Segmented Filter */}
          <div className="inline-flex border border-ide-hairline bg-ide-surface p-0.5">
            {(['All', 'Solved', 'Unsolved'] as const).map((status) => (
              <button
                key={status}
                onClick={() => {
                  setStatusFilter(status);
                  setCurrentPage(1);
                }}
                className={`min-h-[40px] lg:min-h-0 px-2.5 py-1 text-[11px] transition-colors cursor-pointer ${
                  statusFilter === status
                    ? 'bg-ide-elevated text-ide-primary font-semibold border border-ide-hairline'
                    : 'text-ide-secondary hover:text-ide-primary'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <select
            value={topicFilter}
            onChange={(e) => {
              setTopicFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by SQL topic"
            className="min-h-[44px] lg:min-h-0 border border-ide-hairline bg-ide-surface text-ide-primary text-[11px] px-2.5 py-1.5 outline-none cursor-pointer focus:border-flame-500 max-w-full"
          >
            <option value="All">All Topics ({allTopics.length})</option>
            {allTopics.map((top) => (
              <option key={top} value={top}>
                {top}
              </option>
            ))}
          </select>

          <select
            value={databaseFilter}
            onChange={(e) => {
              setDatabaseFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by schema database"
            className="min-h-[44px] lg:min-h-0 border border-ide-hairline bg-ide-surface text-ide-primary text-[11px] px-2.5 py-1.5 outline-none cursor-pointer focus:border-flame-500 max-w-full"
          >
            <option value="All">All Schemas ({allDatabases.length})</option>
            {allDatabases.map((db) => (
              <option key={db} value={db}>
                {db}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="min-h-[40px] lg:min-h-0 text-[11px] text-flame-500 hover:underline underline-offset-2 px-2 cursor-pointer font-semibold"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Printed Ledger Problem Table */}
      <div className="border border-ide-hairline bg-ide-editor overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-ide-hairline bg-ide-surface text-ide-secondary text-[10px] font-mono uppercase tracking-wider select-none">
                <th
                  onClick={() => handleSort('status')}
                  className="py-2.5 px-3 w-12 text-center cursor-pointer hover:text-ide-primary"
                >
                  State
                </th>
                <th
                  onClick={() => handleSort('id')}
                  className="py-2.5 px-3 cursor-pointer hover:text-ide-primary"
                >
                  <div className="flex items-center gap-1">
                    <span>Problem</span>
                    {sortField === 'id' &&
                      (sortOrder === 'asc' ? (
                        <ArrowUp className="w-3 h-3 text-flame-500" />
                      ) : (
                        <ArrowDown className="w-3 h-3 text-flame-500" />
                      ))}
                  </div>
                </th>
                <th className="py-2.5 px-3 hidden md:table-cell">Topic</th>
                <th className="py-2.5 px-3 hidden sm:table-cell">Schema</th>
                <th
                  onClick={() => handleSort('difficulty')}
                  className="py-2.5 px-3 w-32 cursor-pointer hover:text-ide-primary"
                >
                  <div className="flex items-center gap-1">
                    <span>Difficulty</span>
                    {sortField === 'difficulty' &&
                      (sortOrder === 'asc' ? (
                        <ArrowUp className="w-3 h-3 text-flame-500" />
                      ) : (
                        <ArrowDown className="w-3 h-3 text-flame-500" />
                      ))}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('attempts')}
                  className="py-2.5 px-3 w-24 text-right cursor-pointer hover:text-ide-primary hidden sm:table-cell"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Attempts</span>
                    {sortField === 'attempts' &&
                      (sortOrder === 'asc' ? (
                        <ArrowUp className="w-3 h-3 text-flame-500" />
                      ) : (
                        <ArrowDown className="w-3 h-3 text-flame-500" />
                      ))}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('bestTime')}
                  className="py-2.5 px-3 w-24 text-right cursor-pointer hover:text-ide-primary hidden sm:table-cell"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Best time</span>
                    {sortField === 'bestTime' &&
                      (sortOrder === 'asc' ? (
                        <ArrowUp className="w-3 h-3 text-flame-500" />
                      ) : (
                        <ArrowDown className="w-3 h-3 text-flame-500" />
                      ))}
                  </div>
                </th>
                <th className="py-2.5 px-3 w-10"></th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {paginatedQuestions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 px-4 text-center">
                    <div className="max-w-md mx-auto flex flex-col items-center space-y-3">
                      <div className="w-10 h-10 border border-ide-hairline bg-ide-surface flex items-center justify-center text-ide-muted">
                        <Search className="w-4 h-4" />
                      </div>
                      <div className="space-y-1">
                        <p className="font-display text-base font-bold text-ide-primary">
                          No matching SQL problems
                        </p>
                        <p className="text-xs font-sans text-ide-secondary">
                          {hasActiveFilters
                            ? `No problems matched ${[
                                searchQuery.trim()
                                  ? `search "${searchQuery.trim()}"`
                                  : null,
                                difficultyFilter !== 'All'
                                  ? `${difficultyFilter} difficulty`
                                  : null,
                                statusFilter !== 'All'
                                  ? `${statusFilter.toLowerCase()} status`
                                  : null,
                                topicFilter !== 'All'
                                  ? `topic "${topicFilter}"`
                                  : null,
                                databaseFilter !== 'All'
                                  ? `schema "${databaseFilter}"`
                                  : null,
                              ]
                                .filter(Boolean)
                                .join(' · ')}.`
                            : 'No problems are available in the catalog.'}
                        </p>
                      </div>
                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={clearFilters}
                          className="btn-forge-primary min-h-[44px] lg:min-h-[36px] px-4 py-1.5 text-xs font-mono uppercase tracking-wider cursor-pointer"
                        >
                          Reset all filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedQuestions.map((q) => {
                  const questionUrl = `/problems/${getSlug(q)}`;
                  return (
                    <tr
                      key={q.id}
                      onClick={(e) => {
                        if ((e.target as HTMLElement).closest('a')) return;
                        onSelectQuestion(q.originalIndex);
                      }}
                      className="group cursor-pointer transition-colors ledger-rule hover:bg-ide-surface"
                    >
                      <td className="py-2.5 px-3 text-center">
                        <Link
                          to={questionUrl}
                          tabIndex={-1}
                          onClick={() => onSelectQuestion(q.originalIndex)}
                          className="inline-flex items-center justify-center"
                          aria-label={q.isSolved ? 'Solved' : 'Unsolved'}
                        >
                          {q.isSolved ? (
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-olive-500 mx-auto"
                              aria-label="Solved"
                            />
                          ) : (
                            <Circle
                              className="w-3.5 h-3.5 text-ide-muted mx-auto group-hover:text-ide-secondary"
                              aria-label="Unsolved"
                            />
                          )}
                        </Link>
                      </td>

                      <td className="py-2.5 px-3 font-mono">
                        <Link
                          to={questionUrl}
                          onClick={() => onSelectQuestion(q.originalIndex)}
                          className="block w-full outline-none focus-visible:underline"
                        >
                          <span className="text-ide-muted mr-2 tabular-nums">
                            {q.id.replace('q-', '#')}
                          </span>
                          <span className="font-sans font-medium text-ide-primary group-hover:text-flame-500 transition-colors">
                            {q.title}
                          </span>
                          <span className="text-ide-muted mx-1.5">·</span>
                          <span className="text-[11px] text-ide-secondary font-mono">
                            {q.domain}
                          </span>
                        </Link>
                      </td>

                      <td className="py-2.5 px-3 hidden md:table-cell text-ide-secondary font-mono text-[11px]">
                        <Link
                          to={questionUrl}
                          tabIndex={-1}
                          onClick={() => onSelectQuestion(q.originalIndex)}
                          className="block w-full"
                        >
                          {q.topic}
                        </Link>
                      </td>

                      <td className="py-2.5 px-3 hidden sm:table-cell text-ide-secondary font-mono text-[11px]">
                        <Link
                          to={questionUrl}
                          tabIndex={-1}
                          onClick={() => onSelectQuestion(q.originalIndex)}
                          className="inline-flex items-center gap-1"
                        >
                          <Database className="w-3 h-3 text-ide-muted" />
                          {q.databaseId}
                        </Link>
                      </td>

                      <td className="py-2.5 px-3 font-mono text-[11px]">
                        <Link
                          to={questionUrl}
                          tabIndex={-1}
                          onClick={() => onSelectQuestion(q.originalIndex)}
                          className="inline-flex"
                        >
                          <DifficultyHeat difficulty={q.difficulty} />
                        </Link>
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono text-ide-secondary tabular-nums text-[11px] hidden sm:table-cell">
                        {q.attempts > 0 ? q.attempts : '—'}
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono text-ide-secondary tabular-nums text-[11px] hidden sm:table-cell">
                        {formatBestTime(q.bestSeconds)}
                      </td>

                      <td className="py-2.5 px-3 text-right">
                        <Link
                          to={questionUrl}
                          tabIndex={-1}
                          onClick={() => onSelectQuestion(q.originalIndex)}
                          aria-label={`Open ${q.title}`}
                          className="inline-flex items-center justify-end"
                        >
                          <ChevronRight className="w-3.5 h-3.5 text-ide-muted group-hover:text-flame-500 transition-transform group-hover:translate-x-0.5 inline" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="border-t border-ide-hairline bg-ide-surface px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-ide-secondary select-none">
          <div className="tabular-nums">
            {filteredQuestions.length > 0
              ? (currentPage - 1) * pageSize + 1
              : 0}
            –{Math.min(currentPage * pageSize, filteredQuestions.length)} of{' '}
            {filteredQuestions.length}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              className="min-h-[44px] lg:min-h-0 px-3 py-1.5 lg:py-1 border border-ide-hairline bg-ide-canvas text-ide-primary hover:bg-ide-elevated disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Prev
            </button>
            <span className="px-2 tabular-nums">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="min-h-[44px] lg:min-h-0 px-3 py-1.5 lg:py-1 border border-ide-hairline bg-ide-canvas text-ide-primary hover:bg-ide-elevated disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Catalog Footer Navigation & Legal Links */}
      <footer className="pt-2 pb-4 border-t border-ide-hairline flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-ide-muted">
        <span>QueryForge · Local SQLite WebAssembly Workbench</span>
        <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-4">
          <Link to="/playground" className="hover:text-ide-primary transition-colors">
            SQL Sandbox
          </Link>
          <Link to="/cheatsheet" className="hover:text-ide-primary transition-colors">
            DBMS Cheatsheet
          </Link>
          <Link to="/privacy" className="hover:text-ide-primary transition-colors">
            Privacy Policy
          </Link>
          <Link to="/terms" className="hover:text-ide-primary transition-colors">
            Terms of Use
          </Link>
        </nav>
      </footer>
    </div>
  );
});

