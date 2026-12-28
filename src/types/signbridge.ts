export type AppRoute =
  | 'home'
  | 'sign-translator'
  | 'voice-translator'
  | 'learning'
  | 'practice'
  | 'progress'
  | 'profile'
  | 'settings';

export type Language = 'en' | 'ar';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type LearningCategory =
  | 'alphabet'
  | 'greetings'
  | 'common-words'
  | 'conversations'
  | 'numbers'
  | 'phrases';

export interface HandLandmark {
  x: number; // Normalized 0..1
  y: number; // Normalized 0..1
  z: number; // Relative depth
}

/**
 * Finger extension descriptor used by both the anatomical hand illustration
 * and the 21-point MediaPipe-compatible landmark topology generator.
 * 0 = curled/closed, 0.5 = half bent / curved, 1 = fully extended.
 */
export interface HandPose {
  thumb: number;
  index: number;
  middle: number;
  ring: number;
  pinky: number;
  spread?: number; // 0..1 finger spread
  wristTilt?: number; // degrees (-35..35)
  pinch?: boolean; // thumb-index tip touch (e.g., F, O, 9)
  crossIndexMiddle?: boolean; // e.g., R, U, V variants
  thumbTuck?: boolean; // thumb across palm (e.g., A, E, M, N, S, T)
  twoHandHint?: boolean; // indicates phrase typically uses two hands
  motionCue?: 'static' | 'wave' | 'circle' | 'tap' | 'forward' | 'arc';
}

export interface SignEntry {
  id: string;
  label: string;
  displayAr: string;
  category: LearningCategory;
  difficulty: Difficulty;
  explanationEn: string;
  explanationAr: string;
  exampleEn: string;
  exampleAr: string;
  pose: HandPose;
  keywords: string[];
}

export interface SignPrediction {
  label: string;
  displayAr: string;
  confidence: number; // 0..1
  landmarks: HandLandmark[];
  source: 'browser-demo' | 'python-backend';
  latencyMs: number;
  topAlternatives: Array<{ label: string; confidence: number }>;
}

export interface SignStats {
  signId: string;
  correct: number;
  incorrect: number;
  lastPracticedAt: string;
  isDemoData: boolean;
}

export interface ActivityRecord {
  id: string;
  signId: string;
  label: string;
  displayAr: string;
  result: 'correct' | 'incorrect' | 'lesson-completed';
  timestamp: string;
  source: 'practice' | 'learning';
  isDemoData: boolean;
}

export interface WeeklyPoint {
  day: string;
  dayAr: string;
  accuracy: number;
  attempts: number;
}

export interface AchievementBadge {
  id: string;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  unlocked: boolean;
  progress: number; // 0..100
}

export interface Recommendation {
  id: string;
  signId: string;
  label: string;
  displayAr: string;
  accuracy: number;
  attempts: number;
  priority: 'high' | 'medium' | 'low';
  reasonEn: string;
  reasonAr: string;
}

export type Gender = 'male' | 'female';
export type AuthProvider = 'email' | 'google' | 'apple';

export interface AppSettings {
  language: Language;
  darkMode: boolean;
  speechEnabled: boolean;
  speechRate: number;
  hapticFeedback: boolean;
  highContrastLandmarks: boolean;
  largeText: boolean;
  notificationsEnabled: boolean;
  dailyReminderTime: string;
  selectedCameraId: string;
  selectedMicId: string;
  pythonBackendUrl: string;
  useSampleBaseline: boolean;
  username: string;
  gender: Gender;
  email: string;
  authProvider: AuthProvider | null;
  isAuthenticated: boolean;
}

export interface PersistedProgress {
  signStats: Record<string, SignStats>;
  completedLessons: string[];
  activityHistory: ActivityRecord[];
  streakDays: number;
  lastPracticeDate: string;
  settings: AppSettings;
}

export interface DynamicIslandEvent {
  title: string;
  subtitle?: string;
  kind: 'info' | 'camera' | 'mic' | 'success' | 'warning';
}
