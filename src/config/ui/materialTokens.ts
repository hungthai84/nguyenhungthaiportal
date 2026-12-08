import type { BuiltInMaterialId, MaterialSurfaceRole } from './material.types.ts';

/**
 * Independent persistence key for Universal Material System (UMS).
 * Strictly separated from legacy theme storage keys so Material choices
 * never overwrite or depend on legacy cardStyle presets.
 */
export const MATERIAL_STORAGE_KEY = 'hungthai_material_id_v1';

/** Cross-component synchronization event for UMS Material updates */
export const MATERIAL_SYNC_EVENT = 'hungthai-material-sync';

/** Default Material ID when no valid preference or legacy migration exists */
export const DEFAULT_MATERIAL_ID: BuiltInMaterialId = 'liquid-glass';

/** Canonical Fixed Design System base cardStyle IDs (Light & Dark) */
export const FIXED_DESIGN_SYSTEM_LIGHT_STYLE = 'liquid-glass' as const;
export const FIXED_DESIGN_SYSTEM_DARK_STYLE = 'dark-liquid-glass' as const;

/** GPU-safe smooth transition duration when switching Materials (crossfade + sheen sweep) */
export const MATERIAL_TRANSITION_DURATION_MS = 560;

/** All 10 built-in curated Materials */
export const BUILT_IN_MATERIAL_IDS: readonly BuiltInMaterialId[] = [
  'liquid-glass',
  'mica-fluent',
  'porcelain-ceramic',
  'cowhide-leather',
  'walnut-wood',
  'brushed-metal',
  'velvet-fabric',
  'marble-stone',
  'mirror-reflective',
  'soft-touch',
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
