import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILT_IN_MATERIAL_IDS } from './materialTokens.ts';
import {
  getRelativeLuminance,
  resolveFooterRightPillColors,
  resolveHeaderNavPillColors,
  resolveMaterialNavPillColors,
  toNavPillCssVars,
} from './navAccentResolver.ts';

test('navAccentResolver: switching UMS materialId immediately updates Header & Footer accents even when cardStyle stays fixed', () => {
  const glassHeader = resolveHeaderNavPillColors({
    pageId: 0,
    materialId: 'liquid-glass',
    cardStyle: 'liquid-glass',
    isDark: false,
  });
  const leatherHeader = resolveHeaderNavPillColors({
    pageId: 0,
    materialId: 'cowhide-leather',
    cardStyle: 'liquid-glass',
    isDark: false,
  });
  const leatherDarkHeader = resolveHeaderNavPillColors({
    pageId: 0,
    materialId: 'cowhide-leather',
    cardStyle: 'liquid-glass',
    isDark: true,
  });

  assert.notEqual(glassHeader.accent, leatherHeader.accent);
  assert.notEqual(leatherHeader.accent, leatherDarkHeader.accent);

  const glassFooter = resolveFooterRightPillColors({
    materialId: 'liquid-glass',
    cardStyle: 'liquid-glass',
    isDark: false,
  });
  const porcelainFooter = resolveFooterRightPillColors({
    materialId: 'porcelain-ceramic',
    cardStyle: 'liquid-glass',
    isDark: false,
  });

  assert.notEqual(glassFooter.lang.accent, porcelainFooter.lang.accent);
  assert.equal(porcelainFooter.lang.accent, '#2563EB');
  assert.equal(porcelainFooter.appearance.accent, '#1D4ED8');
});

test('navAccentResolver: all 10 UMS materials produce readable Light & Dark luminance & valid CSS vars for Header and Footer', () => {
  const samplePageIds = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  for (const materialId of BUILT_IN_MATERIAL_IDS) {
    for (const isDark of [false, true]) {
      for (const pageId of samplePageIds) {
        const spec = resolveHeaderNavPillColors({
          pageId,
          materialId,
          cardStyle: 'liquid-glass',
          isDark,
        });
        const lum = getRelativeLuminance(spec.accent);

        if (isDark) {
          assert.ok(
            lum >= 0.25,
            `Dark Header accent ${spec.accent} for ${materialId} page ${pageId} too dark (lum=${lum.toFixed(3)})`
          );
        } else {
          assert.ok(
            lum <= 0.32,
            `Light Header accent ${spec.accent} for ${materialId} page ${pageId} too bright (lum=${lum.toFixed(3)})`
          );
        }

        assert.ok(spec.activeBg.includes('linear-gradient'));
        assert.ok(
          spec.activeInk === '#FFFFFF' ||
            spec.activeInk === '#FFFDF5' ||
            spec.activeInk === '#07111E'
        );

        const vars = toNavPillCssVars(spec);
        assert.equal(vars['--nav-pill-accent'], spec.accent);
        assert.equal(vars['--nav-pill-active-ink'], spec.activeInk);
      }

      const footerSet = resolveFooterRightPillColors({
        materialId,
        cardStyle: 'liquid-glass',
        isDark,
      });

      for (const [key, spec] of Object.entries({
        lang: footerSet.lang,
        appearance: footerSet.appearance,
        wallpaper: footerSet.wallpaper,
        pdf: footerSet.pdf,
        ai: footerSet.ai,
      })) {
        const lum = getRelativeLuminance(spec.accent);
        if (isDark) {
          assert.ok(
            lum >= 0.25,
            `Dark Footer ${key} accent ${spec.accent} for ${materialId} too dark (lum=${lum.toFixed(3)})`
          );
        } else {
          assert.ok(
            lum <= 0.35,
            `Light Footer ${key} accent ${spec.accent} for ${materialId} too bright (lum=${lum.toFixed(3)})`
          );
        }
        assert.ok(
          spec.activeInk === '#FFFFFF' ||
            spec.activeInk === '#FFFDF5' ||
            spec.activeInk === '#07111E'
        );
      }
    }
  }
});

test('navAccentResolver: Dark Mode spectrum Header pages never fall back to low-contrast Light hexes', () => {
  const lightHome = resolveHeaderNavPillColors({
    pageId: 0,
    materialId: 'liquid-glass',
    cardStyle: 'liquid-glass',
    isDark: false,
  });
  const darkHome = resolveHeaderNavPillColors({
    pageId: 0,
    materialId: 'liquid-glass',
    cardStyle: 'dark-liquid-glass',
    isDark: true,
  });

  assert.notEqual(lightHome.accent, darkHome.accent);
  assert.ok(getRelativeLuminance(darkHome.accent) > getRelativeLuminance(lightHome.accent));
});

test('navAccentResolver: resolveMaterialNavPillColors returns accessible distinct spectrum & crafted colors', () => {
  const materialKeys = ['dong-son-bronze', 'cowhide-leather', 'mica-fluent', 'bento', 'soft-plastic', 'mirror'];

  for (const isDark of [false, true]) {
    const spectrumAccents = new Set<string>();
    for (const presetId of materialKeys) {
      const spec = resolveMaterialNavPillColors({
        presetId,
        materialId: 'bento',
        cardStyle: 'liquid-glass',
        isDark,
      });
      const lum = getRelativeLuminance(spec.accent);
      if (isDark) {
        assert.ok(lum >= 0.25, `Dark material pill ${presetId} too dark (${spec.accent})`);
      } else {
        assert.ok(lum <= 0.32, `Light material pill ${presetId} too bright (${spec.accent})`);
      }
      spectrumAccents.add(spec.accent);

      const craftedSpec = resolveMaterialNavPillColors({
        presetId,
        materialId: 'dong-son-bronze',
        cardStyle: 'liquid-glass',
        isDark,
      });
      assert.ok(craftedSpec.activeBg.includes('linear-gradient'));
    }
    assert.equal(spectrumAccents.size, materialKeys.length);
  }
});
