import { Question, QuestionCatalogEntry, SpeedRunHighScore, SpeedRunSession } from '../types/sql';
import { allQuestions } from '../data/questions';
import { getJSON, setItem } from './safeStorage';

export const SPEED_RUN_TOTAL_TIME = 600; // 10 minutes in seconds
export const SPEED_RUN_QUESTION_COUNT = 5;
export const SPEED_RUN_BASE_SCORE = 200;
export const SPEED_RUN_MAX_SPEED_BONUS = 150;
export const SPEED_RUN_WRONG_PENALTY = 25;

// Streak bonuses for consecutive correct answers:
// Streak 1: 0 (1x)
// Streak 2: +50 pts (x1.2)
// Streak 3: +100 pts (x1.5)
// Streak 4: +175 pts (x1.8)
// Streak 5: +250 pts (x2.2)
export const calculateStreakBonus = (streak: number): number => {
  if (streak <= 1) return 0;
  if (streak === 2) return 50;
  if (streak === 3) return 100;
  if (streak === 4) return 175;
  return 250;
};

export const calculateSpeedBonus = (
  timeRemainingSeconds: number,
  totalTimeSeconds: number = SPEED_RUN_TOTAL_TIME
): number => {
  if (timeRemainingSeconds <= 0) return 0;
  const ratio = Math.max(0, Math.min(1, timeRemainingSeconds / totalTimeSeconds));
  return Math.floor(ratio * SPEED_RUN_MAX_SPEED_BONUS);
};

export const calculateGrade = (
  score: number,
  solvedCount: number
): 'S-Tier' | 'A-Tier' | 'B-Tier' | 'C-Tier' | 'D-Tier' => {
  if (solvedCount === 5 && score >= 1400) return 'S-Tier';
  if (score >= 1000) return 'A-Tier';
  if (score >= 600) return 'B-Tier';
  if (score >= 200) return 'C-Tier';
  return 'D-Tier';
};

export const getGradeDescription = (grade: string): { title: string; desc: string; color: string } => {
  switch (grade) {
    case 'S-Tier':
      return {
        title: 'Grandmaster SQL Engineer',
        desc: 'Unmatched speed, flawless query construction, and immaculate streak maintenance.',
        color: 'text-flame-400 border-flame-400/40 bg-flame-400/10',
      };
    case 'A-Tier':
      return {
        title: 'Senior Query Wizard',
        desc: 'Rapid execution with razor-sharp SQL syntax and steady composure under pressure.',
        color: 'text-olive-400 border-olive-400/40 bg-olive-400/10',
      };
    case 'B-Tier':
      return {
        title: 'Proficient Database Practitioner',
        desc: 'Solid mastery of foundational clauses and joins. A few seconds off top speeds.',
        color: 'text-steel-400 border-steel-400/40 bg-steel-400/10',
      };
    case 'C-Tier':
      return {
        title: 'Junior SQL Apprentice',
        desc: 'Good foundational progress. Accelerate keyboard navigation and schema scanning to rank up.',
        color: 'text-purple-400 border-purple-400/40 bg-purple-400/10',
      };
    default:
      return {
        title: 'Database Trainee',
        desc: 'Keep training on fundamentals and retry the 10-minute drill to build speed memory.',
        color: 'text-ink-400 border-ink-500/40 bg-ink-500/10',
      };
  }
};

/**
 * Selects 5 distinct Easy questions with diverse schemas and topics for the drill.
 */
export const generateSpeedRunQuestions = (): string[] => {
  const easyQuestions = allQuestions.filter((q) => q.difficulty === 'Easy');
  
  if (easyQuestions.length <= SPEED_RUN_QUESTION_COUNT) {
    return easyQuestions.map((q) => q.id);
  }

  // Group by databaseId to guarantee diversity
  const byDb: Record<string, QuestionCatalogEntry[]> = {};
  for (const q of easyQuestions) {
    if (!byDb[q.databaseId]) byDb[q.databaseId] = [];
    byDb[q.databaseId].push(q);
  }

  const dbKeys = Object.keys(byDb).sort(() => Math.random() - 0.5);
  const selected: string[] = [];

  // Pick one question from distinct databases first
  for (const db of dbKeys) {
    if (selected.length >= SPEED_RUN_QUESTION_COUNT) break;
    const dbList = byDb[db];
    const randQ = dbList[Math.floor(Math.random() * dbList.length)];
    if (!selected.includes(randQ.id)) {
      selected.push(randQ.id);
    }
  }

  // Fill remaining slots if needed
  if (selected.length < SPEED_RUN_QUESTION_COUNT) {
    const remaining = easyQuestions.filter((q) => !selected.includes(q.id));
    const shuffled = [...remaining].sort(() => Math.random() - 0.5);
    for (const q of shuffled) {
      if (selected.length >= SPEED_RUN_QUESTION_COUNT) break;
      selected.push(q.id);
    }
  }

  return selected.slice(0, SPEED_RUN_QUESTION_COUNT);
};

// Storage keys
const HIGH_SCORE_KEY = 'queryforge_speedrun_highscore';
const HISTORY_KEY = 'queryforge_speedrun_history';
const savedSessionStartedAtSet = new Set<number>();

export const clearSavedSpeedRunSession = (startedAt?: number): void => {
  if (typeof startedAt === 'number') {
    savedSessionStartedAtSet.delete(startedAt);
  } else {
    savedSessionStartedAtSet.clear();
  }
};

export const getSpeedRunHighScore = (): SpeedRunHighScore | null => {
  return getJSON<SpeedRunHighScore | null>(HIGH_SCORE_KEY, null);
};

export const getSpeedRunHistory = (): SpeedRunHighScore[] => {
  const history = getJSON<unknown>(HISTORY_KEY, []);
  return Array.isArray(history) ? (history as SpeedRunHighScore[]) : [];
};

export const saveSpeedRunHighScore = (session: SpeedRunSession): boolean => {
  if (savedSessionStartedAtSet.has(session.startedAt)) {
    return false;
  }
  savedSessionStartedAtSet.add(session.startedAt);

  const solvedCount = Object.values(session.answers).filter((a) => a.passed).length;
  const clampedRemaining = Math.max(
    0,
    Math.min(session.totalTimeSeconds, session.timeRemainingSeconds)
  );
  const timeSpent = Math.max(0, session.totalTimeSeconds - clampedRemaining);
  const grade = calculateGrade(session.score, solvedCount);

  const currentBest = getSpeedRunHighScore();
  const isNewHigh = !currentBest || session.score > currentBest.score;

  const newRecord: SpeedRunHighScore = {
    score: session.score,
    solvedCount,
    totalQuestions: session.questionIds.length,
    timeSpentSeconds: timeSpent,
    maxStreak: session.maxStreak,
    grade,
    achievedAt: new Date().toISOString(),
  };

  const highScoreSaved = !isNewHigh || setItem(HIGH_SCORE_KEY, JSON.stringify(newRecord));

  // Append to history (keep last 10)
  const history = getJSON<unknown>(HISTORY_KEY, []);
  const previousHistory = Array.isArray(history)
    ? (history as SpeedRunHighScore[])
    : [];
  const historySaved = setItem(
    HISTORY_KEY,
    JSON.stringify([newRecord, ...previousHistory].slice(0, 10))
  );

  return isNewHigh && highScoreSaved && historySaved;
};

