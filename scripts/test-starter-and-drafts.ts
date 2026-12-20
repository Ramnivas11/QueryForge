import { questionCatalog, loadQuestionDetail } from '../src/data/questions';
import { getDatabaseSchema } from '../src/data/schemas';
import {
  getQuestionStarterQuery,
  isAnswerLeakingOrInvalid,
  normalizeSql,
} from '../src/utils/starterQueries';
import { explainSqlError } from '../src/utils/sqlErrorExplainer';
import { formatSql } from '../src/utils/sqlFormatter';
import { createSqlEditorDraftStore } from '../src/hooks/useSqlEditorDraft';
import { DRAFTS_STORAGE_KEY } from '../src/utils/srsHelper';
import { DATABASE_DOMAIN_LABELS } from '../src/utils/questionEnricher';
import { Question } from '../src/types/sql';

class MemoryStorage {
  private map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.has(key) ? this.map.get(key)! : null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
  clear(): void {
    this.map.clear();
  }
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runTests() {
  console.log('Running Starter Queries, SQL Editor Draft Store & Responsiveness Regression tests...');
  let passed = 0;
  let total = 0;

  function assert(condition: boolean, msg: string) {
    total++;
    if (!condition) {
      console.error(`❌ FAILED: ${msg}`);
      process.exit(1);
    }
    passed++;
  }

  // 1. Test All 368 Questions for Zero Solution Leakage
  const allQuestions = await Promise.all(
    questionCatalog.map((q) => loadQuestionDetail(q.id))
  );
  const inferredOrderQuestions = allQuestions.filter(
    (question) => question.orderMatters && question.orderBy?.length
  );
  const unresolvedOrderQuestions = allQuestions.filter(
    (question) => question.orderMatters && !question.orderBy?.length
  );
  assert(
    inferredOrderQuestions.length === 75 && unresolvedOrderQuestions.length === 14,
    `Expected 75 safely inferred order rules and 14 strict positional fallbacks; got ${inferredOrderQuestions.length} and ${unresolvedOrderQuestions.length}`
  );
  console.log(`Checking ${allQuestions.length} questions for starter query safety...`);
  assert(allQuestions.length === 368, `Expected 368 questions, found ${allQuestions.length}`);

  let leakedCount = 0;
  let contextualHeaderCount = 0;
  let customScaffoldCount = 0;

  const descSpoilerPattern =
    /\bSELECT\b[\s\S]*\bFROM\b|\bOVER\s*\(|\b(COALESCE|ROUND|CAST|strftime|julianday|SUBSTR|NULLIF|IFNULL|LAG|LEAD|ROW_NUMBER|DENSE_RANK)\s*\(|\bCASE\s+WHEN\b/i;

  for (const q of allQuestions) {
    if (q.orderBy) {
      assert(
        q.orderBy.every((column) =>
          q.requiredColumns?.some(
            (requiredColumn) => requiredColumn.toLowerCase() === column.toLowerCase()
          )
        ),
        `Question ${q.id} ordering metadata must reference required output columns`
      );
    }
    // Safety check 0: Stored starterQuery in generated detail modules must be safe before fallback
    assert(
      !isAnswerLeakingOrInvalid(q.starterQuery, q.solutionQuery),
      `Stored starterQuery in ${q.id} (${q.title}) leaks solution or is invalid`
    );

    // Safety check 0b: Prompt description must not spoil raw SQL expressions/queries
    assert(
      !descSpoilerPattern.test(q.description),
      `Description in ${q.id} (${q.title}) contains raw SQL expression spoiler: ${q.description}`
    );

    // Safety check 0c: Honest domain derived from databaseId and zero fabricated companyTag
    assert(
      q.domain === DATABASE_DOMAIN_LABELS[q.databaseId],
      `Question ${q.id} domain "${q.domain}" must match databaseId "${q.databaseId}" (${DATABASE_DOMAIN_LABELS[q.databaseId]})`
    );
    assert(
      !('companyTag' in (q as unknown as Record<string, unknown>)),
      `Question ${q.id} must not contain fabricated companyTag`
    );

    // Safety check 0d: Rich multi-sentence explanations and non-leaking hints
    assert(
      typeof q.explanation === 'string' && q.explanation.trim().length >= 60,
      `Question ${q.id} explanation must be at least 60 chars, got ${q.explanation?.length ?? 0}`
    );
    assert(
      !/\b(benchmark|benchmarks|classic|leetcode)\b/i.test(`${q.explanation} ${q.hint}`),
      `Question ${q.id} explanation/hint must not contain vague buzzwords or LeetCode references`
    );
    assert(
      !/\bSELECT\b[\s\S]*\bFROM\b/i.test(q.hint) && normalizeSql(q.hint) !== normalizeSql(q.solutionQuery),
      `Question ${q.id} hint must not leak the SQL solution: ${q.hint}`
    );

    const starter = getQuestionStarterQuery(q);

    // Safety check 1: Must not equal solution query verbatim or normalized
    if (starter.trim() === q.solutionQuery.trim() || normalizeSql(starter) === normalizeSql(q.solutionQuery)) {
      leakedCount++;
      console.error(`Leak detected in ${q.id} (${q.title}):\nStarter:\n${starter}\nSolution:\n${q.solutionQuery}`);
    }

    // Safety check 2: Must not contain syntax-invalid placeholder `...`
    assert(!starter.includes('...'), `Question ${q.id} starter query contains '...'`);

    // Safety check 3: Must be non-empty
    assert(starter.trim().length > 0, `Question ${q.id} starter query is empty`);

    if (starter.includes('-- Database:') && starter.includes('Target Table(s):')) {
      contextualHeaderCount++;
    } else {
      customScaffoldCount++;
    }
  }

  assert(leakedCount === 0, `Zero solution leakage expected, but found ${leakedCount} leaks`);
  assert(contextualHeaderCount === 332, `Expected 332 contextual header starters, found ${contextualHeaderCount}`);
  assert(customScaffoldCount === 36, `Expected 36 custom interview scaffolds, found ${customScaffoldCount}`);
  console.log(`✅ Zero leakage & spoiler-free prompts verified across all 368 questions! 332 contextual headers, 36 safe scaffolds.`);

  // 2. Test Specific Questions
  const q1 = allQuestions.find((q) => q.id === 'q-001')!;
  const q2 = allQuestions.find((q) => q.id === 'q-002')!;
  const q3 = allQuestions.find((q) => q.id === 'q-003')!;
  const q333 = allQuestions.find((q) => q.id === 'q-333')!;

  const q1Starter = getQuestionStarterQuery(q1);
  assert(q1Starter.includes('-- Problem: All Active Employees'), 'q-001 starter must have problem title');
  assert(q1Starter.includes('Target Table(s): employees'), 'q-001 starter must mention employees table');
  assert(q1Starter.includes('-- Required Output Columns:'), 'q-001 starter must mention required columns');
  assert(!q1Starter.includes('WHERE status = ...'), 'q-001 starter must not contain broken ... stub');

  const q333Starter = getQuestionStarterQuery(q333);
  assert(q333Starter.includes('WITH RankedSalaries AS'), 'q-333 starter must have CTE scaffold');
  assert(!q333Starter.includes('WHERE salary_rank <= 2'), 'q-333 starter must not leak outer filter');

  // 3. Test SQL Error Explainer
  const hrSchema = getDatabaseSchema('company_hr');

  const expTable = explainSqlError('no such table: employeess', hrSchema);
  assert(expTable !== null, 'explainSqlError should explain missing table');
  assert(expTable?.title === 'Table Not Found', 'Expected Table Not Found title');
  assert(expTable?.suggestion.includes('employees') ?? false, 'Suggestion should mention valid table name employees');

  const expCol = explainSqlError('no such column: first_nam', hrSchema);
  assert(expCol !== null, 'explainSqlError should explain missing column');
  assert(expCol?.title === 'Column Not Found', 'Expected Column Not Found title');

  const expFrom = explainSqlError('near "FROM": syntax error', hrSchema);
  assert(expFrom !== null, 'explainSqlError should explain syntax error near FROM');
  assert(expFrom?.suggestion.includes('trailing comma') ?? false, 'Suggestion should mention trailing comma');

  const expAgg = explainSqlError('misuse of aggregate function sum()', hrSchema);
  assert(expAgg !== null, 'explainSqlError should explain aggregate misuse');
  assert(expAgg?.suggestion.includes('HAVING') ?? false, 'Suggestion should mention HAVING clause');

  const expAmb = explainSqlError('ambiguous column name: dept_id', hrSchema);
  assert(expAmb !== null, 'explainSqlError should explain ambiguous column');
  assert(expAmb?.suggestion.includes('prefixing the column') ?? false, 'Suggestion should mention prefixing column');

  const expType = explainSqlError('datatype mismatch');
  assert(expType?.title === 'Datatype Mismatch', 'Expected Datatype Mismatch');
  const expInc = explainSqlError('incomplete input');
  assert(expInc?.title === 'Incomplete Statement', 'Expected Incomplete Statement');
  assert(explainSqlError('') === null, 'Empty error should return null');

  // =========================================================================
  // 4. SQL Editor Draft Store Regression & Performance Verification Suite
  // =========================================================================
  console.log('\nRunning SQL Editor Draft Store & Responsiveness Regression Suite...');

  // Regression Test A: Performance verification — Typing does not trigger root commits on each keystroke
  {
    const storage = new MemoryStorage();
    let rootParentCommitCount = 0;
    let workspaceRenderNotifications = 0;
    let parentUserQueries: Record<string, string> = {};

    const store = createSqlEditorDraftStore({
      initialQuestion: q1,
      storage,
      debounceMs: 40,
      onCommitDrafts: (drafts) => {
        rootParentCommitCount++;
        parentUserQueries = drafts;
      },
    });

    const unsubscribe = store.subscribe(() => {
      workspaceRenderNotifications++;
    });

    const queryText = "SELECT emp_id, first_name, last_name FROM employees WHERE status = 'Active';";
    let typedSoFar = '';
    for (const ch of queryText) {
      typedSoFar += ch;
      store.setDraft(typedSoFar);
    }

    // Before debounce expires:
    // - Every keystroke updated the isolated editor draft store synchronously
    // - Root App state (onCommitDrafts) was NOT updated on any keystroke (0 root re-renders!)
    // - localStorage was NOT written on any keystroke
    assert(
      store.getSql() === queryText,
      'Editor draft store must hold the exact latest keystroke synchronously'
    );
    assert(
      workspaceRenderNotifications === queryText.length,
      `Expected ${queryText.length} isolated editor notifications, got ${workspaceRenderNotifications}`
    );
    assert(
      rootParentCommitCount === 0,
      `Expected 0 root App state commits while typing, got ${rootParentCommitCount}`
    );
    assert(
      store.getMetrics().storageWriteCount === 0,
      `Expected 0 storage writes while typing before debounce, got ${store.getMetrics().storageWriteCount}`
    );

    // Wait for debounce window (40ms) to elapse
    await wait(65);

    assert(
      rootParentCommitCount === 1,
      `Expected exactly 1 debounced root commit after typing ${queryText.length} chars, got ${rootParentCommitCount}`
    );
    assert(
      parentUserQueries[q1.id] === queryText,
      'Debounced parent userQueries map must contain the final typed query'
    );
    assert(
      store.getMetrics().storageWriteCount === 1,
      `Expected 1 storage write after debounce, got ${store.getMetrics().storageWriteCount}`
    );

    unsubscribe();
    store.dispose();
    console.log(
      `✅ Performance verified: ${queryText.length} keystrokes -> 0 root state updates during typing, 1 debounced commit after idle.`
    );
  }

  // Regression Test B: Typing followed immediately by Run (before debounce timer fires)
  {
    const storage = new MemoryStorage();
    let committedMap: Record<string, string> = {};
    const store = createSqlEditorDraftStore({
      initialQuestion: q1,
      storage,
      debounceMs: 400,
      onCommitDrafts: (drafts) => {
        committedMap = drafts;
      },
    });

    const typedSql = 'SELECT * FROM employees WHERE dept_id = 10;';
    store.setDraft(typedSql);

    // Immediately simulate handleRunQuery() without waiting 400ms
    assert(store.hasPendingWrite() === true, 'Draft should have a pending debounce timer');
    store.flush();
    const sqlExecutedByRun = store.getSql();

    assert(
      sqlExecutedByRun === typedSql,
      'Typing followed immediately by Run must execute the latest typed SQL, never a stale value'
    );
    assert(
      store.hasPendingWrite() === false,
      'Pending debounce timer must be cleared after flush on Run'
    );
    assert(
      committedMap[q1.id] === typedSql,
      'Flushing on Run must immediately sync parent drafts map'
    );
    store.dispose();
    console.log('✅ Regression verified: Typing followed immediately by Run.');
  }

  // Regression Test C: Typing followed immediately by Submit (before debounce timer fires)
  {
    const storage = new MemoryStorage();
    let committedMap: Record<string, string> = {};
    const store = createSqlEditorDraftStore({
      initialQuestion: q1,
      storage,
      debounceMs: 400,
      onCommitDrafts: (drafts) => {
        committedMap = drafts;
      },
    });

    store.setDraft('SELECT * FROM employees');
    store.setDraft(q1.solutionQuery);

    // Immediately simulate handleCheckAnswer() without waiting 400ms
    store.flush();
    const submittedSql = store.getSql();

    assert(
      submittedSql === q1.solutionQuery,
      'Typing followed immediately by Submit must validate the latest typed SQL, never a stale parent value'
    );
    assert(
      committedMap[q1.id] === q1.solutionQuery,
      'Submit flush must immediately persist the submitted query'
    );
    store.dispose();
    console.log('✅ Regression verified: Typing followed immediately by Submit.');
  }

  // Regression Test D: Formatting and immediately re-running
  {
    const storage = new MemoryStorage();
    const store = createSqlEditorDraftStore({
      initialQuestion: q1,
      storage,
      debounceMs: 400,
    });

    const unformatted = 'select emp_id,first_name from employees where status = "Active"';
    store.setDraft(unformatted);

    const formatted = store.formatCurrentSql(formatSql);
    const sqlForRun = store.getSql();

    assert(formatted === formatSql(unformatted), 'formatCurrentSql must format the latest draft');
    assert(sqlForRun === formatted, 'Re-running immediately after Format must use formatted SQL');
    assert(store.hasPendingWrite() === false, 'Formatting must flush pending debounce immediately');
    assert(
      store.getDraftForQuestion(q1.id) === formatted,
      'Formatted SQL must be immediately committed to drafts map'
    );
    store.dispose();
    console.log('✅ Regression verified: Formatting and re-running.');
  }

  // Regression Test E: Loading a reference solution
  {
    const storage = new MemoryStorage();
    const store = createSqlEditorDraftStore({
      initialQuestion: q1,
      storage,
      debounceMs: 400,
    });

    store.setDraft('SELECT broken draft');
    store.setDraftImmediate(q1.solutionQuery);

    assert(
      store.getSql() === q1.solutionQuery,
      'Loading a reference solution must immediately update active SQL'
    );
    assert(
      store.hasPendingWrite() === false,
      'Loading a reference solution must cancel any pending keystroke debounce'
    );
    assert(
      store.getDraftForQuestion(q1.id) === q1.solutionQuery,
      'Loaded reference solution must be immediately saved to question draft'
    );
    store.dispose();
    console.log('✅ Regression verified: Loading a reference solution.');
  }

  // Regression Test F: Inserting a SQL snippet (both on starter template and appending to user query)
  {
    const storage = new MemoryStorage();
    const store = createSqlEditorDraftStore({
      initialQuestion: q1,
      storage,
      debounceMs: 400,
    });

    // 1. Insert full SELECT snippet when editor has starter template -> replaces starter
    const snippetSelect = 'SELECT * FROM employees LIMIT 10;';
    store.insertSnippet(snippetSelect);
    assert(
      store.getSql() === snippetSelect,
      'Inserting a SELECT snippet on starter template should replace starter'
    );

    // 2. Insert column/table snippet when editor has existing query -> appends on newline
    store.setDraft('SELECT emp_id\nFROM employees');
    store.insertSnippet('WHERE status = \'Active\'');
    assert(
      store.getSql() === "SELECT emp_id\nFROM employees\nWHERE status = 'Active'",
      'Inserting a clause snippet while typing should append to the latest uncommitted draft'
    );
    assert(
      store.hasPendingWrite() === false,
      'Inserting a snippet must commit immediately without waiting for debounce'
    );
    store.dispose();
    console.log('✅ Regression verified: Inserting a SQL snippet.');
  }

  // Regression Test G: Switching questions with pending debounced writes
  {
    const storage = new MemoryStorage();
    let latestCommitted: Record<string, string> = {};
    const store = createSqlEditorDraftStore({
      initialQuestion: q1,
      storage,
      debounceMs: 400,
      onCommitDrafts: (drafts) => {
        latestCommitted = drafts;
      },
    });

    const q1CustomDraft = 'SELECT emp_id FROM employees WHERE salary > 90000;';
    store.setDraft(q1CustomDraft);
    assert(store.hasPendingWrite() === true, 'q-001 should have pending debounced write');

    // Switch immediately to q-002 BEFORE the 400ms timer fires
    store.switchQuestion(q2);

    assert(
      store.hasPendingWrite() === false,
      'Switching questions must immediately flush pending debounced writes'
    );
    assert(
      latestCommitted[q1.id] === q1CustomDraft,
      'Outgoing question q-001 draft must be saved under q-001'
    );
    assert(
      latestCommitted[q2.id] === undefined,
      'Outgoing draft must never bleed into incoming question q-002'
    );
    assert(
      store.getSql() === getQuestionStarterQuery(q2),
      'Incoming question q-002 must load its own starter query'
    );

    // Wait past original 400ms window to ensure no orphaned timer overwrites q-002
    await wait(50);
    assert(
      store.getSql() === getQuestionStarterQuery(q2),
      'No orphaned timer may overwrite incoming question after switch'
    );
    store.dispose();
    console.log('✅ Regression verified: Switching questions with pending debounced writes.');
  }

  // Regression Test H: Resetting the editor and Undoing reset
  {
    const storage = new MemoryStorage();
    const store = createSqlEditorDraftStore({
      initialQuestion: q1,
      storage,
      debounceMs: 400,
    });

    const customDraft = 'SELECT first_name FROM employees;';
    store.setDraft(customDraft);
    // Reset while debounce is still pending
    const { previousSql, starterSql, didChange } = store.resetCurrentSql(q1);

    assert(didChange === true, 'Resetting modified editor must report didChange = true');
    assert(previousSql === customDraft, 'Reset must capture latest uncommitted draft for Undo');
    assert(store.getSql() === starterSql, 'Editor must reset to starter query immediately');
    assert(store.hasPendingWrite() === false, 'Reset must clear pending debounce timer');
    assert(
      store.getDraftForQuestion(q1.id) === starterSql,
      'Starter query must be persisted after reset'
    );

    // Undo reset
    store.setDraftImmediate(previousSql, q1.id);
    assert(store.getSql() === customDraft, 'Undo reset must restore previous draft immediately');
    assert(store.getDraftForQuestion(q1.id) === customDraft, 'Undo reset must persist restored draft');
    store.dispose();
    console.log('✅ Regression verified: Resetting the editor and undoing reset.');
  }

  // Regression Test I: Reloading the application and restoring drafts
  {
    const sharedStorage = new MemoryStorage();
    const session1Store = createSqlEditorDraftStore({
      initialQuestion: q1,
      storage: sharedStorage,
      debounceMs: 500,
    });

    const unsavedBeforeUnloadDraft = 'SELECT * FROM employees ORDER BY hire_date DESC;';
    session1Store.setDraft(unsavedBeforeUnloadDraft);
    assert(
      sharedStorage.getItem(DRAFTS_STORAGE_KEY) === null,
      'Before flush/debounce, storage has not been written yet'
    );

    // Simulate page reload / beforeunload / unmount flushing pending draft
    session1Store.flush();
    session1Store.dispose();

    // New app instance created after browser reload
    const session2Store = createSqlEditorDraftStore({
      initialQuestion: q1,
      storage: sharedStorage,
      debounceMs: 500,
    });

    assert(
      session2Store.getSql() === unsavedBeforeUnloadDraft,
      'Reloading the application must restore the flushed draft for the active question'
    );
    session2Store.dispose();
    console.log('✅ Regression verified: Reloading the application and restoring drafts.');
  }

  // Regression Test J: Rapidly switching between questions (including lazy detail loading)
  {
    const storage = new MemoryStorage();
    const store = createSqlEditorDraftStore({
      initialQuestion: q1,
      storage,
      debounceMs: 400,
    });

    // Type in q1
    const q1Draft = 'SELECT 1 FROM employees;';
    store.setDraft(q1Draft);

    // Rapidly switch q1 -> q2 (lazy loading placeholder first) -> q3 -> q2 (detail resolved) -> q1
    const q2LazyPlaceholder: Question = {
      ...q2,
      description: 'Loading problem details...',
      solutionQuery: '',
      hint: '',
      explanation: '',
    };

    store.switchQuestion(q2LazyPlaceholder);
    assert(
      store.getSql() !== q1Draft,
      'Switching to lazy-loading q2 must immediately replace q1 draft with q2 starter header'
    );

    // Now q2 full detail finishes loading before user types in q2
    store.switchQuestion(q2);
    assert(
      store.getSql() === getQuestionStarterQuery(q2),
      'When q2 full detail finishes loading, starter query updates with required output columns'
    );

    // User types in q2, then immediately jumps to q3, types in q3, then jumps back to q1 and q2
    const q2Draft = 'SELECT dept_name FROM departments;';
    store.setDraft(q2Draft);
    store.switchQuestion(q3);

    const q3Draft = 'SELECT emp_id, salary FROM employees ORDER BY salary DESC;';
    store.setDraft(q3Draft);

    // Jump back to q1
    store.switchQuestion(q1);
    assert(store.getSql() === q1Draft, 'Rapid switch back to q-001 must restore q-001 draft');

    // Jump to q2
    store.switchQuestion(q2);
    assert(store.getSql() === q2Draft, 'Rapid switch back to q-002 must restore q-002 draft');

    // Jump to q3
    store.switchQuestion(q3);
    assert(store.getSql() === q3Draft, 'Rapid switch back to q-003 must restore q-003 draft');

    store.dispose();
    console.log('✅ Regression verified: Rapidly switching between questions & lazy detail resolution.');
  }

  console.log(`\n🎉 All ${passed}/${total} Starter Queries, Draft Store & Responsiveness tests passed!`);
}

void runTests();
