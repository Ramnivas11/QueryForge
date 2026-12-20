import {
  InterviewSession,
  MockInterviewProfile,
  SpeedRunQuestionAnswer,
  SpeedRunScoreEvent,
  SpeedRunSession,
  ValidationResult,
} from '../types/sql';
import {
  SPEED_RUN_BASE_SCORE,
  SPEED_RUN_TOTAL_TIME,
  SPEED_RUN_WRONG_PENALTY,
  calculateSpeedBonus,
  calculateStreakBonus,
  clearSavedSpeedRunSession,
  saveSpeedRunHighScore,
} from './speedRunHelper';

export interface TimedSessionState {
  active: boolean;
  isPaused: boolean;
  completed: boolean;
  timeRemainingSeconds: number;
  totalTimeSeconds?: number;
  startedAt?: number;
  finishedAt?: number;
  deadlineAt?: number;
  pausedAt?: number;
  remainingMs?: number;
}

export interface InterviewAnswerAction {
  questionId: string;
  sql: string;
  passed: boolean;
  executionTimeMs: number;
  validationResult: ValidationResult;
  now?: number;
}

export interface SpeedRunAnswerAction {
  questionId: string;
  sql: string;
  passed: boolean;
  timeSpentSeconds: number;
  now: number;
  validationResult: ValidationResult;
}

let lastAllocatedStartedAt = 0;

/**
 * Allocates a monotonically increasing session start timestamp so rapid restarts
 * within the same millisecond still receive distinct session identifiers.
 */
export function allocateSessionTimestamp(now?: number): number {
  if (typeof now === 'number') {
    if (now > lastAllocatedStartedAt) {
      lastAllocatedStartedAt = now;
    }
    return now;
  }
  const current = Date.now();
  const next = current <= lastAllocatedStartedAt ? lastAllocatedStartedAt + 1 : current;
  lastAllocatedStartedAt = next;
  return next;
}

/**
 * Creates a fresh Mock Interview session with a deadline timestamp.
 */
export function createInterviewSession(
  profile: MockInterviewProfile,
  now?: number
): InterviewSession {
  const startedAt = allocateSessionTimestamp(now);
  const totalTimeSeconds = Math.max(0, profile.timeLimitMinutes * 60);
  const remainingMs = totalTimeSeconds * 1000;

  return {
    active: true,
    profile,
    timeRemainingSeconds: totalTimeSeconds,
    totalTimeSeconds,
    isPaused: false,
    completed: false,
    currentIndex: 0,
    answers: {},
    startedAt,
    deadlineAt: startedAt + remainingMs,
    remainingMs,
  };
}

/**
 * Creates a fresh Speed Run session with a deadline timestamp and resets any stale
 * persistence lock for its start timestamp.
 */
export function createSpeedRunSession(
  questionIds: string[],
  now?: number,
  totalTimeSeconds: number = SPEED_RUN_TOTAL_TIME
): SpeedRunSession {
  const startedAt = allocateSessionTimestamp(now);
  clearSavedSpeedRunSession(startedAt);
  const clampedTotal = Math.max(0, totalTimeSeconds);
  const remainingMs = clampedTotal * 1000;

  return {
    active: true,
    questionIds,
    currentIndex: 0,
    timeRemainingSeconds: clampedTotal,
    totalTimeSeconds: clampedTotal,
    isPaused: false,
    completed: false,
    startedAt,
    deadlineAt: startedAt + remainingMs,
    remainingMs,
    streak: 0,
    maxStreak: 0,
    score: 0,
    answers: {},
    lastScoreEvent: null,
  };
}

/**
 * Computes exact remaining milliseconds for a session at timestamp `now`.
 */
export function computeRemainingMs(
  session: TimedSessionState | null,
  now: number = Date.now()
): number {
  if (!session) return 0;

  const maxMs =
    typeof session.totalTimeSeconds === 'number'
      ? Math.max(0, session.totalTimeSeconds * 1000)
      : Infinity;

  if (!session.active || session.completed) {
    const frozenMs =
      typeof session.remainingMs === 'number'
        ? session.remainingMs
        : session.timeRemainingSeconds * 1000;
    return Math.max(0, Math.min(maxMs, frozenMs));
  }

  if (session.isPaused) {
    if (typeof session.remainingMs === 'number') {
      return Math.max(0, Math.min(maxMs, session.remainingMs));
    }
    if (
      typeof session.deadlineAt === 'number' &&
      typeof session.pausedAt === 'number'
    ) {
      return Math.max(0, Math.min(maxMs, session.deadlineAt - session.pausedAt));
    }
    return Math.max(0, Math.min(maxMs, session.timeRemainingSeconds * 1000));
  }

  if (typeof session.deadlineAt === 'number') {
    return Math.max(0, Math.min(maxMs, session.deadlineAt - now));
  }

  if (typeof session.startedAt === 'number') {
    const baseMs =
      typeof session.remainingMs === 'number'
        ? session.remainingMs
        : Math.max(0, session.timeRemainingSeconds * 1000);
    const elapsedMs = Math.max(0, now - session.startedAt);
    return Math.max(0, Math.min(maxMs, baseMs - elapsedMs));
  }

  return Math.max(0, Math.min(maxMs, session.timeRemainingSeconds * 1000));
}

/**
 * Computes whole remaining seconds for display and scoring at timestamp `now`.
 */
export function computeRemainingSeconds(
  session: TimedSessionState | null,
  now: number = Date.now()
): number {
  if (!session) return 0;
  const remMs = computeRemainingMs(session, now);
  const secs = Math.max(0, Math.ceil(remMs / 1000));
  return typeof session.totalTimeSeconds === 'number'
    ? Math.min(Math.max(0, session.totalTimeSeconds), secs)
    : secs;
}

/**
 * Pure reducer that pauses an active session and freezes its remaining milliseconds.
 */
export function pauseSession<T extends TimedSessionState>(
  prev: T | null,
  now: number = Date.now()
): T | null {
  if (!prev || !prev.active || prev.completed || prev.isPaused) {
    return prev;
  }

  const remMs = computeRemainingMs(prev, now);
  const remSeconds = Math.max(0, Math.ceil(remMs / 1000));

  return {
    ...prev,
    isPaused: true,
    pausedAt: now,
    remainingMs: remMs,
    timeRemainingSeconds: remSeconds,
    deadlineAt: undefined,
  };
}

/**
 * Pure reducer that resumes a paused session and computes its new deadline from frozen remaining time.
 */
export function resumeSession<T extends TimedSessionState>(
  prev: T | null,
  now: number = Date.now()
): T | null {
  if (!prev || !prev.active || prev.completed || !prev.isPaused) {
    return prev;
  }

  const remMs = computeRemainingMs(prev, now);
  const remSeconds = Math.max(0, Math.ceil(remMs / 1000));

  return {
    ...prev,
    isPaused: false,
    pausedAt: undefined,
    remainingMs: remMs,
    timeRemainingSeconds: remSeconds,
    deadlineAt: now + remMs,
  };
}

/**
 * Pure reducer that toggles pause/resume state on an active session.
 */
export function reduceToggleSessionPause<T extends TimedSessionState>(
  prev: T | null,
  now: number = Date.now()
): T | null {
  if (!prev || !prev.active || prev.completed) {
    return prev;
  }
  return prev.isPaused ? resumeSession(prev, now) : pauseSession(prev, now);
}

/**
 * Pure reducer for recording a Mock Interview answer.
 * Discards the update if the session has already ended or expired.
 */
export function reduceInterviewAnswer(
  prev: InterviewSession | null,
  action: InterviewAnswerAction
): InterviewSession | null {
  if (!prev || !prev.active || prev.completed) {
    return prev;
  }

  const effectiveRemainingSeconds =
    !prev.isPaused &&
    typeof prev.deadlineAt === 'number' &&
    typeof action.now === 'number'
      ? computeRemainingSeconds(prev, action.now)
      : prev.timeRemainingSeconds;

  if (effectiveRemainingSeconds <= 0) {
    return prev;
  }

  return {
    ...prev,
    timeRemainingSeconds: effectiveRemainingSeconds,
    answers: {
      ...prev.answers,
      [action.questionId]: {
        sql: action.sql,
        passed: action.passed,
        executionTimeMs: action.executionTimeMs,
        validationResult: action.validationResult,
      },
    },
  };
}

/**
 * Pure reducer for recording and scoring a Speed Run answer.
 * Discards the update if the session has already ended or expired.
 */
export function reduceSpeedRunAnswer(
  prev: SpeedRunSession | null,
  action: SpeedRunAnswerAction
): SpeedRunSession | null {
  if (!prev || !prev.active || prev.completed) {
    return prev;
  }

  const effectiveRemainingSeconds =
    !prev.isPaused &&
    typeof prev.deadlineAt === 'number' &&
    typeof action.now === 'number'
      ? computeRemainingSeconds(prev, action.now)
      : prev.timeRemainingSeconds;

  if (effectiveRemainingSeconds <= 0) {
    return prev;
  }

  if (!prev.questionIds.includes(action.questionId)) {
    return prev;
  }

  const existingAns: SpeedRunQuestionAnswer = prev.answers[action.questionId] || {
    questionId: action.questionId,
    sql: action.sql,
    passed: false,
    attempts: 0,
    timeSpentSeconds: 0,
    scoreEarned: 0,
  };

  if (action.passed) {
    // Only award points the first time a question is solved in the run
    if (existingAns.passed) {
      return {
        ...prev,
        timeRemainingSeconds: effectiveRemainingSeconds,
        answers: {
          ...prev.answers,
          [action.questionId]: {
            ...existingAns,
            sql: action.sql,
            validationResult: action.validationResult,
          },
        },
      };
    }

    const newStreak = prev.streak + 1;
    const newMaxStreak = Math.max(prev.maxStreak, newStreak);
    const basePts = SPEED_RUN_BASE_SCORE;
    const speedBonus = calculateSpeedBonus(
      effectiveRemainingSeconds,
      prev.totalTimeSeconds
    );
    const streakBonus = calculateStreakBonus(newStreak);
    const questionPts = basePts + speedBonus + streakBonus;

    const updatedAnswers: Record<string, SpeedRunQuestionAnswer> = {
      ...prev.answers,
      [action.questionId]: {
        questionId: action.questionId,
        sql: action.sql,
        passed: true,
        attempts: existingAns.attempts + 1,
        timeSpentSeconds: action.timeSpentSeconds,
        scoreEarned: questionPts,
        solvedAtSecondsRemaining: effectiveRemainingSeconds,
        validationResult: action.validationResult,
      },
    };

    const allSolved = prev.questionIds.every(
      (id) => updatedAnswers[id]?.passed
    );
    const flawlessBonus =
      allSolved && newMaxStreak === prev.questionIds.length ? 300 : 0;
    const finalScore = prev.score + questionPts + flawlessBonus;

    const scoreEvent: SpeedRunScoreEvent = {
      type: 'correct',
      pointsDelta: questionPts + flawlessBonus,
      basePoints: basePts,
      speedBonus,
      streakBonus,
      streak: newStreak,
      message: `+${
        questionPts + flawlessBonus
      } PTS! (Base ${basePts} + Speed ${speedBonus} + Streak ${newStreak}x ${streakBonus}pts${
        flawlessBonus ? ' + Flawless Run Bonus!' : ''
      })`,
      timestamp: action.now,
    };

    return {
      ...prev,
      timeRemainingSeconds: effectiveRemainingSeconds,
      streak: newStreak,
      maxStreak: newMaxStreak,
      score: finalScore,
      answers: updatedAnswers,
      lastScoreEvent: scoreEvent,
    };
  }

  // Wrong answer penalty and streak reset
  const penalty = SPEED_RUN_WRONG_PENALTY;
  const newScore = Math.max(0, prev.score - penalty);
  const scoreEvent: SpeedRunScoreEvent = {
    type: 'wrong',
    pointsDelta: -penalty,
    streak: 0,
    message: `-${penalty} PTS · Streak Reset`,
    timestamp: action.now,
  };

  return {
    ...prev,
    timeRemainingSeconds: effectiveRemainingSeconds,
    streak: 0,
    score: newScore,
    answers: {
      ...prev.answers,
      [action.questionId]: {
        ...existingAns,
        sql: action.sql,
        attempts: existingAns.attempts + 1,
        timeSpentSeconds: action.timeSpentSeconds,
        validationResult: action.validationResult,
      },
    },
    lastScoreEvent: scoreEvent,
  };
}

/**
 * Pure timestamp-based timer tick reducer without side effects.
 * Preserves referential identity (`prev`) when the displayed whole-second countdown
 * has not changed, avoiding unnecessary React re-renders.
 */
export function reduceSessionTimerTick<T extends TimedSessionState>(
  prev: T | null,
  now?: number
): T | null {
  if (!prev || !prev.active || prev.isPaused || prev.completed) {
    return prev;
  }
  if (prev.timeRemainingSeconds <= 0) {
    return prev;
  }

  // Handle manual unpause where `isPaused` was flipped to false while `pausedAt` remained set
  if (typeof prev.pausedAt === 'number') {
    const effectiveNow = typeof now === 'number' ? now : Date.now();
    const baseRemMs =
      typeof prev.remainingMs === 'number'
        ? Math.max(0, prev.remainingMs)
        : typeof prev.deadlineAt === 'number'
        ? Math.max(0, prev.deadlineAt - prev.pausedAt)
        : Math.max(0, prev.timeRemainingSeconds * 1000);
    const reanchoredDeadline = effectiveNow + baseRemMs;
    const remSeconds = Math.max(0, Math.ceil(baseRemMs / 1000));
    return {
      ...prev,
      pausedAt: undefined,
      deadlineAt: reanchoredDeadline,
      remainingMs: baseRemMs,
      timeRemainingSeconds: remSeconds,
    };
  }

  if (typeof prev.deadlineAt === 'number') {
    const effectiveNow = typeof now === 'number' ? now : Date.now();
    const remMs = computeRemainingMs(prev, effectiveNow);
    const nextSeconds = computeRemainingSeconds(prev, effectiveNow);

    if (nextSeconds === prev.timeRemainingSeconds) {
      return prev;
    }

    return {
      ...prev,
      timeRemainingSeconds: nextSeconds,
      remainingMs: remMs,
    };
  }

  if (typeof now === 'number' && typeof prev.startedAt === 'number') {
    const baseMs =
      typeof prev.remainingMs === 'number'
        ? Math.max(0, prev.remainingMs)
        : Math.max(0, prev.timeRemainingSeconds * 1000);
    const inferredDeadlineAt = prev.startedAt + baseMs;
    const remMs = Math.max(0, inferredDeadlineAt - now);
    const maxSecs =
      typeof prev.totalTimeSeconds === 'number'
        ? Math.max(0, prev.totalTimeSeconds)
        : Infinity;
    const nextSeconds = Math.min(maxSecs, Math.max(0, Math.ceil(remMs / 1000)));

    return {
      ...prev,
      deadlineAt: inferredDeadlineAt,
      remainingMs: remMs,
      timeRemainingSeconds: nextSeconds,
    };
  }

  // Fallback for minimal legacy mock objects without deadlineAt or startedAt
  const nextSeconds = Math.max(0, prev.timeRemainingSeconds - 1);
  return {
    ...prev,
    timeRemainingSeconds: nextSeconds,
    remainingMs: nextSeconds * 1000,
  };
}

/**
 * Pure helper that transitions a session into its completed state idempotently.
 */
export function completeSession<T extends TimedSessionState>(
  prev: T | null,
  now: number = Date.now()
): T | null {
  if (!prev) return null;
  if (prev.completed && !prev.active) {
    return prev;
  }

  const finalRemainingSeconds =
    prev.timeRemainingSeconds <= 0
      ? 0
      : typeof prev.deadlineAt === 'number' || typeof prev.remainingMs === 'number'
      ? computeRemainingSeconds(prev, now)
      : Math.max(0, prev.timeRemainingSeconds);

  return {
    ...prev,
    active: false,
    isPaused: false,
    completed: true,
    timeRemainingSeconds: finalRemainingSeconds,
    remainingMs: finalRemainingSeconds * 1000,
    deadlineAt: undefined,
    pausedAt: undefined,
    finishedAt: prev.finishedAt ?? now,
  };
}

export interface SessionCompletionTracker {
  completedSessionIds: Set<number>;
  confettiTriggeredIds: Set<number>;
}

export function createSessionCompletionTracker(): SessionCompletionTracker {
  return {
    completedSessionIds: new Set<number>(),
    confettiTriggeredIds: new Set<number>(),
  };
}

export function resetSessionCompletionTrackerForId(
  tracker: SessionCompletionTracker,
  startedAt: number
): void {
  tracker.completedSessionIds.delete(startedAt);
  tracker.confettiTriggeredIds.delete(startedAt);
}

export interface InterviewCompletionResult {
  completedSession: InterviewSession;
  alreadyHandled: boolean;
}

/**
 * Ensures a Mock Interview session is completed at most once per `startedAt`.
 */
export function finalizeInterviewSessionOnce(
  session: InterviewSession | null,
  tracker: SessionCompletionTracker,
  now: number = Date.now()
): InterviewCompletionResult | null {
  if (!session) return null;

  if (tracker.completedSessionIds.has(session.startedAt)) {
    return {
      completedSession: completeSession(session, now)!,
      alreadyHandled: true,
    };
  }

  tracker.completedSessionIds.add(session.startedAt);
  const completedSession = completeSession(session, now)!;
  return {
    completedSession,
    alreadyHandled: false,
  };
}

export interface SpeedRunCompletionOptions {
  now?: number;
  triggerConfetti?: boolean;
  saveScore?: (completedSession: SpeedRunSession) => boolean;
  onConfetti?: () => void;
}

export interface SpeedRunCompletionResult {
  completedSession: SpeedRunSession;
  isNewHighScore: boolean;
  confettiTriggered: boolean;
  alreadyHandled: boolean;
}

/**
 * Ensures a Speed Run session is completed, persisted to high scores, and
 * celebrates with confetti at most once per `startedAt`.
 */
export function finalizeSpeedRunSessionOnce(
  session: SpeedRunSession | null,
  tracker: SessionCompletionTracker,
  options: SpeedRunCompletionOptions = {}
): SpeedRunCompletionResult | null {
  if (!session) return null;

  const now = typeof options.now === 'number' ? options.now : Date.now();

  if (tracker.completedSessionIds.has(session.startedAt)) {
    return {
      completedSession: completeSession(session, now)!,
      isNewHighScore: false,
      confettiTriggered: false,
      alreadyHandled: true,
    };
  }

  tracker.completedSessionIds.add(session.startedAt);
  const completedSession = completeSession(session, now)!;
  const saveFn = options.saveScore ?? saveSpeedRunHighScore;
  const isNewHighScore = saveFn(completedSession);

  let confettiTriggered = false;
  if (
    options.triggerConfetti &&
    !tracker.confettiTriggeredIds.has(session.startedAt)
  ) {
    tracker.confettiTriggeredIds.add(session.startedAt);
    confettiTriggered = true;
    options.onConfetti?.();
  }

  return {
    completedSession,
    isNewHighScore,
    confettiTriggered,
    alreadyHandled: false,
  };
}

export type TimedSessionKind = 'interview' | 'speed_run';

export type TimedSessionControllerState =
  | { mode: 'idle' }
  | {
      mode: 'active';
      kind: 'interview';
      session: InterviewSession;
      lastValidPath: string | null;
    }
  | {
      mode: 'active';
      kind: 'speed_run';
      session: SpeedRunSession;
      lastValidPath: string | null;
    }
  | {
      mode: 'abandon_confirm';
      kind: 'interview';
      session: InterviewSession;
      lastValidPath: string | null;
      pendingExitPath: string;
    }
  | {
      mode: 'abandon_confirm';
      kind: 'speed_run';
      session: SpeedRunSession;
      lastValidPath: string | null;
      pendingExitPath: string;
    }
  | {
      mode: 'scorecard';
      kind: 'interview';
      completedSession: InterviewSession;
    }
  | {
      mode: 'scorecard';
      kind: 'speed_run';
      completedSession: SpeedRunSession;
    };

export type TimedSessionControllerAction =
  | {
      type: 'START_INTERVIEW';
      session: InterviewSession;
      firstPath: string | null;
    }
  | {
      type: 'START_SPEED_RUN';
      session: SpeedRunSession;
      firstPath: string | null;
    }
  | { type: 'TICK_TIMER'; now?: number }
  | { type: 'TOGGLE_PAUSE'; now?: number }
  | { type: 'SELECT_QUESTION_INDEX'; index: number }
  | { type: 'RECORD_INTERVIEW_ANSWER'; action: InterviewAnswerAction }
  | { type: 'RECORD_SPEED_RUN_ANSWER'; action: SpeedRunAnswerAction }
  | { type: 'UPDATE_LAST_VALID_PATH'; path: string }
  | { type: 'REQUEST_ABANDON'; pendingExitPath: string }
  | { type: 'CANCEL_ABANDON' }
  | { type: 'CONFIRM_ABANDON' }
  | { type: 'COMPLETE_INTERVIEW'; completedSession: InterviewSession }
  | { type: 'COMPLETE_SPEED_RUN'; completedSession: SpeedRunSession }
  | { type: 'DISMISS_SCORECARD' };

export const INITIAL_TIMED_SESSION_CONTROLLER_STATE: TimedSessionControllerState =
  { mode: 'idle' };

export function selectActiveInterviewSession(
  state: TimedSessionControllerState
): InterviewSession | null {
  return (state.mode === 'active' || state.mode === 'abandon_confirm') &&
    state.kind === 'interview'
    ? state.session
    : null;
}

export function selectActiveSpeedRunSession(
  state: TimedSessionControllerState
): SpeedRunSession | null {
  return (state.mode === 'active' || state.mode === 'abandon_confirm') &&
    state.kind === 'speed_run'
    ? state.session
    : null;
}

export function selectCompletedInterviewSession(
  state: TimedSessionControllerState
): InterviewSession | null {
  return state.mode === 'scorecard' && state.kind === 'interview'
    ? state.completedSession
    : null;
}

export function selectCompletedSpeedRunSession(
  state: TimedSessionControllerState
): SpeedRunSession | null {
  return state.mode === 'scorecard' && state.kind === 'speed_run'
    ? state.completedSession
    : null;
}

export function selectIsTimedSessionLocked(
  state: TimedSessionControllerState
): boolean {
  return state.mode === 'active' || state.mode === 'abandon_confirm';
}

export function selectPendingSessionExitPath(
  state: TimedSessionControllerState
): string | null {
  return state.mode === 'abandon_confirm' ? state.pendingExitPath : null;
}

export function selectSessionLastValidPath(
  state: TimedSessionControllerState
): string | null {
  return state.mode === 'active' || state.mode === 'abandon_confirm'
    ? state.lastValidPath
    : null;
}

export function timedSessionControllerReducer(
  state: TimedSessionControllerState,
  action: TimedSessionControllerAction
): TimedSessionControllerState {
  switch (action.type) {
    case 'START_INTERVIEW': {
      return {
        mode: 'active',
        kind: 'interview',
        session: action.session,
        lastValidPath: action.firstPath,
      };
    }

    case 'START_SPEED_RUN': {
      return {
        mode: 'active',
        kind: 'speed_run',
        session: action.session,
        lastValidPath: action.firstPath,
      };
    }

    case 'TICK_TIMER': {
      if (state.mode !== 'active' && state.mode !== 'abandon_confirm') {
        return state;
      }
      if (state.kind === 'interview') {
        const nextSession = reduceSessionTimerTick(state.session, action.now);
        if (!nextSession || nextSession === state.session) return state;
        return { ...state, session: nextSession };
      }
      const nextSession = reduceSessionTimerTick(state.session, action.now);
      if (!nextSession || nextSession === state.session) return state;
      return { ...state, session: nextSession };
    }

    case 'TOGGLE_PAUSE': {
      if (state.mode !== 'active' && state.mode !== 'abandon_confirm') {
        return state;
      }
      if (state.kind === 'interview') {
        const nextSession = reduceToggleSessionPause(state.session, action.now);
        if (!nextSession || nextSession === state.session) return state;
        return { ...state, session: nextSession };
      }
      const nextSession = reduceToggleSessionPause(state.session, action.now);
      if (!nextSession || nextSession === state.session) return state;
      return { ...state, session: nextSession };
    }

    case 'SELECT_QUESTION_INDEX': {
      if (state.mode !== 'active' && state.mode !== 'abandon_confirm') {
        return state;
      }
      if (state.session.currentIndex === action.index) {
        return state;
      }
      if (state.kind === 'interview') {
        if (
          action.index < 0 ||
          action.index >= state.session.profile.questionIds.length
        ) {
          return state;
        }
        return {
          ...state,
          session: { ...state.session, currentIndex: action.index },
        };
      }
      if (
        action.index < 0 ||
        action.index >= state.session.questionIds.length
      ) {
        return state;
      }
      return {
        ...state,
        session: { ...state.session, currentIndex: action.index },
      };
    }

    case 'RECORD_INTERVIEW_ANSWER': {
      if (
        (state.mode !== 'active' && state.mode !== 'abandon_confirm') ||
        state.kind !== 'interview'
      ) {
        return state;
      }
      const nextSession = reduceInterviewAnswer(state.session, action.action);
      if (!nextSession || nextSession === state.session) return state;
      return { ...state, session: nextSession };
    }

    case 'RECORD_SPEED_RUN_ANSWER': {
      if (
        (state.mode !== 'active' && state.mode !== 'abandon_confirm') ||
        state.kind !== 'speed_run'
      ) {
        return state;
      }
      const nextSession = reduceSpeedRunAnswer(state.session, action.action);
      if (!nextSession || nextSession === state.session) return state;
      return { ...state, session: nextSession };
    }

    case 'UPDATE_LAST_VALID_PATH': {
      if (state.mode !== 'active' && state.mode !== 'abandon_confirm') {
        return state;
      }
      if (state.lastValidPath === action.path) {
        return state;
      }
      return { ...state, lastValidPath: action.path };
    }

    case 'REQUEST_ABANDON': {
      if (state.mode !== 'active') {
        return state;
      }
      if (state.kind === 'interview') {
        return {
          mode: 'abandon_confirm',
          kind: 'interview',
          session: state.session,
          lastValidPath: state.lastValidPath,
          pendingExitPath: action.pendingExitPath,
        };
      }
      return {
        mode: 'abandon_confirm',
        kind: 'speed_run',
        session: state.session,
        lastValidPath: state.lastValidPath,
        pendingExitPath: action.pendingExitPath,
      };
    }

    case 'CANCEL_ABANDON': {
      if (state.mode !== 'abandon_confirm') {
        return state;
      }
      if (state.kind === 'interview') {
        return {
          mode: 'active',
          kind: 'interview',
          session: state.session,
          lastValidPath: state.lastValidPath,
        };
      }
      return {
        mode: 'active',
        kind: 'speed_run',
        session: state.session,
        lastValidPath: state.lastValidPath,
      };
    }

    case 'CONFIRM_ABANDON': {
      return state.mode === 'idle' ? state : { mode: 'idle' };
    }

    case 'COMPLETE_INTERVIEW': {
      if (
        (state.mode !== 'active' && state.mode !== 'abandon_confirm') ||
        state.kind !== 'interview' ||
        state.session.startedAt !== action.completedSession.startedAt
      ) {
        return state;
      }
      return {
        mode: 'scorecard',
        kind: 'interview',
        completedSession: action.completedSession,
      };
    }

    case 'COMPLETE_SPEED_RUN': {
      if (
        (state.mode !== 'active' && state.mode !== 'abandon_confirm') ||
        state.kind !== 'speed_run' ||
        state.session.startedAt !== action.completedSession.startedAt
      ) {
        return state;
      }
      return {
        mode: 'scorecard',
        kind: 'speed_run',
        completedSession: action.completedSession,
      };
    }

    case 'DISMISS_SCORECARD': {
      return state.mode === 'scorecard' ? { mode: 'idle' } : state;
    }

    default:
      return state;
  }
}


