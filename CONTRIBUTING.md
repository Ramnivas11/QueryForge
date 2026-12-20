# Contributing to QueryForge

Thanks for considering a contribution. Please open an issue first for broad changes so the scope and approach can be discussed.

This repository includes an MIT `LICENSE` template with placeholders (`<COPYRIGHT HOLDER>`, `<YEAR>`) that must be completed before a public release. Maintainers also review content and asset provenance before distributing accepted contributions.

## Development setup

- Node.js `^20.19.0 || >=22.12.0` (CI uses Node 22)
- npm

```sh
npm ci
npm run dev
```

Before opening a pull request, run:

```sh
npm run lint
npm run validate:questions
npm test
npm run build
npm run test:browser
```

`npm test` builds its required production artifacts through the `pretest` lifecycle hook.
`npm run test:browser` requires a Chromium browser. Install the matching Playwright browser with `npx playwright install chromium`; CI does this automatically.

## Project map

- `src/`: React application, SQL worker/engine, question runtime catalog, and UI.
- `src/data/questions/details/`: hand-maintained question detail modules.
- `scripts/questions_*.cjs`: question authoring inputs used by the deterministic question pipeline.
- `scripts/generate-question-bank.ts`: deterministic question catalog/detail generation.
- `scripts/generated/fullBank.ts`: gitignored, script-only generated bank used by content, ordering, and question validation audits; regenerated automatically by `validate:questions`, `audit:ordering`, `audit:content`, and `pretest`, and excluded from runtime imports.
- `scripts/`: validation, audit, build, and regression scripts.

See [the data pipeline guide](docs/DATA_PIPELINE.md) before changing question or schema generation.

## Adding or editing a question

Follow `CONTENT_POLICY.md`. Questions must be independently written, with original scenarios, data, wording, explanations, and solutions. Do not copy or closely paraphrase commercial question banks or books. Keep stable IDs, ensure starter SQL does not reveal the solution, and provide valid schema references and expected behavior.

After editing question sources, regenerate and validate as appropriate:

```sh
npm run build:questions
npm run validate:questions
npm test
```

The validator checks required fields, unique IDs/slugs, schema references, and starter-query safety. It does not prove correctness, originality, or licensing; include manual review in the pull request for content changes.

## Pull requests

- Keep changes focused and explain user impact and implementation choices.
- Include regression coverage for behavior changes.
- Update relevant documentation when behavior or workflows change.
- Do not include secrets, personal data, generated build output, or unrelated formatting churn.
- Describe checks actually run and identify browser or production behavior that remains unverified.
- Use clear commit subjects such as `fix: handle tied ORDER BY results`.

Maintainers review content provenance, accessibility, security, and compatibility before merging. See [the pull request template](.github/PULL_REQUEST_TEMPLATE.md).
