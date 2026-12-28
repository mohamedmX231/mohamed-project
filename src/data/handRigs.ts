import type { HandPose } from '../types/signbridge';

/**
 * High-detail anatomical hand pose descriptor for realistic shaded SVG rendering
 * and smooth frame-by-frame keyframe interpolation inside the Learning Center video player.
 */
export interface DetailedFingerPose {
  ext: number; // 0 = folded into palm, 0.5 = half curved/hooked, 1 = fully extended
  curl: number; // 0 = straight, 1 = tightly bent at PIP/DIP joints
  splay: number; // angle offset in degrees relative to palm center
  xShift?: number; // subtle lateral shift for crossing (e.g. R) or pinching (e.g. F, O)
  yShift?: number;
  inFrontOfThumb?: boolean; // layering: true for M, N, T over thumb
}

export interface RealisticHandRig {
  view: 'front' | 'side';
  palmRotate: number; // degrees
  thumbAngle: number; // base direction degrees (0 = up, -90 = left)
  thumbExt: number; // 0 = tucked tightly across palm, 1 = extended out
  thumbBend: number; // 0 = straight, 1 = bent
  thumbOverFingers: boolean; // S, E vs A, B, L
  thumbTipTarget?: { x: number; y: number }; // exact target for A, D, F, O, K, T, M, N, S
  index: DetailedFingerPose;
  middle: DetailedFingerPose;
  ring: DetailedFingerPose;
  pinky: DetailedFingerPose;
  motionType?: 'static' | 'wave' | 'circle' | 'arc-j' | 'arc-z' | 'tap' | 'forward';
  wristLift?: number;
}

const F = (
  ext: number,
  curl: number,
  splay = 0,
  extra: Partial<DetailedFingerPose> = {}
): DetailedFingerPose => ({ ext, curl, splay, ...extra });

/**
 * Hand-crafted, anatomically accurate ASL handshape rigs for every letter A–Z
 * and core vocabulary signs so students can immediately recognize and imitate them.
 */
export const NEUTRAL_OPEN_RIG: RealisticHandRig = {
  view: 'front',
  palmRotate: 0,
  thumbAngle: -58,
  thumbExt: 0.95,
  thumbBend: 0.08,
  thumbOverFingers: false,
  index: F(1, 0.05, -14),
  middle: F(1, 0.05, -2),
  ring: F(1, 0.05, 10),
  pinky: F(1, 0.05, 22),
  motionType: 'static',
};

const RIG_MAP: Record<string, RealisticHandRig> = {
  // === ASL ALPHABET A–Z ===
  A: {
    view: 'front', palmRotate: 0, thumbAngle: -16, thumbExt: 0.88, thumbBend: 0.1,
    thumbOverFingers: false, thumbTipTarget: { x: 40, y: 74 },
    index: F(0.08, 0.95, -4), middle: F(0.07, 0.95, 0), ring: F(0.07, 0.95, 4), pinky: F(0.08, 0.95, 8),
  },
  B: {
    view: 'front', palmRotate: 0, thumbAngle: 35, thumbExt: 0.55, thumbBend: 0.65,
    thumbOverFingers: true, thumbTipTarget: { x: 64, y: 92 },
    index: F(1, 0.02, -3), middle: F(1, 0.02, 0), ring: F(1, 0.02, 3), pinky: F(0.98, 0.04, 6),
  },
  C: {
    view: 'side', palmRotate: -4, thumbAngle: -30, thumbExt: 0.85, thumbBend: 0.55,
    thumbOverFingers: false, thumbTipTarget: { x: 86, y: 84 },
    index: F(0.86, 0.52, -2), middle: F(0.84, 0.5, 0), ring: F(0.8, 0.52, 2), pinky: F(0.75, 0.5, 4),
  },
  D: {
    view: 'front', palmRotate: 0, thumbAngle: 12, thumbExt: 0.68, thumbBend: 0.45,
    thumbOverFingers: true, thumbTipTarget: { x: 64, y: 76 },
    index: F(1, 0.02, -4), middle: F(0.32, 0.72, -1), ring: F(0.28, 0.78, 3), pinky: F(0.25, 0.82, 6),
  },
  E: {
    view: 'front', palmRotate: 0, thumbAngle: 42, thumbExt: 0.52, thumbBend: 0.75,
    thumbOverFingers: false, thumbTipTarget: { x: 66, y: 88 },
    index: F(0.26, 0.92, -3), middle: F(0.26, 0.92, 0), ring: F(0.26, 0.92, 3), pinky: F(0.26, 0.92, 6),
  },
  F: {
    view: 'front', palmRotate: 0, thumbAngle: -10, thumbExt: 0.72, thumbBend: 0.45,
    thumbOverFingers: true, thumbTipTarget: { x: 48, y: 66 },
    index: F(0.45, 0.78, 12, { xShift: -3, yShift: 6 }),
    middle: F(1, 0.03, 2), ring: F(0.98, 0.03, 12), pinky: F(0.95, 0.04, 24),
  },
  G: {
    view: 'side', palmRotate: -88, thumbAngle: -20, thumbExt: 0.78, thumbBend: 0.1,
    thumbOverFingers: false, thumbTipTarget: { x: 74, y: 72 },
    index: F(1, 0.03, -4), middle: F(0.12, 0.92, 0), ring: F(0.12, 0.92, 4), pinky: F(0.12, 0.92, 8),
  },
  H: {
    view: 'side', palmRotate: -88, thumbAngle: 20, thumbExt: 0.42, thumbBend: 0.65,
    thumbOverFingers: true,
    index: F(1, 0.02, -3), middle: F(0.98, 0.02, 2), ring: F(0.12, 0.92, 4), pinky: F(0.12, 0.92, 8),
  },
  I: {
    view: 'front', palmRotate: 0, thumbAngle: 24, thumbExt: 0.6, thumbBend: 0.55,
    thumbOverFingers: true, thumbTipTarget: { x: 64, y: 84 },
    index: F(0.08, 0.95, -4), middle: F(0.08, 0.95, 0), ring: F(0.08, 0.95, 4), pinky: F(1, 0.02, 12),
  },
  J: {
    view: 'front', palmRotate: 8, thumbAngle: 24, thumbExt: 0.6, thumbBend: 0.55,
    thumbOverFingers: true, thumbTipTarget: { x: 64, y: 84 },
    index: F(0.08, 0.95, -4), middle: F(0.08, 0.95, 0), ring: F(0.08, 0.95, 4), pinky: F(1, 0.04, 14),
    motionType: 'arc-j',
  },
  K: {
    view: 'front', palmRotate: 0, thumbAngle: 2, thumbExt: 0.78, thumbBend: 0.12,
    thumbOverFingers: true, thumbTipTarget: { x: 56, y: 58 },
    index: F(1, 0.02, -12), middle: F(0.94, 0.12, 10), ring: F(0.1, 0.95, 4), pinky: F(0.1, 0.95, 8),
  },
  L: {
    view: 'front', palmRotate: 0, thumbAngle: -88, thumbExt: 1, thumbBend: 0.02,
    thumbOverFingers: false,
    index: F(1, 0.02, -5), middle: F(0.09, 0.95, 0), ring: F(0.09, 0.95, 4), pinky: F(0.09, 0.95, 8),
  },
  M: {
    view: 'front', palmRotate: 0, thumbAngle: 46, thumbExt: 0.58, thumbBend: 0.65,
    thumbOverFingers: false, thumbTipTarget: { x: 76, y: 88 },
    index: F(0.18, 0.88, -2, { inFrontOfThumb: true }),
    middle: F(0.18, 0.88, 1, { inFrontOfThumb: true }),
    ring: F(0.18, 0.88, 4, { inFrontOfThumb: true }),
    pinky: F(0.08, 0.95, 8),
  },
  N: {
    view: 'front', palmRotate: 0, thumbAngle: 36, thumbExt: 0.55, thumbBend: 0.65,
    thumbOverFingers: false, thumbTipTarget: { x: 64, y: 88 },
    index: F(0.18, 0.88, -2, { inFrontOfThumb: true }),
    middle: F(0.18, 0.88, 1, { inFrontOfThumb: true }),
    ring: F(0.08, 0.95, 4),
    pinky: F(0.08, 0.95, 8),
  },
  O: {
    view: 'side', palmRotate: -4, thumbAngle: -28, thumbExt: 0.78, thumbBend: 0.62,
    thumbOverFingers: false, thumbTipTarget: { x: 88, y: 72 },
    index: F(0.64, 0.78, 0), middle: F(0.62, 0.78, 0), ring: F(0.58, 0.78, 0), pinky: F(0.54, 0.78, 0),
  },
  P: {
    view: 'front', palmRotate: 142, thumbAngle: 4, thumbExt: 0.76, thumbBend: 0.14,
    thumbOverFingers: true, thumbTipTarget: { x: 56, y: 58 },
    index: F(1, 0.02, -12), middle: F(0.92, 0.12, 10), ring: F(0.1, 0.95, 4), pinky: F(0.1, 0.95, 8),
  },
  Q: {
    view: 'side', palmRotate: 78, thumbAngle: -20, thumbExt: 0.78, thumbBend: 0.1,
    thumbOverFingers: false, thumbTipTarget: { x: 74, y: 72 },
    index: F(1, 0.03, -4), middle: F(0.12, 0.92, 0), ring: F(0.12, 0.92, 4), pinky: F(0.12, 0.92, 8),
  },
  R: {
    view: 'front', palmRotate: 0, thumbAngle: 30, thumbExt: 0.56, thumbBend: 0.6,
    thumbOverFingers: true, thumbTipTarget: { x: 64, y: 84 },
    index: F(1, 0.03, 5, { xShift: 5 }),
    middle: F(0.96, 0.06, -9, { xShift: -7 }),
    ring: F(0.08, 0.95, 4), pinky: F(0.08, 0.95, 8),
  },
  S: {
    view: 'front', palmRotate: 0, thumbAngle: 30, thumbExt: 0.62, thumbBend: 0.45,
    thumbOverFingers: true, thumbTipTarget: { x: 63, y: 80 },
    index: F(0.08, 0.96, -3), middle: F(0.08, 0.96, 0), ring: F(0.08, 0.96, 3), pinky: F(0.08, 0.96, 6),
  },
  T: {
    view: 'front', palmRotate: 0, thumbAngle: -2, thumbExt: 0.68, thumbBend: 0.25,
    thumbOverFingers: false, thumbTipTarget: { x: 52, y: 72 },
    index: F(0.14, 0.92, -3, { inFrontOfThumb: true }),
    middle: F(0.09, 0.95, 2), ring: F(0.09, 0.95, 5), pinky: F(0.09, 0.95, 8),
  },
  U: {
    view: 'front', palmRotate: 0, thumbAngle: 30, thumbExt: 0.55, thumbBend: 0.6,
    thumbOverFingers: true, thumbTipTarget: { x: 64, y: 84 },
    index: F(1, 0.02, 2), middle: F(1, 0.02, -2), ring: F(0.08, 0.95, 4), pinky: F(0.08, 0.95, 8),
  },
  V: {
    view: 'front', palmRotate: 0, thumbAngle: 30, thumbExt: 0.55, thumbBend: 0.6,
    thumbOverFingers: true, thumbTipTarget: { x: 64, y: 84 },
    index: F(1, 0.02, -16), middle: F(1, 0.02, 13), ring: F(0.08, 0.95, 4), pinky: F(0.08, 0.95, 8),
  },
  W: {
    view: 'front', palmRotate: 0, thumbAngle: 44, thumbExt: 0.52, thumbBend: 0.68,
    thumbOverFingers: true, thumbTipTarget: { x: 78, y: 88 },
    index: F(1, 0.02, -16), middle: F(1, 0.02, 0), ring: F(0.98, 0.02, 16), pinky: F(0.1, 0.94, 8),
  },
  X: {
    view: 'front', palmRotate: 0, thumbAngle: 26, thumbExt: 0.58, thumbBend: 0.58,
    thumbOverFingers: true, thumbTipTarget: { x: 62, y: 84 },
    index: F(0.58, 0.68, -4), middle: F(0.08, 0.95, 0), ring: F(0.08, 0.95, 4), pinky: F(0.08, 0.95, 8),
  },
  Y: {
    view: 'front', palmRotate: 0, thumbAngle: -82, thumbExt: 1, thumbBend: 0.05,
    thumbOverFingers: false,
    index: F(0.08, 0.95, -4), middle: F(0.08, 0.95, 0), ring: F(0.08, 0.95, 4), pinky: F(1, 0.02, 24),
  },
  Z: {
    view: 'front', palmRotate: 0, thumbAngle: 26, thumbExt: 0.58, thumbBend: 0.58,
    thumbOverFingers: true, thumbTipTarget: { x: 62, y: 84 },
    index: F(1, 0.02, -4), middle: F(0.08, 0.95, 0), ring: F(0.08, 0.95, 4), pinky: F(0.08, 0.95, 8),
    motionType: 'arc-z',
  },

  // === NUMBERS ===
  NUM_0: {
    view: 'side', palmRotate: -4, thumbAngle: -28, thumbExt: 0.78, thumbBend: 0.62,
    thumbOverFingers: false, thumbTipTarget: { x: 88, y: 72 },
    index: F(0.64, 0.78, 0), middle: F(0.62, 0.78, 0), ring: F(0.58, 0.78, 0), pinky: F(0.54, 0.78, 0),
  },
  NUM_1: {
    view: 'front', palmRotate: 0, thumbAngle: 28, thumbExt: 0.56, thumbBend: 0.58,
    thumbOverFingers: true, thumbTipTarget: { x: 62, y: 84 },
    index: F(1, 0.02, -4), middle: F(0.08, 0.95, 0), ring: F(0.08, 0.95, 4), pinky: F(0.08, 0.95, 8),
  },
  NUM_2: {
    view: 'front', palmRotate: 0, thumbAngle: 30, thumbExt: 0.55, thumbBend: 0.6,
    thumbOverFingers: true, thumbTipTarget: { x: 64, y: 84 },
    index: F(1, 0.02, -16), middle: F(1, 0.02, 13), ring: F(0.08, 0.95, 4), pinky: F(0.08, 0.95, 8),
  },
  NUM_3: {
    view: 'front', palmRotate: 0, thumbAngle: -78, thumbExt: 1, thumbBend: 0.04,
    thumbOverFingers: false,
    index: F(1, 0.02, -14), middle: F(1, 0.02, 10), ring: F(0.08, 0.95, 4), pinky: F(0.08, 0.95, 8),
  },
  NUM_4: {
    view: 'front', palmRotate: 0, thumbAngle: 36, thumbExt: 0.55, thumbBend: 0.68,
    thumbOverFingers: true, thumbTipTarget: { x: 64, y: 92 },
    index: F(1, 0.02, -16), middle: F(1, 0.02, -3), ring: F(1, 0.02, 10), pinky: F(0.98, 0.02, 22),
  },
  NUM_5: {
    view: 'front', palmRotate: 0, thumbAngle: -64, thumbExt: 1, thumbBend: 0.04,
    thumbOverFingers: false,
    index: F(1, 0.02, -18), middle: F(1, 0.02, -3), ring: F(1, 0.02, 12), pinky: F(1, 0.02, 26),
  },

  // === KEY VOCABULARY ===
  HELLO: { ...NEUTRAL_OPEN_RIG, palmRotate: 12, index: F(1, 0.03, -6), middle: F(1, 0.03, -2), ring: F(1, 0.03, 3), pinky: F(1, 0.03, 8), motionType: 'wave' },
  THANK_YOU: { ...NEUTRAL_OPEN_RIG, palmRotate: 0, thumbAngle: -46, index: F(1, 0.03, -4), middle: F(1, 0.03, -1), ring: F(1, 0.03, 2), pinky: F(1, 0.03, 6), motionType: 'forward' },
  GOODBYE: { ...NEUTRAL_OPEN_RIG, motionType: 'wave' },
  PLEASE: { ...NEUTRAL_OPEN_RIG, index: F(1, 0.04, -3), middle: F(1, 0.04, 0), ring: F(1, 0.04, 3), pinky: F(1, 0.04, 6), motionType: 'circle' },
  SORRY: {
    view: 'front', palmRotate: 0, thumbAngle: -16, thumbExt: 0.88, thumbBend: 0.1,
    thumbOverFingers: false, thumbTipTarget: { x: 40, y: 74 },
    index: F(0.08, 0.95, -4), middle: F(0.07, 0.95, 0), ring: F(0.07, 0.95, 4), pinky: F(0.08, 0.95, 8),
    motionType: 'circle',
  },
  YES: {
    view: 'front', palmRotate: 0, thumbAngle: 30, thumbExt: 0.62, thumbBend: 0.45,
    thumbOverFingers: true, thumbTipTarget: { x: 63, y: 80 },
    index: F(0.08, 0.96, -3), middle: F(0.08, 0.96, 0), ring: F(0.08, 0.96, 3), pinky: F(0.08, 0.96, 6),
    motionType: 'tap',
  },
  NO: {
    view: 'front', palmRotate: 0, thumbAngle: -20, thumbExt: 0.72, thumbBend: 0.35,
    thumbOverFingers: true, thumbTipTarget: { x: 54, y: 66 },
    index: F(0.65, 0.45, 0), middle: F(0.65, 0.45, -4), ring: F(0.08, 0.95, 4), pinky: F(0.08, 0.95, 8),
    motionType: 'tap',
  },
  LOVE: {
    view: 'front', palmRotate: 0, thumbAngle: -78, thumbExt: 1, thumbBend: 0.04,
    thumbOverFingers: false,
    index: F(1, 0.02, -8), middle: F(0.08, 0.95, 0), ring: F(0.08, 0.95, 4), pinky: F(1, 0.02, 22),
  },
  WATER: {
    view: 'front', palmRotate: 0, thumbAngle: 44, thumbExt: 0.52, thumbBend: 0.68,
    thumbOverFingers: true, thumbTipTarget: { x: 78, y: 88 },
    index: F(1, 0.02, -16), middle: F(1, 0.02, 0), ring: F(0.98, 0.02, 16), pinky: F(0.1, 0.94, 8),
    motionType: 'tap',
  },
  HELP: {
    view: 'front', palmRotate: 0, thumbAngle: -45, thumbExt: 1, thumbBend: 0.02,
    thumbOverFingers: false,
    index: F(0.08, 0.95, -4), middle: F(0.08, 0.95, 0), ring: F(0.08, 0.95, 4), pinky: F(0.08, 0.95, 8),
    motionType: 'forward',
  },
};

export function getHandRig(signId: string, fallbackPose?: HandPose): RealisticHandRig {
  const exact = RIG_MAP[signId.toUpperCase()];
  if (exact) return exact;
  if (!fallbackPose) return NEUTRAL_OPEN_RIG;

  return {
    view: 'front',
    palmRotate: fallbackPose.wristTilt ?? 0,
    thumbAngle: fallbackPose.thumbTuck ? 32 : -62,
    thumbExt: fallbackPose.thumbTuck ? 0.5 : Math.max(0.2, fallbackPose.thumb),
    thumbBend: fallbackPose.thumbTuck ? 0.65 : 0.15,
    thumbOverFingers: Boolean(fallbackPose.thumbTuck),
    index: F(Math.max(0.08, fallbackPose.index), 1 - fallbackPose.index, -12 * (fallbackPose.spread ?? 0.3)),
    middle: F(Math.max(0.08, fallbackPose.middle), 1 - fallbackPose.middle, -2),
    ring: F(Math.max(0.08, fallbackPose.ring), 1 - fallbackPose.ring, 10 * (fallbackPose.spread ?? 0.3)),
    pinky: F(Math.max(0.08, fallbackPose.pinky), 1 - fallbackPose.pinky, 20 * (fallbackPose.spread ?? 0.3)),
    motionType: fallbackPose.motionCue === 'wave'
      ? 'wave'
      : fallbackPose.motionCue === 'circle'
      ? 'circle'
      : fallbackPose.motionCue === 'tap'
      ? 'tap'
      : fallbackPose.motionCue === 'forward'
      ? 'forward'
      : 'static',
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function lerpFinger(a: DetailedFingerPose, b: DetailedFingerPose, t: number): DetailedFingerPose {
  return {
    ext: lerp(a.ext, b.ext, t),
    curl: lerp(a.curl, b.curl, t),
    splay: lerp(a.splay, b.splay, t),
    xShift: lerp(a.xShift ?? 0, b.xShift ?? 0, t),
    yShift: lerp(a.yShift ?? 0, b.yShift ?? 0, t),
    inFrontOfThumb: t > 0.55 ? b.inFrontOfThumb : a.inFrontOfThumb,
  };
}

export function interpolateHandRig(
  from: RealisticHandRig,
  to: RealisticHandRig,
  tRaw: number
): RealisticHandRig {
  const t = Math.max(0, Math.min(1, tRaw));
  // Smooth easeInOutCubic for natural human motion
  const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  return {
    view: ease > 0.4 ? to.view : from.view,
    palmRotate: lerp(from.palmRotate, to.palmRotate, ease),
    thumbAngle: lerp(from.thumbAngle, to.thumbAngle, ease),
    thumbExt: lerp(from.thumbExt, to.thumbExt, ease),
    thumbBend: lerp(from.thumbBend, to.thumbBend, ease),
    thumbOverFingers: ease > 0.48 ? to.thumbOverFingers : from.thumbOverFingers,
    thumbTipTarget: to.thumbTipTarget
      ? {
          x: lerp(28, to.thumbTipTarget.x, ease),
          y: lerp(88, to.thumbTipTarget.y, ease),
        }
      : undefined,
    index: lerpFinger(from.index, to.index, ease),
    middle: lerpFinger(from.middle, to.middle, ease),
    ring: lerpFinger(from.ring, to.ring, ease),
    pinky: lerpFinger(from.pinky, to.pinky, ease),
    motionType: to.motionType,
  };
}
