import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
} from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { safeLocalStorage as localStorage } from '../utils/safeStorage';
import type { LenisRef } from 'lenis/react';
import {
  SmoothScrollArea,
  scrollElementWithLenis,
  useSmoothScroll,
} from './SmoothScroll';
import {
  Search,
  Star,
  CheckSquare,
  Square,
  Play,
  Copy,
  Check,
  Terminal,
  Printer,
  Zap,
  BookOpen,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  AlertTriangle,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Layers,
  ArrowRight,
  FileText,
  X,
} from 'lucide-react';
import {
  allCheatSections,
  CHEATSHEET_DEMO_SCHEMA_SQL,
  CheatSection,
  Block,
  CodeBlock,
  QuizBlock,
  extractAllFlashcards,
  FlashcardItem,
  getCheatSectionById,
} from '../data/cheatsheet';
import {
  createDatabaseInstance,
  DatabaseInstance,
} from '../engine/sqlEngine';
import { ExecutionResult } from '../types/sql';
import { allQuestions } from '../data/questions';
import { getSlug } from '../utils/slug';
import {
  applyRouteSeo,
  buildCheatsheetSectionSeo,
  buildNotFoundSeo,
} from '../utils/seo';
import { CheatsheetDiagram } from './CheatsheetDiagrams';
import { NotFoundPage } from './RoutePages';

export const CHEATSHEET_REVISED_STORAGE_KEY = 'queryforge_cheatsheet_revised';
export const CHEATSHEET_BOOKMARKS_STORAGE_KEY =
  'queryforge_cheatsheet_bookmarks';
export const CHEATSHEET_FLASHCARDS_STORAGE_KEY =
  'queryforge_cheatsheet_flashcards';

interface FlashcardStats {
  easyCount: number;
  hardCount: number;
  lastRated?: 'easy' | 'hard';
}

type FlashcardMap = Record<string, FlashcardStats>;

/**
 * Highlights matching search substrings inside plain text without dangerouslySetInnerHTML.
 */
function renderHighlightedText(
  text: string,
  searchQuery: string
): React.ReactNode {
  const q = searchQuery.trim();
  if (!q || q.length < 2) return text;

  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);

  if (parts.length === 1) return text;

  return parts.map((part, i) =>
    regex.test(part) ? (
      <mark
        key={i}
        className="bg-flame-500/35 text-ide-primary font-semibold px-0.5"
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
}

function sectionMatchesSearch(section: CheatSection, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  if (
    section.title.toLowerCase().includes(q) ||
    section.summary.toLowerCase().includes(q) ||
    section.tags.some((t) => t.toLowerCase().includes(q)) ||
    section.relatedTopics.some((t) => t.toLowerCase().includes(q))
  ) {
    return true;
  }

  return section.blocks.some((b) => blockMatchesSearch(b, q));
}

function blockMatchesSearch(block: Block, q: string): boolean {
  if (!q) return true;
  if (block.title.toLowerCase().includes(q)) return true;

  switch (block.type) {
    case 'bullets':
      return (
        block.items.some((item) => item.toLowerCase().includes(q)) ||
        Boolean(block.dialectNote?.toLowerCase().includes(q))
      );
    case 'table':
      return (
        block.headers.some((h) => h.toLowerCase().includes(q)) ||
        block.rows.some((r) => r.some((c) => c.toLowerCase().includes(q))) ||
        Boolean(block.dialectNote?.toLowerCase().includes(q))
      );
    case 'code':
      return (
        block.code.toLowerCase().includes(q) ||
        Boolean(block.caption?.toLowerCase().includes(q)) ||
        Boolean(block.dialectNote?.toLowerCase().includes(q))
      );
    case 'formula':
      return (
        block.expression.toLowerCase().includes(q) ||
        Boolean(block.workedExample?.toLowerCase().includes(q)) ||
        Boolean(
          block.variables?.some(
            (v) =>
              v.symbol.toLowerCase().includes(q) ||
              v.meaning.toLowerCase().includes(q)
          )
        )
      );
    case 'definition':
      return block.terms.some(
        (t) =>
          t.term.toLowerCase().includes(q) ||
          t.definition.toLowerCase().includes(q) ||
          Boolean(t.dialectNote?.toLowerCase().includes(q))
      );
    case 'diagram':
      return block.caption.toLowerCase().includes(q);
    case 'compare':
      return (
        block.leftTitle.toLowerCase().includes(q) ||
        block.rightTitle.toLowerCase().includes(q) ||
        block.rows.some(
          (r) =>
            r.aspect.toLowerCase().includes(q) ||
            r.left.toLowerCase().includes(q) ||
            r.right.toLowerCase().includes(q)
        )
      );
    case 'pitfall':
      return block.items.some(
        (i) =>
          i.trap.toLowerCase().includes(q) ||
          i.fix.toLowerCase().includes(q) ||
          Boolean(i.dialectNote?.toLowerCase().includes(q))
      );
    case 'tip':
      return block.items.some(
        (i) =>
          i.question.toLowerCase().includes(q) ||
          i.answer.toLowerCase().includes(q)
      );
    case 'quiz':
      return block.questions.some(
        (qq) =>
          qq.question.toLowerCase().includes(q) ||
          qq.explanation.toLowerCase().includes(q) ||
          qq.options.some((o) => o.toLowerCase().includes(q))
      );
  }
}

interface RunnableSqlSnippetProps {
  block: CodeBlock;
  searchQuery: string;
  onExecuteSql: (sql: string) => Promise<ExecutionResult>;
}

const RunnableSqlSnippet: React.FC<RunnableSqlSnippetProps> = ({
  block,
  searchQuery,
  onExecuteSql,
}) => {
  const navigate = useNavigate();
  const [sqlText, setSqlText] = useState(block.code);
  const [isEditing, setIsEditing] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState<ExecutionResult | null>(null);

  const handleRun = async () => {
    setIsRunning(true);
    try {
      const res = await onExecuteSql(sqlText);
      setResult(res);
    } finally {
      setIsRunning(false);
    }
  };

  const handleCopy = () => {
    void navigator.clipboard.writeText(sqlText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleOpenInPlayground = () => {
    navigate(`/playground?sql=${encodeURIComponent(sqlText)}`);
  };

  return (
    <div className="border border-ide-hairline bg-ide-editor overflow-hidden print-break-inside-avoid">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-ide-hairline bg-ide-surface">
        <div className="flex items-center gap-2 text-xs font-mono font-semibold text-ide-primary min-w-0">
          <Terminal className="w-3.5 h-3.5 text-flame-500 shrink-0" />
          <span className="truncate">
            {renderHighlightedText(block.title, searchQuery)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] print:hidden">
          {block.language === 'sql' && (
            <>
              <button
                type="button"
                onClick={() => void handleRun()}
                disabled={isRunning}
                className="min-h-[34px] lg:min-h-[28px] btn-forge-primary inline-flex items-center gap-1 px-2.5 py-0.5 cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{isRunning ? 'Running...' : 'Run'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsEditing((prev) => !prev)}
                className="min-h-[34px] lg:min-h-[28px] px-2 py-0.5 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer"
              >
                {isEditing ? 'Done editing' : 'Edit SQL'}
              </button>

              {sqlText !== block.code && (
                <button
                  type="button"
                  onClick={() => {
                    setSqlText(block.code);
                    setResult(null);
                  }}
                  title="Reset snippet to original"
                  aria-label="Reset snippet to original"
                  className="min-h-[34px] lg:min-h-[28px] px-2 py-0.5 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[34px] lg:min-h-[28px] inline-flex items-center gap-1 px-2 py-0.5 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-olive-500" />
                <span className="text-olive-500">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </>
            )}
          </button>

          {block.language === 'sql' && (
            <button
              type="button"
              onClick={handleOpenInPlayground}
              className="min-h-[34px] lg:min-h-[28px] inline-flex items-center gap-1 px-2 py-0.5 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer"
            >
              <span>Open in playground</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {block.caption && (
        <div className="px-3 py-1.5 text-[11px] text-ide-secondary border-b ledger-rule bg-ide-canvas/50">
          {renderHighlightedText(block.caption, searchQuery)}
        </div>
      )}

      {isEditing ? (
        <textarea
          value={sqlText}
          onChange={(e) => setSqlText(e.target.value)}
          rows={Math.max(4, sqlText.split('\n').length)}
          aria-label={`Edit SQL for ${block.title}`}
          className="w-full p-3 font-mono text-xs bg-ide-editor text-ide-primary outline-none border-b border-ide-hairline resize-y"
        />
      ) : (
        <pre className="p-3 font-mono text-xs leading-relaxed text-ide-primary overflow-x-auto select-text">
          <code>{renderHighlightedText(sqlText, searchQuery)}</code>
        </pre>
      )}

      {block.dialectNote && (
        <div className="px-3 py-1.5 border-t ledger-rule bg-ide-surface/60 text-[11px] font-mono text-ide-secondary">
          <span className="font-bold text-flame-600 dark:text-flame-400">
            DBMS Dialect Note:{' '}
          </span>
          {renderHighlightedText(block.dialectNote, searchQuery)}
        </div>
      )}

      {/* Live Execution Results Drawer */}
      {result && (
        <div className="border-t border-ide-hairline bg-ide-canvas p-3 space-y-2 print:hidden">
          <div className="flex items-center justify-between text-[11px] font-mono">
            {result.success ? (
              <span className="text-olive-600 dark:text-olive-400 font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  Returned {result.rowCount} row{result.rowCount === 1 ? '' : 's'}{' '}
                  in {result.executionTimeMs} ms (SQLite Demo Schema)
                </span>
              </span>
            ) : (
              <span className="text-crimson-500 font-semibold flex items-center gap-1.5">
                <XCircle className="w-3.5 h-3.5" />
                <span>Execution Error</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => setResult(null)}
              className="text-ide-muted hover:text-ide-primary cursor-pointer"
            >
              Close output
            </button>
          </div>

          {!result.success ? (
            <pre className="p-2.5 border border-crimson-500/40 bg-crimson-500/10 text-crimson-500 font-mono text-xs whitespace-pre-wrap">
              {result.error}
            </pre>
          ) : result.columns.length === 0 ? (
            <div className="text-xs font-mono text-ide-secondary">
              Statement executed successfully (0 columns returned).
            </div>
          ) : (
            <div className="overflow-x-auto border border-ide-hairline bg-ide-editor">
              <table className="w-full text-left font-mono text-xs forge-zebra-table">
                <thead>
                  <tr className="border-b border-ide-hairline bg-ide-surface text-ide-secondary">
                    {result.columns.map((col, idx) => (
                      <th key={idx} className="px-2.5 py-1.5 font-semibold">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.values.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className="border-b border-ide-hairline last:border-0"
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="px-2.5 py-1.5 tabular-nums whitespace-nowrap"
                        >
                          {cell === null ? (
                            <span className="italic text-ide-muted">NULL</span>
                          ) : (
                            String(cell)
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface InlineQuizProps {
  block: QuizBlock;
  searchQuery: string;
}

const InlineQuiz: React.FC<InlineQuizProps> = ({ block, searchQuery }) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>(
    {}
  );

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = block.questions.filter(
    (q) => selectedAnswers[q.id] === q.correctIndex
  ).length;

  return (
    <div className="border border-ide-hairline bg-ide-surface p-4 space-y-4 print-break-inside-avoid">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b ledger-rule">
        <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-ide-primary">
          <HelpCircle className="w-4 h-4 text-flame-500 shrink-0" />
          <span>{renderHighlightedText(block.title, searchQuery)}</span>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="text-ide-secondary tabular-nums">
            Score: <strong className="text-ide-primary">{correctCount}</strong> /{' '}
            {block.questions.length}
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => setSelectedAnswers({})}
              className="px-2 py-0.5 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-[11px] text-ide-secondary hover:text-ide-primary cursor-pointer print:hidden"
            >
              Reset Quiz
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {block.questions.map((q, qIdx) => {
          const chosen = selectedAnswers[q.id];
          const isAnswered = chosen !== undefined;
          const isCorrect = chosen === q.correctIndex;

          return (
            <div
              key={q.id}
              className="p-3.5 border border-ide-hairline bg-ide-editor space-y-2.5"
            >
              <div className="text-xs sm:text-sm font-semibold text-ide-primary leading-snug">
                <span className="font-mono text-flame-600 dark:text-flame-400 mr-1.5">
                  Q{qIdx + 1}.
                </span>
                {renderHighlightedText(q.question, searchQuery)}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, optIdx) => {
                  const isThisSelected = chosen === optIdx;
                  const isThisCorrect = optIdx === q.correctIndex;

                  let btnStyle =
                    'border-ide-hairline bg-ide-canvas hover:bg-ide-surface text-ide-primary';
                  if (isAnswered) {
                    if (isThisCorrect) {
                      btnStyle =
                        'border-olive-600 bg-olive-500/15 text-ide-primary font-semibold';
                    } else if (isThisSelected) {
                      btnStyle =
                        'border-crimson-600 bg-crimson-500/15 text-ide-primary';
                    } else {
                      btnStyle =
                        'border-ide-hairline bg-ide-canvas text-ide-muted opacity-75';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() =>
                        setSelectedAnswers((prev) => ({
                          ...prev,
                          [q.id]: optIdx,
                        }))
                      }
                      className={`min-h-[40px] text-left px-3 py-2 border text-xs font-sans flex items-start gap-2 transition-colors cursor-pointer ${btnStyle}`}
                    >
                      <span className="font-mono font-bold text-[11px] text-ide-muted shrink-0 mt-0.5">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      <span className="flex-1">
                        {renderHighlightedText(opt, searchQuery)}
                      </span>
                      {isAnswered && isThisCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-olive-600 dark:text-olive-400 shrink-0 mt-0.5" />
                      )}
                      {isAnswered && isThisSelected && !isThisCorrect && (
                        <XCircle className="w-4 h-4 text-crimson-500 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`p-2.5 border text-xs leading-relaxed font-sans ${
                    isCorrect
                      ? 'border-olive-600/40 bg-olive-500/10 text-ide-primary'
                      : 'border-flame-500/40 bg-flame-500/10 text-ide-primary'
                  }`}
                >
                  <span className="font-mono font-bold mr-1.5">
                    {isCorrect ? '✓ Correct:' : '✗ Explanation:'}
                  </span>
                  {renderHighlightedText(q.explanation, searchQuery)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export interface CheatsheetViewProps {
  isDark?: boolean;
}

export const CheatsheetView: React.FC<CheatsheetViewProps> = () => {
  const { sectionId } = useParams<{ sectionId?: string }>();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [revisionMode, setRevisionMode] = useState(false);
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [ultraQuickMode, setUltraQuickMode] = useState(false);
  const [flashcardsOpen, setFlashcardsOpen] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const [activeSpySectionId, setActiveSpySectionId] = useState<string>(
    sectionId || allCheatSections[0].id
  );

  // Persisted Revised Sections
  const [revisedIds, setRevisedIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(CHEATSHEET_REVISED_STORAGE_KEY);
      if (raw) return new Set(JSON.parse(raw) as string[]);
    } catch {
      // ignore
    }
    return new Set<string>();
  });

  // Persisted Bookmarked Sections
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(CHEATSHEET_BOOKMARKS_STORAGE_KEY);
      if (raw) return new Set(JSON.parse(raw) as string[]);
    } catch {
      // ignore
    }
    return new Set<string>();
  });

  // Persisted Spaced Flashcard Ratings
  const [flashcardStats, setFlashcardStats] = useState<FlashcardMap>(() => {
    try {
      const raw = localStorage.getItem(CHEATSHEET_FLASHCARDS_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as FlashcardMap;
    } catch {
      // ignore
    }
    return {};
  });

  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const cheatsheetLenisRef = useRef<LenisRef | null>(null);
  const { prefersReducedMotion } = useSmoothScroll();
  const dbInstanceRef = useRef<DatabaseInstance | null>(null);

  // Initialize shared demo SQLite worker lazily on first SQL snippet execution
  const handleExecuteDemoSql = useCallback(
    async (sql: string): Promise<ExecutionResult> => {
      if (!dbInstanceRef.current) {
        dbInstanceRef.current = await createDatabaseInstance('company_hr', {
          customInitSql: CHEATSHEET_DEMO_SCHEMA_SQL,
        });
      }
      return dbInstanceRef.current.exec(sql);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (dbInstanceRef.current) {
        dbInstanceRef.current.close();
        dbInstanceRef.current = null;
      }
    };
  }, []);

  // Update SEO Head tags & LearningResource JSON-LD per sectionId route
  useEffect(() => {
    if (sectionId) {
      const matchedSec = getCheatSectionById(sectionId);
      if (!matchedSec) {
        applyRouteSeo(buildNotFoundSeo(sectionId, 'cheatsheet'));
        return;
      }
      applyRouteSeo(buildCheatsheetSectionSeo(matchedSec));
      return;
    }
    applyRouteSeo(buildCheatsheetSectionSeo(undefined));
  }, [sectionId]);

  // Scroll to target section when navigating to /cheatsheet/:sectionId
  useEffect(() => {
    if (!sectionId) return;
    const matched = getCheatSectionById(sectionId);
    if (!matched) return;
    setActiveSpySectionId(sectionId);

    const timer = window.setTimeout(() => {
      const el = document.getElementById(`cheat-sec-${sectionId}`);
      if (el) {
        scrollElementWithLenis(
          cheatsheetLenisRef.current?.lenis,
          el,
          prefersReducedMotion
        );
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [sectionId, prefersReducedMotion]);

  // Press "/" to focus cheatsheet search input
  useEffect(() => {
    const handleSlashKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener('keydown', handleSlashKey);
    return () => window.removeEventListener('keydown', handleSlashKey);
  }, []);

  // Scroll-spy IntersectionObserver for sticky Table of Contents
  useEffect(() => {
    const rootEl = scrollContainerRef.current;
    if (!rootEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const rawId = visible[0].target.id.replace('cheat-sec-', '');
          if (rawId) setActiveSpySectionId(rawId);
        }
      },
      {
        root: rootEl,
        rootMargin: '-10% 0px -70% 0px',
        threshold: 0.05,
      }
    );

    allCheatSections.forEach((sec) => {
      const el = document.getElementById(`cheat-sec-${sec.id}`);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [searchQuery, onlyBookmarked, ultraQuickMode]);

  const toggleRevised = (id: string) => {
    setRevisedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(
          CHEATSHEET_REVISED_STORAGE_KEY,
          JSON.stringify(Array.from(next))
        );
      } catch {
        // ignore
      }
      return next;
    });
  };

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(
          CHEATSHEET_BOOKMARKS_STORAGE_KEY,
          JSON.stringify(Array.from(next))
        );
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Filtered sections based on search query and bookmark filter
  const visibleSections = useMemo(() => {
    return allCheatSections.filter((sec) => {
      if (onlyBookmarked && !bookmarkedIds.has(sec.id)) return false;
      return sectionMatchesSearch(sec, searchQuery);
    });
  }, [searchQuery, onlyBookmarked, bookmarkedIds]);

  // Spaced Repetition Flashcard Queue: cards rated "hard" have higher weight and appear first/more often
  const flashcardDeck = useMemo<FlashcardItem[]>(() => {
    const baseCards = extractAllFlashcards(
      visibleSections.length > 0 ? visibleSections : allCheatSections
    );
    const weighted: FlashcardItem[] = [];
    baseCards.forEach((card) => {
      const st = flashcardStats[card.id];
      if (st?.lastRated === 'hard') {
        // Hard cards appear twice in the cycle so they repeat more often
        weighted.push(card, card);
      } else {
        weighted.push(card);
      }
    });
    return weighted.sort((a, b) => {
      const aStat = flashcardStats[a.id];
      const bStat = flashcardStats[b.id];
      const aScore = (aStat?.hardCount ?? 0) * 2 - (aStat?.easyCount ?? 0);
      const bScore = (bStat?.hardCount ?? 0) * 2 - (bStat?.easyCount ?? 0);
      return bScore - aScore;
    });
  }, [visibleSections, flashcardStats]);

  const currentFlashcard =
    flashcardDeck[currentCardIdx % Math.max(1, flashcardDeck.length)];

  const handleRateFlashcard = (rating: 'easy' | 'hard') => {
    if (!currentFlashcard) return;
    setFlashcardStats((prev) => {
      const existing = prev[currentFlashcard.id] ?? {
        easyCount: 0,
        hardCount: 0,
      };
      const updated: FlashcardMap = {
        ...prev,
        [currentFlashcard.id]: {
          easyCount:
            rating === 'easy' ? existing.easyCount + 1 : existing.easyCount,
          hardCount:
            rating === 'hard' ? existing.hardCount + 1 : existing.hardCount,
          lastRated: rating,
        },
      };
      try {
        localStorage.setItem(
          CHEATSHEET_FLASHCARDS_STORAGE_KEY,
          JSON.stringify(updated)
        );
      } catch {
        // ignore
      }
      return updated;
    });
    setIsCardFlipped(false);
    setCurrentCardIdx((prev) => (prev + 1) % Math.max(1, flashcardDeck.length));
  };

  const revisionPct = Math.round(
    (revisedIds.size / allCheatSections.length) * 100
  );

  const handleJumpToSection = (id: string) => {
    setActiveSpySectionId(id);
    setMobileTocOpen(false);
    navigate(`/cheatsheet/${id}`, { replace: false });
    const el = document.getElementById(`cheat-sec-${id}`);
    if (el) {
      scrollElementWithLenis(
        cheatsheetLenisRef.current?.lenis,
        el,
        prefersReducedMotion
      );
    }
  };

  if (sectionId && !getCheatSectionById(sectionId)) {
    return <NotFoundPage invalidSectionId={sectionId} />;
  }

  return (
    <SmoothScrollArea
      wrapperRef={scrollContainerRef}
      lenisRef={cheatsheetLenisRef}
      data-route-scroll
      className="flex-1 w-full h-full overflow-y-auto bg-ide-canvas text-ide-primary font-sans cheatsheet-print-root"
    >
      {/* Top Revision Header & Interactive Toolbar */}
      <header className="border-b border-ide-hairline bg-ide-surface forge-blueprint-grid px-4 sm:px-6 py-5 print:bg-transparent print:border-b-2 print:py-2">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 font-mono text-xs text-ide-secondary">
                <span className="font-bold text-flame-600 dark:text-flame-400 uppercase tracking-wider">
                  DBMS &amp; SQL Field Manual
                </span>
                <span aria-hidden="true">·</span>
                <span>14 Exam &amp; Interview Sections</span>
                <span aria-hidden="true">·</span>
                <span>Live SQLite Execution</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-ide-primary">
                Database Systems &amp; SQL{' '}
                <span className="italic text-flame-500">Cheatsheet</span>
              </h1>
            </div>

            {/* Revision Progress Heat-Bar */}
            <div className="w-full lg:w-80 stamp bg-ide-editor p-3 space-y-1.5 print:hidden">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="font-semibold text-ide-primary">
                  Revision Mastery
                </span>
                <span className="tabular-nums text-ide-secondary">
                  <strong className="text-ide-primary">{revisedIds.size}</strong>{' '}
                  / {allCheatSections.length} ({revisionPct}%)
                </span>
              </div>
              <div className="h-2 w-full bg-ide-surface border border-ide-hairline overflow-hidden">
                <div
                  className="h-full heat-bar transition-all duration-200"
                  style={{ width: `${revisionPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Search & Mode Controls Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 pt-1 print:hidden">
            {/* Search Input ("/" to focus) */}
            <div className="relative flex-1 max-w-xl flex items-center border border-ide-hairline bg-ide-editor px-3 py-1.5">
              <Search className="w-4 h-4 text-flame-500 mr-2.5 shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search DBMS and SQL cheatsheet topics, formulas, and SQL patterns"
                placeholder="Search B+ tree, BCNF, 2PL, MVCC, ROW_NUMBER, division... (Press /)"
                className="w-full bg-transparent text-xs sm:text-sm font-mono text-ide-primary outline-none placeholder:text-ide-muted"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear cheatsheet search"
                  className="p-1 text-ide-secondary hover:text-ide-primary cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <kbd className="hidden sm:inline px-1.5 py-0.5 text-[10px] font-mono border border-ide-hairline bg-ide-surface text-ide-muted">
                  /
                </kbd>
              )}
            </div>

            {/* Action & Mode Toggles */}
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
              <button
                type="button"
                onClick={() => {
                  setRevisionMode((prev) => !prev);
                  setUltraQuickMode(false);
                }}
                aria-pressed={revisionMode}
                className={`min-h-[40px] lg:min-h-[34px] px-3 py-1.5 border flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  revisionMode
                    ? 'bg-flame-500 text-[#14110e] border-flame-600 font-bold'
                    : 'bg-ide-editor border-ide-hairline text-ide-secondary hover:text-ide-primary'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Revision Mode</span>
              </button>

              <button
                type="button"
                onClick={() => setFlashcardsOpen((prev) => !prev)}
                aria-pressed={flashcardsOpen}
                className={`min-h-[40px] lg:min-h-[34px] px-3 py-1.5 border flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  flashcardsOpen
                    ? 'bg-flame-500 text-[#14110e] border-flame-600 font-bold'
                    : 'bg-ide-editor border-ide-hairline text-ide-secondary hover:text-ide-primary'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Flashcards</span>
              </button>

              <button
                type="button"
                onClick={() => setOnlyBookmarked((prev) => !prev)}
                aria-pressed={onlyBookmarked}
                className={`min-h-[40px] lg:min-h-[34px] px-3 py-1.5 border flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  onlyBookmarked
                    ? 'bg-flame-500 text-[#14110e] border-flame-600 font-bold'
                    : 'bg-ide-editor border-ide-hairline text-ide-secondary hover:text-ide-primary'
                }`}
              >
                <Star className="w-3.5 h-3.5" />
                <span>Bookmarked ({bookmarkedIds.size})</span>
              </button>

              <button
                type="button"
                onClick={() => setUltraQuickMode((prev) => !prev)}
                aria-pressed={ultraQuickMode}
                className={`min-h-[40px] lg:min-h-[34px] px-3 py-1.5 border flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  ultraQuickMode
                    ? 'bg-flame-500 text-[#14110e] border-flame-600 font-bold'
                    : 'bg-ide-editor border-ide-hairline text-ide-secondary hover:text-ide-primary'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>1-Page Sheet</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="min-h-[40px] lg:min-h-[34px] btn-forge-ink px-3 py-1.5 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / PDF</span>
              </button>
            </div>
          </div>

          {/* Mobile Collapsible Table of Contents Selector (< 1024px) */}
          <div className="lg:hidden pt-1 print:hidden">
            <button
              type="button"
              onClick={() => setMobileTocOpen((prev) => !prev)}
              aria-expanded={mobileTocOpen}
              className="w-full min-h-[44px] px-3 py-2 border border-ide-hairline bg-ide-editor flex items-center justify-between font-mono text-xs text-ide-primary cursor-pointer"
            >
              <span className="truncate">
                Jump to Section ({activeSpySectionId.replace('-', ' ')})
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  mobileTocOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {mobileTocOpen && (
              <div className="mt-1.5 p-2 border border-ide-hairline bg-ide-editor grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-72 overflow-y-auto font-mono text-xs">
                {allCheatSections.map((sec) => {
                  const isActive = activeSpySectionId === sec.id;
                  const isDone = revisedIds.has(sec.id);
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => handleJumpToSection(sec.id)}
                      className={`min-h-[40px] px-2.5 py-1.5 text-left border flex items-center justify-between gap-2 cursor-pointer ${
                        isActive
                          ? 'bg-flame-500 text-[#14110e] border-flame-600 font-bold'
                          : 'bg-ide-surface border-ide-hairline text-ide-secondary hover:text-ide-primary'
                      }`}
                    >
                      <span className="truncate">
                        {sec.number}. {sec.title}
                      </span>
                      {isDone && <span className="shrink-0">✓</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Spaced Repetition Flashcards Deck Drawer */}
      {flashcardsOpen && currentFlashcard && (
        <section
          aria-label="Spaced Repetition Flashcards"
          className="border-b border-ide-hairline bg-ide-surface px-4 sm:px-6 py-5 print:hidden"
        >
          <div className="max-w-3xl mx-auto stamp bg-ide-editor p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b ledger-rule font-mono text-xs">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-flame-500" />
                <span className="font-bold text-ide-primary">
                  Spaced Repetition Flashcards
                </span>
                <span aria-hidden="true" className="text-ide-muted">
                  ·
                </span>
                <span className="text-ide-secondary">
                  {currentFlashcard.sectionNumber}.{' '}
                  {currentFlashcard.sectionTitle}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-ide-secondary tabular-nums">
                  Card {(currentCardIdx % flashcardDeck.length) + 1} of{' '}
                  {flashcardDeck.length}
                </span>
                <button
                  type="button"
                  onClick={() => setFlashcardsOpen(false)}
                  className="text-ide-muted hover:text-ide-primary cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            <div
              role="button"
              tabIndex={0}
              onClick={() => setIsCardFlipped((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  setIsCardFlipped((prev) => !prev);
                }
              }}
              className="min-h-[160px] p-5 border border-ide-hairline bg-ide-canvas hover:bg-ide-surface transition-colors flex flex-col justify-between cursor-pointer select-none"
            >
              <div className="flex items-center justify-between text-[11px] font-mono text-ide-muted">
                <span>
                  {isCardFlipped
                    ? 'DEFINITION & DIALECT NOTES'
                    : 'TERM / CONCEPT (Click to Flip)'}
                </span>
                {flashcardStats[currentFlashcard.id]?.lastRated && (
                  <span
                    className={
                      flashcardStats[currentFlashcard.id].lastRated === 'hard'
                        ? 'text-crimson-500 font-bold'
                        : 'text-olive-500 font-bold'
                    }
                  >
                    Last rated:{' '}
                    {flashcardStats[currentFlashcard.id].lastRated?.toUpperCase()}
                  </span>
                )}
              </div>

              {!isCardFlipped ? (
                <div className="my-4 text-center">
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-ide-primary">
                    {currentFlashcard.term}
                  </h3>
                  <p className="text-xs font-mono text-flame-500 mt-2">
                    Click card or press Space to reveal answer
                  </p>
                </div>
              ) : (
                <div className="my-3 space-y-2.5">
                  <div className="font-mono text-xs font-bold text-flame-500">
                    {currentFlashcard.term}
                  </div>
                  <p className="text-sm text-ide-primary leading-relaxed">
                    {currentFlashcard.definition}
                  </p>
                  {currentFlashcard.dialectNote && (
                    <p className="text-xs font-mono text-ide-secondary pt-1 border-t ledger-rule">
                      <strong className="text-flame-500">Dialect Note: </strong>
                      {currentFlashcard.dialectNote}
                    </p>
                  )}
                </div>
              )}

              <div className="text-[10px] font-mono text-ide-muted text-right">
                Hard cards repeat 2× more frequently in your deck
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsCardFlipped(false);
                    setCurrentCardIdx((prev) =>
                      prev === 0 ? flashcardDeck.length - 1 : prev - 1
                    );
                  }}
                  className="min-h-[38px] px-3 py-1.5 border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary cursor-pointer"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  onClick={() => setIsCardFlipped((prev) => !prev)}
                  className="min-h-[38px] px-3 py-1.5 border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-primary font-semibold cursor-pointer"
                >
                  {isCardFlipped ? 'Show Term' : 'Flip Card'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsCardFlipped(false);
                    setCurrentCardIdx(
                      (prev) => (prev + 1) % flashcardDeck.length
                    );
                  }}
                  className="min-h-[38px] px-3 py-1.5 border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary cursor-pointer"
                >
                  Next →
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleRateFlashcard('hard')}
                  className="min-h-[38px] px-3.5 py-1.5 border border-crimson-600/60 bg-crimson-500/15 hover:bg-crimson-500/25 text-crimson-600 dark:text-crimson-400 font-bold cursor-pointer"
                >
                  Mark Hard (Repeat Soon)
                </button>
                <button
                  type="button"
                  onClick={() => handleRateFlashcard('easy')}
                  className="min-h-[38px] px-3.5 py-1.5 border border-olive-600/60 bg-olive-500/15 hover:bg-olive-500/25 text-olive-700 dark:text-olive-400 font-bold cursor-pointer"
                >
                  Mark Easy (Got It)
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Ultra-Quick 1-Page Printable Cram Sheet Mode */}
      {ultraQuickMode ? (
        <main className="max-w-7xl mx-auto p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b-2 border-ide-hairline pb-3">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-ide-primary">
                Ultra-Quick 1-Page DBMS &amp; SQL Cram Sheet
              </h2>
              <p className="text-xs font-mono text-ide-secondary">
                All 14 30-second rules, core formulas, and high-frequency exam
                traps condensed onto a single printable grid.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setUltraQuickMode(false)}
              className="min-h-[36px] px-3 py-1 border border-ide-hairline bg-ide-surface text-xs font-mono text-ide-primary cursor-pointer print:hidden"
            >
              Back to Full Guide
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {allCheatSections.map((sec) => {
              const formulas = sec.blocks.filter((b) => b.type === 'formula');
              const pitfalls = sec.blocks.filter((b) => b.type === 'pitfall');
              return (
                <article
                  key={sec.id}
                  className="p-3.5 border border-ide-hairline bg-ide-editor space-y-2 print-break-inside-avoid"
                >
                  <div className="flex items-center justify-between gap-2 border-b ledger-rule pb-1.5">
                    <h3 className="font-mono text-xs font-bold text-ide-primary">
                      <span className="text-flame-500 mr-1">{sec.number}.</span>
                      {sec.title}
                    </h3>
                    <span className="font-mono text-[10px] text-ide-muted">
                      {sec.tags.slice(0, 3).join(' · ')}
                    </span>
                  </div>
                  <p className="text-xs text-ide-secondary leading-snug">
                    {sec.summary}
                  </p>
                  {formulas.map((f, idx) =>
                    f.type === 'formula' ? (
                      <div
                        key={idx}
                        className="p-1.5 bg-ide-surface border border-ide-hairline font-mono text-[11px] text-ide-primary"
                      >
                        <strong className="text-flame-500">{f.title}: </strong>
                        {f.expression}
                      </div>
                    ) : null
                  )}
                  {pitfalls[0]?.type === 'pitfall' && pitfalls[0].items[0] && (
                    <div className="text-[11px] font-sans text-ide-secondary">
                      <strong className="font-mono text-crimson-500">
                        Watch out:{' '}
                      </strong>
                      {pitfalls[0].items[0].trap}{' '}
                      <strong className="font-mono text-olive-600 dark:text-olive-400">
                        Fix:{' '}
                      </strong>
                      {pitfalls[0].items[0].fix}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </main>
      ) : (
        /* Standard Two-Column Layout: Sticky Left TOC + Main Content Sections */
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6 items-start">
          {/* Left Sticky Table of Contents (Desktop >= 1024px) */}
          <aside
            aria-label="Cheatsheet Table of Contents"
            className="hidden lg:block w-72 shrink-0 sticky top-4 border border-ide-hairline bg-ide-surface p-3 space-y-2 print:hidden"
          >
            <div className="flex items-center justify-between px-1 pb-2 border-b ledger-rule font-mono text-xs">
              <span className="font-bold uppercase tracking-wider text-ide-primary">
                Contents (14)
              </span>
              <span className="text-[11px] text-ide-muted tabular-nums">
                {revisedIds.size}/14 done
              </span>
            </div>

            <nav className="space-y-0.5 font-mono text-xs max-h-[calc(100dvh-12rem)] overflow-y-auto pr-1">
              {allCheatSections.map((sec) => {
                const isActive = activeSpySectionId === sec.id;
                const isRevised = revisedIds.has(sec.id);
                const isBookmarked = bookmarkedIds.has(sec.id);

                return (
                  <Link
                    key={sec.id}
                    to={`/cheatsheet/${sec.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleJumpToSection(sec.id);
                    }}
                    className={`w-full px-2.5 py-2 flex items-center justify-between gap-2 transition-colors ${
                      isActive
                        ? 'bg-flame-500 text-[#14110e] font-bold'
                        : 'text-ide-secondary hover:text-ide-primary hover:bg-ide-editor'
                    }`}
                  >
                    <span className="truncate">
                      <span
                        className={
                          isActive
                            ? 'text-[#14110e] mr-1.5'
                            : 'text-ide-muted mr-1.5'
                        }
                      >
                        {sec.number}.
                      </span>
                      {sec.title}
                    </span>

                    <span className="flex items-center gap-1 shrink-0 text-[11px]">
                      {isBookmarked && (
                        <span
                          className={
                            isActive ? 'text-[#14110e]' : 'text-flame-500'
                          }
                        >
                          ★
                        </span>
                      )}
                      {isRevised && (
                        <span
                          className={
                            isActive ? 'text-[#14110e]' : 'text-olive-500'
                          }
                        >
                          ✓
                        </span>
                      )}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </aside>

          {/* Right Main Sections Column */}
          <main className="flex-1 min-w-0 w-full space-y-8">
            {visibleSections.length === 0 ? (
              <div className="stamp bg-ide-editor p-8 text-center space-y-3">
                <p className="font-display text-xl font-bold text-ide-primary">
                  No cheatsheet sections matched your filter
                </p>
                <p className="text-xs font-mono text-ide-secondary">
                  Try clearing your search query or disabling the Bookmarked
                  filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setOnlyBookmarked(false);
                  }}
                  className="min-h-[40px] btn-forge-primary px-4 py-1.5 font-mono text-xs cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              visibleSections.map((section) => {
                const isRevised = revisedIds.has(section.id);
                const isBookmarked = bookmarkedIds.has(section.id);
                const primaryPracticeTopic = section.relatedTopics[0];
                const relatedQuestions = (section.relatedQuestionIds ?? [])
                  .map((qId) => allQuestions.find((q) => q.id === qId))
                  .filter(Boolean);

                // In Revision Mode, display only formulas and pitfalls below the 30-second summary
                const blocksToRender = revisionMode
                  ? section.blocks.filter(
                      (b) => b.type === 'formula' || b.type === 'pitfall'
                    )
                  : section.blocks;

                return (
                  <section
                    key={section.id}
                    id={`cheat-sec-${section.id}`}
                    className="scroll-mt-4 border border-ide-hairline bg-ide-surface p-4 sm:p-6 space-y-5 cheatsheet-section-print"
                  >
                    {/* Section Top Header & Actions */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3.5 border-b ledger-rule">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-ide-muted">
                          <span className="font-bold text-flame-600 dark:text-flame-400">
                            SECTION {section.number}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {section.tags
                              .map((t) => t)
                              .join(' · ')}
                          </span>
                        </div>

                        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-ide-primary">
                          <Link
                            to={`/cheatsheet/${section.id}`}
                            className="hover:underline"
                          >
                            {renderHighlightedText(section.title, searchQuery)}
                          </Link>
                        </h2>
                      </div>

                      {/* Section Action Controls */}
                      <div className="flex flex-wrap items-center gap-2 font-mono text-xs shrink-0 print:hidden">
                        <button
                          type="button"
                          onClick={() => toggleRevised(section.id)}
                          aria-pressed={isRevised}
                          className={`min-h-[38px] lg:min-h-[32px] px-2.5 py-1 border flex items-center gap-1.5 transition-colors cursor-pointer ${
                            isRevised
                              ? 'border-olive-600 bg-olive-500/15 text-olive-700 dark:text-olive-400 font-bold'
                              : 'border-ide-hairline bg-ide-editor text-ide-secondary hover:text-ide-primary'
                          }`}
                        >
                          {isRevised ? (
                            <CheckSquare className="w-3.5 h-3.5" />
                          ) : (
                            <Square className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {isRevised ? 'Revised' : 'Mark as revised'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleBookmark(section.id)}
                          aria-label={
                            isBookmarked
                              ? `Remove bookmark from ${section.title}`
                              : `Bookmark ${section.title}`
                          }
                          aria-pressed={isBookmarked}
                          className={`min-h-[38px] lg:min-h-[32px] px-2.5 py-1 border flex items-center gap-1 transition-colors cursor-pointer ${
                            isBookmarked
                              ? 'border-flame-500 bg-flame-500/15 text-flame-600 dark:text-flame-400 font-bold'
                              : 'border-ide-hairline bg-ide-editor text-ide-secondary hover:text-ide-primary'
                          }`}
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              isBookmarked ? 'fill-current' : ''
                            }`}
                          />
                          <span>Bookmark</span>
                        </button>

                        {primaryPracticeTopic && (
                          <Link
                            to={`/problems?topic=${encodeURIComponent(
                              primaryPracticeTopic
                            )}`}
                            className="min-h-[38px] lg:min-h-[32px] btn-forge-primary px-3 py-1 inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>Practice this</span>
                          </Link>
                        )}
                      </div>
                    </div>

                    {/* "Remember in 30 Seconds" Summary Callout */}
                    <div className="stamp bg-ide-editor p-4 space-y-1.5">
                      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-flame-600 dark:text-flame-400 font-bold">
                        <span>⚡ Remember in 30 Seconds</span>
                        <span>High-Yield Summary</span>
                      </div>
                      <p className="text-xs sm:text-sm text-ide-primary leading-relaxed font-sans">
                        {renderHighlightedText(section.summary, searchQuery)}
                      </p>
                    </div>

                    {/* Section Content Blocks */}
                    <div className="space-y-5">
                      {blocksToRender.map((block, bIdx) => {
                        switch (block.type) {
                          case 'bullets':
                            return (
                              <div
                                key={bIdx}
                                className="border border-ide-hairline bg-ide-editor p-4 space-y-2.5 print-break-inside-avoid"
                              >
                                <h3 className="font-mono text-xs sm:text-sm font-bold text-ide-primary">
                                  {renderHighlightedText(
                                    block.title,
                                    searchQuery
                                  )}
                                </h3>
                                <ul className="space-y-2 text-xs sm:text-sm text-ide-secondary leading-relaxed list-disc pl-5">
                                  {block.items.map((item, iIdx) => (
                                    <li key={iIdx} className="text-ide-primary">
                                      {renderHighlightedText(item, searchQuery)}
                                    </li>
                                  ))}
                                </ul>
                                {block.dialectNote && (
                                  <div className="pt-2 border-t ledger-rule text-xs font-mono text-ide-secondary">
                                    <strong className="text-flame-600 dark:text-flame-400">
                                      DBMS Dialect Note:{' '}
                                    </strong>
                                    {renderHighlightedText(
                                      block.dialectNote,
                                      searchQuery
                                    )}
                                  </div>
                                )}
                              </div>
                            );

                          case 'definition':
                            return (
                              <div
                                key={bIdx}
                                className="border border-ide-hairline bg-ide-editor p-4 space-y-3 print-break-inside-avoid"
                              >
                                <h3 className="font-mono text-xs sm:text-sm font-bold text-ide-primary pb-2 border-b ledger-rule">
                                  {renderHighlightedText(
                                    block.title,
                                    searchQuery
                                  )}
                                </h3>
                                <dl className="grid grid-cols-1 gap-3">
                                  {block.terms.map((t, tIdx) => (
                                    <div
                                      key={tIdx}
                                      className="p-3 border border-ide-hairline bg-ide-canvas space-y-1"
                                    >
                                      <dt className="font-mono text-xs font-bold text-flame-600 dark:text-flame-400">
                                        {renderHighlightedText(
                                          t.term,
                                          searchQuery
                                        )}
                                      </dt>
                                      <dd className="text-xs sm:text-sm text-ide-primary leading-relaxed">
                                        {renderHighlightedText(
                                          t.definition,
                                          searchQuery
                                        )}
                                      </dd>
                                      {t.dialectNote && (
                                        <dd className="text-[11px] font-mono text-ide-secondary pt-1.5 border-t ledger-rule">
                                          <strong className="text-steel-600 dark:text-steel-400">
                                            Dialect Variance:{' '}
                                          </strong>
                                          {renderHighlightedText(
                                            t.dialectNote,
                                            searchQuery
                                          )}
                                        </dd>
                                      )}
                                    </div>
                                  ))}
                                </dl>
                              </div>
                            );

                          case 'table':
                            return (
                              <div
                                key={bIdx}
                                className="border border-ide-hairline bg-ide-editor overflow-hidden print-break-inside-avoid"
                              >
                                <div className="px-4 py-2.5 border-b border-ide-hairline bg-ide-surface font-mono text-xs font-bold text-ide-primary">
                                  {renderHighlightedText(
                                    block.title,
                                    searchQuery
                                  )}
                                </div>
                                <div className="overflow-x-auto">
                                  <table className="w-full text-left text-xs font-sans forge-zebra-table">
                                    <thead>
                                      <tr className="border-b border-ide-hairline bg-ide-canvas font-mono text-ide-secondary">
                                        {block.headers.map((h, hIdx) => (
                                          <th
                                            key={hIdx}
                                            className="px-3 py-2 font-semibold"
                                          >
                                            {renderHighlightedText(
                                              h,
                                              searchQuery
                                            )}
                                          </th>
                                        ))}
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {block.rows.map((row, rIdx) => (
                                        <tr
                                          key={rIdx}
                                          className="border-b border-ide-hairline last:border-0"
                                        >
                                          {row.map((cell, cIdx) => (
                                            <td
                                              key={cIdx}
                                              className={`px-3 py-2 align-top leading-relaxed ${
                                                cIdx === 0
                                                  ? 'font-mono font-semibold text-ide-primary whitespace-nowrap'
                                                  : 'text-ide-primary'
                                              }`}
                                            >
                                              {renderHighlightedText(
                                                cell,
                                                searchQuery
                                              )}
                                            </td>
                                          ))}
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                                {block.dialectNote && (
                                  <div className="px-4 py-2 border-t ledger-rule bg-ide-canvas text-[11px] font-mono text-ide-secondary">
                                    <strong className="text-flame-600 dark:text-flame-400">
                                      DBMS Dialect Note:{' '}
                                    </strong>
                                    {renderHighlightedText(
                                      block.dialectNote,
                                      searchQuery
                                    )}
                                  </div>
                                )}
                              </div>
                            );

                          case 'compare':
                            return (
                              <div
                                key={bIdx}
                                className="border border-ide-hairline bg-ide-editor overflow-hidden print-break-inside-avoid"
                              >
                                <div className="px-4 py-2.5 border-b border-ide-hairline bg-ide-surface font-mono text-xs font-bold text-ide-primary">
                                  {renderHighlightedText(
                                    block.title,
                                    searchQuery
                                  )}
                                </div>
                                <div className="overflow-x-auto">
                                  <table className="w-full text-left text-xs font-sans forge-zebra-table">
                                    <thead>
                                      <tr className="border-b border-ide-hairline bg-ide-canvas font-mono text-ide-secondary">
                                        <th className="px-3 py-2 font-semibold w-1/4">
                                          Dimension
                                        </th>
                                        <th className="px-3 py-2 font-semibold w-[37.5%] text-ide-primary">
                                          {renderHighlightedText(
                                            block.leftTitle,
                                            searchQuery
                                          )}
                                        </th>
                                        <th className="px-3 py-2 font-semibold w-[37.5%] text-flame-600 dark:text-flame-400">
                                          {renderHighlightedText(
                                            block.rightTitle,
                                            searchQuery
                                          )}
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {block.rows.map((r, rIdx) => (
                                        <tr
                                          key={rIdx}
                                          className="border-b border-ide-hairline last:border-0"
                                        >
                                          <td className="px-3 py-2 font-mono font-semibold text-ide-primary align-top">
                                            {renderHighlightedText(
                                              r.aspect,
                                              searchQuery
                                            )}
                                          </td>
                                          <td className="px-3 py-2 text-ide-secondary align-top leading-relaxed">
                                            {renderHighlightedText(
                                              r.left,
                                              searchQuery
                                            )}
                                          </td>
                                          <td className="px-3 py-2 text-ide-primary align-top leading-relaxed">
                                            {renderHighlightedText(
                                              r.right,
                                              searchQuery
                                            )}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                                {block.dialectNote && (
                                  <div className="px-4 py-2 border-t ledger-rule bg-ide-canvas text-[11px] font-mono text-ide-secondary">
                                    <strong className="text-flame-600 dark:text-flame-400">
                                      DBMS Dialect Note:{' '}
                                    </strong>
                                    {renderHighlightedText(
                                      block.dialectNote,
                                      searchQuery
                                    )}
                                  </div>
                                )}
                              </div>
                            );

                          case 'diagram':
                            return (
                              <figure
                                key={bIdx}
                                className="border border-ide-hairline bg-ide-editor p-4 space-y-3 print-break-inside-avoid"
                              >
                                <div className="font-mono text-xs font-bold text-ide-primary">
                                  {renderHighlightedText(
                                    block.title,
                                    searchQuery
                                  )}
                                </div>
                                <div className="p-3 border border-ide-hairline bg-ide-canvas flex items-center justify-center overflow-x-auto">
                                  <CheatsheetDiagram kind={block.diagramKind} />
                                </div>
                                <figcaption className="text-xs font-mono text-ide-secondary leading-relaxed">
                                  {renderHighlightedText(
                                    block.caption,
                                    searchQuery
                                  )}
                                </figcaption>
                              </figure>
                            );

                          case 'formula':
                            return (
                              <div
                                key={bIdx}
                                className="border border-ide-hairline bg-ide-editor p-4 space-y-3 print-break-inside-avoid"
                              >
                                <div className="font-mono text-xs font-bold text-flame-600 dark:text-flame-400 uppercase tracking-wider">
                                  ∑ {renderHighlightedText(block.title, searchQuery)}
                                </div>
                                <div className="p-3 border border-ide-hairline bg-ide-canvas font-mono text-xs sm:text-sm font-bold text-ide-primary overflow-x-auto tabular-nums">
                                  {renderHighlightedText(
                                    block.expression,
                                    searchQuery
                                  )}
                                </div>
                                {block.variables && block.variables.length > 0 && (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                    {block.variables.map((v, vIdx) => (
                                      <div
                                        key={vIdx}
                                        className="flex items-baseline gap-2"
                                      >
                                        <code className="font-mono font-bold text-ide-primary shrink-0">
                                          {v.symbol}:
                                        </code>
                                        <span className="text-ide-secondary">
                                          {renderHighlightedText(
                                            v.meaning,
                                            searchQuery
                                          )}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                                {block.workedExample && (
                                  <div className="pt-2 border-t ledger-rule text-xs text-ide-primary leading-relaxed">
                                    <strong className="font-mono text-olive-600 dark:text-olive-400">
                                      Worked Calculation:{' '}
                                    </strong>
                                    {renderHighlightedText(
                                      block.workedExample,
                                      searchQuery
                                    )}
                                  </div>
                                )}
                              </div>
                            );

                          case 'code':
                            return (
                              <RunnableSqlSnippet
                                key={bIdx}
                                block={block}
                                searchQuery={searchQuery}
                                onExecuteSql={handleExecuteDemoSql}
                              />
                            );

                          case 'pitfall':
                            return (
                              <div
                                key={bIdx}
                                className="border border-ide-hairline bg-ide-editor p-4 space-y-3 print-break-inside-avoid"
                              >
                                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-crimson-500">
                                  <AlertTriangle className="w-4 h-4 shrink-0" />
                                  <span>
                                    {renderHighlightedText(
                                      block.title,
                                      searchQuery
                                    )}
                                  </span>
                                </div>
                                <div className="space-y-2.5">
                                  {block.items.map((item, pIdx) => (
                                    <div
                                      key={pIdx}
                                      className="p-3 border border-ide-hairline bg-ide-canvas space-y-1 text-xs leading-relaxed"
                                    >
                                      <div className="text-ide-primary">
                                        <strong className="font-mono text-crimson-500">
                                          ✗ Trap:{' '}
                                        </strong>
                                        {renderHighlightedText(
                                          item.trap,
                                          searchQuery
                                        )}
                                      </div>
                                      <div className="text-ide-primary">
                                        <strong className="font-mono text-olive-600 dark:text-olive-400">
                                          ✓ Fix:{' '}
                                        </strong>
                                        {renderHighlightedText(
                                          item.fix,
                                          searchQuery
                                        )}
                                      </div>
                                      {item.dialectNote && (
                                        <div className="text-[11px] font-mono text-ide-secondary pt-1 border-t ledger-rule">
                                          <strong className="text-flame-500">
                                            Dialect Note:{' '}
                                          </strong>
                                          {renderHighlightedText(
                                            item.dialectNote,
                                            searchQuery
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );

                          case 'tip':
                            return (
                              <div
                                key={bIdx}
                                className="border border-ide-hairline bg-ide-editor p-4 space-y-3 print-break-inside-avoid"
                              >
                                <div className="font-mono text-xs font-bold uppercase tracking-wider text-flame-600 dark:text-flame-400">
                                  ★{' '}
                                  {renderHighlightedText(
                                    block.title,
                                    searchQuery
                                  )}
                                </div>
                                <div className="space-y-2.5">
                                  {block.items.map((qa, qaIdx) => (
                                    <div
                                      key={qaIdx}
                                      className="p-3 border border-ide-hairline bg-ide-canvas space-y-1 text-xs leading-relaxed"
                                    >
                                      <div className="font-semibold text-ide-primary">
                                        Q:{' '}
                                        {renderHighlightedText(
                                          qa.question,
                                          searchQuery
                                        )}
                                      </div>
                                      <div className="text-ide-secondary">
                                        <strong className="font-mono text-ide-primary">
                                          Model Answer:{' '}
                                        </strong>
                                        {renderHighlightedText(
                                          qa.answer,
                                          searchQuery
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );

                          case 'quiz':
                            return (
                              <InlineQuiz
                                key={bIdx}
                                block={block}
                                searchQuery={searchQuery}
                              />
                            );
                        }
                      })}
                    </div>

                    {/* Section Footer: Related Topics & Direct Challenge Links */}
                    <footer className="pt-3 border-t ledger-rule flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono text-ide-secondary print:hidden">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-ide-muted">Related Topics:</span>
                        {section.relatedTopics.map((topic, idx) => (
                          <React.Fragment key={topic}>
                            {idx > 0 && <span aria-hidden="true">·</span>}
                            <Link
                              to={`/problems?topic=${encodeURIComponent(
                                topic
                              )}`}
                              className="text-flame-600 dark:text-flame-400 hover:underline font-semibold"
                            >
                              {topic}
                            </Link>
                          </React.Fragment>
                        ))}
                      </div>

                      {relatedQuestions.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-ide-muted">Challenges:</span>
                          {relatedQuestions.map((q, idx) =>
                            q ? (
                              <React.Fragment key={q.id}>
                                {idx > 0 && <span aria-hidden="true">·</span>}
                                <Link
                                  to={`/problems/${getSlug(q)}`}
                                  className="text-ide-primary hover:text-flame-500 hover:underline inline-flex items-center gap-0.5"
                                >
                                  <span>{q.id}</span>
                                  <ChevronRight className="w-3 h-3" />
                                </Link>
                              </React.Fragment>
                            ) : null
                          )}
                        </div>
                      )}
                    </footer>
                  </section>
                );
              })
            )}
          </main>
        </div>
      )}
    </SmoothScrollArea>
  );
};
