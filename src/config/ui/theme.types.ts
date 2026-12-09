import type React from 'react';

export type ThemeMechanismMode = 'light' | 'dark' | 'color';

export type ColorSchemeMode = 'light' | 'dark' | 'system';

export type SurfaceDepthMode = 'flat' | 'depth';

export type WaveMotionMode = 'off' | 'gentle' | 'normal' | 'vivid';

export type CardEffectMode = 'default' | 'float' | 'inset' | 'glow' | 'shine' | 'tilt' | 'static';

export type ThemeStatus = 'active' | 'legacy' | 'alias' | 'deprecated';

export type ThemeEffectId =
  | 'dong-son-bronze'
  | 'liquid-glass'
  | 'cowhide-leather'
  | 'walnut-wood'
  | 'deep-ocean'
  | 'neumorphism-soft-ui'
  | 'flat-soft-ui'
  | 'soft-elevated-ui'
  | 'mica-fluent'
  | 'porcelain-ceramic'
  | 'brushed-metal'
  | 'velvet-fabric'
  | 'marble-stone';

export type ThemeSurfaceKind = 'glass' | 'matte-neu' | 'flat' | 'crafted';

export type ThemePaletteKind = 'letter-14' | 'flat-studio' | 'family-spectrum';

export type BuiltInActiveCardStyleMode =
  | 'dong-son-bronze'
  | 'light-dong-son-bronze'
  | 'liquid-glass'
  | 'dark-liquid-glass'
  | 'cowhide-leather'
  | 'light-cowhide-leather'
  | 'walnut-wood'
  | 'light-walnut-wood'
  | 'deep-ocean'
  | 'light-deep-ocean'
  | 'neumorphism-soft-ui'
  | 'dark-neumorphism-soft-ui'
  | 'flat-soft-ui'
  | 'dark-flat-soft-ui'
  | 'color-flat-soft-ui'
  | 'soft-elevated-ui'
  | 'dark-soft-elevated-ui'
  | 'mica-fluent'
  | 'dark-mica-fluent'
  | 'porcelain-ceramic-light'
  | 'porcelain-ceramic-dark'
  | 'brushed-metal-light'
  | 'brushed-metal-dark'
  | 'velvet-fabric-light'
  | 'velvet-fabric-dark'
  | 'marble-stone-light'
  | 'marble-stone-dark';

export type ActiveCardStyleMode = BuiltInActiveCardStyleMode | (string & {});

export type LegacyDeletedCardStyleMode =
  | 'glassmorphism'
  | 'light-glassmorphism'
  | 'frost-ice-neu'
  | 'iridescent-liquid-glass'
  | 'dark-iridescent-liquid-glass';

export type CardStyleMode = ActiveCardStyleMode | LegacyDeletedCardStyleMode;

export type ActiveThemeFamilyId =
  | 'dong-son-bronze'
  | 'liquid-glass'
  | 'cowhide-leather'
  | 'walnut-wood'
  | 'deep-ocean'
  | 'neumorphism-soft-ui'
  | 'flat-soft-ui'
  | 'soft-elevated-ui'
  | 'mica-fluent'
  | 'porcelain-ceramic'
  | 'brushed-metal'
  | 'velvet-fabric'
  | 'marble-stone';

export type ThemeFamilyId =
  | ActiveThemeFamilyId
  | 'glassmorphism'
  | 'iridescent-liquid-glass'
  | 'frost-ice-neu';

export interface ThemeRuntimeTokens {
  appearance: 'light' | 'dark';
  colors: {
    primary: string;
    accent: string;
    bg: string;
    bgSoft: string;
    surface: string;
    surfaceHover: string;
    surfaceSubcard: string;
    surfaceChrome: string;
    heading: string;
    text: string;
    textSecondary: string;
    textMuted: string;
    border: string;
    borderSubcard: string;
    focusRing: string;
    buttonGradient: string;
    buttonText: string;
  };
  material: {
    effectId: ThemeEffectId;
    surfaceKind: ThemeSurfaceKind;
    blur: string;
    saturate: string;
    cardShadow: string;
    subcardShadow: string;
  };
  shape: {
    radiusDefault: number;
  };
  motion: {
    transitionDuration: string;
  };
  typography: {
    fontMain: string;
    fontQuote: string;
  };
}

export interface CardStyleConfig {
  id: ActiveCardStyleMode;
  familyId: ActiveThemeFamilyId;
  familyLabel: string;
  familyLabelEn: string;
  mechanism: ThemeMechanismMode;
  counterpartMode: ActiveCardStyleMode;
  cardClassName: string;
  name: string;
  label: string;
  shortBadge: string;
  tagLabel: string;
  modeLabel: string;
  isDark: boolean;
  icon: string;
  color: string;
  desc: string;
  cardSampleStyle: React.CSSProperties;
  miniPreviewWrapStyle?: React.CSSProperties;
  miniTabStyle?: React.CSSProperties;
  miniBtnStyle?: React.CSSProperties;
  badgeColorClass?: string;
}

export interface ThemeVisualMeta {
  radius: string;
  activeRingColor: string;
  activeBorderClass: string;
  idleBorderClass: string;
  activeBadgeClass: string;
  iconColor: string;
  titleTextClass: string;
  bodyTextClass: string;
  accentTextClass: string;
  previewBorderClass: string;
  dividerClass: string;
  ctaIdleClass: string;
  ctaActiveClass: string;
  toggleTrackDarkClass: string;
  toggleTrackLightClass: string;
  toggleThumbDarkClass: string;
  toggleThumbLightClass: string;
  outlineStyle?: (isActive: boolean) => React.CSSProperties;
  demoVideoUrl: string;
  gradientBars: Array<{ label: string; width: string; gradient: string; glow?: string }>;
  primaryPalette: Array<{ name: string; hex: string }>;
}

export interface ThemeCardSpec {
  surfaceColorHex: string;
  surfaceColorNameVi: string;
  surfaceColorNameEn: string;
  primaryColorHex: string;
  primaryColorNameVi: string;
  primaryColorNameEn: string;
  defaultCardEffect: CardEffectMode;
  cardEffectKindVi: string;
  cardEffectKindEn: string;
  cardEffectDescVi: string;
  cardEffectDescEn: string;
}

export type ThemeMediaAssetKey =
  | 'dong-son-bronze-light'
  | 'dong-son-bronze-dark'
  | 'dark-liquid-glass'
  | 'walnut-wood'
  | 'deep-ocean'
  | 'flat-soft-ui'
  | 'dark-flat-soft-ui'
  | 'liquid-glass'
  | 'mica-fluent'
  | 'dark-mica-fluent'
  | 'cowhide-leather'
  | 'cowhide-leather-dark'
  | 'porcelain-ceramic'
  | 'porcelain-ceramic-dark'
  | 'brushed-metal'
  | 'velvet-fabric'
  | 'marble-stone';

export interface ThemeBackgroundSpec {
  id: CardStyleMode;
  presetId: string;
  label: string;
  themeMode: ThemeMechanismMode;
  imagePath: string;
  mediaKey?: ThemeMediaAssetKey;
  fallbackGradient: string;
  overlayBg: string;
}

export interface ThemeFamilyDefinition {
  id: ActiveThemeFamilyId;
  label: string;
  labelEn: string;
  description: string;
  descriptionEn: string;
  icon: string;
  defaultEffectId: ThemeEffectId;
  defaultMode: ActiveCardStyleMode;
  lightMode?: ActiveCardStyleMode;
  darkMode?: ActiveCardStyleMode;
  colorMode?: ActiveCardStyleMode;
  swatches: string[];
}

export interface ThemeFamilyGroupMeta
  extends Omit<
    ThemeFamilyDefinition,
    'id' | 'defaultMode' | 'lightMode' | 'darkMode' | 'colorMode' | 'swatches' | 'defaultEffectId'
  > {
  id: ActiveThemeFamilyId;
  defaultEffectId?: ThemeEffectId;
  defaultMode?: CardStyleMode;
  lightMode?: CardStyleMode;
  darkMode?: CardStyleMode;
  colorMode?: CardStyleMode;
  swatches: string[];
  presets: CardStyleConfig[];
}

export interface ThemeCapabilities {
  blur: boolean;
  glass: boolean;
  shadow: boolean;
  glow: boolean;
  texture: boolean;
  animation: boolean;
  customization: boolean;
}

export interface ThemePerThemeCustomization {
  wallpaper?: unknown;
  cardOpacity?: number;
  blurIntensity?: number;
  cornerRadius?: number;
  customSurfaceColor?: string;
  customPrimaryColor?: string;
  cardEffect?: CardEffectMode;
  wallpaperOverlay?: WallpaperOverlaySettings;
}

export interface ThemeCustomizationStorage {
  version: number;
  activeThemeId: ActiveCardStyleMode;
  colorSchemeMode: ColorSchemeMode;
  customizations: Record<string, ThemePerThemeCustomization>;
}

/**
 * ============================================================================
 * GHI CHÚ GHI NHỚ KHI THÊM GIAO DIỆN MỚI (NEW THEME REGISTRATION CHECKLIST)
 * ============================================================================
 * Khi thêm bất kỳ Giao diện (Theme Preset) hoặc Nhóm giao diện (Theme Family) mới nào:
 * 1. CẤU HÌNH CÁC NÚT (`componentPresets.buttons` - `ThemeButtonsConfig`):
 *    - Khai báo đầy đủ màu nền, chữ, viền, bóng đổ cho nút CTA chính (`primary*`),
 *      nút phụ (`secondary*`), nút viên thuốc (`pill*`) và nút tròn icon (`iconBtn*`).
 * 2. CẤU HÌNH CARD THỜI TIẾT (`componentPresets.weatherCard` - `ThemeWeatherCardConfig`):
 *    - Khai báo nền, viền, bóng đổ, vách ngăn, màu đồng hồ/nhiệt độ/khu vực/ngày tháng
 *      của `#weather-widget-card` ở Footer và bảng màu 3D SVG (`iconPalette`) cho icon thời tiết.
 * 3. CẤU HÌNH CÁC ĐỐI TƯỢNG Ở TRANG NGAY VÒNG TRÒN (`componentPresets.circleStage` - `ThemeCircleStageConfig`):
 *    - 4 thẻ nổi Parallax xung quanh vòng tròn Video Trang chủ (`.u270-app` Trọng tâm CX,
 *      `.u270-pay` Hiệu suất trực tiếp, `.u270-ch` Biểu đồ Sparkline, `.u270-rt` Đánh giá 5 sao).
 *    - Lưu ý: Với giao diện không phải kính (`crafted`, `matte-neu`, `flat`), `floatingCardBlur` BẮT BUỘC là `'0px'`.
 *    - Nút viên thuốc từ tính "Nghe giới thiệu" (`#home-hero-video-play-btn` / `videoCapsule*` / `magneticCursor*`).
 *    - Huy hiệu tiêu đề (`badge*`) và 5 nút tròn liên kết nhanh (`socialIconVariants`: email, phone, linkedin, website, pdf).
 * 4. KIỂM ĐỊNH TỰ ĐỘNG (`validateThemeEntry` trong `themeValidation.ts`):
 *    - Hệ thống sẽ tự động kiểm tra sự tồn tại và tính hợp lệ của `buttons`, `weatherCard`, `circleStage`.
 * ============================================================================
 */
export interface ThemeButtonsConfig {
  primaryBg: string;
  primaryText: string;
  primaryBorder: string;
  primaryShadow: string;
  primaryHoverShadow: string;
  secondaryBg: string;
  secondaryText: string;
  secondaryBorder: string;
  secondaryShadow: string;
  pillBg: string;
  pillText: string;
  pillBorder: string;
  pillShadow: string;
  iconBtnBg: string;
  iconBtnText: string;
  iconBtnBorder: string;
  iconBtnShadow: string;
}

export interface ThemeWeatherIconPalette {
  sunCoreStops: [string, string, string, string];
  sunCoronaStop: string;
  sunStroke: string;
  cloudWarmStops: [string, string, string];
  cloudCoolStops: [string, string, string];
  boltStops: [string, string, string];
  boltStroke: string;
  rainDrops: [string, string, string];
  ambientGlow: string;
  pedestalBg: string;
  pedestalBorder: string;
  pedestalShadow: string;
  glyphShadow: string;
}

export interface ThemeWeatherCardConfig {
  cardBg: string;
  cardBorder: string;
  cardShadow: string;
  cardHoverShadow: string;
  dividerColor: string;
  timeColor: string;
  tempColor: string;
  conditionColor: string;
  locationIconColor: string;
  locationTextColor: string;
  datePrimaryColor: string;
  dateSecondaryColor: string;
  iconPalette: ThemeWeatherIconPalette;
}

export interface ThemeCircleStageSocialVariants {
  emailBg: string;
  phoneBg: string;
  linkedinBg: string;
  websiteBg: string;
  pdfBg: string;
  borderColor: string;
  glowShadow: string;
  iconColor: string;
}

export interface ThemeCircleStageConfig {
  floatingCardBg: string;
  floatingCardBgSubtle: string;
  floatingCardBorder: string;
  floatingCardShadow: string;
  floatingCardBlur: string;
  floatingCardText: string;
  floatingCardTextSubtle: string;
  floatingCardTextMuted: string;
  circleRingBorder: string;
  circleRingShadow: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  checklistCheckBg: string;
  checklistCheckText: string;
  kpiBadgeBg: string;
  kpiBadgeText: string;
  sparklineStroke: string;
  starColor: string;
  videoCapsuleBg: string;
  videoCapsuleText: string;
  videoCapsuleBorder: string;
  videoCapsuleShadow: string;
  videoCapsuleSoundBg: string;
  magneticCursorColor: string;
  magneticCursorGlow: string;
  socialIconVariants: ThemeCircleStageSocialVariants;
}

export interface ThemeWebsiteColorsConfig {
  pageBg: string;
  pageBgSecondary: string;
  pageBgGradient: string;
  pageOverlay: string;
  ambientColor: string;
  wallpaperOverlay: string;
}

export interface ThemeBrandColorsConfig {
  primary: string;
  primaryHover: string;
  primaryActive: string;
  primarySoft: string;
  primaryContrast: string;
  secondary: string;
  secondaryHover: string;
  secondarySoft: string;
  secondaryContrast: string;
  accent: string;
  accentHover: string;
  accentSoft: string;
  accentContrast: string;
}

export interface ThemeSurfaceColorsConfig {
  surface: string;
  surfaceSecondary: string;
  surfaceTertiary: string;
  surfaceElevated: string;
  surfaceNested: string;
  surfaceInteractive: string;
}

export interface ThemeTypographyColorsConfig {
  textPrimary: string;
  textHeading: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
  textLink: string;
}

export interface ThemeBorderColorsConfig {
  border: string;
  borderSubtle: string;
  borderStrong: string;
  borderFocus: string;
  divider: string;
}

export interface ThemeInteractiveColorsConfig {
  buttonPrimary: string;
  buttonPrimaryHover: string;
  buttonSecondary: string;
  tabActive: string;
  tabHover: string;
  link: string;
  selection: string;
  focusRing: string;
}

export interface ThemeStatusColorsConfig {
  success: string;
  warning: string;
  danger: string;
  info: string;
}

export interface ThemeColorPalette {
  background: ThemeWebsiteColorsConfig;
  brand: ThemeBrandColorsConfig;
  surface: ThemeSurfaceColorsConfig;
  text: ThemeTypographyColorsConfig;
  border: ThemeBorderColorsConfig;
  interactive: ThemeInteractiveColorsConfig;
  status: ThemeStatusColorsConfig;
}

export interface ThemeColorPalettePatch {
  background?: Partial<ThemeWebsiteColorsConfig>;
  brand?: Partial<ThemeBrandColorsConfig>;
  surface?: Partial<ThemeSurfaceColorsConfig>;
  text?: Partial<ThemeTypographyColorsConfig>;
  border?: Partial<ThemeBorderColorsConfig>;
  interactive?: Partial<ThemeInteractiveColorsConfig>;
  status?: Partial<ThemeStatusColorsConfig>;
}

export interface ThemeComponentPresetsConfig {
  buttons: ThemeButtonsConfig;
  weatherCard: ThemeWeatherCardConfig;
  circleStage: ThemeCircleStageConfig;
}

export interface UnifiedThemeEntry {
  id: ActiveCardStyleMode;
  version?: string;
  status?: ThemeStatus;
  effectId?: ThemeEffectId;
  paletteKind?: ThemePaletteKind;
  hasDedicatedCss?: boolean;
  capabilities?: Partial<ThemeCapabilities>;
  runtimeTokens?: Partial<ThemeRuntimeTokens>;
  colorPalette?: ThemeColorPalettePatch;
  componentPresets?: Partial<ThemeComponentPresetsConfig>;
  config: CardStyleConfig;
  fourWordName: { vi: string; en: string };
  nativeSurfaceDepth: SurfaceDepthMode;
  defaultGlass: GlassCustomization;
  defaultWallpaperId: string;
  background: ThemeBackgroundSpec;
  cardSpec: ThemeCardSpec;
  visualMeta: ThemeVisualMeta;
}

export interface DesignTokens {
  fontMain: string;
  fontQuote: string;
  containerMaxW: string;
  colors: Record<string, string>;
  spacing: Record<string, string>;
  radiusDefault: string;
}

export interface ThemeState {
  cardStyle: CardStyleMode;
  isDark: boolean;
  activeWallpaper: unknown;
}

export interface GlassCustomization {
  cardOpacity: number;
  blurIntensity: number;
}

export interface WallpaperOverlaySettings {
  blur: number;
  dim: number;
}

export interface AdaptiveAccentPalette {
  primary: string;
  link: string;
  gradient: string;
  rgb: string;
  recommendedDark: boolean;
  contrastLabelVi: string;
  contrastLabelEn: string;
  swatches: string[];
}

export interface AdaptiveAccentState {
  enabled: boolean;
  activeAccent: AdaptiveAccentPalette | null;
}

export type ThemeWallpaperPreset = import('../../data/wallpapers').WallpaperPreset & {
  cardStyle?: import('./theme.types').CardStyleMode;
  wallpaper?: unknown;
};
