import React, { Component, ErrorInfo, ReactNode } from 'react';
import {
  AlertTriangle,
  RotateCcw,
  RefreshCw,
  Copy,
  Check,
  ChevronRight,
} from 'lucide-react';
import { DRAFTS_STORAGE_KEY } from '../utils/srsHelper';
import { safeLocalStorage as localStorage } from '../utils/safeStorage';
import {
  formatErrorReport,
  normalizeError,
  reportError,
} from '../utils/logger';

/**
 * Keys that store transient workspace drafts and layout/UI state.
 * Solved progress (`queryforge_solved_ids`), attempts (`queryforge_attempts`),
 * spaced repetition (`queryforge_srs`), and speedrun history (`queryforge_speedrun_*`)
 * are intentionally excluded so user progress is never lost on workspace reset.
 */
export const WORKSPACE_EPHEMERAL_STORAGE_KEYS = [
  DRAFTS_STORAGE_KEY,
  'queryforge_user_drafts',
  'queryforge_layout_splits',
  'queryforge_last_question_id',
] as const;

export function clearWorkspaceStateOnly(): void {
  for (const key of WORKSPACE_EPHEMERAL_STORAGE_KEYS) {
    localStorage.removeItem(key);
  }
}

export interface ErrorBoundaryProps {
  children: ReactNode;
  /** Identifier for logging and diagnostics */
  name?: string;
  /** Optional custom friendly title */
  title?: string;
  /** Visual density: 'full' for top-level, 'route' for route views, 'inline' for compact editor/results panels */
  variant?: 'full' | 'route' | 'inline';
  /** Optional key (e.g. location.pathname) that resets the boundary when changed */
  resetKey?: string | number;
  /** Optional callback fired when the user clicks "Try again" */
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  componentStack: string | null;
  copied: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  private copyTimer: number | null = null;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      componentStack: null,
      copied: false,
    };
  }

  static getDerivedStateFromError(error: unknown): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error: normalizeError(error),
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    const componentStack = errorInfo.componentStack ?? null;
    this.setState({ componentStack });
    reportError(error, {
      boundaryName: this.props.name ?? this.props.variant ?? 'ErrorBoundary',
      componentStack,
    });
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (
      this.state.hasError &&
      this.props.resetKey !== undefined &&
      prevProps.resetKey !== this.props.resetKey
    ) {
      this.handleTryAgain();
    }
  }

  componentWillUnmount(): void {
    if (this.copyTimer !== null) {
      window.clearTimeout(this.copyTimer);
    }
  }

  handleTryAgain = (): void => {
    this.setState({
      hasError: false,
      error: null,
      componentStack: null,
      copied: false,
    });
    this.props.onReset?.();
  };

  handleResetWorkspaceAndReload = (): void => {
    clearWorkspaceStateOnly();
    window.location.reload();
  };

  handleCopyErrorReport = async (): Promise<void> => {
    const report = formatErrorReport(
      this.state.error,
      this.state.componentStack
    );
    try {
      await navigator.clipboard.writeText(report);
      this.setState({ copied: true });
      if (this.copyTimer !== null) {
        window.clearTimeout(this.copyTimer);
      }
      this.copyTimer = window.setTimeout(() => {
        this.setState({ copied: false });
      }, 2200);
    } catch {
      // Fallback for environments without clipboard API permission
      const textarea = document.createElement('textarea');
      textarea.value = report;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        this.setState({ copied: true });
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { variant = 'full', title, name } = this.props;
    const errorMessage =
      this.state.error?.message || 'An unexpected runtime error occurred.';
    const errorStack =
      this.state.error?.stack || 'No stack trace available.';

    const friendlyTitle =
      title ??
      (variant === 'inline'
        ? `${name || 'Panel'} encountered an error`
        : 'Something went wrong in the workbench');

    if (variant === 'inline') {
      return (
        <div
          role="alert"
          className="flex-1 w-full h-full min-h-[140px] overflow-y-auto bg-ide-editor text-ide-primary p-3 sm:p-4 flex flex-col justify-center"
        >
          <div className="max-w-xl w-full mx-auto border border-ide-hairline bg-ide-surface p-3.5 sm:p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-crimson-500 shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <h2 className="font-mono text-xs sm:text-sm font-bold text-ide-primary">
                  {friendlyTitle}
                </h2>
                <p className="text-[11px] text-ide-secondary mt-0.5">
                  This panel crashed, but your solved progress and the rest of
                  QueryForge are safe.
                </p>
              </div>
            </div>

            <details className="group border border-ide-hairline bg-ide-canvas text-xs font-mono">
              <summary className="px-2.5 py-1.5 cursor-pointer select-none flex items-center gap-1.5 text-[11px] text-ide-secondary hover:text-ide-primary">
                <ChevronRight className="w-3.5 h-3.5 transition-transform group-open:rotate-90 shrink-0" />
                <span>Technical details</span>
              </summary>
              <div className="p-2.5 border-t border-ide-hairline bg-ide-editor overflow-x-auto max-h-36 select-text">
                <p className="text-[11px] font-semibold text-crimson-500 break-words select-text">
                  {errorMessage}
                </p>
                <pre className="mt-1.5 text-[10px] leading-relaxed text-ide-secondary whitespace-pre-wrap break-words select-text">
                  {errorStack}
                </pre>
              </div>
            </details>

            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <button
                type="button"
                onClick={this.handleTryAgain}
                className="min-h-[36px] lg:min-h-[30px] btn-forge-primary inline-flex items-center gap-1.5 px-3 py-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Try again</span>
              </button>

              <button
                type="button"
                onClick={this.handleResetWorkspaceAndReload}
                className="min-h-[36px] lg:min-h-[30px] inline-flex items-center gap-1.5 px-2.5 py-1 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-primary transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3 h-3 text-flame-500" />
                <span>Reset workspace and reload</span>
              </button>

              <button
                type="button"
                onClick={() => void this.handleCopyErrorReport()}
                className="min-h-[36px] lg:min-h-[30px] inline-flex items-center gap-1.5 px-2.5 py-1 border border-ide-hairline bg-ide-canvas hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer"
              >
                {this.state.copied ? (
                  <>
                    <Check className="w-3 h-3 text-olive-500" />
                    <span className="text-olive-500">Copied report</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy error report</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        role="alert"
        className={`${
          variant === 'full' ? 'min-h-dvh w-full' : 'flex-1 w-full h-full'
        } overflow-y-auto bg-ide-canvas text-ide-primary p-4 sm:p-8 flex items-center justify-center`}
      >
        <div className="max-w-xl w-full stamp bg-ide-editor p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between gap-2 pb-3 ledger-rule">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-crimson-500 font-bold">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Runtime Fault Caught</span>
            </div>
            {name && (
              <span className="font-mono text-[11px] text-ide-muted px-2 py-0.5 border border-ide-hairline bg-ide-surface">
                {name}
              </span>
            )}
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ide-primary">
              {friendlyTitle}
            </h1>
            <p className="text-xs sm:text-sm text-ide-secondary leading-relaxed font-sans">
              An unexpected error interrupted this view. Your solved SQL
              challenges, spaced repetition schedule, and benchmark history
              remain intact.
            </p>
          </div>

          <details className="group border border-ide-hairline bg-ide-surface font-mono text-xs">
            <summary className="px-3.5 py-2.5 cursor-pointer select-none flex items-center justify-between text-ide-secondary hover:text-ide-primary">
              <span className="flex items-center gap-2 font-semibold">
                <ChevronRight className="w-4 h-4 transition-transform group-open:rotate-90 shrink-0 text-flame-500" />
                <span>Technical details</span>
              </span>
              <span className="text-[10px] text-ide-muted uppercase tracking-wider">
                Message &amp; Stack
              </span>
            </summary>
            <div className="p-3.5 border-t border-ide-hairline bg-ide-canvas overflow-x-auto max-h-60 space-y-2 select-text">
              <div className="text-xs font-bold text-crimson-500 break-words select-text">
                {errorMessage}
              </div>
              <pre className="text-[11px] leading-relaxed text-ide-secondary whitespace-pre-wrap break-words select-text">
                {errorStack}
              </pre>
            </div>
          </details>

          <div className="pt-2 flex flex-wrap items-center gap-2.5 font-mono text-xs">
            <button
              type="button"
              onClick={this.handleTryAgain}
              className="min-h-[44px] lg:min-h-[36px] btn-forge-primary inline-flex items-center gap-1.5 px-4 py-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Try again</span>
            </button>

            <button
              type="button"
              onClick={this.handleResetWorkspaceAndReload}
              className="min-h-[44px] lg:min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-2 border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-primary transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-flame-500" />
              <span>Reset workspace and reload</span>
            </button>

            <button
              type="button"
              onClick={() => void this.handleCopyErrorReport()}
              className="min-h-[44px] lg:min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-2 border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer"
            >
              {this.state.copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-olive-500" />
                  <span className="text-olive-500">Copied report</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy error report</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }
}
