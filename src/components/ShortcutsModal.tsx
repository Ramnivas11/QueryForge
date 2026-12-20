import React from 'react';
import { X, Keyboard } from 'lucide-react';
import { useModalAccessibility } from './ForgeUI';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark?: boolean;
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const modalRef = useModalAccessibility(isOpen, onClose);

  if (!isOpen) return null;

  const shortcuts = [
    {
      key: 'Ctrl + Enter',
      mac: 'Cmd + Enter',
      desc: 'Run SQL query in browser sandbox',
    },
    {
      key: 'Ctrl + Shift + Enter',
      mac: 'Cmd + Shift + Enter',
      desc: 'Submit and verify query against test suite',
    },
    {
      key: 'Ctrl + K / ⌘K',
      mac: 'Cmd + K',
      desc: 'Open Command Palette',
    },
    {
      key: 'Tab',
      mac: 'Tab',
      desc: 'Indent SQL query or insert completion',
    },
    {
      key: 'Alt + Right',
      mac: 'Option + Right',
      desc: 'Jump to Next Question',
    },
    {
      key: 'Alt + Left',
      mac: 'Option + Left',
      desc: 'Jump to Previous Question',
    },
    {
      key: 'Esc',
      mac: 'Esc',
      desc: 'Close dialogs or overlays',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Keyboard Shortcuts"
        onClick={(e) => e.stopPropagation()}
        className="relative flex flex-col w-full max-w-md max-h-[90dvh] bg-ide-surface text-ide-primary overflow-hidden stamp"
      >
        <div className="flex items-center justify-between px-4 py-3 bg-ide-canvas ledger-rule shrink-0">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-flame-500" />
            <h3 className="font-display text-sm font-bold tracking-tight text-ide-primary">
              Keymap &amp; Shortcuts
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close shortcuts dialog"
            className="min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 p-2 lg:p-1 flex items-center justify-center border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          data-lenis-prevent
          className="p-4 space-y-2.5 bg-ide-editor font-mono text-xs overflow-y-auto flex-1"
        >
          {shortcuts.map((sc, i) => (
            <div
              key={i}
              className="flex flex-wrap items-center justify-between gap-2 pb-2.5 last:pb-0 ledger-rule last:border-b-0"
            >
              <span className="text-ide-secondary font-sans text-xs">
                {sc.desc}
              </span>
              <kbd className="px-2 py-0.5 border border-ide-hairline bg-ide-surface text-ide-primary text-[11px] shrink-0">
                {sc.key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="px-4 py-2.5 border-t border-ide-hairline bg-ide-surface text-right shrink-0">
          <button
            onClick={onClose}
            className="min-h-[44px] lg:min-h-0 btn-forge-primary px-4 py-1.5 lg:py-1 text-xs font-mono cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
