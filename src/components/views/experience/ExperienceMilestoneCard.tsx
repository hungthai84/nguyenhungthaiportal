'use client';

import React from 'react';
import type { MilestoneItem } from '@/data/experienceMilestones';
import { RectangularBrandLogo, SafeImage } from './ExperienceBrandLogo';
import { WebIcon } from '@/components/ui/WebIcon';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { cn } from '@/lib/utils';

export interface ExperienceMilestoneCardProps {
  item: MilestoneItem;
  isActive: boolean;
  isEn: boolean;
  isDarkTheme: boolean;
  cardRef?: (el: HTMLElement | null) => void;
  onActivateOrOpen: (cardEl: HTMLElement) => void;
}

export const ExperienceMilestoneCard: React.FC<ExperienceMilestoneCardProps> = React.memo(({
  item,
  isActive,
  isEn,
  isDarkTheme: _isDarkTheme,
  cardRef,
  onActivateOrOpen,
}) => {
  const progressPct = Math.round(
    item.kpis.reduce((acc, curr) => acc + curr.percent, 0) / Math.max(1, item.kpis.length)
  );

  return (
    <article
      ref={cardRef}
      role="button"
      tabIndex={0}
      data-element-name={`Thẻ kinh nghiệm: ${item.subCompanies}`}
      data-element-type="card"
      data-element-page="experience"
      data-active={isActive ? 'true' : 'false'}
      onClick={(e) => {
        SoundEngine.playTap();
        onActivateOrOpen(e.currentTarget);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          SoundEngine.playTap();
          onActivateOrOpen(e.currentTarget);
        }
      }}
      style={{
        borderColor: isActive ? item.hexColor : undefined,
        boxShadow: isActive ? `0 12px 28px -8px ${item.hexColor}40` : undefined,
      }}
      className={cn(
        'project-card u308-card group relative flex flex-col justify-between overflow-hidden rounded-[var(--radius-card,14px)] border transition-colors duration-200 cursor-pointer select-none text-left h-full min-h-[300px] max-h-full min-w-0 box-border bg-[var(--surface-primary-bg,var(--bg-card))] border-[var(--border-subcard)]',
        isActive && 'ring-2 ring-offset-1'
      )}
    >
      {/* 1. Ảnh bìa thẻ kinh nghiệm (Thu nhỏ xuống 1/3 kích thước) */}
      <div
        data-media-card="image"
        className="project-card-banner u308-ph relative z-10 w-full m-0 px-3 pt-3 pb-0 bg-transparent shrink-0 box-border border-0"
      >
        <div className="project-card-banner-frame relative w-full aspect-[16/3.8] max-h-[64px] overflow-hidden rounded-[8px] bg-[var(--surface-tertiary-bg,var(--bg-subcard))] border border-[var(--border-subcard)]">
          <SafeImage
            src={item.bannerUrl}
            alt={item.subCompanies}
            fallbackText={item.subCompanies}
            loading="eager"
            className="w-full h-full object-cover object-center rounded-[8px] block m-0 p-0"
          />
          <div
            className="project-card-banner-scrim absolute inset-0 pointer-events-none rounded-[8px]"
            style={{
              background:
                'linear-gradient(180deg, rgba(15, 23, 42, 0.38) 0%, rgba(15, 23, 42, 0.04) 45%, rgba(15, 23, 42, 0.6) 100%)',
            }}
          />

          {/* Dịch vụ chuyển lên góc phải trên ảnh bìa thay vì số năm */}
          <span
            className="project-card-code-badge banner-control-pill absolute top-1 right-1.5 z-20 typo-badge font-mono px-2 py-0.5 rounded-full inline-flex items-center gap-1 font-semibold text-white bg-slate-950/70 border border-white/25 backdrop-blur-md pointer-events-none text-[10px]"
          >
            <WebIcon name="layers" className="w-2.5 h-2.5 shrink-0" style={{ color: item.hexColor }} />
            <span>{item.tag}</span>
          </span>
        </div>
      </div>

      {/* 2. Thân thẻ Kinh nghiệm */}
      <div className="project-card-body project-card__content u308-tx relative z-10 flex-1 flex flex-col justify-between gap-2.5 p-[var(--grid-cards-padding,var(--space-card-padding,14px))] min-w-0">
        <div className="min-w-0 flex flex-col gap-2">
          {/* Logo để trước tên công ty & Tiêu đề tên công ty chỉnh 2 dòng */}
          <div className="flex items-start gap-2.5 min-w-0">
            <RectangularBrandLogo
              logoUrl={item.logoUrl}
              altText={item.subCompanies}
              sizeClass="w-[72px] sm:w-[82px] h-[26px] shrink-0 mt-0.5"
            />
            <div className="card-header-sync w-full min-w-0 flex-1" style={{ color: item.hexColor }}>
              <h3
                className="u050-h typo-h4 card-title-synced font-play font-bold leading-snug m-0 p-0 w-full min-w-0 text-left block line-clamp-2 text-sm sm:text-[14.5px]"
                data-card-title="true"
                style={{
                  color: item.hexColor,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  wordBreak: 'break-word',
                }}
                title={`${item.company} ${item.subCompanies}`}
              >
                {item.company} {item.subCompanies}
              </h3>
            </div>
          </div>

          {/* Dưới tên công ty là Vị trí thêm icon trước vị trí */}
          <div className="flex items-center gap-1.5 text-xs text-[var(--text-primary)] font-bold min-w-0">
            <WebIcon name="briefcase" className="w-3.5 h-3.5 shrink-0" style={{ color: item.hexColor }} />
            <span className="truncate">{item.roleTitle}</span>
          </div>

          {/* Dưới vị trí là quản lý thêm icon trước quản lý */}
          <div className="flex items-center gap-1.5 text-[11.5px] text-[var(--text-secondary)] font-medium min-w-0">
            <WebIcon name="users" className="w-3.5 h-3.5 shrink-0" style={{ color: item.hexColor }} />
            <span className="truncate">{item.scaleDesc}</span>
          </div>

          {/* Tóm tắt nội dung dấu ấn công tác */}
          <p
            className="typo-caption text-[var(--text-secondary)] leading-relaxed break-words m-0 line-clamp-2 mt-0.5"
          >
            {item.highlightText}
          </p>
        </div>

        {/* 3. Chân thẻ: Thanh tiến độ KPI & Nút hành động (Số năm chuyển xuống chân thẻ) */}
        <div className="project-card__actions mt-auto flex flex-col gap-2 pt-2 border-t border-[var(--border-subcard)] min-w-0">
          <div className="flex items-center gap-2 w-full min-w-0">
            <div className="flex-1 h-1.5 rounded-full bg-[var(--pillar-progress-track,rgba(148,163,184,0.28))] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%`, backgroundColor: item.hexColor }}
              />
            </div>
            <span className="typo-badge font-mono font-bold tabular-nums shrink-0 text-xs" style={{ color: item.hexColor }}>
              {progressPct}%
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 w-full min-w-0">
            {/* Vị trí số năm được đưa xuống chân thẻ thay cho dịch vụ */}
            <span
              className="u050-btn inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full border border-[var(--border-subcard)] bg-[var(--surface-tertiary-bg,var(--bg-subcard))] text-[var(--text-primary)] text-[11px] font-bold shadow-xs shrink-0 whitespace-nowrap"
              title={`${item.cardYearLabel} • ${item.tenure}`}
            >
              <WebIcon name="calendar" className="w-3.5 h-3.5 shrink-0" style={{ color: item.hexColor }} />
              <span>{item.cardYearLabel}</span>
              <span className="text-[10px] text-[var(--text-secondary)]">({item.tenure})</span>
            </span>

            <span
              className="inline-flex items-center gap-1 typo-caption font-bold shrink-0 whitespace-nowrap"
              style={{ color: item.hexColor }}
            >
              <span>{isEn ? 'Details' : 'Chi tiết'}</span>
              <WebIcon name="arrow-right" className="w-3.5 h-3.5 shrink-0" />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
});

ExperienceMilestoneCard.displayName = 'ExperienceMilestoneCard';

export default ExperienceMilestoneCard;