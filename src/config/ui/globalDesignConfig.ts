import type {
  CardEffectMode,
  CardStyleMode,
  ColorSchemeMode,
  GlassCustomization,
  WaveMotionMode,
} from './theme.types.ts';
import {
  DEFAULT_CARD_EFFECT,
  DEFAULT_CORNER_RADIUS,
  DEFAULT_WAVE_MOTION,
  MAX_CORNER_RADIUS,
  MIN_CORNER_RADIUS,
} from './themeTokens.ts';

export const GLOBAL_DESIGN_CONFIG_STORAGE_KEY = 'hungthai_global_design_config_v1';
export const GLOBAL_DESIGN_MIGRATION_DONE_KEY = 'hungthai_global_design_migrated_v1';
export const GLOBAL_DESIGN_CONFIG_SYNC_EVENT = 'hungthai-global-design-sync';

export const DEFAULT_GLOBAL_GLASS_SETTINGS: GlassCustomization = {
  cardOpacity: 74,
  blurIntensity: 22,
};

function clampCornerRadius(raw: unknown): number {
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(num)) return DEFAULT_CORNER_RADIUS;
  return Math.min(MAX_CORNER_RADIUS, Math.max(MIN_CORNER_RADIUS, Math.round(num)));
}

function sanitizeGlassSettings(
  raw?: Partial<GlassCustomization>,
  fallback: GlassCustomization = DEFAULT_GLOBAL_GLASS_SETTINGS
): GlassCustomization {
  const rawOpacity =
    typeof raw?.cardOpacity === 'number' && Number.isFinite(raw.cardOpacity)
      ? raw.cardOpacity
      : fallback.cardOpacity;
  const rawBlur =
    typeof raw?.blurIntensity === 'number' && Number.isFinite(raw.blurIntensity)
      ? raw.blurIntensity
      : fallback.blurIntensity;
  return {
    cardOpacity: Math.min(100, Math.max(10, Math.round(rawOpacity))),
    blurIntensity: Math.min(48, Math.max(0, Math.round(rawBlur))),
  };
}

export interface GlobalTypographyConfig {
  fontScaleId: 'compact' | 'normal' | 'large' | 'xlarge' | string;
  headingScale: number;
  bodyScale: number;
  lineHeightScale: number;
  letterSpacingPreset: 'tight' | 'normal' | 'relaxed';
}

export interface GlobalBrandColorConfig {
  customPrimaryColor: string;
  customSurfaceColor: string;
}

export interface GlobalLayoutConfig {
  maxWidth: number;
  contentMaxWidth: number;
  headerHeight: number;
  footerHeight: number;
  mainCardGap: number;
  bentoDensity: 'comfortable' | 'compact';
}

export interface GlobalCornerRadiusConfig {
  global: number;
  headerBottom: number;
  footerTop: number;
  shellCornerPolicy: 'locked-header-bottom-footer-top';
}

export interface GlobalEffectConfig {
  cardEffect: CardEffectMode;
  waveMotion: WaveMotionMode;
  surfaceDepth: 'flat' | 'balanced' | 'deep';
  hoverElevationEnabled: boolean;
}

export interface GlobalComponentRulesConfig {
  navigationPillStyle: 'pill-flat' | 'pill-layered';
  cardDensity: 'standard' | 'compact';
  preserveShellParity: true;
}

export interface GlobalResponsiveRulesConfig {
  breakpoints: {
    mobileMax: number;
    tabletMax: number;
    laptopMax: number;
    desktopMin: number;
  };
  preserveLayoutAcrossMaterials: true;
}

export interface GlobalDesignConfig {
  version: 1;
  updatedAt: number;
  typography: GlobalTypographyConfig;
  brandColors: GlobalBrandColorConfig;
  layout: GlobalLayoutConfig;
  cornerRadius: GlobalCornerRadiusConfig;
  effects: GlobalEffectConfig;
  glass: GlassCustomization;
  componentRules: GlobalComponentRulesConfig;
  responsiveRules: GlobalResponsiveRulesConfig;
}

export type GlobalDesignConfigPatch = {
  typography?: Partial<GlobalTypographyConfig>;
  brandColors?: Partial<GlobalBrandColorConfig>;
  layout?: Partial<GlobalLayoutConfig>;
  cornerRadius?: Partial<GlobalCornerRadiusConfig>;
  effects?: Partial<GlobalEffectConfig>;
  glass?: Partial<GlassCustomization>;
  componentRules?: Partial<GlobalComponentRulesConfig>;
  responsiveRules?: Partial<GlobalResponsiveRulesConfig>;
};

const LEGACY_KEYS = {
  themeV3: 'hungthai_theme_storage_v3',
  cardStyle: 'hungthai_theme_card_style_v1',
  glassPerTheme: 'hungthai_glass_customization_v1',
  cornerPerTheme: 'hungthai_theme_corner_radius_v1',
  customSurface: 'hungthai_custom_surface_color_v1',
  customPrimary: 'hungthai_custom_primary_color_v1',
  cardEffect: 'hungthai_card_effect_v1',
  waveMotion: 'hungthai_wave_motion_v1',
  fontScale: 'hungthai_font_scale_v1',
} as const;

export function createDefaultGlobalDesignConfig(): GlobalDesignConfig {
  return {
    version: 1,
    updatedAt: 0,
    typography: {
      fontScaleId: 'normal',
      headingScale: 1,
      bodyScale: 1,
      lineHeightScale: 1,
      letterSpacingPreset: 'normal',
    },
    brandColors: {
      customPrimaryColor: 'default',
      customSurfaceColor: 'default',
    },
    layout: {
      maxWidth: 1280,
      contentMaxWidth: 1200,
      headerHeight: 68,
      footerHeight: 68,
      mainCardGap: 20,
      bentoDensity: 'comfortable',
    },
    cornerRadius: {
      global: DEFAULT_CORNER_RADIUS,
      headerBottom: DEFAULT_CORNER_RADIUS,
      footerTop: DEFAULT_CORNER_RADIUS,
      shellCornerPolicy: 'locked-header-bottom-footer-top',
    },
    effects: {
      cardEffect: DEFAULT_CARD_EFFECT,
      waveMotion: DEFAULT_WAVE_MOTION,
      surfaceDepth: 'balanced',
      hoverElevationEnabled: true,
    },
    glass: {
      ...DEFAULT_GLOBAL_GLASS_SETTINGS,
    },
    componentRules: {
      navigationPillStyle: 'pill-flat',
      cardDensity: 'standard',
      preserveShellParity: true,
    },
    responsiveRules: {
      breakpoints: {
        mobileMax: 767,
        tabletMax: 1023,
        laptopMax: 1279,
        desktopMin: 1280,
      },
      preserveLayoutAcrossMaterials: true,
    },
  };
}

function isValidHexOrDefault(value: unknown): string {
  if (typeof value !== 'string') return 'default';
  const trimmed = value.trim();
  if (trimmed === 'default') return 'default';
  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(trimmed) ? trimmed : 'default';
}

function sanitizeCardEffect(value: unknown): CardEffectMode {
  return value === 'default' ||
    value === 'float' ||
    value === 'inset' ||
    value === 'glow' ||
    value === 'shine' ||
    value === 'tilt' ||
    value === 'static'
    ? value
    : DEFAULT_CARD_EFFECT;
}

function sanitizeWaveMotion(value: unknown): WaveMotionMode {
  return value === 'off' || value === 'gentle' || value === 'normal' || value === 'vivid'
    ? value
    : DEFAULT_WAVE_MOTION;
}

export function sanitizeGlobalDesignConfig(raw: unknown): GlobalDesignConfig {
  const defaults = createDefaultGlobalDesignConfig();
  if (!raw || typeof raw !== 'object') return defaults;
  const obj = raw as Record<string, unknown>;
  const rawTypo =
    obj.typography && typeof obj.typography === 'object'
      ? (obj.typography as Record<string, unknown>)
      : {};
  const rawBrand =
    obj.brandColors && typeof obj.brandColors === 'object'
      ? (obj.brandColors as Record<string, unknown>)
      : {};
  const rawLayout =
    obj.layout && typeof obj.layout === 'object'
      ? (obj.layout as Record<string, unknown>)
      : {};
  const rawCorner =
    obj.cornerRadius && typeof obj.cornerRadius === 'object'
      ? (obj.cornerRadius as Record<string, unknown>)
      : {};
  const rawEffects =
    obj.effects && typeof obj.effects === 'object'
      ? (obj.effects as Record<string, unknown>)
      : {};
  const rawGlass =
    obj.glass && typeof obj.glass === 'object'
      ? (obj.glass as Partial<GlassCustomization>)
      : undefined;
  const rawComp =
    obj.componentRules && typeof obj.componentRules === 'object'
      ? (obj.componentRules as Record<string, unknown>)
      : {};
  const rawResp =
    obj.responsiveRules && typeof obj.responsiveRules === 'object'
      ? (obj.responsiveRules as Record<string, unknown>)
      : {};
  const rawBp =
    rawResp.breakpoints && typeof rawResp.breakpoints === 'object'
      ? (rawResp.breakpoints as Record<string, unknown>)
      : {};

  const globalRadius = clampCornerRadius(
    typeof rawCorner.global === 'number' ? rawCorner.global : defaults.cornerRadius.global
  );

  return {
    version: 1,
    updatedAt: typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt) ? obj.updatedAt : Date.now(),
    typography: {
      fontScaleId:
        typeof rawTypo.fontScaleId === 'string' && rawTypo.fontScaleId.trim()
          ? rawTypo.fontScaleId
          : defaults.typography.fontScaleId,
      headingScale:
        typeof rawTypo.headingScale === 'number' && Number.isFinite(rawTypo.headingScale)
          ? rawTypo.headingScale
          : defaults.typography.headingScale,
      bodyScale:
        typeof rawTypo.bodyScale === 'number' && Number.isFinite(rawTypo.bodyScale)
          ? rawTypo.bodyScale
          : defaults.typography.bodyScale,
      lineHeightScale:
        typeof rawTypo.lineHeightScale === 'number' && Number.isFinite(rawTypo.lineHeightScale)
          ? rawTypo.lineHeightScale
          : defaults.typography.lineHeightScale,
      letterSpacingPreset:
        rawTypo.letterSpacingPreset === 'tight' ||
        rawTypo.letterSpacingPreset === 'normal' ||
        rawTypo.letterSpacingPreset === 'relaxed'
          ? rawTypo.letterSpacingPreset
          : defaults.typography.letterSpacingPreset,
    },
    brandColors: {
      customPrimaryColor: isValidHexOrDefault(rawBrand.customPrimaryColor),
      customSurfaceColor: isValidHexOrDefault(rawBrand.customSurfaceColor),
    },
    layout: {
      maxWidth:
        typeof rawLayout.maxWidth === 'number' && rawLayout.maxWidth >= 960
          ? rawLayout.maxWidth
          : defaults.layout.maxWidth,
      contentMaxWidth:
        typeof rawLayout.contentMaxWidth === 'number' && rawLayout.contentMaxWidth >= 720
          ? rawLayout.contentMaxWidth
          : defaults.layout.contentMaxWidth,
      headerHeight:
        typeof rawLayout.headerHeight === 'number' && rawLayout.headerHeight >= 48
          ? rawLayout.headerHeight
          : defaults.layout.headerHeight,
      footerHeight:
        typeof rawLayout.footerHeight === 'number' && rawLayout.footerHeight >= 48
          ? rawLayout.footerHeight
          : defaults.layout.footerHeight,
      mainCardGap:
        typeof rawLayout.mainCardGap === 'number' && rawLayout.mainCardGap >= 8
          ? rawLayout.mainCardGap
          : defaults.layout.mainCardGap,
      bentoDensity:
        rawLayout.bentoDensity === 'compact' || rawLayout.bentoDensity === 'comfortable'
          ? rawLayout.bentoDensity
          : defaults.layout.bentoDensity,
    },
    cornerRadius: {
      global: globalRadius,
      headerBottom: globalRadius,
      footerTop: globalRadius,
      shellCornerPolicy: 'locked-header-bottom-footer-top',
    },
    effects: {
      cardEffect: sanitizeCardEffect(rawEffects.cardEffect),
      waveMotion: sanitizeWaveMotion(rawEffects.waveMotion),
      surfaceDepth:
        rawEffects.surfaceDepth === 'flat' ||
        rawEffects.surfaceDepth === 'balanced' ||
        rawEffects.surfaceDepth === 'deep'
          ? rawEffects.surfaceDepth
          : defaults.effects.surfaceDepth,
      hoverElevationEnabled:
        typeof rawEffects.hoverElevationEnabled === 'boolean'
          ? rawEffects.hoverElevationEnabled
          : defaults.effects.hoverElevationEnabled,
    },
    glass: sanitizeGlassSettings(rawGlass, DEFAULT_GLOBAL_GLASS_SETTINGS),
    componentRules: {
      navigationPillStyle:
        rawComp.navigationPillStyle === 'pill-layered' ||
        rawComp.navigationPillStyle === 'pill-flat'
          ? rawComp.navigationPillStyle
          : defaults.componentRules.navigationPillStyle,
      cardDensity:
        rawComp.cardDensity === 'compact' || rawComp.cardDensity === 'standard'
          ? rawComp.cardDensity
          : defaults.componentRules.cardDensity,
      preserveShellParity: true,
    },
    responsiveRules: {
      breakpoints: {
        mobileMax:
          typeof rawBp.mobileMax === 'number' ? rawBp.mobileMax : defaults.responsiveRules.breakpoints.mobileMax,
        tabletMax:
          typeof rawBp.tabletMax === 'number' ? rawBp.tabletMax : defaults.responsiveRules.breakpoints.tabletMax,
        laptopMax:
          typeof rawBp.laptopMax === 'number' ? rawBp.laptopMax : defaults.responsiveRules.breakpoints.laptopMax,
        desktopMin:
          typeof rawBp.desktopMin === 'number' ? rawBp.desktopMin : defaults.responsiveRules.breakpoints.desktopMin,
      },
      preserveLayoutAcrossMaterials: true,
    },
  };
}

function getSafeStorage(storage?: Storage): Storage | null {
  if (storage) return storage;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

function readJsonSafe(storage: Storage, key: string): Record<string, unknown> | null {
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function resolveFixedDesignSystemStyle(isDark: boolean): CardStyleMode {
  return isDark ? 'dong-son-bronze' : 'light-dong-son-bronze';
}

export function resolveEffectiveColorSchemeIsDark(
  mode: ColorSchemeMode,
  systemPrefersDark: boolean
): boolean {
  if (mode === 'system') return systemPrefersDark;
  return mode === 'dark';
}

export function readGlobalDesignConfig(storage?: Storage): GlobalDesignConfig {
  const store = getSafeStorage(storage);
  if (!store) return createDefaultGlobalDesignConfig();
  const raw = readJsonSafe(store, GLOBAL_DESIGN_CONFIG_STORAGE_KEY);
  return raw ? sanitizeGlobalDesignConfig(raw) : createDefaultGlobalDesignConfig();
}

export function writeGlobalDesignConfig(
  config: GlobalDesignConfig,
  storage?: Storage
): GlobalDesignConfig {
  const sanitized = sanitizeGlobalDesignConfig({
    ...config,
    updatedAt: Date.now(),
  });
  const store = getSafeStorage(storage);
  if (store) {
    try {
      store.setItem(GLOBAL_DESIGN_CONFIG_STORAGE_KEY, JSON.stringify(sanitized));
    } catch {
      // ignore storage quota / privacy mode errors
    }
  }
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
    window.dispatchEvent(new CustomEvent(GLOBAL_DESIGN_CONFIG_SYNC_EVENT, { detail: sanitized }));
  }
  return sanitized;
}

export function patchGlobalDesignConfig(
  patch: GlobalDesignConfigPatch,
  storage?: Storage
): GlobalDesignConfig {
  const current = readGlobalDesignConfig(storage);
  const nextRadius =
    patch.cornerRadius?.global !== undefined
      ? clampCornerRadius(patch.cornerRadius.global)
      : current.cornerRadius.global;

  const merged: GlobalDesignConfig = {
    ...current,
    updatedAt: Date.now(),
    typography: patch.typography ? { ...current.typography, ...patch.typography } : current.typography,
    brandColors: patch.brandColors ? { ...current.brandColors, ...patch.brandColors } : current.brandColors,
    layout: patch.layout ? { ...current.layout, ...patch.layout } : current.layout,
    cornerRadius: {
      ...current.cornerRadius,
      ...(patch.cornerRadius ?? {}),
      global: nextRadius,
      headerBottom: nextRadius,
      footerTop: nextRadius,
      shellCornerPolicy: 'locked-header-bottom-footer-top',
    },
    effects: patch.effects ? { ...current.effects, ...patch.effects } : current.effects,
    glass: patch.glass
      ? sanitizeGlassSettings({ ...current.glass, ...patch.glass }, current.glass)
      : current.glass,
    componentRules: patch.componentRules
      ? { ...current.componentRules, ...patch.componentRules, preserveShellParity: true }
      : current.componentRules,
    responsiveRules: patch.responsiveRules
      ? {
          ...current.responsiveRules,
          ...patch.responsiveRules,
          breakpoints: {
            ...current.responsiveRules.breakpoints,
            ...(patch.responsiveRules.breakpoints ?? {}),
          },
          preserveLayoutAcrossMaterials: true,
        }
      : current.responsiveRules,
  };

  return writeGlobalDesignConfig(merged, storage);
}

export function resetGlobalDesignConfig(storage?: Storage): GlobalDesignConfig {
  return writeGlobalDesignConfig(createDefaultGlobalDesignConfig(), storage);
}

function pickFirstValidRadius(
  v3Customizations: Record<string, unknown> | null,
  legacyPerThemeRadius: Record<string, unknown> | null,
  activeCardStyle?: string | null
): number {
  const candidateKeys = activeCardStyle
    ? [activeCardStyle, 'dong-son-bronze', 'light-dong-son-bronze', 'glassmorphism', 'light-glass']
    : ['dong-son-bronze', 'light-dong-son-bronze', 'glassmorphism', 'light-glass'];

  if (v3Customizations) {
    for (const k of candidateKeys) {
      const entry = v3Customizations[k] as Record<string, unknown> | undefined;
      if (entry && typeof entry.cornerRadius === 'number' && Number.isFinite(entry.cornerRadius)) {
        return clampCornerRadius(entry.cornerRadius);
      }
    }
    for (const entryVal of Object.values(v3Customizations)) {
      if (entryVal && typeof entryVal === 'object') {
        const entry = entryVal as Record<string, unknown>;
        if (typeof entry.cornerRadius === 'number' && Number.isFinite(entry.cornerRadius)) {
          return clampCornerRadius(entry.cornerRadius);
        }
      }
    }
  }

  if (legacyPerThemeRadius) {
    for (const k of candidateKeys) {
      const val = legacyPerThemeRadius[k];
      if (typeof val === 'number' && Number.isFinite(val)) {
        return clampCornerRadius(val);
      }
    }
    for (const val of Object.values(legacyPerThemeRadius)) {
      if (typeof val === 'number' && Number.isFinite(val)) {
        return clampCornerRadius(val);
      }
    }
  }

  return DEFAULT_CORNER_RADIUS;
}

function pickFirstValidGlass(
  v3Customizations: Record<string, unknown> | null,
  legacyGlassMap: Record<string, unknown> | null,
  activeCardStyle?: string | null
): GlassCustomization {
  const candidateKeys = activeCardStyle
    ? [activeCardStyle, 'glassmorphism', 'light-glass', 'dong-son-bronze', 'light-dong-son-bronze']
    : ['glassmorphism', 'light-glass', 'dong-son-bronze', 'light-dong-son-bronze'];

  if (v3Customizations) {
    for (const k of candidateKeys) {
      const entry = v3Customizations[k] as Record<string, unknown> | undefined;
      if (entry && entry.glass && typeof entry.glass === 'object') {
        return sanitizeGlassSettings(entry.glass as Partial<GlassCustomization>, DEFAULT_GLOBAL_GLASS_SETTINGS);
      }
    }
  }

  if (legacyGlassMap) {
    for (const k of candidateKeys) {
      const entry = legacyGlassMap[k];
      if (entry && typeof entry === 'object') {
        return sanitizeGlassSettings(entry as Partial<GlassCustomization>, DEFAULT_GLOBAL_GLASS_SETTINGS);
      }
    }
    for (const entryVal of Object.values(legacyGlassMap)) {
      if (entryVal && typeof entryVal === 'object') {
        return sanitizeGlassSettings(entryVal as Partial<GlassCustomization>, DEFAULT_GLOBAL_GLASS_SETTINGS);
      }
    }
  }

  return { ...DEFAULT_GLOBAL_GLASS_SETTINGS };
}

/**
 * Non-destructive one-time migration from legacy per-theme storage keys
 * into hungthai_global_design_config_v1. Never deletes legacy or unrelated keys,
 * and never overwrites an existing hungthai_global_design_config_v1 payload.
 */
export function migrateToGlobalDesignConfig(storage?: Storage): GlobalDesignConfig {
  const store = getSafeStorage(storage);
  if (!store) return createDefaultGlobalDesignConfig();

  const existingGlobal = readJsonSafe(store, GLOBAL_DESIGN_CONFIG_STORAGE_KEY);
  const alreadyMigrated = store.getItem(GLOBAL_DESIGN_MIGRATION_DONE_KEY) === 'true';

  if (existingGlobal) {
    if (!alreadyMigrated) {
      try {
        store.setItem(GLOBAL_DESIGN_MIGRATION_DONE_KEY, 'true');
      } catch {
        // ignore
      }
    }
    return sanitizeGlobalDesignConfig(existingGlobal);
  }

  const defaults = createDefaultGlobalDesignConfig();
  const v3Raw = readJsonSafe(store, LEGACY_KEYS.themeV3);
  const activeStyle =
    (v3Raw && typeof v3Raw.activeThemeId === 'string' ? v3Raw.activeThemeId : null) ??
    store.getItem(LEGACY_KEYS.cardStyle);

  const v3Customizations =
    v3Raw && v3Raw.customizations && typeof v3Raw.customizations === 'object'
      ? (v3Raw.customizations as Record<string, unknown>)
      : null;

  const legacyGlassMap = readJsonSafe(store, LEGACY_KEYS.glassPerTheme);
  const legacyCornerMap = readJsonSafe(store, LEGACY_KEYS.cornerPerTheme);

  const primaryCandidate =
    (v3Raw && typeof v3Raw.customPrimaryColor === 'string' ? v3Raw.customPrimaryColor : null) ??
    store.getItem(LEGACY_KEYS.customPrimary);
  const surfaceCandidate =
    (v3Raw && typeof v3Raw.customSurfaceColor === 'string' ? v3Raw.customSurfaceColor : null) ??
    store.getItem(LEGACY_KEYS.customSurface);
  const effectCandidate =
    (v3Raw && typeof v3Raw.cardEffect === 'string' ? v3Raw.cardEffect : null) ??
    store.getItem(LEGACY_KEYS.cardEffect);
  const waveCandidate =
    (v3Raw && typeof v3Raw.waveMotion === 'string' ? v3Raw.waveMotion : null) ??
    store.getItem(LEGACY_KEYS.waveMotion);
  const fontScaleCandidate = store.getItem(LEGACY_KEYS.fontScale);

  const globalRadius = pickFirstValidRadius(v3Customizations, legacyCornerMap, activeStyle);
  const glass = pickFirstValidGlass(v3Customizations, legacyGlassMap, activeStyle);

  const migrated = sanitizeGlobalDesignConfig({
    ...defaults,
    updatedAt: Date.now(),
    typography: {
      ...defaults.typography,
      fontScaleId: fontScaleCandidate && fontScaleCandidate.trim() ? fontScaleCandidate : defaults.typography.fontScaleId,
    },
    brandColors: {
      customPrimaryColor: isValidHexOrDefault(primaryCandidate),
      customSurfaceColor: isValidHexOrDefault(surfaceCandidate),
    },
    cornerRadius: {
      global: globalRadius,
      headerBottom: globalRadius,
      footerTop: globalRadius,
      shellCornerPolicy: 'locked-header-bottom-footer-top',
    },
    effects: {
      ...defaults.effects,
      cardEffect: sanitizeCardEffect(effectCandidate),
      waveMotion: sanitizeWaveMotion(waveCandidate),
    },
    glass,
  });

  try {
    store.setItem(GLOBAL_DESIGN_CONFIG_STORAGE_KEY, JSON.stringify(migrated));
    store.setItem(GLOBAL_DESIGN_MIGRATION_DONE_KEY, 'true');
  } catch {
    // ignore storage errors
  }

  return migrated;
}
