import type { MaterialId, ResolvedMaterialResult } from './material.types.ts';
import {
  DEFAULT_MATERIAL_ID,
  MATERIAL_STORAGE_KEY,
  MATERIAL_TRANSITION_DURATION_MS,
} from './materialTokens.ts';
import { buildMaterialCssVars, mapLegacyThemeToMaterialId } from './materialResolver.ts';
import { isValidMaterialId, sanitizeMaterialId } from './materialValidation.ts';
import { CARD_STYLE_STORAGE_KEY } from './themeTokens.ts';
import { THEME_STORAGE_KEY, type StorageLike } from './themePersistence.ts';
import type { DomElementLike, DomTargetPair } from './themeRuntime.ts';

let materialTransitionTimer: number | null = null;

function getBrowserStorage(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) return storage;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function getBrowserDomTargets(targets?: DomTargetPair | null): DomTargetPair | null {
  if (targets !== undefined) return targets;
  if (typeof document === 'undefined') return null;
  return {
    root: document.documentElement as unknown as DomElementLike,
    body: (document.body as unknown as DomElementLike) || null,
  };
}

/**
 * Reads the persisted independent Material ID from `hungthai_material_id_v1`.
 * Returns null if not yet saved or invalid.
 */
export function readStoredMaterialId(storage?: StorageLike | null): MaterialId | null {
  const store = getBrowserStorage(storage);
  if (!store) return null;
  try {
    const raw = store.getItem(MATERIAL_STORAGE_KEY);
    if (!raw) return null;
    const trimmed = raw.trim();
    const lower = trimmed.toLowerCase();
    if (isValidMaterialId(trimmed)) {
      return trimmed;
    }
    if (isValidMaterialId(lower)) {
      return lower;
    }
  } catch {
    // ignore storage read errors
  }
  return null;
}

/**
 * Controlled, non-destructive migration from legacy Theme Storage keys
 * (`hungthai_theme_storage_v3`, `hungthai_card_style_v2`, `hungthai_card_style`)
 * to the independent `hungthai_material_id_v1` key.
 *
 * Guarantees:
 * - Never deletes or mutates legacy storage keys.
 * - Preserves Wallpaper, Custom Colors, Corner Radius, Card Effect, and other settings.
 * - Falls back cleanly to DEFAULT_MATERIAL_ID if no valid legacy theme exists.
 */
export function migrateMaterialFromLegacyStorage(storage?: StorageLike | null): {
  materialId: MaterialId;
  migrated: boolean;
  source: 'material-storage' | 'v3-storage' | 'legacy-card-style' | 'default';
} {
  const store = getBrowserStorage(storage);
  if (!store) {
    return { materialId: DEFAULT_MATERIAL_ID, migrated: false, source: 'default' };
  }

  // 1. Authoritative independent UMS storage key always takes precedence
  const existing = readStoredMaterialId(store);
  if (existing) {
    return { materialId: existing, migrated: false, source: 'material-storage' };
  }

  // 2. Inspect unified v3 theme storage without mutating it
  let derived: MaterialId | null = null;
  let source: 'v3-storage' | 'legacy-card-style' | 'default' = 'default';
  try {
    const rawV3 = store.getItem(THEME_STORAGE_KEY);
    if (rawV3) {
      const parsed = JSON.parse(rawV3) as { activeThemeId?: unknown };
      if (parsed && typeof parsed.activeThemeId === 'string' && parsed.activeThemeId.trim()) {
        derived = mapLegacyThemeToMaterialId(parsed.activeThemeId);
        source = 'v3-storage';
      }
    }
  } catch {
    // ignore malformed v3 JSON
  }

  // 3. Fallback to legacy hungthai_card_style_v2 / hungthai_card_style
  if (!derived) {
    try {
      const rawCardStyle =
        store.getItem(CARD_STYLE_STORAGE_KEY) || store.getItem('hungthai_card_style');
      if (rawCardStyle && rawCardStyle.trim()) {
        derived = mapLegacyThemeToMaterialId(rawCardStyle);
        source = 'legacy-card-style';
      }
    } catch {
      // ignore storage errors
    }
  }

  const finalId = sanitizeMaterialId(derived, DEFAULT_MATERIAL_ID);
  persistMaterialId(finalId, store);

  return {
    materialId: finalId,
    migrated: source !== 'default',
    source,
  };
}

/**
 * Persists a validated Material ID to `hungthai_material_id_v1`.
 * Refuses to persist invalid values.
 */
export function persistMaterialId(
  id: MaterialId,
  storage?: StorageLike | null
): boolean {
  if (!isValidMaterialId(id)) {
    return false;
  }
  const store = getBrowserStorage(storage);
  if (!store) return false;
  try {
    store.setItem(MATERIAL_STORAGE_KEY, id);
    return true;
  } catch {
    return false;
  }
}

/**
 * Triggers a GPU-safe crossfade transition marker on <html> when switching Materials
 * (respecting prefers-reduced-motion).
 */
export function triggerMaterialTransition(
  durationMs: number = MATERIAL_TRANSITION_DURATION_MS
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  try {
    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
  } catch {
    // ignore matchMedia errors
  }

  const root = document.documentElement;
  if (materialTransitionTimer !== null) {
    window.clearTimeout(materialTransitionTimer);
    materialTransitionTimer = null;
  }

  root.setAttribute('data-material-transitioning', 'true');
  materialTransitionTimer = window.setTimeout(() => {
    root.removeAttribute('data-material-transitioning');
    materialTransitionTimer = null;
  }, durationMs);
}

/**
 * Applies a resolved Material (MaterialId × Appearance) to DOM root & body:
 * - Sets independent `data-material-id`, `data-material-appearance`, `data-ums="active"`,
 *   `data-material-blur-capable`, `data-material-emboss` attributes.
 * - Emits all Material & Surface CSS custom properties onto root.style.
 * - NEVER mutates `data-theme-id`, `data-card-style`, `class="dark"`, brand colors,
 *   typography, border radius, or wallpaper.
 */
export function applyMaterialToDom(
  resolved: ResolvedMaterialResult,
  options?: {
    textureImageUrl?: string;
    targets?: DomTargetPair | null;
  }
): Record<string, string> {
  const vars = buildMaterialCssVars(resolved, {
    textureImageUrl: options?.textureImageUrl,
  });

  const pair = getBrowserDomTargets(options?.targets);
  if (!pair) return vars;

  const { root, body } = pair;
  const targetsList: DomElementLike[] = body ? [root, body] : [root];

  for (const el of targetsList) {
    el.setAttribute('data-ums', 'active');
    el.setAttribute('data-material-id', resolved.id);
    el.setAttribute('data-material-appearance', resolved.appearance);
    el.setAttribute('data-material-blur-capable', resolved.supportsBlur ? 'true' : 'false');
    el.setAttribute('data-material-emboss', resolved.tokens.embossStyle);
  }

  for (const [prop, value] of Object.entries(vars)) {
    root.style.setProperty(prop, value);
  }

  return vars;
}
