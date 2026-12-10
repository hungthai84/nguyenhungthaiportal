'use client';

import React, { useRef, useState, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { WebIcon } from '@/components/ui/WebIcon';
import { SoundEngine } from '@/components/ui/SoundEngine';

export interface HomeSocialOrbitItem {
  id: string;
  icon: string;
  label: string;
  href?: string;
  external?: boolean;
  gradient: string;
  glow: string;
  borderColor?: string;
  iconColor?: string;
  onClick?: (e: React.MouseEvent) => void;
}

export interface HomeCursorParallaxFloatingHeroProps {
  isEn?: boolean;
  isDark?: boolean;
  socialLinks?: HomeSocialOrbitItem[];
  onNavigatePdf?: (e: React.MouseEvent) => void;
  children: React.ReactNode;
}

interface FloatingBadgeSpec {
  id: string;
  icon: string;
  labelVi: string;
  labelEn: string;
  descVi: string;
  descEn: string;
  accent: string;
}

const FLOATING_BADGES: FloatingBadgeSpec[] = [
  {
    id: 'home-badge-cx',
    icon: 'sparkles',
    labelVi: 'CX Strategy',
    labelEn: 'CX Strategy',
    descVi: 'Kiến tạo trải nghiệm chuẩn hóa',
    descEn: 'Standardized CX strategy',
    accent: '#6366f1',
  },
  {
    id: 'home-badge-omnichannel',
    icon: 'headset',
    labelVi: 'Omnichannel',
    labelEn: 'Omnichannel',
    descVi: 'Tổng đài đa kênh hợp nhất',
    descEn: 'Unified contact center',
    accent: '#0ea5e9',
  },
  {
    id: 'home-badge-ai',
    icon: 'cpu',
    labelVi: 'AI & CRM',
    labelEn: 'AI & CRM',
    descVi: 'Tự động hóa vận hành thông minh',
    descEn: 'Smart CRM & AI automation',
    accent: '#10b981',
  },
  {
    id: 'home-badge-kpi',
    icon: 'bar-chart-3',
    labelVi: 'SLA & KPI',
    labelEn: 'SLA & KPI',
    descVi: 'Quản trị chất lượng theo dữ liệu',
    descEn: 'Data-driven SLA & KPI',
    accent: '#f59e0b',
  },
  {
    id: 'home-badge-leadership',
    icon: 'users',
    labelVi: '130+ Nhân sự',
    labelEn: '130+ Team',
    descVi: 'Điều hành đội ngũ quy mô lớn',
    descEn: 'Large-scale team leadership',
    accent: '#ec4899',
  },
  {
    id: 'home-badge-experience',
    icon: 'award',
    labelVi: '22+ Năm',
    labelEn: '22+ Years',
    descVi: 'Thực chiến CSKH & Chuyển đổi số',
    descEn: 'CX & Digital Transformation',
    accent: '#8b5cf6',
  },
];

// Screen-angle coordinates along the upper-left circular arc centered directly on the circle perimeter (50% in, 50% out)
const UPPER_LEFT_ARC_ANGLES_DEG = [194, 212, 230, 248, 266] as const;
const SOCIAL_ORBIT_RADIUS_PCT = 50;

const DEFAULT_ORBIT_CONTACT_LINKS: HomeSocialOrbitItem[] = [
  {
    id: 'orbit-social-email',
    icon: 'mail',
    label: 'Email · hungthai84@gmail.com',
    href: 'mailto:hungthai84@gmail.com',
    gradient: 'linear-gradient(135deg, #ef4444, #dc2626)',
    glow: '0 4px 14px rgba(239, 68, 68, 0.35)',
  },
  {
    id: 'orbit-social-phone',
    icon: 'phone',
    label: 'Zalo & Điện thoại · +84 0909097882',
    href: 'https://zalo.me/0909097882',
    external: true,
    gradient: 'linear-gradient(135deg, #10b981, #059669)',
    glow: '0 4px 14px rgba(16, 185, 129, 0.35)',
  },
  {
    id: 'orbit-social-linkedin',
    icon: 'linkedin',
    label: 'LinkedIn · linkedin.com/in/hungthai84',
    href: 'https://www.linkedin.com/in/hungthai84/',
    external: true,
    gradient: 'linear-gradient(135deg, #0284c7, #0369a1)',
    glow: '0 4px 14px rgba(2, 132, 199, 0.35)',
  },
  {
    id: 'orbit-social-website',
    icon: 'globe',
    label: 'Website · nguyenhungthai.powerservice.one',
    href: 'https://nguyenhungthai.powerservice.one/',
    external: true,
    gradient: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
    glow: '0 4px 14px rgba(139, 92, 246, 0.35)',
  },
  {
    id: 'orbit-social-pdf',
    icon: 'file-text',
    label: 'Xem & Tải Hồ sơ năng lực',
    gradient: 'linear-gradient(135deg, #f59e0b, #d97706)',
    glow: '0 4px 14px rgba(245, 158, 11, 0.35)',
  },
];

export const HomeCursorParallaxFloatingHero: React.FC<HomeCursorParallaxFloatingHeroProps> = ({
  isEn = false,
  socialLinks,
  onNavigatePdf,
  children,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [activeBadgeIndex, setActiveBadgeIndex] = useState(0);

  // Cycle cleanly across all 6 info cards every 30 seconds
  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveBadgeIndex((prev) => (prev + 1) % FLOATING_BADGES.length);
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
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

  const resolvedSocialLinks =
    socialLinks && socialLinks.length > 0 ? socialLinks : DEFAULT_ORBIT_CONTACT_LINKS;
  const activeBadge = FLOATING_BADGES[activeBadgeIndex] || FLOATING_BADGES[0];

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full h-full aspect-square flex items-center justify-center select-none overflow-visible"
    >
      {/* Concentric circular anchor frame matching the exact circle perimeter */}
      <div className="relative w-[88%] h-[88%] sm:w-[90%] sm:h-[90%] aspect-square flex items-center justify-center overflow-visible">
        {/* Decorative subtle concentric ring hugging the circle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[5.5%] rounded-full border border-dashed opacity-45 transition-transform duration-300 ease-out"
          style={{
            borderColor: 'var(--ums-subcard-border, var(--border-subcard, rgba(148, 163, 184, 0.35)))',
            transform: `translate3d(${offset.x * -5}px, ${offset.y * -5}px, 0)`,
          }}
        />

        {/* Core circular video stage + 5 Social Icons locked 50% in / 50% out along the circle perimeter line */}
        <div
          className="relative w-full h-full flex items-center justify-center overflow-visible transition-transform duration-300 ease-out"
          style={{
            transform: `translate3d(${offset.x * 4}px, ${offset.y * 4}px, 0)`,
          }}
        >
          {children}

          {resolvedSocialLinks.slice(0, UPPER_LEFT_ARC_ANGLES_DEG.length).map((item, idx) => {
            const deg = UPPER_LEFT_ARC_ANGLES_DEG[idx];
            const rad = (deg * Math.PI) / 180;
            const leftPct = 50 + SOCIAL_ORBIT_RADIUS_PCT * Math.cos(rad);
            const topPct = 50 + SOCIAL_ORBIT_RADIUS_PCT * Math.sin(rad);
            const arcClass =
              'absolute z-30 -translate-x-1/2 -translate-y-1/2 w-7 h-7 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center transition-transform duration-200 hover:scale-110 hover:brightness-110 cursor-pointer border-2 shadow-md backdrop-blur-sm';
            const arcStyle: React.CSSProperties = {
              left: `${leftPct.toFixed(2)}%`,
              top: `${topPct.toFixed(2)}%`,
              background: item.gradient,
              boxShadow: item.glow,
              borderColor: item.borderColor || 'rgba(255, 255, 255, 0.78)',
              color: item.iconColor || '#ffffff',
            };

            if (item.href) {
              return (
                <a
                  key={item.id}
                  id={item.id}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  aria-label={item.label}
                  title={item.label}
                  onClick={() => SoundEngine.playTap()}
                  className={arcClass}
                  style={arcStyle}
                >
                  <WebIcon name={item.icon} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </a>
              );
            }

            return (
              <button
                key={item.id}
                id={item.id}
                type="button"
                aria-label={item.label}
                title={item.label}
                onClick={(e) => {
                  SoundEngine.playTap();
                  if (item.onClick) {
                    item.onClick(e);
                  } else {
                    onNavigatePdf?.(e);
                  }
                }}
                className={arcClass}
                style={arcStyle}
              >
                <WebIcon name={item.icon} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            );
          })}
        </div>

        {/* 1 Info Card anchored at middle-right, straddling 1/2 outside the circle rim (cycles 6 cards / 30s) */}
        <div
          className="absolute z-30 top-1/2 left-full -translate-x-1/2 -translate-y-1/2"
          style={{
            transform: `translate3d(calc(-50% + ${offset.x * 6}px), calc(-50% + ${offset.y * 6}px), 0)`,
          }}
        >
          <AnimatePresence mode="wait">
            <motion.button
              key={activeBadge.id}
              id="home-rotating-info-card"
              type="button"
              data-subcard="true"
              onClick={() => {
                SoundEngine.playTap();
                setActiveBadgeIndex((prev) => (prev + 1) % FLOATING_BADGES.length);
              }}
              aria-label={`${isEn ? activeBadge.labelEn : activeBadge.labelVi} (${activeBadgeIndex + 1}/${FLOATING_BADGES.length})`}
              title={isEn ? 'Click to view next highlight' : 'Nhấn để xem thông tin tiếp theo'}
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.92, y: -6 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              style={{
                background: 'var(--ums-subcard-bg, var(--surface-secondary-bg, var(--bg-card, rgba(255, 255, 255, 0.94))))',
                borderColor: 'var(--ums-subcard-border, var(--border-subcard, rgba(148, 163, 184, 0.35)))',
                color: 'var(--text-primary)',
                borderRadius: '14px',
                boxShadow: 'var(--ums-subcard-shadow, 0 12px 26px -6px rgba(15, 23, 42, 0.28))',
              }}
              className="w-[190px] sm:w-[220px] md:w-[240px] text-left rounded-[14px] border px-3 py-2 sm:px-3.5 sm:py-2.5 backdrop-blur-md flex flex-row items-center gap-2.5 sm:gap-3 cursor-pointer transition-transform duration-200 hover:scale-[1.03]"
            >
              <span
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl inline-flex items-center justify-center shrink-0 text-white shadow-xs"
                style={{ background: activeBadge.accent }}
              >
                <WebIcon name={activeBadge.icon} className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-white" />
              </span>
              <div className="flex-1 min-w-0 flex flex-col justify-center">
                <div className="flex items-center justify-between gap-1.5">
                  <div className="typo-body-sm font-extrabold leading-tight truncate">
                    {isEn ? activeBadge.labelEn : activeBadge.labelVi}
                  </div>
                  <span
                    className="typo-caption font-mono font-bold tabular-nums opacity-70 text-[10px] shrink-0"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {activeBadgeIndex + 1}/{FLOATING_BADGES.length}
                  </span>
                </div>
                <div
                  className="typo-caption leading-snug line-clamp-1 opacity-85 text-[11px] mt-0.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {isEn ? activeBadge.descEn : activeBadge.descVi}
                </div>
              </div>
            </motion.button>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default HomeCursorParallaxFloatingHero;
