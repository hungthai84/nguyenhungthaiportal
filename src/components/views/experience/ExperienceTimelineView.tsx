'use client';

import React from 'react';
import type { MilestoneItem, EcosystemLogo } from '@/data/experienceMilestones';
import { RectangularBrandLogo, SafeImage } from './ExperienceBrandLogo';
import { WebIcon } from '@/components/ui/WebIcon';
import { cn } from '@/lib/utils';

export interface ExperienceTimelineViewProps {
  milestones: MilestoneItem[];
  currentIndex: number;
  isEn: boolean;
  isDarkTheme: boolean;
  onSelectIndex: (idx: number) => void;
  onOpenDetail: (item: MilestoneItem) => void;
}

export const ExperienceTimelineView: React.FC<ExperienceTimelineViewProps> = React.memo(({
  milestones,
  currentIndex,
  isEn,
  isDarkTheme,
  onSelectIndex,
  onOpenDetail,
}) => {
  const activeItem = milestones[currentIndex] || milestones[0];

  return (
    <div className="relative z-20 flex-1 min-h-0 flex flex-col justify-between gap-3 px-4 sm:px-7 lg:px-9 py-2 overflow-y-auto md:overflow-hidden no-scrollbar">
      {/* Horizontal Timeline Track (Desktop md+) & Vertical Timeline (Mobile < md) */}
      <div className="exp-section-card rounded-[16px] p-3 sm:p-4 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <WebIcon name="git-commit-horizontal" className="w-4 h-4 text-[var(--color-primary)]" />
            <h2
              className="text-[calc(16px*var(--font-scale,1))] font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              {isEn ? 'Career Timeline (2002 – 2026+)' : 'Lịch trình phát triển sự nghiệp (2002 – 2026+)'}
            </h2>
          </div>
          <span
            className="text-[calc(12px*var(--font-scale,1))] font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            {isEn ? `${milestones.length} career milestones` : `${milestones.length} cột mốc công tác`}
          </span>
        </div>

        {/* Desktop Horizontal Scrollable Stepper */}
        <div className="hidden md:grid grid-cols-8 gap-2 relative pt-1">
          {milestones.map((item, idx) => {
            const isSelected = idx === currentIndex;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectIndex(idx)}
                aria-current={isSelected ? 'step' : undefined}
                style={
                  isSelected
                    ? {
                        borderColor: item.hexColor,
                        boxShadow: `0 10px 24px -8px ${item.hexColor}55`,
                      }
                    : undefined
                }
                className={cn(
                  'exp-detail-subcard rounded-[12px] p-2.5 flex flex-col items-start text-left transition-all duration-200 cursor-pointer border',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
                  isSelected && 'ring-1 ring-[var(--color-primary)]'
                )}
              >
                <div className="w-full flex items-center justify-between gap-1 mb-1.5">
                  <span
                    className="px-2 py-0.5 rounded-full text-[calc(12px*var(--font-scale,1))] font-bold text-white"
                    style={{ backgroundColor: item.hexColor }}
                  >
                    {item.year}
                  </span>
                  <span
                    className="text-[calc(12px*var(--font-scale,1))] font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {item.tenure}
                  </span>
                </div>
                <div
                  className="text-[calc(14px*var(--font-scale,1))] font-bold line-clamp-1 w-full"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {item.subCompanies}
                </div>
                <div
                  className="text-[calc(12px*var(--font-scale,1))] line-clamp-1 w-full mt-0.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {item.roleTitle}
                </div>
                {/* Overlapping Ecosystem Mini Badges */}
                {item.ecosystemLogos.length > 0 && (
                  <div className="flex items-center -space-x-1.5 mt-2">
                    {item.ecosystemLogos.slice(0, 4).map((eco: EcosystemLogo, eIdx: number) => (
                      <img
                        key={eco.name + eIdx}
                        src={eco.src}
                        alt={eco.name}
                        title={eco.name}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-6 h-4 rounded object-contain bg-[var(--bg-card)] border border-[var(--border-subcard)] p-0.5 shadow-xs"
                      />
                    ))}
                    {item.ecosystemLogos.length > 4 && (
                      <span className="w-5 h-4 rounded bg-[var(--color-primary)] text-white text-[9px] font-bold flex items-center justify-center border border-[var(--border-card)]">
                        +{item.ecosystemLogos.length - 4}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Mobile Vertical Timeline List */}
        <div className="flex md:hidden flex-col gap-2 max-h-[240px] overflow-y-auto pr-1 custom-scroll">
          {milestones.map((item, idx) => {
            const isSelected = idx === currentIndex;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectIndex(idx)}
                style={isSelected ? { borderColor: item.hexColor } : undefined}
                className={cn(
                  'exp-detail-subcard w-full rounded-[12px] p-2.5 flex items-center justify-between gap-2.5 text-left border cursor-pointer',
                  isSelected && 'ring-1 ring-[var(--color-primary)]'
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="px-2 py-0.5 rounded-full text-[11px] font-bold text-white shrink-0"
                    style={{ backgroundColor: item.hexColor }}
                  >
                    {item.year}
                  </span>
                  <div className="min-w-0">
                    <div
                      className="text-[calc(14px*var(--font-scale,1))] font-bold truncate"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {item.subCompanies}
                    </div>
                    <div
                      className="text-[calc(12px*var(--font-scale,1))] truncate"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {item.roleTitle} • {item.tenure}
                    </div>
                  </div>
                </div>
                <WebIcon name="chevron-right" className="w-4 h-4 shrink-0 text-[var(--text-secondary)]" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Focused Milestone Spotlight Summary Card */}
      <div className="exp-section-card rounded-[16px] p-4 sm:p-5 backdrop-blur-md grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-5 flex flex-col gap-2.5">
          <div className="flex items-center gap-3">
            <RectangularBrandLogo
              logoUrl={activeItem.logoUrl}
              altText={activeItem.subCompanies}
              sizeClass="w-[126px] h-[34px]"
            />
            <span
              className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white"
              style={{ backgroundColor: activeItem.hexColor }}
            >
              {activeItem.cardYearLabel}
            </span>
          </div>

          <div>
            <h3
              className="text-[calc(16px*var(--font-scale,1))] font-bold leading-snug"
              style={{ color: 'var(--text-primary)' }}
            >
              {activeItem.company} {activeItem.subCompanies}
            </h3>
            <p
              className="text-[calc(14px*var(--font-scale,1))] font-medium mt-0.5"
              style={{ color: 'var(--text-secondary)' }}
            >
              {activeItem.roleTitle} • {activeItem.scaleDesc}
            </p>
          </div>

          <p
            className="text-[calc(14px*var(--font-scale,1))] leading-relaxed line-clamp-3"
            style={{ color: 'var(--text-primary)' }}
          >
            {activeItem.highlightText}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => onOpenDetail(activeItem)}
              style={{ backgroundColor: activeItem.hexColor }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-white text-[12px] font-bold shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
            >
              <span>{isEn ? 'Open Full Milestone Profile' : 'Mở hồ sơ chi tiết'}</span>
              <WebIcon name="arrow-up-right" className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onSelectIndex((currentIndex + 1) % milestones.length)}
              className={cn(
                'ums-surface-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[12px] font-semibold border cursor-pointer',
                isDarkTheme ? 'text-slate-100' : 'text-[var(--text-primary)]'
              )}
            >
              <span>{isEn ? 'Next milestone' : 'Cột mốc tiếp'}</span>
              <WebIcon name="arrow-right" className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Visual Banner + Top KPIs */}
        <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 items-stretch">
          <div className="rounded-[12px] overflow-hidden relative h-[140px] sm:h-full min-h-[135px] bg-[var(--bg-card)] border border-[var(--border-subcard)]">
            <SafeImage
              src={activeItem.bannerUrl}
              alt={activeItem.subCompanies}
              fallbackText={activeItem.subCompanies}
              loading="eager"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/75 via-black/35 to-transparent text-white">
              <div className="text-[11px] font-semibold line-clamp-1">{activeItem.industry}</div>
              <div className="text-[10px] text-white/80 line-clamp-1">{activeItem.location}</div>
            </div>
          </div>

          <div className="exp-detail-subcard rounded-[12px] p-3 flex flex-col justify-between gap-2 border">
            <div
              className="text-[11.5px] font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              {isEn ? 'Key Performance Metrics' : 'Chỉ số hiệu quả nổi bật'}
            </div>
            <div className="space-y-2">
              {activeItem.kpis.slice(0, 3).map((kpi, idx) => (
                <div key={idx}>
                  <div className="flex items-center justify-between gap-2 text-[11px] mb-0.5">
                    <span className="truncate" style={{ color: 'var(--text-secondary)' }}>
                      {kpi.label}
                    </span>
                    <span className="font-bold shrink-0" style={{ color: activeItem.hexColor }}>
                      {kpi.displayValue}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-400/20 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${kpi.percent}%`, backgroundColor: activeItem.hexColor }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

ExperienceTimelineView.displayName = 'ExperienceTimelineView';
