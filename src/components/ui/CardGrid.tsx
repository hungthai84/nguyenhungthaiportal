'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import type { CardGridLayout } from '@/config/ui/cardSystemTokens';

export interface CardGridProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'ul';
  layout?: CardGridLayout;
  /** Ensures equal card heights on each row (disabled automatically for masonry). */
  equalHeight?: boolean;
  /** Minimum card track width in px for auto-fit / auto-fill layouts. */
  minCardWidth?: number;
  /** Optional gap override (defaults to --card-gap: 14px). */
  gap?: number | string;
}

/**
 * Shared Global Card Grid Engine:
 * - Default responsive columns: Desktop >=1200px (3 cols), Tablet 768–1199px (2 cols), Mobile <768px (1 col)
 * - Supports 1-col, 2-col, 3-col, 4-col, auto-fit, auto-fill, masonry, and bento layouts
 * - Synchronized with .global-card-grid rules in src/styles/bento-design-system.css
 */
export const CardGrid: React.FC<CardGridProps> = ({
  as: Tag = 'div',
  layout = 'default',
  equalHeight,
  minCardWidth,
  gap,
  className = '',
  style,
  children,
  ...rest
}) => {
  const ElementTag = Tag as React.ElementType;
  const resolvedEqualHeight = equalHeight ?? layout !== 'masonry';

  const customVars: React.CSSProperties = {
    ...(minCardWidth ? { '--grid-card-min-width': `${minCardWidth}px` } : {}),
    ...(gap !== undefined
      ? { '--card-gap': typeof gap === 'number' ? `${gap}px` : gap }
      : {}),
  } as React.CSSProperties;

  return (
    <ElementTag
      data-card-grid="true"
      data-grid-layout={layout}
      data-equal-height={resolvedEqualHeight ? 'true' : 'false'}
      style={{ ...customVars, ...style }}
      className={cn('global-card-grid', className)}
      {...rest}
    >
      {children}
    </ElementTag>
  );
};

export interface CardGridItemProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'div' | 'li' | 'article';
  colSpan?: 1 | 2;
  rowSpan?: 1 | 2;
  containerQuery?: boolean;
}

export const CardGridItem: React.FC<CardGridItemProps> = ({
  as: Tag = 'div',
  colSpan = 1,
  rowSpan = 1,
  containerQuery = true,
  className = '',
  children,
  ...rest
}) => {
  const ElementTag = Tag as React.ElementType;
  return (
    <ElementTag
      className={cn(
        'min-w-0',
        containerQuery && 'card-container-item',
        colSpan === 2 && 'card-span-2',
        rowSpan === 2 && 'card-row-span-2',
        className
      )}
      {...rest}
    >
      {children}
    </ElementTag>
  );
};
