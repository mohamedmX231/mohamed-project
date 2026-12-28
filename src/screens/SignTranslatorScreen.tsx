import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Camera,
  CameraOff,
  Delete,
  Eye,
  EyeOff,
  Info,
  Plus,
  Space,
  Trash2,
  Volume2,
} from 'lucide-react';
import { HandLandmarkCanvas } from '../components/HandLandmarkCanvas';
import { ScreenHeader } from '../components/ScreenHeader';
import { ALPHABET_ONLY, findSignById } from '../data/aslData';
import { getText } from '../data/translations';
import {
  generateLandmarksFromPose,
  predictSignFromLandmarks,
  speakText,
} from '../services/aiBridge';
import type {
  AppSettings,
  DynamicIslandEvent,
  HandLandmark,
  Language,
  SignPrediction,
} from '../types/signbridge';
import {
  attachStreamToVideo,
  describeMediaError,
  requestCameraStream,
} from '../utils/mediaDevices';

interface SignTranslatorScreenProps {
  language: Language;
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onBack: () => void;
  onIslandEvent: (evt: DynamicIslandEvent | null) => void;
}

export function SignTranslatorScreen({
  language,
  settings,
  onUpdateSettings,
  onBack,
  onIslandEvent,
}: SignTranslatorScreenProps) {
  const t = getText(language);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [showOverlay, setShowOverlay] = useState(true);
  const [selectedSimId, setSelectedSimId] = useState<string>('A');
  const [landmarks, setLandmarks] = useState<HandLandmark[]>(() =>
    generateLandmarksFromPose(findSignById('A')!.pose, 0)
  );
  const [prediction, setPrediction] = useState<SignPrediction | null>(null);
  const [transcript, setTranscript] = useState<string>('HELLO ');
  const [jitterTick, setJitterTick] = useState(0);

  // Enumerate cameras safely
  const refreshDevices = useCallback(async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      const all = await navigator.mediaDevices.enumerateDevices();
      const vids = all.filter((d) => d.kind === 'videoinput');
      setCameras(vids);
    } catch {
      // Ignore quietly
    }
  }, []);

  useEffect(() => {
    refreshDevices();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
      }
      onIslandEvent(null);
    };
  }, [refreshDevices, onIslandEvent]);

  // Animate gentle hand tracking pulse & update simulated inference
  useEffect(() => {
    const id = window.setInterval(() => {
      setJitterTick((v) => v + 1);
    }, 180);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const sign = findSignById(selectedSimId) ?? ALPHABET_ONLY[0];
    const nextLm = generateLandmarksFromPose(sign.pose, jitterTick * 0.25);
    setLandmarks(nextLm);
  }, [selectedSimId, jitterTick]);

  // Run prediction when simulated/selected sign changes
  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const sign = findSignById(selectedSimId) ?? ALPHABET_ONLY[0];
      const lm = generateLandmarksFromPose(sign.pose, 0);
      const pred = await predictSignFromLandmarks(lm, sign.id, settings.pythonBackendUrl);
      if (!cancelled) {
        setPrediction(pred);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [selectedSimId, settings.pythonBackendUrl]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    onIslandEvent(null);
  }, [onIslandEvent]);

  const startCamera = useCallback(
    async (deviceId?: string) => {
      setCameraError(null);
      setCameraLoading(true);
      try {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((tr) => tr.stop());
          streamRef.current = null;
        }
        const stream = await requestCameraStream(deviceId);
        streamRef.current = stream;
        const [videoTrack] = stream.getVideoTracks();
        if (videoTrack) {
          videoTrack.onended = () => {
            setCameraActive(false);
            onIslandEvent(null);
          };
        }
        await attachStreamToVideo(videoRef.current, stream);
        setCameraActive(true);
        refreshDevices();
        onIslandEvent({ title: t.cameraActive, kind: 'camera' });
      } catch (err) {
        setCameraActive(false);
        const info = describeMediaError(err, 'camera', language);
        setCameraError(info.message);
        onIslandEvent({
          title: language === 'ar' ? 'تحقق من إذن الكاميرا' : 'Check camera access',
          kind: 'warning',
        });
      } finally {
        setCameraLoading(false);
      }
    },
    [language, onIslandEvent, refreshDevices, t.cameraActive]
  );

  const handleCameraChange = (nextId: string) => {
    onUpdateSettings({ selectedCameraId: nextId });
    if (cameraActive) {
      startCamera(nextId || undefined);
    }
  };

  const handleAppendSign = () => {
    const label = prediction?.label ?? selectedSimId;
    setTranscript((prev) => prev + label);
    if (settings.speechEnabled && label.length === 1) {
      speakText(label, settings.speechRate, 'en-US');
    }
    onIslandEvent({ title: `Added "${label}"`, kind: 'success' });
    window.setTimeout(() => {
      onIslandEvent(cameraActive ? { title: t.cameraActive, kind: 'camera' } : null);
    }, 1100);
  };

  const handleSpeak = () => {
    if (!transcript.trim()) return;
    speakText(transcript.trim(), settings.speechRate, 'en-US');
    onIslandEvent({ title: t.speakText, kind: 'info' });
    window.setTimeout(() => {
      onIslandEvent(cameraActive ? { title: t.cameraActive, kind: 'camera' } : null);
    }, 1400);
  };

  const confidencePct = Math.round((prediction?.confidence ?? 0.87) * 100);

  return (
    <div className="flex flex-col">
      <ScreenHeader
        title={t.signTitle}
        subtitle={t.signSub}
        language={language}
        onBack={onBack}
        rightSlot={
          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
              cameraActive ? 'text-emerald-400' : 'text-slate-400'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                cameraActive ? 'bg-emerald-400' : 'bg-slate-500'
              }`}
            />
            {cameraActive ? t.cameraActive : t.cameraStandby}
          </span>
        }
      />

      <div className="flex flex-col gap-3.5 px-4 pt-3.5 pb-4">
        {/* Large Live Camera + 21-Point Landmark Preview */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-blue-500/25 bg-[#060B18] shadow-lg">
          {/* Subtle CV background grid when camera is standby */}
          <div
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                'linear-gradient(rgba(59,130,246,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.18) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />

          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`h-full w-full -scale-x-100 object-cover transition-opacity duration-300 ${
              cameraActive ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* 21-Point MediaPipe Landmark Canvas (red dots, green bones) */}
          {showOverlay && (
            <div className="absolute inset-0">
              <HandLandmarkCanvas
                landmarks={landmarks}
                highContrast={settings.highContrastLandmarks}
                showIndices={true}
              />
            </div>
          )}

          {/* Top scrim metadata */}
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/75 to-transparent px-3 py-2 text-[10px] font-mono-data text-slate-200">
            <span>21 Landmarks · Red/Green</span>
            <span>{prediction?.latencyMs ?? 18}ms</span>
          </div>

          {/* Toggle 21-point overlay */}
          <button
            type="button"
            onClick={() => setShowOverlay((v) => !v)}
            className="absolute bottom-2.5 right-2.5 flex items-center gap-1 rounded-lg bg-black/65 px-2 py-1 text-[10.5px] font-medium text-slate-200 backdrop-blur-md transition-colors hover:bg-black/85"
          >
            {showOverlay ? <Eye className="h-3.5 w-3.5 text-emerald-400" /> : <EyeOff className="h-3.5 w-3.5 text-slate-400" />}
            <span>{t.landmarksToggle}</span>
          </button>

          {/* Compact source label on bottom-left */}
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-lg bg-black/65 px-2 py-1 text-[10px] font-medium text-cyan-200 backdrop-blur-md">
            {cameraActive ? 'Live Feed + Demo Sim' : t.simModeBtn}
          </div>
        </div>

        {/* Honest Python Backend Notice */}
        <div
          className="flex items-start gap-2 rounded-xl border px-3 py-2 text-[10.5px] leading-snug"
          style={{
            backgroundColor: 'var(--p-surface-subtle)',
            borderColor: 'var(--p-border)',
            color: 'var(--p-text-muted)',
          }}
        >
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
          <span>{cameraError ?? t.demoModeNotice}</span>
        </div>

        {/* Primary Camera Controls */}
        <div className="grid grid-cols-2 gap-2">
          {!cameraActive ? (
            <button
              type="button"
              disabled={cameraLoading}
              onClick={() => startCamera(settings.selectedCameraId || undefined)}
              className="flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-[12.5px] font-semibold text-white shadow-md shadow-blue-600/25 transition-transform active:scale-95 disabled:opacity-60"
            >
              <Camera className="h-4 w-4" />
              <span>
                {cameraLoading
                  ? language === 'ar'
                    ? 'جارٍ التشغيل...'
                    : 'Starting...'
                  : t.startCamera}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopCamera}
              className="flex h-11 items-center justify-center gap-2 rounded-xl bg-rose-600 text-[12.5px] font-semibold text-white shadow-md transition-transform active:scale-95"
            >
              <CameraOff className="h-4 w-4" />
              <span>{t.stopCamera}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleAppendSign}
            className="flex h-11 items-center justify-center gap-1.5 rounded-xl border text-[12.5px] font-semibold transition-transform active:scale-95"
            style={{
              backgroundColor: 'var(--p-card)',
              borderColor: 'var(--p-border-strong)',
              color: 'var(--p-text)',
            }}
          >
            <Plus className="h-4 w-4 text-blue-400" />
            <span>{t.addLetter}</span>
          </button>
        </div>

        {/* Optional Camera Device Selector */}
        {cameras.length > 0 && (
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="camera-select"
              className="shrink-0 text-[11px] font-medium"
              style={{ color: 'var(--p-text-muted)' }}
            >
              {t.cameraSelect}
            </label>
            <select
              id="camera-select"
              value={settings.selectedCameraId}
              onChange={(e) => handleCameraChange(e.target.value)}
              className="min-w-0 flex-1 truncate rounded-lg border px-2.5 py-1.5 text-[11px] focus:outline-none focus:ring-2 focus:ring-blue-500"
              style={{
                backgroundColor: 'var(--p-input-bg)',
                borderColor: 'var(--p-border)',
                color: 'var(--p-text)',
              }}
            >
              <option value="">Default camera</option>
              {cameras.map((cam, idx) => (
                <option key={cam.deviceId || idx} value={cam.deviceId}>
                  {cam.label || `Camera ${idx + 1}`}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Real-Time Prediction Readout Card */}
        <div
          className="rounded-2xl border p-3.5"
          style={{
            backgroundColor: 'var(--p-card)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[11px]" style={{ color: 'var(--p-text-muted)' }}>
                {t.recognizedSign}
              </div>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span className="font-display text-[32px] font-bold leading-none text-blue-400">
                  {prediction?.label ?? selectedSimId}
                </span>
                <span className="text-[11.5px]" style={{ color: 'var(--p-text-secondary)' }}>
                  {language === 'ar' ? prediction?.displayAr : `ASL Letter`}
                </span>
              </div>
            </div>

            <div className="text-end">
              <div className="text-[11px]" style={{ color: 'var(--p-text-muted)' }}>
                {t.confidence}
              </div>
              <div className="font-mono-data text-[20px] font-semibold text-emerald-400">
                {confidencePct}%
              </div>
              {prediction && prediction.topAlternatives.length > 0 && (
                <div className="font-mono-data text-[10px]" style={{ color: 'var(--p-text-muted)' }}>
                  {prediction.topAlternatives
                    .map((a) => `${a.label} ${Math.round(a.confidence * 100)}%`)
                    .join(' · ')}
                </div>
              )}
            </div>
          </div>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400"
              initial={false}
              animate={{ width: `${confidencePct}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Interactive A–Z Landmark Simulator Strip */}
        <div>
          <div className="mb-2 text-[11px] font-medium" style={{ color: 'var(--p-text-muted)' }}>
            {t.simulatePrompt}
          </div>
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            {ALPHABET_ONLY.map((item) => {
              const active = selectedSimId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedSimId(item.id)}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-[13px] font-semibold transition-all active:scale-95 ${
                    active
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                      : 'border hover:border-blue-500/40'
                  }`}
                  style={
                    active
                      ? undefined
                      : {
                          backgroundColor: 'var(--p-card)',
                          borderColor: 'var(--p-border)',
                          color: 'var(--p-text-secondary)',
                        }
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Recognized Sentence Builder + Speech Output */}
        <div
          className="rounded-2xl border p-3.5"
          style={{
            backgroundColor: 'var(--p-card)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-medium" style={{ color: 'var(--p-text-muted)' }}>
              {t.transcriptLabel}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setTranscript((p) => p + ' ')}
                aria-label={t.addSpace}
                className="flex h-7 items-center gap-1 rounded-lg px-2 text-[10.5px] font-medium transition-colors hover:bg-white/10"
                style={{ color: 'var(--p-text-secondary)' }}
              >
                <Space className="h-3.5 w-3.5" />
                <span>{t.addSpace}</span>
              </button>
              <button
                type="button"
                onClick={() => setTranscript((p) => p.slice(0, -1))}
                aria-label={t.backspace}
                className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:bg-white/10"
                style={{ color: 'var(--p-text-secondary)' }}
              >
                <Delete className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div
            className="min-h-[54px] rounded-xl border px-3 py-2 font-display text-[15px] font-medium tracking-wide break-words"
            style={{
              backgroundColor: 'var(--p-input-bg)',
              borderColor: 'var(--p-border)',
              color: transcript ? 'var(--p-text)' : 'var(--p-text-muted)',
            }}
          >
            {transcript || t.transcriptPlaceholder}
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleSpeak}
              disabled={!transcript.trim()}
              className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-violet-600 text-[12px] font-semibold text-white transition-all hover:bg-violet-500 active:scale-95 disabled:opacity-40"
            >
              <Volume2 className="h-4 w-4" />
              <span>{t.speakText}</span>
            </button>
            <button
              type="button"
              onClick={() => setTranscript('')}
              className="flex h-10 items-center justify-center gap-1.5 rounded-xl border text-[12px] font-semibold transition-all active:scale-95"
              style={{
                backgroundColor: 'var(--p-surface-subtle)',
                borderColor: 'var(--p-border)',
                color: 'var(--p-text-secondary)',
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.clearText}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
