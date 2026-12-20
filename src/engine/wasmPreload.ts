const SQL_WASM_PRELOAD_SELECTOR =
  'link[rel="preload"][data-sql-wasm-preload="true"]';

let registeredWasmUrl = '';

/**
 * Registers the Vite-resolved WASM URL at browser startup. The application shell owns
 * the URL import; worker initialization receives the same URL in its worker bundle.
 */
export function setSqlWasmAssetUrl(url: string): void {
  if (typeof url === 'string' && url.length > 0) {
    registeredWasmUrl = url;
  }
}

export function getSqlWasmAssetUrl(): string {
  return registeredWasmUrl;
}

export async function resolveSqlWasmAssetUrl(): Promise<string> {
  return registeredWasmUrl;
}

function injectPreloadLink(resolvedUrl: string): string | null {
  if (typeof document === 'undefined' || !document.head || !resolvedUrl) {
    return null;
  }

  const existing = document.head.querySelector<HTMLLinkElement>(
    SQL_WASM_PRELOAD_SELECTOR
  );
  if (existing) {
    return existing.getAttribute('href') || resolvedUrl;
  }

  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'fetch';
  link.type = 'application/wasm';
  link.crossOrigin = 'anonymous';
  link.href = resolvedUrl;
  link.setAttribute('data-sql-wasm-preload', 'true');
  document.head.appendChild(link);
  return resolvedUrl;
}

/**
 * Injects a deduplicated `<link rel="preload" as="fetch" type="application/wasm" crossorigin="anonymous">`
 * using the Vite-resolved WebAssembly asset URL so the browser fetches the WASM binary in parallel
 * with worker creation and reuses the single HTTP/ServiceWorker cache entry.
 */
export function preloadSqlWasm(): string | null {
  if (typeof document === 'undefined' || !document.head) {
    return null;
  }
  const resolvedUrl = getSqlWasmAssetUrl();
  if (resolvedUrl) {
    return injectPreloadLink(resolvedUrl);
  }
  void resolveSqlWasmAssetUrl().then((url) => {
    if (url) {
      injectPreloadLink(url);
    }
  });
  return null;
}

/**
 * Schedules a non-blocking WASM preload during browser idle time so catalog and informational
 * routes never compete with critical initial rendering while keeping subsequent workspace entry fast.
 */
export function scheduleIdleSqlWasmPreload(timeoutMs = 1500): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => undefined;
  }

  type IdleWindow = Window & {
    requestIdleCallback?: (
      cb: () => void,
      opts?: { timeout: number }
    ) => number;
    cancelIdleCallback?: (handle: number) => void;
  };
  const win = window as IdleWindow;

  if (typeof win.requestIdleCallback === 'function') {
    const idleId = win.requestIdleCallback(
      () => {
        preloadSqlWasm();
      },
      { timeout: timeoutMs }
    );
    return () => {
      if (typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
    };
  }

  const timerId = window.setTimeout(() => {
    preloadSqlWasm();
  }, Math.min(timeoutMs, 600));
  return () => {
    window.clearTimeout(timerId);
  };
}
