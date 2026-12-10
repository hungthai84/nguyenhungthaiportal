import type {
  ActiveCardStyleMode,
  CardEffectMode,
  CardStyleMode,
  ColorSchemeMode,
  GlassCustomization,
  ThemeCustomizationStorage,
  ThemePerThemeCustomization,
  WaveMotionMode,
} from './theme.types.ts';
import {
  CARD_EFFECT_STORAGE_KEY,
  CARD_STYLE_STORAGE_KEY,
  COLOR_SCHEME_MODE_STORAGE_KEY,
  CUSTOM_PRIMARY_COLOR_STORAGE_KEY,
  CUSTOM_SURFACE_COLOR_STORAGE_KEY,
  DEFAULT_CARD_EFFECT,
  DEFAULT_CARD_STYLE,
  DEFAULT_CORNER_RADIUS,
  DEFAULT_WAVE_MOTION,
  GLASS_CUSTOMIZATION_STORAGE_KEY,
  GLOBAL_CORNER_RADIUS_STORAGE_KEY,
  LAST_STANDARD_CARD_STYLE_STORAGE_KEY,
  MAX_CORNER_RADIUS,
  MIN_CORNER_RADIUS,
  THEME_CORNER_RADIUS_STORAGE_KEY,
  VISUAL_THEME_MODE_STORAGE_KEY,
  WALLPAPER_MANUAL_STORAGE_KEY,
  WALLPAPER_OVERLAY_STORAGE_KEY,
  WAVE_MOTION_STORAGE_KEY,
  AUTO_TIME_THEME_STORAGE_KEY,
} from './themeTokens.ts';
import {
  CARD_STYLES_MAP,
  THEME_CARD_SPECS,
  THEME_DEFAULT_GLASS_SETTINGS,
  VALID_CARD_STYLES,
} from './themeRegistry.ts';
import { migrateThemeId } from './themeMigration.ts';
import { resolveCounterpart } from './themeResolver.ts';

export type GlassCustomizationMap = Partial<Record<CardStyleMode, GlassCustomization>>;
export type ThemeCornerRadiusMap = Partial<Record<CardStyleMode, number>>;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const THEME_STORAGE_KEY = 'hungthai_theme_storage_v3';
export const THEME_STORAGE_VERSION = 3;
export const DEFAULT_UI_SEED_KEY = 'hungthai_default_ui_seed_v2026_cowhide_leather_only_v1';
export const DEFAULT_OVERLAY_RESET_SEED_KEY = 'hungthai_overlay_reset_0px_0pct_v3';
export const ACTIVE_WALLPAPER_STORAGE_KEY_REF = 'hungthai_active_wallpaper_v2';

let didRunDefaultUiSeed = false;

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function resetDefaultUiSeedFlagForTests(): void {
  didRunDefaultUiSeed = false;
}

export function clampGlassSettings(
  raw?: Partial<GlassCustomization>,
  fallback?: GlassCustomization
): GlassCustomization {
  const base = fallback || { cardOpacity: 74, blurIntensity: 22 };
  const rawOpacity =
    typeof raw?.cardOpacity === 'number' && Number.isFinite(raw.cardOpacity)
      ? raw.cardOpacity
      : base.cardOpacity;
  const rawBlur =
    typeof raw?.blurIntensity === 'number' && Number.isFinite(raw.blurIntensity)
      ? raw.blurIntensity
      : base.blurIntensity;
  return {
    cardOpacity: Math.min(100, Math.max(10, Math.round(rawOpacity))),
    blurIntensity: Math.min(48, Math.max(0, Math.round(rawBlur))),
  };
}

export function clampCornerRadius(raw: unknown): number {
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(num)) return DEFAULT_CORNER_RADIUS;
  return Math.min(MAX_CORNER_RADIUS, Math.max(MIN_CORNER_RADIUS, Math.round(num)));
}

export function isValidHexColor(raw: unknown): raw is string {
  return typeof raw === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.trim());
}

export function sanitizeCardEffect(
  raw: unknown,
  fallbackStyle?: CardStyleMode
): CardEffectMode {
  if (
    raw === 'default' ||
    raw === 'float' ||
    raw === 'inset' ||
    raw === 'glow' ||
    raw === 'shine' ||
    raw === 'tilt' ||
    raw === 'static'
  ) {
    return raw;
  }
  if (fallbackStyle) {
    const active = migrateThemeId(fallbackStyle);
    return THEME_CARD_SPECS[active]?.defaultCardEffect || DEFAULT_CARD_EFFECT;
  }
  return DEFAULT_CARD_EFFECT;
}

export function sanitizeWaveMotion(raw: unknown): WaveMotionMode {
  if (raw === 'off' || raw === 'gentle' || raw === 'normal' || raw === 'vivid') {
    return raw;
  }
  return DEFAULT_WAVE_MOTION;
}

export function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export const MAX_WALLPAPER_URL_LENGTH = 2048;
export const MAX_WALLPAPER_CSS_LENGTH = 2048;
export const MAX_WALLPAPER_DATA_URL_LENGTH = 512 * 1024; // 512 KB cap for base64 raster data URLs
export const ALLOWED_WALLPAPER_TYPES = new Set(['image', 'video', 'css', 'gradient', 'webgl'] as const);
const ALLOWED_GRAVITY_PALETTES = new Set([
  'autoMorph',
  'roseGold',
  'pinkBlush',
  'voltLime',
  'arcticBlue',
]);
const ALLOWED_PREVIEW_STYLE_KEYS = new Set([
  'background',
  'backgroundColor',
  'backgroundImage',
  'backgroundSize',
  'backgroundPosition',
  'backgroundRepeat',
]);

const DANGEROUS_CSS_OR_URL_PATTERN =
  /(?:javascript\s*:|vbscript\s*:|data\s*:\s*(?:text|application|image\/svg)|expression\s*\(|@import|behavior\s*:|-moz-binding|[<>{};\r\n\0\\])/i;

const SAFE_RASTER_DATA_URL_PATTERN =
  /^data:image\/(?:png|jpeg|jpg|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i;

const SAFE_CSS_COLOR_PATTERN =
  /^(?:#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|(?:rgba?|hsla?)\(\s*[\d.\s%,/-]+\s*\)|transparent|none)$/i;

export function isSafeWallpaperMediaUrl(
  raw: unknown,
  options: { allowRasterDataUrl?: boolean } = {}
): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (DANGEROUS_CSS_OR_URL_PATTERN.test(trimmed)) return false;
  // Prevent breaking out of CSS url('...') quotes or parentheses
  if (/['"()]/.test(trimmed)) return false;

  if (options.allowRasterDataUrl && trimmed.toLowerCase().startsWith('data:')) {
    if (trimmed.length > MAX_WALLPAPER_DATA_URL_LENGTH) return false;
    return SAFE_RASTER_DATA_URL_PATTERN.test(trimmed);
  }

  if (trimmed.length > MAX_WALLPAPER_URL_LENGTH) return false;

  // Same-origin relative path (e.g. /assets/... or /api/media/webp?url=...)
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.includes('..')) return false;
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isSafeWallpaperCssValue(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_WALLPAPER_CSS_LENGTH) return false;
  if (DANGEROUS_CSS_OR_URL_PATTERN.test(trimmed)) return false;
  // Disallow arbitrary url(...) inside stored CSS/gradient strings to prevent exfiltration/injection
  if (/\burl\s*\(/i.test(trimmed)) return false;
  return true;
}

export function sanitizeWallpaperOverlay(
  raw: unknown
): { blur: number; dim: number } | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const ov = raw as Record<string, unknown>;
  const blur = Number(ov.blur);
  const dim = Number(ov.dim);
  if (!Number.isFinite(blur) || !Number.isFinite(dim)) return undefined;
  return {
    blur: Math.min(32, Math.max(0, Math.round(blur))),
    dim: Math.min(80, Math.max(0, Math.round(dim))),
  };
}

export interface SanitizedWallpaperConfig {
  id: string;
  name: string;
  type: 'image' | 'video' | 'css' | 'gradient' | 'webgl';
  value: string;
  bg?: string;
  previewStyle?: Record<string, string>;
  gravityConfig?: {
    paletteId: 'autoMorph' | 'roseGold' | 'pinkBlush' | 'voltLime' | 'arcticBlue';
    morphOnPageChange: boolean;
    swatchColor: string;
    secondaryColor: string;
    previewSpheres: string[];
  };
  isCustom?: boolean;
  legacy?: boolean;
  createdAt?: number;
}

/**
 * Validates and sanitizes a persisted wallpaper object before trusting it from localStorage.
 * Blocks unsafe protocols (javascript:, data:text/html, data:image/svg+xml), CSS injection,
 * oversized payloads, and malformed fields while preserving valid built-in & legacy wallpapers.
 */
export function sanitizeWallpaperConfig(raw: unknown): SanitizedWallpaperConfig | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;

  const rawId = typeof obj.id === 'string' ? obj.id.trim() : '';
  if (!rawId || !/^[a-zA-Z0-9._:-]{1,128}$/.test(rawId)) {
    return undefined;
  }

  let resolvedType: SanitizedWallpaperConfig['type'] | null = null;
  if (
    obj.type === 'image' ||
    obj.type === 'video' ||
    obj.type === 'css' ||
    obj.type === 'gradient' ||
    obj.type === 'webgl'
  ) {
    resolvedType = obj.type;
  } else if (typeof obj.value === 'string') {
    if (isSafeWallpaperMediaUrl(obj.value, { allowRasterDataUrl: true })) {
      resolvedType = 'image';
    } else if (isSafeWallpaperCssValue(obj.value)) {
      resolvedType = 'css';
    }
  }
  if (!resolvedType) return undefined;

  const rawValue = typeof obj.value === 'string' ? obj.value.trim() : '';
  let cleanValue = '';

  if (resolvedType === 'image') {
    if (!isSafeWallpaperMediaUrl(rawValue, { allowRasterDataUrl: true })) {
      return undefined;
    }
    cleanValue = rawValue;
  } else if (resolvedType === 'video') {
    if (!isSafeWallpaperMediaUrl(rawValue, { allowRasterDataUrl: false })) {
      return undefined;
    }
    cleanValue = rawValue;
  } else if (resolvedType === 'css' || resolvedType === 'gradient') {
    const candidate = rawValue || (typeof obj.bg === 'string' ? obj.bg.trim() : '');
    if (!isSafeWallpaperCssValue(candidate)) {
      return undefined;
    }
    cleanValue = candidate;
  } else if (resolvedType === 'webgl') {
    if (!rawValue || rawValue.length > 128 || !/^[a-zA-Z0-9._\s:-]+$/.test(rawValue)) {
      return undefined;
    }
    cleanValue = rawValue;
  }

  const rawName = typeof obj.name === 'string' ? obj.name.replace(/[\r\n\t\0<>]/g, '').trim() : '';
  const cleanName = (rawName || rawId).slice(0, 120);

  const sanitized: SanitizedWallpaperConfig = {
    id: rawId,
    name: cleanName,
    type: resolvedType,
    value: cleanValue,
  };

  if (typeof obj.bg === 'string' && obj.bg.trim()) {
    const bgTrimmed = obj.bg.trim();
    if (
      isSafeWallpaperCssValue(bgTrimmed) ||
      isSafeWallpaperMediaUrl(bgTrimmed, { allowRasterDataUrl: true })
    ) {
      sanitized.bg = bgTrimmed;
    }
  }

  if (obj.previewStyle && typeof obj.previewStyle === 'object' && !Array.isArray(obj.previewStyle)) {
    const cleanPreview: Record<string, string> = {};
    for (const [key, val] of Object.entries(obj.previewStyle as Record<string, unknown>)) {
      if (!ALLOWED_PREVIEW_STYLE_KEYS.has(key) || typeof val !== 'string') continue;
      const v = val.trim();
      if (!v || v.length > MAX_WALLPAPER_CSS_LENGTH || DANGEROUS_CSS_OR_URL_PATTERN.test(v)) {
        continue;
      }
      if (key === 'backgroundImage' && /\burl\s*\(/i.test(v)) {
        const urlMatch = /^url\(\s*['"]?([^'")]+)['"]?\s*\)$/i.exec(v);
        if (!urlMatch || !isSafeWallpaperMediaUrl(urlMatch[1], { allowRasterDataUrl: true })) {
          continue;
        }
        cleanPreview[key] = `url('${urlMatch[1].trim()}')`;
      } else if (!/\burl\s*\(/i.test(v)) {
        cleanPreview[key] = v;
      }
    }
    if (Object.keys(cleanPreview).length > 0) {
      sanitized.previewStyle = cleanPreview;
    }
  }

  if (obj.gravityConfig && typeof obj.gravityConfig === 'object' && !Array.isArray(obj.gravityConfig)) {
    const gc = obj.gravityConfig as Record<string, unknown>;
    const paletteId = typeof gc.paletteId === 'string' ? gc.paletteId : '';
    const swatchColor = typeof gc.swatchColor === 'string' ? gc.swatchColor.trim() : '';
    const secondaryColor = typeof gc.secondaryColor === 'string' ? gc.secondaryColor.trim() : '';
    const rawSpheres = Array.isArray(gc.previewSpheres) ? gc.previewSpheres : [];
    const cleanSpheres = rawSpheres
      .filter((s): s is string => typeof s === 'string' && SAFE_CSS_COLOR_PATTERN.test(s.trim()))
      .slice(0, 8)
      .map((s) => s.trim());

    if (
      ALLOWED_GRAVITY_PALETTES.has(paletteId) &&
      SAFE_CSS_COLOR_PATTERN.test(swatchColor) &&
      SAFE_CSS_COLOR_PATTERN.test(secondaryColor)
    ) {
      sanitized.gravityConfig = {
        paletteId: paletteId as NonNullable<SanitizedWallpaperConfig['gravityConfig']>['paletteId'],
        morphOnPageChange: Boolean(gc.morphOnPageChange),
        swatchColor,
        secondaryColor,
        previewSpheres: cleanSpheres,
      };
    }
  }

  if (typeof obj.isCustom === 'boolean') {
    sanitized.isCustom = obj.isCustom;
  }
  if (typeof obj.legacy === 'boolean') {
    sanitized.legacy = obj.legacy;
  }
  if (typeof obj.createdAt === 'number' && Number.isFinite(obj.createdAt) && obj.createdAt > 0) {
    sanitized.createdAt = Math.round(obj.createdAt);
  }

  return sanitized;
}

function sanitizePerThemeCustomization(
  themeId: ActiveCardStyleMode,
  raw: unknown
): ThemePerThemeCustomization {
  if (!raw || typeof raw !== 'object') return {};
  const obj = raw as Record<string, unknown>;
  const clean: ThemePerThemeCustomization = {};
  const defaultGlass =
    THEME_DEFAULT_GLASS_SETTINGS[themeId] || THEME_DEFAULT_GLASS_SETTINGS[DEFAULT_CARD_STYLE];

  if (obj.cardOpacity !== undefined || obj.blurIntensity !== undefined) {
    const clamped = clampGlassSettings(
      {
        cardOpacity: typeof obj.cardOpacity === 'number' ? obj.cardOpacity : undefined,
        blurIntensity: typeof obj.blurIntensity === 'number' ? obj.blurIntensity : undefined,
      },
      defaultGlass
    );
    if (clamped.cardOpacity !== defaultGlass.cardOpacity) {
      clean.cardOpacity = clamped.cardOpacity;
    }
    if (clamped.blurIntensity !== defaultGlass.blurIntensity) {
      clean.blurIntensity = clamped.blurIntensity;
    }
  }

  if (obj.cornerRadius !== undefined && obj.cornerRadius !== null && obj.cornerRadius !== '') {
    const clampedRadius = clampCornerRadius(obj.cornerRadius);
    if (clampedRadius !== DEFAULT_CORNER_RADIUS) {
      clean.cornerRadius = clampedRadius;
    }
  }

  if (typeof obj.customSurfaceColor === 'string' && isValidHexColor(obj.customSurfaceColor)) {
    clean.customSurfaceColor = obj.customSurfaceColor.trim().toUpperCase();
  }

  if (typeof obj.customPrimaryColor === 'string' && isValidHexColor(obj.customPrimaryColor)) {
    clean.customPrimaryColor = obj.customPrimaryColor.trim().toUpperCase();
  }

  if (typeof obj.cardEffect === 'string') {
    const validEffect = sanitizeCardEffect(obj.cardEffect, themeId);
    const defaultEffect = THEME_CARD_SPECS[themeId]?.defaultCardEffect || DEFAULT_CARD_EFFECT;
    if (validEffect !== 'default' && validEffect !== defaultEffect) {
      clean.cardEffect = validEffect;
    }
  }

  if (obj.wallpaper !== undefined) {
    const safeWallpaper = sanitizeWallpaperConfig(obj.wallpaper);
    if (safeWallpaper) {
      clean.wallpaper = safeWallpaper;
    }
  }

  if (obj.wallpaperOverlay !== undefined) {
    const safeOverlay = sanitizeWallpaperOverlay(obj.wallpaperOverlay);
    if (safeOverlay) {
      clean.wallpaperOverlay = safeOverlay;
    }
  }

  return clean;
}

function isCustomizationEmpty(c: ThemePerThemeCustomization): boolean {
  return Object.keys(c).length === 0;
}

function readLegacyCustomizationsIntoMap(
  activeThemeId: ActiveCardStyleMode,
  storage: StorageLike
): Record<string, ThemePerThemeCustomization> {
  const map: Record<string, ThemePerThemeCustomization> = {};

  const mergeFor = (mode: ActiveCardStyleMode, patch: Partial<ThemePerThemeCustomization>) => {
    const next = sanitizePerThemeCustomization(mode, { ...(map[mode] || {}), ...patch });
    if (isCustomizationEmpty(next)) {
      delete map[mode];
    } else {
      map[mode] = next;
    }
  };

  // 1. Legacy per-theme glass map
  try {
    const rawGlass = storage.getItem(GLASS_CUSTOMIZATION_STORAGE_KEY);
    if (rawGlass) {
      const parsed = JSON.parse(rawGlass) as Record<string, Partial<GlassCustomization>>;
      if (parsed && typeof parsed === 'object') {
        for (const [rawKey, value] of Object.entries(parsed)) {
          if (!value || typeof value !== 'object') continue;
          const mode = migrateThemeId(rawKey);
          if (VALID_CARD_STYLES.includes(mode)) {
            mergeFor(mode, {
              cardOpacity: value.cardOpacity,
              blurIntensity: value.blurIntensity,
            });
          }
        }
      }
    }
  } catch {
    // ignore malformed JSON
  }

  // 2. Legacy per-theme corner radius map
  try {
    const rawRadii = storage.getItem(THEME_CORNER_RADIUS_STORAGE_KEY);
    if (rawRadii) {
      const parsed = JSON.parse(rawRadii) as Record<string, unknown>;
      if (parsed && typeof parsed === 'object') {
        for (const [rawKey, value] of Object.entries(parsed)) {
          if (value === undefined || value === null || value === '') continue;
          const mode = migrateThemeId(rawKey);
          if (VALID_CARD_STYLES.includes(mode)) {
            mergeFor(mode, { cornerRadius: clampCornerRadius(value) });
          }
        }
      }
    }
  } catch {
    // ignore malformed JSON
  }

  // 3. Legacy active-theme colors, effect, manual wallpaper, and overlay
  try {
    const savedSurface = storage.getItem(CUSTOM_SURFACE_COLOR_STORAGE_KEY);
    if (savedSurface && isValidHexColor(savedSurface)) {
      mergeFor(activeThemeId, { customSurfaceColor: savedSurface.trim().toUpperCase() });
    }
  } catch {
    // ignore
  }

  try {
    const savedPrimary = storage.getItem(CUSTOM_PRIMARY_COLOR_STORAGE_KEY);
    if (savedPrimary && isValidHexColor(savedPrimary)) {
      mergeFor(activeThemeId, { customPrimaryColor: savedPrimary.trim().toUpperCase() });
    }
  } catch {
    // ignore
  }

  try {
    const savedEffect = storage.getItem(CARD_EFFECT_STORAGE_KEY);
    if (savedEffect) {
      mergeFor(activeThemeId, { cardEffect: sanitizeCardEffect(savedEffect, activeThemeId) });
    }
  } catch {
    // ignore
  }

  try {
    const hasManualWallpaper = storage.getItem(WALLPAPER_MANUAL_STORAGE_KEY) === '1';
    if (hasManualWallpaper) {
      const rawWp = storage.getItem(ACTIVE_WALLPAPER_STORAGE_KEY_REF);
      if (rawWp) {
        const parsedWp = JSON.parse(rawWp);
        if (parsedWp && typeof parsedWp === 'object' && parsedWp.id) {
          mergeFor(activeThemeId, { wallpaper: parsedWp });
        }
      }
    }
  } catch {
    // ignore
  }

  try {
    const rawOverlay = storage.getItem(WALLPAPER_OVERLAY_STORAGE_KEY);
    if (rawOverlay) {
      const parsedOverlay = JSON.parse(rawOverlay);
      if (parsedOverlay && typeof parsedOverlay === 'object') {
        mergeFor(activeThemeId, { wallpaperOverlay: parsedOverlay });
      }
    }
  } catch {
    // ignore
  }

  return map;
}

/**
 * Non-destructive versioned storage migration (v3).
 * Preserves ALL existing user theme settings and unrelated app localStorage keys,
 * migrating legacy theme IDs and scattered keys cleanly into THEME_STORAGE_KEY.
 */
export function migrateThemeStorage(
  storage: StorageLike | null = getDefaultStorage()
): ThemeCustomizationStorage {
  const fallbackStorage: ThemeCustomizationStorage = {
    version: THEME_STORAGE_VERSION,
    activeThemeId: DEFAULT_CARD_STYLE,
    colorSchemeMode: 'system',
    customizations: {},
  };
  if (!storage) return fallbackStorage;

  try {
    const rawV3 = storage.getItem(THEME_STORAGE_KEY);
    if (rawV3) {
      const parsed = JSON.parse(rawV3) as Partial<ThemeCustomizationStorage>;
      if (parsed && typeof parsed === 'object' && typeof parsed.version === 'number') {
        const activeThemeId = migrateThemeId(parsed.activeThemeId || DEFAULT_CARD_STYLE);
        const colorSchemeMode: ColorSchemeMode =
          parsed.colorSchemeMode === 'light' ||
          parsed.colorSchemeMode === 'dark' ||
          parsed.colorSchemeMode === 'system'
            ? parsed.colorSchemeMode
            : CARD_STYLES_MAP[activeThemeId]?.isDark
            ? 'dark'
            : 'light';

        const cleanCustomizations: Record<string, ThemePerThemeCustomization> = {};
        if (parsed.customizations && typeof parsed.customizations === 'object') {
          for (const [rawId, entry] of Object.entries(parsed.customizations)) {
            const migratedId = migrateThemeId(rawId);
            const sanitized = sanitizePerThemeCustomization(migratedId, entry);
            if (!isCustomizationEmpty(sanitized)) {
              cleanCustomizations[migratedId] = {
                ...(cleanCustomizations[migratedId] || {}),
                ...sanitized,
              };
            }
          }
        }

        const isFutureSchema = parsed.version > THEME_STORAGE_VERSION;
        const normalized: ThemeCustomizationStorage = {
          version: isFutureSchema ? parsed.version : THEME_STORAGE_VERSION,
          activeThemeId,
          colorSchemeMode,
          customizations: cleanCustomizations,
        };
        if (parsed.version < THEME_STORAGE_VERSION) {
          storage.setItem(THEME_STORAGE_KEY, JSON.stringify(normalized));
        }
        // Future schema versions (version > THEME_STORAGE_VERSION) are preserved read-only
        // without downgrading or overwriting the stored payload.
        return normalized;
      }
    }
  } catch {
    // Fall through to non-destructive legacy migration if JSON was corrupted
  }

  // Migrate from legacy scattered keys WITHOUT deleting user data or unrelated keys
  let activeThemeId: ActiveCardStyleMode = DEFAULT_CARD_STYLE;
  let colorSchemeMode: ColorSchemeMode = 'system';

  try {
    const savedStyle =
      storage.getItem(CARD_STYLE_STORAGE_KEY) || storage.getItem('hungthai_card_style');
    if (savedStyle) {
      activeThemeId = migrateThemeId(savedStyle);
    } else if (storage.getItem(VISUAL_THEME_MODE_STORAGE_KEY) === 'neumorphism') {
      activeThemeId = 'light-cowhide-leather';
    }

    const savedScheme = storage.getItem(COLOR_SCHEME_MODE_STORAGE_KEY);
    if (savedScheme === 'light' || savedScheme === 'dark' || savedScheme === 'system') {
      colorSchemeMode = savedScheme;
    } else if (savedStyle) {
      colorSchemeMode = CARD_STYLES_MAP[activeThemeId]?.isDark ? 'dark' : 'light';
    }
  } catch {
    // ignore
  }

  const migrated: ThemeCustomizationStorage = {
    version: THEME_STORAGE_VERSION,
    activeThemeId,
    colorSchemeMode,
    customizations: readLegacyCustomizationsIntoMap(activeThemeId, storage),
  };

  try {
    storage.setItem(THEME_STORAGE_KEY, JSON.stringify(migrated));
    // Mark legacy seed flags peacefully without wiping any existing user data
    if (storage.getItem(DEFAULT_UI_SEED_KEY) !== '1') {
      storage.setItem(DEFAULT_UI_SEED_KEY, '1');
    }
    if (storage.getItem(DEFAULT_OVERLAY_RESET_SEED_KEY) !== '1') {
      storage.setItem(DEFAULT_OVERLAY_RESET_SEED_KEY, '1');
    }
  } catch {
    // ignore
  }

  return migrated;
}

/**
 * Backward-compatible entrypoint kept for callers & tests; now performs non-destructive
 * versioned migration instead of wiping localStorage keys.
 */
export function ensureDefaultUiSeedSync(storage: StorageLike | null = getDefaultStorage()): void {
  if (didRunDefaultUiSeed || !storage) return;
  didRunDefaultUiSeed = true;
  migrateThemeStorage(storage);
}

export function readThemeStorage(
  storage: StorageLike | null = getDefaultStorage()
): ThemeCustomizationStorage {
  return migrateThemeStorage(storage);
}

function getStoredSchemaVersion(storage: StorageLike): number | null {
  try {
    const raw = storage.getItem(THEME_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ThemeCustomizationStorage>;
    return typeof parsed?.version === 'number' && Number.isFinite(parsed.version)
      ? parsed.version
      : null;
  } catch {
    return null;
  }
}

export function writeThemeStorage(
  next: ThemeCustomizationStorage,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    const storedVersion = getStoredSchemaVersion(storage);
    // Never downgrade or overwrite a newer future schema stored by a newer app build
    if (storedVersion !== null && storedVersion > THEME_STORAGE_VERSION) {
      return;
    }
    storage.setItem(
      THEME_STORAGE_KEY,
      JSON.stringify({
        ...next,
        version: THEME_STORAGE_VERSION,
      })
    );
  } catch {
    // ignore
  }
}

export function getThemeCustomizationForId(
  themeId: CardStyleMode,
  storage: StorageLike | null = getDefaultStorage()
): ThemePerThemeCustomization {
  const activeId = migrateThemeId(themeId);
  const current = readThemeStorage(storage);
  return current.customizations[activeId] ? { ...current.customizations[activeId] } : {};
}

export function patchThemeCustomizationForId(
  themeId: CardStyleMode,
  patch: Partial<ThemePerThemeCustomization>,
  storage: StorageLike | null = getDefaultStorage()
): ThemeCustomizationStorage {
  const activeId = migrateThemeId(themeId);
  const current = readThemeStorage(storage);
  const mergedRaw: Record<string, unknown> = {
    ...(current.customizations[activeId] || {}),
    ...patch,
  };
  // Explicitly clear keys set to undefined or 'default'
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined || v === 'default') {
      delete mergedRaw[k];
    }
  }
  const cleanEntry = sanitizePerThemeCustomization(activeId, mergedRaw);
  const nextCustomizations = { ...current.customizations };
  if (isCustomizationEmpty(cleanEntry)) {
    delete nextCustomizations[activeId];
  } else {
    nextCustomizations[activeId] = cleanEntry;
  }
  const next: ThemeCustomizationStorage = {
    ...current,
    customizations: nextCustomizations,
  };
  writeThemeStorage(next, storage);
  return next;
}

export function resetThemeCustomizationForId(
  themeId: CardStyleMode,
  storage: StorageLike | null = getDefaultStorage()
): ThemeCustomizationStorage {
  const activeId = migrateThemeId(themeId);
  const current = readThemeStorage(storage);
  if (!current.customizations[activeId]) return current;
  const nextCustomizations = { ...current.customizations };
  delete nextCustomizations[activeId];
  const next: ThemeCustomizationStorage = {
    ...current,
    customizations: nextCustomizations,
  };
  writeThemeStorage(next, storage);
  return next;
}

export function resetAllThemeCustomizationsInStorage(
  confirmed: boolean,
  storage: StorageLike | null = getDefaultStorage()
): ThemeCustomizationStorage {
  const current = readThemeStorage(storage);
  if (!confirmed) return current;
  const next: ThemeCustomizationStorage = {
    ...current,
    customizations: {},
  };
  writeThemeStorage(next, storage);
  return next;
}

export function readInitialColorSchemeMode(
  storage: StorageLike | null = getDefaultStorage()
): ColorSchemeMode {
  if (!storage) return 'system';
  return migrateThemeStorage(storage).colorSchemeMode;
}

export function readInitialCardStyle(
  initialSchemeMode: ColorSchemeMode,
  storage: StorageLike | null = getDefaultStorage(),
  prefersDarkOverride?: boolean
): CardStyleMode {
  if (!storage) return DEFAULT_CARD_STYLE;
  const migrated = migrateThemeStorage(storage);
  const baseStyle: CardStyleMode = migrated.activeThemeId || DEFAULT_CARD_STYLE;
  if (initialSchemeMode === 'system') {
    const wantDark =
      typeof prefersDarkOverride === 'boolean' ? prefersDarkOverride : getSystemPrefersDark();
    return resolveCounterpart(baseStyle, wantDark);
  }
  return baseStyle;
}

export function readStoredGlassCustomizations(
  storage: StorageLike | null = getDefaultStorage()
): GlassCustomizationMap {
  if (!storage) return {};
  const migrated = migrateThemeStorage(storage);
  const clean: GlassCustomizationMap = {};
  for (const [rawKey, value] of Object.entries(migrated.customizations)) {
    const mode = migrateThemeId(rawKey);
    if (value.cardOpacity !== undefined || value.blurIntensity !== undefined) {
      clean[mode] = clampGlassSettings(
        {
          cardOpacity: value.cardOpacity,
          blurIntensity: value.blurIntensity,
        },
        THEME_DEFAULT_GLASS_SETTINGS[mode]
      );
    }
  }
  return clean;
}

export function readStoredThemeCornerRadii(
  storage: StorageLike | null = getDefaultStorage()
): ThemeCornerRadiusMap {
  if (!storage) return {};
  const migrated = migrateThemeStorage(storage);
  const clean: ThemeCornerRadiusMap = {};
  for (const [rawKey, value] of Object.entries(migrated.customizations)) {
    const mode = migrateThemeId(rawKey);
    if (typeof value.cornerRadius === 'number' && Number.isFinite(value.cornerRadius)) {
      const clamped = clampCornerRadius(value.cornerRadius);
      if (clamped !== DEFAULT_CORNER_RADIUS) {
        clean[mode] = clamped;
      }
    }
  }
  return clean;
}

export function readStoredAutoTimeTheme(
  storage: StorageLike | null = getDefaultStorage()
): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(AUTO_TIME_THEME_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function readStoredWaveMotion(
  storage: StorageLike | null = getDefaultStorage()
): WaveMotionMode {
  if (!storage) return DEFAULT_WAVE_MOTION;
  try {
    return sanitizeWaveMotion(storage.getItem(WAVE_MOTION_STORAGE_KEY));
  } catch {
    return DEFAULT_WAVE_MOTION;
  }
}

export function readStoredCustomColor(
  storageKey: string,
  storage: StorageLike | null = getDefaultStorage(),
  themeId?: CardStyleMode
): string {
  if (!storage) return 'default';
  if (themeId) {
    const perTheme = getThemeCustomizationForId(themeId, storage);
    const val =
      storageKey === CUSTOM_SURFACE_COLOR_STORAGE_KEY
        ? perTheme.customSurfaceColor
        : perTheme.customPrimaryColor;
    if (val && isValidHexColor(val)) return val.trim().toUpperCase();
    return 'default';
  }
  try {
    const saved = storage.getItem(storageKey);
    if (saved === 'default') return 'default';
    if (isValidHexColor(saved)) return saved.trim().toUpperCase();
  } catch {
    // ignore
  }
  return 'default';
}

export function readStoredCardEffect(
  initialCardStyle: CardStyleMode,
  storage: StorageLike | null = getDefaultStorage()
): CardEffectMode {
  if (!storage) {
    return sanitizeCardEffect(undefined, initialCardStyle);
  }
  const perTheme = getThemeCustomizationForId(initialCardStyle, storage);
  if (perTheme.cardEffect) {
    return sanitizeCardEffect(perTheme.cardEffect, initialCardStyle);
  }
  return sanitizeCardEffect(undefined, initialCardStyle);
}

/* ========================================================================= */
/* CENTRALIZED THEME STORAGE WRITERS (ONE STORAGE STRATEGY)                  */
/* All theme-related localStorage reads/writes flow exclusively through here */
/* ========================================================================= */

export function persistWaveMotion(
  mode: WaveMotionMode,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(WAVE_MOTION_STORAGE_KEY, sanitizeWaveMotion(mode));
  } catch {
    // ignore storage quota errors
  }
}

export function persistAutoTimeTheme(
  enabled: boolean,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(AUTO_TIME_THEME_STORAGE_KEY, String(Boolean(enabled)));
  } catch {
    // ignore
  }
}

export function persistCustomSurfaceColor(
  themeId: CardStyleMode,
  nextVal: string,
  storage: StorageLike | null = getDefaultStorage()
): void {
  patchThemeCustomizationForId(
    themeId,
    { customSurfaceColor: nextVal === 'default' ? undefined : nextVal },
    storage
  );
  if (!storage) return;
  try {
    if (nextVal === 'default') {
      storage.removeItem(CUSTOM_SURFACE_COLOR_STORAGE_KEY);
    } else {
      storage.setItem(CUSTOM_SURFACE_COLOR_STORAGE_KEY, nextVal);
    }
  } catch {
    // ignore
  }
}

export function persistCustomPrimaryColor(
  themeId: CardStyleMode,
  nextVal: string,
  storage: StorageLike | null = getDefaultStorage()
): void {
  patchThemeCustomizationForId(
    themeId,
    { customPrimaryColor: nextVal === 'default' ? undefined : nextVal },
    storage
  );
  if (!storage) return;
  try {
    if (nextVal === 'default') {
      storage.removeItem(CUSTOM_PRIMARY_COLOR_STORAGE_KEY);
    } else {
      storage.setItem(CUSTOM_PRIMARY_COLOR_STORAGE_KEY, nextVal);
    }
  } catch {
    // ignore
  }
}

export function persistCardEffect(
  themeId: CardStyleMode,
  validEffect: CardEffectMode,
  defaultEffect: CardEffectMode,
  storage: StorageLike | null = getDefaultStorage()
): void {
  patchThemeCustomizationForId(
    themeId,
    { cardEffect: validEffect === 'default' || validEffect === defaultEffect ? undefined : validEffect },
    storage
  );
  if (!storage) return;
  try {
    if (validEffect === 'default') {
      storage.removeItem(CARD_EFFECT_STORAGE_KEY);
    } else {
      storage.setItem(CARD_EFFECT_STORAGE_KEY, validEffect);
    }
  } catch {
    // ignore
  }
}

export function persistCornerRadiusMap(
  nextMap: ThemeCornerRadiusMap,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(THEME_CORNER_RADIUS_STORAGE_KEY, JSON.stringify(nextMap));
    storage.removeItem(GLOBAL_CORNER_RADIUS_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function persistGlassCustomizationsMap(
  nextMap: GlassCustomizationMap,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(GLASS_CUSTOMIZATION_STORAGE_KEY, JSON.stringify(nextMap));
  } catch {
    // ignore
  }
}

export function persistActiveWallpaper(
  wallpaper: { id: string; value?: string; bg?: string; type?: string; name?: string },
  options?: { isManualCustom?: boolean },
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  const safeWallpaper = sanitizeWallpaperConfig(wallpaper);
  if (!safeWallpaper) return;
  try {
    storage.setItem(ACTIVE_WALLPAPER_STORAGE_KEY_REF, JSON.stringify(safeWallpaper));
    storage.setItem('theme_wallpaper', safeWallpaper.value || safeWallpaper.bg || '');
    if (options && typeof options.isManualCustom === 'boolean') {
      if (options.isManualCustom) {
        storage.setItem(WALLPAPER_MANUAL_STORAGE_KEY, '1');
      } else {
        storage.removeItem(WALLPAPER_MANUAL_STORAGE_KEY);
      }
    }
  } catch {
    // ignore
  }
}

export function persistVisualThemeMode(
  cardStyle: CardStyleMode,
  isNeu: boolean,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(CARD_STYLE_STORAGE_KEY, cardStyle);
    storage.setItem(VISUAL_THEME_MODE_STORAGE_KEY, isNeu ? 'neumorphism' : 'standard');
    if (!isNeu) {
      storage.setItem(LAST_STANDARD_CARD_STYLE_STORAGE_KEY, cardStyle);
    }
    storage.removeItem('theme_mode');
  } catch {
    // ignore
  }
}

export function readLastStandardCardStyle(
  fallback: CardStyleMode = DEFAULT_CARD_STYLE,
  storage: StorageLike | null = getDefaultStorage()
): CardStyleMode {
  if (!storage) return fallback;
  try {
    const rawLast = storage.getItem(LAST_STANDARD_CARD_STYLE_STORAGE_KEY);
    if (rawLast) {
      return migrateThemeId(rawLast);
    }
  } catch {
    // ignore
  }
  return fallback;
}

export function persistActiveThemeSelection(
  params: {
    themeId: ActiveCardStyleMode;
    colorSchemeMode: ColorSchemeMode;
    isDark: boolean;
    isManualSwitch: boolean;
    hasCustomWallpaper: boolean;
    customSurfaceColor: string;
    customPrimaryColor: string;
    cardEffect: CardEffectMode;
    defaultCardEffect: CardEffectMode;
    wallpaper: { id: string; value?: string; bg?: string };
  },
  storage: StorageLike | null = getDefaultStorage()
): void {
  const current = readThemeStorage(storage);
  writeThemeStorage(
    {
      ...current,
      activeThemeId: params.themeId,
      colorSchemeMode: params.colorSchemeMode,
    },
    storage
  );
  if (!storage) return;
  try {
    storage.setItem(CARD_STYLE_STORAGE_KEY, params.themeId);
    storage.setItem(COLOR_SCHEME_MODE_STORAGE_KEY, params.colorSchemeMode);
    if (params.isManualSwitch) {
      storage.setItem('hungthai_card_style_manual', '1');
    }
    storage.setItem(
      params.isDark ? 'hungthai_last_dark_style' : 'hungthai_last_light_style',
      params.themeId
    );
    if (params.hasCustomWallpaper) {
      storage.setItem(WALLPAPER_MANUAL_STORAGE_KEY, '1');
    } else {
      storage.removeItem(WALLPAPER_MANUAL_STORAGE_KEY);
    }
    if (params.customSurfaceColor === 'default') {
      storage.removeItem(CUSTOM_SURFACE_COLOR_STORAGE_KEY);
    } else {
      storage.setItem(CUSTOM_SURFACE_COLOR_STORAGE_KEY, params.customSurfaceColor);
    }
    if (params.customPrimaryColor === 'default') {
      storage.removeItem(CUSTOM_PRIMARY_COLOR_STORAGE_KEY);
    } else {
      storage.setItem(CUSTOM_PRIMARY_COLOR_STORAGE_KEY, params.customPrimaryColor);
    }
    if (params.cardEffect === params.defaultCardEffect) {
      storage.removeItem(CARD_EFFECT_STORAGE_KEY);
    } else {
      storage.setItem(CARD_EFFECT_STORAGE_KEY, params.cardEffect);
    }
    const safeWallpaper = sanitizeWallpaperConfig(params.wallpaper);
    if (safeWallpaper) {
      storage.setItem(ACTIVE_WALLPAPER_STORAGE_KEY_REF, JSON.stringify(safeWallpaper));
      storage.setItem('theme_wallpaper', safeWallpaper.value || safeWallpaper.bg || '');
    }
  } catch {
    // ignore
  }
}

export function clearLegacyResetKeysForActiveTheme(
  defaultWallpaper: { id: string; value?: string; bg?: string },
  clearAllMaps: boolean,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    if (clearAllMaps) {
      storage.removeItem(GLASS_CUSTOMIZATION_STORAGE_KEY);
      storage.removeItem(THEME_CORNER_RADIUS_STORAGE_KEY);
    }
    storage.removeItem(WALLPAPER_MANUAL_STORAGE_KEY);
    storage.removeItem(CUSTOM_SURFACE_COLOR_STORAGE_KEY);
    storage.removeItem(CUSTOM_PRIMARY_COLOR_STORAGE_KEY);
    storage.removeItem(CARD_EFFECT_STORAGE_KEY);
    storage.setItem(ACTIVE_WALLPAPER_STORAGE_KEY_REF, JSON.stringify(defaultWallpaper));
  } catch {
    // ignore
  }
}

export const FONT_SCALE_STORAGE_KEY = 'hungthai_font_scale_v1';
export const MIN_CONTROLLED_FONT_SCALE = 0.9;
export const MAX_CONTROLLED_FONT_SCALE = 1.15;

export function normalizeControlledFontScale(raw: unknown): number {
  if (raw === null || raw === undefined || raw === '') return 1;
  const parsed = typeof raw === 'number' ? raw : parseFloat(String(raw).trim());
  if (!Number.isFinite(parsed) || parsed <= 0) return 1;
  // Handle legacy percentage values such as 100 or 105 cleanly
  const ratio = parsed > 10 ? parsed / 100 : parsed;
  const clamped = Math.min(MAX_CONTROLLED_FONT_SCALE, Math.max(MIN_CONTROLLED_FONT_SCALE, ratio));
  return Math.round(clamped * 100) / 100;
}

export function readControlledFontScale(
  storage: StorageLike | null = getDefaultStorage()
): number {
  if (!storage) return 1;
  try {
    const raw = storage.getItem(FONT_SCALE_STORAGE_KEY);
    return normalizeControlledFontScale(raw);
  } catch {
    return 1;
  }
}

export function cleanupObsoleteThemeKeys(
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    storage.removeItem('hungthai_layer_depth_v1');
    storage.removeItem('hungthai_surface_depth_v1');
    // Note: hungthai_font_scale_v1 is intentionally preserved non-destructively
    // and managed solely by the Typography Engine (src/config/typographyScale.ts).
  } catch {
    // ignore
  }
}

export {
  DEFAULT_GLOBAL_GLASS_SETTINGS,
  GLOBAL_DESIGN_CONFIG_STORAGE_KEY,
  GLOBAL_DESIGN_CONFIG_SYNC_EVENT,
  GLOBAL_DESIGN_MIGRATION_DONE_KEY,
  createDefaultGlobalDesignConfig,
  migrateToGlobalDesignConfig,
  patchGlobalDesignConfig,
  readGlobalDesignConfig,
  resetGlobalDesignConfig,
  resolveEffectiveColorSchemeIsDark,
  resolveFixedDesignSystemStyle,
  sanitizeGlobalDesignConfig,
  writeGlobalDesignConfig,
  type GlobalBrandColorConfig,
  type GlobalComponentRulesConfig,
  type GlobalCornerRadiusConfig,
  type GlobalDesignConfig,
  type GlobalDesignConfigPatch,
  type GlobalEffectConfig,
  type GlobalLayoutConfig,
  type GlobalResponsiveRulesConfig,
  type GlobalTypographyConfig,
} from './globalDesignConfig.ts';


