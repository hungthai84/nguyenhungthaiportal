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

export function extractYouTubeVideoId(rawUrl?: string | null): string | null {
  const value = (rawUrl || '').trim();
  if (!value) return null;

  const shortMatch = value.match(/(?:^|\/\/)(?:www\.)?youtu\.be\/([a-zA-Z0-9_-]{11})(?:[?&#/]|$)/i);
  if (shortMatch?.[1]) return shortMatch[1];

  const embedMatch = value.match(
    /(?:youtube\.com|youtube-nocookie\.com)\/(?:embed|shorts|live|v)\/([a-zA-Z0-9_-]{11})(?:[?&#/]|$)/i
  );
  if (embedMatch?.[1]) return embedMatch[1];

  const watchMatch = value.match(/youtube\.com\/watch\?[^\s#]*[?&]?v=([a-zA-Z0-9_-]{11})(?:[&#]|$)/i);
  if (watchMatch?.[1]) return watchMatch[1];

  return null;
}

export interface YouTubeEmbedOptions {
  autoplay?: boolean;
  mute?: boolean;
  loop?: boolean;
  controls?: boolean;
}

export function buildYouTubeEmbedUrl(
  videoId: string,
  options: YouTubeEmbedOptions = {}
): string {
  const autoplay = options.autoplay ?? true;
  const mute = options.mute ?? true;
  const loop = options.loop ?? true;
  const controls = options.controls ?? false;
  const origin =
    typeof window !== 'undefined' && window.location?.origin && window.location.origin !== 'null'
      ? window.location.origin
      : '';

  const params = new URLSearchParams({
    autoplay: autoplay ? '1' : '0',
    mute: mute ? '1' : '0',
    loop: loop ? '1' : '0',
    playlist: videoId,
    controls: controls ? '1' : '0',
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    iv_load_policy: '3',
    fs: controls ? '1' : '0',
    disablekb: controls ? '0' : '1',
    enablejsapi: '1',
  });
  if (origin) {
    params.set('origin', origin);
  }
  return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`;
}

export function getYouTubeThumbnailUrl(
  videoId: string,
  quality: 'maxresdefault' | 'sddefault' | 'hqdefault' = 'hqdefault'
): string {
  return `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/${quality}.jpg`;
}

export function sendYouTubeCommand(
  iframe: HTMLIFrameElement | null,
  func: 'playVideo' | 'pauseVideo' | 'stopVideo' | 'mute' | 'unMute' | 'seekTo',
  args: unknown[] = []
): void {
  if (!iframe?.contentWindow) return;
  try {
    iframe.contentWindow.postMessage(
      JSON.stringify({ event: 'command', func, args }),
      '*'
    );
  } catch {
    // Ignore cross-origin postMessage errors
  }
}

