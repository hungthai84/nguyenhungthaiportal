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
];

export const ACTIVE_THEME_REGISTRY: Record<ActiveCardStyleMode, UnifiedThemeEntry> = {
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
      label: 'Nền Da Bò Thủ Công Tối Khâu Chỉ',
      themeMode: 'color',
      imagePath: '',
      mediaKey: 'cowhide-leather-dark',
      fallbackGradient:
        'radial-gradient(circle at 20% 18%, rgba(217, 119, 6, 0.28) 0%, transparent 54%), radial-gradient(circle at 82% 24%, rgba(168, 98, 42, 0.24) 0%, transparent 54%), radial-gradient(circle at 65% 84%, rgba(120, 53, 15, 0.24) 0%, transparent 56%), linear-gradient(145deg, #2D180A 0%, #1B0E06 50%, #3A1F0D 100%)',
      overlayBg:
        'radial-gradient(circle at 20% 18%, rgba(217, 119, 6, 0.14) 0%, transparent 52%), linear-gradient(145deg, rgba(22, 11, 5, 0.24) 0%, rgba(30, 16, 7, 0.14) 50%, rgba(16, 8, 3, 0.34) 100%)',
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
