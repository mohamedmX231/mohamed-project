import { useEffect, useState } from 'react';
import { Bell, Cpu, Globe, Moon, RotateCcw, Sun, Volume2 } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { getText } from '../data/translations';
import { PYTHON_MODEL_METADATA } from '../services/aiBridge';
import type { AppSettings, Language } from '../types/signbridge';

interface SettingsScreenProps {
  settings: AppSettings;
  onUpdate: (partial: Partial<AppSettings>) => void;
  onResetProgress: () => void;
  onBack: () => void;
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <span className="text-[12.5px] font-medium" style={{ color: 'var(--p-text)' }}>
        {label}
      </span>
      <button
        type="button"
        dir="ltr"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
          checked ? 'bg-blue-600' : 'bg-slate-600/60'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? 'translate-x-[22px] left-0' : 'translate-x-[2px] left-0'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsScreen({
  settings,
  onUpdate,
  onResetProgress,
  onBack,
}: SettingsScreenProps) {
  const t = getText(settings.language);
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [mics, setMics] = useState<MediaDeviceInfo[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        if (!navigator.mediaDevices?.enumerateDevices) return;
        const devs = await navigator.mediaDevices.enumerateDevices();
        setCameras(devs.filter((d) => d.kind === 'videoinput'));
        setMics(devs.filter((d) => d.kind === 'audioinput'));
      } catch {
        // Ignore if permissions unavailable
      }
    };
    load();
  }, []);

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 3000);
      return;
    }
    onResetProgress();
    setConfirmReset(false);
  };

  return (
    <div className="flex flex-col">
      <ScreenHeader
        title={t.settingsTitle}
        language={settings.language}
        onBack={onBack}
      />

      <div className="flex flex-col gap-3.5 px-4 pt-3 pb-4">
        {/* Language EN / AR RTL Switch */}
        <div
          className="rounded-2xl border p-3.5"
          style={{
            backgroundColor: 'var(--p-card)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="mb-2.5 flex items-center gap-2 text-[12px] font-semibold text-blue-400">
            <Globe className="h-4 w-4" />
            <span>{t.languageLabel}</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 rounded-xl p-1" style={{ backgroundColor: 'var(--p-surface-subtle)' }}>
            {(['en', 'ar'] as Language[]).map((lang) => {
              const active = settings.language === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onUpdate({ language: lang })}
                  className={`h-9 rounded-lg text-[12px] font-semibold transition-all ${
                    active ? 'bg-blue-600 text-white shadow-sm' : 'opacity-75'
                  }`}
                  style={active ? undefined : { color: 'var(--p-text-secondary)' }}
                >
                  {lang === 'en' ? 'English (LTR)' : 'العربية (RTL)'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Appearance */}
        <div
          className="rounded-2xl border px-3.5 py-2.5"
          style={{
            backgroundColor: 'var(--p-card)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="mb-1 flex items-center gap-2 text-[12px] font-semibold text-violet-400">
            {settings.darkMode ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            <span>{t.appearance}</span>
          </div>
          <ToggleRow
            label={t.darkMode}
            checked={settings.darkMode}
            onChange={(val) => onUpdate({ darkMode: val })}
          />
          <ToggleRow
            label={t.highContrast}
            checked={settings.highContrastLandmarks}
            onChange={(val) => onUpdate({ highContrastLandmarks: val })}
          />
          <ToggleRow
            label={t.largeText}
            checked={settings.largeText}
            onChange={(val) => onUpdate({ largeText: val })}
          />
        </div>

        {/* Sound & Speech */}
        <div
          className="rounded-2xl border px-3.5 py-2.5"
          style={{
            backgroundColor: 'var(--p-card)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="mb-1 flex items-center gap-2 text-[12px] font-semibold text-cyan-400">
            <Volume2 className="h-4 w-4" />
            <span>{t.soundSpeech}</span>
          </div>
          <ToggleRow
            label={t.autoSpeak}
            checked={settings.speechEnabled}
            onChange={(val) => onUpdate({ speechEnabled: val })}
          />
          <ToggleRow
            label={t.haptics}
            checked={settings.hapticFeedback}
            onChange={(val) => onUpdate({ hapticFeedback: val })}
          />
          <div className="py-2">
            <div className="mb-1 flex items-center justify-between text-[12px]">
              <span style={{ color: 'var(--p-text-secondary)' }}>{t.speechRate}</span>
              <span className="font-mono-data text-blue-400">
                {settings.speechRate.toFixed(1)}×
              </span>
            </div>
            <input
              type="range"
              min="0.6"
              max="1.5"
              step="0.1"
              value={settings.speechRate}
              onChange={(e) => onUpdate({ speechRate: Number(e.target.value) })}
              className="w-full accent-blue-500"
            />
          </div>
        </div>

        {/* Devices */}
        <div
          className="space-y-2.5 rounded-2xl border p-3.5"
          style={{
            backgroundColor: 'var(--p-card)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="text-[12px] font-semibold text-blue-400">{t.devices}</div>
          <div>
            <label htmlFor="s-cam" className="mb-1 block text-[11px]" style={{ color: 'var(--p-text-muted)' }}>
              {t.cameraSelect}
            </label>
            <select
              id="s-cam"
              value={settings.selectedCameraId}
              onChange={(e) => onUpdate({ selectedCameraId: e.target.value })}
              className="w-full rounded-xl border px-2.5 py-2 text-[11.5px]"
              style={{
                backgroundColor: 'var(--p-input-bg)',
                borderColor: 'var(--p-border)',
                color: 'var(--p-text)',
              }}
            >
              <option value="">System default camera</option>
              {cameras.map((c, i) => (
                <option key={c.deviceId || i} value={c.deviceId}>
                  {c.label || `Camera ${i + 1}`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="s-mic" className="mb-1 block text-[11px]" style={{ color: 'var(--p-text-muted)' }}>
              {t.microphoneLabel}
            </label>
            <select
              id="s-mic"
              value={settings.selectedMicId}
              onChange={(e) => onUpdate({ selectedMicId: e.target.value })}
              className="w-full rounded-xl border px-2.5 py-2 text-[11.5px]"
              style={{
                backgroundColor: 'var(--p-input-bg)',
                borderColor: 'var(--p-border)',
                color: 'var(--p-text)',
              }}
            >
              <option value="">System default microphone</option>
              {mics.map((m, i) => (
                <option key={m.deviceId || i} value={m.deviceId}>
                  {m.label || `Microphone ${i + 1}`}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Notifications */}
        <div
          className="rounded-2xl border px-3.5 py-2.5"
          style={{
            backgroundColor: 'var(--p-card)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="mb-1 flex items-center gap-2 text-[12px] font-semibold text-amber-400">
            <Bell className="h-4 w-4" />
            <span>{t.notifications}</span>
          </div>
          <ToggleRow
            label={t.notifications}
            checked={settings.notificationsEnabled}
            onChange={(val) => onUpdate({ notificationsEnabled: val })}
          />
          {settings.notificationsEnabled && (
            <div className="flex items-center justify-between py-1.5 text-[12px]">
              <span style={{ color: 'var(--p-text-secondary)' }}>Reminder time</span>
              <input
                type="time"
                value={settings.dailyReminderTime}
                onChange={(e) => onUpdate({ dailyReminderTime: e.target.value })}
                className="rounded-lg border px-2 py-1 font-mono-data text-[11px]"
                style={{
                  backgroundColor: 'var(--p-input-bg)',
                  borderColor: 'var(--p-border)',
                  color: 'var(--p-text)',
                }}
              />
            </div>
          )}
        </div>

        {/* Python AI Backend Integration Point */}
        <div
          className="rounded-2xl border p-3.5"
          style={{
            backgroundColor: 'var(--p-card)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="flex items-center gap-2 text-[12px] font-semibold text-emerald-400">
            <Cpu className="h-4 w-4" />
            <span>{t.backendSection}</span>
          </div>
          <p className="mt-1 text-[10.5px] leading-relaxed" style={{ color: 'var(--p-text-muted)' }}>
            {t.backendHint}
          </p>
          <div className="mt-2 font-mono-data text-[10px] leading-relaxed text-slate-400">
            <div>{PYTHON_MODEL_METADATA.framework}</div>
            <div>{PYTHON_MODEL_METADATA.features}</div>
            <div>Test accuracy: {PYTHON_MODEL_METADATA.testAccuracy}%</div>
          </div>
          <input
            type="url"
            value={settings.pythonBackendUrl}
            onChange={(e) => onUpdate({ pythonBackendUrl: e.target.value })}
            className="mt-2 w-full rounded-xl border px-3 py-2 font-mono-data text-[11px]"
            style={{
              backgroundColor: 'var(--p-input-bg)',
              borderColor: 'var(--p-border)',
              color: 'var(--p-text)',
            }}
            placeholder="http://localhost:8000"
          />
        </div>

        {/* Reset Progress Button */}
        <button
          type="button"
          onClick={handleReset}
          className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-[12px] font-semibold transition-all active:scale-95 ${
            confirmReset
              ? 'border-rose-500 bg-rose-600 text-white'
              : 'border-rose-500/35 text-rose-400 hover:bg-rose-500/10'
          }`}
        >
          <RotateCcw className="h-4 w-4" />
          <span>{confirmReset ? t.confirmReset : t.resetProgress}</span>
        </button>
      </div>
    </div>
  );
}
