import type {
  ActiveThemeFamilyId,
  CardEffectMode,
  SurfaceDepthMode,
  ThemeButtonsConfig,
  ThemeCapabilities,
  ThemeCircleStageConfig,
  ThemeColorPalette,
  ThemeColorPalettePatch,
  ThemeComponentPresetsConfig,
  ThemeEffectId,
  ThemeMechanismMode,
  ThemePaletteKind,
  ThemeRuntimeTokens,
  ThemeSurfaceKind,
  ThemeWeatherCardConfig,
  ThemeWeatherIconPalette,
} from './theme.types.ts';

export interface ThemeAcousticPreset {
  oscType: 'sine' | 'triangle' | 'square' | 'sawtooth';
  pitchScale: number;
  tapStartFreq: number;
  tapEndFreq: number;
  tapDur: number;
  popStartFreq: number;
  popEndFreq: number;
  chimeNotes: [number, number, number];
  flipNotes: [number, number];
}

export interface ThemeFooterAccentSet {
  langPillAccent: string;
  appearancePillAccent: string;
  wallpaperPillAccent: string;
  pdfPillAccent?: string;
  aiPillAccent: string;
  rightPillAccent: string;
}

export interface ThemeEffectDefinition {
  id: ThemeEffectId;
  surfaceKind: ThemeSurfaceKind;
  nativeSurfaceDepth: SurfaceDepthMode;
  defaultCardEffect: CardEffectMode;
  isMatteNeu: boolean;
  isBorderless: boolean;
  paletteKind: ThemePaletteKind;
  blurDefault: string;
  saturateDefault: string;
  capabilities: ThemeCapabilities;
  acousticLight: ThemeAcousticPreset;
  acousticDark: ThemeAcousticPreset;
  footerAccents: {
    light: ThemeFooterAccentSet;
    dark: ThemeFooterAccentSet;
  };
}

export const THEME_EFFECT_DEFINITIONS: Record<ThemeEffectId, ThemeEffectDefinition> = Object.freeze({
  'dong-son-bronze': {
    id: 'dong-son-bronze',
    surfaceKind: 'crafted',
    nativeSurfaceDepth: 'depth',
    defaultCardEffect: 'float',
    isMatteNeu: false,
    isBorderless: false,
    paletteKind: 'family-spectrum',
    blurDefault: '0px',
    saturateDefault: '100%',
    capabilities: {
      blur: false,
      glass: false,
      shadow: true,
      glow: false,
      texture: true,
      animation: true,
      customization: true,
    },
    acousticLight: {
      oscType: 'sine',
      pitchScale: 0.92,
      tapStartFreq: 540,
      tapEndFreq: 310,
      tapDur: 0.052,
      popStartFreq: 420,
      popEndFreq: 820,
      chimeNotes: [587, 784, 1047],
      flipNotes: [392, 587],
    },
    acousticDark: {
      oscType: 'sine',
      pitchScale: 0.80,
      tapStartFreq: 460,
      tapEndFreq: 240,
      tapDur: 0.058,
      popStartFreq: 360,
      popEndFreq: 690,
      chimeNotes: [494, 659, 880],
      flipNotes: [330, 494],
    },
    footerAccents: {
      light: {
        langPillAccent: '#8B5E1A',
        appearancePillAccent: '#8B5E1A',
        wallpaperPillAccent: '#8B5E1A',
        aiPillAccent: '#8B5E1A',
        rightPillAccent: '#8B5E1A',
      },
      dark: {
        langPillAccent: '#E2B857',
        appearancePillAccent: '#E2B857',
        wallpaperPillAccent: '#E2B857',
        aiPillAccent: '#E2B857',
        rightPillAccent: '#E2B857',
      },
    },
  },
  'liquid-glass': {
    id: 'liquid-glass',
    surfaceKind: 'glass',
    nativeSurfaceDepth: 'depth',
    defaultCardEffect: 'shine',
    isMatteNeu: false,
    isBorderless: false,
    paletteKind: 'letter-14',
    blurDefault: '22px',
    saturateDefault: '210%',
    capabilities: {
      blur: true,
      glass: true,
      shadow: true,
      glow: true,
      texture: false,
      animation: true,
      customization: true,
    },
    acousticLight: {
      oscType: 'sine',
      pitchScale: 1.0,
      tapStartFreq: 920,
      tapEndFreq: 560,
      tapDur: 0.045,
      popStartFreq: 640,
      popEndFreq: 1280,
      chimeNotes: [1240, 1620, 2040],
      flipNotes: [540, 810],
    },
    acousticDark: {
      oscType: 'sine',
      pitchScale: 0.88,
      tapStartFreq: 780,
      tapEndFreq: 460,
      tapDur: 0.05,
      popStartFreq: 520,
      popEndFreq: 1040,
      chimeNotes: [1040, 1380, 1760],
      flipNotes: [460, 690],
    },
    footerAccents: {
      light: {
        langPillAccent: '#007AFF',
        appearancePillAccent: '#5856D6',
        wallpaperPillAccent: '#0EA5E9',
        aiPillAccent: '#0066CC',
        rightPillAccent: 'var(--color-primary)',
      },
      dark: {
        langPillAccent: '#64D2FF',
        appearancePillAccent: '#5E5CE6',
        wallpaperPillAccent: '#38BDF8',
        aiPillAccent: '#0A84FF',
        rightPillAccent: 'var(--color-primary)',
      },
    },
  },
  'cowhide-leather': {
    id: 'cowhide-leather',
    surfaceKind: 'crafted',
    nativeSurfaceDepth: 'depth',
    defaultCardEffect: 'float',
    isMatteNeu: false,
    isBorderless: false,
    paletteKind: 'family-spectrum',
    blurDefault: '0px',
    saturateDefault: '100%',
    capabilities: {
      blur: false,
      glass: false,
      shadow: true,
      glow: false,
      texture: true,
      animation: true,
      customization: true,
    },
    acousticLight: {
      oscType: 'triangle',
      pitchScale: 0.84,
      tapStartFreq: 480,
      tapEndFreq: 260,
      tapDur: 0.048,
      popStartFreq: 380,
      popEndFreq: 700,
      chimeNotes: [620, 810, 1020],
      flipNotes: [360, 540],
    },
    acousticDark: {
      oscType: 'triangle',
      pitchScale: 0.72,
      tapStartFreq: 420,
      tapEndFreq: 210,
      tapDur: 0.055,
      popStartFreq: 340,
      popEndFreq: 620,
      chimeNotes: [520, 680, 860],
      flipNotes: [330, 495],
    },
    footerAccents: {
      light: {
        langPillAccent: '#9A4B16',
        appearancePillAccent: '#9A4B16',
        wallpaperPillAccent: '#9A4B16',
        aiPillAccent: '#9A4B16',
        rightPillAccent: '#9A4B16',
      },
      dark: {
        langPillAccent: '#E5B87E',
        appearancePillAccent: '#E5B87E',
        wallpaperPillAccent: '#E5B87E',
        aiPillAccent: '#E5B87E',
        rightPillAccent: '#E5B87E',
      },
    },
  },
  'walnut-wood': {
    id: 'walnut-wood',
    surfaceKind: 'crafted',
    nativeSurfaceDepth: 'depth',
    defaultCardEffect: 'float',
    isMatteNeu: false,
    isBorderless: false,
    paletteKind: 'letter-14',
    blurDefault: '0px',
    saturateDefault: '100%',
    capabilities: {
      blur: false,
      glass: false,
      shadow: true,
      glow: false,
      texture: true,
      animation: true,
      customization: true,
    },
    acousticLight: {
      oscType: 'triangle',
      pitchScale: 0.8,
      tapStartFreq: 440,
      tapEndFreq: 230,
      tapDur: 0.046,
      popStartFreq: 350,
      popEndFreq: 640,
      chimeNotes: [580, 760, 960],
      flipNotes: [340, 510],
    },
    acousticDark: {
      oscType: 'triangle',
      pitchScale: 0.68,
      tapStartFreq: 380,
      tapEndFreq: 185,
      tapDur: 0.052,
      popStartFreq: 310,
      popEndFreq: 560,
      chimeNotes: [480, 640, 820],
      flipNotes: [310, 465],
    },
    footerAccents: {
      light: {
        langPillAccent: '#92400E',
        appearancePillAccent: '#92400E',
        wallpaperPillAccent: '#92400E',
        aiPillAccent: '#92400E',
        rightPillAccent: '#92400E',
      },
      dark: {
        langPillAccent: '#F5C478',
        appearancePillAccent: '#F5C478',
        wallpaperPillAccent: '#F5C478',
        aiPillAccent: '#F5C478',
        rightPillAccent: '#F5C478',
      },
    },
  },
  'deep-ocean': {
    id: 'deep-ocean',
    surfaceKind: 'glass',
    nativeSurfaceDepth: 'depth',
    defaultCardEffect: 'glow',
    isMatteNeu: false,
    isBorderless: false,
    paletteKind: 'letter-14',
    blurDefault: '18px',
    saturateDefault: '150%',
    capabilities: {
      blur: true,
      glass: true,
      shadow: true,
      glow: true,
      texture: false,
      animation: true,
      customization: true,
    },
    acousticLight: {
      oscType: 'sine',
      pitchScale: 1.06,
      tapStartFreq: 680,
      tapEndFreq: 980,
      tapDur: 0.052,
      popStartFreq: 560,
      popEndFreq: 1120,
      chimeNotes: [1040, 1360, 1740],
      flipNotes: [500, 760],
    },
    acousticDark: {
      oscType: 'sine',
      pitchScale: 0.82,
      tapStartFreq: 560,
      tapEndFreq: 860,
      tapDur: 0.06,
      popStartFreq: 480,
      popEndFreq: 980,
      chimeNotes: [880, 1180, 1520],
      flipNotes: [420, 660],
    },
    footerAccents: {
      light: {
        langPillAccent: '#1951FC',
        appearancePillAccent: '#1951FC',
        wallpaperPillAccent: '#1951FC',
        aiPillAccent: '#1951FC',
        rightPillAccent: '#1951FC',
      },
      dark: {
        langPillAccent: '#38BDF8',
        appearancePillAccent: '#38BDF8',
        wallpaperPillAccent: '#38BDF8',
        aiPillAccent: '#38BDF8',
        rightPillAccent: '#38BDF8',
      },
    },
  },
  'neumorphism-soft-ui': {
    id: 'neumorphism-soft-ui',
    surfaceKind: 'matte-neu',
    nativeSurfaceDepth: 'depth',
    defaultCardEffect: 'float',
    isMatteNeu: true,
    isBorderless: true,
    paletteKind: 'letter-14',
    blurDefault: '0px',
    saturateDefault: '100%',
    capabilities: {
      blur: false,
      glass: false,
      shadow: true,
      glow: false,
      texture: false,
      animation: true,
      customization: true,
    },
    acousticLight: {
      oscType: 'sine',
      pitchScale: 0.94,
      tapStartFreq: 680,
      tapEndFreq: 440,
      tapDur: 0.042,
      popStartFreq: 540,
      popEndFreq: 960,
      chimeNotes: [980, 1280, 1620],
      flipNotes: [480, 720],
    },
    acousticDark: {
      oscType: 'sine',
      pitchScale: 0.84,
      tapStartFreq: 590,
      tapEndFreq: 380,
      tapDur: 0.046,
      popStartFreq: 460,
      popEndFreq: 840,
      chimeNotes: [840, 1120, 1440],
      flipNotes: [420, 630],
    },
    footerAccents: {
      light: {
        langPillAccent: '#059669',
        appearancePillAccent: '#4F46E5',
        wallpaperPillAccent: '#E11D48',
        aiPillAccent: '#0284C7',
        rightPillAccent: 'var(--color-primary)',
      },
      dark: {
        langPillAccent: '#34D399',
        appearancePillAccent: '#818CF8',
        wallpaperPillAccent: '#FB7185',
        aiPillAccent: '#38BDF8',
        rightPillAccent: 'var(--color-primary)',
      },
    },
  },
  'flat-soft-ui': {
    id: 'flat-soft-ui',
    surfaceKind: 'flat',
    nativeSurfaceDepth: 'flat',
    defaultCardEffect: 'static',
    isMatteNeu: false,
    isBorderless: false,
    paletteKind: 'letter-14',
    blurDefault: '0px',
    saturateDefault: '100%',
    capabilities: {
      blur: false,
      glass: false,
      shadow: false,
      glow: false,
      texture: false,
      animation: true,
      customization: true,
    },
    acousticLight: {
      oscType: 'sine',
      pitchScale: 0.96,
      tapStartFreq: 740,
      tapEndFreq: 510,
      tapDur: 0.036,
      popStartFreq: 580,
      popEndFreq: 1020,
      chimeNotes: [1060, 1340, 1680],
      flipNotes: [500, 740],
    },
    acousticDark: {
      oscType: 'sine',
      pitchScale: 0.86,
      tapStartFreq: 640,
      tapEndFreq: 430,
      tapDur: 0.038,
      popStartFreq: 490,
      popEndFreq: 880,
      chimeNotes: [920, 1180, 1480],
      flipNotes: [440, 650],
    },
    footerAccents: {
      light: {
        langPillAccent: '#059669',
        appearancePillAccent: '#7E22CE',
        wallpaperPillAccent: '#DB2777',
        aiPillAccent: '#0891B2',
        rightPillAccent: 'var(--color-primary)',
      },
      dark: {
        langPillAccent: '#34D399',
        appearancePillAccent: '#C084FC',
        wallpaperPillAccent: '#F472B6',
        aiPillAccent: '#22D3EE',
        rightPillAccent: 'var(--color-primary)',
      },
    },
  },
  'soft-elevated-ui': {
    id: 'soft-elevated-ui',
    surfaceKind: 'glass',
    nativeSurfaceDepth: 'depth',
    defaultCardEffect: 'float',
    isMatteNeu: false,
    isBorderless: false,
    paletteKind: 'letter-14',
    blurDefault: '18px',
    saturateDefault: '160%',
    capabilities: {
      blur: true,
      glass: true,
      shadow: true,
      glow: true,
      texture: false,
      animation: true,
      customization: true,
    },
    acousticLight: {
      oscType: 'sine',
      pitchScale: 1.02,
      tapStartFreq: 780,
      tapEndFreq: 540,
      tapDur: 0.036,
      popStartFreq: 620,
      popEndFreq: 1080,
      chimeNotes: [1100, 1380, 1740],
      flipNotes: [540, 780],
    },
    acousticDark: {
      oscType: 'sine',
      pitchScale: 0.9,
      tapStartFreq: 670,
      tapEndFreq: 450,
      tapDur: 0.038,
      popStartFreq: 520,
      popEndFreq: 920,
      chimeNotes: [960, 1220, 1520],
      flipNotes: [460, 680],
    },
    footerAccents: {
      light: {
        langPillAccent: '#059669',
        appearancePillAccent: '#7E22CE',
        wallpaperPillAccent: '#DB2777',
        aiPillAccent: '#0891B2',
        rightPillAccent: 'var(--color-primary)',
      },
      dark: {
        langPillAccent: '#34D399',
        appearancePillAccent: '#C084FC',
        wallpaperPillAccent: '#F472B6',
        aiPillAccent: '#22D3EE',
        rightPillAccent: 'var(--color-primary)',
      },
    },
  },
  'mica-fluent': {
    id: 'mica-fluent',
    surfaceKind: 'glass',
    nativeSurfaceDepth: 'depth',
    defaultCardEffect: 'tilt',
    isMatteNeu: false,
    isBorderless: false,
    paletteKind: 'letter-14',
    blurDefault: '20px',
    saturateDefault: '145%',
    capabilities: {
      blur: true,
      glass: true,
      shadow: true,
      glow: false,
      texture: false,
      animation: true,
      customization: true,
    },
    acousticLight: {
      oscType: 'triangle',
      pitchScale: 1.04,
      tapStartFreq: 860,
      tapEndFreq: 540,
      tapDur: 0.044,
      popStartFreq: 620,
      popEndFreq: 1180,
      chimeNotes: [1160, 1520, 1940],
      flipNotes: [520, 790],
    },
    acousticDark: {
      oscType: 'triangle',
      pitchScale: 0.9,
      tapStartFreq: 740,
      tapEndFreq: 460,
      tapDur: 0.046,
      popStartFreq: 520,
      popEndFreq: 980,
      chimeNotes: [980, 1280, 1640],
      flipNotes: [460, 690],
    },
    footerAccents: {
      light: {
        langPillAccent: '#059669',
        appearancePillAccent: '#0067C0',
        wallpaperPillAccent: '#2563EB',
        aiPillAccent: '#0891B2',
        rightPillAccent: '#4F46E5',
      },
      dark: {
        langPillAccent: '#34D399',
        appearancePillAccent: '#60CDFF',
        wallpaperPillAccent: '#38BDF8',
        aiPillAccent: '#22D3EE',
        rightPillAccent: '#818CF8',
      },
    },
  },
  'porcelain-ceramic': {
    id: 'porcelain-ceramic',
    surfaceKind: 'crafted',
    nativeSurfaceDepth: 'depth',
    defaultCardEffect: 'shine',
    isMatteNeu: false,
    isBorderless: false,
    paletteKind: 'family-spectrum',
    blurDefault: '0px',
    saturateDefault: '100%',
    capabilities: {
      blur: false,
      glass: false,
      shadow: true,
      glow: false,
      texture: true,
      animation: true,
      customization: true,
    },
    acousticLight: {
      oscType: 'sine',
      pitchScale: 1.08,
      tapStartFreq: 1120,
      tapEndFreq: 760,
      tapDur: 0.042,
      popStartFreq: 740,
      popEndFreq: 1420,
      chimeNotes: [1380, 1760, 2180],
      flipNotes: [620, 930],
    },
    acousticDark: {
      oscType: 'sine',
      pitchScale: 0.92,
      tapStartFreq: 960,
      tapEndFreq: 640,
      tapDur: 0.046,
      popStartFreq: 620,
      popEndFreq: 1180,
      chimeNotes: [1180, 1520, 1880],
      flipNotes: [540, 810],
    },
    footerAccents: {
      light: {
        langPillAccent: '#1D4ED8',
        appearancePillAccent: '#1E3A8A',
        wallpaperPillAccent: '#C59B4E',
        aiPillAccent: '#1D4ED8',
        rightPillAccent: '#1D4ED8',
      },
      dark: {
        langPillAccent: '#60A5FA',
        appearancePillAccent: '#E2B86B',
        wallpaperPillAccent: '#3B82F6',
        aiPillAccent: '#60A5FA',
        rightPillAccent: '#60A5FA',
      },
    },
  },
  'brushed-metal': {
    id: 'brushed-metal',
    surfaceKind: 'crafted',
    nativeSurfaceDepth: 'depth',
    defaultCardEffect: 'shine',
    isMatteNeu: false,
    isBorderless: false,
    paletteKind: 'family-spectrum',
    blurDefault: '0px',
    saturateDefault: '100%',
    capabilities: {
      blur: false,
      glass: false,
      shadow: true,
      glow: false,
      texture: true,
      animation: true,
      customization: true,
    },
    acousticLight: {
      oscType: 'triangle',
      pitchScale: 1.02,
      tapStartFreq: 980,
      tapEndFreq: 620,
      tapDur: 0.038,
      popStartFreq: 680,
      popEndFreq: 1260,
      chimeNotes: [1260, 1640, 2020],
      flipNotes: [580, 870],
    },
    acousticDark: {
      oscType: 'triangle',
      pitchScale: 0.88,
      tapStartFreq: 840,
      tapEndFreq: 520,
      tapDur: 0.042,
      popStartFreq: 560,
      popEndFreq: 1080,
      chimeNotes: [1080, 1400, 1740],
      flipNotes: [500, 750],
    },
    footerAccents: {
      light: {
        langPillAccent: '#3B526B',
        appearancePillAccent: '#5C6B7D',
        wallpaperPillAccent: '#B89E78',
        aiPillAccent: '#3B526B',
        rightPillAccent: '#3B526B',
      },
      dark: {
        langPillAccent: '#93B4D8',
        appearancePillAccent: '#C5CED9',
        wallpaperPillAccent: '#6884A3',
        aiPillAccent: '#93B4D8',
        rightPillAccent: '#93B4D8',
      },
    },
  },
  'velvet-fabric': {
    id: 'velvet-fabric',
    surfaceKind: 'crafted',
    nativeSurfaceDepth: 'depth',
    defaultCardEffect: 'float',
    isMatteNeu: false,
    isBorderless: false,
    paletteKind: 'family-spectrum',
    blurDefault: '0px',
    saturateDefault: '100%',
    capabilities: {
      blur: false,
      glass: false,
      shadow: true,
      glow: false,
      texture: true,
      animation: true,
      customization: true,
    },
    acousticLight: {
      oscType: 'sine',
      pitchScale: 0.86,
      tapStartFreq: 520,
      tapEndFreq: 310,
      tapDur: 0.052,
      popStartFreq: 420,
      popEndFreq: 780,
      chimeNotes: [720, 940, 1180],
      flipNotes: [390, 585],
    },
    acousticDark: {
      oscType: 'sine',
      pitchScale: 0.74,
      tapStartFreq: 440,
      tapEndFreq: 250,
      tapDur: 0.058,
      popStartFreq: 360,
      popEndFreq: 680,
      chimeNotes: [620, 810, 1020],
      flipNotes: [340, 510],
    },
    footerAccents: {
      light: {
        langPillAccent: '#9E3B68',
        appearancePillAccent: '#7D5BA6',
        wallpaperPillAccent: '#A67C62',
        aiPillAccent: '#9E3B68',
        rightPillAccent: '#9E3B68',
      },
      dark: {
        langPillAccent: '#E68AAE',
        appearancePillAccent: '#9D72E8',
        wallpaperPillAccent: '#38B28B',
        aiPillAccent: '#E68AAE',
        rightPillAccent: '#E68AAE',
      },
    },
  },
  'marble-stone': {
    id: 'marble-stone',
    surfaceKind: 'crafted',
    nativeSurfaceDepth: 'depth',
    defaultCardEffect: 'float',
    isMatteNeu: false,
    isBorderless: false,
    paletteKind: 'family-spectrum',
    blurDefault: '0px',
    saturateDefault: '100%',
    capabilities: {
      blur: false,
      glass: false,
      shadow: true,
      glow: false,
      texture: true,
      animation: true,
      customization: true,
    },
    acousticLight: {
      oscType: 'triangle',
      pitchScale: 0.96,
      tapStartFreq: 760,
      tapEndFreq: 480,
      tapDur: 0.044,
      popStartFreq: 560,
      popEndFreq: 1020,
      chimeNotes: [980, 1280, 1600],
      flipNotes: [480, 720],
    },
    acousticDark: {
      oscType: 'triangle',
      pitchScale: 0.82,
      tapStartFreq: 640,
      tapEndFreq: 390,
      tapDur: 0.048,
      popStartFreq: 480,
      popEndFreq: 880,
      chimeNotes: [840, 1100, 1380],
      flipNotes: [410, 615],
    },
    footerAccents: {
      light: {
        langPillAccent: '#9A6B2F',
        appearancePillAccent: '#6E6A63',
        wallpaperPillAccent: '#C5A880',
        aiPillAccent: '#9A6B2F',
        rightPillAccent: '#9A6B2F',
      },
      dark: {
        langPillAccent: '#D6AE66',
        appearancePillAccent: '#9EA8B6',
        wallpaperPillAccent: '#F0C987',
        aiPillAccent: '#D6AE66',
        rightPillAccent: '#D6AE66',
      },
    },
  },
});

export function getThemeEffectDefinition(effectId?: ThemeEffectId | ActiveThemeFamilyId): ThemeEffectDefinition {
  if (effectId && effectId in THEME_EFFECT_DEFINITIONS) {
    return THEME_EFFECT_DEFINITIONS[effectId as ThemeEffectId];
  }
  return THEME_EFFECT_DEFINITIONS['dong-son-bronze'];
}

export function getThemeAcousticPreset(
  effectId: ThemeEffectId | ActiveThemeFamilyId | undefined,
  isDark: boolean,
  isColorVariant = false
): ThemeAcousticPreset {
  const def = getThemeEffectDefinition(effectId);
  if (isColorVariant && def.id === 'flat-soft-ui') {
    return {
      oscType: 'sine',
      pitchScale: 1.0,
      tapStartFreq: 760,
      tapEndFreq: 520,
      tapDur: 0.036,
      popStartFreq: 560,
      popEndFreq: 1060,
      chimeNotes: [1040, 1360, 1720],
      flipNotes: [510, 760],
    };
  }
  return isDark ? def.acousticDark : def.acousticLight;
}

export function getThemeFooterAccents(
  effectOrFamilyId: ThemeEffectId | ActiveThemeFamilyId | undefined,
  isDark: boolean,
  paletteKind?: ThemePaletteKind
): ThemeFooterAccentSet {
  const def = getThemeEffectDefinition(effectOrFamilyId);
  const scheme = isDark ? 'dark' : 'light';
  const base = def.footerAccents[scheme];
  if (
    paletteKind === 'letter-14' &&
    def.id !== 'dong-son-bronze' &&
    def.id !== 'cowhide-leather' &&
    def.id !== 'walnut-wood' &&
    def.id !== 'deep-ocean' &&
    def.id !== 'porcelain-ceramic' &&
    def.id !== 'brushed-metal' &&
    def.id !== 'velvet-fabric' &&
    def.id !== 'marble-stone'
  ) {
    return {
      ...base,
      langPillAccent: isDark ? '#34D399' : '#059669',
      appearancePillAccent: isDark ? '#C084FC' : '#7E22CE',
      wallpaperPillAccent: isDark ? '#F472B6' : '#DB2777',
      pdfPillAccent: isDark ? '#60A5FA' : '#2563EB',
      aiPillAccent: isDark ? '#22D3EE' : '#0891B2',
    };
  }
  return base;
}

export function buildBaselineRuntimeTokens(
  effectId: ThemeEffectId,
  isDark: boolean,
  primaryHex: string,
  surfaceHex: string
): ThemeRuntimeTokens {
  const def = getThemeEffectDefinition(effectId);
  const isGlass = def.surfaceKind === 'glass';
  const palette = buildThemeColorPalette(effectId, isDark, isDark ? 'dark' : 'light', {
    primaryHex,
    surfaceHex,
  });
  return {
    appearance: isDark ? 'dark' : 'light',
    colors: {
      primary: palette.brand.primary,
      accent: palette.brand.accent,
      bg: palette.background.pageBg,
      bgSoft: palette.background.pageBgSecondary,
      surface: isGlass
        ? isDark
          ? 'rgba(20, 28, 46, 0.78)'
          : 'rgba(255, 255, 255, 0.78)'
        : palette.surface.surface,
      surfaceHover: isGlass
        ? isDark
          ? 'rgba(28, 38, 62, 0.86)'
          : 'rgba(255, 255, 255, 0.90)'
        : palette.surface.surfaceElevated,
      surfaceSubcard: isGlass
        ? isDark
          ? 'rgba(24, 34, 56, 0.72)'
          : 'rgba(255, 255, 255, 0.72)'
        : palette.surface.surfaceTertiary,
      surfaceChrome: isGlass
        ? isDark
          ? 'rgba(16, 24, 42, 0.82)'
          : 'rgba(255, 255, 255, 0.82)'
        : palette.surface.surfaceSecondary,
      heading: palette.text.textHeading,
      text: palette.text.textPrimary,
      textSecondary: palette.text.textSecondary,
      textMuted: palette.text.textMuted,
      border: palette.border.border,
      borderSubcard: palette.border.borderSubtle,
      focusRing: palette.interactive.focusRing,
      buttonGradient: palette.interactive.buttonPrimary,
      buttonText: palette.brand.primaryContrast,
    },
    material: {
      effectId,
      surfaceKind: def.surfaceKind,
      blur: def.blurDefault,
      saturate: def.saturateDefault,
      cardShadow: isDark
        ? '0 18px 40px -12px rgba(2, 6, 23, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.18)'
        : '0 16px 36px -10px rgba(15, 23, 42, 0.14), inset 0 1.5px 0 rgba(255, 255, 255, 0.88)',
      subcardShadow: isDark
        ? '0 8px 20px -6px rgba(2, 6, 23, 0.45)'
        : '0 8px 20px -6px rgba(15, 23, 42, 0.08)',
    },
    shape: {
      radiusDefault: 14,
    },
    motion: {
      transitionDuration: '280ms',
    },
    typography: {
      fontMain: 'Play',
      fontQuote: 'Dancing Script',
    },
  };
}

function buildWeatherIconPaletteForEffect(
  effectId: ThemeEffectId,
  isDark: boolean,
  mechanism: ThemeMechanismMode
): ThemeWeatherIconPalette {
  switch (effectId) {
    case 'dong-son-bronze':
      return {
        sunCoreStops: ['#FFFDF2', '#F5D67B', '#C79634', '#7C5312'],
        sunCoronaStop: isDark ? '#E2B857' : '#A87624',
        sunStroke: '#F0CF7B',
        cloudWarmStops: ['#FFFDF5', '#F3E5BF', '#C5A25A'],
        cloudCoolStops: ['#F7F4EA', '#E5D8BA', '#C5A25A'],
        boltStops: ['#FEF9C3', '#E2B857', '#8B5E1A'],
        boltStroke: '#FFFDF2',
        rainDrops: ['#F5D67B', '#C79634', '#8B5E1A'],
        ambientGlow: isDark ? 'rgba(226, 184, 87, 0.36)' : 'rgba(139, 94, 26, 0.24)',
        pedestalBg: isDark
          ? 'linear-gradient(145deg, rgba(58, 46, 22, 0.94) 0%, rgba(28, 23, 12, 0.98) 100%)'
          : 'linear-gradient(145deg, rgba(252, 247, 232, 0.96) 0%, rgba(235, 220, 182, 0.94) 100%)',
        pedestalBorder: isDark
          ? '1.5px solid rgba(226, 184, 87, 0.56)'
          : '1.5px solid rgba(139, 94, 26, 0.42)',
        pedestalShadow: isDark
          ? '0 8px 18px -4px rgba(5, 4, 1, 0.72), 0 3px 6px rgba(0,0,0,0.48), inset 0 1.5px 2px rgba(240, 207, 123, 0.34)'
          : '0 7px 14px -4px rgba(86, 62, 18, 0.24), 0 2px 5px rgba(86, 62, 18, 0.14), inset 0 1.5px 2px rgba(255, 252, 240, 0.94)',
        glyphShadow: 'drop-shadow(0 5px 8px rgba(42, 30, 8, 0.44))',
      };

    case 'cowhide-leather':
      return {
        sunCoreStops: ['#FFFBEB', '#FCD34D', '#D97706', '#92400E'],
        sunCoronaStop: isDark ? '#F59E0B' : '#D97706',
        sunStroke: '#FDE68A',
        cloudWarmStops: ['#FFFBF0', '#FDE68A', '#D9A05B'],
        cloudCoolStops: ['#FFF8EC', '#F5DEB3', '#C69C6D'],
        boltStops: ['#FEF3C7', '#F59E0B', '#B45309'],
        boltStroke: '#FDE68A',
        rainDrops: ['#FDE68A', '#F59E0B', '#D97706'],
        ambientGlow: isDark ? 'rgba(229, 184, 126, 0.36)' : 'rgba(154, 75, 22, 0.24)',
        pedestalBg: isDark
          ? 'linear-gradient(145deg, rgba(139, 90, 43, 0.92) 0%, rgba(82, 46, 16, 0.96) 100%)'
          : 'linear-gradient(145deg, rgba(255, 250, 240, 0.96) 0%, rgba(242, 226, 198, 0.94) 100%)',
        pedestalBorder: isDark
          ? '1.5px dashed rgba(245, 222, 179, 0.58)'
          : '1.5px dashed rgba(154, 75, 22, 0.42)',
        pedestalShadow: isDark
          ? '0 8px 16px -4px rgba(15, 7, 2, 0.65), 0 3px 6px rgba(0,0,0,0.45), inset 0 1.5px 2px rgba(255, 248, 220, 0.38)'
          : '0 7px 14px -4px rgba(120, 53, 15, 0.24), 0 2px 5px rgba(120, 53, 15, 0.14), inset 0 1.5px 2px rgba(255, 255, 255, 0.92)',
        glyphShadow: 'drop-shadow(0 5px 8px rgba(61, 33, 11, 0.42))',
      };

    case 'walnut-wood':
      return {
        sunCoreStops: ['#FFFBEB', '#FDE68A', '#D97706', '#78350F'],
        sunCoronaStop: '#F5C478',
        sunStroke: '#F5C478',
        cloudWarmStops: ['#FFFBF4', '#F5E9D6', '#D4A574'],
        cloudCoolStops: ['#FFFBF4', '#EFE1CC', '#C19A6B'],
        boltStops: ['#FEF9C3', '#F5C478', '#B45309'],
        boltStroke: '#FDE68A',
        rainDrops: ['#FDE68A', '#F5C478', '#B45309'],
        ambientGlow: isDark ? 'rgba(245, 196, 120, 0.34)' : 'rgba(146, 64, 14, 0.22)',
        pedestalBg: isDark
          ? 'linear-gradient(145deg, #4E2F1B 0%, #24140B 100%)'
          : 'linear-gradient(145deg, #FFFBF4 0%, #EADBC6 100%)',
        pedestalBorder: isDark
          ? '1.5px solid rgba(245, 196, 120, 0.55)'
          : '1.5px solid rgba(146, 64, 14, 0.35)',
        pedestalShadow: isDark
          ? '0 8px 16px -4px rgba(0, 0, 0, 0.72), 0 3px 6px rgba(0,0,0,0.5), inset 0 1.5px 2px rgba(245, 196, 120, 0.35)'
          : '0 7px 14px -4px rgba(120, 53, 15, 0.22), 0 2px 5px rgba(120, 53, 15, 0.12), inset 0 1.5px 2px rgba(255, 255, 255, 0.95)',
        glyphShadow: 'drop-shadow(0 5px 8px rgba(27, 16, 9, 0.45))',
      };

    case 'deep-ocean':
      return {
        sunCoreStops: ['#ECFEFF', '#FDE047', '#06B6D4', '#0284C7'],
        sunCoronaStop: '#38BDF8',
        sunStroke: '#BAE6FD',
        cloudWarmStops: ['#FFFFFF', '#E0F2FE', '#7DD3FC'],
        cloudCoolStops: ['#F0F9FF', '#BAE6FD', '#38BDF8'],
        boltStops: ['#E0F2FE', '#38BDF8', '#0284C7'],
        boltStroke: '#BAE6FD',
        rainDrops: ['#A5F3FC', '#38BDF8', '#0284C7'],
        ambientGlow: isDark ? 'rgba(56, 189, 248, 0.42)' : 'rgba(25, 81, 252, 0.28)',
        pedestalBg: isDark
          ? 'linear-gradient(145deg, rgba(14, 42, 82, 0.92) 0%, rgba(7, 20, 48, 0.96) 100%)'
          : 'linear-gradient(145deg, rgba(224, 242, 254, 0.96) 0%, rgba(186, 230, 253, 0.88) 100%)',
        pedestalBorder: isDark
          ? '1px solid rgba(56, 189, 248, 0.48)'
          : '1px solid rgba(25, 81, 252, 0.34)',
        pedestalShadow: isDark
          ? '0 8px 18px -4px rgba(2, 132, 199, 0.45), 0 0 12px rgba(56, 189, 248, 0.22), inset 0 1.5px 2px rgba(186, 230, 253, 0.38)'
          : '0 7px 14px -4px rgba(25, 81, 252, 0.24), 0 2px 6px rgba(14, 165, 233, 0.16), inset 0 1.5px 2px rgba(255, 255, 255, 0.95)',
        glyphShadow: 'drop-shadow(0 5px 9px rgba(3, 105, 161, 0.4))',
      };

    case 'neumorphism-soft-ui':
      return {
        sunCoreStops: ['#FEF9C3', '#FACC15', '#F59E0B', '#EA580C'],
        sunCoronaStop: isDark ? '#818CF8' : '#6366F1',
        sunStroke: isDark ? '#C7D2FE' : '#FDE68A',
        cloudWarmStops: isDark ? ['#F8FAFC', '#CBD5E1', '#94A3B8'] : ['#FFFFFF', '#E2E8F0', '#CBD5E1'],
        cloudCoolStops: isDark ? ['#E2E8F0', '#94A3B8', '#64748B'] : ['#FFFFFF', '#DCE4F0', '#B6C4D8'],
        boltStops: ['#FEF08A', '#F59E0B', '#D97706'],
        boltStroke: '#FEF9C3',
        rainDrops: ['#93C5FD', '#6366F1', '#4F46E5'],
        ambientGlow: isDark ? 'rgba(129, 140, 248, 0.3)' : 'rgba(79, 70, 229, 0.22)',
        pedestalBg: isDark ? '#202633' : '#E0E5EC',
        pedestalBorder: 'none',
        pedestalShadow: isDark
          ? '-4px -4px 8px rgba(46, 55, 74, 0.72), 4px 4px 8px rgba(12, 15, 22, 0.85), inset 0 1px 1px rgba(255, 255, 255, 0.08)'
          : '-4px -4px 8px rgba(255, 255, 255, 0.92), 4px 4px 8px rgba(163, 177, 198, 0.72), inset 0 1px 1px rgba(255, 255, 255, 0.65)',
        glyphShadow: isDark
          ? 'drop-shadow(0 4px 7px rgba(8, 11, 18, 0.68))'
          : 'drop-shadow(0 4px 6px rgba(100, 116, 139, 0.36))',
      };

    case 'flat-soft-ui': {
      const isColor = mechanism === 'color';
      const dark = isDark || isColor;
      return {
        sunCoreStops: ['#FFF9C4', '#FDE047', '#F97316', '#EA580C'],
        sunCoronaStop: isColor ? '#A855F7' : '#F59E0B',
        sunStroke: isColor ? '#E9D5FF' : '#FDE047',
        cloudWarmStops: ['#FFFFFF', '#F1F5F9', '#CBD5E1'],
        cloudCoolStops: ['#F8FAFC', '#E2E8F0', '#94A3B8'],
        boltStops: ['#FEF08A', '#FB923C', '#EC4899'],
        boltStroke: '#FFFFFF',
        rainDrops: isColor ? ['#38BDF8', '#8B5CF6', '#EC4899'] : ['#7DD3FC', '#38BDF8', '#0284C7'],
        ambientGlow: isColor
          ? 'rgba(139, 92, 246, 0.36)'
          : dark
            ? 'rgba(56, 189, 248, 0.28)'
            : 'rgba(79, 70, 229, 0.2)',
        pedestalBg: isColor
          ? 'linear-gradient(135deg, rgba(109, 40, 217, 0.92) 0%, rgba(14, 165, 233, 0.88) 100%)'
          : dark
            ? 'linear-gradient(145deg, #2B3648 0%, #1E293B 100%)'
            : 'linear-gradient(145deg, #FFFFFF 0%, #EEF2F7 100%)',
        pedestalBorder: isColor
          ? '1.5px solid rgba(255, 255, 255, 0.36)'
          : dark
            ? '1px solid rgba(148, 163, 184, 0.24)'
            : '1px solid rgba(148, 163, 184, 0.3)',
        pedestalShadow: isColor
          ? '0 7px 14px -4px rgba(109, 40, 217, 0.45), 0 2px 5px rgba(14, 165, 233, 0.25), inset 0 1.5px 1.5px rgba(255, 255, 255, 0.42)'
          : dark
            ? '0 6px 12px -3px rgba(2, 6, 23, 0.55), inset 0 1px 1px rgba(255, 255, 255, 0.14)'
            : '0 6px 12px -3px rgba(15, 23, 42, 0.14), inset 0 1.5px 1.5px rgba(255, 255, 255, 0.95)',
        glyphShadow: dark
          ? 'drop-shadow(0 4px 7px rgba(2, 6, 23, 0.5))'
          : 'drop-shadow(0 4px 6px rgba(15, 23, 42, 0.22))',
      };
    }

    case 'soft-elevated-ui':
      return {
        sunCoreStops: ['#FFF9C4', '#FDE047', '#F97316', '#EA580C'],
        sunCoronaStop: '#F59E0B',
        sunStroke: '#FDE047',
        cloudWarmStops: ['#FFFFFF', '#F1F5F9', '#CBD5E1'],
        cloudCoolStops: ['#F8FAFC', '#E2E8F0', '#94A3B8'],
        boltStops: ['#FEF08A', '#FB923C', '#EC4899'],
        boltStroke: '#FFFFFF',
        rainDrops: ['#7DD3FC', '#38BDF8', '#0284C7'],
        ambientGlow: isDark ? 'rgba(99, 102, 241, 0.34)' : 'rgba(79, 70, 229, 0.24)',
        pedestalBg: isDark
          ? 'linear-gradient(145deg, rgba(30, 41, 59, 0.80) 0%, rgba(19, 27, 42, 0.72) 100%)'
          : 'linear-gradient(145deg, rgba(255, 255, 255, 0.86) 0%, rgba(241, 245, 249, 0.72) 100%)',
        pedestalBorder: isDark
          ? '1px solid rgba(148, 163, 184, 0.28)'
          : '1px solid rgba(255, 255, 255, 0.88)',
        pedestalShadow: isDark
          ? '0 10px 24px -6px rgba(2, 6, 23, 0.62), inset 0 1.5px 0 rgba(255, 255, 255, 0.16)'
          : '0 10px 24px -6px rgba(15, 23, 42, 0.14), inset 0 1.5px 0 rgba(255, 255, 255, 0.96)',
        glyphShadow: isDark
          ? 'drop-shadow(0 4px 8px rgba(2, 6, 23, 0.56))'
          : 'drop-shadow(0 4px 7px rgba(15, 23, 42, 0.22))',
      };

    case 'mica-fluent':
      return {
        sunCoreStops: ['#FFF59D', '#FACC15', '#38BDF8', '#0067C0'],
        sunCoronaStop: isDark ? '#60CDFF' : '#0078D4',
        sunStroke: isDark ? '#BAE6FD' : '#E0F2FE',
        cloudWarmStops: isDark ? ['#E2E8F0', '#93C5FD', '#38BDF8'] : ['#FFFFFF', '#F0F7FF', '#DBEAFE'],
        cloudCoolStops: isDark ? ['#F8FAFC', '#BAE6FD', '#60CDFF'] : ['#FFFFFF', '#E0F2FE', '#BFDBFE'],
        boltStops: ['#FEF08A', '#60CDFF', '#0078D4'],
        boltStroke: '#E0F2FE',
        rainDrops: ['#93C5FD', '#38BDF8', '#0078D4'],
        ambientGlow: isDark ? 'rgba(96, 205, 255, 0.34)' : 'rgba(0, 120, 212, 0.22)',
        pedestalBg: isDark
          ? 'linear-gradient(145deg, rgba(24, 34, 58, 0.86) 0%, rgba(17, 24, 42, 0.90) 100%)'
          : 'linear-gradient(145deg, rgba(255, 255, 255, 0.88) 0%, rgba(234, 241, 251, 0.82) 100%)',
        pedestalBorder: isDark
          ? '1px solid rgba(96, 205, 255, 0.24)'
          : '1px solid rgba(255, 255, 255, 0.88)',
        pedestalShadow: isDark
          ? '0 7px 15px -4px rgba(2, 6, 23, 0.56), 0 0 10px rgba(96, 205, 255, 0.18), inset 0 1.5px 1.5px rgba(255, 255, 255, 0.20)'
          : '0 7px 14px -4px rgba(15, 23, 42, 0.14), 0 0 8px rgba(0, 120, 212, 0.14), inset 0 1.5px 1.5px rgba(255, 255, 255, 0.96)',
        glyphShadow: isDark
          ? 'drop-shadow(0 5px 8px rgba(2, 6, 23, 0.54))'
          : 'drop-shadow(0 4px 7px rgba(15, 23, 42, 0.22))',
      };

    case 'porcelain-ceramic':
      return {
        sunCoreStops: ['#FFFDF7', '#FDE68A', '#C59B4E', '#1D4ED8'],
        sunCoronaStop: isDark ? '#60A5FA' : '#1D4ED8',
        sunStroke: isDark ? '#E2B86B' : '#FDE68A',
        cloudWarmStops: isDark ? ['#EFF6FF', '#BFDBFE', '#60A5FA'] : ['#FFFFFF', '#F4F8FF', '#C9D9F2'],
        cloudCoolStops: isDark ? ['#DBEAFE', '#93C5FD', '#3B82F6'] : ['#FFFFFF', '#E6EFFD', '#93B4E8'],
        boltStops: ['#FEF9C3', '#E2B86B', '#C59B4E'],
        boltStroke: '#FFFDF7',
        rainDrops: isDark ? ['#93C5FD', '#60A5FA', '#3B82F6'] : ['#60A5FA', '#1D4ED8', '#1E3A8A'],
        ambientGlow: isDark ? 'rgba(96, 165, 250, 0.36)' : 'rgba(29, 78, 216, 0.22)',
        pedestalBg: isDark
          ? 'linear-gradient(145deg, #182C52 0%, #0F1D38 100%)'
          : 'linear-gradient(145deg, #FFFFFF 0%, #EEF4FD 100%)',
        pedestalBorder: isDark
          ? '1px solid rgba(96, 165, 250, 0.44)'
          : '1px solid rgba(29, 78, 216, 0.28)',
        pedestalShadow: isDark
          ? '0 8px 16px -4px rgba(3, 8, 20, 0.72), inset 0 1.5px 2px rgba(226, 184, 107, 0.30)'
          : '0 7px 14px -4px rgba(29, 78, 216, 0.16), inset 0 1.5px 2px rgba(255, 255, 255, 0.98)',
        glyphShadow: isDark
          ? 'drop-shadow(0 5px 8px rgba(3, 8, 20, 0.58))'
          : 'drop-shadow(0 4px 7px rgba(29, 78, 216, 0.24))',
      };

    case 'brushed-metal':
      return {
        sunCoreStops: ['#F8FAFC', '#FDE047', '#C8B89A', '#3B526B'],
        sunCoronaStop: isDark ? '#93B4D8' : '#3B526B',
        sunStroke: isDark ? '#C5CED9' : '#D5DEE8',
        cloudWarmStops: isDark ? ['#F1F5F9', '#C5CED9', '#6884A3'] : ['#FFFFFF', '#ECEFF3', '#8B99A8'],
        cloudCoolStops: isDark ? ['#E2E8F0', '#93B4D8', '#4E637A'] : ['#F5F7FA', '#D5DEE8', '#5C6B7D'],
        boltStops: ['#FEF08A', '#C8B89A', '#3B526B'],
        boltStroke: '#F8FAFC',
        rainDrops: isDark ? ['#C5CED9', '#93B4D8', '#6884A3'] : ['#8B99A8', '#5C6B7D', '#3B526B'],
        ambientGlow: isDark ? 'rgba(147, 180, 216, 0.36)' : 'rgba(59, 82, 107, 0.24)',
        pedestalBg: isDark
          ? 'linear-gradient(135deg, #28303C 0%, #1C2129 100%)'
          : 'linear-gradient(135deg, #F5F7FA 0%, #DCE3EC 100%)',
        pedestalBorder: isDark
          ? '1px solid rgba(147, 180, 216, 0.38)'
          : '1px solid rgba(92, 107, 125, 0.34)',
        pedestalShadow: isDark
          ? '0 8px 16px -4px rgba(9, 12, 16, 0.72), inset 0 1px 1px rgba(255, 255, 255, 0.22)'
          : '0 7px 14px -4px rgba(30, 41, 59, 0.18), inset 0 1.5px 1px rgba(255, 255, 255, 0.95)',
        glyphShadow: isDark
          ? 'drop-shadow(0 5px 8px rgba(9, 12, 16, 0.6))'
          : 'drop-shadow(0 4px 7px rgba(30, 41, 59, 0.26))',
      };

    case 'velvet-fabric':
      return {
        sunCoreStops: ['#FFFBEB', '#FDE68A', '#E68AAE', '#9E3B68'],
        sunCoronaStop: isDark ? '#E68AAE' : '#9E3B68',
        sunStroke: '#FDE68A',
        cloudWarmStops: isDark ? ['#FDF2F6', '#E68AAE', '#9D72E8'] : ['#FFFFFF', '#F9F2EE', '#C78DA7'],
        cloudCoolStops: isDark ? ['#FCE7F3', '#C4A1F5', '#38B28B'] : ['#FAF4F6', '#E8D5E8', '#7D5BA6'],
        boltStops: ['#FEF3C7', '#E5B869', '#9E3B68'],
        boltStroke: '#FFFBEB',
        rainDrops: isDark ? ['#E68AAE', '#38B28B', '#9D72E8'] : ['#C46890', '#9E3B68', '#7D5BA6'],
        ambientGlow: isDark ? 'rgba(230, 138, 174, 0.35)' : 'rgba(158, 59, 104, 0.24)',
        pedestalBg: isDark
          ? 'linear-gradient(145deg, #2D182A 0%, #1F111E 100%)'
          : 'linear-gradient(145deg, #FFF9FB 0%, #F2E4DE 100%)',
        pedestalBorder: isDark
          ? '1px solid rgba(230, 138, 174, 0.42)'
          : '1px solid rgba(158, 59, 104, 0.30)',
        pedestalShadow: isDark
          ? '0 8px 16px -4px rgba(12, 6, 15, 0.72), inset 0 1px 2px rgba(230, 138, 174, 0.25)'
          : '0 7px 14px -4px rgba(158, 59, 104, 0.18), inset 0 1.5px 2px rgba(255, 255, 255, 0.94)',
        glyphShadow: isDark
          ? 'drop-shadow(0 5px 8px rgba(12, 6, 15, 0.58))'
          : 'drop-shadow(0 4px 7px rgba(158, 59, 104, 0.25))',
      };

    case 'marble-stone':
      return {
        sunCoreStops: ['#FFFDF9', '#FDE68A', '#D6AE66', '#9A6B2F'],
        sunCoronaStop: isDark ? '#D6AE66' : '#9A6B2F',
        sunStroke: '#FDE68A',
        cloudWarmStops: isDark ? ['#FAF9F6', '#E5D5B5', '#B6914E'] : ['#FFFFFF', '#F5EFE4', '#C5A880'],
        cloudCoolStops: isDark ? ['#F3F4F6', '#C7CDD6', '#9EA8B6'] : ['#F8F6F2', '#E5E1D8', '#6E6A63'],
        boltStops: ['#FEF9C3', '#D6AE66', '#9A6B2F'],
        boltStroke: '#FFFDF9',
        rainDrops: isDark ? ['#FDE68A', '#D6AE66', '#9EA8B6'] : ['#C5A880', '#9A6B2F', '#6E6A63'],
        ambientGlow: isDark ? 'rgba(214, 174, 102, 0.36)' : 'rgba(154, 107, 47, 0.22)',
        pedestalBg: isDark
          ? 'linear-gradient(145deg, #282E38 0%, #1B1E24 100%)'
          : 'linear-gradient(145deg, #FFFFFF 0%, #F1EDE4 100%)',
        pedestalBorder: isDark
          ? '1px solid rgba(214, 174, 102, 0.44)'
          : '1px solid rgba(154, 107, 47, 0.32)',
        pedestalShadow: isDark
          ? '0 8px 16px -4px rgba(8, 10, 14, 0.72), inset 0 1px 2px rgba(214, 174, 102, 0.28)'
          : '0 7px 14px -4px rgba(154, 107, 47, 0.16), inset 0 1.5px 2px rgba(255, 255, 255, 0.96)',
        glyphShadow: isDark
          ? 'drop-shadow(0 5px 8px rgba(8, 10, 14, 0.56))'
          : 'drop-shadow(0 4px 7px rgba(154, 107, 47, 0.24))',
      };

    case 'liquid-glass':
    default:
      return {
        sunCoreStops: ['#FFF59D', '#FFCA28', '#FB8C00', '#EF6C00'],
        sunCoronaStop: isDark ? '#38BDF8' : '#FFB300',
        sunStroke: '#FFE082',
        cloudWarmStops: ['#FFFFFF', '#F0F9FF', '#BAE6FD'],
        cloudCoolStops: ['#FFFFFF', '#F1F5F9', '#CBD5E1'],
        boltStops: ['#FFEE58', '#FFB300', '#FB8C00'],
        boltStroke: '#FFF59D',
        rainDrops: ['#93C5FD', '#38BDF8', '#0284C7'],
        ambientGlow: isDark ? 'rgba(56, 189, 248, 0.42)' : 'rgba(59, 130, 246, 0.28)',
        pedestalBg: isDark
          ? 'linear-gradient(145deg, rgba(255, 255, 255, 0.22) 0%, rgba(56, 189, 248, 0.12) 55%, rgba(15, 23, 42, 0.46) 100%)'
          : 'linear-gradient(145deg, rgba(255, 255, 255, 0.92) 0%, rgba(224, 242, 254, 0.65) 60%, rgba(255, 255, 255, 0.78) 100%)',
        pedestalBorder: isDark
          ? '1px solid rgba(255, 255, 255, 0.34)'
          : '1px solid rgba(255, 255, 255, 0.92)',
        pedestalShadow: isDark
          ? '0 8px 18px -4px rgba(2, 6, 23, 0.56), 0 0 12px rgba(56, 189, 248, 0.25), inset 0 2px 3px rgba(255, 255, 255, 0.45), inset 0 -2px 4px rgba(15, 23, 42, 0.35)'
          : '0 8px 16px -4px rgba(37, 99, 235, 0.2), 0 3px 6px rgba(15, 23, 42, 0.08), inset 0 2px 3px rgba(255, 255, 255, 0.98), inset 0 -2px 4px rgba(148, 163, 184, 0.25)',
        glyphShadow: isDark
          ? 'drop-shadow(0 5px 9px rgba(2, 6, 23, 0.55))'
          : 'drop-shadow(0 5px 8px rgba(15, 23, 42, 0.24))',
      };
  }
}

/**
 * Xây dựng bộ cấu hình chuẩn riêng biệt cho từng giao diện (23 themes / 11 families):
 * 1. `buttons`: Nút CTA chính, nút phụ, nút viên thuốc (pill), nút tròn icon.
 * 2. `weatherCard`: Thẻ thời tiết ở Footer (`#weather-widget-card`) & bảng màu 3D SVG Icon.
 * 3. `circleStage`: Các đối tượng ở trang ngay vòng tròn (4 thẻ nổi Parallax, viên thuốc từ tính
 *    "Nghe giới thiệu", huy hiệu tiêu đề, và 5 nút tròn liên kết nhanh).
 */
export function buildThemeComponentPresets(
  effectId: ThemeEffectId,
  isDark: boolean,
  mechanism: ThemeMechanismMode,
  tokens: ThemeRuntimeTokens
): ThemeComponentPresetsConfig {
  const def = getThemeEffectDefinition(effectId);
  const isGlass = def.surfaceKind === 'glass';
  const iconPalette = buildWeatherIconPaletteForEffect(effectId, isDark, mechanism);

  // 1. Buttons Configuration per Theme Family & Mode
  let buttons: ThemeButtonsConfig = {
    primaryBg: tokens.colors.buttonGradient,
    primaryText: tokens.colors.buttonText,
    primaryBorder: tokens.colors.border,
    primaryShadow: tokens.material.subcardShadow,
    primaryHoverShadow: tokens.material.cardShadow,
    secondaryBg: tokens.colors.surfaceSubcard,
    secondaryText: tokens.colors.text,
    secondaryBorder: tokens.colors.borderSubcard,
    secondaryShadow: tokens.material.subcardShadow,
    pillBg: tokens.colors.surfaceSubcard,
    pillText: tokens.colors.text,
    pillBorder: tokens.colors.borderSubcard,
    pillShadow: tokens.material.subcardShadow,
    iconBtnBg: tokens.colors.surfaceSubcard,
    iconBtnText: tokens.colors.primary,
    iconBtnBorder: tokens.colors.borderSubcard,
    iconBtnShadow: tokens.material.subcardShadow,
  };

  // 2. Circle Stage Configuration per Theme Family & Mode
  let socialIconVariants = {
    emailBg: 'linear-gradient(135deg, #F43F5E 0%, #E11D48 100%)',
    phoneBg: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    linkedinBg: 'linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%)',
    websiteBg: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
    pdfBg: 'linear-gradient(135deg, #F59E0B 0%, #EA580C 100%)',
    borderColor: isDark ? 'rgba(255, 255, 255, 0.28)' : 'rgba(255, 255, 255, 0.65)',
    glowShadow: isDark ? '0 6px 16px rgba(2, 6, 23, 0.55)' : '0 6px 16px rgba(79, 70, 229, 0.24)',
    iconColor: '#FFFFFF',
  };

  let sparklineStroke = tokens.colors.primary;
  let starColor = '#F59E0B';
  let kpiBadgeBg = '#10B981';
  let kpiBadgeText = '#FFFFFF';
  let magneticCursorColor = isDark ? 'rgba(56, 189, 248, 0.92)' : 'rgba(79, 70, 229, 0.88)';
  let magneticCursorGlow = isDark
    ? '0 0 10px rgba(56, 189, 248, 0.85)'
    : '0 0 10px rgba(79, 70, 229, 0.75)';

  switch (effectId) {
    case 'dong-son-bronze': {
      const bronzeBg = isDark
        ? 'linear-gradient(135deg, #C79634 0%, #8B5E1A 55%, #5C3D0E 100%)'
        : 'linear-gradient(135deg, #A87624 0%, #8B5E1A 55%, #5C3D0E 100%)';
      const bronzeBorder = isDark ? 'rgba(226, 184, 87, 0.56)' : 'rgba(139, 94, 26, 0.46)';
      const bronzeShadow = isDark
        ? '0 6px 18px rgba(0, 0, 0, 0.58), inset 0 1px 1.5px rgba(240, 207, 123, 0.32)'
        : '0 6px 14px rgba(86, 62, 18, 0.22), inset 0 1px 1px rgba(255, 252, 238, 0.88)';
      buttons = {
        ...buttons,
        primaryBg: bronzeBg,
        primaryText: '#FFFDF5',
        primaryBorder: bronzeBorder,
        primaryShadow: bronzeShadow,
        secondaryBg: isDark ? 'rgba(34, 28, 16, 0.94)' : '#FBF6E8',
        secondaryText: isDark ? '#FFF9E6' : '#3C2A0D',
        secondaryBorder: bronzeBorder,
      };
      socialIconVariants = {
        emailBg: bronzeBg,
        phoneBg: bronzeBg,
        linkedinBg: bronzeBg,
        websiteBg: bronzeBg,
        pdfBg: isDark
          ? 'linear-gradient(135deg, #2D7A67 0%, #1B5244 100%)'
          : 'linear-gradient(135deg, #1E6052 0%, #144339 100%)',
        borderColor: bronzeBorder,
        glowShadow: bronzeShadow,
        iconColor: '#FFFDF5',
      };
      sparklineStroke = isDark ? '#E2B857' : '#8B5E1A';
      starColor = isDark ? '#F0CF7B' : '#B8860B';
      kpiBadgeBg = isDark ? '#2D7A67' : '#1E6052';
      magneticCursorColor = isDark ? 'rgba(226, 184, 87, 0.92)' : 'rgba(139, 94, 26, 0.90)';
      magneticCursorGlow = isDark
        ? '0 0 10px rgba(226, 184, 87, 0.78)'
        : '0 0 10px rgba(139, 94, 26, 0.65)';
      break;
    }

    case 'cowhide-leather': {
      const saddleBg = isDark
        ? 'linear-gradient(135deg, #8B5A2B 0%, #522E10 100%)'
        : 'linear-gradient(135deg, #B45309 0%, #7C2D12 100%)';
      const saddleBorder = isDark ? 'rgba(245, 222, 179, 0.58)' : 'rgba(154, 75, 22, 0.48)';
      const saddleShadow = isDark
        ? '0 6px 16px rgba(0, 0, 0, 0.52), inset 0 1px 1px rgba(255, 248, 220, 0.28)'
        : '0 6px 14px rgba(120, 53, 15, 0.22), inset 0 1px 1px rgba(255, 255, 255, 0.85)';
      buttons = {
        ...buttons,
        primaryBg: saddleBg,
        primaryText: '#FFF8DC',
        primaryBorder: saddleBorder,
        primaryShadow: saddleShadow,
        secondaryBg: isDark ? 'rgba(61, 33, 11, 0.94)' : '#FDF8EE',
        secondaryText: isDark ? '#FFF8DC' : '#5C3A1D',
        secondaryBorder: saddleBorder,
      };
      socialIconVariants = {
        emailBg: saddleBg,
        phoneBg: saddleBg,
        linkedinBg: saddleBg,
        websiteBg: saddleBg,
        pdfBg: saddleBg,
        borderColor: saddleBorder,
        glowShadow: saddleShadow,
        iconColor: '#FFF8DC',
      };
      sparklineStroke = isDark ? '#F5DEB3' : '#B45309';
      starColor = isDark ? '#FDE68A' : '#D97706';
      kpiBadgeBg = isDark ? '#D97706' : '#B45309';
      magneticCursorColor = isDark ? 'rgba(245, 222, 179, 0.92)' : 'rgba(180, 83, 9, 0.9)';
      magneticCursorGlow = isDark
        ? '0 0 10px rgba(245, 222, 179, 0.75)'
        : '0 0 10px rgba(180, 83, 9, 0.65)';
      break;
    }

    case 'walnut-wood': {
      const woodBg = isDark
        ? 'linear-gradient(135deg, #F5C478 0%, #D97706 100%)'
        : 'linear-gradient(135deg, #9A5B25 0%, #6B3B16 100%)';
      const woodIconBg = isDark
        ? 'linear-gradient(135deg, #4E2F1B 0%, #24140B 100%)'
        : 'linear-gradient(135deg, #9A5B25 0%, #6B3B16 100%)';
      const woodBorder = isDark ? 'rgba(245, 196, 120, 0.55)' : 'rgba(154, 91, 37, 0.45)';
      const woodShadow = isDark
        ? '0 6px 16px rgba(10, 5, 2, 0.62), inset 0 1px 0 rgba(245, 196, 120, 0.32)'
        : '0 6px 14px rgba(78, 47, 27, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.88)';
      buttons = {
        ...buttons,
        primaryBg: woodBg,
        primaryText: isDark ? '#1B1009' : '#FFFFFF',
        primaryBorder: woodBorder,
        primaryShadow: woodShadow,
        secondaryBg: isDark ? '#2A190F' : '#FBF7F0',
        secondaryText: isDark ? '#FFFBF4' : '#4E2F1B',
        secondaryBorder: woodBorder,
      };
      socialIconVariants = {
        emailBg: woodIconBg,
        phoneBg: woodIconBg,
        linkedinBg: woodIconBg,
        websiteBg: woodIconBg,
        pdfBg: woodIconBg,
        borderColor: woodBorder,
        glowShadow: woodShadow,
        iconColor: isDark ? '#F5C478' : '#FFFBF4',
      };
      sparklineStroke = isDark ? '#F5C478' : '#9A5B25';
      starColor = isDark ? '#F5C478' : '#D97706';
      kpiBadgeBg = isDark ? '#D97706' : '#9A5B25';
      magneticCursorColor = isDark ? 'rgba(245, 196, 120, 0.92)' : 'rgba(154, 91, 37, 0.9)';
      magneticCursorGlow = isDark
        ? '0 0 10px rgba(245, 196, 120, 0.78)'
        : '0 0 10px rgba(154, 91, 37, 0.65)';
      break;
    }

    case 'deep-ocean': {
      const oceanBg = isDark
        ? 'linear-gradient(135deg, #06B6D4 0%, #0284C7 100%)'
        : 'linear-gradient(135deg, #1951FC 0%, #0284C7 100%)';
      const oceanSocialBg = isDark
        ? 'linear-gradient(145deg, rgba(14, 34, 68, 0.94) 0%, rgba(8, 20, 44, 0.98) 100%)'
        : 'linear-gradient(135deg, #1951FC 0%, #0EA5E9 100%)';
      const oceanBorder = isDark ? 'rgba(56, 189, 248, 0.48)' : 'rgba(25, 81, 252, 0.36)';
      const oceanShadow = isDark
        ? '0 6px 16px rgba(3, 9, 20, 0.62), 0 0 12px rgba(56, 189, 248, 0.22)'
        : '0 6px 14px rgba(25, 81, 252, 0.24)';
      buttons = {
        ...buttons,
        primaryBg: oceanBg,
        primaryText: '#FFFFFF',
        primaryBorder: oceanBorder,
        primaryShadow: oceanShadow,
        secondaryBg: isDark ? 'rgba(16, 28, 56, 0.88)' : 'rgba(240, 249, 255, 0.92)',
        secondaryText: isDark ? '#E0F2FE' : '#0C4A6E',
        secondaryBorder: oceanBorder,
      };
      socialIconVariants = {
        emailBg: oceanSocialBg,
        phoneBg: oceanSocialBg,
        linkedinBg: oceanSocialBg,
        websiteBg: oceanSocialBg,
        pdfBg: oceanSocialBg,
        borderColor: oceanBorder,
        glowShadow: oceanShadow,
        iconColor: '#FFFFFF',
      };
      sparklineStroke = isDark ? '#38BDF8' : '#1951FC';
      starColor = '#38BDF8';
      kpiBadgeBg = '#06B6D4';
      break;
    }

    case 'neumorphism-soft-ui': {
      const neuBg = isDark ? '#202633' : '#E0E5EC';
      const neuShadow = isDark
        ? '-4px -4px 8px rgba(55, 66, 85, 0.55), 4px 4px 8px rgba(10, 14, 22, 0.75)'
        : '-4px -4px 9px rgba(255, 255, 255, 0.88), 4px 4px 9px rgba(163, 177, 198, 0.65)';
      buttons = {
        ...buttons,
        primaryBg: isDark
          ? 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)'
          : 'linear-gradient(135deg, #4F46E5 0%, #3B82F6 100%)',
        primaryText: '#FFFFFF',
        primaryBorder: 'transparent',
        primaryShadow: neuShadow,
        secondaryBg: neuBg,
        secondaryText: isDark ? '#E6ECF5' : '#1E293B',
        secondaryBorder: 'transparent',
        secondaryShadow: neuShadow,
        pillBg: neuBg,
        pillBorder: 'transparent',
        pillShadow: neuShadow,
      };
      sparklineStroke = isDark ? '#818CF8' : '#4F46E5';
      break;
    }

    case 'porcelain-ceramic': {
      const ceramicBg = isDark
        ? 'linear-gradient(135deg, #60A5FA 0%, #3B82F6 100%)'
        : 'linear-gradient(135deg, #1D4ED8 0%, #1E3A8A 100%)';
      const ceramicBorder = isDark ? 'rgba(96, 165, 250, 0.45)' : 'rgba(29, 78, 216, 0.30)';
      const ceramicShadow = isDark
        ? '0 8px 18px rgba(3, 8, 20, 0.65), inset 0 1px 1px rgba(226, 184, 107, 0.28)'
        : '0 8px 18px rgba(29, 78, 216, 0.18), inset 0 1.5px 1px rgba(255, 255, 255, 0.96)';
      buttons = {
        ...buttons,
        primaryBg: ceramicBg,
        primaryText: isDark ? '#071022' : '#FFFFFF',
        primaryBorder: ceramicBorder,
        primaryShadow: ceramicShadow,
        secondaryBg: isDark ? '#132444' : '#FFFFFF',
        secondaryText: isDark ? '#EAF2FF' : '#0F1E3D',
        secondaryBorder: ceramicBorder,
      };
      socialIconVariants = {
        emailBg: isDark ? 'linear-gradient(135deg, #2563EB 0%, #1E3A8A 100%)' : ceramicBg,
        phoneBg: isDark ? 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)' : ceramicBg,
        linkedinBg: isDark ? 'linear-gradient(135deg, #60A5FA 0%, #2563EB 100%)' : ceramicBg,
        websiteBg: isDark ? 'linear-gradient(135deg, #38BDF8 0%, #1D4ED8 100%)' : ceramicBg,
        pdfBg: isDark ? 'linear-gradient(135deg, #E2B86B 0%, #9E7730 100%)' : 'linear-gradient(135deg, #C59B4E 0%, #96722E 100%)',
        borderColor: ceramicBorder,
        glowShadow: ceramicShadow,
        iconColor: '#FFFFFF',
      };
      sparklineStroke = isDark ? '#60A5FA' : '#1D4ED8';
      starColor = isDark ? '#E2B86B' : '#C59B4E';
      kpiBadgeBg = isDark ? '#3B82F6' : '#1D4ED8';
      magneticCursorColor = isDark ? 'rgba(96, 165, 250, 0.94)' : 'rgba(29, 78, 216, 0.90)';
      magneticCursorGlow = isDark
        ? '0 0 10px rgba(96, 165, 250, 0.82)'
        : '0 0 10px rgba(29, 78, 216, 0.65)';
      break;
    }

    case 'brushed-metal': {
      const metalBg = isDark
        ? 'linear-gradient(135deg, #93B4D8 0%, #6884A3 100%)'
        : 'linear-gradient(135deg, #3B526B 0%, #2B3D52 100%)';
      const metalBorder = isDark ? 'rgba(147, 180, 216, 0.42)' : 'rgba(92, 107, 125, 0.38)';
      const metalShadow = isDark
        ? '0 8px 18px rgba(9, 12, 16, 0.68), inset 0 1px 0 rgba(255, 255, 255, 0.25)'
        : '0 8px 16px rgba(30, 41, 59, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.92)';
      buttons = {
        ...buttons,
        primaryBg: metalBg,
        primaryText: isDark ? '#11151B' : '#FFFFFF',
        primaryBorder: metalBorder,
        primaryShadow: metalShadow,
        secondaryBg: isDark ? '#242B35' : '#F5F7FA',
        secondaryText: isDark ? '#F1F5F9' : '#111827',
        secondaryBorder: metalBorder,
      };
      const metalSocialBg = isDark
        ? 'linear-gradient(135deg, #333E4D 0%, #1C2129 100%)'
        : 'linear-gradient(135deg, #5C6B7D 0%, #3B526B 100%)';
      socialIconVariants = {
        emailBg: metalSocialBg,
        phoneBg: metalSocialBg,
        linkedinBg: metalBg,
        websiteBg: metalSocialBg,
        pdfBg: metalBg,
        borderColor: metalBorder,
        glowShadow: metalShadow,
        iconColor: '#FFFFFF',
      };
      sparklineStroke = isDark ? '#93B4D8' : '#3B526B';
      starColor = isDark ? '#C5CED9' : '#B89E78';
      kpiBadgeBg = isDark ? '#6884A3' : '#3B526B';
      magneticCursorColor = isDark ? 'rgba(147, 180, 216, 0.92)' : 'rgba(59, 82, 107, 0.88)';
      magneticCursorGlow = isDark
        ? '0 0 10px rgba(147, 180, 216, 0.78)'
        : '0 0 10px rgba(59, 82, 107, 0.65)';
      break;
    }

    case 'velvet-fabric': {
      const velvetBg = isDark
        ? 'linear-gradient(135deg, #E68AAE 0%, #9D72E8 100%)'
        : 'linear-gradient(135deg, #9E3B68 0%, #7D5BA6 100%)';
      const velvetBorder = isDark ? 'rgba(230, 138, 174, 0.45)' : 'rgba(158, 59, 104, 0.34)';
      const velvetShadow = isDark
        ? '0 8px 20px rgba(10, 5, 13, 0.68), inset 0 1px 1px rgba(230, 138, 174, 0.28)'
        : '0 8px 18px rgba(158, 59, 104, 0.22), inset 0 1px 1px rgba(255, 255, 255, 0.92)';
      buttons = {
        ...buttons,
        primaryBg: velvetBg,
        primaryText: isDark ? '#160F19' : '#FFFFFF',
        primaryBorder: velvetBorder,
        primaryShadow: velvetShadow,
        secondaryBg: isDark ? '#2A1628' : '#FDF8F5',
        secondaryText: isDark ? '#FCEEF5' : '#2C1823',
        secondaryBorder: velvetBorder,
      };
      const velvetSocialBg = isDark
        ? 'linear-gradient(135deg, #4A2552 0%, #261421 100%)'
        : velvetBg;
      socialIconVariants = {
        emailBg: velvetSocialBg,
        phoneBg: velvetSocialBg,
        linkedinBg: velvetSocialBg,
        websiteBg: velvetSocialBg,
        pdfBg: isDark
          ? 'linear-gradient(135deg, #38B28B 0%, #1F7A5C 100%)'
          : 'linear-gradient(135deg, #A67C62 0%, #7D5943 100%)',
        borderColor: velvetBorder,
        glowShadow: velvetShadow,
        iconColor: '#FFFFFF',
      };
      sparklineStroke = isDark ? '#E68AAE' : '#9E3B68';
      starColor = isDark ? '#38B28B' : '#A67C62';
      kpiBadgeBg = isDark ? '#38B28B' : '#9E3B68';
      magneticCursorColor = isDark ? 'rgba(230, 138, 174, 0.92)' : 'rgba(158, 59, 104, 0.88)';
      magneticCursorGlow = isDark
        ? '0 0 10px rgba(230, 138, 174, 0.78)'
        : '0 0 10px rgba(158, 59, 104, 0.65)';
      break;
    }

    case 'marble-stone': {
      const marbleBg = isDark
        ? 'linear-gradient(135deg, #D6AE66 0%, #9A6B2F 100%)'
        : 'linear-gradient(135deg, #9A6B2F 0%, #78501F 100%)';
      const marbleBorder = isDark ? 'rgba(214, 174, 102, 0.45)' : 'rgba(154, 107, 47, 0.34)';
      const marbleShadow = isDark
        ? '0 8px 18px rgba(8, 10, 14, 0.68), inset 0 1px 1px rgba(214, 174, 102, 0.28)'
        : '0 8px 16px rgba(154, 107, 47, 0.18), inset 0 1px 1px rgba(255, 255, 255, 0.95)';
      buttons = {
        ...buttons,
        primaryBg: marbleBg,
        primaryText: isDark ? '#121418' : '#FFFFFF',
        primaryBorder: marbleBorder,
        primaryShadow: marbleShadow,
        secondaryBg: isDark ? '#242932' : '#FFFFFF',
        secondaryText: isDark ? '#F5F2EB' : '#2C251D',
        secondaryBorder: marbleBorder,
      };
      const marbleSocialBg = isDark
        ? 'linear-gradient(135deg, #323846 0%, #1B1E24 100%)'
        : marbleBg;
      socialIconVariants = {
        emailBg: marbleSocialBg,
        phoneBg: marbleSocialBg,
        linkedinBg: marbleSocialBg,
        websiteBg: marbleSocialBg,
        pdfBg: marbleBg,
        borderColor: marbleBorder,
        glowShadow: marbleShadow,
        iconColor: isDark ? '#F5DEB3' : '#FFFFFF',
      };
      sparklineStroke = isDark ? '#D6AE66' : '#9A6B2F';
      starColor = isDark ? '#F0C987' : '#C5A880';
      kpiBadgeBg = isDark ? '#B68D46' : '#9A6B2F';
      magneticCursorColor = isDark ? 'rgba(214, 174, 102, 0.92)' : 'rgba(154, 107, 47, 0.88)';
      magneticCursorGlow = isDark
        ? '0 0 10px rgba(214, 174, 102, 0.78)'
        : '0 0 10px rgba(154, 107, 47, 0.65)';
      break;
    }

    default:
      break;
  }

  const weatherCard: ThemeWeatherCardConfig = {
    cardBg: tokens.colors.surfaceSubcard,
    cardBorder: tokens.colors.borderSubcard,
    cardShadow: tokens.material.subcardShadow,
    cardHoverShadow: tokens.material.cardShadow,
    dividerColor: tokens.colors.borderSubcard,
    timeColor: tokens.colors.heading,
    tempColor: tokens.colors.text,
    conditionColor: tokens.colors.primary,
    locationIconColor: tokens.colors.primary,
    locationTextColor: tokens.colors.textSecondary,
    datePrimaryColor: tokens.colors.text,
    dateSecondaryColor: tokens.colors.textSecondary,
    iconPalette,
  };

  const circleStage: ThemeCircleStageConfig = {
    floatingCardBg: tokens.colors.surface,
    floatingCardBgSubtle: tokens.colors.surfaceSubcard,
    floatingCardBorder: tokens.colors.borderSubcard,
    floatingCardShadow: tokens.material.subcardShadow,
    floatingCardBlur: isGlass ? '14px' : '0px',
    floatingCardText: tokens.colors.text,
    floatingCardTextSubtle: tokens.colors.textSecondary,
    floatingCardTextMuted: tokens.colors.textMuted,
    circleRingBorder: tokens.colors.border,
    circleRingShadow: tokens.material.cardShadow,
    badgeBg: isGlass
      ? isDark
        ? 'rgba(255, 255, 255, 0.08)'
        : 'rgba(255, 255, 255, 0.68)'
      : tokens.colors.surfaceSubcard,
    badgeBorder: isGlass
      ? isDark
        ? 'rgba(255, 255, 255, 0.18)'
        : 'rgba(255, 255, 255, 0.85)'
      : tokens.colors.borderSubcard,
    badgeText: tokens.colors.primary,
    checklistCheckBg: tokens.colors.primary,
    checklistCheckText: '#FFFFFF',
    kpiBadgeBg,
    kpiBadgeText,
    sparklineStroke,
    starColor,
    videoCapsuleBg: buttons.primaryBg,
    videoCapsuleText: buttons.primaryText,
    videoCapsuleBorder: buttons.primaryBorder,
    videoCapsuleShadow: buttons.primaryShadow,
    videoCapsuleSoundBg: isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(0, 0, 0, 0.12)',
    magneticCursorColor,
    magneticCursorGlow,
    socialIconVariants,
  };

  return {
    buttons,
    weatherCard,
    circleStage,
  };
}

export function mergeThemeComponentPresets(
  base: ThemeComponentPresetsConfig,
  patch?: Partial<ThemeComponentPresetsConfig>
): ThemeComponentPresetsConfig {
  if (!patch) return base;
  return {
    buttons: { ...base.buttons, ...(patch.buttons || {}) },
    weatherCard: {
      ...base.weatherCard,
      ...(patch.weatherCard || {}),
      iconPalette: {
        ...base.weatherCard.iconPalette,
        ...(patch.weatherCard?.iconPalette || {}),
      },
    },
    circleStage: {
      ...base.circleStage,
      ...(patch.circleStage || {}),
      socialIconVariants: {
        ...base.circleStage.socialIconVariants,
        ...(patch.circleStage?.socialIconVariants || {}),
      },
    },
  };
}

export interface BuildThemeColorPaletteContext {
  primaryHex?: string;
  surfaceHex?: string;
  fallbackGradient?: string;
  overlayBg?: string;
}

/**
 * Xây dựng hệ màu nhận diện riêng biệt (Theme Color Identity Palette) cho từng Theme Family & Mode.
 * Bao gồm đầy đủ 7 nhóm Semantic Color Tokens:
 * 1. Website Background (`background`)
 * 2. Brand Colors (`brand`: primary, secondary, accent + hover/active/soft/contrast)
 * 3. Surface Colors (`surface`: surface, secondary, tertiary, elevated, nested, interactive)
 * 4. Typography Colors (`text`: primary, heading, secondary, muted, inverse, link)
 * 5. Border Colors (`border`: border, subtle, strong, focus, divider)
 * 6. Interactive Colors (`interactive`: buttonPrimary, buttonSecondary, tabActive, focusRing, ...)
 * 7. Status Colors (`status`: success, warning, danger, info)
 */
export function buildThemeColorPalette(
  effectId: ThemeEffectId,
  isDark: boolean,
  mechanism: ThemeMechanismMode,
  ctx?: BuildThemeColorPaletteContext
): ThemeColorPalette {
  const status = isDark
    ? {
        success: '#34D399',
        warning: '#FBBF24',
        danger: '#F87171',
        info: '#38BDF8',
      }
    : {
        success: '#059669',
        warning: '#D97706',
        danger: '#DC2626',
        info: '#0284C7',
      };

  switch (effectId) {
    case 'porcelain-ceramic': {
      // Porcelain Ceramic (Gốm Sứ Thanh Hoa):
      // Light: Porcelain Sky Ivory (#F4F8FF), Pure Qinghua Porcelain (#FFFFFF), Imperial Cobalt (#1D4ED8), Deep Kiln Navy (#1E3A8A), Kiln Gold Trim (#C59B4E)
      // Dark: Deep Kiln Indigo (#071022), Night Porcelain (#0F1D38), Azure Cobalt (#60A5FA), Sapphire Glaze (#3B82F6), Imperial Gold Rim (#E2B86B)
      if (!isDark) {
        return {
          background: {
            pageBg: '#F4F8FF', // Porcelain Sky Ivory
            pageBgSecondary: '#EBF2FE',
            pageBgGradient:
              ctx?.fallbackGradient ||
              'radial-gradient(circle at 16% 18%, rgba(29, 78, 216, 0.14) 0%, transparent 52%), radial-gradient(circle at 84% 80%, rgba(197, 155, 78, 0.14) 0%, transparent 54%), linear-gradient(145deg, #F4F8FF 0%, #EBF2FE 52%, #E1ECFC 100%)',
            pageOverlay: ctx?.overlayBg || 'rgba(244, 248, 255, 0.06)',
            ambientColor: 'rgba(29, 78, 216, 0.12)',
            wallpaperOverlay: 'rgba(244, 248, 255, 0.08)',
          },
          brand: {
            primary: '#1D4ED8', // Imperial Cobalt Blue
            primaryHover: '#1E40AF',
            primaryActive: '#1E3A8A',
            primarySoft: 'rgba(29, 78, 216, 0.11)',
            primaryContrast: '#FFFFFF',
            secondary: '#1E3A8A', // Deep Kiln Navy Cobalt
            secondaryHover: '#172E6E',
            secondarySoft: 'rgba(30, 58, 138, 0.12)',
            secondaryContrast: '#FFFFFF',
            accent: '#C59B4E', // Kiln Gold Trim
            accentHover: '#B0873E',
            accentSoft: 'rgba(197, 155, 78, 0.16)',
            accentContrast: '#0F1E3D',
          },
          surface: {
            surface: '#FFFFFF', // Pure Qinghua Porcelain
            surfaceSecondary: '#F8FBFF',
            surfaceTertiary: '#EEF4FD',
            surfaceElevated: '#FFFFFF',
            surfaceNested: '#E8F0FC',
            surfaceInteractive: '#FFFFFF',
          },
          text: {
            textPrimary: '#0F1E3D',
            textHeading: '#091530',
            textSecondary: '#364A70',
            textMuted: '#5C7096',
            textInverse: '#FFFFFF',
            textLink: '#1D4ED8',
          },
          border: {
            border: '#C9D9F2',
            borderSubtle: '#DCE7F8',
            borderStrong: '#9AB6E5',
            borderFocus: '#1D4ED8',
            divider: 'rgba(29, 78, 216, 0.14)',
          },
          interactive: {
            buttonPrimary: 'linear-gradient(135deg, #1D4ED8 0%, #1E3A8A 100%)',
            buttonPrimaryHover: 'linear-gradient(135deg, #1E40AF 0%, #172E6E 100%)',
            buttonSecondary: '#EEF4FD',
            tabActive: '#1D4ED8',
            tabHover: 'rgba(29, 78, 216, 0.10)',
            link: '#1D4ED8',
            selection: 'rgba(29, 78, 216, 0.18)',
            focusRing: '#1D4ED8',
          },
          status,
        };
      }
      return {
        background: {
          pageBg: '#071022', // Deep Kiln Indigo
          pageBgSecondary: '#0C1830',
          pageBgGradient:
            ctx?.fallbackGradient ||
            'radial-gradient(circle at 18% 18%, rgba(96, 165, 250, 0.18) 0%, transparent 52%), radial-gradient(circle at 82% 82%, rgba(226, 184, 107, 0.13) 0%, transparent 54%), linear-gradient(145deg, #071022 0%, #0F1D38 52%, #050B18 100%)',
          pageOverlay: ctx?.overlayBg || 'rgba(7, 16, 34, 0.14)',
          ambientColor: 'rgba(96, 165, 250, 0.16)',
          wallpaperOverlay: 'rgba(7, 16, 34, 0.24)',
        },
        brand: {
          primary: '#60A5FA', // Luminous Azure Cobalt
          primaryHover: '#7BB6FC',
          primaryActive: '#3B82F6',
          primarySoft: 'rgba(96, 165, 250, 0.16)',
          primaryContrast: '#071022',
          secondary: '#3B82F6', // Sapphire Glaze
          secondaryHover: '#60A5FA',
          secondarySoft: 'rgba(59, 130, 246, 0.20)',
          secondaryContrast: '#F8FBFF',
          accent: '#E2B86B', // Imperial Gold Rim
          accentHover: '#EDC985',
          accentSoft: 'rgba(226, 184, 107, 0.18)',
          accentContrast: '#071022',
        },
        surface: {
          surface: '#0F1D38', // Night Porcelain Navy
          surfaceSecondary: '#132444',
          surfaceTertiary: '#182C52',
          surfaceElevated: '#1D3460',
          surfaceNested: '#0B162C',
          surfaceInteractive: '#162A4F',
        },
        text: {
          textPrimary: '#EAF2FF',
          textHeading: '#F8FBFF',
          textSecondary: '#B6C8E8',
          textMuted: '#839AC4',
          textInverse: '#071022',
          textLink: '#60A5FA',
        },
        border: {
          border: 'rgba(96, 165, 250, 0.30)',
          borderSubtle: 'rgba(96, 165, 250, 0.20)',
          borderStrong: 'rgba(96, 165, 250, 0.48)',
          borderFocus: '#60A5FA',
          divider: 'rgba(96, 165, 250, 0.18)',
        },
        interactive: {
          buttonPrimary: 'linear-gradient(135deg, #60A5FA 0%, #3B82F6 100%)',
          buttonPrimaryHover: 'linear-gradient(135deg, #7BB6FC 0%, #60A5FA 100%)',
          buttonSecondary: '#182C52',
          tabActive: '#60A5FA',
          tabHover: 'rgba(96, 165, 250, 0.14)',
          link: '#60A5FA',
          selection: 'rgba(96, 165, 250, 0.24)',
          focusRing: '#60A5FA',
        },
        status,
      };
    }

    case 'brushed-metal': {
      // Brushed Metal:
      // Light: Platinum, Brushed Silver, Titanium, Champagne Silver, Cool Graphite
      // Dark: Gunmetal, Dark Titanium, Black Chrome, Deep Graphite, Metallic Silver Accent
      if (!isDark) {
        return {
          background: {
            pageBg: '#ECEFF3', // Platinum
            pageBgSecondary: '#E2E7EE',
            pageBgGradient:
              ctx?.fallbackGradient ||
              'radial-gradient(circle at 18% 16%, rgba(255, 255, 255, 0.78) 0%, transparent 50%), radial-gradient(circle at 82% 82%, rgba(59, 82, 107, 0.14) 0%, transparent 54%), linear-gradient(135deg, #ECEFF3 0%, #E2E7EE 50%, #D5DCE6 100%)',
            pageOverlay: ctx?.overlayBg || 'rgba(236, 239, 243, 0.06)',
            ambientColor: 'rgba(59, 82, 107, 0.12)',
            wallpaperOverlay: 'rgba(236, 239, 243, 0.08)',
          },
          brand: {
            primary: '#3B526B', // Titanium
            primaryHover: '#2D4156',
            primaryActive: '#213142',
            primarySoft: 'rgba(59, 82, 107, 0.12)',
            primaryContrast: '#FFFFFF',
            secondary: '#5C6B7D', // Cool Graphite
            secondaryHover: '#495666',
            secondarySoft: 'rgba(92, 107, 125, 0.14)',
            secondaryContrast: '#FFFFFF',
            accent: '#B89E78', // Champagne Silver
            accentHover: '#A38862',
            accentSoft: 'rgba(184, 158, 120, 0.18)',
            accentContrast: '#121820',
          },
          surface: {
            surface: '#F5F7FA', // Brushed Silver
            surfaceSecondary: '#EEF2F6',
            surfaceTertiary: '#E4E9F0',
            surfaceElevated: '#FFFFFF',
            surfaceNested: '#DFE5EE',
            surfaceInteractive: '#F8FAFC',
          },
          text: {
            textPrimary: '#18202C',
            textHeading: '#0F1620',
            textSecondary: '#3E4C5E',
            textMuted: '#637285',
            textInverse: '#F5F7FA',
            textLink: '#3B526B',
          },
          border: {
            border: '#BFC8D4',
            borderSubtle: '#CBD3DF',
            borderStrong: '#9BA8B8',
            borderFocus: '#3B526B',
            divider: 'rgba(59, 82, 107, 0.16)',
          },
          interactive: {
            buttonPrimary: 'linear-gradient(135deg, #3B526B 0%, #5C6B7D 100%)',
            buttonPrimaryHover: 'linear-gradient(135deg, #2D4156 0%, #495666 100%)',
            buttonSecondary: '#E4E9F0',
            tabActive: '#3B526B',
            tabHover: 'rgba(59, 82, 107, 0.10)',
            link: '#3B526B',
            selection: 'rgba(59, 82, 107, 0.18)',
            focusRing: '#3B526B',
          },
          status,
        };
      }
      return {
        background: {
          pageBg: '#12151A', // Black Chrome
          pageBgSecondary: '#171B22',
          pageBgGradient:
            ctx?.fallbackGradient ||
            'radial-gradient(circle at 20% 18%, rgba(147, 180, 216, 0.16) 0%, transparent 52%), radial-gradient(circle at 80% 82%, rgba(197, 206, 217, 0.12) 0%, transparent 54%), linear-gradient(135deg, #12151A 0%, #181D24 52%, #0D1014 100%)',
          pageOverlay: ctx?.overlayBg || 'rgba(18, 21, 26, 0.14)',
          ambientColor: 'rgba(147, 180, 216, 0.14)',
          wallpaperOverlay: 'rgba(18, 21, 26, 0.24)',
        },
        brand: {
          primary: '#93B4D8', // Metallic Silver Accent
          primaryHover: '#A9C5E3',
          primaryActive: '#789DC6',
          primarySoft: 'rgba(147, 180, 216, 0.16)',
          primaryContrast: '#12151A',
          secondary: '#6884A3', // Dark Titanium
          secondaryHover: '#7B97B6',
          secondarySoft: 'rgba(104, 132, 163, 0.20)',
          secondaryContrast: '#F8FAFC',
          accent: '#C5CED9', // Deep Graphite Silver
          accentHover: '#D6DEE7',
          accentSoft: 'rgba(197, 206, 217, 0.18)',
          accentContrast: '#12151A',
        },
        surface: {
          surface: '#1C2129', // Gunmetal
          surfaceSecondary: '#212731',
          surfaceTertiary: '#252C37',
          surfaceElevated: '#2B3340',
          surfaceNested: '#161A21',
          surfaceInteractive: '#28303C',
        },
        text: {
          textPrimary: '#E8ECF2',
          textHeading: '#F9FAFB',
          textSecondary: '#C2CAD6',
          textMuted: '#8E99A8',
          textInverse: '#12151A',
          textLink: '#93B4D8',
        },
        border: {
          border: 'rgba(147, 180, 216, 0.28)',
          borderSubtle: 'rgba(147, 180, 216, 0.20)',
          borderStrong: 'rgba(147, 180, 216, 0.44)',
          borderFocus: '#93B4D8',
          divider: 'rgba(147, 180, 216, 0.18)',
        },
        interactive: {
          buttonPrimary: 'linear-gradient(135deg, #93B4D8 0%, #6884A3 100%)',
          buttonPrimaryHover: 'linear-gradient(135deg, #A9C5E3 0%, #7B97B6 100%)',
          buttonSecondary: '#252C37',
          tabActive: '#93B4D8',
          tabHover: 'rgba(147, 180, 216, 0.14)',
          link: '#93B4D8',
          selection: 'rgba(147, 180, 216, 0.24)',
          focusRing: '#93B4D8',
        },
        status,
      };
    }

    case 'velvet-fabric': {
      // Velvet Fabric:
      // Light: Champagne Cream, Rose Beige, Dusty Pink, Soft Lavender, Warm Taupe
      // Dark: Burgundy, Emerald, Midnight Blue, Royal Purple, Deep Plum
      if (!isDark) {
        return {
          background: {
            pageBg: '#F9F2EE', // Champagne Cream
            pageBgSecondary: '#F2E4DE', // Rose Beige
            pageBgGradient:
              ctx?.fallbackGradient ||
              'radial-gradient(circle at 18% 18%, rgba(158, 59, 104, 0.12) 0%, transparent 52%), radial-gradient(circle at 82% 80%, rgba(125, 91, 166, 0.12) 0%, transparent 54%), linear-gradient(145deg, #F9F2EE 0%, #F2E4DE 52%, #EAD8D1 100%)',
            pageOverlay: ctx?.overlayBg || 'rgba(249, 242, 238, 0.06)',
            ambientColor: 'rgba(158, 59, 104, 0.12)',
            wallpaperOverlay: 'rgba(249, 242, 238, 0.08)',
          },
          brand: {
            primary: '#9E3B68', // Dusty Pink (Rich Rose Velvet)
            primaryHover: '#842E56',
            primaryActive: '#6B2344',
            primarySoft: 'rgba(158, 59, 104, 0.12)',
            primaryContrast: '#FFFFFF',
            secondary: '#7D5BA6', // Soft Lavender
            secondaryHover: '#68498E',
            secondarySoft: 'rgba(125, 91, 166, 0.14)',
            secondaryContrast: '#FFFFFF',
            accent: '#A67C62', // Warm Taupe
            accentHover: '#8F6850',
            accentSoft: 'rgba(166, 124, 98, 0.18)',
            accentContrast: '#FFFFFF',
          },
          surface: {
            surface: '#FCF7F4', // Champagne Cream Surface
            surfaceSecondary: '#F7ECE7',
            surfaceTertiary: '#F2E4DE', // Rose Beige
            surfaceElevated: '#FFFFFF',
            surfaceNested: '#EDE0DA',
            surfaceInteractive: '#FFFDFB',
          },
          text: {
            textPrimary: '#2F1D26',
            textHeading: '#22121A',
            textSecondary: '#5E4551',
            textMuted: '#7E6270',
            textInverse: '#FCF7F4',
            textLink: '#9E3B68',
          },
          border: {
            border: '#DEC9D1',
            borderSubtle: '#E6D4DB',
            borderStrong: '#C5A7B3',
            borderFocus: '#9E3B68',
            divider: 'rgba(158, 59, 104, 0.15)',
          },
          interactive: {
            buttonPrimary: 'linear-gradient(135deg, #9E3B68 0%, #7D5BA6 100%)',
            buttonPrimaryHover: 'linear-gradient(135deg, #842E56 0%, #68498E 100%)',
            buttonSecondary: '#F2E4DE',
            tabActive: '#9E3B68',
            tabHover: 'rgba(158, 59, 104, 0.10)',
            link: '#9E3B68',
            selection: 'rgba(158, 59, 104, 0.18)',
            focusRing: '#9E3B68',
          },
          status,
        };
      }
      return {
        background: {
          pageBg: '#160F19', // Deep Plum
          pageBgSecondary: '#1B162A', // Midnight Blue Plum
          pageBgGradient:
            ctx?.fallbackGradient ||
            'radial-gradient(circle at 18% 18%, rgba(230, 138, 174, 0.15) 0%, transparent 52%), radial-gradient(circle at 82% 82%, rgba(56, 178, 139, 0.14) 0%, transparent 54%), linear-gradient(145deg, #160F19 0%, #1F1220 52%, #131122 100%)',
          pageOverlay: ctx?.overlayBg || 'rgba(22, 15, 25, 0.14)',
          ambientColor: 'rgba(230, 138, 174, 0.15)',
          wallpaperOverlay: 'rgba(22, 15, 25, 0.24)',
        },
        brand: {
          primary: '#E68AAE', // Velvet Burgundy Rose
          primaryHover: '#F0A3C1',
          primaryActive: '#D16E95',
          primarySoft: 'rgba(230, 138, 174, 0.16)',
          primaryContrast: '#160F19',
          secondary: '#9D72E8', // Royal Purple
          secondaryHover: '#B18CF0',
          secondarySoft: 'rgba(157, 114, 232, 0.20)',
          secondaryContrast: '#160F19',
          accent: '#38B28B', // Emerald
          accentHover: '#4CC79F',
          accentSoft: 'rgba(56, 178, 139, 0.20)',
          accentContrast: '#160F19',
        },
        surface: {
          surface: '#241320', // Burgundy Velvet
          surfaceSecondary: '#2A1726',
          surfaceTertiary: '#311B2D',
          surfaceElevated: '#3A2035',
          surfaceNested: '#1B1019',
          surfaceInteractive: '#341D30',
        },
        text: {
          textPrimary: '#F6EEF2',
          textHeading: '#FFF8FB',
          textSecondary: '#D8C3CE',
          textMuted: '#AC93A1',
          textInverse: '#160F19',
          textLink: '#E68AAE',
        },
        border: {
          border: 'rgba(230, 138, 174, 0.26)',
          borderSubtle: 'rgba(230, 138, 174, 0.20)',
          borderStrong: 'rgba(230, 138, 174, 0.42)',
          borderFocus: '#E68AAE',
          divider: 'rgba(230, 138, 174, 0.18)',
        },
        interactive: {
          buttonPrimary: 'linear-gradient(135deg, #E68AAE 0%, #9D72E8 100%)',
          buttonPrimaryHover: 'linear-gradient(135deg, #F0A3C1 0%, #B18CF0 100%)',
          buttonSecondary: '#311B2D',
          tabActive: '#E68AAE',
          tabHover: 'rgba(230, 138, 174, 0.14)',
          link: '#E68AAE',
          selection: 'rgba(230, 138, 174, 0.24)',
          focusRing: '#E68AAE',
        },
        status,
      };
    }

    case 'marble-stone': {
      // Marble Stone:
      // Light: Carrara White, Ivory Marble, Marble Gray, Calacatta Beige, Muted Gold
      // Dark: Nero Marquina, Black Marble, Graphite, Deep Charcoal, Silver Vein
      if (!isDark) {
        return {
          background: {
            pageBg: '#F6F4EF', // Ivory Marble
            pageBgSecondary: '#ECE8DF', // Calacatta Beige
            pageBgGradient:
              ctx?.fallbackGradient ||
              'radial-gradient(circle at 18% 16%, rgba(197, 168, 128, 0.16) 0%, transparent 52%), radial-gradient(circle at 82% 82%, rgba(110, 106, 99, 0.12) 0%, transparent 54%), linear-gradient(145deg, #F6F4EF 0%, #ECE8DF 52%, #E2DDD2 100%)',
            pageOverlay: ctx?.overlayBg || 'rgba(246, 244, 239, 0.06)',
            ambientColor: 'rgba(154, 107, 47, 0.12)',
            wallpaperOverlay: 'rgba(246, 244, 239, 0.08)',
          },
          brand: {
            primary: '#9A6B2F', // Muted Gold
            primaryHover: '#805723',
            primaryActive: '#664419',
            primarySoft: 'rgba(154, 107, 47, 0.12)',
            primaryContrast: '#FFFFFF',
            secondary: '#6E6A63', // Marble Gray
            secondaryHover: '#58544E',
            secondarySoft: 'rgba(110, 106, 99, 0.14)',
            secondaryContrast: '#FFFFFF',
            accent: '#C5A880', // Calacatta Beige Gold
            accentHover: '#B09268',
            accentSoft: 'rgba(197, 168, 128, 0.20)',
            accentContrast: '#1F2328',
          },
          surface: {
            surface: '#FAF9F6', // Carrara White
            surfaceSecondary: '#F5F2EB',
            surfaceTertiary: '#EFECE4',
            surfaceElevated: '#FFFFFF',
            surfaceNested: '#EAE6DC',
            surfaceInteractive: '#FFFFFF',
          },
          text: {
            textPrimary: '#1F2328',
            textHeading: '#15181C',
            textSecondary: '#4B525C',
            textMuted: '#6E7580',
            textInverse: '#FAF9F6',
            textLink: '#9A6B2F',
          },
          border: {
            border: '#DDD6CA',
            borderSubtle: '#E5DFD4',
            borderStrong: '#C2B8A6',
            borderFocus: '#9A6B2F',
            divider: 'rgba(154, 107, 47, 0.15)',
          },
          interactive: {
            buttonPrimary: 'linear-gradient(135deg, #9A6B2F 0%, #C5A880 100%)',
            buttonPrimaryHover: 'linear-gradient(135deg, #805723 0%, #B09268 100%)',
            buttonSecondary: '#EFECE4',
            tabActive: '#9A6B2F',
            tabHover: 'rgba(154, 107, 47, 0.10)',
            link: '#9A6B2F',
            selection: 'rgba(154, 107, 47, 0.18)',
            focusRing: '#9A6B2F',
          },
          status,
        };
      }
      return {
        background: {
          pageBg: '#111317', // Nero Marquina
          pageBgSecondary: '#171A20', // Deep Charcoal
          pageBgGradient:
            ctx?.fallbackGradient ||
            'radial-gradient(circle at 18% 18%, rgba(214, 174, 102, 0.15) 0%, transparent 52%), radial-gradient(circle at 82% 82%, rgba(158, 168, 182, 0.12) 0%, transparent 54%), linear-gradient(145deg, #111317 0%, #171A20 52%, #0C0E12 100%)',
          pageOverlay: ctx?.overlayBg || 'rgba(17, 19, 23, 0.14)',
          ambientColor: 'rgba(214, 174, 102, 0.14)',
          wallpaperOverlay: 'rgba(17, 19, 23, 0.24)',
        },
        brand: {
          primary: '#D6AE66', // Imperial Muted Gold Vein
          primaryHover: '#E3BF7D',
          primaryActive: '#BE964E',
          primarySoft: 'rgba(214, 174, 102, 0.16)',
          primaryContrast: '#111317',
          secondary: '#9EA8B6', // Silver Vein
          secondaryHover: '#B3BCC8',
          secondarySoft: 'rgba(158, 168, 182, 0.18)',
          secondaryContrast: '#111317',
          accent: '#F0C987', // Warm Quartz Gold
          accentHover: '#F5D69E',
          accentSoft: 'rgba(240, 201, 135, 0.20)',
          accentContrast: '#111317',
        },
        surface: {
          surface: '#1B1E24', // Black Marble
          surfaceSecondary: '#20242C', // Graphite
          surfaceTertiary: '#252A34',
          surfaceElevated: '#2B313D',
          surfaceNested: '#15181E',
          surfaceInteractive: '#242932',
        },
        text: {
          textPrimary: '#F3F4F6',
          textHeading: '#FFFFFF',
          textSecondary: '#C7CDD6',
          textMuted: '#9AA3B0',
          textInverse: '#111317',
          textLink: '#D6AE66',
        },
        border: {
          border: 'rgba(214, 174, 102, 0.28)',
          borderSubtle: 'rgba(214, 174, 102, 0.20)',
          borderStrong: 'rgba(214, 174, 102, 0.44)',
          borderFocus: '#D6AE66',
          divider: 'rgba(214, 174, 102, 0.18)',
        },
        interactive: {
          buttonPrimary: 'linear-gradient(135deg, #D6AE66 0%, #F0C987 100%)',
          buttonPrimaryHover: 'linear-gradient(135deg, #E3BF7D 0%, #F5D69E 100%)',
          buttonSecondary: '#252A34',
          tabActive: '#D6AE66',
          tabHover: 'rgba(214, 174, 102, 0.14)',
          link: '#D6AE66',
          selection: 'rgba(214, 174, 102, 0.24)',
          focusRing: '#D6AE66',
        },
        status,
      };
    }

    case 'dong-son-bronze': {
      if (!isDark) {
        return {
          background: {
            pageBg: '#EFE7D4',
            pageBgSecondary: '#E5D8BA',
            pageBgGradient:
              ctx?.fallbackGradient ||
              'radial-gradient(circle at 20% 18%, rgba(184, 134, 11, 0.16) 0%, transparent 54%), radial-gradient(circle at 82% 24%, rgba(30, 96, 82, 0.10) 0%, transparent 52%), linear-gradient(148deg, #F6EED9 0%, #E7D6B0 52%, #D7BE8A 100%)',
            pageOverlay: ctx?.overlayBg || 'rgba(246, 238, 217, 0.10)',
            ambientColor: 'rgba(139, 94, 26, 0.14)',
            wallpaperOverlay: 'rgba(246, 238, 217, 0.12)',
          },
          brand: {
            primary: '#8B5E1A',
            primaryHover: '#6F4A12',
            primaryActive: '#56390C',
            primarySoft: 'rgba(139, 94, 26, 0.14)',
            primaryContrast: '#FFFDF5',
            secondary: '#1E6052',
            secondaryHover: '#164A3F',
            secondarySoft: 'rgba(30, 96, 82, 0.14)',
            secondaryContrast: '#FFFDF5',
            accent: '#B8860B',
            accentHover: '#9A6F07',
            accentSoft: 'rgba(184, 134, 11, 0.18)',
            accentContrast: '#FFFFFF',
          },
          surface: {
            surface: '#FBF6E8',
            surfaceSecondary: '#F4EBD3',
            surfaceTertiary: '#EBE0C0',
            surfaceElevated: '#FFFDF5',
            surfaceNested: '#E5D5AE',
            surfaceInteractive: '#FCF7EA',
          },
          text: {
            textPrimary: '#281F10',
            textHeading: '#1C150A',
            textSecondary: '#514127',
            textMuted: '#725D3A',
            textInverse: '#FFFDF5',
            textLink: '#8B5E1A',
          },
          border: {
            border: 'rgba(139, 94, 26, 0.36)',
            borderSubtle: 'rgba(139, 94, 26, 0.24)',
            borderStrong: 'rgba(139, 94, 26, 0.54)',
            borderFocus: '#8B5E1A',
            divider: 'rgba(139, 94, 26, 0.20)',
          },
          interactive: {
            buttonPrimary: 'linear-gradient(135deg, #A87624 0%, #8B5E1A 55%, #5C3D0E 100%)',
            buttonPrimaryHover: 'linear-gradient(135deg, #94661C 0%, #6F4A12 55%, #4A3009 100%)',
            buttonSecondary: '#EBE0C0',
            tabActive: '#8B5E1A',
            tabHover: 'rgba(139, 94, 26, 0.12)',
            link: '#8B5E1A',
            selection: 'rgba(139, 94, 26, 0.20)',
            focusRing: '#8B5E1A',
          },
          status,
        };
      }
      return {
        background: {
          pageBg: '#12100B',
          pageBgSecondary: '#1B170F',
          pageBgGradient:
            ctx?.fallbackGradient ||
            'radial-gradient(circle at 20% 18%, rgba(226, 184, 87, 0.16) 0%, transparent 54%), radial-gradient(circle at 82% 24%, rgba(79, 179, 152, 0.12) 0%, transparent 52%), linear-gradient(148deg, #1E1A11 0%, #14110B 52%, #0D0B07 100%)',
          pageOverlay: ctx?.overlayBg || 'rgba(18, 16, 11, 0.20)',
          ambientColor: 'rgba(226, 184, 87, 0.16)',
          wallpaperOverlay: 'rgba(18, 16, 11, 0.26)',
        },
        brand: {
          primary: '#E2B857',
          primaryHover: '#F0CF7B',
          primaryActive: '#C79634',
          primarySoft: 'rgba(226, 184, 87, 0.16)',
          primaryContrast: '#14110B',
          secondary: '#4FB398',
          secondaryHover: '#6ED1B6',
          secondarySoft: 'rgba(79, 179, 152, 0.18)',
          secondaryContrast: '#0C1814',
          accent: '#F0CF7B',
          accentHover: '#FCE4A6',
          accentSoft: 'rgba(240, 207, 123, 0.18)',
          accentContrast: '#14110B',
        },
        surface: {
          surface: '#1F1B12',
          surfaceSecondary: '#272216',
          surfaceTertiary: '#2F281A',
          surfaceElevated: '#38301F',
          surfaceNested: '#17140D',
          surfaceInteractive: '#312A1B',
        },
        text: {
          textPrimary: '#F7EED7',
          textHeading: '#FFF9E6',
          textSecondary: '#D8C7A2',
          textMuted: '#A9956D',
          textInverse: '#14110B',
          textLink: '#E2B857',
        },
        border: {
          border: 'rgba(226, 184, 87, 0.36)',
          borderSubtle: 'rgba(226, 184, 87, 0.24)',
          borderStrong: 'rgba(226, 184, 87, 0.56)',
          borderFocus: '#E2B857',
          divider: 'rgba(226, 184, 87, 0.22)',
        },
        interactive: {
          buttonPrimary: 'linear-gradient(135deg, #C79634 0%, #94661C 55%, #63420D 100%)',
          buttonPrimaryHover: 'linear-gradient(135deg, #D9A842 0%, #A87624 55%, #754E10 100%)',
          buttonSecondary: '#2F281A',
          tabActive: '#E2B857',
          tabHover: 'rgba(226, 184, 87, 0.14)',
          link: '#E2B857',
          selection: 'rgba(226, 184, 87, 0.24)',
          focusRing: '#E2B857',
        },
        status,
      };
    }

    case 'cowhide-leather': {
      if (!isDark) {
        return {
          background: {
            pageBg: '#F4E8D6',
            pageBgSecondary: '#EAD9C0',
            pageBgGradient:
              ctx?.fallbackGradient ||
              'radial-gradient(circle at 20% 20%, rgba(217, 119, 6, 0.14) 0%, transparent 55%), linear-gradient(145deg, #F5EBDC 0%, #EADBC5 50%, #DECAA9 100%)',
            pageOverlay: ctx?.overlayBg || 'rgba(245, 235, 220, 0.08)',
            ambientColor: 'rgba(154, 75, 22, 0.14)',
            wallpaperOverlay: 'rgba(245, 235, 220, 0.10)',
          },
          brand: {
            primary: '#9A4B16',
            primaryHover: '#7C3A0F',
            primaryActive: '#632D0A',
            primarySoft: 'rgba(154, 75, 22, 0.14)',
            primaryContrast: '#FFF8DC',
            secondary: '#B45309',
            secondaryHover: '#92400E',
            secondarySoft: 'rgba(180, 83, 9, 0.14)',
            secondaryContrast: '#FFF8DC',
            accent: '#D97706',
            accentHover: '#B45309',
            accentSoft: 'rgba(217, 119, 6, 0.18)',
            accentContrast: '#FFFFFF',
          },
          surface: {
            surface: '#FBF5EA',
            surfaceSecondary: '#F6EDE0',
            surfaceTertiary: '#EFE2CE',
            surfaceElevated: '#FFFDF8',
            surfaceNested: '#EADBC5',
            surfaceInteractive: '#FFF9F0',
          },
          text: {
            textPrimary: '#2D1A0C',
            textHeading: '#1F1107',
            textSecondary: '#5C3A1D',
            textMuted: '#7C5330',
            textInverse: '#FFF8DC',
            textLink: '#9A4B16',
          },
          border: {
            border: 'rgba(154, 75, 22, 0.34)',
            borderSubtle: 'rgba(154, 75, 22, 0.24)',
            borderStrong: 'rgba(154, 75, 22, 0.50)',
            borderFocus: '#9A4B16',
            divider: 'rgba(154, 75, 22, 0.18)',
          },
          interactive: {
            buttonPrimary: 'linear-gradient(135deg, #B45309 0%, #7C2D12 100%)',
            buttonPrimaryHover: 'linear-gradient(135deg, #9A4B16 0%, #63220C 100%)',
            buttonSecondary: '#EFE2CE',
            tabActive: '#9A4B16',
            tabHover: 'rgba(154, 75, 22, 0.12)',
            link: '#9A4B16',
            selection: 'rgba(154, 75, 22, 0.20)',
            focusRing: '#9A4B16',
          },
          status,
        };
      }
      return {
        background: {
          pageBg: '#1C110A',
          pageBgSecondary: '#26170E',
          pageBgGradient:
            ctx?.fallbackGradient ||
            'radial-gradient(circle at 20% 20%, rgba(229, 184, 126, 0.16) 0%, transparent 55%), linear-gradient(145deg, #24150B 0%, #1B0F07 52%, #130A05 100%)',
          pageOverlay: ctx?.overlayBg || 'rgba(28, 17, 10, 0.18)',
          ambientColor: 'rgba(229, 184, 126, 0.15)',
          wallpaperOverlay: 'rgba(28, 17, 10, 0.25)',
        },
        brand: {
          primary: '#E5B87E',
          primaryHover: '#F0C996',
          primaryActive: '#D19F61',
          primarySoft: 'rgba(229, 184, 126, 0.16)',
          primaryContrast: '#1C110A',
          secondary: '#C68B59',
          secondaryHover: '#D69E6E',
          secondarySoft: 'rgba(198, 139, 89, 0.20)',
          secondaryContrast: '#1C110A',
          accent: '#F5DEB3',
          accentHover: '#FFE9C2',
          accentSoft: 'rgba(245, 222, 179, 0.18)',
          accentContrast: '#1C110A',
        },
        surface: {
          surface: '#2B1D16',
          surfaceSecondary: '#33221A',
          surfaceTertiary: '#3B271E',
          surfaceElevated: '#452E23',
          surfaceNested: '#221610',
          surfaceInteractive: '#3D281E',
        },
        text: {
          textPrimary: '#FDF5E6',
          textHeading: '#FFF8DC',
          textSecondary: '#E6D2B5',
          textMuted: '#B89F80',
          textInverse: '#1C110A',
          textLink: '#E5B87E',
        },
        border: {
          border: 'rgba(245, 222, 179, 0.36)',
          borderSubtle: 'rgba(245, 222, 179, 0.24)',
          borderStrong: 'rgba(245, 222, 179, 0.54)',
          borderFocus: '#E5B87E',
          divider: 'rgba(245, 222, 179, 0.20)',
        },
        interactive: {
          buttonPrimary: 'linear-gradient(135deg, #8B5A2B 0%, #522E10 100%)',
          buttonPrimaryHover: 'linear-gradient(135deg, #9E6834 0%, #633814 100%)',
          buttonSecondary: '#3B271E',
          tabActive: '#E5B87E',
          tabHover: 'rgba(229, 184, 126, 0.14)',
          link: '#E5B87E',
          selection: 'rgba(229, 184, 126, 0.24)',
          focusRing: '#E5B87E',
        },
        status,
      };
    }

    case 'walnut-wood': {
      if (!isDark) {
        return {
          background: {
            pageBg: '#F3E8D8',
            pageBgSecondary: '#E8D8C2',
            pageBgGradient:
              ctx?.fallbackGradient ||
              'radial-gradient(circle at 20% 20%, rgba(146, 64, 14, 0.14) 0%, transparent 55%), linear-gradient(145deg, #F5ECDF 0%, #EADBC6 52%, #DFCCA8 100%)',
            pageOverlay: ctx?.overlayBg || 'rgba(243, 232, 216, 0.08)',
            ambientColor: 'rgba(146, 64, 14, 0.14)',
            wallpaperOverlay: 'rgba(243, 232, 216, 0.10)',
          },
          brand: {
            primary: '#92400E',
            primaryHover: '#78350F',
            primaryActive: '#5F290B',
            primarySoft: 'rgba(146, 64, 14, 0.14)',
            primaryContrast: '#FFFFFF',
            secondary: '#B45309',
            secondaryHover: '#92400E',
            secondarySoft: 'rgba(180, 83, 9, 0.14)',
            secondaryContrast: '#FFFFFF',
            accent: '#D97706',
            accentHover: '#B45309',
            accentSoft: 'rgba(217, 119, 6, 0.18)',
            accentContrast: '#FFFFFF',
          },
          surface: {
            surface: '#FAF3E8',
            surfaceSecondary: '#F4E9D8',
            surfaceTertiary: '#ECDEC8',
            surfaceElevated: '#FFFDF9',
            surfaceNested: '#E5D4BA',
            surfaceInteractive: '#FFF9F0',
          },
          text: {
            textPrimary: '#2A180D',
            textHeading: '#1C0F07',
            textSecondary: '#57361E',
            textMuted: '#785032',
            textInverse: '#FFFBF4',
            textLink: '#92400E',
          },
          border: {
            border: 'rgba(146, 64, 14, 0.32)',
            borderSubtle: 'rgba(146, 64, 14, 0.22)',
            borderStrong: 'rgba(146, 64, 14, 0.48)',
            borderFocus: '#92400E',
            divider: 'rgba(146, 64, 14, 0.16)',
          },
          interactive: {
            buttonPrimary: 'linear-gradient(135deg, #9A5B25 0%, #6B3B16 100%)',
            buttonPrimaryHover: 'linear-gradient(135deg, #824B1D 0%, #572F10 100%)',
            buttonSecondary: '#ECDEC8',
            tabActive: '#92400E',
            tabHover: 'rgba(146, 64, 14, 0.12)',
            link: '#92400E',
            selection: 'rgba(146, 64, 14, 0.20)',
            focusRing: '#92400E',
          },
          status,
        };
      }
      return {
        background: {
          pageBg: '#160D08',
          pageBgSecondary: '#1F130B',
          pageBgGradient:
            ctx?.fallbackGradient ||
            'radial-gradient(circle at 20% 20%, rgba(245, 196, 120, 0.15) 0%, transparent 55%), linear-gradient(145deg, #1E120A 0%, #150C07 52%, #0E0804 100%)',
          pageOverlay: ctx?.overlayBg || 'rgba(22, 13, 8, 0.18)',
          ambientColor: 'rgba(245, 196, 120, 0.15)',
          wallpaperOverlay: 'rgba(22, 13, 8, 0.25)',
        },
        brand: {
          primary: '#F5C478',
          primaryHover: '#FAD293',
          primaryActive: '#E0AE5E',
          primarySoft: 'rgba(245, 196, 120, 0.16)',
          primaryContrast: '#1B1009',
          secondary: '#D97706',
          secondaryHover: '#F59E0B',
          secondarySoft: 'rgba(217, 119, 6, 0.20)',
          secondaryContrast: '#1B1009',
          accent: '#FDE68A',
          accentHover: '#FEF08A',
          accentSoft: 'rgba(253, 230, 138, 0.18)',
          accentContrast: '#1B1009',
        },
        surface: {
          surface: '#2A190F',
          surfaceSecondary: '#331F13',
          surfaceTertiary: '#3B2416',
          surfaceElevated: '#462B1B',
          surfaceNested: '#21130B',
          surfaceInteractive: '#3E2618',
        },
        text: {
          textPrimary: '#FDF6EC',
          textHeading: '#FFFBF4',
          textSecondary: '#E5D1B8',
          textMuted: '#B59B7D',
          textInverse: '#1B1009',
          textLink: '#F5C478',
        },
        border: {
          border: 'rgba(245, 196, 120, 0.34)',
          borderSubtle: 'rgba(245, 196, 120, 0.22)',
          borderStrong: 'rgba(245, 196, 120, 0.50)',
          borderFocus: '#F5C478',
          divider: 'rgba(245, 196, 120, 0.18)',
        },
        interactive: {
          buttonPrimary: 'linear-gradient(135deg, #F5C478 0%, #D97706 100%)',
          buttonPrimaryHover: 'linear-gradient(135deg, #FAD293 0%, #F59E0B 100%)',
          buttonSecondary: '#3B2416',
          tabActive: '#F5C478',
          tabHover: 'rgba(245, 196, 120, 0.14)',
          link: '#F5C478',
          selection: 'rgba(245, 196, 120, 0.24)',
          focusRing: '#F5C478',
        },
        status,
      };
    }

    case 'deep-ocean': {
      if (!isDark) {
        return {
          background: {
            pageBg: '#CBE9FD',
            pageBgSecondary: '#B3DDFC',
            pageBgGradient:
              ctx?.fallbackGradient ||
              'radial-gradient(circle at 18% 20%, rgba(115, 191, 255, 0.45) 0%, transparent 55%), radial-gradient(circle at 82% 82%, rgba(55, 129, 252, 0.32) 0%, transparent 60%), linear-gradient(145deg, #CBE9FD 0%, #9BD2FE 52%, #73BFFF 100%)',
            pageOverlay: ctx?.overlayBg || 'rgba(203, 233, 253, 0.10)',
            ambientColor: 'rgba(25, 81, 252, 0.16)',
            wallpaperOverlay: 'rgba(203, 233, 253, 0.12)',
          },
          brand: {
            primary: '#1951FC',
            primaryHover: '#123FD6',
            primaryActive: '#0D31B0',
            primarySoft: 'rgba(25, 81, 252, 0.14)',
            primaryContrast: '#FFFFFF',
            secondary: '#0284C7',
            secondaryHover: '#0369A1',
            secondarySoft: 'rgba(2, 132, 199, 0.14)',
            secondaryContrast: '#FFFFFF',
            accent: '#0891B2',
            accentHover: '#0E7490',
            accentSoft: 'rgba(8, 145, 178, 0.16)',
            accentContrast: '#FFFFFF',
          },
          surface: {
            surface: '#E0F2FE',
            surfaceSecondary: 'rgba(224, 242, 254, 0.85)',
            surfaceTertiary: 'rgba(240, 249, 255, 0.78)',
            surfaceElevated: '#F0F9FF',
            surfaceNested: 'rgba(186, 230, 253, 0.55)',
            surfaceInteractive: 'rgba(255, 255, 255, 0.82)',
          },
          text: {
            textPrimary: '#03195B',
            textHeading: '#02103E',
            textSecondary: '#1E4E79',
            textMuted: '#3B6998',
            textInverse: '#F0F9FF',
            textLink: '#1951FC',
          },
          border: {
            border: 'rgba(255, 255, 255, 0.72)',
            borderSubtle: 'rgba(25, 81, 252, 0.20)',
            borderStrong: 'rgba(25, 81, 252, 0.42)',
            borderFocus: '#1951FC',
            divider: 'rgba(25, 81, 252, 0.16)',
          },
          interactive: {
            buttonPrimary: 'linear-gradient(135deg, #1951FC 0%, #0284C7 100%)',
            buttonPrimaryHover: 'linear-gradient(135deg, #123FD6 0%, #0369A1 100%)',
            buttonSecondary: 'rgba(240, 249, 255, 0.88)',
            tabActive: '#1951FC',
            tabHover: 'rgba(25, 81, 252, 0.12)',
            link: '#1951FC',
            selection: 'rgba(25, 81, 252, 0.20)',
            focusRing: '#1951FC',
          },
          status,
        };
      }
      return {
        background: {
          pageBg: '#050B14',
          pageBgSecondary: '#0A1128',
          pageBgGradient:
            ctx?.fallbackGradient ||
            'radial-gradient(circle at 20% 20%, rgba(6, 182, 212, 0.18) 0%, transparent 55%), radial-gradient(circle at 80% 80%, rgba(56, 189, 248, 0.14) 0%, transparent 60%), linear-gradient(145deg, #0A1128 0%, #050B14 50%, #030712 100%)',
          pageOverlay: ctx?.overlayBg || 'rgba(5, 11, 20, 0.22)',
          ambientColor: 'rgba(56, 189, 248, 0.18)',
          wallpaperOverlay: 'rgba(5, 11, 20, 0.28)',
        },
        brand: {
          primary: '#38BDF8',
          primaryHover: '#7DD3FC',
          primaryActive: '#0EA5E9',
          primarySoft: 'rgba(56, 189, 248, 0.16)',
          primaryContrast: '#030712',
          secondary: '#06B6D4',
          secondaryHover: '#22D3EE',
          secondarySoft: 'rgba(6, 182, 212, 0.18)',
          secondaryContrast: '#030712',
          accent: '#0284C7',
          accentHover: '#0EA5E9',
          accentSoft: 'rgba(2, 132, 199, 0.22)',
          accentContrast: '#FFFFFF',
        },
        surface: {
          surface: '#0D1C38',
          surfaceSecondary: 'rgba(13, 28, 56, 0.86)',
          surfaceTertiary: 'rgba(16, 34, 68, 0.78)',
          surfaceElevated: '#13284C',
          surfaceNested: 'rgba(9, 20, 42, 0.85)',
          surfaceInteractive: 'rgba(20, 40, 78, 0.85)',
        },
        text: {
          textPrimary: '#E2E8F0',
          textHeading: '#F0F9FF',
          textSecondary: '#BAE6FD',
          textMuted: '#7DD3FC',
          textInverse: '#050B14',
          textLink: '#38BDF8',
        },
        border: {
          border: 'rgba(56, 189, 248, 0.34)',
          borderSubtle: 'rgba(56, 189, 248, 0.22)',
          borderStrong: 'rgba(56, 189, 248, 0.52)',
          borderFocus: '#38BDF8',
          divider: 'rgba(56, 189, 248, 0.20)',
        },
        interactive: {
          buttonPrimary: 'linear-gradient(135deg, #06B6D4 0%, #0284C7 100%)',
          buttonPrimaryHover: 'linear-gradient(135deg, #22D3EE 0%, #0EA5E9 100%)',
          buttonSecondary: 'rgba(16, 28, 56, 0.88)',
          tabActive: '#38BDF8',
          tabHover: 'rgba(56, 189, 248, 0.16)',
          link: '#38BDF8',
          selection: 'rgba(56, 189, 248, 0.26)',
          focusRing: '#38BDF8',
        },
        status,
      };
    }

    case 'neumorphism-soft-ui': {
      if (!isDark) {
        return {
          background: {
            pageBg: '#E0E5EC',
            pageBgSecondary: '#D6DCE5',
            pageBgGradient: ctx?.fallbackGradient || '#E0E5EC',
            pageOverlay: 'transparent',
            ambientColor: 'rgba(79, 70, 229, 0.10)',
            wallpaperOverlay: 'transparent',
          },
          brand: {
            primary: '#4F46E5',
            primaryHover: '#4338CA',
            primaryActive: '#3730A3',
            primarySoft: 'rgba(79, 70, 229, 0.12)',
            primaryContrast: '#FFFFFF',
            secondary: '#6366F1',
            secondaryHover: '#4F46E5',
            secondarySoft: 'rgba(99, 102, 241, 0.14)',
            secondaryContrast: '#FFFFFF',
            accent: '#0EA5E9',
            accentHover: '#0284C7',
            accentSoft: 'rgba(14, 165, 233, 0.14)',
            accentContrast: '#FFFFFF',
          },
          surface: {
            surface: '#E0E5EC',
            surfaceSecondary: '#E0E5EC',
            surfaceTertiary: '#E0E5EC',
            surfaceElevated: '#E6EBF2',
            surfaceNested: '#D9DFE8',
            surfaceInteractive: '#E0E5EC',
          },
          text: {
            textPrimary: '#1E293B',
            textHeading: '#0F172A',
            textSecondary: '#334155',
            textMuted: '#64748B',
            textInverse: '#FFFFFF',
            textLink: '#4F46E5',
          },
          border: {
            border: 'rgba(163, 177, 198, 0.35)',
            borderSubtle: 'rgba(163, 177, 198, 0.22)',
            borderStrong: 'rgba(163, 177, 198, 0.55)',
            borderFocus: '#4F46E5',
            divider: 'rgba(163, 177, 198, 0.28)',
          },
          interactive: {
            buttonPrimary: 'linear-gradient(135deg, #4F46E5 0%, #3B82F6 100%)',
            buttonPrimaryHover: 'linear-gradient(135deg, #4338CA 0%, #2563EB 100%)',
            buttonSecondary: '#E0E5EC',
            tabActive: '#4F46E5',
            tabHover: 'rgba(79, 70, 229, 0.10)',
            link: '#4F46E5',
            selection: 'rgba(79, 70, 229, 0.18)',
            focusRing: '#4F46E5',
          },
          status,
        };
      }
      return {
        background: {
          pageBg: '#202633',
          pageBgSecondary: '#1B202C',
          pageBgGradient: ctx?.fallbackGradient || '#202633',
          pageOverlay: 'transparent',
          ambientColor: 'rgba(129, 140, 248, 0.12)',
          wallpaperOverlay: 'transparent',
        },
        brand: {
          primary: '#818CF8',
          primaryHover: '#A5B4FC',
          primaryActive: '#6366F1',
          primarySoft: 'rgba(129, 140, 248, 0.16)',
          primaryContrast: '#0F172A',
          secondary: '#6366F1',
          secondaryHover: '#818CF8',
          secondarySoft: 'rgba(99, 102, 241, 0.18)',
          secondaryContrast: '#FFFFFF',
          accent: '#38BDF8',
          accentHover: '#7DD3FC',
          accentSoft: 'rgba(56, 189, 248, 0.16)',
          accentContrast: '#0F172A',
        },
        surface: {
          surface: '#202633',
          surfaceSecondary: '#202633',
          surfaceTertiary: '#202633',
          surfaceElevated: '#252C3B',
          surfaceNested: '#1B202B',
          surfaceInteractive: '#202633',
        },
        text: {
          textPrimary: '#E6ECF5',
          textHeading: '#F8FAFC',
          textSecondary: '#B8C4D6',
          textMuted: '#8896AB',
          textInverse: '#12161F',
          textLink: '#818CF8',
        },
        border: {
          border: 'rgba(55, 66, 85, 0.45)',
          borderSubtle: 'rgba(55, 66, 85, 0.28)',
          borderStrong: 'rgba(129, 140, 248, 0.45)',
          borderFocus: '#818CF8',
          divider: 'rgba(55, 66, 85, 0.35)',
        },
        interactive: {
          buttonPrimary: 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)',
          buttonPrimaryHover: 'linear-gradient(135deg, #818CF8 0%, #6366F1 100%)',
          buttonSecondary: '#202633',
          tabActive: '#818CF8',
          tabHover: 'rgba(129, 140, 248, 0.14)',
          link: '#818CF8',
          selection: 'rgba(129, 140, 248, 0.24)',
          focusRing: '#818CF8',
        },
        status,
      };
    }

    case 'flat-soft-ui':
    case 'soft-elevated-ui': {
      if (mechanism === 'color') {
        return {
          background: {
            pageBg: '#1E1B4B',
            pageBgSecondary: '#2E1065',
            pageBgGradient:
              ctx?.fallbackGradient ||
              'linear-gradient(135deg, #1E1B4B 0%, #31104B 50%, #0F172A 100%)',
            pageOverlay: ctx?.overlayBg || 'rgba(30, 27, 75, 0.12)',
            ambientColor: 'rgba(139, 92, 246, 0.22)',
            wallpaperOverlay: 'rgba(30, 27, 75, 0.18)',
          },
          brand: {
            primary: '#A855F7',
            primaryHover: '#C084FC',
            primaryActive: '#9333EA',
            primarySoft: 'rgba(168, 85, 247, 0.18)',
            primaryContrast: '#FFFFFF',
            secondary: '#EC4899',
            secondaryHover: '#F472B6',
            secondarySoft: 'rgba(236, 72, 153, 0.18)',
            secondaryContrast: '#FFFFFF',
            accent: '#38BDF8',
            accentHover: '#7DD3FC',
            accentSoft: 'rgba(56, 189, 248, 0.18)',
            accentContrast: '#0F172A',
          },
          surface: {
            surface: '#28245C',
            surfaceSecondary: '#302B6A',
            surfaceTertiary: '#383278',
            surfaceElevated: '#413B87',
            surfaceNested: '#211D4E',
            surfaceInteractive: '#352F73',
          },
          text: {
            textPrimary: '#F4F7FB',
            textHeading: '#FFFFFF',
            textSecondary: '#DDD6FE',
            textMuted: '#A5B4FC',
            textInverse: '#1E1B4B',
            textLink: '#C084FC',
          },
          border: {
            border: 'rgba(192, 132, 252, 0.32)',
            borderSubtle: 'rgba(192, 132, 252, 0.20)',
            borderStrong: 'rgba(192, 132, 252, 0.50)',
            borderFocus: '#C084FC',
            divider: 'rgba(192, 132, 252, 0.22)',
          },
          interactive: {
            buttonPrimary: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
            buttonPrimaryHover: 'linear-gradient(135deg, #A855F7 0%, #F472B6 100%)',
            buttonSecondary: '#383278',
            tabActive: '#A855F7',
            tabHover: 'rgba(168, 85, 247, 0.16)',
            link: '#C084FC',
            selection: 'rgba(168, 85, 247, 0.26)',
            focusRing: '#C084FC',
          },
          status,
        };
      }
      if (!isDark) {
        return {
          background: {
            pageBg: '#F1F5F9',
            pageBgSecondary: '#E2E8F0',
            pageBgGradient:
              ctx?.fallbackGradient ||
              'linear-gradient(145deg, #F8FAFC 0%, #F1F5F9 52%, #E2E8F0 100%)',
            pageOverlay: ctx?.overlayBg || 'transparent',
            ambientColor: 'rgba(67, 56, 202, 0.08)',
            wallpaperOverlay: 'transparent',
          },
          brand: {
            primary: '#4338CA',
            primaryHover: '#3730A3',
            primaryActive: '#312E81',
            primarySoft: 'rgba(67, 56, 202, 0.10)',
            primaryContrast: '#FFFFFF',
            secondary: '#0284C7',
            secondaryHover: '#0369A1',
            secondarySoft: 'rgba(2, 132, 199, 0.12)',
            secondaryContrast: '#FFFFFF',
            accent: '#059669',
            accentHover: '#047857',
            accentSoft: 'rgba(5, 150, 105, 0.12)',
            accentContrast: '#FFFFFF',
          },
          surface: {
            surface: '#FFFFFF',
            surfaceSecondary: '#F8FAFC',
            surfaceTertiary: '#F1F5F9',
            surfaceElevated: '#FFFFFF',
            surfaceNested: '#E2E8F0',
            surfaceInteractive: '#F8FAFC',
          },
          text: {
            textPrimary: '#1E293B',
            textHeading: '#0F172A',
            textSecondary: '#475569',
            textMuted: '#64748B',
            textInverse: '#FFFFFF',
            textLink: '#4338CA',
          },
          border: {
            border: '#CBD5E1',
            borderSubtle: '#E2E8F0',
            borderStrong: '#94A3B8',
            borderFocus: '#4338CA',
            divider: '#E2E8F0',
          },
          interactive: {
            buttonPrimary: 'linear-gradient(135deg, #4338CA 0%, #2563EB 100%)',
            buttonPrimaryHover: 'linear-gradient(135deg, #3730A3 0%, #1D4ED8 100%)',
            buttonSecondary: '#F1F5F9',
            tabActive: '#4338CA',
            tabHover: 'rgba(67, 56, 202, 0.08)',
            link: '#4338CA',
            selection: 'rgba(67, 56, 202, 0.16)',
            focusRing: '#4338CA',
          },
          status,
        };
      }
      return {
        background: {
          pageBg: '#0F172A',
          pageBgSecondary: '#1E293B',
          pageBgGradient:
            ctx?.fallbackGradient ||
            'linear-gradient(145deg, #0F172A 0%, #1E293B 52%, #090E1A 100%)',
          pageOverlay: ctx?.overlayBg || 'transparent',
          ambientColor: 'rgba(56, 189, 248, 0.12)',
          wallpaperOverlay: 'transparent',
        },
        brand: {
          primary: '#38BDF8',
          primaryHover: '#7DD3FC',
          primaryActive: '#0EA5E9',
          primarySoft: 'rgba(56, 189, 248, 0.14)',
          primaryContrast: '#0F172A',
          secondary: '#818CF8',
          secondaryHover: '#A5B4FC',
          secondarySoft: 'rgba(129, 140, 248, 0.16)',
          secondaryContrast: '#0F172A',
          accent: '#34D399',
          accentHover: '#6EE7B7',
          accentSoft: 'rgba(52, 211, 153, 0.16)',
          accentContrast: '#0F172A',
        },
        surface: {
          surface: '#1E293B',
          surfaceSecondary: '#243044',
          surfaceTertiary: '#2A374E',
          surfaceElevated: '#334155',
          surfaceNested: '#161F2E',
          surfaceInteractive: '#293548',
        },
        text: {
          textPrimary: '#F1F5F9',
          textHeading: '#F8FAFC',
          textSecondary: '#CBD5E1',
          textMuted: '#94A3B8',
          textInverse: '#0F172A',
          textLink: '#38BDF8',
        },
        border: {
          border: 'rgba(148, 163, 184, 0.24)',
          borderSubtle: 'rgba(148, 163, 184, 0.16)',
          borderStrong: 'rgba(148, 163, 184, 0.40)',
          borderFocus: '#38BDF8',
          divider: 'rgba(148, 163, 184, 0.18)',
        },
        interactive: {
          buttonPrimary: 'linear-gradient(135deg, #38BDF8 0%, #818CF8 100%)',
          buttonPrimaryHover: 'linear-gradient(135deg, #7DD3FC 0%, #A5B4FC 100%)',
          buttonSecondary: '#2A374E',
          tabActive: '#38BDF8',
          tabHover: 'rgba(56, 189, 248, 0.14)',
          link: '#38BDF8',
          selection: 'rgba(56, 189, 248, 0.22)',
          focusRing: '#38BDF8',
        },
        status,
      };
    }

    case 'mica-fluent': {
      if (!isDark) {
        return {
          background: {
            pageBg: '#EEF3FB',
            pageBgSecondary: '#E3ECFA',
            pageBgGradient:
              ctx?.fallbackGradient ||
              'radial-gradient(circle at 18% 18%, rgba(79, 70, 229, 0.14) 0%, transparent 48%), radial-gradient(circle at 82% 24%, rgba(2, 132, 199, 0.14) 0%, transparent 48%), radial-gradient(circle at 52% 84%, rgba(219, 39, 119, 0.10) 0%, transparent 50%), linear-gradient(145deg, #EEF3FB 0%, #E3ECFA 52%, #DAE6F8 100%)',
            pageOverlay: ctx?.overlayBg || 'rgba(248, 251, 255, 0.08)',
            ambientColor: 'rgba(79, 70, 229, 0.12)',
            wallpaperOverlay: 'rgba(238, 243, 251, 0.10)',
          },
          brand: {
            primary: '#4F46E5',
            primaryHover: '#4338CA',
            primaryActive: '#3730A3',
            primarySoft: 'rgba(79, 70, 229, 0.12)',
            primaryContrast: '#FFFFFF',
            secondary: '#0284C7',
            secondaryHover: '#0369A1',
            secondarySoft: 'rgba(2, 132, 199, 0.12)',
            secondaryContrast: '#FFFFFF',
            accent: '#DB2777',
            accentHover: '#BE185D',
            accentSoft: 'rgba(219, 39, 119, 0.14)',
            accentContrast: '#FFFFFF',
          },
          surface: {
            surface: 'rgba(255, 255, 255, 0.84)',
            surfaceSecondary: 'rgba(248, 251, 255, 0.76)',
            surfaceTertiary: 'rgba(241, 246, 254, 0.80)',
            surfaceElevated: 'rgba(255, 255, 255, 0.94)',
            surfaceNested: 'rgba(255, 255, 255, 0.82)',
            surfaceInteractive: 'rgba(255, 255, 255, 0.90)',
          },
          text: {
            textPrimary: '#0F172A',
            textHeading: '#091124',
            textSecondary: '#334155',
            textMuted: '#475569',
            textInverse: '#FFFFFF',
            textLink: '#4F46E5',
          },
          border: {
            border: 'rgba(255, 255, 255, 0.80)',
            borderSubtle: 'rgba(79, 70, 229, 0.16)',
            borderStrong: 'rgba(79, 70, 229, 0.36)',
            borderFocus: '#4F46E5',
            divider: 'rgba(15, 23, 42, 0.10)',
          },
          interactive: {
            buttonPrimary: 'linear-gradient(135deg, #4F46E5 0%, #2563EB 52%, #0891B2 100%)',
            buttonPrimaryHover: 'linear-gradient(135deg, #4338CA 0%, #1D4ED8 52%, #0E7490 100%)',
            buttonSecondary: 'rgba(255, 255, 255, 0.84)',
            tabActive: '#4F46E5',
            tabHover: 'rgba(79, 70, 229, 0.10)',
            link: '#4F46E5',
            selection: 'rgba(79, 70, 229, 0.18)',
            focusRing: '#4F46E5',
          },
          status,
        };
      }
      return {
        background: {
          pageBg: '#0A0F1C',
          pageBgSecondary: '#11182B',
          pageBgGradient:
            ctx?.fallbackGradient ||
            'radial-gradient(circle at 18% 18%, rgba(129, 140, 248, 0.18) 0%, transparent 48%), radial-gradient(circle at 82% 24%, rgba(56, 189, 248, 0.16) 0%, transparent 48%), radial-gradient(circle at 52% 84%, rgba(244, 114, 182, 0.12) 0%, transparent 50%), linear-gradient(145deg, #0A0F1C 0%, #11182B 52%, #070B14 100%)',
          pageOverlay: ctx?.overlayBg || 'rgba(10, 15, 28, 0.22)',
          ambientColor: 'rgba(129, 140, 248, 0.16)',
          wallpaperOverlay: 'rgba(10, 15, 28, 0.28)',
        },
        brand: {
          primary: '#818CF8',
          primaryHover: '#A5B4FC',
          primaryActive: '#6366F1',
          primarySoft: 'rgba(129, 140, 248, 0.16)',
          primaryContrast: '#07111E',
          secondary: '#38BDF8',
          secondaryHover: '#7DD3FC',
          secondarySoft: 'rgba(56, 189, 248, 0.18)',
          secondaryContrast: '#07111E',
          accent: '#F472B6',
          accentHover: '#F9A8D4',
          accentSoft: 'rgba(244, 114, 182, 0.18)',
          accentContrast: '#07111E',
        },
        surface: {
          surface: '#12192B',
          surfaceSecondary: 'rgba(17, 24, 42, 0.78)',
          surfaceTertiary: 'rgba(24, 34, 58, 0.74)',
          surfaceElevated: '#1A243E',
          surfaceNested: 'rgba(14, 21, 38, 0.80)',
          surfaceInteractive: 'rgba(32, 44, 72, 0.84)',
        },
        text: {
          textPrimary: '#F8FAFC',
          textHeading: '#FFFFFF',
          textSecondary: '#CBD5E1',
          textMuted: '#94A3B8',
          textInverse: '#07111E',
          textLink: '#818CF8',
        },
        border: {
          border: 'rgba(255, 255, 255, 0.16)',
          borderSubtle: 'rgba(129, 140, 248, 0.20)',
          borderStrong: 'rgba(129, 140, 248, 0.42)',
          borderFocus: '#818CF8',
          divider: 'rgba(255, 255, 255, 0.14)',
        },
        interactive: {
          buttonPrimary: 'linear-gradient(135deg, #6366F1 0%, #2563EB 52%, #06B6D4 100%)',
          buttonPrimaryHover: 'linear-gradient(135deg, #818CF8 0%, #3B82F6 52%, #22D3EE 100%)',
          buttonSecondary: 'rgba(24, 34, 58, 0.84)',
          tabActive: '#818CF8',
          tabHover: 'rgba(129, 140, 248, 0.14)',
          link: '#818CF8',
          selection: 'rgba(129, 140, 248, 0.24)',
          focusRing: '#818CF8',
        },
        status,
      };
    }

    case 'liquid-glass':
    default: {
      const primary = ctx?.primaryHex || (isDark ? '#0A84FF' : '#007AFF');
      if (!isDark) {
        return {
          background: {
            pageBg: '#EEF4FB',
            pageBgSecondary: '#E4EEFA',
            pageBgGradient:
              ctx?.fallbackGradient ||
              'radial-gradient(circle at 16% 18%, rgba(125, 211, 252, 0.34) 0%, transparent 50%), radial-gradient(circle at 84% 80%, rgba(147, 197, 253, 0.30) 0%, transparent 54%), linear-gradient(145deg, #F5F9FE 0%, #E8F1FC 52%, #F1F6FD 100%)',
            pageOverlay: ctx?.overlayBg || 'rgba(240, 247, 255, 0.08)',
            ambientColor: 'rgba(0, 122, 255, 0.14)',
            wallpaperOverlay: 'rgba(240, 247, 255, 0.08)',
          },
          brand: {
            primary,
            primaryHover: '#0062CC',
            primaryActive: '#004FA6',
            primarySoft: 'rgba(0, 122, 255, 0.14)',
            primaryContrast: '#FFFFFF',
            secondary: '#38BDF8',
            secondaryHover: '#0EA5E9',
            secondarySoft: 'rgba(56, 189, 248, 0.16)',
            secondaryContrast: '#0F172A',
            accent: '#0066CC',
            accentHover: '#0052A3',
            accentSoft: 'rgba(0, 102, 204, 0.14)',
            accentContrast: '#FFFFFF',
          },
          surface: {
            surface: ctx?.surfaceHex || 'rgba(255, 255, 255, 0.54)',
            surfaceSecondary: 'rgba(255, 255, 255, 0.62)',
            surfaceTertiary: 'rgba(248, 251, 255, 0.48)',
            surfaceElevated: 'rgba(255, 255, 255, 0.78)',
            surfaceNested: 'rgba(244, 249, 255, 0.56)',
            surfaceInteractive: 'rgba(255, 255, 255, 0.72)',
          },
          text: {
            textPrimary: '#0F172A',
            textHeading: '#090E1A',
            textSecondary: '#334155',
            textMuted: '#475569',
            textInverse: '#FFFFFF',
            textLink: '#0066CC',
          },
          border: {
            border: 'rgba(255, 255, 255, 0.82)',
            borderSubtle: 'rgba(15, 23, 42, 0.10)',
            borderStrong: 'rgba(0, 122, 255, 0.34)',
            borderFocus: primary,
            divider: 'rgba(15, 23, 42, 0.10)',
          },
          interactive: {
            buttonPrimary: `linear-gradient(160deg, #2496FF 0%, ${primary} 54%, #005EC4 100%)`,
            buttonPrimaryHover: 'linear-gradient(160deg, #3AA3FF 0%, #0066D6 54%, #004FA6 100%)',
            buttonSecondary: 'rgba(255, 255, 255, 0.66)',
            tabActive: primary,
            tabHover: 'rgba(0, 122, 255, 0.12)',
            link: '#0066CC',
            selection: 'rgba(0, 122, 255, 0.18)',
            focusRing: primary,
          },
          status,
        };
      }
      return {
        background: {
          pageBg: '#0A0F1A',
          pageBgSecondary: '#11192B',
          pageBgGradient:
            ctx?.fallbackGradient ||
            'radial-gradient(circle at 16% 18%, rgba(10, 132, 255, 0.22) 0%, transparent 52%), radial-gradient(circle at 84% 82%, rgba(100, 210, 255, 0.16) 0%, transparent 54%), linear-gradient(145deg, #070B13 0%, #0D1628 52%, #09101E 100%)',
          pageOverlay: ctx?.overlayBg || 'rgba(10, 15, 26, 0.18)',
          ambientColor: 'rgba(10, 132, 255, 0.22)',
          wallpaperOverlay: 'rgba(10, 15, 26, 0.20)',
        },
        brand: {
          primary,
          primaryHover: '#409CFF',
          primaryActive: '#0066CC',
          primarySoft: 'rgba(10, 132, 255, 0.22)',
          primaryContrast: '#FFFFFF',
          secondary: '#64D2FF',
          secondaryHover: '#93E1FF',
          secondarySoft: 'rgba(100, 210, 255, 0.20)',
          secondaryContrast: '#0A0F1A',
          accent: '#64D2FF',
          accentHover: '#93E1FF',
          accentSoft: 'rgba(100, 210, 255, 0.20)',
          accentContrast: '#0A0F1A',
        },
        surface: {
          surface: ctx?.surfaceHex || 'rgba(18, 24, 38, 0.66)',
          surfaceSecondary: 'rgba(24, 32, 50, 0.72)',
          surfaceTertiary: 'rgba(28, 38, 58, 0.64)',
          surfaceElevated: 'rgba(34, 46, 70, 0.80)',
          surfaceNested: 'rgba(16, 22, 36, 0.68)',
          surfaceInteractive: 'rgba(30, 42, 64, 0.74)',
        },
        text: {
          textPrimary: '#F5F5F7',
          textHeading: '#FFFFFF',
          textSecondary: '#D1D9E6',
          textMuted: '#9BA8BC',
          textInverse: '#0A0F1A',
          textLink: '#64D2FF',
        },
        border: {
          border: 'rgba(255, 255, 255, 0.22)',
          borderSubtle: 'rgba(255, 255, 255, 0.12)',
          borderStrong: 'rgba(100, 210, 255, 0.42)',
          borderFocus: '#64D2FF',
          divider: 'rgba(255, 255, 255, 0.12)',
        },
        interactive: {
          buttonPrimary: `linear-gradient(160deg, #38A8FF 0%, ${primary} 54%, #0064D8 100%)`,
          buttonPrimaryHover: 'linear-gradient(160deg, #5AC8FA 0%, #2496FF 54%, #0A84FF 100%)',
          buttonSecondary: 'rgba(28, 38, 58, 0.74)',
          tabActive: primary,
          tabHover: 'rgba(10, 132, 255, 0.18)',
          link: '#64D2FF',
          selection: 'rgba(10, 132, 255, 0.26)',
          focusRing: '#64D2FF',
        },
        status,
      };
    }
  }
}

export function mergeThemeColorPalette(
  base: ThemeColorPalette,
  patch?: ThemeColorPalettePatch
): ThemeColorPalette {
  if (!patch) return base;
  return {
    background: { ...base.background, ...(patch.background || {}) },
    brand: { ...base.brand, ...(patch.brand || {}) },
    surface: { ...base.surface, ...(patch.surface || {}) },
    text: { ...base.text, ...(patch.text || {}) },
    border: { ...base.border, ...(patch.border || {}) },
    interactive: { ...base.interactive, ...(patch.interactive || {}) },
    status: { ...base.status, ...(patch.status || {}) },
  };
}

