export const APP_VERSION = '1.0.0';

export interface ErrorReportContext {
  boundaryName?: string;
  componentStack?: string | null;
  route?: string;
  source?: string;
  [key: string]: unknown;
}

/**
 * Normalizes any thrown value into a standard Error instance.
 */
export function normalizeError(error: unknown): Error {
  if (error instanceof Error) {
    return error;
  }
  if (typeof error === 'string') {
    return new Error(error);
  }
  try {
    return new Error(JSON.stringify(error));
  } catch {
    return new Error(String(error));
  }
}

/**
 * Formats a plain-text diagnostic report suitable for clipboard sharing or issue filing.
 */
export function formatErrorReport(
  error: unknown,
  componentStack?: string | null
): string {
  const normalized = normalizeError(error);
  const route =
    typeof window !== 'undefined' ? window.location.href : 'unknown';
  const userAgent =
    typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown';

  const sections = [
    `QueryForge Error Report`,
    `=======================`,
    `App Version : ${APP_VERSION}`,
    `Timestamp   : ${new Date().toISOString()}`,
    `Route       : ${route}`,
    `User Agent  : ${userAgent}`,
    ``,
    `Message:`,
    normalized.message || 'Unknown error',
    ``,
    `Stack Trace:`,
    normalized.stack || 'No stack trace available',
  ];

  if (componentStack) {
    sections.push(``, `Component Stack:`, componentStack.trim());
  }

  return sections.join('\n');
}

/**
 * Central error logger for uncaught exceptions, rejected promises, and React ErrorBoundaries.
 */
export function reportError(
  error: unknown,
  context: ErrorReportContext = {}
): void {
  const normalized = normalizeError(error);
  const route =
    context.route ??
    (typeof window !== 'undefined' ? window.location.pathname : 'unknown');

  const payload = {
    appVersion: APP_VERSION,
    timestamp: new Date().toISOString(),
    route,
    ...context,
  };

  console.error('[QueryForge Error]', normalized, payload);

  // ---------------------------------------------------------------------------
  // SENTRY HOOK POINT:
  // When Sentry is configured, forward captured errors here:
  //
  // if (import.meta.env.PROD && window.Sentry) {
  //   window.Sentry.captureException(normalized, {
  //     extra: payload,
  //     tags: {
  //       route,
  //       boundary: context.boundaryName ?? 'global',
  //     },
  //   });
  // }
  // ---------------------------------------------------------------------------
}
