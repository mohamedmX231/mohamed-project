import type { Language } from '../types/signbridge';

export interface MediaErrorInfo {
  code: string;
  message: string;
}

/**
 * Translates browser DOMException errors from getUserMedia into clear, actionable
 * English or Arabic messages so users immediately know how to resolve camera/mic issues.
 */
export function describeMediaError(
  err: unknown,
  kind: 'camera' | 'microphone',
  language: Language
): MediaErrorInfo {
  const name = (err as { name?: string })?.name || 'UnknownError';
  const isAr = language === 'ar';
  const label = kind === 'camera' ? (isAr ? 'الكاميرا' : 'camera') : isAr ? 'الميكروفون' : 'microphone';

  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return {
      code: name,
      message: isAr
        ? `تم رفض إذن ${label}. اضغط أيقونة القفل في شريط المتصفح واسمح بـ ${label} ثم أعد المحاولة.`
        : `${kind === 'camera' ? 'Camera' : 'Microphone'} permission denied. Allow access in your browser address bar and try again.`,
    };
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return {
      code: name,
      message: isAr
        ? `لم يتم العثور على ${label} متصل بهذا الجهاز.`
        : `No ${label} device was found on this computer or phone.`,
    };
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return {
      code: name,
      message: isAr
        ? `${label} مستخدمة حالياً من تطبيق آخر (مثل Zoom أو Teams). أغلق التطبيق الآخر وجرّب مجدداً.`
        : `Your ${label} is currently in use by another app. Close other video/call apps and retry.`,
    };
  }
  if (name === 'SecurityError') {
    return {
      code: name,
      message: isAr
        ? `المتصفح منع الوصول إلى ${label} داخل هذا الإطار أو بدون HTTPS. افتح التطبيق في نافذة مستقلة.`
        : `Browser security blocked ${label} access in this context. Ensure HTTPS or open in a standalone tab.`,
    };
  }
  return {
    code: name,
    message: isAr
      ? `تعذّر تشغيل ${label} (${name}). تأكد من توصيل الجهاز وإعطاء الإذن.`
      : `Could not start ${label} (${name}). Check permissions and device connection.`,
  };
}

/**
 * Acquires a live camera MediaStream using progressive fallback constraints
 * so strict desktop/USB webcams never fail with OverconstrainedError.
 */
export async function requestCameraStream(preferredDeviceId?: string): Promise<MediaStream> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    const err = new Error('getUserMedia unavailable');
    err.name = 'SecurityError';
    throw err;
  }

  const attempts: MediaStreamConstraints[] = [];

  if (preferredDeviceId) {
    attempts.push({
      video: { deviceId: { ideal: preferredDeviceId }, width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false,
    });
  }
  attempts.push({
    video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
    audio: false,
  });
  attempts.push({ video: true, audio: false });

  let lastErr: unknown = null;
  for (const constraints of attempts) {
    try {
      return await navigator.mediaDevices.getUserMedia(constraints);
    } catch (err) {
      lastErr = err;
      const name = (err as { name?: string })?.name;
      // If user explicitly denied permission or no camera exists, don't prompt repeatedly
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
        throw err;
      }
    }
  }
  throw lastErr ?? new Error('Unable to acquire camera stream');
}

/**
 * Safely attaches a MediaStream to an HTMLVideoElement and ensures playback begins.
 */
export async function attachStreamToVideo(
  video: HTMLVideoElement | null,
  stream: MediaStream
): Promise<void> {
  if (!video) return;
  video.srcObject = stream;
  video.muted = true;
  video.playsInline = true;
  video.autoplay = true;

  await new Promise<void>((resolve) => {
    if (video.readyState >= 1) {
      resolve();
      return;
    }
    const timer = window.setTimeout(resolve, 1500);
    video.onloadedmetadata = () => {
      window.clearTimeout(timer);
      resolve();
    };
  });

  try {
    await video.play();
  } catch {
    // Some browsers silently autoplay muted inline videos even if promise rejects
  }
}

/**
 * Acquires a live microphone MediaStream with progressive fallback constraints.
 */
export async function requestMicrophoneStream(preferredDeviceId?: string): Promise<MediaStream> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    const err = new Error('getUserMedia unavailable');
    err.name = 'SecurityError';
    throw err;
  }

  const attempts: MediaStreamConstraints[] = [];
  if (preferredDeviceId) {
    attempts.push({
      audio: { deviceId: { ideal: preferredDeviceId }, echoCancellation: true, noiseSuppression: true },
      video: false,
    });
  }
  attempts.push({
    audio: { echoCancellation: true, noiseSuppression: true },
    video: false,
  });
  attempts.push({ audio: true, video: false });

  let lastErr: unknown = null;
  for (const constraints of attempts) {
    try {
      return await navigator.mediaDevices.getUserMedia(constraints);
    } catch (err) {
      lastErr = err;
      const name = (err as { name?: string })?.name;
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
        throw err;
      }
    }
  }
  throw lastErr ?? new Error('Unable to acquire microphone stream');
}
