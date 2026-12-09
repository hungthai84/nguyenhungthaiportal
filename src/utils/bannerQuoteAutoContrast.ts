/**
 * Ambient-Aware Auto-Contrast Engine for Banner Card Quotes (.banner-quote)
 *
 * Evaluates the real visual environment behind each banner quote — compositing
 * page/wallpaper base, main card, banner surface (including gradients & glass
 * alpha), scrim overlay, and live image/video media pixels (when CORS permits) —
 * then computes WCAG 2.1 relative luminance & contrast ratio to select the
 * crispest, theme-harmonized foreground color and subtle protective halo.
 */

export interface RgbaColor {
  r: number; // 0..255
  g: number; // 0..255
  b: number; // 0..255
  a: number; // 0..1
}

export interface AutoQuoteContrastResult {
  color: string;
  textShadow: string;
  polarity: 'dark-text' | 'light-text';
  backgroundLuminance: number;
  contrastRatio: number;
}

const BANNER_QUOTE_SELECTOR =
  ':is(.banner-card, .hero-banner, [data-element-type="banner-card"], [id$="-hero-banner"], #interview-questions-card) :is(.banner-quote, #interview-banner-quote)';

/** Parse #hex, rgb(), rgba(), or extract average stops from CSS linear/radial-gradient(). */
export function parseCssColorToRgba(raw: string | null | undefined): RgbaColor | null {
  if (!raw) return null;
  const s = raw.trim();
  if (!s || s === 'none' || s === 'transparent') return null;

  // 1. Direct rgb() / rgba()
  const rgbMatch = s.match(
    /^rgba?\(\s*([0-9.]+)\s*[,\s]\s*([0-9.]+)\s*[,\s]\s*([0-9.]+)(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/i
  );
  if (rgbMatch) {
    const r = Math.max(0, Math.min(255, parseFloat(rgbMatch[1])));
    const g = Math.max(0, Math.min(255, parseFloat(rgbMatch[2])));
    const b = Math.max(0, Math.min(255, parseFloat(rgbMatch[3])));
    let a = 1;
    if (rgbMatch[4]) {
      a = rgbMatch[4].endsWith('%')
        ? parseFloat(rgbMatch[4]) / 100
        : parseFloat(rgbMatch[4]);
    }
    return { r, g, b, a: Math.max(0, Math.min(1, a)) };
  }

  // 2. Direct #hex
  const hexMatch = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (hexMatch) {
    const hex = hexMatch[1];
    if (hex.length === 3) {
      return {
        r: parseInt(hex[0] + hex[0], 16),
        g: parseInt(hex[1] + hex[1], 16),
        b: parseInt(hex[2] + hex[2], 16),
        a: 1,
      };
    }
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
    return { r, g, b, a };
  }

  // 3. Extract all color tokens inside CSS gradients and average them weighted by alpha
  if (/gradient\(/i.test(s)) {
    const tokens: RgbaColor[] = [];
    const colorPattern =
      /rgba?\(\s*[0-9.]+\s*[,\s]\s*[0-9.]+\s*[,\s]\s*[0-9.]+(?:\s*[,/]\s*[0-9.]+%?)?\s*\)|#[0-9a-f]{3,8}\b/gi;
    const matches = s.match(colorPattern);
    if (matches && matches.length > 0) {
      for (const m of matches) {
        const parsed = parseCssColorToRgba(m);
        if (parsed) tokens.push(parsed);
      }
    }
    if (tokens.length > 0) {
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let aSum = 0;
      let weightSum = 0;
      for (const t of tokens) {
        const w = Math.max(0.05, t.a);
        rSum += t.r * w;
        gSum += t.g * w;
        bSum += t.b * w;
        aSum += t.a;
        weightSum += w;
      }
      return {
        r: rSum / weightSum,
        g: gSum / weightSum,
        b: bSum / weightSum,
        a: Math.max(0, Math.min(1, aSum / tokens.length)),
      };
    }
  }

  return null;
}

/** Alpha-composite foreground `fg` over opaque/translucent background `bg` (Porter-Duff source-over). */
export function blendRgbaOver(fg: RgbaColor, bg: RgbaColor): RgbaColor {
  const outA = fg.a + bg.a * (1 - fg.a);
  if (outA <= 0.0001) return { r: 0, g: 0, b: 0, a: 0 };
  return {
    r: (fg.r * fg.a + bg.r * bg.a * (1 - fg.a)) / outA,
    g: (fg.g * fg.a + bg.g * bg.a * (1 - fg.a)) / outA,
    b: (fg.b * fg.a + bg.b * bg.a * (1 - fg.a)) / outA,
    a: outA,
  };
}

/** WCAG 2.1 relative luminance (0 = pure black, 1 = pure white). */
export function relativeLuminance(r: number, g: number, b: number): number {
  const linearize = (channel: number) => {
    const s = Math.max(0, Math.min(255, channel)) / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

/** WCAG 2.1 contrast ratio (1..21). */
export function contrastRatio(l1: number, l2: number): number {
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Selects the optimal high-contrast, chromatically harmonized quote text color
 * and subtle readability halo for the measured surrounding background color.
 */
export function pickOptimalQuoteStyle(
  bg: RgbaColor,
  luminanceStdDev = 0
): AutoQuoteContrastResult {
  const bgLum = relativeLuminance(bg.r, bg.g, bg.b);
  const isWarmBg = bg.r - bg.b >= 14;
  const isCoolBg = bg.b - bg.r >= 14;

  // Candidate dark-ink & light-ink palettes harmonized to ambient hue warmth
  const darkCandidate = isWarmBg
    ? { hex: '#241409', r: 36, g: 20, b: 9 }
    : isCoolBg
      ? { hex: '#0B1D3A', r: 11, g: 29, b: 58 }
      : { hex: '#0F172A', r: 15, g: 23, b: 42 };

  const lightCandidate = isWarmBg
    ? { hex: '#FFFDF5', r: 255, g: 253, b: 245 }
    : { hex: '#FFFFFF', r: 255, g: 255, b: 255 };

  const darkCR = contrastRatio(bgLum, relativeLuminance(darkCandidate.r, darkCandidate.g, darkCandidate.b));
  const lightCR = contrastRatio(bgLum, relativeLuminance(lightCandidate.r, lightCandidate.g, lightCandidate.b));

  // Slight perceptual preference for dark ink on light-mid surfaces (threshold ~0.34 luminance)
  const useDarkText = darkCR >= lightCR;
  const highBusyBackdrop = luminanceStdDev >= 0.16;

  if (useDarkText) {
    const textShadow = highBusyBackdrop
      ? '0 1px 4px rgba(255, 255, 255, 0.92), 0 0 12px rgba(255, 255, 255, 0.78)'
      : bgLum < 0.62
        ? '0 1px 3px rgba(255, 255, 255, 0.72), 0 0 8px rgba(255, 255, 255, 0.45)'
        : '0 1px 0 rgba(255, 255, 255, 0.55)';

    return {
      color: darkCandidate.hex,
      textShadow,
      polarity: 'dark-text',
      backgroundLuminance: bgLum,
      contrastRatio: darkCR,
    };
  }

  const textShadow = highBusyBackdrop
    ? '0 1px 4px rgba(0, 0, 0, 0.92), 0 3px 12px rgba(0, 0, 0, 0.76), 0 0 2px rgba(0, 0, 0, 0.9)'
    : bgLum > 0.18
      ? '0 1px 4px rgba(0, 0, 0, 0.78), 0 2px 10px rgba(0, 0, 0, 0.52)'
      : '0 1px 3px rgba(0, 0, 0, 0.55)';

  return {
    color: lightCandidate.hex,
    textShadow,
    polarity: 'light-text',
    backgroundLuminance: bgLum,
    contrastRatio: lightCR,
  };
}

let sharedSampleCanvas: HTMLCanvasElement | null = null;

function getSampleCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (!sharedSampleCanvas) {
    sharedSampleCanvas = document.createElement('canvas');
    sharedSampleCanvas.width = 16;
    sharedSampleCanvas.height = 8;
  }
  return sharedSampleCanvas;
}

/**
 * Attempts to sample average RGBA + luminance standard deviation of an image or
 * video element specifically behind `quoteRect`. Returns null safely if tainted by CORS
 * or not yet decoded.
 */
function sampleMediaRegion(
  mediaEl: HTMLImageElement | HTMLVideoElement,
  quoteRect: DOMRect
): { rgba: RgbaColor; stdDev: number } | null {
  try {
    const mediaRect = mediaEl.getBoundingClientRect();
    if (mediaRect.width < 16 || mediaRect.height < 16) return null;

    let srcW = 0;
    let srcH = 0;
    if (mediaEl instanceof HTMLVideoElement) {
      if (mediaEl.readyState < 2 || mediaEl.videoWidth <= 0 || mediaEl.videoHeight <= 0) {
        return null;
      }
      srcW = mediaEl.videoWidth;
      srcH = mediaEl.videoHeight;
    } else {
      if (!mediaEl.complete || mediaEl.naturalWidth <= 0 || mediaEl.naturalHeight <= 0) {
        return null;
      }
      srcW = mediaEl.naturalWidth;
      srcH = mediaEl.naturalHeight;
    }

    const canvas = getSampleCanvas();
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx) return null;

    // Map quoteRect into object-fit: cover coordinates of mediaEl
    const scale = Math.max(mediaRect.width / srcW, mediaRect.height / srcH);
    const renderedW = srcW * scale;
    const renderedH = srcH * scale;
    const offsetX = (renderedW - mediaRect.width) / 2;
    const offsetY = (renderedH - mediaRect.height) / 2;

    const relLeft = Math.max(0, quoteRect.left - mediaRect.left);
    const relTop = Math.max(0, quoteRect.top - mediaRect.top);
    const relW = Math.max(8, Math.min(mediaRect.width - relLeft, quoteRect.width || mediaRect.width));
    const relH = Math.max(8, Math.min(mediaRect.height - relTop, quoteRect.height || mediaRect.height));

    const sx = Math.max(0, Math.min(srcW - 1, (relLeft + offsetX) / scale));
    const sy = Math.max(0, Math.min(srcH - 1, (relTop + offsetY) / scale));
    const sw = Math.max(1, Math.min(srcW - sx, relW / scale));
    const sh = Math.max(1, Math.min(srcH - sy, relH / scale));

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(mediaEl, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const count = data.length / 4;
    if (count === 0) return null;

    let rSum = 0;
    let gSum = 0;
    let bSum = 0;
    const lums: number[] = [];

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      rSum += r;
      gSum += g;
      bSum += b;
      lums.push(relativeLuminance(r, g, b));
    }

    const meanLum = lums.reduce((a, b) => a + b, 0) / count;
    const variance = lums.reduce((acc, l) => acc + (l - meanLum) * (l - meanLum), 0) / count;

    return {
      rgba: { r: rSum / count, g: gSum / count, b: bSum / count, a: 1 },
      stdDev: Math.sqrt(variance),
    };
  } catch {
    // CORS-tainted canvas or unreadable frame — fall back cleanly to CSS compositing
    return null;
  }
}

function extractElementSurfaceRgba(el: Element | null): RgbaColor | null {
  if (!el || typeof window === 'undefined') return null;
  const cs = window.getComputedStyle(el);
  if (cs.display === 'none' || cs.visibility === 'hidden') return null;
  const elOpacity = parseFloat(cs.opacity || '1');
  if (!Number.isFinite(elOpacity) || elOpacity <= 0.02) return null;

  const bgColor = parseCssColorToRgba(cs.backgroundColor);
  const bgImgColor = parseCssColorToRgba(cs.backgroundImage);

  let combined: RgbaColor | null = null;
  if (bgColor && bgColor.a > 0.01) {
    combined = bgColor;
  }
  if (bgImgColor && bgImgColor.a > 0.01) {
    combined = combined ? blendRgbaOver(bgImgColor, combined) : bgImgColor;
  }
  if (!combined) return null;
  return { ...combined, a: Math.max(0, Math.min(1, combined.a * elOpacity)) };
}

/** Evaluates ambient background behind a single banner quote element and applies optimal contrast vars. */
export function evaluateBannerQuoteContrast(quoteEl: HTMLElement): AutoQuoteContrastResult | null {
  if (typeof window === 'undefined' || !quoteEl.isConnected) return null;

  const docEl = document.documentElement;
  const isDocDark =
    docEl.classList.contains('dark') ||
    docEl.getAttribute('data-material-appearance') === 'dark';

  // 1. Start with document/page base color
  const baseDefault: RgbaColor = isDocDark
    ? { r: 15, g: 23, b: 42, a: 1 }
    : { r: 244, g: 246, b: 251, a: 1 };

  let composited: RgbaColor = baseDefault;
  let stdDev = 0;

  const quoteRect = quoteEl.getBoundingClientRect();

  // Layer A: Global wallpaper layer (ambient gradient or image/video wallpaper)
  const wallpaperLayer = document.getElementById('global-wallpaper-layer');
  if (wallpaperLayer) {
    const ambientBase = wallpaperLayer.querySelector('.ambient-layer-base');
    const ambientSurface = extractElementSurfaceRgba(ambientBase) || extractElementSurfaceRgba(wallpaperLayer);
    if (ambientSurface) {
      composited = blendRgbaOver(ambientSurface, composited);
    }
    const wpMedia = wallpaperLayer.querySelector<HTMLImageElement | HTMLVideoElement>('video, img');
    if (wpMedia) {
      const wpSample = sampleMediaRegion(wpMedia, quoteRect);
      if (wpSample) {
        composited = blendRgbaOver(wpSample.rgba, composited);
        stdDev = Math.max(stdDev, wpSample.stdDev * 0.45);
      }
    }
  } else {
    const bodyBg = extractElementSurfaceRgba(document.body);
    if (bodyBg) composited = blendRgbaOver(bodyBg, composited);
  }

  // Layer B: Main card behind the banner (if any)
  const mainCard = quoteEl.closest('[data-main-card="true"], .page-main-card');
  const mainCardSurface = extractElementSurfaceRgba(mainCard);
  if (mainCardSurface) {
    composited = blendRgbaOver(mainCardSurface, composited);
  }

  // Layer C: Banner card surface itself
  const bannerCard = quoteEl.closest(
    '.banner-card, .hero-banner, [data-element-type="banner-card"], [id$="-hero-banner"], #interview-questions-card'
  );
  const bannerSurface = extractElementSurfaceRgba(bannerCard);
  if (bannerSurface) {
    composited = blendRgbaOver(bannerSurface, composited);
    // Opaque banner surface hides wallpaper variance underneath
    if (bannerSurface.a >= 0.86) {
      stdDev = 0;
    }
  }

  // Layer D: Visible media inside the banner card (VideoBanner / photo backdrop)
  if (bannerCard) {
    const mediaWrap = bannerCard.querySelector<HTMLElement>('.project-detail-banner-media');
    if (mediaWrap) {
      const mcs = window.getComputedStyle(mediaWrap);
      const mediaOpacity = parseFloat(mcs.opacity || '1');
      const mediaRect = mediaWrap.getBoundingClientRect();
      const isMediaVisible =
        mcs.display !== 'none' &&
        mcs.visibility !== 'hidden' &&
        mediaOpacity > 0.15 &&
        mediaRect.width > 20 &&
        mediaRect.height > 20;

      if (isMediaVisible) {
        const mediaEl = mediaWrap.querySelector<HTMLVideoElement | HTMLImageElement>('video, img');
        const sampled = mediaEl ? sampleMediaRegion(mediaEl, quoteRect) : null;
        if (sampled) {
          composited = blendRgbaOver(
            { ...sampled.rgba, a: Math.min(1, mediaOpacity) },
            composited
          );
          stdDev = Math.max(stdDev, sampled.stdDev);
        } else {
          // Cross-origin video/image inside banner: check if an active <video> or loaded <img> is rendered
          const hasActiveVideo = Boolean(
            mediaEl instanceof HTMLVideoElement && mediaEl.readyState >= 1
          );
          const hasLoadedImg = Boolean(
            mediaEl instanceof HTMLImageElement && mediaEl.complete && mediaEl.naturalWidth > 0
          );
          if (hasActiveVideo || hasLoadedImg) {
            // Video/photo banners carry rich visual motion — bias slightly toward dark-backdrop readability
            // while respecting the banner's own scrim and theme appearance
            const mediaFallback: RgbaColor = isDocDark
              ? { r: 22, g: 30, b: 48, a: 0.72 * mediaOpacity }
              : { r: 34, g: 44, b: 64, a: 0.58 * mediaOpacity };
            composited = blendRgbaOver(mediaFallback, composited);
            stdDev = Math.max(stdDev, 0.2);
          }
        }
      }
    }

    // Layer E: Protective scrim over banner media
    const scrimEl = bannerCard.querySelector<HTMLElement>('.project-detail-banner-scrim');
    const scrimSurface = extractElementSurfaceRgba(scrimEl);
    if (scrimSurface) {
      composited = blendRgbaOver(scrimSurface, composited);
    }
  }

  const result = pickOptimalQuoteStyle(composited, stdDev);

  quoteEl.style.setProperty('--banner-quote-auto-color', result.color);
  quoteEl.style.setProperty('--banner-quote-auto-shadow', result.textShadow);
  quoteEl.dataset.quoteContrast = result.polarity;

  return result;
}

/** Re-evaluates all currently mounted banner quotes across the document. */
export function refreshAllBannerQuotesContrast(): void {
  if (typeof document === 'undefined') return;
  const quotes = document.querySelectorAll<HTMLElement>(BANNER_QUOTE_SELECTOR);
  quotes.forEach((el) => {
    evaluateBannerQuoteContrast(el);
  });
}

/**
 * Starts a single lightweight global observer that keeps every banner quote's
 * foreground color & readability halo continuously synchronized with theme,
 * material, wallpaper, banner compact/expand transitions, and video frames.
 */
export function startBannerQuoteAutoContrastObserver(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  let rafId: number | null = null;
  let settleTimer: number | null = null;

  const scheduleRefresh = (withSettlePass = false) => {
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(() => {
      rafId = null;
      refreshAllBannerQuotesContrast();
    });
    if (withSettlePass) {
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        settleTimer = null;
        refreshAllBannerQuotesContrast();
      }, 360);
    }
  };

  // Initial pass
  scheduleRefresh(true);

  // Observe <html> theme, material, appearance & wallpaper attribute changes
  const htmlObserver = new MutationObserver(() => {
    scheduleRefresh(true);
  });
  htmlObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: [
      'class',
      'style',
      'data-card-style',
      'data-theme',
      'data-ums',
      'data-material-id',
      'data-material-appearance',
      'data-has-wallpaper',
    ],
  });

  // Observe DOM additions/removals (tab switches, lazy views) & banner compact toggles
  const bodyObserver = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === 'attributes' && m.attributeName === 'data-banner-compact') {
        scheduleRefresh(true);
        return;
      }
      if (m.type === 'childList' && (m.addedNodes.length > 0 || m.removedNodes.length > 0)) {
        scheduleRefresh(true);
        return;
      }
    }
  });
  bodyObserver.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-banner-compact'],
  });

  // Re-evaluate when media inside banners finishes loading or viewport resizes
  const handleMediaReady = () => scheduleRefresh(false);
  const handleResize = () => scheduleRefresh(false);
  document.addEventListener('loadeddata', handleMediaReady, true);
  document.addEventListener('load', handleMediaReady, true);
  window.addEventListener('resize', handleResize, { passive: true });

  // Gentle periodic check ONLY when a visible banner video is actively playing
  const videoSampleInterval = window.setInterval(() => {
    if (document.hidden) return;
    const playingBannerVideo = document.querySelector<HTMLVideoElement>(
      '.banner-card .project-detail-banner-media video, .hero-banner .project-detail-banner-media video'
    );
    if (playingBannerVideo && !playingBannerVideo.paused && playingBannerVideo.readyState >= 2) {
      refreshAllBannerQuotesContrast();
    }
  }, 1800);

  return () => {
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    if (settleTimer !== null) window.clearTimeout(settleTimer);
    window.clearInterval(videoSampleInterval);
    htmlObserver.disconnect();
    bodyObserver.disconnect();
    document.removeEventListener('loadeddata', handleMediaReady, true);
    document.removeEventListener('load', handleMediaReady, true);
    window.removeEventListener('resize', handleResize);
  };
}
