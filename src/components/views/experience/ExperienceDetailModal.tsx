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
            className="absolute inset-0 z-40 font-play overflow-hidden"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="exp-modal-heading"
              data-element-type="card"
              initial={
                originRect
                  ? {
                      top: originRect.top,
                      left: originRect.left,
                      width: originRect.width,
                      height: originRect.height,
                      borderRadius: 16,
                      opacity: 0.92,
                    }
                  : {
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      borderRadius: 14,
                      scale: 0.94,
                      opacity: 0,
                    }
              }
              animate={{
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                borderRadius: 14,
                scale: 1,
                opacity: 1,
              }}
              exit={
                originRect
                  ? {
                      top: originRect.top,
                      left: originRect.left,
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
              className="theme-modal-card absolute inset-0 w-full h-full max-h-full !p-0 !gap-0 shadow-2xl flex flex-col overflow-hidden"
              style={{
                color: 'var(--text-primary)',
                background: 'var(--bg-modal, var(--bg-card))',
              }}
            >
              {/* TOP HEADER BAR */}
              <div
                className="px-4 sm:px-6 py-3 border-b flex flex-wrap items-center justify-between gap-3 shrink-0"
                style={{
                  borderColor: 'var(--border-subcard, rgba(148, 163, 184, 0.25))',
                  background: 'var(--bg-modal-header, var(--bg-header, var(--bg-subcard)))',
                }}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <RectangularBrandLogo
                    logoUrl={item.logoUrl}
                    altText={item.subCompanies}
                    sizeClass="w-[104px] sm:w-[126px] h-[42px]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border"
                        style={{
                          backgroundColor: `${item.hexColor}18`,
                          borderColor: `${item.hexColor}40`,
                          color: item.hexColor,
                        }}
                      >
                        <WebIcon name="briefcase" className="w-4 h-4" />
                      </span>
                      <h3
                        id="exp-modal-heading"
                        className="text-sm sm:text-lg font-bold truncate m-0"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.company} {item.subCompanies}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs">
                      <span
                        className="font-medium truncate max-w-full"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {item.ecosystemLogos.length > 1
                          ? `(${item.ecosystemLogos.map((e) => e.name).join(', ')})`
                          : `${item.roleTitle} · ${item.location}`}
                      </span>
                      <span
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white shrink-0 uppercase tracking-wide"
                        style={{ backgroundColor: item.hexColor }}
                      >
                        {item.tag}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Controls: Xem Lộ trình Timeline + Period + Milestone Prev/Next + Close */}
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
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
                    className="hidden md:inline-flex items-center gap-1.5 h-9 px-3 rounded-full border text-xs font-semibold whitespace-nowrap"
                    style={{
                      background: 'var(--surface-tertiary-bg, var(--bg-subcard))',
                      borderColor: 'var(--border-subcard)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <WebIcon name="calendar" className="w-3.5 h-3.5 shrink-0" style={{ color: item.hexColor }} />
                    <span>{item.period}</span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <span
                      className="hidden sm:inline-block text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-full border"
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

              {/* SCROLLABLE CONTENT BODY */}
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
                {/* ===================================================================== */}
                {/* ROW 1: THÔNG TIN VỊ TRÍ (LEFT) + LĨNH VỰC HOẠT ĐỘNG (RIGHT)          */}
                {/* ===================================================================== */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                  {/* LEFT CARD: Thông Tin Vị Trí + 4 ô thông số ngang bằng nhau */}
                  <div className="exp-detail-subcard lg:col-span-7 rounded-[14px] p-4 sm:p-5 border border-[var(--border-subcard)] flex flex-col justify-between gap-4 relative overflow-hidden">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border"
                          style={{
                            backgroundColor: `${item.hexColor}15`,
                            borderColor: `${item.hexColor}35`,
                            color: item.hexColor,
                          }}
                        >
                          <WebIcon name="building-2" className="w-5 h-5" />
                        </span>
                        <div className="leading-tight">
                          <div
                            className="text-base sm:text-xl font-bold"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {isEn ? 'Position' : 'Thông Tin'}
                          </div>
                          <div
                            className="text-base sm:text-xl font-bold"
                            style={{ color: item.hexColor }}
                          >
                            {isEn ? 'Overview' : 'Vị Trí'}
                          </div>
                        </div>
                      </div>

                      <div className="min-w-0 flex-1 text-left sm:text-right">
                        <div
                          className="text-xs sm:text-sm font-bold uppercase tracking-tight leading-snug"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {item.company} {item.subCompanies}
                        </div>
                        <div
                          className="text-xs mt-0.5 truncate"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {isEn
                            ? 'Operational metrics & leadership role details'
                            : 'Chi tiết thông số & vai trò điều hành'}
                        </div>
                      </div>
                    </div>

                    {/* 4 equal-height metadata cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 items-stretch">
                      <div className="exp-inner-tile rounded-xl p-3 border border-[var(--border-subcard)] flex flex-col justify-between gap-2 h-full">
                        <span
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                          style={{ backgroundColor: '#0EA5E9' }}
                        >
                          <WebIcon name="users" className="w-4 h-4" />
                        </span>
                        <div>
                          <div
                            className="text-[10px] font-bold uppercase tracking-wider"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {isEn ? 'TEAM SCALE' : 'QUY MÔ QUẢN LÝ'}
                          </div>
                          <div
                            className="text-xs sm:text-sm font-bold mt-0.5 leading-snug line-clamp-2"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {item.scaleDesc}
                          </div>
                        </div>
                      </div>

                      <div className="exp-inner-tile rounded-xl p-3 border border-[var(--border-subcard)] flex flex-col justify-between gap-2 h-full">
                        <span
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                          style={{ backgroundColor: '#F43F5E' }}
                        >
                          <WebIcon name="award" className="w-4 h-4" />
                        </span>
                        <div>
                          <div
                            className="text-[10px] font-bold uppercase tracking-wider"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {isEn ? 'KEY ROLE' : 'VAI TRÒ CHÍNH'}
                          </div>
                          <div
                            className="text-xs sm:text-sm font-bold mt-0.5 leading-snug line-clamp-2"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {item.roleTitle}
                          </div>
                        </div>
                      </div>

                      <div className="exp-inner-tile rounded-xl p-3 border border-[var(--border-subcard)] flex flex-col justify-between gap-2 h-full">
                        <span
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                          style={{ backgroundColor: '#6366F1' }}
                        >
                          <WebIcon name="clock" className="w-4 h-4" />
                        </span>
                        <div>
                          <div
                            className="text-[10px] font-bold uppercase tracking-wider"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {isEn ? 'TIMELINE' : 'THỜI GIAN'}
                          </div>
                          <div
                            className="text-xs sm:text-sm font-bold tabular-nums mt-0.5 leading-snug"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {item.cardYearLabel}
                          </div>
                        </div>
                      </div>

                      <div className="exp-inner-tile rounded-xl p-3 border border-[var(--border-subcard)] flex flex-col justify-between gap-2 h-full">
                        <span
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                          style={{ backgroundColor: '#A855F7' }}
                        >
                          <WebIcon name="map-pin" className="w-4 h-4" />
                        </span>
                        <div>
                          <div
                            className="text-[10px] font-bold uppercase tracking-wider"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {isEn ? 'LOCATION' : 'ĐỊA ĐIỂM'}
                          </div>
                          <div
                            className="text-xs sm:text-sm font-bold mt-0.5 leading-snug line-clamp-2"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {item.location}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT CARD: Lĩnh Vực Hoạt Động */}
                  <div className="exp-detail-subcard lg:col-span-5 rounded-[14px] p-4 sm:p-5 border border-[var(--border-subcard)] flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[var(--border-subcard)]">
                      <h4
                        className="text-sm sm:text-base font-bold m-0 flex items-center gap-2"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        <WebIcon
                          name="layers"
                          className="w-4 h-4 shrink-0"
                          style={{ color: item.hexColor }}
                        />
                        <span>{isEn ? 'Business Domains' : 'Lĩnh Vực Hoạt Động'}</span>
                      </h4>
                      <span
                        className="text-[11px] font-semibold"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {item.tenure}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1.5 flex-1 justify-center">
                      {activityItems.map((act) => (
                        <div
                          key={act.id}
                          className="exp-inner-tile rounded-xl px-2.5 py-2 border border-[var(--border-subcard)] flex items-center gap-2.5"
                        >
                          {act.logoSrc ? (
                            <div className="w-8 h-8 rounded-full bg-white border border-slate-200/80 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                              <img
                                src={act.logoSrc}
                                alt={act.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-contain"
                              />
                            </div>
                          ) : (
                            <span
                              className="w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0"
                              style={{ backgroundColor: act.accentColor }}
                            >
                              <WebIcon name={act.iconName} className="w-3.5 h-3.5" />
                            </span>
                          )}

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="text-xs sm:text-[13px] font-bold truncate"
                                style={{ color: 'var(--text-primary)' }}
                              >
                                {act.name}
                              </span>
                              <span
                                className="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0"
                                style={{
                                  backgroundColor: `${act.accentColor}16`,
                                  color: act.accentColor,
                                }}
                              >
                                {act.badge}
                              </span>
                            </div>
                            <div
                              className="text-[11px] truncate"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {act.subtitle}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* ===================================================================== */}
                {/* ROW 2: SHOWCASE BANNER CARD                                           */}
                {/* ===================================================================== */}
                <div className="exp-detail-subcard rounded-[14px] border border-[var(--border-subcard)] relative overflow-hidden min-h-[175px] flex flex-col justify-between p-4 sm:p-5">
                  {/* Right-aligned Banner Visual with Gradient Scrim */}
                  <div className="absolute inset-y-0 right-0 w-full md:w-[52%] pointer-events-none z-0 overflow-hidden">
                    <SafeImage
                      src={item.bannerUrl}
                      alt={item.subCompanies}
                      fallbackText={item.subCompanies}
                      className="w-full h-full object-cover object-center opacity-35 md:opacity-90"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{
                        background: isDarkTheme
                          ? 'linear-gradient(90deg, rgba(15, 23, 42, 0.98) 0%, rgba(15, 23, 42, 0.72) 45%, rgba(15, 23, 42, 0.18) 100%)'
                          : 'linear-gradient(90deg, rgba(255, 255, 255, 0.96) 0%, rgba(255, 255, 255, 0.78) 45%, rgba(255, 255, 255, 0.12) 100%)',
                      }}
                    />
                  </div>

                  <div className="relative z-10 flex flex-col justify-between gap-3 max-w-2xl">
                    {/* Ecosystem Brand Logos Row */}
                    <div className="flex flex-wrap items-center gap-2">
                      {item.ecosystemLogos.map((eco: EcosystemLogo, idx: number) => (
                        <RectangularBrandLogo
                          key={idx}
                          logoUrl={eco.src}
                          altText={eco.name}
                          sizeClass="w-[88px] sm:w-[102px] h-[28px]"
                        />
                      ))}
                    </div>

                    <div>
                      <div
                        className="text-xs font-bold uppercase tracking-wider mb-0.5"
                        style={{ color: item.hexColor }}
                      >
                        {item.roleTitle} · {item.cardYearLabel}
                      </div>
                      <h4
                        className="text-base sm:text-xl font-bold leading-snug m-0"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.subCompanies} — {item.tag}
                      </h4>
                    </div>

                    {/* Industry highlights */}
                    <div className="flex flex-wrap items-center gap-2">
                      {industryChips.map((chip, idx) => (
                        <span
                          key={idx}
                          className="exp-inner-tile inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[var(--border-subcard)] text-xs font-bold"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          <WebIcon
                            name={idx === 0 ? 'layers' : idx === 1 ? 'zap' : 'award'}
                            className="w-3.5 h-3.5 shrink-0"
                            style={{ color: item.hexColor }}
                          />
                          <span>{chip}</span>
                        </span>
                      ))}
                    </div>

                    {/* Bottom Banner Strip */}
                    <div className="pt-1">
                      <span
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold text-white shadow-xs"
                        style={{ backgroundColor: item.hexColor }}
                      >
                        <span>
                          {item.company} {item.subCompanies} • {item.period}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* ===================================================================== */}
                {/* ROW 3: HÌNH KỶ NIỆM (LEFT) + TỔNG QUAN GIAI ĐOẠN (RIGHT)              */}
                {/* ===================================================================== */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                  {/* LEFT: Hình Kỷ Niệm Interactive Carousel */}
                  <div className="exp-detail-subcard lg:col-span-5 rounded-[14px] p-4 border border-[var(--border-subcard)] flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <h4
                        className="text-sm sm:text-base font-bold m-0 flex items-center gap-2"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        <WebIcon
                          name="camera"
                          className="w-4 h-4 shrink-0"
                          style={{ color: item.hexColor }}
                        />
                        <span>{isEn ? 'Memory Gallery' : 'Hình Kỷ Niệm'}</span>
                      </h4>

                      <button
                        type="button"
                        onClick={() => {
                          SoundEngine.playTap();
                          setLightboxIndex(safeCarouselIndex);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[var(--border-subcard)] text-xs font-semibold hover:border-[var(--color-primary)] transition-colors cursor-pointer"
                        style={{ color: 'var(--color-primary)' }}
                      >
                        <span>{isEn ? 'View all' : 'Xem thêm'}</span>
                        <WebIcon name="chevron-right" className="w-3.5 h-3.5" />
                      </button>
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
                        aria-label={`${featuredPhoto.title} — ${featuredPhoto.desc}`}
                        className="relative flex-1 min-h-[250px] sm:min-h-[300px] rounded-[12px] overflow-hidden border border-[var(--border-subcard)] bg-slate-950 group cursor-pointer"
                      >
                        <SafeImage
                          src={featuredPhoto.src}
                          alt={featuredPhoto.title}
                          fallbackText={featuredPhoto.title}
                          className="w-full h-full object-cover object-center"
                        />

                        {/* Top/Bottom Contrast Scrim */}
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/15 pointer-events-none"
                        />

                        {/* Left/Right Carousel Buttons */}
                        {carouselPhotos.length > 1 && (
                          <>
                            <button
                              type="button"
                              aria-label={isEn ? 'Previous photo' : 'Ảnh trước'}
                              onClick={(e) => {
                                e.stopPropagation();
                                SoundEngine.playTap();
                                setCarouselPhotoIndex(
                                  (prev) => (prev - 1 + carouselPhotos.length) % carouselPhotos.length
                                );
                              }}
                              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/55 hover:bg-black/80 border border-white/25 text-white flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                            >
                              <WebIcon name="chevron-left" className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              aria-label={isEn ? 'Next photo' : 'Ảnh tiếp theo'}
                              onClick={(e) => {
                                e.stopPropagation();
                                SoundEngine.playTap();
                                setCarouselPhotoIndex(
                                  (prev) => (prev + 1) % carouselPhotos.length
                                );
                              }}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/55 hover:bg-black/80 border border-white/25 text-white flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                            >
                              <WebIcon name="chevron-right" className="w-4 h-4" />
                            </button>
                          </>
                        )}

                        {/* Bottom Caption & Dots */}
                        <div className="absolute bottom-0 inset-x-0 p-3.5 z-10 flex flex-col gap-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white shadow-xs"
                              style={{ backgroundColor: item.hexColor }}
                            >
                              {isEn
                                ? `Memory ${safeCarouselIndex + 1}/${carouselPhotos.length}`
                                : `Kỷ niệm ${safeCarouselIndex + 1}/${carouselPhotos.length}`}
                            </span>

                            {carouselPhotos.length > 1 && (
                              <div className="flex items-center gap-1.5">
                                {carouselPhotos.map((_, idx) => (
                                  <button
                                    key={idx}
                                    type="button"
                                    aria-label={`Photo ${idx + 1}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      SoundEngine.playTap();
                                      setCarouselPhotoIndex(idx);
                                    }}
                                    className={cn(
                                      'h-2 rounded-full transition-all cursor-pointer',
                                      idx === safeCarouselIndex
                                        ? 'w-5 bg-white'
                                        : 'w-2 bg-white/55 hover:bg-white/85'
                                    )}
                                  />
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="text-sm font-bold text-white truncate">
                            {featuredPhoto.title}
                          </div>
                          <div className="text-xs text-white/85 truncate">
                            {featuredPhoto.desc}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* RIGHT: Tổng Quan Giai Đoạn */}
                  <div className="exp-detail-subcard lg:col-span-7 rounded-[14px] p-4 sm:p-5 border border-[var(--border-subcard)] flex flex-col justify-between gap-3">
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-subcard)]">
                      <h4
                        className="text-sm sm:text-base font-bold m-0 flex items-center gap-2"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        <WebIcon
                          name="target"
                          className="w-4 h-4 shrink-0"
                          style={{ color: item.hexColor }}
                        />
                        <span>{isEn ? 'Period Overview' : 'Tổng Quan Giai Đoạn'}</span>
                      </h4>

                      <span
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-bold border shrink-0"
                        style={{
                          backgroundColor: `${item.hexColor}15`,
                          borderColor: `${item.hexColor}35`,
                          color: item.hexColor,
                        }}
                      >
                        {isEn ? `Period ${item.cardYearLabel}` : `Giai Đoạn ${item.cardYearLabel}`}
                      </span>
                    </div>

                    {/* Main Summary Narrative */}
                    <p
                      className="text-xs sm:text-sm leading-relaxed m-0"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {item.highlightText}
                    </p>

                    {/* First 2 Pillars side-by-side */}
                    {item.intro.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-stretch">
                        {item.intro.slice(0, 2).map((pillar: MilestoneIntro, idx: number) => (
                          <div
                            key={idx}
                            className="exp-inner-tile rounded-xl p-3 border border-[var(--border-subcard)] flex flex-col gap-1.5"
                          >
                            <div className="flex items-center gap-1.5">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{
                                  backgroundColor: idx === 0 ? item.hexColor : '#F59E0B',
                                }}
                                aria-hidden="true"
                              />
                              <span
                                className="text-xs font-bold uppercase tracking-wide"
                                style={{ color: 'var(--text-primary)' }}
                              >
                                {pillar.title}
                              </span>
                            </div>
                            <p
                              className="text-xs leading-relaxed m-0"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {pillar.desc}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* 3rd Pillar Full-Width Callout */}
                    {item.intro[2] && (
                      <div className="exp-inner-tile rounded-xl p-3 border border-[var(--border-subcard)] flex items-start gap-3">
                        <span
                          className="w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0 mt-0.5"
                          style={{ backgroundColor: item.hexColor }}
                        >
                          <WebIcon name="users" className="w-4 h-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-0.5">
                            <span
                              className="text-[11px] font-bold uppercase tracking-wide"
                              style={{ color: item.hexColor }}
                            >
                              {item.intro[2].title}
                            </span>
                            <span
                              className="text-xs font-bold"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              · {item.scaleDesc}
                            </span>
                          </div>
                          <p
                            className="text-xs leading-relaxed m-0"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {item.intro[2].desc}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Management Philosophy Quote */}
                    <div className="exp-inner-tile rounded-xl px-3.5 py-2.5 border border-[var(--border-subcard)] flex items-start gap-2.5">
                      <WebIcon
                        name="quote"
                        className="w-4 h-4 shrink-0 mt-0.5"
                        style={{ color: item.hexColor }}
                      />
                      <p
                        className="text-xs leading-relaxed m-0"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <strong style={{ color: 'var(--text-primary)' }}>
                          {isEn ? 'MANAGEMENT PHILOSOPHY: ' : 'TRIẾT LÝ QUẢN TRỊ: '}
                        </strong>
                        {item.philosophy}
                      </p>
                    </div>
                  </div>
                </div>

                {/* ===================================================================== */}
                {/* ROW 4: 01 NHIỆM VỤ TRỌNG TÂM | 02 DỰ ÁN TRIỂN KHAI | 03 HIỆU QUẢ & KPI */}
                {/* ===================================================================== */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                  {/* 01: Nhiệm Vụ Trọng Tâm */}
                  <div className="exp-detail-subcard rounded-[14px] p-4 sm:p-5 border border-[var(--border-subcard)] flex flex-col gap-3">
                    <div className="flex items-center gap-2.5 pb-2 border-b border-[var(--border-subcard)]">
                      <span
                        className="text-xl sm:text-2xl font-bold font-mono tabular-nums leading-none"
                        style={{ color: '#2563EB' }}
                      >
                        01
                      </span>
                      <WebIcon name="list-checks" className="w-4 h-4 text-rose-500 shrink-0" />
                      <h4
                        className="text-sm sm:text-base font-bold m-0"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {isEn ? 'Core Responsibilities' : 'Nhiệm Vụ Trọng Tâm'}
                      </h4>
                    </div>

                    <ul className="space-y-2.5 m-0 p-0 list-none flex-1">
                      {item.tasks.map((task: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span
                            className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold tabular-nums shrink-0 mt-0.5"
                            style={{
                              backgroundColor: `${item.hexColor}18`,
                              color: item.hexColor,
                            }}
                          >
                            {idx + 1}
                          </span>
                          <span
                            className="text-xs sm:text-[13px] leading-snug"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {cleanTaskLabel(task)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 02: Dự Án Triển Khai */}
                  <div className="exp-detail-subcard rounded-[14px] p-4 sm:p-5 border border-[var(--border-subcard)] flex flex-col gap-3">
                    <div className="flex items-center gap-2.5 pb-2 border-b border-[var(--border-subcard)]">
                      <span
                        className="text-xl sm:text-2xl font-bold font-mono tabular-nums leading-none"
                        style={{ color: '#F59E0B' }}
                      >
                        02
                      </span>
                      <WebIcon name="folder-kanban" className="w-4 h-4 text-rose-500 shrink-0" />
                      <h4
                        className="text-sm sm:text-base font-bold m-0"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {isEn ? 'Key Projects' : 'Dự Án Triển Khai'}
                      </h4>
                    </div>

                    <div className="flex flex-col gap-2 flex-1">
                      {item.projects.map((proj: string, idx: number) =>
                        onOpenProjectFromJob ? (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              SoundEngine.playTap();
                              onOpenProjectFromJob(proj);
                            }}
                            title={isEn ? 'View related project' : 'Mở dự án liên quan'}
                            className="exp-inner-tile w-full rounded-lg px-2.5 py-2 border border-[var(--border-subcard)] hover:border-[var(--color-primary)] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <WebIcon
                                name="folder"
                                className="w-3.5 h-3.5 text-amber-500 shrink-0"
                              />
                              <span
                                className="text-xs sm:text-[13px] font-medium truncate"
                                style={{ color: 'var(--text-primary)' }}
                              >
                                {proj}
                              </span>
                            </span>
                            <WebIcon
                              name="arrow-up-right"
                              className="w-3.5 h-3.5 shrink-0 text-[var(--color-primary)]"
                            />
                          </button>
                        ) : (
                          <div
                            key={idx}
                            className="exp-inner-tile rounded-lg px-2.5 py-2 border border-[var(--border-subcard)] flex items-center gap-2"
                          >
                            <WebIcon
                              name="folder"
                              className="w-3.5 h-3.5 text-amber-500 shrink-0"
                            />
                            <span
                              className="text-xs sm:text-[13px] font-medium"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              {proj}
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  {/* 03: Hiệu Quả & KPI */}
                  <div className="exp-detail-subcard rounded-[14px] p-4 sm:p-5 border border-[var(--border-subcard)] flex flex-col gap-3">
                    <div className="flex items-center gap-2.5 pb-2 border-b border-[var(--border-subcard)]">
                      <span
                        className="text-xl sm:text-2xl font-bold font-mono tabular-nums leading-none"
                        style={{ color: '#06B6D4' }}
                      >
                        03
                      </span>
                      <WebIcon name="award" className="w-4 h-4 text-purple-500 shrink-0" />
                      <h4
                        className="text-sm sm:text-base font-bold m-0"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {isEn ? 'Performance & KPIs' : 'Hiệu Quả & KPI'}
                      </h4>
                    </div>

                    <div className="flex flex-col gap-2.5 flex-1">
                      {item.kpis.map((kpi: MilestoneKpi, idx: number) => {
                        const barColor = kpiBarColors[idx % kpiBarColors.length];
                        const iconName = kpiIcons[idx % kpiIcons.length];
                        return (
                          <div
                            key={idx}
                            className="exp-inner-tile rounded-xl p-2.5 border border-[var(--border-subcard)] flex items-center gap-2.5"
                          >
                            <span
                              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                              style={{
                                backgroundColor: `${barColor}1A`,
                                color: barColor,
                              }}
                            >
                              <WebIcon name={iconName} className="w-4 h-4" />
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2 text-xs mb-1">
                                <span
                                  className="font-semibold truncate"
                                  style={{ color: 'var(--text-primary)' }}
                                >
                                  {kpi.label}
                                </span>
                                <span
                                  className="font-bold font-mono tabular-nums shrink-0 px-2 py-0.5 rounded-full text-[11px]"
                                  style={{
                                    backgroundColor: `${barColor}18`,
                                    color: barColor,
                                  }}
                                >
                                  {kpi.displayValue}
                                </span>
                              </div>
                              <div
                                className="w-full h-1.5 rounded-full overflow-hidden"
                                style={{
                                  backgroundColor:
                                    'color-mix(in srgb, var(--text-primary) 10%, transparent)',
                                }}
                              >
                                <div
                                  className="h-full rounded-full transition-all duration-500"
                                  style={{
                                    width: `${Math.min(100, Math.max(0, kpi.percent))}%`,
                                    backgroundColor: barColor,
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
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
                  'max-h-[74dvh] max-w-full rounded-[12px] object-contain shadow-2xl border border-white/15'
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
