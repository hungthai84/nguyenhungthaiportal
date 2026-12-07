import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ACTIVE_THEME_MODES,
  DELETED_THEME_MIGRATION_MAP,
  getThemeStatus,
  isActiveCardStyle,
  migrateThemeId,
} from './themeMigration.ts';
import {
  THEME_BOOT_SCRIPT_MARKER,
  buildThemeBootInlineScript,
  buildThemeBootPayload,
  injectThemeBootScriptIntoHtml,
} from './themeBootScript.ts';
import {
  ACTIVE_CARD_STYLES_MAP,
  ACTIVE_THEME_REGISTRY,
  CARD_STYLES_MAP,
  CARD_STYLE_GROUPS,
  THEME_BACKGROUND_SPECS,
  THEME_FAMILY_DEFINITIONS,
  THEME_FOUR_WORD_NAMES,
  THEME_VISUAL_META,
  UNIFIED_INTERFACE_THEMES,
  VALID_CARD_STYLES,
  unregisterThemeEntry,
} from './themeRegistry.ts';
import {
  REQUIRED_THEME_COLOR_CSS_VARS,
  resolveCounterpart,
  resolveFamilySwatches,
  resolveTheme,
  resolveThemeCardConfig,
  resolveThemeConfig,
  resolveThemeFallbackBackground,
  resolveThemeFamilyId,
  resolveThemeForMechanism,
} from './themeResolver.ts';
import { resolveThemePreview } from './themePreview.ts';
import {
  DEFAULT_UI_SEED_KEY,
  DEFAULT_OVERLAY_RESET_SEED_KEY,
  THEME_STORAGE_KEY,
  THEME_STORAGE_VERSION,
  clampCornerRadius,
  clampGlassSettings,
  getThemeCustomizationForId,
  migrateThemeStorage,
  patchThemeCustomizationForId,
  readInitialCardStyle,
  readInitialColorSchemeMode,
  readStoredCardEffect,
  readStoredCustomColor,
  readStoredGlassCustomizations,
  readStoredThemeCornerRadii,
  resetAllThemeCustomizationsInStorage,
  resetDefaultUiSeedFlagForTests,
  resetThemeCustomizationForId,
  type StorageLike,
} from './themePersistence.ts';
import {
  applyGlassCssVariables,
  applyGlobalCornerRadiusCssVariables,
  applyResolvedThemeToDom,
  applyThemeByIdToDom,
  applyWallpaperToDom,
  type DomElementLike,
} from './themeRuntime.ts';
import {
  assertValidThemeRegistry,
  generateThemeValidationReport,
  registerValidatedThemeEntry,
  validateThemeEntry,
  validateThemeRegistry,
} from './themeValidation.ts';
import {
  ALL_THEME_STYLE_MODES,
  LOCKED_SHELL_CORNER_POLICY,
  getThemeLockedShellCornerPolicy,
} from './shellCornerPolicy.ts';
import {
  CARD_STYLE_STORAGE_KEY,
  COLOR_SCHEME_MODE_STORAGE_KEY,
  CUSTOM_PRIMARY_COLOR_STORAGE_KEY,
  CUSTOM_SURFACE_COLOR_STORAGE_KEY,
  GLASS_CUSTOMIZATION_STORAGE_KEY,
  THEME_CORNER_RADIUS_STORAGE_KEY,
} from './themeTokens.ts';
import type { UnifiedThemeEntry } from './theme.types.ts';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => (data.has(key) ? data.get(key)! : null),
    setItem: (key: string, value: string) => {
      data.set(key, String(value));
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  };
}

function createMockDomElement(): DomElementLike & {
  classes: Set<string>;
  attrs: Record<string, string>;
  props: Record<string, string>;
} {
  const classes = new Set<string>();
  const attrs: Record<string, string> = {};
  const props: Record<string, string> = {};
  return {
    classes,
    attrs,
    props,
    classList: {
      add: (t: string) => {
        classes.add(t);
      },
      remove: (t: string) => {
        classes.delete(t);
      },
    },
    setAttribute: (name: string, value: string) => {
      attrs[name] = value;
    },
    removeAttribute: (name: string) => {
      delete attrs[name];
    },
    style: {
      colorScheme: '',
      zoom: '',
      setProperty: (property: string, value: string) => {
        props[property] = value;
      },
      removeProperty: (property: string) => {
        delete props[property];
      },
    },
  };
}

test('validateThemeRegistry & assertValidThemeRegistry pass cleanly for 25 active themes and 12 families', () => {
  assert.doesNotThrow(() => assertValidThemeRegistry());
  const result = validateThemeRegistry();
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, []);
  assert.equal(result.activeThemeCount, 25);
  assert.equal(result.familyCount, 12);
});

test('25 active themes are partitioned cleanly across 12 theme families with valid facade exports', () => {
  assert.equal(ACTIVE_THEME_MODES.length, 25);
  assert.equal(UNIFIED_INTERFACE_THEMES.length, 25);
  assert.equal(VALID_CARD_STYLES.length, 25);
  assert.equal(THEME_FAMILY_DEFINITIONS.length, 12);
  assert.equal(CARD_STYLE_GROUPS.length, 12);

  const uniqueActiveIds = new Set(ACTIVE_THEME_MODES);
  assert.equal(uniqueActiveIds.size, 25);

  const groupedThemeIds = CARD_STYLE_GROUPS.flatMap((group) => group.presets.map((p) => p.id));
  assert.equal(groupedThemeIds.length, 25);
  assert.deepEqual(new Set(groupedThemeIds), uniqueActiveIds);

  for (const mode of ACTIVE_THEME_MODES) {
    assert.ok(ACTIVE_THEME_REGISTRY[mode]);
    assert.ok(ACTIVE_CARD_STYLES_MAP[mode]);
    assert.ok(CARD_STYLES_MAP[mode]);
    assert.ok(THEME_FOUR_WORD_NAMES[mode]?.vi);
    assert.ok(THEME_FOUR_WORD_NAMES[mode]?.en);
    assert.equal(getThemeStatus(mode), 'active');
  }
});

test('All deleted & legacy theme IDs migrate losslessly without cycles and classify status accurately', () => {
  const deletedFive = [
    'glassmorphism',
    'light-glassmorphism',
    'frost-ice-neu',
    'iridescent-liquid-glass',
    'dark-iridescent-liquid-glass',
  ] as const;

  for (const deletedId of deletedFive) {
    assert.equal(isActiveCardStyle(deletedId), false);
    assert.equal(getThemeStatus(deletedId), 'legacy');
    const migrated = migrateThemeId(deletedId);
    assert.equal(isActiveCardStyle(migrated), true);
    assert.equal(migrateThemeId(migrated), migrated);
  }

  assert.equal(getThemeStatus('rainbow-glass'), 'alias');
  assert.equal(getThemeStatus('totally-unknown-theme'), 'deprecated');

  for (const [legacyKey, expectedTarget] of Object.entries(DELETED_THEME_MIGRATION_MAP)) {
    assert.equal(migrateThemeId(legacyKey), expectedTarget);
    assert.equal(migrateThemeId(`  ${legacyKey.toUpperCase()}  `), expectedTarget);
    assert.equal(migrateThemeId(expectedTarget), expectedTarget);
  }

  assert.equal(migrateThemeId('WALNUT-WOOD-dark'), 'walnut-wood');
  assert.equal(migrateThemeId('glassmorphism-dark'), 'dark-liquid-glass');
  assert.equal(migrateThemeId(null), 'liquid-glass');
  assert.equal(migrateThemeId(undefined), 'liquid-glass');
  assert.equal(migrateThemeId('non-existent-theme'), 'liquid-glass');
});

test('themeResolver resolves 6-layer config, counterparts, mechanisms, backgrounds, acoustics, and previews consistently', () => {
  for (const mode of ACTIVE_THEME_MODES) {
    const resolved = resolveTheme(mode);
    const config = resolveThemeCardConfig(mode);
    const preview = resolveThemePreview(mode);

    assert.equal(resolved.id, mode);
    assert.equal(config.id, mode);
    assert.ok(resolved.effectId);
    assert.ok(resolved.acousticPreset.tapStartFreq > 0);
    assert.ok(resolved.footerAccents.langPillAccent);
    assert.equal(preview.id, mode);
    assert.ok(preview.sampleStyle);

    const toggled = resolveCounterpart(mode);
    assert.equal(isActiveCardStyle(toggled), true);
    assert.equal(resolveTheme(toggled).config.familyId, config.familyId);

    const darkChoice = resolveCounterpart(mode, true);
    const lightChoice = resolveCounterpart(mode, false);
    assert.equal(resolveTheme(darkChoice).config.isDark, true);
    assert.equal(resolveTheme(lightChoice).config.isDark, false);

    const lightBg = resolveThemeFallbackBackground(mode, false);
    const darkBg = resolveThemeFallbackBackground(mode, true);
    assert.ok(lightBg.length > 0);
    assert.ok(darkBg.length > 0);
  }

  // Test 6-layer resolution with scheme & runtime overrides
  const overridden = resolveThemeConfig({
    themeId: 'liquid-glass',
    colorSchemeMode: 'system',
    prefersDark: true,
    cornerRadiusOverride: 20,
    runtimeTokenOverrides: {
      colors: {
        ...resolveTheme('dark-liquid-glass').tokens.colors,
        primary: '#0EA5E9',
      },
    },
  });
  assert.equal(overridden.id, 'dark-liquid-glass');
  assert.equal(overridden.isDark, true);
  assert.equal(overridden.shellCornerRadii.headerRadius, '0px 0px 20px 20px');
  assert.equal(overridden.shellCornerRadii.footerRadius, '20px 20px 0px 0px');
  assert.equal(overridden.runtimeCssVars['--color-primary'], '#0EA5E9');

  assert.equal(resolveThemeForMechanism('flat-soft-ui', 'color'), 'color-flat-soft-ui');
  assert.equal(resolveThemeForMechanism('flat-soft-ui', 'dark'), 'dark-flat-soft-ui');
  assert.equal(resolveThemeForMechanism('dark-flat-soft-ui', 'light'), 'flat-soft-ui');

  assert.equal(resolveThemeFamilyId('glassmorphism'), 'liquid-glass');
  assert.equal(resolveThemeFamilyId('iridescent-liquid-glass'), 'liquid-glass');
  assert.equal(resolveThemeFamilyId('frost-ice-neu'), 'flat-soft-ui');
  assert.equal(resolveThemeFamilyId('unknown-family'), null);

  for (const group of CARD_STYLE_GROUPS) {
    const swatches = resolveFamilySwatches(group.id);
    assert.ok(swatches.length >= 2, `Expected swatches for ${group.id}`);
    assert.deepEqual(swatches, group.swatches);
  }
  assert.ok(resolveFamilySwatches('neumorphism-beyond').length > 0);
});

test('themePersistence performs non-destructive v3 migration, preserves unrelated keys, and recovers from malformed values', () => {
  resetDefaultUiSeedFlagForTests();
  const seededStorage = createMemoryStorage({
    [COLOR_SCHEME_MODE_STORAGE_KEY]: 'system',
    [CARD_STYLE_STORAGE_KEY]: 'glassmorphism',
    [GLASS_CUSTOMIZATION_STORAGE_KEY]: JSON.stringify({
      glassmorphism: { cardOpacity: 999, blurIntensity: -10 },
      broken: 'not-an-object',
    }),
    [THEME_CORNER_RADIUS_STORAGE_KEY]: JSON.stringify({
      'frost-ice-neu': 99,
      'liquid-glass': 14,
    }),
    [CUSTOM_SURFACE_COLOR_STORAGE_KEY]: '#123456',
    [CUSTOM_PRIMARY_COLOR_STORAGE_KEY]: '#0ea5e9',
    hungthai_about_view_mode: 'bento',
    unrelated_user_pref: 'keep-me',
  });

  const migrated = migrateThemeStorage(seededStorage);
  assert.equal(migrated.version, THEME_STORAGE_VERSION);
  assert.equal(migrated.activeThemeId, 'dark-liquid-glass');
  assert.equal(migrated.colorSchemeMode, 'system');
  assert.equal(migrated.customizations['dark-liquid-glass']?.customSurfaceColor, '#123456');
  assert.equal(migrated.customizations['dark-liquid-glass']?.customPrimaryColor, '#0EA5E9');
  assert.equal(migrated.customizations['flat-soft-ui']?.cornerRadius, 28);
  assert.equal(migrated.customizations['liquid-glass']?.cornerRadius, undefined);
  // Non-destructive check: unrelated keys MUST remain untouched
  assert.equal(seededStorage.getItem('hungthai_about_view_mode'), 'bento');
  assert.equal(seededStorage.getItem('unrelated_user_pref'), 'keep-me');
  assert.ok(seededStorage.getItem(THEME_STORAGE_KEY));

  const scheme = readInitialColorSchemeMode(seededStorage);
  assert.equal(scheme, 'system');
  assert.equal(readInitialCardStyle(scheme, seededStorage, true), 'dark-liquid-glass');
  assert.equal(readInitialCardStyle(scheme, seededStorage, false), 'liquid-glass');

  const glass = readStoredGlassCustomizations(seededStorage);
  assert.deepEqual(glass['dark-liquid-glass'], { cardOpacity: 100, blurIntensity: 0 });

  const radii = readStoredThemeCornerRadii(seededStorage);
  assert.equal(radii['flat-soft-ui'], 28);
  assert.equal(radii['liquid-glass'], undefined);

  assert.equal(
    readStoredCustomColor(CUSTOM_PRIMARY_COLOR_STORAGE_KEY, seededStorage, 'dark-liquid-glass'),
    '#0EA5E9'
  );
  assert.equal(clampCornerRadius('not-a-number'), 14);
  assert.deepEqual(clampGlassSettings({ cardOpacity: 5, blurIntensity: 999 }), {
    cardOpacity: 10,
    blurIntensity: 48,
  });

  // Corrupted JSON resilience
  const corruptStorage = createMemoryStorage({
    [DEFAULT_UI_SEED_KEY]: '1',
    [DEFAULT_OVERLAY_RESET_SEED_KEY]: '1',
    [THEME_STORAGE_KEY]: '{corrupted-v3',
    [GLASS_CUSTOMIZATION_STORAGE_KEY]: '{invalid-json',
    [THEME_CORNER_RADIUS_STORAGE_KEY]: '{invalid-json',
    [CUSTOM_PRIMARY_COLOR_STORAGE_KEY]: 'javascript:alert(1)',
  });
  assert.deepEqual(readStoredGlassCustomizations(corruptStorage), {});
  assert.deepEqual(readStoredThemeCornerRadii(corruptStorage), {});
  assert.equal(readStoredCustomColor(CUSTOM_PRIMARY_COLOR_STORAGE_KEY, corruptStorage), 'default');
  assert.equal(readStoredCardEffect('liquid-glass', corruptStorage), 'shine');
});

test('Per-theme customization persistence isolates each theme and supports single & confirmed-all resets', () => {
  const storage = createMemoryStorage();

  // Customize liquid-glass
  patchThemeCustomizationForId(
    'liquid-glass',
    {
      customSurfaceColor: '#F1F5F9',
      customPrimaryColor: '#2563EB',
      cornerRadius: 20,
      cardOpacity: 60,
      blurIntensity: 28,
      cardEffect: 'glow',
      wallpaper: { id: 'wp-custom-1', name: 'Custom 1', type: 'css', value: '#111' },
    },
    storage
  );

  // Customize walnut-wood independently (walnut-wood default cardEffect is 'inset', so use 'tilt')
  patchThemeCustomizationForId(
    'walnut-wood',
    {
      customSurfaceColor: '#3B281E',
      cornerRadius: 12,
      cardEffect: 'tilt',
    },
    storage
  );

  // Verify isolation: neither theme overwrote the other
  const lg = getThemeCustomizationForId('liquid-glass', storage);
  const ww = getThemeCustomizationForId('walnut-wood', storage);
  const mf = getThemeCustomizationForId('mica-fluent', storage);

  assert.equal(lg.customSurfaceColor, '#F1F5F9');
  assert.equal(lg.customPrimaryColor, '#2563EB');
  assert.equal(lg.cornerRadius, 20);
  assert.equal(lg.cardOpacity, 60);
  assert.equal(lg.blurIntensity, 28);
  assert.equal(lg.cardEffect, 'glow');
  assert.ok(lg.wallpaper);

  assert.equal(ww.customSurfaceColor, '#3B281E');
  assert.equal(ww.cornerRadius, 12);
  assert.equal(ww.cardEffect, 'tilt');
  assert.equal(ww.customPrimaryColor, undefined);

  assert.deepEqual(mf, {});

  // Reset ONLY liquid-glass -> walnut-wood must remain intact
  resetThemeCustomizationForId('liquid-glass', storage);
  assert.deepEqual(getThemeCustomizationForId('liquid-glass', storage), {});
  assert.equal(getThemeCustomizationForId('walnut-wood', storage).customSurfaceColor, '#3B281E');

  // Unconfirmed resetAll MUST do nothing
  resetAllThemeCustomizationsInStorage(false, storage);
  assert.equal(getThemeCustomizationForId('walnut-wood', storage).customSurfaceColor, '#3B281E');

  // Confirmed resetAll clears all theme customizations
  resetAllThemeCustomizationsInStorage(true, storage);
  assert.deepEqual(getThemeCustomizationForId('walnut-wood', storage), {});
});

test('All 15 active themes switch cleanly with canonical DOM attributes, capability blur guard, and zero CSS token leakage', () => {
  const mockRoot = createMockDomElement();
  const mockBody = createMockDomElement();

  // Switch sequentially through all 15 active themes
  for (const mode of ACTIVE_THEME_MODES) {
    const resolved = resolveThemeConfig({ themeId: mode });
    applyResolvedThemeToDom(resolved, {
      colorSchemeMode: resolved.isDark ? 'dark' : 'light',
      cardEffect: resolved.cardSpec.defaultCardEffect,
      targets: { root: mockRoot, body: mockBody },
    });

    assert.equal(mockRoot.attrs['data-theme-id'], mode);
    assert.equal(mockRoot.attrs['data-theme-appearance'], resolved.mechanism);
    assert.equal(mockRoot.attrs['data-card-style'], mode);
    assert.equal(mockRoot.attrs['data-theme-mode'], resolved.isDark ? 'dark' : 'light');
    assert.equal(mockRoot.attrs['data-surface-kind'], resolved.effect.surfaceKind);
    assert.equal(mockRoot.classes.has('dark'), resolved.isDark);
    assert.equal(mockBody.attrs['data-theme-id'], mode);
    assert.equal(mockBody.attrs['data-theme-appearance'], resolved.mechanism);

    // Capability blur guard: attempt to set custom blur on every theme
    applyGlassCssVariables(
      mode,
      { cardOpacity: 75, blurIntensity: 32 },
      { root: mockRoot, body: mockBody }
    );
    if (resolved.capabilities.blur) {
      assert.equal(mockRoot.attrs['data-custom-blur'], 'true');
      assert.equal(mockRoot.props['--glass-blur'], '32px');
    } else {
      assert.equal(mockRoot.attrs['data-custom-blur'], undefined, `Non-blur theme ${mode} leaked data-custom-blur`);
      assert.equal(mockRoot.props['--glass-blur'], undefined, `Non-blur theme ${mode} leaked --glass-blur`);
      assert.equal(mockRoot.props['--bg-blur'], undefined, `Non-blur theme ${mode} leaked --bg-blur`);
    }
  }

  // Wallpaper DOM adapter test: switching image -> none clears previous body background styles
  applyWallpaperToDom(
    {
      fallbackGradient: 'linear-gradient(#000, #111)',
      overlayBg: 'rgba(0,0,0,0.1)',
      hasWallpaper: true,
      mode: 'image',
      imageUrl: 'https://example.com/bg.webp',
    },
    { root: mockRoot, body: mockBody }
  );
  assert.equal(mockRoot.attrs['data-has-wallpaper'], 'true');
  assert.equal(mockRoot.props['--theme-bg-image'], "url('https://example.com/bg.webp')");
  assert.equal(mockBody.style.backgroundSize, 'cover');

  applyWallpaperToDom(
    {
      fallbackGradient: 'linear-gradient(#fff, #eee)',
      overlayBg: 'rgba(255,255,255,0.1)',
      hasWallpaper: false,
      mode: 'none',
    },
    { root: mockRoot, body: mockBody }
  );
  assert.equal(mockRoot.attrs['data-has-wallpaper'], 'false');
  assert.equal(mockRoot.props['--theme-bg-image'], 'none');
  assert.equal(mockBody.style.backgroundImage, '');
  assert.equal(mockBody.style.backgroundSize, '');
});

test('Locked shell corner policy remains enforced for all active and legacy modes & runtime DOM applier', () => {
  assert.equal(ALL_THEME_STYLE_MODES.length, 30);
  for (const mode of ALL_THEME_STYLE_MODES) {
    assert.equal(getThemeLockedShellCornerPolicy(mode), LOCKED_SHELL_CORNER_POLICY);
  }
  for (const mode of ACTIVE_THEME_MODES) {
    assert.equal(getThemeLockedShellCornerPolicy(mode), LOCKED_SHELL_CORNER_POLICY);
  }

  const mockRoot = createMockDomElement();
  const mockBody = createMockDomElement();
  applyGlobalCornerRadiusCssVariables(18, { root: mockRoot, body: mockBody });
  assert.equal(mockRoot.attrs['data-shell-corners-locked'], 'true');
  assert.equal(mockRoot.props['--radius-header-shape'], '0px 0px 18px 18px');
  assert.equal(mockRoot.props['--radius-footer-shape'], '18px 18px 0px 0px');
  assert.equal(mockRoot.props['--radius-header-tl'], '0px');
  assert.equal(mockRoot.props['--radius-footer-bl'], '0px');
});

test('Extensibility test: Registering "Ocean Navy Glass Light" works end-to-end without editing UI/Context/CSS', () => {
  const sampleId = 'ocean-navy-glass-light';
  const sampleEntry: UnifiedThemeEntry = {
    id: sampleId,
    status: 'active',
    effectId: 'liquid-glass',
    hasDedicatedCss: false,
    fourWordName: { vi: 'Kính Hải Quân Sáng', en: 'Ocean Navy Glass' },
    nativeSurfaceDepth: 'depth',
    defaultGlass: { cardOpacity: 16, blurIntensity: 20 },
    defaultWallpaperId: 'theme-bg-light-deep-ocean',
    runtimeTokens: {
      colors: {
        ...resolveTheme('light-deep-ocean').tokens.colors,
        primary: '#0284C7',
        accent: '#0EA5E9',
        bg: '#EEF6FF',
        heading: '#0A2540',
        text: '#0F2942',
      },
    },
    config: {
      id: sampleId,
      familyId: 'deep-ocean',
      familyLabel: 'Đại Dương Sâu Thẳm',
      familyLabelEn: 'Deep Ocean',
      mechanism: 'light',
      counterpartMode: 'deep-ocean',
      cardClassName: 'card-liquid-glass',
      name: 'Ocean Navy Glass Light',
      label: 'Ocean Navy Glass Light',
      shortBadge: 'Ocean Navy Glass',
      tagLabel: 'Kính Hải Quân · Phiên bản sáng',
      modeLabel: 'Ocean Navy Glass Light',
      isDark: false,
      icon: 'compass',
      color: '#0284C7',
      desc: 'Giao diện mẫu kiểm thử mở rộng kiến trúc: kính lỏng xanh hải quân sáng.',
      cardSampleStyle: {
        background: 'linear-gradient(145deg, rgba(240, 249, 255, 0.84) 0%, rgba(224, 242, 254, 0.72) 100%)',
        backdropFilter: 'blur(20px) saturate(165%)',
        borderRadius: '14px',
        border: '1px solid rgba(14, 165, 233, 0.35)',
        color: '#0A2540',
      },
      miniPreviewWrapStyle: {
        background: 'rgba(240, 249, 255, 0.78)',
        borderColor: 'rgba(14, 165, 233, 0.35)',
        borderWidth: '1px',
      },
    },
    background: {
      id: sampleId,
      presetId: 'theme-bg-light-deep-ocean',
      label: 'Nền Kính Hải Quân Sáng',
      themeMode: 'light',
      imagePath: '',
      fallbackGradient: 'linear-gradient(135deg, #EFF8FF 0%, #DBEAFE 52%, #BAE6FD 100%)',
      overlayBg: 'rgba(240, 249, 255, 0.08)',
    },
    cardSpec: {
      surfaceColorHex: '#F0F9FF',
      surfaceColorNameVi: 'Kính hải quân sáng',
      surfaceColorNameEn: 'Ocean Navy Mist',
      primaryColorHex: '#0284C7',
      primaryColorNameVi: 'Xanh Hải Quân Sáng',
      primaryColorNameEn: 'Ocean Navy Cyan',
      defaultCardEffect: 'shine',
      cardEffectKindVi: 'Nổi kính phản quang',
      cardEffectKindEn: 'Optical Glass Sheen',
      cardEffectDescVi: 'Hiệu ứng kính quang học kế thừa từ effectId liquid-glass',
      cardEffectDescEn: 'Optical glass sheen inherited from liquid-glass effect',
    },
    visualMeta: {
      radius: '14px',
      activeRingColor: '#0284C7',
      activeBorderClass: 'border-[#0284C7]',
      idleBorderClass: 'border-sky-200/80 hover:border-sky-400/70',
      activeBadgeClass: 'bg-sky-50 text-[#0284C7] border-sky-200',
      iconColor: '#0284C7',
      titleTextClass: 'text-[#0A2540]',
      bodyTextClass: 'text-[#334155]',
      accentTextClass: 'text-[#0284C7]',
      previewBorderClass: 'border-sky-200/80',
      dividerClass: 'border-sky-200/60',
      ctaIdleClass: 'bg-white/80 text-[#0284C7] border border-sky-200',
      ctaActiveClass: 'bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] text-white',
      toggleTrackDarkClass: 'bg-[#0A2540] border-sky-400/40',
      toggleTrackLightClass: 'bg-[#F0F9FF] border-sky-200',
      toggleThumbDarkClass: 'bg-sky-400 text-[#0A2540]',
      toggleThumbLightClass: 'bg-[#0284C7] text-white',
      demoVideoUrl: 'https://cdn.dribbble.com/userupload/13498087/file/original-b120f6a1a15d71e493f8d4b2d13b0296.mp4',
      gradientBars: [{ label: 'Ocean', width: '90%', gradient: 'linear-gradient(90deg, #0284C7, #38BDF8)' }],
      primaryPalette: [{ name: 'Ocean Navy', hex: '#0284C7' }],
    },
  };

  try {
    registerValidatedThemeEntry(sampleEntry);

    // 1. Registry & Validation reflect new theme immediately
    const validation = validateThemeRegistry();
    assert.equal(validation.valid, true, validation.errors.join('; '));
    assert.equal(validation.activeThemeCount, 26);
    assert.equal(ALL_THEME_STYLE_MODES.length, 31);
    assert.equal(isActiveCardStyle(sampleId), true);
    assert.equal(getThemeStatus(sampleId), 'active');
    assert.ok(UNIFIED_INTERFACE_THEMES.some((t) => t.id === sampleId));
    assert.ok(THEME_VISUAL_META[sampleId]);
    assert.ok(THEME_BACKGROUND_SPECS[sampleId]);

    // 2. Gallery grouping auto-includes sample theme under deep-ocean family
    const deepOceanGroup = CARD_STYLE_GROUPS.find((g) => g.id === 'deep-ocean');
    assert.ok(deepOceanGroup);
    assert.ok(deepOceanGroup.presets.some((p) => p.id === sampleId));

    // 3. Resolver resolves tokens, effectId, counterpart Dark switching, acoustic profile & preview
    const resolved = resolveThemeConfig({ themeId: sampleId });
    assert.equal(resolved.id, sampleId);
    assert.equal(resolved.isDark, false);
    assert.equal(resolved.effectId, 'liquid-glass');
    assert.equal(resolved.hasDedicatedCss, false);
    assert.equal(resolved.runtimeCssVars['--color-primary'], '#0284C7');
    assert.equal(resolveCounterpart(sampleId, true), 'deep-ocean');
    assert.equal(resolveCounterpart(sampleId, false), sampleId);

    const preview = resolveThemePreview(sampleId);
    assert.equal(preview.id, sampleId);
    assert.equal(preview.isMatteNeu, false);
    assert.equal(preview.paletteKind, 'letter-14');

    // 4. Runtime applies attributes & dynamic runtime CSS variables cleanly
    const mockRoot = createMockDomElement();
    const mockBody = createMockDomElement();
    applyResolvedThemeToDom(resolved, {
      colorSchemeMode: 'light',
      cardEffect: 'shine',
      targets: { root: mockRoot, body: mockBody },
    });
    assert.equal(mockRoot.attrs['data-theme-id'], sampleId);
    assert.equal(mockRoot.attrs['data-theme-appearance'], 'light');
    assert.equal(mockRoot.attrs['data-theme'], sampleId);
    assert.equal(mockRoot.attrs['data-card-style'], sampleId);
    assert.equal(mockRoot.attrs['data-theme-mode'], 'light');
    assert.equal(mockRoot.attrs['data-theme-effect'], 'liquid-glass');
    assert.equal(mockRoot.attrs['data-runtime-tokens'], 'true');
    assert.equal(mockRoot.props['--color-primary'], '#0284C7');
    assert.equal(mockRoot.classes.has('dark'), false);

    // 5. Isolation check: switching back to a static theme clears all dynamic runtime CSS vars
    const staticResolved = resolveThemeConfig({ themeId: 'liquid-glass' });
    applyResolvedThemeToDom(staticResolved, {
      colorSchemeMode: 'light',
      targets: { root: mockRoot, body: mockBody },
    });
    assert.equal(mockRoot.attrs['data-theme-id'], 'liquid-glass');
    assert.equal(mockRoot.attrs['data-runtime-tokens'], undefined);
    assert.equal(mockRoot.props['--color-primary'], undefined);
  } finally {
    // Clean up sample theme so production registry stays at the exact 25 curated themes
    const removed = unregisterThemeEntry(sampleId);
    assert.equal(removed, true);
    assert.equal(validateThemeRegistry().activeThemeCount, 25);
    assert.equal(isActiveCardStyle(sampleId), false);
  }
});

test('Stage 2: Theme boot script auto-syncs from registry & migration map and executes cleanly at first paint', () => {
  const payload = buildThemeBootPayload();
  assert.deepEqual(payload.validStyles, [...ACTIVE_THEME_MODES]);
  for (const [legacyId, expectedTarget] of Object.entries(DELETED_THEME_MIGRATION_MAP)) {
    assert.equal(
      payload.aliasMap[legacyId],
      expectedTarget,
      `Boot script aliasMap drifted for ${legacyId}`
    );
  }

  const inlineScript = buildThemeBootInlineScript();
  const sampleHtml = `<html><head>${THEME_BOOT_SCRIPT_MARKER}</head><body></body></html>`;
  const injected = injectThemeBootScriptIntoHtml(sampleHtml);
  assert.ok(injected.includes('<script id="theme-boot-sync">'));
  assert.ok(!injected.includes(THEME_BOOT_SCRIPT_MARKER));

  // Verify the generated script runs cleanly against mocked browser globals (non-destructive, even without seedKey!)
  const store = new Map<string, string>([
    [payload.storageKeys.style, 'glassmorphism'],
    [payload.storageKeys.scheme, 'dark'],
    [payload.storageKeys.themeCornerRadius, JSON.stringify({ 'dark-liquid-glass': 16 })],
    ['hungthai_about_view_mode', 'bento'],
  ]);
  const attrs: Record<string, string> = {};
  const classes = new Set<string>();
  const styleProps: Record<string, string> = {};
  const mockDocument = {
    documentElement: {
      classList: {
        add(token: string) { classes.add(token); },
        remove(token: string) { classes.delete(token); },
      },
      setAttribute(name: string, value: string) { attrs[name] = value; },
      removeAttribute(name: string) { delete attrs[name]; },
      style: {
        colorScheme: '',
        zoom: '',
        setProperty(prop: string, value: string) { styleProps[prop] = value; },
        removeProperty(prop: string) { delete styleProps[prop]; },
      },
    },
  };
  const mockLocalStorage = {
    getItem(key: string) { return store.has(key) ? store.get(key)! : null; },
    setItem(key: string, value: string) { store.set(key, value); },
    removeItem(key: string) { store.delete(key); },
  };
  const mockWindow = {
    matchMedia: () => ({ matches: false }),
  };

  const runner = new Function('window', 'document', 'localStorage', inlineScript);
  runner(mockWindow, mockDocument, mockLocalStorage);

  assert.equal(attrs['data-theme-id'], 'dark-liquid-glass');
  assert.equal(attrs['data-theme-appearance'], 'dark');
  assert.equal(attrs['data-card-style'], 'dark-liquid-glass');
  assert.equal(attrs['data-theme-mode'], 'dark');
  assert.equal(attrs['data-theme-effect'], 'liquid-glass');
  assert.equal(attrs['data-surface-kind'], 'glass');
  assert.equal(attrs['data-shell-corners-locked'], 'true');
  assert.equal(classes.has('dark'), true);
  assert.equal(styleProps['--radius-header-shape'], '0px 0px 16px 16px');
  assert.equal(styleProps['--radius-footer-shape'], '16px 16px 0px 0px');
  assert.equal(store.get(payload.storageKeys.style), 'dark-liquid-glass');
  assert.equal(store.get('hungthai_about_view_mode'), 'bento', 'Boot script must NOT wipe unrelated localStorage keys');

  // Verify v3 storage precedence in boot script
  store.set(
    payload.storageKeys.themeStorage,
    JSON.stringify({
      version: THEME_STORAGE_VERSION,
      activeThemeId: 'mica-fluent',
      colorSchemeMode: 'light',
      customizations: {
        'mica-fluent': { cornerRadius: 22 },
      },
    })
  );
  runner(mockWindow, mockDocument, mockLocalStorage);
  assert.equal(attrs['data-theme-id'], 'mica-fluent');
  assert.equal(attrs['data-theme-appearance'], 'light');
  assert.equal(styleProps['--radius-header-shape'], '0px 0px 22px 22px');
});

test('Stage 1 & 3: Legacy wallpaper tagging and CSS cascade layers are intact with zero !important in runtime-theme.css', () => {
  const rootDir = process.cwd();
  const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  assert.ok(indexHtml.includes(THEME_BOOT_SCRIPT_MARKER));

  const indexCss = fs.readFileSync(path.join(rootDir, 'src/index.css'), 'utf8');
  assert.ok(indexCss.includes('@layer tokens, runtime-theme;'));
  assert.ok(indexCss.includes('@import "./styles/tokens.css" layer(tokens);'));
  assert.ok(indexCss.includes('@import "./styles/runtime-theme.css";'));

  const runtimeCss = fs.readFileSync(path.join(rootDir, 'src/styles/runtime-theme.css'), 'utf8');
  const runtimeCssWithoutComments = runtimeCss.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(runtimeCssWithoutComments.includes('@layer runtime-theme'));
  assert.equal(runtimeCssWithoutComments.includes('!important'), false, 'runtime-theme.css must not use !important');

  const wallpapersSrc = fs.readFileSync(path.join(rootDir, 'src/data/wallpapers.ts'), 'utf8');
  const legacyMatches = wallpapersSrc.match(/legacy:\s*true/g) || [];
  assert.equal(legacyMatches.length, 5, 'Expected exactly 5 legacy theme-bg-* wallpaper entries tagged');
  assert.ok(wallpapersSrc.includes('export function isVisibleInWallpaperGallery'));
});

test('Phase 2 Audit (Section XIV): Theme Validation Report passes 25/25 themes with full tokens, capabilities & WCAG contrast', () => {
  const report = generateThemeValidationReport();
  assert.equal(report.valid, true, report.registryErrors.join('; '));
  assert.equal(report.totalThemes, 25);
  assert.equal(report.passedThemes, 25);
  assert.equal(report.failedThemes, 0);
  assert.equal(report.familyCount, 12);

  for (const item of report.themes) {
    assert.equal(item.status, 'PASS', `Theme ${item.themeId} failed: ${item.errors.join('; ')}`);
    assert.equal(item.tokenCoverage, '10/10');
    assert.equal(item.capabilitiesValid, true);
    assert.equal(item.previewValid, true);
    assert.ok(
      item.textContrastRatio !== null && item.textContrastRatio >= 4.5,
      `Theme ${item.themeId} text contrast too low: ${item.textContrastRatio}`
    );
  }
});

test('Phase 2 Audit (Section XIV): Incomplete or capability-violating new theme registration is rejected cleanly', () => {
  const incompleteEntry = {
    id: 'broken-half-theme',
    status: 'active',
    config: {
      id: 'broken-half-theme',
      familyId: 'unknown-family',
    },
  } as unknown as UnifiedThemeEntry;

  const check = validateThemeEntry(incompleteEntry);
  assert.equal(check.valid, false);
  assert.equal(check.status, 'FAIL');
  assert.ok(check.errors.length >= 4);

  assert.throws(
    () => registerValidatedThemeEntry(incompleteEntry),
    /Rejected incomplete\/invalid theme/
  );
  assert.equal(isActiveCardStyle('broken-half-theme'), false);

  // Also reject a matte/flat theme claiming capabilities.blur = true
  const baseFlat = ACTIVE_THEME_REGISTRY['flat-soft-ui'];
  const invalidBlurFlat: UnifiedThemeEntry = {
    ...baseFlat,
    id: 'invalid-blur-flat',
    capabilities: { blur: true },
    config: { ...baseFlat.config, id: 'invalid-blur-flat' },
  };
  const blurCheck = validateThemeEntry(invalidBlurFlat);
  assert.equal(blurCheck.valid, false);
  assert.equal(blurCheck.capabilitiesValid, false);
});

test('Phase 2 Audit (Section XIII): CSS Isolation Audit across all src/styles/themes/*.css and runtime-theme.css', () => {
  const rootDir = process.cwd();
  const themesDir = path.join(rootDir, 'src/styles/themes');
  const themeCssFiles = fs
    .readdirSync(themesDir)
    .filter((f) => f.endsWith('.css'));

  assert.ok(themeCssFiles.length >= 10, 'Expected theme CSS files in src/styles/themes');

  const legacyDeletedIds = [
    'glassmorphism',
    'frost-ice-neu',
    'iridescent-liquid-glass',
    'dark-iridescent-liquid-glass',
  ];

  for (const file of themeCssFiles) {
    const raw = fs.readFileSync(path.join(themesDir, file), 'utf8');
    const stripped = raw.replace(/\/\*[\s\S]*?\*\//g, '');
    assert.equal(
      /(^|\n)\s*:root\s*[,{]/m.test(stripped),
      false,
      `Theme CSS "${file}" leaks a bare :root selector!`
    );
    assert.equal(
      /(^|\n)\s*body\s*[,{]/m.test(stripped),
      false,
      `Theme CSS "${file}" leaks a bare body selector!`
    );
    for (const legacyId of legacyDeletedIds) {
      assert.equal(
        stripped.includes(`"${legacyId}"`),
        false,
        `Theme CSS "${file}" still references deleted legacy theme ID "${legacyId}"`
      );
    }
  }

  const runtimeCss = fs.readFileSync(path.join(rootDir, 'src/styles/runtime-theme.css'), 'utf8');
  assert.ok(runtimeCss.includes('[data-surface-kind="matte-neu"]'));
  assert.ok(runtimeCss.includes('[data-surface-kind="crafted"]'));
  assert.ok(runtimeCss.includes('[data-surface-kind="flat"]'));
  assert.ok(runtimeCss.includes('.theme-modal-card'));
  assert.ok(runtimeCss.includes('.spring-dropdown-menu'));
});

test('Phase 2 Audit (Section XIII): Zero hardcoded theme ID branches remain in Header, WeatherWidget, and page views', () => {
  const rootDir = process.cwd();
  const filesToAudit = [
    'src/components/layout/Header.tsx',
    'src/components/common/WeatherWidget.tsx',
    'src/components/views/LetterView.tsx',
    'src/components/views/ExperienceView.tsx',
    'src/components/views/ServicesView.tsx',
    'src/components/views/SystemsView.tsx',
  ];

  const forbiddenPattern =
    /cardStyle\s*===\s*['"](?:cowhide-leather|light-cowhide-leather|walnut-wood|light-walnut-wood|deep-ocean|light-deep-ocean|mica-fluent|dark-mica-fluent|flat-soft-ui|dark-flat-soft-ui|color-flat-soft-ui|liquid-glass|dark-liquid-glass|neumorphism-soft-ui|dark-neumorphism-soft-ui)['"]/;

  for (const relPath of filesToAudit) {
    const content = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
    assert.equal(
      forbiddenPattern.test(content),
      false,
      `Component "${relPath}" still contains hardcoded cardStyle === '<theme-id>' comparison`
    );
  }
});

test('Architecture Invariants: ONE THEME DOM ADAPTER & ONE STORAGE STRATEGY', () => {
  const rootDir = process.cwd();

  // 1. ThemeContext must delegate 100% of theme localStorage reads/writes to themePersistence.ts
  const themeContextSrc = fs.readFileSync(path.join(rootDir, 'src/context/ThemeContext.tsx'), 'utf8');
  assert.equal(
    /\blocalStorage\b/.test(themeContextSrc),
    false,
    'ThemeContext.tsx must not access localStorage directly; route through themePersistence.ts'
  );

  // 2. InterfaceView must not read/write theme style keys directly
  const interfaceViewSrc = fs.readFileSync(
    path.join(rootDir, 'src/components/views/InterfaceView.tsx'),
    'utf8'
  );
  assert.equal(
    interfaceViewSrc.includes('VISUAL_THEME_MODE_STORAGE_KEY'),
    false,
    'InterfaceView.tsx must not directly write VISUAL_THEME_MODE_STORAGE_KEY'
  );
  assert.equal(
    interfaceViewSrc.includes('LAST_STANDARD_CARD_STYLE_STORAGE_KEY'),
    false,
    'InterfaceView.tsx must not directly write LAST_STANDARD_CARD_STYLE_STORAGE_KEY'
  );

  // 3. Only themeRuntime.ts & themeBootScript.ts may mutate root theme identity attributes
  const walkTsFiles = (dir: string): string[] => {
    const results: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        results.push(...walkTsFiles(full));
      } else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) {
        results.push(full);
      }
    }
    return results;
  };

  const allowedDomWriters = new Set([
    path.join(rootDir, 'src/config/ui/themeRuntime.ts'),
    path.join(rootDir, 'src/config/ui/themeBootScript.ts'),
  ]);
  const rootThemeMutationPattern =
    /setAttribute\(\s*['"]data-(?:theme-id|theme-appearance|card-style)['"]|classList\.(?:add|remove|toggle)\(\s*['"]dark['"]\s*\)/;

  for (const file of walkTsFiles(path.join(rootDir, 'src'))) {
    if (allowedDomWriters.has(file)) continue;
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(
      rootThemeMutationPattern.test(content),
      false,
      `File "${path.relative(rootDir, file)}" mutates root theme DOM attributes outside ThemeDomAdapter (themeRuntime.ts)`
    );
  }
});

test('4 New Material Theme Families (Porcelain Ceramic, Brushed Metal, Velvet Fabric, Marble Stone) enforce crafted surface rules & Light/Dark counterparts', () => {
  const newMaterialFamilies = [
    {
      familyId: 'porcelain-ceramic',
      effectId: 'porcelain-ceramic',
      lightId: 'porcelain-ceramic-light',
      darkId: 'porcelain-ceramic-dark',
      cssFile: 'src/styles/themes/porcelain-ceramic.css',
    },
    {
      familyId: 'brushed-metal',
      effectId: 'brushed-metal',
      lightId: 'brushed-metal-light',
      darkId: 'brushed-metal-dark',
      cssFile: 'src/styles/themes/brushed-metal.css',
    },
    {
      familyId: 'velvet-fabric',
      effectId: 'velvet-fabric',
      lightId: 'velvet-fabric-light',
      darkId: 'velvet-fabric-dark',
      cssFile: 'src/styles/themes/velvet-fabric.css',
    },
    {
      familyId: 'marble-stone',
      effectId: 'marble-stone',
      lightId: 'marble-stone-light',
      darkId: 'marble-stone-dark',
      cssFile: 'src/styles/themes/marble-stone.css',
    },
  ] as const;

  const rootDir = process.cwd();

  for (const spec of newMaterialFamilies) {
    const group = CARD_STYLE_GROUPS.find((g) => g.id === spec.familyId);
    assert.ok(group, `Missing family group ${spec.familyId}`);
    assert.equal(group.presets.length, 2);

    for (const presetId of [spec.lightId, spec.darkId] as const) {
      assert.equal(isActiveCardStyle(presetId), true);
      const resolved = resolveThemeConfig({ themeId: presetId });
      assert.equal(resolved.familyId, spec.familyId);
      assert.equal(resolved.effectId, spec.effectId);
      assert.equal(resolved.effect.surfaceKind, 'crafted');
      assert.equal(resolved.capabilities.blur, false, `${presetId} must not enable blur`);
      assert.equal(resolved.capabilities.glass, false, `${presetId} must not enable glass`);
      assert.equal(resolved.capabilities.shadow, true);
      assert.equal(resolved.capabilities.texture, true);
      assert.deepEqual(resolved.entry.defaultGlass, { cardOpacity: 100, blurIntensity: 0 });
    }

    assert.equal(resolveCounterpart(spec.lightId, true), spec.darkId);
    assert.equal(resolveCounterpart(spec.darkId, false), spec.lightId);
    assert.equal(resolveCounterpart(spec.lightId), spec.darkId);
    assert.equal(resolveCounterpart(spec.darkId), spec.lightId);

    const cssContent = fs.readFileSync(path.join(rootDir, spec.cssFile), 'utf8');
    assert.ok(cssContent.includes(`data-card-style="${spec.lightId}"`));
    assert.ok(cssContent.includes(`data-card-style="${spec.darkId}"`));
    assert.ok(cssContent.includes('--shell-surface-shadow:'));
    assert.ok(cssContent.includes('--material-texture:'));
  }
});

test('Soft Elevated Glass family (Light & Dark) copies Flat Soft palette with Glass Layer Card capabilities', () => {
  const rootDir = process.cwd();
  const group = CARD_STYLE_GROUPS.find((g) => g.id === 'soft-elevated-ui');
  assert.ok(group, 'Missing soft-elevated-ui family group');
  assert.equal(group.presets.length, 2);

  for (const presetId of ['soft-elevated-ui', 'dark-soft-elevated-ui'] as const) {
    assert.equal(isActiveCardStyle(presetId), true);
    const resolved = resolveThemeConfig({ themeId: presetId });
    assert.equal(resolved.familyId, 'soft-elevated-ui');
    assert.equal(resolved.effectId, 'soft-elevated-ui');
    assert.equal(resolved.effect.surfaceKind, 'glass');
    assert.equal(resolved.entry.nativeSurfaceDepth, 'depth');
    assert.equal(resolved.capabilities.glass, true);
    assert.equal(resolved.capabilities.blur, true);
    assert.equal(resolved.capabilities.shadow, true);
  }

  assert.equal(resolveCounterpart('soft-elevated-ui', true), 'dark-soft-elevated-ui');
  assert.equal(resolveCounterpart('dark-soft-elevated-ui', false), 'soft-elevated-ui');

  const flatLight = resolveTheme('flat-soft-ui').colorPalette;
  const elevatedLight = resolveTheme('soft-elevated-ui').colorPalette;
  assert.equal(elevatedLight.brand.primary, flatLight.brand.primary);
  assert.equal(elevatedLight.background.pageBg, flatLight.background.pageBg);

  const cssContent = fs.readFileSync(path.join(rootDir, 'src/styles/themes/soft-elevated-ui.css'), 'utf8');
  assert.ok(cssContent.includes('data-card-style="soft-elevated-ui"'));
  assert.ok(cssContent.includes('data-card-style="dark-soft-elevated-ui"'));
  assert.ok(cssContent.includes('backdrop-filter:'));
});

test('Shell Visual Parity & Component Coverage Contract across all 25 active themes', () => {
  const rootDir = process.cwd();

  // 1. Verify runtime token builder emits unified shell parity and component coverage tokens
  for (const mode of ACTIVE_THEME_MODES) {
    const resolved = resolveThemeConfig({
      themeId: mode,
      runtimeTokenOverrides: {
        colors: resolveTheme(mode).tokens.colors,
      },
    });
    const vars = resolved.runtimeCssVars;
    assert.ok(vars['--shell-surface-bg'], `${mode} missing --shell-surface-bg`);
    assert.ok(vars['--shell-surface-border'], `${mode} missing --shell-surface-border`);
    assert.ok(vars['--shell-surface-shadow'], `${mode} missing --shell-surface-shadow`);
    assert.equal(vars['--shadow-header'], vars['--shell-surface-shadow'], `${mode} header shadow mismatch`);
    assert.equal(vars['--shadow-main-card'], vars['--shell-surface-shadow'], `${mode} main card shadow mismatch`);
    assert.equal(vars['--shadow-footer'], vars['--shell-surface-shadow'], `${mode} footer shadow mismatch`);
    assert.ok(vars['--bg-input'], `${mode} missing --bg-input`);
    assert.ok(vars['--border-input'], `${mode} missing --border-input`);
    assert.ok(vars['--bg-popup'], `${mode} missing --bg-popup`);
    assert.ok(vars['--border-popup'], `${mode} missing --border-popup`);
    assert.ok(vars['--bg-modal'], `${mode} missing --bg-modal`);
    assert.ok(vars['--material-base'], `${mode} missing --material-base`);
    assert.ok(vars['--material-texture'], `${mode} missing --material-texture`);
  }

  // 2. Verify Header, Footer, BentoCard Level 1, and layout/layers/runtime CSS enforce data-shell-surface & single shell shadow
  const headerSrc = fs.readFileSync(path.join(rootDir, 'src/components/layout/Header.tsx'), 'utf8');
  const footerSrc = fs.readFileSync(path.join(rootDir, 'src/components/layout/Footer.tsx'), 'utf8');
  const bentoCardSrc = fs.readFileSync(path.join(rootDir, 'src/components/ui/BentoCard.tsx'), 'utf8');
  const layersCss = fs.readFileSync(path.join(rootDir, 'src/styles/layers.css'), 'utf8');
  const layoutCss = fs.readFileSync(path.join(rootDir, 'src/styles/layout.css'), 'utf8');
  const runtimeCss = fs.readFileSync(path.join(rootDir, 'src/styles/runtime-theme.css'), 'utf8');

  assert.ok(headerSrc.includes('data-shell-surface="header"'));
  assert.ok(footerSrc.includes('data-shell-surface="footer"'));
  assert.ok(bentoCardSrc.includes("data-shell-surface={meta.level === 1 ? 'main' : undefined}"));
  assert.ok(layersCss.includes('#global-content-viewport'));
  assert.ok(layersCss.includes('box-shadow: none !important;'));
  assert.ok(layoutCss.includes('box-shadow: none !important;'));
  assert.ok(layersCss.includes('[data-shell-surface="header"]'));
  assert.ok(layersCss.includes('[data-shell-surface="footer"]'));
  assert.ok(layersCss.includes('[data-shell-surface="main"]'));
  assert.ok(runtimeCss.includes('[data-shell-surface="header"]'));
  assert.ok(runtimeCss.includes('[data-shell-surface="footer"]'));
  assert.ok(runtimeCss.includes('[data-shell-surface="main"]'));
});

test('Dedicated Component Presets (buttons, weatherCard, circleStage) & External Pin Button Contract across all 25 active themes', () => {
  const rootDir = process.cwd();

  // 1. Every active theme resolves dedicated buttons, weatherCard (with 3D SVG iconPalette), and circleStage presets
  for (const mode of ACTIVE_THEME_MODES) {
    const resolved = resolveTheme(mode);
    const { buttons, weatherCard, circleStage } = resolved.componentPresets;

    // Buttons preset
    assert.ok(buttons.primaryBg, `${mode} missing buttons.primaryBg`);
    assert.ok(buttons.primaryText, `${mode} missing buttons.primaryText`);
    assert.ok(buttons.secondaryBg, `${mode} missing buttons.secondaryBg`);
    assert.ok(buttons.secondaryText, `${mode} missing buttons.secondaryText`);
    assert.ok(buttons.pillBg, `${mode} missing buttons.pillBg`);
    assert.ok(buttons.iconBtnBg, `${mode} missing buttons.iconBtnBg`);

    // Weather Card & 3D SVG Icon Palette preset
    assert.ok(weatherCard.cardBg, `${mode} missing weatherCard.cardBg`);
    assert.ok(weatherCard.cardBorder, `${mode} missing weatherCard.cardBorder`);
    assert.ok(weatherCard.timeColor, `${mode} missing weatherCard.timeColor`);
    assert.ok(weatherCard.tempColor, `${mode} missing weatherCard.tempColor`);
    assert.equal(weatherCard.iconPalette.sunCoreStops.length, 4, `${mode} sunCoreStops length`);
    assert.equal(weatherCard.iconPalette.cloudWarmStops.length, 3, `${mode} cloudWarmStops length`);
    assert.equal(weatherCard.iconPalette.rainDrops.length, 3, `${mode} rainDrops length`);

    // Circle Stage Objects preset
    assert.ok(circleStage.floatingCardBg, `${mode} missing circleStage.floatingCardBg`);
    assert.ok(circleStage.floatingCardBorder, `${mode} missing circleStage.floatingCardBorder`);
    assert.ok(circleStage.circleRingBorder, `${mode} missing circleStage.circleRingBorder`);
    assert.ok(circleStage.videoCapsuleBg, `${mode} missing circleStage.videoCapsuleBg`);
    assert.ok(circleStage.badgeBg, `${mode} missing circleStage.badgeBg`);
    assert.ok(circleStage.socialIconVariants.emailBg, `${mode} missing socialIconVariants.emailBg`);
    assert.ok(circleStage.socialIconVariants.phoneBg, `${mode} missing socialIconVariants.phoneBg`);
    assert.ok(circleStage.socialIconVariants.linkedinBg, `${mode} missing socialIconVariants.linkedinBg`);
    assert.ok(circleStage.socialIconVariants.websiteBg, `${mode} missing socialIconVariants.websiteBg`);
    assert.ok(circleStage.socialIconVariants.pdfBg, `${mode} missing socialIconVariants.pdfBg`);

    // Non-glass themes must enforce 0px blur on circleStage floating cards
    if (!resolved.capabilities.blur) {
      assert.equal(
        circleStage.floatingCardBlur,
        '0px',
        `Non-blur theme ${mode} must set circleStage.floatingCardBlur="0px"`
      );
    }
  }

  // 2. Verify HomeView.tsx has zero hardcoded theme ID branches and uses componentPresets
  const homeViewSrc = fs.readFileSync(path.join(rootDir, 'src/components/views/HomeView.tsx'), 'utf8');
  assert.ok(homeViewSrc.includes('resolvedHomeTheme.componentPresets'));
  assert.equal(homeViewSrc.includes('isLeatherTheme'), false);
  assert.equal(homeViewSrc.includes('isOceanTheme'), false);

  // 3. Verify Header pin button wrapper is placed outside <header id="app-header"> on the right
  const headerSrc = fs.readFileSync(path.join(rootDir, 'src/components/layout/Header.tsx'), 'utf8');
  assert.ok(
    headerSrc.includes('data-element-parent="app-header-wrapper"'),
    'Pin button wrapper must declare data-element-parent="app-header-wrapper" outside #app-header'
  );
  assert.ok(
    /\{headerElement\}\s*\{pinButtonElement\}/.test(headerSrc),
    'Pin button element must render as an external sibling after headerElement inside #app-header-wrapper'
  );

  // 4. Verify developer registration checklist note is present in theme.types.ts and themeRegistry.ts
  const themeTypesSrc = fs.readFileSync(path.join(rootDir, 'src/config/ui/theme.types.ts'), 'utf8');
  const themeRegistrySrc = fs.readFileSync(path.join(rootDir, 'src/config/ui/themeRegistry.ts'), 'utf8');
  assert.ok(themeTypesSrc.includes('GHI CHÚ GHI NHỚ KHI THÊM GIAO DIỆN MỚI'));
  assert.ok(themeRegistrySrc.includes('GHI CHÚ GHI NHỚ KHI THÊM GIAO DIỆN MỚI'));
});

test('Dynamic Website Color System & 48 Theme Palette Tokens normalize all 25 themes and Section 4 material palettes', () => {
  assert.equal(REQUIRED_THEME_COLOR_CSS_VARS.length, 48);

  // 1. Every active theme emits all 48 standardized --theme-* color tokens and 5 Theme Gallery swatches
  for (const mode of ACTIVE_THEME_MODES) {
    const resolved = resolveTheme(mode);
    assert.ok(resolved.colorPalette, `${mode} missing colorPalette`);
    assert.ok(resolved.themeCssVars, `${mode} missing themeCssVars`);

    for (const cssVar of REQUIRED_THEME_COLOR_CSS_VARS) {
      const value = resolved.themeCssVars[cssVar];
      assert.ok(
        typeof value === 'string' && value.trim().length > 0,
        `Theme ${mode} missing required CSS variable ${cssVar}`
      );
    }

    const preview = resolveThemePreview(mode);
    assert.ok(preview.colorPalette, `${mode} preview missing colorPalette`);
    assert.equal(preview.swatches.length, 5, `${mode} preview must have 5 Color Identity swatches`);
    assert.deepEqual(
      preview.swatches.map((s) => s.key),
      ['background', 'surface', 'primary', 'secondary', 'accent']
    );
    assert.equal(preview.swatches[0].color, resolved.colorPalette.background.pageBg);
    assert.equal(preview.swatches[2].color, resolved.colorPalette.brand.primary);
    assert.equal(preview.swatches[3].color, resolved.colorPalette.brand.secondary);
    assert.equal(preview.swatches[4].color, resolved.colorPalette.brand.accent);
  }

  // 2. Verify Section 4 characteristic Color Identities for Porcelain Ceramic (Qinghua), Brushed Metal, Velvet Fabric, Marble Stone
  const porcelainLight = resolveTheme('porcelain-ceramic-light').colorPalette;
  const porcelainDark = resolveTheme('porcelain-ceramic-dark').colorPalette;
  assert.equal(porcelainLight.background.pageBg, '#F4F8FF'); // Porcelain Sky Ivory
  assert.equal(porcelainLight.surface.surface, '#FFFFFF'); // Pure Qinghua Porcelain
  assert.equal(porcelainLight.brand.primary, '#1D4ED8'); // Imperial Cobalt Blue
  assert.equal(porcelainLight.brand.secondary, '#1E3A8A'); // Deep Kiln Navy Cobalt
  assert.equal(porcelainLight.brand.accent, '#C59B4E'); // Kiln Gold Trim
  assert.equal(porcelainDark.background.pageBg, '#071022'); // Deep Kiln Indigo
  assert.equal(porcelainDark.surface.surface, '#0F1D38'); // Night Porcelain Navy
  assert.equal(porcelainDark.brand.primary, '#60A5FA'); // Luminous Azure Cobalt
  assert.equal(porcelainDark.brand.secondary, '#3B82F6'); // Sapphire Glaze
  assert.equal(porcelainDark.brand.accent, '#E2B86B'); // Imperial Gold Rim

  const metalLight = resolveTheme('brushed-metal-light').colorPalette;
  const metalDark = resolveTheme('brushed-metal-dark').colorPalette;
  assert.equal(metalLight.background.pageBg, '#ECEFF3'); // Platinum
  assert.equal(metalLight.surface.surface, '#F5F7FA'); // Brushed Silver
  assert.equal(metalLight.brand.primary, '#3B526B'); // Titanium
  assert.equal(metalLight.brand.secondary, '#5C6B7D'); // Cool Graphite
  assert.equal(metalLight.brand.accent, '#B89E78'); // Champagne Silver
  assert.equal(metalDark.background.pageBg, '#12151A'); // Black Chrome
  assert.equal(metalDark.surface.surface, '#1C2129'); // Gunmetal
  assert.equal(metalDark.brand.primary, '#93B4D8'); // Metallic Silver Accent
  assert.equal(metalDark.brand.secondary, '#6884A3'); // Dark Titanium
  assert.equal(metalDark.brand.accent, '#C5CED9'); // Deep Graphite

  const velvetLight = resolveTheme('velvet-fabric-light').colorPalette;
  const velvetDark = resolveTheme('velvet-fabric-dark').colorPalette;
  assert.equal(velvetLight.background.pageBg, '#F9F2EE'); // Champagne Cream
  assert.equal(velvetLight.background.pageBgSecondary, '#F2E4DE'); // Rose Beige
  assert.equal(velvetLight.brand.primary, '#9E3B68'); // Dusty Pink
  assert.equal(velvetLight.brand.secondary, '#7D5BA6'); // Soft Lavender
  assert.equal(velvetLight.brand.accent, '#A67C62'); // Warm Taupe
  assert.equal(velvetDark.background.pageBg, '#160F19'); // Deep Plum
  assert.equal(velvetDark.background.pageBgSecondary, '#1B162A'); // Midnight Blue
  assert.equal(velvetDark.surface.surface, '#241320'); // Burgundy
  assert.equal(velvetDark.brand.primary, '#E68AAE'); // Velvet Rose
  assert.equal(velvetDark.brand.secondary, '#9D72E8'); // Royal Purple
  assert.equal(velvetDark.brand.accent, '#38B28B'); // Emerald

  const marbleLight = resolveTheme('marble-stone-light').colorPalette;
  const marbleDark = resolveTheme('marble-stone-dark').colorPalette;
  assert.equal(marbleLight.background.pageBg, '#F6F4EF'); // Ivory Marble
  assert.equal(marbleLight.surface.surface, '#FAF9F6'); // Carrara White
  assert.equal(marbleLight.brand.primary, '#9A6B2F'); // Muted Gold
  assert.equal(marbleLight.brand.secondary, '#6E6A63'); // Marble Gray
  assert.equal(marbleLight.brand.accent, '#C5A880'); // Calacatta Beige
  assert.equal(marbleDark.background.pageBg, '#111317'); // Nero Marquina
  assert.equal(marbleDark.background.pageBgSecondary, '#171A20'); // Deep Charcoal
  assert.equal(marbleDark.surface.surface, '#1B1E24'); // Black Marble
  assert.equal(marbleDark.surface.surfaceSecondary, '#20242C'); // Graphite
  assert.equal(marbleDark.brand.primary, '#D6AE66'); // Imperial Gold
  assert.equal(marbleDark.brand.secondary, '#9EA8B6'); // Silver Vein

  // 3. Switching across opposite themes updates all 48 --theme-* CSS variables on root.style with zero residual leakage
  const mockRoot = createMockDomElement();
  const mockBody = createMockDomElement();
  const switchingSequence = [
    'deep-ocean',
    'porcelain-ceramic-light',
    'brushed-metal-dark',
    'velvet-fabric-light',
    'marble-stone-dark',
    'cowhide-leather',
    'walnut-wood',
    'liquid-glass',
  ] as const;

  let previousPrimary = '';
  let previousPageBg = '';

  for (const themeId of switchingSequence) {
    const resolved = applyThemeByIdToDom(themeId, {
      targets: { root: mockRoot, body: mockBody },
    });
    assert.equal(resolved.id, themeId);

    for (const cssVar of REQUIRED_THEME_COLOR_CSS_VARS) {
      assert.equal(
        mockRoot.props[cssVar],
        resolved.themeCssVars[cssVar],
        `DOM --theme-* mismatch for ${cssVar} after switching to ${themeId}`
      );
    }

    assert.notEqual(
      mockRoot.props['--theme-primary'],
      previousPrimary,
      `Theme ${themeId} did not update --theme-primary from previous theme`
    );
    assert.notEqual(
      mockRoot.props['--theme-page-bg'],
      previousPageBg,
      `Theme ${themeId} did not update --theme-page-bg from previous theme`
    );
    previousPrimary = mockRoot.props['--theme-primary'];
    previousPageBg = mockRoot.props['--theme-page-bg'];
  }
});
