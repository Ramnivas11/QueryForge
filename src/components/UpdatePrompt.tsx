import React, { useEffect, useState, useRef } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { RefreshCw, X } from 'lucide-react';

interface UpdatePromptProps {
  isDark?: boolean;
}

export const UpdatePrompt: React.FC<UpdatePromptProps> = () => {
  const [needRefresh, setNeedRefresh] = useState(false);
  const updateSWRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(
    null
  );

  useEffect(() => {
    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        setNeedRefresh(true);
      },
      onOfflineReady() {
        // Ready for offline usage
      },
    });
    updateSWRef.current = updateSW;
  }, []);

  if (!needRefresh) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 md:bottom-4 right-3 left-3 sm:left-auto sm:right-4 z-50 flex items-center justify-between sm:justify-start gap-2.5 px-3.5 py-2.5 stamp bg-ide-editor text-ide-primary font-mono text-xs select-none"
    >
      <div className="flex items-center gap-2">
        <RefreshCw className="w-3.5 h-3.5 text-flame-500 shrink-0" />
        <span>New version available.</span>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            if (updateSWRef.current) {
              void updateSWRef.current(true);
            }
          }}
          className="min-h-[36px] px-2.5 py-1 btn-forge-primary font-semibold transition-colors cursor-pointer"
        >
          Reload
        </button>
        <button
          type="button"
          onClick={() => setNeedRefresh(false)}
          aria-label="Dismiss update notification"
          className="min-h-[36px] min-w-[36px] flex items-center justify-center p-1 text-ide-muted hover:text-ide-primary hover:bg-ide-surface transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
