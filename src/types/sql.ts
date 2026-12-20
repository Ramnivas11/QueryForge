export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type SqlPrimitive = string | number | Uint8Array | null;

export type Topic =
  | 'Fundamentals & SELECT'
  | 'WHERE & Filtering'
  | 'Sorting & Pagination'
  | 'Aggregate Functions'
  | 'GROUP BY & HAVING'
  | 'INNER & Multi-Table Joins'
  | 'LEFT & Outer Joins'
  | 'Subqueries & EXISTS'
  | 'Common Table Expressions'
  | 'CASE & Conditionals'
  | 'NULL Handling & Coalesce'
  | 'String Functions'
  | 'Date & Time Functions'
  | 'Set Operations (UNION/EXCEPT)'
  | 'Window Functions & Ranking'
  | 'Window Offsets (LEAD/LAG)'
  | 'Duplicates & Data Cleansing'
  | 'Business Analytics'
  | 'Interview Challenges';

export type DatabaseId =
  | 'company_hr'
  | 'ecommerce'
  | 'university'
  | 'fintech_banking'
  | 'cinema_streaming'
  | 'library_system'
  | 'saas_analytics'
  | 'logistics_supply';

export interface ColumnDef {
  name: string;
  type: string;
  isPrimary?: boolean;
  isForeign?: boolean;
  ref?: string;
  description?: string;
}

export interface TableDef {
  name: string;
  description: string;
  columns: ColumnDef[];
  sampleDataPreview: Record<string, SqlPrimitive>[];
}

export interface DatabaseSchema {
  id: DatabaseId;
  name: string;
  description: string;
  icon: string;
  tables: TableDef[];
  initSql: string;
  altInitSql?: string;
}

export interface WalkthroughStep {
  title: string;
  code: string;
  explanation: string;
}

export interface QuestionCatalogEntry {
  id: string;
  slug?: string;
  title: string;
  difficulty: Difficulty;
  topic: Topic;
  databaseId: DatabaseId;
  domain?: string;
  numericId?: number;
  orderMatters?: boolean;
  /** Output columns used to group rows with identical ORDER BY keys. */
  orderBy?: string[];
}

export interface QuestionDetail {
  id: string;
  description: string;
  requiredColumns?: string[];
  orderMatters?: boolean;
  orderBy?: string[];
  starterQuery?: string;
  solutionQuery: string;
  hint: string;
  explanation: string;
  scenario?: string;
  constraints?: string[];
  hints?: [string, string, string];
  pitfalls?: string[];
  walkthroughSteps?: WalkthroughStep[];
}

export interface Question extends QuestionCatalogEntry {
  description: string;
  requiredColumns?: string[];
  orderMatters?: boolean;
  orderBy?: string[];
  starterQuery?: string;
  solutionQuery: string;
  hint: string;
  explanation: string;
  scenario?: string;
  constraints?: string[];
  hints?: [string, string, string];
  pitfalls?: string[];
  walkthroughSteps?: WalkthroughStep[];
}

export interface ExecutionResult {
  success: boolean;
  columns: string[];
  values: SqlPrimitive[][];
  executionTimeMs: number;
  rowCount: number;
  totalRowCount?: number;
  truncated?: boolean;
  notice?: string;
  error?: string;
}

export interface ValidationResult {
  status: 'correct' | 'wrong' | 'error';
  message: string;
  executionTimeMs: number;
  userResult?: ExecutionResult;
  expectedResult?: ExecutionResult;
  datasetsPassed?: number;
  datasetsTotal?: number;
  notice?: string;
  mismatchDetails?: {
    type:
      | 'row_count'
      | 'columns'
      | 'value_mismatch'
      | 'order_mismatch'
      | 'second_dataset';
    explanation: string;
    expectedCount?: number;
    actualCount?: number;
    expectedColumns?: string[];
    actualColumns?: string[];
    missingRows?: SqlPrimitive[][];
    unexpectedRows?: SqlPrimitive[][];
    sampleDifference?: {
      rowIndex: number;
      expectedRow: SqlPrimitive[];
      actualRow?: SqlPrimitive[];
    };
  };
}

// Structured Learning Roadmap Definitions
export interface RoadmapStage {
  id: string;
  stageNumber: number;
  title: string;
  subtitle: string;
  description: string;
  topics: Topic[];
  keySkills: string[];
  benchmarkQuestionId: string;
}

// Mock SQL Interview Definitions
export interface MockInterviewProfile {
  id: string;
  title: string;
  role: string;
  level: 'Junior' | 'Mid' | 'Senior' | 'Staff';
  timeLimitMinutes: number;
  description: string;
  targetCompanyTypes: string;
  questionIds: string[];
}

export interface InterviewSessionAnswer {
  sql: string;
  passed: boolean;
  executionTimeMs?: number;
  validationResult?: ValidationResult;
}

export interface InterviewSession {
  active: boolean;
  profile: MockInterviewProfile;
  timeRemainingSeconds: number;
  totalTimeSeconds: number;
  isPaused: boolean;
  completed: boolean;
  currentIndex: number;
  answers: Record<string, InterviewSessionAnswer>;
  startedAt: number;
  finishedAt?: number;
  deadlineAt?: number;
  pausedAt?: number;
  remainingMs?: number;
}

// Speed Run / Timed Drill Definitions
export interface SpeedRunQuestionAnswer {
  questionId: string;
  sql: string;
  passed: boolean;
  attempts: number;
  timeSpentSeconds: number;
  scoreEarned: number;
  solvedAtSecondsRemaining?: number;
  validationResult?: ValidationResult;
}

export interface SpeedRunScoreEvent {
  type: 'correct' | 'wrong';
  pointsDelta: number;
  basePoints?: number;
  speedBonus?: number;
  streakBonus?: number;
  streak: number;
  message: string;
  timestamp: number;
}

export interface SpeedRunSession {
  active: boolean;
  questionIds: string[];
  currentIndex: number;
  timeRemainingSeconds: number; // 600s
  totalTimeSeconds: number; // 600s
  isPaused: boolean;
  completed: boolean;
  startedAt: number;
  finishedAt?: number;
  deadlineAt?: number;
  pausedAt?: number;
  remainingMs?: number;
  streak: number;
  maxStreak: number;
  score: number;
  answers: Record<string, SpeedRunQuestionAnswer>;
  lastScoreEvent?: SpeedRunScoreEvent | null;
}

export interface SpeedRunHighScore {
  score: number;
  solvedCount: number;
  totalQuestions: number;
  timeSpentSeconds: number;
  maxStreak: number;
  grade: 'S-Tier' | 'A-Tier' | 'B-Tier' | 'C-Tier' | 'D-Tier';
  achievedAt: string;
}

// Local Attempt Telemetry (queryforge_attempts)
export interface QuestionAttemptRecord {
  attempts: number;
  solvedAt?: string;
  bestSeconds?: number;
  totalSolveSeconds?: number;
  solveCount?: number;
  history?: Array<{ timestamp: string; passed: boolean; seconds?: number }>;
}

export type AttemptsMap = Record<string, QuestionAttemptRecord>;

// Spaced Repetition Schedule (queryforge_srs)
export type SrsIntervalDays = 1 | 3 | 7 | 21;

export interface SrsRecord {
  questionId: string;
  intervalDays: SrsIntervalDays;
  nextReviewAt: number;
  lastReviewedAt: number;
}

export type SrsScheduleMap = Record<string, SrsRecord>;

// Progress Export/Import JSON Schema
export interface QueryForgeBackupData {
  version: 1;
  exportedAt: string;
  solvedIds: string[];
  drafts: Record<string, string>;
  attempts: AttemptsMap;
  highScores: SpeedRunHighScore[];
  reviewSchedule: SrsScheduleMap;
}
