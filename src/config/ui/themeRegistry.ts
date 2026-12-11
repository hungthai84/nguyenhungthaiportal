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
    id: 'dong-son-bronze',
    label: 'Trống Đồng Lạc Việt',
    labelEn: 'Lac Viet Bronze',
    description:
      'Chất liệu đồng đúc truyền thống Lạc Việt chạm khắc hoa văn hoa sen, chim Lạc & mặt trời sắc sảo, kết hợp bảng màu đồng thau và patina xanh ngọc độc đáo.',
    descriptionEn:
      'Traditional Vietnamese Lac Viet cast bronze with intricate Lac bird and sun-star motifs, paired with a dedicated brass bronze and verdigris patina palette.',
    icon: 'sun',
    defaultEffectId: 'dong-son-bronze',
    defaultMode: 'light-dong-son-bronze',
    lightMode: 'light-dong-son-bronze',
    darkMode: 'dong-son-bronze',
    colorMode: 'dong-son-bronze',
    swatches: ['#8B5E1A', '#A87624', '#E2B857'],
  },
  {
    id: 'cowhide-leather',
    label: 'Da Bò Thủ Công',
    labelEn: 'Cowhide Leather',
    description:
      'Chất liệu da bò thủ công chỉ khâu tay cổ điển ở cả phiên bản Da Kem Sáng và Da Nâu Tối cùng nhóm màu nâu cognac - kem dành riêng.',
    descriptionEn:
      'Handcrafted cowhide leather with saddle stitching in both Warm Ivory Light and Cognac Brown Dark with its dedicated leather palette.',
    icon: 'briefcase',
    defaultEffectId: 'cowhide-leather',
    defaultMode: 'cowhide-leather',
    lightMode: 'light-cowhide-leather',
    darkMode: 'cowhide-leather',
    colorMode: 'cowhide-leather',
    swatches: ['#8B5A2B', '#2B221E', '#E5B87E'],
  },
  {
    id: 'mica-fluent',
    label: 'Mica Fluent',
    labelEn: 'Mica Fluent',
    description:
      'Chất liệu kính mờ Mica Fluent xuyên thấu hiện đại chuẩn Fluent Design, kết hợp trọn bộ 16 sắc màu Material Design (#F44336 → #FF5722) cho toàn website.',
    descriptionEn:
      'Modern translucent Mica Fluent surface paired with the full 16-color Material Design spectrum (#F44336 to #FF5722) across light and dark appearances.',
    icon: 'sparkles',
    defaultEffectId: 'mica-fluent',
    defaultMode: 'mica-fluent',
    lightMode: 'mica-fluent',
    darkMode: 'dark-mica-fluent',
    colorMode: 'mica-fluent',
    swatches: ['#2196F3', '#E91E63', '#00BCD4', '#4CAF50', '#FFC107'],
  },
];

export const ACTIVE_THEME_REGISTRY: Record<string, UnifiedThemeEntry> = {
  'dong-son-bronze': {
    id: 'dong-son-bronze',
    effectId: 'dong-son-bronze',
    paletteKind: 'family-spectrum',
    fourWordName: { vi: 'Trống Đồng Cổ Tối', en: 'Dong Son Dark' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 100, blurIntensity: 0 },
    defaultWallpaperId: 'theme-bg-dong-son-bronze',
    config: {
      id: 'dong-son-bronze',
      familyId: 'dong-son-bronze',
      familyLabel: 'Trống Đồng Lạc Việt',
      familyLabelEn: 'Lac Viet Bronze Drum',
      mechanism: 'dark',
      counterpartMode: 'light-dong-son-bronze',
      cardClassName: 'card-dong-son-bronze',
      name: 'Trống Đồng Cổ Tối',
      label: 'Trống Đồng Cổ Tối',
      shortBadge: 'Trống Đồng Tối',
      tagLabel: 'Trống Đồng Lạc Việt · Ánh kim cổ',
      modeLabel: 'Trống Đồng Cổ Tối',
      isDark: true,
      icon: 'sun',
      color: '#C79634',
      desc: 'Đồng đúc Lạc Việt nền trầm huyền bí kết hợp ánh vàng mặt trời chạm khắc và sắc xanh ngọc gỉ đồng sang trọng.',
      cardSampleStyle: {
        background: 'linear-gradient(148deg, #2E2618 0%, #1C180F 54%, #12100B 100%)',
        borderRadius: '14px',
        border: '2px solid rgba(226, 184, 87, 0.50)',
        boxShadow:
          '0 18px 38px rgba(0, 0, 0, 0.56), inset 0 1.5px 3px rgba(240, 207, 123, 0.24)',
        color: '#FFF9E6',
      },
      miniPreviewWrapStyle: {
        background: 'linear-gradient(148deg, #2A2214 0%, #16130B 100%)',
        borderColor: 'rgba(226, 184, 87, 0.48)',
      },
      miniTabStyle: {
        background: 'rgba(42, 34, 20, 0.90)',
        color: '#FFF9E6',
        borderColor: 'rgba(226, 184, 87, 0.45)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #C79634 0%, #8B5E1A 100%)',
        color: '#FFFDF5',
      },
      badgeColorClass: 'bg-[#2A2214]/90 text-[#FFF9E6] border-[#E2B857]/55',
    },
    background: {
      id: 'dong-son-bronze',
      presetId: 'theme-bg-dong-son-bronze',
      label: 'Nền Trống Đồng Đông Sơn Cổ Tối',
      themeMode: 'dark',
      imagePath: '',
      mediaKey: 'dong-son-bronze-dark',
      fallbackGradient:
        'radial-gradient(circle at 20% 18%, rgba(226, 184, 87, 0.24) 0%, transparent 54%), radial-gradient(circle at 82% 24%, rgba(79, 179, 152, 0.16) 0%, transparent 52%), linear-gradient(148deg, #1E1A11 0%, #14110B 52%, #0D0B07 100%)',
      overlayBg: 'transparent',
    },
    cardSpec: {
      surfaceColorHex: '#211C11',
      surfaceColorNameVi: 'Đồng cổ Đông Sơn trầm',
      surfaceColorNameEn: 'Obsidian Dong Son Bronze',
      primaryColorHex: '#E2B857',
      primaryColorNameVi: 'Vàng đồng mặt trời',
      primaryColorNameEn: 'Gilded Sun-Star Gold',
      defaultCardEffect: 'float',
      cardEffectKindVi: 'Đồng đúc chạm khắc nổi',
      cardEffectKindEn: 'Engraved Cast Bronze',
      cardEffectDescVi: 'Nổi mượt tinh tế với viền ánh kim đồng cổ và họa tiết trống đồng',
      cardEffectDescEn: 'Refined bronze elevation with burnished antique gold relief trim',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#E2B857',
      activeBorderClass: 'border-[#E2B857]',
      idleBorderClass: 'border-[#4A3B1F] hover:border-[#C79634]',
      activeBadgeClass: 'bg-gradient-to-r from-[#C79634] to-[#8B5E1A] text-[#FFFDF5] border-[#F0CF7B]/80',
      iconColor: '#E2B857',
      titleTextClass: 'text-[#FFF9E6]',
      bodyTextClass: 'text-[#E5D4AD]',
      accentTextClass: 'text-[#E2B857]',
      previewBorderClass: 'border-[#E2B857]/45',
      dividerClass: 'border-[#E2B857]/30',
      ctaIdleClass: 'bg-[#2A2214]/90 text-[#FFF9E6] hover:bg-[#1E180E] border border-[#E2B857]/35',
      ctaActiveClass: 'bg-gradient-to-r from-[#C79634] to-[#8B5E1A] text-[#FFFDF5] shadow-xs border border-[#F0CF7B]/65',
      toggleTrackDarkClass: 'bg-[#1F1A10] border-[#E2B857]/55',
      toggleTrackLightClass: 'bg-[#F6EED9] border-[#8B5E1A]/55',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#F0CF7B] to-[#C79634] text-[#1A150B]',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#A87624] to-[#6F4A12] text-[#FFFDF5]',
      demoVideoUrl:
        'https://cdn.scena.ai/project/10223/cc5a8e558d2380dc8bfb96fd26cd877e444d63b6a7036a8530abd823d6d6da63.mp4',
      gradientBars: [
        { label: 'B1', width: '90%', gradient: 'linear-gradient(90deg, #C79634, #F0CF7B)' },
        { label: 'B2', width: '76%', gradient: 'linear-gradient(90deg, #A87624, #E2B857)' },
      ],
      primaryPalette: [
        { name: 'Vàng Mặt Trời', hex: '#E2B857' },
        { name: 'Đồng Cổ Nâu', hex: '#94661C' },
        { name: 'Đồng Thau Sáng', hex: '#A87624' },
        { name: 'Đồng Đúc Trầm', hex: '#1C180F' },
      ],
    },
  },
  'light-dong-son-bronze': {
    id: 'light-dong-son-bronze',
    effectId: 'dong-son-bronze',
    paletteKind: 'family-spectrum',
    fourWordName: { vi: 'Trống Đồng Ánh Sáng', en: 'Dong Son Light' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 100, blurIntensity: 0 },
    defaultWallpaperId: 'theme-bg-light-dong-son-bronze',
    config: {
      id: 'light-dong-son-bronze',
      familyId: 'dong-son-bronze',
      familyLabel: 'Trống Đồng Lạc Việt',
      familyLabelEn: 'Lac Viet Bronze Drum',
      mechanism: 'light',
      counterpartMode: 'dong-son-bronze',
      cardClassName: 'card-light-dong-son-bronze',
      name: 'Trống Đồng Ánh Sáng',
      label: 'Trống Đồng Ánh Sáng',
      shortBadge: 'Trống Đồng Sáng',
      tagLabel: 'Trống Đồng Lạc Việt · Đồng vàng sáng',
      modeLabel: 'Trống Đồng Ánh Sáng',
      isDark: false,
      icon: 'sun',
      color: '#8B5E1A',
      desc: 'Sắc đồng vàng cổ ánh nắng với vân chạm khắc trống đồng Lạc Việt tinh tế, nền sáng ấm áp và điểm nhấn xanh ngọc gỉ đồng thanh lịch.',
      cardSampleStyle: {
        background: 'linear-gradient(148deg, #FBF6E8 0%, #EFE2C4 52%, #DFC693 100%)',
        borderRadius: '14px',
        border: '2px solid #BFA065',
        boxShadow:
          '0 14px 30px rgba(86, 62, 18, 0.16), inset 0 1.5px 2px rgba(255, 250, 232, 0.90)',
        color: '#281F10',
      },
      miniPreviewWrapStyle: {
        background: 'linear-gradient(148deg, #FBF6E8 0%, #DFC693 100%)',
        borderColor: 'rgba(139, 94, 26, 0.45)',
      },
      miniTabStyle: {
        background: '#FFFDF5',
        color: '#281F10',
        borderColor: 'rgba(139, 94, 26, 0.40)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #A87624 0%, #8B5E1A 55%, #5C3D0E 100%)',
        color: '#FFFDF5',
      },
      badgeColorClass: 'bg-[#FBF6E8] text-[#8B5E1A] border-[#BFA065]',
    },
    background: {
      id: 'light-dong-son-bronze',
      presetId: 'theme-bg-light-dong-son-bronze',
      label: 'Nền Trống Đồng Đông Sơn Sáng',
      themeMode: 'light',
      imagePath: '',
      mediaKey: 'dong-son-bronze-light',
      fallbackGradient:
        'radial-gradient(circle at 18% 20%, rgba(184, 134, 11, 0.20) 0%, transparent 54%), radial-gradient(circle at 84% 24%, rgba(30, 96, 82, 0.12) 0%, transparent 52%), linear-gradient(148deg, #F6EED9 0%, #E7D6B0 52%, #D7BE8A 100%)',
      overlayBg: 'transparent',
    },
    cardSpec: {
      surfaceColorHex: '#EFE2C4',
      surfaceColorNameVi: 'Đồng vàng cổ sáng',
      surfaceColorNameEn: 'Sunlit Antique Bronze',
      primaryColorHex: '#8B5E1A',
      primaryColorNameVi: 'Đồng vàng Đông Sơn',
      primaryColorNameEn: 'Dong Son Burnished Bronze',
      defaultCardEffect: 'float',
      cardEffectKindVi: 'Đồng chạm khắc ánh sáng',
      cardEffectKindEn: 'Sunlit Engraved Bronze',
      cardEffectDescVi: 'Bề mặt đồng vàng cổ sáng ánh satin cùng đường viền chạm khắc sắc nét',
      cardEffectDescEn: 'Warm sunlit satin bronze with crisp engraved rim framing',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#8B5E1A',
      activeBorderClass: 'border-[#BFA065]',
      idleBorderClass: 'border-[#C8AC74]/75 hover:border-[#8B5E1A]',
      activeBadgeClass: 'bg-[#FBF6E8] text-[#8B5E1A] border-[#BFA065]/65',
      iconColor: '#8B5E1A',
      titleTextClass: 'text-[#1C150A]',
      bodyTextClass: 'text-[#514127]',
      accentTextClass: 'text-[#8B5E1A]',
      previewBorderClass: 'border-[#BFA065]/65',
      dividerClass: 'border-[#BFA065]/45',
      ctaIdleClass: 'bg-[#FFFDF5] text-[#6F4A12] hover:bg-[#EFE2C4] border border-[#BFA065]/65',
      ctaActiveClass: 'bg-gradient-to-r from-[#A87624] to-[#5C3D0E] text-[#FFFDF5] shadow-xs border border-[#E5CE9A]',
      toggleTrackDarkClass: 'bg-[#1F1A10] border-[#E2B857]/55',
      toggleTrackLightClass: 'bg-[#FBF6E8] border-[#BFA065]/65',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#F0CF7B] to-[#C79634] text-[#1A150B]',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#A87624] to-[#5C3D0E] text-[#FFFDF5]',
      demoVideoUrl:
        'https://cdn.scena.ai/project/10223/cc5a8e558d2380dc8bfb96fd26cd877e444d63b6a7036a8530abd823d6d6da63.mp4',
      gradientBars: [
        { label: 'Đồng Vàng Sáng', width: '88%', gradient: 'linear-gradient(90deg, #C8AC74, #8B5E1A)' },
        { label: 'Đồng Sáng Đậm', width: '74%', gradient: 'linear-gradient(90deg, #A87624, #6F4A12)' },
      ],
      primaryPalette: [
        { name: 'Đồng Vàng Nhạt', hex: '#FBF6E8' },
        { name: 'Ánh Kim Cổ', hex: '#DFC693' },
        { name: 'Đồng Lạc Việt', hex: '#8B5E1A' },
        { name: 'Đồng Thau Đậm', hex: '#A87624' },
      ],
    },
  },
  'cowhide-leather': {
    id: 'cowhide-leather',
    effectId: 'cowhide-leather',
    paletteKind: 'family-spectrum',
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
      label: 'Nền Da Bò Thủ Công Tối Khâu Chỉ',
      themeMode: 'color',
      imagePath: '',
      mediaKey: 'cowhide-leather-dark',
      fallbackGradient:
        'radial-gradient(circle at 20% 18%, rgba(217, 119, 6, 0.28) 0%, transparent 54%), radial-gradient(circle at 82% 24%, rgba(168, 98, 42, 0.24) 0%, transparent 54%), radial-gradient(circle at 65% 84%, rgba(120, 53, 15, 0.24) 0%, transparent 56%), linear-gradient(145deg, #2D180A 0%, #1B0E06 50%, #3A1F0D 100%)',
      overlayBg: 'transparent',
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
    effectId: 'cowhide-leather',
    paletteKind: 'family-spectrum',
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
      overlayBg: 'transparent',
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
  'mica-fluent': {
    id: 'mica-fluent',
    effectId: 'mica-fluent',
    paletteKind: 'letter-14',
    fourWordName: { vi: 'Mica Fluent Hiện Đại', en: 'Mica Fluent Light' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 82, blurIntensity: 22 },
    defaultWallpaperId: 'theme-bg-mica-fluent',
    config: {
      id: 'mica-fluent',
      familyId: 'mica-fluent',
      familyLabel: 'Mica Fluent',
      familyLabelEn: 'Mica Fluent',
      mechanism: 'light',
      counterpartMode: 'dark-mica-fluent',
      cardClassName: 'card-mica-fluent',
      name: 'Mica Fluent Sáng',
      label: 'Mica Fluent Sáng',
      shortBadge: 'Mica Sáng',
      tagLabel: 'Mica Fluent · 16 màu Material',
      modeLabel: 'Mica Fluent Sáng',
      isDark: false,
      icon: 'sparkles',
      color: '#2196F3',
      desc: 'Bề mặt kính mờ Mica Fluent thanh thoát hiện đại kết hợp trọn bộ 16 sắc màu Material Design trên toàn website.',
      cardSampleStyle: {
        background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.86) 0%, rgba(232, 244, 255, 0.80) 100%)',
        borderRadius: '14px',
        border: '1.5px solid rgba(255, 255, 255, 0.85)',
        boxShadow: '0 12px 30px rgba(15, 23, 42, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.94)',
        color: '#0F172A',
      },
      miniPreviewWrapStyle: {
        background: 'linear-gradient(145deg, #FFFFFF 0%, #E3F2FD 100%)',
        borderColor: 'rgba(33, 150, 243, 0.28)',
      },
      miniTabStyle: {
        background: 'rgba(255, 255, 255, 0.92)',
        color: '#0F172A',
        borderColor: 'rgba(33, 150, 243, 0.26)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #3F51B5 0%, #2196F3 52%, #00BCD4 100%)',
        color: '#FFFFFF',
      },
      badgeColorClass: 'bg-white/85 text-[#1976D2] border-[#90CAF9]',
    },
    background: {
      id: 'mica-fluent',
      presetId: 'theme-bg-mica-fluent',
      label: 'Nền Kính Mờ Mica Fluent Sáng',
      themeMode: 'light',
      imagePath: '',
      mediaKey: 'mica-fluent',
      fallbackGradient:
        'radial-gradient(circle at 16% 18%, rgba(33, 150, 243, 0.18) 0%, transparent 48%), radial-gradient(circle at 84% 22%, rgba(233, 30, 99, 0.14) 0%, transparent 48%), radial-gradient(circle at 50% 84%, rgba(0, 188, 212, 0.15) 0%, transparent 50%), radial-gradient(circle at 82% 82%, rgba(255, 193, 7, 0.12) 0%, transparent 46%), linear-gradient(145deg, #EEF5FD 0%, #E3EEFA 52%, #DAE8F8 100%)',
      overlayBg: 'transparent',
    },
    cardSpec: {
      surfaceColorHex: '#F8FBFF',
      surfaceColorNameVi: 'Kính mờ Mica sáng',
      surfaceColorNameEn: 'Luminous Frosted Mica',
      primaryColorHex: '#2196F3',
      primaryColorNameVi: 'Hệ 16 sắc màu Material',
      primaryColorNameEn: 'Material 16-Color Spectrum',
      defaultCardEffect: 'tilt',
      cardEffectKindVi: 'Kính mờ Mica phản quang',
      cardEffectKindEn: 'Frosted Mica Luminosity',
      cardEffectDescVi: 'Bề mặt Mica xuyên thấu ánh sáng kết hợp 16 sắc màu Material Design',
      cardEffectDescEn: 'Translucent Fluent Mica frosted depth showcasing 16 Material Design colors',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#2196F3',
      activeBorderClass: 'border-[#2196F3]',
      idleBorderClass: 'border-slate-200/80 hover:border-[#2196F3]',
      activeBadgeClass: 'bg-gradient-to-r from-[#3F51B5] to-[#00BCD4] text-white border-white/60',
      iconColor: '#2196F3',
      titleTextClass: 'text-[#0F172A]',
      bodyTextClass: 'text-[#334155]',
      accentTextClass: 'text-[#1976D2]',
      previewBorderClass: 'border-slate-200/80',
      dividerClass: 'border-slate-200/70',
      ctaIdleClass: 'bg-white/85 text-[#1E293B] hover:bg-sky-50 border border-slate-200/80',
      ctaActiveClass: 'bg-gradient-to-r from-[#3F51B5] via-[#2196F3] to-[#00BCD4] text-white shadow-xs border border-white/50',
      toggleTrackDarkClass: 'bg-[#12192B] border-[#03A9F4]/50',
      toggleTrackLightClass: 'bg-[#EEF5FD] border-[#2196F3]/45',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#03A9F4] to-[#00BCD4] text-[#07111E]',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#3F51B5] to-[#2196F3] text-white',
      demoVideoUrl:
        'https://cdn.scena.ai/project/10223/cc5a8e558d2380dc8bfb96fd26cd877e444d63b6a7036a8530abd823d6d6da63.mp4',
      gradientBars: [
        { label: '16 Sắc Màu', width: '94%', gradient: 'linear-gradient(90deg, #F44336, #E91E63, #9C27B0, #3F51B5, #2196F3, #00BCD4, #4CAF50, #CDDC39, #FFEB3B, #FF9800, #FF5722)' },
        { label: 'Mica Glow', width: '80%', gradient: 'linear-gradient(90deg, #673AB7, #2196F3, #009688, #FFC107)' },
      ],
      primaryPalette: [
        { name: 'Xanh Dương', hex: '#2196F3' },
        { name: 'Hồng Rực', hex: '#E91E63' },
        { name: 'Ngọc Lam', hex: '#00BCD4' },
        { name: 'Cam Hổ Phách', hex: '#FF9800' },
      ],
    },
  },
  'dark-mica-fluent': {
    id: 'dark-mica-fluent',
    effectId: 'mica-fluent',
    paletteKind: 'letter-14',
    fourWordName: { vi: 'Mica Fluent Đêm', en: 'Mica Fluent Dark' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 80, blurIntensity: 24 },
    defaultWallpaperId: 'theme-bg-dark-mica-fluent',
    config: {
      id: 'dark-mica-fluent',
      familyId: 'mica-fluent',
      familyLabel: 'Mica Fluent',
      familyLabelEn: 'Mica Fluent',
      mechanism: 'dark',
      counterpartMode: 'mica-fluent',
      cardClassName: 'card-dark-mica-fluent',
      name: 'Mica Fluent Đêm',
      label: 'Mica Fluent Đêm',
      shortBadge: 'Mica Đêm',
      tagLabel: 'Mica Fluent · 16 màu phát sáng',
      modeLabel: 'Mica Fluent Đêm',
      isDark: true,
      icon: 'sparkles',
      color: '#03A9F4',
      desc: 'Bề mặt kính mờ Mica Fluent ban đêm sâu lắng làm nổi bật 16 sắc màu Material Design rực rỡ trên toàn bộ website.',
      cardSampleStyle: {
        background: 'linear-gradient(148deg, rgba(24, 33, 54, 0.84) 0%, rgba(12, 18, 32, 0.90) 100%)',
        borderRadius: '14px',
        border: '1.5px solid rgba(255, 255, 255, 0.16)',
        boxShadow: '0 18px 40px rgba(2, 6, 23, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.16)',
        color: '#F8FAFC',
      },
      miniPreviewWrapStyle: {
        background: 'linear-gradient(148deg, #161F36 0%, #0A0F1C 100%)',
        borderColor: 'rgba(3, 169, 244, 0.36)',
      },
      miniTabStyle: {
        background: 'rgba(24, 34, 58, 0.88)',
        color: '#F8FAFC',
        borderColor: 'rgba(3, 169, 244, 0.32)',
      },
      miniBtnStyle: {
        background: 'linear-gradient(135deg, #2196F3 0%, #03A9F4 52%, #00BCD4 100%)',
        color: '#07111E',
      },
      badgeColorClass: 'bg-[#12192B]/90 text-[#03A9F4] border-[#03A9F4]/45',
    },
    background: {
      id: 'dark-mica-fluent',
      presetId: 'theme-bg-dark-mica-fluent',
      label: 'Nền Kính Mờ Mica Fluent Đêm',
      themeMode: 'dark',
      imagePath: '',
      mediaKey: 'dark-mica-fluent',
      fallbackGradient:
        'radial-gradient(circle at 16% 18%, rgba(33, 150, 243, 0.22) 0%, transparent 48%), radial-gradient(circle at 84% 22%, rgba(233, 30, 99, 0.18) 0%, transparent 48%), radial-gradient(circle at 52% 84%, rgba(0, 188, 212, 0.16) 0%, transparent 50%), radial-gradient(circle at 18% 82%, rgba(76, 175, 80, 0.14) 0%, transparent 46%), linear-gradient(145deg, #0A0F1C 0%, #11182B 52%, #070B14 100%)',
      overlayBg: 'transparent',
    },
    cardSpec: {
      surfaceColorHex: '#12192B',
      surfaceColorNameVi: 'Kính mờ Mica đêm',
      surfaceColorNameEn: 'Obsidian Frosted Mica',
      primaryColorHex: '#03A9F4',
      primaryColorNameVi: 'Hệ 16 sắc màu Material',
      primaryColorNameEn: 'Material 16-Color Spectrum',
      defaultCardEffect: 'tilt',
      cardEffectKindVi: 'Kính mờ Mica đêm sâu',
      cardEffectKindEn: 'Deep Obsidian Mica',
      cardEffectDescVi: 'Nền kính mờ tối sâu làm nổi bật trọn bộ 16 sắc màu Material Design',
      cardEffectDescEn: 'Deep dark translucent Mica showcasing 16 luminous Material Design colors',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#03A9F4',
      activeBorderClass: 'border-[#03A9F4]',
      idleBorderClass: 'border-white/15 hover:border-[#03A9F4]',
      activeBadgeClass: 'bg-gradient-to-r from-[#2196F3] to-[#00BCD4] text-[#07111E] border-white/30',
      iconColor: '#03A9F4',
      titleTextClass: 'text-[#F8FAFC]',
      bodyTextClass: 'text-[#CBD5E1]',
      accentTextClass: 'text-[#03A9F4]',
      previewBorderClass: 'border-white/15',
      dividerClass: 'border-white/12',
      ctaIdleClass: 'bg-[#18223A]/85 text-[#F8FAFC] hover:bg-[#223050] border border-white/15',
      ctaActiveClass: 'bg-gradient-to-r from-[#2196F3] via-[#03A9F4] to-[#00BCD4] text-[#07111E] shadow-xs border border-white/30',
      toggleTrackDarkClass: 'bg-[#12192B] border-[#03A9F4]/50',
      toggleTrackLightClass: 'bg-[#EEF5FD] border-[#2196F3]/45',
      toggleThumbDarkClass: 'bg-gradient-to-br from-[#03A9F4] to-[#00BCD4] text-[#07111E]',
      toggleThumbLightClass: 'bg-gradient-to-br from-[#3F51B5] to-[#2196F3] text-white',
      demoVideoUrl:
        'https://cdn.scena.ai/project/10223/cc5a8e558d2380dc8bfb96fd26cd877e444d63b6a7036a8530abd823d6d6da63.mp4',
      gradientBars: [
        { label: '16 Sắc Màu', width: '94%', gradient: 'linear-gradient(90deg, #F44336, #E91E63, #9C27B0, #3F51B5, #2196F3, #00BCD4, #4CAF50, #CDDC39, #FFEB3B, #FF9800, #FF5722)' },
        { label: 'Mica Neon', width: '80%', gradient: 'linear-gradient(90deg, #00BCD4, #03A9F4, #E91E63, #FFC107)' },
      ],
      primaryPalette: [
        { name: 'Thiên Thanh', hex: '#03A9F4' },
        { name: 'Ngọc Lam', hex: '#00BCD4' },
        { name: 'Lục Bảo', hex: '#4CAF50' },
        { name: 'Vàng Hổ Phách', hex: '#FFC107' },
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
      entry.effectId = fam?.defaultEffectId || 'cowhide-leather';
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
