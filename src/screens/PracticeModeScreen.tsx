import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  ChevronRight,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { AslHandIllustration } from '../components/AslHandIllustration';
import { HandLandmarkCanvas } from '../components/HandLandmarkCanvas';
import { ScreenHeader } from '../components/ScreenHeader';
import { ALL_SIGNS, findSignById } from '../data/aslData';
import { getText } from '../data/translations';
import { generateLandmarksFromPose } from '../services/aiBridge';
import type {
  AppSettings,
  DynamicIslandEvent,
  Language,
  Recommendation,
} from '../types/signbridge';
import {
  attachStreamToVideo,
  describeMediaError,
  requestCameraStream,
} from '../utils/mediaDevices';

interface PracticeModeScreenProps {
  language: Language;
  settings: AppSettings;
  initialSignId?: string | null;
  recommendations: Recommendation[];
  onRecordAttempt: (signId: string, correct: boolean) => void;
  onBack: () => void;
  onIslandEvent: (evt: DynamicIslandEvent | null) => void;
}

export function PracticeModeScreen({
  language,
  settings,
  initialSignId,
  recommendations,
  onRecordAttempt,
  onBack,
  onIslandEvent,
}: PracticeModeScreenProps) {
  const t = getText(language);
  const isRtl = language === 'ar';
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [adaptiveOnly, setAdaptiveOnly] = useState(false);
  const [currentSignId, setCurrentSignId] = useState<string>(
    initialSignId || recommendations[0]?.signId || 'A'
  );
  const [sessionScore, setSessionScore] = useState(0);
  const [sessionAttempts, setSessionAttempts] = useState(0);
  const [feedback, setFeedback] = useState<{
    kind: 'correct' | 'incorrect';
    text: string;
    detected: string;
  } | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (initialSignId) setCurrentSignId(initialSignId);
  }, [initialSignId]);

  useEffect(() => {
    const id = window.setInterval(() => setTick((v) => v + 1), 220);
    return () => {
      window.clearInterval(id);
      if (streamRef.current) streamRef.current.getTracks().forEach((tr) => tr.stop());
      onIslandEvent(null);
    };
  }, [onIslandEvent]);

  const targetSign = useMemo(
    () => findSignById(currentSignId) ?? ALL_SIGNS[0],
    [currentSignId]
  );

  const landmarks = useMemo(
    () => generateLandmarksFromPose(targetSign.pose, tick * 0.25),
    [targetSign.pose, tick]
  );

  const practicePool = useMemo(() => {
    if (adaptiveOnly && recommendations.length > 0) {
      return recommendations.map((r) => findSignById(r.signId)).filter(Boolean) as typeof ALL_SIGNS;
    }
    return ALL_SIGNS.slice(0, 32);
  }, [adaptiveOnly, recommendations]);

  const toggleCamera = async () => {
    setCameraError(null);
    if (cameraOn) {
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setCameraOn(false);
      onIslandEvent(null);
      return;
    }
    setCameraLoading(true);
    try {
      const stream = await requestCameraStream(settings.selectedCameraId || undefined);
      streamRef.current = stream;
      const [track] = stream.getVideoTracks();
      if (track) {
        track.onended = () => {
          setCameraOn(false);
          onIslandEvent(null);
        };
      }
      await attachStreamToVideo(videoRef.current, stream);
      setCameraOn(true);
      onIslandEvent({ title: t.cameraActive, kind: 'camera' });
    } catch (err) {
      setCameraOn(false);
      const info = describeMediaError(err, 'camera', language);
      setCameraError(info.message);
      onIslandEvent({
        title: language === 'ar' ? 'تحقق من إذن الكاميرا' : 'Check camera access',
        kind: 'warning',
      });
    } finally {
      setCameraLoading(false);
    }
  };

  const evaluateAttempt = (isMatch: boolean) => {
    setSessionAttempts((v) => v + 1);
    onRecordAttempt(targetSign.id, isMatch);

    if (isMatch) {
      setSessionScore((v) => v + 1);
      const text = sessionAttempts >= 2 ? t.feedbackImprove : t.feedbackCorrect;
      setFeedback({
        kind: 'correct',
        text,
        detected: targetSign.label,
      });
      onIslandEvent({ title: `${targetSign.label} · ${t.feedbackCorrect}`, kind: 'success' });
    } else {
      const wrongAlt =
        ALL_SIGNS.find((s) => s.id !== targetSign.id && s.category === targetSign.category)?.label ??
        'S';
      const text = sessionAttempts >= 1 ? t.feedbackMore : t.feedbackRetry;
      setFeedback({
        kind: 'incorrect',
        text,
        detected: wrongAlt,
      });
      onIslandEvent({ title: `${targetSign.label} · Try again`, kind: 'warning' });
    }
  };

  const handleNext = () => {
    setFeedback(null);
    if (practicePool.length === 0) return;
    const idx = practicePool.findIndex((s) => s.id === targetSign.id);
    const next = practicePool[(idx + 1) % practicePool.length];
    setCurrentSignId(next.id);
  };

  return (
    <div className="flex flex-col">
      <ScreenHeader
        title={t.practiceTitle}
        subtitle={`${t.score}: ${sessionScore} · ${t.attempts}: ${sessionAttempts}`}
        language={language}
        onBack={onBack}
      />

      <div className="flex flex-col gap-3.5 px-4 pt-3 pb-4">
        {/* Adaptive Mode Toggle */}
        <div
          className="grid grid-cols-2 gap-1 rounded-xl p-1"
          style={{ backgroundColor: 'var(--p-surface-subtle)' }}
        >
          <button
            type="button"
            onClick={() => setAdaptiveOnly(false)}
            className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-all ${
              !adaptiveOnly ? 'bg-blue-600 text-white shadow-sm' : 'opacity-75'
            }`}
            style={!adaptiveOnly ? undefined : { color: 'var(--p-text-secondary)' }}
          >
            {t.standardMode}
          </button>
          <button
            type="button"
            onClick={() => {
              setAdaptiveOnly(true);
              if (recommendations[0]) {
                setCurrentSignId(recommendations[0].signId);
                setFeedback(null);
              }
            }}
            className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-all ${
              adaptiveOnly ? 'bg-violet-600 text-white shadow-sm' : 'opacity-75'
            }`}
            style={adaptiveOnly ? undefined : { color: 'var(--p-text-secondary)' }}
          >
            <Sparkles className="h-3 w-3" />
            <span className="truncate">{t.weakFocusMode}</span>
          </button>
        </div>

        {/* Target Sign + Reference Guide */}
        <div
          className="flex items-center justify-between gap-3 rounded-2xl border p-3.5"
          style={{
            backgroundColor: 'var(--p-card)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-blue-400">{t.targetSign}</div>
            <div
              className="mt-0.5 font-display text-[28px] font-bold leading-tight"
              style={{ color: 'var(--p-text)' }}
            >
              {isRtl ? targetSign.displayAr : targetSign.label}
            </div>
            <p className="mt-1 text-[11px] leading-snug" style={{ color: 'var(--p-text-muted)' }}>
              {isRtl ? targetSign.explanationAr : targetSign.explanationEn}
            </p>
          </div>
          <AslHandIllustration signId={targetSign.id} pose={targetSign.pose} label={targetSign.label} size="md" />
        </div>

        {/* Live Camera / Landmark Evaluation Viewport */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-indigo-500/25 bg-[#060B18]">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`h-full w-full -scale-x-100 object-cover ${
              cameraOn ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <div className="absolute inset-0">
            <HandLandmarkCanvas
              landmarks={landmarks}
              highContrast={settings.highContrastLandmarks}
            />
          </div>

          <button
            type="button"
            disabled={cameraLoading}
            onClick={toggleCamera}
            className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-lg bg-black/65 px-2.5 py-1.5 text-[10.5px] font-medium text-white backdrop-blur-md hover:bg-black/85 disabled:opacity-60"
          >
            {cameraOn ? (
              <CameraOff className="h-3.5 w-3.5 text-rose-400" />
            ) : (
              <Camera className="h-3.5 w-3.5 text-blue-400" />
            )}
            <span>
              {cameraLoading
                ? language === 'ar'
                  ? 'جارٍ...'
                  : 'Starting...'
                : cameraOn
                ? t.stopCamera
                : t.startCamera}
            </span>
          </button>

          <div className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-lg bg-black/65 px-2 py-1 text-[10px] font-mono-data text-slate-200 backdrop-blur-md">
            Demo evaluation · Saves to learning engine
          </div>
        </div>

        {cameraError && (
          <p className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-[11px] leading-snug text-amber-300">
            {cameraError}
          </p>
        )}

        {/* Feedback Banner */}
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex items-start gap-2.5 rounded-2xl border p-3 ${
              feedback.kind === 'correct'
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                : 'border-amber-400/40 bg-amber-500/15 text-amber-200'
            }`}
          >
            {feedback.kind === 'correct' ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            ) : (
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            )}
            <div className="min-w-0 text-[12px]">
              <div className="font-semibold">{feedback.text}</div>
              <div className="mt-0.5 text-[11px] opacity-80">
                {t.recognizedSign}: <span className="font-mono-data font-semibold">{feedback.detected}</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Evaluation Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => evaluateAttempt(true)}
            className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-[12px] font-semibold text-white shadow-md transition-transform active:scale-95"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{t.simulateCorrect}</span>
          </button>
          <button
            type="button"
            onClick={() => evaluateAttempt(false)}
            className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-amber-600/90 text-[12px] font-semibold text-white shadow-md transition-transform active:scale-95"
          >
            <XCircle className="h-4 w-4" />
            <span>{t.simulateMiss}</span>
          </button>
        </div>

        {/* Try Again / Next Exercise */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="flex h-10 items-center justify-center gap-1.5 rounded-xl border text-[12px] font-semibold transition-all active:scale-95"
            style={{
              backgroundColor: 'var(--p-surface-subtle)',
              borderColor: 'var(--p-border)',
              color: 'var(--p-text-secondary)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.tryAgain}</span>
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-blue-600 text-[12px] font-semibold text-white transition-all hover:bg-blue-500 active:scale-95"
          >
            <span>{t.nextExercise}</span>
            <ChevronRight className={`h-4 w-4 ${isRtl ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
}
