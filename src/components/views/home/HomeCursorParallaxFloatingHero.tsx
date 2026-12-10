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
      {/* Upper-right prominent rotating info card */}
      <div
        className="absolute -top-3 right-0 md:-top-4 md:-right-2 z-40 max-w-[220px] sm:max-w-[250px] p-2.5 sm:p-3 rounded-2xl border backdrop-blur-md shadow-lg transition-all duration-500 bg-[var(--bg-card)]/95 border-[var(--border-card)]"
        style={{
          boxShadow: '0 10px 30px rgba(0,0,0,0.18)',
        }}
      >
        <div className="flex items-center justify-between gap-1.5 mb-1">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--color-primary)]">
            <WebIcon name={currentCard.icon} className="w-3.5 h-3.5 shrink-0" />
            <span>{isEn ? currentCard.titleEn : currentCard.titleVi}</span>
          </span>
          <span className="text-[10px] font-mono text-[var(--text-muted)]">
            {activeCardIdx + 1}/6
          </span>
        </div>
        <p className="text-[11px] sm:text-xs leading-snug text-[var(--text-secondary)] m-0 line-clamp-2">
          {isEn ? currentCard.descEn : currentCard.descVi}
        </p>
        <div className="flex items-center justify-between gap-1 mt-2 pt-1.5 border-t border-[var(--border-subcard)]">
          <button
            type="button"
            onClick={() => setActiveCardIdx((prev) => (prev - 1 + PROMINENT_INFO_CARDS.length) % PROMINENT_INFO_CARDS.length)}
            className="text-[10px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            title="Trước"
          >
            ◀ Trước
          </button>
          
          <button
            type="button"
            onClick={() => setIsAutoRotating((prev) => !prev)}
            className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-[var(--color-primary)]/15 text-[var(--color-primary)] font-bold cursor-pointer hover:opacity-90"
            title={isAutoRotating ? 'Tạm dừng tự động đổi' : 'Tiếp tục tự động đổi (Play)'}
          >
            <WebIcon name={isAutoRotating ? 'pause' : 'play'} className="w-3 h-3" />
            <span>{isAutoRotating ? 'Tạm dừng' : 'Phát'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveCardIdx((prev) => (prev + 1) % PROMINENT_INFO_CARDS.length)}
            className="text-[10px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            title="Tiếp"
          >
            Tiếp ▶
          </button>
        </div>
      </div>

      {/* Bottom-right social contact bar ("chuyển xuống đây") */}
      <div className="absolute bottom-2 right-2 md:bottom-3 md:right-3 z-40 flex items-center gap-1.5 sm:gap-2 p-2 sm:p-2.5 rounded-2xl border backdrop-blur-md bg-[var(--bg-card)]/90 border-[var(--border-card)] shadow-lg">
        {resolvedSocialLinks.map((item) => {
          const btnClass =
            'w-8 h-8 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center transition-transform duration-200 hover:scale-110 hover:brightness-110 cursor-pointer border-2 shadow-sm backdrop-blur-sm';
          const btnStyle: React.CSSProperties = {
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
                className={btnClass}
                style={btnStyle}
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
                if (item.onClick) item.onClick(e);
                else onNavigatePdf?.(e);
              }}
              className={btnClass}
              style={btnStyle}
            >
              <WebIcon name={item.icon} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          );
        })}
      </div>

      {/* Circular anchor frame matching the 1:1 round video frame */}
      <div className="relative w-[92%] sm:w-[94%] aspect-square flex items-center justify-center overflow-visible">
        {/* Decorative subtle circular dashed border frame hugging the round video */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[3.5%] rounded-full border border-dashed opacity-45 transition-transform duration-300 ease-out"
          style={{
            borderColor: 'var(--ums-subcard-border, var(--border-subcard, rgba(148, 163, 184, 0.35)))',
            transform: `translate3d(${offset.x * -5}px, ${offset.y * -5}px, 0)`,
          }}
        />

        {/* Core round video frame */}
        <div
          className="relative w-full h-full flex items-center justify-center overflow-visible transition-transform duration-300 ease-out"
          style={{
            transform: `translate3d(${offset.x * 4}px, ${offset.y * 4}px, 0)`,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export default HomeCursorParallaxFloatingHero;
