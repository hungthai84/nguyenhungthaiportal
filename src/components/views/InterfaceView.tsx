import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { SoundEngine } from '@/components/ui/SoundEngine';
import {
  useTheme,
  getCardStyleProperties,
  getCardStyleConfig,
  getLightDarkCounterpart,
  UNIFIED_INTERFACE_THEMES,
  CARD_STYLE_GROUPS,
  ThemeMechanismMode,
} from '@/hooks/useTheme';
import { THEME_FOUR_WORD_NAMES } from '@/config/ui/cardStyles';
import { resolveThemeFamilyId } from '@/config/ui/themeResolver';
import { readLastStandardCardStyle } from '@/config/ui/themePersistence';
import { ActiveThemeFamilyId, CardStyleMode } from '@/config/ui/theme.types';
import {
  DEFAULT_CARD_STYLE,
  VisualThemeMode,
  isNeumorphismCardStyle,
} from '@/config/ui/themeDefaults';
import { useLanguage } from '@/context/LanguageContext';
import { InterfaceHeroBanner } from './interface/InterfaceHeroBanner';
import { ThemeGallery } from './interface/ThemeGallery';
import { NeumorphismUiKitPanel } from './interface/NeumorphismUiKitPanel';
import { PageOpeningIntro, usePageIntroState } from '@/components/common/PageOpeningIntro';

const INTERFACE_UI_PREFS_KEY = 'hungthai_interface_ui_prefs_v1';

interface InterfaceUiPrefs {
  selectedFamilyFilter: 'all' | ActiveThemeFamilyId;
  selectedMechanismFilter: 'all' | ThemeMechanismMode;
  isSandboxOpen: boolean;
  neuSliders: number[];
}

function readInterfaceUiPrefs(): InterfaceUiPrefs {
  const fallback: InterfaceUiPrefs = {
    selectedFamilyFilter: 'all',
    selectedMechanismFilter: 'all',
    isSandboxOpen: false,
    neuSliders: [68, 38, 92, 54, 82, 70],
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(INTERFACE_UI_PREFS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<InterfaceUiPrefs>;
    const rawFamily = parsed.selectedFamilyFilter as string | undefined;
    const migratedFamily: 'all' | ActiveThemeFamilyId =
      rawFamily === 'all'
        ? 'all'
        : resolveThemeFamilyId(rawFamily) ?? fallback.selectedFamilyFilter;
    return {
      selectedFamilyFilter: migratedFamily,
      selectedMechanismFilter: parsed.selectedMechanismFilter ?? fallback.selectedMechanismFilter,
      isSandboxOpen: typeof parsed.isSandboxOpen === 'boolean' ? parsed.isSandboxOpen : fallback.isSandboxOpen,
      neuSliders:
        Array.isArray(parsed.neuSliders) && parsed.neuSliders.length === 6
          ? parsed.neuSliders.map((n) => (typeof n === 'number' && Number.isFinite(n) ? n : 50))
          : fallback.neuSliders,
    };
  } catch {
    return fallback;
  }
}

export interface InterfaceViewProps {
  onShowNotification?: (msg: string) => void;
}

export const InterfaceView: React.FC<InterfaceViewProps> = React.memo(({ onShowNotification }) => {
  const { cardStyle, setCardStyle, isDark } = useTheme();
  const { language, t } = useLanguage();
  const isEn = language === 'en';
  const interfaceIntro = usePageIntroState();

  const initialPrefs = useMemo(() => readInterfaceUiPrefs(), []);
  const [selectedFamilyFilter, setSelectedFamilyFilter] = useState<'all' | ActiveThemeFamilyId>(
    initialPrefs.selectedFamilyFilter
  );
  const [selectedMechanismFilter, setSelectedMechanismFilter] = useState<'all' | ThemeMechanismMode>(
    initialPrefs.selectedMechanismFilter
  );
  const [isSandboxOpen, setIsSandboxOpen] = useState<boolean>(initialPrefs.isSandboxOpen);
  const [activeVideoPreviewId, setActiveVideoPreviewId] = useState<CardStyleMode | null>(null);
  const [failedVideoIds, setFailedVideoIds] = useState<Record<string, boolean>>({});
  const [expandedThemeId, setExpandedThemeId] = useState<CardStyleMode | null>(null);
  const [neuSliders, setNeuSliders] = useState<number[]>(initialPrefs.neuSliders);

  const isNeumorphismActive = isNeumorphismCardStyle(cardStyle);
  const visualThemeMode: VisualThemeMode = isNeumorphismActive ? 'neumorphism' : 'standard';

  const presetSampleStyles = useMemo(() => {
    const cache = {} as Record<CardStyleMode, React.CSSProperties>;
    UNIFIED_INTERFACE_THEMES.forEach((preset) => {
      cache[preset.id] = getCardStyleProperties(preset.id).cardSampleStyle;
    });
    return cache;
  }, []);

  useEffect(() => {
    try {
      const payload: InterfaceUiPrefs = {
        selectedFamilyFilter,
        selectedMechanismFilter,
        isSandboxOpen,
        neuSliders,
      };
      localStorage.setItem(INTERFACE_UI_PREFS_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [selectedFamilyFilter, selectedMechanismFilter, isSandboxOpen, neuSliders]);

  const handleToggleVisualThemeMode = useCallback(() => {
    SoundEngine.playGlassChime();
    if (isNeumorphismCardStyle(cardStyle)) {
      const candidate = readLastStandardCardStyle(DEFAULT_CARD_STYLE);
      const savedStandard: CardStyleMode = isNeumorphismCardStyle(candidate)
        ? DEFAULT_CARD_STYLE
        : candidate;
      const targetStyle = getLightDarkCounterpart(savedStandard, isDark);
      const targetCfg = getCardStyleConfig(targetStyle);
      setCardStyle(targetStyle);
      onShowNotification?.(
        isEn
          ? `✓ Switched to Standard theme: ${THEME_FOUR_WORD_NAMES[targetStyle]?.en || t(targetCfg.name)}`
          : `✓ Đã chuyển sang giao diện Chuẩn: ${THEME_FOUR_WORD_NAMES[targetStyle]?.vi || targetCfg.name}`
      );
    } else {
      const targetNeuStyle: CardStyleMode = isDark ? 'dark-neumorphism-soft-ui' : 'neumorphism-soft-ui';
      const targetCfg = getCardStyleConfig(targetNeuStyle);
      setCardStyle(targetNeuStyle);
      onShowNotification?.(
        isEn
          ? `✓ Switched to Neumorphism theme: ${THEME_FOUR_WORD_NAMES[targetNeuStyle]?.en || t(targetCfg.name)}`
          : `✓ Đã chuyển sang giao diện Nổi khối: ${THEME_FOUR_WORD_NAMES[targetNeuStyle]?.vi || targetCfg.name}`
      );
    }
  }, [cardStyle, isDark, isEn, onShowNotification, setCardStyle, t]);

  const handleSelectTheme = useCallback(
    (mode: CardStyleMode, label: string) => {
      SoundEngine.playGlassChime();
      setCardStyle(mode);
      if (onShowNotification) {
        onShowNotification(
          isEn
            ? `✓ Saved & applied theme: ${t(label)}`
            : `✓ Đã lưu & áp dụng giao diện: ${label}`
        );
      }
    },
    [isEn, onShowNotification, setCardStyle, t]
  );

  const handleToggleVideoPreview = useCallback((id: CardStyleMode) => {
    SoundEngine.playTap();
    setFailedVideoIds((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setActiveVideoPreviewId((prev) => (prev === id ? null : id));
  }, []);

  const handleVideoPreviewError = useCallback(
    (id: CardStyleMode) => {
      setFailedVideoIds((prev) => ({ ...prev, [id]: true }));
      setActiveVideoPreviewId((prev) => (prev === id ? null : prev));
      onShowNotification?.(
        isEn
          ? 'Unable to load preview video for this theme. Click Retry to try again.'
          : 'Không tải được video minh họa cho giao diện này. Bấm Thử lại để kiểm tra.'
      );
    },
    [isEn, onShowNotification]
  );

  const handleToggleExpand = useCallback((mode: CardStyleMode) => {
    setExpandedThemeId((prev) => (prev === mode ? null : mode));
  }, []);

  const handleClearFilters = useCallback(() => {
    setSelectedFamilyFilter('all');
    setSelectedMechanismFilter('all');
  }, []);

  const handleToggleSandbox = useCallback(() => {
    setIsSandboxOpen((prev) => !prev);
  }, []);

  const handleCloseSandbox = useCallback(() => {
    setIsSandboxOpen(false);
  }, []);

  const visibleGroups = useMemo(() => {
    const familyScoped =
      selectedFamilyFilter === 'all'
        ? CARD_STYLE_GROUPS
        : CARD_STYLE_GROUPS.filter((g) => g.id === selectedFamilyFilter);

    if (selectedMechanismFilter === 'all') return familyScoped;

    return familyScoped
      .map((g) => ({
        ...g,
        presets: g.presets.filter(
          (p) => (p.mechanism || (p.isDark ? 'dark' : 'light')) === selectedMechanismFilter
        ),
      }))
      .filter((g) => g.presets.length > 0);
  }, [selectedFamilyFilter, selectedMechanismFilter]);

  const displayedThemesCount = UNIFIED_INTERFACE_THEMES.length;
  const visibleThemeEntries = useMemo(
    () =>
      visibleGroups.flatMap((group) =>
        group.presets.map((preset) => ({
          preset,
          group,
        }))
      ),
    [visibleGroups]
  );

  useEffect(() => {
    if (!activeVideoPreviewId) return;
    const isStillVisible = visibleThemeEntries.some(
      ({ preset }) => preset.id === activeVideoPreviewId
    );
    if (!isStillVisible) {
      setActiveVideoPreviewId(null);
    }
  }, [activeVideoPreviewId, visibleThemeEntries]);

  return (
    <div
      id="interface-page-container"
      data-element-name="Trang Cấu Hình Giao Diện & Kiểu Thẻ"
      data-element-type="container"
      data-element-page="interface"
      data-element-parent="global-content-viewport"
      className="main-card relative w-full max-w-full min-w-0 h-full mx-0 flex-1 flex flex-row items-stretch justify-start p-0 gap-[15px] overflow-x-auto overflow-y-hidden no-scrollbar font-play select-none text-left rounded-none box-border"
    >
      <div
        id="interface-cards-track"
        data-element-name="Track căn giữa Giao Diện"
        data-element-type="container"
        data-element-page="interface"
        data-element-parent="interface-page-container"
        className="page-cards-track"
      >
        <div
          id="interface-main-card"
          data-main-card="true"
          data-shell-surface="main"
          data-floating-surface="main"
          data-card-level="1"
          data-card-type="hero"
          data-card-surface="glass"
          data-card-elevation="floating"
          data-card-interaction="static"
          data-element-name="Thẻ chính Trang Giao Diện"
          data-element-type="card"
          data-element-page="interface"
          data-element-parent="interface-cards-track"
          className={`page-main-card floating-glass-surface floating-surface--main relative flex flex-col justify-start p-[15px] gap-[15px] rounded-[var(--radius-global,var(--radius-main,14px))] overflow-x-hidden glass-scrollbar font-play select-none text-left box-border ${
            interfaceIntro.introState === 'active' ? 'overflow-hidden' : 'overflow-y-auto'
          }`}
        >
          {interfaceIntro.showIntroOverlay && (
            <PageOpeningIntro
              variant="interface"
              isVi={!isEn}
              onRevealStart={interfaceIntro.onRevealStart}
              onComplete={interfaceIntro.onComplete}
            />
          )}
          <div
            className={`w-full flex flex-col justify-start gap-[15px] transition-all duration-500 ${
              interfaceIntro.introState === 'active'
                ? 'opacity-0 scale-[0.97] pointer-events-none'
                : 'opacity-100 scale-100'
            }`}
          >
          <InterfaceHeroBanner
            isEn={isEn}
            isNeumorphismActive={isNeumorphismActive}
            visualThemeMode={visualThemeMode}
            cardStyleGroups={CARD_STYLE_GROUPS}
            displayedThemesCount={displayedThemesCount}
            selectedFamilyFilter={selectedFamilyFilter}
            onSelectFamilyFilter={setSelectedFamilyFilter}
            selectedMechanismFilter={selectedMechanismFilter}
            onSelectMechanismFilter={setSelectedMechanismFilter}
            onClearFilters={handleClearFilters}
            onToggleVisualThemeMode={handleToggleVisualThemeMode}
            isSandboxOpen={isSandboxOpen}
            onToggleSandbox={handleToggleSandbox}
          />

          <ThemeGallery
            entries={visibleThemeEntries}
            activeCardStyle={cardStyle}
            isEn={isEn}
            isNeumorphismActive={isNeumorphismActive}
            presetSampleStyles={presetSampleStyles}
            activeVideoPreviewId={activeVideoPreviewId}
            failedVideoIds={failedVideoIds}
            expandedThemeId={expandedThemeId}
            translate={t}
            onSelectTheme={handleSelectTheme}
            onToggleVideo={handleToggleVideoPreview}
            onVideoError={handleVideoPreviewError}
            onToggleExpand={handleToggleExpand}
            onResetFilters={handleClearFilters}
          />

          {isSandboxOpen && (
            <NeumorphismUiKitPanel
              isEn={isEn}
              neuSliders={neuSliders}
              onChangeSliders={setNeuSliders}
              onClose={handleCloseSandbox}
              onShowNotification={onShowNotification}
            />
          )}
          </div>
        </div>
      </div>
    </div>
  );
});

export default InterfaceView;
