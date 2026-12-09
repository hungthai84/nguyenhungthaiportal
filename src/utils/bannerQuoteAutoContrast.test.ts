import test from 'node:test';
import assert from 'node:assert/strict';
import {
  blendRgbaOver,
  contrastRatio,
  parseCssColorToRgba,
  pickOptimalQuoteStyle,
  relativeLuminance,
} from './bannerQuoteAutoContrast.ts';

test('bannerQuoteAutoContrast: parses hex, rgb/rgba, and CSS gradients accurately', () => {
  const hex = parseCssColorToRgba('#FFFFFF');
  assert.deepEqual(hex, { r: 255, g: 255, b: 255, a: 1 });

  const rgba = parseCssColorToRgba('rgba(15, 23, 42, 0.5)');
  assert.deepEqual(rgba, { r: 15, g: 23, b: 42, a: 0.5 });

  const grad = parseCssColorToRgba('linear-gradient(148deg, #FFFFFF 0%, #EDF4FE 100%)');
  assert.ok(grad && grad.r > 240 && grad.g > 245 && grad.b > 250);
});

test('bannerQuoteAutoContrast: chooses dark ink on light surfaces (WCAG AAA >= 7:1)', () => {
  // Porcelain Light white-blue
  const porcelain = pickOptimalQuoteStyle({ r: 244, g: 248, b: 255, a: 1 });
  assert.equal(porcelain.polarity, 'dark-text');
  assert.ok(porcelain.contrastRatio >= 12);

  // Cream Cowhide Leather Light
  const creamLeather = pickOptimalQuoteStyle({ r: 248, g: 234, b: 210, a: 1 });
  assert.equal(creamLeather.polarity, 'dark-text');
  assert.equal(creamLeather.color, '#241409'); // Warm espresso ink harmonizes with warm cream
  assert.ok(creamLeather.contrastRatio >= 12);
});

test('bannerQuoteAutoContrast: chooses light ink on dark surfaces (WCAG AAA >= 7:1)', () => {
  // Dark Cowhide Leather
  const darkLeather = pickOptimalQuoteStyle({ r: 58, g: 32, b: 14, a: 1 });
  assert.equal(darkLeather.polarity, 'light-text');
  assert.equal(darkLeather.color, '#FFFDF5');
  assert.ok(darkLeather.contrastRatio >= 12);

  // Deep Ocean Dark
  const deepOcean = pickOptimalQuoteStyle({ r: 10, g: 32, b: 62, a: 1 });
  assert.equal(deepOcean.polarity, 'light-text');
  assert.equal(deepOcean.color, '#FFFFFF');
  assert.ok(deepOcean.contrastRatio >= 12);
});

test('bannerQuoteAutoContrast: translucent glass compositing flips polarity based on ambient wallpaper behind it', () => {
  const lightGlass = { r: 255, g: 255, b: 255, a: 0.28 };
  const overBrightWallpaper = blendRgbaOver(lightGlass, { r: 240, g: 245, b: 252, a: 1 });
  const overDarkWallpaper = blendRgbaOver(lightGlass, { r: 12, g: 18, b: 36, a: 1 });

  assert.equal(pickOptimalQuoteStyle(overBrightWallpaper).polarity, 'dark-text');
  assert.equal(pickOptimalQuoteStyle(overDarkWallpaper).polarity, 'light-text');

  // Verify luminance & contrast math sanity
  assert.ok(Math.abs(contrastRatio(relativeLuminance(0, 0, 0), relativeLuminance(255, 255, 255)) - 21) < 0.01);
});
