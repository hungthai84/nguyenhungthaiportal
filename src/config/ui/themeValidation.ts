import {
  ACTIVE_THEME_MODES,
  DELETED_THEME_MIGRATION_MAP,
  LEGACY_DELETED_THEME_IDS,
  isActiveCardStyle,
  migrateThemeId,
} from './themeMigration.ts';
import {
  ACTIVE_THEME_REGISTRY,
  CARD_STYLE_GROUPS,
  THEME_FAMILY_DEFINITIONS,
  THEME_REGISTRY_INTERNAL_COMMIT_TOKEN,
  UNIFIED_INTERFACE_THEMES,
  commitThemeEntryInternal,
  commitThemeFamilyInternal,
  restoreThemeRegistryState,
  snapshotThemeRegistryState,
} from './themeRegistry.ts';
import {
  THEME_EFFECT_DEFINITIONS,
  buildBaselineRuntimeTokens,
  buildThemeColorPalette,
  buildThemeComponentPresets,
  getThemeEffectDefinition,
  mergeThemeColorPalette,
  mergeThemeComponentPresets,
} from './themeEffects.ts';
import {
  REQUIRED_THEME_COLOR_CSS_VARS,
  buildThemeColorCssVars,
} from './themeResolver.ts';
import {
  ALL_THEME_STYLE_MODES,
  LOCKED_SHELL_CORNER_POLICY,
  THEME_LOCKED_SHELL_CORNERS,
  getThemeLockedShellCornerPolicy,
} from './shellCornerPolicy.ts';
import { DEFAULT_CORNER_RADIUS, MIN_CORNER_RADIUS, MAX_CORNER_RADIUS } from './themeTokens.ts';
import type {
  ThemeCapabilities,
  ThemeFamilyDefinition,
  UnifiedThemeEntry,
} from './theme.types.ts';

export interface ThemeValidationResult {
  valid: boolean;
  errors: string[];
  activeThemeCount: number;
  familyCount: number;
  migratedKeyCount: number;
}

export interface ThemeEntryValidationResult {
  themeId: string;
  familyId: string;
  appearance: string;
  surfaceKind: string;
  valid: boolean;
  status: 'PASS' | 'FAIL';
  tokenCoverage: string;
  capabilitiesValid: boolean;
  textContrastRatio: number | null;
  headingContrastRatio: number | null;
  previewValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface ThemeValidationReport {
  generatedAt: string;
  valid: boolean;
  totalThemes: number;
  passedThemes: number;
  failedThemes: number;
  familyCount: number;
  registryErrors: string[];
  themes: ThemeEntryValidationResult[];
}

interface RgbColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

const REQUIRED_CAPABILITY_KEYS: Array<keyof ThemeCapabilities> = [
  'blur',
  'glass',
  'shadow',
  'glow',
  'texture',
  'animation',
  'customization',
];

function parseColor(raw: string | undefined): RgbColor | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  const hexMatch = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(trimmed);
  if (hexMatch) {
    const hex = hexMatch[1];
    if (hex.length === 3) {
      return {
        r: parseInt(hex[0] + hex[0], 16),
        g: parseInt(hex[1] + hex[1], 16),
        b: parseInt(hex[2] + hex[2], 16),
        a: 1,
      };
    }
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
      a: 1,
    };
  }
  const rgbaMatch =
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i.exec(trimmed);
  if (rgbaMatch) {
    return {
      r: Math.min(255, Math.max(0, Number(rgbaMatch[1]))),
      g: Math.min(255, Math.max(0, Number(rgbaMatch[2]))),
      b: Math.min(255, Math.max(0, Number(rgbaMatch[3]))),
      a: rgbaMatch[4] !== undefined ? Math.min(1, Math.max(0, Number(rgbaMatch[4]))) : 1,
    };
  }
  return null;
}

function compositeOver(fg: RgbColor, bg: RgbColor): RgbColor {
  const a = fg.a;
  return {
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a),
    a: 1,
  };
}

function relativeLuminance(c: RgbColor): number {
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(c.r) + 0.7152 * channel(c.g) + 0.0722 * channel(c.b);
}

export function computeColorContrastRatio(
  foregroundRaw: string | undefined,
  surfaceRaw: string | undefined,
  backdropRaw?: string | undefined
): number | null {
  const fg = parseColor(foregroundRaw);
  const surface = parseColor(surfaceRaw);
  if (!fg || !surface) return null;
  let effectiveBg = surface;
  if (surface.a < 1) {
    const backdrop = parseColor(backdropRaw) ?? { r: 16, g: 24, b: 42, a: 1 };
    effectiveBg = compositeOver(surface, backdrop);
  }
  const effectiveFg = fg.a < 1 ? compositeOver(fg, effectiveBg) : fg;
  const l1 = relativeLuminance(effectiveFg);
  const l2 = relativeLuminance(effectiveBg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

/**
 * Validates a single theme entry (existing or candidate for registration)
 * against Phase 2 Token, Capabilities, Contrast, Preview, and Shell Policy rules.
 */
export interface ValidateThemeEntryOptions {
  requireRegistered?: boolean;
  rejectDuplicates?: boolean;
  pendingFamily?: ThemeFamilyDefinition;
  pendingPeerIds?: ReadonlySet<string>;
}

const VALID_THEME_ID_PATTERN = /^[a-z0-9][a-z0-9-]{1,62}[a-z0-9]$/;

export function validateThemeEntry(
  entry: Partial<UnifiedThemeEntry>,
  options: ValidateThemeEntryOptions = {}
): ThemeEntryValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const id = typeof entry.id === 'string' ? entry.id.trim() : '';
  const familyId = entry.config?.familyId || '';
  const appearance = entry.config?.mechanism || (entry.config?.isDark ? 'dark' : 'light');

  if (!id) {
    errors.push('Theme entry is missing a valid non-empty "id"');
  } else if (!VALID_THEME_ID_PATTERN.test(id)) {
    errors.push(
      `Theme id "${id}" must be lowercase kebab-case (3-64 alphanumeric/hyphen characters)`
    );
  }

  if (options.rejectDuplicates && id) {
    if (id in ACTIVE_THEME_REGISTRY) {
      errors.push(`Duplicate theme id "${id}": a theme with this ID is already registered`);
    }
    if ((LEGACY_DELETED_THEME_IDS as readonly string[]).includes(id)) {
      errors.push(
        `Reserved legacy theme id "${id}": cannot reuse a deleted legacy ID mapped in DELETED_THEME_MIGRATION_MAP`
      );
    }
  }

  const knownFamilies = options.pendingFamily
    ? [...THEME_FAMILY_DEFINITIONS, options.pendingFamily]
    : THEME_FAMILY_DEFINITIONS;

  if (!entry.config) {
    errors.push(`Theme "${id || '<unknown>'}" is missing required "config" object`);
  } else {
    if (entry.config.id !== id) {
      errors.push(`Theme "${id}" has mismatched config.id "${entry.config.id}"`);
    }
    if (!entry.config.name || !entry.config.label) {
      errors.push(`Theme "${id}" is missing config.name or config.label`);
    }
    const familyIds = new Set(knownFamilies.map((f) => f.id));
    if (!familyIds.has(entry.config.familyId)) {
      errors.push(
        `Theme "${id}" references unknown familyId "${entry.config.familyId}". ` +
          `Register a preset in an existing family or create a new family first via registerValidatedThemeFamily(...)`
      );
    }
    if (!entry.config.counterpartMode) {
      errors.push(`Theme "${id}" is missing config.counterpartMode`);
    } else if (
      entry.config.counterpartMode !== id &&
      !isActiveCardStyle(entry.config.counterpartMode) &&
      !options.pendingPeerIds?.has(entry.config.counterpartMode)
    ) {
      errors.push(
        `Theme "${id}" counterpartMode "${entry.config.counterpartMode}" is not an active theme`
      );
    } else {
      const counterpartEntry = ACTIVE_THEME_REGISTRY[entry.config.counterpartMode];
      if (counterpartEntry && counterpartEntry.config.familyId !== entry.config.familyId) {
        errors.push(
          `Theme "${id}" counterpart "${entry.config.counterpartMode}" belongs to different family "${counterpartEntry.config.familyId}"`
        );
      }
    }
  }

  const familyDef = knownFamilies.find((f) => f.id === familyId);
  const resolvedEffectId = entry.effectId || familyDef?.defaultEffectId || 'cowhide-leather';
  if (entry.effectId && !(entry.effectId in THEME_EFFECT_DEFINITIONS)) {
    errors.push(`Theme "${id}" references unknown effectId "${entry.effectId}"`);
  }
  const effectDef = getThemeEffectDefinition(resolvedEffectId);
  const resolvedCapabilities: ThemeCapabilities = {
    ...effectDef.capabilities,
    ...(entry.capabilities || {}),
  };

  let capabilitiesValid = true;
  for (const capKey of REQUIRED_CAPABILITY_KEYS) {
    if (typeof resolvedCapabilities[capKey] !== 'boolean') {
      capabilitiesValid = false;
      errors.push(`Theme "${id}" has invalid capability flag "${capKey}"`);
    }
  }
  if (!resolvedCapabilities.blur && entry.defaultGlass && entry.defaultGlass.blurIntensity > 0) {
    capabilitiesValid = false;
    errors.push(
      `Theme "${id}" declares capabilities.blur=false but sets defaultGlass.blurIntensity=${entry.defaultGlass.blurIntensity}`
    );
  }
  if (
    (effectDef.surfaceKind === 'matte-neu' ||
      effectDef.surfaceKind === 'flat' ||
      effectDef.surfaceKind === 'crafted') &&
    (resolvedCapabilities.blur || resolvedCapabilities.glass)
  ) {
    capabilitiesValid = false;
    errors.push(
      `Theme "${id}" uses non-glass surfaceKind "${effectDef.surfaceKind}" and must not enable capabilities.blur or capabilities.glass`
    );
  }

  if (!entry.fourWordName?.vi || !entry.fourWordName?.en) {
    errors.push(`Theme "${id}" is missing bilingual fourWordName`);
  }
  if (
    !entry.defaultGlass ||
    typeof entry.defaultGlass.cardOpacity !== 'number' ||
    typeof entry.defaultGlass.blurIntensity !== 'number' ||
    entry.defaultGlass.cardOpacity < 0 ||
    entry.defaultGlass.cardOpacity > 100 ||
    entry.defaultGlass.blurIntensity < 0 ||
    entry.defaultGlass.blurIntensity > 48
  ) {
    errors.push(`Theme "${id}" has missing or out-of-range defaultGlass settings`);
  }
  if (!entry.background?.fallbackGradient || !entry.background?.presetId) {
    errors.push(`Theme "${id}" is missing background.fallbackGradient or background.presetId`);
  }
  if (!entry.cardSpec?.surfaceColorHex || !entry.cardSpec?.primaryColorHex) {
    errors.push(`Theme "${id}" is missing cardSpec color tokens (surfaceColorHex / primaryColorHex)`);
  }
  if (!entry.visualMeta?.activeRingColor || !entry.visualMeta?.demoVideoUrl) {
    errors.push(`Theme "${id}" is missing visualMeta required fields (activeRingColor / demoVideoUrl)`);
  }

  const previewValid = Boolean(
    entry.config?.cardSampleStyle &&
      Object.keys(entry.config.cardSampleStyle).length > 0 &&
      entry.config?.miniPreviewWrapStyle &&
      Object.keys(entry.config.miniPreviewWrapStyle).length > 0
  );
  if (!previewValid) {
    errors.push(`Theme "${id}" is missing cardSampleStyle or miniPreviewWrapStyle for ThemeGallery preview`);
  }

  // Semantic Token Coverage Check (10 required semantic tokens)
  const isDark = Boolean(entry.config?.isDark);
  const baseline = buildBaselineRuntimeTokens(
    resolvedEffectId,
    isDark,
    entry.cardSpec?.primaryColorHex || entry.config?.color || '#3B82F6',
    entry.cardSpec?.surfaceColorHex || (isDark ? '#1A263E' : '#FFFFFF')
  );
  const mergedColors = {
    ...baseline.colors,
    ...(entry.runtimeTokens?.colors || {}),
  };
  const mergedMaterial = {
    ...baseline.material,
    ...(entry.runtimeTokens?.material || {}),
  };

  const requiredTokenPairs: Array<[string, string | undefined]> = [
    ['colors.bg', mergedColors.bg],
    ['colors.surface', mergedColors.surface],
    ['colors.heading', mergedColors.heading],
    ['colors.text', mergedColors.text],
    ['colors.textSecondary', mergedColors.textSecondary],
    ['colors.primary', mergedColors.primary],
    ['colors.border', mergedColors.border],
    ['colors.focusRing', mergedColors.focusRing],
    ['material.blur', mergedMaterial.blur],
    ['material.cardShadow', mergedMaterial.cardShadow],
  ];

  let presentCount = 0;
  for (const [tokenKey, tokenVal] of requiredTokenPairs) {
    if (typeof tokenVal === 'string' && tokenVal.trim().length > 0) {
      presentCount += 1;
    } else {
      errors.push(`Theme "${id}" is missing required semantic token "${tokenKey}"`);
    }
  }
  const tokenCoverage = `${presentCount}/${requiredTokenPairs.length}`;

  // WCAG Contrast Check (text & heading vs effective surface over bg)
  const textContrastRatio = computeColorContrastRatio(
    mergedColors.text,
    mergedColors.surface,
    mergedColors.bg
  );
  const headingContrastRatio = computeColorContrastRatio(
    mergedColors.heading,
    mergedColors.surface,
    mergedColors.bg
  );

  if (textContrastRatio !== null && textContrastRatio < 4.5) {
    errors.push(
      `Theme "${id}" fails WCAG AA text contrast (${textContrastRatio}:1 < 4.5:1 between text and surface)`
    );
  }
  if (headingContrastRatio !== null && headingContrastRatio < 3) {
    errors.push(
      `Theme "${id}" fails WCAG AA large-text contrast (${headingContrastRatio}:1 < 3:1 between heading and surface)`
    );
  } else if (headingContrastRatio !== null && headingContrastRatio < 4.5) {
    warnings.push(
      `Theme "${id}" heading contrast is ${headingContrastRatio}:1 (large text passes WCAG AA; 4.5:1 is recommended)`
    );
  }

  // Dedicated Component Presets Validation (Buttons, Weather Card, Circle Stage Objects)
  const baselinePresets = buildThemeComponentPresets(
    resolvedEffectId,
    isDark,
    appearance,
    {
      ...baseline,
      colors: mergedColors,
      material: mergedMaterial,
    }
  );
  const resolvedPresets = mergeThemeComponentPresets(
    baselinePresets,
    entry.componentPresets
  );

  if (
    !resolvedPresets.buttons?.primaryBg ||
    !resolvedPresets.buttons?.primaryText ||
    !resolvedPresets.buttons?.secondaryBg ||
    !resolvedPresets.buttons?.secondaryText ||
    !resolvedPresets.buttons?.iconBtnBg
  ) {
    errors.push(`Theme "${id}" is missing required componentPresets.buttons tokens`);
  }

  if (
    !resolvedPresets.weatherCard?.cardBg ||
    !resolvedPresets.weatherCard?.cardBorder ||
    !resolvedPresets.weatherCard?.timeColor ||
    !resolvedPresets.weatherCard?.tempColor ||
    !resolvedPresets.weatherCard?.iconPalette ||
    resolvedPresets.weatherCard.iconPalette.sunCoreStops?.length !== 4 ||
    resolvedPresets.weatherCard.iconPalette.cloudWarmStops?.length !== 3 ||
    resolvedPresets.weatherCard.iconPalette.rainDrops?.length !== 3
  ) {
    errors.push(`Theme "${id}" is missing required componentPresets.weatherCard or iconPalette tokens`);
  }

  if (
    !resolvedPresets.circleStage?.floatingCardBg ||
    !resolvedPresets.circleStage?.floatingCardBorder ||
    !resolvedPresets.circleStage?.circleRingBorder ||
    !resolvedPresets.circleStage?.videoCapsuleBg ||
    !resolvedPresets.circleStage?.badgeBg ||
    !resolvedPresets.circleStage?.socialIconVariants?.emailBg ||
    !resolvedPresets.circleStage?.socialIconVariants?.phoneBg ||
    !resolvedPresets.circleStage?.socialIconVariants?.linkedinBg ||
    !resolvedPresets.circleStage?.socialIconVariants?.websiteBg ||
    !resolvedPresets.circleStage?.socialIconVariants?.pdfBg
  ) {
    errors.push(`Theme "${id}" is missing required componentPresets.circleStage tokens`);
  }

  if (
    (effectDef.surfaceKind === 'matte-neu' ||
      effectDef.surfaceKind === 'flat' ||
      effectDef.surfaceKind === 'crafted') &&
    resolvedPresets.circleStage.floatingCardBlur !== '0px'
  ) {
    errors.push(
      `Theme "${id}" uses non-glass surfaceKind "${effectDef.surfaceKind}" and must set componentPresets.circleStage.floatingCardBlur="0px"`
    );
  }

  // Dynamic Website Color System & 48 Theme Palette Tokens Validation
  const baselinePalette = buildThemeColorPalette(resolvedEffectId, isDark, appearance, {
    primaryHex: mergedColors.primary,
    surfaceHex: mergedColors.surface,
    fallbackGradient: entry.background?.fallbackGradient,
    overlayBg: entry.background?.overlayBg,
  });
  const resolvedColorPalette = mergeThemeColorPalette(baselinePalette, entry.colorPalette);
  const resolvedThemeCssVars = buildThemeColorCssVars(resolvedColorPalette);

  for (const cssVarName of REQUIRED_THEME_COLOR_CSS_VARS) {
    const val = resolvedThemeCssVars[cssVarName];
    if (typeof val !== 'string' || val.trim().length === 0) {
      errors.push(`Theme "${id}" is missing required color palette CSS token "${cssVarName}"`);
    }
  }

  const paletteTextContrast = computeColorContrastRatio(
    resolvedColorPalette.text.textPrimary,
    resolvedColorPalette.surface.surface,
    resolvedColorPalette.background.pageBg
  );
  if (paletteTextContrast !== null && paletteTextContrast < 4.5) {
    errors.push(
      `Theme "${id}" fails WCAG AA colorPalette text contrast (${paletteTextContrast}:1 < 4.5:1 between --theme-text-primary and --theme-surface)`
    );
  }

  if (options.requireRegistered && id) {
    const cornerPolicy = getThemeLockedShellCornerPolicy(id);
    if (
      cornerPolicy !== LOCKED_SHELL_CORNER_POLICY ||
      THEME_LOCKED_SHELL_CORNERS[id] !== LOCKED_SHELL_CORNER_POLICY
    ) {
      errors.push(`Theme "${id}" violates locked shell corner policy`);
    }
  }

  return {
    themeId: id || '<invalid>',
    familyId,
    appearance,
    surfaceKind: effectDef.surfaceKind,
    valid: errors.length === 0,
    status: errors.length === 0 ? 'PASS' : 'FAIL',
    tokenCoverage,
    capabilitiesValid,
    textContrastRatio,
    headingContrastRatio,
    previewValid,
    errors,
    warnings,
  };
}

/**
 * Registers a single Theme Preset inside an EXISTING Theme Family.
 * - Rejects duplicate theme IDs and reserved legacy IDs.
 * - Rejects unknown familyIds (use `registerValidatedThemeFamily` for new families).
 * - Commits atomically with full snapshot rollback on any post-commit validation error.
 */
export function registerValidatedThemeEntry(
  entry: UnifiedThemeEntry
): ThemeEntryValidationResult {
  const preCheck = validateThemeEntry(entry, {
    requireRegistered: false,
    rejectDuplicates: true,
  });
  if (!preCheck.valid) {
    throw new Error(
      `Rejected incomplete/invalid theme preset "${entry?.id || '<unknown>'}":\n- ${preCheck.errors.join('\n- ')}`
    );
  }

  const snapshot = snapshotThemeRegistryState();
  try {
    commitThemeEntryInternal(entry, THEME_REGISTRY_INTERNAL_COMMIT_TOKEN);
    const postEntryCheck = validateThemeEntry(ACTIVE_THEME_REGISTRY[entry.id] || entry, {
      requireRegistered: true,
    });
    const registryCheck = validateThemeRegistry();
    if (!postEntryCheck.valid || !registryCheck.valid) {
      const combinedErrors = [...postEntryCheck.errors, ...registryCheck.errors];
      throw new Error(
        `Post-commit validation failed for theme "${entry.id}"; rolled back registry:\n- ${combinedErrors.join('\n- ')}`
      );
    }
    return postEntryCheck;
  } catch (err) {
    restoreThemeRegistryState(snapshot);
    throw err;
  }
}

export interface RegisterThemeFamilyResult {
  familyId: string;
  registeredThemeIds: string[];
  results: ThemeEntryValidationResult[];
}

/**
 * Registers a NEW Theme Family together with its initial preset(s) atomically.
 * - Rejects duplicate familyId, invalid defaultEffectId, empty presets, or mismatched family references.
 * - Rolls back both THEME_FAMILY_DEFINITIONS and ACTIVE_THEME_REGISTRY completely if any check fails.
 */
export function registerValidatedThemeFamily(
  family: ThemeFamilyDefinition,
  initialPresets: UnifiedThemeEntry[]
): RegisterThemeFamilyResult {
  const errors: string[] = [];
  const familyId = typeof family?.id === 'string' ? family.id.trim() : '';

  if (!familyId || !VALID_THEME_ID_PATTERN.test(familyId)) {
    errors.push(
      `Family id "${familyId || '<empty>'}" must be lowercase kebab-case (3-64 alphanumeric/hyphen characters)`
    );
  }
  if (THEME_FAMILY_DEFINITIONS.some((f) => f.id === familyId)) {
    errors.push(`Duplicate family id "${familyId}": already registered in THEME_FAMILY_DEFINITIONS`);
  }
  if (!family?.label?.trim() || !family?.labelEn?.trim()) {
    errors.push(`Family "${familyId || '<unknown>'}" is missing bilingual label / labelEn`);
  }
  if (!family?.defaultEffectId || !(family.defaultEffectId in THEME_EFFECT_DEFINITIONS)) {
    errors.push(
      `Family "${familyId || '<unknown>'}" has invalid defaultEffectId "${family?.defaultEffectId}"`
    );
  }
  if (!Array.isArray(family?.swatches) || family.swatches.length === 0) {
    errors.push(`Family "${familyId || '<unknown>'}" must declare at least one swatch`);
  }
  if (!Array.isArray(initialPresets) || initialPresets.length === 0) {
    errors.push(`Family "${familyId || '<unknown>'}" must provide at least one initial preset`);
  }

  const peerIds = new Set<string>();
  for (const preset of initialPresets || []) {
    if (!preset?.id) continue;
    if (peerIds.has(preset.id)) {
      errors.push(`Duplicate preset id "${preset.id}" inside initialPresets for family "${familyId}"`);
    }
    peerIds.add(preset.id);
    if (preset.config?.familyId !== familyId) {
      errors.push(
        `Initial preset "${preset.id}" has config.familyId="${preset.config?.familyId}", expected "${familyId}"`
      );
    }
  }

  if (family?.defaultMode && !peerIds.has(family.defaultMode)) {
    errors.push(
      `Family "${familyId}" defaultMode "${family.defaultMode}" must be included in initialPresets`
    );
  }
  for (const modeField of ['lightMode', 'darkMode', 'colorMode'] as const) {
    const modeId = family?.[modeField];
    if (modeId && !peerIds.has(modeId)) {
      errors.push(
        `Family "${familyId}" ${modeField} "${modeId}" must be included in initialPresets`
      );
    }
  }

  for (const preset of initialPresets || []) {
    const presetCheck = validateThemeEntry(preset, {
      requireRegistered: false,
      rejectDuplicates: true,
      pendingFamily: family,
      pendingPeerIds: peerIds,
    });
    if (!presetCheck.valid) {
      errors.push(...presetCheck.errors);
    }
  }

  if (errors.length > 0) {
    throw new Error(
      `Rejected invalid theme family "${familyId || '<unknown>'}":\n- ${errors.join('\n- ')}`
    );
  }

  const snapshot = snapshotThemeRegistryState();
  try {
    commitThemeFamilyInternal(family, initialPresets, THEME_REGISTRY_INTERNAL_COMMIT_TOKEN);
    const registryCheck = validateThemeRegistry();
    if (!registryCheck.valid) {
      throw new Error(
        `Post-commit validation failed for family "${familyId}"; rolled back registry:\n- ${registryCheck.errors.join('\n- ')}`
      );
    }
    const results = initialPresets.map((p) =>
      validateThemeEntry(ACTIVE_THEME_REGISTRY[p.id] || p, { requireRegistered: true })
    );
    return {
      familyId,
      registeredThemeIds: initialPresets.map((p) => p.id),
      results,
    };
  } catch (err) {
    restoreThemeRegistryState(snapshot);
    throw err;
  }
}

export function validateThemeRegistry(): ThemeValidationResult {
  const errors: string[] = [];

  if (ACTIVE_THEME_MODES.length < 1) {
    errors.push(`Expected at least 1 active theme in ACTIVE_THEME_MODES, found ${ACTIVE_THEME_MODES.length}`);
  }
  if (UNIFIED_INTERFACE_THEMES.length !== ACTIVE_THEME_MODES.length) {
    errors.push(
      `Mismatch between UNIFIED_INTERFACE_THEMES (${UNIFIED_INTERFACE_THEMES.length}) and ACTIVE_THEME_MODES (${ACTIVE_THEME_MODES.length})`
    );
  }
  if (THEME_FAMILY_DEFINITIONS.length < 1) {
    errors.push(`Expected at least 1 theme family in THEME_FAMILY_DEFINITIONS, found ${THEME_FAMILY_DEFINITIONS.length}`);
  }
  const expectedShellModes = ACTIVE_THEME_MODES.length + LEGACY_DELETED_THEME_IDS.length;
  if (ALL_THEME_STYLE_MODES.length !== expectedShellModes) {
    errors.push(
      `Expected ${expectedShellModes} modes in ALL_THEME_STYLE_MODES for shell policy compatibility, found ${ALL_THEME_STYLE_MODES.length}`
    );
  }

  const uniqueActiveIds = new Set(ACTIVE_THEME_MODES);
  if (uniqueActiveIds.size !== ACTIVE_THEME_MODES.length) {
    errors.push('Duplicate active theme IDs detected in ACTIVE_THEME_MODES');
  }

  for (const family of THEME_FAMILY_DEFINITIONS) {
    if (!family.label || !family.labelEn) {
      errors.push(`Family "${family.id}" is missing label or labelEn`);
    }
    if (!family.defaultEffectId || !(family.defaultEffectId in THEME_EFFECT_DEFINITIONS)) {
      errors.push(`Family "${family.id}" has invalid defaultEffectId "${family.defaultEffectId}"`);
    }
    if (!isActiveCardStyle(family.defaultMode)) {
      errors.push(`Family "${family.id}" defaultMode "${family.defaultMode}" is not an active theme`);
    }
    if (family.lightMode && !isActiveCardStyle(family.lightMode)) {
      errors.push(`Family "${family.id}" lightMode "${family.lightMode}" is not an active theme`);
    }
    if (family.darkMode && !isActiveCardStyle(family.darkMode)) {
      errors.push(`Family "${family.id}" darkMode "${family.darkMode}" is not an active theme`);
    }
    if (family.colorMode && !isActiveCardStyle(family.colorMode)) {
      errors.push(`Family "${family.id}" colorMode "${family.colorMode}" is not an active theme`);
    }
    if (!Array.isArray(family.swatches) || family.swatches.length === 0) {
      errors.push(`Family "${family.id}" must declare at least one swatch`);
    }
    const group = CARD_STYLE_GROUPS.find((g) => g.id === family.id);
    if (!group || group.presets.length === 0) {
      errors.push(`Family "${family.id}" has zero presets in CARD_STYLE_GROUPS`);
    }
  }

  for (const mode of ACTIVE_THEME_MODES) {
    const entry = ACTIVE_THEME_REGISTRY[mode];
    if (!entry) {
      errors.push(`Missing registry entry for active theme "${mode}"`);
      continue;
    }
    const entryCheck = validateThemeEntry(entry, { requireRegistered: true });
    if (!entryCheck.valid) {
      errors.push(...entryCheck.errors);
    }
  }

  for (const [legacyKey, target] of Object.entries(DELETED_THEME_MIGRATION_MAP)) {
    if (!isActiveCardStyle(target)) {
      errors.push(`Deleted theme migration target for "${legacyKey}" -> "${target}" is not an active theme`);
    }
    const first = migrateThemeId(legacyKey);
    const second = migrateThemeId(first);
    if (first !== second || first !== target) {
      errors.push(`Migration cycle or mismatch detected for "${legacyKey}"`);
    }
  }

  for (const mode of ALL_THEME_STYLE_MODES) {
    const resolved = migrateThemeId(mode);
    if (!isActiveCardStyle(resolved)) {
      errors.push(`Shell policy mode "${mode}" failed to migrate to an active theme`);
    }
  }

  if (
    DEFAULT_CORNER_RADIUS < MIN_CORNER_RADIUS ||
    DEFAULT_CORNER_RADIUS > MAX_CORNER_RADIUS
  ) {
    errors.push(`DEFAULT_CORNER_RADIUS (${DEFAULT_CORNER_RADIUS}) out of bounds`);
  }

  return {
    valid: errors.length === 0,
    errors,
    activeThemeCount: ACTIVE_THEME_MODES.length,
    familyCount: THEME_FAMILY_DEFINITIONS.length,
    migratedKeyCount: Object.keys(DELETED_THEME_MIGRATION_MAP).length,
  };
}

export function generateThemeValidationReport(): ThemeValidationReport {
  const registryResult = validateThemeRegistry();
  const themes: ThemeEntryValidationResult[] = ACTIVE_THEME_MODES.map((mode) => {
    const entry = ACTIVE_THEME_REGISTRY[mode];
    return validateThemeEntry(entry || { id: mode }, { requireRegistered: true });
  });
  const passedThemes = themes.filter((t) => t.status === 'PASS').length;
  const failedThemes = themes.length - passedThemes;

  return {
    generatedAt: new Date().toISOString(),
    valid: registryResult.valid && failedThemes === 0,
    totalThemes: themes.length,
    passedThemes,
    failedThemes,
    familyCount: THEME_FAMILY_DEFINITIONS.length,
    registryErrors: registryResult.errors,
    themes,
  };
}

export function assertValidThemeRegistry(): void {
  const result = validateThemeRegistry();
  if (!result.valid) {
    throw new Error(`Invalid theme registry:\n- ${result.errors.join('\n- ')}`);
  }
}
