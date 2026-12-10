'use client';

import React, { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo, memo } from 'react';
import { useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/hooks/useTheme';
import { resolveTheme } from '@/config/ui/themeResolver';
import { WebIcon } from '@/components/ui/WebIcon';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { evaluateOverallLayoutTypography } from '@/config/typographyScale';
import { HoroscopeScrollExperience } from './horoscope/HoroscopeScrollExperience';
import {
  HOST_PROFILE,
  WORK_ZODIAC_FILTER_OPTIONS,
  WORK_ZODIAC_MATRIX,
  getZodiacEntryById,
  resolveBirthYearProfile,
  type BirthYearWorkProfile,
  type WorkZodiacEntry,
  type ZodiacFilterGroup,
  type ZodiacId,
} from './horoscope/workZodiacMatrix';

const HOROSCOPE_CARD_GAP_PX = 10;
const HOROSCOPE_SLIDES = [
  { idx: 0, label: 'Tử vi 1' },
  { idx: 1, label: 'Tử vi 2' },
] as const;

function getZodiacTierStyles(entry: WorkZodiacEntry): {
  cardBorder: string;
  cardSelectedRing: string;
  badgeBg: string;
  accentText: string;
  accentBgSoft: string;
  accentBorderSoft: string;
} {
  if (entry.id === 'suu') {
    return {
      cardBorder: 'border-purple-500/35 hover:border-purple-500/75',
      cardSelectedRing: 'border-2 border-purple-500 ring-2 ring-purple-500/25',
      badgeBg: 'bg-purple-600 text-white',
      accentText: 'text-purple-600 dark:text-purple-300',
      accentBgSoft: 'bg-purple-500/10',
      accentBorderSoft: 'border-purple-500/40',
    };
  }

  if (entry.tier === 'high') {
    return {
      cardBorder: 'border-emerald-500/35 hover:border-emerald-500/75',
      cardSelectedRing: 'border-2 border-emerald-500 ring-2 ring-emerald-500/25',
      badgeBg: 'bg-emerald-600 text-white',
      accentText: 'text-emerald-600 dark:text-emerald-300',
      accentBgSoft: 'bg-emerald-500/10',
      accentBorderSoft: 'border-emerald-500/40',
    };
  }

  if (entry.tier === 'medium') {
    return {
      cardBorder: 'border-sky-500/35 hover:border-sky-500/75',
      cardSelectedRing: 'border-2 border-sky-500 ring-2 ring-sky-500/25',
      badgeBg: 'bg-sky-600 text-white',
      accentText: 'text-sky-600 dark:text-sky-300',
      accentBgSoft: 'bg-sky-500/10',
      accentBorderSoft: 'border-sky-500/40',
    };
  }

  return {
    cardBorder: 'border-amber-500/35 hover:border-amber-500/75',
    cardSelectedRing: 'border-2 border-amber-500 ring-2 ring-amber-500/25',
    badgeBg: 'bg-amber-600 text-white',
    accentText: 'text-amber-600 dark:text-amber-300',
    accentBgSoft: 'bg-amber-500/10',
    accentBorderSoft: 'border-amber-500/40',
  };
}

export interface HoroscopeViewProps {
  currentTheme?: string;
}

const HoroscopeViewComponent: React.FC<HoroscopeViewProps> = ({
  currentTheme = 'liquid-glass',
} = {}) => {
  const { isDark: themeIsDark, cardStyle } = useTheme();
  const shouldReduceMotion = useReducedMotion();
  const resolvedTheme = useMemo(
    () => resolveTheme(cardStyle || currentTheme || 'liquid-glass'),
    [cardStyle, currentTheme]
  );
  const isDark = themeIsDark || resolvedTheme.isDark;

  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [isTrackSliding, setIsTrackSliding] = useState<boolean>(false);
  const [carouselMetrics, setCarouselMetrics] = useState<{
    containerWidth: number;
    cardWidth: number;
    alignLeftOffset: number;
  }>(() => {
    const vw =
      typeof window !== 'undefined'
        ? document.documentElement.clientWidth || window.innerWidth || 1280
        : 1280;
    const fallbackCardW =
      vw < 768
        ? vw
        : Math.min(1200, Math.max(260, vw - 116));
    const resolvedCardW = Math.min(vw, fallbackCardW);
    return {
      containerWidth: vw,
      cardWidth: resolvedCardW,
      alignLeftOffset: vw < 768 ? 0 : Math.max(0, Math.round((vw - resolvedCardW) / 2)),
    };
  });

  const activeCardIndexRef = useRef<number>(0);
  const horoscopeContainerRef = useRef<HTMLDivElement>(null);
  const rafLayoutRef = useRef<number | null>(null);
  const slideTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [selectedZodiacId, setSelectedZodiacId] = useState<ZodiacId>('than');
  const [activeFilter, setActiveFilter] = useState<ZodiacFilterGroup>('all');
  const [birthYearInput, setBirthYearInput] = useState<string>('');
  const [lookedUpProfile, setLookedUpProfile] = useState<BirthYearWorkProfile | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const filteredZodiacs = useMemo(() => {
    if (activeFilter === 'all') return WORK_ZODIAC_MATRIX;
    return WORK_ZODIAC_MATRIX.filter((item) => item.filterGroup === activeFilter);
  }, [activeFilter]);

  const selectedZodiac = useMemo(
    () => getZodiacEntryById(selectedZodiacId),
    [selectedZodiacId]
  );

  const activeTierStyles = useMemo(
    () => getZodiacTierStyles(selectedZodiac),
    [selectedZodiac]
  );

  const isMatchedLookup =
    lookedUpProfile !== null && lookedUpProfile.zodiac.id === selectedZodiac.id;
  const displayedScore = isMatchedLookup ? lookedUpProfile.adjustedScore : selectedZodiac.score;

  const handleSelectZodiac = useCallback((id: ZodiacId) => {
    SoundEngine.playTap();
    setSelectedZodiacId(id);
    setLookupError(null);
  }, []);

  const handleSelectFilter = useCallback(
    (group: ZodiacFilterGroup) => {
      SoundEngine.playTap();
      setActiveFilter(group);
      const nextList =
        group === 'all'
          ? WORK_ZODIAC_MATRIX
          : WORK_ZODIAC_MATRIX.filter((item) => item.filterGroup === group);
      if (nextList.length > 0 && !nextList.some((item) => item.id === selectedZodiacId)) {
        setSelectedZodiacId(nextList[0].id);
      }
    },
    [selectedZodiacId]
  );

  const handleBirthYearLookup = useCallback(
    (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      SoundEngine.playTap();
      const cleaned = birthYearInput.trim();
      if (!cleaned) {
        setLookedUpProfile(null);
        setLookupError('Vui lòng nhập năm sinh 4 chữ số (vd: 1992, 1988).');
        return;
      }
      const parsedYear = Number.parseInt(cleaned, 10);
      const profile = Number.isFinite(parsedYear) ? resolveBirthYearProfile(parsedYear) : null;
      if (!profile) {
        setLookedUpProfile(null);
        setLookupError('Năm sinh hợp lệ trong khoảng 1920 – 2050.');
        return;
      }
      setLookupError(null);
      setLookedUpProfile(profile);
      setActiveFilter('all');
      setSelectedZodiacId(profile.zodiac.id);
    },
    [birthYearInput]
  );

  const handleClearLookup = useCallback(() => {
    SoundEngine.playTap();
    setBirthYearInput('');
    setLookedUpProfile(null);
    setLookupError(null);
  }, []);

  useEffect(() => {
    activeCardIndexRef.current = activeCardIndex;
  }, [activeCardIndex]);

  useEffect(() => {
    return () => {
      if (rafLayoutRef.current) window.cancelAnimationFrame(rafLayoutRef.current);
      if (slideTimerRef.current) window.clearTimeout(slideTimerRef.current);
    };
  }, []);

  useLayoutEffect(() => {
    const container = horoscopeContainerRef.current;
    if (!container) return;

    const measureCarousel = () => {
      const docW = document.documentElement.clientWidth || window.innerWidth || 1200;
      const containerW = Math.max(260, Math.round(container.clientWidth || docW));
      const rawTargetW = getComputedStyle(document.documentElement)
        .getPropertyValue('--main-card-target-w')
        .trim();
      const parsedTargetW = Number.parseFloat(rawTargetW);
      const targetMaxW = Number.isFinite(parsedTargetW) && parsedTargetW > 300 ? parsedTargetW : 1200;
      const fallbackW =
        docW < 768
          ? containerW
          : Math.min(targetMaxW, Math.max(260, containerW - 116));

      const headerEl = document.getElementById('app-header');
      const footerEl = document.getElementById('app-footer');
      const headerWidth = headerEl ? Math.round(headerEl.getBoundingClientRect().width) : 0;
      const footerWidth = footerEl ? Math.round(footerEl.getBoundingClientRect().width) : 0;
      const anchorWidth =
        docW < 768 ? 0 : headerWidth > 240 ? headerWidth : footerWidth > 240 ? footerWidth : 0;
      const resolvedCardW =
        docW < 768
          ? containerW
          : Math.max(240, Math.min(containerW, anchorWidth > 240 ? anchorWidth : fallbackW));
      const alignLeftOffset = docW < 768 ? 0 : Math.max(0, Math.round((containerW - resolvedCardW) / 2));

      setCarouselMetrics((prev) =>
        prev.containerWidth === containerW &&
        prev.cardWidth === resolvedCardW &&
        prev.alignLeftOffset === alignLeftOffset
          ? prev
          : { containerWidth: containerW, cardWidth: resolvedCardW, alignLeftOffset }
      );
    };

    let rafId: number | null = null;
    const scheduleMeasure = () => {
      measureCarousel();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(measureCarousel);
    };

    measureCarousel();
    rafId = window.requestAnimationFrame(measureCarousel);
    const settleTimer = window.setTimeout(measureCarousel, 260);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(scheduleMeasure);
      ro.observe(container);
      const viewportEl = document.getElementById('global-content-viewport');
      const headerEl = document.getElementById('app-header');
      const footerEl = document.getElementById('app-footer');
      if (viewportEl) ro.observe(viewportEl);
      if (headerEl) ro.observe(headerEl);
      if (footerEl) ro.observe(footerEl);
    }
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, []);

  const rightPeekSpacePx = Math.max(
    0,
    carouselMetrics.containerWidth - (carouselMetrics.alignLeftOffset + carouselMetrics.cardWidth)
  );
  const canShowSidePeek =
    carouselMetrics.alignLeftOffset - HOROSCOPE_CARD_GAP_PX >= 24 &&
    rightPeekSpacePx - HOROSCOPE_CARD_GAP_PX >= 24;

  const horoscopeMainCardStyle: React.CSSProperties = useMemo(
    () => ({
      width: 'var(--about-card-w)',
      minWidth: 'var(--about-card-w)',
      maxWidth: 'var(--about-card-w)',
      flex: '0 0 var(--about-card-w)',
      height: '100%',
      minHeight: '0px',
      maxHeight: '100%',
      margin: '0px',
      borderRadius: 'var(--radius-global, var(--radius-main, 14px))',
      boxSizing: 'border-box',
    }),
    []
  );

  const scrollToHoroscopeCard = useCallback((targetIdx: number) => {
    const count = HOROSCOPE_SLIDES.length;
    const clamped = Math.max(0, Math.min(count - 1, targetIdx));
    if (clamped !== activeCardIndexRef.current) {
      setIsTrackSliding(true);
      if (slideTimerRef.current) window.clearTimeout(slideTimerRef.current);
      slideTimerRef.current = window.setTimeout(() => {
        setIsTrackSliding(false);
      }, 420);
    }
    activeCardIndexRef.current = clamped;
    setActiveCardIndex(clamped);

    if (rafLayoutRef.current) window.cancelAnimationFrame(rafLayoutRef.current);
    rafLayoutRef.current = window.requestAnimationFrame(() => {
      evaluateOverallLayoutTypography(document.getElementById('global-content-viewport'));
    });
  }, []);

  const handlePrevHoroscopeCard = useCallback(() => {
    if (activeCardIndexRef.current <= 0) return;
    SoundEngine.playTap();
    scrollToHoroscopeCard(activeCardIndexRef.current - 1);
  }, [scrollToHoroscopeCard]);

  const handleNextHoroscopeCard = useCallback(() => {
    if (activeCardIndexRef.current >= HOROSCOPE_SLIDES.length - 1) return;
    SoundEngine.playTap();
    scrollToHoroscopeCard(activeCardIndexRef.current + 1);
  }, [scrollToHoroscopeCard]);

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      if (!start) return;
      const touch = e.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        if (dx < 0 && activeCardIndexRef.current < HOROSCOPE_SLIDES.length - 1) {
          SoundEngine.playTap();
          scrollToHoroscopeCard(activeCardIndexRef.current + 1);
        } else if (dx > 0 && activeCardIndexRef.current > 0) {
          SoundEngine.playTap();
          scrollToHoroscopeCard(activeCardIndexRef.current - 1);
        }
      }
    },
    [scrollToHoroscopeCard]
  );

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('app:slide-changed', {
        detail: { tabIndex: 10, slide: activeCardIndex },
      })
    );
  }, [activeCardIndex]);

  useEffect(() => {
    const handleExternalSlide = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail && (detail.tabIndex === undefined || detail.tabIndex === 10) && typeof detail.slide === 'number') {
        const target = Math.max(0, Math.min(HOROSCOPE_SLIDES.length - 1, detail.slide));
        scrollToHoroscopeCard(target);
      }
    };
    window.addEventListener('app:set-slide', handleExternalSlide);
    return () => window.removeEventListener('app:set-slide', handleExternalSlide);
  }, [scrollToHoroscopeCard]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevHoroscopeCard();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextHoroscopeCard();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handlePrevHoroscopeCard, handleNextHoroscopeCard]);

  return (
    <div
      id="horoscope-page-shell"
      data-element-name="Khung ngoài Trang Tử vi"
      data-element-type="container"
      data-element-page="horoscope"
      className="relative w-full max-w-full min-w-0 h-full flex-1 flex flex-col items-center justify-start min-h-0 overflow-hidden bg-transparent"
    >
      <div
        ref={horoscopeContainerRef}
        id="horoscope-page-container"
        data-element-name="Trang Tử Vi"
        data-element-type="container"
        data-element-page="horoscope"
        data-element-parent="global-content-viewport"
        data-theme-mode={isDark ? 'dark' : 'light'}
        data-no-wheel-horizontal="true"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={(e) => {
          const target = e.target as HTMLElement | null;
          if (target?.closest('[data-active-slide="true"]')) {
            return;
          }
          const rect = e.currentTarget.getBoundingClientRect();
          const clickX = e.clientX - rect.left;
          const containerW = rect.width;
          if (activeCardIndex === 0 && clickX > containerW * 0.55) {
            SoundEngine.playTap();
            scrollToHoroscopeCard(1);
          } else if (activeCardIndex === 1 && clickX < containerW * 0.45) {
            SoundEngine.playTap();
            scrollToHoroscopeCard(0);
          }
        }}
        className="main-card relative w-full max-w-full min-w-0 h-full mx-0 flex-1 flex flex-row items-stretch justify-center p-0 font-play text-left text-[var(--text-primary)] rounded-none overflow-x-clip overflow-y-visible no-scrollbar box-border"
      >
        {/* Vùng bấm trực tiếp vào phần nhỏ hiện ra bên phải để xem Thẻ tử vi 2 */}
        {activeCardIndex === 0 && (
          <button
            type="button"
            id="horoscope-peek-right-target"
            aria-label="Nhấn để xem Thẻ chính Tử vi 2"
            title="Nhấn để xem Thẻ chính Tử vi 2"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              SoundEngine.playTap();
              scrollToHoroscopeCard(1);
            }}
            className="absolute top-0 bottom-0 right-0 z-40 cursor-pointer bg-transparent border-0 outline-none"
            style={{ width: 'max(48px, calc((100% - var(--about-card-w)) / 2 + 50px))' }}
          />
        )}

        {/* Vùng bấm trực tiếp vào phần nhỏ bên trái để quay lại Thẻ tử vi 1 */}
        {activeCardIndex === 1 && (
          <button
            type="button"
            id="horoscope-peek-left-target"
            aria-label="Nhấn để quay lại Thẻ chính Tử vi 1"
            title="Nhấn để quay lại Thẻ chính Tử vi 1"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              SoundEngine.playTap();
              scrollToHoroscopeCard(0);
            }}
            className="absolute top-0 bottom-0 left-0 z-40 cursor-pointer bg-transparent border-0 outline-none"
            style={{ width: 'max(48px, calc((100% - var(--about-card-w)) / 2 + 50px))' }}
          />
        )}
      >
        <div
          id="horoscope-cards-track"
          data-element-name="Track Tử vi Hàng Ngang"
          data-element-type="container"
          data-element-page="horoscope"
          data-element-parent="horoscope-page-container"
          style={
            {
              display: 'flex',
              flexDirection: 'row',
              flexWrap: 'nowrap',
              alignItems: 'stretch',
              justifyContent: 'flex-start',
              gap: `${HOROSCOPE_CARD_GAP_PX}px`,
              width: 'var(--about-card-w)',
              minWidth: 'var(--about-card-w)',
              maxWidth: 'var(--about-card-w)',
              flex: '0 0 auto',
              marginLeft: 'auto',
              marginRight: 'auto',
              overflow: 'visible',
              height: '100%',
              transform:
                activeCardIndex === 0
                  ? 'translate3d(0px, 0, 0)'
                  : `translate3d(calc(-1 * (var(--about-card-w) + ${HOROSCOPE_CARD_GAP_PX}px)), 0, 0)`,
              transition:
                !shouldReduceMotion && isTrackSliding
                  ? 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)'
                  : 'none',
              willChange: isTrackSliding ? 'transform' : 'auto',
              boxSizing: 'border-box',
            } as React.CSSProperties
          }
          className="page-cards-track flex flex-row flex-nowrap items-stretch gap-[10px] mx-auto h-full overflow-visible box-border"
        >
          {/* ===================================================================== */}
          {/* THẺ CHÍNH TỬ VI 1 (#horoscope-card-1)                                */}
          {/* ===================================================================== */}
          <div
            id="horoscope-card-1"
            data-main-card="true"
            data-shell-surface="main"
            data-floating-surface="main"
            data-card-level="1"
            data-card-type="hero"
            data-card-surface="glass"
            data-card-elevation="floating"
            data-card-interaction="static"
            data-active-slide={activeCardIndex === 0 ? 'true' : 'false'}
            data-element-name="Thẻ chính Tử vi 1"
            data-element-type="card"
            data-element-page="horoscope"
            data-element-parent="horoscope-cards-track"
            onClickCapture={(e) => {
              if (activeCardIndex !== 0) {
                e.preventDefault();
                e.stopPropagation();
                SoundEngine.playTap();
                scrollToHoroscopeCard(0);
              }
            }}
            title={activeCardIndex !== 0 ? 'Nhấn để quay lại Thẻ chính Tử vi 1' : undefined}
            style={horoscopeMainCardStyle}
            className={cn(
              'floating-glass-surface floating-surface--main bento-app-root relative z-10 shrink-0 flex flex-col justify-start overflow-x-hidden overflow-y-auto md:overflow-hidden no-scrollbar font-play text-left text-[var(--text-primary)] antialiased selection:bg-purple-500 selection:text-white transition-opacity duration-200',
              activeCardIndex === 0 ? 'opacity-100' : 'cursor-pointer opacity-70 hover:opacity-95'
            )}
          >
            {activeCardIndex === 1 && (
              <div
                role="button"
                tabIndex={0}
                aria-label="Nhấn để quay lại Thẻ chính Tử vi 1"
                title="Nhấn để quay lại Thẻ chính Tử vi 1"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  SoundEngine.playTap();
                  scrollToHoroscopeCard(0);
                }}
                className="absolute inset-0 z-50 cursor-pointer bg-transparent"
              />
            )}
            <div
              id="horoscope-card-1-scroll-viewport"
              className={cn(
                'main-card-scroll-viewport w-full max-w-full min-w-0 h-full flex-1 min-h-0 overflow-hidden no-scrollbar box-border p-0 flex flex-col',
                activeCardIndex !== 0 && 'pointer-events-none select-none'
              )}
            >
              <HoroscopeScrollExperience
                isDark={isDark}
                isActiveSlide={activeCardIndex === 0}
              />
            </div>
          </div>

          {/* ===================================================================== */}
          {/* THẺ CHÍNH TỬ VI 2 (#horoscope-card-2)                                */}
          {/* ===================================================================== */}
          <div
            id="horoscope-card-2"
            data-main-card="true"
            data-shell-surface="main"
            data-floating-surface="main"
            data-card-level="1"
            data-card-type="hero"
            data-card-surface="glass"
            data-card-elevation="floating"
            data-card-interaction="static"
            data-active-slide={activeCardIndex === 1 ? 'true' : 'false'}
            data-element-name="Thẻ chính Tử vi 2"
            data-element-type="card"
            data-element-page="horoscope"
            data-element-parent="horoscope-cards-track"
            onClickCapture={(e) => {
              if (activeCardIndex !== 1) {
                e.preventDefault();
                e.stopPropagation();
                SoundEngine.playTap();
                scrollToHoroscopeCard(1);
              }
            }}
            title={activeCardIndex !== 1 ? 'Nhấn để chuyển sang Thẻ chính Tử vi 2' : undefined}
            style={horoscopeMainCardStyle}
            className={cn(
              'floating-glass-surface floating-surface--main bento-app-root relative z-10 shrink-0 flex flex-col justify-start overflow-x-hidden overflow-y-auto md:overflow-hidden no-scrollbar font-play text-left text-[var(--text-primary)] antialiased selection:bg-purple-500 selection:text-white transition-opacity duration-200',
              activeCardIndex === 1 ? 'opacity-100' : 'cursor-pointer opacity-70 hover:opacity-95'
            )}
          >
            {activeCardIndex === 0 && (
              <div
                role="button"
                tabIndex={0}
                aria-label="Nhấn để chuyển sang Thẻ chính Tử vi 2"
                title="Nhấn để chuyển sang Thẻ chính Tử vi 2"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  SoundEngine.playTap();
                  scrollToHoroscopeCard(1);
                }}
                className="absolute inset-0 z-50 cursor-pointer bg-transparent"
              />
            )}
            <div
              id="horoscope-card-2-scroll-viewport"
              className={cn(
                'main-card-scroll-viewport w-full max-w-full min-w-0 h-full flex-1 min-h-0 overflow-y-auto overflow-x-hidden no-scrollbar box-border p-3 sm:p-4 lg:p-5',
                activeCardIndex !== 1 && 'pointer-events-none select-none'
              )}
            >
              <section
                id="work-zodiac-matrix-section"
                aria-label="Ma Trận Con Giáp - Tính tuổi hợp khi làm việc"
                className="w-full flex flex-col gap-3 sm:gap-3.5"
              >
                {/* Header bar matching reference layout */}
                <header className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subcard)]">
                  <div className="flex items-center gap-2 min-w-0">
                    <WebIcon
                      name="users"
                      className="w-5 h-5 text-[var(--color-primary)] shrink-0"
                    />
                    <h2 className="m-0 text-base sm:text-lg font-bold tracking-tight text-[var(--color-primary)] leading-tight">
                      4. Ma Trận Con Giáp
                    </h2>
                    <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[var(--surface-tertiary-bg,var(--bg-subcard))] border border-[var(--border-subcard)] text-[var(--text-muted)]">
                      Đối chiếu {HOST_PROFILE.canChi} {HOST_PROFILE.birthYear} ({HOST_PROFILE.napAm})
                    </span>
                  </div>

                  <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold bg-[var(--surface-tertiary-bg,var(--bg-subcard))] border border-[var(--border-subcard)] text-[var(--text-secondary)] whitespace-nowrap">
                    Ma trận 12 Con Giáp
                  </span>
                </header>

                {/* Two-column Work Zodiac Matrix & Compatibility Detail */}
                <div className="grid grid-cols-1 lg:grid-cols-[1.08fr_1fr] gap-3 sm:gap-3.5 items-stretch">
                  {/* LEFT PANEL: Birth-year Lookup + Filter Pills + 4x3 Zodiac Matrix */}
                  <div
                    data-section-card="true"
                    data-card-level="2"
                    className="bento-card rounded-[var(--radius-global,14px)] p-3 sm:p-3.5 bg-[var(--surface-secondary-bg,var(--bg-card))] border border-[var(--border-card)] shadow-[var(--shadow-card)] flex flex-col gap-2.5 sm:gap-3 min-w-0"
                  >
                    {/* Birth-year search form */}
                    <form
                      onSubmit={handleBirthYearLookup}
                      className="flex flex-row items-center gap-2 w-full"
                    >
                      <div className="relative flex-1 min-w-0">
                        <WebIcon
                          name="search"
                          className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        />
                        <input
                          id="horoscope-birth-year-input"
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          value={birthYearInput}
                          onChange={(e) => {
                            const digitsOnly = e.target.value.replace(/[^\d]/g, '').slice(0, 4);
                            setBirthYearInput(digitsOnly);
                            if (lookupError) setLookupError(null);
                          }}
                          placeholder="Nhập năm sinh tra cứu (vd: 1992, 1988, 1976)..."
                          aria-label="Nhập năm sinh tra cứu hợp tuổi làm việc"
                          className="w-full h-9 sm:h-10 pl-9 pr-8 rounded-full text-xs sm:text-sm bg-[var(--bg-input)] border border-[var(--border-input,var(--border-subcard))] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)] transition-colors"
                        />
                        {birthYearInput && (
                          <button
                            type="button"
                            onClick={handleClearLookup}
                            aria-label="Xóa năm sinh"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            <WebIcon name="x" className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <button
                        type="submit"
                        id="horoscope-lookup-submit-btn"
                        className="h-9 sm:h-10 px-4 rounded-full text-xs sm:text-sm font-semibold bg-[var(--bg-button-primary,var(--color-primary))] text-[var(--text-button-primary,#ffffff)] whitespace-nowrap shrink-0 cursor-pointer shadow-sm transition-opacity hover:opacity-90 active:scale-[0.98]"
                      >
                        Tra cứu
                      </button>
                    </form>

                    {lookupError && (
                      <p
                        role="alert"
                        className="m-0 px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-500/10 border border-amber-500/35 text-amber-700 dark:text-amber-300"
                      >
                        {lookupError}
                      </p>
                    )}

                    {/* Filter pills row */}
                    <div
                      role="tablist"
                      aria-label="Lọc nhóm tương hợp con giáp"
                      className="flex flex-wrap items-center gap-1.5"
                    >
                      {WORK_ZODIAC_FILTER_OPTIONS.map((opt) => {
                        const isActive = activeFilter === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => handleSelectFilter(opt.id)}
                            className={cn(
                              'px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold whitespace-nowrap cursor-pointer transition-all',
                              isActive
                                ? 'bg-[var(--bg-button-primary,var(--color-primary))] text-[var(--text-button-primary,#ffffff)] shadow-sm border border-transparent'
                                : 'bg-[var(--surface-tertiary-bg,var(--bg-subcard))] text-[var(--text-secondary)] border border-[var(--border-subcard)] hover:border-[var(--color-primary)] hover:text-[var(--text-primary)]'
                            )}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* 4x3 Zodiac Matrix Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 flex-1 content-start">
                      {filteredZodiacs.map((entry) => {
                        const isSelected = entry.id === selectedZodiac.id;
                        const tierStyles = getZodiacTierStyles(entry);
                        const cardScore =
                          lookedUpProfile && lookedUpProfile.zodiac.id === entry.id
                            ? lookedUpProfile.adjustedScore
                            : entry.score;
                        return (
                          <button
                            key={entry.id}
                            type="button"
                            data-subcard="true"
                            data-zodiac-id={entry.id}
                            aria-pressed={isSelected}
                            onClick={() => handleSelectZodiac(entry.id)}
                            className={cn(
                              'group relative flex flex-col items-center justify-center text-center gap-1 rounded-xl p-2 sm:p-2.5 min-h-[86px] bg-[var(--surface-tertiary-bg,var(--bg-subcard))] cursor-pointer transition-all duration-150',
                              isSelected ? tierStyles.cardSelectedRing : cn('border', tierStyles.cardBorder)
                            )}
                          >
                            <span aria-hidden="true" className="text-lg sm:text-xl leading-none">
                              {entry.emoji}
                            </span>
                            <span className="text-[11px] sm:text-xs font-bold text-[var(--text-primary)] leading-tight">
                              {entry.displayName}
                            </span>
                            <span className="text-[10px] sm:text-[11px] text-[var(--text-muted)] leading-none">
                              ({entry.chi})
                            </span>
                            <span
                              className={cn(
                                'mt-0.5 inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold tabular-nums leading-tight',
                                tierStyles.badgeBg
                              )}
                            >
                              {cardScore}%
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* RIGHT PANEL: Detailed Work Compatibility Analysis */}
                  <div
                    data-section-card="true"
                    data-card-level="2"
                    className={cn(
                      'bento-card rounded-[var(--radius-global,14px)] p-3 sm:p-4 bg-[var(--surface-secondary-bg,var(--bg-card))] border shadow-[var(--shadow-card)] flex flex-col justify-between gap-2.5 sm:gap-3 min-w-0',
                      activeTierStyles.accentBorderSoft
                    )}
                  >
                    {/* Selected Zodiac Summary Header */}
                    <div className="flex flex-col gap-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <span
                            aria-hidden="true"
                            className="text-3xl sm:text-4xl leading-none shrink-0 pt-0.5"
                          >
                            {selectedZodiac.emoji}
                          </span>
                          <div className="min-w-0 flex-1">
                            <h3 className="m-0 text-sm sm:text-base font-bold text-[var(--text-primary)] leading-snug">
                              {selectedZodiac.displayName} ({selectedZodiac.chi}) •{' '}
                              {selectedZodiac.headlineTag}
                            </h3>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0 max-w-full">
                          <span
                            className={cn(
                              'inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold max-w-full text-center',
                              activeTierStyles.badgeBg
                            )}
                          >
                            {selectedZodiac.relationBadge}
                          </span>
                        </div>
                      </div>

                      {/* Birth year summary pills (never overflows) */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-medium bg-[var(--surface-tertiary-bg,var(--bg-subcard))] border border-[var(--border-subcard)] text-[var(--text-secondary)]">
                          <WebIcon
                            name="calendar"
                            className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0"
                          />
                          <span>Năm sinh tiêu biểu: {selectedZodiac.sampleYears}</span>
                        </span>

                        <span
                          className={cn(
                            'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border',
                            activeTierStyles.accentBgSoft,
                            activeTierStyles.accentBorderSoft,
                            activeTierStyles.accentText
                          )}
                        >
                          <WebIcon
                            name={selectedZodiac.tier === 'caution' ? 'alert-triangle' : 'check-circle-2'}
                            className="w-3.5 h-3.5 shrink-0"
                          />
                          <span>
                            {isMatchedLookup
                              ? `${lookedUpProfile.year} (${lookedUpProfile.canChi} · ${lookedUpProfile.napAm})`
                              : selectedZodiac.verdictLabel}
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* Two Info Subcards: Environment & Compatible Desk Direction */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div
                        data-subcard="true"
                        className="rounded-xl p-2.5 sm:p-3 bg-[var(--surface-tertiary-bg,var(--bg-subcard))] border border-[var(--border-subcard)] flex flex-col gap-1"
                      >
                        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-[var(--text-muted)]">
                          <WebIcon
                            name="building-2"
                            className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0"
                          />
                          <span>Môi trường hợp nhất:</span>
                        </div>
                        <p className="m-0 text-xs sm:text-[13px] font-semibold text-[var(--text-primary)] leading-relaxed">
                          {selectedZodiac.workEnvironment}
                        </p>
                      </div>

                      <div
                        data-subcard="true"
                        className="rounded-xl p-2.5 sm:p-3 bg-[var(--surface-tertiary-bg,var(--bg-subcard))] border border-[var(--border-subcard)] flex flex-col gap-1"
                      >
                        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-[var(--text-muted)]">
                          <WebIcon
                            name="compass"
                            className="w-3.5 h-3.5 text-amber-500 shrink-0"
                          />
                          <span>Hướng bàn tương thích:</span>
                        </div>
                        <p className="m-0 text-xs sm:text-[13px] font-semibold text-[var(--text-primary)] leading-relaxed">
                          {selectedZodiac.deskDirection}
                        </p>
                      </div>
                    </div>

                    {/* Evaluation & Collaboration Advice Subcard */}
                    <div
                      data-subcard="true"
                      className={cn(
                        'rounded-xl p-2.5 sm:p-3.5 border flex flex-col gap-1.5',
                        activeTierStyles.accentBgSoft,
                        activeTierStyles.accentBorderSoft
                      )}
                    >
                      <div
                        className={cn(
                          'flex items-center gap-1.5 text-xs sm:text-[13px] font-bold',
                          activeTierStyles.accentText
                        )}
                      >
                        <WebIcon name="lightbulb" className="w-4 h-4 shrink-0" />
                        <span>Đánh giá tương hợp &amp; Lời khuyên phối hợp:</span>
                      </div>
                      <p className="m-0 text-xs sm:text-[13px] text-[var(--text-primary)] leading-relaxed">
                        {selectedZodiac.advice}
                      </p>

                      {isMatchedLookup && (
                        <div className="pt-1.5 mt-0.5 border-t border-[var(--border-subcard)] flex flex-col gap-1 text-[11px] sm:text-xs">
                          <div className="font-bold text-[var(--text-primary)]">
                            {lookedUpProfile.workFitSummary}
                          </div>
                          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[var(--text-secondary)]">
                            <span>• Nạp Âm: {lookedUpProfile.elementVerdict}</span>
                            <span>• Thiên Can: {lookedUpProfile.canVerdict}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Bottom Compatibility Forecast Banner */}
                    <div
                      data-subcard="true"
                      className={cn(
                        'rounded-xl p-2.5 sm:px-3.5 sm:py-3 border bg-[var(--surface-tertiary-bg,var(--bg-subcard))] flex items-center justify-between gap-3',
                        activeTierStyles.accentBorderSoft
                      )}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={cn(
                            'w-8 h-8 rounded-full flex items-center justify-center shrink-0',
                            activeTierStyles.badgeBg
                          )}
                        >
                          <WebIcon name="sparkles" className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-[13px] font-bold text-[var(--text-primary)] leading-snug">
                            Dự báo tương hợp &amp; Cơ hội hợp tác thành công
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)] leading-tight">
                            {selectedZodiac.verdictLabel} khi đồng hành cùng {HOST_PROFILE.canChi}{' '}
                            {HOST_PROFILE.birthYear}
                          </div>
                        </div>
                      </div>

                      <div
                        className={cn(
                          'shrink-0 px-3 py-1 rounded-xl border bg-[var(--bg-input)] font-bold text-lg sm:text-xl tabular-nums',
                          activeTierStyles.accentBorderSoft,
                          activeTierStyles.accentText
                        )}
                      >
                        {displayedScore}%
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>

      {/* NÚT TRÒN ĐIỀU HƯỚNG TRÁI / PHẢI */}
      {!canShowSidePeek && (
        <div
          aria-label="Điều hướng thẻ ngang Tử vi"
          className="pointer-events-none absolute inset-0 z-30"
          style={{ position: 'absolute', inset: 0 }}
        >
          {activeCardIndex > 0 && (
            <button
              type="button"
              id="horoscope-nav-left-btn"
              onClick={handlePrevHoroscopeCard}
              aria-label="Thẻ trước"
              title={`Thẻ trước (${activeCardIndex}/${HOROSCOPE_SLIDES.length})`}
              className="pointer-events-auto absolute top-1/2 -translate-y-1/2 left-2 w-10 h-10 rounded-full bg-[var(--bg-nav-arrow,var(--bg-card))] text-[var(--text-nav-arrow,var(--text-primary))] border border-[var(--border-nav-arrow,var(--border-subcard))] shadow-[var(--shadow-nav-arrow,0_6px_20px_rgba(15,23,42,0.22))] backdrop-blur-md flex items-center justify-center cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
            >
              <WebIcon name="chevron-left" className="w-5 h-5" />
            </button>
          )}
          {activeCardIndex < HOROSCOPE_SLIDES.length - 1 && (
            <button
              type="button"
              id="horoscope-nav-right-btn"
              onClick={handleNextHoroscopeCard}
              aria-label="Thẻ tiếp theo"
              title={`Thẻ tiếp theo (${activeCardIndex + 2}/${HOROSCOPE_SLIDES.length})`}
              className="pointer-events-auto absolute top-1/2 -translate-y-1/2 right-2 w-10 h-10 rounded-full bg-[var(--bg-nav-arrow,var(--bg-card))] text-[var(--text-nav-arrow,var(--text-primary))] border border-[var(--border-nav-arrow,var(--border-subcard))] shadow-[var(--shadow-nav-arrow,0_6px_20px_rgba(15,23,42,0.22))] backdrop-blur-md flex items-center justify-center cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
            >
              <WebIcon name="chevron-right" className="w-5 h-5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export const HoroscopeView = memo(HoroscopeViewComponent);
export default HoroscopeView;
