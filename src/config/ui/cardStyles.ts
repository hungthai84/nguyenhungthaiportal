import { DEFAULT_CARD_STYLE } from './themeTokens.ts';
import {
  ACTIVE_THEME_MODES,
  DELETED_THEME_MIGRATION_MAP,
  LEGACY_THEME_ALIASES,
  getThemeStatus,
  isActiveCardStyle,
  migrateThemeId,
} from './themeMigration.ts';
import {
  ACTIVE_CARD_STYLES_MAP,
  ACTIVE_THEME_REGISTRY,
  CARD_STYLES_MAP,
  CARD_STYLE_GROUPS,
  THEME_FAMILY_DEFINITIONS,
  THEME_FOUR_WORD_NAMES,
  UNIFIED_INTERFACE_THEMES,
  VALID_CARD_STYLES,
  unregisterThemeEntry,
  unregisterThemeFamily,
} from './themeRegistry.ts';
import {
  registerValidatedThemeEntry,
  registerValidatedThemeFamily,
  validateThemeEntry,
} from './themeValidation.ts';
import {
  resolveCounterpart,
  resolveThemeCardConfig,
  resolveThemeConfig,
  resolveThemeForMechanism,
} from './themeResolver.ts';

export {
  ACTIVE_CARD_STYLES_MAP,
  ACTIVE_THEME_MODES,
  ACTIVE_THEME_REGISTRY,
  CARD_STYLES_MAP,
  CARD_STYLE_GROUPS,
  DELETED_THEME_MIGRATION_MAP,
  LEGACY_THEME_ALIASES,
  THEME_FAMILY_DEFINITIONS,
  THEME_FOUR_WORD_NAMES,
  UNIFIED_INTERFACE_THEMES,
  VALID_CARD_STYLES,
  getThemeStatus,
  isActiveCardStyle,
  migrateThemeId,
  registerValidatedThemeEntry,
  registerValidatedThemeFamily,
  unregisterThemeEntry,
  unregisterThemeFamily,
  validateThemeEntry,
  resolveThemeConfig,
};

export type { ThemeCapabilities, ThemeFamilyGroupMeta } from './theme.types.ts';

export const CARD_STYLE_PRESETS_LIST = UNIFIED_INTERFACE_THEMES;

export const getCardStyleProperties = (
  styleId: Parameters<typeof resolveThemeCardConfig>[0] = DEFAULT_CARD_STYLE,
  _isDark?: boolean
) => resolveThemeCardConfig(styleId);

export const getCardStyleConfig = getCardStyleProperties;

export const getLightDarkCounterpart = (
  styleId: Parameters<typeof resolveCounterpart>[0],
  targetDark?: boolean
) => resolveCounterpart(styleId, targetDark);

export const getThemeForMechanism = (
  styleId: Parameters<typeof resolveThemeForMechanism>[0],
  mechanism: Parameters<typeof resolveThemeForMechanism>[1]
) => resolveThemeForMechanism(styleId, mechanism);

export const normalizeCardStyle = (raw: string | null | undefined) => migrateThemeId(raw);

export {
  GLOBAL_CARD_TOKENS,
  CARD_LEVEL_NAMES,
  CARD_SURFACE_MODES,
  CARD_ELEVATION_TIERS,
  CARD_CANONICAL_TYPES,
  CARD_DENSITY_TIERS,
  CARD_INTERACTION_STATES,
  normalizeCardType,
  computeConcentricCardRadii,
  resolveCardMetadata,
} from './cardSystemTokens.ts';

export type {
  CardType,
  CanonicalCardType,
  CardLevel,
  CardSurface,
  CardElevation,
  CardDensity,
  CardInteraction,
  CardAccent,
  CardGridLayout,
  ResolveCardMetadataInput,
  ResolvedCardMetadata,
} from './cardSystemTokens.ts';

