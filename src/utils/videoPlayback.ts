/**
 * Shared HTML5 <video> helpers for reliable background MP4 autoplay, infinite loop,
 * mute enforcement, visibility/gesture recovery, and MP4/Photos stream normalization.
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

export interface RecoverMp4Options extends PlayBgVideoOptions {
  onFallbackSrc?: (nextSrc: string) => void;
}

export function enforceBgVideoAttributes(
  el: HTMLVideoElement | null,
  options: BgVideoOptions = {}
): void {
  if (!el) return;
  const muted = options.muted ?? true;
  const autoplay = options.autoplay ?? true;
  const loop = options.loop ?? true;

  if (el.defaultMuted !== muted) el.defaultMuted = muted;
  if (el.muted !== muted) el.muted = muted;
  if (el.volume !== 1) el.volume = 1;
  if (el.loop !== loop) el.loop = loop;
  if (el.autoplay !== autoplay) el.autoplay = autoplay;
  if (!el.playsInline) el.playsInline = true;
  if (el.controls) el.controls = false;
  if (!el.disablePictureInPicture) el.disablePictureInPicture = true;
  const remoteEl = el as HTMLVideoElement & { disableRemotePlayback?: boolean };
  if (remoteEl.disableRemotePlayback !== true) remoteEl.disableRemotePlayback = true;

  if (muted) {
    if (!el.hasAttribute('muted')) el.setAttribute('muted', '');
  } else if (el.hasAttribute('muted')) {
    el.removeAttribute('muted');
  }

  if (autoplay) {
    if (!el.hasAttribute('autoplay')) el.setAttribute('autoplay', '');
  } else if (el.hasAttribute('autoplay')) {
    el.removeAttribute('autoplay');
  }

  if (loop) {
    if (!el.hasAttribute('loop')) el.setAttribute('loop', '');
  } else if (el.hasAttribute('loop')) {
    el.removeAttribute('loop');
  }

  if (!el.hasAttribute('playsinline')) el.setAttribute('playsinline', '');
  if (!el.hasAttribute('webkit-playsinline')) el.setAttribute('webkit-playsinline', '');
  if (el.getAttribute('controlsList') !== 'nodownload nofullscreen noremoteplayback noplaybackrate') {
    el.setAttribute('controlsList', 'nodownload nofullscreen noremoteplayback noplaybackrate');
  }
  if (el.hasAttribute('controls')) el.removeAttribute('controls');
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
      playPromise.catch((err: unknown) => {
        const errName =
          err && typeof err === 'object' && 'name' in err
            ? String((err as { name?: unknown }).name ?? '')
            : '';

        // AbortError occurs when src/load() interrupts a pending play(); resume once data is ready
        if (errName === 'AbortError') {
          if (el.readyState >= 2 && el.paused && !document.hidden) {
            window.setTimeout(() => {
              if (!el.isConnected || !el.paused || document.hidden) return;
              el.play()?.catch(() => {});
            }, 80);
          }
          return;
        }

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
    el.currentTime = 0;
  } catch {
    try {
      el.load();
    } catch {
      // Ignore reload error
    }
  }
  ensureBgVideoPlaying(el, {
    ...options,
    autoplay: true,
    loop: true,
  });
}

/**
 * Observes whether a media container is currently visible inside the viewport.
 * Allows callers to pause offscreen videos cleanly to eliminate multi-decoder
 * GPU stutter/lag on scroll & mobile devices, and resume when visible again.
 */
export function observeVideoVisibility(
  targetEl: Element | null,
  onVisibilityChange: (isVisible: boolean) => void,
  threshold: number = 0.05
): () => void {
  if (!targetEl || typeof window === 'undefined') {
    onVisibilityChange(true);
    return () => {};
  }
  if (typeof IntersectionObserver === 'undefined') {
    onVisibilityChange(true);
    return () => {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        onVisibilityChange(entry.isIntersecting && entry.intersectionRatio >= 0);
      }
    },
    { threshold, rootMargin: '80px 0px' }
  );

  observer.observe(targetEl);
  return () => observer.disconnect();
}

/**
 * Starts a progress-aware watchdog timer for an HTML5 <video> element that fires `onStalled`
 * only if the stream fails to decode at least `HAVE_CURRENT_DATA` (`readyState >= 2`)
 * AND stops making download progress for `timeoutMs` (default 11s, safe for large/tail-moov MP4s).
 */
export function startVideoStallWatchdog(
  el: HTMLVideoElement | null,
  onStalled: () => void,
  timeoutMs: number = 11000
): () => void {
  if (!el || typeof window === 'undefined') return () => {};
  if (el.readyState >= 2) return () => {};

  let timer: number | null = null;
  let disposed = false;

  const clearTimer = () => {
    if (timer !== null) {
      window.clearTimeout(timer);
      timer = null;
    }
  };

  const schedule = (delay: number) => {
    clearTimer();
    if (disposed) return;
    timer = window.setTimeout(() => {
      timer = null;
      if (disposed || !el.isConnected || el.readyState >= 2) return;
      onStalled();
    }, delay);
  };

  const handleProgress = () => {
    if (disposed) return;
    if (el.readyState >= 2) {
      clearTimer();
      return;
    }
    // Reset countdown while bytes/metadata are actively flowing
    schedule(timeoutMs);
  };

  const handleReady = () => {
    clearTimer();
  };

  el.addEventListener('progress', handleProgress);
  el.addEventListener('loadedmetadata', handleProgress);
  el.addEventListener('loadeddata', handleReady);
  el.addEventListener('canplay', handleReady);
  el.addEventListener('playing', handleReady);

  schedule(timeoutMs);

  return () => {
    disposed = true;
    clearTimer();
    el.removeEventListener('progress', handleProgress);
    el.removeEventListener('loadedmetadata', handleProgress);
    el.removeEventListener('loadeddata', handleReady);
    el.removeEventListener('canplay', handleReady);
    el.removeEventListener('playing', handleReady);
  };
}

/**
 * Cleanly pauses and releases an HTML5 <video> decoder buffer on unmount.
 */
export function resetVideoElement(el: HTMLVideoElement | null): void {
  if (!el) return;
  try {
    if (!el.paused) el.pause();
    el.removeAttribute('src');
    el.load();
  } catch {
    // Ignore cleanup errors
  }
}

const MP4_PROXY_ELIGIBLE_EXACT_HOSTS = new Set([
  'cdn.scena.ai',
  'cdn.dribbble.com',
  'v1.pinimg.com',
]);

const MP4_PROXY_ELIGIBLE_SUFFIXES = [
  '.cloudfront.net',
  '.cdn.digitaloceanspaces.com',
  '.googleusercontent.com',
  '.googlevideo.com',
  '.b-cdn.net',
  '.amazonaws.com',
];

export function canUseSameOriginMp4Proxy(rawSrc?: string | null): boolean {
  const trimmed = (rawSrc || '').trim();
  if (!trimmed.startsWith('https://')) return false;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    return (
      MP4_PROXY_ELIGIBLE_EXACT_HOSTS.has(host) ||
      MP4_PROXY_ELIGIBLE_SUFFIXES.some((suffix) => host.endsWith(suffix))
    );
  } catch {
    return false;
  }
}

export function buildMp4ProxyUrl(rawSrc?: string | null): string | null {
  const normalized = normalizePlayableMp4Src(rawSrc);
  if (!normalized || normalized.startsWith('/api/media/')) return null;
  if (!canUseSameOriginMp4Proxy(normalized)) return null;
  return `/api/media/mp4?url=${encodeURIComponent(normalized)}`;
}

export function normalizePlayableMp4Src(rawSrc?: string | null): string {
  const trimmed = (rawSrc || '').trim();
  if (!trimmed) return '';

  // Upgrade Pinterest HEVC (hvc1) MP4 links to universal H.264 (avc1) variant so Chrome/Firefox play reliably
  if (/^https:\/\/v1\.pinimg\.com\/videos\/iht\/hevcMp4V3\//i.test(trimmed)) {
    return trimmed.replace(/\/videos\/iht\/hevcMp4V3\//i, '/videos/iht/expMp4/');
  }

  if (/^https:\/\/(photos\.app\.goo\.gl\/|photos\.google\.com\/share\/)/i.test(trimmed)) {
    return `/api/media/photos-video?url=${encodeURIComponent(trimmed)}`;
  }

  return trimmed;
}

export function resetMp4FallbackState(el: HTMLVideoElement | null): void {
  if (!el) return;
  delete el.dataset.mp4FallbackStage;
  delete el.dataset.mp4BaseSrc;
  delete el.dataset.mp4LastRecoverAt;
}

/**
 * Automatically recovers a failing HTML5 <video> element by falling back from:
 *   Stage 1 (direct CDN) -> Stage 2 (same-origin /api/media/mp4 range proxy) ->
 *   Stage 3 (clean direct CDN cache-busted retry in case proxy is unavailable/404 on static hosts).
 * Includes a 2200ms cooldown so rapid duplicate error events never burn all recovery stages at once.
 */
export function tryRecoverMp4VideoError(
  el: HTMLVideoElement | null,
  rawSrc?: string | null,
  playOptions: RecoverMp4Options = { muted: true, autoplay: true, loop: true }
): boolean {
  if (!el) return false;
  const sourceCandidate = normalizePlayableMp4Src(
    rawSrc || el.dataset.mp4BaseSrc || el.getAttribute('src') || el.currentSrc || ''
  );
  if (!sourceCandidate) return false;

  // Reset fallback stage automatically whenever the underlying source URL changes
  if (el.dataset.mp4BaseSrc && el.dataset.mp4BaseSrc !== sourceCandidate) {
    delete el.dataset.mp4FallbackStage;
    delete el.dataset.mp4LastRecoverAt;
  }
  el.dataset.mp4BaseSrc = sourceCandidate;

  // Cooldown guard: ignore duplicate recovery triggers fired within 2.2s for an already-loading stage
  const now = Date.now();
  const lastRecoverAt = Number(el.dataset.mp4LastRecoverAt || 0);
  if (lastRecoverAt > 0 && now - lastRecoverAt < 2200 && !el.error) {
    return true;
  }

  const currentStage = el.dataset.mp4FallbackStage || 'direct';

  const applyFallbackSrc = (nextSrc: string, nextStage: 'proxy' | 'reloaded') => {
    el.dataset.mp4FallbackStage = nextStage;
    el.dataset.mp4LastRecoverAt = String(Date.now());
    if (playOptions.onFallbackSrc) {
      playOptions.onFallbackSrc(nextSrc);
    }
    if (el.getAttribute('src') !== nextSrc) {
      el.src = nextSrc;
    }
    try {
      el.load();
    } catch {
      // Ignore load exception
    }
    if (playOptions.autoplay !== false) {
      ensureBgVideoPlaying(el, playOptions);
    }
  };

  // Stage 1 -> Stage 2: switch direct external CDN URL to same-origin inline MP4 proxy
  if (currentStage === 'direct') {
    const proxyUrl = buildMp4ProxyUrl(sourceCandidate);
    if (proxyUrl && el.getAttribute('src') !== proxyUrl) {
      applyFallbackSrc(proxyUrl, 'proxy');
      return true;
    }
  }

  // Stage 2 -> Stage 3: clean cache-busted direct CDN retry (also recovers when /api/media/mp4 is 404 on static hosting)
  if (currentStage !== 'reloaded') {
    const retryBase =
      !sourceCandidate.startsWith('blob:') && !sourceCandidate.startsWith('data:')
        ? sourceCandidate
        : (el.getAttribute('src') || '').trim();
    if (retryBase && !retryBase.startsWith('blob:') && !retryBase.startsWith('data:')) {
      const cleanBase = retryBase.replace(/([?&])_r=\d+(&|$)/, (_, sep, trail) =>
        trail === '&' ? sep : ''
      );
      const sep = cleanBase.includes('?') ? '&' : '?';
      applyFallbackSrc(`${cleanBase}${sep}_r=1`, 'reloaded');
      return true;
    }
  }

  return false;
}

export function isLikelyVideoUrl(rawUrl?: string | null): boolean {
  const link = (rawUrl || '').trim();
  if (!link) return false;
  if (/\.(mp4|m4v|webm|ogg|mov)([?#].*)?$/i.test(link)) return true;
  if (/youtube\.com|youtu\.be|youtube-nocookie\.com/i.test(link)) return true;
  if (/^https:\/\/(photos\.app\.goo\.gl\/|photos\.google\.com\/share\/)/i.test(link)) return true;
  if (/^\/api\/media\/(?:mp4|photos-video)/i.test(link)) {
    return true;
  }
  return false;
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

