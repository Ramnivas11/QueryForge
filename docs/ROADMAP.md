# QueryForge roadmap

Priorities follow correctness, user value, performance, maintenance, and contribution value. Items are proposals until implemented and verified.

## Now: reliability and release readiness

1. Complete manual provenance review for question content, datasets, screenshots, and bundled assets.
2. Verify PWA offline/update recovery, CSP headers, and HTTP 404 behavior on the eventual public deployment.
3. Complete browser accessibility review and transitive dependency/license review.
4. Finish dead-code and dependency analysis.

## Next: high-value local learning

| Feature | User value | Complexity | Performance impact | Maintenance cost | Security and privacy | Dependencies | Priority |
|---|---|---|---|---|---|---|---|
| Alternative accepted answers | Lets distinct valid SQL approaches pass when result checks prove equivalence | Medium | Negligible runtime cost; metadata grows with each supported answer | Per-question authoring and regression cases | Local-only; keep result correctness strict | Grader equivalence rules and question schema | High after grader work |
| Personalized recommendations | Directs practice toward weak topics using existing local attempts | Medium | Small local calculation; lazy-load if it grows | Scoring transparency and topic mapping | Use local attempts only; explain inputs and allow reset | Progress history and topic tags | Medium |
| Daily challenge and streak calendar | Provides a lightweight return habit | Medium | Small local state and calendar view | Timezone, missed days, and migration behavior | No account or network needed; avoid coercive reminders | Stable challenge selection and local storage | Medium |
| SQL index laboratory | Makes query plans and indexes interactive | Medium-high | Extra query work and potentially large sample data | Keep examples accurate across SQLite versions | Isolated in-memory database; validate SQL input | SQLite query-plan support and measured examples | Medium |

## Research before commitment

| Feature | Potential value | Complexity | Performance impact | Maintenance cost | Security and privacy | Dependencies | Recommendation |
|---|---|---|---|---|---|---|---|
| PostgreSQL mode with PGlite | Practice dialect-specific PostgreSQL features | High | Large WASM download and memory use; lazy-load only | Engine upgrades, dialect differences, offline behavior | Isolate databases and disclose local execution boundaries | PGlite package, PostgreSQL-compatible schema and tests | Prototype bundle and memory feasibility; retain sql.js |
| Optional AI hints | Graduated explanations | Medium-high | Network latency and model response size; keep opt-in code lazy | Provider changes, cost controls, prompt and answer quality | SQL/schema may disclose user data; BYO key and explicit request consent | Provider API or user-supplied key, request UI | Defer pending privacy and correctness design |
| Cloud sync | Cross-device progress | High | Small client cost; backend adds network dependency | Authentication, migrations, conflict resolution, support | Account data, access control, retention and deletion | Hosted backend such as Supabase, auth and sync protocol | Wait for demonstrated need; retain local-first behavior |

No speculative feature is scheduled ahead of correctness and storage reliability.
