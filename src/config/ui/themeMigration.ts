import type {
  ActiveCardStyleMode,
  BuiltInActiveCardStyleMode,
  CardStyleMode,
  LegacyDeletedCardStyleMode,
  ThemeStatus,
} from './theme.types.ts';

export const BUILT_IN_ACTIVE_THEME_IDS: readonly BuiltInActiveCardStyleMode[] = Object.freeze([
  'cowhide-leather',
  'light-cowhide-leather',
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
  'liquid-glass': 'light-cowhide-leather',
  'dark-liquid-glass': 'cowhide-leather',
  'walnut-wood': 'cowhide-leather',
  'light-walnut-wood': 'light-cowhide-leather',
  'deep-ocean': 'cowhide-leather',
  'light-deep-ocean': 'light-cowhide-leather',
  'neumorphism-soft-ui': 'light-cowhide-leather',
  'dark-neumorphism-soft-ui': 'cowhide-leather',
  'flat-soft-ui': 'light-cowhide-leather',
  'dark-flat-soft-ui': 'cowhide-leather',
  'color-flat-soft-ui': 'light-cowhide-leather',
  'soft-elevated-ui': 'light-cowhide-leather',
  'dark-soft-elevated-ui': 'cowhide-leather',
  'mica-fluent': 'light-cowhide-leather',
  'dark-mica-fluent': 'cowhide-leather',
  'porcelain-ceramic-light': 'light-cowhide-leather',
  'porcelain-ceramic-dark': 'cowhide-leather',
  'brushed-metal-light': 'light-cowhide-leather',
  'brushed-metal-dark': 'cowhide-leather',
  'velvet-fabric-light': 'light-cowhide-leather',
  'velvet-fabric-dark': 'cowhide-leather',
  'marble-stone-light': 'light-cowhide-leather',
  'marble-stone-dark': 'cowhide-leather',
  'glassmorphism': 'cowhide-leather',
  'light-glassmorphism': 'light-cowhide-leather',
  'flat-ui': 'light-cowhide-leather',
  'nexus-bento': 'cowhide-leather',
  'light-nexus-bento': 'light-cowhide-leather',
  'gradient-dopamine': 'light-cowhide-leather',
  'frost-ice-neu': 'light-cowhide-leather',
  'dark-frost-ice-neu': 'cowhide-leather',
  'iridescent-liquid-glass': 'light-cowhide-leather',
  'dark-iridescent-liquid-glass': 'cowhide-leather',
  'soft-indigo-fintech': 'light-cowhide-leather',
  'dark-soft-indigo-fintech': 'cowhide-leather',
  'ice-blue-neu': 'light-cowhide-leather',
  'dark-ice-blue-neu': 'cowhide-leather',
  'glass-flat': 'light-cowhide-leather',
  'rainbow-glass': 'light-cowhide-leather',
  'dark-rainbow-glass': 'cowhide-leather',
  'special-rainbow-glass': 'cowhide-leather',
  'black-cowhide-leather': 'cowhide-leather',
  'dark-cowhide-leather': 'cowhide-leather',
  'neumorphism-beyond': 'light-cowhide-leather',
  'dark-neumorphism-beyond': 'cowhide-leather',
  'multicolor-glass': 'light-cowhide-leather',
  'dark-neon-glass': 'cowhide-leather',
  'light-multicolor-glass': 'light-cowhide-leather',
  'light-multicolor-glass-dark': 'cowhide-leather',
  'light-multicolor-glass-color': 'light-cowhide-leather',
  'porcelain-ceramic': 'light-cowhide-leather',
  'light-porcelain-ceramic': 'light-cowhide-leather',
  'dark-porcelain-ceramic': 'cowhide-leather',
  'brushed-metal': 'light-cowhide-leather',
  'light-brushed-metal': 'light-cowhide-leather',
  'dark-brushed-metal': 'cowhide-leather',
  'velvet-fabric': 'light-cowhide-leather',
  'light-velvet-fabric': 'light-cowhide-leather',
  'dark-velvet-fabric': 'cowhide-leather',
  'marble-stone': 'light-cowhide-leather',
  'light-marble-stone': 'light-cowhide-leather',
  'dark-marble-stone': 'cowhide-leather',
  'soft-elevated': 'light-cowhide-leather',
  'light-soft-elevated-ui': 'light-cowhide-leather',
  'dark-soft-elevated': 'cowhide-leather',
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
  if (!raw || typeof raw !== 'string') return 'cowhide-leather';
  const trimmed = raw.trim();
  if (ACTIVE_THEME_SET.has(trimmed)) {
    return trimmed as ActiveCardStyleMode;
  }
  if (trimmed in DELETED_THEME_MIGRATION_MAP) {
    const target = DELETED_THEME_MIGRATION_MAP[trimmed];
    return ACTIVE_THEME_SET.has(target) ? target : 'cowhide-leather';
  }
  const lower = trimmed.toLowerCase();
  if (ACTIVE_THEME_SET.has(lower)) {
    return lower as ActiveCardStyleMode;
  }
  if (lower in DELETED_THEME_MIGRATION_MAP) {
    const target = DELETED_THEME_MIGRATION_MAP[lower];
    return ACTIVE_THEME_SET.has(target) ? target : 'cowhide-leather';
  }
  if (lower.endsWith('-dark')) {
    const stripped = lower.slice(0, -5);
    if (ACTIVE_THEME_SET.has(stripped)) return stripped as ActiveCardStyleMode;
    if (stripped in DELETED_THEME_MIGRATION_MAP) {
      const target = DELETED_THEME_MIGRATION_MAP[stripped];
      return ACTIVE_THEME_SET.has(target) ? target : 'cowhide-leather';
    }
  }
  return 'cowhide-leather';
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
