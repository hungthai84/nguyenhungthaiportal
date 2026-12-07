'use client';

import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { createAnimatedIcon } from '@/components/ui/MotionIcons';
import { WebIcon } from '@/components/ui/WebIcon';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { cn } from '@/lib/utils';
import { resolveCompanyLogo } from '@/utils/companyBrandAssets';
import { BlurUpImage } from '@/components/ui/BlurUpImage';

const Briefcase = createAnimatedIcon('briefcase');

export interface RoadmapCardItem {
  key: string;
  yearBadge: string;
  period?: string;
  tenure?: string;
  companyLine1: string;
  companyLine2: string;
  shortName: string;
  roleSummary: string;
  roleTitle?: string;
  headcountLabel: string;
  description: string;
  logo: string;
  bannerUrl?: string;
  logos?: Array<{ src: string; fallback?: string; alt: string }>;
  productSummary: string;
  accentColor: string;
  darkAccentColor?: string;
  blockGradient: string;
  colBgGradient?: string;
  colBgGradientDark?: string;
  colBgGradientLeather?: string;
}

export interface ExperienceSliderViewProps {
  roadmapCards: RoadmapCardItem[];
  activeKey: string;
  onSelectMilestone: (key: string, idx: number) => void;
  isDarkSurface?: boolean;
  isWalnutWood?: boolean;
  isDarkLeather?: boolean;
  isBrownLeather?: boolean;
}

interface ExtendedRoadmapSlide {
  item: RoadmapCardItem;
  origIdx: number;
  slotKey: string;
  isClone: boolean;
}

export const ExperienceSliderView: React.FC<ExperienceSliderViewProps> = ({
  roadmapCards,
  activeKey,
  onSelectMilestone,
  isDarkSurface,
  isWalnutWood,
  isDarkLeather,
  isBrownLeather,
}) => {
  const initialIdx = useMemo(() => {
    const idx = roadmapCards.findIndex((c) => c.key === activeKey);
    return idx >= 0 ? idx : 0;
  }, [roadmapCards, activeKey]);

  const totalCards = roadmapCards.length;
  const useLoopClones = false;
  const clonePad = 0;

  const [activeCarouselIdx, setActiveCarouselIdx] = useState<number>(initialIdx);
  const [visualTrackIdx, setVisualTrackIdx] = useState<number>(initialIdx);
  const [hoveredSlotIdx, setHoveredSlotIdx] = useState<number | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(0);
  const [slideWidth, setSlideWidth] = useState<number>(0);
  const [dragDeltaX, setDragDeltaX] = useState<number>(0);
  const [isDraggingTrack, setIsDraggingTrack] = useState<boolean>(false);
  const [disableTrackTransition, setDisableTrackTransition] = useState<boolean>(false);

  // 360° Effect state per slotKey: { [slotKey]: { spin: number, tiltX: number, tiltY: number, sheenX: number, sheenY: number } }
  const [cardSpins, setCardSpins] = useState<Record<string, number>>({});
  const [cardTilts, setCardTilts] = useState<Record<string, { rx: number; ry: number; sx: number; sy: number }>>({});
  const [isAutoOrbit, setIsAutoOrbit] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const wrpRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const slotSlideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const slotItemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dragStartXRef = useRef<number | null>(null);
  const dragDeltaXRef = useRef<number>(0);
  const didDragRef = useRef<boolean>(false);
  const wheelCooldownRef = useRef<number>(0);
  const wheelAccumRef = useRef<number>(0);
  const snapTimerRef = useRef<number | null>(null);
  const autoOrbitTimerRef = useRef<number | null>(null);

  const extendedSlides = useMemo<ExtendedRoadmapSlide[]>(() => {
    return roadmapCards.map((item, idx) => ({
      item,
      origIdx: idx,
      slotKey: `orig-${item.key}-${idx}`,
      isClone: false,
    }));
  }, [roadmapCards]);

  const measureSliderGeometry = useCallback(() => {
    const containerEl = containerRef.current;
    const firstSlideEl = slotSlideRefs.current[0];
    if (containerEl) {
      const cw = containerEl.clientWidth;
      if (cw > 0) setContainerWidth(cw);
    }
    if (firstSlideEl) {
      const sw = firstSlideEl.offsetWidth;
      if (sw > 0) setSlideWidth(sw);
    }
  }, []);

  useEffect(() => {
    measureSliderGeometry();
    const containerEl = containerRef.current;
    const firstSlideEl = slotSlideRefs.current[0];
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => measureSliderGeometry());
      if (containerEl) ro.observe(containerEl);
      if (firstSlideEl) ro.observe(firstSlideEl);
    }
    window.addEventListener('resize', measureSliderGeometry);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measureSliderGeometry);
    };
  }, [measureSliderGeometry, extendedSlides.length]);

  const baseTrackX = useMemo(() => {
    if (containerWidth <= 0 || slideWidth <= 0) return 0;
    const totalTrackW = extendedSlides.length * slideWidth;
    if (totalTrackW <= containerWidth) return 0;
    const rawCenter = containerWidth / 2 - (visualTrackIdx * slideWidth + slideWidth / 2);
    const minTrackX = Math.min(0, containerWidth - totalTrackW);
    return Math.max(minTrackX, Math.min(0, rawCenter));
  }, [containerWidth, slideWidth, visualTrackIdx, extendedSlides.length]);

  const currentTrackX = baseTrackX + dragDeltaX;

  const activeHighlightSlotIdx =
    hoveredSlotIdx !== null ? hoveredSlotIdx : visualTrackIdx;

  const syncItemBg = useCallback(() => {
    const bgEl = bgRef.current;
    const wrpEl = wrpRef.current;
    const slideEl = slotSlideRefs.current[activeHighlightSlotIdx];
    const itemEl = slotItemRefs.current[activeHighlightSlotIdx];
    if (!bgEl || !wrpEl || !slideEl || !itemEl) return;

    const x = wrpEl.offsetLeft + currentTrackX + slideEl.offsetLeft + itemEl.offsetLeft;
    const y = wrpEl.offsetTop + slideEl.offsetTop + itemEl.offsetTop;
    const w = itemEl.offsetWidth;
    const h = itemEl.offsetHeight;

    if (w > 0 && h > 0) {
      bgEl.style.width = `${w}px`;
      bgEl.style.height = `${h}px`;
      bgEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      bgEl.classList.add('active');
    }
  }, [activeHighlightSlotIdx, currentTrackX]);

  useEffect(() => {
    syncItemBg();
  }, [syncItemBg, extendedSlides.length, containerWidth, slideWidth]);

  useEffect(() => {
    const activeItemEl = slotItemRefs.current[activeHighlightSlotIdx];
    const containerEl = containerRef.current;
    const wrpEl = wrpRef.current;
    if ((!activeItemEl && !containerEl && !wrpEl) || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      window.requestAnimationFrame(() => syncItemBg());
    });
    if (activeItemEl) ro.observe(activeItemEl);
    if (containerEl) ro.observe(containerEl);
    if (wrpEl) ro.observe(wrpEl);
    return () => ro.disconnect();
  }, [activeHighlightSlotIdx, syncItemBg]);

  // 360° Auto-orbit loop
  useEffect(() => {
    if (!isAutoOrbit) {
      if (autoOrbitTimerRef.current !== null) {
        window.clearInterval(autoOrbitTimerRef.current);
        autoOrbitTimerRef.current = null;
      }
      return;
    }
    autoOrbitTimerRef.current = window.setInterval(() => {
      setActiveCarouselIdx((prev) => {
        const next = (prev + 1) % totalCards;
        setVisualTrackIdx(next);
        return next;
      });
    }, 3200);
    return () => {
      if (autoOrbitTimerRef.current !== null) {
        window.clearInterval(autoOrbitTimerRef.current);
        autoOrbitTimerRef.current = null;
      }
    };
  }, [isAutoOrbit, totalCards]);

  const handlePrevCarousel = useCallback(() => {
    if (totalCards <= 1) return;
    SoundEngine.playTap?.();
    setHoveredSlotIdx(null);
    const currentOrig = Math.min(activeCarouselIdx, totalCards - 1);
    const nextOrig = currentOrig > 0 ? currentOrig - 1 : totalCards - 1; // 360 wrap around
    setActiveCarouselIdx(nextOrig);
    setVisualTrackIdx(nextOrig);
  }, [activeCarouselIdx, totalCards]);

  const handleNextCarousel = useCallback(() => {
    if (totalCards <= 1) return;
    SoundEngine.playTap?.();
    setHoveredSlotIdx(null);
    const currentOrig = Math.min(activeCarouselIdx, totalCards - 1);
    const nextOrig = currentOrig < totalCards - 1 ? currentOrig + 1 : 0; // 360 wrap around
    setActiveCarouselIdx(nextOrig);
    setVisualTrackIdx(nextOrig);
  }, [activeCarouselIdx, totalCards]);

  const handleSelectBullet = useCallback(
    (origIdx: number) => {
      SoundEngine.playTap?.();
      setHoveredSlotIdx(null);
      setActiveCarouselIdx(origIdx);
      setVisualTrackIdx(origIdx);
    },
    []
  );

  const triggerCardSpin360 = useCallback((slotKey: string) => {
    SoundEngine.playTap?.();
    setCardSpins((prev) => ({
      ...prev,
      [slotKey]: (prev[slotKey] || 0) + 360,
    }));
  }, []);

  const triggerActiveSpin360 = useCallback(() => {
    const activeSlide = extendedSlides[visualTrackIdx];
    if (activeSlide) {
      triggerCardSpin360(activeSlide.slotKey);
    }
  }, [extendedSlides, visualTrackIdx, triggerCardSpin360]);

  // Keyboard navigation
  useEffect(() => {
    const onArrowKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevCarousel();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextCarousel();
      }
    };
    window.addEventListener('keydown', onArrowKey);
    return () => window.removeEventListener('keydown', onArrowKey);
  }, [handlePrevCarousel, handleNextCarousel]);

  // Pointer drag events
  const finishSliderDrag = useCallback(() => {
    if (dragStartXRef.current === null) return;
    const dx = dragDeltaXRef.current;
    dragStartXRef.current = null;
    dragDeltaXRef.current = 0;
    setIsDraggingTrack(false);
    setDragDeltaX(0);
    if (dx <= -24) {
      handleNextCarousel();
    } else if (dx >= 24) {
      handlePrevCarousel();
    }
    window.setTimeout(() => {
      didDragRef.current = false;
    }, 60);
  }, [handleNextCarousel, handlePrevCarousel]);

  useEffect(() => {
    if (!isDraggingTrack) return;

    const handleWindowPointerMove = (e: PointerEvent) => {
      if (dragStartXRef.current === null) return;
      const dx = e.clientX - dragStartXRef.current;
      if (Math.abs(dx) > 6) {
        didDragRef.current = true;
      }
      dragDeltaXRef.current = dx;
      setDragDeltaX(dx);
    };

    const handleWindowPointerEnd = () => {
      finishSliderDrag();
    };

    window.addEventListener('pointermove', handleWindowPointerMove);
    window.addEventListener('pointerup', handleWindowPointerEnd);
    window.addEventListener('pointercancel', handleWindowPointerEnd);
    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', handleWindowPointerEnd);
      window.removeEventListener('pointercancel', handleWindowPointerEnd);
    };
  }, [isDraggingTrack, finishSliderDrag]);

  const handleSliderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || totalCards <= 1) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('.news-slider-arrow, .news-slider-bullet, .exp-360-action-btn, button')) return;
    dragStartXRef.current = e.clientX;
    dragDeltaXRef.current = 0;
    didDragRef.current = false;
    setIsDraggingTrack(true);
    setDragDeltaX(0);
  };

  // Wheel browsing
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || totalCards <= 1) return;
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      if (absX < 0.5 && absY < 0.5) return;

      const delta = absX >= absY ? e.deltaX : e.deltaY;
      e.preventDefault();
      e.stopPropagation();

      const now = Date.now();
      if (now - wheelCooldownRef.current < 240) return;

      wheelAccumRef.current += delta;
      if (Math.abs(wheelAccumRef.current) >= 20) {
        wheelCooldownRef.current = now;
        const dir = wheelAccumRef.current;
        wheelAccumRef.current = 0;
        if (dir > 0) {
          handleNextCarousel();
        } else {
          handlePrevCarousel();
        }
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [totalCards, handleNextCarousel, handlePrevCarousel]);

  return (
    <div className="exp-slider-view-root w-full h-full min-h-0 flex-1 flex flex-col justify-start gap-0 overflow-hidden relative">
      {/* Header: Title & Subtitle Row + 360° Interactive Action Controls */}
      <div className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-[14px] sm:px-[24px] pt-[8px] pb-0 z-20 shrink-0">
        <header className="w-full min-w-0 flex flex-col gap-1 flex-1">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <Briefcase
              className="w-5 h-5 sm:w-[22px] sm:h-[22px] shrink-0"
              strokeWidth={2.6}
              style={{
                color: isWalnutWood
                  ? '#F5C478'
                  : isDarkLeather
                    ? '#E5B87E'
                    : isBrownLeather
                      ? '#FDE68A'
                      : 'var(--color-primary, #EC4899)',
              }}
            />
            <h1
              className="typo-h3 sm:typo-h2 md:typo-h1 font-bold tracking-[0.02em] leading-none m-0 truncate"
              style={{
                color: isWalnutWood
                  ? '#F5C478'
                  : isDarkLeather
                    ? '#E5B87E'
                    : isBrownLeather
                      ? '#FDE68A'
                      : isDarkSurface
                        ? '#F8FAFC'
                        : 'var(--text-heading, #0F2557)',
              }}
            >
              Thời gian công tác
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 min-w-0">
            <span
              aria-hidden="true"
              className="h-[3.5px] w-20 sm:w-24 rounded-full shrink-0"
              style={{
                background: isWalnutWood
                  ? 'linear-gradient(90deg, #F5C478 0%, #D97706 100%)'
                  : isDarkLeather || isBrownLeather
                    ? 'linear-gradient(90deg, #E5B87E 0%, #B45309 100%)'
                    : 'linear-gradient(90deg, #2563EB 0%, #0EA5E9 35%, #10B981 68%, #F97316 100%)',
              }}
            />
            <p
              className="typo-caption italic font-medium m-0 leading-snug min-w-0"
              style={{
                color:
                  isWalnutWood || isDarkLeather || isBrownLeather
                    ? 'rgba(255, 245, 232, 0.88)'
                    : isDarkSurface
                      ? 'rgba(226, 232, 240, 0.85)'
                      : 'var(--text-secondary, #1E3A8A)',
              }}
            >
              Hành trình hơn 22 năm kinh nghiệm trong lĩnh vực CSKH &amp; Dịch vụ khách hàng
            </p>
          </div>
        </header>

        {/* 360° Experience View Header Controls */}
        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
          <button
            type="button"
            onClick={triggerActiveSpin360}
            className="exp-360-action-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer shadow-sm hover:scale-105 active:scale-95"
            style={{
              background: 'var(--surface-secondary-bg, var(--bg-card, rgba(255,255,255,0.85)))',
              border: '1.5px solid var(--border-strong, var(--border-card, rgba(14,165,233,0.35)))',
              color: 'var(--text-primary, #0F172A)',
            }}
            title="Xoay tròn 360° thẻ hiện tại"
          >
            <WebIcon name="rotate-cw" className="w-3.5 h-3.5 text-[#0EA5E9] animate-spin-slow" />
            <span>Xoay thẻ 360°</span>
          </button>

          <button
            type="button"
            onClick={() => {
              SoundEngine.playTap?.();
              setIsAutoOrbit((prev) => !prev);
            }}
            className={cn(
              'exp-360-action-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer shadow-sm hover:scale-105 active:scale-95',
              isAutoOrbit ? 'bg-gradient-to-r from-[#0EA5E9] to-[#2563EB] text-white border-transparent shadow-md' : ''
            )}
            style={
              isAutoOrbit
                ? undefined
                : {
                    background: 'var(--surface-secondary-bg, var(--bg-card, rgba(255,255,255,0.85)))',
                    border: '1.5px solid var(--border-strong, var(--border-card, rgba(14,165,233,0.35)))',
                    color: 'var(--text-primary, #0F172A)',
                  }
            }
            title={isAutoOrbit ? 'Tắt chế độ quay tự động' : 'Bật chế độ quay vòng 360° tự động'}
          >
            <WebIcon name={isAutoOrbit ? 'pause' : 'play'} className="w-3.5 h-3.5" />
            <span>{isAutoOrbit ? 'Dừng quay' : 'Quay 360°'}</span>
          </button>
        </div>
      </div>

      {/* News-Slider CodePen Architecture + 3D Curved Perspective Stage */}
      <div
        id="experience-slider-wrapper"
        className="news-slider-wrapper-container projects-themed-slider relative w-full h-full max-h-full flex-1 min-h-0 flex flex-col justify-start overflow-hidden"
        style={{
          paddingTop: '0px',
          paddingLeft: '0px',
          paddingRight: '0px',
          paddingBottom: '0px',
          background: 'transparent',
          backgroundColor: 'transparent',
          backgroundImage: 'none',
          border: 'none',
          outline: 'none',
          boxShadow: 'none',
          backdropFilter: 'none',
          WebkitBackdropFilter: 'none',
          transform: 'none',
          animation: 'none',
          transition: 'none',
        }}
        onMouseLeave={() => setHoveredSlotIdx(null)}
      >
        <div className="news-slider-bg" aria-hidden="true" />

        <div ref={containerRef} className="news-slider-container">
          <div
            className={cn('news-slider-stage exp-360-stage', isDraggingTrack && 'is-dragging')}
            onPointerDown={handleSliderPointerDown}
            onDragStart={(e) => e.preventDefault()}
          >
            <div ref={bgRef} className="news-item-bg projects-themed-item-bg exp-360-hidden-bg" aria-hidden="true" />

            <div
              ref={wrpRef}
              style={{
                transform: `translate3d(${currentTrackX}px, 0, 0)`,
                transition:
                  disableTrackTransition || isDraggingTrack
                    ? 'none'
                    : 'transform 0.43s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="news-slider-wrp exp-360-track"
            >
              {extendedSlides.map((slideItem, slotIdx) => {
                const { item, origIdx, slotKey } = slideItem;
                const isActiveCenter = slotIdx === visualTrackIdx;
                const isPrevSlide = slotIdx === visualTrackIdx - 1;
                const isNextSlide = slotIdx === visualTrackIdx + 1;
                const isPeekSlide = Math.abs(slotIdx - visualTrackIdx) === 2;
                const isFirstSlide = slotIdx === 0;
                const isLastSlide = slotIdx === extendedSlides.length - 1;
                const isHighlighted =
                  hoveredSlotIdx !== null ? slotIdx === hoveredSlotIdx : isActiveCenter;
                const shortYear = item.yearBadge.replace(/^Năm\s+/i, '').trim() || item.yearBadge;
                const cardLogos =
                  item.logos && item.logos.length > 0
                    ? item.logos
                    : [{ src: item.logo, alt: item.shortName }];
                const logoSizeClass = 'w-9 h-9 sm:w-10 sm:h-10';

                // 3D Curved Perspective calculations relative to visualTrackIdx
                const offset = slotIdx - visualTrackIdx;
                const baseRotateY = Math.max(-42, Math.min(42, -offset * 18));
                const baseTranslateZ = offset === 0 ? 32 : Math.max(-120, -Math.abs(offset) * 48);
                const baseScale = offset === 0 ? 1.02 : Math.max(0.85, 1 - Math.abs(offset) * 0.06);

                const spinDeg = cardSpins[slotKey] || 0;
                const tiltState = cardTilts[slotKey] || { rx: 0, ry: 0, sx: 50, sy: 50 };
                const isTilting = tiltState.rx !== 0 || tiltState.ry !== 0;

                return (
                  <div
                    key={slotKey}
                    ref={(el) => {
                      slotSlideRefs.current[slotIdx] = el;
                    }}
                    onMouseEnter={() => {
                      if (typeof window !== 'undefined' && window.innerWidth > 800) {
                        setHoveredSlotIdx(slotIdx);
                      }
                    }}
                    onMouseLeave={() => {
                      if (typeof window !== 'undefined' && window.innerWidth > 800) {
                        setHoveredSlotIdx((prev) => (prev === slotIdx ? null : prev));
                      }
                    }}
                    className={cn(
                      'news-slider-slide exp-360-slide',
                      isActiveCenter && 'active-slide swiper-slide-active',
                      isPrevSlide && 'swiper-slide-prev',
                      isNextSlide && 'swiper-slide-next',
                      isPeekSlide && 'swiper-slide-peek'
                    )}
                  >
                    {/* Continuous Horizontal Dashed Timeline Rail behind the attached crest */}
                    {extendedSlides.length > 1 && (
                      <span
                        aria-hidden="true"
                        className={cn(
                          'exp-timeline-rail pointer-events-none absolute top-[34px] sm:top-[37px] h-0 border-t-2 border-dashed z-0',
                          isFirstSlide
                            ? 'left-1/2 right-0'
                            : isLastSlide
                              ? 'left-0 right-1/2'
                              : 'inset-x-0'
                        )}
                        style={{
                          borderColor: isWalnutWood
                            ? 'rgba(245, 196, 120, 0.85)'
                            : isDarkLeather || isBrownLeather
                              ? 'rgba(229, 184, 126, 0.85)'
                              : isDarkSurface
                                ? 'rgba(56, 189, 248, 0.78)'
                                : 'rgba(37, 99, 235, 0.68)',
                        }}
                      />
                    )}

                    {/* 3D Curved Perspective Shell & Interactive 360° Rotor Card (Logo Crest attached directly to Board) */}
                    <div
                      ref={(el) => {
                        slotItemRefs.current[slotIdx] = el;
                      }}
                      id={isActiveCenter ? `milestone-card-${item.key}` : undefined}
                      data-milestone-key={item.key}
                      className="exp-360-card-shell relative z-10 flex-1 min-h-0 flex flex-col justify-between overflow-visible"
                      onPointerMove={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const x = e.clientX - rect.left;
                        const y = e.clientY - rect.top;
                        const rx = -((y / rect.height) * 16 - 8);
                        const ry = (x / rect.width) * 16 - 8;
                        const sx = (x / rect.width) * 100;
                        const sy = (y / rect.height) * 100;
                        setCardTilts((prev) => ({
                          ...prev,
                          [slotKey]: { rx, ry, sx, sy },
                        }));
                      }}
                      onPointerLeave={() => {
                        setCardTilts((prev) => ({
                          ...prev,
                          [slotKey]: { rx: 0, ry: 0, sx: 50, sy: 50 },
                        }));
                      }}
                    >
                      <div
                        className={cn(
                          'exp-360-card-rotor flex flex-col items-stretch w-full h-full overflow-visible',
                          isTilting && 'is-tilting',
                          spinDeg > 0 && 'is-spinning-360'
                        )}
                        style={{
                          transform: `translateZ(${baseTranslateZ}px) rotateY(${baseRotateY + spinDeg + tiltState.ry}deg) rotateX(${tiltState.rx}deg) scale(${baseScale})`,
                        }}
                      >
                        {/* Attached Logo Crest: moves, tilts, scales & spins 360° in lockstep with the card board */}
                        <div className="exp-merged-timeline-cap exp-card-attached-logo relative w-full flex flex-col items-center shrink-0 pt-2 pb-0 select-none z-20">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (didDragRef.current) return;
                              if (isActiveCenter) {
                                SoundEngine.playTap?.();
                                onSelectMilestone(item.key, origIdx);
                              } else {
                                handleSelectBullet(origIdx);
                              }
                            }}
                            aria-current={isActiveCenter ? 'step' : undefined}
                            title={`${item.yearBadge} · ${item.shortName}`}
                            data-transparent-btn="true"
                            className={cn(
                              'no-theme-btn exp-timeline-node-btn group relative z-20 flex flex-col items-center gap-1.5 shrink-0 cursor-pointer bg-transparent border-0 p-0 shadow-none transition-transform duration-200 focus-visible:outline-none',
                              isActiveCenter ? 'scale-[1.03]' : 'opacity-90 hover:opacity-100 hover:scale-[1.03]'
                            )}
                            style={{
                              background: 'transparent',
                              backgroundColor: 'transparent',
                              backgroundImage: 'none',
                              border: 'none',
                              boxShadow: 'none',
                              backdropFilter: 'none',
                              WebkitBackdropFilter: 'none',
                            }}
                          >
                            <span className="relative flex items-center justify-center w-[52px] h-[52px] sm:w-[58px] sm:h-[58px]">
                              {isActiveCenter && (
                                <>
                                  <span
                                    aria-hidden="true"
                                    className="absolute -inset-2 rounded-full opacity-75 blur-[8px] pointer-events-none"
                                    style={{
                                      background:
                                        'conic-gradient(from 45deg, #EC4899, #8B5CF6, #38BDF8, #EC4899)',
                                    }}
                                  />
                                  <span
                                    aria-hidden="true"
                                    className="absolute -inset-[2.5px] rounded-full pointer-events-none"
                                    style={{
                                      background:
                                        'conic-gradient(from 45deg, #EC4899, #8B5CF6, #38BDF8, #EC4899)',
                                    }}
                                  />
                                </>
                              )}
                              <span className="relative z-10 w-full h-full rounded-full p-0 flex items-center justify-center overflow-hidden bg-transparent border-0 ring-0 shadow-none transition-transform duration-200">
                                <BlurUpImage
                                  src={item.logo}
                                  fallbackSrc={resolveCompanyLogo(item.shortName)}
                                  alt={item.shortName}
                                  priority={isActiveCenter ? 'eager' : 'lazy'}
                                  variant="contain"
                                  draggable={false}
                                  className="w-full h-full object-contain rounded-full select-none pointer-events-none"
                                />
                              </span>
                            </span>

                            <div className="relative flex flex-col items-center">
                              <span
                                className={cn(
                                  'inline-flex items-center justify-center gap-1 typo-badge leading-none tabular-nums whitespace-nowrap transition-all duration-200',
                                  isActiveCenter
                                    ? 'px-3 py-1 rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#2563EB] text-white font-bold shadow-md border border-white/40'
                                    : 'px-2 py-0.5 rounded-full font-bold'
                                )}
                                style={
                                  isActiveCenter
                                    ? undefined
                                    : {
                                        color:
                                          isWalnutWood || isDarkLeather || isBrownLeather
                                            ? 'rgba(255, 245, 232, 0.92)'
                                            : isDarkSurface
                                              ? '#E2E8F0'
                                              : '#0F172A',
                                      }
                                }
                              >
                                <WebIcon
                                  name="calendar"
                                  className={cn(
                                    'w-3 h-3 shrink-0',
                                    isActiveCenter ? 'text-amber-300' : 'text-[#2563EB] dark:text-sky-400'
                                  )}
                                />
                                <span>{item.period || shortYear}</span>
                                {isActiveCenter && (
                                  <span className="typo-badge font-semibold opacity-95">· Đang xem</span>
                                )}
                              </span>
                              <span
                                aria-hidden="true"
                                className={cn(
                                  'w-2.5 h-2.5 rotate-45 -mt-1 -mb-[3px] rounded-[1px] transition-opacity duration-200',
                                  isActiveCenter ? 'bg-[#2563EB] opacity-100' : 'opacity-0'
                                )}
                              />
                            </div>
                          </button>
                        </div>

                        {/* Card Faces Container (Front & Back isolated from attached logo crest) */}
                        <div className="exp-360-card-faces relative flex-1 min-h-0 w-full flex flex-col [transform-style:preserve-3d]">
                          {/* FRONT FACE */}
                          <div
                            role="button"
                            tabIndex={0}
                            onClick={() => {
                              if (didDragRef.current) return;
                              SoundEngine.playTap?.();
                              setActiveCarouselIdx(origIdx);
                              setVisualTrackIdx(slotIdx);
                              onSelectMilestone(item.key, origIdx);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                SoundEngine.playTap?.();
                                setActiveCarouselIdx(origIdx);
                                setVisualTrackIdx(slotIdx);
                                onSelectMilestone(item.key, origIdx);
                              }
                            }}
                            className={cn(
                              'exp-360-face exp-360-face-front news-card-item relative w-full h-full flex flex-col justify-between gap-2 overflow-hidden cursor-pointer',
                              isHighlighted && 'active'
                            )}
                            style={{ padding: '14px' }}
                          >
                            {/* Specular Sheen Highlight */}
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 pointer-events-none opacity-25 transition-opacity duration-300"
                              style={{
                                background: `radial-gradient(circle 260px at ${tiltState.sx}% ${tiltState.sy}%, rgba(255,255,255,0.38) 0%, transparent 70%)`,
                              }}
                            />

                            {/* Hàng trên cùng: Icon lịch + Năm + Thời gian + Nút 360° trực tiếp trên thẻ */}
                            <div className="exp-card-top-row w-full flex items-start justify-between gap-2.5 shrink-0 pt-0.5 relative z-10">
                              <div className="news-card-date !mb-0 flex flex-col gap-1 min-w-0 flex-1">
                                <span className="news-card-date-title !flex flex-row items-center gap-1.5 !mb-0 whitespace-nowrap">
                                  <WebIcon
                                    name="calendar"
                                    className={cn(
                                      'w-4 h-4 shrink-0',
                                      isActiveCenter ? 'text-[#EC4899]' : 'text-[#2563EB] dark:text-sky-400'
                                    )}
                                  />
                                  <span className="leading-none font-bold text-[#2563EB] dark:text-sky-400">
                                    {item.yearBadge}
                                  </span>
                                </span>
                                <span className="news-card-date-txt inline-flex items-center gap-1 typo-caption font-semibold opacity-90 truncate">
                                  <WebIcon name="calendar" className="w-3 h-3 shrink-0 opacity-75" />
                                  <span className="truncate">
                                    {item.period && item.tenure
                                      ? `${item.period} · ${item.tenure}`
                                      : item.period || item.tenure || item.yearBadge}
                                  </span>
                                </span>
                                <span
                                  aria-hidden="true"
                                  className="h-[2px] w-full max-w-[180px] rounded-full mt-0.5 opacity-80"
                                  style={{
                                    background:
                                      'linear-gradient(90deg, #38BDF8 0%, #818CF8 45%, #F472B6 80%, #FBBF24 100%)',
                                  }}
                                />
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    triggerCardSpin360(slotKey);
                                  }}
                                  className="exp-card-360-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-full typo-caption font-bold shadow-sm transition-transform hover:scale-110 active:scale-95 bg-gradient-to-r from-[#0EA5E9] to-[#2563EB] text-white border border-white/30 cursor-pointer"
                                  title="Xoay thẻ 360°"
                                >
                                  <WebIcon name="rotate-cw" className="w-3 h-3 text-amber-200 animate-spin-slow" />
                                  <span>360°</span>
                                </button>

                                {cardLogos.length > 1 && (
                                  <div className="exp-card-logo-group flex items-center justify-end shrink-0 -space-x-2">
                                    {cardLogos.map((lg, lgIdx) => (
                                      <div
                                        key={`${item.key}-logo-${lgIdx}`}
                                        className={cn(
                                          logoSizeClass,
                                          'rounded-full bg-transparent border-0 ring-0 p-0 shadow-none overflow-hidden flex items-center justify-center shrink-0'
                                        )}
                                        title={lg.alt}
                                      >
                                        <BlurUpImage
                                          src={lg.src}
                                          fallbackSrc={resolveCompanyLogo(lg.alt || item.shortName)}
                                          alt={lg.alt}
                                          variant="contain"
                                          draggable={false}
                                          className="w-full h-full object-contain rounded-full select-none pointer-events-none"
                                        />
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* 4 Sub-row đồng bộ */}
                            <div className="news-card-txt !mb-0 w-full !flex flex-col gap-1 typo-caption leading-snug shrink-0 relative z-10">
                              <div
                                className="exp-card-framed-box news-card-title !my-0 w-full rounded-[9px] border-0 px-2.5 py-1.5 flex flex-row items-center gap-2 shrink-0 min-w-0"
                                title={item.shortName}
                                style={{ border: 'none', outline: 'none' }}
                              >
                                <span className="w-5 h-5 rounded-full overflow-hidden flex items-center justify-center shrink-0 bg-transparent">
                                  <BlurUpImage
                                    src={item.logo}
                                    fallbackSrc={resolveCompanyLogo(item.shortName)}
                                    alt={`Logo ${item.shortName}`}
                                    variant="contain"
                                    draggable={false}
                                    className="w-full h-full object-contain rounded-full select-none pointer-events-none"
                                  />
                                </span>
                                <h3 className="truncate min-w-0 flex-1 typo-body-sm font-bold leading-snug m-0">
                                  {item.shortName}
                                </h3>
                              </div>

                              <div
                                className="exp-card-framed-box w-full rounded-[9px] border-0 px-2.5 py-1 flex items-center gap-2 min-w-0"
                                style={{ border: 'none', outline: 'none' }}
                              >
                                <WebIcon name="user-check" className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
                                <span className="min-w-0 truncate typo-caption">
                                  <strong className="font-bold">Chức vụ:</strong>{' '}
                                  <span className="font-bold text-[#EE2A7B]">
                                    {item.roleTitle || item.roleSummary}
                                  </span>
                                </span>
                              </div>

                              <div
                                className="exp-card-framed-box w-full rounded-[9px] border-0 px-2.5 py-1 flex items-center gap-2 min-w-0"
                                style={{ border: 'none', outline: 'none' }}
                              >
                                <WebIcon name="users" className="w-3.5 h-3.5 shrink-0 text-amber-500" />
                                <span className="min-w-0 truncate typo-caption">
                                  <strong className="font-bold">Quản lý:</strong>{' '}
                                  <span>{item.headcountLabel}</span>
                                </span>
                              </div>

                              <div
                                className="exp-card-framed-box w-full rounded-[9px] border-0 px-2.5 py-1 flex items-start gap-2 min-w-0"
                                title={item.description}
                                style={{ border: 'none', outline: 'none' }}
                              >
                                <WebIcon
                                  name="info"
                                  className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#2563EB] dark:text-sky-400"
                                />
                                <span className="min-w-0 line-clamp-2 typo-caption">
                                  <strong className="font-bold">Giới thiệu:</strong>{' '}
                                  <span>{item.description}</span>
                                </span>
                              </div>
                            </div>

                            {/* Banner đáy thẻ sắc nét */}
                            <div className="news-card-img !mt-auto flex-1 min-h-[108px] w-full overflow-hidden rounded-[12px] relative bg-slate-900/5 dark:bg-white/5 flex items-center justify-center z-10">
                              <BlurUpImage
                                src={item.bannerUrl || item.logo}
                                fallbackSrc={item.logo || resolveCompanyLogo(item.shortName)}
                                alt={`Banner công việc ${item.shortName}`}
                                variant="cover"
                                draggable={false}
                                className="w-full h-full object-cover object-center select-none pointer-events-none"
                              />
                            </div>
                          </div>

                          {/* BACK FACE (3D Collector Reverse Side) */}
                          <div
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              triggerCardSpin360(slotKey);
                            }}
                            className="exp-360-face exp-360-face-back relative w-full h-full p-4 flex flex-col items-center justify-center gap-3 text-center cursor-pointer select-none"
                          >
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 rounded-[14px] opacity-15 pointer-events-none"
                              style={{
                                background:
                                  'radial-gradient(circle at 50% 30%, #38BDF8 0%, #8B5CF6 60%, transparent 100%)',
                              }}
                            />
                            <div className="relative z-10 w-16 h-16 rounded-full p-2 bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-lg">
                              <BlurUpImage
                                src={item.logo}
                                fallbackSrc={resolveCompanyLogo(item.shortName)}
                                alt={item.shortName}
                                variant="contain"
                                draggable={false}
                                className="w-full h-full object-contain rounded-full select-none pointer-events-none"
                              />
                            </div>
                            <div className="relative z-10 flex flex-col gap-1">
                              <span className="px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/40 text-xs font-bold text-sky-300">
                                {item.yearBadge} · {item.period}
                              </span>
                              <h4 className="typo-h3 font-bold text-white tracking-wide m-0">
                                {item.shortName}
                              </h4>
                              <p className="typo-caption text-slate-300 font-medium max-w-[280px] line-clamp-2">
                                {item.roleTitle || item.roleSummary} ({item.headcountLabel})
                              </p>
                            </div>
                            <div className="relative z-10 mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-xs font-bold text-amber-300 border border-white/20">
                              <WebIcon name="rotate-cw" className="w-3.5 h-3.5 animate-spin-slow" />
                              <span>Nhấn để lật mặt trước</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Prev / Next Navigation Arrows */}
            <button
              type="button"
              onClick={handlePrevCarousel}
              disabled={totalCards <= 1}
              className="news-slider-arrow news-slider-prev absolute no-theme-btn"
              aria-label="Cột mốc trước"
            >
              <span className="icon-font">
                <svg className="w-4 h-4" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
                  <path d="M0.704 17.696l9.856 9.856c0.896 0.896 2.432 0.896 3.328 0s0.896-2.432 0-3.328l-5.792-5.856h21.568c1.312 0 2.368-1.056 2.368-2.368s-1.056-2.368-2.368-2.368h-21.568l5.824-5.824c0.896-0.896 0.896-2.432 0-3.328-0.48-0.48-1.088-0.704-1.696-0.704s-1.216 0.224-1.696 0.704l-9.824 9.824c-0.448 0.448-0.704 1.056-0.704 1.696s0.224 1.248 0.704 1.696z" />
                </svg>
              </span>
            </button>

            <button
              type="button"
              onClick={handleNextCarousel}
              disabled={totalCards <= 1}
              className="news-slider-arrow news-slider-next absolute no-theme-btn"
              aria-label="Cột mốc tiếp theo"
            >
              <span className="icon-font">
                <svg className="w-4 h-4" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
                  <path d="M31.296 14.304l-9.856-9.856c-0.896-0.896-2.432-0.896-3.328 0s-0.896 2.432 0 3.328l5.792 5.856h-21.568c-1.312 0-2.368 1.056-2.368 2.368s1.056 2.368 2.368 2.368h21.568l-5.824 5.824c-0.896 0.896-0.896 2.432 0 3.328 0.48 0.48 1.088 0.704 1.696 0.704s1.216-0.224 1.696-0.704l9.824-9.824c0.448-0.448 0.704-1.056 0.704-1.696s-0.224-1.248-0.704-1.696z" />
                </svg>
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
