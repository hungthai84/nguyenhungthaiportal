'use client';

import React from 'react';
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
  isActive,
  isEn,
  isDarkTheme,
  onActivateOrOpen,
  cardRef,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onActivateOrOpen(e.currentTarget);
    }
  };

  return (
    <article
      ref={cardRef}
      role="button"
      tabIndex={0}
      aria-pressed={isActive}
      aria-label={`${item.subCompanies} (${item.period}) — ${item.roleTitle}`}
      data-section-card="true"
      data-active={isActive ? 'true' : 'false'}
      onClick={(e) => onActivateOrOpen(e.currentTarget)}
      onKeyDown={handleKeyDown}
      style={
        isActive
          ? ({
              '--exp-card-accent': item.hexColor,
              borderColor: item.hexColor,
            } as React.CSSProperties)
          : ({ '--exp-card-accent': item.hexColor } as React.CSSProperties)
      }
      className={cn(
        'exp-section-card exp-showcase-card group relative rounded-[16px] px-3.5 pt-2.5 pb-2.5 flex flex-col justify-between cursor-pointer',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
        isActive && 'is-active'
      )}
    >
      {/* Subtle Top Milestone Color Accent Line */}
      <span
        aria-hidden="true"
        className="absolute top-0 left-5 right-5 h-[2.5px] rounded-b-full transition-opacity duration-200"
        style={{
          backgroundColor: item.hexColor,
          opacity: isActive ? 0.95 : 0.45,
        }}
      />

      {/* Active Milestone Checkmark Badge */}
      {isActive && (
        <div
          aria-hidden="true"
          className="flex absolute top-2 right-2 w-5 h-5 rounded-full text-white items-center justify-center shadow-md z-10"
          style={{ backgroundColor: item.hexColor }}
        >
          <WebIcon name="check" className="w-3 h-3" strokeWidth={3} />
        </div>
      )}

      {/* Brand Logo Box + Ecosystem Multi-brand Counter */}
      <div className="relative flex items-center justify-center mb-1.5 min-h-[38px]">
        <RectangularBrandLogo
          logoUrl={item.logoUrl}
          altText={item.subCompanies}
          sizeClass="w-[144px] h-[36px]"
        />
        {item.ecosystemLogos.length > 1 && (
          <span
            title={item.ecosystemLogos.map((e) => e.name).join(' · ')}
            className={cn(
              'absolute left-0 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-full text-[10px] font-bold border shadow-xs',
              isDarkTheme
                ? 'bg-slate-900/85 text-sky-200 border-white/20'
                : 'bg-white/95 text-[#1b2d5b] border-slate-200'
            )}
          >
            +{item.ecosystemLogos.length - 1}
          </span>
        )}
      </div>

      {/* Company Name & Industry Tagline */}
      <div className="text-center mb-1.5">
        <h2
          className="text-[14px] font-bold leading-tight line-clamp-1"
          style={{ color: 'var(--text-primary)' }}
        >
          {item.subCompanies}
        </h2>
        <p
          className="text-[11px] mt-0.5 line-clamp-1"
          style={{ color: 'var(--text-secondary)' }}
        >
          {item.tag} • {item.company}
        </p>
      </div>

      {/* Real Milestone Banner Image */}
      <div className="w-full h-[94px] rounded-[10px] overflow-hidden relative shadow-inner mb-2 bg-slate-900/90">
        <SafeImage
          src={item.bannerUrl}
          alt={item.subCompanies}
          fallbackText={item.subCompanies}
          loading="eager"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold">
          {item.tenure}
        </span>
        {isActive && (
          <span
            className="hidden sm:inline-flex items-center gap-1 absolute bottom-1 left-1 px-1.5 py-0.5 rounded text-white text-[10px] font-semibold opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200"
            style={{ backgroundColor: item.hexColor }}
          >
            <WebIcon name="maximize-2" className="w-2.5 h-2.5" />
            <span>{isEn ? 'Details' : 'Chi tiết'}</span>
          </span>
        )}
      </div>

      {/* Metadata Details */}
      <ul
        className="space-y-1 text-[11px] mt-auto"
        style={{ color: 'var(--text-primary)' }}
      >
        <li className="flex items-center gap-1.5">
          <WebIcon
            name="calendar"
            className="w-3.5 h-3.5 shrink-0"
            style={{ color: item.hexColor }}
          />
          <span className="font-bold line-clamp-1">{item.period}</span>
        </li>
        <li className="flex items-center gap-1.5">
          <WebIcon
            name="briefcase"
            className="w-3.5 h-3.5 shrink-0"
            style={{ color: item.hexColor }}
          />
          <span className="font-medium line-clamp-1">{item.roleTitle}</span>
        </li>
        <li className="flex items-center gap-1.5">
          <WebIcon
            name="users"
            className="w-3.5 h-3.5 shrink-0"
            style={{ color: item.hexColor }}
          />
          <span className="line-clamp-1" style={{ color: 'var(--text-secondary)' }}>
            {isEn ? 'Managed: ' : 'Quản lý: '}
            {item.scaleDesc}
          </span>
        </li>
      </ul>
    </article>
  );
});

ExperienceMilestoneCard.displayName = 'ExperienceMilestoneCard';
