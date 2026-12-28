import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Send,
  Trash2,
} from 'lucide-react';
import { AslHandIllustration } from '../components/AslHandIllustration';
import { ScreenHeader } from '../components/ScreenHeader';
import { QUICK_VOICE_PHRASES, textToSignSequence } from '../data/aslData';
import { getText } from '../data/translations';
import type { DynamicIslandEvent, Gender, Language, SignEntry } from '../types/signbridge';
import { getSignerAvatar } from '../utils/avatars';
import { describeMediaError, requestMicrophoneStream } from '../utils/mediaDevices';

interface VoiceTranslatorScreenProps {
  language: Language;
  gender: Gender;
  onBack: () => void;
  onIslandEvent: (evt: DynamicIslandEvent | null) => void;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function VoiceTranslatorScreen({
  language,
  gender,
  onBack,
  onIslandEvent,
}: VoiceTranslatorScreenProps) {
  const t = getText(language);
  const isRtl = language === 'ar';

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const fatalRecogErrRef = useRef(false);

  const [listening, setListening] = useState(false);
  const [micLoading, setMicLoading] = useState(false);
  const [micLevel, setMicLevel] = useState(0); // 0..1 real live volume meter
  const [speechLang, setSpeechLang] = useState<'en-US' | 'ar-AE'>(
    language === 'ar' ? 'ar-AE' : 'en-US'
  );
  const [micNote, setMicNote] = useState<string | null>(null);
  const [inputText, setInputText] = useState('Hello, thank you for helping');
  const [sequence, setSequence] = useState<SignEntry[]>(() =>
    textToSignSequence('Hello, thank you for helping')
  );
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(true);

  const activeSign = sequence[activeIdx] ?? null;

  // Cycle through actual matched ASL sign sequence during playback
  useEffect(() => {
    if (!playing || sequence.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % sequence.length);
    }, 1500);
    return () => window.clearInterval(id);
  }, [playing, sequence.length]);

  const stopAllAudio = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore already stopped
    }
    recognitionRef.current = null;

    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((tr) => tr.stop());
      micStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setMicLevel(0);
    setListening(false);
    onIslandEvent(null);
  }, [onIslandEvent]);

  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, [stopAllAudio]);

  const applyTranslation = useCallback(
    (phrase: string) => {
      const cleaned = phrase.trim();
      setInputText(cleaned);
      const seq = textToSignSequence(cleaned);
      setSequence(seq);
      setActiveIdx(0);
      setPlaying(seq.length > 0);
      if (seq.length > 0) {
        onIslandEvent({ title: `${seq.length} signs ready`, kind: 'info' });
        window.setTimeout(() => onIslandEvent(null), 1300);
      }
    },
    [onIslandEvent]
  );

  const toggleMicrophone = async () => {
    setMicNote(null);
    fatalRecogErrRef.current = false;
    if (listening) {
      stopAllAudio();
      return;
    }

    setMicLoading(true);
    try {
      // Step 1: Acquire real microphone stream first so browser permission prompt fires cleanly
      // and live waveform bars react to the user's actual voice.
      const stream = await requestMicrophoneStream();
      micStreamRef.current = stream;

      // Setup live Web Audio API level analyzer
      const AudioCtxCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxCtor) {
        const ctx = new AudioCtxCtor();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        source.connect(analyser);
        const buf = new Uint8Array(analyser.frequencyBinCount);

        const meter = () => {
          analyser.getByteFrequencyData(buf);
          let sum = 0;
          for (let i = 0; i < buf.length; i++) sum += buf[i];
          const avg = sum / buf.length;
          setMicLevel(Math.min(1, avg / 60));
          rafRef.current = requestAnimationFrame(meter);
        };
        rafRef.current = requestAnimationFrame(meter);
      }

      setListening(true);
      onIslandEvent({ title: t.listening, kind: 'mic' });

      // Step 2: Start browser SpeechRecognition for live transcription
      const SpeechCtor =
        (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance })
          .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance })
          .webkitSpeechRecognition;

      if (!SpeechCtor) {
        setMicNote(
          isRtl
            ? 'الميكروفون يعمل ويستقبل صوتك، لكن تحويل الكلام لنص غير مدعوم في هذا المتصفح. جرّب Chrome أو اكتب العبارة بالأسفل.'
            : 'Microphone is active and hearing your voice, but live Speech-to-Text is unsupported in this browser. Try Chrome or type below.'
        );
        return;
      }

      const recog = new SpeechCtor();
      recog.continuous = true;
      recog.interimResults = true;
      recog.lang = speechLang;

      recog.onresult = (event) => {
        const parts: string[] = [];
        for (let i = 0; i < event.results.length; i++) {
          const chunk = event.results[i]?.[0]?.transcript;
          if (chunk) parts.push(chunk);
        }
        const combined = parts.join(' ').trim();
        if (combined) {
          setInputText(combined);
          const seq = textToSignSequence(combined);
          if (seq.length > 0) {
            setSequence(seq);
            setActiveIdx(0);
            setPlaying(true);
          }
        }
      };

      recog.onerror = (ev) => {
        const code = ev?.error || 'unknown';
        if (code === 'no-speech') return;
        fatalRecogErrRef.current = true;
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setMicNote(
            isRtl
              ? 'الميكروفون يعمل لكن خدمة تحويل الكلام للنص محجوبة في هذا الإطار/المتصفح. اكتب العبارة أو استخدم Chrome.'
              : 'Mic audio is working, but Speech Recognition is blocked in this browser frame. Try typing or Chrome.'
          );
        } else if (code === 'network') {
          setMicNote(
            isRtl
              ? 'تعذّر الاتصال بخدمة التعرّف الصوتي بالإنترنت. تحقق من الشبكة أو اكتب العبارة بالأسفل.'
              : 'Speech recognition needs an internet connection. Check network or type below.'
          );
        } else {
          setMicNote(
            isRtl
              ? `خطأ في التعرّف الصوتي (${code}). يمكنك الكتابة أو استخدام العبارات السريعة.`
              : `Speech recognition error (${code}). You can type or tap a quick phrase.`
          );
        }
      };

      recog.onend = () => {
        // Keep mic level active if user hasn't stopped explicitly unless fatal error occurred
        if (micStreamRef.current?.active && !fatalRecogErrRef.current) {
          try {
            recog.start();
          } catch {
            // Stop silently if browser disallows auto-restart
          }
        }
      };

      recognitionRef.current = recog;
      recog.start();
    } catch (err) {
      stopAllAudio();
      const info = describeMediaError(err, 'microphone', language);
      setMicNote(info.message);
    } finally {
      setMicLoading(false);
    }
  };

  const handleClear = () => {
    setInputText('');
    setSequence([]);
    setActiveIdx(0);
    setPlaying(false);
  };

  const handleReplay = () => {
    if (sequence.length === 0) return;
    setActiveIdx(0);
    setPlaying(true);
  };

  const waveHeights = [0.45, 0.82, 0.6, 1.0, 0.72, 0.9, 0.55, 0.8, 0.42];

  return (
    <div className="flex flex-col">
      <ScreenHeader
        title={t.voiceTitle}
        subtitle={t.voiceSub}
        language={language}
        onBack={() => {
          stopAllAudio();
          onBack();
        }}
      />

      <div className="flex flex-col gap-3.5 px-4 pt-3.5 pb-4">
        {/* Large 3D-Style Sign Language Avatar Viewport */}
        <div className="relative h-[268px] w-full overflow-hidden rounded-2xl border border-violet-500/25 bg-[#070C1B] shadow-xl">
          <img
            src={getSignerAvatar(gender)}
            alt="VYSA animated ASL interpreter avatar"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-top"
          />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050814]/95 via-[#050814]/25 to-transparent" />

          <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[10.5px] font-medium text-cyan-300">
                {sequence.length > 0
                  ? `${t.signSequence} · ${activeIdx + 1} ${t.stepOf} ${sequence.length}`
                  : t.signSequence}
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSign?.id ?? 'empty'}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                >
                  <div className="font-display text-[22px] font-bold leading-tight text-white">
                    {activeSign
                      ? language === 'ar'
                        ? activeSign.displayAr
                        : activeSign.label
                      : '—'}
                  </div>
                  <p className="mt-0.5 line-clamp-2 max-w-[190px] text-[10.5px] text-slate-300">
                    {activeSign
                      ? language === 'ar'
                        ? activeSign.explanationAr
                        : activeSign.explanationEn
                      : t.avatarCaption}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {activeSign && (
              <motion.div
                key={activeSign.id + activeIdx}
                initial={{ opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
                className="shrink-0"
              >
                <AslHandIllustration
                  signId={activeSign.id}
                  pose={activeSign.pose}
                  label={activeSign.label}
                  size="md"
                  showLandmarks={false}
                />
              </motion.div>
            )}
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            disabled={sequence.length === 0}
            className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border text-[12px] font-semibold transition-all active:scale-95 disabled:opacity-40"
            style={{
              backgroundColor: 'var(--p-card)',
              borderColor: 'var(--p-border)',
              color: 'var(--p-text)',
            }}
          >
            {playing ? <Pause className="h-4 w-4 text-violet-400" /> : <Play className="h-4 w-4 text-blue-400" />}
            <span>{playing ? t.pause : t.play}</span>
          </button>

          <button
            type="button"
            onClick={handleReplay}
            disabled={sequence.length === 0}
            className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border text-[12px] font-semibold transition-all active:scale-95 disabled:opacity-40"
            style={{
              backgroundColor: 'var(--p-card)',
              borderColor: 'var(--p-border)',
              color: 'var(--p-text)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5 text-cyan-400" />
            <span>{t.replay}</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="flex h-10 items-center justify-center rounded-xl border px-3 transition-all active:scale-95"
            aria-label={t.clear}
            style={{
              backgroundColor: 'var(--p-surface-subtle)',
              borderColor: 'var(--p-border)',
              color: 'var(--p-text-secondary)',
            }}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        {/* Synchronized Sequence Chips */}
        {sequence.length > 0 && (
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
            {sequence.map((item, idx) => {
              const isCurrent = idx === activeIdx;
              return (
                <button
                  key={`${item.id}-${idx}`}
                  type="button"
                  onClick={() => {
                    setActiveIdx(idx);
                    setPlaying(false);
                  }}
                  className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-all whitespace-nowrap ${
                    isCurrent
                      ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md shadow-violet-600/25'
                      : 'border hover:border-violet-400/50'
                  }`}
                  style={
                    isCurrent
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
        )}

        {/* Interactive Microphone + Real Web Audio Level Waveform */}
        <div
          className="flex flex-col items-center gap-3 rounded-2xl border p-4"
          style={{
            backgroundColor: 'var(--p-card)',
            borderColor: 'var(--p-border)',
          }}
        >
          {/* Voice Recognition Language Switch */}
          <div
            className="grid w-full max-w-[200px] grid-cols-2 gap-1 rounded-lg p-0.5"
            style={{ backgroundColor: 'var(--p-surface-subtle)' }}
          >
            {([
              ['ar-AE', 'عربي'],
              ['en-US', 'English'],
            ] as const).map(([code, lbl]) => (
              <button
                key={code}
                type="button"
                onClick={() => {
                  setSpeechLang(code);
                  if (listening) stopAllAudio();
                }}
                className={`rounded-md py-1 text-[10.5px] font-semibold transition-colors ${
                  speechLang === code ? 'bg-blue-600 text-white' : 'opacity-70'
                }`}
                style={speechLang === code ? undefined : { color: 'var(--p-text-secondary)' }}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="flex w-full items-center justify-center gap-5">
            {/* Left real-time waveform */}
            <div className="flex h-9 items-center gap-1" aria-hidden="true">
              {waveHeights.slice(0, 4).map((h, i) => {
                const scale = listening ? Math.max(0.22, Math.min(1, micLevel * 1.4 * h + 0.18)) : 0.25;
                return (
                  <span
                    key={i}
                    className={`w-1 rounded-full bg-gradient-to-t from-blue-500 to-cyan-300 transition-transform duration-75 ${
                      listening ? 'opacity-100' : 'opacity-30'
                    }`}
                    style={{
                      height: '32px',
                      transform: `scaleY(${scale.toFixed(2)})`,
                    }}
                  />
                );
              })}
            </div>

            <motion.button
              type="button"
              disabled={micLoading}
              whileTap={{ scale: 0.92 }}
              onClick={toggleMicrophone}
              aria-label={listening ? t.listening : t.tapToSpeak}
              className={`relative flex h-16 w-16 items-center justify-center rounded-full shadow-lg transition-all disabled:opacity-60 ${
                listening
                  ? 'bg-rose-600 shadow-rose-600/40'
                  : 'bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 shadow-violet-600/35'
              }`}
            >
              {listening && (
                <motion.span
                  className="absolute inset-0 rounded-full border-2 border-rose-300/70"
                  initial={{ scale: 1, opacity: 0.8 }}
                  animate={{ scale: 1.45, opacity: 0 }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                />
              )}
              {listening ? (
                <MicOff className="h-6 w-6 text-white" />
              ) : (
                <Mic className="h-6 w-6 text-white" />
              )}
            </motion.button>

            {/* Right real-time waveform */}
            <div className="flex h-9 items-center gap-1" aria-hidden="true">
              {waveHeights.slice(5).map((h, i) => {
                const scale = listening ? Math.max(0.22, Math.min(1, micLevel * 1.4 * h + 0.18)) : 0.25;
                return (
                  <span
                    key={i}
                    className={`w-1 rounded-full bg-gradient-to-t from-violet-500 to-blue-300 transition-transform duration-75 ${
                      listening ? 'opacity-100' : 'opacity-30'
                    }`}
                    style={{
                      height: '32px',
                      transform: `scaleY(${scale.toFixed(2)})`,
                    }}
                  />
                );
              })}
            </div>
          </div>

          <span
            className="text-[11.5px] font-medium"
            style={{ color: listening ? '#FB7185' : 'var(--p-text-secondary)' }}
          >
            {micLoading
              ? isRtl
                ? 'جارٍ طلب إذن الميكروفون...'
                : 'Requesting microphone...'
              : listening
              ? `${t.listening} (${Math.round(micLevel * 100)}%)`
              : t.tapToSpeak}
          </span>

          {micNote && (
            <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-center text-[10.5px] leading-snug text-amber-300">
              {micNote}
            </p>
          )}

          {/* Live transcription / text input */}
          <form
            className="flex w-full items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              applyTranslation(inputText);
            }}
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={isRtl ? 'اكتب بالعربية أو الإنجليزية...' : t.inputPlaceholder}
              className="min-w-0 flex-1 rounded-xl border px-3 py-2 text-[12.5px] focus:outline-none focus:ring-2 focus:ring-violet-500"
              style={{
                backgroundColor: 'var(--p-input-bg)',
                borderColor: 'var(--p-border)',
                color: 'var(--p-text)',
              }}
            />
            <button
              type="submit"
              aria-label={t.translate}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition-colors hover:bg-blue-500 active:scale-95"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Quick Phrases */}
        <div>
          <div className="mb-2 text-[11px] font-medium" style={{ color: 'var(--p-text-muted)' }}>
            {t.quickPhrases}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_VOICE_PHRASES.map((p) => (
              <button
                key={p.textEn}
                type="button"
                onClick={() => applyTranslation(p.textEn)}
                className="rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors hover:border-blue-500/50 active:scale-95"
                style={{
                  backgroundColor: 'var(--p-surface-subtle)',
                  borderColor: 'var(--p-border)',
                  color: 'var(--p-text-secondary)',
                }}
              >
                {p.textEn}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
