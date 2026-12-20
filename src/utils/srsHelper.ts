import {
  AttemptsMap,
  QueryForgeBackupData,
  SpeedRunHighScore,
  SrsIntervalDays,
  SrsRecord,
  SrsScheduleMap,
} from '../types/sql';
import { getJSON, setJSON } from './safeStorage';

export const SRS_STORAGE_KEY = 'queryforge_srs';
export const ATTEMPTS_STORAGE_KEY = 'queryforge_attempts';
export const SOLVED_IDS_STORAGE_KEY = 'queryforge_solved_ids';
export const DRAFTS_STORAGE_KEY = 'queryforge_drafts';
export const HIGHSCORE_STORAGE_KEY = 'queryforge_speedrun_highscore';
export const HISTORY_STORAGE_KEY = 'queryforge_speedrun_history';

const DAY_MS = 24 * 60 * 60 * 1000;
const INTERVAL_STEPS: SrsIntervalDays[] = [1, 3, 7, 21];

export function nextSrsInterval(current: SrsIntervalDays): SrsIntervalDays {
  const idx = INTERVAL_STEPS.indexOf(current);
  if (idx === -1 || idx >= INTERVAL_STEPS.length - 1) return 21;
  return INTERVAL_STEPS[idx + 1];
}

export function loadSrsSchedule(): SrsScheduleMap {
  const parsed = getJSON<unknown>(SRS_STORAGE_KEY, {});
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
    ? (parsed as SrsScheduleMap)
    : {};
}

export function saveSrsSchedule(schedule: SrsScheduleMap): void {
  setJSON(SRS_STORAGE_KEY, schedule);
}

export function loadAttemptsMap(): AttemptsMap {
  const parsed = getJSON<unknown>(ATTEMPTS_STORAGE_KEY, {});
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
    ? (parsed as AttemptsMap)
    : {};
}

export function saveAttemptsMap(map: AttemptsMap): void {
  setJSON(ATTEMPTS_STORAGE_KEY, map);
}

/**
 * Updates spaced repetition schedule after a question attempt:
 * - If solved for the first time (not in schedule): schedule at +1 day.
 * - If already in schedule and passed: advance interval (+1 -> +3 -> +7 -> +21 days).
 * - If already in schedule and failed: reset interval back to +1 day.
 */
export function updateSrsOnAttempt(
  prev: SrsScheduleMap,
  questionId: string,
  passed: boolean,
  now = Date.now()
): SrsScheduleMap {
  const existing = prev[questionId];

  if (!existing) {
    if (!passed) return prev;
    const record: SrsRecord = {
      questionId,
      intervalDays: 1,
      lastReviewedAt: now,
      nextReviewAt: now + 1 * DAY_MS,
    };
    return { ...prev, [questionId]: record };
  }

  const nextInterval: SrsIntervalDays = passed
    ? nextSrsInterval(existing.intervalDays)
    : 1;

  const updated: SrsRecord = {
    questionId,
    intervalDays: nextInterval,
    lastReviewedAt: now,
    nextReviewAt: now + nextInterval * DAY_MS,
  };

  return { ...prev, [questionId]: updated };
}

/**
 * Returns questionIds that are currently due for spaced repetition review (nextReviewAt <= now),
 * sorted by most overdue first.
 */
export function getDueReviewQuestionIds(
  schedule: SrsScheduleMap,
  now = Date.now()
): string[] {
  return Object.values(schedule)
    .filter((rec) => rec && typeof rec.nextReviewAt === 'number' && rec.nextReviewAt <= now)
    .sort((a, b) => a.nextReviewAt - b.nextReviewAt)
    .map((rec) => rec.questionId);
}

/**
 * Builds a validated version 1 backup JSON object from current local state.
 */
export function buildBackupPayload(params: {
  solvedIds: Set<string>;
  drafts: Record<string, string>;
  attempts: AttemptsMap;
  reviewSchedule: SrsScheduleMap;
}): QueryForgeBackupData {
  let highScores: SpeedRunHighScore[] = [];
  const parsedHistory = getJSON<unknown>(HISTORY_STORAGE_KEY, null);
  if (Array.isArray(parsedHistory)) {
    highScores = parsedHistory as SpeedRunHighScore[];
  } else if (parsedHistory === null) {
    const parsedBest = getJSON<unknown>(HIGHSCORE_STORAGE_KEY, null);
    if (
      parsedBest &&
      typeof parsedBest === 'object' &&
      'score' in parsedBest &&
      typeof parsedBest.score === 'number'
    ) {
      highScores = [parsedBest as SpeedRunHighScore];
    }
  }

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    solvedIds: Array.from(params.solvedIds),
    drafts: params.drafts,
    attempts: params.attempts,
    highScores,
    reviewSchedule: params.reviewSchedule,
  };
}

export const MAX_BACKUP_FILE_BYTES = 5 * 1024 * 1024;
const MAX_BACKUP_ARRAY_LENGTH = 5000;
const MAX_BACKUP_HIGH_SCORES = 500;
const MAX_BACKUP_MAP_ENTRIES = 5000;
const MAX_DRAFT_LENGTH = 100_000;

const ALLOWED_BACKUP_TOP_LEVEL_KEYS = new Set([
  'version',
  'exportedAt',
  'solvedIds',
  'drafts',
  'attempts',
  'highScores',
  'reviewSchedule',
]);

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const VALID_SPEED_RUN_GRADES = new Set([
  'S-Tier',
  'A-Tier',
  'B-Tier',
  'C-Tier',
  'D-Tier',
]);

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function isValidHighScore(entry: unknown): entry is SpeedRunHighScore {
  if (!isPlainObject(entry)) return false;
  if (
    typeof entry.score !== 'number' ||
    !Number.isFinite(entry.score) ||
    entry.score < 0 ||
    entry.score > 1_000_000
  ) {
    return false;
  }
  if (
    typeof entry.solvedCount !== 'number' ||
    !Number.isInteger(entry.solvedCount) ||
    entry.solvedCount < 0 ||
    entry.solvedCount > 1000
  ) {
    return false;
  }
  if (
    typeof entry.totalQuestions !== 'number' ||
    !Number.isInteger(entry.totalQuestions) ||
    entry.totalQuestions < 1 ||
    entry.totalQuestions > 1000
  ) {
    return false;
  }
  if (
    typeof entry.timeSpentSeconds !== 'number' ||
    !Number.isFinite(entry.timeSpentSeconds) ||
    entry.timeSpentSeconds < 0 ||
    entry.timeSpentSeconds > 86_400
  ) {
    return false;
  }
  if (
    typeof entry.maxStreak !== 'number' ||
    !Number.isInteger(entry.maxStreak) ||
    entry.maxStreak < 0 ||
    entry.maxStreak > 1000
  ) {
    return false;
  }
  if (typeof entry.grade !== 'string' || !VALID_SPEED_RUN_GRADES.has(entry.grade)) {
    return false;
  }
  if (
    typeof entry.achievedAt !== 'string' ||
    entry.achievedAt.length === 0 ||
    entry.achievedAt.length > 64
  ) {
    return false;
  }
  return true;
}

/**
 * Strictly validates an imported JSON string against QueryForgeBackupData (version: 1).
 */
export function validateAndParseBackupJson(
  jsonText: string
): { ok: true; data: QueryForgeBackupData } | { ok: false; error: string } {
  const byteLength = new TextEncoder().encode(jsonText).length;
  if (byteLength > MAX_BACKUP_FILE_BYTES) {
    return {
      ok: false,
      error: `Backup file is too large (${(byteLength / (1024 * 1024)).toFixed(1)} MB). Maximum allowed size is 5 MB.`,
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText, (key, value) => {
      if (FORBIDDEN_KEYS.has(key)) {
        return undefined;
      }
      return value;
    });
  } catch {
    return { ok: false, error: 'Invalid JSON file format.' };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: 'Backup root must be a JSON object.' };
  }

  for (const key of Object.keys(parsed)) {
    if (!ALLOWED_BACKUP_TOP_LEVEL_KEYS.has(key)) {
      return {
        ok: false,
        error: `Invalid backup: unexpected top-level key "${key}".`,
      };
    }
  }

  if (parsed.version !== 1) {
    return {
      ok: false,
      error: `Unsupported backup schema version: ${String(
        parsed.version
      )}. Expected version 1.`,
    };
  }

  if (!Array.isArray(parsed.solvedIds)) {
    return {
      ok: false,
      error: 'Invalid backup: "solvedIds" must be an array of strings.',
    };
  }
  if (parsed.solvedIds.length > MAX_BACKUP_ARRAY_LENGTH) {
    return {
      ok: false,
      error: `Invalid backup: "solvedIds" exceeds maximum length of ${MAX_BACKUP_ARRAY_LENGTH}.`,
    };
  }
  if (
    !parsed.solvedIds.every(
      (id) => typeof id === 'string' && id.length > 0 && id.length <= 128
    )
  ) {
    return {
      ok: false,
      error: 'Invalid backup: "solvedIds" must contain non-empty strings.',
    };
  }

  if (!isPlainObject(parsed.drafts)) {
    return {
      ok: false,
      error: 'Invalid backup: "drafts" must be a key-value map.',
    };
  }
  const draftEntries = Object.entries(parsed.drafts);
  if (draftEntries.length > MAX_BACKUP_MAP_ENTRIES) {
    return {
      ok: false,
      error: `Invalid backup: "drafts" exceeds maximum of ${MAX_BACKUP_MAP_ENTRIES} entries.`,
    };
  }
  const cleanDrafts: Record<string, string> = {};
  for (const [k, v] of draftEntries) {
    if (FORBIDDEN_KEYS.has(k)) continue;
    if (typeof k !== 'string' || typeof v !== 'string' || v.length > MAX_DRAFT_LENGTH) {
      return {
        ok: false,
        error: 'Invalid backup: "drafts" values must be strings within size limits.',
      };
    }
    cleanDrafts[k] = v;
  }

  if (!isPlainObject(parsed.attempts)) {
    return {
      ok: false,
      error: 'Invalid backup: "attempts" must be a key-value object.',
    };
  }
  const attemptEntries = Object.entries(parsed.attempts);
  if (attemptEntries.length > MAX_BACKUP_MAP_ENTRIES) {
    return {
      ok: false,
      error: `Invalid backup: "attempts" exceeds maximum of ${MAX_BACKUP_MAP_ENTRIES} entries.`,
    };
  }
  const cleanAttempts: AttemptsMap = {};
  for (const [qId, rec] of attemptEntries) {
    if (FORBIDDEN_KEYS.has(qId)) continue;
    if (
      !isPlainObject(rec) ||
      typeof rec.attempts !== 'number' ||
      !Number.isFinite(rec.attempts) ||
      rec.attempts < 0
    ) {
      return {
        ok: false,
        error:
          'Invalid backup: each entry in "attempts" must contain a non-negative numeric "attempts" count.',
      };
    }
    const cleanRec: AttemptsMap[string] = { attempts: rec.attempts };
    if (typeof rec.solvedAt === 'string' && rec.solvedAt.length <= 64) {
      cleanRec.solvedAt = rec.solvedAt;
    }
    if (
      typeof rec.bestSeconds === 'number' &&
      Number.isFinite(rec.bestSeconds) &&
      rec.bestSeconds >= 0
    ) {
      cleanRec.bestSeconds = rec.bestSeconds;
    }
    if (
      typeof rec.totalSolveSeconds === 'number' &&
      Number.isFinite(rec.totalSolveSeconds) &&
      rec.totalSolveSeconds >= 0
    ) {
      cleanRec.totalSolveSeconds = rec.totalSolveSeconds;
    }
    cleanAttempts[qId] = cleanRec;
  }

  if (!Array.isArray(parsed.highScores)) {
    return {
      ok: false,
      error: 'Invalid backup: "highScores" must be an array.',
    };
  }
  if (parsed.highScores.length > MAX_BACKUP_HIGH_SCORES) {
    return {
      ok: false,
      error: `Invalid backup: "highScores" exceeds maximum length of ${MAX_BACKUP_HIGH_SCORES}.`,
    };
  }
  const cleanHighScores: SpeedRunHighScore[] = [];
  for (let i = 0; i < parsed.highScores.length; i++) {
    const entry = parsed.highScores[i];
    if (!isValidHighScore(entry)) {
      return {
        ok: false,
        error: `Invalid backup: malformed "highScores" entry at index ${i}.`,
      };
    }
    cleanHighScores.push({
      score: entry.score,
      solvedCount: entry.solvedCount,
      totalQuestions: entry.totalQuestions,
      timeSpentSeconds: entry.timeSpentSeconds,
      maxStreak: entry.maxStreak,
      grade: entry.grade,
      achievedAt: entry.achievedAt,
    });
  }

  if (!isPlainObject(parsed.reviewSchedule)) {
    return {
      ok: false,
      error: 'Invalid backup: "reviewSchedule" must be an object.',
    };
  }
  const scheduleEntries = Object.entries(parsed.reviewSchedule);
  if (scheduleEntries.length > MAX_BACKUP_MAP_ENTRIES) {
    return {
      ok: false,
      error: `Invalid backup: "reviewSchedule" exceeds maximum of ${MAX_BACKUP_MAP_ENTRIES} entries.`,
    };
  }
  const cleanSchedule: SrsScheduleMap = {};
  for (const [qId, srs] of scheduleEntries) {
    if (FORBIDDEN_KEYS.has(qId)) continue;
    if (
      !isPlainObject(srs) ||
      typeof srs.intervalDays !== 'number' ||
      ![1, 3, 7, 21].includes(srs.intervalDays) ||
      typeof srs.nextReviewAt !== 'number' ||
      !Number.isFinite(srs.nextReviewAt) ||
      srs.nextReviewAt < 0
    ) {
      return {
        ok: false,
        error: `Invalid backup: malformed reviewSchedule record for "${qId}".`,
      };
    }
    cleanSchedule[qId] = {
      questionId: qId,
      intervalDays: srs.intervalDays as 1 | 3 | 7 | 21,
      nextReviewAt: srs.nextReviewAt,
      lastReviewedAt:
        typeof srs.lastReviewedAt === 'number' && Number.isFinite(srs.lastReviewedAt)
          ? srs.lastReviewedAt
          : Date.now(),
    };
  }

  return {
    ok: true,
    data: {
      version: 1,
      exportedAt:
        typeof parsed.exportedAt === 'string' && parsed.exportedAt.length <= 64
          ? parsed.exportedAt
          : new Date().toISOString(),
      solvedIds: [...parsed.solvedIds] as string[],
      drafts: cleanDrafts,
      attempts: cleanAttempts,
      highScores: cleanHighScores,
      reviewSchedule: cleanSchedule,
    },
  };
}
