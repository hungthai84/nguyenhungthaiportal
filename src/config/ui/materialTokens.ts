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
 */
export const MATERIAL_NATIVE_APPEARANCE: Readonly<Record<BuiltInMaterialId, MaterialAppearance>> =
  Object.freeze({
    'dong-son-bronze': 'light',
    'cowhide-leather': 'dark',
    'mica-fluent': 'light',
    bento: 'dark',
    'soft-plastic': 'light',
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

/** Curated built-in Materials: Trống Đồng Đông Sơn, Da Bò Thủ Công, Mica Fluent, Bento, Nhựa Dẻo Cao Cấp */
export const BUILT_IN_MATERIAL_IDS: readonly BuiltInMaterialId[] = [
  'dong-son-bronze',
  'cowhide-leather',
  'mica-fluent',
  'bento',
  'soft-plastic',
] as const;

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
