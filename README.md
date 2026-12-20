<div align="center">

# QueryForge

**An offline-capable, browser-based SQL practice platform and DBMS workbench.**

Practice **368 SQL problems** across **8 relational schemas** and **19 topics** — powered locally by SQLite WebAssembly with zero backend setup required.

[![Live Site](https://img.shields.io/badge/Live%20Site-queryforge.ramnivas.in-14110e?style=flat-square)](https://queryforge.ramnivas.in)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![SQLite WASM](https://img.shields.io/badge/SQLite-WebAssembly-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://sql.js.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

[**Live Demo**](https://queryforge.ramnivas.in) · [**Screenshots**](#screenshots) · [**Features**](#features) · [**Getting Started**](#getting-started) · [**Contributing**](CONTRIBUTING.md)

</div>

---

## Live Website

The live production app is available at **[https://queryforge.ramnivas.in](https://queryforge.ramnivas.in)**.

No account, installation, or database server is required — all SQL queries run directly in your browser inside a WebAssembly SQLite Web Worker, and your progress is saved locally.

---

## Features

- **368 Interactive SQL Problems** — Organized across 19 topics and 3 difficulty levels (Easy, Medium, Hard), with contextual starter queries, hints, and detailed explanations.
- **8 Relational Schemas** — Explore realistic multi-table schemas (`company_hr`, `ecommerce`, `university`, `banking`, `streaming`, `library`, `saas`, `logistics`) with interactive schema visualization and sample data previews.
- **In-Browser SQLite Engine** — Executes SQL locally via `sql.js` (WebAssembly) inside a dedicated Web Worker so the UI stays responsive even for complex queries.
- **Instant Grading & Diff Diagnostics** — Compares your output against reference solutions across primary and alternate datasets, with column checks, row diffs, numeric tolerance, and tie-aware `ORDER BY` comparison.
- **SQL Workbench Tooling** — Includes syntax highlighting (Paper light & Ink dark themes), autocomplete, formatting, `EXPLAIN` query plan inspection, a step-by-step query pipeline debugger, and beginner-friendly SQL error explanations.
- **14 DBMS & SQL Cheatsheet Modules** — Revision guides covering ER modelling, keys, relational algebra, window functions, normalization (1NF–4NF), ACID, 2PL, MVCC, ARIES recovery, B+ trees, and query optimization — complete with **42 MCQs** and **32 flashcards**.
- **Timed Practice Modes** — Sharpen under pressure with **10-minute Speed Drills** and role-based **Mock Interviews** (Junior Analyst through Staff/Principal).
- **Progress & Spaced Repetition (SRS)** — Track solved problems, topic mastery, attempts, and review schedules with local backup export/import.
- **Free-Form SQL Playground** — Run ad-hoc queries against preloaded relational tables with CSV import support.
- **PWA & Responsive Design** — Installable Progressive Web App with generated service worker and responsive desktop and mobile layouts.

---

## Screenshots

### Desktop — Paper (Light) & Ink (Dark)

| Catalog — Paper (Light) | Catalog — Ink (Dark) |
| :---: | :---: |
| ![QueryForge Desktop Catalog (Light)](docs/screenshots/desktop-catalog-light.png) | ![QueryForge Desktop Catalog (Dark)](docs/screenshots/desktop-catalog-dark.png) |

| SQL Workspace — Paper (Light) | SQL Workspace — Ink (Dark) |
| :---: | :---: |
| ![QueryForge Desktop Workspace (Light)](docs/screenshots/desktop-workspace-light.png) | ![QueryForge Desktop Workspace (Dark)](docs/screenshots/desktop-workspace-dark.png) |

### Mobile Stacked Workspace — Paper (Light) & Ink (Dark)

| Mobile Workspace — Paper (Light) | Mobile Workspace — Ink (Dark) |
| :---: | :---: |
| ![QueryForge Mobile Workspace (Light)](docs/screenshots/mobile-workspace-light.png) | ![QueryForge Mobile Workspace (Dark)](docs/screenshots/mobile-workspace-dark.png) |

---

## Architecture & How It Works

QueryForge runs SQLite entirely client-side using WebAssembly (`sql.js`) inside a dedicated Web Worker. User queries and reference solutions execute against isolated in-memory database instances and are compared by columns, rows, and documented ordering rules. Drafts, attempts, and SRS schedules live in browser storage — no backend server or user login is required.

```mermaid
flowchart LR
  UI[React UI] --> Engine[SQL Execution Client]
  Engine --> Worker[Web Worker]
  Worker --> SQLite[sql.js / SQLite WASM]
  Engine --> Grader[Result Comparison & Diff]
  Grader --> UI
```

Question authoring sources compile deterministically into a lightweight runtime catalog, lazy-loaded per-question detail modules, a separate search index chunk, and a gitignored audit bank. See [docs/DATA_PIPELINE.md](docs/DATA_PIPELINE.md) for details.

```mermaid
flowchart LR
  Inputs[Authoring Sources] --> Gen[npm run build:questions]
  Gen --> Catalog[catalog.ts]
  Gen --> Details[details/*.ts]
  Gen --> Search[searchIndex.ts]
  Gen --> Audit[scripts/generated/fullBank.ts]
  Catalog --> App[Runtime App]
  Details --> App
  Search --> App
```

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| UI Framework | React 19, React Router v7 |
| Language | TypeScript |
| Styling | Tailwind CSS v4, Fraunces / Instrument Sans / IBM Plex Mono (`@fontsource`) |
| SQL Engine | SQLite WebAssembly (`sql.js` inside a Web Worker) |
| Build & Tooling | Vite 8, `vite-plugin-pwa`, `tsx` |
| Motion & UX | `motion`, `lenis`, `lucide-react`, `canvas-confetti` |
| Testing | Node/TSX regression suites, Playwright, `axe-core` |
| Hosting | Static deployment (Vercel configuration included) |

---

## Getting Started

### Prerequisites

- **Node.js** `^20.19.0 || >=22.12.0` (required by Vite 8 and `@vitejs/plugin-react` 6)
- **npm**

### Local Development

```bash
# 1. Install dependencies
npm ci

# 2. Start the development server on http://localhost:3000
npm run dev
```

### Environment Variables

No API keys or backend credentials are required. Optional variables can be placed in `.env.local` (see [`.env.example`](.env.example)):

| Variable | Description |
| --- | --- |
| `VITE_SITE_URL` | Canonical public origin without a trailing slash (e.g. `https://queryforge.ramnivas.in`). Used to generate `public/sitemap.xml`, `public/robots.txt`, and prerendered canonical/Open Graph tags. When unset, builds print a warning, omit canonical/`og:url` tags, and emit relative URLs. |
| `VITE_ALLOWED_HOSTS` | Comma-separated list of extra trusted hostnames for the Vite dev/preview server. `localhost`, `127.0.0.1`, `::1`, and `.run.app` are allowed by default. |

```bash
VITE_SITE_URL=https://queryforge.ramnivas.in
VITE_ALLOWED_HOSTS=dev.example.local,.tunnel.example.com
```

### Common Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server on port 3000 |
| `npm run build` | Build production bundle, generate sitemap/robots, and prerender SEO route metadata |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Regenerate question bank and run strict TypeScript check (`tsc --noEmit`) |
| `npm test` | Build and run SQL grader, storage, validation, starter, SEO, sidebar, state machine, and syntax suites |
| `npm run test:browser` | Run Playwright production-preview workflows and `axe-core` accessibility checks |
| `npm run build:questions` | Deterministically regenerate catalog, detail modules, search index, and audit bank |
| `npm run validate:questions` | Validate schema references, IDs/slugs, required fields, and starter query safety |
| `npm run audit:content -- --strict` | Run content quality heuristics (intent, hint leakage, explanations, duplicates) |
| `npm run audit:ordering` | Inspect `ORDER BY` inference metadata across order-sensitive questions |

---

## Project Structure

```text
├── .github/
│   ├── ISSUE_TEMPLATE/     # Bug, feature, and question content templates
│   ├── workflows/ci.yml    # Lint, validation, unit, browser, build, and Lighthouse CI
│   └── PULL_REQUEST_TEMPLATE.md
├── docs/
│   ├── screenshots/        # Desktop & mobile light/dark previews
│   ├── DATA_PIPELINE.md    # Question generation and validation workflow
│   └── ROADMAP.md          # Planned improvements and research items
├── public/                 # PWA icons, 404.html, social preview, sitemap.xml, robots.txt
├── scripts/                # Question generator, validators, audits, and regression suites
├── src/
│   ├── components/         # Workspace, catalog, cheatsheet, playground, modals, and UI primitives
│   ├── data/               # 368 questions, 8 schemas, 14 cheatsheet modules, roadmap, interviews
│   ├── engine/             # WebAssembly SQLite worker, caching, and result comparator
│   ├── hooks/              # Draft persistence, search index, online status, and PWA install hooks
│   ├── state/              # Explicit reducers for workspace execution, overlays, and pipelines
│   ├── types/              # Shared TypeScript definitions
│   └── utils/              # SQL formatter, autocomplete, error explainer, SRS, SEO, and storage
├── vercel.json             # Security headers, caching, and static routing config
└── vite.config.ts          # Vite, code splitting, and PWA service worker config
```

---

## Adding a Question

1. Read [docs/DATA_PIPELINE.md](docs/DATA_PIPELINE.md) to edit the authoring source of truth rather than generated files.
2. Follow [CONTRIBUTING.md](CONTRIBUTING.md) and [CONTENT_POLICY.md](CONTENT_POLICY.md) — questions must be original with safe starter SQL and valid schema references.
3. Run:

```bash
npm run build:questions
npm run validate:questions
npm run audit:content -- --strict
npm run lint
npm test
```

---

## Roadmap

- [ ] Free-form SQL Playground query link sharing
- [ ] Alternative accepted answers with equivalence checks
- [ ] Personalized practice recommendations based on local attempts
- [ ] Daily challenge and streak calendar
- [ ] Interactive SQL index laboratory
- [ ] Optional multi-dialect exploration (PostgreSQL via PGlite)

See [docs/ROADMAP.md](docs/ROADMAP.md) for the full prioritized plan.

---

## Contributing

Contributions, bug reports, and question ideas are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), and [CONTENT_POLICY.md](CONTENT_POLICY.md) before opening a pull request.

For security reports, see [SECURITY.md](SECURITY.md).

---

## License

Licensed under the [MIT License](LICENSE). Before cutting a tagged public release, fill in the `<YEAR>` and `<COPYRIGHT HOLDER>` placeholders in `LICENSE` and `<OWNER>` in `package.json`, and review content provenance notes in [THIRD_PARTY.md](THIRD_PARTY.md) and [CONTENT_POLICY.md](CONTENT_POLICY.md).

## Disclaimer

Company names or role titles used in interview profiles describe general problem styles and contexts only and are not affiliated with or endorsed by any organization.
