'use client';

import React, { useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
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

// Left arc coordinates so the 5 social icons sit on the left circular rim (1/2 inside, 1/2 outside)
const LEFT_ARC_SOCIAL_COORDS: ReadonlyArray<{ leftPct: number; topPct: number }> = [
  { leftPct: 14.64, topPct: 14.64 }, // 135 deg (Top-Left)
  { leftPct: 3.81, topPct: 30.87 },  // 157.5 deg (Upper-Left)
  { leftPct: 0.0, topPct: 50.0 },    // 180 deg (Exact Left)
  { leftPct: 3.81, topPct: 69.13 },  // 202.5 deg (Lower-Left)
  { leftPct: 14.64, topPct: 85.36 }, // 225 deg (Bottom-Left)
];

const DEFAULT_ORBIT_CONTACT_LINKS: HomeSocialOrbitItem[] = [
  {
    id: 'orbit-social-email',
    icon: 'mail',
    label: 'Email · hungthai84@gmail.com',
    href: 'mailto:hungthai84@gmail.com',
    gradient: 'linear-gradient(135deg, #EA4335 0%, #D93025 100%)',
    glow: '0 4px 14px rgba(234, 67, 53, 0.45)',
    borderColor: 'rgba(255, 255, 255, 0.85)',
    iconColor: '#ffffff',
  },
  {
    id: 'orbit-social-phone',
    icon: 'phone',
    label: 'Zalo & Điện thoại · +84 0909097882',
    href: 'https://zalo.me/0909097882',
    external: true,
    gradient: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    glow: '0 4px 14px rgba(16, 185, 129, 0.45)',
    borderColor: 'rgba(255, 255, 255, 0.85)',
    iconColor: '#ffffff',
  },
  {
    id: 'orbit-social-linkedin',
    icon: 'linkedin',
    label: 'LinkedIn · linkedin.com/in/hungthai84',
    href: 'https://www.linkedin.com/in/hungthai84/',
    external: true,
    gradient: 'linear-gradient(135deg, #0A66C2 0%, #004182 100%)',
    glow: '0 4px 14px rgba(10, 102, 194, 0.45)',
    borderColor: 'rgba(255, 255, 255, 0.85)',
    iconColor: '#ffffff',
  },
  {
    id: 'orbit-social-website',
    icon: 'globe',
    label: 'Website · nguyenhungthai.powerservice.one',
    href: 'https://nguyenhungthai.powerservice.one/',
    external: true,
    gradient: 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)',
    glow: '0 4px 14px rgba(139, 92, 246, 0.45)',
    borderColor: 'rgba(255, 255, 255, 0.85)',
    iconColor: '#ffffff',
  },
  {
    id: 'orbit-social-pdf',
    icon: 'file-text',
    label: 'Xem & Tải Hồ sơ năng lực',
    gradient: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
    glow: '0 4px 14px rgba(245, 158, 11, 0.45)',
    borderColor: 'rgba(255, 255, 255, 0.85)',
    iconColor: '#ffffff',
  },
];

const PROMINENT_INFO_CARDS = [
  {
    titleVi: 'Chuyên Môn Chiến Lược',
    titleEn: 'Strategic Expertise',
    descVi: 'Hơn 22 năm dẫn dắt vận hành Contact Center & CX đa kênh quy mô lớn.',
    descEn: '22+ years leading large-scale Contact Center & omnichannel CX operations.',
    icon: 'award',
  },
  {
    titleVi: 'Chuyển Đổi Số & AI',
    titleEn: 'Digital & AI Transformation',
    descVi: 'Ứng dụng AI Automation và Omni-channel CRM tối ưu 40% chi phí.',
    descEn: 'Deploying AI Automation & Omni-channel CRM to optimize 40% costs.',
    icon: 'cpu',
  },
  {
    titleVi: 'Quản Trị Chuẩn Mức',
    titleEn: 'Standardized Governance',
    descVi: 'Đạt chuẩn ISO, SLA xuất sắc, tỷ lệ hài lòng khách hàng CSAT > 98%.',
    descEn: 'ISO standards, top SLA, customer satisfaction CSAT > 98%.',
    icon: 'shield-check',
  },
  {
    titleVi: 'Đào Tạo & Phát Triển',
    titleEn: 'Training & Development',
    descVi: 'Xây dựng đội ngũ 500+ nhân sự vận hành chuyên nghiệp và thấu cảm.',
    descEn: 'Building teams of 500+ professional and empathetic operators.',
    icon: 'users',
  },
  {
    titleVi: 'Hệ Sinh Thái Công Nghệ',
    titleEn: 'Tech Ecosystem',
    descVi: '12 phân hệ phần mềm quản trị doanh nghiệp toàn diện do chính Hùng Thái thiết kế.',
    descEn: '12 comprehensive enterprise management software modules designed by Hùng Thái.',
    icon: 'database',
  },
  {
    titleVi: 'Sứ Mệnh Phụng Sự',
    titleEn: 'Mission & Dedication',
    descVi: 'Tư duy chiến lược, hành động quyết liệt, lấy sự hài lòng làm trọng tâm.',
    descEn: 'Strategic mindset, decisive action, focusing on customer satisfaction.',
    icon: 'star',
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
  const [activeCardIdx, setActiveCardIdx] = useState<number>(0);
  const [isAutoRotating, setIsAutoRotating] = useState<boolean>(true);

  // Auto rotate the 6 info cards every 30 seconds when isAutoRotating is true
  React.useEffect(() => {
    if (!isAutoRotating) return;
    const timer = setInterval(() => {
      setActiveCardIdx((prev) => (prev + 1) % PROMINENT_INFO_CARDS.length);
    }, 30000);
    return () => clearInterval(timer);
  }, [isAutoRotating]);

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
  const currentCard = PROMINENT_INFO_CARDS[activeCardIdx];

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full h-full aspect-square flex items-center justify-center select-none overflow-visible"
    >
      {/* Circular anchor frame matching the 1:1 round video frame */}
      <div className="relative w-[92%] sm:w-[94%] aspect-square flex items-center justify-center overflow-visible">
        {/* Decorative subtle circular dashed border frame hugging the round video */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[2.5%] rounded-full border border-dashed opacity-45 transition-transform duration-300 ease-out"
          style={{
            borderColor: 'var(--ums-subcard-border, var(--border-subcard, rgba(148, 163, 184, 0.35)))',
            transform: `translate3d(${offset.x * -4}px, ${offset.y * -4}px, 0)`,
          }}
        />

        {/* Core round video frame */}
        <div
          className="relative w-full h-full flex items-center justify-center overflow-visible transition-transform duration-300 ease-out"
          style={{
            transform: `translate3d(${offset.x * 3}px, ${offset.y * 3}px, 0)`,
          }}
        >
          {children}
        </div>

        {/* 5 Social Contact Icons on the LEFT side of the circle (1/2 inside, 1/2 outside) */}
        {resolvedSocialLinks.slice(0, 5).map((item, idx) => {
          const coord = LEFT_ARC_SOCIAL_COORDS[idx] || LEFT_ARC_SOCIAL_COORDS[0];
          const btnClass =
            'w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full inline-flex items-center justify-center transition-all duration-200 hover:scale-120 hover:brightness-110 active:scale-95 cursor-pointer border-2 shadow-md backdrop-blur-sm';
          const btnStyle: React.CSSProperties = {
            position: 'absolute',
            left: `${coord.leftPct}%`,
            top: `${coord.topPct}%`,
            transform: `translate(-50%, -50%) translate3d(${offset.x * 4}px, ${offset.y * 4}px, 0)`,
            background: item.gradient,
            boxShadow: item.glow,
            borderColor: item.borderColor || 'rgba(255, 255, 255, 0.85)',
            color: item.iconColor || '#ffffff',
            zIndex: 40,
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
                className={btnClass}
                style={btnStyle}
              >
                <WebIcon name={item.icon} className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-4.5 md:h-4.5" />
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
                if (item.onClick) item.onClick(e);
                else onNavigatePdf?.(e);
              }}
              className={btnClass}
              style={btnStyle}
            >
              <WebIcon name={item.icon} className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-4.5 md:h-4.5" />
            </button>
          );
        })}

        {/* Prominent rotating Info Card at bottom-right, keeping portrait face clear */}
        <div
          id="home-hero-prominent-info-card"
          className="absolute z-40 right-0 sm:right-2 bottom-2 sm:bottom-3 w-[176px] sm:w-[216px] md:w-[244px] max-w-[calc(100%-12px)] p-2.5 sm:p-3 rounded-2xl border backdrop-blur-xl shadow-xl transition-all duration-500 border-[var(--border-card)] scale-[0.88] sm:scale-95 md:scale-100 origin-bottom-right select-none"
          style={{
            background: 'var(--bg-card-solid, var(--theme-surface-solid, var(--bg-card, rgba(15, 23, 42, 0.92))))',
            color: 'var(--text-primary)',
            transform: `translate3d(${offset.x * 3}px, ${offset.y * 3}px, 0)`,
            boxShadow: '0 12px 32px rgba(0,0,0,0.28)',
          }}
        >
          <div className="flex items-center justify-between gap-1.5 mb-1">
            <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold text-[var(--color-primary)] truncate">
              <WebIcon name={currentCard.icon} className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{isEn ? currentCard.titleEn : currentCard.titleVi}</span>
            </span>
            <span className="text-[9px] sm:text-[10px] font-mono text-[var(--text-muted)] shrink-0">
              {activeCardIdx + 1}/6
            </span>
          </div>
          <p className="text-[10px] sm:text-[11px] leading-tight sm:leading-snug text-[var(--text-secondary)] m-0 line-clamp-2 sm:line-clamp-3">
            {isEn ? currentCard.descEn : currentCard.descVi}
          </p>
          <div className="flex items-center justify-between gap-1 mt-2 pt-1.5 border-t border-[var(--border-subcard)]">
            <button
              type="button"
              onClick={() =>
                setActiveCardIdx(
                  (prev) => (prev - 1 + PROMINENT_INFO_CARDS.length) % PROMINENT_INFO_CARDS.length
                )
              }
              className="text-[9px] sm:text-[10px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer py-0.5"
              title="Trước"
            >
              ◀ Trước
            </button>

            <button
              type="button"
              onClick={() => setIsAutoRotating((prev) => !prev)}
              className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full bg-[var(--color-primary)]/15 text-[var(--color-primary)] font-bold cursor-pointer hover:opacity-90"
              title={isAutoRotating ? 'Tạm dừng tự động đổi' : 'Tiếp tục tự động đổi (Play)'}
            >
              <WebIcon name={isAutoRotating ? 'pause' : 'play'} className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
              <span>{isAutoRotating ? 'Tạm dừng' : 'Phát'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setActiveCardIdx((prev) => (prev + 1) % PROMINENT_INFO_CARDS.length)
              }
              className="text-[9px] sm:text-[10px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer py-0.5"
              title="Tiếp"
            >
              Tiếp ▶
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeCursorParallaxFloatingHero;
