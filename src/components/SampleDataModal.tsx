import React from 'react';
import { TableDef } from '../types/sql';
import { X, Key, Link2, Table as TableIcon } from 'lucide-react';
import { useModalAccessibility } from './ForgeUI';

interface SampleDataModalProps {
  table: TableDef | null;
  onClose: () => void;
  isDark?: boolean;
}

export const SampleDataModal: React.FC<SampleDataModalProps> = ({
  table,
  onClose,
}) => {
  const modalRef = useModalAccessibility(Boolean(table), onClose);

  if (!table) return null;

  const sampleRows = table.sampleDataPreview || [];
  const columnKeys = table.columns.map((c) => c.name);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Sample Data for ${table.name}`}
        onClick={(e) => e.stopPropagation()}
        className="relative flex flex-col w-full max-w-4xl max-h-[85dvh] bg-ide-surface text-ide-primary overflow-hidden stamp"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 bg-ide-canvas ledger-rule shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <TableIcon className="w-4 h-4 text-flame-500 shrink-0" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-base font-bold tracking-tight text-ide-primary truncate">
                  {table.name}
                </h3>
                <span className="text-xs font-mono text-ide-secondary">
                  · {table.columns.length} columns
                </span>
              </div>
              <p className="text-xs text-ide-secondary truncate">
                {table.description}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close sample data dialog"
            className="min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 p-2 lg:p-1 flex items-center justify-center border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div
          data-lenis-prevent
          className="flex-1 overflow-auto p-4 sm:p-5 space-y-5 bg-ide-editor"
        >
          {/* Columns & Schema Types */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-ide-secondary">
              Columns &amp; Types
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {table.columns.map((col, idx) => (
                <div
                  key={idx}
                  className="p-2.5 border border-ide-hairline bg-ide-surface text-xs font-mono flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="font-semibold text-ide-primary flex items-center gap-1.5">
                      {col.isPrimary && (
                        <Key className="w-3 h-3 text-flame-500 shrink-0" />
                      )}
                      {col.isForeign && (
                        <Link2 className="w-3 h-3 text-steel-500 shrink-0" />
                      )}
                      {col.name}
                    </span>
                    <span className="text-[10px] px-1 py-0.2 border border-ide-hairline bg-ide-canvas text-ide-secondary">
                      {col.type}
                    </span>
                  </div>
                  {col.description && (
                    <span className="text-[11px] text-ide-secondary font-sans line-clamp-2">
                      {col.description}
                    </span>
                  )}
                  {col.ref && (
                    <span className="text-[10px] text-steel-500 mt-1">
                      → {col.ref}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Sample Rows Table */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-ide-secondary">
              Sample Data Rows
            </h4>
            <div className="border border-ide-hairline bg-ide-editor overflow-hidden">
              <div data-lenis-prevent className="overflow-x-auto max-h-64">
                <table className="w-full text-left text-xs font-mono border-collapse forge-zebra-table">
                  <thead className="sticky top-0 z-10 select-none border-b border-ide-hairline bg-ide-surface text-ide-primary">
                    <tr>
                      <th className="px-3 py-1.5 text-right text-ide-muted w-10 border-r border-ide-hairline tabular-nums">
                        #
                      </th>
                      {table.columns.map((c, i) => (
                        <th
                          key={i}
                          className="px-3 py-1.5 whitespace-nowrap font-semibold border-r border-ide-hairline"
                        >
                          {c.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="tabular-nums">
                    {sampleRows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className="ledger-rule hover:bg-ide-surface"
                      >
                        <td className="px-3 py-1.5 text-right text-ide-muted border-r border-ide-hairline bg-ide-canvas/60 select-none">
                          {rIdx + 1}
                        </td>
                        {columnKeys.map((k, cIdx) => {
                          const val = row[k];
                          const isNumeric = typeof val === 'number';
                          return (
                            <td
                              key={cIdx}
                              className={`px-3 py-1.5 whitespace-nowrap border-r border-ide-hairline text-ide-primary ${
                                isNumeric ? 'text-right' : 'text-left'
                              }`}
                            >
                              {val === null || val === undefined ? (
                                <span className="italic text-ide-muted">
                                  null
                                </span>
                              ) : (
                                String(val)
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end px-4 sm:px-5 py-3 border-t border-ide-hairline bg-ide-surface shrink-0">
          <button
            onClick={onClose}
            className="min-h-[44px] lg:min-h-0 btn-forge-primary px-4 py-1.5 text-xs font-mono cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
