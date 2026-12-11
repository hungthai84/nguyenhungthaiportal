'use client';

import React from 'react';
import type { MilestoneItem } from '@/data/experienceMilestones';
import { SafeImage } from './ExperienceBrandLogo';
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

function getAccessibleAccent(hex: string, isDark: boolean): string {
  const match = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return hex;
  const num = parseInt(match[1], 16);
  let r = (num >> 16) & 255;
  let g = (num >> 8) & 255;
  let b = num & 255;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (!isDark && lum > 0.34) {
    r = Math.round(r * 0.66);
    g = Math.round(g * 0.66);
    b = Math.round(b * 0.66);
  } else if (isDark && lum < 0.3) {
    r = Math.round(r + (255 - r) * 0.36);
    g = Math.round(g + (255 - g) * 0.36);
    b = Math.round(b + (255 - b) * 0.36);
  }
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export const ExperienceMilestoneCard: React.FC<ExperienceMilestoneCardProps> = React.memo(({
  item,
  isActive,
  isEn,
  isDarkTheme,
  cardRef,
  onActivateOrOpen,
}) => {
  const progressPct = Math.round(
    item.kpis.reduce((acc, curr) => acc + curr.percent, 0) / Math.max(1, item.kpis.length)
  );
  const accentColor = getAccessibleAccent(item.hexColor, isDarkTheme);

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
        boxShadow: isActive ? `0 16px 36px -10px ${item.hexColor}45` : undefined,
      }}
      className={cn(
        'news__item group relative flex flex-col justify-between overflow-hidden rounded-[16px] border transition-all duration-300 cursor-pointer select-none text-left h-full min-h-[340px] p-5 box-border',
        isActive
          ? 'active bg-white text-slate-900 shadow-2xl scale-[1.02] ring-2 ring-offset-1'
          : 'bg-[var(--surface-primary-bg,var(--bg-card))] text-[var(--text-primary)] border-[var(--border-subcard)] hover:bg-white hover:text-slate-900 hover:shadow-xl'
      )}
    >
      {/* 1. News Date (Period: Từ năm ... đến năm ... & Total Tenure) */}
      <div className="news-date flex items-center justify-between gap-2 pb-3 mb-3 border-b border-current/15 opacity-85 transition-opacity duration-300">
        <span className="news-date__title text-[calc(14px*var(--font-scale,1))] font-bold font-play tracking-tight leading-snug min-w-0 truncate">
          {item.period}
        </span>
        <span
          className="px-2.5 py-0.5 rounded-full text-[calc(12px*var(--font-scale,1))] font-bold font-mono tracking-wide uppercase border border-current/25 shrink-0 whitespace-nowrap"
          style={{ color: accentColor }}
        >
          {item.tenure}
        </span>
      </div>

      {/* 2. News Title (Company, Circular Borderless Full-Bleed Logo & Service Tag below Title) */}
      <div className="flex items-start gap-2.5 mb-2 min-w-0">
        <div className="w-11 h-11 rounded-full overflow-hidden border-0 shadow-none p-0 bg-transparent shrink-0 mt-0.5 flex items-center justify-center">
          <SafeImage
            src={item.logoUrl}
            alt={item.subCompanies}
            fallbackText={item.subCompanies}
            className="w-full h-full object-contain object-center rounded-full border-0"
          />
        </div>
        <div className="min-w-0 flex-1">
          <h3
            className="news__title text-[calc(16px*var(--font-scale,1))] font-bold font-play leading-snug m-0 line-clamp-2"
            title={`${item.company} ${item.subCompanies}`}
          >
            {item.company} {item.subCompanies}
          </h3>
          <div
            className="text-[calc(14px*var(--font-scale,1))] font-semibold opacity-90 line-clamp-2 mt-0.5"
            style={{ color: accentColor }}
          >
            {item.tag}
          </div>
        </div>
      </div>

      {/* 3. Position & Management (replaces description) */}
      <div className="news__txt text-[calc(14px*var(--font-scale,1))] leading-relaxed my-2 opacity-90 transition-opacity duration-300 space-y-0.5">
        <div className="truncate">
          <span className="font-semibold">Vị trí:</span> {item.roleTitle}
        </div>
        <div className="truncate">
          <span className="font-semibold">Quản lý:</span> {item.scaleDesc}
        </div>
      </div>

      {/* 4. News Img (Banner image) */}
      <div className="news__img relative w-full h-[150px] sm:h-[165px] rounded-[10px] overflow-hidden mt-auto shadow-md transition-all duration-300">
        <SafeImage
          src={item.bannerUrl}
          alt={item.subCompanies}
          fallbackText={item.subCompanies}
          className="w-full h-full object-cover object-center"
        />
      </div>
    </article>
  );
});

ExperienceMilestoneCard.displayName = 'ExperienceMilestoneCard';

export default ExperienceMilestoneCard;