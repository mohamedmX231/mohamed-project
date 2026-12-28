import { useId } from 'react';
import { motion } from 'framer-motion';
import { getHandRig, type DetailedFingerPose, type RealisticHandRig } from '../data/handRigs';
import { HAND_CONNECTIONS } from '../services/aiBridge';
import type { HandLandmark, HandPose } from '../types/signbridge';

interface AslHandIllustrationProps {
  signId?: string;
  pose?: HandPose;
  rigOverride?: RealisticHandRig;
  label?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showLandmarks?: boolean;
  animated?: boolean;
  className?: string;
}

/**
 * Computes sculpted finger capsule geometry and MediaPipe joint coordinates
 * inside a 140x160 coordinate frame.
 */
function buildFingerGeometry(
  baseX: number,
  baseY: number,
  segLengths: [number, number, number],
  width: number,
  f: DetailedFingerPose
) {
  const rad = ((f.splay ?? 0) * Math.PI) / 180;
  // When extended (ext=1), finger rises upward along rad.
  // When curled (ext=0), finger folds down toward the palm pads cleanly.
  const effectiveLenScale = 0.28 + 0.72 * f.ext;
  const xOff = f.xShift ?? 0;
  const yOff = f.yShift ?? 0;

  const p0 = { x: baseX, y: baseY };
  const s1 = segLengths[0] * (0.48 + 0.52 * effectiveLenScale);
  const s2 = segLengths[1] * (0.42 + 0.58 * effectiveLenScale);
  const s3 = segLengths[2] * (0.38 + 0.62 * effectiveLenScale);

  const bend1 = f.curl * 0.22;
  const p1 = {
    x: p0.x + Math.sin(rad) * s1 + xOff * 0.3,
    y: p0.y - Math.cos(rad) * s1 + yOff * 0.3,
  };
  const p2 = {
    x: p1.x + Math.sin(rad * 0.85) * s2 * (1 - f.curl * 0.45) + xOff * 0.7,
    y:
      f.ext > 0.45
        ? p1.y - Math.cos(rad * 0.8) * s2 * (1 - bend1) + yOff * 0.6
        : p1.y + s2 * (0.52 * f.curl),
  };
  const p3 = {
    x: p2.x + Math.sin(rad * 0.7) * s3 * (1 - f.curl * 0.55) + xOff,
    y:
      f.ext > 0.42
        ? p2.y - Math.cos(rad * 0.7) * s3 * (1 - f.curl * 0.7) + yOff
        : p2.y + s3 * (0.72 * f.curl),
  };

  return { p0, p1, p2, p3, width };
}

/**
 * Renders a sculpted realistic human hand SVG with warm skin shading,
 * fingernails, knuckle creases, palm pads, and natural overlap shadows.
 */
export function AslHandIllustration({
  signId,
  pose,
  rigOverride,
  label,
  size = 'md',
  showLandmarks = false,
  animated = true,
  className = '',
}: AslHandIllustrationProps) {
  const reactId = useId();
  const rig = rigOverride ?? getHandRig(signId || '', pose);
  const uid = reactId.replace(/[^a-zA-Z0-9]/g, '');

  const dims =
    size === 'sm'
      ? 'h-14 w-14'
      : size === 'md'
      ? 'h-24 w-24'
      : size === 'lg'
      ? 'h-40 w-40'
      : 'h-full w-full';

  // Side-profile view specifically sculpted for C, O, G, H, Q so learners see depth clearly!
  const renderSideProfile = () => {
    const isO = signId === 'O' || signId === 'NUM_0' || (rig.index.curl > 0.7 && rig.thumbBend > 0.55);
    const isGH = signId === 'G' || signId === 'H' || signId === 'Q';

    if (isO) {
      return (
        <g>
          {/* Wrist & forearm */}
          <path d="M40 152 L42 114 C42 104 68 104 72 114 L74 152 Z" fill={`url(#skinBase-${uid})`} stroke={`url(#skinEdge-${uid})`} strokeWidth="1" />
          {/* Curved palm arch forming back wall of O */}
          <path d="M44 114 C32 94 34 62 56 46 C72 34 94 38 101 58 C104 66 95 72 86 68 C81 56 68 53 58 63 C48 73 50 92 62 98 C72 102 82 95 88 84 C93 74 103 78 99 90 C92 108 72 120 44 114 Z" fill={`url(#skinBase-${uid})`} stroke="#9E6246" strokeWidth="1.2" />
          {/* Stacked fingers shadow behind front index */}
          <path d="M52 50 C70 36 96 42 100 66" fill="none" stroke="#B87658" strokeWidth="14" strokeLinecap="round" opacity="0.65" />
          {/* Front index curved smoothly to meet thumb */}
          <path d="M48 64 C58 38 86 42 92 68" fill="none" stroke={`url(#skinFinger-${uid})`} strokeWidth="15.5" strokeLinecap="round" />
          <path d="M48 64 C58 38 86 42 92 68" fill="none" stroke="#FFE5D4" strokeWidth="3.2" strokeLinecap="round" opacity="0.45" />
          {/* Thumb curving up to kiss index tip */}
          <path d="M55 104 C68 104 82 96 90 76" fill="none" stroke={`url(#skinThumb-${uid})`} strokeWidth="17" strokeLinecap="round" />
          {/* Subtle fingernails meeting */}
          <ellipse cx="92" cy="68" rx="4.5" ry="3.2" transform="rotate(42 92 68)" fill="#FADCD0" stroke="#C88A72" strokeWidth="0.7" />
          <ellipse cx="90" cy="76" rx="4.5" ry="3.2" transform="rotate(-35 90 76)" fill="#FADCD0" stroke="#C88A72" strokeWidth="0.7" />
          {/* Clear visual circle cue inside the O */}
          <ellipse cx="70" cy="76" rx="14" ry="18" fill="none" stroke="rgba(96,165,250,0.45)" strokeWidth="1.4" strokeDasharray="3 3" />
        </g>
      );
    }

    if (isGH) {
      const isQ = signId === 'Q';
      const isH = signId === 'H';

      // === ASL LETTER H: Two straight horizontal fingers pressed tightly together ===
      if (isH) {
        return (
          <g>
            {/* Forearm & wrist entering naturally from the left */}
            <path
              d="M4 70 L40 66 C48 65 50 105 40 106 L4 102 Z"
              fill={`url(#skinBase-${uid})`}
              stroke="#9E6246"
              strokeWidth="1.2"
            />
            {/* Palm back/side mass */}
            <path
              d="M36 67 C48 62 66 64 70 76 L68 104 C62 110 46 110 36 105 Z"
              fill={`url(#skinBase-${uid})`}
              stroke="#9E6246"
              strokeWidth="1.2"
            />
            {/* Soft contact shadow between palm and folded fingers */}
            <ellipse cx="62" cy="96" rx="14" ry="12" fill="rgba(78, 38, 22, 0.25)" />
            {/* Ring finger curled tightly into fist */}
            <rect
              x="50"
              y="84"
              width="25"
              height="13.5"
              rx="6.7"
              fill="#CF8E70"
              stroke="#9E6246"
              strokeWidth="1.1"
            />
            {/* Pinky finger curled tightly beneath ring finger */}
            <rect
              x="47"
              y="95"
              width="22"
              height="12"
              rx="6"
              fill="#C38264"
              stroke="#9E6246"
              strokeWidth="1.1"
            />
            {/* Thumb neatly resting across the front of the curled ring & pinky fingers */}
            <path
              d="M44 100 C54 97 66 94 74 88"
              fill="none"
              stroke="rgba(78,38,22,0.34)"
              strokeWidth="15.5"
              strokeLinecap="round"
              transform="translate(0.5,1.5)"
            />
            <path
              d="M44 100 C54 97 66 94 74 88"
              fill="none"
              stroke="#9E6246"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <path
              d="M44 100 C54 97 66 94 74 88"
              fill="none"
              stroke={`url(#skinThumb-${uid})`}
              strokeWidth="12.2"
              strokeLinecap="round"
            />
            {/* Knuckle crease on thumb */}
            <line x1="60" y1="92" x2="62" y2="99" stroke="#9E6246" strokeWidth="0.9" opacity="0.55" />

            {/* Middle finger extended straight horizontally (directly below index, touching) */}
            <path
              d="M52 75.5 L122 75.5"
              fill="none"
              stroke="#9E6246"
              strokeWidth="15"
              strokeLinecap="round"
            />
            <path
              d="M52 75.5 L122 75.5"
              fill="none"
              stroke={`url(#skinFinger-${uid})`}
              strokeWidth="13.2"
              strokeLinecap="round"
            />
            <path
              d="M56 72 L117 72"
              fill="none"
              stroke="#FFE7D6"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.4"
            />
            <ellipse cx="122" cy="75.5" rx="4.4" ry="3.6" fill="#FADCD0" stroke="#C58B74" strokeWidth="0.7" />
            <line x1="80" y1="70.5" x2="80" y2="80.5" stroke="#9E6246" strokeWidth="0.9" opacity="0.5" />
            <line x1="103" y1="71" x2="103" y2="80" stroke="#9E6246" strokeWidth="0.9" opacity="0.45" />

            {/* Subtle dark dividing crease so BOTH straight fingers read unmistakably */}
            <line x1="56" y1="68.5" x2="120" y2="68.5" stroke="#8C5139" strokeWidth="1.2" opacity="0.65" />

            {/* Index finger extended straight horizontally (top, pressed tightly onto middle) */}
            <path
              d="M50 61.5 L124 61.5"
              fill="none"
              stroke="#9E6246"
              strokeWidth="15"
              strokeLinecap="round"
            />
            <path
              d="M50 61.5 L124 61.5"
              fill="none"
              stroke={`url(#skinFinger-${uid})`}
              strokeWidth="13.2"
              strokeLinecap="round"
            />
            <path
              d="M55 57.5 L119 57.5"
              fill="none"
              stroke="#FFE7D6"
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.48"
            />
            <ellipse cx="124" cy="61.5" rx="4.5" ry="3.6" fill="#FADCD0" stroke="#C58B74" strokeWidth="0.7" />
            <line x1="80" y1="56.5" x2="80" y2="66.5" stroke="#9E6246" strokeWidth="0.9" opacity="0.5" />
            <line x1="104" y1="57" x2="104" y2="66" stroke="#9E6246" strokeWidth="0.9" opacity="0.45" />

            {/* Subtle horizontal alignment guide */}
            <path
              d="M52 46 L124 46"
              fill="none"
              stroke="rgba(96,165,250,0.45)"
              strokeWidth="1.4"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />
          </g>
        );
      }

      // === ASL LETTER Q: Same shape as G, pointing straight DOWNWARD ===
      if (isQ) {
        return (
          <g>
            {/* Wrist & forearm coming down from top */}
            <path
              d="M52 4 L88 4 L90 42 C90 50 50 50 50 42 Z"
              fill={`url(#skinBase-${uid})`}
              stroke="#9E6246"
              strokeWidth="1.2"
            />
            {/* Palm & fist block */}
            <path
              d="M46 40 C42 54 44 74 56 78 L88 76 C96 70 96 52 88 38 Z"
              fill={`url(#skinBase-${uid})`}
              stroke="#9E6246"
              strokeWidth="1.2"
            />
            {/* Stacked curled fingers (middle, ring, pinky) tucked cleanly on the right/inside */}
            <rect x="74" y="54" width="21" height="12.5" rx="6.2" fill="#CF8E70" stroke="#9E6246" strokeWidth="1.1" />
            <rect x="73" y="65" width="20" height="12" rx="6" fill="#C68567" stroke="#9E6246" strokeWidth="1.1" />
            <rect x="70" y="75" width="18" height="11" rx="5.5" fill="#BC7B5E" stroke="#9E6246" strokeWidth="1.1" />

            {/* Thumb pointing straight DOWN parallel to index finger (left side) */}
            <path
              d="M54 58 L54 114"
              fill="none"
              stroke="rgba(78,38,22,0.34)"
              strokeWidth="16"
              strokeLinecap="round"
              transform="translate(1,1)"
            />
            <path
              d="M54 58 L54 114"
              fill="none"
              stroke="#9E6246"
              strokeWidth="14.6"
              strokeLinecap="round"
            />
            <path
              d="M54 58 L54 114"
              fill="none"
              stroke={`url(#skinThumb-${uid})`}
              strokeWidth="12.8"
              strokeLinecap="round"
            />
            <path
              d="M50.5 64 L50.5 108"
              fill="none"
              stroke="#FFE7D6"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.44"
            />
            <ellipse cx="54" cy="114" rx="3.8" ry="4.4" fill="#FADCD0" stroke="#C58B74" strokeWidth="0.7" />
            <line x1="48" y1="86" x2="60" y2="86" stroke="#9E6246" strokeWidth="0.9" opacity="0.5" />

            {/* Index finger pointing straight DOWN parallel to thumb (right side) */}
            <path
              d="M72 60 L72 134"
              fill="none"
              stroke="rgba(78,38,22,0.34)"
              strokeWidth="16"
              strokeLinecap="round"
              transform="translate(1,1)"
            />
            <path
              d="M72 60 L72 134"
              fill="none"
              stroke="#9E6246"
              strokeWidth="14.6"
              strokeLinecap="round"
            />
            <path
              d="M72 60 L72 134"
              fill="none"
              stroke={`url(#skinFinger-${uid})`}
              strokeWidth="12.8"
              strokeLinecap="round"
            />
            <path
              d="M68.5 66 L68.5 128"
              fill="none"
              stroke="#FFE7D6"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.45"
            />
            <ellipse cx="72" cy="134" rx="3.8" ry="4.5" fill="#FADCD0" stroke="#C58B74" strokeWidth="0.7" />
            <line x1="66" y1="90" x2="78" y2="90" stroke="#9E6246" strokeWidth="0.9" opacity="0.5" />
            <line x1="66.5" y1="114" x2="77.5" y2="114" stroke="#9E6246" strokeWidth="0.9" opacity="0.45" />

            {/* Downward parallel gap guide */}
            <line
              x1="63"
              y1="92"
              x2="63"
              y2="132"
              stroke="rgba(96,165,250,0.5)"
              strokeWidth="1.4"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />
            <path d="M59 127 L63 133 L67 127" fill="none" stroke="rgba(96,165,250,0.7)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      }

      // === ASL LETTER G: Index horizontal with parallel thumb gap ===
      return (
        <g>
          {/* Wrist & forearm entering cleanly from left */}
          <path
            d="M4 66 L42 62 C50 61 52 104 42 105 L4 101 Z"
            fill={`url(#skinBase-${uid})`}
            stroke="#9E6246"
            strokeWidth="1.2"
          />
          {/* Palm mass */}
          <path
            d="M36 62 C50 56 68 58 72 72 L70 103 C62 110 46 110 36 105 Z"
            fill={`url(#skinBase-${uid})`}
            stroke="#9E6246"
            strokeWidth="1.2"
          />
          {/* Stacked curled fist fingers (middle, ring, pinky) clearly tucked underneath */}
          <rect x="49" y="80" width="23" height="11.5" rx="5.7" fill="#CF8E70" stroke="#9E6246" strokeWidth="1.1" />
          <rect x="47" y="90" width="22" height="11" rx="5.5" fill="#C68567" stroke="#9E6246" strokeWidth="1.1" />
          <rect x="45" y="99" width="20" height="10" rx="5" fill="#BC7B5E" stroke="#9E6246" strokeWidth="1.1" />

          {/* Index finger pointing straight HORIZONTALLY across the top */}
          <path
            d="M52 57 L124 57"
            fill="none"
            stroke="rgba(78,38,22,0.34)"
            strokeWidth="16"
            strokeLinecap="round"
            transform="translate(0.5,1.5)"
          />
          <path
            d="M52 57 L124 57"
            fill="none"
            stroke="#9E6246"
            strokeWidth="14.8"
            strokeLinecap="round"
          />
          <path
            d="M52 57 L124 57"
            fill="none"
            stroke={`url(#skinFinger-${uid})`}
            strokeWidth="13"
            strokeLinecap="round"
          />
          <path
            d="M56 53 L118 53"
            fill="none"
            stroke="#FFE7D6"
            strokeWidth="2.6"
            strokeLinecap="round"
            opacity="0.46"
          />
          <ellipse cx="124" cy="57" rx="4.5" ry="3.7" fill="#FADCD0" stroke="#C58B74" strokeWidth="0.7" />
          <line x1="80" y1="51.5" x2="80" y2="62.5" stroke="#9E6246" strokeWidth="0.9" opacity="0.5" />
          <line x1="104" y1="52" x2="104" y2="62" stroke="#9E6246" strokeWidth="0.9" opacity="0.45" />

          {/* Thumb extended HORIZONTALLY PARALLEL below index with a crisp visible gap */}
          <path
            d="M50 75 L104 75"
            fill="none"
            stroke="rgba(78,38,22,0.34)"
            strokeWidth="16"
            strokeLinecap="round"
            transform="translate(0.5,1.5)"
          />
          <path
            d="M50 75 L104 75"
            fill="none"
            stroke="#9E6246"
            strokeWidth="14.6"
            strokeLinecap="round"
          />
          <path
            d="M50 75 L104 75"
            fill="none"
            stroke={`url(#skinThumb-${uid})`}
            strokeWidth="12.8"
            strokeLinecap="round"
          />
          <path
            d="M54 71.5 L98 71.5"
            fill="none"
            stroke="#FFE7D6"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.42"
          />
          <ellipse cx="104" cy="75" rx="4.3" ry="3.5" fill="#FADCD0" stroke="#C58B74" strokeWidth="0.7" />
          <line x1="78" y1="69.5" x2="78" y2="80.5" stroke="#9E6246" strokeWidth="0.9" opacity="0.5" />

          {/* Parallel gap indicator cue between index & thumb */}
          <line
            x1="104"
            y1="66"
            x2="124"
            y2="66"
            stroke="rgba(96,165,250,0.5)"
            strokeWidth="1.4"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />
          <path d="M119 62 L125 66 L119 70" fill="none" stroke="rgba(96,165,250,0.7)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    }

    // Default clear side-profile C shape
    return (
      <g>
        {/* Forearm */}
        <path d="M36 154 L42 112 C46 102 72 102 76 114 L78 154 Z" fill={`url(#skinBase-${uid})`} stroke="#9E6246" strokeWidth="1" />
        {/* Back fingers shadow stack */}
        <path d="M46 98 C30 74 44 36 82 38 C98 39 108 48 106 54" fill="none" stroke="#BC7A5E" strokeWidth="15" strokeLinecap="round" opacity="0.58" />
        {/* Sweeping C outer silhouette */}
        <path d="M48 108 C24 88 28 38 78 36 C96 36 106 46 104 54 C102 60 92 58 84 53 C64 44 48 56 48 76 C48 90 58 98 76 96 C88 94 96 86 102 88 C108 90 108 99 98 107 C84 118 62 118 48 108 Z" fill={`url(#skinBase-${uid})`} stroke="#9E6246" strokeWidth="1.2" />
        {/* Front highlight along the curve */}
        <path d="M52 103 C34 86 38 44 76 42 C89 41 96 47 98 51" fill="none" stroke="#FFE5D4" strokeWidth="3.5" strokeLinecap="round" opacity="0.45" />
        {/* Clear fingernails */}
        <ellipse cx="101" cy="52" rx="4.2" ry="2.8" transform="rotate(28 101 52)" fill="#FADCD0" stroke="#C88A72" strokeWidth="0.6" />
        <ellipse cx="101" cy="94" rx="4.2" ry="3" transform="rotate(-24 101 94)" fill="#FADCD0" stroke="#C88A72" strokeWidth="0.6" />
        {/* Inner guide curve for C shape */}
        <path d="M88 58 A 20 20 0 1 0 88 84" fill="none" stroke="rgba(96,165,250,0.45)" strokeWidth="1.6" strokeDasharray="3 3" />
      </g>
    );
  };

  // Front anatomical sculpted view
  const renderFrontHand = () => {
    const idx = buildFingerGeometry(48, 82, [24, 18, 15], 13.5, rig.index);
    const mid = buildFingerGeometry(64, 78, [27, 20, 16], 14, rig.middle);
    const rng = buildFingerGeometry(79, 81, [24, 18, 15], 13, rig.ring);
    const pnk = buildFingerGeometry(93, 88, [19, 14, 12], 11.2, rig.pinky);

    // Thumb base & tip
    const tBase = { x: 41, y: 108 };
    const tRad = (rig.thumbAngle * Math.PI) / 180;
    const tMid = rig.thumbTipTarget
      ? { x: (tBase.x + rig.thumbTipTarget.x) / 2 - 4, y: (tBase.y + rig.thumbTipTarget.y) / 2 }
      : {
          x: tBase.x + Math.sin(tRad) * (18 + rig.thumbExt * 6),
          y: tBase.y - Math.cos(tRad) * (18 + rig.thumbExt * 6),
        };
    const tTip = rig.thumbTipTarget ?? {
      x: tMid.x + Math.sin(tRad * (1 - rig.thumbBend * 0.3)) * (16 + rig.thumbExt * 10),
      y: tMid.y - Math.cos(tRad * (1 - rig.thumbBend * 0.3)) * (16 + rig.thumbExt * 10),
    };

    const drawFinger = (
      g: ReturnType<typeof buildFingerGeometry>,
      keyName: string,
      ext: number
    ) => {
      const path = `M ${g.p0.x.toFixed(1)} ${g.p0.y.toFixed(1)} L ${g.p1.x.toFixed(1)} ${g.p1.y.toFixed(1)} L ${g.p2.x.toFixed(1)} ${g.p2.y.toFixed(1)} L ${g.p3.x.toFixed(1)} ${g.p3.y.toFixed(1)}`;
      const isCurled = ext < 0.35;

      return (
        <g key={keyName}>
          {/* Ambient occlusion shadow underneath finger */}
          <path
            d={path}
            fill="none"
            stroke="rgba(78, 38, 22, 0.38)"
            strokeWidth={g.width + 3}
            strokeLinecap="round"
            strokeLinejoin="round"
            transform="translate(1.2, 2.2)"
          />
          {/* Subtle darker contour border for crisp readability */}
          <path
            d={path}
            fill="none"
            stroke="#9E6246"
            strokeWidth={g.width + 1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Natural shaded skin fill */}
          <path
            d={path}
            fill="none"
            stroke={`url(#skinFinger-${uid})`}
            strokeWidth={g.width}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Soft cylindrical light highlight */}
          <path
            d={path}
            fill="none"
            stroke="#FFE9DB"
            strokeWidth={g.width * 0.24}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.48"
            transform="translate(-1.3, 0)"
          />
          {/* Knuckle creases */}
          <line
            x1={g.p1.x - g.width * 0.28}
            y1={g.p1.y}
            x2={g.p1.x + g.width * 0.28}
            y2={g.p1.y}
            stroke="#9E6246"
            strokeWidth="1.0"
            opacity="0.52"
          />
          <line
            x1={g.p2.x - g.width * 0.24}
            y1={g.p2.y}
            x2={g.p2.x + g.width * 0.24}
            y2={g.p2.y}
            stroke="#9E6246"
            strokeWidth="0.9"
            opacity="0.42"
          />
          {/* Curled finger tip pad / fingernail cue */}
          {isCurled ? (
            <ellipse
              cx={g.p3.x}
              cy={g.p3.y}
              rx={g.width * 0.42}
              ry={g.width * 0.34}
              fill="#D49576"
              stroke="#9E6246"
              strokeWidth="0.9"
            />
          ) : (
            <ellipse
              cx={g.p3.x}
              cy={g.p3.y + 1}
              rx={g.width * 0.28}
              ry={g.width * 0.32}
              fill="#FADCD0"
              opacity="0.88"
              stroke="#C58B74"
              strokeWidth="0.6"
            />
          )}
        </g>
      );
    };

    const drawThumb = () => {
      const tPath = `M ${tBase.x.toFixed(1)} ${tBase.y.toFixed(1)} Q ${tMid.x.toFixed(1)} ${tMid.y.toFixed(1)} ${tTip.x.toFixed(1)} ${tTip.y.toFixed(1)}`;
      return (
        <g key="thumb">
          <path
            d={tPath}
            fill="none"
            stroke="rgba(78, 38, 22, 0.38)"
            strokeWidth="18.5"
            strokeLinecap="round"
            transform="translate(1.2, 2)"
          />
          <path
            d={tPath}
            fill="none"
            stroke="#9E6246"
            strokeWidth="16.8"
            strokeLinecap="round"
          />
          <path
            d={tPath}
            fill="none"
            stroke={`url(#skinThumb-${uid})`}
            strokeWidth="15"
            strokeLinecap="round"
          />
          <path
            d={tPath}
            fill="none"
            stroke="#FFE9DB"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0.45"
            transform="translate(-1.5, -1)"
          />
          <ellipse
            cx={tTip.x}
            cy={tTip.y}
            rx="4.2"
            ry="3.4"
            fill="#FADCD0"
            stroke="#C58B74"
            strokeWidth="0.6"
            opacity="0.88"
          />
        </g>
      );
    };

    // Build 21-point MediaPipe overlay coordinates if requested
    const lmPoints: HandLandmark[] = [
      { x: 69 / 140, y: 126 / 160, z: 0 },
      { x: 50 / 140, y: 118 / 160, z: 0 },
      { x: tBase.x / 140, y: tBase.y / 160, z: 0 },
      { x: tMid.x / 140, y: tMid.y / 160, z: 0 },
      { x: tTip.x / 140, y: tTip.y / 160, z: 0 },
      ...[idx, mid, rng, pnk].flatMap((g) => [
        { x: g.p0.x / 140, y: g.p0.y / 160, z: 0 },
        { x: g.p1.x / 140, y: g.p1.y / 160, z: 0 },
        { x: g.p2.x / 140, y: g.p2.y / 160, z: 0 },
        { x: g.p3.x / 140, y: g.p3.y / 160, z: 0 },
      ]),
    ];

    const backFingers = [
      { g: pnk, k: 'pnk', ext: rig.pinky.ext, front: rig.pinky.inFrontOfThumb },
      { g: rng, k: 'rng', ext: rig.ring.ext, front: rig.ring.inFrontOfThumb },
      { g: mid, k: 'mid', ext: rig.middle.ext, front: rig.middle.inFrontOfThumb },
      { g: idx, k: 'idx', ext: rig.index.ext, front: rig.index.inFrontOfThumb },
    ];

    return (
      <g transform={`rotate(${rig.palmRotate} 70 100)`}>
        {/* Wrist & forearm */}
        <path
          d="M47 158 L49 124 C49 116 90 116 91 124 L94 158 Z"
          fill={`url(#skinBase-${uid})`}
          stroke="#9E6246"
          strokeWidth="1.2"
        />

        {/* Extended fingers behind thumb when thumb crosses over */}
        {backFingers.filter((b) => b.ext > 0.35 && !b.front).map((b) => drawFinger(b.g, b.k, b.ext))}

        {/* Sculpted Palm Body */}
        <path
          d="M42 104 C38 84 44 76 58 74 L86 74 C98 76 102 88 99 108 C96 122 86 132 70 132 C54 132 45 122 42 104 Z"
          fill={`url(#skinBase-${uid})`}
          stroke="#9E6246"
          strokeWidth="1.3"
        />

        {/* Realistic Palm Anatomy Pads & Creases */}
        <ellipse cx="55" cy="112" rx="12" ry="15" fill="#F6C9B0" opacity="0.4" />
        <ellipse cx="86" cy="110" rx="9" ry="14" fill="#D59577" opacity="0.28" />
        <path d="M51 94 Q68 99 88 93" fill="none" stroke="#A66549" strokeWidth="1.1" opacity="0.45" />
        <path d="M54 102 Q69 108 82 118" fill="none" stroke="#A66549" strokeWidth="1.1" opacity="0.38" />
        <path d="M58 106 Q54 118 62 126" fill="none" stroke="#A66549" strokeWidth="1.1" opacity="0.34" />

        {/* Thumb behind curled fingers (for A, E, M, N, T) */}
        {!rig.thumbOverFingers && drawThumb()}

        {/* Curled fingers sitting over palm (and over thumb for M, N, T) */}
        {backFingers.filter((b) => b.ext <= 0.35 || b.front).map((b) => drawFinger(b.g, b.k, b.ext))}

        {/* Thumb crossing cleanly IN FRONT of fingers (for B, D, F, I, K, R, S, U, V, W, X) */}
        {rig.thumbOverFingers && drawThumb()}

        {/* Optional crisp 21-point MediaPipe overlay */}
        {showLandmarks && (
          <g>
            {HAND_CONNECTIONS.map(([a, b], i) => (
              <line
                key={i}
                x1={lmPoints[a].x * 140}
                y1={lmPoints[a].y * 160}
                x2={lmPoints[b].x * 140}
                y2={lmPoints[b].y * 160}
                stroke="#22C55E"
                strokeWidth="1.8"
              />
            ))}
            {lmPoints.map((lm, i) => (
              <circle
                key={i}
                cx={lm.x * 140}
                cy={lm.y * 160}
                r={i % 4 === 0 ? 3.1 : 2.1}
                fill="#EF4444"
                stroke="#FFFFFF"
                strokeWidth="0.8"
              />
            ))}
          </g>
        )}
      </g>
    );
  };

  const motionAnim =
    !animated || !rig.motionType || rig.motionType === 'static'
      ? undefined
      : rig.motionType === 'wave'
      ? { rotate: [-7, 9, -7] }
      : rig.motionType === 'circle'
      ? { x: [0, 5, 0, -5, 0], y: [0, -4, -7, -4, 0] }
      : rig.motionType === 'arc-j'
      ? { x: [0, -4, -10], y: [0, 9, 4], rotate: [0, 10, 22] }
      : rig.motionType === 'arc-z'
      ? { x: [-8, 8, -8, 8], y: [-6, -6, 6, 6] }
      : rig.motionType === 'tap'
      ? { y: [0, -6, 0] }
      : { scale: [0.96, 1.04, 0.96], y: [2, -4, 2] };

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#0F172A] via-[#131F3A] to-[#0B1222] ${dims} ${className}`}
      role="img"
      aria-label={label ? `ASL hand sign for ${label}` : 'Realistic ASL hand sign'}
    >
      {/* Subtle studio key-light backdrop halo for realistic portrait clarity */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(59,130,246,0.16),transparent_65%)]" />

      <motion.svg
        viewBox="0 0 140 160"
        className="relative h-full w-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]"
        animate={motionAnim}
        transition={
          motionAnim
            ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
            : undefined
        }
      >
        <defs>
          <radialGradient id={`skinBase-${uid}`} cx="38%" cy="32%" r="72%">
            <stop offset="0%" stopColor="#F5C9B0" />
            <stop offset="55%" stopColor="#E1A687" />
            <stop offset="100%" stopColor="#BD7E60" />
          </radialGradient>
          <linearGradient id={`skinFinger-${uid}`} x1="0" y1="0" x2="1" y2="0.6">
            <stop offset="0%" stopColor="#F8D2BC" />
            <stop offset="52%" stopColor="#E3A98A" />
            <stop offset="100%" stopColor="#BE7F61" />
          </linearGradient>
          <linearGradient id={`skinThumb-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F9D5C1" />
            <stop offset="55%" stopColor="#E5AB8C" />
            <stop offset="100%" stopColor="#C18163" />
          </linearGradient>
          <linearGradient id={`skinEdge-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B87658" />
            <stop offset="100%" stopColor="#8C5139" />
          </linearGradient>
        </defs>

        {rig.view === 'side' ? renderSideProfile() : renderFrontHand()}
      </motion.svg>
    </div>
  );
}
