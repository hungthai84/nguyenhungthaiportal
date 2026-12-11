'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import type {
  MilestoneItem,
  EcosystemLogo,
  MilestoneIntro,
  MilestoneKpi,
  MilestonePhoto,
} from '@/data/experienceMilestones';
import { RectangularBrandLogo, SafeImage } from './ExperienceBrandLogo';
import { WebIcon } from '@/components/ui/WebIcon';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

export interface ExpandOriginRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface ExperienceDetailModalProps {
  item: MilestoneItem | null;
  originRect?: ExpandOriginRect | null;
  totalCount: number;
  currentIndex: number;
  isEn: boolean;
  isDarkTheme: boolean;
  onClose: () => void;
  onNavigateMilestone: (direction: number) => void;
  onOpenProjectFromJob?: (projectId?: string) => void;
}

function cleanTaskLabel(raw: string): string {
  return raw.replace(/^\s*\d+\.\s*/, '').replace(/;\s*$/, '').trim();
}

function getAccessibleHex(hex: string, isDark: boolean): string {
  const match = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return hex;
  const num = parseInt(match[1], 16);
  let r = (num >> 16) & 255;
  let g = (num >> 8) & 255;
  let b = num & 255;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (!isDark && lum > 0.34) {
    r = Math.round(r * 0.64);
    g = Math.round(g * 0.64);
    b = Math.round(b * 0.64);
  } else if (isDark && lum < 0.3) {
    r = Math.round(r + (255 - r) * 0.38);
    g = Math.round(g + (255 - g) * 0.38);
    b = Math.round(b + (255 - b) * 0.38);
  }
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export const ExperienceDetailModal: React.FC<ExperienceDetailModalProps> = React.memo(({
  item,
  originRect,
  totalCount,
  currentIndex,
  isEn,
  isDarkTheme,
  onClose,
  onNavigateMilestone,
  onOpenProjectFromJob,
}) => {
  const { isDark } = useTheme();
  const resolvedIsDark = isDark ?? isDarkTheme;
  const headingAccent = item ? getAccessibleHex(item.hexColor, resolvedIsDark) : '#6366F1';
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [carouselPhotoIndex, setCarouselPhotoIndex] = useState<number>(0);

  useEffect(() => {
    setLightboxIndex(null);
    setCarouselPhotoIndex(0);
  }, [item?.key]);

  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        if (lightboxIndex !== null) {
          setLightboxIndex(null);
        } else {
          onClose();
        }
        return;
      }

      if (lightboxIndex !== null) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setLightboxIndex((prev) =>
            prev === null ? null : (prev - 1 + item.photos.length) % item.photos.length
          );
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setLightboxIndex((prev) =>
            prev === null ? null : (prev + 1) % item.photos.length
          );
        }
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onNavigateMilestone(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNavigateMilestone(1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, lightboxIndex, onClose, onNavigateMilestone]);

  const activePhoto =
    item && lightboxIndex !== null && item.photos[lightboxIndex]
      ? item.photos[lightboxIndex]
      : null;

  const carouselPhotos = item?.photos ?? [];
  const safeCarouselIndex =
    carouselPhotos.length > 0 ? carouselPhotoIndex % carouselPhotos.length : 0;
  const featuredPhoto: MilestonePhoto | null =
    carouselPhotos.length > 0 ? carouselPhotos[safeCarouselIndex] : null;

  const activityItems = useMemo(() => {
    if (!item) return [];
    const industryParts = item.industry
      .split('/')
      .map((part) => part.trim())
      .filter(Boolean);

    const rows: Array<{
      id: string;
      name: string;
      badge: string;
      subtitle: string;
      logoSrc?: string;
      iconName: string;
      accentColor: string;
    }> = [];

    const rowAccents = ['#2563EB', '#7C3AED', '#E11D48', '#0D9488', '#D97706', '#EA580C'];

    item.ecosystemLogos.forEach((eco: EcosystemLogo, idx: number) => {
      const matchedIndustry = industryParts[idx % Math.max(1, industryParts.length)] || item.industry;
      rows.push({
        id: `eco-${idx}-${eco.name}`,
        name: eco.name,
        badge: idx === 0 ? item.tag : matchedIndustry,
        subtitle: matchedIndustry,
        logoSrc: eco.src,
        iconName: 'layers',
        accentColor: rowAccents[idx % rowAccents.length],
      });
    });

    industryParts.forEach((part, idx) => {
      const alreadyCovered = rows.some(
        (r) =>
          r.name.toLowerCase() === part.toLowerCase() ||
          (rows.length >= 4 && r.subtitle.toLowerCase() === part.toLowerCase())
      );
      if (!alreadyCovered && rows.length < 6) {
        rows.push({
          id: `ind-${idx}-${part}`,
          name: part,
          badge: item.tag,
          subtitle: `${item.company} ${item.subCompanies}`,
          iconName: idx % 3 === 0 ? 'briefcase' : idx % 3 === 1 ? 'target' : 'award',
          accentColor: rowAccents[(item.ecosystemLogos.length + idx) % rowAccents.length],
        });
      }
    });

    return rows;
  }, [item]);

  const industryChips = useMemo(() => {
    if (!item) return [];
    return item.industry
      .split('/')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3);
  }, [item]);

  const kpiIcons = ['settings', 'message-square', 'bar-chart-3', 'flag', 'award'];
  const kpiBarColors = ['#10B981', '#0EA5E9', '#06B6D4', '#F59E0B', '#6366F1'];

  return (
    <>
      <AnimatePresence>
        {item && (
          <motion.div
            key="experience-expanded-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            data-no-wheel-horizontal="true"
            onTouchStart={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                SoundEngine.playTap();
                onClose();
              }
            }}
            style={{
              background: 'var(--bg-modal-backdrop, rgba(15, 23, 42, 0.36))',
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
            }}
            className="absolute inset-0 z-40 font-play overflow-hidden flex items-center justify-center p-2.5 sm:p-[15px]"
          >
            <motion.div
              id="experience-job-detail-card"
              role="dialog"
              aria-modal="true"
              aria-labelledby="exp-modal-heading"
              data-element-type="card"
              initial={
                originRect
                  ? {
                      width: originRect.width,
                      height: originRect.height,
                      borderRadius: 16,
                      opacity: 0.92,
                    }
                  : {
                      width: '100%',
                      height: '100%',
                      borderRadius: 14,
                      scale: 0.94,
                      opacity: 0,
                    }
              }
              animate={{
                width: '100%',
                height: '100%',
                borderRadius: 14,
                scale: 1,
                opacity: 1,
              }}
              exit={
                originRect
                  ? {
                      width: originRect.width,
                      height: originRect.height,
                      borderRadius: 16,
                      opacity: 0,
                    }
                  : {
                      scale: 0.95,
                      opacity: 0,
                    }
              }
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className="theme-modal-card relative w-full h-full !p-0 !m-0 !gap-0 shadow-2xl flex flex-col overflow-hidden box-border"
              style={{
                color: 'var(--text-primary)',
                background: 'var(--surface-primary-bg, var(--bg-modal, var(--bg-card)))',
              }}
            >
              {/* SCROLLABLE CONTENT BODY (Header scrolls with content, not fixed) */}
              <div
                id="experience-bento-grid"
                data-no-wheel-horizontal="true"
                data-scrollable="true"
                style={{
                  flex: '1 1 0%',
                  minHeight: 0,
                  overflowY: 'auto',
                  overflowX: 'hidden',
                  touchAction: 'pan-y',
                }}
                className="exp-bento-detail-shell flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y custom-scroll p-3.5 sm:p-5 space-y-4"
              >
              {/* TOP HEADER BAR (Non-fixed, scrolls inside #experience-bento-grid) */}
              <div
                className="px-3.5 sm:px-5 py-3 rounded-[14px] border flex flex-col lg:flex-row lg:items-center justify-between gap-3 shrink-0"
                style={{
                  borderColor: 'var(--border-subcard, rgba(148, 163, 184, 0.25))',
                  background: 'var(--surface-secondary-bg, var(--bg-modal-header, var(--bg-subcard)))',
                }}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <RectangularBrandLogo
                    logoUrl={item.logoUrl}
                    altText={item.subCompanies}
                    sizeClass="w-[92px] sm:w-[116px] h-[40px] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="card-header-sync flex items-center gap-2 min-w-0" style={{ color: headingAccent }}>
                      <span
                        className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: `${headingAccent}1A`,
                          color: headingAccent,
                        }}
                      >
                        <WebIcon name="briefcase" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </span>
                      <h3
                        id="exp-modal-heading"
                        data-card-title="true"
                        className="card-title-synced text-[calc(15px*var(--font-scale,1))] sm:text-[calc(17px*var(--font-scale,1))] font-bold truncate m-0"
                        style={{ color: headingAccent }}
                      >
                        {item.company} {item.subCompanies}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-1 text-xs">
                      <span
                        className="font-medium truncate max-w-full"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {item.roleTitle} · {item.location}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 uppercase tracking-wide border"
                        style={{
                          backgroundColor: `${headingAccent}1F`,
                          borderColor: `${headingAccent}45`,
                          color: headingAccent,
                        }}
                      >
                        {item.tag}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Controls: Xem Lộ trình Timeline + Period + Milestone Prev/Next + Close */}
                <div className="flex flex-wrap items-center justify-between lg:justify-end gap-1.5 sm:gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      SoundEngine.playTap();
                      onClose();
                    }}
                    className="banner-primary-cta h-8 sm:h-9 px-3 sm:px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-sm"
                  >
                    <WebIcon name="arrow-left" className="w-3.5 h-3.5 shrink-0" />
                    <span>{isEn ? 'Back to Timeline' : 'Xem Lộ trình Timeline'}</span>
                  </button>

                  <div
                    className="hidden sm:inline-flex items-center gap-1.5 h-8 sm:h-9 px-3 rounded-full border text-xs font-semibold whitespace-nowrap"
                    style={{
                      background: 'var(--surface-tertiary-bg, var(--bg-subcard))',
                      borderColor: 'var(--border-subcard)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <WebIcon name="calendar" className="w-3.5 h-3.5 shrink-0" style={{ color: headingAccent }} />
                    <span>{item.period}</span>
                    <span className="opacity-60">({item.tenure})</span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <span
                      className="text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-full border"
                      style={{
                        color: 'var(--text-secondary)',
                        borderColor: 'var(--border-subcard, rgba(148, 163, 184, 0.3))',
                      }}
                    >
                      {currentIndex + 1}/{totalCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playTap();
                        onNavigateMilestone(-1);
                      }}
                      aria-label={isEn ? 'Previous milestone' : 'Cột mốc trước'}
                      title={isEn ? 'Previous milestone' : 'Cột mốc trước'}
                      className="ums-surface-btn w-8 h-8 rounded-full border flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                    >
                      <WebIcon name="chevron-left" className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playTap();
                        onNavigateMilestone(1);
                      }}
                      aria-label={isEn ? 'Next milestone' : 'Cột mốc tiếp theo'}
                      title={isEn ? 'Next milestone' : 'Cột mốc tiếp theo'}
                      className="ums-surface-btn w-8 h-8 rounded-full border flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                    >
                      <WebIcon name="chevron-right" className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playTap();
                        onClose();
                      }}
                      aria-label={isEn ? 'Close details' : 'Đóng chi tiết'}
                      className="theme-modal-close w-8 h-8 rounded-full border flex items-center justify-center transition-colors hover:text-rose-500 cursor-pointer"
                    >
                      <WebIcon name="x" className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

                {/* 1. TOP BANNER HEADER (Compact balanced height inside detail card) */}
                <div
                  data-section-card="true"
                  data-card-level="2"
                  className="exp-section-card rounded-[16px] border border-[var(--border-subcard)] relative overflow-hidden p-3.5 sm:p-5 min-h-[116px] sm:min-h-[136px] flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4"
                  style={{
                    background: 'var(--surface-secondary-bg, var(--bg-subcard))',
                  }}
                >
                  <div className="absolute inset-y-0 right-0 w-full md:w-[48%] pointer-events-none z-0 overflow-hidden">
                    <SafeImage
                      src={item.bannerUrl}
                      alt={item.subCompanies}
                      fallbackText={item.subCompanies}
                      className="w-full h-full object-cover object-center opacity-25 md:opacity-90"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(90deg, color-mix(in srgb, var(--bg-card, #0f172a) 95%, transparent) 0%, color-mix(in srgb, var(--bg-card, #0f172a) 72%, transparent) 52%, transparent 100%)',
                      }}
                    />
                  </div>

                  <div className="relative z-10 flex flex-col gap-2.5 max-w-2xl w-full">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.ecosystemLogos.map((eco: EcosystemLogo, idx: number) => (
                        <RectangularBrandLogo
                          key={idx}
                          logoUrl={eco.src}
                          altText={eco.name}
                          sizeClass="w-[80px] sm:w-[94px] h-[26px]"
                        />
                      ))}
                    </div>

                    <div className="card-header-sync" style={{ color: headingAccent }}>
                      <h2
                        data-card-title="true"
                        className="card-title-synced text-[calc(15px*var(--font-scale,1))] sm:text-[calc(17px*var(--font-scale,1))] font-bold leading-snug m-0 [text-wrap:balance]"
                        style={{ color: headingAccent }}
                      >
                        {isEn
                          ? `Implementation and rollout of pioneering projects in ${item.industry}`
                          : `Thực hiện và triển khai nhiều dự án TIÊN PHONG trong lĩnh vực ${item.industry}`}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {industryChips.map((chip, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-0.5 rounded-full text-xs font-bold border shadow-xs inline-flex items-center gap-1.5"
                          style={{
                            backgroundColor: `${headingAccent}1A`,
                            borderColor: `${headingAccent}45`,
                            color: headingAccent,
                          }}
                        >
                          <WebIcon name={idx === 0 ? 'layers' : idx === 1 ? 'zap' : 'award'} className="w-3.5 h-3.5 shrink-0" />
                          <span>{chip}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 2. OVERVIEW BENTO ROW: HÀNH TRÌNH SỰ NGHIỆP (7 cols) + HỆ SINH THÁI & LĨNH VỰC (5 cols) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
                  {/* Left 7 cols: Career Journey & Milestones */}
                  <div
                    data-section-card="true"
                    data-card-level="2"
                    className="lg:col-span-7 exp-section-card rounded-[14px] p-4 sm:p-5 border border-[var(--border-subcard)] flex flex-col justify-between gap-3.5"
                  >
                    <div className="space-y-3">
                      <div className="card-header-sync flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-subcard)]">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                            style={{ backgroundColor: `${headingAccent}1A`, color: headingAccent }}
                          >
                            <WebIcon name="milestone" className="w-4 h-4" />
                          </span>
                          <h3
                            data-card-title="true"
                            className="card-title-synced text-[calc(15px*var(--font-scale,1))] sm:text-[calc(16px*var(--font-scale,1))] font-bold m-0"
                            style={{ color: headingAccent }}
                          >
                            {isEn ? 'Career Journey & Milestones' : 'Hành trình sự nghiệp & Cột mốc'}
                          </h3>
                        </div>
                        <span
                          className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border shrink-0"
                          style={{
                            backgroundColor: `${headingAccent}14`,
                            borderColor: `${headingAccent}38`,
                            color: headingAccent,
                          }}
                        >
                          {item.period}
                        </span>
                      </div>

                      <ul className="space-y-2.5 m-0 p-0 list-none">
                        {item.intro.map((pillar: MilestoneIntro, idx: number) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span
                              className="w-2 h-2 rounded-full shrink-0 mt-2"
                              style={{ backgroundColor: headingAccent }}
                            />
                            <div className="min-w-0 flex-1 leading-relaxed">
                              <span className="font-bold text-[calc(14px*var(--font-scale,1))]" style={{ color: headingAccent }}>
                                {pillar.title}:{' '}
                              </span>
                              <span className="text-[calc(14px*var(--font-scale,1))]" style={{ color: 'var(--text-primary)' }}>
                                {pillar.desc}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Highlighted Quote Box */}
                    <div
                      data-subcard="true"
                      data-card-level="3"
                      className="exp-inner-tile rounded-xl p-3 border border-dashed border-[var(--border-subcard)] flex items-start gap-2.5"
                      style={{ backgroundColor: `${headingAccent}0D` }}
                    >
                      <WebIcon name="quote" className="w-4 h-4 shrink-0 mt-0.5" style={{ color: headingAccent }} />
                      <p className="text-[calc(13.5px*var(--font-scale,1))] leading-relaxed m-0 italic font-medium" style={{ color: 'var(--text-primary)' }}>
                        {item.highlightText}
                      </p>
                    </div>
                  </div>

                  {/* Right 5 cols: Featured Project & Ecosystem */}
                  <div
                    data-section-card="true"
                    data-card-level="2"
                    className="lg:col-span-5 exp-section-card rounded-[14px] p-4 sm:p-5 border border-[var(--border-subcard)] flex flex-col justify-between gap-3"
                  >
                    <div className="card-header-sync flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-subcard)]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                          style={{ backgroundColor: `${headingAccent}1A`, color: headingAccent }}
                        >
                          <WebIcon name="building-2" className="w-4 h-4" />
                        </span>
                        <h3
                          data-card-title="true"
                          className="card-title-synced text-[calc(15px*var(--font-scale,1))] sm:text-[calc(16px*var(--font-scale,1))] font-bold m-0 truncate"
                          style={{ color: headingAccent }}
                        >
                          {isEn ? 'Domain & Ecosystem' : 'Dự án tiêu biểu & Hệ sinh thái'}
                        </h3>
                      </div>
                      <span
                        className="px-2 py-0.5 rounded-full text-[11px] font-bold border shrink-0"
                        style={{
                          backgroundColor: 'var(--surface-tertiary-bg, var(--bg-subcard))',
                          borderColor: 'var(--border-subcard)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {item.tenure}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 flex-1 content-start">
                      {activityItems.slice(0, 4).map((act) => {
                        const actColor = getAccessibleHex(act.accentColor, resolvedIsDark);
                        return (
                          <div
                            key={act.id}
                            data-subcard="true"
                            data-card-level="3"
                            className="exp-inner-tile rounded-xl px-3 py-2.5 border border-[var(--border-subcard)] flex items-center justify-between gap-2.5"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              {act.logoSrc ? (
                                <RectangularBrandLogo
                                  logoUrl={act.logoSrc}
                                  altText={act.name}
                                  sizeClass="w-[56px] h-[24px] shrink-0"
                                />
                              ) : (
                                <span
                                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                                  style={{ backgroundColor: `${actColor}1A`, color: actColor }}
                                >
                                  <WebIcon name={act.iconName} className="w-3.5 h-3.5" />
                                </span>
                              )}
                              <div className="min-w-0">
                                <div className="text-[calc(13.5px*var(--font-scale,1))] font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                                  {act.name}
                                </div>
                                <div className="text-[calc(12px*var(--font-scale,1))] truncate" style={{ color: 'var(--text-secondary)' }}>
                                  {act.subtitle}
                                </div>
                              </div>
                            </div>
                            <span
                              className="px-2 py-0.5 rounded-full text-[10.5px] font-bold border shrink-0 max-w-[110px] truncate"
                              style={{
                                backgroundColor: `${actColor}14`,
                                borderColor: `${actColor}38`,
                                color: actColor,
                              }}
                            >
                              {act.badge}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <WebIcon name="map-pin" className="w-3.5 h-3.5 shrink-0" style={{ color: headingAccent }} />
                        {item.location}
                      </span>
                      <span className="font-semibold" style={{ color: headingAccent }}>
                        {item.roleTitle}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 4. SECTION 3: BENTO GRID 6 CARDS (Matching mockup 01 to 06) */}
                <div className="exp-bento-equal-row grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                  {/* CARD 01: QUẢN LÝ VẬN HÀNH */}
                  <div
                    data-section-card="true"
                    data-card-level="2"
                    className="exp-section-card exp-bento-card-equal h-full rounded-[14px] p-4 sm:p-5 border border-[var(--border-subcard)] flex flex-col justify-between gap-3"
                  >
                    <div className="card-header-sync flex items-center justify-between gap-2.5 pb-2 border-b border-[var(--border-subcard)]">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums leading-none" style={{ color: headingAccent }}>
                          01
                        </span>
                        <WebIcon name="briefcase" className="w-4 h-4 shrink-0" style={{ color: headingAccent }} />
                        <h4 data-card-title="true" className="card-title-synced text-[calc(16px*var(--font-scale,1))] font-bold m-0" style={{ color: headingAccent }}>
                          {isEn ? 'OPERATIONAL MANAGEMENT' : 'QUẢN LÝ VẬN HÀNH'}
                        </h4>
                      </div>
                      <WebIcon name="chevron-right" className="w-4 h-4 shrink-0" style={{ color: headingAccent }} />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1 items-stretch">
                      <div data-subcard="true" data-card-level="3" className="exp-inner-tile rounded-xl p-3 border border-[var(--border-subcard)] flex flex-col justify-between gap-2">
                        <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${headingAccent}1A`, color: headingAccent }}>
                          <WebIcon name="headphones" className="w-4 h-4" />
                        </span>
                        <div>
                          <div data-subcard-title="true" className="subcard-title-synced text-[calc(14px*var(--font-scale,1))] font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
                            {isEn ? 'Customer Service Operations Center' : 'Quản lý và vận hành Trung tâm dịch vụ khách hàng'}
                          </div>
                          <div className="text-[calc(12px*var(--font-scale,1))] text-[var(--text-secondary)] mt-1">
                            {item.scaleDesc}
                          </div>
                        </div>
                      </div>

                      <div data-subcard="true" data-card-level="3" className="exp-inner-tile rounded-xl p-3 border border-[var(--border-subcard)] flex flex-col justify-between gap-2">
                        <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${headingAccent}1A`, color: headingAccent }}>
                          <WebIcon name="users" className="w-4 h-4" />
                        </span>
                        <div>
                          <div data-subcard-title="true" className="subcard-title-synced text-[calc(14px*var(--font-scale,1))] font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
                            {isEn ? 'Team scale 20+ members' : 'Quản trị nhân sự với quy mô từ 20 nhân sự trở lên'}
                          </div>
                          <div className="text-[calc(12px*var(--font-scale,1))] text-[var(--text-secondary)] mt-1">
                            {item.roleTitle}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CARD 02: KẾT QUẢ KPI */}
                  <div
                    data-section-card="true"
                    data-card-level="2"
                    className="exp-section-card exp-bento-card-equal h-full rounded-[14px] p-4 sm:p-5 border border-[var(--border-subcard)] flex flex-col justify-between gap-3"
                  >
                    <div className="card-header-sync flex items-center justify-between gap-2.5 pb-2 border-b border-[var(--border-subcard)]">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums leading-none" style={{ color: headingAccent }}>
                          02
                        </span>
                        <WebIcon name="bar-chart-3" className="w-4 h-4 shrink-0" style={{ color: headingAccent }} />
                        <h4 data-card-title="true" className="card-title-synced text-[calc(16px*var(--font-scale,1))] font-bold m-0" style={{ color: headingAccent }}>
                          {isEn ? 'KPI RESULTS' : 'KẾT QUẢ KPI'}
                        </h4>
                      </div>
                      <WebIcon name="chevron-right" className="w-4 h-4 shrink-0" style={{ color: headingAccent }} />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1 items-stretch">
                      {item.kpis.slice(0, 4).map((kpi: MilestoneKpi, idx: number) => {
                        const barColor = getAccessibleHex(kpiBarColors[idx % kpiBarColors.length], resolvedIsDark);
                        return (
                          <div key={idx} data-subcard="true" data-card-level="3" className="exp-inner-tile rounded-xl p-2.5 border border-[var(--border-subcard)] flex flex-col justify-between gap-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span data-subcard-title="true" className="subcard-title-synced text-[calc(14px*var(--font-scale,1))] font-semibold truncate" style={{ color: barColor }}>
                                {kpi.label}
                              </span>
                              <span className="font-bold font-mono tabular-nums shrink-0 px-2 py-0.5 rounded-full text-[calc(12px*var(--font-scale,1))]" style={{ backgroundColor: `${barColor}18`, color: barColor }}>
                                {kpi.displayValue}
                              </span>
                            </div>
                            <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'color-mix(in srgb, var(--text-primary) 10%, transparent)' }}>
                              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, Math.max(0, kpi.percent))}%`, backgroundColor: barColor }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* CARD 03: CÔNG VIỆC ĐÃ VẬN HÀNH */}
                  <div
                    data-section-card="true"
                    data-card-level="2"
                    className="exp-section-card exp-bento-card-equal h-full rounded-[14px] p-4 sm:p-5 border border-[var(--border-subcard)] flex flex-col justify-between gap-3"
                  >
                    <div className="card-header-sync flex items-center justify-between gap-2.5 pb-2 border-b border-[var(--border-subcard)]">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums leading-none" style={{ color: headingAccent }}>
                          03
                        </span>
                        <WebIcon name="list-checks" className="w-4 h-4 shrink-0" style={{ color: headingAccent }} />
                        <h4 data-card-title="true" className="card-title-synced text-[calc(16px*var(--font-scale,1))] font-bold m-0" style={{ color: headingAccent }}>
                          {isEn ? 'OPERATED TASKS' : 'CÔNG VIỆC ĐÃ VẬN HÀNH'}
                        </h4>
                      </div>
                      <WebIcon name="chevron-right" className="w-4 h-4 shrink-0" style={{ color: headingAccent }} />
                    </div>

                    <div
                      className={cn(
                        'grid gap-2 flex-1 content-start',
                        item.tasks.length > 3 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                      )}
                    >
                      {item.tasks.map((task: string, idx: number) => (
                        <div key={idx} data-subcard="true" data-card-level="3" className="exp-inner-tile rounded-xl px-3 py-2 border border-[var(--border-subcard)] flex items-start gap-2">
                          <span className="w-4 h-4 rounded flex items-center justify-center shrink-0 mt-0.5" style={{ backgroundColor: `${headingAccent}1A`, color: headingAccent }}>
                            <WebIcon name="check" className="w-3 h-3" />
                          </span>
                          <span className="text-[calc(13.5px*var(--font-scale,1))] font-medium leading-snug" style={{ color: 'var(--text-primary)' }}>
                            {cleanTaskLabel(task)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* CARD 04: DỰ ÁN TRỌNG ĐIỂM */}
                  <div
                    data-section-card="true"
                    data-card-level="2"
                    className="exp-section-card exp-bento-card-equal h-full rounded-[14px] p-4 sm:p-5 border border-[var(--border-subcard)] flex flex-col justify-between gap-3"
                  >
                    <div className="card-header-sync flex items-center justify-between gap-2.5 pb-2 border-b border-[var(--border-subcard)]">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums leading-none" style={{ color: headingAccent }}>
                          04
                        </span>
                        <WebIcon name="flag" className="w-4 h-4 shrink-0" style={{ color: headingAccent }} />
                        <h4 data-card-title="true" className="card-title-synced text-[calc(16px*var(--font-scale,1))] font-bold m-0" style={{ color: headingAccent }}>
                          {isEn ? 'KEY PROJECTS' : 'DỰ ÁN TRỌNG ĐIỂM'}
                        </h4>
                      </div>
                      <WebIcon name="chevron-right" className="w-4 h-4 shrink-0" style={{ color: headingAccent }} />
                    </div>

                    <div className="flex flex-col gap-2 flex-1 justify-start">
                      {item.projects.map((proj: string, idx: number) =>
                        onOpenProjectFromJob ? (
                          <button
                            key={idx}
                            type="button"
                            data-subcard="true"
                            data-card-level="3"
                            onClick={() => {
                              SoundEngine.playTap();
                              onOpenProjectFromJob(proj);
                            }}
                            className="exp-inner-tile w-full rounded-xl px-3 py-2.5 border border-[var(--border-subcard)] hover:border-[var(--color-primary)] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                          >
                            <span className="subcard-header-sync flex items-start gap-2 min-w-0" style={{ color: headingAccent }}>
                              <WebIcon name="folder" className="w-4 h-4 shrink-0 mt-0.5" style={{ color: headingAccent }} />
                              <span data-subcard-title="true" className="subcard-title-synced text-[calc(13.5px*var(--font-scale,1))] font-medium leading-snug" style={{ color: headingAccent }}>
                                {proj}
                              </span>
                            </span>
                            <WebIcon name="arrow-up-right" className="w-4 h-4 shrink-0" style={{ color: headingAccent }} />
                          </button>
                        ) : (
                          <div key={idx} data-subcard="true" data-card-level="3" className="exp-inner-tile rounded-xl px-3 py-2.5 border border-[var(--border-subcard)] flex items-start gap-2">
                            <WebIcon name="folder" className="w-4 h-4 shrink-0 mt-0.5" style={{ color: headingAccent }} />
                            <span data-subcard-title="true" className="subcard-title-synced text-[calc(13.5px*var(--font-scale,1))] font-medium leading-snug" style={{ color: headingAccent }}>
                              {proj}
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  {/* CARD 05: CAM KẾT CHẤT LƯỢNG */}
                  <div
                    data-section-card="true"
                    data-card-level="2"
                    className="exp-section-card exp-bento-card-equal h-full rounded-[14px] p-4 sm:p-5 border border-[var(--border-subcard)] flex flex-col justify-between gap-3"
                  >
                    <div className="card-header-sync flex items-center justify-between gap-2.5 pb-2 border-b border-[var(--border-subcard)]">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums leading-none" style={{ color: headingAccent }}>
                          05
                        </span>
                        <WebIcon name="shield-check" className="w-4 h-4 shrink-0" style={{ color: headingAccent }} />
                        <h4 data-card-title="true" className="card-title-synced text-[calc(16px*var(--font-scale,1))] font-bold m-0" style={{ color: headingAccent }}>
                          {isEn ? 'QUALITY COMMITMENT' : 'CAM KẾT CHẤT LƯỢNG'}
                        </h4>
                      </div>
                      <WebIcon name="chevron-right" className="w-4 h-4 shrink-0" style={{ color: headingAccent }} />
                    </div>

                    <div className="flex flex-col gap-2.5 flex-1">
                      <div data-subcard="true" data-card-level="3" className="exp-inner-tile flex-1 rounded-xl p-3.5 border border-[var(--border-subcard)] flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${headingAccent}1A`, color: headingAccent }}>
                          <WebIcon name="check-circle" className="w-4 h-4" />
                        </span>
                        <div className="text-[calc(14px*var(--font-scale,1))] leading-relaxed font-medium" style={{ color: 'var(--text-primary)' }}>
                          {isEn ? 'Sustainable customer service quality excellence.' : 'Giao quan điểm dịch vụ khách hàng bền vững.'}
                        </div>
                      </div>

                      <div data-subcard="true" data-card-level="3" className="exp-inner-tile flex-1 rounded-xl p-3.5 border border-[var(--border-subcard)] flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${headingAccent}1A`, color: headingAccent }}>
                          <WebIcon name="shield" className="w-4 h-4" />
                        </span>
                        <div className="text-[calc(14px*var(--font-scale,1))] leading-relaxed font-medium" style={{ color: 'var(--text-primary)' }}>
                          {isEn ? 'Preserve & grow core business values alongside customers.' : 'Bảo toàn & phát triển giá trị cốt lõi cùng khách hàng và doanh nghiệp.'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CARD 06: KỶ NIỆM TRONG CÔNG VIỆC */}
                  <div
                    data-section-card="true"
                    data-card-level="2"
                    className="exp-section-card exp-bento-card-equal h-full rounded-[14px] p-4 sm:p-5 border border-[var(--border-subcard)] flex flex-col justify-between gap-3"
                  >
                    <div className="card-header-sync flex items-center justify-between gap-2.5 pb-2 border-b border-[var(--border-subcard)]">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums leading-none" style={{ color: headingAccent }}>
                          06
                        </span>
                        <WebIcon name="camera" className="w-4 h-4 shrink-0" style={{ color: headingAccent }} />
                        <h4 data-card-title="true" className="card-title-synced text-[calc(16px*var(--font-scale,1))] font-bold m-0" style={{ color: headingAccent }}>
                          {isEn ? 'WORKPLACE MEMORIES' : 'KỶ NIỆM TRONG CÔNG VIỆC'}
                        </h4>
                      </div>
                      {carouselPhotos.length > 1 ? (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              SoundEngine.playTap();
                              setCarouselPhotoIndex((prev) => (prev - 1 + carouselPhotos.length) % carouselPhotos.length);
                            }}
                            aria-label={isEn ? 'Previous photo' : 'Ảnh trước'}
                            className="ums-surface-btn w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
                          >
                            <WebIcon name="chevron-left" className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              SoundEngine.playTap();
                              setCarouselPhotoIndex((prev) => (prev + 1) % carouselPhotos.length);
                            }}
                            aria-label={isEn ? 'Next photo' : 'Ảnh tiếp'}
                            className="ums-surface-btn w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
                          >
                            <WebIcon name="chevron-right" className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <WebIcon name="chevron-right" className="w-4 h-4 shrink-0" style={{ color: headingAccent }} />
                      )}
                    </div>

                    {featuredPhoto && (
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          SoundEngine.playTap();
                          setLightboxIndex(safeCarouselIndex);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            SoundEngine.playTap();
                            setLightboxIndex(safeCarouselIndex);
                          }
                        }}
                        className="relative flex-1 w-full min-h-[190px] sm:min-h-[220px] rounded-[12px] overflow-hidden cursor-pointer group"
                      >
                        <SafeImage
                          src={featuredPhoto.src}
                          alt={featuredPhoto.title}
                          fallbackText={featuredPhoto.title}
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                        />
                        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent pointer-events-none" />
                        <div className="absolute bottom-0 inset-x-0 p-3 z-10 flex items-end justify-between gap-2 text-white">
                          <div className="min-w-0">
                            <div className="text-[calc(14px*var(--font-scale,1))] font-bold truncate">{featuredPhoto.title}</div>
                            <div className="text-[calc(12px*var(--font-scale,1))] text-white/80 truncate">{featuredPhoto.desc}</div>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[calc(12px*var(--font-scale,1))] font-bold bg-white/20 backdrop-blur-xs shrink-0 tabular-nums">
                            {safeCarouselIndex + 1}/{carouselPhotos.length}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Photo Lightbox Overlay */}
      {item &&
        activePhoto &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxIndex(null);
            }}
            className="fixed inset-0 z-[1300] bg-black/85 backdrop-blur-md p-4 flex flex-col items-center justify-center gap-3 animate-in fade-in duration-150 font-play"
          >
            <div className="w-full max-w-4xl flex items-center justify-between text-white">
              <div className="min-w-0">
                <div className="text-[15px] font-bold truncate">{activePhoto.title}</div>
                <div className="text-[12px] text-white/75 truncate">{activePhoto.desc}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[12px] text-white/75 tabular-nums">
                  {(lightboxIndex ?? 0) + 1}/{item.photos.length}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label={isEn ? 'Close image preview' : 'Đóng xem ảnh'}
                  className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
                >
                  <WebIcon name="x" className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="relative w-full max-w-4xl max-h-[76dvh] flex items-center justify-center">
              {item.photos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null ? 0 : (prev - 1 + item.photos.length) % item.photos.length
                    )
                  }
                  aria-label={isEn ? 'Previous photo' : 'Ảnh trước'}
                  className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center mr-2 shrink-0 cursor-pointer"
                >
                  <WebIcon name="chevron-left" className="w-5 h-5" />
                </button>
              )}

              <img
                src={activePhoto.src}
                alt={activePhoto.title}
                referrerPolicy="no-referrer"
                className={cn(
                  'max-h-[74dvh] max-w-full rounded-[12px] object-contain shadow-2xl border-0'
                )}
              />

              {item.photos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null ? 0 : (prev + 1) % item.photos.length
                    )
                  }
                  aria-label={isEn ? 'Next photo' : 'Ảnh tiếp'}
                  className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center ml-2 shrink-0 cursor-pointer"
                >
                  <WebIcon name="chevron-right" className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
});

ExperienceDetailModal.displayName = 'ExperienceDetailModal';
