import type {
  BuiltInMaterialId,
  MaterialAppearance,
  MaterialCssVarMap,
  MaterialId,
  ResolvedMaterialResult,
} from './material.types.ts';
import { DEFAULT_MATERIAL_ID, MATERIAL_SURFACE_ROLES } from './materialTokens.ts';
import { getMaterialPreset } from './materialRegistry.ts';
import { assertNoBrandTokenMutation, sanitizeMaterialId } from './materialValidation.ts';
import { migrateThemeId } from './themeMigration.ts';

/**
 * Maps legacy theme IDs, deleted theme aliases, and legacy family IDs
 * into canonical UMS Material IDs during controlled non-destructive migration.
 */
const LEGACY_THEME_TO_MATERIAL_MAP: Record<string, BuiltInMaterialId> = {
  // Liquid Glass family & legacy aliases
  'liquid-glass': 'liquid-glass',
  'dark-liquid-glass': 'liquid-glass',
  'deep-ocean': 'liquid-glass',
  'light-deep-ocean': 'liquid-glass',
  'soft-elevated-ui': 'liquid-glass',
  'dark-soft-elevated-ui': 'liquid-glass',
  glassmorphism: 'liquid-glass',
  'light-glassmorphism': 'liquid-glass',
  'iridescent-liquid-glass': 'liquid-glass',
  'dark-iridescent-liquid-glass': 'liquid-glass',
  'rainbow-glass': 'liquid-glass',

  // Mica Fluent family
  'mica-fluent': 'mica-fluent',
  'dark-mica-fluent': 'mica-fluent',

  // Porcelain Ceramic family
  'porcelain-ceramic': 'porcelain-ceramic',
  'porcelain-ceramic-light': 'porcelain-ceramic',
  'porcelain-ceramic-dark': 'porcelain-ceramic',

  // Cowhide Leather family
  'cowhide-leather': 'cowhide-leather',
  'light-cowhide-leather': 'cowhide-leather',
  'da-bo': 'cowhide-leather',
  'da-thuoc': 'cowhide-leather',

  // Walnut Wood family
  'walnut-wood': 'walnut-wood',
  'light-walnut-wood': 'walnut-wood',

  // Brushed Metal family
  'brushed-metal': 'brushed-metal',
  'brushed-metal-light': 'brushed-metal',
  'brushed-metal-dark': 'brushed-metal',

  // Velvet Fabric family
  'velvet-fabric': 'velvet-fabric',
  'velvet-fabric-light': 'velvet-fabric',
  'velvet-fabric-dark': 'velvet-fabric',

  // Marble Stone family
  'marble-stone': 'marble-stone',
  'marble-stone-light': 'marble-stone',
  'marble-stone-dark': 'marble-stone',

  // Mirror Reflective
  'mirror-reflective': 'mirror-reflective',
  mirror: 'mirror-reflective',
  chrome: 'mirror-reflective',

  // Soft Touch / Matte / Flat / Neumorphism families
  'soft-touch': 'soft-touch',
  'flat-soft-ui': 'soft-touch',
  'dark-flat-soft-ui': 'soft-touch',
  'color-flat-soft-ui': 'soft-touch',
  'neumorphism-soft-ui': 'soft-touch',
  'dark-neumorphism-soft-ui': 'soft-touch',
  'frost-ice-neu': 'soft-touch',
};

export function mapLegacyThemeToMaterialId(legacyId: string | null | undefined): MaterialId {
  if (!legacyId || typeof legacyId !== 'string') {
    return DEFAULT_MATERIAL_ID;
  }
  const normalized = legacyId.trim().toLowerCase();
  if (!normalized) return DEFAULT_MATERIAL_ID;

  // Direct Material ID match (including dynamically registered custom materials)
  if (getMaterialPreset(normalized)) {
    return normalized as MaterialId;
  }

  // Direct legacy mapping match
  if (LEGACY_THEME_TO_MATERIAL_MAP[normalized]) {
    return LEGACY_THEME_TO_MATERIAL_MAP[normalized];
  }

  // Resolve through existing themeMigration pipeline first (handles all historical aliases)
  const migratedTheme = migrateThemeId(normalized);
  if (LEGACY_THEME_TO_MATERIAL_MAP[migratedTheme]) {
    return LEGACY_THEME_TO_MATERIAL_MAP[migratedTheme];
  }

  return DEFAULT_MATERIAL_ID;
}

export function resolveMaterial(
  id: string | null | undefined,
  appearance: MaterialAppearance = 'light'
): ResolvedMaterialResult {
  const validId = sanitizeMaterialId(id, DEFAULT_MATERIAL_ID);
  const preset = getMaterialPreset(validId) || getMaterialPreset(DEFAULT_MATERIAL_ID)!;
  const resolvedAppearance: MaterialAppearance = appearance === 'dark' ? 'dark' : 'light';
  const tokens = resolvedAppearance === 'dark' ? preset.dark : preset.light;

  return {
    id: preset.id,
    appearance: resolvedAppearance,
    preset,
    tokens,
    isTranslucent: preset.isTranslucent,
    supportsBlur: tokens.supportsBlur,
  };
}

function buildBackdropValue(blur: string, saturation: string, supportsBlur: boolean): string {
  if (!supportsBlur || blur === '0px' || blur === '0') {
    return 'none';
  }
  return `blur(${blur}) saturate(${saturation})`;
}

/**
 * Generates the complete set of Material & Surface CSS variables for a resolved
 * (MaterialId × Appearance) pair.
 *
 * STRICT INVARIANT: Never emits brand colors (--color-primary/secondary/accent),
 * typography (--font-*), layout dimensions, corner radii (--radius-*), or wallpaper
 * variables (--theme-bg-image). Verified at build/test time via assertNoBrandTokenMutation.
 */
export function buildMaterialCssVars(
  resolved: ResolvedMaterialResult,
  options?: { textureImageUrl?: string }
): MaterialCssVarMap {
  const { tokens, supportsBlur } = resolved;
  const { surfaces, lighting, reflection, shadow, texture, interaction } = tokens;

  const shellBackdrop = buildBackdropValue(surfaces.main.blur, surfaces.main.saturation, supportsBlur);
  const cardBackdrop = buildBackdropValue(surfaces.section.blur, surfaces.section.saturation, supportsBlur);
  const subcardBackdrop = buildBackdropValue(surfaces.subcard.blur, surfaces.subcard.saturation, supportsBlur);
  const floatingBackdrop = buildBackdropValue(surfaces.modal.blur, surfaces.modal.saturation, supportsBlur);

  const safeTextureUrl =
    options?.textureImageUrl && options.textureImageUrl.trim().length > 0
      ? `url("${options.textureImageUrl.trim().replace(/"/g, '\\"')}")`
      : 'none';

  const vars: MaterialCssVarMap = {
    // Core UMS Material Identity & Physics Tokens
    '--ums-base-color': tokens.baseColor,
    '--ums-tint-color': tokens.tintColor,
    '--ums-overlay-color': tokens.overlayColor,
    '--ums-border-color': tokens.borderColor,
    '--ums-edge-detail-color': tokens.edgeDetailColor,
    '--ums-surface-opacity': String(tokens.surfaceOpacity),
    '--ums-blur-default': supportsBlur ? tokens.defaultBlur : '0px',
    '--ums-saturation-default': supportsBlur ? tokens.defaultSaturation : '100%',

    // Lighting, Reflection & Sheen Tokens
    '--ums-ambient-light': lighting.ambientGradient,
    '--ums-rim-highlight': lighting.rimHighlight,
    '--ums-inner-depth': lighting.innerDepth,
    '--ums-sheen-gradient': reflection.sheenGradient,
    '--ums-inset-reflection': reflection.insetReflection,
    '--ums-sheen-opacity': String(reflection.sheenOpacity),

    // Texture Layer Tokens (applied strictly to surface pseudo-layers, never media/photos)
    '--ums-texture-pattern': texture.cssPattern,
    '--ums-texture-image': safeTextureUrl,
    '--ums-texture-size': texture.size,
    '--ums-texture-position': texture.position,
    '--ums-texture-repeat': texture.repeat,
    '--ums-texture-blend-mode': texture.blendMode,
    '--ums-texture-opacity': String(texture.opacity),

    // Material-Specific Hover & Interaction Tokens
    '--ums-hover-border': interaction.hoverBorderColor,
    '--ums-hover-overlay': interaction.hoverSurfaceOverlay,
    '--ums-active-inset': interaction.activeInsetShadow,
    '--ums-hover-sheen-opacity': String(interaction.hoverSheenOpacity),

    // Legacy Material Semantic Bridges (keep existing rules synchronized)
    '--material-base': tokens.baseColor,
    '--material-highlight': lighting.rimHighlight,
    '--material-shadow': shadow.card,
    '--material-texture': surfaces.main.background,
    '--material-texture-opacity': String(texture.opacity),
    '--material-reflection': reflection.insetReflection,
    '--material-border': tokens.borderColor,
    '--material-sheen': reflection.sheenGradient,

    // Shell Parity Tokens (Header === Main Card === Footer)
    '--shell-surface-bg': surfaces.main.background,
    '--shell-surface-border': surfaces.main.borderColor,
    '--shell-surface-shadow': shadow.shell,
    '--shell-surface-shadow-hover': shadow.shell,
    '--unified-surface-bg': surfaces.main.background,
    '--unified-surface-border': surfaces.main.borderColor,
    '--unified-surface-shadow': shadow.shell,
    '--unified-surface-backdrop': shellBackdrop,

    // 4-Tier Surface Hierarchy Tokens consumed across cards.css & layers.css
    '--surface-primary-bg': surfaces.main.background,
    '--surface-primary-border': surfaces.main.borderColor,
    '--surface-primary-shadow': shadow.shell,
    '--surface-primary-shadow-hover': shadow.shell,
    '--surface-primary-blur': supportsBlur ? surfaces.main.blur : '0px',
    '--surface-primary-saturate': supportsBlur ? surfaces.main.saturation : '100%',
    '--surface-primary-backdrop': shellBackdrop,
    '--surface-header-shadow': shadow.shell,
    '--surface-footer-shadow': shadow.shell,

    '--surface-secondary-bg': surfaces.section.background,
    '--surface-secondary-border': surfaces.section.borderColor,
    '--surface-secondary-shadow': shadow.card,
    '--surface-secondary-blur': supportsBlur ? surfaces.section.blur : '0px',
    '--surface-secondary-saturate': supportsBlur ? surfaces.section.saturation : '100%',
    '--surface-card-glass': surfaces.section.background,

    '--surface-tertiary-bg': surfaces.subcard.background,
    '--surface-tertiary-border': surfaces.subcard.borderColor,
    '--surface-tertiary-shadow': shadow.subcard,
    '--surface-tertiary-blur': supportsBlur ? surfaces.subcard.blur : '0px',
    '--surface-tertiary-saturate': supportsBlur ? surfaces.subcard.saturation : '100%',

    '--surface-nested-bg': surfaces.mini.background,
    '--surface-nested-border': surfaces.mini.borderColor,
    '--surface-nested-shadow': shadow.subcard,
    '--surface-nested-blur': supportsBlur ? surfaces.mini.blur : '0px',
    '--surface-nested-saturate': supportsBlur ? surfaces.mini.saturation : '100%',

    '--surface-interactive-bg': surfaces.navigation.background,
    '--surface-interactive-hover': surfaces.button.background,
    '--surface-interactive-border': surfaces.navigation.borderColor,
    '--surface-interactive-blur': supportsBlur ? surfaces.navigation.blur : '0px',

    // Semantic Component Surface Tokens (non-brand surface only)
    '--bg-main': surfaces.main.background,
    '--bg-header': surfaces.header.background,
    '--bg-footer': surfaces.header.background,
    '--bg-card': surfaces.section.background,
    '--bg-card-hover': surfaces.section.background,
    '--bg-subcard': surfaces.subcard.background,
    '--bg-subcard-hover': surfaces.subcard.background,
    '--bg-nested-card': surfaces.mini.background,
    '--bg-nav-pill': surfaces.navigation.background,
    '--bg-button-secondary': surfaces.button.background,
    '--bg-input': surfaces.input.background,
    '--bg-modal': surfaces.modal.background,
    '--bg-popup': surfaces.popup.background,
    '--bg-dropdown': surfaces.popup.background,
    '--bg-tooltip': surfaces.tooltip.background,
    '--glass-main-bg': surfaces.main.background,
    '--glass-background': surfaces.main.background,
    '--glass-border': surfaces.main.borderColor,
    '--glass-shadow': shadow.shell,
    '--glass-card-border': surfaces.section.borderColor,
    '--lg-clear-backdrop': shellBackdrop,

    // Border & Shadow Semantic Bridges
    '--border-color': surfaces.main.borderColor,
    '--border-card': surfaces.section.borderColor,
    '--border-subcard': surfaces.subcard.borderColor,
    '--border-input': surfaces.input.borderColor,
    '--border-popup': surfaces.popup.borderColor,
    '--border-modal': surfaces.modal.borderColor,

    '--shadow-header': shadow.shell,
    '--shadow-main-card': shadow.shell,
    '--shadow-footer': shadow.shell,
    '--shadow-card': shadow.card,
    '--shadow-card-hover': shadow.cardHover,
    '--shadow-card-glass': shadow.card,
    '--shadow-subcard': shadow.subcard,
    '--shadow-subcard-hover': shadow.subcardHover,
    '--shadow-popup': shadow.floating,
    '--shadow-floating': shadow.floating,
    '--elevation-primary-surface': shadow.shell,

    // Blur & Backdrop Semantic Bridges
    '--bg-blur': supportsBlur ? surfaces.section.blur : '0px',
    '--glass-blur': supportsBlur ? surfaces.main.blur : '0px',
    '--blur-subcard': supportsBlur ? surfaces.subcard.blur : '0px',
    '--blur-nav-pill': supportsBlur ? surfaces.navigation.blur : '0px',
    '--blur-modal': supportsBlur ? surfaces.modal.blur : '0px',
    '--theme-effective-blur': supportsBlur ? tokens.defaultBlur : '0px',

    // Component Matrix Bridges (--tc-* without overriding brand CTA or text)
    '--tc-backdrop': subcardBackdrop,
    '--tc-card-backdrop': cardBackdrop,
    '--tc-capsule-bg': surfaces.navigation.background,
    '--tc-capsule-border': surfaces.navigation.borderColor,
    '--tc-capsule-shadow': shadow.subcard,
    '--tc-btn-bg': surfaces.button.background,
    '--tc-btn-hover-bg': surfaces.button.background,
    '--tc-btn-border': surfaces.button.borderColor,
    '--tc-btn-hover-border': interaction.hoverBorderColor,
    '--tc-btn-shadow': shadow.subcard,
    '--tc-btn-hover-shadow': shadow.card,
    '--tc-card-bg': surfaces.section.background,
    '--tc-card-border': surfaces.section.borderColor,
    '--tc-card-shadow': shadow.card,
    '--tc-card-hover-shadow': shadow.cardHover,
    '--tc-modal-bg': surfaces.modal.background,
    '--tc-modal-border': surfaces.modal.borderColor,
    '--tc-modal-shadow': shadow.floating,
    '--tc-input-bg': surfaces.input.background,
    '--tc-input-border': surfaces.input.borderColor,
    '--tc-floating-backdrop': floatingBackdrop,
  };

  // Emit dedicated per-role tokens for all 12 Surface Hierarchy Roles
  for (const role of MATERIAL_SURFACE_ROLES) {
    const r = surfaces[role];
    const roleBackdrop = buildBackdropValue(r.blur, r.saturation, supportsBlur);
    vars[`--ums-${role}-bg`] = r.background;
    vars[`--ums-${role}-tint`] = r.tint;
    vars[`--ums-${role}-border`] = r.borderColor;
    vars[`--ums-${role}-shadow`] = r.shadow;
    if (r.hoverShadow) {
      vars[`--ums-${role}-shadow-hover`] = r.hoverShadow;
    }
    vars[`--ums-${role}-blur`] = supportsBlur ? r.blur : '0px';
    vars[`--ums-${role}-backdrop`] = roleBackdrop;
    vars[`--ums-${role}-tex-opacity`] = String(r.textureOpacity);
    vars[`--ums-${role}-highlight`] = r.highlight;
  }

  assertNoBrandTokenMutation(vars);
  return vars;
}
