/**
 * GLOBAL CARD DESIGN SYSTEM — SINGLE SOURCE OF TRUTH (TYPESCRIPT TOKENS)
 * Synchronized 1:1 with CSS Variables in src/styles/tokens.css & src/styles/bento-design-system.css.
 *
 * Hierarchy:
 * - Level 1: Main Card (Page container, Header, Footer floating plane) — 14px radius
 * - Level 2: Section Card (Primary Bento / Content / Hero / Media cards) — 14px radius
 * - Level 3: Subcard (Nested cards inside Section Cards) — 11px radius
 * - Level 4: Element / Mini Card (Compact stat/tag/element tiles) — 9px radius
 */

export type CardType =
  | 'hero'
  | 'information'
  | 'info'
  | 'metric'
  | 'media'
  | 'timeline'
  | 'interactive'
  | 'nested'
  | 'action';

export type CanonicalCardType =
  | 'hero'
  | 'information'
  | 'metric'
  | 'media'
  | 'timeline'
  | 'interactive'
  | 'nested'
  | 'action';

export type CardLevel = 1 | 2 | 3 | 4;
export type CardSurface = 'solid' | 'glass' | 'gradient' | 'transparent' | 'nested';
export type CardElevation = 'flat' | 'elevated' | 'floating';
export type CardDensity = 'compact' | 'comfortable' | 'spacious';
export type CardInteraction = 'static' | 'hover' | 'clickable' | 'expandable' | 'disabled';
export type CardAccent =
  | 'cyan'
  | 'orange'
  | 'indigo'
  | 'rose'
  | 'purple'
  | 'emerald'
  | 'blue'
  | 'pink'
  | 'amber'
  | 'teal';

export type CardGridLayout =
  | 'default'
  | '1-col'
  | '2-col'
  | '3-col'
  | '4-col'
  | 'auto-fit'
  | 'auto-fill'
  | 'masonry'
  | 'bento';

export const GLOBAL_CARD_TOKENS = {
  radius: {
    main: 14,
    section: 14,
    subcard: 11,
    mini: 9,
  },
  padding: {
    desktop: 16,
    tablet: 14,
    mobile: 12,
    subcard: 12,
    mini: 10,
  },
  gap: {
    card: 14,
    subcard: 10,
    heading: 8,
  },
  border: {
    width: 1,
  },
  transition: {
    durationMs: 260,
    fastMs: 180,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  },
  grid: {
    desktopMinPx: 1200,
    desktopCols: 3,
    tabletMinPx: 768,
    tabletMaxPx: 1199,
    tabletCols: 2,
    mobileMaxPx: 767,
    mobileCols: 1,
    defaultMinCardWidthPx: 260,
  },
} as const;

export const CARD_LEVEL_NAMES: Record<CardLevel, string> = {
  1: 'main',
  2: 'section',
  3: 'subcard',
  4: 'mini',
};

export const CARD_SURFACE_MODES: readonly CardSurface[] = [
  'solid',
  'glass',
  'gradient',
  'transparent',
  'nested',
] as const;

export const CARD_ELEVATION_TIERS: readonly CardElevation[] = [
  'flat',
  'elevated',
  'floating',
] as const;

export const CARD_CANONICAL_TYPES: readonly CanonicalCardType[] = [
  'hero',
  'information',
  'metric',
  'media',
  'timeline',
  'interactive',
  'nested',
  'action',
] as const;

export const CARD_DENSITY_TIERS: readonly CardDensity[] = [
  'compact',
  'comfortable',
  'spacious',
] as const;

export const CARD_INTERACTION_STATES: readonly CardInteraction[] = [
  'static',
  'hover',
  'clickable',
  'expandable',
  'disabled',
] as const;

/**
 * Normalizes legacy 'info' alias to canonical 'information' while preserving all 8 types.
 */
export function normalizeCardType(type: CardType | undefined): CanonicalCardType {
  if (!type || type === 'info') return 'information';
  return type;
}

/**
 * Computes concentric border radii for all 4 card hierarchy levels from a base radius (default 14px).
 * - Main / Section: r (14px)
 * - Subcard: max(0, r - 3) (11px)
 * - Mini / Element: max(0, r - 5) (9px)
 */
export function computeConcentricCardRadii(baseRadius: number): {
  main: number;
  section: number;
  subcard: number;
  mini: number;
} {
  const safeBase = Number.isFinite(baseRadius) ? Math.max(0, Math.min(28, Math.round(baseRadius))) : GLOBAL_CARD_TOKENS.radius.main;
  return {
    main: safeBase,
    section: safeBase,
    subcard: Math.max(0, safeBase - 3),
    mini: Math.max(0, safeBase - 5),
  };
}

export interface ResolveCardMetadataInput {
  variant?: 'main' | 'info' | 'subcard' | 'metric' | 'action' | 'gradient' | 'mini' | 'media';
  cardType?: CardType;
  level?: CardLevel;
  surface?: CardSurface;
  elevation?: CardElevation;
  density?: CardDensity;
  interaction?: CardInteraction;
  accent?: CardAccent;
  disabled?: boolean;
  clickable?: boolean;
  expandable?: boolean;
}

export interface ResolvedCardMetadata {
  cardType: CanonicalCardType;
  level: CardLevel;
  surface: CardSurface;
  elevation: CardElevation;
  density: CardDensity;
  interaction: CardInteraction;
  accent?: CardAccent;
}

/**
 * Deterministic metadata resolver shared by BentoCard, BentoSubCard, BentoMiniCard, and tests.
 * Enforces elevation discipline:
 * - Level 1 (Main) / Hero -> floating
 * - Level 2 (Section) -> elevated
 * - Level 3 (Subcard) & Level 4 (Mini) -> flat
 */
export function resolveCardMetadata(input: ResolveCardMetadataInput): ResolvedCardMetadata {
  const variant = input.variant ?? 'subcard';

  const level: CardLevel =
    input.level ??
    (variant === 'main'
      ? 1
      : variant === 'mini'
        ? 4
        : variant === 'subcard' || variant === 'metric'
          ? 3
          : 2);

  const rawType: CardType =
    input.cardType ??
    (variant === 'metric'
      ? 'metric'
      : variant === 'action'
        ? 'action'
        : variant === 'media'
          ? 'media'
          : variant === 'main'
            ? 'hero'
            : variant === 'subcard' || variant === 'mini'
              ? 'nested'
              : 'information');

  const cardType = normalizeCardType(rawType);

  const surface: CardSurface =
    input.surface ??
    (variant === 'gradient'
      ? 'gradient'
      : level >= 3 || variant === 'subcard' || variant === 'mini'
        ? 'nested'
        : 'glass');

  const elevation: CardElevation =
    input.elevation ??
    (level === 1 || cardType === 'hero'
      ? 'floating'
      : level >= 3
        ? 'flat'
        : 'elevated');

  const density: CardDensity =
    input.density ??
    (level >= 4 ? 'compact' : level === 3 ? 'compact' : 'comfortable');

  const interaction: CardInteraction = input.disabled
    ? 'disabled'
    : input.interaction ??
      (input.expandable
        ? 'expandable'
        : input.clickable || variant === 'action' || cardType === 'action' || cardType === 'interactive'
          ? 'clickable'
          : level === 1
            ? 'static'
            : 'hover');

  return {
    cardType,
    level,
    surface,
    elevation,
    density,
    interaction,
    accent: input.accent,
  };
}
