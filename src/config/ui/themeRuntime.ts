import type {
  CardEffectMode,
  CardStyleMode,
  ColorSchemeMode,
  GlassCustomization,
  SurfaceDepthMode,
  WaveMotionMode,
} from './theme.types.ts';
import { getLockedShellCornerRadiusCss } from './shellCornerPolicy.ts';
import { THEME_DEFAULT_GLASS_SETTINGS } from './themeRegistry.ts';
import {
  REQUIRED_THEME_COLOR_CSS_VARS,
  resolveTheme,
  resolveThemeConfig,
  type ResolvedThemeResult,
} from './themeResolver.ts';
import {
  clampCornerRadius,
  isSafeWallpaperCssValue,
  isSafeWallpaperMediaUrl,
} from './themePersistence.ts';
import { computeConcentricCardRadii } from './cardSystemTokens.ts';

export interface DomElementLike {
  classList: {
    add(token: string): void;
    remove(token: string): void;
  };
  setAttribute(name: string, value: string): void;
  removeAttribute(name: string): void;
  style: {
    colorScheme?: string;
    zoom?: string;
    background?: string;
    backgroundImage?: string;
    backgroundColor?: string;
    backgroundSize?: string;
    backgroundPosition?: string;
    backgroundRepeat?: string;
    backgroundAttachment?: string;
    setProperty(property: string, value: string, priority?: string): void;
    removeProperty(property: string): void;
  };
}

export interface DomTargetPair {
  root: DomElementLike;
  body?: DomElementLike | null;
}

function getBrowserDomTargets(): DomTargetPair | null {
  if (typeof document === 'undefined') return null;
  return {
    root: document.documentElement as unknown as DomElementLike,
    body: (document.body as unknown as DomElementLike) || null,
  };
}

export function parseHexRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.trim().replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

export function getRelativeLum(r: number, g: number, b: number): number {
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function clampByteVal(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

export function toHexColor(r: number, g: number, b: number): string {
  return (
    '#' +
    [clampByteVal(r), clampByteVal(g), clampByteVal(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

const DYNAMIC_THEME_TOKEN_PROPS = [
  '--color-primary',
  '--color-secondary',
  '--color-accent',
  '--color-focus-ring',
  '--color-bg',
  '--color-bg-soft',
  '--bg-main',
  '--bg-card',
  '--bg-card-hover',
  '--bg-subcard',
  '--bg-header',
  '--bg-footer',
  '--surface-primary-bg',
  '--surface-primary-border',
  '--surface-secondary-bg',
  '--surface-secondary-border',
  '--surface-tertiary-bg',
  '--surface-tertiary-border',
  '--text-primary',
  '--text-heading',
  '--text-secondary',
  '--text-muted',
  '--text-link',
  '--border-color',
  '--border-card',
  '--border-subcard',
  '--bg-button-primary',
  '--text-button-primary',
  '--bg-blur',
  '--glass-blur',
];

const STALE_SURFACE_DEPTH_PROPS = [
  '--layer-depth-scale',
  '--layer-l1-shadow',
  '--layer-l2-shadow',
  '--layer-l2-hover-shadow',
  '--layer-l3-shadow',
  '--layer-l3-hover-shadow',
  '--layer-l2-lift',
  '--layer-l3-lift',
];

const CUSTOM_SURFACE_PROPS = [
  '--ums-shell-bg',
  '--ums-header-bg',
  '--ums-main-bg',
  '--ums-footer-bg',
  '--shell-surface-bg',
  '--unified-surface-bg',
  '--bg-main',
  '--bg-card',
  '--bg-card-hover',
  '--bg-subcard',
  '--bg-subcard-hover',
  '--bg-header',
  '--bg-footer',
  '--surface-primary-bg',
  '--surface-secondary-bg',
  '--surface-tertiary-bg',
  '--glass-main-bg',
  '--glass-background',
  '--surface-card-glass',
  '--text-primary',
  '--text-heading',
  '--text-secondary',
  '--text-muted',
  '--border-subcard',
  '--border-color',
  '--neu-base',
  '--neu-bg',
  '--neu-surface',
  '--neu-shadow-light',
  '--neu-shadow-dark',
];

const CUSTOM_PRIMARY_PROPS = [
  '--color-primary',
  '--color-accent',
  '--color-focus-ring',
  '--text-link',
  '--text-accent',
  '--text-badge',
  '--bg-button-primary',
  '--surface-interactive-active',
  '--color-primary-rgb',
  '--text-button-primary',
  '--neu-accent',
];

export function applyResolvedThemeToDom(
  resolved: ResolvedThemeResult,
  options?: {
    colorSchemeMode?: ColorSchemeMode;
    cardEffect?: CardEffectMode;
    waveMotion?: WaveMotionMode;
    targets?: DomTargetPair | null;
  }
): void {
  const pair = options?.targets !== undefined ? options.targets : getBrowserDomTargets();
  if (!pair) return;
  const { root, body } = pair;
  const { id, isDark, mechanism, effectId, effect } = resolved;

  root.style.colorScheme = isDark ? 'dark' : 'light';
  if (isDark) {
    root.classList.add('dark');
    root.setAttribute('data-theme', id);
    root.setAttribute('data-theme-mode', 'dark');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.remove('dark');
    root.setAttribute('data-theme', id);
    root.setAttribute('data-theme-mode', 'light');
    root.style.colorScheme = 'light';
  }

  root.setAttribute('data-theme-id', id);
  root.setAttribute('data-theme-family', resolved.familyId);
  root.setAttribute('data-theme-appearance', mechanism);
  root.setAttribute('data-theme-mechanism', mechanism);
  root.setAttribute('data-card-style', id);
  root.setAttribute('data-theme-effect', effectId);
  root.setAttribute('data-surface-kind', effect.surfaceKind);
  root.setAttribute('data-surface-depth', resolved.surfaceDepth);
  root.removeAttribute('data-layer-depth');
  for (const prop of STALE_SURFACE_DEPTH_PROPS) {
    root.style.removeProperty(prop);
  }

  if (options?.colorSchemeMode) {
    root.setAttribute('data-color-scheme-mode', options.colorSchemeMode);
  }
  if (options?.cardEffect) {
    root.setAttribute('data-card-effect', options.cardEffect);
  }
  if (options?.waveMotion) {
    root.setAttribute('data-wave-motion', options.waveMotion);
  }

  if (body) {
    body.setAttribute('data-theme-id', id);
    body.setAttribute('data-theme-family', resolved.familyId);
    body.setAttribute('data-theme-appearance', mechanism);
    body.setAttribute('data-card-style', id);
    body.setAttribute('data-theme-mechanism', mechanism);
    body.setAttribute('data-theme-effect', effectId);
    body.setAttribute('data-surface-kind', effect.surfaceKind);
    body.setAttribute('data-surface-depth', resolved.surfaceDepth);
    body.removeAttribute('data-layer-depth');
    for (const prop of STALE_SURFACE_DEPTH_PROPS) {
      body.style.removeProperty(prop);
    }
    if (options?.colorSchemeMode) {
      body.setAttribute('data-color-scheme-mode', options.colorSchemeMode);
    }
    if (options?.cardEffect) {
      body.setAttribute('data-card-effect', options.cardEffect);
    }
    if (options?.waveMotion) {
      body.setAttribute('data-wave-motion', options.waveMotion);
    }
  }

  // Always clear and apply all 48 standardized --theme-* color identity tokens on every theme switch
  for (const prop of REQUIRED_THEME_COLOR_CSS_VARS) {
    root.style.removeProperty(prop);
  }
  if (resolved.themeCssVars) {
    for (const [prop, value] of Object.entries(resolved.themeCssVars)) {
      root.style.setProperty(prop, value);
    }
  }

  // Always sync resolved --theme-* component preset variables (buttons, weather card, circle stage)
  // so every UI object updates immediately across all 25 static themes without leaking runtime tokens.
  const presets = resolved.componentPresets;
  if (presets) {
    root.style.setProperty('--theme-btn-primary-bg', presets.buttons.primaryBg);
    root.style.setProperty('--theme-btn-primary-text', presets.buttons.primaryText);
    root.style.setProperty('--theme-btn-primary-border', presets.buttons.primaryBorder);
    root.style.setProperty('--theme-btn-primary-shadow', presets.buttons.primaryShadow);
    root.style.setProperty('--theme-btn-secondary-bg', presets.buttons.secondaryBg);
    root.style.setProperty('--theme-btn-secondary-text', presets.buttons.secondaryText);
    root.style.setProperty('--theme-btn-secondary-border', presets.buttons.secondaryBorder);
    root.style.setProperty('--theme-btn-secondary-shadow', presets.buttons.secondaryShadow);
    root.style.setProperty('--theme-weather-bg', presets.weatherCard.cardBg);
    root.style.setProperty('--theme-weather-border', presets.weatherCard.cardBorder);
    root.style.setProperty('--theme-weather-shadow', presets.weatherCard.cardShadow);
    root.style.setProperty('--theme-weather-divider', presets.weatherCard.dividerColor);
    root.style.setProperty('--theme-circle-card-bg', presets.circleStage.floatingCardBg);
    root.style.setProperty('--theme-circle-card-border', presets.circleStage.floatingCardBorder);
    root.style.setProperty('--theme-circle-card-shadow', presets.circleStage.floatingCardShadow);
    root.style.setProperty('--theme-circle-card-blur', presets.circleStage.floatingCardBlur);
    root.style.setProperty('--theme-circle-ring-border', presets.circleStage.circleRingBorder);
    root.style.setProperty('--theme-circle-ring-shadow', presets.circleStage.circleRingShadow);
  }
  root.style.setProperty(
    '--theme-effective-blur',
    resolved.capabilities.blur ? resolved.tokens.material.blur : '0px'
  );

  // Apply dynamic runtime CSS variables for themes registered without dedicated static CSS files
  const dynamicEntries = Object.entries(resolved.runtimeCssVars);
  if (dynamicEntries.length > 0) {
    root.setAttribute('data-runtime-tokens', 'true');
    for (const [prop, value] of dynamicEntries) {
      root.style.setProperty(prop, value);
    }
  } else {
    root.removeAttribute('data-runtime-tokens');
    for (const prop of DYNAMIC_THEME_TOKEN_PROPS) {
      root.style.removeProperty(prop);
    }
  }
}

export function applyThemeByIdToDom(
  themeId: CardStyleMode,
  options?: {
    colorSchemeMode?: ColorSchemeMode;
    cardEffect?: CardEffectMode;
    waveMotion?: WaveMotionMode;
    targets?: DomTargetPair | null;
  }
): ResolvedThemeResult {
  const resolved = resolveThemeConfig({
    themeId,
    colorSchemeMode: options?.colorSchemeMode,
    cardEffectOverride: options?.cardEffect,
    waveMotionOverride: options?.waveMotion,
  });
  applyResolvedThemeToDom(resolved, options);
  return resolved;
}

export function applySurfaceDepthToDom(
  surfaceDepth: SurfaceDepthMode,
  targets?: DomTargetPair | null
): void {
  const pair = targets !== undefined ? targets : getBrowserDomTargets();
  if (!pair) return;
  const list: DomElementLike[] = pair.body ? [pair.root, pair.body] : [pair.root];
  for (const el of list) {
    el.setAttribute('data-surface-depth', surfaceDepth);
    el.removeAttribute('data-layer-depth');
    for (const prop of STALE_SURFACE_DEPTH_PROPS) {
      el.style.removeProperty(prop);
    }
  }
}

export function applyGlassCssVariables(
  mode: CardStyleMode,
  settings: GlassCustomization,
  targets?: DomTargetPair | null,
  options?: {
    supportsBlur?: boolean;
    supportsCustomization?: boolean;
  }
): void {
  const pair = targets !== undefined ? targets : getBrowserDomTargets();
  if (!pair) return;
  const root = pair.root;
  const resolved = resolveTheme(mode);
  const { capabilities } = resolved;
  const supportsBlur = options?.supportsBlur ?? capabilities.blur;
  const supportsCustomization = options?.supportsCustomization ?? capabilities.customization;
  const defaults = THEME_DEFAULT_GLASS_SETTINGS[mode] || { cardOpacity: 74, blurIntensity: 22 };
  const isCustomOpacity = settings.cardOpacity !== defaults.cardOpacity;
  const isCustomBlur = supportsBlur && settings.blurIntensity !== defaults.blurIntensity;

  if (isCustomBlur) {
    const blur = settings.blurIntensity;
    root.setAttribute('data-custom-blur', 'true');
    root.style.setProperty('--bg-blur', `${blur}px`);
    root.style.setProperty('--glass-blur', `${blur}px`);
    root.style.setProperty('--blur-subcard', `${Math.round(blur * 0.8)}px`);
    root.style.setProperty('--blur-nav-pill', `${Math.round(blur * 0.85)}px`);
    root.style.setProperty('--blur-modal', `${Math.min(48, Math.round(blur * 1.15))}px`);
    root.style.setProperty('--surface-primary-blur', `${blur}px`);
    root.style.setProperty('--surface-secondary-blur', `${blur}px`);
    root.style.setProperty('--surface-tertiary-blur', `${Math.round(blur * 0.8)}px`);
    root.style.setProperty('--surface-interactive-blur', `${Math.round(blur * 0.85)}px`);
  } else {
    root.removeAttribute('data-custom-blur');
    root.style.removeProperty('--bg-blur');
    root.style.removeProperty('--glass-blur');
    root.style.removeProperty('--blur-subcard');
    root.style.removeProperty('--blur-nav-pill');
    root.style.removeProperty('--blur-modal');
    root.style.removeProperty('--surface-primary-blur');
    root.style.removeProperty('--surface-secondary-blur');
    root.style.removeProperty('--surface-tertiary-blur');
    root.style.removeProperty('--surface-interactive-blur');
  }

  if (supportsCustomization && isCustomOpacity) {
    const alpha = Math.max(0.1, Math.min(1, settings.cardOpacity / 100));
    const subcardAlpha = Math.max(0.1, Math.min(1, alpha * 1.02));
    const headerAlpha = alpha;
    const popupAlpha = Math.max(0.58, Math.min(1, alpha + 0.16));
    root.setAttribute('data-custom-opacity', 'true');
    root.style.setProperty('--card-alpha', alpha.toFixed(2));
    root.style.setProperty('--subcard-alpha', subcardAlpha.toFixed(2));
    root.style.setProperty('--header-alpha', headerAlpha.toFixed(2));
    root.style.setProperty('--popup-alpha', popupAlpha.toFixed(2));
  } else {
    root.removeAttribute('data-custom-opacity');
    root.style.removeProperty('--card-alpha');
    root.style.removeProperty('--subcard-alpha');
    root.style.removeProperty('--header-alpha');
    root.style.removeProperty('--popup-alpha');
  }
}

export function applyDefaultWallpaperOverlayCssVariables(targets?: DomTargetPair | null): void {
  const pair = targets !== undefined ? targets : getBrowserDomTargets();
  if (!pair) return;
  pair.root.style.setProperty('--wallpaper-bg-blur', '0px');
  pair.root.style.setProperty('--wallpaper-bg-dim', '0.00');
  pair.root.style.setProperty('--wallpaper-bg-scale', '1');
}

export interface WallpaperDomPayload {
  fallbackGradient: string;
  overlayBg: string;
  hasWallpaper: boolean;
  mode: 'none' | 'image' | 'webgl' | 'css' | 'fallback';
  imageUrl?: string;
  webglBackground?: string;
  cssBackground?: string;
  cssBackgroundImage?: string;
  cssBackgroundColor?: string;
  cssBackgroundSize?: string;
}

export function applyWallpaperToDom(
  payload: WallpaperDomPayload,
  targets?: DomTargetPair | null
): void {
  const pair = targets !== undefined ? targets : getBrowserDomTargets();
  if (!pair) return;
  const { root, body } = pair;

  const safeFallbackGradient = isSafeWallpaperCssValue(payload.fallbackGradient)
    ? payload.fallbackGradient
    : 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)';
  const safeOverlayBg = isSafeWallpaperCssValue(payload.overlayBg)
    ? payload.overlayBg
    : 'transparent';

  root.style.setProperty('--theme-bg-fallback', safeFallbackGradient);
  root.style.setProperty('--theme-bg-overlay', safeOverlayBg);

  const hasWpAttr = payload.hasWallpaper ? 'true' : 'false';
  root.setAttribute('data-has-wallpaper', hasWpAttr);
  if (body) {
    body.setAttribute('data-has-wallpaper', hasWpAttr);
    body.style.background = '';
    body.style.backgroundImage = '';
    body.style.backgroundColor = '';
    body.style.backgroundSize = '';
    body.style.backgroundPosition = '';
    body.style.backgroundRepeat = '';
    body.style.backgroundAttachment = '';
  }

  applyDefaultWallpaperOverlayCssVariables(pair);

  if (!payload.hasWallpaper || payload.mode === 'none' || payload.mode === 'fallback') {
    root.style.setProperty('--theme-bg-image', 'none');
    if (body) {
      body.style.background = 'var(--app-bg-gradient, var(--ambient-base-bg, var(--theme-bg-fallback)))';
    }
    return;
  }

  if (
    payload.mode === 'image' &&
    payload.imageUrl &&
    isSafeWallpaperMediaUrl(payload.imageUrl, { allowRasterDataUrl: true })
  ) {
    const safeUrl = payload.imageUrl.trim();
    root.style.setProperty('--theme-bg-image', `url('${safeUrl}')`);
    if (body) {
      body.style.backgroundImage = `url('${safeUrl}'), ${safeFallbackGradient}`;
      body.style.backgroundSize = 'cover';
      body.style.backgroundPosition = 'center';
      body.style.backgroundRepeat = 'no-repeat';
      body.style.backgroundAttachment = 'fixed';
    }
    return;
  }

  if (payload.mode === 'webgl') {
    root.style.setProperty('--theme-bg-image', 'none');
    if (body) {
      const safeWebglBg =
        payload.webglBackground && isSafeWallpaperCssValue(payload.webglBackground)
          ? payload.webglBackground
          : 'radial-gradient(circle at center, #ffffff 0%, #ecefff 35%, #c2d1ff 100%)';
      body.style.background = safeWebglBg;
    }
    return;
  }

  if (payload.mode === 'css') {
    root.style.setProperty('--theme-bg-image', 'none');
    if (body) {
      if (payload.cssBackground && isSafeWallpaperCssValue(payload.cssBackground)) {
        body.style.background = payload.cssBackground;
      } else if (
        payload.cssBackgroundImage &&
        isSafeWallpaperCssValue(payload.cssBackgroundImage)
      ) {
        body.style.backgroundImage = payload.cssBackgroundImage;
        if (payload.cssBackgroundColor && isSafeWallpaperCssValue(payload.cssBackgroundColor)) {
          body.style.backgroundColor = payload.cssBackgroundColor;
        }
        if (payload.cssBackgroundSize && isSafeWallpaperCssValue(payload.cssBackgroundSize)) {
          body.style.backgroundSize = payload.cssBackgroundSize;
        }
      }
    }
    return;
  }

  root.style.setProperty('--theme-bg-image', 'none');
  if (body) {
    body.style.background = 'var(--app-bg-gradient, var(--ambient-base-bg, var(--theme-bg-fallback)))';
  }
}

export function applyGlobalCornerRadiusCssVariables(
  radius: number,
  targets?: DomTargetPair | null
): void {
  const pair = targets !== undefined ? targets : getBrowserDomTargets();
  if (!pair) return;
  const r = clampCornerRadius(radius);
  const concentric = computeConcentricCardRadii(r);
  const px = `${concentric.main}px`;
  const subPx = `${concentric.subcard}px`;
  const miniPx = `${concentric.mini}px`;
  const root = pair.root;
  const {
    headerTopLeft,
    headerTopRight,
    headerBottomLeft,
    headerBottomRight,
    headerRadius,
    footerTopLeft,
    footerTopRight,
    footerBottomLeft,
    footerBottomRight,
    footerRadius,
  } = getLockedShellCornerRadiusCss(px);
  root.setAttribute('data-shell-corners-locked', 'true');
  root.style.setProperty('--radius-global', px);
  root.style.setProperty('--radius-main', px);
  root.style.setProperty('--radius-card', px);
  root.style.setProperty('--card-radius', px);
  root.style.setProperty('--radius-subcard', subPx);
  root.style.setProperty('--subcard-radius', subPx);
  root.style.setProperty('--radius-mini-card', miniPx);
  root.style.setProperty('--mini-card-radius', miniPx);
  root.style.setProperty('--radius-banner', '14px');
  root.style.setProperty('--radius-media', px);
  root.style.setProperty('--radius-video', px);
  root.style.setProperty('--radius-image', px);
  root.style.setProperty('--radius-modal', px);
  root.style.setProperty('--radius-popup', px);
  root.style.setProperty('--radius-widget', px);
  root.style.setProperty('--radius-input', subPx);
  root.style.setProperty('--radius-primary-surface', px);
  root.style.setProperty('--surface-radius-main', px);
  root.style.setProperty('--surface-radius-header', px);
  root.style.setProperty('--radius-header', px);
  root.style.setProperty('--radius-header-shape', headerRadius);
  root.style.setProperty('--radius-header-tl', headerTopLeft);
  root.style.setProperty('--radius-header-tr', headerTopRight);
  root.style.setProperty('--radius-header-bl', headerBottomLeft);
  root.style.setProperty('--radius-header-br', headerBottomRight);
  root.style.setProperty('--surface-radius-footer', px);
  root.style.setProperty('--radius-footer', px);
  root.style.setProperty('--radius-footer-shape', footerRadius);
  root.style.setProperty('--radius-footer-tl', footerTopLeft);
  root.style.setProperty('--radius-footer-tr', footerTopRight);
  root.style.setProperty('--radius-footer-bl', footerBottomLeft);
  root.style.setProperty('--radius-footer-br', footerBottomRight);
}

export function applyCustomSurfaceColorVariables(
  surfaceColor: string,
  targets?: DomTargetPair | null
): void {
  const pair = targets !== undefined ? targets : getBrowserDomTargets();
  if (!pair) return;
  const list: DomElementLike[] = pair.body ? [pair.root, pair.body] : [pair.root];

  const rgb = surfaceColor !== 'default' ? parseHexRgb(surfaceColor) : null;
  if (!rgb) {
    for (const el of list) {
      el.removeAttribute('data-custom-surface');
      for (const prop of CUSTOM_SURFACE_PROPS) el.style.removeProperty(prop);
    }
    return;
  }

  const lum = getRelativeLum(rgb.r, rgb.g, rgb.b);
  const darkSurface = lum < 0.42;
  const solidHex = toHexColor(rgb.r, rgb.g, rgb.b);
  const neuLightShadow = darkSurface
    ? `rgba(${clampByteVal(rgb.r + 36)}, ${clampByteVal(rgb.g + 40)}, ${clampByteVal(rgb.b + 48)}, 0.45)`
    : `rgba(255, 255, 255, 0.88)`;
  const neuDarkShadow = darkSurface
    ? `rgba(0, 0, 0, 0.65)`
    : `rgba(${clampByteVal(rgb.r - 61)}, ${clampByteVal(rgb.g - 52)}, ${clampByteVal(rgb.b - 38)}, 0.62)`;
  const shellBg = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${darkSurface ? 0.82 : 0.78})`;
  const cardBg = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${darkSurface ? 0.86 : 0.82})`;
  const cardHover = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${darkSurface ? 0.92 : 0.9})`;
  const subR = darkSurface ? clampByteVal(rgb.r + 12) : clampByteVal(rgb.r - 4);
  const subG = darkSurface ? clampByteVal(rgb.g + 14) : clampByteVal(rgb.g - 3);
  const subB = darkSurface ? clampByteVal(rgb.b + 18) : clampByteVal(rgb.b - 1);
  const subcardBg = `rgba(${subR}, ${subG}, ${subB}, 0.88)`;
  const subcardHover = `rgba(${subR}, ${subG}, ${subB}, 0.95)`;

  const textPrimary = darkSurface ? '#F8FAFC' : '#0F172A';
  const textHeading = darkSurface ? '#FFFFFF' : '#0F172A';
  const textSecondary = darkSurface ? '#CBD5E1' : '#475569';
  const textMuted = darkSurface ? '#94A3B8' : '#64748B';
  const borderCol = darkSurface ? 'rgba(255, 255, 255, 0.16)' : 'rgba(15, 23, 42, 0.12)';

  for (const el of list) {
    el.setAttribute('data-custom-surface', 'true');
    el.style.setProperty('--neu-base', solidHex, 'important');
    el.style.setProperty('--neu-bg', solidHex, 'important');
    el.style.setProperty('--neu-surface', solidHex, 'important');
    el.style.setProperty('--neu-shadow-light', neuLightShadow, 'important');
    el.style.setProperty('--neu-shadow-dark', neuDarkShadow, 'important');
    // Strict Shell Parity: Header === Main Card === Footer via --ums-shell-bg
    el.style.setProperty('--ums-shell-bg', shellBg, 'important');
    el.style.setProperty('--ums-header-bg', shellBg, 'important');
    el.style.setProperty('--ums-main-bg', shellBg, 'important');
    el.style.setProperty('--ums-footer-bg', shellBg, 'important');
    el.style.setProperty('--shell-surface-bg', shellBg, 'important');
    el.style.setProperty('--unified-surface-bg', shellBg, 'important');
    el.style.setProperty('--bg-main', shellBg, 'important');
    el.style.setProperty('--bg-header', shellBg, 'important');
    el.style.setProperty('--bg-footer', shellBg, 'important');
    el.style.setProperty('--surface-primary-bg', shellBg, 'important');
    el.style.setProperty('--glass-main-bg', shellBg, 'important');
    el.style.setProperty('--glass-background', shellBg, 'important');
    el.style.setProperty('--bg-card', cardBg, 'important');
    el.style.setProperty('--surface-secondary-bg', cardBg, 'important');
    el.style.setProperty('--surface-card-glass', cardBg, 'important');
    el.style.setProperty('--bg-card-hover', cardHover, 'important');
    el.style.setProperty('--bg-subcard', subcardBg, 'important');
    el.style.setProperty('--surface-tertiary-bg', subcardBg, 'important');
    el.style.setProperty('--bg-subcard-hover', subcardHover, 'important');
    el.style.setProperty('--text-primary', textPrimary, 'important');
    el.style.setProperty('--text-heading', textHeading, 'important');
    el.style.setProperty('--text-secondary', textSecondary, 'important');
    el.style.setProperty('--text-muted', textMuted, 'important');
    el.style.setProperty('--border-subcard', borderCol, 'important');
    el.style.setProperty('--border-color', borderCol, 'important');
  }
}

export function applyCustomPrimaryColorVariables(
  primaryColor: string,
  isThemeDark: boolean,
  targets?: DomTargetPair | null
): void {
  const pair = targets !== undefined ? targets : getBrowserDomTargets();
  if (!pair) return;
  const list: DomElementLike[] = pair.body ? [pair.root, pair.body] : [pair.root];

  const rgb = primaryColor !== 'default' ? parseHexRgb(primaryColor) : null;
  if (!rgb) {
    for (const el of list) {
      el.removeAttribute('data-custom-primary');
      for (const prop of CUSTOM_PRIMARY_PROPS) el.style.removeProperty(prop);
    }
    return;
  }

  const primaryHex = toHexColor(rgb.r, rgb.g, rgb.b);
  const gradEnd = toHexColor(
    rgb.r + (isThemeDark ? 24 : -18),
    rgb.g + (isThemeDark ? 24 : -12),
    rgb.b + (isThemeDark ? 28 : 16)
  );
  const linkHex = isThemeDark
    ? toHexColor(
        rgb.r + (255 - rgb.r) * 0.32,
        rgb.g + (255 - rgb.g) * 0.32,
        rgb.b + (255 - rgb.b) * 0.32
      )
    : primaryHex;
  const btnLum = getRelativeLum(rgb.r, rgb.g, rgb.b);
  const btnText = btnLum > 0.62 ? '#0F172A' : '#FFFFFF';
  const btnGrad = `linear-gradient(135deg, ${primaryHex} 0%, ${gradEnd} 100%)`;

  for (const el of list) {
    el.setAttribute('data-custom-primary', 'true');
    el.style.setProperty('--neu-accent', primaryHex, 'important');
    el.style.setProperty('--color-primary', primaryHex, 'important');
    el.style.setProperty('--color-accent', primaryHex, 'important');
    el.style.setProperty('--color-focus-ring', primaryHex, 'important');
    el.style.setProperty('--text-link', linkHex, 'important');
    el.style.setProperty('--text-accent', linkHex, 'important');
    el.style.setProperty('--text-badge', linkHex, 'important');
    el.style.setProperty('--bg-button-primary', btnGrad, 'important');
    el.style.setProperty('--surface-interactive-active', btnGrad, 'important');
    el.style.setProperty('--color-primary-rgb', `${rgb.r}, ${rgb.g}, ${rgb.b}`, 'important');
    el.style.setProperty('--text-button-primary', btnText, 'important');
  }
}

export function applyCardEffectAttributes(
  cardEffect: CardEffectMode,
  effectiveEffect: CardEffectMode,
  targets?: DomTargetPair | null
): void {
  const pair = targets !== undefined ? targets : getBrowserDomTargets();
  if (!pair) return;
  pair.root.setAttribute('data-card-effect', cardEffect);
  pair.root.setAttribute('data-effective-card-effect', effectiveEffect);
  if (pair.body) {
    pair.body.setAttribute('data-card-effect', cardEffect);
    pair.body.setAttribute('data-effective-card-effect', effectiveEffect);
  }
}

export function applyWaveMotionAttribute(
  waveMotion: WaveMotionMode,
  targets?: DomTargetPair | null
): void {
  const pair = targets !== undefined ? targets : getBrowserDomTargets();
  if (!pair) return;
  pair.root.setAttribute('data-wave-motion', waveMotion);
  if (pair.body) {
    pair.body.setAttribute('data-wave-motion', waveMotion);
  }
}

export function applyColorSchemeModeAttribute(
  colorSchemeMode: ColorSchemeMode,
  targets?: DomTargetPair | null
): void {
  const pair = targets !== undefined ? targets : getBrowserDomTargets();
  if (!pair) return;
  pair.root.setAttribute('data-color-scheme-mode', colorSchemeMode);
  if (pair.body) {
    pair.body.setAttribute('data-color-scheme-mode', colorSchemeMode);
  }
}

export function resetLegacyFontScaleOnDom(targets?: DomTargetPair | null): void {
  const pair = targets !== undefined ? targets : getBrowserDomTargets();
  if (!pair) return;
  // --font-scale and data-font-scale are owned exclusively by src/config/typographyScale.ts.
  // Clear only legacy non-standard CSS zoom artifacts if present.
  pair.root.style.zoom = '';
  if (pair.body) {
    pair.body.style.zoom = '';
  }
}
