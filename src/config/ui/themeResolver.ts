import type {
  ActiveCardStyleMode,
  ActiveThemeFamilyId,
  CardEffectMode,
  CardStyleConfig,
  CardStyleMode,
  ColorSchemeMode,
  GlassCustomization,
  SurfaceDepthMode,
  ThemeBackgroundSpec,
  ThemeCapabilities,
  ThemeCardSpec,
  ThemeColorPalette,
  ThemeColorPalettePatch,
  ThemeComponentPresetsConfig,
  ThemeEffectId,
  ThemeFamilyGroupMeta,
  ThemeMechanismMode,
  ThemePaletteKind,
  ThemeRuntimeTokens,
  ThemeVisualMeta,
  UnifiedThemeEntry,
  WaveMotionMode,
} from './theme.types.ts';
import {
  DEFAULT_CARD_EFFECT,
  DEFAULT_CARD_STYLE,
  DEFAULT_CORNER_RADIUS,
  DEFAULT_WAVE_MOTION,
  LETTER_14_LIGHT_HEXES,
} from './themeTokens.ts';
import { migrateThemeId } from './themeMigration.ts';
import {
  ACTIVE_THEME_REGISTRY,
  CARD_STYLE_GROUPS,
  THEME_FAMILY_DEFINITIONS,
} from './themeRegistry.ts';
import {
  buildBaselineRuntimeTokens,
  buildThemeColorPalette,
  buildThemeComponentPresets,
  getThemeAcousticPreset,
  getThemeEffectDefinition,
  getThemeFooterAccents,
  mergeThemeColorPalette,
  mergeThemeComponentPresets,
  type ThemeAcousticPreset,
  type ThemeEffectDefinition,
  type ThemeFooterAccentSet,
} from './themeEffects.ts';
import {
  getLockedShellCornerRadiusCss,
  getThemeLockedShellCornerPolicy,
  type LockedShellCornerPolicy,
  type LockedShellCornerRadiusCss,
} from './shellCornerPolicy.ts';

export const REQUIRED_THEME_COLOR_CSS_VARS = [
  // Website Colors
  '--theme-page-bg',
  '--theme-page-bg-secondary',
  '--theme-page-bg-gradient',
  '--theme-page-overlay',
  '--theme-ambient-color',
  '--theme-wallpaper-overlay',
  // Brand Colors
  '--theme-primary',
  '--theme-primary-hover',
  '--theme-primary-active',
  '--theme-primary-soft',
  '--theme-primary-contrast',
  '--theme-secondary',
  '--theme-secondary-hover',
  '--theme-secondary-soft',
  '--theme-secondary-contrast',
  '--theme-accent',
  '--theme-accent-hover',
  '--theme-accent-soft',
  '--theme-accent-contrast',
  // Surface Colors
  '--theme-surface',
  '--theme-surface-secondary',
  '--theme-surface-tertiary',
  '--theme-surface-elevated',
  '--theme-surface-nested',
  '--theme-surface-interactive',
  // Typography Colors
  '--theme-text-primary',
  '--theme-text-heading',
  '--theme-text-secondary',
  '--theme-text-muted',
  '--theme-text-inverse',
  '--theme-text-link',
  // Border Colors
  '--theme-border',
  '--theme-border-subtle',
  '--theme-border-strong',
  '--theme-border-focus',
  '--theme-divider',
  // Interactive Colors
  '--theme-button-primary',
  '--theme-button-primary-hover',
  '--theme-button-secondary',
  '--theme-tab-active',
  '--theme-tab-hover',
  '--theme-link',
  '--theme-selection',
  '--theme-focus-ring',
  // Status Colors
  '--theme-success',
  '--theme-warning',
  '--theme-danger',
  '--theme-info',
] as const;

export type ThemeColorCssVarName = (typeof REQUIRED_THEME_COLOR_CSS_VARS)[number];

export interface ThemeResolutionInput {
  themeId?: string | null;
  colorSchemeMode?: ColorSchemeMode;
  prefersDark?: boolean;
  glassOverride?: Partial<GlassCustomization>;
  cornerRadiusOverride?: number;
  waveMotionOverride?: WaveMotionMode;
  cardEffectOverride?: CardEffectMode;
  runtimeTokenOverrides?: Partial<ThemeRuntimeTokens>;
  colorPaletteOverrides?: ThemeColorPalettePatch;
}

export interface ResolvedThemeResult {
  id: ActiveCardStyleMode;
  entry: UnifiedThemeEntry;
  config: CardStyleConfig;
  familyId: ActiveThemeFamilyId;
  effectId: ThemeEffectId;
  effect: ThemeEffectDefinition;
  capabilities: ThemeCapabilities;
  paletteKind: ThemePaletteKind;
  hasDedicatedCss: boolean;
  isDark: boolean;
  mechanism: ThemeMechanismMode;
  surfaceDepth: SurfaceDepthMode;
  tokens: ThemeRuntimeTokens;
  colorPalette: ThemeColorPalette;
  themeCssVars: Record<string, string>;
  componentPresets: ThemeComponentPresetsConfig;
  acousticPreset: ThemeAcousticPreset;
  footerAccents: ThemeFooterAccentSet;
  fourWordName: { vi: string; en: string };
  defaultGlass: { cardOpacity: number; blurIntensity: number };
  defaultWallpaperId: string;
  background: ThemeBackgroundSpec;
  cardSpec: ThemeCardSpec;
  visualMeta: ThemeVisualMeta;
  shellCornerPolicy: LockedShellCornerPolicy;
  shellCornerRadii: LockedShellCornerRadiusCss;
  effectiveCardEffect: CardEffectMode;
  domAttributes: Record<string, string>;
  runtimeCssVars: Record<string, string>;
}

function getDefaultActiveMode(): ActiveCardStyleMode {
  return migrateThemeId(DEFAULT_CARD_STYLE);
}

function mergeRuntimeTokens(
  base: ThemeRuntimeTokens,
  ...patches: Array<Partial<ThemeRuntimeTokens> | undefined>
): ThemeRuntimeTokens {
  let acc: ThemeRuntimeTokens = {
    appearance: base.appearance,
    colors: { ...base.colors },
    material: { ...base.material },
    shape: { ...base.shape },
    motion: { ...base.motion },
    typography: { ...base.typography },
  };
  for (const patch of patches) {
    if (!patch) continue;
    acc = {
      appearance: patch.appearance ?? acc.appearance,
      colors: { ...acc.colors, ...(patch.colors || {}) },
      material: { ...acc.material, ...(patch.material || {}) },
      shape: { ...acc.shape, ...(patch.shape || {}) },
      motion: { ...acc.motion, ...(patch.motion || {}) },
      typography: { ...acc.typography, ...(patch.typography || {}) },
    };
  }
  return acc;
}

/**
 * Converts a resolved `ThemeColorPalette` into the 48 standardized `--theme-*`
 * semantic CSS variables required across the entire website.
 */
export function buildThemeColorCssVars(palette: ThemeColorPalette): Record<string, string> {
  return {
    // Website Colors
    '--theme-page-bg': palette.background.pageBg,
    '--theme-page-bg-secondary': palette.background.pageBgSecondary,
    '--theme-page-bg-gradient': palette.background.pageBgGradient,
    '--theme-page-overlay': palette.background.pageOverlay,
    '--theme-ambient-color': palette.background.ambientColor,
    '--theme-wallpaper-overlay': palette.background.wallpaperOverlay,
    // Brand Colors
    '--theme-primary': palette.brand.primary,
    '--theme-primary-hover': palette.brand.primaryHover,
    '--theme-primary-active': palette.brand.primaryActive,
    '--theme-primary-soft': palette.brand.primarySoft,
    '--theme-primary-contrast': palette.brand.primaryContrast,
    '--theme-secondary': palette.brand.secondary,
    '--theme-secondary-hover': palette.brand.secondaryHover,
    '--theme-secondary-soft': palette.brand.secondarySoft,
    '--theme-secondary-contrast': palette.brand.secondaryContrast,
    '--theme-accent': palette.brand.accent,
    '--theme-accent-hover': palette.brand.accentHover,
    '--theme-accent-soft': palette.brand.accentSoft,
    '--theme-accent-contrast': palette.brand.accentContrast,
    // Surface Colors
    '--theme-surface': palette.surface.surface,
    '--theme-surface-secondary': palette.surface.surfaceSecondary,
    '--theme-surface-tertiary': palette.surface.surfaceTertiary,
    '--theme-surface-elevated': palette.surface.surfaceElevated,
    '--theme-surface-nested': palette.surface.surfaceNested,
    '--theme-surface-interactive': palette.surface.surfaceInteractive,
    // Typography Colors
    '--theme-text-primary': palette.text.textPrimary,
    '--theme-text-heading': palette.text.textHeading,
    '--theme-text-secondary': palette.text.textSecondary,
    '--theme-text-muted': palette.text.textMuted,
    '--theme-text-inverse': palette.text.textInverse,
    '--theme-text-link': palette.text.textLink,
    // Border Colors
    '--theme-border': palette.border.border,
    '--theme-border-subtle': palette.border.borderSubtle,
    '--theme-border-strong': palette.border.borderStrong,
    '--theme-border-focus': palette.border.borderFocus,
    '--theme-divider': palette.border.divider,
    // Interactive Colors
    '--theme-button-primary': palette.interactive.buttonPrimary,
    '--theme-button-primary-hover': palette.interactive.buttonPrimaryHover,
    '--theme-button-secondary': palette.interactive.buttonSecondary,
    '--theme-tab-active': palette.interactive.tabActive,
    '--theme-tab-hover': palette.interactive.tabHover,
    '--theme-link': palette.interactive.link,
    '--theme-selection': palette.interactive.selection,
    '--theme-focus-ring': palette.interactive.focusRing,
    // Status Colors
    '--theme-success': palette.status.success,
    '--theme-warning': palette.status.warning,
    '--theme-danger': palette.status.danger,
    '--theme-info': palette.status.info,
  };
}

export function buildRuntimeCssVarsFromTokens(
  tokens: ThemeRuntimeTokens,
  componentPresets?: ThemeComponentPresetsConfig,
  colorPalette?: ThemeColorPalette
): Record<string, string> {
  const vars: Record<string, string> = {
    // 1. Color Tokens
    '--color-primary': tokens.colors.primary,
    '--color-secondary': colorPalette?.brand.secondary || tokens.colors.accent,
    '--color-accent': colorPalette?.brand.accent || tokens.colors.accent,
    '--color-focus-ring': tokens.colors.focusRing,
    '--color-bg': tokens.colors.bg,
    '--color-bg-soft': tokens.colors.bgSoft,
    '--text-primary': tokens.colors.text,
    '--text-heading': tokens.colors.heading,
    '--text-secondary': tokens.colors.textSecondary,
    '--text-muted': tokens.colors.textMuted,
    '--text-link': tokens.colors.primary,
    // 2. Surface Tokens
    '--surface-primary-bg': tokens.colors.surface,
    '--surface-primary-border': tokens.colors.border,
    '--surface-primary-shadow': tokens.material.cardShadow,
    '--surface-secondary-bg': tokens.colors.surface,
    '--surface-secondary-border': tokens.colors.border,
    '--surface-secondary-shadow': tokens.material.cardShadow,
    '--surface-tertiary-bg': tokens.colors.surfaceSubcard,
    '--surface-tertiary-border': tokens.colors.borderSubcard,
    '--surface-tertiary-shadow': tokens.material.subcardShadow,
    '--surface-nested-bg': tokens.colors.surfaceSubcard,
    '--surface-interactive-bg': tokens.colors.surfaceSubcard,
    '--surface-interactive-hover': tokens.colors.surfaceHover,
    // 3. Material Tokens
    '--material-base': tokens.colors.surface,
    '--material-highlight': tokens.appearance === 'dark' ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.88)',
    '--material-shadow': tokens.material.cardShadow,
    '--material-texture': 'none',
    '--material-texture-opacity': tokens.material.surfaceKind === 'crafted' ? '1' : '0',
    '--material-reflection': tokens.appearance === 'dark' ? 'rgba(255, 255, 255, 0.10)' : 'rgba(255, 255, 255, 0.65)',
    '--material-border': tokens.colors.border,
    '--material-sheen': tokens.appearance === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.55)',
    // 4. Component Tokens
    '--bg-main': tokens.colors.surface,
    '--bg-header': tokens.colors.surfaceChrome,
    '--bg-footer': tokens.colors.surfaceChrome,
    '--bg-card': tokens.colors.surface,
    '--bg-card-hover': tokens.colors.surfaceHover,
    '--bg-subcard': tokens.colors.surfaceSubcard,
    '--bg-input': tokens.colors.surfaceSubcard,
    '--bg-popup': tokens.colors.surfaceChrome,
    '--bg-modal': tokens.colors.surface,
    '--bg-button-primary': tokens.colors.buttonGradient,
    '--text-button-primary': tokens.colors.buttonText,
    '--border-color': tokens.colors.border,
    '--border-card': tokens.colors.border,
    '--border-subcard': tokens.colors.borderSubcard,
    '--border-input': tokens.colors.borderSubcard,
    '--border-popup': tokens.colors.border,
    // 5. Shell & Unified Surface Parity Tokens
    '--shell-surface-bg': tokens.colors.surface,
    '--shell-surface-border': tokens.colors.border,
    '--shell-surface-border-width': '1px',
    '--shell-surface-shadow': tokens.material.cardShadow,
    '--shell-surface-shadow-hover': tokens.material.cardShadow,
    '--shell-surface-radius': `${tokens.shape.radiusDefault}px`,
    '--shell-surface-transition': tokens.motion.transitionDuration,
    '--unified-surface-bg': tokens.colors.surface,
    '--unified-surface-border': tokens.colors.border,
    '--unified-surface-border-width': '1px',
    '--unified-surface-shadow': tokens.material.cardShadow,
    '--unified-surface-hover-shadow': tokens.material.cardShadow,
    '--unified-surface-radius': `${tokens.shape.radiusDefault}px`,
    '--unified-surface-blur': tokens.material.blur,
    '--unified-surface-saturate': tokens.material.surfaceKind === 'glass' ? '145%' : '100%',
    '--unified-surface-backdrop':
      tokens.material.surfaceKind === 'glass'
        ? `blur(${tokens.material.blur}) saturate(145%)`
        : 'none',
    '--unified-surface-transition': tokens.motion.transitionDuration,
    '--shadow-header': tokens.material.cardShadow,
    '--shadow-main-card': tokens.material.cardShadow,
    '--shadow-footer': tokens.material.cardShadow,
    '--bg-blur': tokens.material.blur,
    '--glass-blur': tokens.material.blur,
  };

  if (componentPresets) {
    // 6. Dedicated Component Presets: Buttons, Weather Card, Circle Stage
    vars['--btn-primary-bg'] = componentPresets.buttons.primaryBg;
    vars['--btn-primary-text'] = componentPresets.buttons.primaryText;
    vars['--btn-primary-border'] = componentPresets.buttons.primaryBorder;
    vars['--btn-primary-shadow'] = componentPresets.buttons.primaryShadow;
    vars['--btn-secondary-bg'] = componentPresets.buttons.secondaryBg;
    vars['--btn-secondary-text'] = componentPresets.buttons.secondaryText;
    vars['--btn-secondary-border'] = componentPresets.buttons.secondaryBorder;
    vars['--btn-secondary-shadow'] = componentPresets.buttons.secondaryShadow;
    vars['--weather-card-bg'] = componentPresets.weatherCard.cardBg;
    vars['--weather-card-border'] = componentPresets.weatherCard.cardBorder;
    vars['--weather-card-shadow'] = componentPresets.weatherCard.cardShadow;
    vars['--weather-card-divider'] = componentPresets.weatherCard.dividerColor;
    vars['--circle-stage-card-bg'] = componentPresets.circleStage.floatingCardBg;
    vars['--circle-stage-card-border'] = componentPresets.circleStage.floatingCardBorder;
    vars['--circle-stage-card-shadow'] = componentPresets.circleStage.floatingCardShadow;
    vars['--circle-stage-card-blur'] = componentPresets.circleStage.floatingCardBlur;
    vars['--circle-stage-ring-border'] = componentPresets.circleStage.circleRingBorder;
    vars['--circle-stage-ring-shadow'] = componentPresets.circleStage.circleRingShadow;
  }

  if (colorPalette) {
    Object.assign(vars, buildThemeColorCssVars(colorPalette));
  }

  return vars;
}

export function resolveThemeMode(raw: string | null | undefined): ActiveCardStyleMode {
  return migrateThemeId(raw);
}

/**
 * 6-layer hierarchical theme resolution:
 * 1. System Defaults -> 2. Family Defaults -> 3. Theme Preset -> 4. Light/Dark Scheme
 * -> 5. User Customizations -> 6. Runtime Overrides
 */
export function resolveThemeConfig(input: ThemeResolutionInput = {}): ResolvedThemeResult {
  const defaultMode = getDefaultActiveMode();
  let id = migrateThemeId(input.themeId ?? defaultMode);

  // Layer 4: Scheme override (only switches counterpart when colorSchemeMode === 'system' and prefersDark is explicitly given)
  if (input.colorSchemeMode === 'system' && typeof input.prefersDark === 'boolean') {
    id = resolveCounterpart(id, input.prefersDark);
  }

  // Layer 3: Preset lookup with guaranteed fallback to DEFAULT_CARD_STYLE
  const entry = ACTIVE_THEME_REGISTRY[id] || ACTIVE_THEME_REGISTRY[defaultMode];
  const familyDef = THEME_FAMILY_DEFINITIONS.find((f) => f.id === entry.config.familyId);

  // Layer 2: Family & Effect defaults
  const effectId: ThemeEffectId = entry.effectId || familyDef?.defaultEffectId || 'cowhide-leather';
  const effect = getThemeEffectDefinition(effectId);
  const capabilities: ThemeCapabilities = {
    ...effect.capabilities,
    ...(entry.capabilities || {}),
  };
  const isDark = Boolean(entry.config.isDark);
  const mechanism: ThemeMechanismMode = entry.config.mechanism || (isDark ? 'dark' : 'light');
  const surfaceDepth: SurfaceDepthMode = entry.nativeSurfaceDepth || effect.nativeSurfaceDepth;
  const paletteKind: ThemePaletteKind = entry.paletteKind || effect.paletteKind;
  const hasDedicatedCss = entry.hasDedicatedCss !== false;

  // Layer 1 + 2 + 3 + 6: Tokens resolution
  const baselineTokens = buildBaselineRuntimeTokens(
    effectId,
    isDark,
    entry.cardSpec.primaryColorHex || entry.config.color,
    entry.cardSpec.surfaceColorHex || (isDark ? '#1A263E' : '#FFFFFF')
  );
  const tokens = mergeRuntimeTokens(
    baselineTokens,
    entry.runtimeTokens,
    input.runtimeTokenOverrides
  );

  // Full Color Identity Palette resolution (48 semantic color tokens)
  const baselineColorPalette = buildThemeColorPalette(effectId, isDark, mechanism, {
    primaryHex: tokens.colors.primary || entry.cardSpec.primaryColorHex || entry.config.color,
    surfaceHex: tokens.colors.surface || entry.cardSpec.surfaceColorHex,
    fallbackGradient: entry.background.fallbackGradient,
    overlayBg: entry.background.overlayBg,
  });
  const entryMergedPalette = mergeThemeColorPalette(baselineColorPalette, entry.colorPalette);
  const runtimeColorPatch: ThemeColorPalettePatch | undefined = input.runtimeTokenOverrides?.colors
    ? {
        background: {
          ...(input.runtimeTokenOverrides.colors.bg
            ? { pageBg: input.runtimeTokenOverrides.colors.bg }
            : {}),
          ...(input.runtimeTokenOverrides.colors.bgSoft
            ? { pageBgSecondary: input.runtimeTokenOverrides.colors.bgSoft }
            : {}),
        },
        brand: {
          ...(input.runtimeTokenOverrides.colors.primary
            ? { primary: input.runtimeTokenOverrides.colors.primary }
            : {}),
          ...(input.runtimeTokenOverrides.colors.accent
            ? { accent: input.runtimeTokenOverrides.colors.accent }
            : {}),
          ...(input.runtimeTokenOverrides.colors.buttonText
            ? { primaryContrast: input.runtimeTokenOverrides.colors.buttonText }
            : {}),
        },
        surface: {
          ...(input.runtimeTokenOverrides.colors.surface
            ? { surface: input.runtimeTokenOverrides.colors.surface }
            : {}),
          ...(input.runtimeTokenOverrides.colors.surfaceSubcard
            ? {
                surfaceSecondary: input.runtimeTokenOverrides.colors.surfaceSubcard,
                surfaceNested: input.runtimeTokenOverrides.colors.surfaceSubcard,
              }
            : {}),
          ...(input.runtimeTokenOverrides.colors.surfaceHover
            ? { surfaceInteractive: input.runtimeTokenOverrides.colors.surfaceHover }
            : {}),
          ...(input.runtimeTokenOverrides.colors.surfaceChrome
            ? { surfaceElevated: input.runtimeTokenOverrides.colors.surfaceChrome }
            : {}),
        },
        text: {
          ...(input.runtimeTokenOverrides.colors.text
            ? { textPrimary: input.runtimeTokenOverrides.colors.text }
            : {}),
          ...(input.runtimeTokenOverrides.colors.heading
            ? { textHeading: input.runtimeTokenOverrides.colors.heading }
            : {}),
          ...(input.runtimeTokenOverrides.colors.textSecondary
            ? { textSecondary: input.runtimeTokenOverrides.colors.textSecondary }
            : {}),
          ...(input.runtimeTokenOverrides.colors.textMuted
            ? { textMuted: input.runtimeTokenOverrides.colors.textMuted }
            : {}),
          ...(input.runtimeTokenOverrides.colors.primary
            ? { textLink: input.runtimeTokenOverrides.colors.primary }
            : {}),
        },
        border: {
          ...(input.runtimeTokenOverrides.colors.border
            ? { border: input.runtimeTokenOverrides.colors.border }
            : {}),
          ...(input.runtimeTokenOverrides.colors.borderSubcard
            ? { borderSubtle: input.runtimeTokenOverrides.colors.borderSubcard }
            : {}),
          ...(input.runtimeTokenOverrides.colors.focusRing
            ? { borderFocus: input.runtimeTokenOverrides.colors.focusRing }
            : {}),
        },
        interactive: {
          ...(input.runtimeTokenOverrides.colors.buttonGradient
            ? { buttonPrimary: input.runtimeTokenOverrides.colors.buttonGradient }
            : {}),
          ...(input.runtimeTokenOverrides.colors.primary
            ? {
                tabActive: input.runtimeTokenOverrides.colors.primary,
                link: input.runtimeTokenOverrides.colors.primary,
              }
            : {}),
          ...(input.runtimeTokenOverrides.colors.focusRing
            ? { focusRing: input.runtimeTokenOverrides.colors.focusRing }
            : {}),
        },
      }
    : undefined;
  const colorPalette = mergeThemeColorPalette(
    mergeThemeColorPalette(entryMergedPalette, runtimeColorPatch),
    input.colorPaletteOverrides
  );
  const themeCssVars = buildThemeColorCssVars(colorPalette);

  // Dedicated Component Presets (Buttons, Weather Card, Circle Stage Objects)
  const baselineComponentPresets = buildThemeComponentPresets(
    effectId,
    isDark,
    mechanism,
    tokens
  );
  const componentPresets = mergeThemeComponentPresets(
    baselineComponentPresets,
    entry.componentPresets
  );

  // Layer 5: Customizations & Locked Shell Corner Policy
  const radius =
    typeof input.cornerRadiusOverride === 'number' && Number.isFinite(input.cornerRadiusOverride)
      ? Math.min(28, Math.max(0, Math.round(input.cornerRadiusOverride)))
      : DEFAULT_CORNER_RADIUS;
  const shellCornerPolicy = getThemeLockedShellCornerPolicy(entry.id);
  const shellCornerRadii = getLockedShellCornerRadiusCss(`${radius}px`);

  const requestedEffect = input.cardEffectOverride ?? DEFAULT_CARD_EFFECT;
  const effectiveCardEffect: CardEffectMode =
    requestedEffect === 'default'
      ? entry.cardSpec.defaultCardEffect || effect.defaultCardEffect || 'float'
      : requestedEffect;

  const waveMotion: WaveMotionMode = input.waveMotionOverride ?? DEFAULT_WAVE_MOTION;
  const schemeMode: ColorSchemeMode = input.colorSchemeMode ?? (isDark ? 'dark' : 'light');

  const acousticPreset = getThemeAcousticPreset(
    effectId,
    isDark,
    mechanism === 'color' && entry.config.familyId === 'flat-soft-ui'
  );
  const footerAccents = getThemeFooterAccents(effectId, isDark, paletteKind);

  const domAttributes: Record<string, string> = {
    'data-theme-id': entry.id,
    'data-theme-appearance': mechanism,
    'data-theme': entry.id,
    'data-card-style': entry.id,
    'data-theme-mode': isDark ? 'dark' : 'light',
    'data-theme-mechanism': mechanism,
    'data-theme-effect': effectId,
    'data-surface-depth': surfaceDepth,
    'data-surface-kind': effect.surfaceKind,
    'data-color-scheme-mode': schemeMode,
    'data-card-effect': requestedEffect,
    'data-effective-card-effect': effectiveCardEffect,
    'data-wave-motion': waveMotion,
    'data-shell-corners-locked': 'true',
  };

  // Only emit runtime CSS vars when a theme does not have dedicated static CSS (e.g., dynamically registered themes)
  // OR when explicit runtimeTokenOverrides were passed.
  const runtimeCssVars =
    !hasDedicatedCss || Boolean(input.runtimeTokenOverrides)
      ? buildRuntimeCssVarsFromTokens(tokens, componentPresets, colorPalette)
      : {};

  return {
    id: entry.id,
    entry,
    config: entry.config,
    familyId: entry.config.familyId,
    effectId,
    effect,
    capabilities,
    paletteKind,
    hasDedicatedCss,
    isDark,
    mechanism,
    surfaceDepth,
    tokens,
    colorPalette,
    themeCssVars,
    componentPresets,
    acousticPreset,
    footerAccents,
    fourWordName: entry.fourWordName,
    defaultGlass: entry.defaultGlass,
    defaultWallpaperId: entry.defaultWallpaperId,
    background: entry.background,
    cardSpec: entry.cardSpec,
    visualMeta: entry.visualMeta,
    shellCornerPolicy,
    shellCornerRadii,
    effectiveCardEffect,
    domAttributes,
    runtimeCssVars,
  };
}

export function resolveTheme(raw: string | null | undefined): ResolvedThemeResult {
  return resolveThemeConfig({ themeId: raw });
}

export function resolveThemeCardConfig(
  styleId: CardStyleMode | string | null | undefined
): CardStyleConfig {
  return resolveTheme(styleId).config;
}

export function resolveCounterpart(
  styleId: CardStyleMode | string | null | undefined,
  targetDark?: boolean
): ActiveCardStyleMode {
  const defaultMode = getDefaultActiveMode();
  const id = migrateThemeId(styleId);
  const entry = ACTIVE_THEME_REGISTRY[id] || ACTIVE_THEME_REGISTRY[defaultMode];
  const config = entry.config;
  const group = CARD_STYLE_GROUPS.find((g) => g.id === config.familyId);

  if (typeof targetDark === 'boolean') {
    if (config.isDark === targetDark) return entry.id;
    const counterpartEntry = ACTIVE_THEME_REGISTRY[config.counterpartMode];
    if (counterpartEntry && counterpartEntry.config.isDark === targetDark) {
      return counterpartEntry.id;
    }
    if (group) {
      if (targetDark && group.darkMode) return resolveThemeMode(group.darkMode);
      if (!targetDark && group.lightMode) return resolveThemeMode(group.lightMode);
    }
    return config.counterpartMode || entry.id;
  }

  return config.counterpartMode || entry.id;
}

export function resolveThemeForMechanism(
  styleId: CardStyleMode | string | null | undefined,
  mechanism: ThemeMechanismMode
): ActiveCardStyleMode {
  const defaultMode = getDefaultActiveMode();
  const resolved = resolveTheme(styleId);
  const currentGroup = CARD_STYLE_GROUPS.find((g) => g.id === resolved.config.familyId);

  const pickFromGroup = (group: ThemeFamilyGroupMeta | undefined): ActiveCardStyleMode | undefined => {
    if (!group) return undefined;
    if (mechanism === 'light' && group.lightMode) return resolveThemeMode(group.lightMode);
    if (mechanism === 'dark' && group.darkMode) return resolveThemeMode(group.darkMode);
    if (mechanism === 'color' && group.colorMode) return resolveThemeMode(group.colorMode);
    return undefined;
  };

  const sameFamilyMatch = pickFromGroup(currentGroup);
  if (sameFamilyMatch) return sameFamilyMatch;

  const fallbackGroup = CARD_STYLE_GROUPS.find((g) => Boolean(pickFromGroup(g)));
  return pickFromGroup(fallbackGroup) || defaultMode;
}

export function resolveThemeFallbackBackground(
  styleId: CardStyleMode | string | null | undefined,
  isDark: boolean
): string {
  const resolved = resolveTheme(styleId);
  const mode = resolved.config.isDark === isDark ? resolved.id : resolveCounterpart(resolved.id, isDark);
  return resolveTheme(mode).background.fallbackGradient;
}

export function resolveThemeFamilyId(rawFamily: string | null | undefined): ActiveThemeFamilyId | null {
  if (!rawFamily || typeof rawFamily !== 'string') return null;
  const normalized = rawFamily.trim().toLowerCase();
  if (normalized === 'glassmorphism' || normalized === 'iridescent-liquid-glass') {
    return 'cowhide-leather';
  }
  if (normalized === 'frost-ice-neu') {
    return 'cowhide-leather';
  }
  const match = THEME_FAMILY_DEFINITIONS.find((f) => f.id === normalized);
  return match ? match.id : null;
}

export function resolveFamilySwatches(familyId: string): string[] {
  if (familyId === 'neumorphism-beyond') {
    return [...LETTER_14_LIGHT_HEXES];
  }
  const activeId = resolveThemeFamilyId(familyId);
  if (!activeId) return [];
  const def = THEME_FAMILY_DEFINITIONS.find((f) => f.id === activeId);
  return def ? [...def.swatches] : [];
}
