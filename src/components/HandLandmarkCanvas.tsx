import { useEffect, useRef } from 'react';
import { HAND_CONNECTIONS } from '../services/aiBridge';
import type { HandLandmark } from '../types/signbridge';

interface HandLandmarkCanvasProps {
  landmarks: HandLandmark[];
  highContrast?: boolean;
  showIndices?: boolean;
  className?: string;
}

/**
 * Renders 21 MediaPipe-style hand landmarks on top of a webcam preview
 * or simulation viewport using red points and green bone connections.
 */
export function HandLandmarkCanvas({
  landmarks,
  highContrast = false,
  showIndices = false,
  className = '',
}: HandLandmarkCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));

    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    if (!landmarks || landmarks.length < 21) return;

    // Bounding box around detected hand for computer-vision feel
    let minX = 1,
      minY = 1,
      maxX = 0,
      maxY = 0;
    for (const lm of landmarks) {
      if (lm.x < minX) minX = lm.x;
      if (lm.y < minY) minY = lm.y;
      if (lm.x > maxX) maxX = lm.x;
      if (lm.y > maxY) maxY = lm.y;
    }
    const pad = 18;
    const bx = Math.max(6, minX * w - pad);
    const by = Math.max(6, minY * h - pad);
    const bw = Math.min(w - bx - 6, (maxX - minX) * w + pad * 2);
    const bh = Math.min(h - by - 6, (maxY - minY) * h + pad * 2);

    ctx.save();
    ctx.strokeStyle = highContrast ? 'rgba(34, 211, 238, 0.85)' : 'rgba(59, 130, 246, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(bx, by, bw, bh);
    ctx.setLineDash([]);

    // Green corner brackets on detection frame
    const corner = 12;
    ctx.strokeStyle = highContrast ? '#22D3EE' : '#22C55E';
    ctx.lineWidth = 2;
    const drawCorner = (x: number, y: number, dx: number, dy: number) => {
      ctx.beginPath();
      ctx.moveTo(x, y + dy * corner);
      ctx.lineTo(x, y);
      ctx.lineTo(x + dx * corner, y);
      ctx.stroke();
    };
    drawCorner(bx, by, 1, 1);
    drawCorner(bx + bw, by, -1, 1);
    drawCorner(bx, by + bh, 1, -1);
    drawCorner(bx + bw, by + bh, -1, -1);
    ctx.restore();

    // Draw green hand bone connections
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = highContrast ? '#4ADE80' : '#22C55E';
    ctx.lineWidth = highContrast ? 3.2 : 2.5;
    ctx.shadowColor = 'rgba(34, 197, 94, 0.55)';
    ctx.shadowBlur = highContrast ? 8 : 5;

    for (const [startIdx, endIdx] of HAND_CONNECTIONS) {
      const a = landmarks[startIdx];
      const b = landmarks[endIdx];
      if (!a || !b) continue;
      ctx.beginPath();
      ctx.moveTo(a.x * w, a.y * h);
      ctx.lineTo(b.x * w, b.y * h);
      ctx.stroke();
    }
    ctx.restore();

    // Draw red landmark joints
    landmarks.forEach((lm, idx) => {
      const x = lm.x * w;
      const y = lm.y * h;
      const isTip = idx === 4 || idx === 8 || idx === 12 || idx === 16 || idx === 20;
      const radius = isTip ? (highContrast ? 5 : 4.2) : idx === 0 ? 5 : 3.2;

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = highContrast ? '#FF3B30' : '#EF4444';
      ctx.fill();
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.stroke();

      if (showIndices && (isTip || idx === 0)) {
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.fillStyle = '#F8FAFC';
        ctx.fillText(String(idx), x + 6, y + 3);
      }
    });
  }, [landmarks, highContrast, showIndices]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none h-full w-full ${className}`}
      aria-label="Hand landmark tracking overlay"
    />
  );
}
