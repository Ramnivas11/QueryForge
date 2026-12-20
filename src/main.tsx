import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AlertTriangle, X } from 'lucide-react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { SmoothScrollProvider } from './components/SmoothScroll.tsx';
import { setSqlWasmAssetUrl } from './engine/wasmPreload.ts';
import { reportError } from './utils/logger.ts';
import { getStorageHealth, subscribeStorageHealth } from './utils/safeStorage.ts';
import 'lenis/dist/lenis.css';
import './fonts.css';
import './index.css';

setSqlWasmAssetUrl(wasmUrl);

interface ToastEventDetail {
  id: number;
  message: string;
  detail?: string;
}

const GLOBAL_ERROR_TOAST_EVENT = 'queryforge:global-error-toast';

function dispatchGlobalErrorToast(detail?: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<ToastEventDetail>(GLOBAL_ERROR_TOAST_EVENT, {
      detail: {
        id: Date.now(),
        message: 'Something went wrong',
        detail,
      },
    })
  );
}

// Global non-blocking handlers for uncaught synchronous errors and unhandled promise rejections
if (typeof window !== 'undefined') {
  window.addEventListener('error', (event: ErrorEvent) => {
    const err = event.error ?? new Error(event.message || 'Uncaught window error');
    reportError(err, {
      source: 'window.onerror',
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
    });
    dispatchGlobalErrorToast(event.message);
  });

  window.addEventListener(
    'unhandledrejection',
    (event: PromiseRejectionEvent) => {
      reportError(event.reason, {
        source: 'window.onunhandledrejection',
      });
      const detail =
        event.reason instanceof Error
          ? event.reason.message
          : typeof event.reason === 'string'
          ? event.reason
          : undefined;
      dispatchGlobalErrorToast(detail);
    }
  );
}

export const GlobalErrorToastHost: React.FC = () => {
  const [toast, setToast] = useState<ToastEventDetail | null>(null);
  const [storageHealth, setStorageHealth] = useState(getStorageHealth);
  const [storageNoticeDismissed, setStorageNoticeDismissed] = useState(false);

  useEffect(
    () =>
      subscribeStorageHealth((next) => {
        setStorageHealth(next);
        if (next.status !== 'healthy') setStorageNoticeDismissed(false);
      }),
    []
  );

  useEffect(() => {
    let timer: number | null = null;

    const handleToast = (e: Event) => {
      const custom = e as CustomEvent<ToastEventDetail>;
      setToast(custom.detail);
      if (timer !== null) {
        window.clearTimeout(timer);
      }
      timer = window.setTimeout(() => {
        setToast(null);
      }, 5000);
    };

    window.addEventListener(GLOBAL_ERROR_TOAST_EVENT, handleToast);
    return () => {
      window.removeEventListener(GLOBAL_ERROR_TOAST_EVENT, handleToast);
      if (timer !== null) {
        window.clearTimeout(timer);
      }
    };
  }, []);

  const storageNeedsAttention =
    storageHealth.status === 'unavailable' ||
    storageHealth.status === 'quota-exceeded' ||
    storageHealth.status === 'error';
  if (!toast && (!storageNeedsAttention || storageNoticeDismissed)) return null;

  return (
    <>
    {storageNeedsAttention && !storageNoticeDismissed && (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-16 md:bottom-4 left-4 z-[90] max-w-sm w-[calc(100vw-2rem)] stamp bg-ide-surface text-ide-primary p-3 flex items-start gap-2.5 font-mono text-xs pointer-events-auto"
      >
        <AlertTriangle className="w-4 h-4 text-crimson-500 shrink-0 mt-0.5" />
        <div className="min-w-0 flex-1">
          <div className="font-bold">Progress could not be saved. Export a backup.</div>
          <div className="text-[11px] text-ide-secondary mt-0.5">Use Export Progress JSON in Settings.</div>
        </div>
        <button
          type="button"
          onClick={() => setStorageNoticeDismissed(true)}
          aria-label="Dismiss storage warning"
          className="p-1 text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    )}
    {toast && <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 md:bottom-4 right-4 z-[90] max-w-sm w-[calc(100vw-2rem)] stamp bg-ide-surface text-ide-primary p-3 flex items-start gap-2.5 font-mono text-xs pointer-events-auto"
    >
      <AlertTriangle className="w-4 h-4 text-crimson-500 shrink-0 mt-0.5" />
      <div className="min-w-0 flex-1">
        <div className="font-bold text-ide-primary">{toast.message}</div>
        {toast.detail && (
          <div className="text-[11px] text-ide-secondary truncate mt-0.5">
            {toast.detail}
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={() => setToast(null)}
        aria-label="Dismiss error notification"
        className="p-1 text-ide-secondary hover:text-ide-primary transition-colors cursor-pointer shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>}
    </>
  );
};

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary
      variant="full"
      name="RootApplication"
      title="QueryForge encountered an unexpected error"
    >
      <BrowserRouter>
        <SmoothScrollProvider>
          <App />
          <GlobalErrorToastHost />
        </SmoothScrollProvider>
      </BrowserRouter>
      <SpeedInsights />
    </ErrorBoundary>
  </React.StrictMode>
);
