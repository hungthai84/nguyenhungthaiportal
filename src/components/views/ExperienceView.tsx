'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/hooks/useTheme';
import { WebIcon } from '@/components/ui/WebIcon';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { cn } from '@/lib/utils';
import {
  EXPERIENCE_CAREER_MILESTONES,
  EXPERIENCE_HERO_BACKGROUND_URL,
  type MilestoneItem,
} from '@/data/experienceMilestones';
import { ExperienceMilestoneCard } from './experience/ExperienceMilestoneCard';
import { ExperienceDetailModal, type ExpandOriginRect } from './experience/ExperienceDetailModal';

export type ExperienceSubView = 'overview' | 'timeline' | 'stories';

export interface ExperienceViewProps {
  currentTheme?: string;
  onShowNotification?: (msg: string) => void;
  onNavigateTab?: (tabIndex: number) => void;
  activeKey?: string;
  onActiveKeyChange?: (key: string) => void;
  showJobCard?: boolean;
  onShowJobCardChange?: (show: boolean) => void;
  onOpenProjectFromJob?: (projectId?: string) => void;
}

export const ExperienceView: React.FC<ExperienceViewProps> = React.memo(({
  currentTheme = 'liquid-glass',
  onShowNotification,
  onNavigateTab,
  activeKey: activeKeyProp,
  onActiveKeyChange,
  showJobCard: showJobCardProp,
  onShowJobCardChange,
  onOpenProjectFromJob,
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const { isDark: themeIsDark } = useTheme();

  const totalMilestones = EXPERIENCE_CAREER_MILESTONES.length;

  // Resolve initial milestone index from activeKeyProp or default to MoMo (index 5)
  const resolveIndexFromKey = useCallback((key?: string) => {
    if (!key) return 5;
    const found = EXPERIENCE_CAREER_MILESTONES.findIndex((item) => item.key === key);
    return found >= 0 ? found : 5;
  }, []);

  const [currentIndex, setCurrentIndex] = useState<number>(() => resolveIndexFromKey(activeKeyProp));
  const [windowStart, setWindowStart] = useState<number>(() => {
    const initIdx = resolveIndexFromKey(activeKeyProp);
    return (initIdx - 2 + totalMilestones) % totalMilestones;
  });
  const [modalMilestone, setModalMilestone] = useState<MilestoneItem | null>(() =>
    showJobCardProp ? EXPERIENCE_CAREER_MILESTONES[resolveIndexFromKey(activeKeyProp)] : null
  );
  const [experienceViewMode, setExperienceViewMode] = useState<'grid' | 'list'>('grid');
  const [expandOriginRect, setExpandOriginRect] = useState<ExpandOriginRect | null>(null);
  const [bgImgStyle, setBgImgStyle] = useState<React.CSSProperties>({
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    objectPosition: '51% 65%',
  });

  const mainCardRef = useRef<HTMLDivElement | null>(null);
  const bgStageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<number, HTMLElement | null>>({});
  const touchStartXRef = useRef<number | null>(null);

  // Dynamically zoom and center character across all container dimensions
  useEffect(() => {
    const stage = bgStageRef.current;
    if (!stage || typeof ResizeObserver === 'undefined') return;

    const IMG_W = 1280;
    const IMG_H = 761;
    const CHAR_X = 0.515;
    const CHAR_HEAD_TOP = 0.42;
    const CHAR_HEIGHT_FRAC = 0.51;

    const updateBgFrame = () => {
      const rect = stage.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      if (W <= 0 || H <= 0) return;

      const coverScale = Math.max(W / IMG_W, H / IMG_H);
      const isDesktop = W >= 1024;
      const isPortrait = W < H;

      const targetCharHeightRatio = isPortrait ? 0.52 : isDesktop ? 0.62 : 0.58;
      const minZoomMult = isPortrait ? 1.18 : isDesktop ? 1.28 : 1.22;
      const scaleForChar = (targetCharHeightRatio * H) / (CHAR_HEIGHT_FRAC * IMG_H);
      const scale = Math.min(
        coverScale * 1.95,
        Math.max(coverScale * minZoomMult, scaleForChar)
      );

      const renderW = IMG_W * scale;
      const renderH = IMG_H * scale;

      const targetHeadY = (isDesktop ? 0.35 : 0.34) * H;
      const rawTop = targetHeadY - CHAR_HEAD_TOP * renderH;
      const clampedTop = Math.min(0, Math.max(H - renderH, rawTop));

      const targetCenterX = (isDesktop ? 0.56 : 0.5) * W;
      const rawLeft = targetCenterX - CHAR_X * renderW;
      const clampedLeft = Math.min(0, Math.max(W - renderW, rawLeft));

      setBgImgStyle({
        width: `${Math.round(renderW)}px`,
        height: `${Math.round(renderH)}px`,
        left: `${Math.round(clampedLeft)}px`,
        top: `${Math.round(clampedTop)}px`,
      });
    };

    updateBgFrame();
    const ro = new ResizeObserver(updateBgFrame);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  // Sync external activeKey changes (e.g. when returning from ProjectsView or triggered from LetterView)
  useEffect(() => {
    if (!activeKeyProp) return;
    const nextIdx = EXPERIENCE_CAREER_MILESTONES.findIndex((item) => item.key === activeKeyProp);
    if (nextIdx >= 0 && nextIdx !== currentIndex) {
      setCurrentIndex(nextIdx);
      setWindowStart((prevStart) => {
        const visible: number[] = [];
        for (let i = 0; i < 4; i++) {
          visible.push((prevStart + i) % totalMilestones);
        }
        return visible.includes(nextIdx) ? prevStart : nextIdx;
      });
    }
  }, [activeKeyProp, currentIndex, totalMilestones]);

  // Sync external showJobCard prop
  useEffect(() => {
    if (showJobCardProp === true) {
      setModalMilestone(EXPERIENCE_CAREER_MILESTONES[currentIndex] || EXPERIENCE_CAREER_MILESTONES[0]);
    } else if (showJobCardProp === false) {
      setModalMilestone(null);
    }
  }, [showJobCardProp, currentIndex]);

  const setActiveMilestoneIndex = useCallback(
    (nextIdx: number, ensureVisible = true) => {
      const normalized = ((nextIdx % totalMilestones) + totalMilestones) % totalMilestones;
      setCurrentIndex(normalized);
      const nextItem = EXPERIENCE_CAREER_MILESTONES[normalized];
      if (nextItem) {
        onActiveKeyChange?.(nextItem.key);
      }
      if (ensureVisible) {
        setWindowStart((prevStart) => {
          const visible: number[] = [];
          for (let i = 0; i < 4; i++) {
            visible.push((prevStart + i) % totalMilestones);
          }
          return visible.includes(normalized) ? prevStart : normalized;
        });
      }
    },
    [onActiveKeyChange, totalMilestones]
  );

  const navigateCard = useCallback(
    (direction: number) => {
      SoundEngine.playTap();
      setCurrentIndex((prev) => {
        const next = (prev + direction + totalMilestones) % totalMilestones;
        const nextItem = EXPERIENCE_CAREER_MILESTONES[next];
        if (nextItem) onActiveKeyChange?.(nextItem.key);
        return next;
      });
      setWindowStart((prev) => (prev + direction + totalMilestones) % totalMilestones);
    },
    [onActiveKeyChange, totalMilestones]
  );

  const measureOriginFromElement = useCallback((el?: HTMLElement | null): ExpandOriginRect | null => {
    const mainEl = mainCardRef.current;
    if (!el || !mainEl) return null;
    const cardRect = el.getBoundingClientRect();
    const mainRect = mainEl.getBoundingClientRect();
    if (cardRect.width <= 0 || cardRect.height <= 0 || mainRect.width <= 0 || mainRect.height <= 0) {
      return null;
    }
    return {
      top: cardRect.top - mainRect.top,
      left: cardRect.left - mainRect.left,
      width: cardRect.width,
      height: cardRect.height,
    };
  }, []);

  const openMilestoneModal = useCallback(
    (item: MilestoneItem, sourceEl?: HTMLElement | null) => {
      SoundEngine.playTap();
      const idx = EXPERIENCE_CAREER_MILESTONES.findIndex((m) => m.key === item.key);
      if (idx >= 0) {
        setActiveMilestoneIndex(idx, false);
      }
      const targetEl = sourceEl ?? (idx >= 0 ? cardRefs.current[idx] : null);
      setExpandOriginRect(measureOriginFromElement(targetEl));
      setModalMilestone(item);
      onShowJobCardChange?.(true);
    },
    [measureOriginFromElement, onShowJobCardChange, setActiveMilestoneIndex]
  );

  const closeMilestoneModal = useCallback(() => {
    setModalMilestone(null);
    onShowJobCardChange?.(false);
  }, [onShowJobCardChange]);

  const handleCardClick = useCallback(
    (index: number, cardEl?: HTMLElement | null) => {
      const item = EXPERIENCE_CAREER_MILESTONES[index];
      if (!item) return;
      openMilestoneModal(item, cardEl);
    },
    [openMilestoneModal]
  );

  const handleNavigateInModal = useCallback(
    (direction: number) => {
      const next = (currentIndex + direction + totalMilestones) % totalMilestones;
      setActiveMilestoneIndex(next);
      setExpandOriginRect(measureOriginFromElement(cardRefs.current[next]));
      setModalMilestone(EXPERIENCE_CAREER_MILESTONES[next]);
    },
    [currentIndex, measureOriginFromElement, setActiveMilestoneIndex, totalMilestones]
  );

  // Keyboard navigation in overview mode (Modal handles its own keys)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (modalMilestone) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateCard(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateCard(1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalMilestone, navigateCard]);

  // Compute the 4 visible cards in the carousel
  const visibleIndices = useMemo(() => {
    const indices: number[] = [];
    for (let i = 0; i < 4; i++) {
      indices.push((windowStart + i) % totalMilestones);
    }
    return indices;
  }, [windowStart, totalMilestones]);

  const activeItem = EXPERIENCE_CAREER_MILESTONES[currentIndex] || EXPERIENCE_CAREER_MILESTONES[0];

  // Theme & UMS Material surface detection for Story Gallery and contrast scrims
  const materialFlags = useMemo(() => {
    const normalized = (currentTheme || '').toLowerCase();
    const isWalnutWood = normalized === 'walnut-wood' || normalized === 'dark-walnut-wood';
    const isDarkLeather = normalized === 'cowhide-leather';
    const isBrownLeather = normalized === 'light-cowhide-leather';
    const isDarkSurface =
      themeIsDark ||
      normalized.includes('dark') ||
      normalized === 'deep-ocean' ||
      normalized === 'dong-son-bronze' ||
      isWalnutWood ||
      isDarkLeather;
    return {
      isDarkSurface,
      isWalnutWood,
      isDarkLeather,
      isBrownLeather,
    };
  }, [currentTheme, themeIsDark]);

  // Mobile swipe support for horizontal carousel navigation
  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 1) {
      touchStartXRef.current = e.touches[0].clientX;
    }
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (touchStartXRef.current === null || e.changedTouches.length === 0) return;
      const dx = e.changedTouches[0].clientX - touchStartXRef.current;
      touchStartXRef.current = null;
      if (dx <= -48) {
        navigateCard(1);
      } else if (dx >= 48) {
        navigateCard(-1);
      }
    },
    [navigateCard]
  );

  return (
    <div
      id="experience-page-container"
      data-element-name="Trang Kinh Nghiệm Làm Việc"
      data-element-type="container"
      data-element-page="experience"
      data-element-parent="global-content-viewport"
      className="main-card relative w-full max-w-full min-w-0 h-full mx-0 flex-1 flex flex-row items-stretch justify-start p-0 gap-[15px] overflow-visible no-scrollbar font-play select-none text-left rounded-none box-border"
    >
      <div
        id="experience-cards-track"
        data-element-name="Track căn giữa Kinh Nghiệm"
        data-element-type="container"
        data-element-page="experience"
        data-element-parent="experience-page-container"
        className="page-cards-track min-w-0 max-w-full overflow-visible"
      >
        <div
          id="experience-main-card"
          ref={mainCardRef}
          data-main-card="true"
          data-shell-surface="main"
          data-floating-surface="main"
          data-card-level="1"
          data-card-type="hero"
          data-card-surface="glass"
          data-card-elevation="floating"
          data-card-interaction="static"
          data-detail-open="false"
          data-element-name="Card kinh nghiệm làm việc"
          data-element-type="card"
          data-element-page="experience"
          data-element-parent="experience-cards-track"
          className="page-main-card floating-glass-surface floating-surface--main relative mx-auto flex h-full min-h-0 max-h-full w-[var(--home-main-card-w,min(calc(100vw_-_32px),var(--main-card-target-w,1200px)))] max-w-full shrink-0 flex-col justify-start gap-0 overflow-hidden p-0 text-left font-play"
        >
          <div
            id="experience-main-scroll-viewport"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            style={{
              width: '100%',
              maxWidth: '100%',
              height: '100%',
              minHeight: '100%',
            }}
            className="main-card-scroll-viewport relative w-full max-w-full min-w-full h-full min-h-full max-h-full flex-1 flex flex-col justify-between overflow-hidden no-scrollbar box-border"
          >
            {/* Full-bleed Face-Safe Auto Zoom-In Background Layer */}
            <div
              ref={bgStageRef}
              aria-hidden="true"
              className="exp-hero-bg-stage absolute inset-0 overflow-hidden pointer-events-none z-0"
            >
              <img
                src={EXPERIENCE_HERO_BACKGROUND_URL}
                alt=""
                aria-hidden="true"
                style={bgImgStyle}
                className="exp-hero-bg-zoom-img select-none"
              />
            </div>

            {/* Full-bleed Contrast-Adaptive Theme Scrim */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none z-0 transition-opacity duration-300"
              style={{
                background: materialFlags.isDarkSurface
                  ? 'linear-gradient(180deg, rgba(10, 16, 30, 0.38) 0%, rgba(10, 16, 30, 0.20) 45%, rgba(10, 16, 30, 0.58) 100%)'
                  : 'linear-gradient(180deg, rgba(236, 245, 255, 0.18) 0%, rgba(255, 255, 255, 0.04) 45%, rgba(230, 241, 255, 0.32) 100%)',
              }}
            />

            <div className="relative z-10 w-full h-full max-w-full max-h-full min-h-0 flex-1 flex flex-col justify-between overflow-y-auto lg:overflow-hidden no-scrollbar">

            {/* OVERVIEW CAROUSEL + HERO FOOTER */}
            {/* #308 View Switcher Pill Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 pt-3 pb-2 shrink-0">
              <div className="text-[13px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                {isEn ? 'Experience Showcase' : 'Trình bày sự nghiệp'} ({EXPERIENCE_CAREER_MILESTONES.length} {isEn ? 'milestones' : 'cột mốc'})
              </div>
              <div className="u308-vs inline-flex p-0.5 rounded-full bg-slate-200/60 dark:bg-slate-800/60 border border-slate-300/40 dark:border-slate-700/40 gap-0.5">
                <button
                  type="button"
                  aria-pressed={experienceViewMode === 'grid'}
                  onClick={() => {
                    SoundEngine.playTap();
                    setExperienceViewMode('grid');
                  }}
                  className={cn(
                    'u308-v h-7 px-3 rounded-full text-[11.5px] font-bold flex items-center gap-1.5 transition-all cursor-pointer border-0',
                    experienceViewMode === 'grid' ? 'bg-[var(--color-primary)] text-white shadow-xs' : 'text-slate-600 dark:text-slate-300 bg-transparent'
                  )}
                >
                  <WebIcon name="layout-grid" className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Grid' : 'Lưới'}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={experienceViewMode === 'list'}
                  onClick={() => {
                    SoundEngine.playTap();
                    setExperienceViewMode('list');
                  }}
                  className={cn(
                    'u308-v h-7 px-3 rounded-full text-[11.5px] font-bold flex items-center gap-1.5 transition-all cursor-pointer border-0',
                    experienceViewMode === 'list' ? 'bg-[var(--color-primary)] text-white shadow-xs' : 'text-slate-600 dark:text-slate-300 bg-transparent'
                  )}
                >
                  <WebIcon name="list" className="w-3.5 h-3.5" />
                  <span>{isEn ? 'List' : 'Danh sách'}</span>
                </button>
              </div>
            </div>

            {experienceViewMode === 'grid' ? (
              <main className="relative z-20 w-full px-3 sm:px-5 lg:px-6 pt-2 sm:pt-3 pb-1 shrink-0">
                  <div className="relative flex items-center justify-center">
                    {/* Left Carousel Navigation Arrow */}
                    <button
                      type="button"
                      onClick={() => navigateCard(-1)}
                      aria-label={isEn ? 'Previous milestone card' : 'Thẻ trước'}
                      className="nav-arrow-btn hidden md:flex items-center justify-center w-9 h-9 rounded-full border shadow-md hover:scale-105 active:scale-95 transition-all shrink-0 mr-2.5 lg:mr-3 z-30 cursor-pointer"
                    >
                      <WebIcon name="chevron-left" className="w-4 h-4" />
                    </button>

                    {/* 4 Visible Experience Cards Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 lg:gap-4 w-full max-w-[1120px]">
                      {visibleIndices.map((idx: number) => {
                        const item = EXPERIENCE_CAREER_MILESTONES[idx];
                        if (!item) return null;
                        return (
                          <ExperienceMilestoneCard
                            key={item.key}
                            item={item}
                            isActive={idx === currentIndex}
                            isEn={isEn}
                            isDarkTheme={materialFlags.isDarkSurface}
                            cardRef={(el) => {
                              cardRefs.current[idx] = el;
                            }}
                            onActivateOrOpen={(cardEl) => handleCardClick(idx, cardEl)}
                          />
                        );
                      })}
                    </div>

                    {/* Right Carousel Navigation Arrow */}
                    <button
                      type="button"
                      onClick={() => navigateCard(1)}
                      aria-label={isEn ? 'Next milestone card' : 'Thẻ tiếp theo'}
                      className="nav-arrow-btn hidden md:flex items-center justify-center w-9 h-9 rounded-full border shadow-md hover:scale-105 active:scale-95 transition-all shrink-0 ml-2.5 lg:ml-3 z-30 cursor-pointer"
                    >
                      <WebIcon name="chevron-right" className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Carousel Pagination Dots (8 Milestones) & Mobile Controls */}
                  <div className="flex items-center justify-center gap-3 mt-2">
                    <button
                      type="button"
                      onClick={() => navigateCard(-1)}
                      aria-label={isEn ? 'Previous' : 'Trước'}
                      className="nav-arrow-btn flex md:hidden items-center justify-center w-8 h-8 rounded-full border shadow-sm cursor-pointer"
                    >
                      <WebIcon name="chevron-left" className="w-3.5 h-3.5" />
                    </button>

                    <div
                      role="tablist"
                      aria-label={isEn ? 'Select career milestone' : 'Chọn cột mốc sự nghiệp'}
                      className={cn(
                        'flex items-center gap-1.5 backdrop-blur-md px-3 py-1.5 rounded-full border shadow-sm',
                        materialFlags.isDarkSurface
                          ? 'bg-slate-900/65 border-white/20'
                          : 'bg-white/70 border-white/85'
                      )}
                    >
                      {EXPERIENCE_CAREER_MILESTONES.map((item: MilestoneItem, idx: number) => {
                        const isCurrent = idx === currentIndex;
                        return (
                          <button
                            key={item.key}
                            type="button"
                            role="tab"
                            aria-selected={isCurrent}
                            aria-label={`${item.subCompanies} (${item.period})`}
                            onClick={() => {
                              SoundEngine.playTap();
                              setActiveMilestoneIndex(idx);
                            }}
                            title={`${item.subCompanies} (${item.period})`}
                            style={
                              isCurrent
                                ? { backgroundColor: item.hexColor }
                                : undefined
                            }
                            className={cn(
                              'rounded-full transition-all duration-300 cursor-pointer h-2',
                              isCurrent
                                ? 'w-5'
                                : materialFlags.isDarkSurface
                                  ? 'w-2 bg-white/35 hover:bg-white/65'
                                  : 'w-2 bg-[#1b2d5b]/30 hover:bg-[#1b2d5b]/60'
                            )}
                          />
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => navigateCard(1)}
                      aria-label={isEn ? 'Next' : 'Sau'}
                      className="nav-arrow-btn flex md:hidden items-center justify-center w-8 h-8 rounded-full border shadow-sm cursor-pointer"
                    >
                      <WebIcon name="chevron-right" className="w-3.5 h-3.5" />
                    </button>
                  </div>
              </main>
            ) : (
              <main className="relative z-20 w-full px-3 sm:px-5 lg:px-6 pt-2 sm:pt-3 pb-6 flex-1 overflow-y-auto custom-scroll">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 w-full max-w-[1120px] mx-auto">
                  {EXPERIENCE_CAREER_MILESTONES.map((item, idx) => (
                    <ExperienceMilestoneCard
                      key={item.key}
                      item={item}
                      isActive={idx === currentIndex}
                      isEn={isEn}
                      isDarkTheme={materialFlags.isDarkSurface}
                      onActivateOrOpen={(cardEl) => handleCardClick(idx, cardEl)}
                    />
                  ))}
                </div>
              </main>
            )}



                {/* Bottom Hero Section: Kinh Nghiệm Làm Việc Typography & Active Milestone Quick Bar */}
                <section className="relative z-10 w-full mt-auto flex-1 pointer-events-none flex items-end">
                  <div className="relative lg:absolute lg:left-10 lg:bottom-8 z-30 px-5 sm:px-9 lg:px-0 py-4 lg:py-0 pointer-events-auto max-w-full">
                    {/* Colorful Rounded Square App Badge */}
                    <div
                      aria-hidden="true"
                      className="w-9 h-9 rounded-[10px] mb-2 shadow-md overflow-hidden relative flex items-center justify-center"
                      style={{
                        background:
                          'linear-gradient(135deg, #2563eb 0%, #6366f1 48%, #d946ef 100%)',
                      }}
                    >
                      <div
                        className="w-full h-full opacity-40"
                        style={{
                          background:
                            'linear-gradient(45deg, transparent 45%, rgba(255,255,255,0.65) 55%, transparent 65%)',
                        }}
                      />
                    </div>

                    <h1
                      className="text-[26px] sm:text-[32px] lg:text-[36px] font-bold tracking-[-0.02em] leading-[1.15]"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      Kinh Nghiệm Làm Việc
                    </h1>
                    <p
                      className="text-[13.5px] sm:text-[15.5px] font-normal mt-1 tracking-[-0.01em]"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Hành Trình Phát Triển &amp; Thành Công (2002 – 2026+)
                    </p>

                    {/* Quick Action Bar to Open Full Bento Grid Milestone Details or Jump to Projects */}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openMilestoneModal(activeItem)}
                        className="ums-surface-btn inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12.5px] font-bold shadow-md border transition-all hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
                        style={{
                          color: materialFlags.isDarkSurface ? '#93c5fd' : '#0b66ff',
                        }}
                      >
                        <span>
                          {isEn ? 'View details:' : 'Xem chi tiết:'} {activeItem.subCompanies} ({activeItem.period})
                        </span>
                        <WebIcon name="arrow-right" className="w-3.5 h-3.5 shrink-0" />
                      </button>

                      {onNavigateTab && (
                        <button
                          type="button"
                          onClick={() => onNavigateTab(7)}
                          className="ums-surface-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold border shadow-sm hover:scale-[1.02] transition-all cursor-pointer"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          <WebIcon name="folder-kanban" className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0" />
                          <span>{isEn ? 'Related Projects' : 'Dự án tiêu biểu'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </section>
            </div>
          </div>

          {/* Expanded Work Detail Card filling exact bounds of #experience-main-card */}
          <ExperienceDetailModal
            item={modalMilestone}
            originRect={expandOriginRect}
            totalCount={totalMilestones}
            currentIndex={currentIndex}
            isEn={isEn}
            isDarkTheme={materialFlags.isDarkSurface}
            onClose={closeMilestoneModal}
            onNavigateMilestone={handleNavigateInModal}
            onOpenProjectFromJob={
              onOpenProjectFromJob
                ? (projectId) => {
                    closeMilestoneModal();
                    onOpenProjectFromJob(projectId);
                  }
                : undefined
            }
          />
        </div>
      </div>
    </div>
  );
});

ExperienceView.displayName = 'ExperienceView';

export default ExperienceView;
