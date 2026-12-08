/**
 * ============================================================================
 * 📌 GHI CHÚ GHI NHỚ KHI THÊM GIAO DIỆN MỚI (NEW THEME REGISTRATION CHECKLIST)
 * ============================================================================
 * Mỗi khi thêm một giao diện (Theme Family hoặc Theme Preset) mới vào hệ thống:
 *
 * 1. ĐĂNG KÝ EFFECT & COMPONENT PRESETS (`src/config/ui/themeEffects.ts`):
 *    - Khai báo `THEME_EFFECT_DEFINITIONS[newEffectId]` với `surfaceKind`, `capabilities`, `defaultCardEffect`.
 *    - Khai báo cấu hình riêng trong `buildThemeComponentPresets()` & `buildWeatherIconPaletteForEffect()` cho 3 nhóm đối tượng:
 *      a) `buttons` (`ThemeButtonsConfig`):
 *         - Nút CTA chính (`primaryBg`, `primaryText`, `primaryBorder`, `primaryShadow`),
 *         - Nút phụ (`secondaryBg`, `secondaryText`, `secondaryBorder`, `secondaryShadow`),
 *         - Nút viên thuốc (`pillBg`, `pillText`, `pillBorder`, `pillActiveBg`, `pillActiveText`),
 *         - Nút icon tròn/vuông (`iconBtnBg`, `iconBtnText`, `iconBtnBorder`, `iconBtnShadow`).
 *      b) `weatherCard` (`ThemeWeatherCardConfig`):
 *         - Card thời tiết ở Footer (`#weather-widget-card`): `cardBg`, `cardBorder`, `cardShadow`, `dividerColor`, `timeColor`, `tempColor`, `conditionColor`, `locationIconColor`, `locationTextColor`, `datePrimaryColor`, `dateSecondaryColor`.
 *         - `iconPalette` (`ThemeWeatherIconPalette`): Bảng màu icon thời tiết 3D SVG (`sunCoreStops`, `sunRayColor`, `cloudWarmStops`, `cloudCoolStops`, `rainDrops`, `boltStops`, `starColor`, `dropShadow`).
 *      c) `circleStage` (`ThemeCircleStageConfig`):
 *         - Các đối tượng ở trang chủ ngay vòng tròn (`#el-p0-div-96` / `#home-u270-parallax-stage` / `#home-hero-circle-frame`):
 *           + 4 thẻ nổi quanh vòng tròn (`.u270-app`, `.u270-pay`, `.u270-ch`, `.u270-rt`): `floatingCardBg`, `floatingCardBgAlt`, `floatingCardBorder`, `floatingCardShadow`, `floatingCardBlur` (bắt buộc `'0px'` với theme không kính), `checklistCheckBg`, `kpiBadgeBg`, `sparklineStroke`, `starColor`.
 *           + Khung tròn video & nhẫn viền (`#home-hero-circle-frame`): `circleRingBorder`, `circleRingShadow`.
 *           + Nút "Nghe giới thiệu" (`#home-hero-video-play-btn`) & con trỏ từ tính: `videoCapsuleBg`, `videoCapsuleText`, `videoCapsuleBorder`, `videoCapsuleShadow`, `magneticCursorColor`, `magneticCursorGlow`.
 *           + Huy hiệu trạng thái phía trên tiêu đề: `badgeBg`, `badgeBorder`, `badgeText`, `badgeDotColor`.
 *           + 5 nút icon tròn liên hệ/mạng xã hội (`#home-social-email`, `#home-social-phone`, `#home-social-linkedin`, `#home-social-website`, `#home-social-pdf`): `socialIconVariants`.
 *
 * 2. GHI ĐÈ RIÊNG TRÊN TỪNG THEME PRESET (NẾU CẦN):
 *    - Khai báo `componentPresets?: Partial<ThemeComponentPresetsConfig>` trực tiếp trong `UnifiedThemeEntry` ở file này (`themeRegistry.ts`).
 *
 * 3. KIỂM TRA HỢP LỆ TỰ ĐỘNG (`src/config/ui/themeValidation.ts`):
 *    - `validateThemeEntry()` sẽ tự động kiểm tra đủ `buttons`, `weatherCard`, `circleStage` và độ tương phản WCAG AA (>= 4.5:1).
 * ============================================================================
 */
import type {
  ActiveCardStyleMode,
  CardStyleConfig,
  CardStyleMode,
  SurfaceDepthMode,
  ThemeBackgroundSpec,
  ThemeCardSpec,
  ThemeFamilyDefinition,
  ThemeFamilyGroupMeta,
  ThemeVisualMeta,
  UnifiedThemeEntry,
} from './theme.types.ts';
import {
  LETTER_14_LIGHT_HEXES,
} from './themeTokens.ts';
import {
  LEGACY_DELETED_THEME_IDS,
  migrateThemeId,
  syncActiveThemeModesFromRegistry,
} from './themeMigration.ts';
import { syncShellCornerPolicyModes } from './shellCornerPolicy.ts';

export const THEME_FAMILY_DEFINITIONS: ThemeFamilyDefinition[] = [
  {
    id: 'liquid-glass',
    label: 'Kính Lỏng Mềm Mại',
    labelEn: 'Liquid Glass',
    description:
      'Giao diện kính lỏng quang học trong suốt có viền phản quang sáng mảnh, sắc độ thích ứng theo nền và tách bạch rõ vùng nội dung sáng tối sắc nét.',
    descriptionEn:
      'Liquid Glass Soft UI: optical glass material with subtle specular rim highlights, adaptive tint, and clear separation between floating glass chrome and readable content cards.',
    icon: 'sparkles',
    defaultEffectId: 'liquid-glass',
    defaultMode: 'liquid-glass',
    lightMode: 'liquid-glass',
    darkMode: 'dark-liquid-glass',
    swatches: LETTER_14_LIGHT_HEXES,
  },
  {
    id: 'cowhide-leather',
    label: 'Da Bò Thủ Công',
    labelEn: 'Cowhide Leather',
    description:
      'Chất liệu da bò thủ công chỉ khâu tay cổ điển ở cả phiên bản Da Kem Sáng và Da Nâu Tối sang trọng.',
    descriptionEn:
      'Handcrafted cowhide leather with saddle stitching in both Warm Ivory Light and Cognac Brown Dark.',
    icon: 'briefcase',
    defaultEffectId: 'cowhide-leather',
    defaultMode: 'cowhide-leather',
    lightMode: 'light-cowhide-leather',
    darkMode: 'cowhide-leather',
    colorMode: 'cowhide-leather',
    swatches: ['#8B5A2B', '#2B221E', '#E5B87E'],
  },
  {
    id: 'walnut-wood',
    label: 'Vân Gỗ Óc Chó',
    labelEn: 'Walnut Wood',
    description:
      'Vân gỗ thủ công với đường khảm đồng mảnh liền nét, hỗ trợ trọn vẹn cả phiên bản Gỗ Sồi Sáng và Gỗ Óc Chó Tối.',
    descriptionEn:
      'Handcrafted wood grain accented by solid hairline brass inlay in both Sunlit Oak Light and American Walnut Dark.',
    icon: 'briefcase',
    defaultEffectId: 'walnut-wood',
    defaultMode: 'walnut-wood',
    lightMode: 'light-walnut-wood',
    darkMode: 'walnut-wood',
    swatches: ['#F5C478', '#4E2F1B', '#2A190F'],
  },
  {
    id: 'deep-ocean',
    label: 'Đại Dương Sâu Thẳm',
    labelEn: 'Deep Ocean',
    description:
      'Giao diện đại dương trong suốt với hai biến thể: Lam Trời Sáng dịu mắt và Biển Đêm Sâu Thẳm huyền bí.',
    descriptionEn:
      'Ocean Blue Glass UI in both Sunlit Sky Light and Abyssal Navy Dark with crisp sonar cyan highlights.',
    icon: 'compass',
    defaultEffectId: 'deep-ocean',
    defaultMode: 'deep-ocean',
    lightMode: 'light-deep-ocean',
    darkMode: 'deep-ocean',
    swatches: ['#1951FC', '#38BDF8', '#0A1128'],
  },
  {
    id: 'neumorphism-soft-ui',
    label: 'Neumorphism Soft UI',
    labelEn: 'Neumorphism Soft UI',
    description:
      'Bề mặt Soft UI lì đồng nhất không viền ở cả chế độ Sáng (#E0E5EC) và Tối (#202633), đùn nổi bằng cặp bóng đổ kép mềm mại.',
    descriptionEn:
      'Pure matte Neumorphism in Light (#E0E5EC) and Dark (#202633) with dual soft raised/inset shadows and zero borders.',
    icon: 'layers',
    defaultEffectId: 'neumorphism-soft-ui',
    defaultMode: 'neumorphism-soft-ui',
    lightMode: 'neumorphism-soft-ui',
    darkMode: 'dark-neumorphism-soft-ui',
    swatches: ['#E0E5EC', '#4F46E5', '#1E293B'],
  },
  {
    id: 'flat-soft-ui',
    label: 'Giao diện giấy phẳng',
    labelEn: 'Flat Paper',
    description:
      'Chất liệu giấy trắng phẳng tinh tế, bề mặt mờ mịn không bóng chói, viền mảnh sắc nét và độ tương phản mực in rõ ràng trên toàn bộ giao diện.',
    descriptionEn:
      'Crisp flat white paper material with fine matte surface, hairline ink borders, zero blur, and clean editorial contrast across every component.',
    icon: 'file-text',
    defaultEffectId: 'flat-soft-ui',
    defaultMode: 'flat-soft-ui',
    lightMode: 'flat-soft-ui',
    darkMode: 'dark-flat-soft-ui',
    colorMode: 'color-flat-soft-ui',
    swatches: ['#FFFFFF', '#FAF9F6', '#F3F1EC', '#E2E0D8', '#1C1917', '#4F46E5'],
  },
  {
    id: 'soft-elevated-ui',
    label: 'Giao Diện Nổi Mềm',
    labelEn: 'Soft Elevated Glass',
    description:
      'Kế thừa bảng màu và bố cục tinh giản của Giao Diện Phẳng Mềm, nâng cấp với hiệu ứng Glass Layer Card kính mờ phân lớp nổi khối ở cả chế độ Sáng và Tối.',
    descriptionEn:
      'Inherits the crisp Flat Soft palette and minimalist structure, elevated with frosted Glass Layer Card multi-tier depth in Light and Dark modes.',
    icon: 'layers',
    defaultEffectId: 'soft-elevated-ui',
    defaultMode: 'soft-elevated-ui',
    lightMode: 'soft-elevated-ui',
    darkMode: 'dark-soft-elevated-ui',
    swatches: ['#4F46E5', '#3B82F6', '#0D9488', '#818CF8', '#0F172A'],
  },
  {
    id: 'mica-fluent',
    label: 'Kính Mờ Phân Lớp',
    labelEn: 'Mica Fluent',
    description:
      'Lớp nền kính mờ phân lớp bán trong suốt hỗ trợ cả chế độ Sáng và Tối, ánh sáng dịu và bề mặt Windows Fluent tinh tế.',
    descriptionEn:
      'Mica / Fluent Design in both Light and Dark modes: translucent layered material illuminated by 14-hue highlights.',
    icon: 'layers',
    defaultEffectId: 'mica-fluent',
    defaultMode: 'mica-fluent',
    lightMode: 'mica-fluent',
    darkMode: 'dark-mica-fluent',
    colorMode: 'mica-fluent',
    swatches: LETTER_14_LIGHT_HEXES,
  },
  {
    id: 'porcelain-ceramic',
    label: 'Gốm Sứ Thanh Hoa',
    labelEn: 'Thanh Hoa Porcelain',
    description:
      'Gốm sứ Thanh Hoa men lam trắng cao cấp: phiên bản Men Trắng Sứ Thanh Hoa Sáng (#FFFFFF / #1D4ED8) và Men Lam Đêm Thanh Hoa Tối (#0F1D38 / #60A5FA) với họa tiết hoa văn gốm lam và viền men vàng kim tinh tế.',
    descriptionEn:
      'Imperial Qinghua blue-and-white porcelain in Luminous Cobalt & Pure White Light and Deep Kiln Indigo & Azure Cobalt Dark with fine ceramic glaze rim sheen.',
    icon: 'sparkles',
    defaultEffectId: 'porcelain-ceramic',
    defaultMode: 'porcelain-ceramic-light',
    lightMode: 'porcelain-ceramic-light',
    darkMode: 'porcelain-ceramic-dark',
    swatches: ['#F4F8FF', '#FFFFFF', '#1D4ED8', '#1E3A8A', '#C59B4E', '#60A5FA', '#0F1D38', '#E2B86B'],
  },
  {
    id: 'brushed-metal',
    label: 'Kim Loại Phay Xước',
    labelEn: 'Brushed Metal',
    description:
      'Hợp kim bạch kim, bạc phay và titan phay xước CNC chuẩn công nghiệp: ánh phản xạ anisotropic định hướng, viền vát kim cương mảnh ở cả chế độ Sáng và Tối.',
    descriptionEn:
      'CNC brushed platinum, silver & titanium in Light and gunmetal, dark titanium & black chrome in Dark with directional metallic sheen.',
    icon: 'layers',
    defaultEffectId: 'brushed-metal',
    defaultMode: 'brushed-metal-light',
    lightMode: 'brushed-metal-light',
    darkMode: 'brushed-metal-dark',
    swatches: ['#ECEFF3', '#F5F7FA', '#3B526B', '#B89E78', '#5C6B7D', '#1C2129', '#12151A', '#93B4D8'],
  },
  {
    id: 'velvet-fabric',
    label: 'Vải Nhung Hoàng Gia',
    labelEn: 'Velvet Fabric',
    description:
      'Chất liệu vải nhung dệt mịn hấp thụ ánh sáng: đổ bóng nhung êm sâu, sắc Hồng Phấn / Oải Hương / Nâu Taupe ở bản Sáng và Đỏ Rượu Vang / Ngọc Lục Bảo / Tím Hoàng Gia ở bản Tối.',
    descriptionEn:
      'Plush woven velvet textile in Champagne Cream, Dusty Pink & Soft Lavender Light and Burgundy, Emerald, Royal Purple & Deep Plum Dark.',
    icon: 'sparkles',
    defaultEffectId: 'velvet-fabric',
    defaultMode: 'velvet-fabric-light',
    lightMode: 'velvet-fabric-light',
    darkMode: 'velvet-fabric-dark',
    swatches: ['#F9F2EE', '#F2E4DE', '#9E3B68', '#7D5BA6', '#A67C62', '#241320', '#38B28B', '#9D72E8'],
  },
  {
    id: 'marble-stone',
    label: 'Đá Cẩm Thạch',
    labelEn: 'Marble Stone',
    description:
      'Đá cẩm thạch tự nhiên đánh bóng kiến trúc: vân đá mạch vàng kim và xám bạc tinh tế trên nền Đá Trắng Carrara Sáng và Đá Đen Nero Marquina Tối.',
    descriptionEn:
      'Architectural polished natural marble with fine mineral veining and warm gold inlay in White Carrara Light and Nero Marquina Dark.',
    icon: 'layout',
    defaultEffectId: 'marble-stone',
    defaultMode: 'marble-stone-light',
    lightMode: 'marble-stone-light',
    darkMode: 'marble-stone-dark',
    swatches: ['#FAF9F6', '#F6F4EF', '#6E6A63', '#C5A880', '#9A6B2F', '#111317', '#1B1E24', '#9EA8B6'],
  },
];

export const ACTIVE_THEME_REGISTRY: Record<ActiveCardStyleMode, UnifiedThemeEntry> = {
  'liquid-glass': {
    id: 'liquid-glass',
    fourWordName: { vi: 'Kính Lỏng Mềm Sáng', en: 'Apple Liquid Glass' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 13, blurIntensity: 22 },
    defaultWallpaperId: 'theme-bg-liquid-glass',
    config: {
      id: 'liquid-glass',
      familyId: 'liquid-glass',
      familyLabel: 'Kính Lỏng Mềm Mại',
      familyLabelEn: 'Apple Liquid Glass',
      mechanism: 'light',
      counterpartMode: 'dark-liquid-glass',
      cardClassName: 'card-liquid-glass',
      name: 'Kính Lỏng Mềm Sáng',
      label: 'Kính Lỏng Mềm Sáng',
      shortBadge: 'Kính Lỏng Mềm Sáng',
      tagLabel: 'Apple Liquid Glass · Sáng trong suốt',
      modeLabel: 'Kính Lỏng Mềm Sáng',
      isDark: false,
      icon: 'sparkles',
      color: '#007AFF',
      desc: 'Chất liệu Apple Liquid Glass trong suốt quang học với độ khúc xạ ánh sáng cao, viền phản quang đa lớp mềm mại và điểm nhấn xanh băng Apple (#007AFF).',
      cardSampleStyle: {
        background:
          'radial-gradient(120% 72% at 16% -12%, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.22) 50%, transparent 74%), linear-gradient(158deg, rgba(255, 255, 255, 0.72) 0%, rgba(244, 249, 255, 0.42) 54%, rgba(232, 243, 255, 0.56) 100%)',
        backdropFilter: 'blur(22px) saturate(210%) brightness(1.06)',
        WebkitBackdropFilter: 'blur(22px) saturate(210%) brightness(1.06)',
        borderRadius: '20px',
        border: '1px solid rgba(255, 255, 255, 0.86)',
        boxShadow:
          'inset 0 1.5px 1px rgba(255, 255, 255, 0.98), inset 1px 0 1px rgba(255, 255, 255, 0.70), inset 0 -1.5px 2px rgba(255, 255, 255, 0.52), inset 0 -10px 22px -14px rgba(0, 122, 255, 0.16), 0 16px 38px -12px rgba(15, 23, 42, 0.14)',
        color: '#0F172A',
      },
      miniPreviewWrapStyle: {
        background: 'rgba(255, 255, 255, 0.54)',
        borderColor: 'rgba(255, 255, 255, 0.88)',
        borderWidth: '1px',
      },
      miniTabStyle: {
        background: 'rgba(255, 255, 255, 0.76)',
        color: '#0F172A',
        borderColor: 'rgba(255, 255, 255, 0.90)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(160deg, #34A0FF 0%, #007AFF 54%, #005EC4 100%)',
        color: '#FFFFFF',
      },
      badgeColorClass: 'bg-sky-50/90 text-[#0066CC] border-sky-200/80',
    },
    background: {
      id: 'liquid-glass',
      presetId: 'theme-bg-liquid-glass',
      label: 'Nền Apple Liquid Glass Sáng',
      themeMode: 'light',
      imagePath: '',
      mediaKey: 'liquid-glass',
      fallbackGradient:
        'radial-gradient(ellipse 62% 52% at 14% 14%, rgba(125, 211, 252, 0.36) 0px, transparent 58%), radial-gradient(ellipse 58% 50% at 86% 18%, rgba(147, 197, 253, 0.34) 0px, transparent 56%), radial-gradient(ellipse 60% 54% at 52% 88%, rgba(186, 230, 253, 0.38) 0px, transparent 60%), linear-gradient(145deg, #F5F9FE 0%, #E8F1FC 46%, #F1F6FD 100%)',
      overlayBg:
        'radial-gradient(circle at 18% 18%, rgba(56, 189, 248, 0.10) 0%, transparent 55%), radial-gradient(circle at 84% 80%, rgba(0, 122, 255, 0.08) 0%, transparent 55%)',
    },
    cardSpec: {
      surfaceColorHex: '#F2F7FD',
      surfaceColorNameVi: 'Kính lỏng pha lê Apple',
      surfaceColorNameEn: 'Apple Clear Liquid Crystal',
      primaryColorHex: '#007AFF',
      primaryColorNameVi: 'Xanh Băng Apple Liquid Glass',
      primaryColorNameEn: 'Apple System Blue Optical',
      defaultCardEffect: 'shine',
      cardEffectKindVi: 'Khúc xạ kính lỏng Apple',
      cardEffectKindEn: 'Apple Liquid Optical Refraction',
      cardEffectDescVi: 'Kính quang học trong vắt với viền phản quang đa tầng và chiều sâu mềm mại kiểu Apple',
      cardEffectDescEn: 'Crystal-clear optical glass with multi-bevel specular rim and liquid depth',
    },
    visualMeta: {
      radius: '20px',
      activeRingColor: '#007AFF',
      activeBorderClass: 'border-[#007AFF]',
      idleBorderClass: 'border-white/85 hover:border-sky-400/70',
      activeBadgeClass: 'bg-sky-50/90 text-[#0066CC] border-sky-300/65 shadow-xs backdrop-blur-md',
      iconColor: '#007AFF',
      titleTextClass: 'text-[#0F172A]',
      bodyTextClass: 'text-[#334155]',
      accentTextClass: 'text-[#0066CC]',
      previewBorderClass: 'border-white/85',
      dividerClass: 'border-sky-200/60',
      ctaIdleClass: 'bg-white/76 text-[#0066CC] hover:bg-white border border-white/90 shadow-xs backdrop-blur-md',
      ctaActiveClass: 'bg-gradient-to-r from-[#2496FF] via-[#007AFF] to-[#005EC4] text-white shadow-xs border border-white/70',
      toggleTrackDarkClass: 'bg-[#0A0F1A] border-sky-300/35',
      toggleTrackLightClass: 'bg-[#EEF4FB] border-white/90',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#64D2FF] to-[#0A84FF] text-[#0A0F1A]',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#34A0FF] to-[#007AFF] text-white',
      demoVideoUrl: 'https://cdn.dribbble.com/userupload/13498087/file/original-b120f6a1a15d71e493f8d4b2d13b0296.mp4',
      gradientBars: [
        { label: 'Apple Blue', width: '92%', gradient: 'linear-gradient(90deg, #007AFF, #38BDF8)', glow: '0 0 10px rgba(0, 122, 255, 0.30)' },
        { label: 'Ice Specular', width: '80%', gradient: 'linear-gradient(90deg, #64D2FF, #BAE6FD)', glow: '0 0 10px rgba(100, 210, 255, 0.28)' },
        { label: 'Crystal White', width: '68%', gradient: 'linear-gradient(90deg, #E2EEFA, #FFFFFF)', glow: '0 0 10px rgba(255, 255, 255, 0.45)' },
      ],
      primaryPalette: [
        { name: 'Apple Blue', hex: '#007AFF' },
        { name: 'Ice Refraction', hex: '#38BDF8' },
        { name: 'Crystal Air', hex: '#EEF4FB' },
        { name: 'Specular White', hex: '#FFFFFF' },
      ],
    },
  },
  'dark-liquid-glass': {
    id: 'dark-liquid-glass',
    fourWordName: { vi: 'Kính Lỏng Mềm Tối', en: 'Dark Liquid Glass' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 13, blurIntensity: 22 },
    defaultWallpaperId: 'theme-bg-dark-liquid-glass',
    config: {
      id: 'dark-liquid-glass',
      familyId: 'liquid-glass',
      familyLabel: 'Kính Lỏng Mềm Mại',
      familyLabelEn: 'Apple Liquid Glass',
      mechanism: 'dark',
      counterpartMode: 'liquid-glass',
      cardClassName: 'card-dark-liquid-glass',
      name: 'Kính Lỏng Mềm Tối',
      label: 'Kính Lỏng Mềm Tối',
      shortBadge: 'Kính Lỏng Mềm Tối',
      tagLabel: 'Apple Liquid Glass · Tối pha lê',
      modeLabel: 'Kính Lỏng Mềm Tối',
      isDark: true,
      icon: 'moon',
      color: '#0A84FF',
      desc: 'Apple Liquid Glass phiên bản tối pha lê đen sâu, độ khúc xạ quang học 22px, viền ánh sáng mảnh sắc nét và điểm nhấn xanh băng Apple (#0A84FF).',
      cardSampleStyle: {
        background:
          'radial-gradient(120% 72% at 16% -12%, rgba(255, 255, 255, 0.20) 0%, rgba(255, 255, 255, 0.04) 48%, transparent 74%), linear-gradient(158deg, rgba(32, 42, 62, 0.72) 0%, rgba(18, 25, 40, 0.80) 56%, rgba(14, 20, 34, 0.86) 100%)',
        backdropFilter: 'blur(22px) saturate(200%) brightness(1.08)',
        WebkitBackdropFilter: 'blur(22px) saturate(200%) brightness(1.08)',
        borderRadius: '20px',
        border: '1px solid rgba(255, 255, 255, 0.22)',
        boxShadow:
          'inset 0 1.5px 1px rgba(255, 255, 255, 0.36), inset 1px 0 1px rgba(255, 255, 255, 0.18), inset 0 -1.5px 2px rgba(255, 255, 255, 0.12), inset 0 -10px 22px -14px rgba(10, 132, 255, 0.24), 0 20px 48px -12px rgba(0, 0, 0, 0.64)',
        color: '#F5F5F7',
      },
      miniPreviewWrapStyle: {
        background: 'rgba(18, 25, 40, 0.74)',
        borderColor: 'rgba(255, 255, 255, 0.22)',
        borderWidth: '1px',
      },
      miniTabStyle: {
        background: 'rgba(30, 40, 62, 0.72)',
        color: '#F5F5F7',
        borderColor: 'rgba(255, 255, 255, 0.22)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(160deg, #38A8FF 0%, #0A84FF 54%, #0064D8 100%)',
        color: '#FFFFFF',
      },
      badgeColorClass: 'bg-[#11192B]/90 text-[#64D2FF] border-sky-300/25',
    },
    background: {
      id: 'dark-liquid-glass',
      presetId: 'theme-bg-dark-liquid-glass',
      label: 'Nền Apple Liquid Glass Tối',
      themeMode: 'dark',
      imagePath: '',
      mediaKey: 'dark-liquid-glass',
      fallbackGradient:
        'radial-gradient(ellipse 62% 52% at 14% 16%, rgba(10, 132, 255, 0.24) 0px, transparent 58%), radial-gradient(ellipse 58% 50% at 86% 16%, rgba(100, 210, 255, 0.18) 0px, transparent 54%), radial-gradient(ellipse 60% 54% at 54% 88%, rgba(30, 64, 175, 0.22) 0px, transparent 60%), linear-gradient(145deg, #070B13 0%, #0D1628 50%, #09101E 100%)',
      overlayBg: 'rgba(10, 15, 26, 0.16)',
    },
    cardSpec: {
      surfaceColorHex: '#121A2B',
      surfaceColorNameVi: 'Kính pha lê đêm Apple',
      surfaceColorNameEn: 'Apple Obsidian Liquid Glass',
      primaryColorHex: '#0A84FF',
      primaryColorNameVi: 'Xanh Băng Apple Đêm',
      primaryColorNameEn: 'Apple Dark System Blue',
      defaultCardEffect: 'shine',
      cardEffectKindVi: 'Khúc xạ kính pha lê tối',
      cardEffectKindEn: 'Obsidian Optical Refraction',
      cardEffectDescVi: 'Kính tối quang học phản quang mềm cùng viền ánh sáng pha lê sắc nét kiểu Apple',
      cardEffectDescEn: 'Smoked optical glass with luminous top-rim catchlight and deep obsidian contrast',
    },
    visualMeta: {
      radius: '20px',
      activeRingColor: '#64D2FF',
      activeBorderClass: 'border-[#64D2FF]',
      idleBorderClass: 'border-white/18 hover:border-[#64D2FF]/55',
      activeBadgeClass: 'bg-[#121A2B]/90 text-[#64D2FF] border-[#64D2FF]/45 shadow-xs backdrop-blur-md',
      iconColor: '#64D2FF',
      titleTextClass: 'text-[#F5F5F7]',
      bodyTextClass: 'text-[#CBD5E1]',
      accentTextClass: 'text-[#64D2FF]',
      previewBorderClass: 'border-white/22',
      dividerClass: 'border-white/15',
      ctaIdleClass: 'bg-[#162034]/80 text-[#F5F5F7] hover:bg-[#1E2C46] border border-white/22 backdrop-blur-md',
      ctaActiveClass: 'bg-gradient-to-r from-[#38A8FF] via-[#0A84FF] to-[#0064D8] text-white font-bold shadow-xs border border-white/40',
      toggleTrackDarkClass: 'bg-[#0A0F1A] border-[#64D2FF]/40',
      toggleTrackLightClass: 'bg-[#EEF4FB] border-white/85',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#64D2FF] to-[#0A84FF] text-[#0A0F1A]',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#34A0FF] to-[#007AFF] text-white',
      demoVideoUrl: 'https://cdn.dribbble.com/userupload/18230475/file/original-d7ab36998c2277e97c1996d837a4673c.mp4',
      gradientBars: [
        { label: 'Apple Dark Blue', width: '94%', gradient: 'linear-gradient(90deg, #0A84FF, #64D2FF)', glow: '0 0 12px rgba(10, 132, 255, 0.44)' },
        { label: 'Ice Specular', width: '82%', gradient: 'linear-gradient(90deg, #64D2FF, #BAE6FD)', glow: '0 0 12px rgba(100, 210, 255, 0.36)' },
        { label: 'Obsidian Glass', width: '70%', gradient: 'linear-gradient(90deg, #1E293B, #0A0F1A)', glow: '0 0 12px rgba(15, 23, 42, 0.48)' },
      ],
      primaryPalette: [
        { name: 'Apple Dark Blue', hex: '#0A84FF' },
        { name: 'Ice Specular', hex: '#64D2FF' },
        { name: 'Obsidian Crystal', hex: '#121A2B' },
        { name: 'Luminous White', hex: '#F5F5F7' },
      ],
    },
  },
  'cowhide-leather': {
    id: 'cowhide-leather',
    fourWordName: { vi: 'Da Bò Cổ Điển Tối', en: 'Cowhide Leather' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 100, blurIntensity: 0 },
    defaultWallpaperId: 'theme-bg-cowhide-leather',
    config: {
      id: 'cowhide-leather',
      familyId: 'cowhide-leather',
      familyLabel: 'Da Bò Thủ Công',
      familyLabelEn: 'Classic Handcrafted Cowhide Leather',
      mechanism: 'color',
      counterpartMode: 'light-cowhide-leather',
      cardClassName: 'card-cowhide-leather',
      name: 'Da Bò Cổ Điển Tối',
      label: 'Da Bò Cổ Điển Tối',
      shortBadge: 'Da Bò Tối',
      tagLabel: 'Da Bò Cổ Điển · Chỉ kem',
      modeLabel: 'Da Bò Cổ Điển Tối',
      isDark: true,
      icon: 'briefcase',
      color: '#8B5A2B',
      desc: 'Mô phỏng chất liệu da màu nâu cổ điển (#8B5A2B → #653A17) với đường chỉ khâu tay viền đứt nét màu kem và sắc chữ tương phản sang trọng.',
      cardSampleStyle: {
        background: 'linear-gradient(145deg, #8B5A2B 0%, #653A17 50%, #7A4A20 100%)',
        borderRadius: '14px',
        border: '2px solid #522E10',
        boxShadow:
          '0 18px 38px rgba(0, 0, 0, 0.45), inset 0 2px 4px rgba(255, 220, 180, 0.25), inset 0 -3px 6px rgba(0, 0, 0, 0.6)',
        color: '#FFFFFF',
      },
      miniPreviewWrapStyle: {
        background: 'linear-gradient(145deg, #7A4A20 0%, #522E10 100%)',
        borderColor: 'rgba(245, 222, 179, 0.48)',
        borderStyle: 'dashed',
      },
      miniTabStyle: {
        background: 'rgba(82, 46, 16, 0.88)',
        color: '#FFFFFF',
        borderColor: 'rgba(245, 222, 179, 0.45)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #D97706 0%, #92400E 100%)',
        color: '#FFFFFF',
      },
      badgeColorClass: 'bg-[#522E10]/90 text-white border-[#F5DEB3]/50',
    },
    background: {
      id: 'cowhide-leather',
      presetId: 'theme-bg-cowhide-leather',
      label: 'Nền Da Bò Thủ Công Cognac Tối',
      themeMode: 'color',
      imagePath: '',
      mediaKey: 'cowhide-leather',
      fallbackGradient:
        'radial-gradient(circle at 20% 18%, rgba(217, 119, 6, 0.32) 0%, transparent 54%), radial-gradient(circle at 82% 24%, rgba(180, 115, 58, 0.30) 0%, transparent 54%), radial-gradient(circle at 65% 84%, rgba(154, 52, 18, 0.26) 0%, transparent 56%), linear-gradient(145deg, #3A1F0D 0%, #241206 50%, #4A2912 100%)',
      overlayBg:
        'radial-gradient(circle at 22% 20%, rgba(217, 119, 6, 0.24) 0%, transparent 54%), linear-gradient(145deg, rgba(30, 16, 7, 0.68) 0%, rgba(43, 23, 10, 0.56) 50%, rgba(24, 12, 5, 0.74) 100%)',
    },
    cardSpec: {
      surfaceColorHex: '#653A17',
      surfaceColorNameVi: 'Da bò nâu cognac',
      surfaceColorNameEn: 'Cognac Hide Brown',
      primaryColorHex: '#F5DEB3',
      primaryColorNameVi: 'Chỉ kem cổ điển',
      primaryColorNameEn: 'Cream Stitch',
      defaultCardEffect: 'float',
      cardEffectKindVi: 'Nổi thủ công ấm',
      cardEffectKindEn: 'Crafted Soft Float',
      cardEffectDescVi: 'Nổi êm nhẹ nhàng giữ nguyên đường khâu chỉ kem',
      cardEffectDescEn: 'Gentle elevation preserving stitched leather craft',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#F5DEB3',
      activeBorderClass: 'border-[#F5DEB3]',
      idleBorderClass: 'border-[#522E10] hover:border-[#D4A373]',
      activeBadgeClass: 'bg-gradient-to-r from-[#D97706] to-[#92400E] text-[#FFF8DC] border-[#F5DEB3]/80',
      iconColor: '#FDE68A',
      titleTextClass: 'text-[#FFF8DC]',
      bodyTextClass: 'text-[#F5DEB3]',
      accentTextClass: 'text-[#FDE68A]',
      previewBorderClass: 'border-[#F5DEB3]/45 border-dashed',
      dividerClass: 'border-[#F5DEB3]/30 border-dashed',
      ctaIdleClass: 'bg-[#522E10]/90 text-[#FFF8DC] hover:bg-[#3D210B] border border-[#F5DEB3]/35',
      ctaActiveClass: 'bg-gradient-to-r from-[#D97706] to-[#92400E] text-[#FFF8DC] shadow-xs border border-[#F5DEB3]/60',
      toggleTrackDarkClass: 'bg-[#3D210B] border-[#F5DEB3]/55',
      toggleTrackLightClass: 'bg-[#FEF3C7] border-[#D97706]/60',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#FDE68A] to-[#D97706] text-[#3D210B]',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#D97706] to-[#92400E] text-white',
      outlineStyle: (isActive) => ({
        outline: isActive ? '2px dashed #FFF8DC' : '1.5px dashed rgba(245, 222, 179, 0.58)',
        outlineOffset: '-6px',
      }),
      demoVideoUrl:
        'https://cdn.scena.ai/project/10223/cc5a8e558d2380dc8bfb96fd26cd877e444d63b6a7036a8530abd823d6d6da63.mp4',
      gradientBars: [
        { label: 'B1', width: '88%', gradient: 'linear-gradient(90deg, #f59e0b, #fde68a)' },
        { label: 'B2', width: '72%', gradient: 'linear-gradient(90deg, #d97706, #fbbf24)' },
      ],
      primaryPalette: [
        { name: 'Saddle Cognac', hex: '#92400E' },
        { name: 'Burnished Amber', hex: '#D97706' },
        { name: 'Cream Stitch', hex: '#F5DEB3' },
        { name: 'Warm Hide', hex: '#522E10' },
      ],
    },
  },
  'light-cowhide-leather': {
    id: 'light-cowhide-leather',
    fourWordName: { vi: 'Da Bò Kem Sáng', en: 'Light Leather' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 100, blurIntensity: 0 },
    defaultWallpaperId: 'theme-bg-light-cowhide-leather',
    config: {
      id: 'light-cowhide-leather',
      familyId: 'cowhide-leather',
      familyLabel: 'Da Bò Thủ Công',
      familyLabelEn: 'Classic Handcrafted Cowhide Leather',
      mechanism: 'light',
      counterpartMode: 'cowhide-leather',
      cardClassName: 'card-light-cowhide-leather',
      name: 'Da Bò Kem Sáng',
      label: 'Da Bò Kem Sáng',
      shortBadge: 'Da Bò Sáng',
      tagLabel: 'Da Bò Kem Sáng · Vân Hạt Tự Nhiên',
      modeLabel: 'Da Bò Kem Sáng',
      isDark: false,
      icon: 'sun',
      color: '#8B4513',
      desc: 'Chất liệu Da Bò Kem Sáng full-grain cao cấp (#FDF6EB → #E3C9A6) với vân da hạt nổi tự nhiên, bề mặt lì êm và đường chỉ yên ngựa khâu tay sắc nét.',
      cardSampleStyle: {
        background:
          'linear-gradient(148deg, #FDF6EB 0%, #F2E2CC 52%, #E3C9A6 100%)',
        borderRadius: '14px',
        border: '2px solid #B6895B',
        boxShadow:
          '0 14px 30px rgba(92, 50, 16, 0.16), inset 0 1.5px 2px rgba(255, 252, 245, 0.90)',
        color: '#2A180C',
      },
      miniPreviewWrapStyle: {
        background: 'linear-gradient(148deg, #FDF6EB 0%, #E3C9A6 100%)',
        borderColor: 'rgba(139, 69, 19, 0.45)',
        borderStyle: 'dashed',
      },
      miniTabStyle: {
        background: '#FFFDF8',
        color: '#2A180C',
        borderColor: 'rgba(139, 69, 19, 0.40)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #A45724 0%, #8B4513 55%, #6B320B 100%)',
        color: '#FFFDF8',
      },
      badgeColorClass: 'bg-[#FDF6EB] text-[#8B4513] border-[#B6895B]',
    },
    background: {
      id: 'light-cowhide-leather',
      presetId: 'theme-bg-light-cowhide-leather',
      label: 'Nền Da Bò Kem Sáng (Full-Grain Leather)',
      themeMode: 'light',
      imagePath: '',
      mediaKey: 'cowhide-leather',
      fallbackGradient:
        'radial-gradient(circle at 18% 20%, rgba(182, 137, 91, 0.22) 0%, transparent 54%), radial-gradient(circle at 84% 24%, rgba(139, 69, 19, 0.14) 0%, transparent 52%), linear-gradient(148deg, #FDF6EB 0%, #F2E2CC 52%, #E3C9A6 100%)',
      overlayBg:
        'radial-gradient(circle at 80% 22%, rgba(253, 246, 235, 0.46) 0%, transparent 55%), linear-gradient(148deg, rgba(253, 246, 235, 0.68) 0%, rgba(242, 226, 204, 0.56) 52%, rgba(227, 201, 166, 0.62) 100%)',
    },
    cardSpec: {
      surfaceColorHex: '#F2E2CC',
      surfaceColorNameVi: 'Da bò kem mộc tự nhiên',
      surfaceColorNameEn: 'Light Cream Cowhide Leather',
      primaryColorHex: '#8B4513',
      primaryColorNameVi: 'Nâu yên ngựa cognac',
      primaryColorNameEn: 'Warm Saddle Cognac',
      defaultCardEffect: 'float',
      cardEffectKindVi: 'Da bò thuộc vân hạt khâu chỉ',
      cardEffectKindEn: 'Full-Grain Stitched Cream Leather',
      cardEffectDescVi: 'Da bò kem mộc tự nhiên có vân hạt lì mịn và viền chỉ khâu thủ công',
      cardEffectDescEn: 'Supple full-grain cream leather with organic pebble grain and hand-stitched saddle trim',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#8B4513',
      activeBorderClass: 'border-[#B6895B]',
      idleBorderClass: 'border-[#C69C72]/75 hover:border-[#8B4513]',
      activeBadgeClass: 'bg-[#FDF6EB] text-[#8B4513] border-[#B6895B]/65',
      iconColor: '#8B4513',
      titleTextClass: 'text-[#2A180C]',
      bodyTextClass: 'text-[#4A2B13]',
      accentTextClass: 'text-[#8B4513]',
      previewBorderClass: 'border-[#B6895B]/65 border-dashed',
      dividerClass: 'border-[#B6895B]/45 border-dashed',
      ctaIdleClass: 'bg-[#FFFDF8] text-[#6B320B] hover:bg-[#F5E6D2] border border-[#B6895B]/65',
      ctaActiveClass: 'bg-gradient-to-r from-[#A45724] to-[#6B320B] text-[#FFFDF8] shadow-xs border border-[#E8CAA4]',
      toggleTrackDarkClass: 'bg-[#3D210B] border-[#F5DEB3]/55',
      toggleTrackLightClass: 'bg-[#FDF6EB] border-[#B6895B]/65',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#FDE68A] to-[#D97706] text-[#3D210B]',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#A45724] to-[#6B320B] text-[#FFFDF8]',
      outlineStyle: (isActive) => ({
        outline: isActive ? '2px dashed #8B4513' : '1.5px dashed rgba(139, 69, 19, 0.42)',
        outlineOffset: '-6px',
      }),
      demoVideoUrl:
        'https://cdn.scena.ai/project/10223/cc5a8e558d2380dc8bfb96fd26cd877e444d63b6a7036a8530abd823d6d6da63.mp4',
      gradientBars: [
        { label: 'Da Bò Kem Sáng', width: '88%', gradient: 'linear-gradient(90deg, #C69C72, #8B4513)' },
        { label: 'Chỉ Yên Ngựa', width: '74%', gradient: 'linear-gradient(90deg, #6B320B, #A45724)' },
      ],
      primaryPalette: [
        { name: 'Kem Da Mộc', hex: '#FDF6EB' },
        { name: 'Biscotti Hạt', hex: '#F2E2CC' },
        { name: 'Nâu Cognac', hex: '#8B4513' },
        { name: 'Mực Espresso', hex: '#2A180C' },
      ],
    },
  },
  'walnut-wood': {
    id: 'walnut-wood',
    fourWordName: { vi: 'Vân Gỗ Óc Chó Tối', en: 'Walnut Wood' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 100, blurIntensity: 0 },
    defaultWallpaperId: 'theme-bg-walnut-wood',
    config: {
      id: 'walnut-wood',
      familyId: 'walnut-wood',
      familyLabel: 'Vân Gỗ Óc Chó',
      familyLabelEn: 'Inlaid American Walnut Wood',
      mechanism: 'dark',
      counterpartMode: 'light-walnut-wood',
      cardClassName: 'card-walnut-wood',
      name: 'Vân Gỗ Óc Chó Tối',
      label: 'Vân Gỗ Óc Chó Tối',
      shortBadge: 'Vân Gỗ Tối',
      tagLabel: 'Vân Gỗ Óc Chó · Khảm Đồng',
      modeLabel: 'Vân Gỗ Óc Chó Tối',
      isDark: true,
      icon: 'briefcase',
      color: '#F5C478',
      desc: 'Vân gỗ óc chó sẫm thủ công (#3A2214 → #1B1009) với đường khảm đồng mảnh liền nét, sắc chữ trắng ngà ấm áp và điểm nhấn hổ phách tinh tế.',
      cardSampleStyle: {
        background: 'linear-gradient(145deg, #3A2214 0%, #24150C 50%, #160D07 100%)',
        borderRadius: '14px',
        border: '1.5px solid #4E2F1B',
        boxShadow:
          '0 18px 38px rgba(10, 5, 2, 0.58), inset 0 1px 0 rgba(245, 196, 120, 0.24), inset 0 -3px 6px rgba(0, 0, 0, 0.65)',
        color: '#FFFBF4',
      },
      miniPreviewWrapStyle: {
        background: 'linear-gradient(145deg, #2A190F 0%, #150C06 100%)',
        borderColor: 'rgba(245, 196, 120, 0.36)',
        borderStyle: 'solid',
      },
      miniTabStyle: {
        background: 'rgba(42, 25, 15, 0.92)',
        color: '#FFFBF4',
        borderColor: 'rgba(245, 196, 120, 0.32)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #F5C478 0%, #D97706 100%)',
        color: '#1B1009',
      },
      badgeColorClass: 'bg-[#2A190F]/92 text-[#F5C478] border-[#F5C478]/45',
    },
    background: {
      id: 'walnut-wood',
      presetId: 'theme-bg-walnut-wood',
      label: 'Nền Gỗ Óc Chó Trầm',
      themeMode: 'dark',
      imagePath: '',
      mediaKey: 'walnut-wood',
      fallbackGradient:
        'radial-gradient(circle at 18% 18%, rgba(245, 196, 120, 0.14) 0%, transparent 52%), radial-gradient(circle at 82% 24%, rgba(164, 102, 54, 0.18) 0%, transparent 54%), linear-gradient(145deg, #2A190F 0%, #160D08 52%, #22140C 100%)',
      overlayBg: 'rgba(19, 11, 6, 0.14)',
    },
    cardSpec: {
      surfaceColorHex: '#2A190F',
      surfaceColorNameVi: 'Gỗ óc chó sẫm',
      surfaceColorNameEn: 'American Walnut',
      primaryColorHex: '#F5C478',
      primaryColorNameVi: 'Đồng xước hổ phách',
      primaryColorNameEn: 'Brushed Brass',
      defaultCardEffect: 'inset',
      cardEffectKindVi: 'Lún khảm đồng tinh xảo',
      cardEffectKindEn: 'Inlaid Wood Inset',
      cardEffectDescVi: 'Bề mặt thẻ lún nhẹ tạo cảm giác khảm đồng trên gỗ',
      cardEffectDescEn: 'Subtle recessed wood inlay depth on interaction',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#F5C478',
      activeBorderClass: 'border-[#F5C478]',
      idleBorderClass: 'border-[#4E2F1B] hover:border-[#F5C478]/80',
      activeBadgeClass: 'bg-gradient-to-r from-[#5A341C] to-[#2B170C] text-[#FFFBF4] border-[#F5C478]/75',
      iconColor: '#F5C478',
      titleTextClass: 'text-[#FFFBF4]',
      bodyTextClass: 'text-[#F5E9D6]',
      accentTextClass: 'text-[#F5C478]',
      previewBorderClass: 'border-[#F5C478]/35 border-solid',
      dividerClass: 'border-[#F5C478]/25 border-solid',
      ctaIdleClass: 'bg-[#2A190F]/92 text-[#FFFBF4] hover:bg-[#3A2214] border border-[#F5C478]/40',
      ctaActiveClass: 'bg-gradient-to-r from-[#F5C478] to-[#D97706] text-[#1A0E07] font-bold shadow-xs border border-[#FDE68A]',
      toggleTrackDarkClass: 'bg-[#1B1009] border-[#F5C478]/50',
      toggleTrackLightClass: 'bg-[#522E10] border-[#F5DEB3]/60',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#FDE68A] to-[#D97706] text-[#1A0E07]',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#FDE68A] to-[#D97706] text-[#3D210B]',
      outlineStyle: (isActive) => ({
        outline: isActive ? '1.5px solid #F5C478' : '1px solid rgba(245, 196, 120, 0.28)',
        outlineOffset: '-6px',
      }),
      demoVideoUrl:
        'https://cdn.scena.ai/project/10223/cc5a8e558d2380dc8bfb96fd26cd877e444d63b6a7036a8530abd823d6d6da63.mp4',
      gradientBars: [
        { label: 'Grain', width: '92%', gradient: 'linear-gradient(90deg, #F5C478, #D97706)' },
        { label: 'Walnut', width: '78%', gradient: 'linear-gradient(90deg, #8B5A2B, #F5C478)' },
      ],
      primaryPalette: [
        { name: 'Brushed Brass', hex: '#F5C478' },
        { name: 'Heartwood', hex: '#4E2F1B' },
        { name: 'Dark Walnut', hex: '#2A190F' },
        { name: 'Ivory Cream', hex: '#FFFBF4' },
      ],
    },
  },
  'light-walnut-wood': {
    id: 'light-walnut-wood',
    fourWordName: { vi: 'Vân Gỗ Sồi Sáng', en: 'Light Wood' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 100, blurIntensity: 0 },
    defaultWallpaperId: 'theme-bg-light-walnut-wood',
    config: {
      id: 'light-walnut-wood',
      familyId: 'walnut-wood',
      familyLabel: 'Vân Gỗ Óc Chó',
      familyLabelEn: 'Inlaid American Walnut Wood',
      mechanism: 'light',
      counterpartMode: 'walnut-wood',
      cardClassName: 'card-light-walnut-wood',
      name: 'Vân Gỗ Sồi Sáng',
      label: 'Vân Gỗ Sồi Sáng',
      shortBadge: 'Vân Gỗ Sáng',
      tagLabel: 'Gỗ Sồi Sáng · Khảm Đồng',
      modeLabel: 'Vân Gỗ Sồi Sáng',
      isDark: false,
      icon: 'sun',
      color: '#92400E',
      desc: 'Phiên bản Sáng của Vân Gỗ Thủ Công: tông gỗ sồi kem ấm (#FBF7F0 → #EFE2D0) kèm đường khảm đồng tinh xảo và chữ nâu sẫm sắc nét.',
      cardSampleStyle: {
        background: 'linear-gradient(145deg, #FFFDF9 0%, #F5EBE0 100%)',
        borderRadius: '14px',
        border: '1.5px solid #D6BEA4',
        boxShadow:
          '0 14px 30px rgba(78, 47, 27, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.90)',
        color: '#2D190C',
      },
      miniPreviewWrapStyle: {
        background: 'linear-gradient(145deg, #FBF7F0 0%, #E7D4BC 100%)',
        borderColor: 'rgba(146, 64, 14, 0.32)',
        borderStyle: 'solid',
      },
      miniTabStyle: {
        background: '#FFFDF9',
        color: '#2D190C',
        borderColor: 'rgba(146, 64, 14, 0.28)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #B45309 0%, #78350F 100%)',
        color: '#FFFFFF',
      },
      badgeColorClass: 'bg-[#FBF5EA] text-[#92400E] border-[#D6BEA4]',
    },
    background: {
      id: 'light-walnut-wood',
      presetId: 'theme-bg-light-walnut-wood',
      label: 'Nền Gỗ Sồi & Óc Chó Sáng Khảm Đồng',
      themeMode: 'light',
      imagePath: '',
      mediaKey: 'walnut-wood',
      fallbackGradient:
        'radial-gradient(circle at 18% 20%, rgba(217, 155, 78, 0.20) 0%, transparent 52%), radial-gradient(circle at 82% 80%, rgba(168, 122, 82, 0.18) 0%, transparent 54%), linear-gradient(145deg, #FBF7F0 0%, #EFE2D0 52%, #E5D1B8 100%)',
      overlayBg:
        'radial-gradient(circle at 20% 18%, rgba(251, 247, 240, 0.48) 0%, transparent 55%), linear-gradient(145deg, rgba(247, 241, 231, 0.78) 0%, rgba(237, 226, 209, 0.70) 52%, rgba(229, 209, 184, 0.74) 100%)',
    },
    cardSpec: {
      surfaceColorHex: '#FBF7F0',
      surfaceColorNameVi: 'Gỗ sồi sáng tự nhiên',
      surfaceColorNameEn: 'Natural Warm Oak',
      primaryColorHex: '#92400E',
      primaryColorNameVi: 'Khảm đồng nâu trầm',
      primaryColorNameEn: 'Antique Bronze Inlay',
      defaultCardEffect: 'inset',
      cardEffectKindVi: 'Khảm đồng gỗ sáng tinh tế',
      cardEffectKindEn: 'Light Timber Inlay',
      cardEffectDescVi: 'Vân gỗ sáng tự nhiên kèm đường khảm đồng mảnh và chữ nâu đậm sắc nét',
      cardEffectDescEn: 'Sunlit oak timber surface with fine bronze hairline inlay and deep walnut typography',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#9A5B25',
      activeBorderClass: 'border-[#9A5B25]',
      idleBorderClass: 'border-[#D6B892]/70 hover:border-[#9A5B25]',
      activeBadgeClass: 'bg-[#F5E9D6] text-[#5A341C] border-[#9A5B25]/45',
      iconColor: '#9A5B25',
      titleTextClass: 'text-[#26150B]',
      bodyTextClass: 'text-[#52341E]',
      accentTextClass: 'text-[#9A5B25]',
      previewBorderClass: 'border-[#D6B892]/60 border-solid',
      dividerClass: 'border-[#D6B892]/45 border-solid',
      ctaIdleClass: 'bg-[#FBF7F0] text-[#5A341C] hover:bg-[#F5E9D6] border border-[#D6B892]/70',
      ctaActiveClass: 'bg-gradient-to-r from-[#9A5B25] to-[#6B3B16] text-white font-bold shadow-xs border border-[#7C471C]',
      toggleTrackDarkClass: 'bg-[#1B1009] border-[#F5C478]/50',
      toggleTrackLightClass: 'bg-[#F5E9D6] border-[#9A5B25]/50',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#FDE68A] to-[#D97706] text-[#1A0E07]',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#9A5B25] to-[#6B3B16] text-white',
      outlineStyle: (isActive) => ({
        outline: isActive ? '1.5px solid #9A5B25' : '1px solid rgba(154, 91, 37, 0.28)',
        outlineOffset: '-6px',
      }),
      demoVideoUrl:
        'https://cdn.scena.ai/project/10223/cc5a8e558d2380dc8bfb96fd26cd877e444d63b6a7036a8530abd823d6d6da63.mp4',
      gradientBars: [
        { label: 'Maple Grain', width: '92%', gradient: 'linear-gradient(90deg, #B47236, #7C471C)' },
        { label: 'Warm Oak', width: '78%', gradient: 'linear-gradient(90deg, #D97706, #9A5B25)' },
      ],
      primaryPalette: [
        { name: 'Natural Ash', hex: '#FBF7F0' },
        { name: 'Warm Oak', hex: '#9A5B25' },
        { name: 'Heartwood', hex: '#5A341C' },
        { name: 'Timber Ink', hex: '#26150B' },
      ],
    },
  },
  'deep-ocean': {
    id: 'deep-ocean',
    fourWordName: { vi: 'Đại Dương Sâu Tối', en: 'Deep Ocean' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 84, blurIntensity: 20 },
    defaultWallpaperId: 'theme-bg-deep-ocean',
    config: {
      id: 'deep-ocean',
      familyId: 'deep-ocean',
      familyLabel: 'Đại Dương Sâu Thẳm',
      familyLabelEn: 'Deep Abyssal Ocean Blue',
      mechanism: 'dark',
      counterpartMode: 'light-deep-ocean',
      cardClassName: 'card-deep-ocean',
      name: 'Đại Dương Sâu Tối',
      label: 'Đại Dương Sâu Tối',
      shortBadge: 'Đại Dương Tối',
      tagLabel: 'Đại dương tối · Xanh lam & Ngọc',
      modeLabel: 'Đại Dương Sâu Tối',
      isDark: true,
      icon: 'compass',
      color: '#38BDF8',
      desc: 'Giao diện đại dương sâu thẳm tối: nền xanh biển sâu (#050B14), các lớp bề mặt xanh đại dương, chữ sáng xanh và điểm nhấn ngọc bích.',
      cardSampleStyle: {
        background: 'linear-gradient(145deg, #101C38 0%, #0A1128 50%, #050B14 100%)',
        borderRadius: '14px',
        border: '1px solid rgba(56, 189, 248, 0.35)',
        boxShadow: '0 18px 38px rgba(5, 11, 20, 0.75), inset 0 1px 2px rgba(56, 189, 248, 0.25)',
        color: '#E2E8F0',
      },
      miniPreviewWrapStyle: {
        background: 'linear-gradient(145deg, #101C38 0%, #050B14 100%)',
        borderColor: 'rgba(56, 189, 248, 0.45)',
      },
      miniTabStyle: {
        background: '#101C38',
        color: '#E2E8F0',
        borderColor: 'rgba(56, 189, 248, 0.35)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #06B6D4 0%, #0284C7 100%)',
        color: '#FFFFFF',
      },
      badgeColorClass: 'bg-[#101C38] text-sky-200 border-sky-400/40',
    },
    background: {
      id: 'deep-ocean',
      presetId: 'theme-bg-deep-ocean',
      label: 'Nền Biển Sâu Thẳm Xanh',
      themeMode: 'dark',
      imagePath: '',
      mediaKey: 'deep-ocean',
      fallbackGradient:
        'radial-gradient(circle at 20% 20%, rgba(6, 182, 212, 0.18) 0%, transparent 55%), radial-gradient(circle at 80% 80%, rgba(56, 189, 248, 0.14) 0%, transparent 60%), linear-gradient(145deg, #0A1128 0%, #050B14 50%, #030712 100%)',
      overlayBg: 'rgba(5, 11, 20, 0.22)',
    },
    cardSpec: {
      surfaceColorHex: '#0D1C38',
      surfaceColorNameVi: 'Xanh thẳm đại dương',
      surfaceColorNameEn: 'Abyssal Navy',
      primaryColorHex: '#38BDF8',
      primaryColorNameVi: 'Lam Sonar sáng',
      primaryColorNameEn: 'Sonar Cyan',
      defaultCardEffect: 'glow',
      cardEffectKindVi: 'Nổi phát sáng biển sâu',
      cardEffectKindEn: 'Sonar Aura Glow',
      cardEffectDescVi: 'Phát sáng viền xanh lam sâu dịu theo nhịp đại dương',
      cardEffectDescEn: 'Soft deep-sea cyan edge glow on hover',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#38BDF8',
      activeBorderClass: 'border-[#38BDF8]',
      idleBorderClass: 'border-sky-500/30 hover:border-sky-400',
      activeBadgeClass: 'bg-[#06B6D4] text-white border-sky-400',
      iconColor: '#38BDF8',
      titleTextClass: 'text-sky-200',
      bodyTextClass: 'text-slate-300',
      accentTextClass: 'text-sky-300',
      previewBorderClass: 'border-sky-400/40 border-solid',
      dividerClass: 'border-sky-400/30 border-solid',
      ctaIdleClass: 'bg-[#101C38] text-sky-200 hover:bg-[#162850] border border-sky-400/30',
      ctaActiveClass: 'bg-gradient-to-r from-[#06B6D4] to-[#0284C7] text-white shadow-xs border border-sky-400',
      toggleTrackDarkClass: 'bg-[#0A1128] border-sky-500/40',
      toggleTrackLightClass: 'bg-slate-800 border-slate-700',
      toggleThumbDarkClass: 'bg-sky-400 text-slate-950',
      toggleThumbLightClass: 'bg-sky-400 text-slate-950',
      outlineStyle: (isActive) => ({
        outline: isActive ? '2px solid #38BDF8' : '1.5px solid rgba(56, 189, 248, 0.35)',
        outlineOffset: '-6px',
      }),
      demoVideoUrl: 'https://cdn.scena.ai/project/10223/cc5a8e558d2380dc8bfb96fd26cd877e444d63b6a7036a8530abd823d6d6da63.mp4',
      gradientBars: [
        { label: 'O1', width: '92%', gradient: 'linear-gradient(90deg, #06B6D4, #38BDF8)', glow: '0 0 10px rgba(6, 182, 212, 0.4)' },
        { label: 'O2', width: '78%', gradient: 'linear-gradient(90deg, #0284C7, #06B6D4)', glow: '0 0 10px rgba(2, 132, 199, 0.4)' },
      ],
      primaryPalette: [
        { name: 'Sonar Cyan', hex: '#38BDF8' },
        { name: 'Trench Aqua', hex: '#06B6D4' },
        { name: 'Abyssal Blue', hex: '#0284C7' },
        { name: 'Deep Trench', hex: '#0A1128' },
      ],
    },
  },
  'light-deep-ocean': {
    id: 'light-deep-ocean',
    fourWordName: { vi: 'Đại Dương Xanh Sáng', en: 'Light Ocean' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 62, blurIntensity: 18 },
    defaultWallpaperId: 'theme-bg-light-deep-ocean',
    config: {
      id: 'light-deep-ocean',
      familyId: 'deep-ocean',
      familyLabel: 'Đại Dương Sâu Thẳm',
      familyLabelEn: 'Deep Abyssal Ocean Blue',
      mechanism: 'light',
      counterpartMode: 'deep-ocean',
      cardClassName: 'card-light-deep-ocean',
      name: 'Đại Dương Xanh Sáng',
      label: 'Đại Dương Xanh Sáng',
      shortBadge: 'Đại Dương Sáng',
      tagLabel: 'Đại dương sáng · Lam trời & Ngọc',
      modeLabel: 'Đại Dương Xanh Sáng',
      isDark: false,
      icon: 'sun',
      color: '#1951FC',
      desc: 'Phiên bản Sáng của Đại Dương: kính lỏng xanh lam trời trong vắt (#CBE9FD → #73BFFF), viền phản quang trắng sáng và chữ xanh navy đậm.',
      cardSampleStyle: {
        background: 'linear-gradient(145deg, rgba(115, 191, 255, 0.42), rgba(55, 129, 252, 0.30), rgba(203, 233, 253, 0.32))',
        backdropFilter: 'blur(18px) saturate(160%)',
        WebkitBackdropFilter: 'blur(18px) saturate(160%)',
        borderRadius: '14px',
        border: '1px solid rgba(255, 255, 255, 0.65)',
        boxShadow: '0 10px 26px rgba(3, 25, 91, 0.14), inset 0 1px 2px rgba(255, 255, 255, 0.80)',
        color: '#03195B',
      },
      miniPreviewWrapStyle: {
        background: 'linear-gradient(145deg, #CBE9FD 0%, #73BFFF 100%)',
        borderColor: 'rgba(255, 255, 255, 0.72)',
      },
      miniTabStyle: {
        background: 'rgba(255, 255, 255, 0.68)',
        color: '#03195B',
        borderColor: 'rgba(255, 255, 255, 0.80)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #1951FC 0%, #3781FC 100%)',
        color: '#FFFFFF',
      },
      badgeColorClass: 'bg-sky-50 text-[#0B2CB1] border-sky-300/60',
    },
    background: {
      id: 'light-deep-ocean',
      presetId: 'theme-bg-light-deep-ocean',
      label: 'Nền Đại Dương Xanh Lam Trời Sáng',
      themeMode: 'light',
      imagePath: '',
      mediaKey: 'deep-ocean',
      fallbackGradient:
        'radial-gradient(circle at 18% 20%, rgba(115, 191, 255, 0.45) 0%, transparent 55%), radial-gradient(circle at 82% 82%, rgba(55, 129, 252, 0.32) 0%, transparent 60%), linear-gradient(145deg, #CBE9FD 0%, #9BD2FE 52%, #73BFFF 100%)',
      overlayBg:
        'radial-gradient(circle at 18% 20%, rgba(224, 242, 254, 0.62) 0%, transparent 55%), radial-gradient(circle at 82% 80%, rgba(56, 189, 248, 0.36) 0%, transparent 58%), linear-gradient(145deg, rgba(203, 233, 253, 0.76) 0%, rgba(155, 210, 254, 0.66) 52%, rgba(115, 191, 255, 0.70) 100%)',
    },
    cardSpec: {
      surfaceColorHex: '#E0F2FE',
      surfaceColorNameVi: 'Kính lam đại dương sáng',
      surfaceColorNameEn: 'Daylight Ocean Glass',
      primaryColorHex: '#1951FC',
      primaryColorNameVi: 'Lam đại dương sáng',
      primaryColorNameEn: 'Ocean Cobalt',
      defaultCardEffect: 'glow',
      cardEffectKindVi: 'Kính lam biển sáng lấp lánh',
      cardEffectKindEn: 'Sunlit Ocean Refraction',
      cardEffectDescVi: 'Mặt kính đại dương xanh trời sáng dịu với viền phản quang trắng ngọc trai',
      cardEffectDescEn: 'Sunlit sky-ocean glass panels with specular white rims and navy ink contrast',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#0284C7',
      activeBorderClass: 'border-[#0284C7]',
      idleBorderClass: 'border-sky-200 hover:border-sky-400',
      activeBadgeClass: 'bg-sky-100 text-[#0369A1] border-sky-300',
      iconColor: '#0284C7',
      titleTextClass: 'text-[#0C2D48]',
      bodyTextClass: 'text-[#1E4E79]',
      accentTextClass: 'text-[#0284C7]',
      previewBorderClass: 'border-sky-300/70 border-solid',
      dividerClass: 'border-sky-200/70 border-solid',
      ctaIdleClass: 'bg-[#F0F9FF] text-[#0369A1] hover:bg-sky-100 border border-sky-200',
      ctaActiveClass: 'bg-gradient-to-r from-[#0284C7] to-[#0891B2] text-white shadow-xs border border-sky-500',
      toggleTrackDarkClass: 'bg-[#0A1128] border-sky-500/40',
      toggleTrackLightClass: 'bg-sky-100 border-sky-300',
      toggleThumbDarkClass: 'bg-sky-400 text-slate-950',
      toggleThumbLightClass: 'bg-[#0284C7] text-white',
      outlineStyle: (isActive) => ({
        outline: isActive ? '2px solid #0284C7' : '1.5px solid rgba(2, 132, 199, 0.28)',
        outlineOffset: '-6px',
      }),
      demoVideoUrl: 'https://cdn.scena.ai/project/10223/cc5a8e558d2380dc8bfb96fd26cd877e444d63b6a7036a8530abd823d6d6da63.mp4',
      gradientBars: [
        { label: 'Lagoon', width: '92%', gradient: 'linear-gradient(90deg, #0284C7, #06B6D4)' },
        { label: 'Coral Reef', width: '78%', gradient: 'linear-gradient(90deg, #0891B2, #38BDF8)' },
      ],
      primaryPalette: [
        { name: 'Lagoon Mist', hex: '#F0F9FF' },
        { name: 'Pacific Blue', hex: '#0284C7' },
        { name: 'Reef Aqua', hex: '#0891B2' },
        { name: 'Marine Ink', hex: '#0C2D48' },
      ],
    },
  },
  'neumorphism-soft-ui': {
    id: 'neumorphism-soft-ui',
    fourWordName: { vi: 'Neumorphism Sáng', en: 'Light Neumorphism' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 100, blurIntensity: 0 },
    defaultWallpaperId: 'theme-bg-neumorphism-soft-ui',
    config: {
      id: 'neumorphism-soft-ui',
      familyId: 'neumorphism-soft-ui',
      familyLabel: 'Neumorphism Soft UI',
      familyLabelEn: 'Neumorphism Soft UI',
      mechanism: 'light',
      counterpartMode: 'dark-neumorphism-soft-ui',
      cardClassName: 'card-neumorphism-soft-ui',
      name: 'Neumorphism Sáng',
      label: 'Neumorphism Sáng',
      shortBadge: 'Neumorphism Sáng',
      tagLabel: 'Soft UI lì · Sáng · Bóng kép',
      modeLabel: 'Neumorphism Sáng',
      isDark: false,
      icon: 'layers',
      color: '#4F46E5',
      desc: 'Bề mặt lì đồng màu nền (#E0E5EC) không viền, bo góc rộng, đùn nổi & lún chìm bằng cặp bóng mềm kép, tương phản chữ rõ nét và một sắc nhấn chính bão hòa.',
      cardSampleStyle: {
        background: '#E0E5EC',
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
        borderRadius: '22px',
        border: 'none',
        boxShadow:
          '-6px -6px 12px rgba(255, 255, 255, 0.85), 6px 6px 12px rgba(163, 177, 198, 0.6)',
        color: '#1E293B',
      },
      miniPreviewWrapStyle: {
        background: '#E0E5EC',
        borderWidth: '0px',
        borderColor: 'transparent',
        boxShadow:
          'inset -4px -4px 8px rgba(255, 255, 255, 0.85), inset 4px 4px 8px rgba(163, 177, 198, 0.6)',
      },
      miniTabStyle: {
        background: '#E0E5EC',
        color: '#1E293B',
        borderWidth: '0px',
        borderColor: 'transparent',
        boxShadow:
          '-3px -3px 6px rgba(255, 255, 255, 0.85), 3px 3px 6px rgba(163, 177, 198, 0.55)',
      },
      miniBtnStyle: {
        background: '#4F46E5',
        color: '#FFFFFF',
        boxShadow:
          '-3px -3px 8px rgba(255, 255, 255, 0.82), 4px 4px 10px rgba(79, 70, 229, 0.35)',
      },
      badgeColorClass: 'bg-[#E0E5EC] text-[#3730A3] border-0',
    },
    background: {
      id: 'neumorphism-soft-ui',
      presetId: 'theme-bg-neumorphism-soft-ui',
      label: 'Nền Lì Đùn Nổi Neumorphism Sáng (#E0E5EC)',
      themeMode: 'light',
      imagePath: '',
      fallbackGradient:
        'radial-gradient(circle at 18% 18%, rgba(255, 255, 255, 0.65) 0%, transparent 46%), radial-gradient(circle at 82% 82%, rgba(163, 177, 198, 0.42) 0%, transparent 50%), radial-gradient(circle at 78% 20%, rgba(79, 70, 229, 0.06) 0%, transparent 44%), linear-gradient(145deg, #E6EBF2 0%, #E0E5EC 50%, #D8DFE8 100%)',
      overlayBg: 'transparent',
    },
    cardSpec: {
      surfaceColorHex: '#E0E5EC',
      surfaceColorNameVi: 'Xám xanh lì Soft UI',
      surfaceColorNameEn: 'Matte Soft Grey-Blue',
      primaryColorHex: '#4F46E5',
      primaryColorNameVi: 'Chàm bão hòa',
      primaryColorNameEn: 'Saturated Indigo',
      defaultCardEffect: 'inset',
      cardEffectKindVi: 'Đùn nổi & lún chìm không viền',
      cardEffectKindEn: 'Borderless Raised & Inset',
      cardEffectDescVi: 'Bề mặt lì đồng màu nền, đùn nổi kép và lún chìm khi nhấn, không viền',
      cardEffectDescEn: 'Uniform matte surface with dual soft raised/inset shadows and zero borders',
    },
    visualMeta: {
      radius: '22px',
      activeRingColor: '#4F46E5',
      activeBorderClass: 'border-0',
      idleBorderClass: 'border-0',
      activeBadgeClass:
        'bg-[#E0E5EC] text-[#3730A3] border-0 shadow-[-4px_-4px_8px_rgba(255,255,255,0.85),4px_4px_8px_rgba(163,177,198,0.6)]',
      iconColor: '#4F46E5',
      titleTextClass: 'text-[#1E293B]',
      bodyTextClass: 'text-[#334155]',
      accentTextClass: 'text-[#3730A3]',
      previewBorderClass: 'border-0',
      dividerClass: 'border-0',
      ctaIdleClass:
        'bg-[#E0E5EC] text-[#1E293B] hover:text-[#3730A3] border-0 shadow-[-6px_-6px_12px_rgba(255,255,255,0.85),6px_6px_12px_rgba(163,177,198,0.6)] active:shadow-[inset_-6px_-6px_12px_rgba(255,255,255,0.85),inset_6px_6px_12px_rgba(163,177,198,0.6)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]',
      ctaActiveClass:
        'bg-[#4F46E5] text-white border-0 shadow-[-4px_-4px_10px_rgba(255,255,255,0.82),5px_5px_12px_rgba(79,70,229,0.36)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]',
      toggleTrackDarkClass: 'bg-[#E0E5EC] border-0',
      toggleTrackLightClass: 'bg-[#4F46E5] border-0',
      toggleThumbDarkClass: 'bg-[#E0E5EC] text-[#334155]',
      toggleThumbLightClass: 'bg-[#FFFFFF] text-[#4F46E5]',
      demoVideoUrl: 'https://cdn.dribbble.com/userupload/13498087/file/original-b120f6a1a15d71e493f8d4b2d13b0296.mp4',
      gradientBars: [
        { label: 'Accent', width: '84%', gradient: '#4F46E5' },
        { label: 'Matte', width: '68%', gradient: '#6366F1' },
      ],
      primaryPalette: [
        { name: 'Matte Base', hex: '#E0E5EC' },
        { name: 'Primary Indigo', hex: '#4F46E5' },
        { name: 'Soft Shadow', hex: '#A3B1C6' },
        { name: 'Slate Ink', hex: '#1E293B' },
      ],
    },
  },
  'dark-neumorphism-soft-ui': {
    id: 'dark-neumorphism-soft-ui',
    fourWordName: { vi: 'Neumorphism Tối', en: 'Dark Neumorphism' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 100, blurIntensity: 0 },
    defaultWallpaperId: 'theme-bg-dark-neumorphism-soft-ui',
    config: {
      id: 'dark-neumorphism-soft-ui',
      familyId: 'neumorphism-soft-ui',
      familyLabel: 'Neumorphism Soft UI',
      familyLabelEn: 'Neumorphism Soft UI',
      mechanism: 'dark',
      counterpartMode: 'neumorphism-soft-ui',
      cardClassName: 'card-dark-neumorphism-soft-ui',
      name: 'Neumorphism Tối',
      label: 'Neumorphism Tối',
      shortBadge: 'Neumorphism Tối',
      tagLabel: 'Soft UI lì · Tối #202633 · Bóng kép',
      modeLabel: 'Neumorphism Tối',
      isDark: true,
      icon: 'moon',
      color: '#7185FF',
      desc: 'Phiên bản Tối của Neumorphism (#202633): bề mặt lì than chì không viền, cặp bóng đùn nổi tối sâu–sáng nhẹ êm dịu mắt.',
      cardSampleStyle: {
        background: '#202633',
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
        borderRadius: '22px',
        border: 'none',
        boxShadow:
          '-6px -6px 12px rgba(55, 66, 85, 0.55), 6px 6px 12px rgba(10, 14, 22, 0.70)',
        color: '#E6ECF5',
      },
      miniPreviewWrapStyle: {
        background: '#202633',
        borderWidth: '0px',
        borderColor: 'transparent',
        boxShadow:
          'inset -4px -4px 8px rgba(55, 66, 85, 0.40), inset 4px 4px 8px rgba(10, 14, 22, 0.65)',
      },
      miniTabStyle: {
        background: '#202633',
        color: '#E6ECF5',
        borderWidth: '0px',
        borderColor: 'transparent',
        boxShadow:
          '-3px -3px 6px rgba(55, 66, 85, 0.50), 3px 3px 6px rgba(10, 14, 22, 0.65)',
      },
      miniBtnStyle: {
        background: '#7185FF',
        color: '#10141D',
        boxShadow:
          '-3px -3px 8px rgba(55, 66, 85, 0.50), 4px 4px 10px rgba(10, 14, 22, 0.72)',
      },
      badgeColorClass: 'bg-[#202633] text-[#7185FF] border-0',
    },
    background: {
      id: 'dark-neumorphism-soft-ui',
      presetId: 'theme-bg-dark-neumorphism-soft-ui',
      label: 'Nền Lì Đùn Nổi Neumorphism Tối (#202633)',
      themeMode: 'dark',
      imagePath: '',
      fallbackGradient:
        'radial-gradient(circle at 18% 18%, rgba(55, 66, 85, 0.42) 0%, transparent 48%), radial-gradient(circle at 84% 84%, rgba(10, 14, 22, 0.62) 0%, transparent 52%), radial-gradient(circle at 80% 18%, rgba(113, 133, 255, 0.08) 0%, transparent 46%), linear-gradient(145deg, #252C3B 0%, #202633 50%, #1A1F2B 100%)',
      overlayBg: 'transparent',
    },
    cardSpec: {
      surfaceColorHex: '#202633',
      surfaceColorNameVi: 'Than chì lì Soft UI (#202633)',
      surfaceColorNameEn: 'Matte Slate Soft UI (#202633)',
      primaryColorHex: '#7185FF',
      primaryColorNameVi: 'Chàm sáng & Ngọc Cyan',
      primaryColorNameEn: 'Luminous Indigo & Cyan',
      defaultCardEffect: 'inset',
      cardEffectKindVi: 'Đùn nổi & lún chìm tối không viền',
      cardEffectKindEn: 'Dark Borderless Raised & Inset',
      cardEffectDescVi: 'Bề mặt lì tối #202633 không viền, cặp bóng tối sâu–sáng nhẹ đùn nổi mượt mà',
      cardEffectDescEn: 'Dark #202633 borderless matte surface with soft extruded and inset dual shadows',
    },
    visualMeta: {
      radius: '22px',
      activeRingColor: '#818CF8',
      activeBorderClass: 'border-0',
      idleBorderClass: 'border-0',
      activeBadgeClass:
        'bg-[#1E2430] text-[#A5B4FC] border-0 shadow-[-4px_-4px_8px_rgba(45,55,72,0.55),4px_4px_10px_rgba(8,11,16,0.85)]',
      iconColor: '#818CF8',
      titleTextClass: 'text-[#F1F5F9]',
      bodyTextClass: 'text-[#CBD5E1]',
      accentTextClass: 'text-[#A5B4FC]',
      previewBorderClass: 'border-0',
      dividerClass: 'border-0',
      ctaIdleClass:
        'bg-[#1E2430] text-[#F1F5F9] hover:text-[#A5B4FC] border-0 shadow-[-5px_-5px_10px_rgba(45,55,72,0.52),5px_5px_12px_rgba(8,11,16,0.85)] active:shadow-[inset_-4px_-4px_8px_rgba(45,55,72,0.5),inset_4px_4px_8px_rgba(8,11,16,0.85)]',
      ctaActiveClass:
        'bg-[#6366F1] text-white border-0 shadow-[-4px_-4px_10px_rgba(45,55,72,0.45),5px_5px_12px_rgba(8,11,16,0.85)]',
      toggleTrackDarkClass: 'bg-[#171C26] border-0',
      toggleTrackLightClass: 'bg-[#6366F1] border-0',
      toggleThumbDarkClass: 'bg-[#252D3D] text-[#A5B4FC]',
      toggleThumbLightClass: 'bg-[#FFFFFF] text-[#4F46E5]',
      demoVideoUrl: 'https://cdn.dribbble.com/userupload/18230475/file/original-d7ab36998c2277e97c1996d837a4673c.mp4',
      gradientBars: [
        { label: 'Dark Neu', width: '86%', gradient: 'linear-gradient(90deg, #6366F1, #818CF8)' },
        { label: 'Soft Slate', width: '70%', gradient: 'linear-gradient(90deg, #38BDF8, #6366F1)' },
      ],
      primaryPalette: [
        { name: 'Dark Clay', hex: '#1E2430' },
        { name: 'Electric Indigo', hex: '#6366F1' },
        { name: 'Deep Shadow', hex: '#0D1017' },
        { name: 'Soft Frost', hex: '#F1F5F9' },
      ],
    },
  },
  'flat-soft-ui': {
    id: 'flat-soft-ui',
    fourWordName: { vi: 'Giao diện giấy phẳng', en: 'Flat Paper' },
    nativeSurfaceDepth: 'flat',
    defaultGlass: { cardOpacity: 100, blurIntensity: 0 },
    defaultWallpaperId: 'theme-bg-flat-soft-ui',
    config: {
      id: 'flat-soft-ui',
      familyId: 'flat-soft-ui',
      familyLabel: 'Giao diện giấy phẳng',
      familyLabelEn: 'Flat White Paper',
      mechanism: 'light',
      counterpartMode: 'dark-flat-soft-ui',
      cardClassName: 'card-flat-soft-ui',
      name: 'Giao diện giấy phẳng',
      label: 'Giao diện giấy phẳng',
      shortBadge: 'Giao diện giấy phẳng',
      tagLabel: 'Giấy trắng phẳng · Bề mặt mờ mịn · Sáng',
      modeLabel: 'Giao diện giấy phẳng',
      isDark: false,
      icon: 'file-text',
      color: '#4F46E5',
      desc: 'Chất liệu giấy trắng phẳng (#FFFFFF / #FAF9F6) mờ mịn không xuyên thấu, viền mảnh sắc nét và chữ mực rõ ràng đồng bộ từ header, thẻ chính, footer đến mọi nút bấm.',
      cardSampleStyle: {
        background: '#FFFFFF',
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
        borderRadius: '14px',
        border: '1px solid #DFDDD6',
        boxShadow: '0 1px 2px rgba(28, 25, 23, 0.05)',
        color: '#1C1917',
      },
      miniPreviewWrapStyle: {
        background: '#F5F4F0',
        borderColor: '#E2E0D8',
        borderWidth: '1px',
      },
      miniTabStyle: {
        background: '#FFFFFF',
        color: '#1C1917',
        borderColor: '#DFDDD6',
      },
      miniBtnStyle: {
        background: '#FFFFFF',
        color: '#1C1917',
      },
      badgeColorClass: 'bg-[#FFFFFF] text-[#1C1917] border-[#DFDDD6]',
    },
    background: {
      id: 'flat-soft-ui',
      presetId: 'theme-bg-flat-soft-ui',
      label: 'Nền Giấy Trắng Phẳng',
      themeMode: 'light',
      imagePath: '',
      mediaKey: 'flat-soft-ui',
      fallbackGradient:
        'linear-gradient(180deg, #FAF9F6 0%, #F5F4F0 52%, #EFECE5 100%)',
      overlayBg: 'rgba(250, 249, 246, 0.04)',
    },
    cardSpec: {
      surfaceColorHex: '#FFFFFF',
      surfaceColorNameVi: 'Giấy trắng phẳng mờ mịn',
      surfaceColorNameEn: 'Flat White Paper',
      primaryColorHex: '#4F46E5',
      primaryColorNameVi: 'Mực Chàm trên Giấy Trắng Phẳng',
      primaryColorNameEn: 'Indigo Ink on Flat White Paper',
      defaultCardEffect: 'static',
      cardEffectKindVi: 'Giấy trắng phẳng thuần chất',
      cardEffectKindEn: 'Pure Flat Paper',
      cardEffectDescVi: 'Chất liệu giấy trắng phẳng mịn không xuyên thấu, viền mảnh sắc nét và hệ nút bấm phẳng đồng bộ',
      cardEffectDescEn: 'Opaque flat white paper sheets with crisp hairline edges and flat tactile buttons',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#4F46E5',
      activeBorderClass: 'border-[#4F46E5]',
      idleBorderClass: 'border-[#E2E0D8] hover:border-[#C5C1B5]',
      activeBadgeClass: 'bg-[#F6F5F0] text-[#1C1917] border-[#D6D3C9]',
      iconColor: '#1C1917',
      titleTextClass: 'text-[#1C1917]',
      bodyTextClass: 'text-[#44403C]',
      accentTextClass: 'text-[#4F46E5]',
      previewBorderClass: 'border-[#E2E0D8]',
      dividerClass: 'border-[#E7E5DE]',
      ctaIdleClass: 'bg-[#FFFFFF] text-[#1C1917] hover:bg-[#F6F5F0] border border-[#DCD9D0]',
      ctaActiveClass: 'bg-[#1C1917] text-[#FFFFFF] border border-[#1C1917]',
      toggleTrackDarkClass: 'bg-[#1C1917] border-[#44403C]',
      toggleTrackLightClass: 'bg-[#F5F4F0] border-[#DCD9D0]',
      toggleThumbDarkClass: 'bg-[#292524] text-[#FFFFFF]',
      toggleThumbLightClass: 'bg-[#FFFFFF] text-[#1C1917]',
      demoVideoUrl: 'https://cdn.dribbble.com/userupload/13498087/file/original-b120f6a1a15d71e493f8d4b2d13b0296.mp4',
      gradientBars: [
        { label: 'Paper White', width: '92%', gradient: 'linear-gradient(90deg, #FFFFFF, #FAF9F6)' },
        { label: 'Paper Edge', width: '78%', gradient: 'linear-gradient(90deg, #EFECE5, #E2E0D8)' },
        { label: 'Ink Accent', width: '64%', gradient: 'linear-gradient(90deg, #1C1917, #4F46E5)' },
      ],
      primaryPalette: [
        { name: 'Pure Paper', hex: '#FFFFFF' },
        { name: 'Warm Cotton', hex: '#FAF9F6' },
        { name: 'Paper Edge', hex: '#E2E0D8' },
        { name: 'Ink Slate', hex: '#1C1917' },
      ],
    },
  },
  'dark-flat-soft-ui': {
    id: 'dark-flat-soft-ui',
    fourWordName: { vi: 'Giao Diện Phẳng Tối', en: 'Dark Flat' },
    nativeSurfaceDepth: 'flat',
    defaultGlass: { cardOpacity: 96, blurIntensity: 0 },
    defaultWallpaperId: 'theme-bg-dark-flat-soft-ui',
    config: {
      id: 'dark-flat-soft-ui',
      familyId: 'flat-soft-ui',
      familyLabel: 'Giao diện giấy phẳng',
      familyLabelEn: 'Flat White Paper',
      mechanism: 'dark',
      counterpartMode: 'flat-soft-ui',
      cardClassName: 'card-dark-flat-soft-ui',
      name: 'Giao Diện Phẳng Tối',
      label: 'Giao Diện Phẳng Tối',
      shortBadge: 'Giao Diện Phẳng Tối',
      tagLabel: 'Bề mặt phẳng · 14 Sắc màu · Tối',
      modeLabel: 'Giao Diện Phẳng Tối',
      isDark: true,
      icon: 'moon',
      color: '#818CF8',
      desc: 'Mặt tối nhung êm dịu (#131B2A) không gây chói mắt, viền mảnh phối 14 sắc màu Thư ngỏ nổi bật và độ tương phản chữ sắc nét.',
      cardSampleStyle: {
        background: 'rgba(19, 27, 42, 0.94)',
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
        borderRadius: '14px',
        border: '1px solid rgba(148, 163, 184, 0.16)',
        boxShadow:
          '0 4px 20px -2px rgba(0, 0, 0, 0.45), 0 10px 30px -4px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
        color: '#F8FAFC',
      },
      miniPreviewWrapStyle: {
        background: '#0B0F17',
        borderColor: 'rgba(148, 163, 184, 0.20)',
        borderWidth: '1px',
      },
      miniTabStyle: {
        background: '#161F30',
        color: '#F8FAFC',
        borderColor: 'rgba(148, 163, 184, 0.20)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #818CF8 0%, #C084FC 55%, #F472B6 100%)',
        color: '#0A0E17',
      },
      badgeColorClass: 'bg-[#161F30] text-[#A5B4FC] border-slate-700/60 shadow-sm',
    },
    background: {
      id: 'dark-flat-soft-ui',
      presetId: 'theme-bg-dark-flat-soft-ui',
      label: 'Nền Phẳng Mềm Đêm Tối',
      themeMode: 'dark',
      imagePath: '',
      mediaKey: 'dark-flat-soft-ui',
      fallbackGradient:
        'radial-gradient(circle at 16% 16%, rgba(30, 41, 59, 0.45) 0%, transparent 50%), radial-gradient(circle at 84% 84%, rgba(15, 23, 42, 0.65) 0%, transparent 52%), linear-gradient(135deg, #0A0E17 0%, #0F172A 50%, #060911 100%)',
      overlayBg: 'rgba(10, 14, 23, 0.15)',
    },
    cardSpec: {
      surfaceColorHex: '#131B2A',
      surfaceColorNameVi: 'Xám đêm phẳng lì',
      surfaceColorNameEn: 'Obsidian Flat Matte',
      primaryColorHex: '#818CF8',
      primaryColorNameVi: '14 Sắc Màu Thư Ngỏ (Chàm Sáng)',
      primaryColorNameEn: '14-Color Letter Spectrum (Luminous Indigo)',
      defaultCardEffect: 'static',
      cardEffectKindVi: 'Phẳng tối êm dịu',
      cardEffectKindEn: 'Dark Flat Matte',
      cardEffectDescVi: 'Bề mặt phẳng tối mịn chống chói, tương phản sắc nét cùng bảng 14 màu Thư ngỏ',
      cardEffectDescEn: 'Smooth low-glare dark flat plane with 14-hue Open Letter accents',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#6366F1',
      activeBorderClass: 'border-[#6366F1]',
      idleBorderClass: 'border-slate-700/60 hover:border-indigo-400/60',
      activeBadgeClass: 'bg-[#1E293B] text-[#A5B4FC] border-indigo-500/30 shadow-xs',
      iconColor: '#818CF8',
      titleTextClass: 'text-[#F8FAFC]',
      bodyTextClass: 'text-[#CBD5E1]',
      accentTextClass: 'text-[#818CF8]',
      previewBorderClass: 'border-slate-700/60',
      dividerClass: 'border-slate-800',
      ctaIdleClass: 'bg-[#1E293B] text-[#CBD5E1] hover:text-white border border-slate-700/60 shadow-xs',
      ctaActiveClass: 'bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white shadow-xs border border-indigo-400/50',
      toggleTrackDarkClass: 'bg-[#0A0E17] border-slate-700/60',
      toggleTrackLightClass: 'bg-[#6366F1] border-indigo-400',
      toggleThumbDarkClass: 'bg-[#1E293B] text-[#A5B4FC]',
      toggleThumbLightClass: 'bg-[#F8FAFC] text-[#0F172A]',
      demoVideoUrl: 'https://cdn.dribbble.com/userupload/18230475/file/original-d7ab36998c2277e97c1996d837a4673c.mp4',
      gradientBars: [
        { label: 'Indigo', width: '92%', gradient: 'linear-gradient(90deg, #6366F1, #818CF8)' },
        { label: 'Sky', width: '80%', gradient: 'linear-gradient(90deg, #38BDF8, #60A5FA)' },
        { label: 'Mint', width: '68%', gradient: 'linear-gradient(90deg, #2DD4BF, #34D399)' },
      ],
      primaryPalette: [
        { name: 'Soft Indigo', hex: '#6366F1' },
        { name: 'Sky Slate', hex: '#38BDF8' },
        { name: 'Mint Emerald', hex: '#2DD4BF' },
        { name: 'Obsidian Matte', hex: '#0F172A' },
      ],
    },
  },
  'color-flat-soft-ui': {
    id: 'color-flat-soft-ui',
    paletteKind: 'flat-studio',
    fourWordName: { vi: 'Giao Diện Phẳng Màu', en: 'Color Flat' },
    nativeSurfaceDepth: 'flat',
    defaultGlass: { cardOpacity: 96, blurIntensity: 0 },
    defaultWallpaperId: 'theme-bg-color-flat-soft-ui',
    config: {
      id: 'color-flat-soft-ui',
      familyId: 'flat-soft-ui',
      familyLabel: 'Giao diện giấy phẳng',
      familyLabelEn: 'Flat White Paper',
      mechanism: 'color',
      counterpartMode: 'flat-soft-ui',
      cardClassName: 'card-color-flat-soft-ui',
      name: 'Giao Diện Phẳng Màu',
      label: 'Giao Diện Phẳng Màu',
      shortBadge: 'Giao Diện Phẳng Màu',
      tagLabel: 'Phẳng màu · 20 Mã màu Studio & 12 Module',
      modeLabel: 'Giao Diện Phẳng Màu',
      isDark: true,
      icon: 'palette',
      color: '#8B5CF6',
      desc: 'Giao diện phẳng màu xây dựng từ nền tối #090D16, thẻ #111827, sub-card phủ #0000004D kết hợp 4 sắc Studio (Violet, Indigo, Cyan, Emerald) và 12 mã màu module SDP → POS.',
      cardSampleStyle: {
        background: '#111827',
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
        borderRadius: '14px',
        border: '1px solid rgba(139, 92, 246, 0.36)',
        boxShadow:
          '0 8px 24px -4px rgba(9, 13, 22, 0.56), inset 0 1px 0 rgba(244, 247, 251, 0.08)',
        color: '#F4F7FB',
      },
      miniPreviewWrapStyle: {
        background: '#090D16',
        borderColor: 'rgba(139, 92, 246, 0.36)',
        borderWidth: '1px',
      },
      miniTabStyle: {
        background: 'rgba(0, 0, 0, 0.30)',
        color: '#F4F7FB',
        borderColor: 'rgba(93, 195, 200, 0.35)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #8B5CF6 0%, #4F46E5 52%, #06B6D4 100%)',
        color: '#F4F7FB',
      },
      badgeColorClass: 'bg-[#111827] text-[#FFDF25] border-[#8B5CF6]/45 shadow-sm',
    },
    background: {
      id: 'color-flat-soft-ui',
      presetId: 'theme-bg-color-flat-soft-ui',
      label: 'Nền Phẳng Màu Studio 12 Module (#090D16)',
      themeMode: 'color',
      imagePath: '',
      mediaKey: 'dark-flat-soft-ui',
      fallbackGradient:
        'radial-gradient(ellipse 56% 48% at 14% 16%, rgba(139, 92, 246, 0.28) 0%, transparent 56%), radial-gradient(ellipse 54% 48% at 86% 18%, rgba(6, 182, 212, 0.24) 0%, transparent 56%), radial-gradient(ellipse 52% 46% at 78% 84%, rgba(230, 76, 114, 0.22) 0%, transparent 54%), radial-gradient(ellipse 48% 44% at 18% 82%, rgba(16, 185, 129, 0.20) 0%, transparent 52%), linear-gradient(145deg, #090D16 0%, #0D1322 52%, #090D16 100%)',
      overlayBg:
        'radial-gradient(circle at 14% 16%, rgba(139, 92, 246, 0.30) 0%, transparent 52%), radial-gradient(circle at 86% 18%, rgba(6, 182, 212, 0.26) 0%, transparent 52%), radial-gradient(circle at 78% 84%, rgba(230, 76, 114, 0.24) 0%, transparent 52%), radial-gradient(circle at 18% 82%, rgba(16, 185, 129, 0.22) 0%, transparent 50%), linear-gradient(145deg, rgba(9, 13, 22, 0.62) 0%, rgba(13, 19, 34, 0.56) 100%)',
    },
    cardSpec: {
      surfaceColorHex: '#111827',
      surfaceColorNameVi: 'Card Glass Dark (#111827) · Canvas #090D16',
      surfaceColorNameEn: 'Card Glass Dark (#111827) · Base #090D16',
      primaryColorHex: '#8B5CF6',
      primaryColorNameVi: 'Studio Violet & 12 Mã Màu Module',
      primaryColorNameEn: 'Studio Violet & 12-Module Spectrum',
      defaultCardEffect: 'static',
      cardEffectKindVi: 'Phẳng màu phân mã 12 module',
      cardEffectKindEn: '12-Module Flat Color Coded',
      cardEffectDescVi: 'Bề mặt phẳng tối #111827 với sub-card phủ #0000004D và dải 12 sắc màu SDP → POS',
      cardEffectDescEn: 'Crisp matte #111827 cards with #0000004D sub-card overlays and 12 enterprise accent hues',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#8B5CF6',
      activeBorderClass: 'border-[#8B5CF6]',
      idleBorderClass: 'border-white/15 hover:border-[#06B6D4]/70',
      activeBadgeClass: 'bg-[#111827] text-[#FFDF25] border-[#8B5CF6]/55 shadow-xs',
      iconColor: '#8B5CF6',
      titleTextClass: 'text-[#F4F7FB]',
      bodyTextClass: 'text-[#CBD5E1]',
      accentTextClass: 'text-[#06B6D4]',
      previewBorderClass: 'border-white/15',
      dividerClass: 'border-white/12',
      ctaIdleClass: 'bg-[#111827] text-[#F4F7FB] hover:bg-[#1E293B] border border-white/15',
      ctaActiveClass: 'bg-gradient-to-r from-[#8B5CF6] via-[#4F46E5] to-[#06B6D4] text-white font-bold border border-[#8B5CF6]/60',
      toggleTrackDarkClass: 'bg-[#090D16] border-white/15',
      toggleTrackLightClass: 'bg-[#F4F7FB] border-slate-300',
      toggleThumbDarkClass: 'bg-[#8B5CF6] text-white',
      toggleThumbLightClass: 'bg-[#4F46E5] text-white',
      demoVideoUrl: 'https://cdn.dribbble.com/userupload/18230475/file/original-d7ab36998c2277e97c1996d837a4673c.mp4',
      gradientBars: [
        { label: 'Studio', width: '96%', gradient: 'linear-gradient(90deg, #8B5CF6, #4F46E5, #06B6D4, #10B981)' },
        { label: 'Modules 01–06', width: '88%', gradient: 'linear-gradient(90deg, #FFDF25, #5DC3C8, #E64C72, #1480C0, #F05A36, #A3D43A)' },
        { label: 'Modules 07–12', width: '80%', gradient: 'linear-gradient(90deg, #0D9488, #2563EB, #EC7D21, #A78BFA, #6353B5, #3BB8E6)' },
      ],
      primaryPalette: [
        { name: 'Dark Canvas Base', hex: '#090D16' },
        { name: 'Light Canvas Base', hex: '#F4F7FB' },
        { name: 'Card Glass Dark', hex: '#111827' },
        { name: 'Sub-Card Overlay', hex: '#0000004D' },
        { name: 'Studio Violet', hex: '#8B5CF6' },
        { name: 'Cyber Indigo', hex: '#4F46E5' },
        { name: 'Electric Cyan', hex: '#06B6D4' },
        { name: 'Emerald Success', hex: '#10B981' },
        { name: '01 · SDP Gold', hex: '#FFDF25' },
        { name: '02 · ERP Teal', hex: '#5DC3C8' },
        { name: '03 · CRM Rose', hex: '#E64C72' },
        { name: '04 · HRM Azure', hex: '#1480C0' },
        { name: '05 · BPM Coral', hex: '#F05A36' },
        { name: '06 · OKR Lime', hex: '#A3D43A' },
        { name: '07 · CLP Emerald', hex: '#0D9488' },
        { name: '08 · LMS Cobalt', hex: '#2563EB' },
        { name: '09 · CSC Amber', hex: '#EC7D21' },
        { name: '10 · BI Lavender', hex: '#A78BFA' },
        { name: '11 · AI Iris', hex: '#6353B5' },
        { name: '12 · POS Sky', hex: '#3BB8E6' },
      ],
    },
  },
  'soft-elevated-ui': {
    id: 'soft-elevated-ui',
    fourWordName: { vi: 'Giao Diện Nổi Sáng', en: 'Soft Elevated Light' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 78, blurIntensity: 18 },
    defaultWallpaperId: 'theme-bg-flat-soft-ui',
    config: {
      id: 'soft-elevated-ui',
      familyId: 'soft-elevated-ui',
      familyLabel: 'Giao Diện Nổi Mềm',
      familyLabelEn: 'Soft Elevated Glass',
      mechanism: 'light',
      counterpartMode: 'dark-soft-elevated-ui',
      cardClassName: 'card-soft-elevated-ui',
      name: 'Giao Diện Nổi Mềm Sáng',
      label: 'Giao Diện Nổi Mềm Sáng',
      shortBadge: 'Nổi Mềm Sáng',
      tagLabel: 'Glass Layer Card · 14 Sắc màu · Sáng',
      modeLabel: 'Giao Diện Nổi Mềm Sáng',
      isDark: false,
      icon: 'layers',
      color: '#4F46E5',
      desc: 'Kế thừa bảng màu Phẳng Mềm tinh khiết kết hợp hiệu ứng Glass Layer Card kính mờ nổi khối đa tầng, viền sáng ánh quang học và bóng đổ bồng bềnh.',
      cardSampleStyle: {
        background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.84) 0%, rgba(248, 250, 252, 0.72) 100%)',
        backdropFilter: 'blur(18px) saturate(165%)',
        WebkitBackdropFilter: 'blur(18px) saturate(165%)',
        borderRadius: '14px',
        border: '1px solid rgba(255, 255, 255, 0.88)',
        boxShadow:
          '0 12px 28px -8px rgba(15, 23, 42, 0.11), 0 4px 12px -2px rgba(79, 70, 229, 0.06), inset 0 1.5px 0 rgba(255, 255, 255, 0.96)',
        color: '#0F172A',
      },
      miniPreviewWrapStyle: {
        background: 'rgba(248, 250, 252, 0.78)',
        borderColor: 'rgba(255, 255, 255, 0.85)',
        borderWidth: '1px',
      },
      miniTabStyle: {
        background: 'rgba(255, 255, 255, 0.82)',
        color: '#0F172A',
        borderColor: 'rgba(226, 232, 240, 0.90)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #4F46E5 0%, #7E22CE 55%, #DB2777 100%)',
        color: '#FFFFFF',
      },
      badgeColorClass: 'bg-white/85 text-[#4F46E5] border-white/80 shadow-sm backdrop-blur-md',
    },
    background: {
      id: 'soft-elevated-ui',
      presetId: 'theme-bg-flat-soft-ui',
      label: 'Nền Nổi Mềm Sáng Kính Mờ',
      themeMode: 'light',
      imagePath: '',
      mediaKey: 'flat-soft-ui',
      fallbackGradient:
        'radial-gradient(circle at 14% 16%, rgba(199, 210, 254, 0.45) 0%, transparent 48%), radial-gradient(circle at 86% 84%, rgba(204, 251, 241, 0.50) 0%, transparent 52%), linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 50%, #E2E8F0 100%)',
      overlayBg: 'rgba(248, 250, 252, 0.06)',
    },
    cardSpec: {
      surfaceColorHex: '#FFFFFF',
      surfaceColorNameVi: 'Kính mờ trắng nổi mềm',
      surfaceColorNameEn: 'Frosted Soft White Glass',
      primaryColorHex: '#4F46E5',
      primaryColorNameVi: '14 Sắc Màu Thư Ngỏ (Chàm Thư Ngỏ)',
      primaryColorNameEn: '14-Color Letter Spectrum (Indigo)',
      defaultCardEffect: 'float',
      cardEffectKindVi: 'Kính mờ phân lớp nổi mềm',
      cardEffectKindEn: 'Glass Layer Card Float',
      cardEffectDescVi: 'Thẻ kính mờ đa tầng L1–L3 giữ nguyên hệ màu Phẳng Mềm với viền sáng nổi khối mượt mà',
      cardEffectDescEn: 'Multi-tier frosted Glass Layer Card with Flat Soft hues and smooth floating elevation',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#4F46E5',
      activeBorderClass: 'border-[#4F46E5]',
      idleBorderClass: 'border-slate-200/80 hover:border-indigo-400',
      activeBadgeClass: 'bg-indigo-50/90 text-[#4F46E5] border-indigo-200 shadow-xs',
      iconColor: '#4F46E5',
      titleTextClass: 'text-[#0F172A]',
      bodyTextClass: 'text-[#475569]',
      accentTextClass: 'text-[#4F46E5]',
      previewBorderClass: 'border-slate-200/80',
      dividerClass: 'border-slate-200/80',
      ctaIdleClass: 'bg-white/80 text-[#4F46E5] hover:bg-white border border-slate-200/90 shadow-xs backdrop-blur-md',
      ctaActiveClass: 'bg-gradient-to-r from-[#4F46E5] to-[#3B82F6] text-white shadow-sm border border-indigo-400',
      toggleTrackDarkClass: 'bg-slate-900 border-slate-700',
      toggleTrackLightClass: 'bg-indigo-50 border-indigo-200',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#6366F1] to-[#4F46E5] text-white',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#4F46E5] to-[#3B82F6] text-white',
      demoVideoUrl: 'https://cdn.dribbble.com/userupload/13498087/file/original-b120f6a1a15d71e493f8d4b2d13b0296.mp4',
      gradientBars: [
        { label: 'Indigo', width: '88%', gradient: 'linear-gradient(90deg, #4F46E5, #6366F1)' },
        { label: 'Blue', width: '76%', gradient: 'linear-gradient(90deg, #3B82F6, #60A5FA)' },
        { label: 'Teal', width: '64%', gradient: 'linear-gradient(90deg, #0D9488, #2DD4BF)' },
      ],
      primaryPalette: [
        { name: 'Studio Indigo', hex: '#4F46E5' },
        { name: 'Azure Blue', hex: '#3B82F6' },
        { name: 'Flat Teal', hex: '#0D9488' },
        { name: 'Frosted Paper', hex: '#F8FAFC' },
      ],
    },
  },
  'dark-soft-elevated-ui': {
    id: 'dark-soft-elevated-ui',
    fourWordName: { vi: 'Giao Diện Nổi Tối', en: 'Soft Elevated Dark' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 74, blurIntensity: 18 },
    defaultWallpaperId: 'theme-bg-dark-flat-soft-ui',
    config: {
      id: 'dark-soft-elevated-ui',
      familyId: 'soft-elevated-ui',
      familyLabel: 'Giao Diện Nổi Mềm',
      familyLabelEn: 'Soft Elevated Glass',
      mechanism: 'dark',
      counterpartMode: 'soft-elevated-ui',
      cardClassName: 'card-dark-soft-elevated-ui',
      name: 'Giao Diện Nổi Mềm Tối',
      label: 'Giao Diện Nổi Mềm Tối',
      shortBadge: 'Nổi Mềm Tối',
      tagLabel: 'Glass Layer Card · 14 Sắc màu · Tối',
      modeLabel: 'Giao Diện Nổi Mềm Tối',
      isDark: true,
      icon: 'moon',
      color: '#818CF8',
      desc: 'Kế thừa bảng màu Phẳng Tối dịu mắt (#131B2A) kết hợp hiệu ứng Glass Layer Card kính mờ đêm thẳm phân tầng, viền ánh sáng đỉnh sắc nét và nổi khối sâu.',
      cardSampleStyle: {
        background: 'linear-gradient(145deg, rgba(24, 34, 54, 0.78) 0%, rgba(15, 23, 42, 0.70) 100%)',
        backdropFilter: 'blur(18px) saturate(165%)',
        WebkitBackdropFilter: 'blur(18px) saturate(165%)',
        borderRadius: '14px',
        border: '1px solid rgba(148, 163, 184, 0.24)',
        boxShadow:
          '0 14px 32px -6px rgba(2, 6, 23, 0.62), 0 4px 12px -2px rgba(99, 102, 241, 0.14), inset 0 1.5px 0 rgba(255, 255, 255, 0.14)',
        color: '#F8FAFC',
      },
      miniPreviewWrapStyle: {
        background: 'rgba(11, 15, 23, 0.80)',
        borderColor: 'rgba(148, 163, 184, 0.26)',
        borderWidth: '1px',
      },
      miniTabStyle: {
        background: 'rgba(22, 31, 48, 0.78)',
        color: '#F8FAFC',
        borderColor: 'rgba(148, 163, 184, 0.26)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #818CF8 0%, #C084FC 55%, #F472B6 100%)',
        color: '#0A0E17',
      },
      badgeColorClass: 'bg-[#161F30]/80 text-[#A5B4FC] border-slate-600/60 shadow-sm backdrop-blur-md',
    },
    background: {
      id: 'dark-soft-elevated-ui',
      presetId: 'theme-bg-dark-flat-soft-ui',
      label: 'Nền Nổi Mềm Tối Kính Mờ',
      themeMode: 'dark',
      imagePath: '',
      mediaKey: 'dark-flat-soft-ui',
      fallbackGradient:
        'radial-gradient(circle at 16% 16%, rgba(99, 102, 241, 0.22) 0%, transparent 50%), radial-gradient(circle at 84% 84%, rgba(45, 212, 191, 0.16) 0%, transparent 52%), linear-gradient(135deg, #0A0E17 0%, #0F172A 50%, #060911 100%)',
      overlayBg: 'rgba(10, 14, 23, 0.14)',
    },
    cardSpec: {
      surfaceColorHex: '#131B2A',
      surfaceColorNameVi: 'Kính mờ đêm nổi mềm',
      surfaceColorNameEn: 'Frosted Obsidian Glass',
      primaryColorHex: '#818CF8',
      primaryColorNameVi: '14 Sắc Màu Thư Ngỏ (Chàm Sáng)',
      primaryColorNameEn: '14-Color Letter Spectrum (Luminous Indigo)',
      defaultCardEffect: 'float',
      cardEffectKindVi: 'Kính mờ đêm phân lớp nổi',
      cardEffectKindEn: 'Dark Glass Layer Card',
      cardEffectDescVi: 'Thẻ kính mờ tối phân lớp L1–L3 theo bảng màu Phẳng Tối với viền sáng tinh khiết và nổi khối bồng bềnh',
      cardEffectDescEn: 'Multi-tier frosted dark Glass Layer Card with Dark Flat tones and crisp top-rim highlights',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#6366F1',
      activeBorderClass: 'border-[#6366F1]',
      idleBorderClass: 'border-slate-700/70 hover:border-indigo-400/70',
      activeBadgeClass: 'bg-[#1E293B]/85 text-[#A5B4FC] border-indigo-500/35 shadow-xs',
      iconColor: '#818CF8',
      titleTextClass: 'text-[#F8FAFC]',
      bodyTextClass: 'text-[#CBD5E1]',
      accentTextClass: 'text-[#818CF8]',
      previewBorderClass: 'border-slate-700/70',
      dividerClass: 'border-slate-800/80',
      ctaIdleClass: 'bg-[#1E293B]/80 text-[#CBD5E1] hover:text-white border border-slate-700/70 shadow-xs backdrop-blur-md',
      ctaActiveClass: 'bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white shadow-sm border border-indigo-400/50',
      toggleTrackDarkClass: 'bg-[#0A0E17] border-slate-700/60',
      toggleTrackLightClass: 'bg-[#6366F1] border-indigo-400',
      toggleThumbDarkClass: 'bg-[#1E293B] text-[#A5B4FC]',
      toggleThumbLightClass: 'bg-[#F8FAFC] text-[#0F172A]',
      demoVideoUrl: 'https://cdn.dribbble.com/userupload/18230475/file/original-d7ab36998c2277e97c1996d837a4673c.mp4',
      gradientBars: [
        { label: 'Indigo', width: '92%', gradient: 'linear-gradient(90deg, #6366F1, #818CF8)' },
        { label: 'Sky', width: '80%', gradient: 'linear-gradient(90deg, #38BDF8, #60A5FA)' },
        { label: 'Mint', width: '68%', gradient: 'linear-gradient(90deg, #2DD4BF, #34D399)' },
      ],
      primaryPalette: [
        { name: 'Soft Indigo', hex: '#6366F1' },
        { name: 'Sky Slate', hex: '#38BDF8' },
        { name: 'Mint Emerald', hex: '#2DD4BF' },
        { name: 'Frosted Obsidian', hex: '#131B2A' },
      ],
    },
  },
  'mica-fluent': {
    id: 'mica-fluent',
    fourWordName: { vi: 'Mica Fluent Sáng', en: 'Light Mica Fluent' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 30, blurIntensity: 20 },
    defaultWallpaperId: 'theme-bg-mica-fluent',
    config: {
      id: 'mica-fluent',
      familyId: 'mica-fluent',
      familyLabel: 'Kính Mờ Phân Lớp',
      familyLabelEn: 'Modern Layered Mica Fluent',
      mechanism: 'light',
      counterpartMode: 'dark-mica-fluent',
      cardClassName: 'card-mica-fluent',
      name: 'Mica Fluent Sáng',
      label: 'Mica Fluent Sáng',
      shortBadge: 'Mica Fluent Sáng',
      tagLabel: 'Kính mờ phân lớp · 14 Sắc màu · Sáng',
      modeLabel: 'Mica Fluent Sáng',
      isDark: false,
      icon: 'layers',
      color: '#DB2777',
      desc: 'Lớp nền kính mờ phân lớp bán trong suốt kết hợp bảng 14 sắc màu phân tích từ Trang Thư Ngỏ (#7E22CE → #0D9488 → #DB2777), ánh sáng dịu và bề mặt tinh tế.',
      cardSampleStyle: {
        background: 'rgba(255, 255, 255, 0.30)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRadius: '14px',
        border: '1px solid rgba(255, 255, 255, 0.38)',
        boxShadow: '0px 4px 7px 2px rgba(0, 0, 0, 0.09)',
        color: '#1c0708',
      },
      miniPreviewWrapStyle: {
        background: 'rgba(255, 255, 255, 0.30)',
        borderColor: 'rgba(255, 255, 255, 0.48)',
        borderWidth: '1px',
      },
      miniTabStyle: {
        background: 'linear-gradient(135deg, #0891B2 0%, #2563EB 52%, #7E22CE 100%)',
        color: '#FFFFFF',
        borderColor: 'rgba(255, 255, 255, 0.32)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #DB2777 0%, #7E22CE 52%, #4F46E5 100%)',
        color: '#FDFDFD',
      },
      badgeColorClass: 'bg-pink-50 text-[#DB2777] border-pink-300/45 shadow-xs',
    },
    background: {
      id: 'mica-fluent',
      presetId: 'theme-bg-mica-fluent',
      label: 'Nền Kính Mờ Phân Lớp Mica Fluent Sáng',
      themeMode: 'light',
      imagePath: '',
      mediaKey: 'mica-fluent',
      fallbackGradient:
        'radial-gradient(circle at 12% 16%, rgba(126, 34, 206, 0.26) 0%, transparent 46%), radial-gradient(circle at 38% 12%, rgba(37, 99, 235, 0.24) 0%, transparent 44%), radial-gradient(circle at 68% 18%, rgba(8, 145, 178, 0.24) 0%, transparent 46%), radial-gradient(circle at 88% 48%, rgba(5, 150, 105, 0.22) 0%, transparent 48%), radial-gradient(circle at 76% 84%, rgba(217, 119, 6, 0.22) 0%, transparent 48%), radial-gradient(circle at 46% 86%, rgba(225, 29, 72, 0.24) 0%, transparent 48%), radial-gradient(circle at 16% 80%, rgba(219, 39, 119, 0.24) 0%, transparent 46%), linear-gradient(145deg, #efe7f3 0%, #e7e5f2 48%, #ddebf0 100%)',
      overlayBg:
        'radial-gradient(circle at 18% 18%, rgba(219, 39, 119, 0.12) 0%, transparent 50%), radial-gradient(circle at 82% 80%, rgba(8, 145, 178, 0.12) 0%, transparent 52%), linear-gradient(145deg, rgba(243, 238, 246, 0.24) 0%, rgba(231, 229, 242, 0.18) 100%)',
    },
    cardSpec: {
      surfaceColorHex: '#F3EEF6',
      surfaceColorNameVi: 'Mica 14 sắc màu bán trong suốt',
      surfaceColorNameEn: '14-Hue Layered Mica',
      primaryColorHex: '#DB2777',
      primaryColorNameVi: 'Bảng 14 Sắc Màu Thư Ngỏ',
      primaryColorNameEn: '14-Hue Open Letter Spectrum',
      defaultCardEffect: 'tilt',
      cardEffectKindVi: 'Nổi phối cảnh Fluent',
      cardEffectKindEn: 'Fluent 3D Lift',
      cardEffectDescVi: 'Kính mờ phân lớp kết hợp trọn vẹn 14 sắc màu chuyển sắc từ Trang Thư Ngỏ',
      cardEffectDescEn: 'Layered translucent Mica illuminated by the 14-hue Open Letter palette',
    },
    visualMeta: {
      radius: '18px',
      activeRingColor: '#EA1A7F',
      activeBorderClass: 'border-[#EA1A7F]',
      idleBorderClass: 'border-white/25 hover:border-[#5274FF]/65',
      activeBadgeClass: 'bg-[#FFF0F7] text-[#EA1A7F] border-[#EA1A7F]/35 shadow-xs backdrop-blur-[20px]',
      iconColor: '#EA1A7F',
      titleTextClass: 'text-[#1C0708]',
      bodyTextClass: 'text-[#3F292B]',
      accentTextClass: 'text-[#EA1A7F]',
      previewBorderClass: 'border-white/35',
      dividerClass: 'border-[#1C0708]/12',
      ctaIdleClass: 'bg-[#FAFAFA]/85 text-[#1C0708] hover:bg-white border border-white/40 shadow-xs',
      ctaActiveClass: 'bg-gradient-to-r from-[#EA1A7F] via-[#AF64E8] to-[#5274FF] text-white shadow-xs border border-[#EA1A7F]',
      toggleTrackDarkClass: 'bg-[#5274FF] border-[#AF64E8]',
      toggleTrackLightClass: 'bg-[#FAFAFA] border-white/40',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#16D6FA] to-[#5274FF] text-white',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#EA1A7F] via-[#AF64E8] to-[#5274FF] text-white',
      demoVideoUrl: 'https://cdn.dribbble.com/userupload/13498087/file/original-b120f6a1a15d71e493f8d4b2d13b0296.mp4',
      gradientBars: [
        { label: 'Warm', width: '94%', gradient: 'linear-gradient(90deg, #C65927, #FF7C17, #FEC603, #A8F387, #3ABA8F)' },
        { label: 'Vivid', width: '88%', gradient: 'linear-gradient(90deg, #16D6FA, #5274FF, #AF64E8, #EA1A7F, #D62424)' },
      ],
      primaryPalette: [
        { name: 'Terracotta Rust', hex: '#C65927' },
        { name: 'Tangerine Flame', hex: '#FF7C17' },
        { name: 'Solar Gold', hex: '#FEC603' },
        { name: 'Fresh Lime', hex: '#A8F387' },
        { name: 'Jade Mint', hex: '#3ABA8F' },
        { name: 'Electric Cyan', hex: '#16D6FA' },
        { name: 'Cobalt Blue', hex: '#5274FF' },
        { name: 'Orchid Purple', hex: '#AF64E8' },
        { name: 'Hot Magenta', hex: '#EA1A7F' },
        { name: 'Crimson Red', hex: '#D62424' },
      ],
    },
  },
  'dark-mica-fluent': {
    id: 'dark-mica-fluent',
    fourWordName: { vi: 'Mica Fluent Tối', en: 'Dark Mica Fluent' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 56, blurIntensity: 20 },
    defaultWallpaperId: 'theme-bg-dark-mica-fluent',
    config: {
      id: 'dark-mica-fluent',
      familyId: 'mica-fluent',
      familyLabel: 'Kính Mờ Phân Lớp',
      familyLabelEn: 'Modern Layered Mica Fluent',
      mechanism: 'dark',
      counterpartMode: 'mica-fluent',
      cardClassName: 'card-dark-mica-fluent',
      name: 'Mica Fluent Tối',
      label: 'Mica Fluent Tối',
      shortBadge: 'Mica Fluent Tối',
      tagLabel: 'Kính mờ phân lớp · 14 Sắc màu · Tối',
      modeLabel: 'Mica Fluent Tối',
      isDark: true,
      icon: 'moon',
      color: '#F472B6',
      desc: 'Phiên bản Tối của Mica Fluent: lớp kính tối bán trong suốt blur 20px, viền sáng mảnh và 14 sắc màu đêm sáng.',
      cardSampleStyle: {
        background: 'rgba(20, 24, 38, 0.62)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRadius: '14px',
        border: '1px solid rgba(255, 255, 255, 0.16)',
        boxShadow: '0 14px 32px rgba(2, 6, 23, 0.56)',
        color: '#F8FAFC',
      },
      miniPreviewWrapStyle: {
        background: 'rgba(20, 24, 38, 0.72)',
        borderColor: 'rgba(255, 255, 255, 0.18)',
        borderWidth: '1px',
      },
      miniTabStyle: {
        background: 'linear-gradient(135deg, #22D3EE 0%, #60A5FA 52%, #C084FC 100%)',
        color: '#090D16',
        borderColor: 'rgba(255, 255, 255, 0.22)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #F472B6 0%, #C084FC 52%, #60A5FA 100%)',
        color: '#090D16',
      },
      badgeColorClass: 'bg-[#141826] text-[#F472B6] border-pink-400/35 shadow-xs',
    },
    background: {
      id: 'dark-mica-fluent',
      presetId: 'theme-bg-dark-mica-fluent',
      label: 'Nền Kính Mờ Phân Lớp Mica Fluent Tối',
      themeMode: 'dark',
      imagePath: '',
      mediaKey: 'mica-fluent',
      fallbackGradient:
        'radial-gradient(circle at 12% 16%, rgba(251, 146, 60, 0.22) 0%, transparent 44%), radial-gradient(circle at 66% 18%, rgba(52, 211, 153, 0.16) 0%, transparent 44%), radial-gradient(circle at 88% 24%, rgba(34, 211, 238, 0.22) 0%, transparent 46%), radial-gradient(circle at 52% 86%, rgba(192, 132, 252, 0.24) 0%, transparent 48%), linear-gradient(145deg, #090D1A 0%, #12162B 48%, #10192D 100%)',
      overlayBg:
        'radial-gradient(circle at 16% 18%, rgba(244, 114, 182, 0.24) 0%, transparent 50%), radial-gradient(circle at 84% 22%, rgba(56, 189, 248, 0.22) 0%, transparent 50%), radial-gradient(circle at 52% 84%, rgba(192, 132, 252, 0.24) 0%, transparent 52%), linear-gradient(145deg, rgba(9, 13, 26, 0.78) 0%, rgba(18, 22, 43, 0.72) 50%, rgba(12, 18, 34, 0.82) 100%)',
    },
    cardSpec: {
      surfaceColorHex: '#141826',
      surfaceColorNameVi: 'Mica tối phân lớp bán trong suốt',
      surfaceColorNameEn: 'Dark Layered Mica Obsidian',
      primaryColorHex: '#F472B6',
      primaryColorNameVi: 'Bảng 14 Sắc Màu Đêm Sáng',
      primaryColorNameEn: 'Night 14-Hue Spectrum',
      defaultCardEffect: 'tilt',
      cardEffectKindVi: 'Nổi phối cảnh Fluent tối',
      cardEffectKindEn: 'Dark Fluent 3D Lift',
      cardEffectDescVi: 'Lớp Mica tối mờ 20px phân tách độ sâu rõ ràng với 14 sắc màu đêm sáng',
      cardEffectDescEn: '20px obsidian translucent Mica panels illuminated by luminous night spectrum hues',
    },
    visualMeta: {
      radius: '18px',
      activeRingColor: '#38BDF8',
      activeBorderClass: 'border-[#38BDF8]',
      idleBorderClass: 'border-white/15 hover:border-[#38BDF8]/65',
      activeBadgeClass: 'bg-[#182032]/90 text-[#38BDF8] border-[#38BDF8]/40 shadow-xs backdrop-blur-[20px]',
      iconColor: '#38BDF8',
      titleTextClass: 'text-[#F8FAFC]',
      bodyTextClass: 'text-[#CBD5E1]',
      accentTextClass: 'text-[#38BDF8]',
      previewBorderClass: 'border-white/20',
      dividerClass: 'border-white/15',
      ctaIdleClass: 'bg-[#182032]/85 text-[#F8FAFC] hover:bg-[#222D45] border border-white/20 shadow-xs',
      ctaActiveClass: 'bg-gradient-to-r from-[#EA1A7F] via-[#8B5CF6] to-[#38BDF8] text-white shadow-xs border border-[#38BDF8]/60',
      toggleTrackDarkClass: 'bg-[#101624] border-white/20',
      toggleTrackLightClass: 'bg-[#5274FF] border-[#AF64E8]',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#38BDF8] to-[#8B5CF6] text-white',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#EA1A7F] to-[#5274FF] text-white',
      demoVideoUrl: 'https://cdn.dribbble.com/userupload/18230475/file/original-d7ab36998c2277e97c1996d837a4673c.mp4',
      gradientBars: [
        { label: 'Mica Dark', width: '92%', gradient: 'linear-gradient(90deg, #38BDF8, #8B5CF6)' },
        { label: 'Fluent Bloom', width: '78%', gradient: 'linear-gradient(90deg, #EA1A7F, #8B5CF6)' },
      ],
      primaryPalette: [
        { name: 'Mica Obsidian', hex: '#101624' },
        { name: 'Fluent Sky', hex: '#38BDF8' },
        { name: 'Mica Violet', hex: '#8B5CF6' },
        { name: 'Fluent Magenta', hex: '#EA1A7F' },
      ],
    },
  },
  'porcelain-ceramic-light': {
    id: 'porcelain-ceramic-light',
    effectId: 'porcelain-ceramic',
    paletteKind: 'family-spectrum',
    hasDedicatedCss: true,
    fourWordName: { vi: 'Gốm Sứ Thanh Hoa', en: 'Qinghua Blue Porcelain' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 100, blurIntensity: 0 },
    defaultWallpaperId: 'theme-bg-porcelain-ceramic-light',
    config: {
      id: 'porcelain-ceramic-light',
      familyId: 'porcelain-ceramic',
      familyLabel: 'Gốm Sứ Thanh Hoa',
      familyLabelEn: 'Thanh Hoa Porcelain',
      mechanism: 'light',
      counterpartMode: 'porcelain-ceramic-dark',
      cardClassName: 'card-porcelain-ceramic-light',
      name: 'Thanh Hoa Men Sáng',
      label: 'Thanh Hoa Men Sáng',
      shortBadge: 'Thanh Hoa Sáng',
      tagLabel: 'Gốm sứ Thanh Hoa · Men Lam Trắng · Sáng',
      modeLabel: 'Thanh Hoa Men Sáng',
      isDark: false,
      icon: 'sun',
      color: '#1D4ED8',
      desc: 'Gốm sứ Thanh Hoa trắng tinh khiết tráng men bóng (#FFFFFF → #F4F8FF), họa tiết men lam Cobalt Imperial (#1D4ED8), Deep Kiln Navy (#1E3A8A) và chỉ vàng Kiln Gold (#C59B4E).',
      cardSampleStyle: {
        backgroundImage:
          "radial-gradient(circle at 18% 12%, rgba(255, 255, 255, 0.92) 0%, rgba(248, 251, 255, 0.86) 62%, rgba(238, 244, 253, 0.92) 100%), url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cg fill='none' stroke='%231D4ED8' stroke-opacity='0.14' stroke-width='0.9'%3E%3Cellipse cx='60' cy='44' rx='5.5' ry='11'/%3E%3Cellipse cx='60' cy='76' rx='5.5' ry='11'/%3E%3Cellipse cx='44' cy='60' rx='11' ry='5.5'/%3E%3Cellipse cx='76' cy='60' rx='11' ry='5.5'/%3E%3Ccircle cx='60' cy='60' r='8' stroke-dasharray='2 2'/%3E%3Ccircle cx='0' cy='0' r='16'/%3E%3Ccircle cx='120' cy='0' r='16'/%3E%3Ccircle cx='0' cy='120' r='16'/%3E%3Ccircle cx='120' cy='120' r='16'/%3E%3Cpath d='M46 46 C36 36 32 22 18 18'/%3E%3Cpath d='M74 46 C84 36 88 22 102 18'/%3E%3Cpath d='M46 74 C36 84 32 98 18 102'/%3E%3Cpath d='M74 74 C84 84 88 98 102 102'/%3E%3C/g%3E%3Ccircle cx='60' cy='60' r='2.5' fill='%23C59B4E' fill-opacity='0.28'/%3E%3C/svg%3E\"), linear-gradient(145deg, #FFFFFF 0%, #F4F8FF 58%, #EBF2FE 100%)",
        backgroundSize: '100% 100%, 120px 120px, 100% 100%',
        backgroundRepeat: 'no-repeat, repeat, no-repeat',
        borderRadius: '14px',
        border: '1px solid #C9D9F2',
        boxShadow:
          '0 16px 34px -10px rgba(15, 30, 61, 0.13), 0 4px 12px -2px rgba(29, 78, 216, 0.10), inset 0 2px 3px rgba(255, 255, 255, 0.98), inset 0 -1px 2px rgba(197, 155, 78, 0.22)',
        color: '#0F1E3D',
      },
      miniPreviewWrapStyle: {
        background: 'linear-gradient(145deg, #FFFFFF 0%, #EEF4FD 100%)',
        borderColor: '#C9D9F2',
        borderWidth: '1px',
      },
      miniTabStyle: {
        background: '#FFFFFF',
        color: '#0F1E3D',
        borderColor: '#C9D9F2',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #1D4ED8 0%, #1E3A8A 100%)',
        color: '#FFFFFF',
      },
      badgeColorClass: 'bg-[#EEF4FD] text-[#1D4ED8] border-[#C9D9F2]',
    },
    background: {
      id: 'porcelain-ceramic-light',
      presetId: 'theme-bg-porcelain-ceramic-light',
      label: 'Nền Gốm Sứ Thanh Hoa Men Lam Trắng Sáng',
      themeMode: 'light',
      imagePath: '',
      mediaKey: 'porcelain-ceramic',
      fallbackGradient:
        'radial-gradient(circle at 16% 18%, rgba(29, 78, 216, 0.14) 0%, transparent 52%), radial-gradient(circle at 84% 80%, rgba(197, 155, 78, 0.14) 0%, transparent 54%), linear-gradient(145deg, #F4F8FF 0%, #EBF2FE 52%, #E1ECFC 100%)',
      overlayBg:
        'radial-gradient(circle at 16% 18%, rgba(29, 78, 216, 0.06) 0%, transparent 52%), radial-gradient(circle at 84% 80%, rgba(197, 155, 78, 0.08) 0%, transparent 54%), linear-gradient(145deg, rgba(244, 248, 255, 0.14) 0%, rgba(235, 242, 254, 0.08) 100%)',
    },
    cardSpec: {
      surfaceColorHex: '#FFFFFF',
      surfaceColorNameVi: 'Men sứ Thanh Hoa trắng ngọc',
      surfaceColorNameEn: 'Pure Qinghua Porcelain White',
      primaryColorHex: '#1D4ED8',
      primaryColorNameVi: 'Men Lam Cobalt Hoàng Gia',
      primaryColorNameEn: 'Imperial Cobalt Blue',
      defaultCardEffect: 'shine',
      cardEffectKindVi: 'Ánh men sứ Thanh Hoa bóng dịu',
      cardEffectKindEn: 'Qinghua Ceramic Glaze Sheen',
      cardEffectDescVi: 'Bề mặt sứ Thanh Hoa men lam trắng phản chiếu ánh sáng vòm cong mịn màng',
      cardEffectDescEn: 'Smooth glazed Qinghua porcelain surface with cobalt rim highlight',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#1D4ED8',
      activeBorderClass: 'border-[#1D4ED8]',
      idleBorderClass: 'border-[#C9D9F2] hover:border-[#1D4ED8]/65',
      activeBadgeClass: 'bg-[#EEF4FD] text-[#1D4ED8] border-[#1D4ED8]/35 shadow-xs',
      iconColor: '#1D4ED8',
      titleTextClass: 'text-[#091530]',
      bodyTextClass: 'text-[#364A70]',
      accentTextClass: 'text-[#1D4ED8]',
      previewBorderClass: 'border-[#C9D9F2]',
      dividerClass: 'border-[#C9D9F2]/80',
      ctaIdleClass: 'bg-[#FFFFFF] text-[#1D4ED8] hover:bg-[#F8FBFF] border border-[#C9D9F2]',
      ctaActiveClass: 'bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] text-white shadow-xs border border-[#1D4ED8]',
      toggleTrackDarkClass: 'bg-[#0F1D38] border-[#60A5FA]/45',
      toggleTrackLightClass: 'bg-[#EEF4FD] border-[#C9D9F2]',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#60A5FA] to-[#3B82F6] text-[#071022]',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] text-white',
      demoVideoUrl: 'https://cdn.dribbble.com/userupload/13498087/file/original-b120f6a1a15d71e493f8d4b2d13b0296.mp4',
      gradientBars: [
        { label: 'Imperial Cobalt', width: '92%', gradient: 'linear-gradient(90deg, #1D4ED8, #1E3A8A)' },
        { label: 'Kiln Gold Rim', width: '74%', gradient: 'linear-gradient(90deg, #C59B4E, #1D4ED8)' },
      ],
      primaryPalette: [
        { name: 'Pure Porcelain', hex: '#FFFFFF' },
        { name: 'Porcelain Sky', hex: '#F4F8FF' },
        { name: 'Imperial Cobalt', hex: '#1D4ED8' },
        { name: 'Deep Kiln Navy', hex: '#1E3A8A' },
        { name: 'Kiln Gold Trim', hex: '#C59B4E' },
      ],
    },
  },
  'porcelain-ceramic-dark': {
    id: 'porcelain-ceramic-dark',
    effectId: 'porcelain-ceramic',
    paletteKind: 'family-spectrum',
    hasDedicatedCss: true,
    fourWordName: { vi: 'Thanh Hoa Men Đêm', en: 'Dark Qinghua Porcelain' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 100, blurIntensity: 0 },
    defaultWallpaperId: 'theme-bg-porcelain-ceramic-dark',
    config: {
      id: 'porcelain-ceramic-dark',
      familyId: 'porcelain-ceramic',
      familyLabel: 'Gốm Sứ Thanh Hoa',
      familyLabelEn: 'Thanh Hoa Porcelain',
      mechanism: 'dark',
      counterpartMode: 'porcelain-ceramic-light',
      cardClassName: 'card-porcelain-ceramic-dark',
      name: 'Thanh Hoa Men Đêm',
      label: 'Thanh Hoa Men Đêm',
      shortBadge: 'Thanh Hoa Tối',
      tagLabel: 'Gốm sứ Thanh Hoa · Men Lam Đêm · Tối',
      modeLabel: 'Thanh Hoa Men Đêm',
      isDark: true,
      icon: 'moon',
      color: '#60A5FA',
      desc: 'Phiên bản Tối của Gốm sứ Thanh Hoa: nền men lam đêm Deep Kiln Indigo (#071022 → #0F1D38) hòa sắc Azure Cobalt (#60A5FA), Sapphire Glaze (#3B82F6) và viền vàng hoàng gia (#E2B86B).',
      cardSampleStyle: {
        backgroundImage:
          "radial-gradient(circle at 18% 12%, rgba(28, 52, 96, 0.88) 0%, rgba(15, 29, 56, 0.86) 62%, rgba(7, 16, 34, 0.92) 100%), url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cg fill='none' stroke='%2360A5FA' stroke-opacity='0.18' stroke-width='0.9'%3E%3Cellipse cx='60' cy='44' rx='5.5' ry='11'/%3E%3Cellipse cx='60' cy='76' rx='5.5' ry='11'/%3E%3Cellipse cx='44' cy='60' rx='11' ry='5.5'/%3E%3Cellipse cx='76' cy='60' rx='11' ry='5.5'/%3E%3Ccircle cx='60' cy='60' r='8' stroke-dasharray='2 2'/%3E%3Ccircle cx='0' cy='0' r='16'/%3E%3Ccircle cx='120' cy='0' r='16'/%3E%3Ccircle cx='0' cy='120' r='16'/%3E%3Ccircle cx='120' cy='120' r='16'/%3E%3Cpath d='M46 46 C36 36 32 22 18 18'/%3E%3Cpath d='M74 46 C84 36 88 22 102 18'/%3E%3Cpath d='M46 74 C36 84 32 98 18 102'/%3E%3Cpath d='M74 74 C84 84 88 98 102 102'/%3E%3C/g%3E%3Ccircle cx='60' cy='60' r='2.5' fill='%23E2B86B' fill-opacity='0.34'/%3E%3C/svg%3E\"), linear-gradient(145deg, #16294C 0%, #0F1D38 58%, #071022 100%)",
        backgroundSize: '100% 100%, 120px 120px, 100% 100%',
        backgroundRepeat: 'no-repeat, repeat, no-repeat',
        borderRadius: '14px',
        border: '1px solid rgba(96, 165, 250, 0.30)',
        boxShadow:
          '0 18px 38px -10px rgba(3, 8, 20, 0.78), inset 0 1.5px 2px rgba(255, 255, 255, 0.15), inset 0 -1px 2px rgba(226, 184, 107, 0.22)',
        color: '#EAF2FF',
      },
      miniPreviewWrapStyle: {
        background: 'linear-gradient(145deg, #132444 0%, #071022 100%)',
        borderColor: 'rgba(96, 165, 250, 0.30)',
        borderWidth: '1px',
      },
      miniTabStyle: {
        background: '#182C52',
        color: '#F8FBFF',
        borderColor: 'rgba(96, 165, 250, 0.30)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #60A5FA 0%, #3B82F6 100%)',
        color: '#071022',
      },
      badgeColorClass: 'bg-[#132444] text-[#60A5FA] border-[#60A5FA]/35',
    },
    background: {
      id: 'porcelain-ceramic-dark',
      presetId: 'theme-bg-porcelain-ceramic-dark',
      label: 'Nền Gốm Sứ Thanh Hoa Men Lam Đêm',
      themeMode: 'dark',
      imagePath: '',
      mediaKey: 'porcelain-ceramic-dark',
      fallbackGradient:
        'radial-gradient(circle at 18% 18%, rgba(96, 165, 250, 0.18) 0%, transparent 52%), radial-gradient(circle at 82% 82%, rgba(226, 184, 107, 0.13) 0%, transparent 54%), linear-gradient(145deg, #071022 0%, #0F1D38 52%, #050B18 100%)',
      overlayBg:
        'radial-gradient(circle at 18% 18%, rgba(96, 165, 250, 0.14) 0%, transparent 52%), radial-gradient(circle at 82% 82%, rgba(226, 184, 107, 0.12) 0%, transparent 54%), linear-gradient(145deg, rgba(7, 16, 34, 0.32) 0%, rgba(15, 29, 56, 0.24) 52%, rgba(5, 11, 24, 0.36) 100%)',
    },
    cardSpec: {
      surfaceColorHex: '#0F1D38',
      surfaceColorNameVi: 'Men sứ Thanh Hoa lam đêm',
      surfaceColorNameEn: 'Night Porcelain Indigo & Deep Cobalt',
      primaryColorHex: '#60A5FA',
      primaryColorNameVi: 'Men Lam Sáng Azure Cobalt',
      primaryColorNameEn: 'Luminous Azure Cobalt',
      defaultCardEffect: 'shine',
      cardEffectKindVi: 'Ánh men lam đêm Thanh Hoa',
      cardEffectKindEn: 'Night Qinghua Glaze Sheen',
      cardEffectDescVi: 'Men sứ lam đêm bóng sâu phản chiếu ánh lam Cobalt và chỉ vàng hoàng gia',
      cardEffectDescEn: 'Deep indigo glazed Qinghua porcelain with luminous cobalt rim reflection',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#60A5FA',
      activeBorderClass: 'border-[#60A5FA]',
      idleBorderClass: 'border-[#60A5FA]/28 hover:border-[#60A5FA]/70',
      activeBadgeClass: 'bg-[#132444] text-[#60A5FA] border-[#60A5FA]/45 shadow-xs',
      iconColor: '#60A5FA',
      titleTextClass: 'text-[#F8FBFF]',
      bodyTextClass: 'text-[#B6C8E8]',
      accentTextClass: 'text-[#60A5FA]',
      previewBorderClass: 'border-[#60A5FA]/32',
      dividerClass: 'border-[#60A5FA]/20',
      ctaIdleClass: 'bg-[#132444] text-[#EAF2FF] hover:bg-[#182C52] border border-[#60A5FA]/32',
      ctaActiveClass: 'bg-gradient-to-r from-[#60A5FA] to-[#E2B86B] text-[#071022] font-bold shadow-xs border border-[#60A5FA]',
      toggleTrackDarkClass: 'bg-[#071022] border-[#60A5FA]/45',
      toggleTrackLightClass: 'bg-[#EEF4FD] border-[#C9D9F2]',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#60A5FA] to-[#E2B86B] text-[#071022]',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] text-white',
      demoVideoUrl: 'https://cdn.dribbble.com/userupload/18230475/file/original-d7ab36998c2277e97c1996d837a4673c.mp4',
      gradientBars: [
        { label: 'Azure Cobalt', width: '92%', gradient: 'linear-gradient(90deg, #60A5FA, #3B82F6)' },
        { label: 'Imperial Gold', width: '78%', gradient: 'linear-gradient(90deg, #E2B86B, #60A5FA)' },
      ],
      primaryPalette: [
        { name: 'Deep Kiln Indigo', hex: '#071022' },
        { name: 'Night Porcelain', hex: '#0F1D38' },
        { name: 'Azure Cobalt', hex: '#60A5FA' },
        { name: 'Sapphire Glaze', hex: '#3B82F6' },
        { name: 'Imperial Gold Rim', hex: '#E2B86B' },
      ],
    },
  },
  'brushed-metal-light': {
    id: 'brushed-metal-light',
    effectId: 'brushed-metal',
    paletteKind: 'family-spectrum',
    hasDedicatedCss: true,
    fourWordName: { vi: 'Kim Loại Phay Sáng', en: 'Light Brushed Metal' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 100, blurIntensity: 0 },
    defaultWallpaperId: 'theme-bg-brushed-metal-light',
    config: {
      id: 'brushed-metal-light',
      familyId: 'brushed-metal',
      familyLabel: 'Kim Loại Phay Xước',
      familyLabelEn: 'Brushed Metal',
      mechanism: 'light',
      counterpartMode: 'brushed-metal-dark',
      cardClassName: 'card-brushed-metal-light',
      name: 'Kim Loại Phay Sáng',
      label: 'Kim Loại Phay Sáng',
      shortBadge: 'Kim Loại Sáng',
      tagLabel: 'Bạch Kim Platinum · Titanium · Sáng',
      modeLabel: 'Kim Loại Phay Sáng',
      isDark: false,
      icon: 'sun',
      color: '#3B526B',
      desc: 'Bề mặt kim loại phay Brushed Silver & Platinum (#F5F7FA → #ECEFF3) với vân kim loại ngang CNC, sắc Titanium (#3B526B), Cool Graphite (#5C6B7D) và Champagne Silver (#B89E78).',
      cardSampleStyle: {
        background:
          'repeating-linear-gradient(90deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 1px, transparent 1px, transparent 4px), linear-gradient(135deg, #F5F7FA 0%, #ECEFF3 48%, #E4E9F0 100%)',
        borderRadius: '14px',
        border: '1px solid #C3CCD7',
        boxShadow:
          '0 16px 32px -10px rgba(15, 23, 42, 0.16), inset 0 1.5px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 0 rgba(92, 107, 125, 0.25)',
        color: '#161D26',
      },
      miniPreviewWrapStyle: {
        background: 'linear-gradient(135deg, #F5F7FA 0%, #E1E6EE 100%)',
        borderColor: '#C3CCD7',
        borderWidth: '1px',
      },
      miniTabStyle: {
        background: '#F5F7FA',
        color: '#0F151C',
        borderColor: '#C3CCD7',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #3B526B 0%, #5C6B7D 100%)',
        color: '#FFFFFF',
      },
      badgeColorClass: 'bg-[#E1E6EE] text-[#3B526B] border-[#C3CCD7]',
    },
    background: {
      id: 'brushed-metal-light',
      presetId: 'theme-bg-brushed-metal-light',
      label: 'Nền Bạch Kim Platinum & Titanium Phay Sáng',
      themeMode: 'light',
      imagePath: '',
      mediaKey: 'brushed-metal',
      fallbackGradient:
        'radial-gradient(circle at 18% 16%, rgba(255, 255, 255, 0.78) 0%, transparent 50%), radial-gradient(circle at 82% 82%, rgba(59, 82, 107, 0.14) 0%, transparent 54%), linear-gradient(135deg, #ECEFF3 0%, #E1E6EE 50%, #D5DCE6 100%)',
      overlayBg:
        'radial-gradient(circle at 18% 16%, rgba(255, 255, 255, 0.64) 0%, transparent 52%), radial-gradient(circle at 82% 82%, rgba(184, 158, 120, 0.22) 0%, transparent 54%), linear-gradient(135deg, rgba(245, 247, 250, 0.66) 0%, rgba(236, 239, 243, 0.56) 50%, rgba(225, 230, 238, 0.62) 100%)',
    },
    cardSpec: {
      surfaceColorHex: '#F5F7FA',
      surfaceColorNameVi: 'Bạc phay Brushed Silver & Platinum',
      surfaceColorNameEn: 'Brushed Silver & Platinum',
      primaryColorHex: '#3B526B',
      primaryColorNameVi: 'Hợp Kim Titanium & Cool Graphite',
      primaryColorNameEn: 'Titanium & Cool Graphite',
      defaultCardEffect: 'shine',
      cardEffectKindVi: 'Phản xạ kim loại phay CNC',
      cardEffectKindEn: 'Anisotropic Metallic Sheen',
      cardEffectDescVi: 'Vân kim loại phay xước định hướng cùng viền vát sáng sắc nét',
      cardEffectDescEn: 'Directional brushed aluminum grain with precision machined bevel edge',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#3B526B',
      activeBorderClass: 'border-[#3B526B]',
      idleBorderClass: 'border-[#C3CCD7] hover:border-[#3B526B]/70',
      activeBadgeClass: 'bg-[#E1E6EE] text-[#3B526B] border-[#3B526B]/40 shadow-xs',
      iconColor: '#3B526B',
      titleTextClass: 'text-[#0F151C]',
      bodyTextClass: 'text-[#495462]',
      accentTextClass: 'text-[#3B526B]',
      previewBorderClass: 'border-[#C3CCD7]',
      dividerClass: 'border-[#C3CCD7]/80',
      ctaIdleClass: 'bg-[#F5F7FA] text-[#0F151C] hover:bg-white border border-[#C3CCD7]',
      ctaActiveClass: 'bg-gradient-to-r from-[#3B526B] to-[#5C6B7D] text-white shadow-xs border border-[#2D4055]',
      toggleTrackDarkClass: 'bg-[#1C2129] border-[#93B4D8]/45',
      toggleTrackLightClass: 'bg-[#E1E6EE] border-[#C3CCD7]',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#93B4D8] to-[#6884A3] text-[#0E1116]',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#3B526B] to-[#5C6B7D] text-white',
      demoVideoUrl: 'https://cdn.dribbble.com/userupload/13498087/file/original-b120f6a1a15d71e493f8d4b2d13b0296.mp4',
      gradientBars: [
        { label: 'Titanium Alloy', width: '92%', gradient: 'linear-gradient(90deg, #3B526B, #5C6B7D)' },
        { label: 'Champagne Silver', width: '80%', gradient: 'linear-gradient(90deg, #B89E78, #5C6B7D)' },
      ],
      primaryPalette: [
        { name: 'Platinum', hex: '#ECEFF3' },
        { name: 'Brushed Silver', hex: '#F5F7FA' },
        { name: 'Titanium', hex: '#3B526B' },
        { name: 'Champagne Silver', hex: '#B89E78' },
        { name: 'Cool Graphite', hex: '#5C6B7D' },
      ],
    },
  },
  'brushed-metal-dark': {
    id: 'brushed-metal-dark',
    effectId: 'brushed-metal',
    paletteKind: 'family-spectrum',
    hasDedicatedCss: true,
    fourWordName: { vi: 'Kim Loại Phay Tối', en: 'Dark Brushed Metal' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 100, blurIntensity: 0 },
    defaultWallpaperId: 'theme-bg-brushed-metal-dark',
    config: {
      id: 'brushed-metal-dark',
      familyId: 'brushed-metal',
      familyLabel: 'Kim Loại Phay Xước',
      familyLabelEn: 'Brushed Metal',
      mechanism: 'dark',
      counterpartMode: 'brushed-metal-light',
      cardClassName: 'card-brushed-metal-dark',
      name: 'Kim Loại Phay Tối',
      label: 'Kim Loại Phay Tối',
      shortBadge: 'Kim Loại Tối',
      tagLabel: 'Gunmetal · Dark Titanium · Black Chrome · Tối',
      modeLabel: 'Kim Loại Phay Tối',
      isDark: true,
      icon: 'moon',
      color: '#93B4D8',
      desc: 'Phiên bản Tối của Kim Loại Phay: Black Chrome & Gunmetal (#12151A → #1C2129), Dark Titanium (#6884A3), Deep Graphite (#C5CED9) và Metallic Silver Accent (#93B4D8).',
      cardSampleStyle: {
        background:
          'repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 4px), linear-gradient(135deg, #2A313D 0%, #1C2129 52%, #12151A 100%)',
        borderRadius: '14px',
        border: '1px solid rgba(197, 206, 217, 0.28)',
        boxShadow:
          '0 18px 38px -10px rgba(2, 6, 14, 0.78), inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 -1px 0 rgba(0, 0, 0, 0.65)',
        color: '#E6EBF2',
      },
      miniPreviewWrapStyle: {
        background: 'linear-gradient(135deg, #232933 0%, #151920 100%)',
        borderColor: 'rgba(197, 206, 217, 0.28)',
        borderWidth: '1px',
      },
      miniTabStyle: {
        background: '#232933',
        color: '#F5F7FA',
        borderColor: 'rgba(197, 206, 217, 0.28)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #93B4D8 0%, #6884A3 100%)',
        color: '#0E1116',
      },
      badgeColorClass: 'bg-[#232933] text-[#93B4D8] border-[#93B4D8]/35',
    },
    background: {
      id: 'brushed-metal-dark',
      presetId: 'theme-bg-brushed-metal-dark',
      label: 'Nền Black Chrome & Gunmetal Phay Xước',
      themeMode: 'dark',
      imagePath: '',
      mediaKey: 'brushed-metal',
      fallbackGradient:
        'radial-gradient(circle at 20% 18%, rgba(147, 180, 216, 0.16) 0%, transparent 52%), radial-gradient(circle at 80% 82%, rgba(104, 132, 163, 0.14) 0%, transparent 54%), linear-gradient(135deg, #12151A 0%, #181C23 52%, #0D1014 100%)',
      overlayBg:
        'radial-gradient(circle at 18% 16%, rgba(147, 180, 216, 0.18) 0%, transparent 52%), radial-gradient(circle at 82% 84%, rgba(104, 132, 163, 0.16) 0%, transparent 54%), linear-gradient(135deg, rgba(18, 21, 26, 0.72) 0%, rgba(28, 33, 41, 0.62) 52%, rgba(14, 17, 22, 0.76) 100%)',
    },
    cardSpec: {
      surfaceColorHex: '#1C2129',
      surfaceColorNameVi: 'Thép Gunmetal & Black Chrome',
      surfaceColorNameEn: 'Gunmetal & Black Chrome',
      primaryColorHex: '#93B4D8',
      primaryColorNameVi: 'Bạc Ánh Kim Metallic Silver & Dark Titanium',
      primaryColorNameEn: 'Metallic Silver Accent & Dark Titanium',
      defaultCardEffect: 'shine',
      cardEffectKindVi: 'Phản xạ titan phay tối',
      cardEffectKindEn: 'Dark Titanium Anisotropic Sheen',
      cardEffectDescVi: 'Bề mặt titan phay xước phản xạ ánh kim lạnh và cạnh vát cơ khí sắc nét',
      cardEffectDescEn: 'Dark brushed titanium alloy with cold metallic sheen and machined bevel highlight',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#93B4D8',
      activeBorderClass: 'border-[#93B4D8]',
      idleBorderClass: 'border-slate-500/30 hover:border-[#93B4D8]/70',
      activeBadgeClass: 'bg-[#232933] text-[#93B4D8] border-[#93B4D8]/45 shadow-xs',
      iconColor: '#93B4D8',
      titleTextClass: 'text-[#F5F7FA]',
      bodyTextClass: 'text-[#B4BECB]',
      accentTextClass: 'text-[#93B4D8]',
      previewBorderClass: 'border-slate-400/30',
      dividerClass: 'border-slate-500/25',
      ctaIdleClass: 'bg-[#232933] text-[#E6EBF2] hover:bg-[#2F3846] border border-slate-400/30',
      ctaActiveClass: 'bg-gradient-to-r from-[#93B4D8] to-[#6884A3] text-[#0E1116] font-bold shadow-xs border border-[#93B4D8]',
      toggleTrackDarkClass: 'bg-[#12151A] border-[#93B4D8]/45',
      toggleTrackLightClass: 'bg-[#E1E6EE] border-[#C3CCD7]',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#93B4D8] to-[#6884A3] text-[#0E1116]',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#3B526B] to-[#5C6B7D] text-white',
      demoVideoUrl: 'https://cdn.dribbble.com/userupload/18230475/file/original-d7ab36998c2277e97c1996d837a4673c.mp4',
      gradientBars: [
        { label: 'Dark Titanium', width: '92%', gradient: 'linear-gradient(90deg, #6884A3, #93B4D8)' },
        { label: 'Deep Graphite', width: '80%', gradient: 'linear-gradient(90deg, #C5CED9, #6884A3)' },
      ],
      primaryPalette: [
        { name: 'Black Chrome', hex: '#12151A' },
        { name: 'Gunmetal', hex: '#1C2129' },
        { name: 'Dark Titanium', hex: '#6884A3' },
        { name: 'Metallic Silver', hex: '#93B4D8' },
        { name: 'Deep Graphite', hex: '#C5CED9' },
      ],
    },
  },
  'velvet-fabric-light': {
    id: 'velvet-fabric-light',
    effectId: 'velvet-fabric',
    paletteKind: 'family-spectrum',
    hasDedicatedCss: true,
    fourWordName: { vi: 'Vải Nhung Kem Sáng', en: 'Light Velvet Fabric' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 100, blurIntensity: 0 },
    defaultWallpaperId: 'theme-bg-velvet-fabric-light',
    config: {
      id: 'velvet-fabric-light',
      familyId: 'velvet-fabric',
      familyLabel: 'Vải Nhung Hoàng Gia',
      familyLabelEn: 'Velvet Fabric',
      mechanism: 'light',
      counterpartMode: 'velvet-fabric-dark',
      cardClassName: 'card-velvet-fabric-light',
      name: 'Vải Nhung Kem Sáng',
      label: 'Vải Nhung Kem Sáng',
      shortBadge: 'Vải Nhung Sáng',
      tagLabel: 'Champagne Cream · Dusty Pink · Soft Lavender · Sáng',
      modeLabel: 'Vải Nhung Kem Sáng',
      isDark: false,
      icon: 'sun',
      color: '#9E3B68',
      desc: 'Chất liệu vải nhung Champagne Cream & Rose Beige (#F9F2EE → #F2E4DE), sắc hồng Dusty Pink (#9E3B68), Soft Lavender (#7D5BA6) và Warm Taupe (#A67C62).',
      cardSampleStyle: {
        background:
          'radial-gradient(circle at 20% 15%, rgba(255, 255, 255, 0.90) 0%, rgba(249, 242, 238, 0.96) 55%, rgba(242, 228, 222, 1) 100%)',
        borderRadius: '14px',
        border: '1px solid #DEC8C0',
        boxShadow:
          '0 16px 34px -10px rgba(74, 25, 48, 0.14), inset 0 2px 4px rgba(255, 255, 255, 0.92), inset 0 -2px 4px rgba(158, 59, 104, 0.08)',
        color: '#2E1D24',
      },
      miniPreviewWrapStyle: {
        background: 'linear-gradient(145deg, #F9F2EE 0%, #EFE1DB 100%)',
        borderColor: '#DEC8C0',
        borderWidth: '1px',
      },
      miniTabStyle: {
        background: '#FCF8F5',
        color: '#22131A',
        borderColor: '#DEC8C0',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #9E3B68 0%, #7D5BA6 100%)',
        color: '#FFFFFF',
      },
      badgeColorClass: 'bg-[#F3E6E0] text-[#9E3B68] border-[#DEC8C0]',
    },
    background: {
      id: 'velvet-fabric-light',
      presetId: 'theme-bg-velvet-fabric-light',
      label: 'Nền Vải Nhung Champagne Cream & Rose Beige',
      themeMode: 'light',
      imagePath: '',
      mediaKey: 'velvet-fabric',
      fallbackGradient:
        'radial-gradient(circle at 18% 18%, rgba(158, 59, 104, 0.12) 0%, transparent 52%), radial-gradient(circle at 82% 80%, rgba(125, 91, 166, 0.14) 0%, transparent 54%), linear-gradient(145deg, #F2E4DE 0%, #EAD9D1 52%, #E2CEC5 100%)',
      overlayBg:
        'radial-gradient(circle at 18% 18%, rgba(249, 242, 238, 0.56) 0%, transparent 54%), radial-gradient(circle at 84% 80%, rgba(125, 91, 166, 0.18) 0%, transparent 54%), linear-gradient(145deg, rgba(249, 242, 238, 0.58) 0%, rgba(242, 228, 222, 0.48) 52%, rgba(235, 216, 208, 0.54) 100%)',
    },
    cardSpec: {
      surfaceColorHex: '#F9F2EE',
      surfaceColorNameVi: 'Nhung kem Champagne Cream & Rose Beige',
      surfaceColorNameEn: 'Champagne Cream & Rose Beige',
      primaryColorHex: '#9E3B68',
      primaryColorNameVi: 'Hồng Nhung Dusty Pink & Soft Lavender',
      primaryColorNameEn: 'Dusty Pink & Soft Lavender',
      defaultCardEffect: 'float',
      cardEffectKindVi: 'Độ êm nhung lụa cao cấp',
      cardEffectKindEn: 'Plush Velvet Cushion Lift',
      cardEffectDescVi: 'Bề mặt vải nhung mịn khuếch tán ánh sáng dịu kèm viền Warm Taupe',
      cardEffectDescEn: 'Soft light-diffusing woven velvet nap with warm taupe piping',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#9E3B68',
      activeBorderClass: 'border-[#9E3B68]',
      idleBorderClass: 'border-[#DEC8C0] hover:border-[#9E3B68]/65',
      activeBadgeClass: 'bg-[#F3E6E0] text-[#9E3B68] border-[#9E3B68]/35 shadow-xs',
      iconColor: '#9E3B68',
      titleTextClass: 'text-[#22131A]',
      bodyTextClass: 'text-[#5E4750]',
      accentTextClass: 'text-[#9E3B68]',
      previewBorderClass: 'border-[#DEC8C0]',
      dividerClass: 'border-[#DEC8C0]/80',
      ctaIdleClass: 'bg-[#F9F2EE] text-[#9E3B68] hover:bg-white border border-[#DEC8C0]',
      ctaActiveClass: 'bg-gradient-to-r from-[#9E3B68] to-[#7D5BA6] text-white shadow-xs border border-[#9E3B68]',
      toggleTrackDarkClass: 'bg-[#241320] border-[#E68AAE]/45',
      toggleTrackLightClass: 'bg-[#EFE1DB] border-[#DEC8C0]',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#E68AAE] to-[#9D72E8] text-[#140A12]',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#9E3B68] to-[#7D5BA6] text-white',
      demoVideoUrl: 'https://cdn.dribbble.com/userupload/13498087/file/original-b120f6a1a15d71e493f8d4b2d13b0296.mp4',
      gradientBars: [
        { label: 'Dusty Pink', width: '90%', gradient: 'linear-gradient(90deg, #9E3B68, #7D5BA6)' },
        { label: 'Warm Taupe', width: '76%', gradient: 'linear-gradient(90deg, #A67C62, #9E3B68)' },
      ],
      primaryPalette: [
        { name: 'Champagne Cream', hex: '#F9F2EE' },
        { name: 'Rose Beige', hex: '#F2E4DE' },
        { name: 'Dusty Pink', hex: '#9E3B68' },
        { name: 'Soft Lavender', hex: '#7D5BA6' },
        { name: 'Warm Taupe', hex: '#A67C62' },
      ],
    },
  },
  'velvet-fabric-dark': {
    id: 'velvet-fabric-dark',
    effectId: 'velvet-fabric',
    paletteKind: 'family-spectrum',
    hasDedicatedCss: true,
    fourWordName: { vi: 'Vải Nhung Đêm Tối', en: 'Dark Velvet Fabric' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 100, blurIntensity: 0 },
    defaultWallpaperId: 'theme-bg-velvet-fabric-dark',
    config: {
      id: 'velvet-fabric-dark',
      familyId: 'velvet-fabric',
      familyLabel: 'Vải Nhung Hoàng Gia',
      familyLabelEn: 'Velvet Fabric',
      mechanism: 'dark',
      counterpartMode: 'velvet-fabric-light',
      cardClassName: 'card-velvet-fabric-dark',
      name: 'Vải Nhung Đêm Tối',
      label: 'Vải Nhung Đêm Tối',
      shortBadge: 'Vải Nhung Tối',
      tagLabel: 'Deep Plum · Burgundy · Royal Purple · Emerald · Tối',
      modeLabel: 'Vải Nhung Đêm Tối',
      isDark: true,
      icon: 'moon',
      color: '#E68AAE',
      desc: 'Phiên bản Tối của Vải Nhung: Deep Plum & Burgundy (#160F19 → #241320), Midnight Blue (#1B162A), Royal Purple (#9D72E8), Emerald (#38B28B) và Burgundy Rose (#E68AAE).',
      cardSampleStyle: {
        background:
          'radial-gradient(circle at 22% 16%, rgba(56, 31, 56, 0.96) 0%, rgba(36, 19, 32, 0.99) 58%, rgba(22, 15, 25, 1) 100%)',
        borderRadius: '14px',
        border: '1px solid rgba(230, 138, 174, 0.28)',
        boxShadow:
          '0 18px 40px -10px rgba(8, 3, 11, 0.78), inset 0 1.5px 3px rgba(230, 138, 174, 0.16), inset 0 -2px 4px rgba(0, 0, 0, 0.65)',
        color: '#F5ECF0',
      },
      miniPreviewWrapStyle: {
        background: 'linear-gradient(145deg, #2D1829 0%, #160F19 100%)',
        borderColor: 'rgba(230, 138, 174, 0.28)',
        borderWidth: '1px',
      },
      miniTabStyle: {
        background: '#2D1829',
        color: '#FFF7FA',
        borderColor: 'rgba(230, 138, 174, 0.26)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #E68AAE 0%, #9D72E8 100%)',
        color: '#140A12',
      },
      badgeColorClass: 'bg-[#2D1829] text-[#E68AAE] border-[#E68AAE]/35',
    },
    background: {
      id: 'velvet-fabric-dark',
      presetId: 'theme-bg-velvet-fabric-dark',
      label: 'Nền Vải Nhung Deep Plum & Midnight Blue',
      themeMode: 'dark',
      imagePath: '',
      mediaKey: 'velvet-fabric',
      fallbackGradient:
        'radial-gradient(circle at 18% 18%, rgba(230, 138, 174, 0.15) 0%, transparent 52%), radial-gradient(circle at 82% 82%, rgba(56, 178, 139, 0.14) 0%, transparent 54%), linear-gradient(145deg, #160F19 0%, #1B162A 52%, #110A14 100%)',
      overlayBg:
        'radial-gradient(circle at 16% 18%, rgba(157, 114, 232, 0.24) 0%, transparent 52%), radial-gradient(circle at 84% 82%, rgba(56, 178, 139, 0.18) 0%, transparent 54%), linear-gradient(145deg, rgba(22, 15, 25, 0.78) 0%, rgba(36, 19, 32, 0.68) 52%, rgba(27, 22, 42, 0.80) 100%)',
    },
    cardSpec: {
      surfaceColorHex: '#241320',
      surfaceColorNameVi: 'Nhung Burgundy & Deep Plum',
      surfaceColorNameEn: 'Burgundy & Deep Plum Velvet',
      primaryColorHex: '#E68AAE',
      primaryColorNameVi: 'Hồng Burgundy & Tím Hoàng Gia & Lục Bảo',
      primaryColorNameEn: 'Burgundy Rose, Royal Purple & Emerald',
      defaultCardEffect: 'float',
      cardEffectKindVi: 'Độ sâu nhung đêm hoàng gia',
      cardEffectKindEn: 'Midnight Velvet Plush Depth',
      cardEffectDescVi: 'Mặt nhung tối sâu hút sáng kết hợp sắc Royal Purple và Emerald',
      cardEffectDescEn: 'Deep light-absorbing royal plum & burgundy velvet with emerald & purple accents',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#E68AAE',
      activeBorderClass: 'border-[#E68AAE]',
      idleBorderClass: 'border-[#E68AAE]/25 hover:border-[#E68AAE]/70',
      activeBadgeClass: 'bg-[#2D1829] text-[#E68AAE] border-[#E68AAE]/45 shadow-xs',
      iconColor: '#E68AAE',
      titleTextClass: 'text-[#FFF7FA]',
      bodyTextClass: 'text-[#D4C0CA]',
      accentTextClass: 'text-[#E68AAE]',
      previewBorderClass: 'border-[#E68AAE]/30',
      dividerClass: 'border-[#E68AAE]/20',
      ctaIdleClass: 'bg-[#2D1829] text-[#F5ECF0] hover:bg-[#381F38] border border-[#E68AAE]/30',
      ctaActiveClass: 'bg-gradient-to-r from-[#E68AAE] to-[#9D72E8] text-[#140A12] font-bold shadow-xs border border-[#E68AAE]',
      toggleTrackDarkClass: 'bg-[#160F19] border-[#E68AAE]/45',
      toggleTrackLightClass: 'bg-[#EFE1DB] border-[#DEC8C0]',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#E68AAE] to-[#9D72E8] text-[#140A12]',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#9E3B68] to-[#7D5BA6] text-white',
      demoVideoUrl: 'https://cdn.dribbble.com/userupload/18230475/file/original-d7ab36998c2277e97c1996d837a4673c.mp4',
      gradientBars: [
        { label: 'Royal Purple', width: '92%', gradient: 'linear-gradient(90deg, #E68AAE, #9D72E8)' },
        { label: 'Emerald Velvet', width: '78%', gradient: 'linear-gradient(90deg, #38B28B, #9D72E8)' },
      ],
      primaryPalette: [
        { name: 'Deep Plum', hex: '#160F19' },
        { name: 'Burgundy', hex: '#241320' },
        { name: 'Midnight Blue', hex: '#1B162A' },
        { name: 'Royal Purple', hex: '#9D72E8' },
        { name: 'Emerald', hex: '#38B28B' },
      ],
    },
  },
  'marble-stone-light': {
    id: 'marble-stone-light',
    effectId: 'marble-stone',
    paletteKind: 'family-spectrum',
    hasDedicatedCss: true,
    fourWordName: { vi: 'Cẩm Thạch Trắng Sáng', en: 'Light Marble Stone' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 100, blurIntensity: 0 },
    defaultWallpaperId: 'theme-bg-marble-stone-light',
    config: {
      id: 'marble-stone-light',
      familyId: 'marble-stone',
      familyLabel: 'Đá Cẩm Thạch',
      familyLabelEn: 'Marble Stone',
      mechanism: 'light',
      counterpartMode: 'marble-stone-dark',
      cardClassName: 'card-marble-stone-light',
      name: 'Cẩm Thạch Trắng Sáng',
      label: 'Cẩm Thạch Trắng Sáng',
      shortBadge: 'Cẩm Thạch Sáng',
      tagLabel: 'Carrara White · Ivory Marble · Calacatta Beige · Sáng',
      modeLabel: 'Cẩm Thạch Trắng Sáng',
      isDark: false,
      icon: 'sun',
      color: '#9A6B2F',
      desc: 'Đá cẩm thạch Carrara White & Ivory Marble (#FAF9F6 → #F6F4EF) với vân đá Marble Gray (#6E6A63), Calacatta Beige (#C5A880) và Muted Gold (#9A6B2F).',
      cardSampleStyle: {
        background:
          'linear-gradient(125deg, transparent 38%, rgba(154, 107, 47, 0.08) 40%, transparent 42%), linear-gradient(35deg, transparent 62%, rgba(110, 106, 99, 0.07) 64%, transparent 66%), linear-gradient(145deg, #FFFFFF 0%, #FAF9F6 54%, #F6F4EF 100%)',
        borderRadius: '14px',
        border: '1px solid #DDD6CA',
        boxShadow:
          '0 16px 34px -10px rgba(24, 24, 27, 0.13), inset 0 1.5px 0 rgba(255, 255, 255, 0.96), inset 0 -1px 0 rgba(154, 107, 47, 0.16)',
        color: '#1F2328',
      },
      miniPreviewWrapStyle: {
        background: 'linear-gradient(145deg, #FAF9F6 0%, #EFECE5 100%)',
        borderColor: '#DDD6CA',
        borderWidth: '1px',
      },
      miniTabStyle: {
        background: '#FAF9F6',
        color: '#171A1F',
        borderColor: '#DDD6CA',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #9A6B2F 0%, #C5A880 100%)',
        color: '#FFFFFF',
      },
      badgeColorClass: 'bg-[#F1EEE8] text-[#9A6B2F] border-[#DDD6CA]',
    },
    background: {
      id: 'marble-stone-light',
      presetId: 'theme-bg-marble-stone-light',
      label: 'Nền Đá Cẩm Thạch Carrara White & Ivory Marble',
      themeMode: 'light',
      imagePath: '',
      mediaKey: 'marble-stone',
      fallbackGradient:
        'radial-gradient(circle at 18% 16%, rgba(197, 168, 128, 0.16) 0%, transparent 52%), radial-gradient(circle at 82% 82%, rgba(110, 106, 99, 0.12) 0%, transparent 54%), linear-gradient(145deg, #F6F4EF 0%, #EFECE5 52%, #E5E0D6 100%)',
      overlayBg:
        'radial-gradient(circle at 18% 16%, rgba(250, 249, 246, 0.56) 0%, transparent 54%), radial-gradient(circle at 82% 82%, rgba(197, 168, 128, 0.22) 0%, transparent 54%), linear-gradient(145deg, rgba(250, 249, 246, 0.56) 0%, rgba(246, 244, 239, 0.44) 52%, rgba(235, 230, 220, 0.52) 100%)',
    },
    cardSpec: {
      surfaceColorHex: '#FAF9F6',
      surfaceColorNameVi: 'Đá Carrara White & Ivory Marble',
      surfaceColorNameEn: 'Carrara White & Ivory Marble',
      primaryColorHex: '#9A6B2F',
      primaryColorNameVi: 'Vàng Muted Gold & Calacatta Beige',
      primaryColorNameEn: 'Muted Gold & Calacatta Beige',
      defaultCardEffect: 'float',
      cardEffectKindVi: 'Khối đá cẩm thạch đánh bóng',
      cardEffectKindEn: 'Polished Monolith Elevation',
      cardEffectDescVi: 'Phiến đá cẩm thạch trắng đánh bóng với vân Marble Gray tự nhiên tinh xảo',
      cardEffectDescEn: 'Polished white marble slab with Marble Gray veining and Muted Gold trim',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#9A6B2F',
      activeBorderClass: 'border-[#9A6B2F]',
      idleBorderClass: 'border-[#DDD6CA] hover:border-[#9A6B2F]/70',
      activeBadgeClass: 'bg-[#F1EEE8] text-[#9A6B2F] border-[#9A6B2F]/40 shadow-xs',
      iconColor: '#9A6B2F',
      titleTextClass: 'text-[#171A1F]',
      bodyTextClass: 'text-[#4F555E]',
      accentTextClass: 'text-[#9A6B2F]',
      previewBorderClass: 'border-[#DDD6CA]',
      dividerClass: 'border-[#DDD6CA]/80',
      ctaIdleClass: 'bg-[#FAF9F6] text-[#9A6B2F] hover:bg-white border border-[#DDD6CA]',
      ctaActiveClass: 'bg-gradient-to-r from-[#9A6B2F] to-[#C5A880] text-white shadow-xs border border-[#9A6B2F]',
      toggleTrackDarkClass: 'bg-[#1B1E24] border-[#D6AE66]/45',
      toggleTrackLightClass: 'bg-[#EFECE5] border-[#DDD6CA]',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#D6AE66] to-[#F0C987] text-[#111317]',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#9A6B2F] to-[#C5A880] text-white',
      demoVideoUrl: 'https://cdn.dribbble.com/userupload/13498087/file/original-b120f6a1a15d71e493f8d4b2d13b0296.mp4',
      gradientBars: [
        { label: 'Muted Gold', width: '90%', gradient: 'linear-gradient(90deg, #9A6B2F, #C5A880)' },
        { label: 'Marble Gray', width: '76%', gradient: 'linear-gradient(90deg, #6E6A63, #9A6B2F)' },
      ],
      primaryPalette: [
        { name: 'Carrara White', hex: '#FAF9F6' },
        { name: 'Ivory Marble', hex: '#F6F4EF' },
        { name: 'Marble Gray', hex: '#6E6A63' },
        { name: 'Calacatta Beige', hex: '#C5A880' },
        { name: 'Muted Gold', hex: '#9A6B2F' },
      ],
    },
  },
  'marble-stone-dark': {
    id: 'marble-stone-dark',
    effectId: 'marble-stone',
    paletteKind: 'family-spectrum',
    hasDedicatedCss: true,
    fourWordName: { vi: 'Cẩm Thạch Đen Tối', en: 'Dark Marble Stone' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 100, blurIntensity: 0 },
    defaultWallpaperId: 'theme-bg-marble-stone-dark',
    config: {
      id: 'marble-stone-dark',
      familyId: 'marble-stone',
      familyLabel: 'Đá Cẩm Thạch',
      familyLabelEn: 'Marble Stone',
      mechanism: 'dark',
      counterpartMode: 'marble-stone-light',
      cardClassName: 'card-marble-stone-dark',
      name: 'Cẩm Thạch Đen Tối',
      label: 'Cẩm Thạch Đen Tối',
      shortBadge: 'Cẩm Thạch Tối',
      tagLabel: 'Nero Marquina · Black Marble · Silver Vein · Tối',
      modeLabel: 'Cẩm Thạch Đen Tối',
      isDark: true,
      icon: 'moon',
      color: '#D6AE66',
      desc: 'Phiên bản Tối của Đá Cẩm Thạch: Nero Marquina & Black Marble (#111317 → #1B1E24), Deep Charcoal (#171A20), Graphite (#20242C), Silver Vein (#9EA8B6) và mạch vàng (#D6AE66).',
      cardSampleStyle: {
        background:
          'linear-gradient(125deg, transparent 36%, rgba(214, 174, 102, 0.12) 38%, transparent 40%), linear-gradient(35deg, transparent 64%, rgba(158, 168, 182, 0.08) 66%, transparent 68%), linear-gradient(145deg, #20242C 0%, #1B1E24 55%, #111317 100%)',
        borderRadius: '14px',
        border: '1px solid rgba(214, 174, 102, 0.28)',
        boxShadow:
          '0 18px 40px -10px rgba(2, 4, 8, 0.80), inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 0 -1px 0 rgba(214, 174, 102, 0.18)',
        color: '#F3F4F6',
      },
      miniPreviewWrapStyle: {
        background: 'linear-gradient(145deg, #20242C 0%, #111317 100%)',
        borderColor: 'rgba(214, 174, 102, 0.30)',
        borderWidth: '1px',
      },
      miniTabStyle: {
        background: '#20242C',
        color: '#FFFFFF',
        borderColor: 'rgba(214, 174, 102, 0.28)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #D6AE66 0%, #F0C987 100%)',
        color: '#111317',
      },
      badgeColorClass: 'bg-[#20242C] text-[#D6AE66] border-[#D6AE66]/35',
    },
    background: {
      id: 'marble-stone-dark',
      presetId: 'theme-bg-marble-stone-dark',
      label: 'Nền Đá Cẩm Thạch Đen Nero Marquina & Deep Charcoal',
      themeMode: 'dark',
      imagePath: '',
      mediaKey: 'marble-stone',
      fallbackGradient:
        'radial-gradient(circle at 18% 18%, rgba(214, 174, 102, 0.15) 0%, transparent 52%), radial-gradient(circle at 82% 82%, rgba(158, 168, 182, 0.13) 0%, transparent 54%), linear-gradient(145deg, #111317 0%, #171A20 52%, #0C0E12 100%)',
      overlayBg:
        'radial-gradient(circle at 18% 18%, rgba(214, 174, 102, 0.20) 0%, transparent 52%), radial-gradient(circle at 82% 82%, rgba(158, 168, 182, 0.16) 0%, transparent 54%), linear-gradient(145deg, rgba(17, 19, 23, 0.78) 0%, rgba(27, 30, 36, 0.66) 52%, rgba(13, 15, 19, 0.82) 100%)',
    },
    cardSpec: {
      surfaceColorHex: '#1B1E24',
      surfaceColorNameVi: 'Đá đen Nero Marquina & Black Marble',
      surfaceColorNameEn: 'Nero Marquina & Black Marble',
      primaryColorHex: '#D6AE66',
      primaryColorNameVi: 'Mạch Vàng Kim & Silver Vein',
      primaryColorNameEn: 'Imperial Gold & Silver Vein',
      defaultCardEffect: 'float',
      cardEffectKindVi: 'Khối đá cẩm thạch đen vân vàng bạc',
      cardEffectKindEn: 'Obsidian Marble Monolith',
      cardEffectDescVi: 'Phiến đá cẩm thạch đen bóng chiều sâu kiến trúc với mạch vàng kim & Silver Vein',
      cardEffectDescEn: 'Polished black Nero Marquina marble slab with gold and silver mineral veins',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#D6AE66',
      activeBorderClass: 'border-[#D6AE66]',
      idleBorderClass: 'border-[#D6AE66]/25 hover:border-[#D6AE66]/70',
      activeBadgeClass: 'bg-[#20242C] text-[#D6AE66] border-[#D6AE66]/45 shadow-xs',
      iconColor: '#D6AE66',
      titleTextClass: 'text-[#FFFFFF]',
      bodyTextClass: 'text-[#C7CDD6]',
      accentTextClass: 'text-[#D6AE66]',
      previewBorderClass: 'border-[#D6AE66]/30',
      dividerClass: 'border-[#D6AE66]/20',
      ctaIdleClass: 'bg-[#20242C] text-[#F3F4F6] hover:bg-[#272C36] border border-[#D6AE66]/30',
      ctaActiveClass: 'bg-gradient-to-r from-[#D6AE66] to-[#F0C987] text-[#111317] font-bold shadow-xs border border-[#D6AE66]',
      toggleTrackDarkClass: 'bg-[#111317] border-[#D6AE66]/45',
      toggleTrackLightClass: 'bg-[#EFECE5] border-[#DDD6CA]',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#D6AE66] to-[#F0C987] text-[#111317]',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#9A6B2F] to-[#C5A880] text-white',
      demoVideoUrl: 'https://cdn.dribbble.com/userupload/18230475/file/original-d7ab36998c2277e97c1996d837a4673c.mp4',
      gradientBars: [
        { label: 'Imperial Gold', width: '92%', gradient: 'linear-gradient(90deg, #D6AE66, #F0C987)' },
        { label: 'Silver Vein', width: '78%', gradient: 'linear-gradient(90deg, #9EA8B6, #D6AE66)' },
      ],
      primaryPalette: [
        { name: 'Nero Marquina', hex: '#111317' },
        { name: 'Black Marble', hex: '#1B1E24' },
        { name: 'Graphite', hex: '#20242C' },
        { name: 'Deep Charcoal', hex: '#171A20' },
        { name: 'Silver Vein', hex: '#9EA8B6' },
      ],
    },
  },
};

export const UNIFIED_INTERFACE_THEMES: CardStyleConfig[] = [];
export const VALID_CARD_STYLES: ActiveCardStyleMode[] = [];
export const ACTIVE_CARD_STYLES_MAP = {} as Record<ActiveCardStyleMode, CardStyleConfig>;
export const CARD_STYLES_MAP = {} as Record<CardStyleMode, CardStyleConfig>;
export const CARD_STYLE_GROUPS: ThemeFamilyGroupMeta[] = [];
export const THEME_FOUR_WORD_NAMES = {} as Record<CardStyleMode, { vi: string; en: string }>;
export const THEME_NATIVE_SURFACE_DEPTH = {} as Record<CardStyleMode, SurfaceDepthMode>;
export const THEME_DEFAULT_GLASS_SETTINGS = {} as Record<
  CardStyleMode,
  { cardOpacity: number; blurIntensity: number }
>;
export const THEME_DEFAULT_WALLPAPER_ID = {} as Record<CardStyleMode, string>;
export const THEME_CARD_SPECS = {} as Record<CardStyleMode, ThemeCardSpec>;
export const THEME_VISUAL_META = {} as Record<CardStyleMode, ThemeVisualMeta>;
export const THEME_BACKGROUND_SPECS = {} as Record<CardStyleMode, ThemeBackgroundSpec>;

function clearRecord(obj: Record<string, unknown>): void {
  for (const key of Object.keys(obj)) {
    delete obj[key];
  }
}

export function rebuildRegistryDerivedCaches(): void {
  const entries = Object.values(ACTIVE_THEME_REGISTRY);
  const activeIds = entries.map((e) => e.id);

  // Fill defaults for status / effectId / hasDedicatedCss / paletteKind on every entry
  for (const entry of entries) {
    if (!entry.status) entry.status = 'active';
    if (!entry.effectId) {
      const fam = THEME_FAMILY_DEFINITIONS.find((f) => f.id === entry.config.familyId);
      entry.effectId = fam?.defaultEffectId || 'liquid-glass';
    }
    if (entry.hasDedicatedCss === undefined) {
      entry.hasDedicatedCss = true;
    }
    if (!entry.paletteKind) {
      entry.paletteKind = 'letter-14';
    }
  }

  syncActiveThemeModesFromRegistry(activeIds);
  syncShellCornerPolicyModes(activeIds);

  UNIFIED_INTERFACE_THEMES.length = 0;
  VALID_CARD_STYLES.length = 0;
  clearRecord(ACTIVE_CARD_STYLES_MAP as Record<string, unknown>);
  clearRecord(CARD_STYLES_MAP as Record<string, unknown>);
  clearRecord(THEME_FOUR_WORD_NAMES as Record<string, unknown>);
  clearRecord(THEME_NATIVE_SURFACE_DEPTH as Record<string, unknown>);
  clearRecord(THEME_DEFAULT_GLASS_SETTINGS as Record<string, unknown>);
  clearRecord(THEME_DEFAULT_WALLPAPER_ID as Record<string, unknown>);
  clearRecord(THEME_CARD_SPECS as Record<string, unknown>);
  clearRecord(THEME_VISUAL_META as Record<string, unknown>);
  clearRecord(THEME_BACKGROUND_SPECS as Record<string, unknown>);

  for (const entry of entries) {
    UNIFIED_INTERFACE_THEMES.push(entry.config);
    VALID_CARD_STYLES.push(entry.id);
    ACTIVE_CARD_STYLES_MAP[entry.id] = entry.config;
    CARD_STYLES_MAP[entry.id] = entry.config;
    THEME_FOUR_WORD_NAMES[entry.id] = entry.fourWordName;
    THEME_NATIVE_SURFACE_DEPTH[entry.id] = entry.nativeSurfaceDepth;
    THEME_DEFAULT_GLASS_SETTINGS[entry.id] = entry.defaultGlass;
    THEME_DEFAULT_WALLPAPER_ID[entry.id] = entry.defaultWallpaperId;
    THEME_CARD_SPECS[entry.id] = entry.cardSpec;
    THEME_VISUAL_META[entry.id] = entry.visualMeta;
    THEME_BACKGROUND_SPECS[entry.id] = entry.background;
  }

  for (const legacyId of LEGACY_DELETED_THEME_IDS) {
    const migrated = migrateThemeId(legacyId);
    const targetEntry = ACTIVE_THEME_REGISTRY[migrated];
    if (targetEntry) {
      CARD_STYLES_MAP[legacyId] = targetEntry.config;
      THEME_FOUR_WORD_NAMES[legacyId] = targetEntry.fourWordName;
      THEME_NATIVE_SURFACE_DEPTH[legacyId] = targetEntry.nativeSurfaceDepth;
      THEME_DEFAULT_GLASS_SETTINGS[legacyId] = targetEntry.defaultGlass;
      THEME_DEFAULT_WALLPAPER_ID[legacyId] = targetEntry.defaultWallpaperId;
      THEME_CARD_SPECS[legacyId] = targetEntry.cardSpec;
      THEME_VISUAL_META[legacyId] = targetEntry.visualMeta;
      THEME_BACKGROUND_SPECS[legacyId] = targetEntry.background;
    }
  }

  CARD_STYLE_GROUPS.length = 0;
  for (const group of THEME_FAMILY_DEFINITIONS) {
    CARD_STYLE_GROUPS.push({
      ...group,
      presets: UNIFIED_INTERFACE_THEMES.filter((theme) => theme.familyId === group.id),
    });
  }
}

rebuildRegistryDerivedCaches();

export const THEME_REGISTRY_INTERNAL_COMMIT_TOKEN = Symbol.for(
  'theme-engine.registry.internal-commit'
);

export interface ThemeRegistrySnapshot {
  entries: Record<string, UnifiedThemeEntry>;
  families: ThemeFamilyDefinition[];
}

export function snapshotThemeRegistryState(): ThemeRegistrySnapshot {
  const entries: Record<string, UnifiedThemeEntry> = {};
  for (const [key, val] of Object.entries(ACTIVE_THEME_REGISTRY)) {
    entries[key] = val;
  }
  return {
    entries,
    families: THEME_FAMILY_DEFINITIONS.map((f) => ({ ...f, swatches: [...f.swatches] })),
  };
}

export function restoreThemeRegistryState(snapshot: ThemeRegistrySnapshot): void {
  clearRecord(ACTIVE_THEME_REGISTRY as Record<string, unknown>);
  for (const [key, val] of Object.entries(snapshot.entries)) {
    ACTIVE_THEME_REGISTRY[key] = val;
  }
  THEME_FAMILY_DEFINITIONS.length = 0;
  for (const fam of snapshot.families) {
    THEME_FAMILY_DEFINITIONS.push({ ...fam, swatches: [...fam.swatches] });
  }
  rebuildRegistryDerivedCaches();
}

/**
 * Internal low-level commit helper. External callers MUST use
 * `registerValidatedThemeEntry(...)` or `registerValidatedThemeFamily(...)`
 * from `themeValidation.ts` so full schema, duplicate, family, token,
 * contrast, and atomic rollback guarantees are enforced.
 */
export function commitThemeEntryInternal(
  entry: UnifiedThemeEntry,
  commitToken: symbol
): void {
  if (commitToken !== THEME_REGISTRY_INTERNAL_COMMIT_TOKEN) {
    throw new Error(
      'Direct unvalidated theme registry mutation is forbidden. Use registerValidatedThemeEntry(...) instead.'
    );
  }
  ACTIVE_THEME_REGISTRY[entry.id] = {
    status: 'active',
    hasDedicatedCss: false,
    ...entry,
  };
  rebuildRegistryDerivedCaches();
}

/**
 * Internal low-level family commit helper. External callers MUST use
 * `registerValidatedThemeFamily(...)` from `themeValidation.ts`.
 */
export function commitThemeFamilyInternal(
  family: ThemeFamilyDefinition,
  initialEntries: UnifiedThemeEntry[],
  commitToken: symbol
): void {
  if (commitToken !== THEME_REGISTRY_INTERNAL_COMMIT_TOKEN) {
    throw new Error(
      'Direct unvalidated theme family mutation is forbidden. Use registerValidatedThemeFamily(...) instead.'
    );
  }
  THEME_FAMILY_DEFINITIONS.push({
    ...family,
    swatches: [...family.swatches],
  });
  for (const entry of initialEntries) {
    ACTIVE_THEME_REGISTRY[entry.id] = {
      status: 'active',
      hasDedicatedCss: false,
      ...entry,
    };
  }
  rebuildRegistryDerivedCaches();
}

export function unregisterThemeEntry(id: ActiveCardStyleMode): boolean {
  if (!(id in ACTIVE_THEME_REGISTRY)) return false;
  delete ACTIVE_THEME_REGISTRY[id];
  rebuildRegistryDerivedCaches();
  return true;
}

export function unregisterThemeFamily(familyId: string): boolean {
  const familyIndex = THEME_FAMILY_DEFINITIONS.findIndex((f) => f.id === familyId);
  if (familyIndex === -1) return false;
  THEME_FAMILY_DEFINITIONS.splice(familyIndex, 1);
  for (const [id, entry] of Object.entries(ACTIVE_THEME_REGISTRY)) {
    if (entry.config.familyId === familyId) {
      delete ACTIVE_THEME_REGISTRY[id];
    }
  }
  rebuildRegistryDerivedCaches();
  return true;
}

export function getRegisteredThemeEntry(id: string | null | undefined): UnifiedThemeEntry | undefined {
  if (!id) return undefined;
  return ACTIVE_THEME_REGISTRY[id as ActiveCardStyleMode];
}
