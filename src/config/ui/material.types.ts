/**
 * Universal Material System (UMS) — Core Type Definitions
 *
 * Principle: FIXED DESIGN SYSTEM + DYNAMIC MATERIAL ENGINE
 * Material presets control ONLY surface material physics (texture, surface background,
 * tint, overlay, opacity, blur, saturation, reflection, highlight, sheen, shadow,
 * border treatment, lighting, depth, and material-specific hover appearance).
 *
 * Material presets NEVER control brand colors, typography, layout, card dimensions,
 * border radii, or page content.
 */

export type BuiltInMaterialId =
  | 'dong-son-bronze'
  | 'cowhide-leather'
  | 'mica-fluent'
  | 'bento'
  | 'soft-plastic'
  | 'mirror';

/**
 * Extensible Material identifier.
 * Built-in materials are strongly typed while allowing future additions
 * (e.g. 'carbon-fiber', 'satin-silk', 'granite-stone', 'pearl-nacre', 'chrome-polish')
 * via registerMaterialPreset() without modifying core engine modules.
 */
export type MaterialId = BuiltInMaterialId | (string & {});

/**
 * Independent Light/Dark appearance dimension.
 * Material ID and Appearance are strictly orthogonal:
 *   Runtime = MaterialId × MaterialAppearance
 */
export type MaterialAppearance = 'light' | 'dark';

/**
 * 12 Surface Hierarchy Roles managed by every Material Preset.
 * Each role carries distinct depth, texture opacity, highlight, border, and shadow
 * while preserving unmistakable identity of the active Material.
 */
export type MaterialSurfaceRole =
  | 'page'
  | 'header'
  | 'main'
  | 'section'
  | 'subcard'
  | 'mini'
  | 'navigation'
  | 'button'
  | 'input'
  | 'modal'
  | 'popup'
  | 'tooltip';

export type MaterialCategory = 'optical' | 'ceramic-stone' | 'organic' | 'metallic' | 'textile' | 'matte';

export type MaterialMediaAssetKey =
  | 'dong-son-bronze-light'
  | 'dong-son-bronze-dark'
  | 'liquid-glass-light'
  | 'liquid-glass-dark'
  | 'mica-fluent'
  | 'mica-fluent-dark'
  | 'porcelain-ceramic-macro'
  | 'porcelain-ceramic-bg'
  | 'porcelain-ceramic-preview'
  | 'cowhide-leather'
  | 'cowhide-leather-dark'
  | 'cowhide-leather-dark-macro'
  | 'walnut-wood-macro'
  | 'walnut-wood-bg'
  | 'brushed-metal-light'
  | 'brushed-metal-dark'
  | 'brushed-metal-preview'
  | 'velvet-fabric-light'
  | 'velvet-fabric-dark'
  | 'velvet-fabric-preview'
  | 'marble-stone'
  | 'soft-touch-light'
  | 'soft-touch-dark'
  | 'bento-light'
  | 'bento-dark'
  | 'soft-plastic-light'
  | 'soft-plastic-dark'
  | 'mirror-light'
  | 'mirror-dark';

export interface MaterialSurfaceRoleTokens {
  /** Surface background color or multi-layered CSS gradient */
  background: string;
  /** Material tint overlay blended over surface */
  tint: string;
  /** Border color (border-width remains controlled cleanly without altering box size) */
  borderColor: string;
  /** Outer + inner shadow stack defining elevation and material depth */
  shadow: string;
  /** Hover/interactive shadow stack (optional for static surfaces) */
  hoverShadow?: string;
  /** Surface backdrop blur (e.g. '20px' for optical glass, '0px' for opaque crafted surfaces) */
  blur: string;
  /** Surface backdrop saturation (e.g. '165%' for glass, '100%' for opaque) */
  saturation: string;
  /** Texture intensity multiplier for this surface tier (0..1) */
  textureOpacity: number;
  /** Highlight / specular rim inset shadow */
  highlight: string;
}

export type MaterialSurfaceLayerMap = Record<MaterialSurfaceRole, MaterialSurfaceRoleTokens>;

export interface MaterialLightingTokens {
  /** Directional ambient light gradient overlay */
  ambientGradient: string;
  /** Top-edge or directional rim highlight color */
  rimHighlight: string;
  /** Recessed inner shadow for subtle thickness or engraving */
  innerDepth: string;
  /** Overall surface gloss level */
  glossLevel: 'matte' | 'satin' | 'glazed' | 'specular' | 'mirror';
}

export interface MaterialReflectionTokens {
  /** Specular sheen gradient layer */
  sheenGradient: string;
  /** Inset reflection shadow stack */
  insetReflection: string;
  /** Reflection opacity (0..1) */
  sheenOpacity: number;
}

export interface MaterialShadowTokens {
  /** Shell shadow (Header === Main Card === Footer visual parity) */
  shell: string;
  /** Level 2 section/bento card shadow */
  card: string;
  /** Level 2 hover shadow */
  cardHover: string;
  /** Level 3 nested subcard shadow */
  subcard: string;
  /** Level 3 hover shadow */
  subcardHover: string;
  /** Modal / Popup / Dropdown shadow */
  floating: string;
}

export interface MaterialTextureTokens {
  /** Pure CSS texture pattern (gradients/micro-grain) always available with zero network cost */
  cssPattern: string;
  /** Optional local image asset key hydrated in browser builds (kept Node-safe in core) */
  imageAssetKey?: MaterialMediaAssetKey;
  /** CSS background-size for texture layer */
  size: string;
  /** CSS background-position for texture layer */
  position: string;
  /** CSS background-repeat for texture layer */
  repeat: string;
  /** CSS mix-blend-mode for texture overlay */
  blendMode: string;
  /** Base texture opacity (0..1) — subtle so text readability is never compromised */
  opacity: number;
}

export interface MaterialInteractionTokens {
  /** Hover border color accent */
  hoverBorderColor: string;
  /** Hover surface overlay or background tint */
  hoverSurfaceOverlay: string;
  /** Active/pressed inset feel */
  activeInsetShadow: string;
  /** Focus ring halo tint (material-compatible while preserving brand focus ring) */
  hoverSheenOpacity: number;
}

export interface MaterialAppearancePreset {
  /** Base opaque/translucent fallback color */
  baseColor: string;
  /** Surface color tint */
  tintColor: string;
  /** Surface overlay veil */
  overlayColor: string;
  /** Default border treatment color */
  borderColor: string;
  /** Decorative accent rim / stitch / glaze rim color (non-brand material edge detail) */
  edgeDetailColor: string;
  /** Whether optical backdrop-filter blur is supported for this material */
  supportsBlur: boolean;
  /** Default backdrop blur amount */
  defaultBlur: string;
  /** Default backdrop saturation */
  defaultSaturation: string;
  /** Surface opacity factor (0..1) */
  surfaceOpacity: number;
  /** Embossed/engraved edge treatment */
  embossStyle: 'none' | 'subtle-bevel' | 'stitched-rim' | 'glazed-rim' | 'metallic-edge' | 'mirror-bevel' | 'soft-pillow';
  /** Swatch colors for UI preview strips (3 surface tones) */
  previewSwatches: [string, string, string];
  /** Live miniature preview surface CSS gradient */
  previewBackground: string;
  /** Live miniature preview border color */
  previewBorder: string;
  /** Complete 12-role surface hierarchy tokens */
  surfaces: MaterialSurfaceLayerMap;
  /** Lighting system */
  lighting: MaterialLightingTokens;
  /** Reflection & sheen system */
  reflection: MaterialReflectionTokens;
  /** Elevation & shadow hierarchy */
  shadow: MaterialShadowTokens;
  /** Texture layer specification */
  texture: MaterialTextureTokens;
  /** Material-specific hover & interaction physics */
  interaction: MaterialInteractionTokens;
}

export interface MaterialPreset {
  /** Unique immutable Material identifier */
  id: MaterialId;
  /** Vietnamese display name */
  nameVi: string;
  /** English display name */
  nameEn: string;
  /** Short badge label */
  shortLabelVi: string;
  shortLabelEn: string;
  /** Surface material characteristic description (Vietnamese) */
  descriptionVi: string;
  /** Surface material characteristic description (English) */
  descriptionEn: string;
  /** Material classification */
  category: MaterialCategory;
  /** Icon name supported by WebIcon */
  icon: string;
  /** Local preview image key (optional; CSS preview fallback always exists) */
  previewAssetKey?: MaterialMediaAssetKey;
  /** Optional dark-specific preview image key */
  previewAssetKeyDark?: MaterialMediaAssetKey;
  /** Surface trait tags (vi/en) */
  traitsVi: string[];
  traitsEn: string[];
  /** Whether material is optical/translucent (supports backdrop blur) */
  isTranslucent: boolean;
  /** Independent Light appearance material tokens */
  light: MaterialAppearancePreset;
  /** Independent Dark appearance material tokens */
  dark: MaterialAppearancePreset;
}

export type MaterialCssVarMap = Record<string, string>;

export interface ResolvedMaterialResult {
  id: MaterialId;
  appearance: MaterialAppearance;
  preset: MaterialPreset;
  tokens: MaterialAppearancePreset;
  isTranslucent: boolean;
  supportsBlur: boolean;
}

export interface MaterialValidationResult {
  valid: boolean;
  materialId: string;
  errors: string[];
  warnings: string[];
}
