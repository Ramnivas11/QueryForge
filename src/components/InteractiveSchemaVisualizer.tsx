import React, { useState, useMemo } from 'react';
import { DatabaseSchema, TableDef } from '../types/sql';
import {
  Database,
  Key,
  Link2,
  Table as TableIcon,
  Search,
  ChevronDown,
  ChevronRight,
  Eye,
  Copy,
  Check,
  Plus,
} from 'lucide-react';
import { SmoothScrollArea } from './SmoothScroll';

interface InteractiveSchemaVisualizerProps {
  schema: DatabaseSchema | null;
  onSelectTablePreview?: (table: TableDef) => void;
  onInsertQuery?: (query: string) => void;
  isDark?: boolean;
}

export const InteractiveSchemaVisualizer: React.FC<
  InteractiveSchemaVisualizerProps
> = React.memo(({ schema, onSelectTablePreview, onInsertQuery }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedTables, setExpandedTables] = useState<Record<string, boolean>>(
    {}
  );
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const toggleTable = (tableName: string) => {
    setExpandedTables((prev) => ({
      ...prev,
      [tableName]: prev[tableName] === undefined ? false : !prev[tableName],
    }));
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 1800);
  };

  const relationships = useMemo(() => {
    if (!schema) return [];
    const list: Array<{
      sourceTable: string;
      sourceCol: string;
      targetTable: string;
      targetCol: string;
    }> = [];

    schema.tables.forEach((table) => {
      table.columns.forEach((col) => {
        if (col.isForeign && col.ref) {
          const [tTable, tCol] = col.ref.split('.');
          if (tTable && tCol) {
            list.push({
              sourceTable: table.name,
              sourceCol: col.name,
              targetTable: tTable,
              targetCol: tCol,
            });
          }
        }
      });
    });

    return list;
  }, [schema]);

  const filteredTables = useMemo(() => {
    if (!schema) return [];
    if (!searchQuery.trim()) return schema.tables;
    const q = searchQuery.toLowerCase();
    return schema.tables.filter((table) => {
      const matchTable = table.name.toLowerCase().includes(q);
      const matchDesc = table.description?.toLowerCase().includes(q);
      const matchCol = table.columns.some(
        (col) =>
          col.name.toLowerCase().includes(q) ||
          col.type.toLowerCase().includes(q)
      );
      return matchTable || matchDesc || matchCol;
    });
  }, [schema, searchQuery]);

  if (!schema) {
    return (
      <div className="p-8 text-center text-ide-muted font-mono text-xs">
        No active schema selected.
      </div>
    );
  }

  return (
    <SmoothScrollArea
      className="h-full w-full overflow-y-auto bg-ide-editor forge-blueprint-grid text-ide-primary"
      contentClassName="flex flex-col"
    >
      {/* Schema Header */}
      <div className="p-3.5 ledger-rule sticky top-0 z-10 space-y-2.5 bg-ide-surface">
        <div className="flex items-center justify-between font-mono text-xs">
          <div className="flex items-center gap-2">
            <Database className="w-3.5 h-3.5 text-flame-500" />
            <span className="font-semibold text-ide-primary">{schema.name}</span>
            <span className="text-ide-muted">·</span>
            <span className="text-ide-secondary">{schema.tables.length} tables</span>
          </div>

          {relationships.length > 0 && (
            <span className="text-[11px] text-steel-500 flex items-center gap-1">
              <Link2 className="w-3 h-3" />
              {relationships.length} foreign keys
            </span>
          )}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-ide-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter tables or columns..."
            aria-label="Filter tables or columns"
            className="w-full min-h-[38px] lg:min-h-[30px] pl-8 pr-8 py-1 border border-ide-hairline bg-ide-editor text-ide-primary placeholder:text-ide-muted text-xs font-mono outline-none focus:border-flame-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear table filter"
              className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[32px] min-w-[32px] flex items-center justify-center text-ide-muted hover:text-ide-primary text-xs font-mono cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Foreign Key Lineage Strip */}
      {relationships.length > 0 && !searchQuery && (
        <div className="px-3.5 py-2.5 ledger-rule bg-ide-surface/90">
          <div className="text-[10px] font-mono uppercase tracking-wider text-ide-muted mb-1.5">
            Relational Foreign Key Joins (Click to insert JOIN clause)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {relationships.map((rel, idx) => {
              const joinSnippet = `JOIN ${rel.targetTable} ON ${rel.sourceTable}.${rel.sourceCol} = ${rel.targetTable}.${rel.targetCol}`;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onInsertQuery && onInsertQuery(joinSnippet)}
                  title={`Click to insert: ${joinSnippet}`}
                  className="min-h-[34px] lg:min-h-[26px] inline-flex items-center gap-1 px-2 py-0.5 border border-ide-hairline bg-ide-editor text-ide-primary hover:border-flame-500 text-[11px] font-mono transition-colors cursor-pointer"
                >
                  <span>
                    {rel.sourceTable}.{rel.sourceCol}
                  </span>
                  <span className="text-flame-500 font-bold">➔</span>
                  <span>
                    {rel.targetTable}.{rel.targetCol}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Tables Spec-Sheet Cards */}
      <div className="p-3.5 space-y-3.5">
        {filteredTables.map((table) => {
          const isCollapsed = expandedTables[table.name] === false;
          const selectQuery = `SELECT * FROM ${table.name}\nLIMIT 10;`;

          return (
            <div
              key={table.name}
              className="stamp bg-ide-editor overflow-hidden"
            >
              {/* Table Header */}
              <div className="px-3 py-2 ledger-rule bg-ide-surface flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleTable(table.name)}
                  className="flex items-center gap-2 cursor-pointer select-none group font-mono text-xs text-left"
                >
                  <span className="text-ide-muted group-hover:text-ide-primary">
                    {isCollapsed ? (
                      <ChevronRight className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </span>
                  <TableIcon className="w-3.5 h-3.5 text-flame-500" />
                  <span className="font-bold text-ide-primary">
                    {table.name}
                  </span>
                  <span className="text-[11px] text-ide-muted">
                    · {table.columns.length} cols
                  </span>
                </button>

                <div className="flex items-center gap-1.5 font-mono text-[11px]">
                  {onSelectTablePreview && (
                    <button
                      type="button"
                      onClick={() => onSelectTablePreview(table)}
                      className="min-h-[34px] lg:min-h-[24px] px-2 py-0.5 border border-ide-hairline bg-ide-editor text-ide-secondary hover:text-ide-primary hover:border-flame-500/50 flex items-center gap-1 cursor-pointer transition-colors"
                      title="Inspect sample rows"
                    >
                      <Eye className="w-3 h-3 text-steel-500" />
                      <span>Rows</span>
                    </button>
                  )}

                  {onInsertQuery && (
                    <button
                      type="button"
                      onClick={() => onInsertQuery(selectQuery)}
                      className="min-h-[34px] lg:min-h-[24px] px-2 py-0.5 border border-ide-hairline bg-ide-editor text-ide-secondary hover:text-ide-primary hover:border-flame-500/50 flex items-center gap-1 cursor-pointer transition-colors"
                      title="Insert SELECT * into editor"
                    >
                      <Plus className="w-3 h-3 text-flame-500" />
                      <span>Query</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleCopy(selectQuery, table.name)}
                    aria-label={`Copy SELECT statement for ${table.name}`}
                    className="min-h-[34px] min-w-[34px] lg:min-h-[24px] lg:min-w-[24px] flex items-center justify-center p-1 text-ide-muted hover:text-ide-primary transition-colors cursor-pointer"
                    title="Copy SELECT statement"
                  >
                    {copiedText === table.name ? (
                      <Check className="w-3.5 h-3.5 text-olive-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Columns Grid */}
              {!isCollapsed && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs font-mono">
                    <tbody>
                      {table.columns.map((col) => (
                        <tr
                          key={col.name}
                          onClick={() =>
                            onInsertQuery && onInsertQuery(col.name)
                          }
                          title={`Click to insert "${col.name}"`}
                          className="cursor-pointer ledger-rule last:border-b-0 hover:bg-ide-surface transition-colors"
                        >
                          <td className="py-1.5 px-3 w-12 text-center">
                            {col.isPrimary ? (
                              <span
                                title="Primary Key"
                                className="inline-flex items-center gap-0.5 px-1 py-0.2 text-[9px] font-bold bg-flame-500/15 text-flame-500 border border-flame-500/30"
                              >
                                <Key className="w-2.5 h-2.5" />
                                PK
                              </span>
                            ) : col.isForeign ? (
                              <span
                                title={`Foreign Key: ${col.ref}`}
                                className="inline-flex items-center gap-0.5 px-1 py-0.2 text-[9px] font-bold bg-steel-500/15 text-steel-500 border border-steel-500/30"
                              >
                                <Link2 className="w-2.5 h-2.5" />
                                FK
                              </span>
                            ) : (
                              <span className="text-ide-muted">·</span>
                            )}
                          </td>

                          <td className="py-1.5 px-2 font-medium text-ide-primary">
                            {col.name}
                          </td>

                          <td className="py-1.5 px-2 text-[10px] text-ide-secondary uppercase w-20">
                            {col.type}
                          </td>

                          <td className="py-1.5 px-3 text-[11px] text-ide-muted">
                            {col.isForeign && col.ref ? (
                              <span className="text-steel-500">FK ➔ {col.ref}</span>
                            ) : (
                              <span>{col.description || ''}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </SmoothScrollArea>
  );
});
