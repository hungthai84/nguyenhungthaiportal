'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { WebIcon } from '@/components/ui/WebIcon';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { BlurUpImage } from '@/components/ui/BlurUpImage';
import { resolveCompanyLogo } from '@/utils/companyBrandAssets';
import { cn } from '@/lib/utils';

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

export interface StoryMilestoneCard extends RoadmapCardItem {
  cardYearLabel?: string;
  tag?: string;
  location?: string;
  industry?: string;
  highlightText?: string;
  memoryImg?: string;
  kpis?: Array<{ label: string; percent: number; displayValue: string }>;
}

export interface ExperienceStoryGalleryViewProps {
  roadmapCards: StoryMilestoneCard[];
  activeKey: string;
  onActiveKeyChange?: (key: string) => void;
  onSelectMilestone: (key: string, idx: number) => void;
  isExpandedExternal?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  isEn?: boolean;
  isDarkSurface?: boolean;
  isWalnutWood?: boolean;
  isDarkLeather?: boolean;
  isBrownLeather?: boolean;
}

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Shortest signed distance on a circular 360° ring */
function getCircularOffset(idx: number, activeIdx: number, total: number): number {
  if (total <= 1) return 0;
  let diff = (idx - activeIdx) % total;
  if (diff < 0) diff += total;
  const half = Math.floor(total / 2);
  if (diff > half) diff -= total;
  return diff;
}

export const ExperienceStoryGalleryView: React.FC<ExperienceStoryGalleryViewProps> = ({
  roadmapCards,
  activeKey,
  onActiveKeyChange,
  onSelectMilestone,
  isExpandedExternal,
  onExpandedChange,
  isEn = false,
  isDarkSurface = false,
  isWalnutWood = false,
  isDarkLeather = false,
  isBrownLeather = false,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isDarkTone = isDarkSurface || isWalnutWood || isDarkLeather || isBrownLeather;

  const activeIdx = useMemo(() => {
    const found = roadmapCards.findIndex((c) => c.key === activeKey);
    return found >= 0 ? found : 0;
  }, [roadmapCards, activeKey]);

  const [internalExpanded, setInternalExpanded] = useState<boolean>(false);
  const isExpanded = isExpandedExternal !== undefined ? isExpandedExternal : internalExpanded;
  const [isAutoOrbit360, setIsAutoOrbit360] = useState<boolean>(true);

  // Subtle 360° camera look-around state from pointer movement (normalized -1..+1)
  const [cameraLook, setCameraLook] = useState<{ yaw: number; pitch: number }>({ yaw: 0, pitch: 0 });

  const setExpanded = useCallback(
    (next: boolean) => {
      setInternalExpanded(next);
      onExpandedChange?.(next);
    },
    [onExpandedChange]
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 1120,
    height: 620,
  });
  const [dragDeltaX, setDragDeltaX] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStartXRef = useRef<number | null>(null);
  const dragDeltaRef = useRef<number>(0);
  const didDragRef = useRef<boolean>(false);
  const wheelCooldownRef = useRef<number>(0);

  const totalCards = roadmapCards.length;
  const activeCard = roadmapCards[activeIdx] || roadmapCards[0];
  const prevIdx = activeIdx > 0 ? activeIdx - 1 : totalCards - 1;
  const nextIdx = activeIdx < totalCards - 1 ? activeIdx + 1 : 0;
  const prevCard = roadmapCards[prevIdx];
  const nextCard = roadmapCards[nextIdx];

  // Observe container dimensions for responsive 360° studio proportions
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      if (el.clientWidth > 0 && el.clientHeight > 0) {
        setStageSize({ width: el.clientWidth, height: el.clientHeight });
      }
    };
    measure();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(measure);
      ro.observe(el);
    }
    window.addEventListener('resize', measure);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const goToIndex = useCallback(
    (idx: number) => {
      if (totalCards <= 0) return;
      const normalized = ((idx % totalCards) + totalCards) % totalCards;
      const target = roadmapCards[normalized];
      if (!target) return;
      SoundEngine.playTap?.();
      onActiveKeyChange?.(target.key);
    },
    [roadmapCards, totalCards, onActiveKeyChange]
  );

  const handlePrev = useCallback(() => {
    goToIndex(activeIdx - 1);
  }, [activeIdx, goToIndex]);

  const handleNext = useCallback(() => {
    goToIndex(activeIdx + 1);
  }, [activeIdx, goToIndex]);

  // 360° Auto-Orbit across all 8 milestones (runs right-to-left smoothly)
  useEffect(() => {
    if (!isAutoOrbit360 || isExpanded || isDragging || totalCards <= 1) return;
    const timer = window.setInterval(() => {
      const next = (activeIdx + 1) % totalCards;
      const target = roadmapCards[next];
      if (target) onActiveKeyChange?.(target.key);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [isAutoOrbit360, isExpanded, isDragging, activeIdx, totalCards, roadmapCards, onActiveKeyChange]);

  // Keyboard navigation (ArrowLeft / ArrowRight / Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'Escape' && isExpanded) {
        e.preventDefault();
        SoundEngine.playTap?.();
        setExpanded(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePrev, handleNext, isExpanded, setExpanded]);

  // Horizontal wheel navigation in 360° studio
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || totalCards <= 1) return;
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      if (absX < 8 && absY < 18) return;
      const delta = absX >= absY ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 12) return;
      const now = Date.now();
      if (now - wheelCooldownRef.current < 290) {
        e.preventDefault();
        return;
      }
      wheelCooldownRef.current = now;
      e.preventDefault();
      if (delta > 0) handleNext();
      else handlePrev();
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [totalCards, handleNext, handlePrev]);

  // Pointer drag support for rotating 360° ring
  const finishDrag = useCallback(() => {
    if (dragStartXRef.current === null) return;
    const dx = dragDeltaRef.current;
    dragStartXRef.current = null;
    dragDeltaRef.current = 0;
    setIsDragging(false);
    setDragDeltaX(0);
    if (dx <= -34) {
      handleNext();
    } else if (dx >= 34) {
      handlePrev();
    }
    window.setTimeout(() => {
      didDragRef.current = false;
    }, 60);
  }, [handleNext, handlePrev]);

  useEffect(() => {
    if (!isDragging) return;
    const onMove = (e: PointerEvent) => {
      if (dragStartXRef.current === null) return;
      const dx = e.clientX - dragStartXRef.current;
      if (Math.abs(dx) > 6) didDragRef.current = true;
      dragDeltaRef.current = dx;
      setDragDeltaX(dx);
    };
    const onEnd = () => finishDrag();
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
    };
  }, [isDragging, finishDrag]);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || totalCards <= 1) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a')) return;
    dragStartXRef.current = e.clientX;
    dragDeltaRef.current = 0;
    didDragRef.current = false;
    setIsDragging(true);
    setDragDeltaX(0);
  };

  const handleRoomPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setCameraLook({
      yaw: Math.max(-1, Math.min(1, nx)),
      pitch: Math.max(-1, Math.min(1, ny)),
    });
  };

  const handleRoomPointerLeave = () => {
    setCameraLook({ yaw: 0, pitch: 0 });
  };

  // Responsive card geometry + clearance above foreground desk & chair
  const stageWidth = stageSize.width;
  const stageHeight = stageSize.height;
  const isCompactStage = stageWidth < 640;
  const isMediumStage = stageWidth >= 640 && stageWidth < 960;

  const cardWidth = isCompactStage
    ? Math.min(248, Math.max(196, stageWidth - 84))
    : isMediumStage
      ? 226
      : Math.min(264, Math.max(216, Math.round((stageWidth - 150) / 3.45)));

  const maxCardHeightFromStage = Math.max(248, Math.min(410, Math.round(stageHeight * 0.57)));
  const cardHeight = isCompactStage
    ? Math.min(308, maxCardHeightFromStage)
    : isMediumStage
      ? Math.min(342, maxCardHeightFromStage)
      : Math.min(388, maxCardHeightFromStage);

  const cardGap = isCompactStage ? 22 : isMediumStage ? 34 : 56;
  const stride = cardWidth + cardGap;

  // Room + Card surface styling harmonized with all active themes, defaulting to the studio look from image_65ce4b62.png
  const roomBackdropStyle: React.CSSProperties = isWalnutWood
    ? {
        background:
          'radial-gradient(ellipse 85% 65% at 50% 24%, rgba(92, 60, 34, 0.92) 0%, rgba(56, 35, 19, 0.97) 68%, rgba(36, 22, 12, 1) 100%)',
      }
    : isBrownLeather || isDarkLeather
      ? {
          background:
            'radial-gradient(ellipse 85% 65% at 50% 24%, rgba(102, 63, 31, 0.92) 0%, rgba(62, 37, 17, 0.97) 68%, rgba(40, 23, 10, 1) 100%)',
        }
      : isDarkSurface
        ? {
            background:
              'radial-gradient(ellipse 85% 65% at 50% 24%, rgba(30, 41, 59, 0.94) 0%, rgba(15, 23, 42, 0.98) 68%, rgba(9, 14, 26, 1) 100%)',
          }
        : {
            background:
              'radial-gradient(ellipse 92% 72% at 50% 18%, #F3F4F6 0%, #EAEDF0 54%, #DFE3E8 100%)',
          };

  const cardSurfaceStyle: React.CSSProperties = isWalnutWood
    ? {
        background: 'linear-gradient(180deg, rgba(66, 42, 24, 0.95) 0%, rgba(44, 27, 15, 0.97) 100%)',
        border: '1px solid rgba(245, 196, 120, 0.22)',
      }
    : isBrownLeather || isDarkLeather
      ? {
          background: 'linear-gradient(180deg, rgba(84, 51, 25, 0.95) 0%, rgba(56, 33, 15, 0.97) 100%)',
          border: '1px solid rgba(229, 184, 126, 0.24)',
        }
      : isDarkSurface
        ? {
            background: 'linear-gradient(180deg, rgba(24, 34, 54, 0.94) 0%, rgba(15, 23, 42, 0.97) 100%)',
            border: '1px solid rgba(148, 163, 184, 0.2)',
          }
        : {
            background: 'linear-gradient(180deg, #FFFFFF 0%, #FAFAFB 100%)',
            border: '1px solid rgba(15, 23, 42, 0.05)',
          };

  const titleColor = isWalnutWood
    ? '#FDE6C4'
    : isBrownLeather || isDarkLeather
      ? '#FEF3C7'
      : isDarkSurface
        ? '#F8FAFC'
        : '#22262C';

  const subtitleColor = isWalnutWood || isBrownLeather || isDarkLeather
    ? 'rgba(255, 244, 228, 0.78)'
    : isDarkSurface
      ? 'rgba(203, 213, 225, 0.8)'
      : '#5B626D';

  const mutedTextColor = isWalnutWood || isBrownLeather || isDarkLeather
    ? 'rgba(255, 244, 228, 0.64)'
    : isDarkSurface
      ? 'rgba(148, 163, 184, 0.86)'
      : '#646C77';

  const primaryKpi = activeCard?.kpis?.[0];
  const secondaryKpi = activeCard?.kpis?.[1];
  const activeVisualSrc = activeCard?.bannerUrl || activeCard?.memoryImg || activeCard?.logo;
  const formatCounter = (n: number) => String(n + 1).padStart(2, '0');

  // 360° camera multi-plane parallax transforms
  const wallParallaxX = -cameraLook.yaw * 10;
  const wallParallaxY = -cameraLook.pitch * 6;
  const ringRotateY = -cameraLook.yaw * 5.5;
  const ringRotateX = cameraLook.pitch * 3;
  const deskParallaxX = -cameraLook.yaw * 18;
  const chairParallaxX = -cameraLook.yaw * 26;

  return (
    <div
      ref={stageRef}
      id="experience-story-gallery-stage"
      onPointerDown={handleStagePointerDown}
      onPointerMove={handleRoomPointerMove}
      onPointerLeave={handleRoomPointerLeave}
      onDragStart={(e) => e.preventDefault()}
      className={cn(
        'absolute inset-0 w-full h-full max-w-full max-h-full min-w-full min-h-full flex-1 flex flex-col justify-between overflow-hidden rounded-[inherit] select-none px-4 sm:px-7 pt-4 sm:pt-5 pb-4 sm:pb-5 transition-colors duration-500 box-border',
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      )}
      style={{
        ...roomBackdropStyle,
        width: '100%',
        maxWidth: '100%',
        height: '100%',
        maxHeight: '100%',
      }}
    >
      {/* LAYER 1 (FAR BACKGROUND): 360° ARCHITECTURAL STUDIO WALL, FLOOR HORIZON & LIGHT */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          transform: `translate3d(${wallParallaxX}px, ${wallParallaxY}px, 0) scale(1.03)`,
          transition: isDragging ? 'none' : 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Soft studio skylight diffusion */}
        <div
          className="absolute inset-0"
          style={{
            background: isDarkTone
              ? `radial-gradient(ellipse 68% 52% at 50% 40%, ${activeCard.accentColor}22 0%, transparent 72%)`
              : `radial-gradient(ellipse 68% 52% at 50% 42%, ${activeCard.accentColor}12 0%, rgba(255,255,255,0.45) 45%, transparent 74%)`,
          }}
        />
        {/* Architectural wall-to-floor ambient horizon band */}
        <div
          className="absolute inset-x-0 bottom-0 h-[142px]"
          style={{
            background: isDarkTone
              ? 'linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.28) 42%, rgba(0, 0, 0, 0.48) 100%)'
              : 'linear-gradient(to bottom, rgba(226, 230, 236, 0) 0%, rgba(212, 217, 225, 0.58) 54%, rgba(226, 230, 236, 0.85) 100%)',
          }}
        />
      </div>

      {/* TOP EDITORIAL BAR (Mirrors "Friday, 10 aug · 22°, living room" + "Stories  Schedule  Habitat  [Home]") */}
      <header className="relative z-30 flex items-center justify-between gap-4 w-full min-w-0 shrink-0">
        {/* Left: Unboxed Date / Milestone Location Meta */}
        <div
          className="flex items-center gap-3 sm:gap-4 min-w-0 typo-caption font-medium truncate"
          style={{ color: mutedTextColor }}
        >
          <span className="tabular-nums font-semibold shrink-0" style={{ color: titleColor }}>
            {formatCounter(activeIdx)} / {formatCounter(totalCards - 1)}
          </span>
          <span className="truncate">{activeCard.cardYearLabel || activeCard.yearBadge}</span>
          <span
            className="hidden sm:inline-flex items-center gap-1.5 truncate"
            title={activeCard.location || 'TP. Hồ Chí Minh'}
          >
            <WebIcon name="compass" className="w-3.5 h-3.5 shrink-0 opacity-75" />
            <span>360° · {activeCard.location || 'TP. Hồ Chí Minh'}</span>
          </span>
        </div>

        {/* Right: Clean Single-Line Editorial Navigation Links + View Switch */}
        <nav
          aria-label={isEn ? 'Experience studio navigation' : 'Điều hướng không gian kinh nghiệm'}
          className="flex items-center gap-3 sm:gap-5 shrink-0"
        >
          <button
            type="button"
            onClick={() => {
              SoundEngine.playTap?.();
              setExpanded(false);
            }}
            className={cn(
              'typo-caption whitespace-nowrap shrink-0 cursor-pointer transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] rounded-sm',
              !isExpanded ? 'font-bold opacity-100' : 'font-medium opacity-70 hover:opacity-100'
            )}
            style={{ color: titleColor }}
          >
            {isEn ? 'Stories' : 'Thẻ Story'}
          </button>

          <button
            type="button"
            onClick={() => {
              SoundEngine.playTap?.();
              setExpanded(!isExpanded);
            }}
            className={cn(
              'typo-caption whitespace-nowrap shrink-0 cursor-pointer transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] rounded-sm',
              isExpanded ? 'font-bold opacity-100' : 'font-medium opacity-70 hover:opacity-100'
            )}
            style={{ color: titleColor }}
          >
            {isEn ? 'Panorama' : 'Toàn cảnh'}
          </button>

          <button
            type="button"
            onClick={() => {
              SoundEngine.playTap?.();
              setIsAutoOrbit360((prev) => !prev);
            }}
            aria-pressed={isAutoOrbit360}
            className={cn(
              'hidden sm:inline-flex items-center gap-1 typo-caption whitespace-nowrap shrink-0 cursor-pointer transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] rounded-sm',
              isAutoOrbit360 ? 'font-bold opacity-100' : 'font-medium opacity-70 hover:opacity-100'
            )}
            style={{ color: isAutoOrbit360 ? activeCard.accentColor : titleColor }}
            title={isAutoOrbit360 ? 'Dừng xoay 360°' : 'Tự động xoay vòng 360°'}
          >
            <WebIcon name={isAutoOrbit360 ? 'pause' : 'rotate-cw'} className="w-3.5 h-3.5 shrink-0" />
            <span>{isAutoOrbit360 ? (isEn ? 'Pause 360°' : 'Dừng 360°') : '360°'}</span>
          </button>
        </nav>
      </header>

      {/* LAYER 2 (MIDGROUND): 360° SPATIAL STAGE (Floating Wall Cards OR Expanded Panorama) */}
      <div
        className="relative z-20 flex-1 min-h-[290px] w-full flex items-center justify-center overflow-visible pb-[82px] sm:pb-[104px]"
        style={{
          perspective: '1380px',
          perspectiveOrigin: '50% 46%',
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          {!isExpanded ? (
            /* ============================================================
               MODE A: 360° CURVED STORY WALL (Matches attached studio scene)
               ============================================================ */
            <motion.div
              key="story-360-wall-mode"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.35, ease: EASE_SMOOTH }}
              className="relative w-full h-full flex items-center justify-center overflow-visible"
              style={{
                minHeight: `${cardHeight + 24}px`,
                transformStyle: 'preserve-3d',
                transform: `rotateX(${ringRotateX}deg) rotateY(${ringRotateY}deg)`,
                transition: isDragging ? 'none' : 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {roadmapCards.map((card, idx) => {
                const offset = getCircularOffset(idx, activeIdx, totalCards);
                const absOffset = Math.abs(offset);
                const isCenter = offset === 0;
                const isSideVisible = absOffset <= 2;
                const shortYear = card.yearBadge.replace(/^Năm\s+/i, '').trim() || card.key;
                const cardImg = card.bannerUrl || card.memoryImg || card.logo;
                const cardAccent = isDarkTone ? card.darkAccentColor || card.accentColor : card.accentColor;

                // 360° Cylindrical Spatial Coordinates:
                // 3 main cards front & center (offset -1, 0, +1) + peeking neighbor at +2/-2,
                // wrapping smoothly around the rear of the 360° ring.
                const dragNormalized = dragDeltaX / Math.max(180, stride);
                const effectiveOffset = offset + dragNormalized;
                const absEffective = Math.abs(effectiveOffset);

                const translateX = effectiveOffset * stride;
                const translateZ = isCenter
                  ? 26
                  : -Math.min(340, absEffective * absEffective * 38);
                const rotateY = Math.max(-52, Math.min(52, -effectiveOffset * 10.5));
                const cardScale = isCenter
                  ? 1.02
                  : Math.max(0.84, 1 - absEffective * 0.045);

                const cardOpacity =
                  absOffset <= 1 ? 1 : absOffset === 2 ? 0.88 : absOffset === 3 ? 0.25 : 0;

                return (
                  <article
                    key={`story-360-card-${card.key}`}
                    id={isCenter ? `milestone-card-${card.key}` : undefined}
                    data-milestone-key={card.key}
                    role="button"
                    tabIndex={isSideVisible ? 0 : -1}
                    aria-hidden={!isSideVisible}
                    aria-current={isCenter ? 'true' : undefined}
                    onClick={() => {
                      if (didDragRef.current) return;
                      SoundEngine.playTap?.();
                      if (!isCenter) {
                        goToIndex(idx);
                      }
                      onSelectMilestone(card.key, idx);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        SoundEngine.playTap?.();
                        if (!isCenter) {
                          goToIndex(idx);
                        }
                        onSelectMilestone(card.key, idx);
                      }
                    }}
                    className={cn(
                      'group absolute top-1/2 left-1/2 rounded-[14px] overflow-visible focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
                      isSideVisible ? 'cursor-pointer pointer-events-auto' : 'pointer-events-none'
                    )}
                    style={{
                      width: `${cardWidth}px`,
                      height: `${cardHeight}px`,
                      marginLeft: `${-cardWidth / 2}px`,
                      marginTop: `${-cardHeight / 2}px`,
                      zIndex: 30 - absOffset * 5,
                      opacity: cardOpacity,
                      transform: `translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${cardScale})`,
                      transition: isDragging || prefersReducedMotion
                        ? 'opacity 0.25s ease'
                        : 'transform 0.62s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease',
                    }}
                  >
                    {/* Soft Atmospheric Shadow/Color Glow cast onto studio wall behind card */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-x-5 -bottom-5 top-12 rounded-[26px] blur-2xl transition-opacity duration-500"
                      style={{
                        background: `radial-gradient(ellipse at 45% 74%, ${cardAccent}${isCenter ? '34' : '24'} 0%, rgba(15,23,42,0.12) 48%, transparent 76%)`,
                        opacity: isCenter ? 0.96 : 0.72,
                      }}
                    />

                    {/* Inner Card Shell */}
                    <div
                      className="relative w-full h-full rounded-[12px] overflow-hidden flex flex-col justify-between transition-transform duration-300 group-hover:-translate-y-1.5"
                      style={{
                        ...cardSurfaceStyle,
                        boxShadow: isCenter
                          ? isDarkTone
                            ? `0 22px 44px -10px rgba(0, 0, 0, 0.58), 0 8px 20px -6px ${cardAccent}35`
                            : '0 22px 46px -14px rgba(15, 23, 42, 0.16), 0 8px 18px -6px rgba(15, 23, 42, 0.08)'
                          : isDarkTone
                            ? '0 12px 28px -8px rgba(0, 0, 0, 0.42)'
                            : '0 14px 32px -12px rgba(15, 23, 42, 0.13)',
                      }}
                    >
                      {/* Top Header: Logo inline on the same row as Company Name + Role & Tenure below */}
                      <div className="relative z-20 flex flex-col items-center text-center px-3.5 pt-4 pb-2.5 shrink-0">
                        <div className="flex items-center justify-center gap-2 w-full min-w-0">
                          <div
                            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden flex items-center justify-center p-1 shrink-0 transition-transform duration-300 group-hover:scale-110"
                            style={{
                              background: 'rgba(255, 255, 255, 0.96)',
                              boxShadow: `0 4px 12px rgba(0, 0, 0, 0.16), 0 0 0 1.5px ${cardAccent}88`,
                            }}
                          >
                            <BlurUpImage
                              src={card.logo}
                              fallbackSrc={resolveCompanyLogo(card.shortName)}
                              alt={`Logo ${card.shortName}`}
                              variant="contain"
                              draggable={false}
                              className="w-full h-full object-contain rounded-full select-none pointer-events-none"
                            />
                          </div>
                          <h2
                            className="typo-h3 font-semibold tracking-tight leading-snug m-0 truncate"
                            style={{ color: titleColor }}
                            title={card.shortName}
                          >
                            {card.companyLine2 || card.shortName}
                          </h2>
                        </div>
                        <p
                          className="typo-caption font-normal mt-1.5 m-0 line-clamp-1 w-full"
                          style={{ color: subtitleColor }}
                          title={`${card.roleSummary} (${card.yearBadge})`}
                        >
                          {card.roleSummary} · {card.tenure || shortYear}
                        </p>
                      </div>

                      {/* Bottom Banner Image Layer anchored cleanly at the bottom of the card */}
                      <div className="relative flex-1 w-full min-h-0 overflow-hidden rounded-b-[12px]">
                        <BlurUpImage
                          src={cardImg}
                          fallbackSrc={card.logo || resolveCompanyLogo(card.shortName)}
                          alt={card.shortName}
                          variant="cover"
                          priority={isCenter ? 'eager' : 'lazy'}
                          draggable={false}
                          className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105 select-none pointer-events-none"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-14 pointer-events-none"
                          style={{
                            background:
                              'linear-gradient(to top, rgba(15, 23, 42, 0.42) 0%, transparent 100%)',
                          }}
                        />
                        <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-end px-3 pb-2.5 pointer-events-none">
                          <span className="typo-badge font-semibold tabular-nums text-white drop-shadow-sm">
                            {shortYear}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </motion.div>
          ) : (
            /* ============================================================
               MODE B: EXPANDED 360° PANORAMIC SHOWCASE (Frames 03 & 04)
               ============================================================ */
            <motion.div
              key={`story-360-panorama-${activeCard.key}`}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.42, ease: EASE_SMOOTH }}
              className="relative w-full h-full min-h-[300px] flex items-center justify-center overflow-visible"
              style={{
                transform: `rotateX(${ringRotateX * 0.6}deg) rotateY(${ringRotateY * 0.6}deg)`,
                transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {/* Left Edge Neighbor Card */}
              {totalCards > 1 && prevCard && (
                <motion.button
                  type="button"
                  onClick={handlePrev}
                  initial={prefersReducedMotion ? { opacity: 0.72 } : { x: 42, opacity: 0 }}
                  animate={{ x: 0, opacity: 0.78 }}
                  whileHover={{ opacity: 1, x: 8 }}
                  transition={{ duration: 0.42, ease: EASE_SMOOTH }}
                  aria-label={`${isEn ? 'Previous milestone' : 'Cột mốc trước'}: ${prevCard.shortName}`}
                  className="hidden lg:flex flex-col justify-between absolute -left-[154px] xl:-left-[136px] top-1/2 -translate-y-1/2 w-[204px] h-[284px] rounded-[12px] overflow-hidden cursor-pointer z-20 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                  style={{
                    ...cardSurfaceStyle,
                    boxShadow: isDarkTone
                      ? '0 14px 32px rgba(0, 0, 0, 0.45)'
                      : '0 14px 32px rgba(15, 23, 42, 0.14)',
                  }}
                >
                  <div className="px-4 pt-4 text-right">
                    <div className="typo-body-sm font-medium truncate" style={{ color: titleColor }}>
                      {prevCard.companyLine2}
                    </div>
                    <div className="typo-caption truncate" style={{ color: subtitleColor }}>
                      {prevCard.yearBadge}
                    </div>
                  </div>
                  <div
                    className="flex-1 w-full overflow-hidden"
                    style={{
                      maskImage: 'linear-gradient(to bottom, transparent 0%, #000 45%, #000 100%)',
                      WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, #000 45%, #000 100%)',
                    }}
                  >
                    <BlurUpImage
                      src={prevCard.bannerUrl || prevCard.logo}
                      fallbackSrc={prevCard.logo}
                      alt={prevCard.shortName}
                      variant="cover"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </motion.button>
              )}

              {/* Right Edge Neighbor Card */}
              {totalCards > 1 && nextCard && (
                <motion.button
                  type="button"
                  onClick={handleNext}
                  initial={prefersReducedMotion ? { opacity: 0.72 } : { x: -42, opacity: 0 }}
                  animate={{ x: 0, opacity: 0.78 }}
                  whileHover={{ opacity: 1, x: -8 }}
                  transition={{ duration: 0.42, ease: EASE_SMOOTH }}
                  aria-label={`${isEn ? 'Next milestone' : 'Cột mốc tiếp theo'}: ${nextCard.shortName}`}
                  className="hidden lg:flex flex-col justify-between absolute -right-[154px] xl:-right-[136px] top-1/2 -translate-y-1/2 w-[204px] h-[284px] rounded-[12px] overflow-hidden cursor-pointer z-20 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                  style={{
                    ...cardSurfaceStyle,
                    boxShadow: isDarkTone
                      ? '0 14px 32px rgba(0, 0, 0, 0.45)'
                      : '0 14px 32px rgba(15, 23, 42, 0.14)',
                  }}
                >
                  <div className="px-4 pt-4 text-left">
                    <div className="typo-body-sm font-medium truncate" style={{ color: titleColor }}>
                      {nextCard.companyLine2}
                    </div>
                    <div className="typo-caption truncate" style={{ color: subtitleColor }}>
                      {nextCard.yearBadge}
                    </div>
                  </div>
                  <div
                    className="flex-1 w-full overflow-hidden"
                    style={{
                      maskImage: 'linear-gradient(to bottom, transparent 0%, #000 45%, #000 100%)',
                      WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, #000 45%, #000 100%)',
                    }}
                  >
                    <BlurUpImage
                      src={nextCard.bannerUrl || nextCard.logo}
                      fallbackSrc={nextCard.logo}
                      alt={nextCard.shortName}
                      variant="cover"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </motion.button>
              )}

              {/* Center Expanded Misty Panorama Canvas */}
              <div
                id={`milestone-card-${activeCard.key}`}
                data-milestone-key={activeCard.key}
                className="relative w-full max-w-[760px] min-h-[304px] flex flex-col justify-between items-center px-3 sm:px-6 py-1"
              >
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 0.9 } : { opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.52, ease: EASE_SMOOTH }}
                  className="pointer-events-none absolute inset-x-4 sm:inset-x-10 top-10 bottom-4 flex items-center justify-center overflow-hidden"
                  style={{
                    maskImage:
                      'radial-gradient(ellipse 74% 66% at 50% 58%, #000 32%, rgba(0,0,0,0.62) 62%, transparent 94%)',
                    WebkitMaskImage:
                      'radial-gradient(ellipse 74% 66% at 50% 58%, #000 32%, rgba(0,0,0,0.62) 62%, transparent 94%)',
                  }}
                >
                  <BlurUpImage
                    src={activeVisualSrc}
                    fallbackSrc={activeCard.logo || resolveCompanyLogo(activeCard.shortName)}
                    alt={activeCard.shortName}
                    variant="cover"
                    priority="eager"
                    draggable={false}
                    className="w-full h-full object-cover object-center opacity-85"
                  />
                </motion.div>

                {/* 3 Staggered Spatial Anchors */}
                <div className="relative z-10 w-full grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5 items-start">
                  <motion.div
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.08, ease: EASE_SMOOTH }}
                    className="flex flex-col items-center text-center md:mt-24 order-2 md:order-1 px-2"
                  >
                    <WebIcon name="users" className="w-4 h-4 mb-1 opacity-75" style={{ color: activeCard.accentColor }} />
                    <h3 className="typo-h3 font-normal tracking-tight m-0 leading-snug" style={{ color: titleColor }}>
                      {activeCard.roleSummary}
                    </h3>
                    <p className="typo-caption mt-0.5 m-0" style={{ color: subtitleColor }}>
                      {activeCard.headcountLabel}
                      {activeCard.tenure ? ` · ${activeCard.tenure}` : ''}
                    </p>
                  </motion.div>

                  <motion.div
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.38, delay: 0.03, ease: EASE_SMOOTH }}
                    className="flex flex-col items-center text-center md:mt-6 order-1 md:order-2 px-2"
                  >
                    <div
                      className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center p-1 mb-1.5"
                      style={{
                        background: 'rgba(255, 255, 255, 0.94)',
                        boxShadow: `0 6px 18px rgba(0, 0, 0, 0.16), 0 0 0 2px ${activeCard.accentColor}66`,
                      }}
                    >
                      <BlurUpImage
                        src={activeCard.logo}
                        fallbackSrc={resolveCompanyLogo(activeCard.shortName)}
                        alt={activeCard.shortName}
                        variant="contain"
                        className="w-full h-full object-contain rounded-full"
                      />
                    </div>
                    <h2 className="typo-h2 font-normal tracking-tight m-0 leading-tight" style={{ color: titleColor }}>
                      {activeCard.companyLine2 || activeCard.shortName}
                    </h2>
                    <p className="typo-caption mt-0.5 m-0" style={{ color: subtitleColor }}>
                      {activeCard.cardYearLabel || activeCard.yearBadge}
                      {activeCard.tag ? ` · ${activeCard.tag}` : ''}
                    </p>
                  </motion.div>

                  <motion.div
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.44, delay: 0.12, ease: EASE_SMOOTH }}
                    className="flex flex-col items-center text-center md:mt-0 order-3 px-2"
                  >
                    <WebIcon name="award" className="w-4 h-4 mb-1 opacity-80" style={{ color: activeCard.accentColor }} />
                    <h3 className="typo-h2 font-light tracking-tight m-0 leading-tight tabular-nums" style={{ color: titleColor }}>
                      {primaryKpi ? primaryKpi.displayValue : activeCard.productSummary}
                    </h3>
                    <p className="typo-caption mt-0.5 m-0 max-w-[220px] line-clamp-2" style={{ color: subtitleColor }}>
                      {primaryKpi
                        ? primaryKpi.label
                        : secondaryKpi
                          ? secondaryKpi.label
                          : activeCard.productSummary}
                    </p>
                  </motion.div>
                </div>

                {/* Floating Coral '+' Action Button & Collapse Button */}
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.14, ease: EASE_SMOOTH }}
                  className="relative z-20 flex flex-col items-center gap-2 mt-auto pt-3 text-center max-w-[540px]"
                >
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playTap?.();
                        onSelectMilestone(activeCard.key, activeIdx);
                      }}
                      aria-label={isEn ? 'Open full milestone details' : 'Mở chi tiết cột mốc công tác'}
                      title={isEn ? 'Open full milestone details' : 'Mở chi tiết cột mốc công tác'}
                      className="w-11 h-11 rounded-full inline-flex items-center justify-center text-white cursor-pointer transition-transform duration-200 hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-rose-500"
                      style={{
                        background: 'linear-gradient(135deg, #FF6B72 0%, #F43F5E 100%)',
                        boxShadow: '0 10px 24px -4px rgba(244, 63, 94, 0.48)',
                      }}
                    >
                      <WebIcon name="plus" className="w-5 h-5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playTap?.();
                        setExpanded(false);
                      }}
                      className="h-9 px-4 rounded-full typo-caption font-semibold cursor-pointer transition-all duration-200 hover:opacity-100 opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                      style={{
                        background: isDarkTone ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.85)',
                        color: titleColor,
                        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                      }}
                    >
                      {isEn ? 'Back to Gallery' : 'Thu gọn'}
                    </button>
                  </div>

                  <p
                    className="typo-caption leading-relaxed line-clamp-2 m-0 px-3 py-1 rounded-[10px]"
                    style={{
                      color: titleColor,
                      background: isDarkTone ? 'rgba(15, 23, 42, 0.56)' : 'rgba(255, 255, 255, 0.78)',
                      backdropFilter: 'blur(8px)',
                    }}
                  >
                    {activeCard.highlightText || activeCard.description}
                  </p>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* LAYER 3 (FOREGROUND WORKSPACE PROP): WHITE STUDIO DESK + COPPER PLANTER & BLUE LEAVES + BLACK SHELL CHAIR */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-center overflow-visible"
      >
        <div className="relative w-[360px] sm:w-[480px] md:w-[560px] h-[156px] sm:h-[184px] md:h-[196px] flex items-end justify-center">
          {/* Sub-layer A: White Minimalist Trestle Desk + Copper Pot + Blue Leaves */}
          <svg
            viewBox="0 0 640 230"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="absolute inset-0 w-full h-full overflow-visible"
            style={{
              transform: `translate3d(${deskParallaxX}px, 0, 0)`,
              transition: isDragging ? 'none' : 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <defs>
              <linearGradient id="deskTopGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isDarkTone ? '#E2E8F0' : '#FFFFFF'} />
                <stop offset="100%" stopColor={isDarkTone ? '#CBD5E1' : '#F8FAFC'} />
              </linearGradient>
              <linearGradient id="deskEdgeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isDarkTone ? '#94A3B8' : '#E5E7EB'} />
                <stop offset="100%" stopColor={isDarkTone ? '#64748B' : '#D1D5DB'} />
              </linearGradient>
              <linearGradient id="deskLegLeft" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#F8FAFC" />
                <stop offset="55%" stopColor="#E2E8F0" />
                <stop offset="100%" stopColor="#CBD5E1" />
              </linearGradient>
              <linearGradient id="deskLegRight" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#CBD5E1" />
                <stop offset="45%" stopColor="#E2E8F0" />
                <stop offset="100%" stopColor="#F8FAFC" />
              </linearGradient>
              <radialGradient id="copperPotGrad" cx="38%" cy="34%" r="65%">
                <stop offset="0%" stopColor="#FED7AA" />
                <stop offset="35%" stopColor="#FDBA74" />
                <stop offset="72%" stopColor="#D97757" />
                <stop offset="100%" stopColor="#9A3412" />
              </radialGradient>
              <linearGradient id="leafBlueA" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#0891B2" />
                <stop offset="55%" stopColor="#0369A1" />
                <stop offset="100%" stopColor="#0C4A6E" />
              </linearGradient>
              <linearGradient id="leafBlueB" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#06B6D4" />
                <stop offset="60%" stopColor="#0284C7" />
                <stop offset="100%" stopColor="#164E63" />
              </linearGradient>
              <filter id="softStudioShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="8" />
              </filter>
            </defs>

            {/* Ambient shadow cast under desk & onto wall */}
            <ellipse
              cx="320"
              cy="126"
              rx="235"
              ry="18"
              fill={isDarkTone ? 'rgba(0,0,0,0.45)' : 'rgba(148, 163, 184, 0.24)'}
              filter="url(#softStudioShadow)"
            />

            {/* Left A-frame angled trestle legs */}
            <polygon points="145,116 157,116 126,230 113,230" fill="url(#deskLegLeft)" />
            <polygon points="154,116 164,116 161,230 150,230" fill="#CBD5E1" opacity="0.88" />
            <polygon points="142,126 196,126 196,133 140,133" fill="#DDE3EC" />

            {/* Right A-frame angled trestle legs */}
            <polygon points="483,116 495,116 527,230 514,230" fill="url(#deskLegRight)" />
            <polygon points="476,116 486,116 490,230 479,230" fill="#CBD5E1" opacity="0.88" />
            <polygon points="444,126 498,126 500,133 444,133" fill="#DDE3EC" />

            {/* Soft underside shadow bar beneath tabletop */}
            <rect x="108" y="113" width="424" height="5" rx="2" fill="rgba(100, 116, 139, 0.14)" />

            {/* Crisp White Minimalist Desk Tabletop */}
            <rect x="92" y="96" width="456" height="14" rx="2.5" fill="url(#deskTopGrad)" />
            <rect x="92" y="109" width="456" height="5" rx="1.5" fill="url(#deskEdgeGrad)" />
            <line x1="94" y1="97" x2="546" y2="97" stroke="#FFFFFF" strokeWidth="1" opacity="0.9" />

            {/* Copper Planter & Blue Botanical Leaves on Right Third of Desk */}
            <g transform="translate(405, 8)">
              {/* Plant shadow cast on wall & desk */}
              <ellipse cx="32" cy="87" rx="16" ry="3.5" fill="rgba(15, 23, 42, 0.22)" filter="url(#softStudioShadow)" />

              {/* Botanical Stems */}
              <path d="M29 66 C29 48, 30 34, 30 16" stroke="#164E63" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M28 60 C22 48, 17 44, 10 38" stroke="#155E75" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M30 56 C37 46, 44 43, 52 38" stroke="#155E75" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M29 44 C24 35, 19 31, 14 26" stroke="#0E7490" strokeWidth="1.4" strokeLinecap="round" />
              <path d="M30 38 C36 30, 41 26, 47 22" stroke="#0E7490" strokeWidth="1.4" strokeLinecap="round" />

              {/* Left Lower Leaf */}
              <path d="M23 50 C10 47, 2 39, 1 32 C10 30, 19 37, 24 47 Z" fill="url(#leafBlueA)" />
              <path d="M22 48 C14 42, 8 37, 3 33" stroke="rgba(186,230,253,0.45)" strokeWidth="0.8" />

              {/* Right Lower Leaf */}
              <path d="M35 50 C48 47, 56 39, 58 32 C49 31, 40 37, 34 47 Z" fill="url(#leafBlueB)" />
              <path d="M36 48 C44 42, 50 37, 56 33" stroke="rgba(186,230,253,0.45)" strokeWidth="0.8" />

              {/* Left Upper Leaf */}
              <path d="M26 37 C14 32, 9 23, 11 16 C18 18, 25 25, 27 35 Z" fill="url(#leafBlueB)" />
              {/* Right Upper Leaf */}
              <path d="M33 34 C44 28, 49 20, 48 13 C41 16, 35 23, 32 32 Z" fill="url(#leafBlueA)" />
              {/* Top Crown Leaf */}
              <path d="M30 27 C23 17, 24 6, 30 0 C36 6, 37 17, 30 27 Z" fill="url(#leafBlueA)" />
              <line x1="30" y1="24" x2="30" y2="3" stroke="rgba(186,230,253,0.5)" strokeWidth="0.8" />

              {/* Glossy Copper Metallic Pot */}
              <path
                d="M15 65 C15 62, 45 62, 45 65 C46 76, 41 87, 30 88 C19 87, 14 76, 15 65 Z"
                fill="url(#copperPotGrad)"
              />
              {/* Specular reflection highlight on copper pot */}
              <ellipse cx="23" cy="73" rx="3.2" ry="6.5" fill="rgba(255,255,255,0.45)" transform="rotate(-14 23 73)" />
              <ellipse cx="30" cy="64.5" rx="14.5" ry="2.2" fill="#9A3412" opacity="0.55" />
            </g>
          </svg>

          {/* Sub-layer B (Closest Foreground): Matte Charcoal Black Molded Shell Chair */}
          <svg
            viewBox="0 0 640 230"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="relative z-10 w-full h-full overflow-visible"
            style={{
              transform: `translate3d(${chairParallaxX}px, 0, 0)`,
              transition: isDragging ? 'none' : 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <defs>
              <radialGradient id="chairShellGrad" cx="42%" cy="32%" r="72%">
                <stop offset="0%" stopColor="#35383F" />
                <stop offset="52%" stopColor="#23252A" />
                <stop offset="100%" stopColor="#141518" />
              </radialGradient>
              <linearGradient id="chairRimSheen" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
                <stop offset="50%" stopColor="rgba(255,255,255,0.04)" />
                <stop offset="100%" stopColor="rgba(0,0,0,0.3)" />
              </linearGradient>
            </defs>

            {/* Chair Rear Metal Legs & Strut Wires */}
            <path d="M276 184 L264 230" stroke="#18191C" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M364 184 L376 230" stroke="#18191C" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M292 184 L288 230" stroke="#111215" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M348 184 L352 230" stroke="#111215" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M272 198 L368 198" stroke="#1F2126" strokeWidth="2.4" />
            <path d="M284 185 L356 218" stroke="#17181C" strokeWidth="2" opacity="0.85" />
            <path d="M356 185 L284 218" stroke="#17181C" strokeWidth="2" opacity="0.85" />

            {/* Chair Molded Backrest Shell (Eames-style curved silhouette facing desk) */}
            <path
              d="M278 90 C286 78, 354 78, 362 90 C376 112, 388 158, 392 178 C393 185, 384 189, 368 191 C342 195, 298 195, 272 191 C256 189, 247 185, 248 178 C252 158, 264 112, 278 90 Z"
              fill="url(#chairShellGrad)"
            />
            {/* Soft Rim Lighting on Backrest Shell */}
            <path
              d="M278 90 C286 78, 354 78, 362 90 C376 112, 388 158, 392 178 C393 185, 384 189, 368 191 C342 195, 298 195, 272 191 C256 189, 247 185, 248 178 C252 158, 264 112, 278 90 Z"
              stroke="url(#chairRimSheen)"
              strokeWidth="1.5"
              fill="none"
            />
            {/* Subtle concave seat lower curve */}
            <path
              d="M255 180 C284 190, 356 190, 385 180"
              stroke="rgba(0,0,0,0.45)"
              strokeWidth="2"
              fill="none"
            />
          </svg>
        </div>
      </div>

      {/* BOTTOM EDITORIAL ANCHOR BAR (Left "Stories" Signature + Right Milestone Dots/Arrows) */}
      <div className="relative z-30 flex items-end justify-between gap-3 w-full min-w-0 shrink-0 pt-1">
        {/* Bottom-left Signature Block mirroring "Stories / Design, Living, Voyage" */}
        <div className="flex items-center gap-3 min-w-0 max-w-[42%] sm:max-w-[38%]">
          <div
            aria-hidden="true"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-[8px] shrink-0 shadow-sm transition-all duration-500"
            style={{
              background: `linear-gradient(135deg, ${activeCard.accentColor} 0%, #6366F1 55%, #38BDF8 100%)`,
            }}
          />
          <div className="flex flex-col min-w-0">
            <span className="typo-body font-normal leading-tight truncate" style={{ color: titleColor }}>
              {isEn ? 'Career Stories' : 'Hành trình sự nghiệp'}
            </span>
            <span className="typo-caption leading-snug truncate" style={{ color: mutedTextColor }}>
              {activeCard.yearBadge} · {activeCard.productSummary}
            </span>
          </div>
        </div>

        {/* Bottom-right Compact Step Dots + Details Action + Prev/Next */}
        <div className="flex items-center gap-2 shrink-0 ml-auto">
          <div
            className="hidden md:flex items-center gap-1.5 mr-1"
            role="tablist"
            aria-label={isEn ? 'Milestone slides' : 'Các mốc công tác'}
          >
            {roadmapCards.map((card, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={`story-step-${card.key}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`${card.yearBadge} · ${card.shortName}`}
                  title={`${card.yearBadge} · ${card.shortName}`}
                  onClick={() => goToIndex(idx)}
                  className="h-2 rounded-full transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                  style={{
                    width: isSelected ? '20px' : '7px',
                    background: isSelected
                      ? activeCard.accentColor
                      : isDarkTone
                        ? 'rgba(226, 232, 240, 0.30)'
                        : 'rgba(15, 23, 42, 0.22)',
                  }}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              SoundEngine.playTap?.();
              onSelectMilestone(activeCard.key, activeIdx);
            }}
            aria-label={isEn ? 'Open milestone profile' : 'Mở hồ sơ cột mốc'}
            title={isEn ? 'Open milestone profile' : 'Mở hồ sơ chi tiết cột mốc'}
            className="h-9 px-3 rounded-full inline-flex items-center gap-1.5 typo-caption font-semibold cursor-pointer transition-all duration-200 hover:opacity-100 opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] whitespace-nowrap shrink-0"
            style={{
              background: isDarkTone ? 'rgba(255, 255, 255, 0.10)' : 'rgba(255, 255, 255, 0.85)',
              color: titleColor,
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
            }}
          >
            <span>{isEn ? 'Details' : 'Chi tiết'}</span>
            <WebIcon name="arrow-up-right" className="w-3.5 h-3.5 shrink-0" />
          </button>

          <button
            type="button"
            onClick={handlePrev}
            aria-label={isEn ? 'Previous milestone' : 'Cột mốc trước'}
            className="w-9 h-9 rounded-full inline-flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
            style={{
              background: isDarkTone ? 'rgba(255, 255, 255, 0.10)' : 'rgba(255, 255, 255, 0.85)',
              color: titleColor,
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
            }}
          >
            <WebIcon name="arrow-left" className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label={isEn ? 'Next milestone' : 'Cột mốc tiếp theo'}
            className="w-9 h-9 rounded-full inline-flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
            style={{
              background: isDarkTone ? 'rgba(255, 255, 255, 0.10)' : 'rgba(255, 255, 255, 0.85)',
              color: titleColor,
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
            }}
          >
            <WebIcon name="arrow-right" className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
