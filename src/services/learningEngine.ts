import { ALL_SIGNS, findSignById } from '../data/aslData';
import type {
  AchievementBadge,
  ActivityRecord,
  AppSettings,
  Difficulty,
  PersistedProgress,
  Recommendation,
  SignStats,
  WeeklyPoint,
} from '../types/signbridge';

const STORAGE_KEY = 'signbridge_state_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  darkMode: true,
  speechEnabled: true,
  speechRate: 1.0,
  hapticFeedback: true,
  highContrastLandmarks: false,
  largeText: false,
  notificationsEnabled: true,
  dailyReminderTime: '18:00',
  selectedCameraId: '',
  selectedMicId: '',
  pythonBackendUrl: 'http://localhost:8000',
  useSampleBaseline: true,
  username: '',
  gender: 'male',
  email: '',
  authProvider: null,
  isAuthenticated: false,
};

const NOW_ISO = new Date().toISOString();
const daysAgo = (d: number) => new Date(Date.now() - d * 86400000).toISOString();

const SAMPLE_STATS: Record<string, SignStats> = {
  A: { signId: 'A', correct: 9, incorrect: 1, lastPracticedAt: daysAgo(1), isDemoData: true },
  B: { signId: 'B', correct: 8, incorrect: 1, lastPracticedAt: daysAgo(2), isDemoData: true },
  C: { signId: 'C', correct: 3, incorrect: 5, lastPracticedAt: daysAgo(0), isDemoData: true },
  L: { signId: 'L', correct: 7, incorrect: 0, lastPracticedAt: daysAgo(1), isDemoData: true },
  M: { signId: 'M', correct: 2, incorrect: 4, lastPracticedAt: daysAgo(1), isDemoData: true },
  O: { signId: 'O', correct: 6, incorrect: 2, lastPracticedAt: daysAgo(2), isDemoData: true },
  P: { signId: 'P', correct: 2, incorrect: 3, lastPracticedAt: daysAgo(3), isDemoData: true },
  HELLO: { signId: 'HELLO', correct: 5, incorrect: 0, lastPracticedAt: daysAgo(0), isDemoData: true },
  THANK_YOU: { signId: 'THANK_YOU', correct: 4, incorrect: 1, lastPracticedAt: daysAgo(1), isDemoData: true },
  LOVE: { signId: 'LOVE', correct: 6, incorrect: 0, lastPracticedAt: daysAgo(2), isDemoData: true },
};

const SAMPLE_LESSONS = ['A', 'B', 'L', 'O', 'HELLO', 'THANK_YOU', 'YES', 'LOVE'];

const SAMPLE_ACTIVITY: ActivityRecord[] = [
  { id: 'demo-1', signId: 'HELLO', label: 'Hello', displayAr: 'مرحباً', result: 'correct', timestamp: daysAgo(0), source: 'practice', isDemoData: true },
  { id: 'demo-2', signId: 'C', label: 'C', displayAr: 'C (س/ك)', result: 'incorrect', timestamp: daysAgo(0), source: 'practice', isDemoData: true },
  { id: 'demo-3', signId: 'THANK_YOU', label: 'Thank You', displayAr: 'شكراً لك', result: 'lesson-completed', timestamp: daysAgo(1), source: 'learning', isDemoData: true },
  { id: 'demo-4', signId: 'M', label: 'M', displayAr: 'M (م)', result: 'incorrect', timestamp: daysAgo(1), source: 'practice', isDemoData: true },
  { id: 'demo-5', signId: 'A', label: 'A', displayAr: 'A (أ)', result: 'correct', timestamp: daysAgo(2), source: 'practice', isDemoData: true },
];

export function createInitialProgress(includeSample = true): PersistedProgress {
  return {
    signStats: includeSample ? { ...SAMPLE_STATS } : {},
    completedLessons: includeSample ? [...SAMPLE_LESSONS] : [],
    activityHistory: includeSample ? [...SAMPLE_ACTIVITY] : [],
    streakDays: includeSample ? 6 : 0,
    lastPracticeDate: includeSample ? NOW_ISO.slice(0, 10) : '',
    settings: { ...DEFAULT_SETTINGS, useSampleBaseline: includeSample },
  };
}

export function loadProgress(): PersistedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress(true);
    const parsed = JSON.parse(raw) as Partial<PersistedProgress>;
    return {
      signStats: parsed.signStats ?? {},
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      activityHistory: Array.isArray(parsed.activityHistory) ? parsed.activityHistory : [],
      streakDays: typeof parsed.streakDays === 'number' ? parsed.streakDays : 0,
      lastPracticeDate: typeof parsed.lastPracticeDate === 'string' ? parsed.lastPracticeDate : '',
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
    };
  } catch {
    return createInitialProgress(true);
  }
}

export function saveProgress(state: PersistedProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Gracefully skip if storage quota exceeded
  }
}

export function recordPracticeAttempt(
  state: PersistedProgress,
  signId: string,
  correct: boolean
): PersistedProgress {
  const sign = findSignById(signId);
  const label = sign?.label ?? signId;
  const displayAr = sign?.displayAr ?? signId;
  const existing = state.signStats[signId];
  const today = new Date().toISOString().slice(0, 10);

  const nextStats: SignStats = {
    signId,
    correct: (existing?.isDemoData ? 0 : existing?.correct ?? 0) + (correct ? 1 : 0),
    incorrect: (existing?.isDemoData ? 0 : existing?.incorrect ?? 0) + (correct ? 0 : 1),
    lastPracticedAt: new Date().toISOString(),
    isDemoData: false,
  };

  // Preserve accumulated real counts if already real, or combine cleanly when user improves over sample
  if (existing && !existing.isDemoData) {
    nextStats.correct = existing.correct + (correct ? 1 : 0);
    nextStats.incorrect = existing.incorrect + (correct ? 0 : 1);
  }

  let streakDays = state.streakDays;
  if (state.lastPracticeDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    streakDays = state.lastPracticeDate === yesterday ? streakDays + 1 : Math.max(1, streakDays === 0 ? 1 : 1);
  }

  const entry: ActivityRecord = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    signId,
    label,
    displayAr,
    result: correct ? 'correct' : 'incorrect',
    timestamp: new Date().toISOString(),
    source: 'practice',
    isDemoData: false,
  };

  return {
    ...state,
    signStats: { ...state.signStats, [signId]: nextStats },
    activityHistory: [entry, ...state.activityHistory].slice(0, 40),
    streakDays,
    lastPracticeDate: today,
  };
}

export function toggleLessonCompletion(state: PersistedProgress, signId: string): PersistedProgress {
  const sign = findSignById(signId);
  const exists = state.completedLessons.includes(signId);
  const completedLessons = exists
    ? state.completedLessons.filter((id) => id !== signId)
    : [...state.completedLessons, signId];

  const activityHistory = exists
    ? state.activityHistory
    : [
        {
          id: `les-${Date.now()}`,
          signId,
          label: sign?.label ?? signId,
          displayAr: sign?.displayAr ?? signId,
          result: 'lesson-completed' as const,
          timestamp: new Date().toISOString(),
          source: 'learning' as const,
          isDemoData: false,
        },
        ...state.activityHistory,
      ].slice(0, 40);

  return {
    ...state,
    completedLessons,
    activityHistory,
  };
}

export function stripSampleData(state: PersistedProgress): PersistedProgress {
  const realStats: Record<string, SignStats> = {};
  Object.values(state.signStats).forEach((st) => {
    if (!st.isDemoData) realStats[st.signId] = st;
  });
  const realActivity = state.activityHistory.filter((a) => !a.isDemoData);
  const completedReal = state.completedLessons.filter((id) => !SAMPLE_LESSONS.includes(id));

  return {
    ...state,
    signStats: realStats,
    activityHistory: realActivity,
    completedLessons: completedReal,
    streakDays: realActivity.length > 0 ? Math.max(1, state.streakDays) : 0,
    settings: { ...state.settings, useSampleBaseline: false },
  };
}

export function restoreSampleData(state: PersistedProgress): PersistedProgress {
  return {
    ...state,
    signStats: { ...SAMPLE_STATS, ...state.signStats },
    completedLessons: Array.from(new Set([...SAMPLE_LESSONS, ...state.completedLessons])),
    activityHistory: [...state.activityHistory.filter((a) => !a.isDemoData), ...SAMPLE_ACTIVITY].slice(0, 40),
    streakDays: Math.max(6, state.streakDays),
    settings: { ...state.settings, useSampleBaseline: true },
  };
}

export function computeAnalytics(state: PersistedProgress) {
  const statsList = Object.values(state.signStats);
  const totalCorrect = statsList.reduce((acc, s) => acc + s.correct, 0);
  const totalIncorrect = statsList.reduce((acc, s) => acc + s.incorrect, 0);
  const totalAttempts = totalCorrect + totalIncorrect;
  const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  const hasSampleData =
    statsList.some((s) => s.isDemoData) || state.activityHistory.some((a) => a.isDemoData);

  const scoredSigns = statsList
    .map((st) => {
      const attempts = st.correct + st.incorrect;
      const pct = attempts > 0 ? Math.round((st.correct / attempts) * 100) : 0;
      const sign = findSignById(st.signId);
      return {
        signId: st.signId,
        label: sign?.label ?? st.signId,
        displayAr: sign?.displayAr ?? st.signId,
        accuracy: pct,
        attempts,
        correct: st.correct,
        incorrect: st.incorrect,
        isDemoData: st.isDemoData,
      };
    })
    .filter((s) => s.attempts > 0);

  const strongest = [...scoredSigns]
    .sort((a, b) => b.accuracy - a.accuracy || b.attempts - a.attempts)
    .slice(0, 4);

  const weakest = [...scoredSigns]
    .filter((s) => s.accuracy < 80 || s.incorrect >= 1)
    .sort((a, b) => a.accuracy - b.accuracy || b.incorrect - a.incorrect)
    .slice(0, 4);

  // Personalized adaptive difficulty level
  let level: Difficulty = 'beginner';
  if (state.completedLessons.length >= 16 && accuracy >= 80) level = 'advanced';
  else if (state.completedLessons.length >= 6 || (totalAttempts >= 12 && accuracy >= 68)) level = 'intermediate';

  const overallProgress = Math.min(100, Math.round((state.completedLessons.length / ALL_SIGNS.length) * 100));

  // Build real adaptive recommendations driven strictly by recorded stats
  const recommendations: Recommendation[] = weakest.map((w) => {
    const priority = w.accuracy < 55 || w.incorrect >= 3 ? 'high' : w.accuracy < 75 ? 'medium' : 'low';
    return {
      id: `rec-${w.signId}`,
      signId: w.signId,
      label: w.label,
      displayAr: w.displayAr,
      accuracy: w.accuracy,
      attempts: w.attempts,
      priority,
      reasonEn:
        w.incorrect >= 3
          ? `${w.incorrect} misses recorded · extra drill recommended`
          : `${w.accuracy}% accuracy across ${w.attempts} attempts`,
      reasonAr:
        w.incorrect >= 3
          ? `${w.incorrect} أخطاء مسجّلة · يُنصح بتدريب إضافي`
          : `دقة ${w.accuracy}% من ${w.attempts} محاولات`,
    };
  });

  if (recommendations.length === 0) {
    const nextUnlearned = ALL_SIGNS.find((s) => !state.completedLessons.includes(s.id));
    if (nextUnlearned) {
      recommendations.push({
        id: `rec-new-${nextUnlearned.id}`,
        signId: nextUnlearned.id,
        label: nextUnlearned.label,
        displayAr: nextUnlearned.displayAr,
        accuracy: 0,
        attempts: 0,
        priority: 'medium',
        reasonEn: 'Next suggested sign in your learning path',
        reasonAr: 'الإشارة التالية المقترحة في مسارك التعليمي',
      });
    }
  }

  // Weekly trend chart combining baseline progression with real live session accuracy
  const baseCurve = [58, 63, 66, 71, 74, 78];
  const days = [
    ['Mon', 'إث'],
    ['Tue', 'ثل'],
    ['Wed', 'أر'],
    ['Thu', 'خم'],
    ['Fri', 'جم'],
    ['Sat', 'سب'],
    ['Sun', 'أح'],
  ];
  const weeklyData: WeeklyPoint[] = days.map(([day, dayAr], idx) => {
    if (idx === 6) {
      return {
        day,
        dayAr,
        accuracy: totalAttempts > 0 ? accuracy : 0,
        attempts: Math.max(state.activityHistory.filter((a) => !a.isDemoData).length, totalAttempts > 0 ? 4 : 0),
      };
    }
    return {
      day,
      dayAr,
      accuracy: hasSampleData ? baseCurve[idx] : 0,
      attempts: hasSampleData ? 4 + (idx % 3) * 2 : 0,
    };
  });

  const achievements: AchievementBadge[] = [
    {
      id: 'first-sign',
      titleEn: 'First Connection',
      titleAr: 'أول تواصل',
      descEn: 'Complete your first practice sign.',
      descAr: 'أكمل أول محاولة تدريب لإشارة.',
      unlocked: totalAttempts >= 1,
      progress: Math.min(100, totalAttempts * 100),
    },
    {
      id: 'lesson-explorer',
      titleEn: 'ASL Explorer',
      titleAr: 'مستكشف اللغة',
      descEn: 'Finish 5 lessons in Learning Center.',
      descAr: 'أكمل 5 دروس في مركز التعلّم.',
      unlocked: state.completedLessons.length >= 5,
      progress: Math.min(100, Math.round((state.completedLessons.length / 5) * 100)),
    },
    {
      id: 'sharp-signer',
      titleEn: 'Precision Hands',
      titleAr: 'دقة الأداء',
      descEn: 'Reach 75%+ accuracy over 10 attempts.',
      descAr: 'حقق دقة 75% أو أكثر خلال 10 محاولات.',
      unlocked: totalAttempts >= 10 && accuracy >= 75,
      progress: Math.min(100, Math.round((Math.min(accuracy, 75) / 75) * 50 + (Math.min(totalAttempts, 10) / 10) * 50)),
    },
    {
      id: 'streak-keeper',
      titleEn: 'Steady Rhythm',
      titleAr: 'إيقاع ثابت',
      descEn: 'Maintain a 5-day practice streak.',
      descAr: 'حافظ على سلسلة تدريب لمدة 5 أيام.',
      unlocked: state.streakDays >= 5,
      progress: Math.min(100, Math.round((state.streakDays / 5) * 100)),
    },
  ];

  return {
    totalCorrect,
    totalIncorrect,
    totalAttempts,
    accuracy,
    overallProgress,
    level,
    strongest,
    weakest,
    recommendations,
    weeklyData,
    achievements,
    hasSampleData,
    totalSigns: ALL_SIGNS.length,
  };
}
