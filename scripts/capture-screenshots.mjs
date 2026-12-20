import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);

async function loadPlaywright() {
  try {
    return await import('playwright');
  } catch {
    const npmCache = process.env.npm_config_cache || path.join(os.homedir(), '.npm');
    const npxRoot = path.join(npmCache, '_npx');
    if (fs.existsSync(npxRoot)) {
      for (const dir of fs.readdirSync(npxRoot)) {
        const candidate = path.join(npxRoot, dir, 'node_modules', 'playwright', 'index.mjs');
        if (fs.existsSync(candidate)) {
          return await import(candidate);
        }
      }
    }
    throw new Error(
      'Playwright package not found. Run `npx playwright --version` or install playwright.'
    );
  }
}

function findChromiumExecutable() {
  const candidates = [
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    process.env.ProgramFiles && path.join(process.env.ProgramFiles, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    process.env['ProgramFiles(x86)'] && path.join(process.env['ProgramFiles(x86)'], 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    process.env.ProgramFiles && path.join(process.env.ProgramFiles, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell',
    '/usr/bin/chromium',
    '/usr/bin/google-chrome',
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return undefined;
}

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for preview server at ${url}`);
}

async function setThemeAndReload(page, theme) {
  await page.evaluate((t) => {
    localStorage.setItem('queryforge_theme', t);
  }, theme);
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
}

async function run() {
  const outDir = path.resolve(
    process.env.QUERYFORGE_SCREENSHOT_DIR || path.join(os.tmpdir(), 'queryforge-playwright-validation')
  );
  fs.mkdirSync(outDir, { recursive: true });

  const port = 4173;
  const baseUrl = `http://127.0.0.1:${port}`;
  const previewProc = spawn(
    process.execPath,
    [path.join(process.cwd(), 'node_modules', 'vite', 'bin', 'vite.js'), 'preview', '--port', String(port), '--host', '127.0.0.1', '--strictPort'],
    {
      stdio: 'pipe',
      env: { ...process.env, BROWSER: 'none' },
    }
  );

  let browser;
  try {
    await waitForServer(baseUrl);
    const { chromium } = await loadPlaywright();
    const executablePath = findChromiumExecutable();

    browser = await chromium.launch({
      headless: true,
      executablePath,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const pageErrors = [];
    const consoleErrors = [];

    // 1. Desktop (1440x900) Verification & Screenshots
    const desktopCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    });
    const page = await desktopCtx.newPage();
    await page.route('**/_vercel/**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/javascript', body: '' })
    );
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('response', (response) => {
      if (response.status() >= 400) consoleErrors.push(`HTTP ${response.status()} ${response.url()}`);
    });

    // Clear state & capture Desktop Catalog (Dark + Light)
    await page.goto(`${baseUrl}/problems`, { waitUntil: 'networkidle' });
    await setThemeAndReload(page, 'dark');
    await page.waitForSelector('table');
    await page.screenshot({
      path: path.join(outDir, 'desktop-catalog-dark.png'),
    });

    // Verify Catalog Filter Empty State + Reset
    const searchInput = page.getByLabel(
      'Filter problems by title, ID, topic, or schema'
    );
    await searchInput.fill('currently active');
    await page.locator('table tbody').getByText('All Active Employees').waitFor();
    console.log('✓ Lazy description search index returns catalog matches');
    await searchInput.fill('__no_matching_sql_problem__');
    await page.getByText('No matching SQL problems').waitFor();
    await page.getByRole('button', { name: 'Reset all filters' }).click();
    await page.locator('table tbody').getByText('All Active Employees').waitFor();
    console.log('✓ Catalog filter empty state and reset verified');

    await setThemeAndReload(page, 'light');
    await page.waitForSelector('table');
    await page.screenshot({
      path: path.join(outDir, 'desktop-catalog-light.png'),
    });

    // Verify Lenis active on /problems & real mouse wheel smooth scroll
    const catalogLenisActive = await page.evaluate(() => {
      const scroller = document.querySelector('[data-route-scroll]');
      return Boolean(scroller && scroller.classList.contains('lenis'));
    });
    assert.equal(catalogLenisActive, true, 'Catalog route must mount Lenis smooth scroller');
    await page.mouse.move(720, 450);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(50);
    const isSmoothMidScroll = await page.evaluate(() =>
      Boolean(document.querySelector('[data-route-scroll]')?.classList.contains('lenis-smooth'))
    );
    assert.equal(isSmoothMidScroll, true, 'Lenis must enter lenis-smooth state during wheel scroll');
    await page.waitForTimeout(350);
    const catalogScrollTop = await page.evaluate(
      () => document.querySelector('[data-route-scroll]')?.scrollTop ?? 0
    );
    assert.ok(catalogScrollTop > 50, `Expected Lenis wheel scroll on catalog, got scrollTop=${catalogScrollTop}`);

    // Verify route change resets scrollTop to 0 and activates Lenis on /roadmap and /cheatsheet
    await page.goto(`${baseUrl}/roadmap`, { waitUntil: 'networkidle' });
    const roadmapScrollTop = await page.evaluate(() => ({
      top: document.querySelector('[data-route-scroll]')?.scrollTop ?? -1,
      hasLenis: Boolean(document.querySelector('[data-route-scroll]')?.classList.contains('lenis')),
    }));
    assert.equal(roadmapScrollTop.top, 0);
    assert.equal(roadmapScrollTop.hasLenis, true, 'Roadmap route must mount Lenis smooth scroller');

    await page.goto(`${baseUrl}/cheatsheet`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Relational Model, Keys/i }).first().click();
    await page.waitForTimeout(800);
    const cheatsheetScroll = await page.evaluate(
      () => document.querySelector('[data-route-scroll]')?.scrollTop ?? 0
    );
    assert.ok(cheatsheetScroll > 100, `Expected Cheatsheet smooth anchor jump, got scrollTop=${cheatsheetScroll}`);
    console.log('✓ Lenis smooth wheel scrolling, route scroll reset, and Cheatsheet anchor scroll verified');

    // Verify Progress Dashboard zero-activity empty state
    await page.goto(`${baseUrl}/progress`, { waitUntil: 'networkidle' });
    await page.getByText('No practice activity recorded yet').waitFor();
    await page.getByText('No question attempts logged yet').waitFor();
    const exportDownload = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export JSON' }).click();
    const backupDownload = await exportDownload;
    const backupPath = path.join(outDir, backupDownload.suggestedFilename());
    await backupDownload.saveAs(backupPath);
    await page.locator('input[type="file"]').setInputFiles({
      name: 'invalid-backup.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"version":0}'),
    });
    await page.getByText(/Unsupported backup schema version/).waitFor();
    await page.locator('input[type="file"]').setInputFiles(backupPath);
    await page.getByText(/Imported 0 solved questions/).waitFor();
    console.log('✓ Progress dashboard empty state and backup export, rejection, and import round trip verified');

    // Desktop Workspace (/problems/all-active-employees)
    await page.goto(`${baseUrl}/problems/all-active-employees`, {
      waitUntil: 'networkidle',
    });
    await setThemeAndReload(page, 'light');
    const editor = page.getByLabel('SQL Query Editor');
    await editor.waitFor();
    await editor.fill(
      "SELECT emp_id, first_name, last_name, dept_id, salary, status\nFROM employees\nWHERE status = 'Active'\nORDER BY salary DESC;"
    );
    await page.getByRole('button', { name: 'Run', exact: true }).first().click();
    await page.getByText('Col Stats').waitFor();
    await page.waitForTimeout(250);
    await page.screenshot({
      path: path.join(outDir, 'desktop-workspace-light.png'),
    });

    // Verify dynamic Paper <-> Ink SQL syntax theme toggle without reload
    const paperColors = await page.evaluate(() => {
      const editorEl = document.querySelector('[data-sql-theme]');
      const kw = editorEl?.querySelector('.sql-tok-keyword');
      const str = editorEl?.querySelector('.sql-tok-string');
      return {
        theme: editorEl?.getAttribute('data-sql-theme'),
        kwColor: kw ? getComputedStyle(kw).color : null,
        strColor: str ? getComputedStyle(str).color : null,
      };
    });
    assert.equal(paperColors.theme, 'paper');
    assert.equal(paperColors.kwColor, 'rgb(184, 58, 11)');
    assert.equal(paperColors.strColor, 'rgb(66, 102, 37)');
    await page.getByText('Paper (Light)').waitFor();

    await page.getByRole('button', { name: 'Switch to Ink (Dark) Mode' }).click();
    await page.waitForTimeout(100);
    const inkColors = await page.evaluate(() => {
      const editorEl = document.querySelector('[data-sql-theme]');
      const kw = editorEl?.querySelector('.sql-tok-keyword');
      const str = editorEl?.querySelector('.sql-tok-string');
      return {
        theme: editorEl?.getAttribute('data-sql-theme'),
        kwColor: kw ? getComputedStyle(kw).color : null,
        strColor: str ? getComputedStyle(str).color : null,
      };
    });
    assert.equal(inkColors.theme, 'ink');
    assert.equal(inkColors.kwColor, 'rgb(255, 122, 47)');
    assert.equal(inkColors.strColor, 'rgb(155, 200, 121)');
    await page.getByText('Ink (Dark)').waitFor();
    console.log('✓ Dynamic Paper <-> Ink SQL syntax theme toggle verified');

    // Dark mode workspace (also Submit to show Solved state in dark screenshot or clean output)
    await setThemeAndReload(page, 'dark');
    const editorDark = page.getByLabel('SQL Query Editor');
    await editorDark.waitFor();
    await editorDark.fill(
      "SELECT emp_id, first_name, last_name, dept_id, salary, status\nFROM employees\nWHERE status = 'Active'\nORDER BY salary DESC;"
    );
    await page.getByRole('button', { name: 'Run', exact: true }).first().click();
    await page.getByText('Col Stats').waitFor();
    await page.waitForTimeout(250);
    await page.screenshot({
      path: path.join(outDir, 'desktop-workspace-dark.png'),
    });

    // Verify wrong-answer diagnostics and successful dual-dataset submission.
    await editorDark.fill("SELECT * FROM employees WHERE status = 'Active' AND 1 = 0;");
    await page.getByRole('button', { name: 'Submit', exact: true }).click();
    await page.waitForTimeout(1500);
    const wrongAnswerPanel = await page.locator('#mobile-pane-output').innerText();
    assert.match(wrongAnswerPanel, /OUTPUT MISMATCH DETECTED|WRONG ANSWER/);
    assert.match(wrongAnswerPanel, /Column mismatch: expected columns/);
    await editorDark.fill("SELECT * FROM employees WHERE status = 'Active';");
    await page.getByRole('button', { name: 'Submit', exact: true }).click();
    await page.getByText('ACCEPTED', { exact: true }).waitFor();
    console.log('✓ Incorrect-answer diagnostics and correct-answer submission verified');

    // Verify ResultsTable 0-row empty state
    await editorDark.fill('SELECT emp_id, first_name, last_name FROM employees WHERE 1 = 0;');
    await page.getByRole('button', { name: 'Run', exact: true }).first().click();
    await page.getByText('Query executed cleanly — 0 rows returned').waitFor();
    console.log('✓ ResultsTable 0-row SELECT empty state verified');

    // Verify ResultsTable row-filter empty state & Clear row filter button
    await editorDark.fill('SELECT emp_id, first_name, last_name FROM employees ORDER BY emp_id;');
    await page.getByRole('button', { name: 'Run', exact: true }).first().click();
    const rowFilterInput = page.getByLabel('Filter result rows');
    await rowFilterInput.waitFor();
    await rowFilterInput.fill('__nomatch__');
    await page
      .locator('table tbody')
      .getByRole('button', { name: 'Clear row filter' })
      .click();
    assert.equal(await rowFilterInput.inputValue(), '');
    console.log('✓ ResultsTable row-filter empty state verified');

    // Verify ResultsTable large-result cap (1,200 rows -> capped at 1,000, paginated by 100)
    await editorDark.fill(
      "WITH RECURSIVE cnt(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM cnt WHERE x < 1200)\nSELECT x, printf('row-%04d', x) AS label FROM cnt;"
    );
    await page.getByRole('button', { name: 'Run', exact: true }).first().click();
    await page.getByText('Showing first 1000 of 1200 rows').waitFor();
    await page.getByText('Showing 100 of 1000 rows (1,200 total from query)').waitFor();
    const domRowCount = await page
      .locator('#mobile-pane-output table.forge-zebra-table tbody tr')
      .count();
    assert.equal(domRowCount, 100, `Expected 100 initial DOM rows, got ${domRowCount}`);
    console.log('✓ ResultsTable large-result 1,000-row cap & 100-row pagination verified');

    // Verify Workspace reading pane uses Lenis while desktop outer shell & editor/grid stay native/isolated
    const workspaceLenisState = await page.evaluate(() => {
      const main = document.querySelector('[role="main"]');
      const descLenis = document.querySelector('#mobile-pane-problem .lenis');
      const editorPrevented = Boolean(
        document.querySelector('textarea[aria-label="SQL Query Editor"][data-lenis-prevent]')
      );
      const gridPrevented = Boolean(
        document.querySelector('#mobile-pane-output [data-lenis-prevent]')
      );
      return {
        mainHasLenis: Boolean(main?.classList.contains('lenis')),
        descHasLenis: Boolean(descLenis),
        editorPrevented,
        gridPrevented,
      };
    });
    assert.equal(workspaceLenisState.mainHasLenis, false, 'Desktop WorkspaceView outer shell must stay native');
    assert.equal(workspaceLenisState.descHasLenis, true, 'Problem specification reading pane must use Lenis');
    assert.equal(workspaceLenisState.editorPrevented, true, 'SQL Editor textarea must have data-lenis-prevent');
    assert.equal(workspaceLenisState.gridPrevented, true, 'Results grid must have data-lenis-prevent');

    // Verify live prefers-reduced-motion disables Lenis smooth wheel wrapper
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForTimeout(150);
    const reducedMotionLenis = await page.evaluate(() =>
      Boolean(document.querySelector('.lenis'))
    );
    assert.equal(reducedMotionLenis, false, 'Lenis must disable when prefers-reduced-motion is reduce');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    console.log('✓ Workspace reading pane isolation & prefers-reduced-motion reactivity verified');

    // Check zero horizontal overflow on Desktop
    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    assert.equal(desktopOverflow, false, 'Desktop layout must have no horizontal overflow');

    await desktopCtx.close();

    // 2. Mobile (390x844) Verification & Screenshots
    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const mPage = await mobileCtx.newPage();
    await mPage.route('**/_vercel/**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/javascript', body: '' })
    );
    mPage.on('pageerror', (err) => pageErrors.push(err.message));
    mPage.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    mPage.on('response', (response) => {
      if (response.status() >= 400) consoleErrors.push(`HTTP ${response.status()} ${response.url()}`);
    });

    await mPage.goto(`${baseUrl}/problems/all-active-employees`, {
      waitUntil: 'networkidle',
    });
    await setThemeAndReload(mPage, 'light');

    // Verify all 3 stacked panes & sticky run bar on mobile
    const layoutMetrics = await mPage.evaluate(() => {
      const prob = document.getElementById('mobile-pane-problem')?.getBoundingClientRect();
      const ed = document.getElementById('mobile-pane-editor')?.getBoundingClientRect();
      const out = document.getElementById('mobile-pane-output')?.getBoundingClientRect();
      const bar = document
        .querySelector('[aria-label="Workspace quick navigation and execution bar"]')
        ?.getBoundingClientRect();
      return {
        prob,
        ed,
        out,
        bar,
        overflowX: document.documentElement.scrollWidth > window.innerWidth,
        viewportH: window.innerHeight,
      };
    });

    assert.ok(layoutMetrics.prob && layoutMetrics.prob.height > 0, 'Problem pane must be visible on mobile');
    assert.ok(layoutMetrics.ed && layoutMetrics.ed.height > 0, 'Editor pane must be visible on mobile');
    assert.ok(layoutMetrics.out && layoutMetrics.out.height > 0, 'Results pane must be visible on mobile');
    assert.ok(
      layoutMetrics.prob.top < layoutMetrics.ed.top &&
        layoutMetrics.ed.top < layoutMetrics.out.top,
      'Mobile panes must stack vertically in order: Problem -> Editor -> Results'
    );
    assert.ok(layoutMetrics.bar && layoutMetrics.bar.height <= 64, 'Mobile sticky run bar must remain compact (<= 64px)');
    assert.equal(layoutMetrics.overflowX, false, 'Mobile layout must have no horizontal overflow');
    console.log('✓ Mobile stacked panes & compact sticky run bar geometry verified');

    // Run a query via mobile sticky Run bar & screenshot light mode
    await mPage.getByLabel('SQL Query Editor').fill(
      "SELECT emp_id, first_name, last_name, salary\nFROM employees\nWHERE status = 'Active'\nORDER BY salary DESC;"
    );
    await mPage
      .locator('[aria-label="Workspace quick navigation and execution bar"]')
      .getByRole('button', { name: 'Run', exact: true })
      .click();
    await mPage.getByLabel('Filter result rows').waitFor();
    await mPage.waitForTimeout(350);
    await mPage.screenshot({
      path: path.join(outDir, 'mobile-workspace-light.png'),
    });

    // Dark mode mobile workspace screenshot (showing stacked Problem + Editor + sticky bar)
    await setThemeAndReload(mPage, 'dark');
    await mPage.getByText('OUTPUT CONTRACT & CONSTRAINTS').waitFor();
    await mPage.getByLabel('SQL Query Editor').waitFor();
    await mPage.waitForTimeout(250);
    await mPage.screenshot({
      path: path.join(outDir, 'mobile-workspace-dark.png'),
    });

    await mobileCtx.close();

    const axePath = path.join(path.dirname(require.resolve('axe-core')), 'axe.min.js');
    const accessibilityRoutes = ['/problems', '/problems/all-active-employees', '/cheatsheet', '/roadmap', '/privacy', '/progress'];
    const axePage = await browser.newPage();
    await axePage.route('**/_vercel/**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/javascript', body: '' })
    );
    axePage.on('pageerror', (err) => pageErrors.push(err.message));
    axePage.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    axePage.on('response', (response) => {
      if (response.status() >= 400) consoleErrors.push(`HTTP ${response.status()} ${response.url()}`);
    });
    for (const route of accessibilityRoutes) {
      await axePage.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });
      await axePage.addScriptTag({ path: axePath });
      const axeResult = await axePage.evaluate(async () => window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
      }));
      const violations = axeResult.violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        description: violation.description,
        nodes: violation.nodes.map((node) => ({ target: node.target, summary: node.failureSummary })),
      }));
      console.log(`Axe ${route}: ${violations.length} violations`);
      for (const violation of violations) console.log(JSON.stringify(violation));
      assert.equal(violations.length, 0, `Accessibility violations on ${route}: ${violations.map((item) => item.id).join(', ')}`);
    }
    await axePage.close();

    const offlineContext = await browser.newContext({ serviceWorkers: 'allow' });
    const offlinePage = await offlineContext.newPage();
    await offlinePage.goto(`${baseUrl}/problems/all-active-employees`, { waitUntil: 'networkidle' });
    await offlinePage.getByLabel('SQL Query Editor').waitFor();
    await offlinePage.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await offlinePage.reload({ waitUntil: 'networkidle' });
    await offlinePage.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout: 10000 });
    await offlinePage.getByLabel('SQL Query Editor').waitFor();
    await offlineContext.setOffline(true);
    await offlinePage.reload({ waitUntil: 'networkidle' });
    await offlinePage.getByLabel('SQL Query Editor').waitFor();
    assert.match(await offlinePage.locator('body').innerText(), /all active employees/i);
    await offlineContext.setOffline(false);
    await offlineContext.close();
    console.log('✓ Previously visited question route reloads offline');

    const unavailableStorageContext = await browser.newContext();
    await unavailableStorageContext.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        get() {
          throw new DOMException('Storage is disabled for this origin.', 'SecurityError');
        },
      });
    });
    const unavailableStoragePage = await unavailableStorageContext.newPage();
    await unavailableStoragePage.goto(`${baseUrl}/problems/all-active-employees`, { waitUntil: 'networkidle' });
    await unavailableStoragePage.getByLabel('SQL Query Editor').waitFor();
    await unavailableStoragePage.getByText('Progress could not be saved. Export a backup.', { exact: true }).waitFor();
    await unavailableStorageContext.close();

    const quotaStorageContext = await browser.newContext();
    await quotaStorageContext.addInitScript(() => {
      const originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (this === window.localStorage) {
          throw new DOMException('Storage quota exceeded.', 'QuotaExceededError');
        }
        return originalSetItem.call(this, key, value);
      };
    });
    const quotaStoragePage = await quotaStorageContext.newPage();
    await quotaStoragePage.goto(`${baseUrl}/problems/all-active-employees`, { waitUntil: 'networkidle' });
    await quotaStoragePage.getByLabel('SQL Query Editor').fill('SELECT 1;');
    await quotaStoragePage.getByText('Progress could not be saved. Export a backup.', { exact: true }).waitFor();
    await quotaStorageContext.close();
    console.log('✓ Disabled storage and quota failures show the backup warning');

    assert.equal(pageErrors.length, 0, `Uncaught page errors: ${pageErrors.join('; ')}`);
    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);

    console.log(`\n✓ Captured 6 screenshots into ${outDir}`);
  } finally {
    if (browser) {
      await browser.close();
    }
    previewProc.kill('SIGTERM');
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
