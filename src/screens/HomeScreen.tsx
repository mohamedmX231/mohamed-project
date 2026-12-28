import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Camera,
  ChevronLeft,
  ChevronRight,
  Flame,
  LineChart,
  Mic,
  Settings,
  Target,
} from 'lucide-react';
import { getText } from '../data/translations';
import type { AppRoute, Gender, Language, Recommendation } from '../types/signbridge';
import { getProfileAvatar } from '../utils/avatars';

interface HomeScreenProps {
  language: Language;
  username: string;
  gender: Gender;
  streakDays: number;
  completedCount: number;
  totalSigns: number;
  overallProgress: number;
  topRecommendation?: Recommendation;
  onOpenApp: (route: AppRoute, practiceSignId?: string) => void;
}

export function HomeScreen({
  language,
  username,
  gender,
  streakDays,
  completedCount,
  totalSigns,
  overallProgress,
  topRecommendation,
  onOpenApp,
}: HomeScreenProps) {
  const t = getText(language);
  const isRtl = language === 'ar';
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      hour12: false,
      timeZone: 'Asia/Dubai',
    }).format(new Date())
  );
  const greeting =
    hour < 12 ? t.welcomeMorning : hour < 18 ? t.welcomeAfternoon : t.welcomeEvening;

  const firstName = username.split(' ')[0] || username;

  const apps: Array<{
    route: AppRoute;
    title: string;
    sub: string;
    icon: React.ReactNode;
    gradient: string;
    ring: string;
  }> = [
    {
      route: 'sign-translator',
      title: t.apps.signTranslator.title,
      sub: t.apps.signTranslator.sub,
      icon: <Camera className="h-6 w-6 text-white" />,
      gradient: 'from-blue-600 via-blue-500 to-cyan-500',
      ring: 'shadow-blue-500/30',
    },
    {
      route: 'voice-translator',
      title: t.apps.voiceTranslator.title,
      sub: t.apps.voiceTranslator.sub,
      icon: <Mic className="h-6 w-6 text-white" />,
      gradient: 'from-violet-600 via-indigo-500 to-blue-500',
      ring: 'shadow-violet-500/30',
    },
    {
      route: 'learning',
      title: t.apps.learning.title,
      sub: t.apps.learning.sub,
      icon: <BookOpen className="h-6 w-6 text-white" />,
      gradient: 'from-sky-500 via-blue-600 to-indigo-600',
      ring: 'shadow-sky-500/25',
    },
    {
      route: 'practice',
      title: t.apps.practice.title,
      sub: t.apps.practice.sub,
      icon: <Target className="h-6 w-6 text-white" />,
      gradient: 'from-fuchsia-600 via-violet-600 to-indigo-600',
      ring: 'shadow-fuchsia-500/25',
    },
    {
      route: 'progress',
      title: t.apps.progress.title,
      sub: t.apps.progress.sub,
      icon: <LineChart className="h-6 w-6 text-white" />,
      gradient: 'from-cyan-500 via-teal-500 to-blue-600',
      ring: 'shadow-cyan-500/25',
    },
    {
      route: 'settings',
      title: t.apps.settings.title,
      sub: t.apps.settings.sub,
      icon: <Settings className="h-6 w-6 text-white" />,
      gradient: 'from-slate-600 via-slate-700 to-slate-800',
      ring: 'shadow-slate-500/20',
    },
  ];

  // Progress ring math
  const r = 20;
  const circ = 2 * Math.PI * r;
  const offset = circ - (overallProgress / 100) * circ;

  return (
    <div className="relative flex flex-col gap-5 px-5 pb-6 pt-2">
      {/* Top Brand Header inside Home Screen */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-display text-[26px] font-bold leading-tight tracking-tight bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300 bg-clip-text text-transparent">
            {t.brand}
          </div>
          <p className="mt-0.5 text-[12px] font-medium" style={{ color: 'var(--p-text-muted)' }}>
            {t.tagline}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenApp('profile')}
          aria-label={t.profileTitle}
          className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-white/15 transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <img
            src={getProfileAvatar(gender)}
            alt={username}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </button>
      </div>

      {/* Personalized Welcome Card with subtle Progress Ring */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="relative overflow-hidden rounded-2xl border p-4"
        style={{
          backgroundColor: 'var(--p-card)',
          borderColor: 'var(--p-border)',
        }}
      >
        <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-blue-500/18 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-8 h-24 w-24 rounded-full bg-violet-500/18 blur-2xl" />

        <div className="relative flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[12px] font-medium" style={{ color: 'var(--p-text-muted)' }}>
              {greeting}, {firstName}
            </p>
            <p className="mt-0.5 font-display text-[15px] font-semibold leading-snug" style={{ color: 'var(--p-text)' }}>
              {t.welcomeSub}
            </p>
            <div className="mt-2.5 flex items-center gap-3 text-[11.5px]" style={{ color: 'var(--p-text-secondary)' }}>
              <span className="font-mono-data font-medium">
                {completedCount}/{totalSigns} {t.lessonsDone}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono-data font-medium text-amber-400">
                <Flame className="h-3.5 w-3.5" />
                {streakDays} {t.dayStreak}
              </span>
            </div>
          </div>

          <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
            <svg className="h-14 w-14 -rotate-90" viewBox="0 0 48 48">
              <circle
                cx="24"
                cy="24"
                r={r}
                stroke="rgba(148,163,184,0.18)"
                strokeWidth="4.5"
                fill="none"
              />
              <circle
                cx="24"
                cy="24"
                r={r}
                stroke="url(#homeRingGrad)"
                strokeWidth="4.5"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circ}
                strokeDashoffset={offset}
                className="transition-all duration-700"
              />
              <defs>
                <linearGradient id="homeRingGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#A78BFA" />
                </linearGradient>
              </defs>
            </svg>
            <span className="font-mono-data absolute text-[11.5px] font-semibold" style={{ color: 'var(--p-text)' }}>
              {overallProgress}%
            </span>
          </div>
        </div>
      </motion.div>

      {/* 6 Core Smartphone App Icon Cards */}
      <div className="grid grid-cols-2 gap-3">
        {apps.map((app, index) => (
          <motion.button
            key={app.route}
            type="button"
            onClick={() => onOpenApp(app.route)}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: index * 0.03 }}
            whileTap={{ scale: 0.96 }}
            className="group flex flex-col items-start rounded-2xl border p-3.5 text-start transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            style={{
              backgroundColor: 'var(--p-card)',
              borderColor: 'var(--p-border)',
            }}
          >
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-[14px] bg-gradient-to-br shadow-lg transition-transform duration-200 group-hover:scale-105 ${app.gradient} ${app.ring}`}
            >
              {app.icon}
            </div>
            <div className="mt-3 w-full">
              <div className="flex items-center justify-between gap-1">
                <span
                  className="truncate font-display text-[13.5px] font-semibold"
                  style={{ color: 'var(--p-text)' }}
                >
                  {app.title}
                </span>
                {isRtl ? (
                  <ChevronLeft className="h-3.5 w-3.5 shrink-0 opacity-40 transition-transform group-hover:-translate-x-0.5 group-hover:opacity-80" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-40 transition-transform group-hover:translate-x-0.5 group-hover:opacity-80" />
                )}
              </div>
              <p
                className="mt-0.5 truncate text-[11px]"
                style={{ color: 'var(--p-text-muted)' }}
              >
                {app.sub}
              </p>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Adaptive Focus Recommendation Strip */}
      {topRecommendation && (
        <button
          type="button"
          onClick={() => onOpenApp('practice', topRecommendation.signId)}
          className="group flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-start transition-colors hover:border-blue-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          style={{
            backgroundColor: 'var(--p-accent-soft)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-blue-400">
              {t.recommendedNext}
            </div>
            <div
              className="mt-0.5 truncate font-display text-[13.5px] font-semibold"
              style={{ color: 'var(--p-text)' }}
            >
              {isRtl ? topRecommendation.displayAr : `Sign "${topRecommendation.label}"`}
              <span className="mx-1.5 opacity-50">·</span>
              <span className="font-mono-data text-[12px] font-normal" style={{ color: 'var(--p-text-secondary)' }}>
                {topRecommendation.attempts > 0 ? `${topRecommendation.accuracy}%` : t.beginner}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[11px]" style={{ color: 'var(--p-text-muted)' }}>
              {isRtl ? topRecommendation.reasonAr : topRecommendation.reasonEn}
            </p>
          </div>
          <span className="flex h-9 shrink-0 items-center gap-1 rounded-xl bg-blue-600 px-3 text-[11.5px] font-semibold text-white transition-colors group-hover:bg-blue-500 whitespace-nowrap">
            {t.startDrill}
            <ArrowRight className={`h-3.5 w-3.5 ${isRtl ? 'rotate-180' : ''}`} />
          </span>
        </button>
      )}
    </div>
  );
}
