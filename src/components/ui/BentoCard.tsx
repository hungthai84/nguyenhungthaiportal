'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import {
  resolveCardMetadata,
  type CardType,
  type CanonicalCardType,
  type CardLevel,
  type CardSurface,
  type CardElevation,
  type CardDensity,
  type CardInteraction,
  type CardAccent,
} from '@/config/ui/cardSystemTokens';

export type BentoFxModeId = 'spotlight-3d' | 'float-shadow' | 'neon' | 'minimal';
export type BentoCardType = CardType;
export type BentoCardElevation = CardElevation;
export type BentoCardSurface = CardSurface;
export type BentoAccentColor = CardAccent;
export type {
  CardType,
  CanonicalCardType,
  CardLevel,
  CardSurface,
  CardElevation,
  CardDensity,
  CardInteraction,
  CardAccent,
};

export interface BentoCardProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'article' | 'div' | 'section' | 'li';
  fxMode?: BentoFxModeId;
  variant?: 'main' | 'info' | 'subcard' | 'metric' | 'action' | 'gradient' | 'mini' | 'media';
  cardType?: CardType;
  level?: CardLevel;
  elevation?: CardElevation;
  surface?: CardSurface;
  density?: CardDensity;
  interaction?: CardInteraction;
  accent?: CardAccent;
  cardRef?: React.Ref<HTMLElement>;
  /** Opt-in 3D tilt (disabled by default across the Global Card System). */
  enableTilt?: boolean;
  /** Legacy compatibility flag — defaults to true to prevent unintended global 3D tilt. */
  disableTilt?: boolean;
  isDarkText?: boolean;
  glowColor?: string;
  hasRipple?: boolean;
  loading?: boolean;
  disabled?: boolean;
  expanded?: boolean;
  containerQuery?: boolean;
}

/**
 * Universal Single Card Engine (Global Card Design System):
 * - 4 Hierarchy Levels: 1 (Main, 14px), 2 (Section, 14px), 3 (Subcard, 11px), 4 (Mini, 9px)
 * - 8 Canonical Card Types: hero, information, metric, media, timeline, interactive, nested, action
 * - 5 Surface Modes: solid, glass, gradient, transparent, nested
 * - 3 Elevation Tiers: flat, elevated, floating
 * - 3 Density Tiers: compact, comfortable, spacious
 * - 5 Interaction States: static, hover, clickable, expandable, disabled
 * - Zero-cost default: 3D tilt & pointer listeners are strictly opt-in (enableTilt or explicit spotlight-3d).
 */
export const BentoCard: React.FC<BentoCardProps> = ({
  as: Tag = 'article',
  className = '',
  fxMode = 'minimal',
  variant = 'subcard',
  cardType,
  level,
  elevation,
  surface,
  density,
  interaction,
  accent,
  cardRef,
  enableTilt = false,
  disableTilt = true,
  isDarkText = true,
  glowColor,
  hasRipple,
  loading = false,
  disabled = false,
  expanded,
  containerQuery = false,
  onClick,
  onMouseMove,
  onMouseLeave,
  onMouseDown,
  style,
  children,
  ...rest
}) => {
  const localRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  const meta = resolveCardMetadata({
    variant,
    cardType,
    level,
    surface,
    elevation,
    density,
    interaction,
    accent,
    disabled,
    clickable: Boolean(onClick),
    expandable: expanded !== undefined,
  });

  const isTiltActive = !disabled && (enableTilt || (fxMode === 'spotlight-3d' && disableTilt === false));
  const needsPointerTracking = !disabled && (isTiltActive || fxMode !== 'minimal');
  const effectiveHasRipple =
    hasRipple ?? (meta.interaction === 'clickable' || meta.interaction === 'expandable');

  const setRefs = useCallback(
    (node: HTMLElement | null) => {
      localRef.current = node;
      if (typeof cardRef === 'function') {
        cardRef(node);
      } else if (cardRef && 'current' in cardRef) {
        (cardRef as React.MutableRefObject<HTMLElement | null>).current = node;
      }
    },
    [cardRef]
  );

  useEffect(() => {
    const el = localRef.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -10px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isTiltActive && localRef.current) {
      localRef.current.style.setProperty('--rx', '0deg');
      localRef.current.style.setProperty('--ry', '0deg');
    }
  }, [isTiltActive]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    onMouseMove?.(e);
    if (!needsPointerTracking) return;
    const card = localRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    card.style.setProperty('--mx', `${x}px`);
    card.style.setProperty('--my', `${y}px`);

    if (!isTiltActive) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReducedMotion && rect.width > 0 && rect.height > 0) {
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = (((y - centerY) / centerY) * -2.5).toFixed(2);
      const rotateY = (((x - centerX) / centerX) * 2.5).toFixed(2);
      card.style.setProperty('--rx', `${rotateX}deg`);
      card.style.setProperty('--ry', `${rotateY}deg`);
    }
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLElement>) => {
    onMouseLeave?.(e);
    if (!needsPointerTracking) return;
    const card = localRef.current;
    if (!card) return;
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLElement>) => {
    onMouseDown?.(e);
    if (!effectiveHasRipple || disabled) return;
    const target = e.target as HTMLElement;
    if (target.closest('input, textarea, select, button, a')) return;
    const card = localRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.35;
    const ripple = document.createElement('span');
    ripple.className = 'bento-card-ripple';
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left}px`;
    ripple.style.top = `${e.clientY - rect.top}px`;

    card.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 680);
  };

  const handleClick = (e: React.MouseEvent<HTMLElement>) => {
    if (disabled) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    onClick?.(e);
  };

  const ElementTag = Tag as React.ElementType;

  return (
    <ElementTag
      ref={setRefs}
      onClick={onClick || disabled ? handleClick : undefined}
      onMouseMove={needsPointerTracking || onMouseMove ? handleMouseMove : undefined}
      onMouseLeave={needsPointerTracking || onMouseLeave ? handleMouseLeave : undefined}
      onMouseDown={effectiveHasRipple || onMouseDown ? handleMouseDown : undefined}
      data-bento-card="true"
      data-bento-variant={variant}
      data-card-type={meta.cardType}
      data-card-level={String(meta.level)}
      data-card-surface={meta.surface}
      data-card-elevation={meta.elevation}
      data-card-density={meta.density}
      data-card-interaction={meta.interaction}
      data-card-accent={meta.accent}
      data-bento-accent={meta.accent}
      data-main-card={meta.level === 1 ? 'true' : undefined}
      data-shell-surface={meta.level === 1 ? 'main' : undefined}
      data-floating-surface={meta.level === 1 ? 'main' : undefined}
      data-section-card={meta.level === 2 ? 'true' : undefined}
      data-subcard={meta.level === 3 ? 'true' : undefined}
      data-mini-card={meta.level === 4 ? 'true' : undefined}
      data-expanded={expanded !== undefined ? (expanded ? 'true' : 'false') : undefined}
      data-loading={loading ? 'true' : undefined}
      aria-disabled={disabled ? 'true' : undefined}
      aria-busy={loading ? 'true' : undefined}
      data-fx-mode={fxMode}
      data-dark-text={isDarkText ? 'true' : 'false'}
      style={
        {
          ...style,
          ...(glowColor ? { '--bento-glow': glowColor } : {}),
        } as React.CSSProperties
      }
      className={cn(
        'bento-card bento-studio-card card-reveal relative font-play box-border min-w-0',
        containerQuery && 'card-container-item',
        variant === 'main' && 'bento-card--main rounded-[var(--card-radius,14px)] p-[var(--card-padding,16px)]',
        variant === 'info' && 'bento-card--info rounded-[var(--card-radius,14px)] p-[var(--card-padding,16px)]',
        variant === 'gradient' && 'bento-card--gradient rounded-[var(--card-radius,14px)] p-[var(--card-padding,16px)]',
        variant === 'media' && 'bento-card--media rounded-[var(--card-radius,14px)] overflow-hidden',
        variant === 'subcard' && 'bento-card--sub rounded-[var(--subcard-radius,11px)] p-[var(--subcard-padding,12px)]',
        variant === 'metric' && 'bento-card--metric rounded-[var(--subcard-radius,11px)] p-[var(--subcard-padding,12px)] text-center',
        variant === 'action' && 'bento-card--action rounded-[var(--subcard-radius,11px)] p-[var(--subcard-padding,12px)] cursor-pointer',
        variant === 'mini' && 'bento-card--mini rounded-[var(--mini-card-radius,9px)] p-[var(--mini-card-padding,10px)]',
        isVisible && 'is-visible',
        isDarkText ? 'text-[var(--text-primary,#0f172a)]' : 'text-white',
        className
      )}
      {...rest}
    >
      {loading ? <BentoCardSkeleton /> : children}
    </ElementTag>
  );
};

export interface BentoCardHeaderProps {
  icon?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  kicker?: React.ReactNode;
  rightSlot?: React.ReactNode;
  /** Semantic alias for rightSlot (Card Anatomy: Header Action). */
  action?: React.ReactNode;
  className?: string;
  titleClassName?: string;
}

export const BentoCardHeader: React.FC<BentoCardHeaderProps> = ({
  icon,
  title,
  subtitle,
  kicker,
  rightSlot,
  action,
  className = '',
  titleClassName = '',
}) => {
  const trailing = action ?? rightSlot;
  return (
    <div className={cn('bento-card-header', className)}>
      <div className="flex items-start gap-2 min-w-0 text-[var(--text-link,var(--color-primary))]">
        {icon ? <span className="shrink-0 mt-0.5">{icon}</span> : null}
        <div className="min-w-0 flex flex-col">
          {kicker ? <span className="bento-card-label">{kicker}</span> : null}
          <h3 className={cn('bento-card-title text-[var(--text-link,var(--color-primary))]', titleClassName)}>
            {title}
          </h3>
          {subtitle ? <span className="bento-card-caption mt-0.5">{subtitle}</span> : null}
        </div>
      </div>
      {trailing ? <div className="flex items-center gap-2 shrink-0">{trailing}</div> : null}
    </div>
  );
};

export interface BentoCardBodyProps extends React.HTMLAttributes<HTMLDivElement> {}

export const BentoCardBody: React.FC<BentoCardBodyProps> = ({
  className = '',
  children,
  ...rest
}) => (
  <div className={cn('bento-card-body-slot', className)} {...rest}>
    {children}
  </div>
);

export interface BentoCardFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export const BentoCardFooter: React.FC<BentoCardFooterProps> = ({
  className = '',
  children,
  ...rest
}) => (
  <div className={cn('bento-card-footer', className)} {...rest}>
    {children}
  </div>
);

export interface BentoCardSkeletonProps {
  lines?: number;
  className?: string;
}

export const BentoCardSkeleton: React.FC<BentoCardSkeletonProps> = ({
  lines = 3,
  className = '',
}) => (
  <div className={cn('flex flex-col gap-2.5 w-full py-1', className)} aria-hidden="true">
    <div className="bento-card-skeleton-bar h-4 w-2/5" />
    {Array.from({ length: Math.max(1, lines) }).map((_, idx) => (
      <div
        key={idx}
        className={cn(
          'bento-card-skeleton-bar h-3',
          idx === lines - 1 ? 'w-3/4' : 'w-full'
        )}
      />
    ))}
  </div>
);

export interface BentoSubCardProps extends React.HTMLAttributes<HTMLDivElement> {
  accent?: CardAccent;
  interactive?: boolean;
  elevation?: CardElevation;
  density?: CardDensity;
  cardType?: CardType;
  surface?: CardSurface;
}

export const BentoSubCard: React.FC<BentoSubCardProps> = ({
  accent,
  interactive = false,
  elevation = 'flat',
  density = 'compact',
  cardType = 'nested',
  surface = 'nested',
  className = '',
  children,
  ...rest
}) => (
  <div
    data-subcard="true"
    data-card-level="3"
    data-card-type={cardType === 'info' ? 'information' : cardType}
    data-card-surface={surface}
    data-card-elevation={elevation}
    data-card-density={density}
    data-card-interaction={interactive ? 'clickable' : 'hover'}
    data-card-accent={accent}
    data-bento-accent={accent}
    data-interactive={interactive ? 'true' : undefined}
    className={cn(
      'rounded-[var(--subcard-radius,11px)] p-[var(--subcard-padding,12px)] border flex flex-col justify-start relative overflow-hidden min-w-0 box-border transition-all',
      interactive && 'cursor-pointer',
      className
    )}
    {...rest}
  >
    {children}
  </div>
);

export interface BentoMiniCardProps extends React.HTMLAttributes<HTMLDivElement> {
  accent?: CardAccent;
  interactive?: boolean;
  cardType?: CardType;
}

export const BentoMiniCard: React.FC<BentoMiniCardProps> = ({
  accent,
  interactive = false,
  cardType = 'metric',
  className = '',
  children,
  ...rest
}) => (
  <div
    data-mini-card="true"
    data-card-level="4"
    data-card-type={cardType === 'info' ? 'information' : cardType}
    data-card-surface="nested"
    data-card-elevation="flat"
    data-card-density="compact"
    data-card-interaction={interactive ? 'clickable' : 'static'}
    data-card-accent={accent}
    data-bento-accent={accent}
    className={cn(
      'rounded-[var(--mini-card-radius,9px)] p-[var(--mini-card-padding,10px)] border flex flex-col justify-start relative overflow-hidden min-w-0 box-border transition-all',
      interactive && 'cursor-pointer',
      className
    )}
    {...rest}
  >
    {children}
  </div>
);
