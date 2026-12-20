import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      title="QueryForge is operating offline. SQLite WebAssembly executes all queries in-memory with zero internet dependency."
      className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono border border-flame-500/40 dark:border-flame-500/30 bg-flame-500/10 text-flame-700 dark:text-flame-400 select-none animate-in fade-in"
    >
      <span className="ide-dot ide-dot-amber" />
      <WifiOff className="w-3 h-3 text-flame-500" />
      <span className="hidden sm:inline">Offline · Local SQLite</span>
      <span className="sm:hidden">Offline</span>
    </div>
  );
};
