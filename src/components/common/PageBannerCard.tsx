'use client';

import React from 'react';
import { WebIcon } from '@/components/ui/WebIcon';
import { VideoBanner } from '@/components/common/VideoBanner';
import { cn } from '@/lib/utils';

export interface PageBannerCardBadge {
  icon?: string;
  label: string;
}

export interface PageBannerCardProps {
  id: string;
  pageKey: string;
  elementName: string;
  icon: string;
  title: string;
  subtitle?: string;
  quote?: string;
  badges?: ReadonlyArray<PageBannerCardBadge>;
  videoId?: string;
  videoTitle?: string;
  headingAs?: 'h1' | 'h2';
  actions?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Canonical, theme-synced compact Banner Card for pages that previously lacked a Banner Card.
 * Preserves canonical `data-element-type="banner-card"`, `data-section-card="true"`,
 * `data-card-level="2"`, `data-card-type="hero"`, and `.banner-card.hero-banner` selectors
 * so every theme & UMS material renders automatically.
 */
export const PageBannerCard: React.FC<PageBannerCardProps> = React.memo(
  ({
    id,
    pageKey,
    elementName,
    icon,
    title,
    subtitle,
    quote,
    badges,
    videoId,
    videoTitle,
    headingAs = 'h2',
    actions,
    children,
    className,
  }) => {
    const HeadingTag = headingAs;

    return (
      <section
        id={id}
        data-element-name={elementName}
        data-element-type="banner-card"
        data-element-page={pageKey}
        data-section-card="true"
        data-card-level="2"
        data-card-type="hero"
        data-card-surface="glass"
        data-card-elevation="elevated"
        data-card-interaction="static"
        className={cn(
          'banner-card hero-banner w-full max-w-full rounded-[var(--radius-banner,14px)] overflow-hidden relative border text-[var(--text-primary)] shrink-0 flex flex-col justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 z-20 box-border text-left',
          className
        )}
      >
        {videoId ? (
          <div className="project-detail-banner-media absolute inset-0 z-0 rounded-[inherit] overflow-hidden pointer-events-none">
            <VideoBanner
              videoId={videoId}
              title={videoTitle || title}
              className="rounded-[inherit]"
            />
          </div>
        ) : null}
        <div className="project-detail-banner-scrim absolute inset-0 pointer-events-none rounded-[inherit] z-0" />

        {/* Header Row: Title + Calligraphy Quote */}
        <div className="banner-header-row relative z-10 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4 w-full min-w-0">
          <div
            className="card-header-sync flex items-center gap-2 min-w-0"
            style={{ color: 'var(--text-link, var(--color-primary))' }}
          >
            <WebIcon name={icon} className="w-5 h-5 shrink-0" />
            <HeadingTag
              className="typo-h3 card-title-synced font-play not-italic font-bold tracking-tight truncate m-0"
              data-card-title="true"
            >
              {title}
            </HeadingTag>
          </div>

          {quote ? (
            <p
              className="banner-quote hidden md:block typo-h4 font-handwriting font-quote not-italic font-semibold select-none text-right ml-auto whitespace-normal break-words max-w-[52%] m-0 leading-snug"
              style={{
                color: 'var(--text-secondary)',
                fontFamily: "var(--font-quote, 'Dancing Script', cursive)",
                fontWeight: 600,
                fontStyle: 'normal',
              }}
            >
              &ldquo;{quote}&rdquo;
            </p>
          ) : null}
        </div>

        {/* Bottom Meta / Badges / Actions Row */}
        {(subtitle || (badges && badges.length > 0) || actions) && (
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 w-full min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
              {subtitle ? (
                <span
                  className="typo-caption font-medium truncate max-w-full"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {subtitle}
                </span>
              ) : null}
              {badges?.map((badge) => (
                <span
                  key={badge.label}
                  className="banner-control-pill inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border typo-badge font-bold whitespace-nowrap"
                >
                  {badge.icon ? <WebIcon name={badge.icon} className="w-3 h-3 shrink-0" /> : null}
                  <span>{badge.label}</span>
                </span>
              ))}
            </div>

            {actions ? (
              <div className="flex items-center gap-1.5 shrink-0 ml-auto">{actions}</div>
            ) : null}
          </div>
        )}

        {children ? (
          <div className="relative z-10 w-full min-w-0 mt-1.5 pt-1.5 border-t border-[var(--border-subcard)]">
            {children}
          </div>
        ) : null}
      </section>
    );
  }
);

PageBannerCard.displayName = 'PageBannerCard';

export default PageBannerCard;
