import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, ArrowRight, Flame, Info, TrendingUp } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { getText } from '../data/translations';
import type { computeAnalytics } from '../services/learningEngine';
import type { ActivityRecord, Language } from '../types/signbridge';

interface ProgressScreenProps {
  language: Language;
  analytics: ReturnType<typeof computeAnalytics>;
  completedLessonsCount: number;
  streakDays: number;
  activityHistory: ActivityRecord[];
  onDrillSign: (signId: string) => void;
  onStripSample: () => void;
  onRestoreSample: () => void;
  onBack: () => void;
}

export function ProgressScreen({
  language,
  analytics,
  completedLessonsCount,
  streakDays,
  activityHistory,
  onDrillSign,
  onStripSample,
  onRestoreSample,
  onBack,
}: ProgressScreenProps) {
  const t = getText(language);
  const isRtl = language === 'ar';

  const chartData = analytics.weeklyData.map((d) => ({
    name: isRtl ? d.dayAr : d.day,
    accuracy: d.accuracy,
  }));

  return (
    <div className="flex flex-col">
      <ScreenHeader
        title={t.progressTitle}
        subtitle={`${t.levelLabels[analytics.level]} · ${analytics.accuracy}% ${t.accuracy}`}
        language={language}
        onBack={onBack}
      />

      <div className="flex flex-col gap-3.5 px-4 pt-3 pb-4">
        {/* Honest Sample vs. Real Recorded Data Toggle Banner */}
        <div
          className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-[10.5px]"
          style={{
            backgroundColor: 'var(--p-surface-subtle)',
            borderColor: 'var(--p-border)',
            color: 'var(--p-text-muted)',
          }}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <Info className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
            <span className="truncate">
              {analytics.hasSampleData ? t.sampleDataBadge : t.realDataOnly}
            </span>
          </span>
          <button
            type="button"
            onClick={analytics.hasSampleData ? onStripSample : onRestoreSample}
            className="shrink-0 font-semibold text-blue-400 hover:underline whitespace-nowrap"
          >
            {analytics.hasSampleData ? t.clearSample : t.restoreSample}
          </button>
        </div>

        {/* Overall Progress Hero Card */}
        <div
          className="rounded-2xl border p-4"
          style={{
            backgroundColor: 'var(--p-card)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="flex items-end justify-between">
            <div>
              <div className="text-[11px]" style={{ color: 'var(--p-text-muted)' }}>
                {t.overallProgress}
              </div>
              <div className="font-mono-data text-[28px] font-bold leading-tight text-blue-400">
                {analytics.overallProgress}%
              </div>
            </div>
            <div className="text-end">
              <div className="text-[11px]" style={{ color: 'var(--p-text-muted)' }}>
                {t.currentLevel}
              </div>
              <div className="font-display text-[15px] font-semibold" style={{ color: 'var(--p-text)' }}>
                {t.levelLabels[analytics.level]}
              </div>
            </div>
          </div>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-400 to-violet-500 transition-all duration-700"
              style={{ width: `${analytics.overallProgress}%` }}
            />
          </div>
        </div>

        {/* 2x2 Key Metrics Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { label: t.completedLessons, value: `${completedLessonsCount}/${analytics.totalSigns}` },
            { label: t.totalAttempts, value: String(analytics.totalAttempts) },
            { label: t.accuracy, value: `${analytics.accuracy}%` },
            {
              label: t.streakLabel,
              value: `${streakDays}d`,
              icon: <Flame className="h-3.5 w-3.5 text-amber-400" />,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border p-3"
              style={{
                backgroundColor: 'var(--p-card)',
                borderColor: 'var(--p-border)',
              }}
            >
              <div className="text-[10.5px]" style={{ color: 'var(--p-text-muted)' }}>
                {stat.label}
              </div>
              <div
                className="mt-1 flex items-center gap-1.5 font-mono-data text-[20px] font-bold"
                style={{ color: 'var(--p-text)' }}
              >
                {stat.icon}
                <span>{stat.value}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Accuracy Over Time Chart */}
        <div
          className="rounded-2xl border p-3.5"
          style={{
            backgroundColor: 'var(--p-card)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-display text-[13px] font-semibold" style={{ color: 'var(--p-text)' }}>
              <TrendingUp className="h-4 w-4 text-cyan-400" />
              {t.progressOverTime}
            </span>
            <span className="font-mono-data text-[10.5px] text-slate-400">7 days</span>
          </div>
          <div className="h-[145px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 6, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="accArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#7C3AED" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#94A3B8', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#94A3B8', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0C1327',
                    border: '1px solid rgba(148,163,184,0.2)',
                    borderRadius: '10px',
                    fontSize: '11px',
                    color: '#F8FAFC',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="accuracy"
                  stroke="#60A5FA"
                  strokeWidth={2.2}
                  fill="url(#accArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Personalized Recommendations (Driven by real stats) */}
        <div
          className="rounded-2xl border p-3.5"
          style={{
            backgroundColor: 'var(--p-card)',
            borderColor: 'var(--p-border)',
          }}
        >
          <h2 className="mb-2.5 font-display text-[13.5px] font-semibold" style={{ color: 'var(--p-text)' }}>
            {t.recommendations}
          </h2>
          <div className="flex flex-col gap-2">
            {analytics.recommendations.map((rec) => (
              <div
                key={rec.id}
                className="flex items-center justify-between gap-2 rounded-xl border p-2.5"
                style={{
                  backgroundColor: 'var(--p-surface-subtle)',
                  borderColor: 'var(--p-border)',
                }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[12.5px] font-semibold" style={{ color: 'var(--p-text)' }}>
                    <span>{isRtl ? rec.displayAr : rec.label}</span>
                    {rec.attempts > 0 && (
                      <span className="font-mono-data text-[11px] font-normal text-amber-400">
                        {rec.accuracy}%
                      </span>
                    )}
                  </div>
                  <p className="truncate text-[10.5px]" style={{ color: 'var(--p-text-muted)' }}>
                    {isRtl ? rec.reasonAr : rec.reasonEn}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDrillSign(rec.signId)}
                  className="flex h-8 shrink-0 items-center gap-1 rounded-lg bg-blue-600 px-2.5 text-[11px] font-semibold text-white hover:bg-blue-500 active:scale-95"
                >
                  <span>{t.drillThisSign}</span>
                  <ArrowRight className={`h-3 w-3 ${isRtl ? 'rotate-180' : ''}`} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Strongest & Weakest Sign Breakdown */}
        <div className="grid grid-cols-2 gap-2.5">
          <div
            className="rounded-2xl border p-3"
            style={{
              backgroundColor: 'var(--p-card)',
              borderColor: 'var(--p-border)',
            }}
          >
            <div className="mb-2 text-[11px] font-semibold text-emerald-400">
              {t.strongestSigns}
            </div>
            {analytics.strongest.length === 0 ? (
              <p className="text-[11px]" style={{ color: 'var(--p-text-muted)' }}>—</p>
            ) : (
              <div className="space-y-1.5">
                {analytics.strongest.map((s) => (
                  <div key={s.signId} className="flex items-center justify-between text-[11.5px]">
                    <span className="truncate font-medium" style={{ color: 'var(--p-text)' }}>
                      {isRtl ? s.displayAr : s.label}
                    </span>
                    <span className="font-mono-data text-emerald-400">{s.accuracy}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div
            className="rounded-2xl border p-3"
            style={{
              backgroundColor: 'var(--p-card)',
              borderColor: 'var(--p-border)',
            }}
          >
            <div className="mb-2 text-[11px] font-semibold text-amber-400">
              {t.weakestSigns}
            </div>
            {analytics.weakest.length === 0 ? (
              <p className="text-[11px]" style={{ color: 'var(--p-text-muted)' }}>—</p>
            ) : (
              <div className="space-y-1.5">
                {analytics.weakest.map((s) => (
                  <div key={s.signId} className="flex items-center justify-between text-[11.5px]">
                    <span className="truncate font-medium" style={{ color: 'var(--p-text)' }}>
                      {isRtl ? s.displayAr : s.label}
                    </span>
                    <span className="font-mono-data text-amber-400">{s.accuracy}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Achievement Badges */}
        <div
          className="rounded-2xl border p-3.5"
          style={{
            backgroundColor: 'var(--p-card)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="mb-2.5 flex items-center gap-1.5 font-display text-[13.5px] font-semibold" style={{ color: 'var(--p-text)' }}>
            <Award className="h-4 w-4 text-violet-400" />
            {t.achievements}
          </div>
          <div className="space-y-2.5">
            {analytics.achievements.map((ach) => (
              <div key={ach.id} className="space-y-1">
                <div className="flex items-center justify-between text-[12px]">
                  <span
                    className={`font-semibold ${ach.unlocked ? 'text-violet-400' : ''}`}
                    style={ach.unlocked ? undefined : { color: 'var(--p-text-secondary)' }}
                  >
                    {isRtl ? ach.titleAr : ach.titleEn}
                  </span>
                  <span className="font-mono-data text-[10.5px]" style={{ color: 'var(--p-text-muted)' }}>
                    {ach.progress}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full ${
                      ach.unlocked
                        ? 'bg-gradient-to-r from-violet-500 to-cyan-400'
                        : 'bg-slate-500/50'
                    }`}
                    style={{ width: `${ach.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        {activityHistory.length > 0 && (
          <div
            className="rounded-2xl border p-3.5"
            style={{
              backgroundColor: 'var(--p-card)',
              borderColor: 'var(--p-border)',
            }}
          >
            <h2 className="mb-2 font-display text-[13.5px] font-semibold" style={{ color: 'var(--p-text)' }}>
              {t.recentActivity}
            </h2>
            <div className="divide-y divide-white/8">
              {activityHistory.slice(0, 6).map((act) => (
                <div key={act.id} className="flex items-center justify-between py-2 text-[11.5px]">
                  <div className="min-w-0">
                    <span className="font-semibold" style={{ color: 'var(--p-text)' }}>
                      {isRtl ? act.displayAr : act.label}
                    </span>
                    <span className="mx-1.5 opacity-45">·</span>
                    <span style={{ color: 'var(--p-text-muted)' }}>
                      {act.result === 'correct'
                        ? isRtl
                          ? 'صحيح'
                          : 'Correct'
                        : act.result === 'incorrect'
                        ? isRtl
                          ? 'إعادة تدريب'
                          : 'Missed'
                        : isRtl
                        ? 'درس مكتمل'
                        : 'Lesson done'}
                    </span>
                  </div>
                  <span className="font-mono-data text-[10px]" style={{ color: 'var(--p-text-muted)' }}>
                    {act.isDemoData ? (isRtl ? 'تجريبي' : 'sample') : isRtl ? 'مسجّل' : 'saved'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
