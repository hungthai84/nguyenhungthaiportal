import React, { useState, useRef, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { TABS_DATA, MENU_ICON_PAGE_ORDER } from '../../data/tabs';
import { WeatherWidget } from '../common/WeatherWidget';
import { WebIcon } from '../ui/WebIcon';
import { SpringDropdownMenu, SpringTick, useSpringDropdownHighlight } from '../ui/SpringDropdown';
import { useTheme, useMaterial } from '@/hooks/useTheme';
import type { MaterialId } from '@/config/ui/material.types';
import { resolveTheme } from '@/config/ui/themeResolver';
import { useLanguage, LanguagePreference } from '@/context/LanguageContext';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { cn } from '@/lib/utils';

interface FooterProps {
  currentTabIndex: number;
  onNavigate: (direction: number) => void;
  onSelectTab: (index: number) => void;
  onShowNotification: (msg: string) => void;
  onOpenAiAssistant: () => void;
  onOpenWallpaper?: () => void;
  onOpenPdf?: () => void;
}

const FooterComponent: React.FC<FooterProps> = ({
  currentTabIndex,
  onNavigate,
  onSelectTab: _onSelectTab,
  onShowNotification,
  onOpenAiAssistant,
  onOpenWallpaper,
  onOpenPdf,
}) => {
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [hoveredRightBtn, setHoveredRightBtn] = useState<number | null>(null);
  const [focusedRightBtn, setFocusedRightBtn] = useState<number | null>(null);
  const [viewportWidth, setViewportWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const themeMenuRef = useRef<HTMLDivElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const themePopupRef = useRef<HTMLDivElement>(null);
  const langPopupRef = useRef<HTMLDivElement>(null);
  const langPopupHlRef = useRef<HTMLSpanElement>(null);
  const rightPillBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useSpringDropdownHighlight(langPopupRef, langPopupHlRef, {
    itemSelector: '.theme-dropdown-option',
    isOpen: isLangMenuOpen,
  });

  useEffect(() => {
    setIsThemeMenuOpen(false);
    setIsLangMenuOpen(false);
    setHoveredRightBtn(null);
    setFocusedRightBtn(null);
  }, [currentTabIndex]);

  useEffect(() => {
    if (!isThemeMenuOpen && !isLangMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        isThemeMenuOpen &&
        !themeMenuRef.current?.contains(target) &&
        !themePopupRef.current?.contains(target)
      ) {
        setIsThemeMenuOpen(false);
      }
      if (
        isLangMenuOpen &&
        !langMenuRef.current?.contains(target) &&
        !langPopupRef.current?.contains(target)
      ) {
        setIsLangMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsThemeMenuOpen(false);
        setIsLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isThemeMenuOpen, isLangMenuOpen]);

  const { language, browserLocale, setLanguageMode, t } = useLanguage();
  const isEn = language === 'en';

  const handleSelectLanguageMode = (mode: LanguagePreference) => {
    SoundEngine.playGlassChime();
    setLanguageMode(mode);
    setIsLangMenuOpen(false);
    setHoveredRightBtn(null);
    setFocusedRightBtn(null);
    rightPillBtnRefs.current[0]?.blur();
    if (mode === 'vi') {
      onShowNotification('✓ Đã chuyển ngôn ngữ sang Tiếng Việt');
    } else {
      onShowNotification('✓ Switched display language to English');
    }
  };

  const handleWallpaperClick = () => {
    setIsLangMenuOpen(false);
    setIsThemeMenuOpen(false);
    setHoveredRightBtn(null);
    setFocusedRightBtn(null);
    rightPillBtnRefs.current[2]?.blur();
    if (onOpenWallpaper) {
      onOpenWallpaper();
    } else {
      onShowNotification(
        isEn ? 'Opening Wallpaper & Theme Settings!' : 'Mở trang Quản lý Hình Nền & Giao diện!'
      );
    }
  };

  const handleOpenAppearancePage = () => {
    SoundEngine.playGlassChime();
    setIsLangMenuOpen(false);
    setIsThemeMenuOpen(false);
    setHoveredRightBtn(null);
    setFocusedRightBtn(null);
    rightPillBtnRefs.current[1]?.blur();
    _onSelectTab(15);
    onShowNotification(
      isEn ? '✓ Navigated to Interface Configuration' : '✓ Chuyển đến trang Cấu hình Giao diện'
    );
  };

  const handleOpenPdfClick = () => {
    setIsLangMenuOpen(false);
    setIsThemeMenuOpen(false);
    setHoveredRightBtn(null);
    setFocusedRightBtn(null);
    rightPillBtnRefs.current[3]?.blur();
    if (onOpenPdf) {
      onOpenPdf();
    } else {
      SoundEngine.playPageSpecificSound(16);
      _onSelectTab(16);
    }
  };

  const { cardStyle, isDark, toggleLightDark } = useTheme();
  const { materialId, activeMaterial, materials, setMaterial } = useMaterial();
  const resolvedFooterTheme = resolveTheme(cardStyle);
  const {
    langPillAccent,
    appearancePillAccent,
    wallpaperPillAccent,
    pdfPillAccent: resolvedPdfPillAccent,
    aiPillAccent,
    rightPillAccent,
  } = resolvedFooterTheme.footerAccents;
  const pdfPillAccent = resolvedPdfPillAccent || rightPillAccent;

  // Theo dõi chiều rộng viewport tối ưu bằng requestAnimationFrame (không gây layout thrashing khi đổi trang)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId: number | null = null;
    const handleResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        const w = window.innerWidth;
        setViewportWidth((prev) => (prev !== w ? w : prev));
      });
    };
    handleResize();
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const isCompactMobile = viewportWidth < 768;
  const isSmallMobile = viewportWidth < 640;
  const activeHoverOrFocusRightIndex =
    hoveredRightBtn !== null ? hoveredRightBtn : focusedRightBtn;
  // Chỉ tạm ẩn thanh trang ở giữa trên tablet/desktop hẹp (640px–1199px) khi hover/focus bung nút phải; desktop rộng >= 1200px luôn giữ hiển thị
  const hideCenterNavCapsule =
    !isSmallMobile &&
    viewportWidth < 1200 &&
    (hoveredRightBtn !== null || focusedRightBtn !== null);

  const handleRightBtnPointerEnter = (index: number, e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    setHoveredRightBtn(index);
    if (index === 0) SoundEngine.playPageSpecificSound(12);
    else if (index === 1) SoundEngine.playPageSpecificSound(15);
    else if (index === 2) SoundEngine.playPageSpecificSound(14);
    else if (index === 3) SoundEngine.playPageSpecificSound(16);
    else if (index === 4) SoundEngine.playPageSpecificSound(13);
  };

  const handleRightBtnPointerLeave = (index: number, e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    setHoveredRightBtn((prev) => (prev === index ? null : prev));
  };

  const getRightSlotClass = (index: number) => {
    const isAfterHovered =
      activeHoverOrFocusRightIndex !== null && index === activeHoverOrFocusRightIndex + 1;
    return cn(
      'nav-item-slot relative pointer-events-auto shrink-0',
      isAfterHovered && 'is-after-hovered'
    );
  };

  const getRightSlotStyle = (index: number): React.CSSProperties =>
    ({
      '--stack-z': index + 10,
    }) as React.CSSProperties;

  const activeLangTitle = language === 'en' ? 'English' : 'Tiếng Việt';
  const activeLangSub = `${language === 'en' ? 'En' : 'Vi'} · ${isEn ? 'Active' : 'Đang dùng'}`;

  const renderLangPopup = (mobilePlacement: boolean) => (
    <div
      id="footer-lang-popup"
      role="listbox"
      aria-label={isEn ? 'Select Language' : 'Chọn ngôn ngữ'}
      aria-hidden={!isLangMenuOpen}
      inert={!isLangMenuOpen}
      data-state={isLangMenuOpen ? 'open' : 'closed'}
      data-placement={mobilePlacement ? 'mobile' : 'desktop'}
      ref={langPopupRef}
      style={{
        background: 'var(--bg-popup, var(--bg-card, #ffffff))',
        borderColor: 'var(--border-popup, var(--border-card, var(--border-color)))',
        boxShadow: 'var(--shadow-popup, var(--shadow-card))',
      }}
      className={`theme-popup border absolute bottom-[calc(100%+10px)] ${
        mobilePlacement
          ? 'left-1/2 -translate-x-1/2 right-auto w-[min(288px,calc(100vw-24px))]'
          : 'left-auto right-0 w-72'
      } rounded-[var(--radius-popup,20px)] p-2.5 z-[9999] flex flex-col gap-1.5 font-play text-left`}
    >
      <span ref={langPopupHlRef} className="spring-dropdown-hl" aria-hidden="true" />
      <div
        className="relative z-10 px-2.5 py-1 typo-label font-bold tracking-wide border-b flex items-center justify-between"
        style={{ color: 'var(--text-link, var(--color-primary))', borderColor: 'var(--border-subcard)' }}
      >
        <span>{isEn ? 'Select Language' : 'Chọn ngôn ngữ'}</span>
        <span className="typo-badge font-normal" style={{ color: 'var(--text-muted)' }}>
          {browserLocale}
        </span>
      </div>

      <button
        type="button"
        role="option"
        aria-selected={language === 'vi'}
        tabIndex={isLangMenuOpen ? 0 : -1}
        data-selected={language === 'vi' ? 'true' : undefined}
        onClick={() => handleSelectLanguageMode('vi')}
        data-no-translate="true"
        className="theme-dropdown-option w-full flex items-center justify-between px-3 py-2 rounded-[var(--radius-subcard,16px)] typo-body-sm font-bold cursor-pointer text-left"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="typo-body-lg leading-none shrink-0">🇻🇳</span>
          <span className="truncate whitespace-nowrap min-w-0 flex-1">Tiếng Việt</span>
        </div>
        {language === 'vi' && <SpringTick active={language === 'vi'} className="ml-2" />}
      </button>

      <button
        type="button"
        role="option"
        aria-selected={language === 'en'}
        tabIndex={isLangMenuOpen ? 0 : -1}
        data-selected={language === 'en' ? 'true' : undefined}
        onClick={() => handleSelectLanguageMode('en')}
        data-no-translate="true"
        className="theme-dropdown-option w-full flex items-center justify-between px-3 py-2 rounded-[var(--radius-subcard,16px)] typo-body-sm font-bold cursor-pointer text-left"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="typo-body-lg leading-none shrink-0">🇬🇧</span>
          <span className="truncate whitespace-nowrap min-w-0 flex-1">English</span>
        </div>
        {language === 'en' && <SpringTick active={language === 'en'} className="ml-2" />}
      </button>
    </div>
  );

  const renderThemePopup = (mobilePlacement: boolean) => {
    const applyMaterialFromPopup = (nextId: MaterialId) => {
      const targetPreset = materials.find((m) => m.id === nextId);
      const targetName = targetPreset
        ? isEn
          ? targetPreset.nameEn
          : targetPreset.nameVi
        : nextId;
      SoundEngine.playGlassChime();
      setMaterial(nextId);
      setIsThemeMenuOpen(false);
      setHoveredRightBtn(null);
      setFocusedRightBtn(null);
      rightPillBtnRefs.current[1]?.blur();
      onShowNotification(
        isEn
          ? `✓ Applied material: ${targetName}`
          : `✓ Đã áp dụng chất liệu: ${targetName}`
      );
    };

    const applyAppearanceFromPopup = (wantDark: boolean) => {
      SoundEngine.playGlassChime();
      toggleLightDark(wantDark);
      onShowNotification(
        isEn
          ? `✓ Switched appearance to ${wantDark ? 'Dark' : 'Light'} Mode`
          : `✓ Đã chuyển sang chế độ ${wantDark ? 'Tối' : 'Sáng'}`
      );
    };

    return (
      <SpringDropdownMenu
        id="footer-theme-popup"
        role="listbox"
        aria-label={isEn ? 'Select Material & Appearance' : 'Chọn Chất Liệu & Chế Độ Sáng/Tối'}
        ref={themePopupRef}
        placement="up"
        origin={mobilePlacement ? '50% 100%' : '100% 100%'}
        itemSelector=".footer-theme-group-row"
        style={{
          background: 'var(--bg-popup, var(--bg-card, #ffffff))',
          borderColor: 'var(--border-popup, var(--border-card, var(--border-color)))',
          boxShadow: 'var(--shadow-popup, var(--shadow-card))',
        }}
        className={`theme-popup absolute bottom-[calc(100%+10px)] ${
          mobilePlacement
            ? 'left-1/2 -translate-x-1/2 right-auto w-[min(348px,calc(100vw-24px))] max-w-[calc(100vw-24px)]'
            : 'left-auto right-0 w-[348px] max-w-[calc(100vw-32px)]'
        } rounded-[var(--radius-popup,16px)] border p-2 z-[9999] flex flex-col gap-1.5 font-play text-left pointer-events-auto`}
      >
        <div className="relative z-10 flex flex-col gap-1.5">
          <button
            id="footer-open-interface-page-btn"
            type="button"
            onClick={handleOpenAppearancePage}
            className="w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-[12px] border cursor-pointer transition-all hover:opacity-95 active:scale-[0.99]"
            style={{
              background: 'var(--bg-button-primary)',
              borderColor: 'color-mix(in srgb, var(--color-primary, #6366F1) 45%, transparent)',
              color: 'var(--text-button-primary, #FFFFFF)',
            }}
          >
            <span className="flex items-center gap-2 min-w-0">
              <WebIcon name="layers" className="w-4 h-4 shrink-0" />
              <span className="typo-body-sm font-bold truncate">
                {isEn ? 'Open Material Studio' : 'Mở Material Studio'}
              </span>
            </span>
            <WebIcon name="arrow-right" className="w-4 h-4 shrink-0" />
          </button>

          {/* Independent Light / Dark Mode Switch (orthogonal to Material) */}
          <div
            role="group"
            aria-label={isEn ? 'Light / Dark Mode' : 'Chế độ Sáng / Tối'}
            className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[12px] border"
            style={{
              background: 'var(--bg-subcard)',
              borderColor: 'var(--border-subcard)',
            }}
          >
            <span className="typo-badge font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
              {isEn ? 'Appearance' : 'Sáng / Tối'}
            </span>
            <div
              className="inline-flex items-center gap-0.5 p-0.5 rounded-full border shrink-0"
              style={{
                background: 'var(--bg-card)',
                borderColor: 'var(--border-subcard)',
              }}
            >
              <button
                type="button"
                aria-pressed={!isDark}
                onClick={(e) => {
                  e.stopPropagation();
                  applyAppearanceFromPopup(false);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full typo-badge font-bold cursor-pointer whitespace-nowrap ${
                  !isDark ? '' : 'opacity-75'
                }`}
                style={
                  !isDark
                    ? {
                        background: 'var(--bg-button-primary)',
                        color: 'var(--text-button-primary, #FFFFFF)',
                      }
                    : { color: 'var(--text-secondary)' }
                }
              >
                <WebIcon name="sun" className="w-3 h-3 shrink-0" />
                <span>{isEn ? 'Light' : 'Sáng'}</span>
              </button>
              <button
                type="button"
                aria-pressed={isDark}
                onClick={(e) => {
                  e.stopPropagation();
                  applyAppearanceFromPopup(true);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full typo-badge font-bold cursor-pointer whitespace-nowrap ${
                  isDark ? '' : 'opacity-75'
                }`}
                style={
                  isDark
                    ? {
                        background: 'var(--bg-button-primary)',
                        color: 'var(--text-button-primary, #FFFFFF)',
                      }
                    : { color: 'var(--text-secondary)' }
                }
              >
                <WebIcon name="moon" className="w-3 h-3 shrink-0" />
                <span>{isEn ? 'Dark' : 'Tối'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="relative z-10 max-h-[min(64vh,410px)] overflow-y-auto no-scrollbar flex flex-col gap-1">
          {materials.map((preset) => {
            const isSelected = materialId === preset.id;
            const title = isEn ? preset.nameEn : preset.nameVi;
            const shortTrait = isEn ? preset.shortLabelEn : preset.shortLabelVi;
            const itemColor = isSelected
              ? 'var(--text-link, var(--color-primary))'
              : 'var(--text-primary)';
            const swatches = isDark ? preset.dark.previewSwatches : preset.light.previewSwatches;

            return (
              <button
                key={preset.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                data-selected={isSelected ? 'true' : undefined}
                onClick={() => applyMaterialFromPopup(preset.id)}
                className="footer-theme-group-row w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[12px] border border-transparent bg-transparent shadow-none min-w-0 cursor-pointer text-left"
                style={{
                  background: isSelected
                    ? 'color-mix(in srgb, var(--color-primary) 10%, transparent)'
                    : 'transparent',
                  borderColor: isSelected
                    ? 'color-mix(in srgb, var(--color-primary) 32%, transparent)'
                    : 'transparent',
                  boxShadow: 'none',
                }}
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <WebIcon
                    name={preset.icon || 'layers'}
                    className="w-4 h-4 shrink-0"
                    style={{ color: itemColor, strokeWidth: 2.3 }}
                  />
                  <div className="flex flex-col min-w-0 flex-1">
                    <span
                      className="typo-body-sm font-bold truncate min-w-0"
                      style={{ color: itemColor }}
                    >
                      {title}
                    </span>
                    <span
                      className="typo-badge truncate opacity-80"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {shortTrait}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    {swatches.slice(0, 3).map((hex, idx) => (
                      <span
                        key={`${preset.id}-${idx}`}
                        className="w-2.5 h-2.5 rounded-full border border-white/50 shadow-2xs shrink-0"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </span>
                  {isSelected && <SpringTick active={isSelected} className="ml-0.5" />}
                </div>
              </button>
            );
          })}
        </div>
      </SpringDropdownMenu>
    );
  };

  const footerElement = (
    <footer
      id="app-footer"
      data-element-name="Thanh điều hướng Footer chính"
      data-element-type="card"
      data-element-page="global"
      data-element-parent="website-root"
      data-shell-surface="footer"
      data-floating-surface="footer"
      data-card-level="1"
      data-card-surface="glass"
      data-card-elevation="floating"
      data-card-interaction="static"
      className="floating-glass-surface floating-surface--footer mx-auto my-0 w-full h-full min-h-full max-h-full box-border flex flex-nowrap items-center justify-between py-[5px] px-2.5 sm:px-6 lg:px-[45px] z-50 relative flex-1 overflow-visible pointer-events-auto"
    >
      <div
        className="w-full h-full relative flex flex-nowrap items-center justify-between gap-1 sm:gap-2 md:gap-0 overflow-visible"
      >
      {/* Area 1: Weather Widget */}
      <div
        id="el-p0-div-109"
        className="w-auto md:max-w-[calc(50%-92px)] h-auto flex items-center justify-start gap-2 min-w-0 relative z-10 shrink-0"
        style={{
          paddingRight: '0px',
          paddingBottom: '0px',
          paddingTop: '0px',
        }}
      >
        <WeatherWidget onShowNotification={onShowNotification} />
      </div>

      {/* Area 2: Navigation Capsule centered on md+, responsive flow on <md */}
      <div
        className={`w-auto h-auto relative md:absolute md:left-1/2 md:-translate-x-1/2 md:top-1/2 md:-translate-y-1/2 z-50 flex items-center justify-center shrink-0 transition-opacity duration-200 ease-out ${
          hideCenterNavCapsule
            ? 'opacity-0 pointer-events-none'
            : 'opacity-100 pointer-events-auto'
        }`}
      >
        <div
          id="footer-nav-capsule"
          role="group"
          aria-label={isEn ? 'Page Navigation' : 'Điều hướng trang'}
          data-element-type="button"
          data-theme-synced="true"
          style={{
            borderRadius: '999px',
            width: isSmallMobile ? '100px' : '176px',
            height: isSmallMobile ? '36px' : '48px',
            minHeight: isSmallMobile ? '36px' : '48px',
            paddingTop: isSmallMobile ? '3px' : '4px',
            paddingBottom: isSmallMobile ? '3px' : '4px',
            paddingLeft: isSmallMobile ? '4px' : '6px',
            paddingRight: isSmallMobile ? '4px' : '6px',
          }}
          className="theme-capsule-btn nav-pill relative z-10 flex items-center justify-between text-[var(--text-primary)] border group font-play font-bold"
        >
          {(() => {
            const menuOrderPos = MENU_ICON_PAGE_ORDER.indexOf(currentTabIndex);
            const totalMenuPages = MENU_ICON_PAGE_ORDER.length;
            const prevTabId =
              menuOrderPos !== -1
                ? MENU_ICON_PAGE_ORDER[(menuOrderPos - 1 + totalMenuPages) % totalMenuPages]
                : MENU_ICON_PAGE_ORDER[totalMenuPages - 1];
            const nextTabId =
              menuOrderPos !== -1
                ? MENU_ICON_PAGE_ORDER[(menuOrderPos + 1) % totalMenuPages]
                : MENU_ICON_PAGE_ORDER[0];
            const prevTabInfo = TABS_DATA.find((tab) => tab.id === prevTabId);
            const nextTabInfo = TABS_DATA.find((tab) => tab.id === nextTabId);
            const prevTitle = prevTabInfo
              ? isEn
                ? `Previous: ${prevTabInfo.nameEn || prevTabInfo.name}`
                : `Trang trước: ${prevTabInfo.name}`
              : isEn
                ? 'Previous Page'
                : 'Trang trước';
            const nextTitle = nextTabInfo
              ? isEn
                ? `Next: ${nextTabInfo.nameEn || nextTabInfo.name}`
                : `Trang sau: ${nextTabInfo.name}`
              : isEn
                ? 'Next Page'
                : 'Trang sau';
            const pageCounterLabel =
              menuOrderPos !== -1
                ? `${String(menuOrderPos + 1).padStart(2, '0')}/${String(totalMenuPages).padStart(2, '0')}`
                : `••/${String(totalMenuPages).padStart(2, '0')}`;

            return (
              <>
                {/* Prev Button */}
                <button
                  id="footer-prev-btn"
                  type="button"
                  tabIndex={hideCenterNavCapsule ? -1 : 0}
                  aria-hidden={hideCenterNavCapsule}
                  aria-label={prevTitle}
                  onClick={(e) => {
                    e.stopPropagation();
                    onNavigate(-1);
                  }}
                  title={prevTitle}
                  className={`theme-prev-next-btn ${
                    isSmallMobile ? 'min-w-[28px] min-h-[28px]' : 'min-w-[36px] min-h-[36px]'
                  } h-full aspect-square rounded-[999px] flex items-center justify-center cursor-pointer shrink-0 border-0 ${
                    hideCenterNavCapsule ? 'opacity-0 pointer-events-none' : ''
                  }`}
                >
                  <WebIcon name="chevron-left" strokeWidth={2.85} className="w-[16px] h-[16px] sm:w-[18px] sm:h-[18px]" />
                </button>

                {/* Page Number with Active Page Icon */}
                <span className="flex-1 h-full mx-0.5 sm:mx-1 flex items-center justify-center gap-1 sm:gap-1.5 select-none pointer-events-none">
                  <WebIcon
                    id="footer-page-icon"
                    name={TABS_DATA[currentTabIndex]?.icon || 'grid'}
                    strokeWidth={2.85}
                    className="hidden sm:inline-block w-[18px] h-[18px] shrink-0"
                    style={{ color: rightPillAccent }}
                  />
                  <span
                    id="footer-page-counter"
                    className="typo-nav font-play font-bold tracking-wide leading-none tabular-nums whitespace-nowrap"
                    style={{
                      color: rightPillAccent,
                      fontWeight: 700,
                      letterSpacing: '0.03em',
                      WebkitTextStroke: '0.28px currentColor',
                    }}
                  >
                    {pageCounterLabel}
                  </span>
                </span>

                {/* Next Button */}
                <button
                  id="footer-next-btn"
                  type="button"
                  tabIndex={hideCenterNavCapsule ? -1 : 0}
                  aria-hidden={hideCenterNavCapsule}
                  aria-label={nextTitle}
                  onClick={(e) => {
                    e.stopPropagation();
                    onNavigate(1);
                  }}
                  title={nextTitle}
                  className={`theme-prev-next-btn ${
                    isSmallMobile ? 'min-w-[28px] min-h-[28px]' : 'min-w-[32px] min-h-[32px]'
                  } h-full aspect-square rounded-[999px] flex items-center justify-center cursor-pointer shrink-0 border-0 ${
                    hideCenterNavCapsule ? 'opacity-0 pointer-events-none' : ''
                  }`}
                >
                  <WebIcon name="chevron-right" strokeWidth={2.85} className="w-4 h-4" />
                </button>
              </>
            );
          })()}
        </div>
      </div>

      {/* Area 3: Utility Buttons (Ngôn ngữ + Giao diện + Hình Nền + Tải PDF + AI Hỗ trợ) */}
      <div
        id="el-p0-div-112"
        data-theme-synced="true"
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') setHoveredRightBtn(null);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            setFocusedRightBtn(null);
          }
        }}
        className="w-auto md:max-w-[calc(50%-88px)] h-auto flex items-center justify-end overflow-visible md:pl-2 min-w-0 relative z-20 shrink-0"
      >
        <div
          id="el-p0-div-113"
          data-btn-style="pill-flat"
          data-theme-family={resolvedFooterTheme.familyId}
          className={`relative flex flex-nowrap items-center justify-end py-0 overflow-visible ${
            isSmallMobile ? 'gap-[3px]' : ''
          }`}
        >
          {/* Button 0: Ngôn Ngữ */}
          <div
            ref={langMenuRef}
            data-nav-key="footer-lang"
            onPointerEnter={(e) => handleRightBtnPointerEnter(0, e)}
            onPointerLeave={(e) => handleRightBtnPointerLeave(0, e)}
            style={getRightSlotStyle(0)}
            className={getRightSlotClass(0)}
          >
            <button
              ref={(el) => {
                rightPillBtnRefs.current[0] = el;
              }}
              id="footer-lang-btn"
              type="button"
              data-selectable="true"
              data-nav-key="footer-lang"
              data-active={isLangMenuOpen ? 'true' : 'false'}
              aria-haspopup="listbox"
              aria-controls="footer-lang-popup"
              onFocus={() => setFocusedRightBtn(0)}
              onClick={(e) => {
                if (e.detail > 0) e.currentTarget.blur();
                SoundEngine.playTap();
                setIsThemeMenuOpen(false);
                setIsLangMenuOpen((prev) => !prev);
              }}
              title={
                isEn
                  ? `Language: ${activeLangTitle} (${activeLangSub})`
                  : `Ngôn ngữ: ${activeLangTitle} (${activeLangSub})`
              }
              aria-expanded={isLangMenuOpen}
              style={
                {
                  '--nav-pill-accent': langPillAccent,
                } as React.CSSProperties
              }
              className={cn('nav-item-btn', isLangMenuOpen && 'is-active')}
            >
              <span className="nav-item-icon-wrap" aria-hidden="true">
                <WebIcon
                  name="languages"
                  isActive={isLangMenuOpen}
                  isHovered={hoveredRightBtn === 0}
                  className="nav-pill-icon-svg w-[19px] h-[19px] shrink-0 block"
                />
              </span>
              {!isSmallMobile && (
                <span
                  data-no-translate="true"
                  className="nav-pill-title typo-nav font-bold leading-tight font-play tracking-tight truncate"
                >
                  {activeLangTitle}
                </span>
              )}
              <span className="nav-active-indicator" aria-hidden="true" />
            </button>
          </div>

          {/* Button 1: Giao diện */}
          <div
            ref={themeMenuRef}
            data-nav-key="footer-theme"
            onPointerEnter={(e) => handleRightBtnPointerEnter(1, e)}
            onPointerLeave={(e) => handleRightBtnPointerLeave(1, e)}
            style={getRightSlotStyle(1)}
            className={getRightSlotClass(1)}
          >
            <button
              ref={(el) => {
                rightPillBtnRefs.current[1] = el;
              }}
              id="footer-appearance-btn"
              type="button"
              data-selectable="true"
              data-nav-key="footer-theme"
              aria-haspopup="listbox"
              aria-controls="footer-theme-popup"
              aria-current={currentTabIndex === 15 ? 'page' : undefined}
              data-active={currentTabIndex === 15 || isThemeMenuOpen ? 'true' : 'false'}
              onFocus={() => setFocusedRightBtn(1)}
              onClick={(e) => {
                if (e.detail > 0) e.currentTarget.blur();
                SoundEngine.playTap();
                setIsLangMenuOpen(false);
                setIsThemeMenuOpen((prev) => !prev);
              }}
              title={
                isEn
                  ? `Material: ${activeMaterial.preset.nameEn} (${isDark ? 'Dark' : 'Light'})`
                  : `Chất liệu: ${activeMaterial.preset.nameVi} (${isDark ? 'Tối' : 'Sáng'})`
              }
              aria-expanded={isThemeMenuOpen}
              style={
                {
                  '--nav-pill-accent': appearancePillAccent,
                } as React.CSSProperties
              }
              className={cn(
                'nav-item-btn',
                (currentTabIndex === 15 || isThemeMenuOpen) && 'is-active'
              )}
            >
              <span className="nav-item-icon-wrap" aria-hidden="true">
                <WebIcon
                  name="layers"
                  isActive={currentTabIndex === 15 || isThemeMenuOpen}
                  isHovered={hoveredRightBtn === 1}
                  className="nav-pill-icon-svg w-[19px] h-[19px] shrink-0 block"
                />
              </span>
              {!isSmallMobile && (
                <span className="nav-pill-title typo-nav font-bold leading-tight font-play tracking-tight truncate">
                  {isEn ? 'Theme' : 'Giao Diện'}
                </span>
              )}
              <span className="nav-active-indicator" aria-hidden="true" />
            </button>
          </div>

          {/* Button 2: Hình Nền */}
          <div
            data-nav-key="footer-wallpaper"
            onPointerEnter={(e) => handleRightBtnPointerEnter(2, e)}
            onPointerLeave={(e) => handleRightBtnPointerLeave(2, e)}
            style={getRightSlotStyle(2)}
            className={getRightSlotClass(2)}
          >
            <button
              ref={(el) => {
                rightPillBtnRefs.current[2] = el;
              }}
              id="footer-wallpaper-btn"
              type="button"
              data-selectable="true"
              data-nav-key="footer-wallpaper"
              aria-current={currentTabIndex === 14 ? 'page' : undefined}
              data-active={currentTabIndex === 14 ? 'true' : 'false'}
              onFocus={() => setFocusedRightBtn(2)}
              onClick={(e) => {
                e.currentTarget.blur();
                handleWallpaperClick();
              }}
              title={isEn ? 'Wallpaper (Customize)' : 'Hình Nền (Tùy chỉnh)'}
              style={
                {
                  '--nav-pill-accent': wallpaperPillAccent,
                } as React.CSSProperties
              }
              className={cn('nav-item-btn', currentTabIndex === 14 && 'is-active')}
            >
              <span className="nav-item-icon-wrap" aria-hidden="true">
                <WebIcon
                  name="image"
                  isActive={currentTabIndex === 14}
                  isHovered={hoveredRightBtn === 2}
                  className="nav-pill-icon-svg w-[19px] h-[19px] shrink-0 block"
                />
              </span>
              {!isSmallMobile && (
                <span className="nav-pill-title typo-nav font-bold leading-tight font-play tracking-tight truncate">
                  {isEn ? 'Wallpaper' : 'Hình Nền'}
                </span>
              )}
              <span className="nav-active-indicator" aria-hidden="true" />
            </button>
          </div>

          {/* Button 3: Tải PDF */}
          <div
            data-nav-key="footer-pdf"
            onPointerEnter={(e) => handleRightBtnPointerEnter(3, e)}
            onPointerLeave={(e) => handleRightBtnPointerLeave(3, e)}
            style={getRightSlotStyle(3)}
            className={getRightSlotClass(3)}
          >
            <button
              ref={(el) => {
                rightPillBtnRefs.current[3] = el;
              }}
              id="footer-pdf-btn"
              type="button"
              data-selectable="true"
              data-nav-key="footer-pdf"
              aria-current={currentTabIndex === 16 ? 'page' : undefined}
              data-active={currentTabIndex === 16 ? 'true' : 'false'}
              aria-label={isEn ? 'Open & Download PDF CV' : 'Mở trang Tải PDF hồ sơ'}
              onFocus={() => setFocusedRightBtn(3)}
              onClick={(e) => {
                e.currentTarget.blur();
                handleOpenPdfClick();
              }}
              title={isEn ? 'Download PDF CV' : 'Tải PDF hồ sơ năng lực'}
              style={
                {
                  '--nav-pill-accent': pdfPillAccent,
                } as React.CSSProperties
              }
              className={cn('nav-item-btn', currentTabIndex === 16 && 'is-active')}
            >
              <span className="nav-item-icon-wrap" aria-hidden="true">
                <WebIcon
                  name="file-text"
                  isActive={currentTabIndex === 16}
                  isHovered={hoveredRightBtn === 3}
                  className="nav-pill-icon-svg w-[19px] h-[19px] shrink-0 block"
                />
              </span>
              {!isSmallMobile && (
                <span className="nav-pill-title typo-nav font-bold leading-tight font-play tracking-tight truncate">
                  {isEn ? 'PDF CV' : 'Tải PDF'}
                </span>
              )}
              <span className="nav-active-indicator" aria-hidden="true" />
            </button>
          </div>

          {/* Button 4: AI Hỗ trợ */}
          <div
            data-nav-key="footer-ai"
            onPointerEnter={(e) => handleRightBtnPointerEnter(4, e)}
            onPointerLeave={(e) => handleRightBtnPointerLeave(4, e)}
            style={getRightSlotStyle(4)}
            className={getRightSlotClass(4)}
          >
            <button
              ref={(el) => {
                rightPillBtnRefs.current[4] = el;
              }}
              id="footer-ai-btn"
              type="button"
              data-selectable="true"
              data-nav-key="footer-ai"
              aria-current={currentTabIndex === 13 ? 'page' : undefined}
              data-active={currentTabIndex === 13 ? 'true' : 'false'}
              aria-label={isEn ? 'Open AI Tri Nhan (24/7 Support)' : 'Mở AI Trí Nhân (Hỗ trợ 24/7)'}
              onFocus={() => setFocusedRightBtn(4)}
              onClick={(e) => {
                SoundEngine.playTap();
                setIsLangMenuOpen(false);
                setIsThemeMenuOpen(false);
                setHoveredRightBtn(null);
                setFocusedRightBtn(null);
                e.currentTarget.blur();
                onOpenAiAssistant();
              }}
              title={isEn ? 'AI Tri Nhan (24/7 Support)' : 'AI Trí Nhân (Hỗ trợ 24/7)'}
              style={
                {
                  '--nav-pill-accent': aiPillAccent,
                } as React.CSSProperties
              }
              className={cn('nav-item-btn', currentTabIndex === 13 && 'is-active')}
            >
              <span className="nav-item-icon-wrap" aria-hidden="true">
                <WebIcon
                  name="bot"
                  isActive={currentTabIndex === 13}
                  isHovered={hoveredRightBtn === 4}
                  className="nav-pill-icon-svg w-[19px] h-[19px] shrink-0 block"
                />
              </span>
              {!isSmallMobile && (
                <span className="nav-pill-title typo-nav font-bold leading-tight font-play tracking-tight truncate">
                  {isEn ? 'AI Tri Nhan' : 'AI Trí Nhân'}
                </span>
              )}
              <span className="nav-active-indicator" aria-hidden="true" />
            </button>
          </div>

          {/* Popups Desktop/Tablet (>= 768px) neo trực tiếp vào cụm nút phải để không đẩy z-index slot */}
          {!isCompactMobile && renderLangPopup(false)}
          <AnimatePresence>
            {!isCompactMobile && isThemeMenuOpen && renderThemePopup(false)}
          </AnimatePresence>
        </div>
      </div>
      </div>

      {/* Mobile/Compact Popups (< 768px): gắn trực tiếp vào #app-footer để không bị cắt bởi thanh cuộn ngang */}
      {isCompactMobile && renderLangPopup(true)}
      <AnimatePresence>
        {isCompactMobile && isThemeMenuOpen && renderThemePopup(true)}
      </AnimatePresence>
    </footer>
  );

  return footerElement;
};

export const Footer = React.memo(FooterComponent);

