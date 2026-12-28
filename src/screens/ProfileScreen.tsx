import { useState } from 'react';
import { Award, Check, Flame, LogOut, Settings } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { getText } from '../data/translations';
import type { computeAnalytics } from '../services/learningEngine';
import type { AuthProvider, Gender, Language } from '../types/signbridge';
import { getProfileAvatar } from '../utils/avatars';

interface ProfileScreenProps {
  language: Language;
  username: string;
  email: string;
  gender: Gender;
  authProvider: AuthProvider | null;
  streakDays: number;
  completedCount: number;
  analytics: ReturnType<typeof computeAnalytics>;
  onSaveName: (nextName: string) => void;
  onChangeGender: (nextGender: Gender) => void;
  onSignOut: () => void;
  onOpenSettings: () => void;
  onBack: () => void;
}

export function ProfileScreen({
  language,
  username,
  email,
  gender,
  authProvider,
  streakDays,
  completedCount,
  analytics,
  onSaveName,
  onChangeGender,
  onSignOut,
  onOpenSettings,
  onBack,
}: ProfileScreenProps) {
  const t = getText(language);
  const isRtl = language === 'ar';
  const [nameInput, setNameInput] = useState(username);
  const [savedFlash, setSavedFlash] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    onSaveName(trimmed);
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1200);
  };

  const unlocked = analytics.achievements.filter((a) => a.unlocked);

  return (
    <div className="flex flex-col">
      <ScreenHeader
        title={t.profileTitle}
        language={language}
        onBack={onBack}
        rightSlot={
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t.settingsTitle}
            className="flex h-9 w-9 items-center justify-center rounded-xl border transition-transform active:scale-95"
            style={{
              backgroundColor: 'var(--p-surface-subtle)',
              borderColor: 'var(--p-border)',
              color: 'var(--p-text)',
            }}
          >
            <Settings className="h-4 w-4" />
          </button>
        }
      />

      <div className="flex flex-col gap-3.5 px-4 pt-4 pb-4">
        {/* Profile Header Card */}
        <div
          className="flex flex-col items-center rounded-2xl border p-5 text-center"
          style={{
            backgroundColor: 'var(--p-card)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="h-20 w-20 overflow-hidden rounded-full border-2 border-blue-500/50 shadow-lg">
            <img
              src={getProfileAvatar(gender)}
              alt={username}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <h2 className="mt-3 font-display text-[18px] font-bold" style={{ color: 'var(--p-text)' }}>
            {username}
          </h2>
          {email && (
            <p className="text-[11px] text-blue-400">
              {email}
              {authProvider ? ` · ${authProvider === 'google' ? 'Gmail' : authProvider === 'apple' ? 'Apple' : 'Email'}` : ''}
            </p>
          )}
          <p className="mt-0.5 text-[11.5px]" style={{ color: 'var(--p-text-muted)' }}>
            {t.learnerRole} · {t.levelLabels[analytics.level]}
          </p>

          <div className="mt-4 grid w-full grid-cols-3 gap-2 border-t pt-3.5" style={{ borderColor: 'var(--p-border)' }}>
            <div>
              <div className="font-mono-data text-[16px] font-bold text-blue-400">
                {completedCount}
              </div>
              <div className="text-[10px]" style={{ color: 'var(--p-text-muted)' }}>
                {t.completedLessons}
              </div>
            </div>
            <div>
              <div className="font-mono-data text-[16px] font-bold text-emerald-400">
                {analytics.accuracy}%
              </div>
              <div className="text-[10px]" style={{ color: 'var(--p-text-muted)' }}>
                {t.accuracy}
              </div>
            </div>
            <div>
              <div className="flex items-center justify-center gap-0.5 font-mono-data text-[16px] font-bold text-amber-400">
                <Flame className="h-3.5 w-3.5" />
                {streakDays}
              </div>
              <div className="text-[10px]" style={{ color: 'var(--p-text-muted)' }}>
                {t.dayStreak}
              </div>
            </div>
          </div>
        </div>

        {/* Gender Avatar Switcher */}
        <div
          className="rounded-2xl border p-3.5"
          style={{
            backgroundColor: 'var(--p-card)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="mb-2 text-[11px] font-medium" style={{ color: 'var(--p-text-muted)' }}>
            {isRtl ? 'الشخصية والصورة' : 'Avatar & gender'}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(['male', 'female'] as Gender[]).map((g) => {
              const active = gender === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => onChangeGender(g)}
                  className={`flex items-center gap-2 rounded-xl border p-2 transition-all active:scale-95 ${
                    active
                      ? g === 'male'
                        ? 'border-blue-500 bg-blue-500/15'
                        : 'border-violet-500 bg-violet-500/15'
                      : 'hover:border-white/25'
                  }`}
                  style={
                    active
                      ? undefined
                      : {
                          backgroundColor: 'var(--p-surface-subtle)',
                          borderColor: 'var(--p-border)',
                        }
                  }
                >
                  <img
                    src={getProfileAvatar(g)}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-9 w-9 rounded-full object-cover"
                  />
                  <span className="text-[12px] font-semibold" style={{ color: 'var(--p-text)' }}>
                    {g === 'male' ? (isRtl ? 'ذكر' : 'Male') : isRtl ? 'أنثى' : 'Female'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Editable Display Name */}
        <form
          onSubmit={handleSave}
          className="rounded-2xl border p-3.5"
          style={{
            backgroundColor: 'var(--p-card)',
            borderColor: 'var(--p-border)',
          }}
        >
          <label
            htmlFor="profile-name"
            className="mb-1.5 block text-[11px] font-medium"
            style={{ color: 'var(--p-text-muted)' }}
          >
            {t.editName}
          </label>
          <div className="flex items-center gap-2">
            <input
              id="profile-name"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="min-w-0 flex-1 rounded-xl border px-3 py-2 text-[12.5px] focus:outline-none focus:ring-2 focus:ring-blue-500"
              style={{
                backgroundColor: 'var(--p-input-bg)',
                borderColor: 'var(--p-border)',
                color: 'var(--p-text)',
              }}
            />
            <button
              type="submit"
              className="flex h-9 shrink-0 items-center gap-1 rounded-xl bg-blue-600 px-3 text-[12px] font-semibold text-white transition-colors hover:bg-blue-500 active:scale-95"
            >
              {savedFlash && <Check className="h-3.5 w-3.5" />}
              <span>{t.saveName}</span>
            </button>
          </div>
        </form>

        {/* Achievements Preview */}
        <div
          className="rounded-2xl border p-3.5"
          style={{
            backgroundColor: 'var(--p-card)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="mb-2.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-display text-[13.5px] font-semibold" style={{ color: 'var(--p-text)' }}>
              <Award className="h-4 w-4 text-violet-400" />
              {t.achievements}
            </span>
            <span className="font-mono-data text-[11px] text-slate-400">
              {unlocked.length}/{analytics.achievements.length}
            </span>
          </div>
          <div className="space-y-2">
            {analytics.achievements.map((ach) => (
              <div
                key={ach.id}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-[12px] ${
                  ach.unlocked ? 'border-violet-500/35 bg-violet-500/10' : 'opacity-65'
                }`}
                style={ach.unlocked ? undefined : { borderColor: 'var(--p-border)' }}
              >
                <div className="min-w-0">
                  <div className="font-semibold" style={{ color: 'var(--p-text)' }}>
                    {isRtl ? ach.titleAr : ach.titleEn}
                  </div>
                  <div className="truncate text-[10.5px]" style={{ color: 'var(--p-text-muted)' }}>
                    {isRtl ? ach.descAr : ach.descEn}
                  </div>
                </div>
                <span className="font-mono-data shrink-0 text-[11px] text-violet-400">
                  {ach.unlocked ? '✓' : `${ach.progress}%`}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border text-[12px] font-semibold transition-all active:scale-95"
            style={{
              backgroundColor: 'var(--p-card)',
              borderColor: 'var(--p-border)',
              color: 'var(--p-text)',
            }}
          >
            <Settings className="h-4 w-4 text-blue-400" />
            <span>{t.settingsTitle}</span>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 text-[12px] font-semibold text-rose-400 transition-all hover:bg-rose-500/18 active:scale-95"
          >
            <LogOut className="h-4 w-4" />
            <span>{isRtl ? 'تسجيل الخروج' : 'Sign Out'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
