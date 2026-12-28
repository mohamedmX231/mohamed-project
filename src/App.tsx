import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { SmartphoneShell } from './components/SmartphoneShell';
import { AuthOnboardingScreen } from './screens/AuthOnboardingScreen';
import { HomeScreen } from './screens/HomeScreen';
import { LearningCenterScreen } from './screens/LearningCenterScreen';
import { PracticeModeScreen } from './screens/PracticeModeScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { ProgressScreen } from './screens/ProgressScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { SignTranslatorScreen } from './screens/SignTranslatorScreen';
import { VoiceTranslatorScreen } from './screens/VoiceTranslatorScreen';
import {
  computeAnalytics,
  createInitialProgress,
  loadProgress,
  recordPracticeAttempt,
  restoreSampleData,
  saveProgress,
  stripSampleData,
  toggleLessonCompletion,
} from './services/learningEngine';
import type {
  AppRoute,
  AppSettings,
  AuthProvider,
  DynamicIslandEvent,
  Gender,
  PersistedProgress,
} from './types/signbridge';

export default function App() {
  const [state, setState] = useState<PersistedProgress>(() => loadProgress());
  const [route, setRoute] = useState<AppRoute>('home');
  const [practiceSignId, setPracticeSignId] = useState<string | null>(null);
  const [islandEvent, setIslandEvent] = useState<DynamicIslandEvent | null>(null);

  // Persist user progress and settings safely to localStorage
  useEffect(() => {
    saveProgress(state);
  }, [state]);

  // Keep html .dark class synchronized with phone theme setting for Tailwind utilities
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = state.settings.language;
  }, [state.settings.darkMode, state.settings.language]);

  const analytics = useMemo(() => computeAnalytics(state), [state]);

  const handleNavigate = useCallback((next: AppRoute, targetSignId?: string) => {
    if (targetSignId) {
      setPracticeSignId(targetSignId);
    }
    setIslandEvent(null);
    setRoute(next);
  }, []);

  const handleUpdateSettings = useCallback((partial: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  }, []);

  const handleToggleLanguage = useCallback(() => {
    setState((prev) => {
      const nextLang = prev.settings.language === 'en' ? 'ar' : 'en';
      return {
        ...prev,
        settings: { ...prev.settings, language: nextLang },
      };
    });
  }, []);

  const handleCompleteAuth = useCallback(
    (payload: { email: string; name: string; gender: Gender; provider: AuthProvider }) => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          email: payload.email,
          username: payload.name,
          gender: payload.gender,
          authProvider: payload.provider,
          isAuthenticated: true,
        },
      }));
      setRoute('home');
      setIslandEvent({
        title:
          state.settings.language === 'ar'
            ? `أهلاً ${payload.name.split(' ')[0]}`
            : `Welcome, ${payload.name.split(' ')[0]}`,
        kind: 'success',
      });
      window.setTimeout(() => setIslandEvent(null), 1600);
    },
    [state.settings.language]
  );

  const handleSignOut = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        isAuthenticated: false,
      },
    }));
    setRoute('home');
    setIslandEvent(null);
  }, []);

  const handleRecordAttempt = useCallback((signId: string, correct: boolean) => {
    setState((prev) => recordPracticeAttempt(prev, signId, correct));
  }, []);

  const handleToggleLesson = useCallback((signId: string) => {
    setState((prev) => toggleLessonCompletion(prev, signId));
  }, []);

  const handleStripSample = useCallback(() => {
    setState((prev) => stripSampleData(prev));
  }, []);

  const handleRestoreSample = useCallback(() => {
    setState((prev) => restoreSampleData(prev));
  }, []);

  const handleResetProgress = useCallback(() => {
    setState((prev) => ({
      ...createInitialProgress(false),
      settings: { ...prev.settings, useSampleBaseline: false },
    }));
    setIslandEvent({
      title: prevLangLabel(state.settings.language),
      kind: 'info',
    });
    window.setTimeout(() => setIslandEvent(null), 1300);
  }, [state.settings.language]);

  const isAuthed = state.settings.isAuthenticated;

  return (
    <MotionConfig reducedMotion="user">
      <SmartphoneShell
        route={isAuthed ? route : 'home'}
        onNavigate={handleNavigate}
        language={state.settings.language}
        onToggleLanguage={handleToggleLanguage}
        darkMode={state.settings.darkMode}
        largeText={state.settings.largeText}
        hideBottomNav={!isAuthed}
        islandEvent={islandEvent}
      >
        {!isAuthed ? (
          <AuthOnboardingScreen
            language={state.settings.language}
            initialName={state.settings.username}
            initialGender={state.settings.gender}
            onToggleLanguage={handleToggleLanguage}
            onCompleteAuth={handleCompleteAuth}
          />
        ) : (
          <>
            {route === 'home' && (
              <HomeScreen
                language={state.settings.language}
                username={state.settings.username || (state.settings.language === 'ar' ? 'مستخدم' : 'Guest')}
                gender={state.settings.gender}
                streakDays={state.streakDays}
                completedCount={state.completedLessons.length}
                totalSigns={analytics.totalSigns}
                overallProgress={analytics.overallProgress}
                topRecommendation={analytics.recommendations[0]}
                onOpenApp={handleNavigate}
              />
            )}

            {route === 'sign-translator' && (
              <SignTranslatorScreen
                language={state.settings.language}
                settings={state.settings}
                onUpdateSettings={handleUpdateSettings}
                onBack={() => handleNavigate('home')}
                onIslandEvent={setIslandEvent}
              />
            )}

            {route === 'voice-translator' && (
              <VoiceTranslatorScreen
                language={state.settings.language}
                gender={state.settings.gender}
                onBack={() => handleNavigate('home')}
                onIslandEvent={setIslandEvent}
              />
            )}

            {route === 'learning' && (
              <LearningCenterScreen
                language={state.settings.language}
                completedLessons={state.completedLessons}
                onToggleComplete={handleToggleLesson}
                onPracticeSign={(id) => handleNavigate('practice', id)}
                onBack={() => handleNavigate('home')}
              />
            )}

            {route === 'practice' && (
              <PracticeModeScreen
                language={state.settings.language}
                settings={state.settings}
                initialSignId={practiceSignId}
                recommendations={analytics.recommendations}
                onRecordAttempt={handleRecordAttempt}
                onBack={() => handleNavigate('home')}
                onIslandEvent={setIslandEvent}
              />
            )}

            {route === 'progress' && (
              <ProgressScreen
                language={state.settings.language}
                analytics={analytics}
                completedLessonsCount={state.completedLessons.length}
                streakDays={state.streakDays}
                activityHistory={state.activityHistory}
                onDrillSign={(id) => handleNavigate('practice', id)}
                onStripSample={handleStripSample}
                onRestoreSample={handleRestoreSample}
                onBack={() => handleNavigate('home')}
              />
            )}

            {route === 'profile' && (
              <ProfileScreen
                language={state.settings.language}
                username={state.settings.username || (state.settings.language === 'ar' ? 'مستخدم' : 'Guest')}
                email={state.settings.email}
                gender={state.settings.gender}
                authProvider={state.settings.authProvider}
                streakDays={state.streakDays}
                completedCount={state.completedLessons.length}
                analytics={analytics}
                onSaveName={(name) => handleUpdateSettings({ username: name })}
                onChangeGender={(gender) => handleUpdateSettings({ gender })}
                onSignOut={handleSignOut}
                onOpenSettings={() => handleNavigate('settings')}
                onBack={() => handleNavigate('home')}
              />
            )}

            {route === 'settings' && (
              <SettingsScreen
                settings={state.settings}
                onUpdate={handleUpdateSettings}
                onResetProgress={handleResetProgress}
                onBack={() => handleNavigate('profile')}
              />
            )}
          </>
        )}
      </SmartphoneShell>
    </MotionConfig>
  );
}

function prevLangLabel(lang: 'en' | 'ar'): string {
  return lang === 'ar' ? 'تم مسح التقدّم' : 'Progress cleared';
}
