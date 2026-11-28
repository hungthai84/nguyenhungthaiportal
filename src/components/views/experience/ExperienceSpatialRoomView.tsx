import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { WebIcon } from '@/components/ui/WebIcon';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { formatCardTitle } from '@/lib/utils';
import type { RoadmapCardItem } from './ExperienceSliderView';

export interface ExperienceSpatialRoomViewProps {
  roadmapCards: RoadmapCardItem[];
  activeKey: string;
  onSelectMilestone: (key: string, idx: number) => void;
  isDarkSurface: boolean;
  isWalnutWood?: boolean;
  isDarkLeather?: boolean;
  isBrownLeather?: boolean;
  onSwitchToSlider?: () => void;
}

type CategoryFilter = 'all' | 'telecom' | 'tech' | 'finance';

function getMilestoneCategory(key: string): Exclude<CategoryFilter, 'all'> {
  if (key === '2002' || key === '2007' || key === '2011') return 'telecom';
  if (key === '2016' || key === '2018' || key === '2023') return 'finance';
  return 'tech';
}

function getCategoryLabel(cat: CategoryFilter): string {
  switch (cat) {
    case 'telecom':
      return 'Viễn thông';
    case 'tech':
      return 'Công nghệ & CX';
    case 'finance':
      return 'Tài chính & FinTech';
    case 'all':
    default:
      return 'Tất cả (360°)';
  }
}

function normalizeSignedDeg(deg: number): number {
  let a = ((deg + 180) % 360 + 360) % 360 - 180;
  if (a === -180) a = 180;
  return a;
}

function normalizePositiveDeg(deg: number): number {
  return ((Math.round(-deg) % 360) + 360) % 360;
}

export const ExperienceSpatialRoomView: React.FC<ExperienceSpatialRoomViewProps> = ({
  roadmapCards,
  activeKey,
  onSelectMilestone,
  isDarkSurface,
  onSwitchToSlider,
}) => {
  const count = Math.max(1, roadmapCards.length);
  const stepAngle = 360 / count; // 45 deg for 8 milestones

  const initialIdx = useMemo(() => {
    const found = roadmapCards.findIndex((c) => c.key === activeKey);
    return found >= 0 ? found : 0;
  }, [roadmapCards, activeKey]);

  const [focusedIdx, setFocusedIdx] = useState<number>(initialIdx);
  const [rotationDeg, setRotationDeg] = useState<number>(-initialIdx * stepAngle);
  const [isAutoRotating, setIsAutoRotating] = useState<boolean>(false);
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [roomTilt, setRoomTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 1200, h: 680 });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragStartXRef = useRef<number | null>(null);
  const dragStartRotRef = useRef<number>(0);
  const didDragMoveRef = useRef<boolean>(false);
  const lastWheelRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  // Measure room viewport for responsive 3D cylindrical radius
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ w: rect.width, h: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Sync when external activeKey changes
  useEffect(() => {
    const idx = roadmapCards.findIndex((c) => c.key === activeKey);
    if (idx >= 0 && !isDragging && !isAutoRotating) {
      setFocusedIdx(idx);
      setRotationDeg((prev) => {
        const target = -idx * stepAngle;
        const diff = normalizeSignedDeg(target - prev);
        return prev + diff;
      });
    }
  }, [activeKey, roadmapCards, stepAngle, isDragging, isAutoRotating]);

  // Compute nearest front card index from current 360° angle
  useEffect(() => {
    const rawIdx = Math.round(-rotationDeg / stepAngle);
    const wrapped = ((rawIdx % count) + count) % count;
    if (wrapped !== focusedIdx) {
      setFocusedIdx(wrapped);
    }
  }, [rotationDeg, stepAngle, count, focusedIdx]);

  // Continuous 360° auto-rotation around the spatial room
  useEffect(() => {
    if (!isAutoRotating || isDragging) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }
    let lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, now - lastTime);
      lastTime = now;
      setRotationDeg((prev) => prev - dt * 0.011);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isAutoRotating, isDragging]);

  const snapToCardIndex = useCallback(
    (targetIdx: number) => {
      const clamped = ((targetIdx % count) + count) % count;
      setFocusedIdx(clamped);
      setRotationDeg((prev) => {
        const desired = -clamped * stepAngle;
        const delta = normalizeSignedDeg(desired - prev);
        return prev + delta;
      });
    },
    [count, stepAngle]
  );

  const rotateByStep = useCallback(
    (dir: -1 | 1) => {
      SoundEngine.playTap();
      setIsAutoRotating(false);
      setRotationDeg((prev) => {
        const snappedBase = Math.round(prev / stepAngle) * stepAngle;
        return snappedBase - dir * stepAngle;
      });
    },
    [stepAngle]
  );

  const handleCategoryClick = (cat: CategoryFilter) => {
    SoundEngine.playTap();
    setActiveCategory(cat);
    setIsAutoRotating(false);
    if (cat === 'all') return;
    const firstMatchIdx = roadmapCards.findIndex((c) => getMilestoneCategory(c.key) === cat);
    if (firstMatchIdx >= 0) {
      snapToCardIndex(firstMatchIdx);
    }
  };

  // Pointer drag to rotate 360° freely around the room
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-no-room-drag="true"]')) return;
    dragStartXRef.current = e.clientX;
    dragStartRotRef.current = rotationDeg;
    didDragMoveRef.current = false;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        setRoomTilt({ x: nx, y: ny });
      }
    }

    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 6) {
      didDragMoveRef.current = true;
      if (isAutoRotating) setIsAutoRotating(false);
    }
    const sensitivity = stageSize.w < 640 ? 0.34 : 0.24;
    setRotationDeg(dragStartRotRef.current + dx * sensitivity);
  };

  const handlePointerUpOrCancel = () => {
    if (dragStartXRef.current === null) return;
    const moved = didDragMoveRef.current;
    dragStartXRef.current = null;
    setIsDragging(false);
    if (moved && !isAutoRotating) {
      setRotationDeg((prev) => Math.round(prev / (stepAngle / 2)) * (stepAngle / 2));
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey) return;
    const dominant = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(dominant) < 12) return;
    const now = Date.now();
    if (now - lastWheelRef.current < 220) return;
    lastWheelRef.current = now;
    setIsAutoRotating(false);
    const dir = dominant > 0 ? 1 : -1;
    SoundEngine.playTap();
    setRotationDeg((prev) => prev - dir * (stepAngle * 0.5));
  };

  const activeCard = roadmapCards[focusedIdx] || roadmapCards[0];
  const activeHex = (isDarkSurface && activeCard?.darkAccentColor) || activeCard?.accentColor || '#6366f1';
  const activeCompanyName =
    activeCard?.shortName ||
    [activeCard?.companyLine1, activeCard?.companyLine2].filter(Boolean).join(' ') ||
    'Hành trình 22+ năm';
  const compassAngle = normalizePositiveDeg(rotationDeg);

  // Responsive 3D cylindrical ring geometry
  const isMobile = stageSize.w < 640;
  const isTablet = stageSize.w >= 640 && stageSize.w < 1024;
  const cardW = isMobile ? 210 : isTablet ? 236 : Math.min(268, Math.max(228, Math.round(stageSize.w * 0.22)));
  const cardH = isMobile ? 286 : isTablet ? 320 : Math.min(358, Math.max(300, Math.round(stageSize.h * 0.52)));
  const radiusX = isMobile
    ? Math.max(220, Math.round(stageSize.w * 0.54))
    : isTablet
      ? Math.max(360, Math.round(stageSize.w * 0.48))
      : Math.max(470, Math.min(640, Math.round(stageSize.w * 0.5)));
  const radiusZ = isMobile ? 210 : isTablet ? 290 : 360;

  return (
    <div
      ref={containerRef}
      id="experience-spatial-room-view"
      data-spatial-theme={isDarkSurface ? 'dark' : 'light'}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUpOrCancel}
      onPointerCancel={handlePointerUpOrCancel}
      onPointerLeave={() => {
        handlePointerUpOrCancel();
        setRoomTilt({ x: 0, y: 0 });
      }}
      onWheel={handleWheel}
      className="exp-spatial-room relative w-full h-full min-h-[540px] flex flex-col justify-between overflow-hidden select-none font-play rounded-[inherit] cursor-grab active:cursor-grabbing"
      style={{
        background: isDarkSurface
          ? 'radial-gradient(120% 90% at 50% 28%, #1e293b 0%, #0f172a 58%, #090d16 100%)'
          : 'radial-gradient(115% 88% at 50% 24%, #f7f8fa 0%, #eceef2 58%, #dfe3e9 100%)',
        color: isDarkSurface ? '#f8fafc' : '#1e293b',
      }}
    >
      <style>{`
        .exp-spatial-room {
          touch-action: pan-y;
        }
        .exp-spatial-wall-grid {
          background-image: ${
            isDarkSurface
              ? 'radial-gradient(rgba(148, 163, 184, 0.14) 1px, transparent 1px)'
              : 'radial-gradient(rgba(15, 23, 42, 0.08) 1px, transparent 1px)'
          };
          background-size: 24px 24px;
        }
        .exp-spatial-card-dotgrid {
          background-image: ${
            isDarkSurface
              ? 'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)'
              : 'linear-gradient(to right, rgba(15,23,42,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.035) 1px, transparent 1px)'
          };
          background-size: 10px 10px;
        }
      `}</style>

      {/* =================================================================== */}
      {/* 1. 360° ARCHITECTURAL STUDIO WALL, PANORAMIC HORIZON & FLOOR        */}
      {/* =================================================================== */}
      <div
        aria-hidden="true"
        className="exp-spatial-wall-grid pointer-events-none absolute inset-0 z-0 transition-transform duration-300 ease-out"
        style={{
          backgroundPosition: `${Math.round(rotationDeg * 2.4)}px ${Math.round(-roomTilt.y * 18)}px`,
        }}
      />

      {/* Subtle architectural wall molding & studio floor horizon line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[27%] z-0"
        style={{
          background: isDarkSurface
            ? 'linear-gradient(180deg, rgba(15, 23, 42, 0) 0%, rgba(15, 23, 42, 0.65) 28%, rgba(9, 13, 22, 0.94) 100%)'
            : 'linear-gradient(180deg, rgba(226, 230, 236, 0) 0%, rgba(220, 225, 232, 0.72) 28%, rgba(210, 215, 223, 0.96) 100%)',
          borderTop: isDarkSurface
            ? '1px solid rgba(148, 163, 184, 0.12)'
            : '1px solid rgba(15, 23, 42, 0.06)',
        }}
      />

      {/* Ambient studio overhead skylight glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[78%] h-64 rounded-full blur-3xl z-0"
        style={{
          background: isDarkSurface
            ? `radial-gradient(circle, ${activeHex}28 0%, transparent 72%)`
            : `radial-gradient(circle, rgba(255, 255, 255, 0.92) 0%, ${activeHex}18 55%, transparent 78%)`,
        }}
      />

      {/* =================================================================== */}
      {/* 2. TOP AMBIENT BAR (Inspired by "Friday, 10 aug · 22°, living room") */}
      {/* =================================================================== */}
      <header
        data-no-room-drag="true"
        className="relative z-30 w-full flex flex-wrap items-center justify-between gap-2 px-4 sm:px-7 pt-3.5 sm:pt-5 pb-2"
      >
        {/* Top-Left: Active Milestone Period & 360° Spatial Room Telemetry */}
        <div className="flex items-center gap-3 sm:gap-5 text-xs sm:text-[13px] font-medium tracking-wide">
          <span
            className="font-semibold tabular-nums"
            style={{ color: isDarkSurface ? '#e2e8f0' : '#334155' }}
          >
            {activeCard?.period || `Năm ${activeCard?.yearBadge || '2002 - 2026+'}`}
          </span>

          <span
            className="inline-flex items-center gap-1.5"
            style={{ color: isDarkSurface ? '#94a3b8' : '#64748b' }}
          >
            <WebIcon name="compass" className="w-3.5 h-3.5 opacity-80" />
            <span className="tabular-nums">
              {compassAngle}°, Không gian 360°
            </span>
          </span>

          <span
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
            style={{
              background: isDarkSurface ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.06)',
              color: isDarkSurface ? '#cbd5e1' : '#475569',
            }}
          >
            <WebIcon name="move" className="w-3 h-3" />
            <span>Kéo chuột hoặc lăn để xoay 360°</span>
          </span>
        </div>

        {/* Top-Right: Category Navigation ("Stories / Schedule / Habitat" style) + 360° Controls */}
        <nav
          aria-label="Bộ lọc không gian kinh nghiệm"
          className="flex flex-wrap items-center gap-1.5 sm:gap-3"
        >
          {(['all', 'telecom', 'tech', 'finance'] as CategoryFilter[]).map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                className="px-2.5 py-1 rounded-full text-xs sm:text-[13px] font-medium transition-all cursor-pointer"
                style={{
                  background: isSelected
                    ? isDarkSurface
                      ? 'rgba(255, 255, 255, 0.14)'
                      : 'rgba(15, 23, 42, 0.09)'
                    : 'transparent',
                  color: isSelected
                    ? isDarkSurface
                      ? '#ffffff'
                      : '#0f172a'
                    : isDarkSurface
                      ? '#94a3b8'
                      : '#64748b',
                  fontWeight: isSelected ? 700 : 500,
                }}
              >
                {getCategoryLabel(cat)}
              </button>
            );
          })}

          {/* Auto-Rotate 360° Toggle */}
          <button
            type="button"
            onClick={() => {
              SoundEngine.playTap();
              setIsAutoRotating((v) => !v);
            }}
            title="Tự động xoay vòng 360° quanh căn phòng"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer"
            style={{
              background: isAutoRotating
                ? activeHex
                : isDarkSurface
                  ? 'rgba(255,255,255,0.08)'
                  : 'rgba(15,23,42,0.06)',
              color: isAutoRotating ? '#ffffff' : isDarkSurface ? '#e2e8f0' : '#334155',
            }}
          >
            <WebIcon name="refresh-cw" className={`w-3.5 h-3.5 ${isAutoRotating ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isAutoRotating ? 'Đang xoay 360°' : 'Tự xoay 360°'}</span>
          </button>

          {/* Optional Switch to Classic Slider View */}
          {onSwitchToSlider && (
            <button
              type="button"
              onClick={() => {
                SoundEngine.playTap();
                onSwitchToSlider();
              }}
              title="Chuyển sang giao diện Slider cổ điển"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer"
              style={{
                background: isDarkSurface ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)',
                color: isDarkSurface ? '#cbd5e1' : '#475569',
              }}
            >
              <WebIcon name="layers" className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Dạng Slider</span>
            </button>
          )}
        </nav>
      </header>

      {/* =================================================================== */}
      {/* 3. 360° CYLINDRICAL 3D GALLERY STAGE (8 Portrait Cards in 3D Space) */}
      {/* =================================================================== */}
      <div
        className="relative z-20 flex-1 min-h-[300px] w-full flex items-center justify-center"
        style={{
          perspective: '1500px',
          perspectiveOrigin: `${50 - roomTilt.x * 8}% ${46 - roomTilt.y * 6}%`,
        }}
      >
        {/* Left / Right 360° Spatial Rotation Arrows */}
        <button
          type="button"
          data-no-room-drag="true"
          onClick={() => rotateByStep(-1)}
          aria-label="Xoay không gian sang trái"
          title="Xoay không gian sang trái"
          className="absolute left-2.5 sm:left-5 z-40 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-md"
          style={{
            background: isDarkSurface ? 'rgba(15, 23, 42, 0.72)' : 'rgba(255, 255, 255, 0.86)',
            border: isDarkSurface
              ? '1px solid rgba(255, 255, 255, 0.16)'
              : '1px solid rgba(15, 23, 42, 0.08)',
            color: isDarkSurface ? '#f8fafc' : '#1e293b',
            backdropFilter: 'blur(10px)',
          }}
        >
          <WebIcon name="chevron-left" className="w-5 h-5" />
        </button>

        <button
          type="button"
          data-no-room-drag="true"
          onClick={() => rotateByStep(1)}
          aria-label="Xoay không gian sang phải"
          title="Xoay không gian sang phải"
          className="absolute right-2.5 sm:right-5 z-40 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-md"
          style={{
            background: isDarkSurface ? 'rgba(15, 23, 42, 0.72)' : 'rgba(255, 255, 255, 0.86)',
            border: isDarkSurface
              ? '1px solid rgba(255, 255, 255, 0.16)'
              : '1px solid rgba(15, 23, 42, 0.08)',
            color: isDarkSurface ? '#f8fafc' : '#1e293b',
            backdropFilter: 'blur(10px)',
          }}
        >
          <WebIcon name="chevron-right" className="w-5 h-5" />
        </button>

        {/* 3D Ring Container */}
        <div
          className="relative w-full h-full flex items-center justify-center"
          style={{
            transformStyle: 'preserve-3d',
            transform: `rotateX(${(-roomTilt.y * 3.5).toFixed(2)}deg)`,
          }}
        >
          {roadmapCards.map((card, idx) => {
            const cardBaseAngle = idx * stepAngle;
            const relAngle = normalizeSignedDeg(cardBaseAngle + rotationDeg);
            const absAngle = Math.abs(relAngle);
            const rad = (relAngle * Math.PI) / 180;

            // Cylindrical 360° coordinates around the viewer
            const tx = Math.sin(rad) * radiusX;
            const tz = Math.cos(rad) * radiusZ - radiusZ;
            const ty = -Math.cos(rad) * 8 - 16;
            const rotY = relAngle * 0.52;

            const isFrontActive = idx === focusedIdx;
            const isRearHemisphere = absAngle > 105;
            const matchesCategory =
              activeCategory === 'all' || getMilestoneCategory(card.key) === activeCategory;

            const distanceFactor = Math.max(0, (180 - absAngle) / 180);
            const cardScale = isFrontActive
              ? 1.04
              : isRearHemisphere
                ? 0.66 + distanceFactor * 0.16
                : 0.88 + distanceFactor * 0.12;

            let cardOpacity = isRearHemisphere
              ? Math.max(0.18, distanceFactor * 0.55)
              : Math.max(0.68, 0.55 + distanceFactor * 0.45);
            if (!matchesCategory) {
              cardOpacity *= 0.42;
            }

            const zIndex = Math.round(200 - absAngle);
            const cardHex = (isDarkSurface && card.darkAccentColor) || card.accentColor || '#6366f1';
            const rawCompany =
              card.shortName ||
              [card.companyLine1, card.companyLine2].filter(Boolean).join(' ') ||
              card.companyLine1;
            const cleanCompany = formatCardTitle(rawCompany);
            const cleanRole = card.roleTitle || card.roleSummary;

            return (
              <div
                key={card.key}
                role="button"
                tabIndex={0}
                data-no-room-drag="false"
                data-rect-button="true"
                aria-label={`${cleanCompany} (${card.period || card.yearBadge}) — ${cleanRole}`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (didDragMoveRef.current) return;
                  setIsAutoRotating(false);
                  if (isFrontActive) {
                    SoundEngine.playTap();
                    onSelectMilestone(card.key, idx);
                  } else {
                    SoundEngine.playTap();
                    snapToCardIndex(idx);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (isFrontActive) {
                      onSelectMilestone(card.key, idx);
                    } else {
                      snapToCardIndex(idx);
                    }
                  }
                }}
                className="exp-spatial-card-btn no-theme-btn group absolute flex flex-col justify-between overflow-hidden cursor-pointer focus:outline-none"
                style={{
                  width: `${cardW}px`,
                  height: `${cardH}px`,
                  borderRadius: '18px',
                  zIndex,
                  opacity: cardOpacity,
                  transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) scale(${cardScale.toFixed(3)})`,
                  transition: isDragging
                    ? 'opacity 140ms ease'
                    : 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease, box-shadow 420ms ease',
                  background: isDarkSurface
                    ? 'linear-gradient(180deg, #1e293b 0%, #151e2e 45%, #0f172a 100%)'
                    : 'linear-gradient(180deg, #ffffff 0%, #fcfcfd 48%, #f4f6f9 100%)',
                  border: isFrontActive
                    ? `1.5px solid ${cardHex}`
                    : isDarkSurface
                      ? '1px solid rgba(255, 255, 255, 0.12)'
                      : '1px solid rgba(15, 23, 42, 0.06)',
                  boxShadow: isFrontActive
                    ? isDarkSurface
                      ? `0 28px 56px -12px rgba(0, 0, 0, 0.72), 0 18px 38px -10px ${cardHex}48`
                      : `0 28px 52px -12px ${cardHex}38, 0 16px 32px -8px rgba(15, 23, 42, 0.14)`
                    : isDarkSurface
                      ? '0 18px 36px -12px rgba(0, 0, 0, 0.55)'
                      : '0 20px 40px -14px rgba(15, 23, 42, 0.12)',
                }}
              >
                {/* Upper Dotted Gallery Texture (Matching reference image cards) */}
                <div
                  aria-hidden="true"
                  className="exp-spatial-card-dotgrid pointer-events-none absolute inset-x-0 top-0 h-[48%] z-0"
                />

                {/* Top Centered Editorial Header ("Design / Chengtao Yi" layout from reference image) */}
                <div className="relative z-20 w-full px-4 pt-5 pb-2 flex flex-col items-center text-center">
                  <span
                    className="text-[10.5px] font-bold tracking-[0.12em] uppercase tabular-nums mb-1"
                    style={{ color: cardHex }}
                  >
                    {card.period || `Năm ${card.yearBadge}`}
                  </span>
                  <h3
                    className="m-0 text-[18px] sm:text-[20px] font-bold tracking-tight leading-snug line-clamp-1"
                    style={{
                      color: isDarkSurface ? '#f8fafc' : '#334155',
                    }}
                  >
                    {cleanCompany}
                  </h3>
                  <p
                    className="m-0 mt-0.5 text-[11.5px] sm:text-[12px] font-medium line-clamp-1 max-w-[92%]"
                    style={{
                      color: isDarkSurface ? '#94a3b8' : '#64748b',
                    }}
                  >
                    {cleanRole}
                  </p>
                </div>

                {/* Lower 62% Visual Artwork seamlessly blending into upper card */}
                <div className="relative w-full h-[62%] mt-auto overflow-hidden">
                  {card.bannerUrl && (
                    <img
                      src={card.bannerUrl}
                      alt={cleanCompany}
                      loading="lazy"
                      draggable={false}
                      className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    />
                  )}

                  {/* Top soft gradient blend into card paper surface (exact reference image effect) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-16 z-10"
                    style={{
                      background: isDarkSurface
                        ? 'linear-gradient(180deg, #172133 0%, rgba(23, 33, 51, 0.72) 45%, rgba(23, 33, 51, 0) 100%)'
                        : 'linear-gradient(180deg, #fcfcfd 0%, rgba(252, 252, 253, 0.78) 45%, rgba(252, 252, 253, 0) 100%)',
                    }}
                  />

                  {/* Bottom subtle vignette for avatar & KPI pill contrast */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-16 z-10"
                    style={{
                      background:
                        'linear-gradient(0deg, rgba(15, 23, 42, 0.58) 0%, rgba(15, 23, 42, 0) 100%)',
                    }}
                  />

                  {/* Bottom-Left Circular Avatar Logo Badge + Headcount/Tenure Pill */}
                  <div className="absolute inset-x-3.5 bottom-3.5 z-20 flex items-center justify-between gap-2">
                    <div className="flex items-center -space-x-2">
                      <div
                        className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center bg-white shadow-md"
                        style={{
                          border: `2px solid ${cardHex}`,
                        }}
                      >
                        <img
                          src={card.logo}
                          alt={cleanCompany}
                          draggable={false}
                          className="w-full h-full object-contain p-1"
                        />
                      </div>
                      {card.logos?.slice(1, 3).map((secLogo, sIdx) => (
                        <div
                          key={sIdx}
                          className="w-7 h-7 rounded-full overflow-hidden flex items-center justify-center bg-white shadow-sm border border-slate-200"
                        >
                          <img
                            src={secLogo.src}
                            alt={secLogo.alt}
                            draggable={false}
                            className="w-full h-full object-contain p-0.5"
                          />
                        </div>
                      ))}
                    </div>

                    <span
                      className="px-2.5 py-1 rounded-full text-[10.5px] font-bold text-white backdrop-blur-md shadow-sm inline-flex items-center gap-1"
                      style={{
                        background: isFrontActive
                          ? cardHex
                          : 'rgba(15, 23, 42, 0.66)',
                      }}
                    >
                      <span>{isFrontActive ? 'Mở chi tiết' : card.headcountLabel}</span>
                      <WebIcon name="arrow-up-right" className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* =================================================================== */}
      {/* 4. FOREGROUND STUDIO WORKSPACE: STORIES BLOCK + DESK/CHAIR/PLANT    */}
      {/* =================================================================== */}
      <footer className="relative z-30 w-full px-4 sm:px-7 pb-3 pt-1 flex flex-col sm:flex-row items-end justify-between gap-3 pointer-events-none">
        {/* Bottom-Left: "Stories / Design, Living, Voyage" Anchor Block */}
        <div
          data-no-room-drag="true"
          className="pointer-events-auto flex flex-col items-start gap-1.5 max-w-[300px] sm:max-w-[330px]"
        >
          <div className="flex items-center gap-2.5">
            {/* Rounded Square Purple/Gradient Badge Icon from reference image */}
            <button
              type="button"
              data-rect-button="true"
              onClick={() => {
                if (!activeCard) return;
                SoundEngine.playTap();
                onSelectMilestone(activeCard.key, focusedIdx);
              }}
              title="Nhấn để mở hồ sơ chi tiết cột mốc"
              className="no-theme-btn w-9 h-9 rounded-[10px] flex items-center justify-center text-white shadow-md transition-transform hover:scale-105 cursor-pointer shrink-0"
              style={{
                borderRadius: '10px',
                background: `linear-gradient(135deg, ${activeHex} 0%, #6366f1 100%)`,
                boxShadow: `0 8px 18px -4px ${activeHex}66`,
              }}
            >
              <WebIcon name="briefcase" className="w-4 h-4" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2
                  className="m-0 text-base sm:text-[18px] font-bold tracking-tight truncate"
                  style={{ color: isDarkSurface ? '#f8fafc' : '#334155' }}
                >
                  {formatCardTitle(activeCompanyName)}
                </h2>
                <span
                  className="text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums"
                  style={{
                    background: `${activeHex}20`,
                    color: activeHex,
                  }}
                >
                  {focusedIdx + 1}/{count}
                </span>
              </div>
              <p
                className="m-0 text-xs font-medium truncate"
                style={{ color: isDarkSurface ? '#94a3b8' : '#64748b' }}
              >
                {activeCard?.roleTitle || activeCard?.roleSummary} · {activeCard?.headcountLabel}
              </p>
            </div>
          </div>

          {/* Quick Milestone Dots + Open Detail CTA */}
          <div className="flex items-center gap-2 pt-0.5">
            <div className="flex items-center gap-1.5">
              {roadmapCards.map((c, idx) => {
                const isAct = idx === focusedIdx;
                const cHex = (isDarkSurface && c.darkAccentColor) || c.accentColor || '#6366f1';
                const cName = c.shortName || [c.companyLine1, c.companyLine2].filter(Boolean).join(' ');
                return (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => {
                      SoundEngine.playTap();
                      setIsAutoRotating(false);
                      snapToCardIndex(idx);
                    }}
                    title={`${c.yearBadge} · ${formatCardTitle(cName)}`}
                    className="h-2 rounded-full transition-all cursor-pointer"
                    style={{
                      width: isAct ? '20px' : '8px',
                      background: isAct
                        ? cHex
                        : isDarkSurface
                          ? 'rgba(148, 163, 184, 0.32)'
                          : 'rgba(100, 116, 139, 0.28)',
                    }}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                if (!activeCard) return;
                SoundEngine.playTap();
                onSelectMilestone(activeCard.key, focusedIdx);
              }}
              className="px-3 py-1 rounded-full text-[11.5px] font-bold text-white shadow-sm transition-all hover:brightness-110 cursor-pointer inline-flex items-center gap-1"
              style={{
                background: activeHex,
              }}
            >
              <span>Xem chi tiết</span>
              <WebIcon name="arrow-right" className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Center-Bottom: Architectural Studio Desk, Matte Black Chair & Potted Plant (from image.png) */}
        <div
          aria-hidden="true"
          className="hidden md:flex items-end justify-center mx-auto pointer-events-none select-none"
          style={{
            transform: `translate3d(${(-roomTilt.x * 16).toFixed(1)}px, 12px, 0px)`,
            transition: 'transform 220ms ease-out',
          }}
        >
          <svg
            width="380"
            height="132"
            viewBox="0 0 380 132"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="overflow-visible drop-shadow-sm"
          >
            {/* Potted Plant on Right of Desk (Copper Pot + Deep Teal Leaves) */}
            <g transform="translate(238, 2)">
              {/* Stems & Botanical Leaves */}
              <path
                d="M24 44 C24 28, 24 14, 23 4"
                stroke="#0f4c5c"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              {/* Top leaf */}
              <path
                d="M23 4 C19 9, 19 16, 23 20 C27 16, 27 9, 23 4 Z"
                fill="#0d6e8a"
              />
              {/* Upper-left leaf */}
              <path
                d="M23 18 C14 11, 5 12, 3 16 C8 22, 16 22, 23 18 Z"
                fill="#13849e"
              />
              {/* Upper-right leaf */}
              <path
                d="M24 17 C31 9, 41 9, 44 13 C39 20, 31 20, 24 17 Z"
                fill="#0b556c"
              />
              {/* Lower-left leaf */}
              <path
                d="M23 30 C13 24, 3 27, 0 32 C7 37, 16 35, 23 30 Z"
                fill="#0e637c"
              />
              {/* Lower-right leaf */}
              <path
                d="M24 28 C34 23, 45 27, 48 33 C40 38, 31 34, 24 28 Z"
                fill="#1793ae"
              />
              {/* Copper Planter Pot */}
              <path
                d="M14 42 H34 L31 58 C30.5 60.5, 28.5 62, 26 62 H22 C19.5 62, 17.5 60.5, 17 58 L14 42 Z"
                fill="url(#copperPotGrad)"
              />
              <ellipse cx="24" cy="42" rx="10" ry="2.2" fill="#b4694e" />
            </g>

            {/* Studio White/Slate Table Legs */}
            <path
              d="M72 68 L54 132 H64 L82 68 Z"
              fill={isDarkSurface ? '#334155' : '#e2e8f0'}
            />
            <path
              d="M90 68 L104 132 H112 L98 68 Z"
              fill={isDarkSurface ? '#1e293b' : '#cbd5e1'}
            />
            <path
              d="M308 68 L326 132 H316 L298 68 Z"
              fill={isDarkSurface ? '#334155' : '#e2e8f0'}
            />
            <path
              d="M290 68 L276 132 H268 L282 68 Z"
              fill={isDarkSurface ? '#1e293b' : '#cbd5e1'}
            />

            {/* Minimalist Studio Tabletop */}
            <rect
              x="44"
              y="60"
              width="292"
              height="9"
              rx="2.5"
              fill={isDarkSurface ? '#475569' : '#f8fafc'}
            />
            <rect
              x="54"
              y="69"
              width="272"
              height="4"
              fill={isDarkSurface ? '#1e293b' : '#dcdfe5'}
            />

            {/* Matte Black Ergonomic Studio Chair Backrest & Legs (Center Foreground) */}
            <g>
              {/* Chair Legs */}
              <path
                d="M168 112 L160 132 M212 112 L220 132 M176 114 L173 132 M204 114 L207 132"
                stroke="#18181b"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* Molded Shell Backrest */}
              <path
                d="M190 48 C212 48, 223 64, 227 94 C229 108, 219 116, 190 116 C161 116, 151 108, 153 94 C157 64, 168 48, 190 48 Z"
                fill="url(#chairBackGrad)"
              />
              <path
                d="M190 48 C210 48, 220 63, 224 92"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </g>

            <defs>
              <linearGradient id="copperPotGrad" x1="14" y1="42" x2="34" y2="62" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#f3b89c" />
                <stop offset="48%" stopColor="#d4896a" />
                <stop offset="100%" stopColor="#8c4f36" />
              </linearGradient>
              <linearGradient id="chairBackGrad" x1="160" y1="48" x2="220" y2="116" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#32353b" />
                <stop offset="55%" stopColor="#1f2126" />
                <stop offset="100%" stopColor="#121317" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Bottom-Right: Interactive 360° Space Compass Scrubber */}
        <div
          data-no-room-drag="true"
          className="pointer-events-auto flex items-center gap-2.5 px-3 py-1.5 rounded-full shadow-sm"
          style={{
            background: isDarkSurface ? 'rgba(15, 23, 42, 0.72)' : 'rgba(255, 255, 255, 0.82)',
            border: isDarkSurface
              ? '1px solid rgba(255, 255, 255, 0.14)'
              : '1px solid rgba(15, 23, 42, 0.08)',
            backdropFilter: 'blur(10px)',
          }}
        >
          <WebIcon
            name="compass"
            className="w-3.5 h-3.5 shrink-0"
            style={{ color: activeHex }}
          />
          <input
            type="range"
            min={0}
            max={360}
            value={compassAngle}
            aria-label="Góc xoay không gian 360 độ"
            onChange={(e) => {
              setIsAutoRotating(false);
              const val = Number(e.target.value);
              setRotationDeg(-val);
            }}
            className="w-20 sm:w-24 h-1.5 accent-indigo-500 cursor-pointer"
          />
          <span
            className="text-[11px] font-mono font-bold tabular-nums min-w-[34px] text-right"
            style={{ color: isDarkSurface ? '#e2e8f0' : '#334155' }}
          >
            {compassAngle}°
          </span>
        </div>
      </footer>
    </div>
  );
};

export default ExperienceSpatialRoomView;
