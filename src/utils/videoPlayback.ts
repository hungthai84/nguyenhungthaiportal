/**
 * Shared HTML5 <video> helpers for reliable background MP4 autoplay, infinite loop,
 * mute enforcement, visibility/gesture recovery, and Drive/Photos stream normalization.
 */

export interface BgVideoOptions {
  muted?: boolean;
  autoplay?: boolean;
  loop?: boolean;
}

export interface PlayBgVideoOptions extends BgVideoOptions {
  allowMutedFallback?: boolean;
  onMutedFallback?: () => void;
}

export function enforceBgVideoAttributes(
  el: HTMLVideoElement | null,
  options: BgVideoOptions = {}
): void {
  if (!el) return;
  const muted = options.muted ?? true;
  const autoplay = options.autoplay ?? true;
  const loop = options.loop ?? true;

  el.defaultMuted = muted;
  el.muted = muted;
  el.volume = 1;
  el.loop = loop;
  el.autoplay = autoplay;
  el.playsInline = true;
  el.controls = false;
  el.disablePictureInPicture = true;
  (el as HTMLVideoElement & { disableRemotePlayback?: boolean }).disableRemotePlayback = true;

  if (muted) {
    el.setAttribute('muted', '');
  } else {
    el.removeAttribute('muted');
  }

  if (autoplay) {
    el.setAttribute('autoplay', '');
  } else {
    el.removeAttribute('autoplay');
  }

  if (loop) {
    el.setAttribute('loop', '');
  } else {
    el.removeAttribute('loop');
  }

  el.setAttribute('playsinline', '');
  el.setAttribute('webkit-playsinline', '');
  el.setAttribute('controlsList', 'nodownload nofullscreen noremoteplayback noplaybackrate');
  el.removeAttribute('controls');
}

export function ensureBgVideoPlaying(
  el: HTMLVideoElement | null,
  options: PlayBgVideoOptions = {}
): void {
  if (!el) return;
  const autoplay = options.autoplay ?? true;
  const loop = options.loop ?? true;
  const muted = options.muted ?? true;

  enforceBgVideoAttributes(el, { muted, autoplay, loop });

  if (!autoplay) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  if (!el.paused && !el.ended) return;

  try {
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (options.allowMutedFallback === false) return;
        const wasUnmuted = !muted || !el.muted;
        el.defaultMuted = true;
        el.muted = true;
        el.setAttribute('muted', '');
        if (wasUnmuted) {
          options.onMutedFallback?.();
        }
        try {
          el.play()?.catch(() => {});
        } catch {
          // Ignore secondary play error
        }
      });
    }
  } catch {
    // Ignore synchronous play exception
  }
}

export function restartBgVideoLoop(
  el: HTMLVideoElement | null,
  options: PlayBgVideoOptions = {}
): void {
  if (!el) return;
  const loop = options.loop ?? true;
  if (!loop) return;
  enforceBgVideoAttributes(el, {
    muted: options.muted ?? true,
    autoplay: options.autoplay ?? true,
    loop: true,
  });
  try {
    if (Number.isFinite(el.duration) && el.duration > 0) {
      el.currentTime = 0;
    } else {
      el.currentTime = 0;
    }
  } catch {
    try {
      el.load();
    } catch {}
  }
  ensureBgVideoPlaying(el, {
    ...options,
    autoplay: true,
    loop: true,
  });
}

export function extractGoogleDriveFileId(rawValue?: string | null): string | null {
  const value = (rawValue || '').trim();
  if (!value) return null;

  if (/^[a-zA-Z0-9_-]{20,}$/.test(value)) {
    return value;
  }

  const filePathMatch = value.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{20,})/i);
  if (filePathMatch?.[1]) {
    return filePathMatch[1];
  }

  const queryIdMatch = value.match(
    /(?:drive\.google\.com|drive\.usercontent\.google\.com)\/[^\s]*[?&]id=([a-zA-Z0-9_-]{20,})/i
  );
  if (queryIdMatch?.[1]) {
    return queryIdMatch[1];
  }

  return null;
}

export function normalizePlayableMp4Src(rawSrc?: string | null): string {
  const trimmed = (rawSrc || '').trim();
  if (!trimmed) return '';
  if (/^https:\/\/(photos\.app\.goo\.gl\/|photos\.google\.com\/share\/)/i.test(trimmed)) {
    return `/api/media/photos-video?url=${encodeURIComponent(trimmed)}`;
  }
  return trimmed;
}
