# Security policy

## Reporting a vulnerability

Please do not publish credentials, exploit details, or sensitive personal data in a public issue. Report suspected vulnerabilities privately to the repository maintainer through GitHub's private vulnerability reporting feature if enabled, or by contacting the maintainer through a verified private channel. Include affected version/commit, reproduction steps, impact, and any safe mitigation. The repository's private reporting configuration has not yet been verified.

## Current security design

- SQL executes in a Web Worker using sql.js and SQLite compiled to WebAssembly. Worker isolation keeps query execution off the UI thread; it is not a substitute for browser or operating-system sandboxing.
- User progress and drafts are stored through the browser storage API. They are available to scripts executing in the same origin and are not encrypted. Do not store secrets in QueryForge progress.
- SQLite snapshots use IndexedDB and are treated as cache data; the engine has recovery paths for invalid snapshots and unavailable storage.
- Vercel configuration defines CSP, frame restrictions, content-type protection, referrer policy, permissions policy, HSTS, and cache headers. Deployed response headers have not been independently verified.
- The initial audit found four moderate advisories in Workbox's build-only `glob`/`minimatch` chain. A scoped npm override pins Workbox to patched `glob@14.0.6`, which resolves `minimatch@11.0.18`; the `glob` major override is limited to `workbox-build`. A clean `npm ci`, production build, unit suite, browser suite, and full `npm audit` passed with this override. The full audit now reports zero vulnerabilities. Advisory details: [glob abort handling](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), [glob ignore patterns](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g), [minimatch pattern amplification](https://github.com/advisories/GHSA-g3hv-75wg-m249), and [minimatch escaping](https://github.com/advisories/GHSA-c859-jr93-m5j4).

## Release checks

Before a public release, run a full dependency audit (`npm audit`), scan the repository for secrets (e.g. Gitleaks), verify CSP and response headers on the deployed preview, and review any Git history that will be published. Never include private notes, credentials, or environment files in a release.
