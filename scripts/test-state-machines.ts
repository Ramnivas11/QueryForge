import assert from 'node:assert/strict';
import {
  createInitialWorkspaceExecutionState,
  selectIsExecuting,
  selectIsPreviewingExpected,
  selectIsValidating,
  workspaceExecutionReducer,
} from '../src/state/workspaceExecutionReducer';
import {
  INITIAL_TIMED_SESSION_CONTROLLER_STATE,
  createInterviewSession,
  createSpeedRunSession,
  selectActiveInterviewSession,
  selectActiveSpeedRunSession,
  selectCompletedInterviewSession,
  selectCompletedSpeedRunSession,
  selectIsTimedSessionLocked,
  selectPendingSessionExitPath,
  timedSessionControllerReducer,
} from '../src/utils/sessionReducers';
import {
  INITIAL_OVERLAY_STATE,
  overlayReducer,
} from '../src/state/overlayReducer';
import {
  createInitialQuestionDetailState,
  questionDetailReducer,
  selectActiveQuestionDetail,
  selectIsQuestionDetailLoading,
} from '../src/state/questionDetailReducer';
import {
  INITIAL_PIPELINE_STATE,
  PipelineStage,
  pipelineReducer,
} from '../src/state/pipelineReducer';
import {
  createInitialVisualExampleState,
  visualExampleReducer,
} from '../src/state/visualExampleReducer';
import {
  INITIAL_AUTOCOMPLETE_STATE,
  autocompleteReducer,
} from '../src/state/autocompleteReducer';
import {
  InMemoryDatabaseInstance,
  WorkerDatabaseInstance,
} from '../src/engine/sqlEngine';
import { mockInterviewProfiles } from '../src/data/interviews';
import { questionCatalog, loadQuestionDetail } from '../src/data/questions';
import { ExecutionResult, ValidationResult } from '../src/types/sql';

function makeExecResult(rows: number, ok = true): ExecutionResult {
  return {
    success: ok,
    columns: ok ? ['id'] : [],
    values: ok ? Array.from({ length: rows }, (_, i) => [i + 1]) : [],
    executionTimeMs: 2,
    rowCount: ok ? rows : 0,
    error: ok ? undefined : 'SQL error',
  };
}

function makeValidationResult(
  status: ValidationResult['status']
): ValidationResult {
  return {
    status,
    message: status === 'correct' ? 'Correct!' : 'Mismatch',
    executionTimeMs: 4,
    userResult: makeExecResult(1, true),
    expectedResult: makeExecResult(1, true),
  };
}

function testWorkspaceExecutionReducer() {
  let state = createInitialWorkspaceExecutionState('q-001');
  assert.equal(state.phase, 'idle');
  assert.equal(selectIsExecuting(state), false);
  assert.equal(selectIsValidating(state), false);

  // 1. Start query execution (seq 1)
  state = workspaceExecutionReducer(state, {
    type: 'BEGIN_RUN_QUERY',
    questionId: 'q-001',
    requestSeq: 1,
  });
  assert.equal(state.phase, 'running_query');
  assert.equal(selectIsExecuting(state), true);
  assert.equal(state.activeRightTab, 'output');
  assert.equal(state.mobileTab, 'output');

  // 2. User immediately submits before run resolves (seq 2) -> supersedes seq 1
  state = workspaceExecutionReducer(state, {
    type: 'BEGIN_VALIDATION',
    questionId: 'q-001',
    requestSeq: 2,
  });
  assert.equal(state.phase, 'validating_submission');
  assert.equal(selectIsExecuting(state), false);
  assert.equal(selectIsValidating(state), true);
  assert.equal(state.activeRightTab, 'diagnostics');

  // Late response from seq 1 must be ignored
  const afterStaleRun = workspaceExecutionReducer(state, {
    type: 'RESOLVE_RUN_QUERY',
    questionId: 'q-001',
    requestSeq: 1,
    result: makeExecResult(99),
  });
  assert.equal(afterStaleRun, state);
  assert.equal(afterStaleRun.queryResult, null);

  // Resolve seq 2 (wrong -> switches to diff, no solved stamp)
  state = workspaceExecutionReducer(state, {
    type: 'RESOLVE_VALIDATION',
    questionId: 'q-001',
    requestSeq: 2,
    validationResult: makeValidationResult('wrong'),
  });
  assert.equal(state.phase, 'idle');
  assert.equal(state.activeRightTab, 'diff');
  assert.equal(state.showSolvedStamp, false);

  // Start seq 3 validation and resolve correct
  state = workspaceExecutionReducer(state, {
    type: 'BEGIN_VALIDATION',
    questionId: 'q-001',
    requestSeq: 3,
  });
  state = workspaceExecutionReducer(state, {
    type: 'RESOLVE_VALIDATION',
    questionId: 'q-001',
    requestSeq: 3,
    validationResult: makeValidationResult('correct'),
  });
  assert.equal(state.phase, 'idle');
  assert.equal(state.showSolvedStamp, true);
  assert.equal(state.activeRightTab, 'diagnostics');

  // Start seq 4 explain plan, then rapid switch A -> B -> A before seq 4 resolves
  state = workspaceExecutionReducer(state, {
    type: 'BEGIN_EXPLAIN_PLAN',
    questionId: 'q-001',
    requestSeq: 4,
  });
  assert.equal(selectIsExecuting(state), true);
  assert.equal(state.activeRightTab, 'plan');

  state = workspaceExecutionReducer(state, {
    type: 'SWITCH_QUESTION',
    questionId: 'q-002',
    requestSeq: 5,
  });
  assert.equal(state.phase, 'idle');
  assert.equal(state.questionId, 'q-002');
  assert.equal(state.showSolvedStamp, false);
  assert.equal(state.validationResult, null);
  assert.equal(state.queryResult, null);
  assert.equal(state.expectedResult, null);
  assert.equal(state.planResult, null);

  state = workspaceExecutionReducer(state, {
    type: 'SWITCH_QUESTION',
    questionId: 'q-001',
    requestSeq: 6,
  });
  // Old seq 4 response arriving back on q-001 must still be rejected!
  const afterRapidSwitch = workspaceExecutionReducer(state, {
    type: 'RESOLVE_EXPLAIN_PLAN',
    questionId: 'q-001',
    requestSeq: 4,
    result: makeExecResult(3),
  });
  assert.equal(afterRapidSwitch, state);

  // Preview expected lifecycle
  state = workspaceExecutionReducer(state, {
    type: 'BEGIN_PREVIEW_EXPECTED',
    questionId: 'q-001',
    requestSeq: 7,
  });
  assert.equal(selectIsPreviewingExpected(state), true);
  state = workspaceExecutionReducer(state, {
    type: 'RESOLVE_PREVIEW_EXPECTED',
    questionId: 'q-001',
    requestSeq: 7,
    result: makeExecResult(5),
  });
  assert.equal(state.phase, 'idle');
  assert.equal(state.expectedResult?.rowCount, 5);
}

function testTimedSessionControllerReducer() {
  let state = INITIAL_TIMED_SESSION_CONTROLLER_STATE;
  assert.equal(state.mode, 'idle');
  assert.equal(selectIsTimedSessionLocked(state), false);

  const profile = mockInterviewProfiles[0];
  const interview = createInterviewSession(profile, 10000);

  state = timedSessionControllerReducer(state, {
    type: 'START_INTERVIEW',
    session: interview,
    firstPath: '/problems/q-001',
  });
  assert.equal(state.mode, 'active');
  assert.equal(selectIsTimedSessionLocked(state), true);
  assert.ok(selectActiveInterviewSession(state));
  assert.equal(selectActiveSpeedRunSession(state), null);

  // Sub-second timer tick should preserve referential identity
  const sameSecTick = timedSessionControllerReducer(state, {
    type: 'TICK_TIMER',
    now: 10050,
  });
  assert.equal(sameSecTick, state);

  // Full second elapsed updates session countdown
  state = timedSessionControllerReducer(state, {
    type: 'TICK_TIMER',
    now: 11200,
  });
  assert.equal(
    selectActiveInterviewSession(state)!.timeRemainingSeconds,
    interview.totalTimeSeconds - 1
  );

  // Pause & resume
  state = timedSessionControllerReducer(state, {
    type: 'TOGGLE_PAUSE',
    now: 11200,
  });
  assert.equal(selectActiveInterviewSession(state)!.isPaused, true);
  state = timedSessionControllerReducer(state, {
    type: 'TOGGLE_PAUSE',
    now: 21200,
  });
  assert.equal(selectActiveInterviewSession(state)!.isPaused, false);

  // Abandon confirm flow
  state = timedSessionControllerReducer(state, {
    type: 'REQUEST_ABANDON',
    pendingExitPath: '/roadmap',
  });
  assert.equal(state.mode, 'abandon_confirm');
  assert.equal(selectPendingSessionExitPath(state), '/roadmap');

  // Cancel returns to active
  state = timedSessionControllerReducer(state, { type: 'CANCEL_ABANDON' });
  assert.equal(state.mode, 'active');
  assert.equal(selectPendingSessionExitPath(state), null);

  // Complete interview transitions cleanly to scorecard
  const activeInterview = selectActiveInterviewSession(state)!;
  state = timedSessionControllerReducer(state, {
    type: 'COMPLETE_INTERVIEW',
    completedSession: {
      ...activeInterview,
      active: false,
      completed: true,
      finishedAt: 30000,
    },
  });
  assert.equal(state.mode, 'scorecard');
  assert.equal(selectIsTimedSessionLocked(state), false);
  assert.equal(selectActiveInterviewSession(state), null);
  assert.ok(selectCompletedInterviewSession(state));

  // Starting Speed Run immediately replaces scorecard/idle with active speed_run
  const speedRun = createSpeedRunSession(['q-001', 'q-002', 'q-003'], 50000);
  state = timedSessionControllerReducer(state, {
    type: 'START_SPEED_RUN',
    session: speedRun,
    firstPath: '/problems/q-001',
  });
  assert.equal(state.mode, 'active');
  assert.ok(selectActiveSpeedRunSession(state));
  assert.equal(selectCompletedInterviewSession(state), null);
  assert.equal(selectActiveInterviewSession(state), null);

  // Complete speed run and dismiss scorecard
  state = timedSessionControllerReducer(state, {
    type: 'COMPLETE_SPEED_RUN',
    completedSession: {
      ...speedRun,
      active: false,
      completed: true,
      finishedAt: 70000,
    },
  });
  assert.equal(state.mode, 'scorecard');
  assert.ok(selectCompletedSpeedRunSession(state));
  state = timedSessionControllerReducer(state, { type: 'DISMISS_SCORECARD' });
  assert.equal(state.mode, 'idle');
}

function testOverlayReducer() {
  let state = INITIAL_OVERLAY_STATE;
  assert.equal(state.kind, 'none');

  state = overlayReducer(state, { type: 'OPEN_SIDEBAR' });
  assert.equal(state.kind, 'sidebar');

  // Opening command palette atomically closes sidebar
  state = overlayReducer(state, { type: 'OPEN_COMMAND_PALETTE' });
  assert.equal(state.kind, 'command_palette');

  // Delayed CLOSE_IF_KIND for sidebar must not close active command_palette
  state = overlayReducer(state, { type: 'CLOSE_IF_KIND', kind: 'sidebar' });
  assert.equal(state.kind, 'command_palette');

  // Toggle command palette closes it
  state = overlayReducer(state, { type: 'TOGGLE_COMMAND_PALETTE' });
  assert.equal(state.kind, 'none');

  // Opening sample data modal, then Escape closes it
  state = overlayReducer(state, {
    type: 'OPEN_SAMPLE_DATA',
    table: {
      name: 'users',
      description: 'Users table',
      columns: [],
      sampleDataPreview: [],
    },
  });
  assert.equal(state.kind, 'sample_data');
  state = overlayReducer(state, { type: 'PRESS_ESCAPE' });
  assert.equal(state.kind, 'none');
}

async function testQuestionDetailReducerAndWorkerLifecycle() {
  const fullQ1 = await loadQuestionDetail(questionCatalog[0].id);
  const q2Id = questionCatalog[1].id;

  let detailState = createInitialQuestionDetailState(fullQ1.id, fullQ1);
  assert.equal(selectActiveQuestionDetail(detailState)?.id, fullQ1.id);
  assert.equal(selectIsQuestionDetailLoading(detailState, fullQ1.id, true), false);

  // Switch to uncached q2 -> loading
  detailState = questionDetailReducer(detailState, {
    type: 'ACTIVATE_QUESTION',
    questionId: q2Id,
  });
  assert.equal(selectIsQuestionDetailLoading(detailState, q2Id, true), true);
  detailState = questionDetailReducer(detailState, {
    type: 'START_LOAD',
    questionId: q2Id,
  });

  // Switch back to cached q1 before q2 finishes -> q1 immediately ready
  detailState = questionDetailReducer(detailState, {
    type: 'ACTIVATE_QUESTION',
    questionId: fullQ1.id,
  });
  assert.equal(selectIsQuestionDetailLoading(detailState, fullQ1.id, true), false);
  assert.equal(selectActiveQuestionDetail(detailState)?.id, fullQ1.id);

  // Stale error on already-ready q1 cannot overwrite ready state
  detailState = questionDetailReducer(detailState, {
    type: 'LOAD_ERROR',
    questionId: fullQ1.id,
    error: 'Network glitch',
  });
  assert.equal(detailState.entriesById[fullQ1.id]?.status, 'ready');

  // InMemoryDatabaseInstance explicit lifecycle phase transitions
  const memDb = new InMemoryDatabaseInstance('ecommerce');
  assert.equal(memDb.getLifecyclePhase(), 'uninitialized');
  assert.equal(memDb.isHealthy(), false);
  await memDb.initialize();
  assert.equal(memDb.getLifecyclePhase(), 'ready');
  assert.equal(memDb.isHealthy(), true);
  await memDb.reconfigure('company_hr');
  assert.equal(memDb.getLifecyclePhase(), 'ready');
  assert.equal(memDb.databaseId, 'company_hr');
  memDb.close();
  assert.equal(memDb.getLifecyclePhase(), 'closed');
  assert.equal(memDb.isHealthy(), false);

  // WorkerDatabaseInstance lifecycle phases with mock Worker (including watchdog recovery)
  const originalWorker = globalThis.Worker;
  class LifecycleMockWorker {
    public onmessage: ((ev: MessageEvent) => void) | null = null;
    public onerror: ((ev: ErrorEvent) => void) | null = null;
    public onmessageerror: ((ev: MessageEvent) => void) | null = null;
    public postMessage(msg: { id: number; type: string }) {
      if (msg.type === 'init') {
        queueMicrotask(() => {
          this.onmessage?.({
            data: { id: msg.id, type: 'init', ok: true, sqliteVersion: '3.45.0' },
          } as MessageEvent);
        });
      } else if (msg.type === 'reset') {
        queueMicrotask(() => {
          this.onmessage?.({
            data: { id: msg.id, type: 'reset', ok: true },
          } as MessageEvent);
        });
      }
      // Deliberately do NOT reply to 'exec' so watchdog triggers recovery
    }
    public terminate() {
      // noop
    }
  }

  try {
    (globalThis as unknown as { Worker: unknown }).Worker = LifecycleMockWorker;
    const workerDb = new WorkerDatabaseInstance('ecommerce', false, undefined, 40);
    assert.equal(workerDb.getLifecyclePhase(), 'uninitialized');
    const initP = workerDb.initialize();
    assert.equal(workerDb.getLifecyclePhase(), 'initializing');
    await initP;
    assert.equal(workerDb.getLifecyclePhase(), 'ready');

    const reconfP = workerDb.reconfigure('company_hr');
    assert.equal(workerDb.getLifecyclePhase(), 'reconfiguring');
    await reconfP;
    assert.equal(workerDb.getLifecyclePhase(), 'ready');

    // Exec times out -> enters recovering and recovers to ready
    const timedOutRes = await workerDb.exec('SELECT 1');
    assert.equal(timedOutRes.success, false);
    assert.equal(workerDb.getLifecyclePhase(), 'ready');

    workerDb.close();
    assert.equal(workerDb.getLifecyclePhase(), 'closed');
  } finally {
    (globalThis as unknown as { Worker: unknown }).Worker = originalWorker;
  }
}

function testComponentStateMachines() {
  // 1. Pipeline debugger reducer
  let pState = INITIAL_PIPELINE_STATE;
  assert.equal(pState.status, 'empty');

  const stage1: PipelineStage = {
    id: 'stage-from',
    stepNumber: 1,
    clauseName: 'FROM',
    clauseSnippet: 'FROM users',
    synthesizedSql: 'SELECT * FROM users',
    description: 'Load users',
    result: makeExecResult(5),
    inputRowCount: null,
    outputRowCount: 5,
  };
  const stage2: PipelineStage = {
    ...stage1,
    id: 'stage-select',
    stepNumber: 2,
    clauseName: 'SELECT',
    outputRowCount: 2,
  };

  pState = pipelineReducer(pState, { type: 'START_BUILD', requestId: 1 });
  assert.equal(pState.status, 'building');
  pState = pipelineReducer(pState, {
    type: 'BUILD_SUCCESS',
    requestId: 1,
    stages: [stage1, stage2],
  });
  assert.equal(pState.status, 'ready');
  assert.equal(pState.selectedStageIdx, 1);

  // Starting seq 2 preserves existing stages while building and ignores stale error from seq 1
  pState = pipelineReducer(pState, { type: 'START_BUILD', requestId: 2 });
  assert.equal(pState.status, 'building');
  assert.equal(pState.stages.length, 2);
  assert.equal(
    pipelineReducer(pState, { type: 'BUILD_ERROR', requestId: 1, error: 'stale' }),
    pState
  );
  pState = pipelineReducer(pState, {
    type: 'BUILD_ERROR',
    requestId: 2,
    error: 'Syntax error',
  });
  assert.equal(pState.status, 'error');
  assert.equal(pState.error, 'Syntax error');

  // 2. VisualExample reducer
  let vState = createInitialVisualExampleState({
    questionId: 'q-001',
    databaseId: 'ecommerce',
    defaultTableName: 'users',
    cachedExpected: null,
    cachedTables: null,
  });
  vState = visualExampleReducer(vState, {
    type: 'SYNC_QUESTION',
    questionId: 'q-001',
    databaseId: 'ecommerce',
    defaultTableName: 'users',
    requestId: 1,
    cachedExpected: null,
    cachedTables: null,
  });
  assert.equal(vState.status, 'loading');
  vState = visualExampleReducer(vState, {
    type: 'SET_ROW_SEARCH',
    query: 'alice',
  });
  vState = visualExampleReducer(vState, {
    type: 'SELECT_TABLE',
    tableName: 'orders',
  });
  assert.equal(vState.selectedTableName, 'orders');
  assert.equal(vState.rowSearchQuery, '');

  // Stale table load from requestId 1 after SYNC_QUESTION requestId 2 must be ignored
  vState = visualExampleReducer(vState, {
    type: 'SYNC_QUESTION',
    questionId: 'q-002',
    databaseId: 'company_hr',
    defaultTableName: 'employees',
    requestId: 2,
    cachedExpected: null,
    cachedTables: null,
  });
  const staleVisual = visualExampleReducer(vState, {
    type: 'LOAD_TABLES_READY',
    questionId: 'q-001',
    requestId: 1,
    liveTableData: { users: makeExecResult(3) },
  });
  assert.equal(staleVisual, vState);

  // 3. Autocomplete reducer
  let aState = INITIAL_AUTOCOMPLETE_STATE;
  const suggestions = [
    { label: 'SELECT', insertText: 'SELECT ', type: 'keyword' as const, detail: 'Keyword' },
    { label: 'SUM', insertText: 'SUM(', type: 'function' as const, detail: 'Function' },
  ];
  aState = autocompleteReducer(aState, {
    type: 'OPEN_OR_UPDATE',
    suggestions,
    wordRange: { start: 0, end: 1 },
    popupPos: { top: 36, left: 12 },
    cursorPos: 1,
  });
  assert.equal(aState.status, 'open');
  assert.equal(aState.selectedIndex, 0);

  aState = autocompleteReducer(aState, { type: 'MOVE_UP' });
  assert.equal(aState.selectedIndex, 1);
  assert.equal(aState.hasMovedDownInPopup, true);

  aState = autocompleteReducer(aState, { type: 'MOVE_DOWN' });
  assert.equal(aState.selectedIndex, 0);

  // Escape suppresses at cursorPos 1
  aState = autocompleteReducer(aState, { type: 'SUPPRESS', cursorPos: 1 });
  assert.equal(aState.status, 'suppressed');
  assert.equal(aState.suppressedAtPos, 1);

  // Non-forced update at same cursorPos remains suppressed
  aState = autocompleteReducer(aState, {
    type: 'OPEN_OR_UPDATE',
    suggestions,
    wordRange: { start: 0, end: 1 },
    popupPos: { top: 36, left: 12 },
    cursorPos: 1,
  });
  assert.equal(aState.status, 'suppressed');

  // Moving cursor opens again cleanly
  aState = autocompleteReducer(aState, {
    type: 'OPEN_OR_UPDATE',
    suggestions,
    wordRange: { start: 0, end: 2 },
    popupPos: { top: 36, left: 20 },
    cursorPos: 2,
  });
  assert.equal(aState.status, 'open');

  aState = autocompleteReducer(aState, { type: 'ACCEPT' });
  assert.equal(aState.status, 'closed');
}

async function main() {
  testWorkspaceExecutionReducer();
  testTimedSessionControllerReducer();
  testOverlayReducer();
  await testQuestionDetailReducerAndWorkerLifecycle();
  testComponentStateMachines();
  console.log('✓ All explicit state machine transition tests passed!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
