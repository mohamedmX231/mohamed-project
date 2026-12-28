import { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, Pause, Play, RotateCcw } from 'lucide-react';
import { getHandRig, interpolateHandRig, NEUTRAL_OPEN_RIG } from '../data/handRigs';
import type { Language, SignEntry } from '../types/signbridge';
import { AslHandIllustration } from './AslHandIllustration';

interface SignVideoPlayerProps {
  sign: SignEntry;
  language: Language;
}

const DURATION_MS = 4000;

export function SignVideoPlayer({ sign, language }: SignVideoPlayerProps) {
  const isRtl = language === 'ar';
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1>(1);
  const [showLandmarks, setShowLandmarks] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1
  const lastFrameRef = useRef<number | null>(null);

  const targetRig = useMemo(() => getHandRig(sign.id, sign.pose), [sign.id, sign.pose]);

  // Reset cleanly whenever user opens another letter
  useEffect(() => {
    setProgress(0);
    setPlaying(true);
    lastFrameRef.current = null;
  }, [sign.id]);

  // Smooth 60fps video playback loop
  useEffect(() => {
    if (!playing) {
      lastFrameRef.current = null;
      return;
    }
    let rafId = 0;
    const step = (now: number) => {
      if (lastFrameRef.current !== null) {
        const dt = now - lastFrameRef.current;
        setProgress((prev) => {
          const next = prev + (dt * speed) / DURATION_MS;
          return next >= 1 ? next - 1 : next;
        });
      }
      lastFrameRef.current = now;
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [playing, speed]);

  /**
   * 3-Stage Pedagogical Video Timeline:
   * 0.00 -> 0.18 : Stage 1 — Start with relaxed open hand
   * 0.18 -> 0.52 : Stage 2 — Smoothly transition fingers & thumb into target sign
   * 0.52 -> 0.88 : Stage 3 — Hold steady (and trace motion path for J/Z/Hello/etc.)
   * 0.88 -> 1.00 : Return softly for seamless loop
   */
  const { currentRig, stageIndex, caption, motionTransform } = useMemo(() => {
    if (targetRig.view === 'side') {
      // Side profile signs (C, O, G, H, Q) stay cleanly oriented with gentle depth zoom
      const pulse = progress >= 0.52 && progress <= 0.88 ? 1.04 : 1;
      const stage = progress < 0.18 ? 0 : progress < 0.52 ? 1 : 2;
      const shiftX =
        sign.id === 'G' || sign.id === 'H'
          ? stage === 1
            ? (progress - 0.18) * 14
            : stage === 2
            ? 4
            : 0
          : 0;
      const shiftY =
        sign.id === 'Q'
          ? stage === 1
            ? (progress - 0.18) * 14
            : stage === 2
            ? 4
            : 0
          : 0;
      const cap =
        sign.id === 'G'
          ? stage === 0
            ? isRtl
              ? '١. أدر يدك أفقياً مع إغلاق الوسطى والبنصر والخنصر'
              : '1. Turn hand horizontally and curl middle, ring & pinky'
            : stage === 1
            ? isRtl
              ? '٢. مدّ السبابة والإبهام أفقياً بشكل متوازٍ بينهما مسافة'
              : '2. Extend index & thumb parallel horizontally with a gap'
            : isRtl
            ? '٣. ثبّت الإشارة أفقياً بوضوح'
            : '3. Hold G steadily pointing sideways'
          : sign.id === 'H'
          ? stage === 0
            ? isRtl
              ? '١. أدر يدك أفقياً وأثنِ البنصر والخنصر للداخل'
              : '1. Turn hand sideways and curl ring & pinky in'
            : stage === 1
            ? isRtl
              ? '٢. مدّ السبابة والوسطى معاً متلاصقتين أفقياً وثبّت الإبهام أسفلهما'
              : '2. Extend index & middle together sideways, tuck thumb'
            : isRtl
            ? '٣. ثبّت الإصبعين معاً بخط أفقي مستقيم'
            : '3. Hold both fingers pressed together horizontally'
          : sign.id === 'Q'
          ? stage === 0
            ? isRtl
              ? '١. نفس شكل الحرف G لكن باتجاه الأسفل'
              : '1. Same handshape as G, rotated toward the ground'
            : stage === 1
            ? isRtl
              ? '٢. وجّه السبابة والإبهام للأسفل بشكل متوازٍ'
              : '2. Point index & thumb straight downward parallel'
            : isRtl
            ? '٣. ثبّت الإشارة للأسفل بوضوح'
            : '3. Hold Q pointing steadily downward'
          : stage === 0
          ? isRtl
            ? '١. ابدأ بمعصم مريح وجانب اليد واضح للكاميرا'
            : '1. Start relaxed with hand angled slightly sideways'
          : stage === 1
          ? isRtl
            ? `٢. شكّل الحرف "${sign.label}" ببطء وتأكد من انحناء الأصابع`
            : `2. Curve fingers smoothly into the "${sign.label}" profile`
          : isRtl
          ? '٣. ثبّت الإشارة بوضوح لمدة ثانيتين'
          : '3. Hold the final shape clearly for 2 seconds';
      return {
        currentRig: targetRig,
        stageIndex: stage,
        caption: cap,
        motionTransform: `translate3d(${shiftX.toFixed(1)}px, ${shiftY.toFixed(1)}px, 0) scale(${pulse})`,
      };
    }

    let morphT = 0;
    let stage = 0;
    if (progress < 0.16) {
      morphT = 0;
      stage = 0;
    } else if (progress < 0.52) {
      morphT = (progress - 0.16) / (0.52 - 0.16);
      stage = 1;
    } else if (progress < 0.88) {
      morphT = 1;
      stage = 2;
    } else {
      morphT = 1 - (progress - 0.88) / 0.12;
      stage = 2;
    }

    // Dynamic motion offset during Stage 3 hold for motion signs (J, Z, Hello, Thank You, etc.)
    let transform = 'translate3d(0, 0, 0)';
    if (stage === 2 && targetRig.motionType && targetRig.motionType !== 'static') {
      const mT = Math.max(0, Math.min(1, (progress - 0.52) / 0.36));
      if (targetRig.motionType === 'wave') {
        const deg = Math.sin(mT * Math.PI * 3) * 9;
        transform = `rotate(${deg.toFixed(1)}deg)`;
      } else if (targetRig.motionType === 'circle') {
        const cx = Math.cos(mT * Math.PI * 2) * 8;
        const cy = Math.sin(mT * Math.PI * 2) * 8;
        transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      } else if (targetRig.motionType === 'arc-j') {
        const jx = -Math.sin(mT * Math.PI * 0.85) * 18;
        const jy = Math.sin(mT * Math.PI) * 14;
        const rot = mT * 18;
        transform = `translate3d(${jx.toFixed(1)}px, ${jy.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;
      } else if (targetRig.motionType === 'arc-z') {
        let zx = 0;
        let zy = -10;
        if (mT < 0.33) {
          zx = -14 + (mT / 0.33) * 28;
          zy = -10;
        } else if (mT < 0.66) {
          const p = (mT - 0.33) / 0.33;
          zx = 14 - p * 28;
          zy = -10 + p * 20;
        } else {
          const p = (mT - 0.66) / 0.34;
          zx = -14 + p * 28;
          zy = 10;
        }
        transform = `translate3d(${zx.toFixed(1)}px, ${zy.toFixed(1)}px, 0)`;
      } else if (targetRig.motionType === 'tap') {
        const ty = -Math.abs(Math.sin(mT * Math.PI * 2)) * 9;
        transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
      } else if (targetRig.motionType === 'forward') {
        const sc = 1 + Math.sin(mT * Math.PI) * 0.1;
        transform = `scale(${sc.toFixed(3)})`;
      }
    }

    const cap =
      stage === 0
        ? isRtl
          ? '١. ابدأ بيد مفتوحة ومريحة أمام الصدر'
          : '1. Start with a relaxed open hand'
        : stage === 1
        ? isRtl
          ? `٢. اثنِ الأصابع ببطء لتكوين إشارة "${sign.label}"`
          : `2. Bend fingers smoothly to form "${sign.label}"`
        : isRtl
        ? '٣. ثبّت الإشارة وطابقها مع دليلك البصري'
        : targetRig.motionType && targetRig.motionType !== 'static'
        ? `3. Hold "${sign.label}" and follow the hand motion`
        : `3. Hold the "${sign.label}" handshape steady`;

    return {
      currentRig: interpolateHandRig(NEUTRAL_OPEN_RIG, targetRig, morphT),
      stageIndex: stage,
      caption: cap,
      motionTransform: transform,
    };
  }, [isRtl, progress, sign.label, targetRig]);

  const currentSec = Math.min(4, Math.floor((progress * DURATION_MS) / 1000));
  const totalSec = Math.floor(DURATION_MS / 1000);

  return (
    <div className="overflow-hidden rounded-2xl border border-blue-500/25 bg-[#060B18] shadow-xl">
      {/* Video Frame Stage */}
      <div className="relative flex h-[218px] w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#0E172E] via-[#091021] to-[#050814]">
        {/* Studio lighting rings */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(59,130,246,0.2),transparent_60%)]" />
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'linear-gradient(rgba(148,163,184,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.2) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
          }}
        />

        {/* Top HUD inside video frame */}
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent px-3 py-2 text-[10px] font-medium text-slate-200">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            {isRtl ? 'فيديو توضيحي' : 'Demo Video'}
          </span>
          <div className="flex items-center gap-2 font-mono-data">
            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9.5px] text-cyan-300">
              {targetRig.view === 'side'
                ? isRtl
                  ? 'زاوية جانبية'
                  : 'Side view'
                : isRtl
                ? 'زاوية أمامية'
                : 'Front view'}
            </span>
            <span>
              0:{String(currentSec).padStart(2, '0')} / 0:{String(totalSec).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Animated Realistic Hand Stage */}
        <div
          onClick={() => setPlaying((p) => !p)}
          className="relative z-0 flex h-[178px] w-[178px] cursor-pointer items-center justify-center transition-transform duration-100"
          style={{ transform: motionTransform }}
          title={playing ? 'Pause video' : 'Play video'}
        >
          <AslHandIllustration
            signId={sign.id}
            rigOverride={currentRig}
            label={sign.label}
            size="xl"
            showLandmarks={showLandmarks}
            animated={false}
            className="border-0 bg-transparent shadow-none"
          />
        </div>

        {/* Synchronized Motion Path Visual Guide for J & Z */}
        {stageIndex === 2 && targetRig.motionType === 'arc-z' && (
          <svg
            viewBox="0 0 120 120"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-60"
          >
            <path
              d="M36 32 L84 32 L36 86 L84 86"
              fill="none"
              stroke="#22D3EE"
              strokeWidth="2.5"
              strokeDasharray="4 4"
              strokeLinecap="round"
            />
          </svg>
        )}

        {/* Stage Indicator Caption Scrim */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3 pb-2 pt-5">
          <div className="text-center text-[11px] font-medium text-white drop-shadow">
            {caption}
          </div>
        </div>
      </div>

      {/* Video Timeline Scrubber & Controls */}
      <div className="space-y-2 border-t border-white/10 bg-[#0A1020] px-3 py-2.5">
        <div className="flex items-center gap-2">
          <input
            type="range"
            min="0"
            max="1"
            step="0.005"
            value={progress}
            onChange={(e) => {
              setPlaying(false);
              setProgress(Number(e.target.value));
            }}
            aria-label={isRtl ? 'شريط التقديم للفيديو' : 'Video timeline scrubber'}
            className="h-1.5 flex-1 cursor-pointer appearance-none rounded-lg bg-white/15 accent-blue-500"
          />
        </div>

        {/* Stage Chips */}
        <div className="grid grid-cols-3 gap-1 text-[9.5px] font-medium">
          {[
            isRtl ? '١. مفتوحة' : '1. Neutral',
            isRtl ? '٢. التشكيل' : '2. Form sign',
            isRtl ? '٣. التثبيت' : '3. Hold',
          ].map((lbl, idx) => (
            <button
              key={lbl}
              type="button"
              onClick={() => {
                setPlaying(false);
                setProgress(idx === 0 ? 0.06 : idx === 1 ? 0.34 : 0.72);
              }}
              className={`rounded-md py-1 transition-colors ${
                stageIndex === idx
                  ? 'bg-blue-600/30 text-blue-300'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        {/* Control Buttons */}
        <div className="flex items-center justify-between gap-1.5 pt-0.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="flex h-8 items-center gap-1 rounded-lg bg-blue-600 px-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-blue-500"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{playing ? (isRtl ? 'إيقاف' : 'Pause') : isRtl ? 'تشغيل' : 'Play'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setProgress(0);
                setPlaying(true);
              }}
              aria-label={isRtl ? 'إعادة' : 'Replay'}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/6 text-slate-200 hover:bg-white/12"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSpeed((s) => (s === 1 ? 0.5 : 1))}
              className={`h-8 rounded-lg border px-2 font-mono-data text-[10.5px] font-semibold transition-colors ${
                speed === 0.5
                  ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-300'
                  : 'border-white/12 bg-white/6 text-slate-300 hover:bg-white/12'
              }`}
            >
              {speed}×
            </button>

            <button
              type="button"
              onClick={() => setShowLandmarks((v) => !v)}
              className={`flex h-8 items-center gap-1 rounded-lg border px-2 text-[10.5px] font-medium transition-colors ${
                showLandmarks
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                  : 'border-white/12 bg-white/6 text-slate-300 hover:bg-white/12'
              }`}
              title={isRtl ? 'عرض نقاط اليد الـ 21' : 'Toggle 21-point landmarks'}
            >
              {showLandmarks ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>21 pts</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
