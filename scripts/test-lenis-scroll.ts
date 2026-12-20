import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { WORKBENCH_LENIS_OPTIONS } from '../src/components/SmoothScroll';

console.log('Running Lenis Smooth Scroll Configuration & Integration checks...');

// Test 1: Workbench Lenis defaults align with responsive workbench + native touch + Motion frame sync
assert.equal(WORKBENCH_LENIS_OPTIONS.smoothWheel, true, 'smoothWheel must be enabled');
assert.equal(WORKBENCH_LENIS_OPTIONS.syncTouch, false, 'syncTouch must stay false for native mobile touch momentum');
assert.equal(WORKBENCH_LENIS_OPTIONS.autoRaf, false, 'autoRaf must stay false because Motion frame.setup coordinates RAF');
assert.equal(WORKBENCH_LENIS_OPTIONS.respectReducedMotion, true, 'respectReducedMotion must be enabled');
assert.equal(WORKBENCH_LENIS_OPTIONS.allowNestedScroll, true, 'allowNestedScroll must allow nested scroll containers');
assert.equal(WORKBENCH_LENIS_OPTIONS.anchors, true, 'anchors must be enabled');
assert.equal(WORKBENCH_LENIS_OPTIONS.stopInertiaOnNavigate, true, 'stopInertiaOnNavigate must be enabled');
assert.ok(
  typeof WORKBENCH_LENIS_OPTIONS.lerp === 'number' &&
    WORKBENCH_LENIS_OPTIONS.lerp >= 0.1 &&
    WORKBENCH_LENIS_OPTIONS.lerp <= 0.2,
  `Expected balanced workbench lerp in [0.1, 0.2], got ${WORKBENCH_LENIS_OPTIONS.lerp}`
);
console.log('✓ Test 1 passed: WORKBENCH_LENIS_OPTIONS matches balanced workbench, Motion RAF, and native touch configuration');

// Test 2: Lenis CSS and SmoothScrollProvider are wired at app root
const mainSource = fs.readFileSync(path.resolve(process.cwd(), 'src/main.tsx'), 'utf8');
assert.match(mainSource, /import\s+['"]lenis\/dist\/lenis\.css['"]/, 'src/main.tsx must import lenis/dist/lenis.css');
assert.match(mainSource, /<SmoothScrollProvider>/, 'src/main.tsx must wrap App in SmoothScrollProvider');
console.log('✓ Test 2 passed: lenis/dist/lenis.css and SmoothScrollProvider wired in src/main.tsx');

// Test 3: Precision editor, grids, sidebar, command palette, and modals isolate scroll with data-lenis-prevent
const isolatedFiles = [
  'src/components/SqlEditor.tsx',
  'src/components/ResultsTable.tsx',
  'src/components/QuestionSidebar.tsx',
  'src/components/CommandPalette.tsx',
  'src/components/MockInterviewModal.tsx',
  'src/components/SpeedRunModal.tsx',
  'src/components/ShortcutsModal.tsx',
  'src/components/SampleDataModal.tsx',
  'src/components/PlaygroundView.tsx',
  'src/components/PWAInstallButton.tsx',
];

for (const relPath of isolatedFiles) {
  const content = fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
  assert.ok(
    content.includes('data-lenis-prevent'),
    `${relPath} must mark native scroll regions with data-lenis-prevent`
  );
}
console.log('✓ Test 3 passed: All precision editors, tabular grids, drawers, and modals carry data-lenis-prevent');

// Test 4: All page routes and workspace reading panes integrate SmoothScrollArea
const integratedFiles = [
  'src/App.tsx',
  'src/components/CheatsheetView.tsx',
  'src/components/RoutePages.tsx',
  'src/components/ProblemDescription.tsx',
  'src/components/SchemaExplorer.tsx',
  'src/components/InteractiveSchemaVisualizer.tsx',
  'src/components/WorkspaceView.tsx',
];

for (const relPath of integratedFiles) {
  const content = fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
  assert.ok(
    content.includes('SmoothScrollArea'),
    `${relPath} must integrate SmoothScrollArea`
  );
}
console.log('✓ Test 4 passed: All page routes and workspace reading panes integrate SmoothScrollArea');
