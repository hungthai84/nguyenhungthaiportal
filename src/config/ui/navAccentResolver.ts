import type { CardStyleMode } from './theme.types';
import type { MaterialId } from './material.types';
import { resolveTheme } from './themeResolver';
import { parseHexRgb } from './themeRuntime';

export interface NavPillColorSpec {
  /** Resting & hover icon + title color (high contrast on button surface) */
  accent: string;
  /** Comma-separated RGB triplet for glow/focus-ring/alpha borders */
  rgb: string;
  /** Active pill gradient background */
  activeBg: string;
  /** WCAG-verified icon & title ink color on activeBg */
  activeInk: string;
}

export interface FooterRightPillColorSet {
  lang: NavPillColorSpec;
  appearance: NavPillColorSpec;
  wallpaper: NavPillColorSpec;
  pdf: NavPillColorSpec;
  ai: NavPillColorSpec;
  counterAccent: string;
}

/**
 * Calibrated 14-page Header semantic spectrum for LIGHT surfaces (WCAG AA+ on white/light glass).
 */
export const HEADER_14_LIGHT_COLORS: Record<number, string> = {
  0: '#4F46E5',  // Trang chủ (Indigo)
  1: '#2F55D4',  // Thư ngỏ (Royal Blue)
  2: '#1D68D8',  // Cá nhân (Cobalt)
  3: '#0E7EB3',  // Học vấn (Cerulean)
  6: '#0F8A8A',  // Kỹ năng (Teal)
  5: '#168772',  // Kinh nghiệm (Jade)
  8: '#1F8559',  // Hệ thống / Năng lực (Emerald)
  4: '#5B7C14',  // Dịch vụ (Olive Green)
  7: '#A6720C',  // Dự án (Warm Gold-Amber)
  9: '#BA6510',  // Phỏng vấn (Deep Tangerine)
  10: '#C84E1B', // Tử vi / Định hướng (Vermilion)
  11: '#C82850', // Kỷ niệm (Crimson Rose)
  16: '#B8286B', // Tài liệu PDF (Magenta)
  12: '#8B2EB0', // Liên hệ (Royal Violet)
};

/**
 * Calibrated 14-page Header semantic spectrum for DARK surfaces (WCAG AAA on dark glass/slate).
 */
export const HEADER_14_DARK_COLORS: Record<number, string> = {
  0: '#A5B4FC',  // Trang chủ
  1: '#93C5FD',  // Thư ngỏ
  2: '#7DD3FC',  // Cá nhân
  3: '#67E8F9',  // Học vấn
  6: '#5EEAD4',  // Kỹ năng
  5: '#6EE7B7',  // Kinh nghiệm
  8: '#86EFAC',  // Hệ thống / Năng lực
  4: '#BEF264',  // Dịch vụ
  7: '#FCD34D',  // Dự án
  9: '#FDBA74',  // Phỏng vấn
  10: '#FB923C', // Tử vi / Định hướng
  11: '#FDA4AF', // Kỷ niệm
  16: '#F472B6', // Tài liệu PDF
  12: '#D8B4FE', // Liên hệ
};

const FOOTER_UTILITY_LIGHT_COLORS = {
  lang: '#059669',
  appearance: '#4F46E5',
  wallpaper: '#D81B60',
  pdf: '#C85012',
  ai: '#0284C7',
} as const;

const FOOTER_UTILITY_DARK_COLORS = {
  lang: '#34D399',
  appearance: '#A5B4FC',
  wallpaper: '#FDA4AF',
  pdf: '#FDBA74',
  ai: '#38BDF8',
} as const;

export const MATERIAL_PILL_LIGHT_COLORS: Record<string, string> = {
  'dong-son-bronze': '#8B5E1A',
  'cowhide-leather': '#8B4513',
  'mica-fluent': '#0E7EB3',
  bento: '#168772',
  'soft-plastic': '#8B2EB0',
  mirror: '#334155',
};

export const MATERIAL_PILL_DARK_COLORS: Record<string, string> = {
  'dong-son-bronze': '#E2B857',
  'cowhide-leather': '#FDBA74',
  'mica-fluent': '#67E8F9',
  bento: '#6EE7B7',
  'soft-plastic': '#D8B4FE',
  mirror: '#CBD5E1',
};

/**
 * Mica Fluent 16-color Material spectrum (#F44336 .. #FF5722).
 */
export const MICA_FLUENT_16_HEADER_MAP: Record<number, string> = {
  0: '#3F51B5',  // Trang chủ (Indigo)
  1: '#2196F3',  // Thư ngỏ (Blue)
  2: '#03A9F4',  // Cá nhân (Light Blue)
  3: '#00BCD4',  // Học vấn (Cyan)
  6: '#009688',  // Kỹ năng (Teal)
  5: '#4CAF50',  // Kinh nghiệm (Green)
  8: '#8BC34A',  // Hệ thống (Light Green)
  4: '#CDDC39',  // Dịch vụ (Lime)
  7: '#FFC107',  // Dự án (Amber)
  9: '#FF9800',  // Phỏng vấn (Orange)
  10: '#FF5722', // Tử vi (Deep Orange)
  11: '#F44336', // Kỷ niệm (Red)
  16: '#E91E63', // Tài liệu PDF (Pink)
  12: '#9C27B0', // Liên hệ (Purple)
};

export const MICA_FLUENT_16_MATERIAL_PILLS: Record<string, string> = {
  'dong-son-bronze': '#FFEB3B',
  'cowhide-leather': '#FF5722',
  'mica-fluent': '#2196F3',
  bento: '#009688',
  'soft-plastic': '#673AB7',
  mirror: '#E91E63',
};

export const MICA_FLUENT_16_FOOTER_UTILITIES = {
  lang: '#4CAF50',
  appearance: '#673AB7',
  wallpaper: '#E91E63',
  pdf: '#FF5722',
  ai: '#00BCD4',
} as const;

interface CraftedMaterialAccentPreset {
  lightAccent: string;
  darkAccent: string;
  lightActiveBg: string;
  darkActiveBg: string;
  lightActiveInk: string;
  darkActiveInk: string;
}

const CRAFTED_MATERIAL_ACCENTS: Record<string, CraftedMaterialAccentPreset> = {
  'dong-son-bronze': {
    lightAccent: '#8B5E1A',
    darkAccent: '#E2B857',
    lightActiveBg: 'linear-gradient(145deg, #B5822C 0%, #8B5E1A 55%, #5E3D0D 100%)',
    darkActiveBg: 'linear-gradient(145deg, #C79634 0%, #94661C 55%, #63420D 100%)',
    lightActiveInk: '#FFFDF5',
    darkActiveInk: '#FFFDF5',
  },
  'cowhide-leather': {
    lightAccent: '#8B4513',
    darkAccent: '#FDE68A',
    lightActiveBg: 'linear-gradient(145deg, #B45D1E 0%, #8B4513 55%, #6B320B 100%)',
    darkActiveBg: 'linear-gradient(145deg, #C4762A 0%, #8E4812 55%, #6B320B 100%)',
    lightActiveInk: '#FFFFFF',
    darkActiveInk: '#FFFFFF',
  },
  'walnut-wood': {
    lightAccent: '#7C4115',
    darkAccent: '#F5C478',
    lightActiveBg: 'linear-gradient(145deg, #A45A21 0%, #7C4115 55%, #5A2D0C 100%)',
    darkActiveBg: 'linear-gradient(145deg, #B46522 0%, #8B4513 55%, #632F0B 100%)',
    lightActiveInk: '#FFFFFF',
    darkActiveInk: '#FFFFFF',
  },
  'porcelain-ceramic': {
    lightAccent: '#1D4ED8',
    darkAccent: '#93C5FD',
    lightActiveBg: 'linear-gradient(145deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)',
    darkActiveBg: 'linear-gradient(145deg, #3B82F6 0%, #2563EB 50%, #1E40AF 100%)',
    lightActiveInk: '#FFFFFF',
    darkActiveInk: '#FFFFFF',
  },
  'brushed-metal': {
    lightAccent: '#334155',
    darkAccent: '#E2E8F0',
    lightActiveBg: 'linear-gradient(145deg, #475569 0%, #334155 55%, #1E293B 100%)',
    darkActiveBg: 'linear-gradient(145deg, #64748B 0%, #475569 55%, #334155 100%)',
    lightActiveInk: '#FFFFFF',
    darkActiveInk: '#FFFFFF',
  },
  'mirror-reflective': {
    lightAccent: '#1E293B',
    darkAccent: '#E2E8F0',
    lightActiveBg: 'linear-gradient(145deg, #334155 0%, #1E293B 55%, #0F172A 100%)',
    darkActiveBg: 'linear-gradient(145deg, #64748B 0%, #334155 55%, #1E293B 100%)',
    lightActiveInk: '#FFFFFF',
    darkActiveInk: '#FFFFFF',
  },
  'velvet-fabric': {
    lightAccent: '#9E3B68',
    darkAccent: '#F3CFA8',
    lightActiveBg: 'linear-gradient(145deg, #BE185D 0%, #9D174D 55%, #701A43 100%)',
    darkActiveBg: 'linear-gradient(145deg, #BE185D 0%, #9D174D 55%, #6B1139 100%)',
    lightActiveInk: '#FFFFFF',
    darkActiveInk: '#FFFFFF',
  },
  'marble-stone': {
    lightAccent: '#8C5E22',
    darkAccent: '#E5C687',
    lightActiveBg: 'linear-gradient(145deg, #B68D40 0%, #8C5E22 55%, #634115 100%)',
    darkActiveBg: 'linear-gradient(145deg, #B68D40 0%, #8C5E22 55%, #5C3D14 100%)',
    lightActiveInk: '#FFFFFF',
    darkActiveInk: '#FFFFFF',
  },
  'deep-ocean': {
    lightAccent: '#0B4DC8',
    darkAccent: '#38BDF8',
    lightActiveBg: 'linear-gradient(145deg, #2563EB 0%, #0B4DC8 55%, #07348A 100%)',
    darkActiveBg: 'linear-gradient(145deg, #0EA5E9 0%, #0284C7 55%, #0369A1 100%)',
    lightActiveInk: '#FFFFFF',
    darkActiveInk: '#FFFFFF',
  },
};

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [clampByte(r), clampByte(g), clampByte(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function shiftHex(hex: string, delta: number): string {
  const rgb = parseHexRgb(hex);
  if (!rgb) return hex;
  return rgbToHex(rgb.r + delta, rgb.g + delta, rgb.b + delta);
}

function mixWithWhite(hex: string, ratio: number): string {
  const rgb = parseHexRgb(hex);
  if (!rgb) return hex;
  return rgbToHex(
    rgb.r + (255 - rgb.r) * ratio,
    rgb.g + (255 - rgb.g) * ratio,
    rgb.b + (255 - rgb.b) * ratio
  );
}

export function getRelativeLuminance(hex: string): number {
  const rgb = parseHexRgb(hex);
  if (!rgb) return 0.2;
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b);
}

/**
 * Returns crisp WCAG-verified foreground ink ('#FFFFFF' or '#07111E') for any solid/gradient fill hex.
 */
export function computeContrastInk(bgHex: string): '#FFFFFF' | '#07111E' {
  return getRelativeLuminance(bgHex) > 0.42 ? '#07111E' : '#FFFFFF';
}

function toRgbTriplet(hex: string, fallback = '79, 70, 229'): string {
  const rgb = parseHexRgb(hex);
  if (!rgb) return fallback;
  return `${rgb.r}, ${rgb.g}, ${rgb.b}`;
}

function ensureMicaAccentContrast(baseHex: string, isDark: boolean): string {
  const rgb = parseHexRgb(baseHex);
  if (!rgb) return baseHex;
  let { r, g, b } = rgb;
  let hex = rgbToHex(r, g, b);
  let lum = getRelativeLuminance(hex);

  if (isDark) {
    let step = 0;
    while (lum < 0.31 && step < 12) {
      r = r + (255 - r) * 0.16;
      g = g + (255 - g) * 0.16;
      b = b + (255 - b) * 0.16;
      hex = rgbToHex(r, g, b);
      lum = getRelativeLuminance(hex);
      step++;
    }
  } else {
    let step = 0;
    while (lum > 0.27 && step < 16) {
      r = r * 0.84;
      g = g * 0.84;
      b = b * 0.84;
      hex = rgbToHex(r, g, b);
      lum = getRelativeLuminance(hex);
      step++;
    }
  }
  return hex;
}

function buildMica16Spec(baseHex: string, isDark: boolean): NavPillColorSpec {
  const accent = ensureMicaAccentContrast(baseHex, isDark);
  const rgb = toRgbTriplet(baseHex);
  const lightStop = shiftHex(baseHex, 18);
  const darkStop = shiftHex(baseHex, -20);
  const activeBg = `linear-gradient(135deg, ${lightStop} 0%, ${baseHex} 55%, ${darkStop} 100%)`;
  const activeInk: '#FFFFFF' | '#07111E' = getRelativeLuminance(baseHex) > 0.36 ? '#07111E' : '#FFFFFF';
  return {
    accent,
    rgb,
    activeBg,
    activeInk,
  };
}

function buildSpectrumSpec(
  lightHex: string,
  darkHex: string,
  isDark: boolean,
  _isMicaFluent = false
): NavPillColorSpec {
  const accent = isDark ? darkHex : lightHex;
  const rgb = toRgbTriplet(accent);

  // Build active pill gradient from each page's distinct modern 14-color base hex so all 14 modern colors shine cleanly in both Light & Dark
  const lightStop = shiftHex(lightHex, 24);
  const darkStop = shiftHex(lightHex, -26);
  const activeBg = `linear-gradient(135deg, ${lightStop} 0%, ${lightHex} 55%, ${darkStop} 100%)`;
  const activeInk = computeContrastInk(lightHex);

  return {
    accent,
    rgb,
    activeBg,
    activeInk,
  };
}

function buildCraftedSpec(preset: CraftedMaterialAccentPreset, isDark: boolean): NavPillColorSpec {
  const accent = isDark ? preset.darkAccent : preset.lightAccent;
  return {
    accent,
    rgb: toRgbTriplet(accent),
    activeBg: isDark ? preset.darkActiveBg : preset.lightActiveBg,
    activeInk: isDark ? preset.darkActiveInk : preset.lightActiveInk,
  };
}

function buildCustomPrimarySpec(customPrimaryHex: string, isDark: boolean): NavPillColorSpec {
  const rgbObj = parseHexRgb(customPrimaryHex);
  const cleanHex = rgbObj ? rgbToHex(rgbObj.r, rgbObj.g, rgbObj.b) : '#4F46E5';
  const lum = getRelativeLuminance(cleanHex);
  // Ensure resting accent is bright enough on Dark surfaces and dark enough on Light surfaces
  const accent = isDark
    ? lum < 0.35
      ? mixWithWhite(cleanHex, 0.42)
      : cleanHex
    : lum > 0.55
      ? shiftHex(cleanHex, -65)
      : cleanHex;
  const lightStop = shiftHex(cleanHex, 20);
  const darkStop = shiftHex(cleanHex, -24);
  return {
    accent,
    rgb: toRgbTriplet(accent),
    activeBg: `linear-gradient(135deg, ${lightStop} 0%, ${cleanHex} 55%, ${darkStop} 100%)`,
    activeInk: computeContrastInk(cleanHex),
  };
}

/**
 * Resolves the effective visual family driving navigation button accents.
 * Prioritizes the active UMS Material ID so material switches immediately sync Header & Footer accents.
 */
export function resolveEffectiveNavFamily(
  materialId?: MaterialId | null,
  cardStyle?: CardStyleMode | null
): string {
  if (materialId) return materialId;
  if (cardStyle) return resolveTheme(cardStyle).familyId;
  return 'dong-son-bronze';
}

export function resolveHeaderNavPillColors(params: {
  pageId: number;
  materialId?: MaterialId | null;
  cardStyle?: CardStyleMode | null;
  isDark: boolean;
  customPrimaryColor?: string | null;
}): NavPillColorSpec {
  const { pageId, materialId, cardStyle, isDark, customPrimaryColor } = params;
  const effectiveFamily = resolveEffectiveNavFamily(materialId, cardStyle);

  const hasCustomPrimary =
    typeof customPrimaryColor === 'string' &&
    customPrimaryColor !== 'default' &&
    Boolean(parseHexRgb(customPrimaryColor));

  const craftedPreset = CRAFTED_MATERIAL_ACCENTS[effectiveFamily];
  if (craftedPreset) {
    if (hasCustomPrimary && customPrimaryColor) {
      return buildCustomPrimarySpec(customPrimaryColor, isDark);
    }
    return buildCraftedSpec(craftedPreset, isDark);
  }

  if (effectiveFamily === 'mica-fluent') {
    if (hasCustomPrimary && customPrimaryColor) {
      return buildCustomPrimarySpec(customPrimaryColor, isDark);
    }
    const baseHex = MICA_FLUENT_16_HEADER_MAP[pageId] || '#2196F3';
    return buildMica16Spec(baseHex, isDark);
  }

  const lightHex = HEADER_14_LIGHT_COLORS[pageId] || '#4F46E5';
  const darkHex = HEADER_14_DARK_COLORS[pageId] || '#A5B4FC';
  return buildSpectrumSpec(lightHex, darkHex, isDark, false);
}

export function resolveMaterialNavPillColors(params: {
  presetId: string;
  materialId?: MaterialId | null;
  cardStyle?: CardStyleMode | null;
  isDark: boolean;
  customPrimaryColor?: string | null;
}): NavPillColorSpec {
  const { presetId, materialId, cardStyle, isDark, customPrimaryColor } = params;
  const effectiveFamily = resolveEffectiveNavFamily(materialId, cardStyle);

  const hasCustomPrimary =
    typeof customPrimaryColor === 'string' &&
    customPrimaryColor !== 'default' &&
    Boolean(parseHexRgb(customPrimaryColor));

  const craftedPreset = CRAFTED_MATERIAL_ACCENTS[effectiveFamily];
  if (craftedPreset) {
    if (hasCustomPrimary && customPrimaryColor) {
      return buildCustomPrimarySpec(customPrimaryColor, isDark);
    }
    return buildCraftedSpec(craftedPreset, isDark);
  }

  if (effectiveFamily === 'mica-fluent') {
    if (hasCustomPrimary && customPrimaryColor) {
      return buildCustomPrimarySpec(customPrimaryColor, isDark);
    }
    const baseHex = MICA_FLUENT_16_MATERIAL_PILLS[presetId] || '#2196F3';
    return buildMica16Spec(baseHex, isDark);
  }

  const lightHex = MATERIAL_PILL_LIGHT_COLORS[presetId] || '#4F46E5';
  const darkHex = MATERIAL_PILL_DARK_COLORS[presetId] || '#A5B4FC';
  return buildSpectrumSpec(lightHex, darkHex, isDark, false);
}



interface FooterMaterialUtilityPalette {
  lang: [string, string];
  wallpaper: [string, string];
  appearance: [string, string];
  pdf: [string, string];
  ai: [string, string];
}

const FOOTER_MATERIAL_UTILITIES: Record<string, FooterMaterialUtilityPalette> = {
  'dong-son-bronze': {
    lang: ['#0D9488', '#2DD4BF'],
    wallpaper: ['#D97706', '#FBBF24'],
    appearance: ['#8B5E1A', '#E2B857'],
    pdf: ['#C2410C', '#FB923C'],
    ai: ['#059669', '#34D399'],
  },
  'cowhide-leather': {
    lang: ['#16A34A', '#4ADE80'],
    wallpaper: ['#D97706', '#FBBF24'],
    appearance: ['#8B4513', '#FDE68A'],
    pdf: ['#C2410C', '#FB923C'],
    ai: ['#0284C7', '#38BDF8'],
  },
  'walnut-wood': {
    lang: ['#16A34A', '#4ADE80'],
    wallpaper: ['#D97706', '#FBBF24'],
    appearance: ['#7C4115', '#F5C478'],
    pdf: ['#C2410C', '#FB923C'],
    ai: ['#0284C7', '#38BDF8'],
  },
  'porcelain-ceramic': {
    lang: ['#2563EB', '#60A5FA'],
    wallpaper: ['#4F46E5', '#818CF8'],
    appearance: ['#1D4ED8', '#93C5FD'],
    pdf: ['#0284C7', '#38BDF8'],
    ai: ['#1E40AF', '#3B82F6'],
  },
  'brushed-metal': {
    lang: ['#0EA5E9', '#38BDF8'],
    wallpaper: ['#E11D48', '#FDA4AF'],
    appearance: ['#334155', '#E2E8F0'],
    pdf: ['#D97706', '#FCD34D'],
    ai: ['#2563EB', '#93C5FD'],
  },
  'mirror-reflective': {
    lang: ['#0EA5E9', '#38BDF8'],
    wallpaper: ['#E11D48', '#FDA4AF'],
    appearance: ['#1E293B', '#CBD5E1'],
    pdf: ['#D97706', '#FCD34D'],
    ai: ['#2563EB', '#93C5FD'],
  },
  'velvet-fabric': {
    lang: ['#059669', '#34D399'],
    wallpaper: ['#E11D48', '#FB7185'],
    appearance: ['#9E3B68', '#F3CFA8'],
    pdf: ['#DB2777', '#F472B6'],
    ai: ['#7C3AED', '#A78BFA'],
  },
  'marble-stone': {
    lang: ['#0D9488', '#2DD4BF'],
    wallpaper: ['#D97706', '#FDE047'],
    appearance: ['#8C5E22', '#E5C687'],
    pdf: ['#C2410C', '#FB923C'],
    ai: ['#0284C7', '#38BDF8'],
  },
  'deep-ocean': {
    lang: ['#059669', '#34D399'],
    wallpaper: ['#0EA5E9', '#38BDF8'],
    appearance: ['#0B4DC8', '#38BDF8'],
    pdf: ['#F59E0B', '#FCD34D'],
    ai: ['#2563EB', '#60A5FA'],
  },
};

function buildUtilitySpec(lightHex: string, darkHex: string, isDark: boolean): NavPillColorSpec {
  const accent = isDark ? darkHex : lightHex;
  const rgb = toRgbTriplet(accent);
  const lightStop = shiftHex(lightHex, 24);
  const darkStop = shiftHex(lightHex, -26);
  const activeBg = `linear-gradient(135deg, ${lightStop} 0%, ${lightHex} 55%, ${darkStop} 100%)`;
  const activeInk = computeContrastInk(lightHex);
  return { accent, rgb, activeBg, activeInk };
}

export function resolveFooterRightPillColors(params: {
  materialId?: MaterialId | null;
  cardStyle?: CardStyleMode | null;
  isDark: boolean;
  customPrimaryColor?: string | null;
}): FooterRightPillColorSet {
  const { materialId, cardStyle, isDark, customPrimaryColor } = params;
  const effectiveFamily = resolveEffectiveNavFamily(materialId, cardStyle);

  const hasCustomPrimary =
    typeof customPrimaryColor === 'string' &&
    customPrimaryColor !== 'default' &&
    Boolean(parseHexRgb(customPrimaryColor));

  if (effectiveFamily === 'mica-fluent' && !hasCustomPrimary) {
    const lang = buildMica16Spec(MICA_FLUENT_16_FOOTER_UTILITIES.lang, isDark);
    const wallpaper = buildMica16Spec(MICA_FLUENT_16_FOOTER_UTILITIES.wallpaper, isDark);
    const appearance = buildMica16Spec(MICA_FLUENT_16_FOOTER_UTILITIES.appearance, isDark);
    const pdf = buildMica16Spec(MICA_FLUENT_16_FOOTER_UTILITIES.pdf, isDark);
    const ai = buildMica16Spec(MICA_FLUENT_16_FOOTER_UTILITIES.ai, isDark);
    return {
      lang,
      wallpaper,
      appearance,
      pdf,
      ai,
      counterAccent: appearance.accent,
    };
  }

  const palette = FOOTER_MATERIAL_UTILITIES[effectiveFamily];
  if (palette && !hasCustomPrimary) {
    const lang = buildUtilitySpec(palette.lang[0], palette.lang[1], isDark);
    const wallpaper = buildUtilitySpec(palette.wallpaper[0], palette.wallpaper[1], isDark);
    const appearance = buildUtilitySpec(palette.appearance[0], palette.appearance[1], isDark);
    const pdf = buildUtilitySpec(palette.pdf[0], palette.pdf[1], isDark);
    const ai = buildUtilitySpec(palette.ai[0], palette.ai[1], isDark);
    return {
      lang,
      wallpaper,
      appearance,
      pdf,
      ai,
      counterAccent: appearance.accent,
    };
  }

  const lang = buildSpectrumSpec(
    FOOTER_UTILITY_LIGHT_COLORS.lang,
    FOOTER_UTILITY_DARK_COLORS.lang,
    isDark
  );
  const appearance = buildSpectrumSpec(
    FOOTER_UTILITY_LIGHT_COLORS.appearance,
    FOOTER_UTILITY_DARK_COLORS.appearance,
    isDark
  );
  const wallpaper = buildSpectrumSpec(
    FOOTER_UTILITY_LIGHT_COLORS.wallpaper,
    FOOTER_UTILITY_DARK_COLORS.wallpaper,
    isDark
  );
  const pdf = buildSpectrumSpec(
    FOOTER_UTILITY_LIGHT_COLORS.pdf,
    FOOTER_UTILITY_DARK_COLORS.pdf,
    isDark
  );
  const ai = buildSpectrumSpec(
    FOOTER_UTILITY_LIGHT_COLORS.ai,
    FOOTER_UTILITY_DARK_COLORS.ai,
    isDark
  );

  const counterAccent =
    hasCustomPrimary && customPrimaryColor
      ? buildCustomPrimarySpec(customPrimaryColor, isDark).accent
      : appearance.accent;

  return {
    lang,
    appearance,
    wallpaper,
    pdf,
    ai,
    counterAccent,
  };
}

/**
 * Helper converting a NavPillColorSpec into CSS custom properties ready for inline `style`.
 */
export function toNavPillCssVars(spec: NavPillColorSpec): Record<string, string> {
  return {
    '--nav-pill-accent': spec.accent,
    '--nav-pill-rgb': spec.rgb,
    '--nav-pill-active-bg': spec.activeBg,
    '--nav-pill-active-ink': spec.activeInk,
  };
}
