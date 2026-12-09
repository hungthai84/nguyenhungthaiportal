'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { WebIcon } from '@/components/ui/WebIcon';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { BlurUpImage } from '@/components/ui/BlurUpImage';
import { resolveCompanyLogo } from '@/utils/companyBrandAssets';
import { normalizePlayableMp4Src } from '@/utils/videoPlayback';
import { HOME_VIDEO_1_SRC } from '../HomeView';
import { cn } from '@/lib/utils';

const DESK_PORTRAIT_VIDEO_SRC = normalizePlayableMp4Src(HOME_VIDEO_1_SRC);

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
  scaleDesc?: string;
  highlightText?: string;
  memoryImg?: string;
  kpis?: Array<{ label: string; percent: number; displayValue: string }>;
  tasksCount?: number;
  projectsCount?: number;
}

export interface ExperienceStoryGalleryViewProps {
  roadmapCards: StoryMilestoneCard[];
  activeKey: string;
  onActiveKeyChange?: (key: string) => void;
  onSelectMilestone: (key: string, idx: number) => void;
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

  const [isAutoOrbit360, setIsAutoOrbit360] = useState<boolean>(true);

  // Subtle 360° camera look-around state from pointer movement (normalized -1..+1)
  const [cameraLook, setCameraLook] = useState<{ yaw: number; pitch: number }>({ yaw: 0, pitch: 0 });

  const stageRef = useRef<HTMLDivElement | null>(null);
  const stageBodyRef = useRef<HTMLDivElement | null>(null);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 1120,
    height: 620,
  });
  const [stageBodyHeight, setStageBodyHeight] = useState<number>(0);
  const [dragDeltaX, setDragDeltaX] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStartXRef = useRef<number | null>(null);
  const dragDeltaRef = useRef<number>(0);
  const didDragRef = useRef<boolean>(false);
  const wheelCooldownRef = useRef<number>(0);

  const totalCards = roadmapCards.length;
  const activeCard = roadmapCards[activeIdx] || roadmapCards[0];

  // Observe container dimensions for responsive 360° studio proportions (max full height)
  useEffect(() => {
    const el = stageRef.current;
    const bodyEl = stageBodyRef.current;
    if (!el) return;
    const measure = () => {
      if (el.clientWidth > 0 && el.clientHeight > 0) {
        setStageSize({ width: el.clientWidth, height: el.clientHeight });
      }
      if (bodyEl && bodyEl.clientHeight > 0) {
        setStageBodyHeight(bodyEl.clientHeight);
      }
    };
    measure();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(measure);
      ro.observe(el);
      if (bodyEl) ro.observe(bodyEl);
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

  // 360° Auto-Orbit across all 8 milestones (runs right-to-left smoothly every 15s)
  useEffect(() => {
    if (!isAutoOrbit360 || isDragging || totalCards <= 1) return;
    const timer = window.setInterval(() => {
      const next = (activeIdx + 1) % totalCards;
      const target = roadmapCards[next];
      if (target) onActiveKeyChange?.(target.key);
    }, 15000);
    return () => window.clearInterval(timer);
  }, [isAutoOrbit360, isDragging, activeIdx, totalCards, roadmapCards, onActiveKeyChange]);

  // Keyboard navigation (ArrowLeft / ArrowRight)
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
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePrev, handleNext]);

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

  // Responsive card geometry — stretch card height to max full available stage body height
  const stageWidth = stageSize.width;
  const stageHeight = stageSize.height;
  const isCompactStage = stageWidth < 640;

  const fullStageWidth = Math.max(260, stageWidth - (isCompactStage ? 16 : 24));
  const cardWidth = Math.max(232, Math.round(fullStageWidth / (isCompactStage ? 1.24 : 3)));
  const cardHeight =
    stageBodyHeight > 180
      ? Math.max(260, Math.round(stageBodyHeight - 4))
      : Math.max(260, Math.round(stageHeight - (isCompactStage ? 74 : 82)));

  const cardGap = isCompactStage ? 14 : 20;
  const stride = cardWidth + cardGap;

  // Room + Card surfaces inherit active UMS material physics seamlessly
  const roomBackdropStyle: React.CSSProperties = {
    background: 'transparent',
  };

  const cardSurfaceStyle: React.CSSProperties = {};

  const titleColor = 'var(--text-heading, var(--text-primary))';
  const subtitleColor = 'var(--text-secondary)';
  const mutedTextColor = 'var(--text-muted, var(--text-secondary))';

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
        'absolute inset-0 w-full h-full max-w-full max-h-full min-w-full min-h-full flex-1 flex flex-col justify-between overflow-hidden rounded-[inherit] select-none px-2 sm:px-3 pt-2 sm:pt-2.5 pb-2 sm:pb-2.5 transition-colors duration-500 box-border',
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

      {/* LAYER 2 (MIDGROUND): 360° SPATIAL STORY WALL (MAX FULL HEIGHT) */}
      <div
        ref={stageBodyRef}
        className="relative z-20 flex-1 min-h-0 w-full h-full flex items-center justify-center overflow-visible py-0.5"
        style={{
          perspective: '1380px',
          perspectiveOrigin: '50% 48%',
        }}
      >
        <motion.div
          key="story-360-wall-mode"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.35, ease: EASE_SMOOTH }}
              className="relative w-full h-full flex items-center justify-center overflow-visible"
              style={{
                minHeight: `${cardHeight}px`,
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
                const headerLogos =
                  card.logos && card.logos.length > 0
                    ? card.logos
                    : [{ src: card.logo, fallback: card.logo, alt: card.shortName }];

                // 360° Cylindrical Spatial Coordinates:
                // Center card fills maximum full width and height; adjacent cards orbit smoothly.
                const dragNormalized = dragDeltaX / Math.max(180, stride);
                const effectiveOffset = offset + dragNormalized;
                const absEffective = Math.abs(effectiveOffset);

                const translateX = effectiveOffset * stride;
                const translateZ = isCenter
                  ? 0
                  : -Math.min(340, absEffective * absEffective * 38);
                const rotateY = Math.max(-52, Math.min(52, -effectiveOffset * 10.5));
                const cardScale = isCenter
                  ? 1
                  : Math.max(0.86, 1 - absEffective * 0.06);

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

                    {/* Inner Card Shell — Layout matching reference image while keeping active theme/material colors */}
                    <div
                      data-section-card="true"
                      className="exp-story-card relative w-full h-full max-w-full max-h-full rounded-[var(--radius-card,14px)] border overflow-hidden flex flex-col justify-between transition-transform duration-300"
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
                      {/* 0. TOP CENTER PERIOD STATUS TAB + DIAMOND POINTER */}
                      <div className="relative z-20 flex flex-col items-center justify-start w-full shrink-0 px-4">
                        <div
                          data-mini-card="true"
                          className="mini-card max-w-full px-3 py-0.5 rounded-b-xl border-x border-b inline-flex items-center justify-center gap-1.5 text-[11px] font-bold leading-tight truncate"
                          style={{
                            color: titleColor,
                            borderColor: `color-mix(in srgb, ${cardAccent} 38%, var(--border-subcard, rgba(148,163,184,0.28)))`,
                          }}
                        >
                          <WebIcon
                            name="calendar"
                            className="w-3 h-3 shrink-0"
                            style={{ color: cardAccent }}
                          />
                          <span className="truncate tabular-nums">
                            {card.period || card.cardYearLabel || card.yearBadge} -{' '}
                            {isCenter ? (isEn ? 'Viewing' : 'Đang xem') : isEn ? 'View' : 'Xem'}
                          </span>
                        </div>
                        <span
                          aria-hidden="true"
                          className="w-2 h-2 rotate-45 -mt-0.5 shrink-0"
                          style={{ background: cardAccent }}
                        />
                      </div>

                      {/* 1. HEADER: YEAR + 360° PILL ON LEFT, OVERLAPPING CIRCULAR LOGOS ON RIGHT, PERIOD SUBTITLE & SHORT ACCENT LINE */}
                      <div className="relative z-20 flex flex-col gap-1 px-3.5 pt-1 pb-1.5 shrink-0">
                        <div className="flex items-center justify-between gap-2 min-w-0">
                          {/* Left: Calendar Icon + Year Title + 360° Toggle Pill */}
                          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                            <WebIcon
                              name="calendar"
                              className="w-4 h-4 sm:w-5 sm:h-5 shrink-0"
                              style={{ color: cardAccent }}
                            />
                            <h3
                              className="text-lg sm:text-xl font-extrabold tracking-tight leading-none m-0 whitespace-nowrap tabular-nums"
                              style={{ color: titleColor }}
                            >
                              {card.yearBadge}
                            </h3>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                SoundEngine.playTap?.();
                                setIsAutoOrbit360((prev) => !prev);
                              }}
                              aria-pressed={isAutoOrbit360}
                              title={
                                isAutoOrbit360
                                  ? isEn
                                    ? 'Pause 360° rotation'
                                    : 'Dừng xoay 360°'
                                  : isEn
                                    ? 'Auto rotate 360°'
                                    : 'Tự động xoay vòng 360°'
                              }
                              data-mini-card="true"
                              className="mini-card inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-bold shrink-0 cursor-pointer transition-transform hover:scale-105"
                              style={{
                                color: titleColor,
                                borderColor: `color-mix(in srgb, ${cardAccent} 42%, var(--border-subcard, rgba(148,163,184,0.3)))`,
                              }}
                            >
                              <WebIcon
                                name={isAutoOrbit360 ? 'rotate-cw' : 'pause'}
                                className="w-3.5 h-3.5 shrink-0"
                                style={{ color: cardAccent }}
                              />
                              <span className="tabular-nums">360°</span>
                            </button>
                          </div>

                          {/* Right: Overlapping Circular Brand Logos */}
                          <div className="flex items-center shrink-0">
                            {headerLogos.map((ecoLogo, ecoIdx) => (
                              <span
                                key={`${card.key}-hdr-logo-${ecoIdx}`}
                                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 border p-0.5 overflow-hidden flex items-center justify-center -ml-2 first:ml-0 shadow-xs shrink-0"
                                style={{
                                  borderColor: `color-mix(in srgb, ${cardAccent} 50%, var(--border-subcard, rgba(148,163,184,0.35)))`,
                                  zIndex: ecoIdx + 1,
                                }}
                                title={ecoLogo.alt}
                              >
                                <BlurUpImage
                                  src={ecoLogo.src}
                                  fallbackSrc={ecoLogo.fallback || card.logo}
                                  alt={ecoLogo.alt}
                                  variant="contain"
                                  draggable={false}
                                  className="w-full h-full object-contain rounded-full select-none pointer-events-none"
                                />
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Period + Tenure Row */}
                        <div
                          className="flex items-center gap-1.5 text-xs font-bold tabular-nums truncate"
                          style={{ color: subtitleColor }}
                        >
                          <WebIcon name="calendar" className="w-3.5 h-3.5 shrink-0 opacity-80" />
                          <span className="truncate">
                            {card.period || card.cardYearLabel || shortYear}
                            {card.tenure ? ` · ${card.tenure}` : ''}
                          </span>
                        </div>

                        {/* Short Horizontal Accent Line on Left */}
                        <div
                          aria-hidden="true"
                          className="w-28 sm:w-36 h-[2.5px] rounded-full mt-0.5"
                          style={{ background: cardAccent }}
                        />
                      </div>

                      {/* 2. MIDDLE 4 STACKED INFO SUB-CARDS (Company, Chức vụ, Quản lý, Giới thiệu) */}
                      <div className="relative z-20 flex flex-col gap-1.5 px-3.5 py-1 shrink-0">
                        {/* Box 1: Small Circular Logo on Top-Left + Company Full Name Below */}
                        <div
                          data-mini-card="true"
                          className="mini-card rounded-[var(--radius-subcard,12px)] border px-3 py-1.5 flex flex-col items-start justify-center gap-1 min-w-0"
                        >
                          <div
                            className="w-6 h-6 rounded-full bg-white/95 border p-0.5 overflow-hidden flex items-center justify-center shrink-0 shadow-2xs"
                            style={{
                              borderColor: `color-mix(in srgb, ${cardAccent} 42%, var(--border-subcard, rgba(148,163,184,0.3)))`,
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
                          <p
                            className="text-sm sm:text-[15px] font-medium leading-snug m-0 truncate w-full"
                            style={{ color: titleColor }}
                            title={card.shortName}
                          >
                            {card.shortName}
                          </p>
                        </div>

                        {/* Box 2: Chức vụ */}
                        <div
                          data-mini-card="true"
                          className="mini-card rounded-[var(--radius-subcard,10px)] border px-3 py-1.5 flex items-center gap-2 min-w-0"
                        >
                          <WebIcon
                            name="user-check"
                            className="w-4 h-4 shrink-0"
                            style={{ color: cardAccent }}
                          />
                          <div className="text-xs sm:text-[13px] leading-snug truncate min-w-0 flex-1">
                            <span className="font-bold" style={{ color: subtitleColor }}>
                              {isEn ? 'Role: ' : 'Chức vụ: '}
                            </span>
                            <span
                              className="font-bold"
                              style={{ color: cardAccent }}
                              title={card.roleTitle || card.roleSummary}
                            >
                              {card.roleTitle || card.roleSummary}
                            </span>
                          </div>
                        </div>

                        {/* Box 3: Quản lý */}
                        <div
                          data-mini-card="true"
                          className="mini-card rounded-[var(--radius-subcard,10px)] border px-3 py-1.5 flex items-center gap-2 min-w-0"
                        >
                          <WebIcon
                            name="users"
                            className="w-4 h-4 shrink-0"
                            style={{ color: cardAccent }}
                          />
                          <div className="text-xs sm:text-[13px] leading-snug truncate min-w-0 flex-1">
                            <span className="font-bold" style={{ color: subtitleColor }}>
                              {isEn ? 'Manage: ' : 'Quản lý: '}
                            </span>
                            <span
                              className="font-medium tabular-nums"
                              style={{ color: titleColor }}
                              title={card.headcountLabel || card.scaleDesc}
                            >
                              {card.headcountLabel || card.scaleDesc}
                            </span>
                          </div>
                        </div>

                        {/* Box 4: Giới thiệu */}
                        <div
                          data-mini-card="true"
                          className="mini-card rounded-[var(--radius-subcard,12px)] border px-3 py-1.5 flex items-start gap-2 min-w-0"
                        >
                          <WebIcon
                            name="info"
                            className="w-4 h-4 shrink-0 mt-0.5"
                            style={{ color: cardAccent }}
                          />
                          <p
                            className="text-xs sm:text-[13px] leading-snug line-clamp-2 m-0 min-w-0 flex-1"
                            style={{ color: subtitleColor }}
                            title={card.description || card.highlightText}
                          >
                            <strong className="font-bold" style={{ color: titleColor }}>
                              {isEn ? 'Intro: ' : 'Giới thiệu: '}
                            </strong>
                            <span>{card.description || card.highlightText}</span>
                          </p>
                        </div>
                      </div>

                      {/* 3. BOTTOM ROUNDED VISUAL BANNER IMAGE */}
                      <div className="relative z-20 px-3.5 pb-3 pt-1 flex-1 min-h-[84px] flex flex-col">
                        <div
                          className="relative w-full h-full flex-1 min-h-0 rounded-[var(--radius-subcard,14px)] overflow-hidden border"
                          style={{
                            borderColor: 'var(--border-subcard, rgba(148, 163, 184, 0.24))',
                          }}
                        >
                          <BlurUpImage
                            src={cardImg}
                            fallbackSrc={card.logo || resolveCompanyLogo(card.shortName)}
                            alt={card.shortName}
                            variant="cover"
                            priority={isCenter ? 'eager' : 'lazy'}
                            draggable={false}
                            className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105 select-none pointer-events-none"
                          />
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </motion.div>
      </div>

      {/* LAYER 3 (FOREGROUND WORKSPACE PROP): SUBTLE STUDIO DESK + SHELL CHAIR BEHIND FULL-HEIGHT CARDS */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-center overflow-visible opacity-35"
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
              <linearGradient id="surfaceBodyGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#262930" />
                <stop offset="48%" stopColor="#14161A" />
                <stop offset="100%" stopColor="#090A0D" />
              </linearGradient>
              <linearGradient id="surfaceBaseGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2C3038" />
                <stop offset="45%" stopColor="#17191E" />
                <stop offset="100%" stopColor="#0B0C0F" />
              </linearGradient>
              <linearGradient id="surfaceScreenGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#0F172A" />
                <stop offset="52%" stopColor="#1E293B" />
                <stop offset="100%" stopColor="#0C4A6E" />
              </linearGradient>
              <linearGradient id="surfaceGlareGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
                <stop offset="42%" stopColor="rgba(255,255,255,0.04)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>
              <linearGradient id="portraitFrameGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2B2E35" />
                <stop offset="55%" stopColor="#17191E" />
                <stop offset="100%" stopColor="#0D0E12" />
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

            {/* Left of Desk: Personal Portrait Photo Frame ("Khung hình của mình") */}
            <g id="desk-personal-photo-frame" transform="translate(116, 20)">
              {/* Contact shadow on white tabletop */}
              <ellipse cx="32" cy="76" rx="34" ry="3.2" fill="rgba(15, 23, 42, 0.24)" filter="url(#softStudioShadow)" />
              {/* Subtle angled rear easel stand */}
              <polygon points="61,38 71,76 65,76 58,42" fill="#1F2228" opacity="0.85" />
              {/* Outer Matte Black Studio Frame */}
              <rect
                x="0"
                y="2"
                width="64"
                height="74"
                rx="3.5"
                fill="url(#portraitFrameGrad)"
                stroke="#3A3F4B"
                strokeWidth="0.9"
              />
              {/* Crisp Museum Passe-partout White Mat */}
              <rect x="5" y="7" width="54" height="64" rx="1.5" fill="#F8FAFC" />
              {/* Personal Portrait Window */}
              <rect x="9.5" y="11.5" width="45" height="52" rx="1" fill="#0F172A" />
              <foreignObject x="9.5" y="11.5" width="45" height="52">
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    overflow: 'hidden',
                    borderRadius: '1px',
                    background: 'linear-gradient(160deg, #1E293B 0%, #0F172A 100%)',
                  }}
                >
                  <video
                    src={DESK_PORTRAIT_VIDEO_SRC}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center top',
                      display: 'block',
                    }}
                  />
                </div>
              </foreignObject>
              {/* Subtle glass diagonal reflection highlight */}
              <polygon
                points="9.5,11.5 34,11.5 18,63.5 9.5,63.5"
                fill="url(#surfaceGlareGrad)"
              />
              <rect
                x="9.5"
                y="11.5"
                width="45"
                height="52"
                rx="1"
                fill="none"
                stroke="rgba(15, 23, 42, 0.16)"
                strokeWidth="0.7"
              />
              {/* Minimal signature brass line on bottom mat */}
              <line x1="22" y1="67.5" x2="42" y2="67.5" stroke="#B45309" strokeWidth="1" opacity="0.65" />
            </g>

            {/* Center of Desk: Matte Black Microsoft Surface Book Laptop */}
            <g id="desk-surface-book-black" transform="translate(216, 12)">
              {/* Contact shadow on tabletop */}
              <ellipse cx="76" cy="84.5" rx="76" ry="3.4" fill="rgba(15, 23, 42, 0.28)" filter="url(#softStudioShadow)" />

              {/* 3:2 Tall Matte Black Magnesium PixelSense Display Lid */}
              <rect
                x="12"
                y="2"
                width="128"
                height="73"
                rx="4"
                fill="url(#surfaceBodyGrad)"
                stroke="#3A3F4B"
                strokeWidth="1"
              />
              {/* Top machined anodized rim glint */}
              <line x1="16" y1="2.8" x2="136" y2="2.8" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8" />
              {/* IR Windows Hello webcam dot */}
              <circle cx="76" cy="4.8" r="0.85" fill="#475569" />

              {/* Illuminated PixelSense Screen Area */}
              <rect x="16.5" y="6.8" width="119" height="63.5" rx="1.4" fill="url(#surfaceScreenGrad)" />
              {/* Subtle ambient executive dashboard UI on screen */}
              <rect x="21" y="11" width="32" height="18" rx="2" fill="rgba(56, 189, 248, 0.16)" stroke="rgba(56, 189, 248, 0.28)" strokeWidth="0.6" />
              <rect x="57" y="11" width="74" height="18" rx="2" fill="rgba(255, 255, 255, 0.08)" stroke="rgba(255, 255, 255, 0.14)" strokeWidth="0.6" />
              <rect x="21" y="33" width="62" height="28" rx="2" fill="rgba(255, 255, 255, 0.07)" stroke="rgba(255, 255, 255, 0.12)" strokeWidth="0.6" />
              <rect x="87" y="33" width="44" height="28" rx="2" fill="rgba(99, 102, 241, 0.16)" stroke="rgba(129, 140, 248, 0.25)" strokeWidth="0.6" />
              {/* Mini chart curve inside screen */}
              <path d="M25 53 L36 46 L48 49 L62 39 L78 42" stroke="#38BDF8" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.82" />
              {/* Minimal centered taskbar */}
              <rect x="54" y="66.2" width="44" height="2.4" rx="1.2" fill="rgba(248, 250, 252, 0.28)" />
              {/* Crisp diagonal glass glare on PixelSense display */}
              <polygon points="16.5,6.8 68,6.8 34,70.3 16.5,70.3" fill="url(#surfaceGlareGrad)" />

              {/* Signature Surface Book Dynamic Fulcrum Hinge (Ribbed Matte Black) */}
              <rect
                x="20"
                y="74"
                width="112"
                height="5.4"
                rx="1.8"
                fill="#111317"
                stroke="#3A3F4B"
                strokeWidth="0.7"
              />
              <line x1="24" y1="75.3" x2="128" y2="75.3" stroke="rgba(255,255,255,0.22)" strokeWidth="0.6" />
              <line x1="36" y1="74.2" x2="36" y2="79.2" stroke="#2D313A" strokeWidth="1" />
              <line x1="52" y1="74.2" x2="52" y2="79.2" stroke="#2D313A" strokeWidth="1" />
              <line x1="68" y1="74.2" x2="68" y2="79.2" stroke="#2D313A" strokeWidth="1" />
              <line x1="84" y1="74.2" x2="84" y2="79.2" stroke="#2D313A" strokeWidth="1" />
              <line x1="100" y1="74.2" x2="100" y2="79.2" stroke="#2D313A" strokeWidth="1" />
              <line x1="116" y1="74.2" x2="116" y2="79.2" stroke="#2D313A" strokeWidth="1" />

              {/* Matte Black Anodized Magnesium Keyboard Base Deck */}
              <polygon
                points="10,78.5 142,78.5 152,83.5 0,83.5"
                fill="url(#surfaceBaseGrad)"
                stroke="#343944"
                strokeWidth="0.7"
              />
              {/* Subtle keyboard recess strip */}
              <polygon points="22,79.6 130,79.6 135,82 17,82" fill="#0B0C0F" opacity="0.85" />
              {/* Front machined black chassis lip resting flush on tabletop */}
              <rect x="0" y="83" width="152" height="2.4" rx="1" fill="#101216" />
              <line x1="4" y1="83.4" x2="148" y2="83.4" stroke="rgba(255,255,255,0.16)" strokeWidth="0.6" />
              {/* Center thumb notch */}
              <rect x="66" y="83.2" width="20" height="1.1" rx="0.5" fill="#2A2E36" />
            </g>

            {/* Copper Planter & Blue Botanical Leaves on Right Third of Desk */}
            <g transform="translate(418, 8)">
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
