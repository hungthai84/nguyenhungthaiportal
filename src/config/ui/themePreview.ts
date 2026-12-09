import type React from 'react';
import type {
  ActiveCardStyleMode,
  CardStyleConfig,
  CardStyleMode,
  ThemeColorPalette,
  ThemePaletteKind,
  ThemeVisualMeta,
} from './theme.types.ts';
import { getThemeEffectDefinition } from './themeEffects.ts';
import { ACTIVE_THEME_REGISTRY, THEME_VISUAL_META } from './themeRegistry.ts';
import { migrateThemeId } from './themeMigration.ts';
import { resolveTheme } from './themeResolver.ts';

export interface ThemePreviewStyleOverrides {
  sampleStylePatch?: React.CSSProperties;
  miniWrapStylePatch?: React.CSSProperties;
}

export interface ThemeColorIdentitySwatch {
  key: 'background' | 'surface' | 'primary' | 'secondary' | 'accent';
  labelVi: string;
  labelEn: string;
  color: string;
}

const PREVIEW_STYLE_OVERRIDES: Partial<Record<ActiveCardStyleMode, ThemePreviewStyleOverrides>> = {
  'liquid-glass': {
    sampleStylePatch: {
      background:
        'linear-gradient(145deg, rgba(255, 255, 255, 0.84) 0%, rgba(248, 246, 247, 0.78) 52%, rgba(241, 231, 229, 0.72) 100%)',
    },
    miniWrapStylePatch: {
      background:
        'linear-gradient(145deg, rgba(255, 255, 255, 0.84) 0%, rgba(245, 221, 224, 0.28) 50%, rgba(169, 230, 231, 0.24) 100%)',
      border: 'none',
    },
  },
  'dark-liquid-glass': {
    sampleStylePatch: {
      background:
        'linear-gradient(145deg, rgba(26, 38, 62, 0.88) 0%, rgba(23, 31, 51, 0.90) 55%, rgba(16, 26, 43, 0.94) 100%)',
    },
    miniWrapStylePatch: {
      background:
        'linear-gradient(145deg, rgba(23, 31, 51, 0.86) 0%, rgba(16, 26, 43, 0.90) 100%)',
      border: 'none',
    },
  },
  'mica-fluent': {
    sampleStylePatch: {
      background: 'rgba(255, 255, 255, 0.30)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      border: '1px solid rgba(255, 255, 255, 0.35)',
      boxShadow: '0px 4px 7px 2px rgba(0, 0, 0, 0.09)',
      color: '#1C0708',
    },
  },
};

export interface ResolvedThemePreview {
  id: ActiveCardStyleMode;
  visualMeta: ThemeVisualMeta;
  isMatteNeu: boolean;
  isBorderless: boolean;
  paletteKind: ThemePaletteKind;
  sampleStyle: React.CSSProperties;
  miniWrapStyle?: React.CSSProperties;
  colorPalette: ThemeColorPalette;
  swatches: ThemeColorIdentitySwatch[];
}

export function resolveThemePreview(
  presetOrId: CardStyleConfig | CardStyleMode | string,
  samplePropsOverride?: React.CSSProperties
): ResolvedThemePreview {
  const rawId = typeof presetOrId === 'string' ? presetOrId : presetOrId.id;
  const activeId = migrateThemeId(rawId);
  const entry = ACTIVE_THEME_REGISTRY[activeId] || ACTIVE_THEME_REGISTRY['cowhide-leather'];
  const preset = typeof presetOrId === 'string' ? entry.config : presetOrId;
  const effectDef = getThemeEffectDefinition(entry.effectId || preset.familyId);
  const overrides = PREVIEW_STYLE_OVERRIDES[activeId];
  const resolvedTheme = resolveTheme(activeId);
  const colorPalette = resolvedTheme.colorPalette;

  const baseSample = samplePropsOverride || preset.cardSampleStyle;
  const sampleStyle: React.CSSProperties = overrides?.sampleStylePatch
    ? { ...baseSample, ...overrides.sampleStylePatch }
    : { ...baseSample };

  let miniWrapStyle: React.CSSProperties | undefined;
  if (preset.miniPreviewWrapStyle) {
    if (overrides?.miniWrapStylePatch) {
      miniWrapStyle = {
        ...preset.miniPreviewWrapStyle,
        ...overrides.miniWrapStylePatch,
      };
    } else if (effectDef.isMatteNeu) {
      miniWrapStyle = {
        ...preset.miniPreviewWrapStyle,
        border: 'none',
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
      };
    } else {
      miniWrapStyle = {
        ...preset.miniPreviewWrapStyle,
        border: 'none',
      };
    }
  }

  const swatches: ThemeColorIdentitySwatch[] = [
    {
      key: 'background',
      labelVi: 'Nền website',
      labelEn: 'Page Background',
      color: colorPalette.background.pageBg,
    },
    {
      key: 'surface',
      labelVi: 'Bề mặt thẻ',
      labelEn: 'Card Surface',
      color: entry.cardSpec.surfaceColorHex || colorPalette.surface.surface,
    },
    {
      key: 'primary',
      labelVi: 'Màu chủ đạo',
      labelEn: 'Primary Brand',
      color: colorPalette.brand.primary,
    },
    {
      key: 'secondary',
      labelVi: 'Màu phụ trợ',
      labelEn: 'Secondary Brand',
      color: colorPalette.brand.secondary,
    },
    {
      key: 'accent',
      labelVi: 'Màu điểm nhấn',
      labelEn: 'Accent Highlight',
      color: colorPalette.brand.accent,
    },
  ];

  return {
    id: activeId,
    visualMeta: entry.visualMeta || THEME_VISUAL_META[activeId],
    isMatteNeu: effectDef.isMatteNeu,
    isBorderless: effectDef.isBorderless,
    paletteKind: entry.paletteKind || effectDef.paletteKind,
    sampleStyle,
    miniWrapStyle,
    colorPalette,
    swatches,
  };
}
