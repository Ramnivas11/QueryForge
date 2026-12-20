import React, {
  Suspense,
  useState,
  useReducer,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from 'react';
import {
  Routes,
  Route,
  Navigate,
  NavLink,
  useLocation,
  useNavigate,
  useMatch,
} from 'react-router-dom';
import {
  ListFilter,
  Code2,
  Compass,
  BarChart3,
  TerminalSquare,
  AlertTriangle,
  BookOpen,
} from 'lucide-react';
import {
  allQuestions,
  getCachedQuestion,
  getCatalogEntryById,
  loadQuestionDetail,
  preloadQuestionDetails,
} from './data/questions';
import { getDatabaseSchema } from './data/schemas';
import type { WorkspaceDatabaseLease } from './engine/sqlEngine';
import {
  preloadSqlWasm,
  scheduleIdleSqlWasmPreload,
} from './engine/wasmPreload';
import {
  AttemptsMap,
  ExecutionResult,
  InterviewSession,
  MockInterviewProfile,
  QueryForgeBackupData,
  Question,
  QuestionCatalogEntry,
  SpeedRunSession,
  SrsScheduleMap,
  TableDef,
} from './types/sql';
import { Analytics } from '@vercel/analytics/react';
import { formatSql } from './utils/sqlFormatter';
import { getQuestionBySlug, getSlug } from './utils/slug';
import { applyRouteSeo, resolveSeoForPathname } from './utils/seo';
import { safeLocalStorage as localStorage } from './utils/safeStorage';
import { useSqlEditorDraftStore } from './hooks/useSqlEditorDraft';
import {
  SPEED_RUN_TOTAL_TIME,
  generateSpeedRunQuestions,
  saveSpeedRunHighScore,
} from './utils/speedRunHelper';
import {
  INITIAL_TIMED_SESSION_CONTROLLER_STATE,
  createInterviewSession,
  createSessionCompletionTracker,
  createSpeedRunSession,
  finalizeInterviewSessionOnce,
  finalizeSpeedRunSessionOnce,
  resetSessionCompletionTrackerForId,
  selectActiveInterviewSession,
  selectActiveSpeedRunSession,
  selectCompletedInterviewSession,
  selectCompletedSpeedRunSession,
  selectIsTimedSessionLocked,
  selectPendingSessionExitPath,
  selectSessionLastValidPath,
  timedSessionControllerReducer,
} from './utils/sessionReducers';
import {
  WorkspaceMobileTab,
  WorkspaceRightTab,
  createInitialWorkspaceExecutionState,
  selectIsExecuting,
  selectIsValidating,
  workspaceExecutionReducer,
} from './state/workspaceExecutionReducer';
import {
  INITIAL_OVERLAY_STATE,
  overlayReducer,
} from './state/overlayReducer';
import {
  createInitialQuestionDetailState,
  questionDetailReducer,
  selectActiveQuestionDetail,
  selectIsQuestionDetailLoading,
} from './state/questionDetailReducer';
import {
  DRAFTS_STORAGE_KEY,
  HIGHSCORE_STORAGE_KEY,
  HISTORY_STORAGE_KEY,
  SOLVED_IDS_STORAGE_KEY,
  buildBackupPayload,
  getDueReviewQuestionIds,
  loadAttemptsMap,
  loadSrsSchedule,
  saveAttemptsMap,
  saveSrsSchedule,
  updateSrsOnAttempt,
} from './utils/srsHelper';

import { Navbar, ViewLayout, AppNavigationMode } from './components/Navbar';
import { QuestionSidebar } from './components/QuestionSidebar';
import { UpdatePrompt } from './components/UpdatePrompt';
import { RouteSkeleton } from './components/ForgeUI';
import { SmoothScrollArea, useSmoothScroll } from './components/SmoothScroll';
import {
  ArticlePageSkeleton,
  CatalogSkeleton,
  CheatsheetSkeleton,
  DashboardSkeleton,
  ModalSkeleton,
  PlaygroundSkeleton,
  RoadmapSkeleton,
  WorkspaceSkeleton,
} from './components/Skeletons';
import { ErrorBoundary } from './components/ErrorBoundary';

const LazySampleDataModal = React.lazy(() =>
  import('./components/SampleDataModal').then((m) => ({
    default: m.SampleDataModal,
  }))
);
const LazyShortcutsModal = React.lazy(() =>
  import('./components/ShortcutsModal').then((m) => ({
    default: m.ShortcutsModal,
  }))
);
const LazyMockInterviewModal = React.lazy(() =>
  import('./components/MockInterviewModal').then((m) => ({
    default: m.MockInterviewModal,
  }))
);
const LazyProblemsCatalog = React.lazy(() =>
  import('./components/ProblemsCatalog').then((m) => ({
    default: m.ProblemsCatalog,
  }))
);
const LazySpeedRunModal = React.lazy(() =>
  import('./components/SpeedRunModal').then((m) => ({
    default: m.SpeedRunModal,
  }))
);
const LazyCommandPalette = React.lazy(() =>
  import('./components/CommandPalette').then((m) => ({
    default: m.CommandPalette,
  }))
);

const LazyWorkspaceView = React.lazy(() =>
  import('./components/WorkspaceView').then((m) => ({
    default: m.WorkspaceView,
  }))
);
const LazyRoadmapView = React.lazy(() =>
  import('./components/RoadmapView').then((m) => ({
    default: m.RoadmapView,
  }))
);
const LazyProgressDashboard = React.lazy(() =>
  import('./components/ProgressDashboard').then((m) => ({
    default: m.ProgressDashboard,
  }))
);
const LazyPlaygroundView = React.lazy(() =>
  import('./components/PlaygroundView').then((m) => ({
    default: m.PlaygroundView,
  }))
);
const LazyPrivacyPolicyPage = React.lazy(() =>
  import('./components/RoutePages').then((m) => ({
    default: m.PrivacyPolicyPage,
  }))
);
const LazyTermsOfUsePage = React.lazy(() =>
  import('./components/RoutePages').then((m) => ({
    default: m.TermsOfUsePage,
  }))
);
const LazyCheatsheetView = React.lazy(() =>
  import('./components/CheatsheetView').then((m) => ({
    default: m.CheatsheetView,
  }))
);
const LazyNotFoundPage = React.lazy(() =>
  import('./components/RoutePages').then((m) => ({
    default: m.NotFoundPage,
  }))
);
const LazyDevCrashPage = React.lazy(() =>
  import('./components/RoutePages').then((m) => ({
    default: m.DevCrashPage,
  }))
);

const THEME_STORAGE_KEY = 'queryforge_theme';
const LAST_QUESTION_STORAGE_KEY = 'queryforge_last_question_id';
const EMBER_CONFETTI_COLORS = [
  '#ff5a1f',
  '#ff7a2f',
  '#d9432f',
  '#f6f0e2',
  '#ffb347',
];

function fireCelebrationConfetti(options: {
  particleCount: number;
  spread: number;
  origin: { y: number };
  colors: string[];
}): void {
  void import('canvas-confetti')
    .then((mod) => {
      const fire = typeof mod.default === 'function' ? mod.default : mod;
      if (typeof fire === 'function') {
        void (fire as (opts: typeof options) => unknown)(options);
      }
    })
    .catch(() => undefined);
}

let sqlEngineModulePromise: Promise<typeof import('./engine/sqlEngine')> | null =
  null;

function loadSqlEngine(): Promise<typeof import('./engine/sqlEngine')> {
  if (!sqlEngineModulePromise) {
    sqlEngineModulePromise = import('./engine/sqlEngine');
  }
  return sqlEngineModulePromise;
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const problemMatch = useMatch('/problems/:slug');
  const routeSlug = problemMatch?.params.slug;

  // Persistent Solved Question Tracking
  const [solvedIds, setSolvedIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(SOLVED_IDS_STORAGE_KEY);
      if (saved) return new Set(JSON.parse(saved) as string[]);
    } catch {
      // ignore
    }
    return new Set<string>();
  });

  // Track last opened question ID in localStorage for /practice redirect & non-workspace context
  const [lastOpenedQuestionId, setLastOpenedQuestionId] = useState<
    string | null
  >(() => {
    try {
      return localStorage.getItem(LAST_QUESTION_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const matchedCatalogEntry = useMemo(
    () => (routeSlug ? getQuestionBySlug(routeSlug) : undefined),
    [routeSlug]
  );

  // Fallback question for /practice redirect or when browsing /problems, /roadmap, etc.
  const fallbackCatalogEntry: QuestionCatalogEntry = useMemo(() => {
    if (lastOpenedQuestionId) {
      const found = getCatalogEntryById(lastOpenedQuestionId);
      if (found) return found;
    }
    const firstUnsolved = allQuestions.find((q) => !solvedIds.has(q.id));
    return firstUnsolved || allQuestions[0];
  }, [lastOpenedQuestionId, solvedIds]);

  // URL is the source of truth when on /problems/:slug
  const currentCatalogEntry: QuestionCatalogEntry =
    matchedCatalogEntry ?? fallbackCatalogEntry;
  const isWorkspaceRoute =
    Boolean(problemMatch) || location.pathname.startsWith('/practice');

  // Explicit lazy question detail state machine
  const [questionDetailState, dispatchQuestionDetail] = useReducer(
    questionDetailReducer,
    currentCatalogEntry.id,
    (initialId) =>
      createInitialQuestionDetailState(initialId, getCachedQuestion(initialId))
  );

  useEffect(() => {
    const targetId = currentCatalogEntry.id;
    const cached = getCachedQuestion(targetId);

    dispatchQuestionDetail({
      type: 'ACTIVATE_QUESTION',
      questionId: targetId,
      cachedQuestion: cached,
    });

    if (cached || !isWorkspaceRoute) {
      return undefined;
    }

    let isSubscribed = true;
    dispatchQuestionDetail({ type: 'START_LOAD', questionId: targetId });

    loadQuestionDetail(targetId)
      .then((fullQ) => {
        if (isSubscribed) {
          dispatchQuestionDetail({
            type: 'LOAD_SUCCESS',
            questionId: targetId,
            question: fullQ,
          });
        }
      })
      .catch((err: unknown) => {
        console.error(`Failed to load details for ${targetId}:`, err);
        if (isSubscribed) {
          dispatchQuestionDetail({
            type: 'LOAD_ERROR',
            questionId: targetId,
            error: err instanceof Error ? err.message : String(err),
          });
        }
      });

    return () => {
      isSubscribed = false;
    };
  }, [currentCatalogEntry.id, isWorkspaceRoute]);

  const loadedDetail = selectActiveQuestionDetail(
    questionDetailState,
    currentCatalogEntry.id
  );
  const isLoadingDetail = selectIsQuestionDetailLoading(
    questionDetailState,
    currentCatalogEntry.id,
    isWorkspaceRoute
  );

  // Composite current question with full details once loaded, or safe defaults
  const currentQuestion: Question = useMemo(() => {
    if (loadedDetail) return loadedDetail;
    return {
      ...currentCatalogEntry,
      description: 'Loading problem details...',
      solutionQuery: '',
      hint: '',
      explanation: '',
    };
  }, [currentCatalogEntry, loadedDetail]);

  const currentQuestionRef = useRef<Question>(currentQuestion);
  currentQuestionRef.current = currentQuestion;

  const currentQuestionIndex = useMemo(() => {
    const idx = allQuestions.findIndex((q) => q.id === currentCatalogEntry.id);
    return idx !== -1 ? idx : 0;
  }, [currentCatalogEntry.id]);

  // Preload adjacent questions (next and previous) for instant transitions when inside the workspace
  useEffect(() => {
    if (!isWorkspaceRoute) return;
    const adjacentIds: string[] = [];
    if (currentQuestionIndex > 0) {
      adjacentIds.push(allQuestions[currentQuestionIndex - 1].id);
    }
    if (currentQuestionIndex < allQuestions.length - 1) {
      adjacentIds.push(allQuestions[currentQuestionIndex + 1].id);
    }
    preloadQuestionDetails(adjacentIds);
  }, [currentQuestionIndex, isWorkspaceRoute]);

  // Persist last opened question whenever visiting a valid /problems/:slug
  useEffect(() => {
    if (matchedCatalogEntry && matchedCatalogEntry.id !== lastOpenedQuestionId) {
      setLastOpenedQuestionId(matchedCatalogEntry.id);
      try {
        localStorage.setItem(LAST_QUESTION_STORAGE_KEY, matchedCatalogEntry.id);
      } catch {
        // ignore
      }
    }
  }, [matchedCatalogEntry, lastOpenedQuestionId]);

  // Derive activeNavMode directly from the current URL pathname
  const activeNavMode: AppNavigationMode = useMemo(() => {
    const path = location.pathname;
    if (path.startsWith('/problems/') || path.startsWith('/practice')) {
      return 'practice';
    }
    if (path.startsWith('/roadmap')) return 'roadmap';
    if (path.startsWith('/cheatsheet')) return 'cheatsheet';
    if (path.startsWith('/progress')) return 'progress';
    if (path.startsWith('/playground')) return 'playground';
    return 'problems';
  }, [location.pathname]);

  // Persistent user query drafts across questions (debounced via draftStore)
  const [userQueries, setUserQueries] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem(DRAFTS_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as Record<string, string>;
    } catch {
      // ignore
    }
    return {};
  });

  // Dedicated SQL editor draft store: isolates keystroke state inside WorkspaceView,
  // debounces parent state + localStorage commits (400ms), and flushes immediately on actions.
  const draftStore = useSqlEditorDraftStore({
    currentQuestion,
    onCommitDrafts: setUserQueries,
  });

  const [activeLeftTab, setActiveLeftTab] = useState<
    'description' | 'schema' | 'visualizer'
  >('description');

  // Real local attempts & best solve time map (queryforge_attempts)
  const [attemptsMap, setAttemptsMap] = useState<AttemptsMap>(() =>
    loadAttemptsMap()
  );

  // Spaced Repetition Schedule (queryforge_srs)
  const [srsSchedule, setSrsSchedule] = useState<SrsScheduleMap>(() =>
    loadSrsSchedule()
  );

  const dueReviewQuestionIds = useMemo(
    () => getDueReviewQuestionIds(srsSchedule),
    [srsSchedule]
  );

  // Split pane ratios persisted in localStorage
  const [horizontalSplitRatio, setHorizontalSplitRatio] = useState<number>(
    () => {
      try {
        const saved = localStorage.getItem('queryforge_layout_splits');
        if (saved) {
          const parsed = JSON.parse(saved) as { horizontal?: number };
          if (typeof parsed.horizontal === 'number') return parsed.horizontal;
        }
      } catch {
        // ignore
      }
      return 0.44;
    }
  );

  const [verticalSplitRatio, setVerticalSplitRatio] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('queryforge_layout_splits');
      if (saved) {
        const parsed = JSON.parse(saved) as { vertical?: number };
        if (typeof parsed.vertical === 'number') return parsed.vertical;
      }
    } catch {
      // ignore
    }
    return 0.52;
  });

  const handleHorizontalSplitChange = useCallback((ratio: number) => {
    setHorizontalSplitRatio(ratio);
    try {
      const saved = localStorage.getItem('queryforge_layout_splits');
      const parsed = saved
        ? (JSON.parse(saved) as Record<string, number>)
        : {};
      localStorage.setItem(
        'queryforge_layout_splits',
        JSON.stringify({ ...parsed, horizontal: ratio })
      );
    } catch {
      // ignore
    }
  }, []);

  const handleVerticalSplitChange = useCallback((ratio: number) => {
    setVerticalSplitRatio(ratio);
    try {
      const saved = localStorage.getItem('queryforge_layout_splits');
      const parsed = saved
        ? (JSON.parse(saved) as Record<string, number>)
        : {};
      localStorage.setItem(
        'queryforge_layout_splits',
        JSON.stringify({ ...parsed, vertical: ratio })
      );
    } catch {
      // ignore
    }
  }, []);

  // Desktop view layout
  const [viewLayout, setViewLayout] = useState<ViewLayout>('split');

  // Unified Timed Session Controller State Machine (Interview + Speed Run + Route Abandon Confirm + Scorecard)
  const [sessionController, dispatchSession] = useReducer(
    timedSessionControllerReducer,
    INITIAL_TIMED_SESSION_CONTROLLER_STATE
  );
  const interviewSession = selectActiveInterviewSession(sessionController);
  const completedInterviewSession =
    selectCompletedInterviewSession(sessionController);
  const speedRunSession = selectActiveSpeedRunSession(sessionController);
  const completedSpeedRunSession =
    selectCompletedSpeedRunSession(sessionController);
  const isTimedSessionLocked = selectIsTimedSessionLocked(sessionController);
  const pendingSessionExitPath =
    selectPendingSessionExitPath(sessionController);
  const sessionLastValidPath = selectSessionLastValidPath(sessionController);

  const [autoAdvanceOnSolve, setAutoAdvanceOnSolve] = useState(true);
  const questionStartTimeRef = useRef<number>(Date.now());
  const interviewSessionRef = useRef<InterviewSession | null>(null);
  interviewSessionRef.current = interviewSession;
  const speedRunSessionRef = useRef<SpeedRunSession | null>(null);
  speedRunSessionRef.current = speedRunSession;
  const interviewCompletionTrackerRef = useRef(
    createSessionCompletionTracker()
  );
  const speedRunCompletionTrackerRef = useRef(
    createSessionCompletionTracker()
  );
  const lastAutoAdvancedTimestampRef = useRef<number | null>(null);

  // Explicit Workspace Query Execution & Validation State Machine
  const [executionState, dispatchExecution] = useReducer(
    workspaceExecutionReducer,
    currentQuestion.id,
    createInitialWorkspaceExecutionState
  );
  const nextExecutionSeqRef = useRef(0);

  const isExecuting = selectIsExecuting(executionState);
  const isValidating = selectIsValidating(executionState);
  const {
    queryResult,
    expectedResult,
    validationResult,
    planResult,
    showSolvedStamp,
    activeRightTab,
    mobileTab,
  } = executionState;

  const setActiveRightTab = useCallback((tab: WorkspaceRightTab) => {
    dispatchExecution({ type: 'SET_RIGHT_TAB', tab });
  }, []);
  const setMobileTab = useCallback((tab: WorkspaceMobileTab) => {
    dispatchExecution({ type: 'SET_MOBILE_TAB', tab });
  }, []);
  const setShowSolvedStamp = useCallback((show: boolean) => {
    dispatchExecution({ type: 'SET_SHOW_SOLVED_STAMP', show });
  }, []);

  // Persisted theme choice in localStorage
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light') return false;
      if (saved === 'dark') return true;
    } catch {
      // ignore
    }
    return true;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  // Global Overlay Exclusivity State Machine (sidebar, shortcuts, palette, sample table, setup modals)
  const [overlayState, dispatchOverlay] = useReducer(
    overlayReducer,
    INITIAL_OVERLAY_STATE
  );
  const isSidebarOpen = overlayState.kind === 'sidebar';
  const isShortcutsOpen = overlayState.kind === 'shortcuts';
  const isCommandPaletteOpen = overlayState.kind === 'command_palette';
  const previewTable: TableDef | null =
    overlayState.kind === 'sample_data' ? overlayState.table : null;
  const isInterviewModalOpen = overlayState.kind === 'interview_setup';
  const isSpeedRunModalOpen = overlayState.kind === 'speed_run_setup';

  const [copiedQuery, setCopiedQuery] = useState(false);
  const [dbResetToast, setDbResetToast] = useState(false);

  // Legacy #pg= hash redirect to /playground while preserving the compressed payload
  useEffect(() => {
    if (
      window.location.hash.startsWith('#pg=') &&
      location.pathname !== '/playground'
    ) {
      navigate(`/playground${window.location.hash}`, { replace: true });
    }
  }, [navigate, location.pathname]);

  // Scroll restoration and route SEO metadata (title, description, canonical, robots, JSON-LD)
  const mainContainerRef = useRef<HTMLDivElement>(null);
  const { scrollAllToTop } = useSmoothScroll();
  useEffect(() => {
    window.scrollTo(0, 0);
    scrollAllToTop(true);
    if (mainContainerRef.current) {
      const scrollables = mainContainerRef.current.querySelectorAll(
        '[data-route-scroll]'
      );
      scrollables.forEach((el) => {
        el.scrollTop = 0;
      });
    }

    applyRouteSeo(resolveSeoForPathname(location.pathname));
  }, [location.pathname, scrollAllToTop]);

  // Timed session navigation protection: beforeunload + in-app route guard
  useEffect(() => {
    if (!isTimedSessionLocked) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isTimedSessionLocked]);

  const allowedSessionPaths = useMemo(() => {
    const ids = speedRunSession?.active
      ? speedRunSession.questionIds
      : interviewSession?.active
      ? interviewSession.profile.questionIds
      : [];
    const set = new Set<string>();
    ids.forEach((id) => {
      const q = getCatalogEntryById(id);
      if (q) set.add(`/problems/${getSlug(q)}`);
    });
    return set;
  }, [
    speedRunSession?.active,
    speedRunSession?.questionIds,
    interviewSession?.active,
    interviewSession?.profile.questionIds,
  ]);

  useEffect(() => {
    if (!isTimedSessionLocked) {
      return;
    }

    if (allowedSessionPaths.has(location.pathname)) {
      if (sessionLastValidPath !== location.pathname) {
        dispatchSession({
          type: 'UPDATE_LAST_VALID_PATH',
          path: location.pathname,
        });
      }
      return;
    }

    // User manually navigated outside the active session's question routes
    if (sessionLastValidPath && location.pathname !== sessionLastValidPath) {
      dispatchSession({
        type: 'REQUEST_ABANDON',
        pendingExitPath: location.pathname,
      });
      navigate(sessionLastValidPath, { replace: true });
    }
  }, [
    isTimedSessionLocked,
    allowedSessionPaths,
    sessionLastValidPath,
    location.pathname,
    navigate,
  ]);

  const handleConfirmAbandonSession = () => {
    const targetPath = pendingSessionExitPath || '/problems';
    dispatchSession({ type: 'CONFIRM_ABANDON' });
    navigate(targetPath);
  };

  // Reusable interactive SQLite workspace lease for the current question with race counter
  const dbRef = useRef<WorkspaceDatabaseLease | null>(null);
  const dbQuestionIdRef = useRef<string | null>(null);
  const dbInitRequestCounterRef = useRef(0);
  const dbInitPromiseRef = useRef<Promise<WorkspaceDatabaseLease | null> | null>(
    null
  );

  const initDatabase = useCallback(async (): Promise<WorkspaceDatabaseLease | null> => {
    const requestId = ++dbInitRequestCounterRef.current;
    const targetQuestion = currentQuestionRef.current;
    const targetQuestionId = targetQuestion.id;
    const targetDatabaseId = targetQuestion.databaseId;

    if (dbRef.current) {
      try {
        dbRef.current.close();
      } catch {
        // ignore
      }
      dbRef.current = null;
      dbQuestionIdRef.current = null;
    }

    let promise: Promise<WorkspaceDatabaseLease | null> | null = null;
    promise = (async (): Promise<WorkspaceDatabaseLease | null> => {
      try {
        const { acquireWorkspaceDatabase } = await loadSqlEngine();
        const db = await acquireWorkspaceDatabase(targetDatabaseId);
        if (
          requestId !== dbInitRequestCounterRef.current ||
          currentQuestionRef.current.id !== targetQuestionId
        ) {
          db.close();
          return null;
        }
        dbRef.current = db;
        dbQuestionIdRef.current = targetQuestionId;
        return db;
      } catch (err) {
        if (requestId === dbInitRequestCounterRef.current) {
          console.error('Failed to init SQLite DB:', err);
        }
        return null;
      } finally {
        if (dbInitPromiseRef.current === promise) {
          dbInitPromiseRef.current = null;
        }
      }
    })();

    dbInitPromiseRef.current = promise;
    return promise;
  }, []);

  const ensureActiveWorkspaceDb = useCallback(async (): Promise<WorkspaceDatabaseLease | null> => {
    const targetQuestion = currentQuestionRef.current;
    if (
      dbRef.current &&
      dbRef.current.isCurrent() &&
      dbQuestionIdRef.current === targetQuestion.id &&
      dbRef.current.databaseId === targetQuestion.databaseId
    ) {
      return dbRef.current;
    }
    if (dbInitPromiseRef.current) {
      const pendingDb = await dbInitPromiseRef.current;
      if (
        pendingDb &&
        pendingDb.isCurrent() &&
        dbQuestionIdRef.current === currentQuestionRef.current.id &&
        pendingDb.databaseId === currentQuestionRef.current.databaseId
      ) {
        return pendingDb;
      }
    }
    return initDatabase();
  }, [initDatabase]);

  useEffect(() => {
    return () => {
      dbInitRequestCounterRef.current++;
      if (dbRef.current) {
        dbRef.current.close();
        dbRef.current = null;
        dbQuestionIdRef.current = null;
      }
      if (sqlEngineModulePromise) {
        void sqlEngineModulePromise
          .then((eng) => {
            eng.closeSharedWorkspaceWorker();
            eng.closeSharedValidationWorker();
          })
          .catch(() => undefined);
      }
    };
  }, []);

  // Undo support for query reset
  const [undoResetDraft, setUndoResetDraft] = useState<{
    questionId: string;
    previousSql: string;
  } | null>(null);
  const undoResetTimerRef = useRef<number | null>(null);

  // Route-aware WASM preloading: immediate on workspace/sandbox routes, idle-scheduled on catalog/info routes
  useEffect(() => {
    if (
      isWorkspaceRoute ||
      activeNavMode === 'playground' ||
      isTimedSessionLocked
    ) {
      preloadSqlWasm();
      void loadSqlEngine();
      return undefined;
    }
    return scheduleIdleSqlWasmPreload(1500);
  }, [isWorkspaceRoute, activeNavMode, isTimedSessionLocked]);

  useEffect(() => {
    questionStartTimeRef.current = Date.now();
    const requestSeq = ++nextExecutionSeqRef.current;
    dispatchExecution({
      type: 'SWITCH_QUESTION',
      questionId: currentQuestion.id,
      requestSeq,
    });
    if (isWorkspaceRoute || isTimedSessionLocked) {
      void initDatabase();
    }
  }, [
    currentQuestion.id,
    currentQuestion.databaseId,
    initDatabase,
    isWorkspaceRoute,
    isTimedSessionLocked,
  ]);

  // Navigate to a question's canonical /problems/:slug URL
  const navigateToQuestion = useCallback(
    (q: Pick<QuestionCatalogEntry, 'id' | 'title'> & { slug?: string }) => {
      const slug = getSlug(q);
      navigate(`/problems/${slug}`);
    },
    [navigate]
  );

  const handleSelectQuestionById = useCallback(
    (id: string) => {
      const found = getCatalogEntryById(id);
      if (found) {
        navigateToQuestion(found);
      }
    },
    [navigateToQuestion]
  );

  const completeActiveInterview = useCallback(
    (sessionToComplete: InterviewSession | null, now: number = Date.now()) => {
      if (!sessionToComplete) return;
      const outcome = finalizeInterviewSessionOnce(
        sessionToComplete,
        interviewCompletionTrackerRef.current,
        now
      );
      if (!outcome || outcome.alreadyHandled) {
        return;
      }
      dispatchSession({
        type: 'COMPLETE_INTERVIEW',
        completedSession: outcome.completedSession,
      });
    },
    []
  );

  const completeActiveSpeedRun = useCallback(
    (
      sessionToComplete: SpeedRunSession | null,
      options?: {
        now?: number;
        triggerConfetti?: boolean;
        particleCount?: number;
        spread?: number;
        originY?: number;
      }
    ) => {
      if (!sessionToComplete) return;
      const outcome = finalizeSpeedRunSessionOnce(
        sessionToComplete,
        speedRunCompletionTrackerRef.current,
        {
          now: options?.now,
          triggerConfetti: options?.triggerConfetti,
          saveScore: saveSpeedRunHighScore,
          onConfetti: () => {
            fireCelebrationConfetti({
              particleCount: options?.particleCount ?? 70,
              spread: options?.spread ?? 80,
              origin: { y: options?.originY ?? 0.6 },
              colors: EMBER_CONFETTI_COLORS,
            });
          },
        }
      );
      if (!outcome || outcome.alreadyHandled) {
        return;
      }
      dispatchSession({
        type: 'COMPLETE_SPEED_RUN',
        completedSession: outcome.completedSession,
      });
    },
    []
  );

  // Mock Interview Timestamp-Based Timer Tick (does not depend on timeRemainingSeconds)
  const isInterviewRunning = Boolean(
    interviewSession?.active &&
      !interviewSession.isPaused &&
      !interviewSession.completed
  );
  const interviewStartedAt = interviewSession?.startedAt ?? null;

  useEffect(() => {
    if (!isInterviewRunning || interviewStartedAt === null) {
      return;
    }

    const syncInterviewClock = () => {
      dispatchSession({ type: 'TICK_TIMER', now: Date.now() });
    };

    syncInterviewClock();
    const interval = setInterval(syncInterviewClock, 250);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncInterviewClock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', syncInterviewClock);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', syncInterviewClock);
    };
  }, [isInterviewRunning, interviewStartedAt]);

  // Handle Mock Interview Timer Expiry once in a dedicated useEffect
  useEffect(() => {
    if (
      interviewSession?.active &&
      !interviewSession.completed &&
      interviewSession.timeRemainingSeconds <= 0
    ) {
      completeActiveInterview(interviewSession, Date.now());
    }
  }, [interviewSession, completeActiveInterview]);

  // Speed Run Timestamp-Based Timer Tick (does not depend on timeRemainingSeconds)
  const isSpeedRunRunning = Boolean(
    speedRunSession?.active &&
      !speedRunSession.isPaused &&
      !speedRunSession.completed
  );
  const speedRunStartedAt = speedRunSession?.startedAt ?? null;

  useEffect(() => {
    if (!isSpeedRunRunning || speedRunStartedAt === null) {
      return;
    }

    const syncSpeedRunClock = () => {
      dispatchSession({ type: 'TICK_TIMER', now: Date.now() });
    };

    syncSpeedRunClock();
    const interval = setInterval(syncSpeedRunClock, 250);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncSpeedRunClock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', syncSpeedRunClock);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', syncSpeedRunClock);
    };
  }, [isSpeedRunRunning, speedRunStartedAt]);

  // Handle Speed Run Timer Expiry (timeRemainingSeconds <= 0) once in a dedicated useEffect
  useEffect(() => {
    if (
      speedRunSession?.active &&
      !speedRunSession.completed &&
      speedRunSession.timeRemainingSeconds <= 0
    ) {
      completeActiveSpeedRun(speedRunSession, {
        now: Date.now(),
        triggerConfetti: true,
        particleCount: 70,
        spread: 80,
        originY: 0.6,
      });
    }
  }, [speedRunSession, completeActiveSpeedRun]);

  // Handle Speed Run all-solved completion or auto-advance without cancelling on timer ticks
  const lastSpeedRunCorrectEventTimestamp =
    speedRunSession?.lastScoreEvent?.type === 'correct'
      ? speedRunSession.lastScoreEvent.timestamp
      : null;

  useEffect(() => {
    const currentSession = speedRunSessionRef.current;
    if (
      !currentSession ||
      !currentSession.active ||
      currentSession.completed ||
      lastSpeedRunCorrectEventTimestamp === null
    ) {
      return;
    }

    if (
      lastAutoAdvancedTimestampRef.current === lastSpeedRunCorrectEventTimestamp
    ) {
      return;
    }

    const allSolved = currentSession.questionIds.every(
      (id) => currentSession.answers[id]?.passed
    );

    if (allSolved) {
      const targetStartedAt = currentSession.startedAt;
      const timer = setTimeout(() => {
        lastAutoAdvancedTimestampRef.current =
          lastSpeedRunCorrectEventTimestamp;
        const latest = speedRunSessionRef.current;
        if (
          !latest ||
          !latest.active ||
          latest.completed ||
          latest.startedAt !== targetStartedAt
        ) {
          return;
        }
        completeActiveSpeedRun(latest, {
          now: Date.now(),
          triggerConfetti: true,
          particleCount: 120,
          spread: 100,
          originY: 0.5,
        });
      }, 900);
      return () => clearTimeout(timer);
    }

    if (autoAdvanceOnSolve) {
      const nextUnsolvedIdx = currentSession.questionIds.findIndex(
        (id) => !currentSession.answers[id]?.passed
      );
      if (nextUnsolvedIdx !== -1) {
        const nextQId = currentSession.questionIds[nextUnsolvedIdx];
        const targetStartedAt = currentSession.startedAt;
        const timer = setTimeout(() => {
          lastAutoAdvancedTimestampRef.current =
            lastSpeedRunCorrectEventTimestamp;
          const latest = speedRunSessionRef.current;
          if (
            latest &&
            latest.active &&
            !latest.completed &&
            latest.startedAt === targetStartedAt
          ) {
            dispatchSession({
              type: 'SELECT_QUESTION_INDEX',
              index: nextUnsolvedIdx,
            });
          }
          handleSelectQuestionById(nextQId);
        }, 900);
        return () => clearTimeout(timer);
      }
    }
    return undefined;
  }, [
    speedRunSession?.active,
    speedRunSession?.completed,
    speedRunSession?.startedAt,
    lastSpeedRunCorrectEventTimestamp,
    autoAdvanceOnSolve,
    completeActiveSpeedRun,
    handleSelectQuestionById,
  ]);

  // Execute user query on in-memory worker DB (always flushes and reads latest synchronous SQL)
  const handleRunQuery = useCallback(async () => {
    draftStore.flush();
    const sqlToRun = draftStore.getSql();
    const targetQuestionId = currentQuestionRef.current.id;
    const requestSeq = ++nextExecutionSeqRef.current;

    dispatchExecution({
      type: 'BEGIN_RUN_QUERY',
      questionId: targetQuestionId,
      requestSeq,
    });

    try {
      const [activeDb, { executeQueryOnDb }] = await Promise.all([
        ensureActiveWorkspaceDb(),
        loadSqlEngine(),
      ]);
      if (!activeDb || currentQuestionRef.current.id !== targetQuestionId) {
        dispatchExecution({
          type: 'ABORT_INFLIGHT',
          questionId: targetQuestionId,
          requestSeq,
        });
        return;
      }
      const res = await executeQueryOnDb(activeDb, sqlToRun);
      if (
        currentQuestionRef.current.id !== targetQuestionId ||
        !activeDb.isCurrent()
      ) {
        dispatchExecution({
          type: 'ABORT_INFLIGHT',
          questionId: targetQuestionId,
          requestSeq,
        });
        return;
      }
      dispatchExecution({
        type: 'RESOLVE_RUN_QUERY',
        questionId: targetQuestionId,
        requestSeq,
        result: res,
      });
    } catch (err: unknown) {
      dispatchExecution({
        type: 'FAIL_RUN_QUERY',
        questionId: targetQuestionId,
        requestSeq,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }, [draftStore, ensureActiveWorkspaceDb]);

  // Run SQLite EXPLAIN QUERY PLAN on active worker DB
  const handleExplainQuery = useCallback(async () => {
    draftStore.flush();
    const sqlToExplain = draftStore.getSql();
    const targetQuestionId = currentQuestionRef.current.id;
    const requestSeq = ++nextExecutionSeqRef.current;

    dispatchExecution({
      type: 'BEGIN_EXPLAIN_PLAN',
      questionId: targetQuestionId,
      requestSeq,
    });

    try {
      const [activeDb, { executeQueryOnDb }] = await Promise.all([
        ensureActiveWorkspaceDb(),
        loadSqlEngine(),
      ]);
      if (!activeDb || currentQuestionRef.current.id !== targetQuestionId) {
        dispatchExecution({
          type: 'ABORT_INFLIGHT',
          questionId: targetQuestionId,
          requestSeq,
        });
        return;
      }
      const cleanQuery = sqlToExplain.trim().replace(/;+$/, '');
      const explainSql = `EXPLAIN QUERY PLAN ${cleanQuery};`;
      const res = await executeQueryOnDb(activeDb, explainSql);
      if (
        currentQuestionRef.current.id !== targetQuestionId ||
        !activeDb.isCurrent()
      ) {
        dispatchExecution({
          type: 'ABORT_INFLIGHT',
          questionId: targetQuestionId,
          requestSeq,
        });
        return;
      }
      dispatchExecution({
        type: 'RESOLVE_EXPLAIN_PLAN',
        questionId: targetQuestionId,
        requestSeq,
        result: res,
      });
    } catch (err: unknown) {
      dispatchExecution({
        type: 'FAIL_EXPLAIN_PLAN',
        questionId: targetQuestionId,
        requestSeq,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }, [draftStore, ensureActiveWorkspaceDb]);

  // Execute a stage query asynchronously for the Visual Query Pipeline Debugger
  const handleExecuteStageSql = useCallback(
    async (stageSql: string): Promise<ExecutionResult> => {
      const [activeDb, { executeQueryOnDb }] = await Promise.all([
        ensureActiveWorkspaceDb(),
        loadSqlEngine(),
      ]);
      if (!activeDb || !activeDb.isCurrent()) {
        return {
          success: false,
          columns: [],
          values: [],
          executionTimeMs: 0,
          rowCount: 0,
          error: 'Database instance initializing...',
        };
      }
      return executeQueryOnDb(activeDb, stageSql);
    },
    [ensureActiveWorkspaceDb]
  );

  // Open Pipeline Debugger directly
  const handleDebugPipeline = useCallback(async () => {
    draftStore.flush();
    await ensureActiveWorkspaceDb();
    dispatchExecution({ type: 'OPEN_PIPELINE_DEBUGGER' });
  }, [draftStore, ensureActiveWorkspaceDb]);

  // Check answer against clean isolated instance (primary + hidden altInitSql dataset)
  const handleCheckAnswer = useCallback(async () => {
    draftStore.flush();
    const submittedSql = draftStore.getSql();
    let targetQuestion = currentQuestionRef.current;
    const targetQuestionId = targetQuestion.id;
    const requestSeq = ++nextExecutionSeqRef.current;

    dispatchExecution({
      type: 'BEGIN_VALIDATION',
      questionId: targetQuestionId,
      requestSeq,
    });

    if (!targetQuestion.solutionQuery) {
      try {
        targetQuestion = await loadQuestionDetail(targetQuestion.id);
      } catch (e) {
        console.error('Failed to load solution for validation:', e);
      }
    }
    const elapsedSeconds = Math.max(
      1,
      Math.round((Date.now() - questionStartTimeRef.current) / 1000)
    );

    try {
      const { validateUserAnswer } = await loadSqlEngine();
      const valRes = await validateUserAnswer(targetQuestion, submittedSql);
      const isStillOnTargetQuestion =
        currentQuestionRef.current.id === targetQuestionId;

      dispatchExecution({
        type: 'RESOLVE_VALIDATION',
        questionId: targetQuestionId,
        requestSeq,
        validationResult: valRes,
      });

      const isPass = valRes.status === 'correct';
      const nowIso = new Date().toISOString();
      const nowMs = Date.now();
      if (isStillOnTargetQuestion) {
        questionStartTimeRef.current = nowMs;
      }

      // Record local attempt telemetry (queryforge_attempts)
      setAttemptsMap((prev) => {
        const existing = prev[targetQuestion.id];
        const prevAttempts = existing?.attempts ?? 0;
        const prevSolveCount = existing?.solveCount ?? 0;
        const prevTotalSeconds = existing?.totalSolveSeconds ?? 0;
        const bestSeconds = isPass
          ? existing?.bestSeconds !== undefined
            ? Math.min(existing.bestSeconds, elapsedSeconds)
            : elapsedSeconds
          : existing?.bestSeconds;

        const prevHistory = existing?.history ?? [];
        const updatedRecord = {
          attempts: prevAttempts + 1,
          solvedAt: isPass ? nowIso : existing?.solvedAt,
          bestSeconds,
          totalSolveSeconds: isPass
            ? prevTotalSeconds + elapsedSeconds
            : prevTotalSeconds,
          solveCount: isPass ? prevSolveCount + 1 : prevSolveCount,
          history: [
            ...prevHistory.slice(-49),
            { timestamp: nowIso, passed: isPass, seconds: elapsedSeconds },
          ],
        };

        const nextMap: AttemptsMap = {
          ...prev,
          [targetQuestion.id]: updatedRecord,
        };
        saveAttemptsMap(nextMap);
        return nextMap;
      });

      // Update Spaced Repetition schedule (queryforge_srs)
      setSrsSchedule((prev) => {
        const nextSrs = updateSrsOnAttempt(
          prev,
          targetQuestion.id,
          isPass,
          nowMs
        );
        saveSrsSchedule(nextSrs);
        return nextSrs;
      });

      if (isPass) {
        setSolvedIds((prev) => {
          const next = new Set(prev);
          next.add(targetQuestion.id);
          try {
            localStorage.setItem(
              SOLVED_IDS_STORAGE_KEY,
              JSON.stringify(Array.from(next))
            );
          } catch {
            // ignore
          }
          return next;
        });
      }

      // Route session answer recording through unified TimedSessionController
      dispatchSession({
        type: 'RECORD_INTERVIEW_ANSWER',
        action: {
          questionId: targetQuestion.id,
          sql: submittedSql,
          passed: isPass,
          executionTimeMs: valRes.executionTimeMs,
          validationResult: valRes,
          now: nowMs,
        },
      });

      dispatchSession({
        type: 'RECORD_SPEED_RUN_ANSWER',
        action: {
          questionId: targetQuestion.id,
          sql: submittedSql,
          passed: isPass,
          timeSpentSeconds: elapsedSeconds,
          now: nowMs,
          validationResult: valRes,
        },
      });

      if (isPass && isStillOnTargetQuestion) {
        fireCelebrationConfetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.6 },
          colors: EMBER_CONFETTI_COLORS,
        });
      }
    } catch (err: unknown) {
      dispatchExecution({
        type: 'FAIL_VALIDATION',
        questionId: targetQuestionId,
        requestSeq,
        error:
          err instanceof Error
            ? err.message
            : 'Validation error encountered',
      });
    }
  }, [draftStore]);

  const expectedResultRef = useRef<ExecutionResult | null>(expectedResult);
  expectedResultRef.current = expectedResult;

  // Preview Expected output on demand without revealing code
  const handlePreviewExpected = useCallback(async () => {
    if (expectedResultRef.current) {
      dispatchExecution({ type: 'SET_RIGHT_TAB', tab: 'expected' });
      return;
    }

    const targetQuestionId = currentQuestionRef.current.id;
    const requestSeq = ++nextExecutionSeqRef.current;
    dispatchExecution({
      type: 'BEGIN_PREVIEW_EXPECTED',
      questionId: targetQuestionId,
      requestSeq,
    });

    try {
      let targetQuestion = currentQuestionRef.current;
      if (!targetQuestion.solutionQuery) {
        targetQuestion = await loadQuestionDetail(targetQuestion.id);
      }
      const { previewExpectedOutput } = await loadSqlEngine();
      const res = await previewExpectedOutput(targetQuestion);
      dispatchExecution({
        type: 'RESOLVE_PREVIEW_EXPECTED',
        questionId: targetQuestionId,
        requestSeq,
        result: res,
      });
    } catch (err) {
      console.error('Error running expected solution:', err);
      dispatchExecution({
        type: 'FAIL_PREVIEW_EXPECTED',
        questionId: targetQuestionId,
        requestSeq,
      });
    }
  }, []);

  // Reset in-memory database to original seed state
  const handleResetDatabase = useCallback(async () => {
    const targetQuestionId = currentQuestionRef.current.id;
    const targetDbId = currentQuestionRef.current.databaseId;
    try {
      if (
        dbRef.current &&
        dbRef.current.isCurrent() &&
        dbQuestionIdRef.current === targetQuestionId &&
        dbRef.current.databaseId === targetDbId
      ) {
        await dbRef.current.reset();
      } else {
        await initDatabase();
      }
      if (currentQuestionRef.current.id !== targetQuestionId) {
        return;
      }
      dispatchExecution({
        type: 'RESET_DB_SUCCESS',
        questionId: targetQuestionId,
      });
      setDbResetToast(true);
      setTimeout(() => setDbResetToast(false), 2000);
    } catch (err: unknown) {
      if (currentQuestionRef.current.id !== targetQuestionId) {
        return;
      }
      setDbResetToast(false);
      dispatchExecution({
        type: 'RESET_DB_ERROR',
        questionId: targetQuestionId,
        error:
          err instanceof Error
            ? err.message
            : 'Failed to reset database.',
      });
    }
  }, [initDatabase]);

  // Copy query to clipboard
  const handleCopyQuery = useCallback(() => {
    draftStore.flush();
    navigator.clipboard.writeText(draftStore.getSql());
    setCopiedQuery(true);
    setTimeout(() => setCopiedQuery(false), 1500);
  }, [draftStore]);

  // Reset current question query back to safe starter scaffold with Undo toast support
  const handleResetQuery = useCallback(() => {
    const q = currentQuestionRef.current;
    const { previousSql, didChange } = draftStore.resetCurrentSql(q);

    if (didChange) {
      if (undoResetTimerRef.current) {
        window.clearTimeout(undoResetTimerRef.current);
      }
      setUndoResetDraft({ questionId: q.id, previousSql });
      undoResetTimerRef.current = window.setTimeout(() => {
        setUndoResetDraft(null);
        undoResetTimerRef.current = null;
      }, 5000);
    }
  }, [draftStore]);

  // Restore previous query if user clicks Undo
  const handleUndoReset = useCallback(() => {
    if (!undoResetDraft) return;
    const { questionId, previousSql } = undoResetDraft;
    if (undoResetTimerRef.current) {
      window.clearTimeout(undoResetTimerRef.current);
      undoResetTimerRef.current = null;
    }
    setUndoResetDraft(null);
    draftStore.setDraftImmediate(previousSql, questionId);
  }, [undoResetDraft, draftStore]);

  // Beautify SQL
  const handleFormatSql = useCallback(() => {
    draftStore.formatCurrentSql(formatSql);
  }, [draftStore]);

  // Load solution directly into editor
  const handleLoadSolution = useCallback(
    (sql: string) => {
      draftStore.setDraftImmediate(sql);
      setViewLayout((prev) => (prev === 'problem' ? 'split' : prev));
      setMobileTab('editor');
    },
    [draftStore, setMobileTab]
  );

  // Insert SQL snippet from schema explorer or command palette
  const handleInsertSqlSnippet = useCallback(
    (snippet: string) => {
      draftStore.insertSnippet(snippet);
      setViewLayout((prev) => (prev === 'problem' ? 'split' : prev));
      setMobileTab('editor');
    },
    [draftStore, setMobileTab]
  );

  // Navigation handlers (URL is the source of truth)
  const handlePrevQuestion = useCallback(() => {
    if (currentQuestionIndex > 0) {
      const prevQ = allQuestions[currentQuestionIndex - 1];
      if (prevQ) navigateToQuestion(prevQ);
    }
  }, [currentQuestionIndex, navigateToQuestion]);

  const handleNextQuestion = useCallback(() => {
    if (currentQuestionIndex < allQuestions.length - 1) {
      const nextQ = allQuestions[currentQuestionIndex + 1];
      if (nextQ) navigateToQuestion(nextQ);
    }
  }, [currentQuestionIndex, navigateToQuestion]);

  const handleRandomQuestion = useCallback(() => {
    const randomIndex = Math.floor(Math.random() * allQuestions.length);
    const randomQ = allQuestions[randomIndex];
    if (randomQ) navigateToQuestion(randomQ);
  }, [navigateToQuestion]);

  const handleSelectQuestion = useCallback(
    (q: QuestionCatalogEntry | Question) => {
      navigateToQuestion(q);
    },
    [navigateToQuestion]
  );

  const handleSelectNavMode = useCallback(
    (mode: AppNavigationMode) => {
      if (mode === 'problems') {
        navigate('/problems');
      } else if (mode === 'practice') {
        navigate(`/problems/${getSlug(currentQuestion)}`);
      } else if (mode === 'roadmap') {
        navigate('/roadmap');
      } else if (mode === 'cheatsheet') {
        navigate('/cheatsheet');
      } else if (mode === 'progress') {
        navigate('/progress');
      } else if (mode === 'playground') {
        navigate('/playground');
      }
    },
    [navigate, currentQuestion]
  );

  // Open the next due Spaced Repetition question
  const dueReviewQuestionIdsRef = useRef(dueReviewQuestionIds);
  dueReviewQuestionIdsRef.current = dueReviewQuestionIds;
  const handleReviewNextDue = useCallback(() => {
    if (dueReviewQuestionIdsRef.current.length === 0) return;
    handleSelectQuestionById(dueReviewQuestionIdsRef.current[0]);
  }, [handleSelectQuestionById]);

  const backupStateRef = useRef({
    solvedIds,
    userQueries,
    attemptsMap,
    srsSchedule,
  });
  backupStateRef.current = {
    solvedIds,
    userQueries,
    attemptsMap,
    srsSchedule,
  };

  // Export Progress JSON Backup (flushes any pending draft first)
  const handleExportBackup = useCallback(() => {
    draftStore.flush();
    const {
      solvedIds: currSolved,
      attemptsMap: currAttempts,
      srsSchedule: currSrs,
    } = backupStateRef.current;
    const payload = buildBackupPayload({
      solvedIds: currSolved,
      drafts: draftStore.getAllDrafts(),
      attempts: currAttempts,
      reviewSchedule: currSrs,
    });
    const jsonString = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `queryforge_backup_${new Date().toISOString().slice(0, 10)}.json`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [draftStore]);

  // Import Progress JSON Backup
  const handleImportBackup = useCallback(
    (data: QueryForgeBackupData) => {
      const nextSolved = new Set(data.solvedIds);
      setSolvedIds(nextSolved);
      setUserQueries(data.drafts);
      setAttemptsMap(data.attempts);
      setSrsSchedule(data.reviewSchedule);
      draftStore.replaceAllDrafts(data.drafts, currentQuestionRef.current);

      try {
        localStorage.setItem(
          SOLVED_IDS_STORAGE_KEY,
          JSON.stringify(data.solvedIds)
        );
        localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(data.drafts));
        saveAttemptsMap(data.attempts);
        saveSrsSchedule(data.reviewSchedule);
        if (data.highScores.length > 0) {
          localStorage.setItem(
            HISTORY_STORAGE_KEY,
            JSON.stringify(data.highScores)
          );
          const best = [...data.highScores].sort((a, b) => b.score - a.score)[0];
          if (best) {
            localStorage.setItem(HIGHSCORE_STORAGE_KEY, JSON.stringify(best));
          }
        }
      } catch {
        // ignore storage errors
      }
    },
    [draftStore]
  );

  // Toggle problem drawer / sidebar via exclusive overlay reducer
  const handleToggleSidebar = useCallback(() => {
    if (activeNavMode !== 'practice') {
      navigate(`/problems/${getSlug(currentQuestion)}`);
      dispatchOverlay({ type: 'OPEN_SIDEBAR' });
    } else {
      dispatchOverlay({ type: 'TOGGLE_SIDEBAR' });
    }
  }, [activeNavMode, navigate, currentQuestion]);

  const handleCloseSidebar = useCallback(
    () => dispatchOverlay({ type: 'CLOSE_IF_KIND', kind: 'sidebar' }),
    []
  );
  const handleOpenSidebar = useCallback(
    () => dispatchOverlay({ type: 'OPEN_SIDEBAR' }),
    []
  );
  const handleOpenShortcuts = useCallback(
    () => dispatchOverlay({ type: 'OPEN_SHORTCUTS' }),
    []
  );
  const handleOpenCommandPalette = useCallback(
    () => dispatchOverlay({ type: 'OPEN_COMMAND_PALETTE' }),
    []
  );
  const handleToggleTheme = useCallback(
    () => setIsDark((prev) => !prev),
    []
  );
  const handleOpenInterviewModal = useCallback(
    () => dispatchOverlay({ type: 'OPEN_INTERVIEW_SETUP' }),
    []
  );
  const handleOpenSpeedRunModal = useCallback(
    () => dispatchOverlay({ type: 'OPEN_SPEED_RUN_SETUP' }),
    []
  );
  const handleSetPreviewTable = useCallback((tbl: TableDef | null) => {
    if (tbl) {
      dispatchOverlay({ type: 'OPEN_SAMPLE_DATA', table: tbl });
    } else {
      dispatchOverlay({ type: 'CLOSE_IF_KIND', kind: 'sample_data' });
    }
  }, []);
  const handleSelectQuestionIndexFromCatalog = useCallback(
    (idx: number) => {
      const q = allQuestions[idx];
      if (q) handleSelectQuestion(q);
    },
    [handleSelectQuestion]
  );

  // Mock Interview Handlers
  const handleStartInterview = useCallback(
    (profile: MockInterviewProfile) => {
      const nextSession = createInterviewSession(profile);
      resetSessionCompletionTrackerForId(
        interviewCompletionTrackerRef.current,
        nextSession.startedAt
      );
      const firstQId = profile.questionIds[0];
      const firstQ = getCatalogEntryById(firstQId);
      const firstPath = firstQ ? `/problems/${getSlug(firstQ)}` : null;

      dispatchOverlay({ type: 'CLOSE_ALL' });
      dispatchSession({
        type: 'START_INTERVIEW',
        session: nextSession,
        firstPath,
      });

      handleSelectQuestionById(firstQId);
    },
    [handleSelectQuestionById]
  );

  const handleSelectInterviewQuestionIndex = useCallback(
    (idx: number) => {
      const curr = interviewSessionRef.current;
      if (!curr) return;
      const qId = curr.profile.questionIds[idx];
      if (qId) {
        dispatchSession({ type: 'SELECT_QUESTION_INDEX', index: idx });
        handleSelectQuestionById(qId);
      }
    },
    [handleSelectQuestionById]
  );

  const handleFinishInterview = useCallback(() => {
    const curr = interviewSessionRef.current;
    if (!curr) return;
    completeActiveInterview(curr, Date.now());
  }, [completeActiveInterview]);

  // Speed Run / Timed Drill Handlers
  const handleStartSpeedRun = useCallback(() => {
    const qIds = generateSpeedRunQuestions();
    const nextSession = createSpeedRunSession(
      qIds,
      undefined,
      SPEED_RUN_TOTAL_TIME
    );
    resetSessionCompletionTrackerForId(
      speedRunCompletionTrackerRef.current,
      nextSession.startedAt
    );
    lastAutoAdvancedTimestampRef.current = null;
    const firstQ = getCatalogEntryById(qIds[0]);
    const firstPath = firstQ ? `/problems/${getSlug(firstQ)}` : null;

    dispatchOverlay({ type: 'CLOSE_ALL' });
    dispatchSession({
      type: 'START_SPEED_RUN',
      session: nextSession,
      firstPath,
    });

    handleSelectQuestionById(qIds[0]);
  }, [handleSelectQuestionById]);

  const handleSelectSpeedRunQuestionIndex = useCallback(
    (idx: number) => {
      const curr = speedRunSessionRef.current;
      if (!curr) return;
      const qId = curr.questionIds[idx];
      if (qId) {
        dispatchSession({ type: 'SELECT_QUESTION_INDEX', index: idx });
        handleSelectQuestionById(qId);
      }
    },
    [handleSelectQuestionById]
  );

  const handleFinishSpeedRun = useCallback(() => {
    const curr = speedRunSessionRef.current;
    if (!curr) return;
    completeActiveSpeedRun(curr, {
      now: Date.now(),
      triggerConfetti: false,
    });
  }, [completeActiveSpeedRun]);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleGlobalKeydown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        dispatchOverlay({ type: 'TOGGLE_COMMAND_PALETTE' });
        return;
      }
      if (e.altKey && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        handleToggleSidebar();
        return;
      }
      if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevQuestion();
      }
      if (e.altKey && e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextQuestion();
      }
      if (e.key === 'Escape') {
        dispatchOverlay({ type: 'PRESS_ESCAPE' });
        dispatchSession({ type: 'CANCEL_ABANDON' });
      }
    };

    window.addEventListener('keydown', handleGlobalKeydown);
    return () => window.removeEventListener('keydown', handleGlobalKeydown);
  }, [handlePrevQuestion, handleNextQuestion, handleToggleSidebar]);

  const activeSchema = useMemo(
    () => getDatabaseSchema(currentQuestion.databaseId),
    [currentQuestion.databaseId]
  );

  return (
    <div
      className={`cheatsheet-app-shell flex flex-col h-dvh w-full max-w-full overflow-hidden font-sans bg-ide-canvas text-ide-primary ${
        isDark ? 'dark' : ''
      }`}
    >
      {/* Top Navbar */}
      <Navbar
        currentQuestion={currentQuestion}
        currentIndex={currentQuestionIndex}
        totalQuestions={allQuestions.length}
        onPrev={handlePrevQuestion}
        onNext={handleNextQuestion}
        onRandom={handleRandomQuestion}
        onToggleSidebar={handleToggleSidebar}
        isSidebarOpen={isSidebarOpen}
        onOpenShortcuts={handleOpenShortcuts}
        onOpenCommandPalette={handleOpenCommandPalette}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        viewLayout={viewLayout}
        onChangeViewLayout={setViewLayout}
        activeNavMode={activeNavMode}
        onSelectNavMode={handleSelectNavMode}
        onOpenInterviewModal={handleOpenInterviewModal}
        interviewSession={interviewSession}
        onSelectInterviewQuestionIndex={handleSelectInterviewQuestionIndex}
        onFinishInterview={handleFinishInterview}
        onOpenSpeedRunModal={handleOpenSpeedRunModal}
        speedRunSession={speedRunSession}
        onSelectSpeedRunQuestionIndex={handleSelectSpeedRunQuestionIndex}
        onFinishSpeedRun={handleFinishSpeedRun}
        dueReviewCount={dueReviewQuestionIds.length}
        onReviewNextDue={handleReviewNextDue}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
      />

      {/* Main Workspace Body */}
      <div
        ref={mainContainerRef}
        className="flex flex-1 min-h-0 overflow-hidden"
      >
        {/* Left Drawer / Desktop 56px Collapsed Rail */}
        {!interviewSession?.active && !speedRunSession?.active && (
          <QuestionSidebar
            questions={allQuestions}
            currentQuestionId={currentQuestion.id}
            onSelectQuestion={handleSelectQuestion}
            onRandomQuestion={handleRandomQuestion}
            isOpen={isSidebarOpen}
            onClose={handleCloseSidebar}
            onOpen={handleOpenSidebar}
            isDark={isDark}
            solvedIds={solvedIds}
            showRailOnDesktop={activeNavMode === 'practice' && Boolean(matchedCatalogEntry)}
          />
        )}

        {/* Code-Split Routes with Per-Route Suspense Skeleton Fallbacks */}
        <Suspense fallback={<RouteSkeleton />}>
          <Routes>
            <Route path="/" element={<Navigate to="/problems" replace />} />

            <Route
              path="/problems"
              element={
                <ErrorBoundary
                  variant="route"
                  name="ProblemsCatalog"
                  title="Problems catalog encountered an error"
                  resetKey={location.pathname}
                >
                  <Suspense fallback={<CatalogSkeleton />}>
                    <SmoothScrollArea
                      data-route-scroll
                      className="flex-1 overflow-y-auto bg-ide-canvas text-ide-primary"
                    >
                      <LazyProblemsCatalog
                        questions={allQuestions}
                        solvedIds={solvedIds}
                        attemptsMap={attemptsMap}
                        onSelectQuestion={handleSelectQuestionIndexFromCatalog}
                        onPickRandom={handleRandomQuestion}
                        onStartSpeedRun={handleOpenSpeedRunModal}
                        isDark={isDark}
                      />
                    </SmoothScrollArea>
                  </Suspense>
                </ErrorBoundary>
              }
            />

            <Route
              path="/practice"
              element={
                <Navigate
                  to={`/problems/${getSlug(fallbackCatalogEntry)}`}
                  replace
                />
              }
            />

            <Route
              path="/problems/:slug"
              element={
                <ErrorBoundary
                  variant="route"
                  name="WorkspaceView"
                  title="SQL workspace encountered an error"
                  resetKey={location.pathname}
                >
                  <Suspense fallback={<WorkspaceSkeleton />}>
                    <LazyWorkspaceView
                      currentQuestion={currentQuestion}
                      isLoadingDetail={isLoadingDetail}
                      activeSchema={activeSchema}
                      isDark={isDark}
                      isTimedSessionLocked={isTimedSessionLocked}
                      viewLayout={viewLayout}
                      setViewLayout={setViewLayout}
                      mobileTab={mobileTab}
                      setMobileTab={setMobileTab}
                      activeLeftTab={activeLeftTab}
                      setActiveLeftTab={setActiveLeftTab}
                      activeRightTab={activeRightTab}
                      setActiveRightTab={setActiveRightTab}
                      horizontalSplitRatio={horizontalSplitRatio}
                      handleHorizontalSplitChange={handleHorizontalSplitChange}
                      verticalSplitRatio={verticalSplitRatio}
                      handleVerticalSplitChange={handleVerticalSplitChange}
                      draftStore={draftStore}
                      handleRunQuery={handleRunQuery}
                      handleCheckAnswer={handleCheckAnswer}
                      handleFormatSql={handleFormatSql}
                      handleDebugPipeline={handleDebugPipeline}
                      handleExplainQuery={handleExplainQuery}
                      handleCopyQuery={handleCopyQuery}
                      copiedQuery={copiedQuery}
                      handleResetQuery={handleResetQuery}
                      handleResetDatabase={handleResetDatabase}
                      dbResetToast={dbResetToast}
                      undoResetDraft={undoResetDraft}
                      handleUndoReset={handleUndoReset}
                      isExecuting={isExecuting}
                      isValidating={isValidating}
                      speedRunSession={speedRunSession}
                      autoAdvanceOnSolve={autoAdvanceOnSolve}
                      setAutoAdvanceOnSolve={setAutoAdvanceOnSolve}
                      handleSelectSpeedRunQuestionIndex={
                        handleSelectSpeedRunQuestionIndex
                      }
                      queryResult={queryResult}
                      expectedResult={expectedResult}
                      validationResult={validationResult}
                      planResult={planResult}
                      showSolvedStamp={showSolvedStamp}
                      setShowSolvedStamp={setShowSolvedStamp}
                      handleLoadSolution={handleLoadSolution}
                      handleInsertSqlSnippet={handleInsertSqlSnippet}
                      setPreviewTable={handleSetPreviewTable}
                      handlePreviewExpected={handlePreviewExpected}
                      handleExecuteStageSql={handleExecuteStageSql}
                    />
                  </Suspense>
                </ErrorBoundary>
              }
            />

            <Route
              path="/roadmap"
              element={
                <ErrorBoundary
                  variant="route"
                  name="RoadmapView"
                  title="Roadmap view encountered an error"
                  resetKey={location.pathname}
                >
                  <Suspense fallback={<RoadmapSkeleton />}>
                    <SmoothScrollArea
                      data-route-scroll
                      className="flex-1 h-full overflow-y-auto bg-ide-canvas text-ide-primary"
                    >
                      <LazyRoadmapView
                        allQuestions={allQuestions}
                        onSelectQuestionById={handleSelectQuestionById}
                        onFilterByTopic={() => {
                          navigate(`/problems/${getSlug(currentQuestion)}`);
                          dispatchOverlay({ type: 'OPEN_SIDEBAR' });
                        }}
                        isDark={isDark}
                      />
                    </SmoothScrollArea>
                  </Suspense>
                </ErrorBoundary>
              }
            />

            <Route
              path="/progress"
              element={
                <ErrorBoundary
                  variant="route"
                  name="ProgressDashboard"
                  title="Progress dashboard encountered an error"
                  resetKey={location.pathname}
                >
                  <Suspense fallback={<DashboardSkeleton />}>
                    <SmoothScrollArea
                      data-route-scroll
                      className="flex-1 overflow-y-auto bg-ide-canvas text-ide-primary"
                    >
                      <LazyProgressDashboard
                        questions={allQuestions}
                        solvedIds={solvedIds}
                        attemptsMap={attemptsMap}
                        srsSchedule={srsSchedule}
                        isDark={isDark}
                        onSelectQuestionById={handleSelectQuestionById}
                        onReviewNextDue={handleReviewNextDue}
                        onExportBackup={handleExportBackup}
                        onImportBackup={handleImportBackup}
                      />
                    </SmoothScrollArea>
                  </Suspense>
                </ErrorBoundary>
              }
            />

            <Route
              path="/playground"
              element={
                <ErrorBoundary
                  variant="route"
                  name="PlaygroundView"
                  title="SQL Sandbox encountered an error"
                  resetKey={location.pathname}
                >
                  <Suspense fallback={<PlaygroundSkeleton />}>
                    <LazyPlaygroundView
                      isDark={isDark}
                      onPreviewTable={handleSetPreviewTable}
                    />
                  </Suspense>
                </ErrorBoundary>
              }
            />

            <Route
              path="/cheatsheet"
              element={
                <ErrorBoundary
                  variant="route"
                  name="CheatsheetRoute"
                  title="Cheatsheet view encountered an error"
                  resetKey={location.pathname}
                >
                  <Suspense fallback={<CheatsheetSkeleton />}>
                    <LazyCheatsheetView isDark={isDark} />
                  </Suspense>
                </ErrorBoundary>
              }
            />

            <Route
              path="/cheatsheet/:sectionId"
              element={
                <ErrorBoundary
                  variant="route"
                  name="CheatsheetSectionRoute"
                  title="Cheatsheet section encountered an error"
                  resetKey={location.pathname}
                >
                  <Suspense fallback={<CheatsheetSkeleton />}>
                    <LazyCheatsheetView isDark={isDark} />
                  </Suspense>
                </ErrorBoundary>
              }
            />

            <Route
              path="/privacy"
              element={
                <ErrorBoundary
                  variant="route"
                  name="PrivacyRoute"
                  resetKey={location.pathname}
                >
                  <Suspense fallback={<ArticlePageSkeleton />}>
                    <LazyPrivacyPolicyPage />
                  </Suspense>
                </ErrorBoundary>
              }
            />

            <Route
              path="/terms"
              element={
                <ErrorBoundary
                  variant="route"
                  name="TermsRoute"
                  resetKey={location.pathname}
                >
                  <Suspense fallback={<ArticlePageSkeleton />}>
                    <LazyTermsOfUsePage />
                  </Suspense>
                </ErrorBoundary>
              }
            />

            {import.meta.env.DEV && (
              <Route
                path="/__crash"
                element={
                  <ErrorBoundary
                    variant="route"
                    name="DevCrashRoute"
                    title="Simulated route crash caught"
                    resetKey={location.pathname}
                  >
                    <Suspense fallback={<ArticlePageSkeleton />}>
                      <LazyDevCrashPage />
                    </Suspense>
                  </ErrorBoundary>
                }
              />
            )}

            <Route
              path="*"
              element={
                <ErrorBoundary
                  variant="route"
                  name="NotFoundRoute"
                  resetKey={location.pathname}
                >
                  <Suspense fallback={<ArticlePageSkeleton />}>
                    <LazyNotFoundPage />
                  </Suspense>
                </ErrorBoundary>
              }
            />
          </Routes>
        </Suspense>
      </div>

      {/* Global Mobile Bottom Tab Bar (< 768px) with >=48px touch targets */}
      {!isTimedSessionLocked && (
        <nav
          aria-label="Primary mobile navigation"
          className="print:hidden flex md:hidden items-stretch border-t-2 border-ide-hairline bg-ide-surface shrink-0 font-mono text-[10px] select-none"
        >
          {(
            [
              {
                id: 'problems',
                label: 'Problems',
                icon: ListFilter,
                to: '/problems',
                end: true,
              },
              {
                id: 'practice',
                label: 'Workspace',
                icon: Code2,
                to: `/problems/${getSlug(currentQuestion)}`,
                end: false,
              },
              {
                id: 'roadmap',
                label: 'Roadmap',
                icon: Compass,
                to: '/roadmap',
                end: false,
              },
              {
                id: 'cheatsheet',
                label: 'Cheatsheet',
                icon: BookOpen,
                to: '/cheatsheet',
                end: false,
              },
              {
                id: 'progress',
                label: 'Progress',
                icon: BarChart3,
                to: '/progress',
                end: false,
              },
              {
                id: 'playground',
                label: 'Sandbox',
                icon: TerminalSquare,
                to: '/playground',
                end: false,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.id}
                to={item.to}
                end={item.end}
                className={({ isActive }) => {
                  const active =
                    item.id === 'practice'
                      ? activeNavMode === 'practice'
                      : isActive && activeNavMode === item.id;
                  return `flex-1 min-h-[52px] flex flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer ${
                    active
                      ? 'bg-flame-500 text-[#14110e] font-bold'
                      : 'text-ide-secondary hover:text-ide-primary'
                  }`;
                }}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate max-w-full">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      )}

      {/* Active Timed Session Leave Confirmation Modal */}
      {pendingSessionExitPath && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Abandon active timed session?"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
        >
          <div className="w-full max-w-md stamp bg-ide-editor text-ide-primary p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 ledger-rule text-flame-500 font-mono text-xs font-bold uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Active Timed Session in Progress</span>
            </div>
            <p className="text-xs sm:text-sm text-ide-secondary leading-relaxed font-sans">
              Navigating away from the active session questions will abandon your
              current{' '}
              <strong className="text-ide-primary">
                {speedRunSession?.active ? '10m Speed Drill' : 'Mock Interview'}
              </strong>
              . Do you want to stay or abandon the session?
            </p>
            <div className="flex items-center justify-end gap-2 font-mono text-xs pt-2">
              <button
                type="button"
                onClick={() => dispatchSession({ type: 'CANCEL_ABANDON' })}
                className="min-h-[40px] px-3.5 py-1.5 border border-ide-hairline bg-ide-surface hover:bg-ide-elevated text-ide-primary cursor-pointer"
              >
                Stay in Session
              </button>
              <button
                type="button"
                onClick={handleConfirmAbandonSession}
                className="min-h-[40px] px-3.5 py-1.5 border border-crimson-700 bg-crimson-600 hover:bg-crimson-500 text-paper font-semibold cursor-pointer"
              >
                Abandon &amp; Leave
              </button>
            </div>
          </div>
        </div>
      )}

      {/* On-Demand Lazy Modals & Command Palette with Individual Skeleton Fallbacks */}
      {(isInterviewModalOpen || completedInterviewSession !== null) && (
        <Suspense
          fallback={<ModalSkeleton label="Loading mock interview dialog" />}
        >
          <LazyMockInterviewModal
            isOpen={isInterviewModalOpen}
            onClose={() =>
              dispatchOverlay({
                type: 'CLOSE_IF_KIND',
                kind: 'interview_setup',
              })
            }
            onStartProfile={handleStartInterview}
            completedSession={completedInterviewSession}
            onDismissScorecard={() =>
              dispatchSession({ type: 'DISMISS_SCORECARD' })
            }
            onReviewQuestion={handleSelectQuestionById}
            isDark={isDark}
          />
        </Suspense>
      )}

      {(isSpeedRunModalOpen || completedSpeedRunSession !== null) && (
        <Suspense
          fallback={<ModalSkeleton label="Loading speed drill dialog" />}
        >
          <LazySpeedRunModal
            isOpen={isSpeedRunModalOpen}
            onClose={() =>
              dispatchOverlay({
                type: 'CLOSE_IF_KIND',
                kind: 'speed_run_setup',
              })
            }
            onStartDrill={handleStartSpeedRun}
            completedSession={completedSpeedRunSession}
            onDismissScorecard={() =>
              dispatchSession({ type: 'DISMISS_SCORECARD' })
            }
            onReviewQuestion={handleSelectQuestionById}
            isDark={isDark}
          />
        </Suspense>
      )}

      {previewTable !== null && (
        <Suspense
          fallback={<ModalSkeleton label="Loading sample table preview" />}
        >
          <LazySampleDataModal
            table={previewTable}
            onClose={() =>
              dispatchOverlay({ type: 'CLOSE_IF_KIND', kind: 'sample_data' })
            }
            isDark={isDark}
          />
        </Suspense>
      )}

      {isShortcutsOpen && (
        <Suspense
          fallback={<ModalSkeleton label="Loading keyboard shortcuts" />}
        >
          <LazyShortcutsModal
            isOpen={isShortcutsOpen}
            onClose={() =>
              dispatchOverlay({ type: 'CLOSE_IF_KIND', kind: 'shortcuts' })
            }
            isDark={isDark}
          />
        </Suspense>
      )}

      {isCommandPaletteOpen && (
        <Suspense
          fallback={
            <ModalSkeleton
              label="Loading command palette"
              variant="palette"
            />
          }
        >
          <LazyCommandPalette
            isOpen={isCommandPaletteOpen}
            onClose={() =>
              dispatchOverlay({
                type: 'CLOSE_IF_KIND',
                kind: 'command_palette',
              })
            }
            questions={allQuestions}
            currentQuestion={currentQuestion}
            solvedIds={solvedIds}
            schema={activeSchema}
            isDark={isDark}
            onSelectQuestion={handleSelectQuestion}
            onInsertSqlSnippet={handleInsertSqlSnippet}
            onPreviewTable={handleSetPreviewTable}
            onRunQuery={() => void handleRunQuery()}
            onSubmitAnswer={() => void handleCheckAnswer()}
            onDebugPipeline={() => void handleDebugPipeline()}
            onExplainPlan={() => void handleExplainQuery()}
            onFormatSql={handleFormatSql}
            onResetQuery={handleResetQuery}
            onResetDb={() => void handleResetDatabase()}
            onRandomQuestion={handleRandomQuestion}
            onOpenSpeedRun={handleOpenSpeedRunModal}
            onOpenInterview={handleOpenInterviewModal}
            onNavigateMode={handleSelectNavMode}
            onToggleTheme={handleToggleTheme}
          />
        </Suspense>
      )}

      {/* PWA Service Worker Update Prompt Toast */}
      <UpdatePrompt isDark={isDark} />
      
      {/* Vercel Web Analytics */}
      <Analytics />
    </div>
  );
}
