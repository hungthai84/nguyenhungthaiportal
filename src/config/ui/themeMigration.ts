import type {
  ActiveCardStyleMode,
  BuiltInActiveCardStyleMode,
  CardStyleMode,
  LegacyDeletedCardStyleMode,
  ThemeStatus,
} from './theme.types.ts';

export const BUILT_IN_ACTIVE_THEME_IDS: readonly BuiltInActiveCardStyleMode[] = Object.freeze([
  'liquid-glass',
  'dark-liquid-glass',
  'cowhide-leather',
  'light-cowhide-leather',
  'walnut-wood',
  'light-walnut-wood',
  'deep-ocean',
  'light-deep-ocean',
  'neumorphism-soft-ui',
  'dark-neumorphism-soft-ui',
  'flat-soft-ui',
  'dark-flat-soft-ui',
  'color-flat-soft-ui',
  'soft-elevated-ui',
  'dark-soft-elevated-ui',
  'mica-fluent',
  'dark-mica-fluent',
  'porcelain-ceramic-light',
  'porcelain-ceramic-dark',
  'brushed-metal-light',
  'brushed-metal-dark',
  'velvet-fabric-light',
  'velvet-fabric-dark',
  'marble-stone-light',
  'marble-stone-dark',
]);

export const LEGACY_DELETED_THEME_IDS: readonly LegacyDeletedCardStyleMode[] = Object.freeze([
  'glassmorphism',
  'light-glassmorphism',
  'frost-ice-neu',
  'iridescent-liquid-glass',
  'dark-iridescent-liquid-glass',
]);

const LEGACY_DELETED_SET = new Set<string>(LEGACY_DELETED_THEME_IDS);

// Initialized with built-in active IDs for standalone module imports, then kept in sync by themeRegistry.ts.
export const ACTIVE_THEME_MODES: ActiveCardStyleMode[] = [...BUILT_IN_ACTIVE_THEME_IDS];
const ACTIVE_THEME_SET = new Set<string>(BUILT_IN_ACTIVE_THEME_IDS);

export const DELETED_THEME_MIGRATION_MAP: Record<string, ActiveCardStyleMode> = Object.freeze({
  'glassmorphism': 'dark-liquid-glass',
  'light-glassmorphism': 'liquid-glass',
  'flat-ui': 'flat-soft-ui',
  'nexus-bento': 'dark-liquid-glass',
  'light-nexus-bento': 'liquid-glass',
  'gradient-dopamine': 'color-flat-soft-ui',
  'frost-ice-neu': 'flat-soft-ui',
  'dark-frost-ice-neu': 'dark-flat-soft-ui',
  'iridescent-liquid-glass': 'liquid-glass',
  'dark-iridescent-liquid-glass': 'dark-liquid-glass',
  'soft-indigo-fintech': 'flat-soft-ui',
  'dark-soft-indigo-fintech': 'dark-liquid-glass',
  'ice-blue-neu': 'liquid-glass',
  'dark-ice-blue-neu': 'dark-liquid-glass',
  'glass-flat': 'liquid-glass',
  'rainbow-glass': 'liquid-glass',
  'dark-rainbow-glass': 'dark-liquid-glass',
  'special-rainbow-glass': 'dark-liquid-glass',
  'black-cowhide-leather': 'cowhide-leather',
  'dark-cowhide-leather': 'cowhide-leather',
  'neumorphism-beyond': 'neumorphism-soft-ui',
  'dark-neumorphism-beyond': 'dark-neumorphism-soft-ui',
  'multicolor-glass': 'liquid-glass',
  'dark-neon-glass': 'dark-liquid-glass',
  'light-multicolor-glass': 'liquid-glass',
  'light-multicolor-glass-dark': 'dark-liquid-glass',
  'light-multicolor-glass-color': 'color-flat-soft-ui',
  'porcelain-ceramic': 'porcelain-ceramic-light',
  'light-porcelain-ceramic': 'porcelain-ceramic-light',
  'dark-porcelain-ceramic': 'porcelain-ceramic-dark',
  'brushed-metal': 'brushed-metal-light',
  'light-brushed-metal': 'brushed-metal-light',
  'dark-brushed-metal': 'brushed-metal-dark',
  'velvet-fabric': 'velvet-fabric-light',
  'light-velvet-fabric': 'velvet-fabric-light',
  'dark-velvet-fabric': 'velvet-fabric-dark',
  'marble-stone': 'marble-stone-light',
  'light-marble-stone': 'marble-stone-light',
  'dark-marble-stone': 'marble-stone-dark',
  'soft-elevated': 'soft-elevated-ui',
  'light-soft-elevated-ui': 'soft-elevated-ui',
  'dark-soft-elevated': 'dark-soft-elevated-ui',
});

export const LEGACY_THEME_ALIASES = DELETED_THEME_MIGRATION_MAP;

export function syncActiveThemeModesFromRegistry(ids: readonly ActiveCardStyleMode[]): void {
  ACTIVE_THEME_MODES.length = 0;
  ACTIVE_THEME_SET.clear();
  for (const id of ids) {
    if (!ACTIVE_THEME_SET.has(id)) {
      ACTIVE_THEME_MODES.push(id);
      ACTIVE_THEME_SET.add(id);
    }
  }
}

export function isActiveCardStyle(raw: string | null | undefined): boolean {
  return typeof raw === 'string' && ACTIVE_THEME_SET.has(raw);
}

export function getThemeStatus(raw: string | null | undefined): ThemeStatus {
  if (!raw || typeof raw !== 'string') return 'deprecated';
  const trimmed = raw.trim();
  if (ACTIVE_THEME_SET.has(trimmed)) return 'active';
  if (LEGACY_DELETED_SET.has(trimmed)) return 'legacy';
  const lower = trimmed.toLowerCase();
  if (lower in DELETED_THEME_MIGRATION_MAP) return 'alias';
  return 'deprecated';
}

export function migrateThemeId(raw: string | null | undefined): ActiveCardStyleMode {
  if (!raw || typeof raw !== 'string') return 'liquid-glass';
  const trimmed = raw.trim();
  if (ACTIVE_THEME_SET.has(trimmed)) {
    return trimmed as ActiveCardStyleMode;
  }
  if (trimmed in DELETED_THEME_MIGRATION_MAP) {
    const target = DELETED_THEME_MIGRATION_MAP[trimmed];
    return ACTIVE_THEME_SET.has(target) ? target : 'liquid-glass';
  }
  const lower = trimmed.toLowerCase();
  if (ACTIVE_THEME_SET.has(lower)) {
    return lower as ActiveCardStyleMode;
  }
  if (lower in DELETED_THEME_MIGRATION_MAP) {
    const target = DELETED_THEME_MIGRATION_MAP[lower];
    return ACTIVE_THEME_SET.has(target) ? target : 'liquid-glass';
  }
  if (lower.endsWith('-dark')) {
    const stripped = lower.slice(0, -5);
    if (ACTIVE_THEME_SET.has(stripped)) return stripped as ActiveCardStyleMode;
    if (stripped in DELETED_THEME_MIGRATION_MAP) {
      const target = DELETED_THEME_MIGRATION_MAP[stripped];
      return ACTIVE_THEME_SET.has(target) ? target : 'liquid-glass';
    }
  }
  return 'liquid-glass';
}

export function buildCardStyleModeRecord<T>(
  activeMap: Record<ActiveCardStyleMode, T>
): Record<CardStyleMode, T> {
  const result = { ...activeMap } as Record<CardStyleMode, T>;
  for (const legacyKey of LEGACY_DELETED_THEME_IDS) {
    result[legacyKey] = activeMap[migrateThemeId(legacyKey)];
  }
  return result;
}
