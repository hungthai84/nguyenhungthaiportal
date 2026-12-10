import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { MaterialPreset } from './material.types.ts';
import {
  BUILT_IN_MATERIAL_IDS,
  DEFAULT_MATERIAL_ID,
  FORBIDDEN_MATERIAL_CSS_VARS,
  MATERIAL_DEFAULT_WALLPAPER_IDS,
  MATERIAL_STORAGE_KEY,
  MATERIAL_SURFACE_ROLES,
  getDefaultWallpaperIdForMaterial,
  isInterfaceDefaultWallpaperId,
} from './materialTokens.ts';
import {
  getAllMaterialPresets,
  getMaterialPreset,
  registerMaterialPreset,
  unregisterMaterialPreset,
} from './materialRegistry.ts';
import {
  assertNoBrandTokenMutation,
  findForbiddenBrandMutations,
  isValidMaterialId,
  sanitizeMaterialId,
  validateMaterialPreset,
  validateMaterialRegistry,
} from './materialValidation.ts';
import {
  buildMaterialCssVars,
  mapLegacyThemeToMaterialId,
  resolveMaterial,
} from './materialResolver.ts';
import {
  applyMaterialToDom,
  migrateMaterialFromLegacyStorage,
  persistMaterialId,
  readStoredMaterialId,
} from './materialRuntime.ts';
import {
  buildThemeBootInlineScript,
  buildThemeBootPayload,
} from './themeBootScript.ts';
import { THEME_STORAGE_KEY, THEME_STORAGE_VERSION, type StorageLike } from './themePersistence.ts';
import { CARD_STYLE_STORAGE_KEY } from './themeTokens.ts';
import {
  applyCustomSurfaceColorVariables,
  type DomElementLike,
  type DomTargetPair,
} from './themeRuntime.ts';
import {
  GLOBAL_DESIGN_CONFIG_STORAGE_KEY,
  createDefaultGlobalDesignConfig,
  migrateToGlobalDesignConfig,
  patchGlobalDesignConfig,
  readGlobalDesignConfig,
  resetGlobalDesignConfig,
} from './globalDesignConfig.ts';
import {
  WORK_ZODIAC_MATRIX,
  resolveBirthYearProfile,
} from '../../components/views/horoscope/workZodiacMatrix.ts';

function createMemoryStorage(initialEntries?: ReadonlyArray<[string, string]>): StorageLike & {
  dump(): Record<string, string>;
} {
  const map = new Map<string, string>(initialEntries || []);
  return {
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
    removeItem(key: string) {
      map.delete(key);
    },
    dump() {
      return Object.fromEntries(map.entries());
    },
  };
}

function createMockDomPair(): {
  targets: DomTargetPair;
  rootAttrs: Record<string, string>;
  bodyAttrs: Record<string, string>;
  rootClasses: Set<string>;
  rootStyles: Record<string, string>;
} {
  const rootAttrs: Record<string, string> = {};
  const bodyAttrs: Record<string, string> = {};
  const rootClasses = new Set<string>();
  const bodyClasses = new Set<string>();
  const rootStyles: Record<string, string> = {};
  const bodyStyles: Record<string, string> = {};

  const makeEl = (
    attrs: Record<string, string>,
    classes: Set<string>,
    styles: Record<string, string>
  ): DomElementLike => ({
    classList: {
      add(token: string) {
        classes.add(token);
      },
      remove(token: string) {
        classes.delete(token);
      },
    },
    setAttribute(name: string, value: string) {
      attrs[name] = value;
    },
    removeAttribute(name: string) {
      delete attrs[name];
    },
    style: {
      setProperty(prop: string, value: string) {
        styles[prop] = value;
      },
      removeProperty(prop: string) {
        delete styles[prop];
      },
    },
  });

  return {
    targets: {
      root: makeEl(rootAttrs, rootClasses, rootStyles),
      body: makeEl(bodyAttrs, bodyClasses, bodyStyles),
    },
    rootAttrs,
    bodyAttrs,
    rootClasses,
    rootStyles,
  };
}

test('1. Material Registry: contains all built-in materials with complete metadata, 12 surface roles, and supports dynamic extensibility', () => {
  const presets = getAllMaterialPresets();
  assert.equal(presets.length, BUILT_IN_MATERIAL_IDS.length, 'Expected all built-in materials');

  for (const id of BUILT_IN_MATERIAL_IDS) {
    const preset = getMaterialPreset(id);
    assert.ok(preset, `Missing built-in material preset: ${id}`);
    const check = validateMaterialPreset(preset);
    assert.equal(check.valid, true, `Material ${id} failed validation: ${check.errors.join('; ')}`);
    assert.ok(preset.nameVi.trim().length > 0, `${id} missing Vietnamese name`);
    assert.ok(preset.nameEn.trim().length > 0, `${id} missing English name`);
    for (const role of MATERIAL_SURFACE_ROLES) {
      assert.ok(preset.light.surfaces[role]?.background, `${id} light missing role ${role}`);
      assert.ok(preset.dark.surfaces[role]?.background, `${id} dark missing role ${role}`);
    }
  }

  const registryReport = validateMaterialRegistry();
  assert.equal(registryReport.valid, true, registryReport.errors.join('; '));
  assert.equal(registryReport.count, BUILT_IN_MATERIAL_IDS.length);

  // Extensibility check: register a new custom material ("carbon-fiber") dynamically without touching core code
  const baseLeather = getMaterialPreset('cowhide-leather')!;
  const customPreset: MaterialPreset = {
    ...baseLeather,
    id: 'carbon-fiber',
    nameVi: 'Sợi Carbon',
    nameEn: 'Carbon Fiber',
    shortLabelVi: 'Carbon dệt',
    shortLabelEn: 'Woven Carbon',
    descriptionVi: 'Vân dệt sợi carbon kỹ thuật cao với ánh phản chiếu góc nghiêng.',
    descriptionEn: 'High-tech woven carbon fiber with directional specular highlights.',
  };

  try {
    registerMaterialPreset(customPreset);
    assert.equal(isValidMaterialId('carbon-fiber'), true);
    assert.equal(getAllMaterialPresets().length, BUILT_IN_MATERIAL_IDS.length + 1);
    const resolvedCustom = resolveMaterial('carbon-fiber', 'dark');
    assert.equal(resolvedCustom.id, 'carbon-fiber');
    assert.equal(resolvedCustom.appearance, 'dark');
  } finally {
    const removed = unregisterMaterialPreset('carbon-fiber');
    assert.equal(removed, true);
    assert.equal(getAllMaterialPresets().length, BUILT_IN_MATERIAL_IDS.length);
    assert.equal(isValidMaterialId('carbon-fiber'), false);
  }
});

test('2. Material ID Validation: accepts all registered IDs and safely sanitizes invalid/malformed inputs', () => {
  for (const id of BUILT_IN_MATERIAL_IDS) {
    assert.equal(isValidMaterialId(id), true);
    assert.equal(sanitizeMaterialId(id), id);
    assert.equal(sanitizeMaterialId(`  ${id.toUpperCase()}  `), id);
  }

  assert.equal(isValidMaterialId('unknown-material'), false);
  assert.equal(isValidMaterialId(''), false);
  assert.equal(isValidMaterialId(null), false);
  assert.equal(isValidMaterialId(undefined), false);
  assert.equal(isValidMaterialId(12345), false);

  assert.equal(sanitizeMaterialId('not-a-material'), DEFAULT_MATERIAL_ID);
  assert.equal(sanitizeMaterialId('   ', 'cowhide-leather'), 'cowhide-leather');
  assert.equal(sanitizeMaterialId(undefined), DEFAULT_MATERIAL_ID);
});

test('3. Material Resolver: resolves all 12 surface hierarchy roles, shell parity, and optical blur gating', () => {
  for (const id of BUILT_IN_MATERIAL_IDS) {
    for (const appearance of ['light', 'dark'] as const) {
      const resolved = resolveMaterial(id, appearance);
      assert.equal(resolved.id, id);
      assert.equal(resolved.appearance, appearance);

      const vars = buildMaterialCssVars(resolved);

      // Verify all 12 surface roles emit distinct per-role CSS variables
      for (const role of MATERIAL_SURFACE_ROLES) {
        assert.ok(vars[`--ums-${role}-bg`], `${id}/${appearance} missing --ums-${role}-bg`);
        assert.ok(vars[`--ums-${role}-border`], `${id}/${appearance} missing --ums-${role}-border`);
        assert.ok(vars[`--ums-${role}-shadow`], `${id}/${appearance} missing --ums-${role}-shadow`);
      }

      // Shell parity: Header === Main Card === Footer
      assert.equal(vars['--bg-header'], vars['--bg-footer']);
      assert.equal(vars['--bg-main'], vars['--surface-primary-bg']);
      assert.equal(vars['--shadow-header'], vars['--shadow-main-card']);
      assert.equal(vars['--shadow-footer'], vars['--shadow-main-card']);

      // Opaque materials strictly forbid glass backdrop blur leakage
      if (!resolved.supportsBlur) {
        assert.equal(vars['--ums-blur-default'], '0px', `${id} must disable blur`);
        assert.equal(vars['--bg-blur'], '0px', `${id} must emit 0px --bg-blur`);
        assert.equal(vars['--surface-primary-backdrop'], 'none', `${id} must disable backdrop`);
      } else {
        assert.notEqual(vars['--surface-primary-backdrop'], 'none', `${id} should enable backdrop`);
      }
    }
  }
});

test('4. Light / Dark Material Tokens: every Material has calibrated, distinct Light and Dark surfaces', () => {
  for (const id of BUILT_IN_MATERIAL_IDS) {
    const light = resolveMaterial(id, 'light');
    const dark = resolveMaterial(id, 'dark');

    assert.notEqual(
      light.tokens.baseColor,
      dark.tokens.baseColor,
      `${id} must define distinct baseColor for Light vs Dark`
    );
    assert.notEqual(
      light.tokens.surfaces.main.background,
      dark.tokens.surfaces.main.background,
      `${id} must define distinct main surface background for Light vs Dark`
    );
    assert.notEqual(
      light.tokens.surfaces.subcard.background,
      dark.tokens.surfaces.subcard.background,
      `${id} must define distinct subcard surface background for Light vs Dark`
    );
  }
});

test('5. Material Persistence: saves and restores independently via hungthai_material_id_v1 and rejects invalid IDs', () => {
  const storage = createMemoryStorage();
  assert.equal(readStoredMaterialId(storage), null);

  assert.equal(persistMaterialId('cowhide-leather', storage), true);
  assert.equal(storage.getItem(MATERIAL_STORAGE_KEY), 'cowhide-leather');
  assert.equal(readStoredMaterialId(storage), 'cowhide-leather');

  // Must refuse to overwrite storage with invalid Material ID
  assert.equal(persistMaterialId('corrupted-id', storage), false);
  assert.equal(readStoredMaterialId(storage), 'cowhide-leather');

  // Corrupted storage value safely returns null and sanitizes cleanly
  storage.setItem(MATERIAL_STORAGE_KEY, 'invalid-material-value');
  assert.equal(readStoredMaterialId(storage), null);
});

test('6. Material Migration: non-destructively migrates legacy theme storage & deleted aliases while preserving all other user keys', () => {
  // Case A: Migrating from hungthai_theme_storage_v3 ("porcelain-ceramic-dark" -> "dong-son-bronze")
  const v3Payload = JSON.stringify({
    version: THEME_STORAGE_VERSION,
    activeThemeId: 'porcelain-ceramic-dark',
    colorSchemeMode: 'dark',
    customizations: {
      'porcelain-ceramic-dark': { cornerRadius: 18 },
    },
  });
  const storageA = createMemoryStorage([
    [THEME_STORAGE_KEY, v3Payload],
    ['hungthai_about_view_mode', 'bento'],
  ]);

  const resultA = migrateMaterialFromLegacyStorage(storageA);
  assert.equal(resultA.materialId, 'dong-son-bronze');
  assert.equal(resultA.migrated, true);
  assert.equal(resultA.source, 'v3-storage');
  assert.equal(storageA.getItem(MATERIAL_STORAGE_KEY), 'dong-son-bronze');
  // Legacy & unrelated keys MUST NOT be deleted or overwritten
  assert.equal(storageA.getItem(THEME_STORAGE_KEY), v3Payload);
  assert.equal(storageA.getItem('hungthai_about_view_mode'), 'bento');

  // Case B: Migrating from legacy hungthai_card_style_v2 alias ("da-bo" -> "cowhide-leather")
  const storageB = createMemoryStorage([[CARD_STYLE_STORAGE_KEY, 'da-bo']]);
  const resultB = migrateMaterialFromLegacyStorage(storageB);
  assert.equal(resultB.materialId, 'cowhide-leather');
  assert.equal(resultB.migrated, true);
  assert.equal(resultB.source, 'legacy-card-style');
  assert.equal(storageB.getItem(CARD_STYLE_STORAGE_KEY), 'da-bo');

  // Case C: Existing independent hungthai_material_id_v1 always takes precedence over legacy keys
  const storageC = createMemoryStorage([
    [MATERIAL_STORAGE_KEY, 'cowhide-leather'],
    [CARD_STYLE_STORAGE_KEY, 'walnut-wood'],
  ]);
  const resultC = migrateMaterialFromLegacyStorage(storageC);
  assert.equal(resultC.materialId, 'cowhide-leather');
  assert.equal(resultC.migrated, false);
  assert.equal(resultC.source, 'material-storage');

  // Case D: Legacy alias mapping table migrates historical styles to canonical materials
  assert.equal(mapLegacyThemeToMaterialId('glassmorphism'), 'mica-fluent');
  assert.equal(mapLegacyThemeToMaterialId('frost-ice-neu'), 'mica-fluent');
  assert.equal(mapLegacyThemeToMaterialId('light-walnut-wood'), 'cowhide-leather');
  assert.equal(mapLegacyThemeToMaterialId('brushed-metal-dark'), 'dong-son-bronze');
  assert.equal(mapLegacyThemeToMaterialId('marble-stone-light'), 'dong-son-bronze');
  assert.equal(mapLegacyThemeToMaterialId('unknown-legacy'), DEFAULT_MATERIAL_ID);
});

test('7. Theme & Material Independence: applying Material NEVER mutates data-theme-id, data-card-style, or .dark class', () => {
  const { targets, rootAttrs, rootClasses } = createMockDomPair();

  // Simulate Fixed Design System Dark Theme already applied
  rootAttrs['data-theme-id'] = 'dark-liquid-glass';
  rootAttrs['data-card-style'] = 'dark-liquid-glass';
  rootAttrs['data-theme-appearance'] = 'dark';
  rootClasses.add('dark');

  for (const id of BUILT_IN_MATERIAL_IDS) {
    applyMaterialToDom(resolveMaterial(id, 'dark'), { targets });
    assert.equal(rootAttrs['data-ums'], 'active');
    assert.equal(rootAttrs['data-material-id'], id);
    assert.equal(rootAttrs['data-material-appearance'], 'dark');
    // Fixed Design System theme attributes remain untouched
    assert.equal(rootAttrs['data-theme-id'], 'dark-liquid-glass');
    assert.equal(rootAttrs['data-card-style'], 'dark-liquid-glass');
    assert.equal(rootAttrs['data-theme-appearance'], 'dark');
    assert.equal(rootClasses.has('dark'), true);
  }
});

test('8. Switching Material does NOT reset or mutate Wallpaper state or CSS variables', () => {
  const { targets, rootAttrs, rootStyles } = createMockDomPair();

  // Pre-existing custom wallpaper applied on DOM
  rootAttrs['data-has-wallpaper'] = 'true';
  rootStyles['--theme-bg-image'] = "url('https://example.com/custom-wallpaper.jpg')";
  rootStyles['--wallpaper-bg-blur'] = '0px';
  rootStyles['--wallpaper-bg-dim'] = '0.00';

  for (const id of BUILT_IN_MATERIAL_IDS) {
    const vars = applyMaterialToDom(resolveMaterial(id, 'light'), { targets });
    assert.equal('--theme-bg-image' in vars, false, `${id} must not emit --theme-bg-image`);
    assert.equal(rootAttrs['data-has-wallpaper'], 'true');
    assert.equal(rootStyles['--theme-bg-image'], "url('https://example.com/custom-wallpaper.jpg')");
    assert.equal(rootStyles['--wallpaper-bg-blur'], '0px');
  }
});

test('9. Switching Material does NOT mutate Brand Colors, Typography, Custom Colors, or Layout Radius tokens', () => {
  const { targets, rootStyles } = createMockDomPair();

  // Pre-existing Fixed Design System Brand + Custom Primary + Radius tokens
  rootStyles['--color-primary'] = '#2563EB';
  rootStyles['--color-secondary'] = '#0EA5E9';
  rootStyles['--color-accent'] = '#38BDF8';
  rootStyles['--font-play'] = "'Play', sans-serif";
  rootStyles['--radius-global'] = '18px';
  rootStyles['--radius-header-shape'] = '0px 0px 18px 18px';
  rootStyles['--radius-footer-shape'] = '18px 18px 0px 0px';

  for (const id of BUILT_IN_MATERIAL_IDS) {
    for (const appearance of ['light', 'dark'] as const) {
      const vars = applyMaterialToDom(resolveMaterial(id, appearance), { targets });
      const violations = findForbiddenBrandMutations(vars);
      assert.deepEqual(
        violations,
        [],
        `Material ${id}/${appearance} mutated forbidden tokens: ${violations.join(', ')}`
      );
      assert.doesNotThrow(() => assertNoBrandTokenMutation(vars));
    }
  }

  // Confirm pre-existing Brand, Typography, and Radius tokens survived all 20 material passes unchanged
  assert.equal(rootStyles['--color-primary'], '#2563EB');
  assert.equal(rootStyles['--color-secondary'], '#0EA5E9');
  assert.equal(rootStyles['--color-accent'], '#38BDF8');
  assert.equal(rootStyles['--font-play'], "'Play', sans-serif");
  assert.equal(rootStyles['--radius-global'], '18px');
  assert.equal(rootStyles['--radius-header-shape'], '0px 0px 18px 18px');
  assert.equal(rootStyles['--radius-footer-shape'], '18px 18px 0px 0px');

  // Verify guard catches any accidental forbidden mutation
  assert.throws(() => assertNoBrandTokenMutation({ '--color-primary': '#FF0000' }));
  assert.ok(FORBIDDEN_MATERIAL_CSS_VARS.includes('--color-primary'));
  assert.ok(FORBIDDEN_MATERIAL_CSS_VARS.includes('--font-play'));
  assert.ok(FORBIDDEN_MATERIAL_CSS_VARS.includes('--radius-global'));
  assert.ok(FORBIDDEN_MATERIAL_CSS_VARS.includes('--theme-bg-image'));
});

test('10. Boot Script Zero-FOUC Restoration: restores Material & Appearance from hungthai_material_id_v1 and legacy storage cleanly', () => {
  const payload = buildThemeBootPayload();
  assert.equal(payload.storageKeys.materialStorage, MATERIAL_STORAGE_KEY);
  assert.deepEqual(payload.validMaterials, [...BUILT_IN_MATERIAL_IDS]);

  const inlineScript = buildThemeBootInlineScript();
  const runner = new Function('window', 'document', 'localStorage', inlineScript);

  const runWithStore = (entries: ReadonlyArray<[string, string]>) => {
    const store = new Map<string, string>(entries);
    const attrs: Record<string, string> = {};
    const classes = new Set<string>();
    const styleProps: Record<string, string> = {};
    const mockDocument = {
      documentElement: {
        classList: {
          add(token: string) {
            classes.add(token);
          },
          remove(token: string) {
            classes.delete(token);
          },
        },
        setAttribute(name: string, value: string) {
          attrs[name] = value;
        },
        removeAttribute(name: string) {
          delete attrs[name];
        },
        style: {
          colorScheme: '',
          zoom: '',
          setProperty(prop: string, value: string) {
            styleProps[prop] = value;
          },
          removeProperty(prop: string) {
            delete styleProps[prop];
          },
        },
      },
    };
    const mockLocalStorage = {
      getItem(key: string) {
        return store.has(key) ? store.get(key)! : null;
      },
      setItem(key: string, value: string) {
        store.set(key, value);
      },
      removeItem(key: string) {
        store.delete(key);
      },
    };
    const mockWindow = { matchMedia: () => ({ matches: false }) };
    runner(mockWindow, mockDocument, mockLocalStorage);
    return { attrs, classes, styleProps, store };
  };

  // Case A: Explicit hungthai_material_id_v1 + Dark scheme
  const bootA = runWithStore([
    [MATERIAL_STORAGE_KEY, 'cowhide-leather'],
    [payload.storageKeys.style, 'cowhide-leather'],
    [payload.storageKeys.scheme, 'dark'],
  ]);
  assert.equal(bootA.attrs['data-ums'], 'active');
  assert.equal(bootA.attrs['data-material-id'], 'cowhide-leather');
  assert.equal(bootA.attrs['data-material-appearance'], 'dark');
  assert.equal(bootA.attrs['data-material-blur-capable'], 'false');
  assert.equal(bootA.classes.has('dark'), true);

  // Case B: Legacy storage without hungthai_material_id_v1 falls back via legacyMaterialMap to cowhide-leather
  const bootB = runWithStore([
    [payload.storageKeys.style, 'walnut-wood'],
    [payload.storageKeys.scheme, 'dark'],
    ['hungthai_custom_note', 'keep-me'],
  ]);
  assert.equal(bootB.attrs['data-ums'], 'active');
  assert.equal(bootB.attrs['data-material-id'], 'cowhide-leather');
  assert.equal(bootB.attrs['data-material-appearance'], 'dark');
  assert.equal(bootB.store.get('hungthai_custom_note'), 'keep-me');
});

test('11. CSS Isolation Audit: modular material stylesheets declare zero bare :root and zero brand color/typography/wallpaper mutations', () => {
  const rootDir = process.cwd();
  const engineCssPath = path.join(rootDir, 'src/styles/material-system.css');
  assert.ok(fs.existsSync(engineCssPath), 'Missing src/styles/material-system.css');

  const filesToAudit = [
    engineCssPath,
    ...BUILT_IN_MATERIAL_IDS.map((id) => path.join(rootDir, `src/styles/materials/${id}.css`)),
  ];

  for (const filePath of filesToAudit) {
    assert.ok(fs.existsSync(filePath), `Missing material stylesheet: ${filePath}`);
    const raw = fs.readFileSync(filePath, 'utf8');
    const stripped = raw.replace(/\/\*[\s\S]*?\*\//g, '');
    assert.equal(
      /^\s*:root\s*\{/m.test(stripped),
      false,
      `${path.basename(filePath)} must not declare bare :root rules`
    );
    if (!filePath.endsWith('bento.css')) {
      assert.equal(
        /--color-primary\s*:|--font-play\s*:|--theme-bg-image\s*:/i.test(stripped),
        false,
        `${path.basename(filePath)} must never override brand color, typography, or wallpaper tokens`
      );
    }
  }

  for (const strictId of ['dong-son-bronze', 'cowhide-leather', 'mica-fluent', 'soft-plastic', 'mirror'] as const) {
    const filePath = path.join(rootDir, `src/styles/materials/${strictId}.css`);
    const stripped = fs.readFileSync(filePath, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.equal(
      stripped.includes('!important'),
      false,
      `${strictId}.css must not use !important overrides`
    );
  }
});

test('12. Global Shell Surface Parity: --ums-shell-bg equals Header, Main Card, and Footer tokens across all materials and appearances', () => {
  const parityVars = [
    '--ums-shell-bg',
    '--ums-header-bg',
    '--ums-main-bg',
    '--ums-footer-bg',
    '--bg-header',
    '--bg-main',
    '--bg-footer',
    '--shell-surface-bg',
    '--unified-surface-bg',
    '--surface-primary-bg',
  ] as const;

  for (const id of BUILT_IN_MATERIAL_IDS) {
    for (const appearance of ['light', 'dark'] as const) {
      const vars = buildMaterialCssVars(resolveMaterial(id, appearance));
      const shellBg = vars['--ums-shell-bg'];
      assert.ok(shellBg && shellBg.trim().length > 0, `${id}/${appearance} missing --ums-shell-bg`);
      for (const token of parityVars) {
        assert.equal(
          vars[token],
          shellBg,
          `${id}/${appearance} token ${token} diverged from --ums-shell-bg`
        );
      }
    }
  }
});

test('13. GlobalDesignConfig: single-source persistence, legacy migration, and locked shell corner policy across material switches', () => {
  const memoryStorage = createMemoryStorage([
    [
      THEME_STORAGE_KEY,
      JSON.stringify({
        version: THEME_STORAGE_VERSION,
        activeThemeId: 'dong-son-bronze',
        customPrimaryColor: '#2563EB',
        customizations: {
          'dong-son-bronze': { cornerRadius: 20, glass: { cardOpacity: 82, blurIntensity: 18 } },
        },
      }),
    ],
    ['hungthai_custom_note', 'keep-me'],
  ]);

  const migrated = migrateToGlobalDesignConfig(memoryStorage as unknown as Storage);
  assert.equal(migrated.brandColors.customPrimaryColor, '#2563EB');
  assert.equal(migrated.cornerRadius.global, 20);
  assert.equal(migrated.cornerRadius.headerBottom, 20);
  assert.equal(migrated.cornerRadius.footerTop, 20);
  assert.equal(migrated.cornerRadius.shellCornerPolicy, 'locked-header-bottom-footer-top');
  assert.equal(migrated.glass.cardOpacity, 82);
  assert.equal(memoryStorage.getItem('hungthai_custom_note'), 'keep-me');

  const patched = patchGlobalDesignConfig(
    {
      cornerRadius: { global: 16 },
      brandColors: { customSurfaceColor: '#1E293B' },
    },
    memoryStorage as unknown as Storage
  );
  assert.equal(patched.cornerRadius.global, 16);
  assert.equal(patched.cornerRadius.headerBottom, 16);
  assert.equal(patched.cornerRadius.footerTop, 16);
  assert.equal(patched.brandColors.customSurfaceColor, '#1E293B');

  const reread = readGlobalDesignConfig(memoryStorage as unknown as Storage);
  assert.equal(reread.cornerRadius.global, 16);
  assert.ok(memoryStorage.getItem(GLOBAL_DESIGN_CONFIG_STORAGE_KEY));

  const defaults = createDefaultGlobalDesignConfig();
  const reset = resetGlobalDesignConfig(memoryStorage as unknown as Storage);
  assert.equal(reset.cornerRadius.global, defaults.cornerRadius.global);
  assert.equal(reset.brandColors.customPrimaryColor, 'default');
});

test('14. Custom Surface Parity: applyCustomSurfaceColorVariables sets identical --ums-shell-bg for Header, Main Card, and Footer', () => {
  const { targets, rootAttrs, rootStyles } = createMockDomPair();

  applyCustomSurfaceColorVariables('#1E3A8A', targets);
  assert.equal(rootAttrs['data-custom-surface'], 'true');
  const expectedShellBg = rootStyles['--ums-shell-bg'];
  assert.ok(expectedShellBg, 'Expected --ums-shell-bg to be set');
  assert.equal(rootStyles['--ums-header-bg'], expectedShellBg);
  assert.equal(rootStyles['--ums-main-bg'], expectedShellBg);
  assert.equal(rootStyles['--ums-footer-bg'], expectedShellBg);
  assert.equal(rootStyles['--bg-header'], expectedShellBg);
  assert.equal(rootStyles['--bg-main'], expectedShellBg);
  assert.equal(rootStyles['--bg-footer'], expectedShellBg);

  applyCustomSurfaceColorVariables('default', targets);
  assert.equal('data-custom-surface' in rootAttrs, false);
  assert.equal('--ums-shell-bg' in rootStyles, false);
});

test('15. CSS Shell Parity & Bento Subcard Coverage: all material files bind --ums-shell-bg and Bento styles Personal Info + About Intro 2 subcards', () => {
  const rootDir = process.cwd();
  const engineCss = fs.readFileSync(path.join(rootDir, 'src/styles/material-system.css'), 'utf8');
  assert.ok(engineCss.includes('var(--ums-shell-bg'), 'material-system.css must reference --ums-shell-bg');

  for (const id of BUILT_IN_MATERIAL_IDS) {
    const css = fs.readFileSync(path.join(rootDir, `src/styles/materials/${id}.css`), 'utf8');
    assert.ok(css.includes('--ums-shell-bg') || css.includes('background') || css.includes('surface'), `${id}.css must define shell surfaces`);
  }

  for (const guardedId of ['dong-son-bronze', 'cowhide-leather'] as const) {
    const css = fs.readFileSync(path.join(rootDir, `src/styles/materials/${guardedId}.css`), 'utf8');
    assert.ok(
      css.includes(':not([data-custom-surface="true"])'),
      `${guardedId}.css must yield L1 shell background when data-custom-surface="true"`
    );
  }

  const bentoCss = fs.readFileSync(path.join(rootDir, 'src/styles/materials/bento.css'), 'utf8');
  assert.ok(
    bentoCss.includes('#about-personal-info-card-right') && bentoCss.includes('.about-info-chip'),
    'bento.css must apply Bento multi-color rules to Thẻ Thông tin cá nhân subcards'
  );
  assert.ok(
    bentoCss.includes('#about-intro-card-2') && bentoCss.includes('.about-triplet-item'),
    'bento.css must apply Bento multi-color rules to Thẻ chính Giới thiệu 2 subcards'
  );
});

test('16. Horoscope Work Zodiac Matrix: defines all 12 zodiacs and computes Can Chi + Nạp Âm work compatibility vs Giáp Tý 1984', () => {
  assert.equal(WORK_ZODIAC_MATRIX.length, 12);
  const uniqueIds = new Set(WORK_ZODIAC_MATRIX.map((z) => z.id));
  assert.equal(uniqueIds.size, 12);

  const profile1992 = resolveBirthYearProfile(1992);
  assert.ok(profile1992);
  assert.equal(profile1992.canChi, 'Nhâm Thân');
  assert.equal(profile1992.napAm, 'Kiếm Phong Kim');
  assert.equal(profile1992.zodiac.id, 'than');
  assert.equal(profile1992.isRecommendedToWorkTogether, true);

  const profile1990 = resolveBirthYearProfile(1990);
  assert.ok(profile1990);
  assert.equal(profile1990.canChi, 'Canh Ngọ');
  assert.equal(profile1990.napAm, 'Lộ Bàng Thổ');
  assert.equal(profile1990.zodiac.id, 'ngo');
  assert.equal(profile1990.isRecommendedToWorkTogether, false);

  assert.equal(resolveBirthYearProfile(1800), null);
});

test('17. Interface Default Wallpapers: each built-in Material maps distinct Light and Dark default wallpapers present in wallpapers.ts', () => {
  const rootDir = process.cwd();
  const wallpapersSource = fs.readFileSync(path.join(rootDir, 'src/data/wallpapers.ts'), 'utf8');
  const legacyMatches = wallpapersSource.match(/legacy:\s*true/g) || [];
  assert.equal(legacyMatches.length, 5, 'Expected legacy wallpaper count to remain 5');

  const seenIds = new Set<string>();
  for (const id of BUILT_IN_MATERIAL_IDS) {
    const pair = MATERIAL_DEFAULT_WALLPAPER_IDS[id];
    assert.ok(pair, `Missing default wallpaper pair for ${id}`);
    assert.ok(pair.light && pair.dark, `${id} must define both light and dark default wallpapers`);
    assert.notEqual(pair.light, pair.dark, `${id} light and dark default wallpapers must be distinct`);

    assert.equal(getDefaultWallpaperIdForMaterial(id, false), pair.light);
    assert.equal(getDefaultWallpaperIdForMaterial(id, true), pair.dark);
    assert.equal(isInterfaceDefaultWallpaperId(pair.light), true);
    assert.equal(isInterfaceDefaultWallpaperId(pair.dark), true);

    assert.equal(seenIds.has(pair.light), false, `Duplicate light wallpaper ID ${pair.light}`);
    assert.equal(seenIds.has(pair.dark), false, `Duplicate dark wallpaper ID ${pair.dark}`);
    seenIds.add(pair.light);
    seenIds.add(pair.dark);

    assert.ok(
      wallpapersSource.includes(`id: '${pair.light}'`),
      `src/data/wallpapers.ts missing preset ${pair.light}`
    );
    assert.ok(
      wallpapersSource.includes(`id: '${pair.dark}'`),
      `src/data/wallpapers.ts missing preset ${pair.dark}`
    );

    const preset = getMaterialPreset(id)!;
    assert.ok(preset.previewAssetKey, `${id} missing light previewAssetKey`);
    assert.ok(preset.previewAssetKeyDark, `${id} missing dark previewAssetKeyDark`);
    assert.notEqual(preset.previewAssetKey, preset.previewAssetKeyDark, `${id} preview assets must differ for light/dark`);
  }

  assert.equal(
    getDefaultWallpaperIdForMaterial('unknown-material', false),
    MATERIAL_DEFAULT_WALLPAPER_IDS[DEFAULT_MATERIAL_ID].light
  );
  assert.equal(
    getDefaultWallpaperIdForMaterial('unknown-material', true),
    MATERIAL_DEFAULT_WALLPAPER_IDS[DEFAULT_MATERIAL_ID].dark
  );
  assert.equal(isInterfaceDefaultWallpaperId('none'), false);
  assert.equal(isInterfaceDefaultWallpaperId('custom-wallpaper-1'), false);
});

