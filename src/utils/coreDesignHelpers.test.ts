import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMPANY_LOGOS,
  COMPANY_BRAND_SPECS,
  buildCompanyLogoSvgDataUri,
  matchCompanyBrandId,
  resolveCompanyLogo,
  type CompanyBrandId,
} from './companyBrandAssets.ts';
import {
  TYPOGRAPHY_SCALE,
  resolveViewportTier,
  resolveTokenSizeForWidth,
} from '../config/typographyScale.ts';
import {
  ALL_THEME_STYLE_MODES,
  LOCKED_SHELL_CORNER_POLICY,
  THEME_LOCKED_SHELL_CORNERS,
  getLockedShellCornerRadiusCss,
  getThemeLockedShellCornerPolicy,
} from '../config/ui/shellCornerPolicy.ts';

test('All 13 company brand IDs resolve non-empty WebP URLs and generate valid SVG fallback URIs', () => {
  const brandIds = Object.keys(COMPANY_BRAND_SPECS) as CompanyBrandId[];
  assert.equal(brandIds.length, 13);

  for (const id of brandIds) {
    const logoUrl = COMPANY_LOGOS[id];
    assert.ok(logoUrl.startsWith('https://'), `${id} should be valid HTTPS image URL`);

    const uri = buildCompanyLogoSvgDataUri(COMPANY_BRAND_SPECS[id]);
    assert.ok(uri.startsWith('data:image/svg+xml;charset=utf-8,'), `${id} fallback should be SVG data URI`);
    const decoded = decodeURIComponent(uri.replace('data:image/svg+xml;charset=utf-8,', ''));
    assert.ok(decoded.includes('<svg'), `${id} SVG must start cleanly`);
    assert.ok(decoded.includes('</svg>'), `${id} SVG must close cleanly`);
    assert.ok(decoded.includes(COMPANY_BRAND_SPECS[id].monogram), `${id} monogram missing`);
  }
});

test('matchCompanyBrandId maps Vietnamese & English brand hints accurately without 404 fallback gaps', () => {
  assert.equal(matchCompanyBrandId('Công ty Viễn thông MobiFone'), 'mobifone');
  assert.equal(matchCompanyBrandId('Viễn Liên V247'), 'v247');
  assert.equal(matchCompanyBrandId('Truyền hình Cáp HTVC'), 'htvc');
  assert.equal(matchCompanyBrandId('Công ty CP Băng thông Rộng LBC'), 'lbc');
  assert.equal(matchCompanyBrandId('ShopeePay / AirPay'), 'shopeepay');
  assert.equal(matchCompanyBrandId('Shopee Vietnam'), 'shopee');
  assert.equal(matchCompanyBrandId('Garena Vietnam Esports'), 'garena');
  assert.equal(matchCompanyBrandId('GCafe'), 'gcafe');
  assert.equal(matchCompanyBrandId('VED'), 'ved');
  assert.equal(matchCompanyBrandId('Prudential Vietnam'), 'prudential');
  assert.equal(matchCompanyBrandId('Ví MoMo - MService'), 'momo');
  assert.equal(matchCompanyBrandId('Finviet ECO'), 'finviet');
  assert.equal(matchCompanyBrandId('Power Service'), 'powerservice');
  assert.equal(resolveCompanyLogo('Unknown Brand'), COMPANY_LOGOS.powerservice);
  assert.ok(buildCompanyLogoSvgDataUri(COMPANY_BRAND_SPECS.momo).toLowerCase().includes('momo'));
});

test('Typography fluid scale preserves strict hierarchy (Display > H1 > H2 > H3 > H4 > Body > Caption)', () => {
  const parsePx = (pxStr: string) => parseFloat(pxStr.replace('px', ''));

  assert.ok(parsePx(TYPOGRAPHY_SCALE.display.desktop) > parsePx(TYPOGRAPHY_SCALE.h1.desktop));
  assert.ok(parsePx(TYPOGRAPHY_SCALE.h1.desktop) > parsePx(TYPOGRAPHY_SCALE.h2.desktop));
  assert.ok(parsePx(TYPOGRAPHY_SCALE.h2.desktop) > parsePx(TYPOGRAPHY_SCALE.h3.desktop));
  assert.ok(parsePx(TYPOGRAPHY_SCALE.h3.desktop) > parsePx(TYPOGRAPHY_SCALE.h4.desktop));
  assert.ok(parsePx(TYPOGRAPHY_SCALE.h4.desktop) > parsePx(TYPOGRAPHY_SCALE.body.desktop));
  assert.ok(parsePx(TYPOGRAPHY_SCALE.body.desktop) > parsePx(TYPOGRAPHY_SCALE.bodySmall.desktop));
  assert.ok(parsePx(TYPOGRAPHY_SCALE.bodySmall.desktop) > parsePx(TYPOGRAPHY_SCALE.caption.desktop));

  assert.ok(TYPOGRAPHY_SCALE.h3.fluidClamp.startsWith('clamp('));
  assert.ok(TYPOGRAPHY_SCALE.body.fluidClamp.startsWith('clamp('));
  assert.equal(TYPOGRAPHY_SCALE.input.desktop, '16px');
});

test('Viewport tier & token size resolution handle mobile, tablet, and desktop cleanly', () => {
  assert.equal(resolveViewportTier(390), 'mobile');
  assert.equal(resolveViewportTier(768), 'tablet');
  assert.equal(resolveViewportTier(1024), 'tablet');
  assert.equal(resolveViewportTier(1280), 'desktop');
  assert.equal(resolveViewportTier(1440), 'desktop');

  assert.equal(resolveTokenSizeForWidth(TYPOGRAPHY_SCALE.h1, 390), '22px');
  assert.equal(resolveTokenSizeForWidth(TYPOGRAPHY_SCALE.h1, 900), '26px');
  assert.equal(resolveTokenSizeForWidth(TYPOGRAPHY_SCALE.h1, 1440), '30px');
});

test('Locked shell corner policy hard-locks Header bottom-only & Footer top-only across all themes', () => {
  assert.equal(ALL_THEME_STYLE_MODES.length, 30);
  for (const mode of ALL_THEME_STYLE_MODES) {
    const policy = getThemeLockedShellCornerPolicy(mode);
    assert.equal(THEME_LOCKED_SHELL_CORNERS[mode], LOCKED_SHELL_CORNER_POLICY);
    assert.equal(policy.header.topLeft, '0px');
    assert.equal(policy.header.topRight, '0px');
    assert.equal(policy.header.bottomLeft, 'theme-custom');
    assert.equal(policy.header.bottomRight, 'theme-custom');
    assert.equal(policy.footer.topLeft, 'theme-custom');
    assert.equal(policy.footer.topRight, 'theme-custom');
    assert.equal(policy.footer.bottomLeft, '0px');
    assert.equal(policy.footer.bottomRight, '0px');
  }
  for (const radius of ['0px', '8px', '14px', '24px', '28px']) {
    const res = getLockedShellCornerRadiusCss(radius);
    assert.equal(res.headerTopLeft, '0px');
    assert.equal(res.headerTopRight, '0px');
    assert.equal(res.headerBottomLeft, radius);
    assert.equal(res.headerBottomRight, radius);
    assert.equal(res.headerRadius, `0px 0px ${radius} ${radius}`);
    assert.equal(res.footerTopLeft, radius);
    assert.equal(res.footerTopRight, radius);
    assert.equal(res.footerBottomLeft, '0px');
    assert.equal(res.footerBottomRight, '0px');
    assert.equal(res.footerRadius, `${radius} ${radius} 0px 0px`);
  }
});
