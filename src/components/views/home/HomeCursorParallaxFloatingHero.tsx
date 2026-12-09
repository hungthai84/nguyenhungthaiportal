'use client';

import React, { useRef, useState } from 'react';
import { WebIcon } from '@/components/ui/WebIcon';

export interface HomeCursorParallaxFloatingHeroProps {
  isEn?: boolean;
  isDark?: boolean;
  children: React.ReactNode;
}

interface FloatingBadgeSpec {
  id: string;
  icon: string;
  labelVi: string;
  labelEn: string;
  positionClass: string;
  depth: number;
}

const FLOATING_BADGES: FloatingBadgeSpec[] = [
  {
    id: 'home-badge-cx',
    icon: 'sparkles',
    labelVi: 'CX Strategy',
    labelEn: 'CX Strategy',
    positionClass: 'top-[2%] left-[2%] sm:top-[4%] sm:left-[1%]',
    depth: 10,
  },
  {
    id: 'home-badge-omnichannel',
    icon: 'headset',
    labelVi: 'Omnichannel',
    labelEn: 'Omnichannel',
    positionClass: 'top-[4%] right-[1%] sm:top-[6%] sm:right-[0%]',
    depth: -12,
  },
  {
    id: 'home-badge-ai',
    icon: 'cpu',
    labelVi: 'AI & CRM',
    labelEn: 'AI & CRM',
    positionClass: 'top-[44%] -left-[2%] sm:top-[45%] -left-[4%]',
    depth: 14,
  },
  {
    id: 'home-badge-kpi',
    icon: 'bar-chart-3',
    labelVi: 'SLA & KPI',
    labelEn: 'SLA & KPI',
    positionClass: 'top-[44%] -right-[2%] sm:top-[45%] -right-[4%]',
    depth: -14,
  },
  {
    id: 'home-badge-leadership',
    icon: 'users',
    labelVi: '130+ Nhân sự',
    labelEn: '130+ Team',
    positionClass: 'bottom-[5%] left-[3%] sm:bottom-[6%] sm:left-[2%]',
    depth: 11,
  },
  {
    id: 'home-badge-experience',
    icon: 'award',
    labelVi: '22+ Năm',
    labelEn: '22+ Years',
    positionClass: 'bottom-[4%] right-[3%] sm:bottom-[6%] sm:right-[2%]',
    depth: -11,
  },
];

export const HomeCursorParallaxFloatingHero: React.FC<HomeCursorParallaxFloatingHeroProps> = ({
  isEn = false,
  children,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setOffset({
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    });
  };

  const handlePointerLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full h-full aspect-square flex items-center justify-center select-none"
    >
      {/* Concentric decorative ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[3%] rounded-full border border-dashed opacity-45 transition-transform duration-300 ease-out"
        style={{
          borderColor: 'var(--ums-subcard-border, var(--border-subcard, rgba(148, 163, 184, 0.35)))',
          transform: `translate3d(${offset.x * -6}px, ${offset.y * -6}px, 0)`,
        }}
      />

      {/* Core circular video stage */}
      <div
        className="relative w-full h-full flex items-center justify-center transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${offset.x * 5}px, ${offset.y * 5}px, 0)`,
        }}
      >
        {children}
      </div>

      {/* 6 Floating Badges */}
      {FLOATING_BADGES.map((badge) => {
        const tx = offset.x * badge.depth;
        const ty = offset.y * badge.depth;
        return (
          <div
            key={badge.id}
            id={badge.id}
            data-subcard="true"
            style={{
              background:
                'var(--ums-subcard-bg, var(--surface-secondary-bg, var(--bg-card, rgba(255, 255, 255, 0.86))))',
              borderColor:
                'var(--ums-subcard-border, var(--border-subcard, rgba(148, 163, 184, 0.32)))',
              color: 'var(--text-primary)',
              boxShadow:
                'var(--ums-subcard-shadow, 0 8px 20px -6px rgba(15, 23, 42, 0.22))',
              transform: `translate3d(${tx}px, ${ty}px, 0)`,
            }}
            className={`pointer-events-none absolute z-20 ${badge.positionClass} hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold backdrop-blur-md transition-transform duration-300 ease-out`}
          >
            <WebIcon
              name={badge.icon}
              className="w-3.5 h-3.5 shrink-0 text-[var(--color-accent,var(--color-primary))]"
            />
            <span>{isEn ? badge.labelEn : badge.labelVi}</span>
          </div>
        );
      })}
    </div>
  );
};

export default HomeCursorParallaxFloatingHero;
