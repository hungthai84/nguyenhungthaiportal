import type {
  BuiltInMaterialId,
  MaterialAppearance,
  MaterialSurfaceRole,
} from './material.types.ts';

/**
 * Independent persistence key for Universal Material System (UMS).
 * Strictly separated from legacy theme storage keys so Material choices
 * never overwrite or depend on legacy cardStyle presets.
 */
export const MATERIAL_STORAGE_KEY = 'hungthai_material_id_v1';

/** Cross-component synchronization event for UMS Material updates */
export const MATERIAL_SYNC_EVENT = 'hungthai-material-sync';

/** Default Material ID when no valid preference or legacy migration exists */
export const DEFAULT_MATERIAL_ID: BuiltInMaterialId = 'dong-son-bronze';

/**
 * Authoritative native Light/Dark appearance for each built-in Material preset:
 * - Trống Đồng Đông Sơn ('dong-son-bronze'): Giao diện Sáng ('light')
 * - Da Bò Thủ Công ('cowhide-leather'): Giao diện Tối ('dark')
 * - Mica Fluent ('mica-fluent'): Giao diện Sáng ('light')
 * - Bento Sắc Màu ('bento'): Giao diện Tối ('dark')
 * - Nhựa Dẻo Cao Cấp ('soft-plastic'): Giao diện Sáng ('light')
 * - Gương Phản Chiếu ('mirror'): Giao diện Sáng ('light')
 */
export const MATERIAL_NATIVE_APPEARANCE: Readonly<Record<BuiltInMaterialId, MaterialAppearance>> =
  Object.freeze({
    'dong-son-bronze': 'light',
    'cowhide-leather': 'dark',
    'mica-fluent': 'light',
    bento: 'dark',
    'soft-plastic': 'light',
    mirror: 'light',
  });

export function getMaterialNativeAppearance(
  id: string | null | undefined
): MaterialAppearance {
  if (id === 'cowhide-leather' || id === 'bento') {
    return 'dark';
  }
  return 'light';
}

/** Canonical Fixed Design System base cardStyle IDs (Light & Dark) */
export const FIXED_DESIGN_SYSTEM_LIGHT_STYLE = 'light-dong-son-bronze' as const;
export const FIXED_DESIGN_SYSTEM_DARK_STYLE = 'dong-son-bronze' as const;

/** GPU-safe smooth transition duration when switching Materials (crossfade + sheen sweep) */
export const MATERIAL_TRANSITION_DURATION_MS = 560;

/** Curated built-in Materials: Trống Đồng Đông Sơn, Da Bò Thủ Công, Mica Fluent, Bento, Nhựa Dẻo Cao Cấp, Gương Phản Chiếu */
export const BUILT_IN_MATERIAL_IDS: readonly BuiltInMaterialId[] = [
  'dong-son-bronze',
  'cowhide-leather',
  'mica-fluent',
  'bento',
  'soft-plastic',
  'mirror',
] as const;

/** Default Light & Dark Wallpaper Preset IDs mapped to each built-in Material interface */
export const MATERIAL_DEFAULT_WALLPAPER_IDS: Readonly<
  Record<BuiltInMaterialId, Readonly<{ light: string; dark: string }>>
> = Object.freeze({
  'dong-son-bronze': Object.freeze({
    light: 'theme-bg-light-dong-son-bronze',
    dark: 'theme-bg-dong-son-bronze',
  }),
  'cowhide-leather': Object.freeze({
    light: 'theme-bg-light-cowhide-leather',
    dark: 'theme-bg-cowhide-leather',
  }),
  'mica-fluent': Object.freeze({
    light: 'theme-bg-mica-fluent',
    dark: 'theme-bg-dark-mica-fluent',
  }),
  bento: Object.freeze({
    light: 'theme-bg-bento-light',
    dark: 'theme-bg-bento-dark',
  }),
  'soft-plastic': Object.freeze({
    light: 'theme-bg-soft-plastic-light',
    dark: 'theme-bg-soft-plastic-dark',
  }),
  mirror: Object.freeze({
    light: 'theme-bg-mirror-light',
    dark: 'theme-bg-mirror-dark',
  }),
});

export function getDefaultWallpaperIdForMaterial(
  materialId: string | null | undefined,
  isDark: boolean
): string {
  const key = (materialId || DEFAULT_MATERIAL_ID) as BuiltInMaterialId;
  const pair =
    MATERIAL_DEFAULT_WALLPAPER_IDS[key] ||
    MATERIAL_DEFAULT_WALLPAPER_IDS[DEFAULT_MATERIAL_ID];
  return isDark ? pair.dark : pair.light;
}

export function isInterfaceDefaultWallpaperId(id: string | null | undefined): boolean {
  return typeof id === 'string' && id.startsWith('theme-bg-');
}

/** All 12 required Surface Hierarchy Roles */
export const MATERIAL_SURFACE_ROLES: readonly MaterialSurfaceRole[] = [
  'page',
  'header',
  'main',
  'section',
  'subcard',
  'mini',
  'navigation',
  'button',
  'input',
  'modal',
  'popup',
  'tooltip',
] as const;

/**
 * Semantic Brand, Typography, Layout & Wallpaper CSS variables that belong
 * EXCLUSIVELY to the Fixed Design System.
 *
 * The Material Engine is STRICTLY FORBIDDEN from emitting or mutating any of
 * these tokens (verified by automated Unit Tests).
 */
export const FORBIDDEN_MATERIAL_CSS_VARS: readonly string[] = [
  // Brand & Semantic Accent Identity
  '--color-primary',
  '--color-primary-rgb',
  '--color-secondary',
  '--color-accent',
  '--color-tertiary',
  '--color-focus-ring',
  '--theme-primary',
  '--theme-primary-hover',
  '--theme-primary-active',
  '--theme-secondary',
  '--theme-accent',
  '--theme-accent-soft',
  '--theme-button-primary',
  '--theme-button-primary-hover',
  '--theme-focus-ring',
  '--bg-button-primary',
  '--text-button-primary',
  '--text-primary',
  '--text-heading',
  '--text-secondary',
  '--text-muted',
  '--text-link',
  '--text-accent',
  '--color-heading',
  '--color-text',
  '--color-text-secondary',
  '--color-text-muted',

  // Typography (Play & Dancing Script)
  '--font-play',
  '--font-sans',
  '--font-serif',
  '--font-mono',
  '--font-quote',
  '--font-handwriting',
  '--font-scale',

  // Fixed Layout, Sizing & Border Radius
  '--website-max-width',
  '--content-max-width',
  '--radius-global',
  '--radius-main',
  '--radius-card',
  '--card-radius',
  '--radius-subcard',
  '--subcard-radius',
  '--radius-mini-card',
  '--mini-card-radius',
  '--radius-banner',
  '--radius-header',
  '--radius-header-shape',
  '--radius-header-tl',
  '--radius-header-tr',
  '--radius-header-bl',
  '--radius-header-br',
  '--radius-footer',
  '--radius-footer-shape',
  '--radius-footer-tl',
  '--radius-footer-tr',
  '--radius-footer-bl',
  '--radius-footer-br',
  '--card-padding',
  '--card-gap',

  // Independent Wallpaper Tokens
  '--theme-bg-image',
  '--wallpaper-bg-blur',
  '--wallpaper-bg-dim',
  '--wallpaper-bg-scale',
] as const;
