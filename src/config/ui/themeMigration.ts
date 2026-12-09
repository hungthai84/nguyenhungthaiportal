import type {
  ActiveCardStyleMode,
  BuiltInActiveCardStyleMode,
  CardStyleMode,
  LegacyDeletedCardStyleMode,
  ThemeStatus,
} from './theme.types.ts';

export const BUILT_IN_ACTIVE_THEME_IDS: readonly BuiltInActiveCardStyleMode[] = Object.freeze([
  'dong-son-bronze',
  'light-dong-son-bronze',
  'cowhide-leather',
  'light-cowhide-leather',
  'mica-fluent',
  'dark-mica-fluent',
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
  'trong-dong': 'dong-son-bronze',
  'trong-dong-dong-son': 'dong-son-bronze',
  'dark-dong-son-bronze': 'dong-son-bronze',
  'dong-son-bronze-light': 'light-dong-son-bronze',
  'dong-son-bronze-dark': 'dong-son-bronze',
  'light-mica-fluent': 'mica-fluent',
  'liquid-glass': 'mica-fluent',
  'dark-liquid-glass': 'dark-mica-fluent',
  'walnut-wood': 'cowhide-leather',
  'light-walnut-wood': 'light-cowhide-leather',
  'deep-ocean': 'dark-mica-fluent',
  'light-deep-ocean': 'mica-fluent',
  'neumorphism-soft-ui': 'mica-fluent',
  'dark-neumorphism-soft-ui': 'dark-mica-fluent',
  'flat-soft-ui': 'mica-fluent',
  'dark-flat-soft-ui': 'dark-mica-fluent',
  'color-flat-soft-ui': 'mica-fluent',
  'soft-elevated-ui': 'mica-fluent',
  'dark-soft-elevated-ui': 'dark-mica-fluent',
  'porcelain-ceramic-light': 'light-dong-son-bronze',
  'porcelain-ceramic-dark': 'dong-son-bronze',
  'brushed-metal-light': 'light-dong-son-bronze',
  'brushed-metal-dark': 'dong-son-bronze',
  'velvet-fabric-light': 'light-cowhide-leather',
  'velvet-fabric-dark': 'cowhide-leather',
  'marble-stone-light': 'light-dong-son-bronze',
  'marble-stone-dark': 'dong-son-bronze',
  'glassmorphism': 'dark-mica-fluent',
  'light-glassmorphism': 'mica-fluent',
  'flat-ui': 'mica-fluent',
  'nexus-bento': 'dark-mica-fluent',
  'light-nexus-bento': 'mica-fluent',
  'gradient-dopamine': 'mica-fluent',
  'frost-ice-neu': 'mica-fluent',
  'dark-frost-ice-neu': 'dark-mica-fluent',
  'iridescent-liquid-glass': 'mica-fluent',
  'dark-iridescent-liquid-glass': 'dark-mica-fluent',
  'soft-indigo-fintech': 'mica-fluent',
  'dark-soft-indigo-fintech': 'dark-mica-fluent',
  'ice-blue-neu': 'mica-fluent',
  'dark-ice-blue-neu': 'dark-mica-fluent',
  'glass-flat': 'mica-fluent',
  'rainbow-glass': 'mica-fluent',
  'dark-rainbow-glass': 'dark-mica-fluent',
  'special-rainbow-glass': 'dark-mica-fluent',
  'black-cowhide-leather': 'cowhide-leather',
  'dark-cowhide-leather': 'cowhide-leather',
  'neumorphism-beyond': 'mica-fluent',
  'dark-neumorphism-beyond': 'dark-mica-fluent',
  'multicolor-glass': 'mica-fluent',
  'dark-neon-glass': 'dark-mica-fluent',
  'light-multicolor-glass': 'mica-fluent',
  'light-multicolor-glass-dark': 'dark-mica-fluent',
  'light-multicolor-glass-color': 'mica-fluent',
  'porcelain-ceramic': 'light-dong-son-bronze',
  'light-porcelain-ceramic': 'light-dong-son-bronze',
  'dark-porcelain-ceramic': 'dong-son-bronze',
  'brushed-metal': 'light-dong-son-bronze',
  'light-brushed-metal': 'light-dong-son-bronze',
  'dark-brushed-metal': 'dong-son-bronze',
  'velvet-fabric': 'light-cowhide-leather',
  'light-velvet-fabric': 'light-cowhide-leather',
  'dark-velvet-fabric': 'cowhide-leather',
  'marble-stone': 'light-dong-son-bronze',
  'light-marble-stone': 'light-dong-son-bronze',
  'dark-marble-stone': 'dong-son-bronze',
  'soft-elevated': 'mica-fluent',
  'light-soft-elevated-ui': 'mica-fluent',
  'dark-soft-elevated': 'dark-mica-fluent',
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
  if (!raw || typeof raw !== 'string') return 'dong-son-bronze';
  const trimmed = raw.trim();
  if (ACTIVE_THEME_SET.has(trimmed)) {
    return trimmed as ActiveCardStyleMode;
  }
  if (trimmed in DELETED_THEME_MIGRATION_MAP) {
    const target = DELETED_THEME_MIGRATION_MAP[trimmed];
    return ACTIVE_THEME_SET.has(target) ? target : 'dong-son-bronze';
  }
  const lower = trimmed.toLowerCase();
  if (ACTIVE_THEME_SET.has(lower)) {
    return lower as ActiveCardStyleMode;
  }
  if (lower in DELETED_THEME_MIGRATION_MAP) {
    const target = DELETED_THEME_MIGRATION_MAP[lower];
    return ACTIVE_THEME_SET.has(target) ? target : 'dong-son-bronze';
  }
  if (lower.endsWith('-dark')) {
    const stripped = lower.slice(0, -5);
    if (ACTIVE_THEME_SET.has(stripped)) return stripped as ActiveCardStyleMode;
    if (stripped in DELETED_THEME_MIGRATION_MAP) {
      const target = DELETED_THEME_MIGRATION_MAP[stripped];
      return ACTIVE_THEME_SET.has(target) ? target : 'dong-son-bronze';
    }
  }
  return 'dong-son-bronze';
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
