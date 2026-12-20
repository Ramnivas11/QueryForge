import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Question, QuestionCatalogEntry, DatabaseSchema, TableDef } from '../types/sql';
import { getQuestionDomain } from '../utils/questionEnricher';
import { allCheatSections } from '../data/cheatsheet';
import {
  Search,
  Play,
  CheckCircle2,
  GitCommitHorizontal,
  Activity,
  Code2,
  RotateCcw,
  Shuffle,
  Zap,
  Target,
  LayoutGrid,
  Compass,
  Sun,
  Moon,
  Database,
  Table as TableIcon,
  Columns,
  ArrowRight,
  CornerDownLeft,
  FileText,
  X,
} from 'lucide-react';
import { DifficultyHeat, useModalAccessibility } from './ForgeUI';

export interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  questions: (QuestionCatalogEntry | Question)[];
  currentQuestion: QuestionCatalogEntry | Question;
  solvedIds: Set<string>;
  schema: DatabaseSchema | null;
  isDark: boolean;
  onSelectQuestion: (q: QuestionCatalogEntry | Question) => void;
  onInsertSqlSnippet: (snippet: string) => void;
  onPreviewTable: (table: TableDef) => void;
  onRunQuery: () => void;
  onSubmitAnswer: () => void;
  onDebugPipeline: () => void;
  onExplainPlan: () => void;
  onFormatSql: () => void;
  onResetQuery: () => void;
  onResetDb: () => void;
  onRandomQuestion: () => void;
  onOpenSpeedRun: () => void;
  onOpenInterview: () => void;
  onNavigateMode: (
    mode:
      | 'problems'
      | 'practice'
      | 'roadmap'
      | 'progress'
      | 'playground'
      | 'cheatsheet'
  ) => void;
  onToggleTheme: () => void;
}

interface CommandItem {
  id: string;
  category: 'command' | 'cheatsheet' | 'schema' | 'problem';
  title: string;
  subtitle: string;
  searchKeywords?: string;
  shortcut?: string;
  badge?: string;
  badgeType?: 'easy' | 'medium' | 'hard' | 'solved' | 'neutral';
  icon: React.ReactNode;
  onSelect: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  questions,
  currentQuestion,
  solvedIds,
  schema,
  isDark,
  onSelectQuestion,
  onInsertSqlSnippet,
  onPreviewTable,
  onRunQuery,
  onSubmitAnswer,
  onDebugPipeline,
  onExplainPlan,
  onFormatSql,
  onResetQuery,
  onResetDb,
  onRandomQuestion,
  onOpenSpeedRun,
  onOpenInterview,
  onNavigateMode,
  onToggleTheme,
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<
    'all' | 'command' | 'cheatsheet' | 'schema' | 'problem'
  >('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const modalRef = useModalAccessibility(isOpen, onClose, inputRef);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  const allItems = useMemo<CommandItem[]>(() => {
    const items: CommandItem[] = [];

    // 1. Workbench Commands
    items.push(
      {
        id: 'cmd-run',
        category: 'command',
        title: 'Run SQL Query',
        subtitle: 'Execute current buffer against in-memory SQLite',
        shortcut: 'Ctrl+↵',
        icon: <Play className="w-3.5 h-3.5" />,
        onSelect: () => {
          onRunQuery();
          onClose();
        },
      },
      {
        id: 'cmd-submit',
        category: 'command',
        title: 'Submit & Verify Solution',
        subtitle: 'Validate output against canonical solution & diff cells',
        shortcut: 'Ctrl+⇧+↵',
        icon: <CheckCircle2 className="w-3.5 h-3.5" />,
        onSelect: () => {
          onSubmitAnswer();
          onClose();
        },
      },
      {
        id: 'cmd-pipeline',
        category: 'command',
        title: 'Debug Query Execution Pipeline',
        subtitle:
          'Step through FROM ➔ JOIN ➔ WHERE ➔ GROUP BY ➔ SELECT row counts',
        badge: 'Interactive',
        badgeType: 'neutral',
        icon: <GitCommitHorizontal className="w-3.5 h-3.5" />,
        onSelect: () => {
          onDebugPipeline();
          onClose();
        },
      },
      {
        id: 'cmd-explain',
        category: 'command',
        title: 'Inspect EXPLAIN QUERY PLAN',
        subtitle: 'Analyze B-Tree index seeks vs full table scans',
        icon: <Activity className="w-3.5 h-3.5" />,
        onSelect: () => {
          onExplainPlan();
          onClose();
        },
      },
      {
        id: 'cmd-format',
        category: 'command',
        title: 'Format SQL Code',
        subtitle: 'Auto-indent clauses and standardize SQL keywords',
        icon: <Code2 className="w-3.5 h-3.5" />,
        onSelect: () => {
          onFormatSql();
          onClose();
        },
      },
      {
        id: 'cmd-catalog',
        category: 'command',
        title: 'Go to Problems Catalog',
        subtitle: `Browse all ${questions.length} SQL challenges & completion metrics`,
        icon: <LayoutGrid className="w-3.5 h-3.5" />,
        onSelect: () => {
          onNavigateMode('problems');
          onClose();
        },
      },
      {
        id: 'cmd-workspace',
        category: 'command',
        title: 'Go to SQL Editor Workspace',
        subtitle: `Focus active problem (${currentQuestion.id}: ${currentQuestion.title})`,
        icon: <Code2 className="w-3.5 h-3.5" />,
        onSelect: () => {
          onNavigateMode('practice');
          onClose();
        },
      },
      {
        id: 'cmd-roadmap',
        category: 'command',
        title: 'Go to Learning Roadmap',
        subtitle:
          'Structured SQL mastery tracks from fundamentals to window functions',
        icon: <Compass className="w-3.5 h-3.5" />,
        onSelect: () => {
          onNavigateMode('roadmap');
          onClose();
        },
      },
      {
        id: 'cmd-cheatsheet',
        category: 'command',
        title: 'Go to DBMS & SQL Cheatsheet',
        subtitle:
          '14-section revision guide: ER, Keys, Normalization, ACID, 2PL, MVCC, ARIES, B+ Trees',
        badge: '14 Sections',
        badgeType: 'neutral',
        icon: <FileText className="w-3.5 h-3.5" />,
        onSelect: () => {
          navigate('/cheatsheet');
          onClose();
        },
      },
      {
        id: 'cmd-speedrun',
        category: 'command',
        title: 'Start 10-Minute Speed Run Drill',
        subtitle:
          'Rapid-fire 5 queries with countdown clock & streak multipliers',
        icon: <Zap className="w-3.5 h-3.5" />,
        onSelect: () => {
          onOpenSpeedRun();
          onClose();
        },
      },
      {
        id: 'cmd-interview',
        category: 'command',
        title: 'Start Timed Mock SQL Interview',
        subtitle:
          'Role-based technical assessment with scorecard evaluation',
        icon: <Target className="w-3.5 h-3.5" />,
        onSelect: () => {
          onOpenInterview();
          onClose();
        },
      },
      {
        id: 'cmd-random',
        category: 'command',
        title: 'Pick Random SQL Challenge',
        subtitle: 'Jump to an arbitrary problem across the catalog',
        icon: <Shuffle className="w-3.5 h-3.5" />,
        onSelect: () => {
          onRandomQuestion();
          onClose();
        },
      },
      {
        id: 'cmd-reset-db',
        category: 'command',
        title: 'Reset In-Memory SQLite Database',
        subtitle: `Restore ${currentQuestion.databaseId} tables to pristine state`,
        icon: <Database className="w-3.5 h-3.5" />,
        onSelect: () => {
          onResetDb();
          onClose();
        },
      },
      {
        id: 'cmd-reset-query',
        category: 'command',
        title: 'Clear Editor Buffer',
        subtitle: 'Reset current SQL draft back to blank template',
        icon: <RotateCcw className="w-3.5 h-3.5" />,
        onSelect: () => {
          onResetQuery();
          onClose();
        },
      },
      {
        id: 'cmd-theme',
        category: 'command',
        title: isDark ? 'Switch to Paper Light Mode' : 'Switch to Ink Dark Mode',
        subtitle: 'Toggle light / dark theme',
        icon: isDark ? (
          <Sun className="w-3.5 h-3.5" />
        ) : (
          <Moon className="w-3.5 h-3.5" />
        ),
        onSelect: () => {
          onToggleTheme();
          onClose();
        },
      }
    );

    // 2. Active Schema Tables & Columns
    if (schema) {
      schema.tables.forEach((table) => {
        items.push({
          id: `schema-tbl-${table.name}`,
          category: 'schema',
          title: `Table: ${table.name}`,
          subtitle: `Insert "SELECT * FROM ${table.name}" · ${table.columns.length} columns`,
          badge: schema.id,
          badgeType: 'neutral',
          icon: <TableIcon className="w-3.5 h-3.5" />,
          onSelect: () => {
            onInsertSqlSnippet(`SELECT * FROM ${table.name}\nLIMIT 10;`);
            onNavigateMode('practice');
            onClose();
          },
        });

        items.push({
          id: `schema-preview-${table.name}`,
          category: 'schema',
          title: `Preview Rows: ${table.name}`,
          subtitle: `Inspect sample records from ${table.name}`,
          badge: 'Preview',
          badgeType: 'neutral',
          icon: <Database className="w-3.5 h-3.5" />,
          onSelect: () => {
            onPreviewTable(table);
            onClose();
          },
        });

        table.columns.forEach((col) => {
          items.push({
            id: `schema-col-${table.name}.${col.name}`,
            category: 'schema',
            title: `${table.name}.${col.name}`,
            subtitle: `Insert column (${col.type}${col.isPrimary ? ' · PK' : ''}${
              col.isForeign ? ` · FK ➔ ${col.ref}` : ''
            })`,
            badge: col.type,
            badgeType: 'neutral',
            icon: <Columns className="w-3.5 h-3.5" />,
            onSelect: () => {
              onInsertSqlSnippet(col.name);
              onNavigateMode('practice');
              onClose();
            },
          });
        });
      });
    }

    // 2.5 Cheatsheet Sections & Key Definitions
    allCheatSections.forEach((sec) => {
      const termKeywords = sec.blocks
        .flatMap((b) =>
          b.type === 'definition'
            ? b.terms.map((t) => `${t.term} ${t.definition}`)
            : b.type === 'formula'
            ? [b.title, b.expression]
            : [b.title]
        )
        .join(' ');

      items.push({
        id: `cheat-${sec.id}`,
        category: 'cheatsheet',
        title: `Cheatsheet ${sec.number}: ${sec.title}`,
        subtitle: `${sec.tags.slice(0, 4).join(' · ')} — ${sec.summary.slice(
          0,
          90
        )}...`,
        searchKeywords: `${sec.tags.join(' ')} ${sec.summary} ${termKeywords}`,
        badge: 'Cheatsheet',
        badgeType: 'neutral',
        icon: <FileText className="w-3.5 h-3.5" />,
        onSelect: () => {
          navigate(`/cheatsheet/${sec.id}`);
          onClose();
        },
      });
    });

    // 3. All Problems
    questions.forEach((q) => {
      const isSolved = solvedIds.has(q.id);
      const domain = q.domain || getQuestionDomain(q);
      items.push({
        id: `prob-${q.id}`,
        category: 'problem',
        title: `${q.id.replace('q-', '#')} · ${q.title}`,
        subtitle: `${domain} · ${q.topic} · ${q.databaseId}`,
        badge: isSolved ? 'Solved' : q.difficulty,
        badgeType: isSolved
          ? 'solved'
          : q.difficulty === 'Easy'
          ? 'easy'
          : q.difficulty === 'Medium'
          ? 'medium'
          : 'hard',
        icon: <ArrowRight className="w-3.5 h-3.5" />,
        onSelect: () => {
          onSelectQuestion(q);
          onNavigateMode('practice');
          onClose();
        },
      });
    });

    return items;
  }, [
    questions,
    currentQuestion,
    solvedIds,
    schema,
    isDark,
    navigate,
    onRunQuery,
    onSubmitAnswer,
    onDebugPipeline,
    onExplainPlan,
    onFormatSql,
    onNavigateMode,
    onOpenSpeedRun,
    onOpenInterview,
    onRandomQuestion,
    onResetDb,
    onResetQuery,
    onToggleTheme,
    onInsertSqlSnippet,
    onPreviewTable,
    onSelectQuestion,
    onClose,
  ]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = allItems;
    if (activeTab !== 'all') {
      list = list.filter((item) => item.category === activeTab);
    }
    if (!q) {
      if (activeTab === 'all') {
        const cmds = list.filter((i) => i.category === 'command');
        const cheats = list
          .filter((i) => i.category === 'cheatsheet')
          .slice(0, 6);
        const schs = list.filter((i) => i.category === 'schema').slice(0, 6);
        const probs = list.filter((i) => i.category === 'problem').slice(0, 20);
        return [...cmds, ...cheats, ...schs, ...probs];
      }
      return list.slice(0, 60);
    }

    return list
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          (item.searchKeywords &&
            item.searchKeywords.toLowerCase().includes(q)) ||
          (item.badge && item.badge.toLowerCase().includes(q))
      )
      .slice(0, 60);
  }, [allItems, query, activeTab]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, activeTab]);

  useEffect(() => {
    if (!listRef.current) return;
    const activeEl = listRef.current.querySelector(
      `[data-idx="${selectedIndex}"]`
    );
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filteredItems.length > 0) {
        setSelectedIndex((prev) => (prev + 1) % filteredItems.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filteredItems.length > 0) {
        setSelectedIndex((prev) =>
          prev === 0 ? filteredItems.length - 1 : prev - 1
        );
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const item = filteredItems[selectedIndex];
      if (item) {
        item.onSelect();
      }
    } else if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      const tabs: Array<
        'all' | 'command' | 'cheatsheet' | 'schema' | 'problem'
      > = ['all', 'command', 'cheatsheet', 'schema', 'problem'];
      const nextIdx = (tabs.indexOf(activeTab) + 1) % tabs.length;
      setActiveTab(tabs[nextIdx]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[6dvh] sm:pt-[10dvh] px-2.5 sm:px-4 bg-black/70"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Command Palette"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        className="w-full max-w-2xl max-h-[88dvh] bg-ide-surface text-ide-primary overflow-hidden flex flex-col font-sans stamp"
      >
        {/* Header / Search Input Strip */}
        <div className="flex items-center px-3 sm:px-3.5 py-2.5 sm:py-3 bg-ide-canvas ledger-rule shrink-0">
          <Search className="w-4 h-4 text-flame-500 mr-2.5 sm:mr-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search commands, cheatsheet, problems, or schema columns"
            placeholder="Search commands, DBMS/SQL cheatsheet, problems, or columns..."
            className="w-full bg-transparent text-xs sm:text-sm text-ide-primary outline-none focus-visible:outline-none placeholder:text-ide-muted font-mono"
          />
          <button
            onClick={onClose}
            aria-label="Close Command Palette"
            className="ml-2 min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 p-2 lg:p-1 flex items-center justify-center border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary cursor-pointer shrink-0"
          >
            <X className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
          </button>
        </div>

        {/* Category Filter Strip */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 px-3 sm:px-3.5 py-1.5 border-b border-ide-hairline bg-ide-surface text-[11px] font-mono shrink-0">
          <div className="flex flex-wrap items-center gap-1">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'command', label: 'Actions' },
                {
                  id: 'cheatsheet',
                  label: `Cheatsheet (${allCheatSections.length})`,
                },
                { id: 'schema', label: `Schema (${schema?.id || 'db'})` },
                { id: 'problem', label: `Problems (${questions.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[36px] lg:min-h-0 px-2 py-1 lg:py-0.5 transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-flame-500 text-[#14110e] font-bold'
                    : 'text-ide-secondary hover:text-ide-primary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="text-[10px] text-ide-muted hidden sm:inline">
            Tab to switch filter · ↑↓ to navigate
          </span>
        </div>

        {/* Results List */}
        <div
          ref={listRef}
          data-lenis-prevent
          className="flex-1 max-h-[55dvh] overflow-y-auto bg-ide-editor"
        >
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center text-xs font-mono text-ide-muted">
              No matching commands, columns, or problems found.
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  type="button"
                  key={item.id}
                  data-idx={idx}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => item.onSelect()}
                  className={`w-full text-left flex items-center justify-between px-3 sm:px-3.5 py-2.5 cursor-pointer transition-colors ledger-rule ${
                    isSelected
                      ? 'bg-ide-elevated text-ide-primary'
                      : 'text-ide-secondary hover:bg-ide-surface'
                  }`}
                >
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <div
                      className={`p-1.5 border shrink-0 ${
                        isSelected
                          ? 'bg-flame-500 border-flame-500 text-[#14110e]'
                          : 'bg-ide-surface border-ide-hairline text-ide-secondary'
                      }`}
                    >
                      {item.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold font-mono truncate text-ide-primary">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-ide-secondary truncate">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-2 sm:ml-3 font-mono">
                    {item.badge && (
                      <>
                        {item.badgeType === 'easy' ? (
                          <DifficultyHeat difficulty="Easy" compact />
                        ) : item.badgeType === 'medium' ? (
                          <DifficultyHeat difficulty="Medium" compact />
                        ) : item.badgeType === 'hard' ? (
                          <DifficultyHeat difficulty="Hard" compact />
                        ) : (
                          <span
                            className={`text-[10px] flex items-center gap-1.5 ${
                              item.badgeType === 'solved'
                                ? 'text-olive-500 font-semibold'
                                : 'text-ide-muted'
                            }`}
                          >
                            {item.badgeType === 'solved' && (
                              <span className="ide-dot ide-dot-green" />
                            )}
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}

                    {item.shortcut ? (
                      <kbd className="hidden sm:inline px-1.5 py-0.5 text-[10px] border border-ide-hairline bg-ide-surface text-ide-secondary">
                        {item.shortcut}
                      </kbd>
                    ) : (
                      isSelected && (
                        <CornerDownLeft className="w-3.5 h-3.5 text-flame-500" />
                      )
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-3.5 py-2 border-t border-ide-hairline bg-ide-surface flex items-center justify-between text-[11px] font-mono text-ide-secondary shrink-0">
          <span>
            {filteredItems.length} item{filteredItems.length === 1 ? '' : 's'}
          </span>
          <div className="flex items-center gap-3">
            <span>↵ Select</span>
            <span>·</span>
            <span>ESC Close</span>
          </div>
        </div>
      </div>
    </div>
  );
};
