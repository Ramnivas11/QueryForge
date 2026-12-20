import React, { useState, useMemo } from 'react';
import { DatabaseSchema, TableDef } from '../types/sql';
import {
  Table,
  Key,
  Link2,
  Eye,
  ChevronDown,
  ChevronRight,
  Copy,
  Check,
  Search,
  X,
  Database,
  Network,
  ListTree,
} from 'lucide-react';
import { InteractiveSchemaVisualizer } from './InteractiveSchemaVisualizer';
import { SmoothScrollArea } from './SmoothScroll';

interface SchemaExplorerProps {
  schema: DatabaseSchema;
  isDark?: boolean;
  onPreviewTable: (table: TableDef) => void;
  onInsertSqlSnippet: (snippet: string) => void;
}

export const SchemaExplorer: React.FC<SchemaExplorerProps> = React.memo(({
  schema,
  isDark = true,
  onPreviewTable,
  onInsertSqlSnippet,
}) => {
  const [viewSubMode, setViewSubMode] = useState<'tables' | 'diagram'>('tables');
  const [expandedTables, setExpandedTables] = useState<Record<string, boolean>>({
    [schema.tables[0]?.name || '']: true,
  });
  const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleTable = (tableName: string) => {
    setExpandedTables((prev) => ({
      ...prev,
      [tableName]: !prev[tableName],
    }));
  };

  const handleCopySnippet = (snippet: string) => {
    onInsertSqlSnippet(snippet);
    setCopiedSnippet(snippet);
    setTimeout(() => setCopiedSnippet(null), 1500);
  };

  const filteredTables = useMemo(() => {
    if (!searchQuery.trim()) return schema.tables;
    const q = searchQuery.toLowerCase();
    return schema.tables.filter(
      (tbl) =>
        tbl.name.toLowerCase().includes(q) ||
        tbl.description.toLowerCase().includes(q) ||
        tbl.columns.some((c) => c.name.toLowerCase().includes(q))
    );
  }, [schema.tables, searchQuery]);

  return (
    <div className="flex flex-col h-full w-full overflow-hidden bg-ide-editor text-ide-primary">
      {/* Schema Header Overview & View Mode Switcher */}
      <div className="px-3.5 sm:px-4 pt-3.5 pb-3 ledger-rule bg-ide-surface space-y-2.5 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Database className="w-4 h-4 text-flame-500 shrink-0" />
            <h2 className="text-sm font-display font-bold tracking-tight truncate">
              {schema.name}
            </h2>
            <span className="text-[11px] font-mono px-1.5 py-0.5 border border-ide-hairline bg-ide-editor text-ide-secondary shrink-0">
              {schema.tables.length} tables
            </span>
          </div>

          {/* Sub-mode switch: Tables List vs ER Diagram */}
          <div className="flex items-center p-0.5 border border-ide-hairline bg-ide-canvas text-xs font-mono shrink-0">
            <button
              type="button"
              onClick={() => setViewSubMode('tables')}
              className={`min-h-[36px] lg:min-h-[26px] flex items-center gap-1 px-2.5 py-1 lg:py-0.5 transition-colors cursor-pointer ${
                viewSubMode === 'tables'
                  ? 'bg-flame-500 text-[#14110e] font-bold'
                  : 'text-ide-secondary hover:text-ide-primary'
              }`}
            >
              <ListTree className="w-3 h-3" />
              <span>Tables</span>
            </button>
            <button
              type="button"
              onClick={() => setViewSubMode('diagram')}
              className={`min-h-[36px] lg:min-h-[26px] flex items-center gap-1 px-2.5 py-1 lg:py-0.5 transition-colors cursor-pointer ${
                viewSubMode === 'diagram'
                  ? 'bg-flame-500 text-[#14110e] font-bold'
                  : 'text-ide-secondary hover:text-ide-primary'
              }`}
            >
              <Network className="w-3 h-3" />
              <span>ER Diagram</span>
            </button>
          </div>
        </div>

        <p className="text-xs text-ide-secondary leading-relaxed font-sans line-clamp-2">
          {schema.description}
        </p>

        {viewSubMode === 'tables' && (
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-ide-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tables or columns..."
              aria-label="Search tables or columns"
              className="w-full min-h-[38px] lg:min-h-[30px] pl-8 pr-8 py-1 text-xs font-mono border border-ide-hairline bg-ide-editor text-ide-primary placeholder:text-ide-muted outline-none focus:border-flame-500 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear table search"
                className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[32px] min-w-[32px] flex items-center justify-center text-ide-muted hover:text-ide-primary cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main Content Area */}
      {viewSubMode === 'diagram' ? (
        <div className="flex-1 overflow-hidden">
          <InteractiveSchemaVisualizer
            schema={schema}
            onSelectTablePreview={(tbl) => onPreviewTable(tbl)}
            onInsertQuery={onInsertSqlSnippet}
            isDark={isDark}
          />
        </div>
      ) : (
        <SmoothScrollArea
          className="flex-1 overflow-y-auto"
          contentClassName="p-4 space-y-2.5"
        >
            {filteredTables.length === 0 ? (
              <div className="p-8 text-center text-xs text-ide-muted font-mono">
                No tables matching "{searchQuery}"
              </div>
            ) : (
              filteredTables.map((table) => {
                const isExpanded = searchQuery
                  ? true
                  : (expandedTables[table.name] ?? false);

                return (
                  <div
                    key={table.name}
                    className="border border-ide-hairline bg-ide-surface overflow-hidden transition-colors"
                  >
                    {/* Table Header Row */}
                    <div
                      className="flex items-center justify-between p-2.5 cursor-pointer select-none hover:bg-ide-editor/60 transition-colors"
                      onClick={() => toggleTable(table.name)}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-ide-muted">
                          {isExpanded ? (
                            <ChevronDown className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5" />
                          )}
                        </span>
                        <Table className="w-3.5 h-3.5 text-flame-500" />
                        <span className="font-mono text-xs font-semibold text-ide-primary">
                          {table.name}
                        </span>
                        <span className="text-[11px] font-mono text-ide-muted tabular-nums">
                          ({table.columns.length})
                        </span>
                      </div>

                      <div
                        className="flex items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => onPreviewTable(table)}
                          title="Preview sample rows"
                          className="flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono border border-ide-hairline bg-ide-editor text-ide-secondary hover:text-ide-primary hover:border-flame-500/50 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3 h-3 text-steel-500" />
                          <span>Rows</span>
                        </button>
                        <button
                          onClick={() =>
                            handleCopySnippet(
                              `SELECT * FROM ${table.name} LIMIT 10;`
                            )
                          }
                          title="Insert SELECT * template into editor"
                          className="flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono border border-ide-hairline bg-ide-editor text-ide-secondary hover:text-ide-primary hover:border-flame-500/50 transition-colors cursor-pointer"
                        >
                          {copiedSnippet ===
                          `SELECT * FROM ${table.name} LIMIT 10;` ? (
                            <Check className="w-3 h-3 text-olive-500" />
                          ) : (
                            <Copy className="w-3 h-3 text-ide-muted" />
                          )}
                          <span>SELECT</span>
                        </button>
                      </div>
                    </div>

                    {/* Table Columns List */}
                    {isExpanded && (
                      <div className="p-3 ledger-rule-top bg-ide-editor text-xs space-y-1.5 font-mono">
                        <p className="text-[11px] text-ide-secondary italic font-sans mb-2">
                          {table.description}
                        </p>
                        <div>
                          {table.columns.map((col, idx) => (
                            <div
                              key={idx}
                              onClick={() => onInsertSqlSnippet(col.name)}
                              title={`Click to insert ${col.name}`}
                              className="flex items-center justify-between py-1.5 px-1.5 ledger-rule last:border-b-0 hover:bg-ide-surface cursor-pointer transition-colors"
                            >
                              <div className="flex items-center gap-1.5">
                                {col.isPrimary && (
                                  <span
                                    className="inline-flex items-center gap-0.5 px-1 py-0.2 text-[9px] font-bold bg-flame-500/15 text-flame-500 border border-flame-500/30"
                                    title="Primary Key"
                                  >
                                    <Key className="w-2.5 h-2.5" />
                                    PK
                                  </span>
                                )}
                                {col.isForeign && (
                                  <span
                                    className="inline-flex items-center gap-0.5 px-1 py-0.2 text-[9px] font-bold bg-steel-500/15 text-steel-500 border border-steel-500/30"
                                    title={`Foreign Key: ${col.ref}`}
                                  >
                                    <Link2 className="w-2.5 h-2.5" />
                                    FK
                                  </span>
                                )}
                                <span className="font-medium text-ide-primary">
                                  {col.name}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-[11px]">
                                <span className="text-ide-secondary uppercase text-[10px]">
                                  {col.type}
                                </span>
                                {col.ref && (
                                  <span className="text-[10px] text-steel-500">
                                    → {col.ref}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
        </SmoothScrollArea>
      )}
    </div>
  );
});
