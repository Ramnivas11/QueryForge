import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Database,
  FileText,
  HardDrive,
  Scale,
  Shield,
  Terminal,
} from 'lucide-react';
import { AnvilSparkIcon } from './ForgeUI';
import { SmoothScrollArea } from './SmoothScroll';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <SmoothScrollArea
      data-route-scroll
      className="flex-1 w-full h-full overflow-y-auto bg-ide-canvas text-ide-primary"
      contentClassName="px-4 sm:px-6 py-8 min-h-full"
    >
      <article className="max-w-3xl mx-auto stamp bg-ide-editor p-6 sm:p-8 space-y-6">
        <header className="space-y-2 pb-4 border-b ledger-rule">
          <div className="flex items-center justify-between gap-2 font-mono text-xs text-flame-500 font-semibold uppercase tracking-wider">
            <span className="inline-flex items-center gap-2">
              <Shield className="w-4 h-4 shrink-0" />
              <span>Privacy Policy</span>
            </span>
            <span className="text-ide-muted font-normal">
              Local-First Architecture
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ide-primary">
            How QueryForge handles your data
          </h1>
          <p className="text-xs sm:text-sm text-ide-secondary leading-relaxed font-sans">
            QueryForge has no user accounts, no login wall, and no remote SQL
            execution backend. All query execution and learning progress stay in
            your browser.
          </p>
        </header>

        <section className="space-y-4 text-xs sm:text-sm text-ide-secondary leading-relaxed font-sans">
          <div className="p-4 border border-ide-hairline bg-ide-surface space-y-2">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-ide-primary uppercase tracking-wider">
              <Database className="w-3.5 h-3.5 text-flame-500 shrink-0" />
              <span>1. In-Browser SQL Execution</span>
            </div>
            <p>
              Every query in the Problem Workspace, SQL Sandbox, Cheatsheet
              snippets, Timed Speed Drill, and Mock Interview executes inside a
              local WebAssembly SQLite Web Worker (<code className="font-mono text-ide-primary">sql.js</code>)
              on your device. Your SQL code, CSV scratch table imports, and query
              outputs are never transmitted to any server for execution or grading.
            </p>
          </div>

          <div className="p-4 border border-ide-hairline bg-ide-surface space-y-2">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-ide-primary uppercase tracking-wider">
              <HardDrive className="w-3.5 h-3.5 text-olive-500 shrink-0" />
              <span>2. Browser Storage &amp; Offline Caching</span>
            </div>
            <p>
              QueryForge stores your practice state locally using standard browser
              APIs:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs">
              <li>
                <strong className="text-ide-primary">localStorage</strong>: Solved
                problem IDs, SQL drafts, attempt history, spaced-repetition review
                schedules, speed-drill high scores, cheatsheet bookmarks/flashcards,
                and Light/Dark theme preference.
              </li>
              <li>
                <strong className="text-ide-primary">IndexedDB</strong>: Pre-built
                SQLite baseline schema snapshots cached locally to speed up database
                initialization across sessions.
              </li>
              <li>
                <strong className="text-ide-primary">Service Worker Cache</strong>:
                Static application assets and the SQLite WebAssembly binary cached
                for offline PWA use.
              </li>
            </ul>
            <p className="text-xs">
              You can export a portable JSON backup of your progress at any time
              from the Progress view or clear site storage in your browser
              settings to erase all local state.
            </p>
          </div>

          <div className="p-4 border border-ide-hairline bg-ide-surface space-y-2">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-ide-primary uppercase tracking-wider">
              <Terminal className="w-3.5 h-3.5 text-steel-500 shrink-0" />
              <span>3. Shareable Sandbox Links &amp; Web Analytics</span>
            </div>
            <p>
              When you generate a share link in the SQL Sandbox, the active
              database ID and SQL text are compressed into the URL fragment (
              <code className="font-mono text-ide-primary">#pg=...</code>). URL
              fragments stay client-side in standard browser requests. QueryForge
              integrates Vercel Web Analytics and Vercel Speed Insights. Actual
              collection depends on whether each service is enabled for the
              deployment; that dashboard setting has not been independently
              verified. When enabled, Web Analytics reports page views and may include the page path,
              referrer, filtered query parameters, timestamp, approximate
              geography, device type, operating system, and browser. Vercel
              documents a request-derived visitor hash that expires after 24
              hours and says Web Analytics does not use cookies. Speed Insights
              reports real-user page performance measurements such as loading,
              layout stability, and interaction metrics. QueryForge does not
              send SQL text, query results, drafts, or learning progress as
              custom analytics events.
            </p>
          </div>

          <div className="p-4 border border-ide-hairline bg-ide-surface space-y-2">
            <div className="font-mono text-xs font-bold text-ide-primary uppercase tracking-wider">
              4. Service Providers, Retention &amp; Controls
            </div>
            <p>
              Vercel hosts the application and provides its Web Analytics and
              Speed Insights services. Those services receive the request and
              telemetry data described above. Their handling and retention are
              governed by Vercel’s service terms and project configuration;
              QueryForge’s current Vercel retention settings have not been
              independently verified. Browser progress and drafts remain in
              this browser until site storage is cleared. The service worker
              caches app resources and replaces outdated caches during updates.
            </p>
            <p>
              You can export or import your progress backup from the app and
              clear QueryForge’s site storage through your browser settings.
              QueryForge currently has no in-app control to opt out of Vercel
              telemetry; browser privacy tools or network controls may block
              those requests. Blocking telemetry does not affect local SQL
              execution or stored progress.
            </p>
            <p className="text-[11px]">
              See{' '}
              <a href="https://vercel.com/docs/analytics/privacy-policy" className="underline underline-offset-2" target="_blank" rel="noopener noreferrer">Vercel Analytics privacy details</a>{' '}
              and{' '}
              <a href="https://vercel.com/docs/speed-insights" className="underline underline-offset-2" target="_blank" rel="noopener noreferrer">Vercel Speed Insights</a>.
            </p>
          </div>
        </section>

        <footer className="pt-4 border-t ledger-rule flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/problems"
              className="min-h-[40px] lg:min-h-[34px] btn-forge-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Problems</span>
            </Link>
            <Link
              to="/playground"
              className="min-h-[40px] lg:min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-primary transition-colors cursor-pointer"
            >
              <Terminal className="w-3.5 h-3.5 text-flame-500" />
              <span>Open SQL Sandbox</span>
            </Link>
          </div>

          <Link
            to="/terms"
            className="text-ide-secondary hover:text-flame-500 hover:underline underline-offset-4"
          >
            Terms of Use →
          </Link>
        </footer>
      </article>
    </SmoothScrollArea>
  );
};

export const TermsOfUsePage: React.FC = () => {
  return (
    <SmoothScrollArea
      data-route-scroll
      className="flex-1 w-full h-full overflow-y-auto bg-ide-canvas text-ide-primary"
      contentClassName="px-4 sm:px-6 py-8 min-h-full"
    >
      <article className="max-w-3xl mx-auto stamp bg-ide-editor p-6 sm:p-8 space-y-6">
        <header className="space-y-2 pb-4 border-b ledger-rule">
          <div className="flex items-center justify-between gap-2 font-mono text-xs text-flame-500 font-semibold uppercase tracking-wider">
            <span className="inline-flex items-center gap-2">
              <Scale className="w-4 h-4 shrink-0" />
              <span>Terms of Use</span>
            </span>
            <span className="text-ide-muted font-normal">
              Educational Workbench
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ide-primary">
            QueryForge Terms of Use
          </h1>
          <p className="text-xs sm:text-sm text-ide-secondary leading-relaxed font-sans">
            Terms governing access to QueryForge&apos;s interactive SQL challenges,
            SQL Sandbox, and DBMS study reference.
          </p>
        </header>

        <section className="space-y-4 text-xs sm:text-sm text-ide-secondary leading-relaxed font-sans">
          <div className="p-4 border border-ide-hairline bg-ide-surface space-y-1.5">
            <h2 className="font-mono text-xs font-bold text-ide-primary uppercase tracking-wider">
              1. Educational Purpose &amp; Synthetic Datasets
            </h2>
            <p>
              QueryForge is provided free for learning SQL and database concepts.
              All schemas, sample records, and challenge scenarios are synthetic
              educational examples.
            </p>
          </div>

          <div className="p-4 border border-ide-hairline bg-ide-surface space-y-1.5">
            <h2 className="font-mono text-xs font-bold text-ide-primary uppercase tracking-wider">
              2. SQLite Dialect &amp; Local Responsibility
            </h2>
            <p>
              Queries execute against SQLite via WebAssembly. Syntax, type affinity,
              date functions, and optimizer plans may differ from PostgreSQL, MySQL,
              or SQL Server in production environments. Because drafts, solved
              progress, and review schedules live in your browser&apos;s local
              storage, back up your JSON progress file before clearing browser data.
            </p>
          </div>

          <div className="p-4 border border-ide-hairline bg-ide-surface space-y-1.5">
            <h2 className="font-mono text-xs font-bold text-ide-primary uppercase tracking-wider">
              3. Acceptable Use &amp; Warranty Disclaimer
            </h2>
            <p>
              Do not import sensitive, confidential, or regulated personal data
              into the CSV scratch-table importer on shared or untrusted devices.
              The workbench, grading checks, and reference documentation are
              provided &ldquo;as is&rdquo; without warranty of uninterrupted
              availability or fitness for a particular production purpose.
            </p>
          </div>
        </section>

        <footer className="pt-4 border-t ledger-rule flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/problems"
              className="min-h-[40px] lg:min-h-[34px] btn-forge-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Problems</span>
            </Link>
            <Link
              to="/cheatsheet"
              className="min-h-[40px] lg:min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-primary transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-flame-500" />
              <span>DBMS Cheatsheet</span>
            </Link>
          </div>

          <Link
            to="/privacy"
            className="text-ide-secondary hover:text-flame-500 hover:underline underline-offset-4"
          >
            Privacy Policy →
          </Link>
        </footer>
      </article>
    </SmoothScrollArea>
  );
};

interface NotFoundPageProps {
  invalidSlug?: string;
  invalidSectionId?: string;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  invalidSlug,
  invalidSectionId,
}) => {
  return (
    <SmoothScrollArea
      data-route-scroll
      className="flex-1 w-full h-full overflow-y-auto bg-ide-canvas text-ide-primary"
      contentClassName="p-4 sm:p-8 min-h-full flex items-center justify-center"
    >
      <div className="max-w-lg w-full stamp bg-ide-editor p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 ledger-rule">
          <span className="font-mono text-xs uppercase tracking-widest text-crimson-500 font-bold">
            404 · Not Found
          </span>
          <AnvilSparkIcon className="w-5 h-5" />
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ide-primary">
          {invalidSlug ? (
            <>
              Problem <span className="italic text-flame-500">not found</span>
            </>
          ) : invalidSectionId ? (
            <>
              Section <span className="italic text-flame-500">not found</span>
            </>
          ) : (
            <>
              Page <span className="italic text-flame-500">not found</span>
            </>
          )}
        </h1>

        <p className="text-xs sm:text-sm text-ide-secondary leading-relaxed font-sans">
          {invalidSlug ? (
            <>
              No SQL challenge matches the slug{' '}
              <code className="font-mono px-1.5 py-0.5 border border-ide-hairline bg-ide-surface text-ide-primary">
                {invalidSlug}
              </code>
              . Return to the problem catalog to browse all available challenges.
            </>
          ) : invalidSectionId ? (
            <>
              No DBMS or SQL cheatsheet section matches{' '}
              <code className="font-mono px-1.5 py-0.5 border border-ide-hairline bg-ide-surface text-ide-primary">
                {invalidSectionId}
              </code>
              . Browse the full cheatsheet or return to the problem catalog.
            </>
          ) : (
            'The route you requested does not exist in QueryForge. Return to the problem catalog to continue practicing.'
          )}
        </p>

        <div className="pt-3 flex flex-wrap items-center gap-2.5 font-mono text-xs">
          <Link
            to="/problems"
            className="min-h-[44px] lg:min-h-[36px] btn-forge-primary inline-flex items-center gap-1.5 px-4 py-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Problems</span>
          </Link>
          {invalidSectionId && (
            <Link
              to="/cheatsheet"
              className="min-h-[44px] lg:min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-2 border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-primary transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-flame-500" />
              <span>Full Cheatsheet</span>
            </Link>
          )}
        </div>
      </div>
    </SmoothScrollArea>
  );
};

export const DevCrashPage: React.FC = () => {
  throw new Error(
    'Intentional dev test crash triggered at /__crash to verify ErrorBoundary isolation.'
  );
};
