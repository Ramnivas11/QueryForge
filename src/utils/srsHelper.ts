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

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

/**
 * Strictly validates an imported JSON string against QueryForgeBackupData (version: 1).
 */
export function validateAndParseBackupJson(
  jsonText: string
): { ok: true; data: QueryForgeBackupData } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: 'Invalid JSON file format.' };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: 'Backup root must be a JSON object.' };
  }

  if (parsed.version !== 1) {
    return {
      ok: false,
      error: `Unsupported backup schema version: ${String(
        parsed.version
      )}. Expected version 1.`,
    };
  }

  if (
    !Array.isArray(parsed.solvedIds) ||
    !parsed.solvedIds.every((id) => typeof id === 'string')
  ) {
    return {
      ok: false,
      error: 'Invalid backup: "solvedIds" must be an array of strings.',
    };
  }

  if (!isPlainObject(parsed.drafts)) {
    return {
      ok: false,
      error: 'Invalid backup: "drafts" must be a key-value map.',
    };
  }
  for (const [k, v] of Object.entries(parsed.drafts)) {
    if (typeof k !== 'string' || typeof v !== 'string') {
      return {
        ok: false,
        error: 'Invalid backup: "drafts" values must be strings.',
      };
    }
  }

  if (!isPlainObject(parsed.attempts)) {
    return {
      ok: false,
      error: 'Invalid backup: "attempts" must be a key-value object.',
    };
  }
  for (const [, rec] of Object.entries(parsed.attempts)) {
    if (!isPlainObject(rec) || typeof rec.attempts !== 'number') {
      return {
        ok: false,
        error:
          'Invalid backup: each entry in "attempts" must contain a numeric "attempts" count.',
      };
    }
  }

  if (!Array.isArray(parsed.highScores)) {
    return {
      ok: false,
      error: 'Invalid backup: "highScores" must be an array.',
    };
  }

  if (!isPlainObject(parsed.reviewSchedule)) {
    return {
      ok: false,
      error: 'Invalid backup: "reviewSchedule" must be an object.',
    };
  }
  for (const [qId, srs] of Object.entries(parsed.reviewSchedule)) {
    if (
      !isPlainObject(srs) ||
      typeof srs.intervalDays !== 'number' ||
      ![1, 3, 7, 21].includes(srs.intervalDays) ||
      typeof srs.nextReviewAt !== 'number'
    ) {
      return {
        ok: false,
        error: `Invalid backup: malformed reviewSchedule record for "${qId}".`,
      };
    }
  }

  return {
    ok: true,
    data: {
      version: 1,
      exportedAt:
        typeof parsed.exportedAt === 'string'
          ? parsed.exportedAt
          : new Date().toISOString(),
      solvedIds: parsed.solvedIds as string[],
      drafts: parsed.drafts as Record<string, string>,
      attempts: parsed.attempts as AttemptsMap,
      highScores: parsed.highScores as SpeedRunHighScore[],
      reviewSchedule: parsed.reviewSchedule as SrsScheduleMap,
    },
  };
}
