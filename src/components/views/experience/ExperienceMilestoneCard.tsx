'use client';

import React, { useMemo } from 'react';
import type { MilestoneItem } from '@/data/experienceMilestones';
import { RectangularBrandLogo, SafeImage } from './ExperienceBrandLogo';
import { WebIcon } from '@/components/ui/WebIcon';
import { cn } from '@/lib/utils';

export interface ExperienceMilestoneCardProps {
  item: MilestoneItem;
  isActive: boolean;
  isEn: boolean;
  isDarkTheme: boolean;
  onActivateOrOpen: (cardEl?: HTMLElement | null) => void;
  cardRef?: (el: HTMLElement | null) => void;
}

export const ExperienceMilestoneCard: React.FC<ExperienceMilestoneCardProps> = React.memo(({
  item,
  isEn,
  onActivateOrOpen,
  cardRef,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onActivateOrOpen(e.currentTarget);
    }
  };

  // Tính toán tỷ lệ phần trăm KPI hoàn thành thực tế từ dữ liệu cột mốc
  const progressPct = useMemo(() => {
    if (!item.kpis || item.kpis.length === 0) return 100;
    const total = item.kpis.reduce((acc, k) => acc + (k.percent || 0), 0);
    return Math.round(total / item.kpis.length);
  }, [item.kpis]);

  return (
    <article
      ref={cardRef}
      id={`experience-card-${item.key}`}
      role="button"
      tabIndex={0}
      aria-label={`${item.subCompanies} (${item.period}) — ${item.roleTitle}`}
      data-element-type="card"
      data-section-card="true"
      data-card-level="2"
      data-card-type="media"
      data-card-surface="glass"
      data-card-elevation="elevated"
      data-card-interaction="clickable"
      onClick={(e) => onActivateOrOpen(e.currentTarget)}
      onKeyDown={handleKeyDown}
      style={{
        borderColor: `${item.hexColor}45`,
        padding: 0,
        '--u050-accent': item.hexColor,
        '--exp-card-accent': item.hexColor,
      } as React.CSSProperties}
      className={cn(
        'project-card card-item bento-card glass-card u050 group relative h-full p-0 flex flex-col justify-between border select-none cursor-pointer font-play min-w-0 overflow-hidden rounded-[var(--radius-card,14px)] transition-all duration-300',
        'hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]'
      )}
    >
      {/* 1. Ảnh bìa thẻ kinh nghiệm (Banner Image giống cấu trúc thẻ dự án) */}
      <div
        data-media-card="image"
        className="project-card-banner u308-ph relative z-10 w-full m-0 px-3 pt-3 pb-0 bg-transparent shrink-0 box-border border-0"
      >
        <div className="project-card-banner-frame relative w-full aspect-[16/10] overflow-hidden rounded-[10px] bg-[var(--surface-tertiary-bg,var(--bg-subcard))] border border-[var(--border-subcard)]">
          <SafeImage
            src={item.bannerUrl}
            alt={item.subCompanies}
            fallbackText={item.subCompanies}
            loading="eager"
            className="w-full h-full object-cover object-center rounded-[10px] block m-0 p-0 transition-transform duration-300 group-hover:scale-105"
          />
          <div
            className="project-card-banner-scrim absolute inset-0 pointer-events-none rounded-[10px]"
            style={{
              background:
                'linear-gradient(180deg, rgba(15, 23, 42, 0.38) 0%, rgba(15, 23, 42, 0.04) 45%, rgba(15, 23, 42, 0.6) 100%)',
            }}
          />

          {/* Floating Top-Left Tag Badge */}
          <span
            className="project-card-group-badge absolute top-2.5 left-2.5 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full typo-badge font-semibold text-white bg-slate-950/60 border border-white/25 backdrop-blur-md max-w-[64%] truncate pointer-events-none"
          >
            <span
              className="u050-dot w-2 h-2 rounded-full shrink-0 shadow-[0_0_0_3px_color-mix(in_srgb,var(--dot-color)_24%,transparent)]"
              aria-hidden="true"
              style={{ backgroundColor: item.hexColor, '--dot-color': item.hexColor } as React.CSSProperties}
            />
            <WebIcon name="layers" className="w-3 h-3 shrink-0" style={{ color: item.hexColor }} />
            <span className="truncate">{item.tag}</span>
          </span>

          {/* Floating Top-Right Code / Year Badge */}
          <span
            className="project-card-code-badge education-year-badge banner-control-pill absolute top-2.5 right-2.5 z-20 typo-badge font-mono px-2.5 py-1 rounded-full inline-flex items-center gap-1 font-semibold text-white bg-slate-950/60 border border-white/25 backdrop-blur-md pointer-events-none"
          >
            <WebIcon name="calendar" className="w-3 h-3 shrink-0" style={{ color: item.hexColor }} />
            <span>{item.cardYearLabel}</span>
          </span>
        </div>
      </div>

      {/* 2. Thân thẻ Kinh nghiệm (Body Content giống thẻ dự án) */}
      <div className="project-card-body project-card__content u308-tx relative z-10 flex-1 flex flex-col justify-between gap-[var(--space-subcard-gap,12px)] p-[var(--grid-cards-padding,var(--space-card-padding,16px))] min-w-0">
        <div className="min-w-0 flex flex-col gap-1.5">
          {/* Logo thương hiệu & Hệ sinh thái */}
          <div className="flex items-center justify-between gap-2 min-w-0 mb-0.5">
            <RectangularBrandLogo
              logoUrl={item.logoUrl}
              altText={item.subCompanies}
              sizeClass="w-[108px] sm:w-[124px] h-[30px]"
            />
            {item.ecosystemLogos.length > 1 && (
              <span
                title={item.ecosystemLogos.map((e) => e.name).join(' · ')}
                className="px-2 py-0.5 rounded-full text-[10px] font-bold border shadow-xs bg-[var(--bg-subcard)] text-[var(--color-primary)] border-[var(--border-subcard)] shrink-0"
              >
                +{item.ecosystemLogos.length - 1} {isEn ? 'brands' : 'thương hiệu'}
              </span>
            )}
          </div>

          {/* Tiêu đề thẻ: Mã số + Icon + Tên công ty */}
          <div className="card-header-sync w-full min-w-0 min-h-[2.85em]" style={{ color: item.hexColor }}>
            <h3
              className="u050-h typo-h4 card-title-synced font-play font-bold leading-snug m-0 p-0 w-full min-w-0 text-left block line-clamp-2"
              data-card-title="true"
              style={{
                color: item.hexColor,
                display: 'block',
                textWrap: 'wrap',
                wordBreak: 'normal',
                overflowWrap: 'break-word',
              }}
              title={`${item.code ? `${item.code} · ` : ''}${item.subCompanies}`}
            >
              {item.code && (
                <span
                  className="project-card-order-num font-mono font-bold mr-1.5 inline"
                  style={{ color: item.hexColor }}
                >
                  {item.code}
                </span>
              )}
              <WebIcon
                name="briefcase"
                className="project-card-title-icon w-4 h-4 inline align-[-2px] mr-1.5 shrink-0"
                style={{ color: item.hexColor }}
              />
              <span
                className="project-card-title-text inline"
                style={{ color: item.hexColor }}
              >
                {item.subCompanies}
              </span>
            </h3>
          </div>

          {/* Vai trò & Quy mô (Metadata line giống phase & role của thẻ dự án) */}
          <div className="flex items-center gap-1.5 text-[11.5px] text-[var(--text-secondary)] font-medium truncate">
            <span className="font-bold text-[var(--text-primary)] truncate">{item.roleTitle}</span>
            <span aria-hidden="true">•</span>
            <span className="truncate">{item.scaleDesc}</span>
          </div>

          {/* Tóm tắt nội dung dấu ấn công tác */}
          <p
            className="typo-caption text-[var(--text-secondary)] leading-relaxed break-words m-0 line-clamp-2"
          >
            {item.highlightText}
          </p>
        </div>

        {/* 3. Chân thẻ: Thanh tiến độ KPI & Nút hành động */}
        <div className="project-card__actions mt-auto flex flex-col gap-2 pt-2.5 border-t border-[var(--border-subcard)] min-w-0">
          <div className="flex items-center gap-2 w-full min-w-0">
            <div className="flex-1 h-1.5 rounded-full bg-[var(--pillar-progress-track,rgba(148,163,184,0.28))] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%`, backgroundColor: item.hexColor }}
              />
            </div>
            <span className="typo-badge font-mono font-bold tabular-nums shrink-0" style={{ color: item.hexColor }}>
              {progressPct}%
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 w-full min-w-0">
            <span
              className="u050-btn inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full border border-[var(--border-subcard)] bg-[var(--surface-tertiary-bg,var(--bg-subcard))] text-[var(--text-primary)] text-[11.5px] font-bold shadow-xs shrink-0 whitespace-nowrap"
              title={item.period}
            >
              <WebIcon name="clock" className="w-3.5 h-3.5 shrink-0" />
              <span>{item.tenure}</span>
            </span>

            <span
              className="inline-flex items-center gap-1 typo-caption font-bold shrink-0 whitespace-nowrap"
              style={{ color: item.hexColor }}
            >
              <span>{isEn ? 'Details' : 'Chi tiết'}</span>
              <WebIcon name="arrow-right" className="w-3.5 h-3.5 shrink-0" style={{ color: item.hexColor }} />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
});

ExperienceMilestoneCard.displayName = 'ExperienceMilestoneCard';
