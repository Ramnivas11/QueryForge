import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Question, QuestionCatalogEntry, Difficulty } from '../types/sql';
import { getQuestionDomain } from '../utils/questionEnricher';
import { getSlug } from '../utils/slug';
import { safeLocalStorage as localStorage } from '../utils/safeStorage';
import { useQuestionSearchIndex } from '../hooks/useQuestionSearchIndex';
import { getQuestionSearchText } from '../utils/questionSearch';
import {
  Search,
  Shuffle,
  X,
  FolderGit2,
  CheckCircle2,
  Pin,
  PinOff,
  PanelLeftOpen,
  PanelLeftClose,
} from 'lucide-react';
import { DifficultyHeat } from './ForgeUI';

interface QuestionSidebarProps {
  questions: (QuestionCatalogEntry | Question)[];
  currentQuestionId: string;
  onSelectQuestion: (question: QuestionCatalogEntry | Question) => void;
  onRandomQuestion: () => void;
  isOpen: boolean;
  onClose: () => void;
  onOpen?: () => void;
  isDark?: boolean;
  solvedIds?: Set<string>;
  showRailOnDesktop?: boolean;
}

export const QuestionSidebar: React.FC<QuestionSidebarProps> = React.memo(
  ({
    questions,
    currentQuestionId,
    onSelectQuestion,
    onRandomQuestion,
    isOpen,
    onClose,
    onOpen,
    solvedIds,
    showRailOnDesktop = true,
  }) => {
    const [search, setSearch] = useState('');
    const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
    const [selectedTopic, setSelectedTopic] = useState<string>('All');
    const [selectedDatabase, setSelectedDatabase] = useState<string>('All');

    // Support user preference to pin sidebar side-by-side or use slide-over drawer
    const [isPinned, setIsPinned] = useState<boolean>(() => {
      const saved = localStorage.getItem('queryforge_sidebar_pinned');
      return saved === null ? true : saved === 'true';
    });

    const listContainerRef = useRef<HTMLDivElement>(null);
    const activeItemRef = useRef<HTMLAnchorElement>(null);

    const handleTogglePin = useCallback(() => {
      setIsPinned((prev) => {
        const next = !prev;
        localStorage.setItem('queryforge_sidebar_pinned', String(next));
        return next;
      });
    }, []);

    const topics = useMemo(() => {
      return Array.from(new Set(questions.map((q) => q.topic))).sort();
    }, [questions]);

    const databases = useMemo(() => {
      return Array.from(new Set(questions.map((q) => q.databaseId))).sort();
    }, [questions]);

    const difficultyCounts = useMemo(() => {
      const counts: Record<string, number> = {
        All: questions.length,
        Easy: 0,
        Medium: 0,
        Hard: 0,
      };
      for (let i = 0; i < questions.length; i++) {
        const diff = questions[i].difficulty;
        if (counts[diff] !== undefined) {
          counts[diff]++;
        }
      }
      return counts;
    }, [questions]);

    const normalizedSearch = useMemo(
      () => search.trim().toLowerCase(),
      [search]
    );
    const questionSearchDescriptions = useQuestionSearchIndex(normalizedSearch.length > 0);

    const filteredQuestions = useMemo(() => {
      return questions.filter((q) => {
        if (
          selectedDifficulty !== 'All' &&
          q.difficulty !== selectedDifficulty
        ) {
          return false;
        }
        if (selectedTopic !== 'All' && q.topic !== selectedTopic) {
          return false;
        }
        if (selectedDatabase !== 'All' && q.databaseId !== selectedDatabase) {
          return false;
        }
        if (normalizedSearch !== '') {
          return getQuestionSearchText(q, questionSearchDescriptions?.[q.id]).includes(normalizedSearch);
        }
        return true;
      });
    }, [
      questions,
      normalizedSearch,
      selectedDifficulty,
      selectedTopic,
      selectedDatabase,
      questionSearchDescriptions,
    ]);

    const activeQuestion = useMemo(
      () => questions.find((q) => q.id === currentQuestionId) || questions[0],
      [questions, currentQuestionId]
    );

    const isCurrentSolved = Boolean(
      activeQuestion && solvedIds?.has(activeQuestion.id)
    );

    // Ensure the active question is scrolled into view when switching questions or opening sidebar
    useEffect(() => {
      if (!isOpen) return;
      const activeEl = activeItemRef.current;
      if (!activeEl) return;
      activeEl.scrollIntoView({ block: 'nearest', behavior: 'auto' });
    }, [currentQuestionId, isOpen]);

    // Reset scroll to top when filter criteria change to prevent disorientation
    useEffect(() => {
      const el = listContainerRef.current;
      if (el) {
        el.scrollTop = 0;
      }
    }, [normalizedSearch, selectedDifficulty, selectedTopic, selectedDatabase]);

    // Keyboard navigation (ArrowDown / ArrowUp) across question rows
    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          const target = e.target as HTMLElement;
          const row = target.closest<HTMLAnchorElement>('.sidebar-question-row');
          if (!row) return;

          e.preventDefault();
          const sibling =
            e.key === 'ArrowDown'
              ? (row.nextElementSibling as HTMLAnchorElement | null)
              : (row.previousElementSibling as HTMLAnchorElement | null);
          if (sibling && typeof sibling.focus === 'function') {
            sibling.focus();
          }
        }
      },
      []
    );

    // Single unified responsive aside class (eliminates duplicate mobile+desktop drawer mount)
    const asideClasses = isPinned
      ? isOpen
        ? 'fixed inset-y-0 left-0 z-50 w-[min(88vw,320px)] sm:w-96 flex flex-col h-full border-r border-ide-hairline bg-ide-canvas text-ide-primary shadow-2xl lg:relative lg:z-30 lg:w-80 lg:shrink-0 lg:shadow-none transition-all duration-150'
        : 'hidden'
      : `fixed inset-y-0 left-0 z-50 w-[min(88vw,320px)] sm:w-96 flex flex-col h-full border-r border-ide-hairline bg-ide-canvas text-ide-primary shadow-2xl transition-transform duration-150 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none'
        }`;

    return (
      <>
        {/* Desktop (>=1024px) 56px Collapsed Icon Rail when Question Bank is closed */}
        {showRailOnDesktop && !isOpen && (
          <aside
            aria-label="Collapsed Question Bank Rail"
            className="hidden lg:flex flex-col items-center justify-between w-14 shrink-0 h-full border-r border-ide-hairline bg-ide-surface text-ide-primary py-2.5 select-none z-20"
          >
            <div className="flex flex-col items-center gap-2 w-full">
              {/* Expand Question Bank Button */}
              <button
                onClick={onOpen}
                title="Expand Question Bank (Alt+B)"
                aria-label="Expand Question Bank"
                className="w-10 h-10 flex items-center justify-center border border-ide-hairline bg-ide-editor text-ide-primary hover:border-flame-500 transition-colors cursor-pointer"
              >
                <PanelLeftOpen className="w-4 h-4 text-flame-500" />
              </button>

              <div className="w-8 border-b ledger-rule my-0.5" />

              {/* Difficulty Filter Quick Icons with Tooltips */}
              {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((diff) => {
                const isSelected = selectedDifficulty === diff;
                return (
                  <button
                    key={diff}
                    onClick={() => {
                      setSelectedDifficulty(
                        selectedDifficulty === diff ? 'All' : diff
                      );
                      if (onOpen) onOpen();
                    }}
                    title={`Filter ${diff} questions (${difficultyCounts[diff] || 0})`}
                    aria-label={`Filter ${diff} questions`}
                    className={`w-10 h-10 flex flex-col items-center justify-center border text-[10px] font-mono transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-flame-500 bg-ide-active text-ide-primary font-bold'
                        : 'border-ide-hairline bg-ide-editor text-ide-secondary hover:text-ide-primary'
                    }`}
                  >
                    <DifficultyHeat difficulty={diff} showLabel={false} />
                    <span className="text-[9px] tabular-nums mt-0.5">
                      {difficultyCounts[diff]}
                    </span>
                  </button>
                );
              })}

              <button
                onClick={onRandomQuestion}
                title="Random SQL Problem"
                aria-label="Random SQL Problem"
                className="w-10 h-10 flex items-center justify-center border border-ide-hairline bg-ide-editor text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Bottom Active Question Status Indicator */}
            {activeQuestion && (
              <div className="flex flex-col items-center gap-1.5 w-full pt-2 border-t ledger-rule">
                <button
                  onClick={onOpen}
                  aria-label={`Active question ${activeQuestion.id}: ${activeQuestion.title}`}
                  title={`Active: ${activeQuestion.id} · ${activeQuestion.title} (${
                    isCurrentSolved ? 'Solved' : 'Unsolved'
                  })`}
                  className="w-10 py-1.5 flex flex-col items-center justify-center border border-ide-hairline bg-ide-editor text-[10px] font-mono text-ide-primary hover:border-flame-500 cursor-pointer"
                >
                  <span className="tabular-nums font-bold">
                    {activeQuestion.id.replace('q-', '#')}
                  </span>
                  {isCurrentSolved ? (
                    <CheckCircle2 className="w-3 h-3 text-olive-500 mt-0.5" />
                  ) : (
                    <span className="ide-dot ide-dot-amber mt-1" />
                  )}
                </button>
                <span
                  className="text-[9px] font-mono text-ide-muted tabular-nums"
                  title={`${solvedIds?.size ?? 0} of ${questions.length} solved`}
                >
                  {solvedIds?.size ?? 0}/{questions.length}
                </span>
              </div>
            )}
          </aside>
        )}

        {/* Backdrop for overlay drawer mode or mobile/tablet when pinned */}
        {isOpen && (
          <div
            className={`fixed inset-0 z-40 bg-black/60 transition-opacity duration-150 cursor-pointer ${
              isPinned ? 'lg:hidden' : ''
            }`}
            onClick={onClose}
            aria-label="Close Problem Drawer"
          />
        )}

        {/* Single Unified Drawer / Pinned Sidebar */}
        <aside className={asideClasses} aria-label="Question Bank Drawer">
          {/* Header */}
          <div className="p-3 border-b ledger-rule bg-ide-surface flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-flame-500 shrink-0" />
                <h2 className="text-xs font-bold tracking-tight uppercase font-mono text-ide-primary truncate">
                  Question Bank
                </h2>
                <span className="text-[11px] font-mono text-ide-muted tabular-nums shrink-0">
                  ({questions.length})
                </span>
              </div>
              <p className="text-[10px] font-mono text-ide-muted mt-0.5 truncate">
                SQLite In-Browser Engine · Instant Execution
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {/* Dock/Pin Toggle (Desktop only) */}
              <button
                onClick={handleTogglePin}
                title={
                  isPinned
                    ? 'Unpin drawer (float as overlay)'
                    : 'Pin to workspace (dock side-by-side)'
                }
                aria-label={isPinned ? 'Unpin sidebar' : 'Pin sidebar'}
                className={`hidden lg:flex p-1.5 border transition-colors cursor-pointer ${
                  isPinned
                    ? 'text-flame-600 dark:text-flame-400 bg-flame-500/15 border-flame-500/40'
                    : 'border-transparent text-ide-secondary hover:text-ide-primary hover:bg-ide-editor'
                }`}
              >
                {isPinned ? (
                  <PinOff className="w-3.5 h-3.5" />
                ) : (
                  <Pin className="w-3.5 h-3.5" />
                )}
              </button>

              {/* Random Question Pick */}
              <button
                onClick={() => {
                  onRandomQuestion();
                  if (!isPinned) onClose();
                }}
                title="Pick a random question"
                aria-label="Pick random question"
                className="min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 p-2 lg:p-1.5 flex items-center justify-center text-ide-secondary hover:text-ide-primary hover:bg-ide-editor transition-colors cursor-pointer"
              >
                <Shuffle className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
              </button>

              {/* Collapse to 56px Rail / Close Drawer Button */}
              <button
                onClick={onClose}
                title="Collapse Question Bank (Esc / Alt+B)"
                aria-label="Collapse Question Bank"
                className="min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 p-2 lg:p-1.5 flex items-center justify-center text-ide-secondary hover:text-ide-primary hover:bg-ide-editor transition-colors cursor-pointer"
              >
                {isPinned ? (
                  <PanelLeftClose className="w-4 h-4" />
                ) : (
                  <X className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Filter Controls */}
          <div className="p-2.5 border-b ledger-rule bg-ide-canvas space-y-2 shrink-0">
            {/* Search bar */}
            <div className="relative flex items-center">
              <Search className="absolute left-2.5 w-3.5 h-3.5 text-ide-muted pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, topic, domain, ID..."
                aria-label="Search questions"
                className="w-full min-h-[44px] lg:min-h-0 pl-8 pr-8 py-2 lg:py-1 text-xs border border-ide-hairline bg-ide-editor text-ide-primary placeholder-ide-muted font-mono outline-none transition-colors"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-1 min-h-[36px] min-w-[36px] flex items-center justify-center text-ide-secondary hover:text-ide-primary cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Segmented Filter Controls for Difficulty with Heat Flame Glyphs */}
            <div className="grid grid-cols-4 gap-1 p-1 border border-ide-hairline bg-ide-surface">
              {(['All', 'Easy', 'Medium', 'Hard'] as const).map((diff) => {
                const isSelected = selectedDifficulty === diff;

                return (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setSelectedDifficulty(diff)}
                    className={`min-w-0 overflow-hidden py-1.5 px-1 text-[11px] font-mono transition-colors text-center flex flex-col items-center justify-center gap-0.5 border cursor-pointer ${
                      isSelected
                        ? 'bg-ide-editor text-ide-primary font-bold border-ide-subtle shadow-2xs'
                        : 'border-transparent text-ide-secondary hover:text-ide-primary hover:bg-ide-editor/50'
                    }`}
                  >
                    <span className="inline-flex items-center justify-center gap-0.5 max-w-full leading-tight">
                      {diff !== 'All' && (
                        <DifficultyHeat
                          difficulty={diff}
                          showLabel={false}
                          compact
                        />
                      )}
                      <span className="truncate">{diff}</span>
                    </span>
                    <span className="opacity-65 text-[10px] leading-tight tabular-nums">
                      ({difficultyCounts[diff] || 0})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Topic and Database Selectors */}
            <div className="grid grid-cols-2 gap-1.5">
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                aria-label="Filter by topic"
                className="w-full min-h-[44px] lg:min-h-0 p-1.5 lg:p-1 text-[11px] border border-ide-hairline bg-ide-editor text-ide-primary font-mono outline-none truncate cursor-pointer"
              >
                <option value="All">All Topics</option>
                {topics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              <select
                value={selectedDatabase}
                onChange={(e) => setSelectedDatabase(e.target.value)}
                aria-label="Filter by schema"
                className="w-full min-h-[44px] lg:min-h-0 p-1.5 lg:p-1 text-[11px] border border-ide-hairline bg-ide-editor text-ide-primary font-mono outline-none truncate cursor-pointer"
              >
                <option value="All">All Schemas</option>
                {databases.map((db) => (
                  <option key={db} value={db}>
                    {db}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Count Line */}
          <div className="px-3 py-1.5 text-[11px] font-mono border-b ledger-rule bg-ide-surface text-ide-muted flex justify-between items-center shrink-0">
            <span className="tabular-nums">
              {filteredQuestions.length} questions listed
            </span>
            {(search ||
              selectedDifficulty !== 'All' ||
              selectedTopic !== 'All' ||
              selectedDatabase !== 'All') && (
              <button
                onClick={() => {
                  setSearch('');
                  setSelectedDifficulty('All');
                  setSelectedTopic('All');
                  setSelectedDatabase('All');
                }}
                className="min-h-[36px] lg:min-h-0 px-1 text-flame-600 dark:text-flame-400 hover:underline font-semibold cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>

          {/* Question List in Natural Flow with content-visibility: auto */}
          <div
            ref={listContainerRef}
            data-lenis-prevent
            onKeyDown={handleKeyDown}
            tabIndex={0}
            role="region"
            aria-label="Question list"
            className="flex-1 overflow-y-auto divide-y divide-ide-hairline focus:outline-none"
          >
            {filteredQuestions.length === 0 ? (
              <div className="p-8 text-center text-xs text-ide-muted font-mono">
                No questions match the active criteria.
              </div>
            ) : (
              <div className="flex flex-col">
                {filteredQuestions.map((q) => {
                  const isSelected = q.id === currentQuestionId;
                  const domain = q.domain || getQuestionDomain(q);

                  return (
                    <Link
                      key={q.id}
                      ref={isSelected ? activeItemRef : undefined}
                      to={`/problems/${getSlug(q)}`}
                      onClick={() => {
                        onSelectQuestion(q);
                        if (!isPinned) {
                          onClose();
                        }
                      }}
                      className={`min-h-[72px] flex flex-col justify-center px-2.5 py-2 text-left cursor-pointer transition-colors border-b ledger-rule border-l-2 sidebar-question-row ${
                        isSelected
                          ? 'bg-ide-active border-l-flame-500 text-ide-primary'
                          : 'border-l-transparent hover:bg-ide-surface text-ide-secondary'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1 text-[11px] font-mono">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-bold text-ide-primary shrink-0 tabular-nums">
                            {q.id}
                          </span>
                          <span aria-hidden="true" className="text-ide-muted">
                            ·
                          </span>
                          <DifficultyHeat difficulty={q.difficulty} compact />
                          <span aria-hidden="true" className="text-ide-muted">
                            ·
                          </span>
                          <span className="truncate text-ide-secondary font-sans text-[10px]">
                            {domain}
                          </span>
                        </div>

                        {solvedIds?.has(q.id) && (
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-olive-600 dark:text-olive-400 shrink-0"
                            aria-label="Solved"
                          />
                        )}
                      </div>

                      <h4
                        className={`text-xs line-clamp-1 mb-0.5 ${
                          isSelected
                            ? 'font-bold text-ide-primary'
                            : 'font-medium text-ide-primary'
                        }`}
                      >
                        {q.title}
                      </h4>

                      <div className="flex items-center gap-1.5 text-[11px] font-mono text-ide-muted truncate">
                        <span className="truncate">{q.topic}</span>
                        <span aria-hidden="true">·</span>
                        <span className="shrink-0">{q.databaseId}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </>
    );
  }
);

