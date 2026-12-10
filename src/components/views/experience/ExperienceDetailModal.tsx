'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import type { MilestoneItem, EcosystemLogo, MilestoneIntro, MilestoneKpi, MilestonePhoto } from '@/data/experienceMilestones';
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

  useEffect(() => {
    setLightboxIndex(null);
  }, [item?.key]);

  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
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
    item && lightboxIndex !== null && item.photos[lightboxIndex] ? item.photos[lightboxIndex] : null;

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
        {/* Modal Top Header */}
        <div
          className="px-4 sm:px-6 py-3.5 border-b flex items-center justify-between gap-3 shrink-0"
          style={{
            borderColor: 'var(--border-subcard, rgba(148, 163, 184, 0.25))',
            background: 'var(--bg-modal-header, var(--bg-header, var(--bg-subcard)))',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <RectangularBrandLogo
              logoUrl={item.logoUrl}
              altText={item.subCompanies}
              sizeClass="w-[120px] sm:w-[144px] h-[40px]"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3
                  id="exp-modal-heading"
                  className="text-[16px] sm:text-[20px] font-bold truncate"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {item.company} {item.subCompanies}
                </h3>
                <span
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white shrink-0"
                  style={{ backgroundColor: item.hexColor }}
                >
                  {item.cardYearLabel}
                </span>
              </div>
              <p
                className="text-[12px] sm:text-[12.5px] mt-0.5 line-clamp-1"
                style={{ color: 'var(--text-secondary)' }}
              >
                {item.roleTitle} • {item.industry} • {item.location}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span
              className="hidden sm:inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full border"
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
              className="ums-surface-btn w-8 h-8 sm:w-9 sm:h-9 rounded-full border flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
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
              className="ums-surface-btn w-8 h-8 sm:w-9 sm:h-9 rounded-full border flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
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
              className="theme-modal-close w-8 h-8 sm:w-9 sm:h-9 rounded-full border flex items-center justify-center transition-colors hover:text-rose-500 cursor-pointer"
            >
              <WebIcon name="x" className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Bento Grid Content */}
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
          className="exp-bento-detail-shell flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y custom-scroll p-4 sm:p-6 space-y-5"
        >
          {/* Bento Grid 3-Row Layout */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* ROW 1 - Cell 1 (2 Columns Span): Highlight & Philosophy */}
            <div className="exp-detail-subcard md:col-span-2 rounded-[14px] p-5 border border-[var(--border-subcard)] relative overflow-hidden shadow-md flex flex-col justify-between">
              <div
                aria-hidden="true"
                className="absolute -top-12 -right-12 w-44 h-44 rounded-full blur-3xl opacity-15 pointer-events-none"
                style={{ backgroundColor: item.hexColor }}
              />
              <div className="relative z-10">
                <div
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-white text-[11px] font-bold tracking-wide mb-2 shadow-xs"
                  style={{ backgroundColor: item.hexColor }}
                >
                  <WebIcon name="award" className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Key Impact & Focus Role' : 'Dấu ấn & Vai trò trọng tâm'}</span>
                </div>
                <p
                  className="text-[14px] leading-relaxed"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {item.highlightText}
                </p>
              </div>
              <div
                className="relative z-10 mt-4 pt-3 border-t text-[12.5px]"
                style={{
                  borderColor: 'var(--border-subcard)',
                  color: 'var(--text-secondary)',
                }}
              >
                <span className="font-bold" style={{ color: 'var(--text-primary)' }}>
                  {isEn ? 'Operational philosophy:' : 'Triết lý vận hành:'}
                </span>{' '}
                {item.philosophy}
              </div>
            </div>

            {/* ROW 1 - Cell 2 (1 Column): Quick Access Scale & Ecosystem */}
            <div className="exp-detail-subcard rounded-[14px] p-4 sm:p-5 border flex flex-col justify-between gap-3">
              <div>
                <div
                  className="text-[11.5px] font-bold tracking-wide mb-2"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {isEn ? 'Scale & Metadata' : 'Quy mô & Thông số'}
                </div>
                <div className="space-y-1.5 text-[12.5px]">
                  <div className="exp-inner-tile px-3 py-1.5 rounded-lg border">
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {isEn ? 'Period: ' : 'Giai đoạn: '}
                    </span>
                    <span className="font-bold" style={{ color: 'var(--text-primary)' }}>
                      {item.period} ({item.tenure})
                    </span>
                  </div>
                  <div className="exp-inner-tile px-3 py-1.5 rounded-lg border">
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {isEn ? 'Team size: ' : 'Nhân sự: '}
                    </span>
                    <span className="font-bold" style={{ color: item.hexColor }}>
                      {item.scaleDesc}
                    </span>
                  </div>
                  <div className="exp-inner-tile px-3 py-1.5 rounded-lg border">
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {isEn ? 'Location: ' : 'Địa điểm: '}
                    </span>
                    <span className="font-bold" style={{ color: 'var(--text-primary)' }}>
                      {item.location}
                    </span>
                  </div>
                </div>
              </div>
              <div>
                <div
                  className="text-[11.5px] font-bold tracking-wide mb-1.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {isEn ? 'Brand Ecosystem' : 'Hệ sinh thái thương hiệu'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {item.ecosystemLogos.map((eco: EcosystemLogo, i: number) => (
                    <RectangularBrandLogo
                      key={i}
                      logoUrl={eco.src}
                      altText={eco.name}
                      sizeClass="w-[94px] h-[28px]"
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* ROW 2 - 3 Equal Columns: Core Pillars (Intro) */}
            {item.intro.map((pillar: MilestoneIntro, idx: number) => (
              <div
                key={idx}
                className="exp-detail-subcard rounded-[14px] p-4 border shadow-xs flex flex-col justify-between transition-colors hover:border-[var(--color-primary)]"
              >
                <div>
                  <div className="w-full h-24 rounded-[10px] overflow-hidden mb-3 bg-black/15 relative">
                    <SafeImage
                      src={item.photos[idx]?.src || item.bannerUrl}
                      alt={pillar.title}
                      fallbackText={item.subCompanies}
                      className="w-full h-full object-cover"
                    />
                    <span
                      className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded text-[10.5px] font-bold text-white shadow-xs"
                      style={{ backgroundColor: item.hexColor }}
                    >
                      {isEn ? `Pillar 0${idx + 1}` : `Trụ cột 0${idx + 1}`}
                    </span>
                  </div>
                  <h4
                    className="text-[14px] font-bold mb-1.5"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {pillar.title}
                  </h4>
                  <p
                    className="text-[12.5px] leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {pillar.desc}
                  </p>
                </div>
              </div>
            ))}

            {/* ROW 3 - Cell 1: Core Tasks */}
            <div className="exp-detail-subcard rounded-[14px] p-5 border relative overflow-hidden">
              <div className="relative z-10">
                <h4
                  className="text-[14px] font-bold mb-2.5 flex items-center gap-1.5"
                  style={{ color: item.hexColor }}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: item.hexColor }}
                  />
                  <span>{isEn ? 'Core Responsibilities' : 'Nhiệm vụ trọng tâm'}</span>
                </h4>
                <ul
                  className="space-y-1.5 text-[12px] leading-snug"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {item.tasks.map((task: string, idx: number) => (
                    <li key={idx}>{task}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* ROW 3 - Cell 2: KPIs & SLA */}
            <div className="exp-detail-subcard rounded-[14px] p-5 border border-[var(--border-subcard)] relative overflow-hidden shadow-md">
              <div className="relative z-10">
                <h4
                  className="text-[14px] font-bold mb-3 flex items-center gap-1.5"
                  style={{ color: 'var(--color-primary)' }}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: item.hexColor }}
                  />
                  <span>{isEn ? 'KPIs & SLA Performance' : 'Chỉ số KPI & Hiệu quả SLA'}</span>
                </h4>
                <div className="space-y-3">
                  {item.kpis.map((kpi: MilestoneKpi, idx: number) => (
                    <div key={idx}>
                      <div className="flex justify-between gap-2 text-[12px] mb-1">
                        <span style={{ color: 'var(--text-secondary)' }}>{kpi.label}</span>
                        <span className="font-bold shrink-0" style={{ color: item.hexColor }}>
                          {kpi.displayValue}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: item.hexColor }}
                        />
                        <div
                          className="flex-1 h-1.5 rounded-full overflow-hidden border"
                          style={{
                            borderColor: 'var(--border-subcard)',
                            backgroundColor: 'color-mix(in srgb, var(--text-primary) 10%, transparent)',
                          }}
                        >
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${kpi.percent}%`, backgroundColor: item.hexColor }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ROW 3 - Cell 3: Achievements & Interactive Linked Projects */}
            <div className="exp-detail-subcard rounded-[14px] p-5 border border-[var(--border-subcard)] relative overflow-hidden shadow-md">
              <div
                aria-hidden="true"
                className="absolute -bottom-10 -left-10 w-36 h-36 rounded-full blur-2xl opacity-15 pointer-events-none"
                style={{ backgroundColor: item.hexColor }}
              />
              <div className="relative z-10">
                <h4
                  className="text-[14px] font-bold mb-2.5 flex items-center gap-1.5"
                  style={{ color: 'var(--color-primary)' }}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: item.hexColor }}
                  />
                  <span>{isEn ? 'Featured Projects & Achievements' : 'Dự án & Thành tựu tiêu biểu'}</span>
                </h4>
                <div className="flex flex-wrap gap-1.5">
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
                        className="exp-inner-tile inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subcard)] hover:border-[var(--color-primary)] text-[11.5px] font-medium text-[var(--text-primary)] text-left transition-colors cursor-pointer"
                      >
                        <span>{proj}</span>
                        <WebIcon name="arrow-up-right" className="w-3 h-3 shrink-0 opacity-85 text-[var(--color-primary)]" />
                      </button>
                    ) : (
                      <span
                        key={idx}
                        className="exp-inner-tile px-2.5 py-1 rounded-lg border border-[var(--border-subcard)] text-[11.5px] font-medium text-[var(--text-primary)]"
                      >
                        {proj}
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Memory Photos Gallery with Click-to-Zoom Lightbox */}
          <div className="pt-1">
            <h4
              className="text-[13.5px] font-bold mb-2.5 flex items-center gap-2"
              style={{ color: 'var(--text-primary)' }}
            >
              <WebIcon name="images" className="w-4 h-4 text-[var(--color-primary)]" />
              <span>
                {isEn
                  ? `Work Memory Gallery (${item.photos.length} photos)`
                  : `Hình ảnh kỷ niệm công tác (${item.photos.length} ảnh)`}
              </span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {item.photos.map((photo: MilestonePhoto, idx: number) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    SoundEngine.playTap();
                    setLightboxIndex(idx);
                  }}
                  aria-label={`${photo.title} — ${photo.desc}`}
                  className="exp-detail-subcard rounded-[12px] overflow-hidden border group text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                >
                  <div className="aspect-[16/10] overflow-hidden relative bg-black/15">
                    <SafeImage
                      src={photo.src}
                      alt={photo.title}
                      fallbackText={photo.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/55 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <WebIcon name="zoom-in" className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <div className="p-2">
                    <div
                      className="text-[11.5px] font-bold truncate"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {photo.title}
                    </div>
                    <div
                      className="text-[10.5px] truncate"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {photo.desc}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Photo Lightbox Overlay (portaled to document.body for full-viewport zoom) */}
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
                <span className="text-[12px] text-white/75">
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
