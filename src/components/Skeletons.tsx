import React from 'react';

interface SkeletonShellProps {
  label: string;
  children: React.ReactNode;
  className?: string;
}

const SkeletonShell: React.FC<SkeletonShellProps> = ({
  label,
  children,
  className = '',
}) => (
  <div
    role="status"
    aria-live="polite"
    aria-label={label}
    className={`select-none ${className}`}
  >
    <span className="sr-only">{label}</span>
    {children}
  </div>
);

/**
 * Tailored skeleton for /problems/:slug (SQL Workspace)
 * Matches stacked mobile panes + sticky bar (<1024px) and 2-column split (lg+)
 */
export const WorkspaceSkeleton: React.FC = () => (
  <SkeletonShell
    label="Loading SQL workspace"
    className="flex-1 flex flex-col lg:flex-row h-full min-h-0 overflow-hidden bg-ide-canvas"
  >
    {/* Left Pane: Problem Spec */}
    <div className="w-full lg:w-[44%] border-b-2 lg:border-b-0 lg:border-r border-ide-hairline bg-ide-surface flex flex-col shrink-0 lg:shrink lg:h-full">
      <div className="h-10 border-b border-ide-hairline bg-ide-surface px-3 flex items-center gap-3">
        <div className="h-4 w-24 bg-ide-elevated animate-pulse" />
        <div className="h-4 w-20 bg-ide-elevated/70 animate-pulse" />
        <div className="h-4 w-24 bg-ide-elevated/70 animate-pulse" />
      </div>
      <div className="p-4 sm:p-5 space-y-4 bg-ide-editor flex-1">
        <div className="space-y-2 pb-3 border-b ledger-rule">
          <div className="h-3 w-48 bg-ide-surface animate-pulse" />
          <div className="h-6 w-72 max-w-full bg-ide-surface animate-pulse" />
        </div>
        <div className="space-y-2">
          <div className="h-3 w-full bg-ide-surface animate-pulse" />
          <div className="h-3 w-11/12 bg-ide-surface animate-pulse" />
          <div className="h-3 w-4/5 bg-ide-surface animate-pulse" />
        </div>
        <div className="h-24 border border-ide-hairline bg-ide-surface p-3 space-y-2 animate-pulse">
          <div className="h-3 w-40 bg-ide-elevated" />
          <div className="h-4 w-56 bg-ide-elevated" />
        </div>
      </div>
    </div>

    {/* Right Pane: Editor & Results */}
    <div className="flex-1 flex flex-col min-h-0 bg-ide-editor">
      <div className="h-10 border-b border-ide-hairline bg-ide-surface px-3 flex items-center justify-between">
        <div className="h-4 w-36 bg-ide-elevated animate-pulse" />
        <div className="flex items-center gap-2">
          <div className="h-6 w-16 bg-ide-elevated animate-pulse" />
          <div className="h-6 w-16 bg-ide-elevated animate-pulse" />
        </div>
      </div>
      <div className="h-56 lg:h-[52%] p-4 border-b border-ide-hairline space-y-2.5 animate-pulse">
        <div className="h-3.5 w-44 bg-ide-surface" />
        <div className="h-3.5 w-64 bg-ide-surface" />
        <div className="h-3.5 w-52 bg-ide-surface" />
        <div className="h-3.5 w-36 bg-ide-surface" />
      </div>
      <div className="flex-1 flex flex-col bg-ide-editor">
        <div className="h-9 border-b border-ide-hairline bg-ide-surface px-3 flex items-center gap-3">
          <div className="h-4 w-16 bg-ide-elevated animate-pulse" />
          <div className="h-4 w-16 bg-ide-elevated/60 animate-pulse" />
          <div className="h-4 w-14 bg-ide-elevated/60 animate-pulse" />
        </div>
        <div className="p-4 space-y-2.5 animate-pulse">
          <div className="h-6 w-full bg-ide-surface" />
          <div className="h-6 w-full bg-ide-surface/70" />
          <div className="h-6 w-full bg-ide-surface/50" />
        </div>
      </div>
    </div>
  </SkeletonShell>
);

/**
 * Tailored skeleton for /problems (ProblemsCatalog)
 */
export const CatalogSkeleton: React.FC = () => (
  <SkeletonShell
    label="Loading problems catalog"
    className="flex-1 overflow-y-auto bg-ide-canvas"
  >
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Hero Banner */}
      <div className="stamp bg-ide-surface p-4 sm:p-6 flex flex-col lg:flex-row justify-between gap-6 animate-pulse">
        <div className="space-y-3 flex-1 max-w-xl">
          <div className="h-5 w-56 bg-ide-elevated" />
          <div className="h-8 w-80 max-w-full bg-ide-elevated" />
          <div className="h-4 w-full bg-ide-elevated/70" />
          <div className="flex gap-3 pt-2">
            <div className="h-10 w-52 bg-ide-elevated" />
            <div className="h-10 w-32 bg-ide-elevated" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full lg:w-[410px]">
          <div className="h-24 border border-ide-hairline bg-ide-editor" />
          <div className="h-24 border border-ide-hairline bg-ide-editor" />
          <div className="h-24 border border-ide-hairline bg-ide-editor" />
        </div>
      </div>

      {/* Difficulty strip */}
      <div className="h-20 border border-ide-hairline bg-ide-surface animate-pulse" />

      {/* Filter bar */}
      <div className="flex flex-wrap gap-2.5 animate-pulse">
        <div className="h-10 flex-1 min-w-[200px] border border-ide-hairline bg-ide-surface" />
        <div className="h-10 w-56 border border-ide-hairline bg-ide-surface" />
        <div className="h-10 w-44 border border-ide-hairline bg-ide-surface" />
      </div>

      {/* Problem table rows */}
      <div className="border border-ide-hairline bg-ide-editor divide-y divide-ide-hairline">
        <div className="h-10 bg-ide-surface" />
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="px-4 py-3 flex items-center justify-between gap-4 animate-pulse"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="w-4 h-4 bg-ide-surface shrink-0" />
              <div className="h-3.5 w-10 bg-ide-surface shrink-0" />
              <div className="h-4 w-64 max-w-full bg-ide-surface" />
            </div>
            <div className="hidden sm:flex items-center gap-4 shrink-0">
              <div className="h-3.5 w-24 bg-ide-surface" />
              <div className="h-3.5 w-16 bg-ide-surface" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </SkeletonShell>
);

/**
 * Tailored skeleton for /progress (ProgressDashboard)
 */
export const DashboardSkeleton: React.FC = () => (
  <SkeletonShell
    label="Loading progress dashboard"
    className="flex-1 overflow-y-auto bg-ide-canvas"
  >
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6 animate-pulse">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b ledger-rule">
        <div className="space-y-2">
          <div className="h-3.5 w-48 bg-ide-surface" />
          <div className="h-8 w-72 max-w-full bg-ide-surface" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-32 bg-ide-surface border border-ide-hairline" />
          <div className="h-9 w-28 bg-ide-surface border border-ide-hairline" />
          <div className="h-9 w-28 bg-ide-surface border border-ide-hairline" />
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 border border-ide-hairline bg-ide-surface divide-y lg:divide-y-0 min-[420px]:divide-x divide-ide-hairline">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="p-4 space-y-2">
            <div className="h-3 w-28 bg-ide-elevated" />
            <div className="h-7 w-20 bg-ide-elevated" />
          </div>
        ))}
      </div>

      {/* Calendar + Weakest Topics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 h-56 border border-ide-hairline bg-ide-surface p-5" />
        <div className="lg:col-span-5 h-56 border border-ide-hairline bg-ide-surface p-5" />
      </div>

      {/* Topic Table */}
      <div className="border border-ide-hairline bg-ide-editor divide-y divide-ide-hairline">
        <div className="h-11 bg-ide-surface" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-11 px-4 flex items-center justify-between">
            <div className="h-3.5 w-40 bg-ide-surface" />
            <div className="h-3.5 w-24 bg-ide-surface" />
          </div>
        ))}
      </div>
    </div>
  </SkeletonShell>
);

/**
 * Tailored skeleton for /playground (PlaygroundView)
 */
export const PlaygroundSkeleton: React.FC = () => (
  <SkeletonShell
    label="Loading SQL sandbox"
    className="flex-1 flex flex-col h-full min-h-0 overflow-hidden bg-ide-canvas"
  >
    <div className="h-12 border-b border-ide-hairline bg-ide-surface px-3 flex items-center justify-between animate-pulse">
      <div className="flex items-center gap-2">
        <div className="h-7 w-44 bg-ide-elevated border border-ide-hairline" />
        <div className="h-7 w-24 bg-ide-elevated border border-ide-hairline hidden sm:block" />
      </div>
      <div className="flex items-center gap-2">
        <div className="h-8 w-20 bg-ide-elevated border border-ide-hairline" />
        <div className="h-8 w-20 bg-ide-elevated border border-ide-hairline" />
      </div>
    </div>
    <div className="flex-1 flex flex-col lg:flex-row min-h-0">
      <div className="hidden lg:block w-[32%] border-r border-ide-hairline bg-ide-surface p-4 space-y-3 animate-pulse">
        <div className="h-4 w-32 bg-ide-elevated" />
        <div className="h-14 border border-ide-hairline bg-ide-editor" />
        <div className="h-14 border border-ide-hairline bg-ide-editor" />
        <div className="h-14 border border-ide-hairline bg-ide-editor" />
      </div>
      <div className="flex-1 flex flex-col min-h-0 bg-ide-editor p-4 space-y-3 animate-pulse">
        <div className="h-1/2 border border-ide-hairline bg-ide-surface/40 p-4 space-y-2">
          <div className="h-3.5 w-52 bg-ide-surface" />
          <div className="h-3.5 w-72 bg-ide-surface" />
          <div className="h-3.5 w-44 bg-ide-surface" />
        </div>
        <div className="flex-1 border border-ide-hairline bg-ide-surface/30" />
      </div>
    </div>
  </SkeletonShell>
);

/**
 * Tailored skeleton for /roadmap (RoadmapView)
 */
export const RoadmapSkeleton: React.FC = () => (
  <SkeletonShell
    label="Loading curriculum roadmap"
    className="flex-1 overflow-y-auto bg-ide-canvas"
  >
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6 animate-pulse">
      <div className="space-y-2 pb-4 border-b ledger-rule">
        <div className="h-3.5 w-40 bg-ide-surface" />
        <div className="h-8 w-72 max-w-full bg-ide-surface" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-36 border border-ide-hairline bg-ide-surface p-4 space-y-3"
          >
            <div className="h-4 w-36 bg-ide-elevated" />
            <div className="h-3 w-full bg-ide-elevated/70" />
            <div className="h-3 w-4/5 bg-ide-elevated/70" />
          </div>
        ))}
      </div>
    </div>
  </SkeletonShell>
);

/**
 * Tailored skeleton for /cheatsheet & /cheatsheet/:sectionId
 */
export const CheatsheetSkeleton: React.FC = () => (
  <SkeletonShell
    label="Loading DBMS & SQL cheatsheet"
    className="flex-1 flex h-full min-h-0 overflow-hidden bg-ide-canvas"
  >
    <div className="hidden lg:block w-64 border-r border-ide-hairline bg-ide-surface p-4 space-y-2.5 animate-pulse">
      <div className="h-4 w-36 bg-ide-elevated mb-4" />
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} className="h-7 w-full bg-ide-editor border border-ide-hairline" />
      ))}
    </div>
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 animate-pulse">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="h-8 w-64 bg-ide-surface" />
        <div className="h-40 border border-ide-hairline bg-ide-editor p-4 space-y-2">
          <div className="h-4 w-48 bg-ide-surface" />
          <div className="h-3 w-full bg-ide-surface" />
          <div className="h-3 w-5/6 bg-ide-surface" />
        </div>
        <div className="h-40 border border-ide-hairline bg-ide-editor p-4 space-y-2">
          <div className="h-4 w-44 bg-ide-surface" />
          <div className="h-3 w-full bg-ide-surface" />
          <div className="h-3 w-2/3 bg-ide-surface" />
        </div>
      </div>
    </div>
  </SkeletonShell>
);

/**
 * Tailored skeleton for static / legal / fallback routes (/privacy, /terms, *, /__crash)
 */
export const ArticlePageSkeleton: React.FC = () => (
  <SkeletonShell
    label="Loading page"
    className="flex-1 overflow-y-auto bg-ide-canvas"
  >
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-5 animate-pulse">
      <div className="space-y-2 pb-4 border-b ledger-rule">
        <div className="h-3.5 w-36 bg-ide-surface" />
        <div className="h-8 w-64 bg-ide-surface" />
      </div>
      <div className="stamp bg-ide-editor p-5 space-y-3">
        <div className="h-4 w-48 bg-ide-surface" />
        <div className="h-3 w-full bg-ide-surface" />
        <div className="h-3 w-11/12 bg-ide-surface" />
        <div className="h-3 w-4/5 bg-ide-surface" />
      </div>
    </div>
  </SkeletonShell>
);

/**
 * Skeleton fallback for lazy-loaded modals & command palette
 */
export const ModalSkeleton: React.FC<{
  label: string;
  variant?: 'dialog' | 'palette';
}> = ({ label, variant = 'dialog' }) => (
  <div
    role="status"
    aria-live="polite"
    aria-label={label}
    className={`fixed inset-0 z-50 bg-black/65 flex justify-center p-4 select-none ${
      variant === 'palette' ? 'items-start pt-[12vh]' : 'items-center'
    }`}
  >
    <span className="sr-only">{label}</span>
    <div
      className={`w-full stamp bg-ide-editor p-4 sm:p-5 space-y-3 animate-pulse ${
        variant === 'palette' ? 'max-w-xl' : 'max-w-lg'
      }`}
    >
      <div className="flex items-center justify-between pb-3 border-b ledger-rule">
        <div className="h-4 w-40 bg-ide-surface" />
        <div className="h-5 w-5 bg-ide-surface" />
      </div>
      {variant === 'palette' ? (
        <div className="space-y-2">
          <div className="h-10 w-full border border-ide-hairline bg-ide-surface" />
          <div className="h-8 w-full bg-ide-surface/70" />
          <div className="h-8 w-full bg-ide-surface/50" />
          <div className="h-8 w-4/5 bg-ide-surface/40" />
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="h-3.5 w-full bg-ide-surface" />
          <div className="h-20 w-full border border-ide-hairline bg-ide-surface" />
          <div className="h-20 w-full border border-ide-hairline bg-ide-surface/70" />
        </div>
      )}
    </div>
  </div>
);
