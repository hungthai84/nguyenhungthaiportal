import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  LOADED_FONT_WEIGHTS,
  TYPOGRAPHY_BREAKPOINTS,
  TYPOGRAPHY_FONT_FAMILIES,
  TYPOGRAPHY_SCALE,
  resolveTokenSizeForWidth,
  resolveViewportTier,
} from '../typographyScale.ts';
import {
  FONT_SCALE_STORAGE_KEY,
  MAX_CONTROLLED_FONT_SCALE,
  MIN_CONTROLLED_FONT_SCALE,
  normalizeControlledFontScale,
  readControlledFontScale,
  type StorageLike,
} from './themePersistence.ts';
import { buildThemeBootInlineScript } from './themeBootScript.ts';

function parsePx(value: string): number {
  const n = parseFloat(value.replace('px', '').trim());
  assert.ok(Number.isFinite(n), `Expected finite px value, got "${value}"`);
  return n;
}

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

test('ONE TYPOGRAPHY REGISTRY: All 22 tokens have valid metadata, weights, and responsive ordering', () => {
  const specs = Object.values(TYPOGRAPHY_SCALE);
  assert.equal(specs.length, 22, 'Expected exactly 22 canonical typography tokens');

  const ids = new Set<string>();
  const cssVars = new Set<string>();
  const classNames = new Set<string>();

  for (const spec of specs) {
    assert.ok(!ids.has(spec.id), `Duplicate token id: ${spec.id}`);
    assert.ok(!cssVars.has(spec.cssVariable), `Duplicate cssVariable: ${spec.cssVariable}`);
    assert.ok(!classNames.has(spec.className), `Duplicate className: ${spec.className}`);
    ids.add(spec.id);
    cssVars.add(spec.cssVariable);
    classNames.add(spec.className);

    assert.equal(spec.cssVar, spec.cssVariable, `cssVar alias mismatch for ${spec.id}`);

    const d = parsePx(spec.desktop);
    const t = parsePx(spec.tablet);
    const m = parsePx(spec.mobile);
    const minRead = parsePx(spec.minimumReadableSize);

    assert.ok(d >= t && t >= m, `${spec.id} must satisfy desktop (${d}) >= tablet (${t}) >= mobile (${m})`);
    assert.ok(m >= minRead, `${spec.id} mobile (${m}) must be >= minimumReadableSize (${minRead})`);

    if (spec.id !== 'micro') {
      assert.ok(m >= 12, `Readable UI token ${spec.id} must not be smaller than 12px (got ${m}px)`);
    } else {
      assert.ok(spec.usageRestriction && spec.usageRestriction.length > 0, 'micro token must declare usageRestriction');
    }

    if (spec.fontFamily === 'quote') {
      assert.ok(
        (LOADED_FONT_WEIGHTS['Dancing Script'] as readonly number[]).includes(spec.fontWeight),
        `Quote token ${spec.id} weight ${spec.fontWeight} is not loaded in Dancing Script`
      );
    } else {
      assert.ok(
        (LOADED_FONT_WEIGHTS.Play as readonly number[]).includes(spec.fontWeight),
        `Primary token ${spec.id} weight ${spec.fontWeight} is not supported by Play (400/700)`
      );
    }
  }

  assert.ok(TYPOGRAPHY_FONT_FAMILIES.primary.startsWith("'Play'"));
  assert.ok(TYPOGRAPHY_FONT_FAMILIES.quote.startsWith("'Dancing Script'"));
});

test('Strict Visual Hierarchy holds across Desktop (1440px), Tablet (1024px), and Mobile (375px)', () => {
  const widths = [375, 1024, 1440] as const;

  for (const w of widths) {
    const px = (key: string) => parsePx(resolveTokenSizeForWidth(TYPOGRAPHY_SCALE[key], w));

    assert.ok(px('display') > px('h1'), `display > h1 failed at ${w}px`);
    assert.ok(px('h1') > px('h2'), `h1 > h2 failed at ${w}px`);
    assert.ok(px('h2') > px('h3'), `h2 > h3 failed at ${w}px`);
    assert.ok(px('h3') > px('h4'), `h3 > h4 failed at ${w}px`);
    assert.ok(px('h4') > px('h5'), `h4 > h5 failed at ${w}px`);

    assert.ok(px('bodyLarge') > px('body'), `bodyLarge > body failed at ${w}px`);
    assert.ok(px('body') > px('bodySmall'), `body > bodySmall failed at ${w}px`);
    assert.ok(px('bodySmall') > px('caption'), `bodySmall > caption failed at ${w}px`);
    assert.ok(px('input') >= 16, `input >= 16px (no iOS Safari zoom) failed at ${w}px`);
  }
});

test('Deterministic Breakpoint Tier boundaries resolve accurately (767/768 and 1199/1200)', () => {
  assert.equal(TYPOGRAPHY_BREAKPOINTS.mobileMax, 767);
  assert.equal(TYPOGRAPHY_BREAKPOINTS.tabletMin, 768);
  assert.equal(TYPOGRAPHY_BREAKPOINTS.tabletMax, 1199);
  assert.equal(TYPOGRAPHY_BREAKPOINTS.desktopMin, 1200);

  assert.equal(resolveViewportTier(375), 'mobile');
  assert.equal(resolveViewportTier(767), 'mobile');
  assert.equal(resolveViewportTier(768), 'tablet');
  assert.equal(resolveViewportTier(1024), 'tablet');
  assert.equal(resolveViewportTier(1199), 'tablet');
  assert.equal(resolveViewportTier(1200), 'desktop');
  assert.equal(resolveViewportTier(1920), 'desktop');

  assert.equal(resolveTokenSizeForWidth(TYPOGRAPHY_SCALE.bannerTitle, 375), '17px');
  assert.equal(resolveTokenSizeForWidth(TYPOGRAPHY_SCALE.bannerTitle, 900), '18.5px');
  assert.equal(resolveTokenSizeForWidth(TYPOGRAPHY_SCALE.bannerTitle, 1440), '20px');
});

test('index.html loads ONLY Play (400;700) and Dancing Script (500;600;700) with zero unused fonts', () => {
  const indexHtml = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('family=Play:wght@400;700'), 'index.html must load Play:wght@400;700');
  assert.ok(
    indexHtml.includes('family=Dancing+Script:wght@500;600;700'),
    'index.html must load Dancing+Script:wght@500;600;700'
  );
  assert.equal(indexHtml.includes('Outfit'), false, 'Unused font Outfit must be removed from index.html');
  assert.equal(
    indexHtml.includes('Plus+Jakarta+Sans') || indexHtml.includes('Plus Jakarta Sans'),
    false,
    'Unused font Plus Jakarta Sans must be removed from index.html'
  );
});

test('src/styles/tokens.css implements Option A Breakpoint Typography matching TYPOGRAPHY_SCALE 1:1', () => {
  const tokensCss = fs.readFileSync(path.join(process.cwd(), 'src/styles/tokens.css'), 'utf8');
  assert.ok(tokensCss.includes('@media (min-width: 768px)'), 'tokens.css must define Tablet breakpoint >= 768px');
  assert.ok(tokensCss.includes('@media (min-width: 1200px)'), 'tokens.css must define Desktop breakpoint >= 1200px');

  // Verify every token variable appears in tokens.css with its exact Mobile, Tablet, and Desktop px values
  for (const spec of Object.values(TYPOGRAPHY_SCALE)) {
    assert.ok(
      tokensCss.includes(`${spec.cssVariable}:`),
      `tokens.css missing CSS custom property ${spec.cssVariable}`
    );
    if (spec.id === 'input') {
      assert.ok(tokensCss.includes('max(16px, calc(16px * var(--font-scale, 1)))'));
    } else {
      assert.ok(
        tokensCss.includes(`${spec.cssVariable}: calc(${spec.mobile} * var(--font-scale, 1));`),
        `tokens.css missing Mobile size ${spec.mobile} for ${spec.cssVariable}`
      );
      if (spec.tablet !== spec.mobile) {
        assert.ok(
          tokensCss.includes(`${spec.cssVariable}: calc(${spec.tablet} * var(--font-scale, 1));`),
          `tokens.css missing Tablet size ${spec.tablet} for ${spec.cssVariable}`
        );
      }
      if (spec.desktop !== spec.tablet) {
        assert.ok(
          tokensCss.includes(`${spec.cssVariable}: calc(${spec.desktop} * var(--font-scale, 1));`),
          `tokens.css missing Desktop size ${spec.desktop} for ${spec.cssVariable}`
        );
      }
    }
  }

  // Ensure unsupported Play weights (500/600) are normalized to 400/700 in token definitions
  assert.ok(tokensCss.includes('--fw-regular: 400;'));
  assert.ok(tokensCss.includes('--fw-medium: 400;'));
  assert.ok(tokensCss.includes('--fw-semibold: 700;'));
  assert.ok(tokensCss.includes('--fw-bold: 700;'));
  assert.ok(tokensCss.includes('--fw-quote: 600;'));
});

test('Bento CSS & all Theme CSS files have zero hardcoded font sizes or independent clamp() scales', () => {
  const rootDir = process.cwd();
  const bentoCss = fs.readFileSync(path.join(rootDir, 'src/styles/bento-design-system.css'), 'utf8');
  assert.equal(
    /font-size\s*:[^;]*clamp\(/.test(bentoCss),
    false,
    'bento-design-system.css must not use independent clamp() font-size rules'
  );
  assert.ok(bentoCss.includes('var(--fs-h3'));
  assert.ok(bentoCss.includes('var(--fs-h4'));
  assert.ok(bentoCss.includes('var(--fs-body-sm'));
  assert.ok(bentoCss.includes('var(--fs-label'));
  assert.ok(bentoCss.includes('var(--fs-kpi'));

  const themesDir = path.join(rootDir, 'src/styles/themes');
  const themeCssFiles = fs.readdirSync(themesDir).filter((f) => f.endsWith('.css'));
  assert.ok(themeCssFiles.length >= 10);

  for (const file of themeCssFiles) {
    const raw = fs.readFileSync(path.join(themesDir, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const fontSizeDecls = raw.match(/font-size\s*:[^;]+;/g) || [];
    for (const decl of fontSizeDecls) {
      assert.ok(
        decl.includes('var(--fs-'),
        `Theme file ${file} has hardcoded non-token font-size: ${decl}`
      );
    }
  }
});

test('PdfView.tsx enforces single <h1> and explicit @media print A4 typography scale', () => {
  const pdfViewSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/components/views/PdfView.tsx'),
    'utf8'
  );
  const h1Matches = pdfViewSrc.match(/<h1\b/g) || [];
  assert.equal(h1Matches.length, 1, `PdfView.tsx must contain strictly 1 <h1>, found ${h1Matches.length}`);
  assert.ok(pdfViewSrc.includes('@media print'), 'PdfView.tsx must define explicit @media print rules');
  assert.ok(pdfViewSrc.includes('font-size: 20pt'), 'PdfView.tsx print CSS must define A4 h1 20pt');
  assert.ok(pdfViewSrc.includes('font-size: 10pt'), 'PdfView.tsx print CSS must define A4 body 10pt');
});

test('Non-destructive hungthai_font_scale_v1 clamping [0.90, 1.15] & boot script preservation', () => {
  assert.equal(normalizeControlledFontScale(null), 1);
  assert.equal(normalizeControlledFontScale('invalid'), 1);
  assert.equal(normalizeControlledFontScale('0.5'), MIN_CONTROLLED_FONT_SCALE);
  assert.equal(normalizeControlledFontScale('1.9'), MAX_CONTROLLED_FONT_SCALE);
  assert.equal(normalizeControlledFontScale('1.05'), 1.05);
  assert.equal(normalizeControlledFontScale('105'), 1.05);

  const storage = createMemoryStorage({ [FONT_SCALE_STORAGE_KEY]: '1.08' });
  assert.equal(readControlledFontScale(storage), 1.08);
  assert.equal(storage.getItem(FONT_SCALE_STORAGE_KEY), '1.08', 'Font scale key must not be deleted');

  // Verify inline boot script preserves hungthai_font_scale_v1 and applies clamped --font-scale
  const bootScript = buildThemeBootInlineScript();
  const store = new Map<string, string>([[FONT_SCALE_STORAGE_KEY, '1.1']]);
  const attrs: Record<string, string> = {};
  const styleProps: Record<string, string> = {};
  const mockDoc = {
    documentElement: {
      classList: { add() {}, remove() {} },
      setAttribute(name: string, val: string) { attrs[name] = val; },
      removeAttribute(name: string) { delete attrs[name]; },
      style: {
        colorScheme: '',
        zoom: '',
        setProperty(prop: string, val: string) { styleProps[prop] = val; },
        removeProperty(prop: string) { delete styleProps[prop]; },
      },
    },
  };
  const mockStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
  };
  new Function('window', 'document', 'localStorage', bootScript)(
    { matchMedia: () => ({ matches: false }) },
    mockDoc,
    mockStorage
  );
  assert.equal(store.get(FONT_SCALE_STORAGE_KEY), '1.1', 'Boot script must preserve hungthai_font_scale_v1');
  assert.equal(styleProps['--font-scale'], '1.1');
  assert.equal(attrs['data-font-scale'], '110');
});

test('Phase 7 Component Contract: Zero unauthorized text-[...px] remain in refactored readable UI components', () => {
  const rootDir = process.cwd();
  const strictlyZeroPxFiles = [
    'src/components/layout/Header.tsx',
    'src/components/layout/Footer.tsx',
    'src/components/common/WeatherWidget.tsx',
    'src/components/ui/NotificationStack.tsx',
    'src/components/views/MemoriesView.tsx',
    'src/components/views/WallpaperView.tsx',
    'src/components/views/ServicesView.tsx',
    'src/components/views/AboutView.tsx',
    'src/components/views/services/ServiceExpandedDetail.tsx',
    'src/components/views/experience/ExperienceSliderView.tsx',
    'src/components/views/interface/ThemePresetCard.tsx',
    'src/components/views/ExperienceView.tsx',
    'src/components/views/LetterView.tsx',
    'src/components/views/systems/SystemBentoCard.tsx',
    'src/components/views/PdfView.tsx',
    'src/components/views/HoroscopeView.tsx',
  ];

  for (const relPath of strictlyZeroPxFiles) {
    const content = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
    const matches = content.match(/text-\[[0-9.]+px\]/g) || [];
    assert.equal(
      matches.length,
      0,
      `Refactored UI component ${relPath} still has hardcoded px classes: ${matches.join(', ')}`
    );
  }

  // Documented inline Group D exception in MobileTopBarAndFloatingNav
  const mobileNavContent = fs.readFileSync(
    path.join(rootDir, 'src/components/layout/MobileTopBarAndFloatingNav.tsx'),
    'utf8'
  );
  assert.deepEqual(mobileNavContent.match(/text-\[[0-9.]+px\]/g) || [], ['text-[7.5px]']);
});
