import React, { useEffect, useState } from 'react';
import { WebIcon } from '@/components/ui/WebIcon';
import { BlurUpImage } from '@/components/ui/BlurUpImage';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { CardStyleConfig, CardStyleMode, ThemeVisualMeta } from '@/config/ui/theme.types';
export type { ThemeVisualMeta };
import {
  DEFAULT_CORNER_RADIUS,
  FLAT_COLOR_SYSTEM_PALETTE,
  LETTER_14_COLOR_PALETTE,
  MAX_CORNER_RADIUS,
  MIN_CORNER_RADIUS,
  THEME_CARD_SPECS,
  THEME_DEFAULT_WALLPAPER_ID,
  ThemeBackgroundSpec,
} from '@/config/ui/themeDefaults';
import { resolveThemePreview } from '@/config/ui/themePreview';
import { WALLPAPER_PRESETS_LIST, getWallpaperThumbnailUrl } from '@/data/wallpapers';
import { useTheme } from '@/hooks/useTheme';
import {
  enforceBgVideoAttributes,
  ensureBgVideoPlaying,
  normalizePlayableMp4Src,
  restartBgVideoLoop,
  tryRecoverMp4VideoError,
} from '@/utils/videoPlayback';

export interface ThemePresetCardProps {
  preset: CardStyleConfig;
  groupIcon: string;
  groupLabel: string;
  meta: ThemeVisualMeta;
  bgSpec?: ThemeBackgroundSpec;
  sampleProps: React.CSSProperties;
  isActive: boolean;
  isEn: boolean;
  isVideoVisible: boolean;
  hasVideoFailed: boolean;
  displayPresetName: string;
  displayEnglishName?: string;
  displayShortBadge?: string;
  displayDesc: string;
  lightModeId?: CardStyleMode;
  darkModeId?: CardStyleMode;
  currentVariant?: 'light' | 'dark';
  onVariantChange?: (variant: 'light' | 'dark') => void;
  onSelectTheme: (mode: CardStyleMode, label: string) => void;
  onToggleVideo: (id: CardStyleMode) => void;
  onVideoError: (id: CardStyleMode) => void;
  isExpanded?: boolean;
  onToggleExpand?: (mode: CardStyleMode) => void;
}

export const ThemePresetCard: React.FC<ThemePresetCardProps> = React.memo(
  ({
    preset,
    groupIcon,
    groupLabel,
    meta,
    bgSpec,
    sampleProps,
    isActive,
    isEn,
    isVideoVisible,
    hasVideoFailed,
    displayPresetName,
    displayEnglishName,
    displayDesc,
    lightModeId,
    darkModeId,
    currentVariant,
    onVariantChange,
    onSelectTheme,
    onToggleVideo,
    onVideoError,
    isExpanded,
    onToggleExpand,
  }) => {
    const {
      getGlassSettingsForMode,
      updateGlassSettings,
      resetGlassSettings,
      getCornerRadiusForMode,
      setCornerRadius,
      resetCornerRadius,
      customPrimaryColor,
      setCustomPrimaryColor,
    } = useTheme();

    const [isFlipped, setIsFlipped] = useState(false);
    const [isMediaHovered, setIsMediaHovered] = useState(false);
    const [localExpanded, setLocalExpanded] = useState(false);
    const normalizedDemoVideoUrl = meta.demoVideoUrl ? normalizePlayableMp4Src(meta.demoVideoUrl) : '';
    const [demoVideoPlaySrc, setDemoVideoPlaySrc] = useState<string>(normalizedDemoVideoUrl);
    const isCardExpanded = isExpanded !== undefined ? isExpanded : localExpanded;

    useEffect(() => {
      setDemoVideoPlaySrc(normalizedDemoVideoUrl);
    }, [normalizedDemoVideoUrl]);

    const handleToggleExpand = () => {
      if (isFlipped) setIsFlipped(false);
      if (onToggleExpand) {
        onToggleExpand(preset.id);
      } else {
        setLocalExpanded((prev) => !prev);
      }
    };

    const currentGlass = getGlassSettingsForMode(preset.id);
    const themeCornerRadius = getCornerRadiusForMode(preset.id);
    const showHoverVideo = (isVideoVisible || isMediaHovered) && !hasVideoFailed && Boolean(meta.demoVideoUrl);

    const mechanismMode = preset.mechanism || (preset.isDark ? 'dark' : 'light');

    const mechanismLabel = isEn
      ? mechanismMode === 'dark'
        ? 'Dark'
        : mechanismMode === 'color'
          ? 'Color'
          : 'Light'
      : mechanismMode === 'dark'
        ? 'Tối'
        : mechanismMode === 'color'
          ? 'Màu'
          : 'Sáng';

    const themeSpec = THEME_CARD_SPECS[preset.id];
    const defaultWallpaperId = THEME_DEFAULT_WALLPAPER_ID[preset.id];
    const defaultWallpaper =
      WALLPAPER_PRESETS_LIST.find((wp) => wp.id === defaultWallpaperId) || undefined;
    const defaultWallpaperThumbUrl =
      defaultWallpaper?.type === 'image'
        ? getWallpaperThumbnailUrl(defaultWallpaper.value || defaultWallpaper.bg || '')
        : bgSpec?.imagePath || '';
    const defaultWallpaperLabel =
      defaultWallpaper?.name || bgSpec?.label || (isEn ? 'Theme Default' : 'Mặc định theo giao diện');

    const resolvedPreview = resolveThemePreview(preset, sampleProps);
    const safeSampleStyle = resolvedPreview.sampleStyle;
    const isMatteNeu = resolvedPreview.isMatteNeu;
    const safeMiniWrapStyle = resolvedPreview.miniWrapStyle;
    const isFlatStudioPalette = resolvedPreview.paletteKind === 'flat-studio';

    const faceStyle: React.CSSProperties = {
      ...safeSampleStyle,
      borderRadius: 'var(--card-radius, var(--radius-card, 14px))',
      padding: 'var(--card-padding, 16px)',
      cursor: 'pointer',
      ...(meta.outlineStyle ? meta.outlineStyle(isActive) : {}),
      ...(isActive
        ? {
            boxShadow: [
              (safeSampleStyle as Record<string, string | number>).boxShadow,
              `0 0 0 2.5px ${meta.activeRingColor}`,
            ]
              .filter(Boolean)
              .join(', '),
          }
        : {}),
    };

    const faceSurfaceClass = `relative col-start-1 row-start-1 h-full min-w-0 overflow-hidden flex flex-col justify-between gap-[10px] ${preset.cardClassName} ${
      isMatteNeu
        ? 'border-0'
        : `border ${isActive ? meta.activeBorderClass : meta.idleBorderClass}`
    }`;

    const specBoxClass = isMatteNeu
      ? 'border-0 bg-black/5 dark:bg-white/5'
      : preset.isDark
        ? 'border border-white/15 bg-slate-950/35'
        : 'border border-slate-900/10 bg-white/55';

    return (
      <article
        data-theme-preset-id={preset.id}
        data-card-shape="horizontal-rect"
        data-card-level="2"
        data-card-type="interactive"
        data-card-surface="glass"
        data-card-elevation="elevated"
        data-card-interaction="clickable"
        data-flipped={isFlipped ? 'true' : 'false'}
        data-expanded={isCardExpanded ? 'true' : 'false'}
        onDoubleClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onSelectTheme(preset.id, displayPresetName);
        }}
        title={isEn ? 'Double-click to apply theme' : 'Nhấp đúp để áp dụng giao diện'}
        className={`theme-preset-card relative h-full min-w-0 transition-all duration-300 ease-out ${
          isCardExpanded ? 'z-20 col-span-full' : 'motion-safe:hover:-translate-y-0.5'
        }`}
      >
        {isCardExpanded ? (
          <div
            style={faceStyle}
            className={`w-full min-h-[500px] overflow-hidden flex flex-col justify-between gap-4 p-4 sm:p-5 ${preset.cardClassName} ${
              isMatteNeu
                ? 'border-0'
                : `border ${isActive ? meta.activeBorderClass : meta.idleBorderClass}`
            }`}
          >
            {/* Top Bar of Expanded View */}
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-black/10 dark:border-white/10 min-w-0">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border border-white/20 shadow-xs"
                  style={{ backgroundColor: themeSpec?.surfaceColorHex || 'rgba(255,255,255,0.1)' }}
                >
                  <WebIcon name={groupIcon} className="w-5 h-5 shrink-0" style={{ color: meta.iconColor }} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3
                      className="typo-h5 font-bold truncate m-0"
                      style={{ color: preset.isDark ? '#F8FAFC' : '#0F172A' }}
                    >
                      {displayPresetName}
                    </h3>
                    <span className={`px-2 py-0.5 rounded-full typo-badge font-bold shrink-0 ${meta.activeBadgeClass}`}>
                      {mechanismLabel}
                    </span>
                    {isActive && (
                      <span className="px-2 py-0.5 rounded-full typo-badge font-bold shrink-0 bg-emerald-500/20 text-emerald-500 dark:text-emerald-400 border border-emerald-500/30">
                        {isEn ? '✓ Active' : '✓ Đang kích hoạt'}
                      </span>
                    )}
                  </div>
                  <p
                    className="typo-caption truncate m-0 font-medium"
                    style={{ color: preset.isDark ? '#94A3B8' : '#475569' }}
                  >
                    {displayDesc}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!isActive && (
                  <button
                    type="button"
                    onClick={() => {
                      SoundEngine.playGlassChime();
                      onSelectTheme(preset.id, displayPresetName);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full typo-badge font-bold cursor-pointer transition-all ${meta.ctaActiveClass}`}
                  >
                    <WebIcon name="sparkles" className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Apply theme' : 'Áp dụng giao diện'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleToggleExpand}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full typo-badge font-bold cursor-pointer transition-all ${
                    isMatteNeu ? 'border-0' : 'border'
                  } ${meta.ctaIdleClass}`}
                  aria-label={isEn ? 'Collapse' : 'Thu gọn'}
                >
                  <WebIcon name="chevron-up" className="w-4 h-4" />
                  <span>{isEn ? 'Close' : 'Thu gọn'}</span>
                </button>
              </div>
            </div>

            {/* Main Workbench Body */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 min-h-0">
              {/* Left Column: Live Card Preview + Specs (5 cols) */}
              <div className="lg:col-span-5 flex flex-col gap-3 min-w-0">
                <div className={`p-3.5 rounded-[var(--radius-subcard,14px)] flex flex-col gap-3 ${specBoxClass}`}>
                  <div className="flex items-center justify-between">
                    <span className={`typo-caption font-bold ${meta.accentTextClass}`}>
                      {isEn ? 'Live Preview' : 'Mẫu thẻ trực quan'}
                    </span>
                    <span className={`typo-badge font-mono opacity-75 ${meta.bodyTextClass}`}>
                      {preset.id}
                    </span>
                  </div>

                  {/* Sample Mini Preview Card */}
                  <div
                    className="p-4 flex flex-col gap-3 shadow-md border"
                    style={{
                      ...safeSampleStyle,
                      borderRadius: `${themeCornerRadius}px`,
                      backdropFilter: `blur(${currentGlass.blurIntensity}px)`,
                      WebkitBackdropFilter: `blur(${currentGlass.blurIntensity}px)`,
                      opacity: currentGlass.cardOpacity <= 1 ? currentGlass.cardOpacity : currentGlass.cardOpacity / 100,
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <WebIcon name={groupIcon} className="w-4 h-4" style={{ color: resolvedPreview.colorPalette.brand.primary }} />
                      <span className="typo-subtitle font-bold" style={{ color: resolvedPreview.colorPalette.text.textHeading }}>
                        {displayPresetName}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className="px-2 py-0.5 rounded-full typo-badge font-bold"
                        style={{
                          background: resolvedPreview.colorPalette.interactive.tabActive,
                          color: resolvedPreview.colorPalette.brand.primaryContrast,
                        }}
                      >
                        {isEn ? 'Active Tab' : 'Tab đang chọn'}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded-full typo-badge font-bold shadow-2xs"
                        style={{
                          background: resolvedPreview.colorPalette.interactive.buttonPrimary,
                          color: resolvedPreview.colorPalette.brand.primaryContrast,
                        }}
                      >
                        {isEn ? 'Primary CTA' : 'Nút chính'}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded-full typo-badge font-semibold border"
                        style={{
                          background: resolvedPreview.colorPalette.interactive.buttonSecondary,
                          borderColor: resolvedPreview.colorPalette.border.border,
                          color: resolvedPreview.colorPalette.text.textPrimary,
                        }}
                      >
                        {isEn ? 'Secondary' : 'Nút phụ'}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {meta.gradientBars?.slice(0, 2).map((bar, idx) => (
                        <div key={idx} className="h-1.5 rounded-full bg-black/15 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: bar.width, background: bar.gradient }}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-between typo-caption opacity-80 pt-1 border-t border-black/10 dark:border-white/10 font-mono">
                      <span>Blur: {currentGlass.blurIntensity}px</span>
                      <span>Opacity: {Math.round(currentGlass.cardOpacity)}%</span>
                      <span>Radius: {themeCornerRadius}px</span>
                    </div>
                  </div>

                  {/* 5 Color Identity Swatches Row */}
                  <div
                    data-theme-color-identity={preset.id}
                    className="grid grid-cols-5 gap-1.5 pt-1 typo-micro"
                  >
                    {resolvedPreview.swatches.map((sw) => (
                      <div
                        key={`${preset.id}-identity-${sw.key}`}
                        title={`${isEn ? sw.labelEn : sw.labelVi}: ${sw.color}`}
                        className="flex flex-col items-center gap-1 p-1.5 rounded-lg bg-black/10 dark:bg-white/5 min-w-0"
                      >
                        <span
                          className="w-5 h-5 rounded-full border border-white/40 shadow-2xs shrink-0"
                          style={{ background: sw.color }}
                        />
                        <span className="truncate w-full text-center font-semibold opacity-85">
                          {isEn ? sw.labelEn.split(' ')[0] : sw.labelVi.replace('Màu ', '')}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* 4 Theme Specs Summary */}
                  <div className="grid grid-cols-2 gap-2 pt-1 typo-caption">
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-black/10 dark:bg-white/5">
                      <div className="w-10 h-6 rounded overflow-hidden shrink-0">
                        {defaultWallpaperThumbUrl && (
                          <BlurUpImage
                            src={defaultWallpaperThumbUrl}
                            alt=""
                            variant="cover"
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="truncate">
                        <div className="font-semibold opacity-75">{isEn ? 'Wallpaper' : 'Hình nền'}</div>
                        <div className="truncate font-medium">{defaultWallpaperLabel}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 p-2 rounded-lg bg-black/10 dark:bg-white/5">
                      <span
                        className="w-5 h-5 rounded-full shrink-0 border border-white/30"
                        style={{ backgroundColor: themeSpec?.surfaceColorHex }}
                      />
                      <div className="truncate">
                        <div className="font-semibold opacity-75">{isEn ? 'Surface' : 'Bề mặt'}</div>
                        <div className="truncate font-mono">{themeSpec?.surfaceColorHex}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 p-2 rounded-lg bg-black/10 dark:bg-white/5">
                      <span
                        className="w-5 h-5 rounded-full shrink-0 border border-white/30"
                        style={{ backgroundColor: themeSpec?.primaryColorHex }}
                      />
                      <div className="truncate">
                        <div className="font-semibold opacity-75">{isEn ? 'Primary' : 'Màu chính'}</div>
                        <div className="truncate font-mono">{themeSpec?.primaryColorHex}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 p-2 rounded-lg bg-black/10 dark:bg-white/5">
                      <WebIcon name="layers" className="w-4 h-4 shrink-0 opacity-75" />
                      <div className="truncate">
                        <div className="font-semibold opacity-75">{isEn ? 'Effect' : 'Hiệu ứng'}</div>
                        <div className="truncate font-medium">{themeSpec?.cardEffectKindVi}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Customizer Controls (7 cols) */}
              <div className="lg:col-span-7 flex flex-col gap-3 min-w-0">
                {/* 1. Độ mờ kính (Blur) */}
                <div className={`p-3 rounded-[var(--radius-subcard,12px)] flex flex-col gap-2 ${specBoxClass}`}>
                  <div className="flex items-center justify-between">
                    <span className={`typo-caption font-bold ${meta.titleTextClass}`}>
                      {isEn ? 'Glass Blur' : 'Độ mờ kính (Blur)'}
                    </span>
                    <span className="typo-badge font-mono font-bold px-2 py-0.5 rounded-md bg-black/15 dark:bg-white/10">
                      {currentGlass.blurIntensity}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={40}
                    step={1}
                    value={currentGlass.blurIntensity}
                    onChange={(e) => {
                      updateGlassSettings({ blurIntensity: Number(e.target.value) }, preset.id);
                    }}
                    className="w-full h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 accent-primary-500 cursor-pointer"
                  />
                  <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
                    {[0, 8, 16, 24, 32, 40].map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => {
                          SoundEngine.playTap();
                          updateGlassSettings({ blurIntensity: b }, preset.id);
                        }}
                        className={`px-2 py-0.5 rounded-full typo-badge font-mono cursor-pointer transition-all ${
                          currentGlass.blurIntensity === b
                            ? 'bg-primary-500 text-white font-bold'
                            : 'bg-black/10 dark:bg-white/10 hover:bg-black/20'
                        }`}
                      >
                        {b}px
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Độ trong suốt thẻ (Opacity) */}
                <div className={`p-3 rounded-[var(--radius-subcard,12px)] flex flex-col gap-2 ${specBoxClass}`}>
                  <div className="flex items-center justify-between">
                    <span className={`typo-caption font-bold ${meta.titleTextClass}`}>
                      {isEn ? 'Card Opacity' : 'Độ trong suốt nền (Opacity)'}
                    </span>
                    <span className="typo-badge font-mono font-bold px-2 py-0.5 rounded-md bg-black/15 dark:bg-white/10">
                      {Math.round(currentGlass.cardOpacity)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    step={1}
                    value={currentGlass.cardOpacity}
                    onChange={(e) => {
                      updateGlassSettings({ cardOpacity: Number(e.target.value) }, preset.id);
                    }}
                    className="w-full h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 accent-primary-500 cursor-pointer"
                  />
                  <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
                    {[15, 35, 55, 75, 90, 100].map((op) => (
                      <button
                        key={op}
                        type="button"
                        onClick={() => {
                          SoundEngine.playTap();
                          updateGlassSettings({ cardOpacity: op }, preset.id);
                        }}
                        className={`px-2 py-0.5 rounded-full typo-badge font-mono cursor-pointer transition-all ${
                          Math.abs(currentGlass.cardOpacity - op) <= 3
                            ? 'bg-primary-500 text-white font-bold'
                            : 'bg-black/10 dark:bg-white/10 hover:bg-black/20'
                        }`}
                      >
                        {op}%
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Bo cong góc riêng cho giao diện này (Theme Corner Radius) */}
                <div className={`p-3 rounded-[var(--radius-subcard,12px)] flex flex-col gap-2 ${specBoxClass}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className={`typo-caption font-bold block ${meta.titleTextClass}`}>
                        {isEn ? 'Theme Corner Radius' : 'Bo cong góc riêng giao diện'}
                      </span>
                      <span className={`typo-caption opacity-75 block ${meta.bodyTextClass}`}>
                        {isEn
                          ? 'Cards & Media use 4 corners · Header locks bottom 2 corners · Footer locks top 2 corners'
                          : 'Card/Ảnh bo 4 góc · Header khóa chỉ bo dưới trái & dưới phải · Footer khóa chỉ bo trên trái & trên phải'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="typo-badge font-mono font-bold px-2 py-0.5 rounded-md bg-black/15 dark:bg-white/10">
                        {themeCornerRadius}px
                      </span>
                      <button
                        type="button"
                        disabled={themeCornerRadius === DEFAULT_CORNER_RADIUS}
                        onClick={() => {
                          SoundEngine.playGlassChime();
                          resetCornerRadius(preset.id);
                        }}
                        title={
                          isEn
                            ? `Reset to default (${DEFAULT_CORNER_RADIUS}px)`
                            : `Đặt lại mặc định (${DEFAULT_CORNER_RADIUS}px)`
                        }
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full typo-badge font-semibold transition-all ${
                          themeCornerRadius === DEFAULT_CORNER_RADIUS
                            ? 'opacity-45 cursor-not-allowed bg-black/10 dark:bg-white/10'
                            : 'cursor-pointer bg-black/15 dark:bg-white/15 hover:bg-black/25 dark:hover:bg-white/25'
                        }`}
                      >
                        <WebIcon name="rotate-ccw" className="w-3 h-3 shrink-0" />
                        <span>{DEFAULT_CORNER_RADIUS}px</span>
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`typo-caption font-mono opacity-70 shrink-0 ${meta.bodyTextClass}`}>
                      {MIN_CORNER_RADIUS}px
                    </span>
                    <input
                      type="range"
                      min={MIN_CORNER_RADIUS}
                      max={MAX_CORNER_RADIUS}
                      step={1}
                      value={themeCornerRadius}
                      onChange={(e) => setCornerRadius(Number(e.target.value), preset.id)}
                      aria-label={
                        isEn
                          ? `4-corner border radius for ${displayPresetName}`
                          : `Độ bo cong 4 góc riêng cho ${displayPresetName}`
                      }
                      className="w-full h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 accent-primary-500 cursor-pointer"
                    />
                    <span className={`typo-caption font-mono opacity-70 shrink-0 ${meta.bodyTextClass}`}>
                      {MAX_CORNER_RADIUS}px
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
                    {[0, 8, 14, 20, 24, 28].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => {
                          SoundEngine.playTap();
                          setCornerRadius(r, preset.id);
                        }}
                        className={`px-2 py-0.5 rounded-full typo-badge font-mono cursor-pointer transition-all ${
                          themeCornerRadius === r
                            ? 'bg-primary-500 text-white font-bold'
                            : 'bg-black/10 dark:bg-white/10 hover:bg-black/20'
                        }`}
                      >
                        {r}px
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Màu nhấn chính (Primary Accent Color) */}
                <div className={`p-3 rounded-[var(--radius-subcard,12px)] flex flex-col gap-2 ${specBoxClass}`}>
                  <div className="flex items-center justify-between">
                    <span className={`typo-caption font-bold ${meta.titleTextClass}`}>
                      {isEn ? 'Primary Accent' : 'Màu nhấn chính'}
                    </span>
                    <span className="typo-badge font-mono font-bold px-2 py-0.5 rounded-md bg-black/15 dark:bg-white/10">
                      {customPrimaryColor === 'default' ? (themeSpec?.primaryColorHex || 'default') : customPrimaryColor}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playTap();
                        setCustomPrimaryColor('default');
                      }}
                      className={`px-2.5 py-1 rounded-full typo-badge font-semibold cursor-pointer border transition-all ${
                        customPrimaryColor === 'default'
                          ? 'border-primary-500 bg-primary-500/20 font-bold'
                          : 'border-white/20 bg-black/10 dark:bg-white/5'
                      }`}
                    >
                      {isEn ? 'Default' : 'Mặc định'}
                    </button>
                    {isFlatStudioPalette
                      ? FLAT_COLOR_SYSTEM_PALETTE.filter((c) => c.group !== 'surface').map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              SoundEngine.playTap();
                              setCustomPrimaryColor(c.hex);
                            }}
                            title={`${c.label}: ${c.hex} (${c.tailwindClass})`}
                            className={`w-6 h-6 rounded-full cursor-pointer transition-transform hover:scale-110 border ${
                              customPrimaryColor.toLowerCase() === c.hex.toLowerCase()
                                ? 'ring-2 ring-primary-400 scale-110 border-white'
                                : 'border-white/30'
                            }`}
                            style={{ backgroundColor: c.hex }}
                          />
                        ))
                      : LETTER_14_COLOR_PALETTE.map((c) => {
                          const displayHex = preset.isDark ? c.darkHex : c.hex;
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => {
                                SoundEngine.playTap();
                                setCustomPrimaryColor(displayHex);
                              }}
                              title={`${isEn ? c.labelEn : c.labelVi} (${displayHex})`}
                              className={`w-6 h-6 rounded-full cursor-pointer transition-transform hover:scale-110 border ${
                                customPrimaryColor.toLowerCase() === displayHex.toLowerCase()
                                  ? 'ring-2 ring-primary-400 scale-110 border-white'
                                  : 'border-white/30'
                              }`}
                              style={{ backgroundColor: displayHex }}
                            />
                          );
                        })}
                    <label
                      title={isEn ? 'Pick custom color' : 'Chọn màu tùy ý'}
                      className="w-6 h-6 rounded-full border border-white/40 cursor-pointer overflow-hidden relative flex items-center justify-center bg-gradient-to-tr from-pink-500 via-purple-500 to-cyan-500"
                    >
                      <input
                        type="color"
                        value={customPrimaryColor !== 'default' ? customPrimaryColor : (themeSpec?.primaryColorHex || '#06b6d4')}
                        onChange={(e) => setCustomPrimaryColor(e.target.value)}
                        className="opacity-0 absolute inset-0 cursor-pointer w-full h-full"
                      />
                    </label>
                  </div>
                  {isFlatStudioPalette && (
                    <div className="mt-1.5 pt-2 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {FLAT_COLOR_SYSTEM_PALETTE.map((token) => (
                        <button
                          key={token.id}
                          type="button"
                          onClick={() => {
                            SoundEngine.playTap();
                            if (token.group !== 'surface') {
                              setCustomPrimaryColor(token.hex);
                            }
                            if (typeof navigator !== 'undefined' && navigator.clipboard) {
                              navigator.clipboard.writeText(token.hex).catch(() => {});
                            }
                          }}
                          title={`${token.label}: ${token.hex} (${token.tailwindClass})`}
                          className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-black/30 border border-white/10 hover:border-white/30 text-left cursor-pointer transition-colors min-w-0"
                        >
                          <span
                            className="w-3 h-3 rounded-sm shrink-0 border border-white/30"
                            style={{ backgroundColor: token.hex }}
                          />
                          <span className="min-w-0 flex-1 truncate typo-label leading-tight text-[#F4F7FB]">
                            <span className="font-semibold block truncate">{token.label}</span>
                            <span className="font-mono opacity-75">{token.hex}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* 5. Bottom Actions */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/10 dark:border-white/10 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      SoundEngine.playGlassChime();
                      resetGlassSettings(preset.id);
                      resetCornerRadius(preset.id);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full typo-badge font-semibold cursor-pointer transition-all border border-black/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10 ${meta.bodyTextClass}`}
                  >
                    <WebIcon name="rotate-ccw" className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Reset theme defaults' : 'Khôi phục mặc định'}</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playGlassChime();
                        onSelectTheme(preset.id, displayPresetName);
                      }}
                      className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full typo-badge font-bold cursor-pointer transition-all ${
                        isActive ? meta.ctaActiveClass : 'bg-primary-500 text-white shadow-md'
                      }`}
                    >
                      <WebIcon name={isActive ? 'check' : 'sparkles'} className="w-3.5 h-3.5" />
                      <span>{isActive ? (isEn ? 'Active' : 'Đang bật') : (isEn ? 'Apply theme' : 'Áp dụng giao diện')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleExpand}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full typo-badge font-bold cursor-pointer transition-all ${
                        isMatteNeu ? 'border-0' : 'border'
                      } ${meta.ctaIdleClass}`}
                    >
                      <WebIcon name="chevron-up" className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Collapse' : 'Thu gọn'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
        <div className="w-full h-full" style={{ perspective: '1200px' }}>
          <div
            className="w-full h-full grid [grid-template-columns:minmax(0,1fr)]"
            style={{
              transformStyle: 'preserve-3d',
              transition: 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
              transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            }}
          >
            {/* ==================== MẶT TRƯỚC: BỐ CỤC 3 TẦNG GIỐNG CARD TRANG HỆ THỐNG ==================== */}
            <div
              aria-hidden={isFlipped}
              style={{
                ...faceStyle,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(0deg)',
                pointerEvents: isFlipped ? 'none' : 'auto',
              }}
              className={faceSurfaceClass}
            >
              {/* TOP: Icon + Tên giao diện + (Chế độ / Nhóm) */}
              <div className="theme-card-header flex items-start justify-between gap-2 min-w-0 shrink-0">
                <div
                  className="card-header-sync flex items-start gap-2 min-w-0 flex-1"
                  style={{ color: meta.iconColor }}
                >
                  <WebIcon
                    name={groupIcon}
                    className="w-5 h-5 mt-0.5 shrink-0"
                    style={{ color: meta.iconColor }}
                  />
                  <h4
                    className="font-play typo-h3 font-bold leading-snug min-w-0 flex-1 line-clamp-2 card-title-synced m-0"
                    data-card-title="true"
                    style={{ color: meta.iconColor }}
                    title={displayPresetName}
                  >
                    <span>{displayPresetName}</span>
                  </h4>
                </div>

                {lightModeId && darkModeId && (
                  <div
                    role="group"
                    aria-label={isEn ? 'Light / Dark mode tab' : 'Chuyển chế độ Sáng hoặc Tối'}
                    className="inline-flex items-center gap-0.5 p-0.5 rounded-full border border-white/25 bg-black/15 shrink-0"
                  >
                    <button
                      type="button"
                      tabIndex={isFlipped ? -1 : 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        onVariantChange?.('light');
                        if (lightModeId) onSelectTheme(lightModeId, displayPresetName);
                      }}
                      className={`px-2 py-0.5 rounded-full typo-badge font-bold cursor-pointer transition-all ${
                        currentVariant === 'light'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-current opacity-70 hover:opacity-100'
                      }`}
                    >
                      {isEn ? 'Light' : 'Sáng'}
                    </button>
                    <button
                      type="button"
                      tabIndex={isFlipped ? -1 : 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        onVariantChange?.('dark');
                        if (darkModeId) onSelectTheme(darkModeId, displayPresetName);
                      }}
                      className={`px-2 py-0.5 rounded-full typo-badge font-bold cursor-pointer transition-all ${
                        currentVariant === 'dark'
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'text-current opacity-70 hover:opacity-100'
                      }`}
                    >
                      {isEn ? 'Dark' : 'Tối'}
                    </button>
                  </div>
                )}
              </div>

              {/* CENTER: Trái = Mô tả + Bảng màu, Phải = Mẫu trực quan / Video hover giống cột phải trang Hệ thống */}
              <div className="theme-card-middle flex-1 min-w-0 w-full">
                {/* CENTER LEFT: Mô tả nội dung dạng body-text + nhóm màu đặc trưng */}
                <div className="flex flex-col justify-center gap-2 min-w-0">
                  <p className={`theme-desc-text m-0 font-normal typo-body-sm line-clamp-4 break-words ${meta.bodyTextClass}`}>
                    {displayDesc}
                  </p>
                  <div className="flex items-center flex-wrap gap-1.5 min-w-0">
                    <span className={`typo-badge font-semibold truncate ${meta.accentTextClass}`}>
                      {groupLabel} · {mechanismLabel}
                    </span>
                    <div className="flex items-center flex-wrap gap-1 min-w-0">
                      {meta.primaryPalette.slice(0, 10).map((swatch) => (
                        <span
                          key={`${preset.id}-front-${swatch.hex}-${swatch.name}`}
                          title={`${swatch.name} (${swatch.hex.toLowerCase()})`}
                          className="w-3 h-3 rounded-full border border-white/60 shadow-2xs shrink-0"
                          style={{ backgroundColor: swatch.hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* CENTER RIGHT: Khung mẫu trực quan & phát video ngay vị trí khi rê chuột / bấm Demo */}
                <div
                  role="button"
                  tabIndex={isFlipped ? -1 : 0}
                  onMouseEnter={() => setIsMediaHovered(true)}
                  onMouseLeave={() => setIsMediaHovered(false)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleVideo(preset.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      onToggleVideo(preset.id);
                    }
                  }}
                  title={
                    hasVideoFailed
                      ? isEn
                        ? 'Click to retry preview video'
                        : 'Bấm để thử tải lại video minh họa'
                      : isEn
                        ? 'Hover or click to preview demo video'
                        : 'Rê chuột hoặc bấm để xem video minh họa'
                  }
                  style={{
                    borderRadius: 'var(--radius-subcard, 14px)',
                    backgroundImage: bgSpec?.imagePath
                      ? `url('${bgSpec.imagePath}'), ${bgSpec.fallbackGradient || resolvedPreview.colorPalette.background.pageBgGradient}`
                      : bgSpec?.fallbackGradient || resolvedPreview.colorPalette.background.pageBgGradient,
                    backgroundColor: isMatteNeu
                      ? (preset.isDark ? '#1A2433' : '#E0E8F2')
                      : resolvedPreview.colorPalette.background.pageBg,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                  className={`theme-card-media-slot aspect-[16/10] relative w-full overflow-hidden p-1.5 flex flex-col justify-between cursor-pointer ${
                    isMatteNeu ? 'border-0' : 'border border-white/25 dark:border-white/10'
                  }`}
                >
                  {showHoverVideo ? (
                    <video
                      ref={(el) =>
                        enforceBgVideoAttributes(el, { muted: true, autoplay: true, loop: true })
                      }
                      src={demoVideoPlaySrc}
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="auto"
                      controls={false}
                      disablePictureInPicture
                      controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
                      aria-hidden="true"
                      tabIndex={-1}
                      onLoadedMetadata={(e) =>
                        ensureBgVideoPlaying(e.currentTarget, {
                          muted: true,
                          autoplay: true,
                          loop: true,
                        })
                      }
                      onLoadedData={(e) =>
                        ensureBgVideoPlaying(e.currentTarget, {
                          muted: true,
                          autoplay: true,
                          loop: true,
                        })
                      }
                      onCanPlay={(e) =>
                        ensureBgVideoPlaying(e.currentTarget, {
                          muted: true,
                          autoplay: true,
                          loop: true,
                        })
                      }
                      onPlaying={(e) =>
                        enforceBgVideoAttributes(e.currentTarget, {
                          muted: true,
                          autoplay: true,
                          loop: true,
                        })
                      }
                      onPause={(e) => {
                        if (typeof document !== 'undefined' && document.hidden) return;
                        if (e.currentTarget.seeking) return;
                        ensureBgVideoPlaying(e.currentTarget, {
                          muted: true,
                          autoplay: true,
                          loop: true,
                        });
                      }}
                      onEnded={(e) =>
                        restartBgVideoLoop(e.currentTarget, {
                          muted: true,
                          autoplay: true,
                          loop: true,
                        })
                      }
                      onError={(e) => {
                        if (
                          tryRecoverMp4VideoError(e.currentTarget, meta.demoVideoUrl, {
                            muted: true,
                            autoplay: true,
                            loop: true,
                            onFallbackSrc: (nextSrc) => setDemoVideoPlaySrc(nextSrc),
                          })
                        ) {
                          return;
                        }
                        onVideoError(preset.id);
                      }}
                      className="absolute inset-0 z-20 w-full h-full object-cover rounded-[inherit] pointer-events-none select-none banner-video-sharp"
                    />
                  ) : (
                    <div
                      className={`relative z-10 h-full w-full p-2 flex flex-col justify-between gap-1.5 rounded-[var(--radius-subcard,12px)] ${
                        isMatteNeu ? '' : 'bg-black/25 dark:bg-black/40 backdrop-blur-xs'
                      }`}
                      style={safeMiniWrapStyle}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          style={
                            preset.miniTabStyle || {
                              background: resolvedPreview.colorPalette.interactive.tabActive,
                              color: resolvedPreview.colorPalette.brand.primaryContrast,
                              borderColor: resolvedPreview.colorPalette.border.borderFocus,
                            }
                          }
                          className={`px-1.5 py-0.5 typo-micro font-bold flex-1 truncate rounded-full text-center ${
                            isMatteNeu ? 'border-0' : 'border'
                          }`}
                        >
                          {isEn ? 'Tab' : 'Thẻ'}
                        </span>
                        <span
                          style={
                            preset.miniBtnStyle || {
                              background: resolvedPreview.colorPalette.interactive.buttonPrimary,
                              color: resolvedPreview.colorPalette.brand.primaryContrast,
                            }
                          }
                          className="px-1.5 py-0.5 typo-micro font-bold rounded-full shadow-2xs shrink-0 whitespace-nowrap"
                        >
                          CTA
                        </span>
                      </div>

                      <div className="flex flex-col gap-1.5 my-auto">
                        {meta.gradientBars.slice(0, 2).map((bar) => (
                          <div
                            key={bar.label}
                            className="w-full h-1.5 rounded-full overflow-hidden"
                            style={{
                              background: isMatteNeu
                                ? preset.isDark
                                  ? '#1A2433'
                                  : '#E0E8F2'
                                : preset.isDark
                                  ? 'rgba(15, 23, 42, 0.55)'
                                  : 'rgba(148, 163, 184, 0.25)',
                            }}
                          >
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: bar.width,
                                background: bar.gradient,
                                boxShadow: bar.glow,
                              }}
                            />
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between gap-1">
                        <span className={`typo-micro font-semibold truncate opacity-85 ${meta.titleTextClass}`}>
                          {isEn ? 'Preview' : 'Mẫu thẻ'}
                        </span>
                        <WebIcon
                          name={hasVideoFailed ? 'rotate-ccw' : 'play'}
                          className="w-3 h-3 shrink-0 opacity-85"
                          style={{ color: meta.iconColor }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* BOTTOM: Hiệu ứng đặc trưng + Áp dụng + Tùy chỉnh + Lật 4 mục */}
              <div
                className={`mt-auto pt-2.5 flex items-center justify-between gap-1.5 min-w-0 shrink-0 ${
                  isMatteNeu ? 'border-0' : `border-t ${meta.dividerClass}`
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <button
                    type="button"
                    tabIndex={isFlipped ? -1 : 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectTheme(preset.id, displayPresetName);
                    }}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-full typo-badge font-semibold cursor-pointer transition-all shrink-0 whitespace-nowrap ${
                      isActive ? meta.ctaActiveClass : meta.ctaIdleClass
                    }`}
                  >
                    <WebIcon name={isActive ? 'check' : 'palette'} className="w-3 h-3 shrink-0" />
                    <span>
                      {isActive
                        ? isEn
                          ? 'Active'
                          : 'Đang bật'
                        : isEn
                          ? 'Apply'
                          : 'Áp dụng'}
                    </span>
                  </button>

                  {themeSpec && (
                    <span className={`typo-badge font-semibold truncate hidden xl:inline ${meta.accentTextClass}`}>
                      {isEn ? themeSpec.cardEffectKindEn : themeSpec.cardEffectKindVi}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    tabIndex={isFlipped ? -1 : 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      SoundEngine.playTap();
                      handleToggleExpand();
                    }}
                    onDoubleClick={(e) => e.stopPropagation()}
                    className={`theme-edit-expand-btn inline-flex items-center gap-1 px-2 py-1 rounded-full typo-badge font-bold cursor-pointer transition-all shrink-0 whitespace-nowrap ${
                      isCardExpanded
                        ? 'bg-primary-500 text-white shadow-md'
                        : isMatteNeu ? 'border-0' : 'border'
                    } ${meta.ctaIdleClass}`}
                    aria-label={isEn ? 'Edit theme customizer' : 'Chỉnh sửa tùy chỉnh giao diện'}
                  >
                    <WebIcon name={isCardExpanded ? 'chevron-up' : 'edit-3'} className="w-3 h-3 shrink-0" />
                    <span>{isCardExpanded ? (isEn ? 'Collapse' : 'Thu gọn') : (isEn ? 'Edit' : 'Chỉnh sửa')}</span>
                  </button>

                  <button
                    type="button"
                    tabIndex={isFlipped ? -1 : 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsFlipped(true);
                    }}
                    onDoubleClick={(e) => e.stopPropagation()}
                    className={`theme-flip-btn inline-flex items-center gap-1 px-2 py-1 rounded-full typo-badge font-semibold cursor-pointer transition-all shrink-0 whitespace-nowrap ${
                      isMatteNeu ? 'border-0' : 'border'
                    } ${meta.ctaIdleClass}`}
                    aria-label={isEn ? 'Flip card to view 4 theme specs' : 'Lật thẻ xem 4 thông số giao diện'}
                  >
                    <WebIcon name="rotate-ccw" className="w-3 h-3 shrink-0" />
                    <span>{isEn ? 'Specs' : 'Lật'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* ==================== MẶT SAU: 4 MỤC THÔNG SỐ GIAO DIỆN ==================== */}
            <div
              aria-hidden={!isFlipped}
              style={{
                ...faceStyle,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
                pointerEvents: isFlipped ? 'auto' : 'none',
              }}
              className={faceSurfaceClass}
            >
              {/* Back Header */}
              <div
                className={`flex items-center justify-between gap-2 pb-1.5 min-w-0 ${
                  isMatteNeu ? 'border-0' : `border-b ${meta.dividerClass}`
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0 flex-1" style={{ color: meta.iconColor }}>
                  <WebIcon name={groupIcon} className="w-4 h-4 shrink-0" />
                  <h4
                    className="typo-h6 font-bold truncate card-title-synced"
                    data-card-title="true"
                    style={{ color: meta.iconColor }}
                  >
                    {displayPresetName}
                  </h4>
                </div>
                <button
                  type="button"
                  tabIndex={isFlipped ? 0 : -1}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsFlipped(false);
                  }}
                  onDoubleClick={(e) => e.stopPropagation()}
                  className={`theme-flip-back-btn inline-flex items-center gap-1 px-2 py-0.5 rounded-full typo-badge font-semibold cursor-pointer shrink-0 whitespace-nowrap ${
                    isMatteNeu ? 'border-0' : 'border'
                  } ${meta.ctaIdleClass}`}
                  aria-label={isEn ? 'Flip back to front' : 'Lật về mặt trước'}
                >
                  <WebIcon name="rotate-ccw" className="w-3 h-3 shrink-0" />
                  <span>{isEn ? 'Front' : 'Mặt trước'}</span>
                </button>
              </div>

              {/* 4 Required Theme Specification Items */}
              <div className="flex-1 flex flex-col justify-between gap-1.5 min-h-0">
                {/* 1. Hình nền mặc định */}
                <div
                  className={`flex items-center gap-2 p-2 rounded-[var(--radius-subcard,12px)] min-w-0 ${specBoxClass}`}
                >
                  <div
                    className="w-14 h-9 rounded-[8px] shrink-0 overflow-hidden border border-white/25"
                    style={{
                      ...(defaultWallpaper?.previewStyle || {
                        background: bgSpec?.fallbackGradient || themeSpec?.surfaceColorHex,
                      }),
                    }}
                  >
                    {defaultWallpaperThumbUrl && (
                      <BlurUpImage
                        src={defaultWallpaperThumbUrl}
                        alt={defaultWallpaperLabel}
                        variant="cover"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className={`typo-badge font-semibold truncate ${meta.accentTextClass}`}>
                      {isEn ? '1. Default wallpaper' : '1. Hình nền mặc định'}
                    </div>
                    <div className={`typo-caption font-medium truncate ${meta.titleTextClass}`}>
                      {defaultWallpaperLabel}
                    </div>
                    <div className={`typo-badge opacity-80 truncate ${meta.bodyTextClass}`}>
                      {isEn ? 'Auto-applied on switch' : 'Tự áp dụng khi chuyển giao diện'}
                    </div>
                  </div>
                </div>

                {/* 2. Màu dùng cho giao diện */}
                <div
                  className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[var(--radius-subcard,12px)] min-w-0 ${specBoxClass}`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span
                      aria-hidden="true"
                      className="w-6 h-6 rounded-full border border-white/50 shadow-2xs shrink-0"
                      style={{ backgroundColor: themeSpec.surfaceColorHex }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className={`typo-badge font-semibold truncate ${meta.accentTextClass}`}>
                        {isEn ? '2. Interface color' : '2. Màu dùng cho giao diện'}
                      </div>
                      <div className={`typo-caption truncate ${meta.bodyTextClass}`}>
                        {isEn ? themeSpec.surfaceColorNameEn : themeSpec.surfaceColorNameVi}
                      </div>
                    </div>
                  </div>
                  <span className={`typo-badge font-mono shrink-0 ${meta.titleTextClass}`}>
                    {themeSpec.surfaceColorHex.toLowerCase()}
                  </span>
                </div>

                {/* 3. Màu chính cho giao diện */}
                <div
                  className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[var(--radius-subcard,12px)] min-w-0 ${specBoxClass}`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span
                      aria-hidden="true"
                      className="w-6 h-6 rounded-full border border-white/50 shadow-2xs shrink-0"
                      style={{ backgroundColor: themeSpec.primaryColorHex }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className={`typo-badge font-semibold truncate ${meta.accentTextClass}`}>
                        {isEn ? '3. Primary color' : '3. Màu chính cho giao diện'}
                      </div>
                      <div className={`typo-caption truncate ${meta.bodyTextClass}`}>
                        {isEn ? themeSpec.primaryColorNameEn : themeSpec.primaryColorNameVi}
                      </div>
                    </div>
                  </div>
                  <span className={`typo-badge font-mono shrink-0 ${meta.titleTextClass}`}>
                    {themeSpec.primaryColorHex.toLowerCase()}
                  </span>
                </div>

                {/* 4. Hiệu ứng của card */}
                <div
                  className={`flex flex-col gap-0.5 px-2.5 py-1.5 rounded-[var(--radius-subcard,12px)] min-w-0 ${specBoxClass}`}
                >
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <span className={`typo-badge font-semibold truncate ${meta.accentTextClass}`}>
                      {isEn ? '4. Card effect' : '4. Hiệu ứng của card'}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full typo-badge font-bold shrink-0 ${meta.activeBadgeClass}`}
                    >
                      {isEn ? themeSpec.cardEffectKindEn : themeSpec.cardEffectKindVi}
                    </span>
                  </div>
                  <p className={`typo-badge leading-snug line-clamp-2 ${meta.bodyTextClass}`}>
                    {isEn ? themeSpec.cardEffectDescEn : themeSpec.cardEffectDescVi}
                  </p>
                </div>
              </div>

              {/* Back Footer */}
              <div
                className={`mt-auto pt-2 flex items-center justify-between gap-2 ${
                  isMatteNeu ? 'border-0' : `border-t ${meta.dividerClass}`
                }`}
              >
                <button
                  type="button"
                  tabIndex={isFlipped ? 0 : -1}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectTheme(preset.id, displayPresetName);
                  }}
                  className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full typo-badge font-bold cursor-pointer transition-all ${
                    isActive ? meta.ctaActiveClass : meta.ctaIdleClass
                  }`}
                >
                  <WebIcon name={isActive ? 'check' : 'sparkles'} className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {isActive
                      ? isEn
                        ? '✓ Currently Active'
                        : '✓ Đang áp dụng giao diện này'
                      : isEn
                        ? 'Apply theme & defaults'
                        : 'Áp dụng giao diện & mặc định'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
        )}
      </article>
    );
  }
);

ThemePresetCard.displayName = 'ThemePresetCard';

export default ThemePresetCard;
