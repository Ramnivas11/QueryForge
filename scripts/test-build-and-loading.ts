import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {
  acquireWorkspaceDatabase,
  closeSharedValidationWorker,
  closeSharedWorkspaceWorker,
  executeQueryOnDb,
  getSqlWasmAssetUrl,
  preloadSqlWasm,
  scheduleIdleSqlWasmPreload,
  setSqlWasmAssetUrl,
  validateUserAnswer,
} from '../src/engine/sqlEngine';
import { loadQuestionDetail } from '../src/data/questions';

const distDir = path.resolve(process.cwd(), 'dist');
const assetsDir = path.join(distDir, 'assets');

function gzipSize(buf: Buffer): number {
  return zlib.gzipSync(buf).length;
}

async function runVerification() {
  console.log('=== Verifying Fonts, WASM Loading, and Production Chunking ===\n');

  assert.ok(
    fs.existsSync(distDir) && fs.existsSync(assetsDir),
    'dist/ and dist/assets/ must exist (run npm run build first)'
  );

  const assetFiles = fs.readdirSync(assetsDir);

  // 1. Verify Self-Hosted Fonts & Removal of External Google Fonts
  const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
  assert.ok(
    !indexHtml.includes('fonts.googleapis.com'),
    'dist/index.html must not reference fonts.googleapis.com'
  );
  assert.ok(
    !indexHtml.includes('fonts.gstatic.com'),
    'dist/index.html must not reference fonts.gstatic.com'
  );

  const woff2Files = assetFiles.filter((f) => f.endsWith('.woff2'));
  const woffFiles = assetFiles.filter((f) => f.endsWith('.woff'));
  assert.equal(
    woff2Files.length,
    14,
    `Expected exactly 14 Latin WOFF2 font files for used weights, found ${woff2Files.length}`
  );
  assert.equal(
    woffFiles.length,
    0,
    `Expected 0 legacy .woff files in dist/assets, found ${woffFiles.length}`
  );

  const expectedFontPrefixes = [
    'fraunces-latin-600-normal',
    'fraunces-latin-600-italic',
    'fraunces-latin-700-normal',
    'fraunces-latin-700-italic',
    'instrument-sans-latin-400-normal',
    'instrument-sans-latin-400-italic',
    'instrument-sans-latin-500-normal',
    'instrument-sans-latin-600-normal',
    'instrument-sans-latin-700-normal',
    'ibm-plex-mono-latin-400-normal',
    'ibm-plex-mono-latin-400-italic',
    'ibm-plex-mono-latin-500-normal',
    'ibm-plex-mono-latin-600-normal',
    'ibm-plex-mono-latin-700-normal',
  ];

  let totalFontBytes = 0;
  for (const prefix of expectedFontPrefixes) {
    const matched = woff2Files.find((f) => f.startsWith(prefix));
    assert.ok(matched, `Missing bundled WOFF2 font for ${prefix}`);
    totalFontBytes += fs.statSync(path.join(assetsDir, matched)).size;
  }

  // Check CSS font-family names and @font-face rules in bundled CSS
  const cssFile = assetFiles.find(
    (f) => f.startsWith('index-') && f.endsWith('.css')
  );
  assert.ok(cssFile, 'Bundled index-*.css must exist');
  const cssContent = fs.readFileSync(path.join(assetsDir, cssFile), 'utf8');
  assert.ok(cssContent.includes('Fraunces'), 'Bundled CSS must include Fraunces');
  assert.ok(
    cssContent.includes('Instrument Sans'),
    'Bundled CSS must include Instrument Sans'
  );
  assert.ok(
    cssContent.includes('IBM Plex Mono'),
    'Bundled CSS must include IBM Plex Mono'
  );
  assert.ok(
    cssContent.includes('font-display:swap'),
    'Bundled CSS @font-face declarations must use font-display: swap'
  );

  // Check PWA sw.js precaches all WOFF2 fonts and has no obsolete Google Fonts runtime caching
  const swContent = fs.readFileSync(path.join(distDir, 'sw.js'), 'utf8');
  assert.ok(
    !swContent.includes('google-fonts-stylesheets') &&
      !swContent.includes('google-fonts-webfonts'),
    'sw.js must not contain obsolete Google Fonts runtimeCaching rules'
  );
  for (const woff2 of woff2Files) {
    assert.ok(
      swContent.includes(woff2),
      `sw.js precache manifest must include ${woff2}`
    );
  }

  console.log(
    `✓ Fonts verified: ${woff2Files.length} Latin WOFF2 files (${(
      totalFontBytes / 1024
    ).toFixed(2)} kB total), 0 external Google Fonts requests, all precached in sw.js.`
  );

  // 2. Verify WebAssembly Asset URL Resolution & Preload Helper Behavior
  const wasmFiles = assetFiles.filter((f) => f.endsWith('.wasm'));
  assert.equal(wasmFiles.length, 1, 'Expected 1 hashed sql-wasm-*.wasm file');
  const wasmFile = wasmFiles[0];
  assert.ok(
    swContent.includes(wasmFile),
    `sw.js precache manifest must include ${wasmFile}`
  );
  assert.ok(
    !indexHtml.includes('/assets/sql-wasm.wasm'),
    'index.html must not hardcode /assets/sql-wasm.wasm'
  );

  const indexJsName = assetFiles.find(
    (f) => f.startsWith('index-') && f.endsWith('.js')
  );
  assert.ok(indexJsName, 'Built index-*.js must exist');
  const indexJsContent = fs.readFileSync(
    path.join(assetsDir, indexJsName),
    'utf8'
  );
  const expectedResolvedWasmPath = `/assets/${wasmFile}`;
  assert.ok(
    indexJsContent.includes(expectedResolvedWasmPath),
    `Built ${indexJsName} must contain Vite-resolved WASM asset URL ${expectedResolvedWasmPath}`
  );

  setSqlWasmAssetUrl(expectedResolvedWasmPath);
  const resolvedUrl = getSqlWasmAssetUrl();
  assert.equal(
    resolvedUrl,
    expectedResolvedWasmPath,
    'getSqlWasmAssetUrl() must return the registered Vite-resolved WASM asset URL'
  );

  // Simulate DOM document.head to verify preloadSqlWasm() attributes & deduplication
  const appendedLinks: Array<Record<string, string>> = [];
  const origDocument = globalThis.document;
  const origWindow = globalThis.window;
  try {
    const mockHead = {
      querySelector: (selector: string) => {
        if (
          selector.includes('data-sql-wasm-preload') &&
          appendedLinks.length > 0
        ) {
          return {
            getAttribute: (name: string) => appendedLinks[0][name] ?? null,
          };
        }
        return null;
      },
      appendChild: (el: Record<string, string>) => {
        appendedLinks.push(el);
      },
    };
    (globalThis as unknown as { document: unknown }).document = {
      head: mockHead,
      createElement: (tag: string) => {
        const attrs: Record<string, string> = { tagName: tag };
        return {
          set rel(v: string) {
            attrs.rel = v;
          },
          get rel() {
            return attrs.rel;
          },
          set as(v: string) {
            attrs.as = v;
          },
          get as() {
            return attrs.as;
          },
          set type(v: string) {
            attrs.type = v;
          },
          get type() {
            return attrs.type;
          },
          set crossOrigin(v: string) {
            attrs.crossOrigin = v;
          },
          get crossOrigin() {
            return attrs.crossOrigin;
          },
          set href(v: string) {
            attrs.href = v;
          },
          get href() {
            return attrs.href;
          },
          setAttribute(k: string, v: string) {
            attrs[k] = v;
          },
          getAttribute(k: string) {
            return attrs[k];
          },
          _attrs: attrs,
        };
      },
    };

    const firstPreloadHref = preloadSqlWasm();
    const secondPreloadHref = preloadSqlWasm();
    assert.equal(firstPreloadHref, resolvedUrl);
    assert.equal(secondPreloadHref, resolvedUrl);
    assert.equal(
      appendedLinks.length,
      1,
      'preloadSqlWasm() must deduplicate and only inject a single <link rel="preload">'
    );
    const linkObj = appendedLinks[0] as unknown as {
      rel: string;
      as: string;
      type: string;
      crossOrigin: string;
      href: string;
    };
    assert.equal(linkObj.rel, 'preload');
    assert.equal(linkObj.as, 'fetch');
    assert.equal(linkObj.type, 'application/wasm');
    assert.equal(linkObj.crossOrigin, 'anonymous');
    assert.equal(linkObj.href, resolvedUrl);

    // Test idle scheduler cancellation
    let idleCallbackFired = false;
    (globalThis as unknown as { window: unknown }).window = {
      requestIdleCallback: () => {
        idleCallbackFired = true;
        return 42;
      },
      cancelIdleCallback: () => {
        idleCallbackFired = false;
      },
    };
    const cancelIdle = scheduleIdleSqlWasmPreload(1000);
    assert.equal(idleCallbackFired, true);
    cancelIdle();
    assert.equal(idleCallbackFired, false);
  } finally {
    (globalThis as unknown as { document: unknown }).document = origDocument;
    (globalThis as unknown as { window: unknown }).window = origWindow;
  }

  console.log(
    `✓ WASM Preloading verified: deduplicated <link rel="preload" as="fetch" type="application/wasm" crossorigin="anonymous"> with Vite-resolved URL.`
  );

  // 3. Verify Production Chunking & Initial Transfer Size
  const findChunk = (prefix: string) => {
    const f = assetFiles.find(
      (name) => name.startsWith(prefix) && name.endsWith('.js')
    );
    assert.ok(f, `Expected chunk starting with "${prefix}" in dist/assets`);
    const buf = fs.readFileSync(path.join(assetsDir, f));
    return {
      name: f,
      rawBytes: buf.length,
      gzipBytes: gzipSize(buf),
    };
  };

  const entryChunk = findChunk('index-');
  const reactVendorChunk = findChunk('react-vendor-');
  const sqlEngineChunk = findChunk('sql-engine-');
  const dbSchemasChunk = findChunk('db-schemas-');
  const uiIconsChunk = findChunk('ui-icons-');
  const questionsChunk = findChunk('questions-');
  const workspaceChunk = findChunk('WorkspaceView-');
  const catalogChunk = findChunk('ProblemsCatalog-');
  const workerChunk = findChunk('sql.worker-');

  assert.ok(
    entryChunk.rawBytes < 200 * 1024,
    `Entry chunk index-*.js should be < 200 kB, got ${(
      entryChunk.rawBytes / 1024
    ).toFixed(2)} kB`
  );
  assert.ok(
    !indexHtml.includes(sqlEngineChunk.name),
    'index.html must not modulepreload sql-engine chunk on non-workspace routes'
  );

  console.log('\n--- Production Chunk Breakdown ---');
  for (const chunk of [
    entryChunk,
    reactVendorChunk,
    questionsChunk,
    dbSchemasChunk,
    uiIconsChunk,
    catalogChunk,
    workspaceChunk,
    sqlEngineChunk,
    workerChunk,
  ]) {
    console.log(
      `  ${chunk.name.padEnd(36)} ${(chunk.rawBytes / 1024)
        .toFixed(2)
        .padStart(8)} kB │ gzip: ${(chunk.gzipBytes / 1024)
        .toFixed(2)
        .padStart(6)} kB`
    );
  }

  // 4. Verify SQL Workspace Initialization & First-Query Latency
  const t0 = performance.now();
  const lease = await acquireWorkspaceDatabase('company_hr');
  const tWorkspaceReady = performance.now() - t0;

  const tQueryStart = performance.now();
  const execRes = await executeQueryOnDb(
    lease,
    'SELECT dept_id, dept_name FROM departments ORDER BY dept_id;'
  );
  const tFirstQuery = performance.now() - tQueryStart;
  assert.equal(execRes.success, true);
  assert.equal(execRes.rowCount, 7);

  const q1 = await loadQuestionDetail('q-001');
  const valRes = await validateUserAnswer(q1, q1.solutionQuery);
  assert.equal(valRes.status, 'correct');

  lease.close();
  closeSharedWorkspaceWorker();
  closeSharedValidationWorker();

  console.log(
    `\n✓ SQL Workspace & First Query verified: workspace ready in ${tWorkspaceReady.toFixed(
      2
    )} ms, first query executed in ${tFirstQuery.toFixed(2)} ms.`
  );
}

runVerification().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
