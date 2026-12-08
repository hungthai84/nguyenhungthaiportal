import type {
  BuiltInMaterialId,
  MaterialAppearancePreset,
  MaterialId,
  MaterialPreset,
  MaterialSurfaceLayerMap,
} from './material.types.ts';

interface SurfaceHierarchyInput {
  pageBg: string;
  headerBg: string;
  mainBg: string;
  sectionBg: string;
  subcardBg: string;
  miniBg: string;
  navBg: string;
  buttonBg: string;
  inputBg: string;
  modalBg: string;
  popupBg: string;
  tooltipBg: string;
  tint: string;
  borderShell: string;
  borderSection: string;
  borderSubcard: string;
  borderInput: string;
  borderFloating: string;
  shadowShell: string;
  shadowCard: string;
  shadowCardHover: string;
  shadowSubcard: string;
  shadowSubcardHover: string;
  shadowFloating: string;
  blurShell: string;
  blurCard: string;
  blurSubcard: string;
  blurFloating: string;
  saturation: string;
  highlightShell: string;
  highlightCard: string;
  highlightSubcard: string;
  baseTexOpacity: number;
}

function buildSurfaceHierarchy(input: SurfaceHierarchyInput): MaterialSurfaceLayerMap {
  const tex = input.baseTexOpacity;
  return {
    page: {
      background: input.pageBg,
      tint: input.tint,
      borderColor: 'transparent',
      shadow: 'none',
      blur: '0px',
      saturation: '100%',
      textureOpacity: Number((tex * 0.45).toFixed(2)),
      highlight: 'none',
    },
    header: {
      background: input.headerBg,
      tint: input.tint,
      borderColor: input.borderShell,
      shadow: input.shadowShell,
      hoverShadow: input.shadowShell,
      blur: input.blurShell,
      saturation: input.saturation,
      textureOpacity: Number((tex * 0.88).toFixed(2)),
      highlight: input.highlightShell,
    },
    main: {
      background: input.mainBg,
      tint: input.tint,
      borderColor: input.borderShell,
      shadow: input.shadowShell,
      hoverShadow: input.shadowShell,
      blur: input.blurShell,
      saturation: input.saturation,
      textureOpacity: Number((tex * 0.92).toFixed(2)),
      highlight: input.highlightShell,
    },
    section: {
      background: input.sectionBg,
      tint: input.tint,
      borderColor: input.borderSection,
      shadow: input.shadowCard,
      hoverShadow: input.shadowCardHover,
      blur: input.blurCard,
      saturation: input.saturation,
      textureOpacity: Number((tex * 0.78).toFixed(2)),
      highlight: input.highlightCard,
    },
    subcard: {
      background: input.subcardBg,
      tint: input.tint,
      borderColor: input.borderSubcard,
      shadow: input.shadowSubcard,
      hoverShadow: input.shadowSubcardHover,
      blur: input.blurSubcard,
      saturation: input.saturation,
      textureOpacity: Number((tex * 0.52).toFixed(2)),
      highlight: input.highlightSubcard,
    },
    mini: {
      background: input.miniBg,
      tint: input.tint,
      borderColor: input.borderSubcard,
      shadow: input.shadowSubcard,
      hoverShadow: input.shadowSubcardHover,
      blur: input.blurSubcard,
      saturation: input.saturation,
      textureOpacity: Number((tex * 0.36).toFixed(2)),
      highlight: input.highlightSubcard,
    },
    navigation: {
      background: input.navBg,
      tint: input.tint,
      borderColor: input.borderSection,
      shadow: input.shadowSubcard,
      hoverShadow: input.shadowCard,
      blur: input.blurSubcard,
      saturation: input.saturation,
      textureOpacity: Number((tex * 0.42).toFixed(2)),
      highlight: input.highlightSubcard,
    },
    button: {
      background: input.buttonBg,
      tint: input.tint,
      borderColor: input.borderSection,
      shadow: input.shadowSubcard,
      hoverShadow: input.shadowCard,
      blur: input.blurSubcard,
      saturation: input.saturation,
      textureOpacity: Number((tex * 0.32).toFixed(2)),
      highlight: input.highlightSubcard,
    },
    input: {
      background: input.inputBg,
      tint: input.tint,
      borderColor: input.borderInput,
      shadow: `inset 0 1px 2px rgba(0, 0, 0, 0.08)`,
      blur: input.blurSubcard,
      saturation: input.saturation,
      textureOpacity: Number((tex * 0.2).toFixed(2)),
      highlight: input.highlightSubcard,
    },
    modal: {
      background: input.modalBg,
      tint: input.tint,
      borderColor: input.borderFloating,
      shadow: input.shadowFloating,
      blur: input.blurFloating,
      saturation: input.saturation,
      textureOpacity: Number((tex * 0.65).toFixed(2)),
      highlight: input.highlightShell,
    },
    popup: {
      background: input.popupBg,
      tint: input.tint,
      borderColor: input.borderFloating,
      shadow: input.shadowFloating,
      blur: input.blurFloating,
      saturation: input.saturation,
      textureOpacity: Number((tex * 0.55).toFixed(2)),
      highlight: input.highlightCard,
    },
    tooltip: {
      background: input.tooltipBg,
      tint: input.tint,
      borderColor: input.borderFloating,
      shadow: input.shadowFloating,
      blur: input.blurSubcard,
      saturation: input.saturation,
      textureOpacity: Number((tex * 0.25).toFixed(2)),
      highlight: input.highlightSubcard,
    },
  };
}

function createLiquidGlassLight(): MaterialAppearancePreset {
  const shadowShell =
    '0 0 28px -6px rgba(15, 23, 42, 0.11), 0 10px 26px -10px rgba(15, 23, 42, 0.14), inset 0 1.5px 1px rgba(255, 255, 255, 0.94), inset 0 -1px 1px rgba(148, 163, 184, 0.18)';
  const shadowCard =
    '0 12px 28px -8px rgba(15, 23, 42, 0.12), inset 0 1.5px 1px rgba(255, 255, 255, 0.92), inset 0 -1px 1px rgba(148, 163, 184, 0.16)';
  const shadowCardHover =
    '0 20px 38px -10px rgba(15, 23, 42, 0.18), inset 0 1.5px 1.5px rgba(255, 255, 255, 0.98)';
  const shadowSubcard =
    '0 6px 16px -4px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.88)';
  const shadowSubcardHover =
    '0 10px 22px -6px rgba(15, 23, 42, 0.13), inset 0 1px 0 rgba(255, 255, 255, 0.95)';
  const shadowFloating =
    '0 24px 52px -12px rgba(15, 23, 42, 0.22), inset 0 1.5px 1px rgba(255, 255, 255, 0.95)';
  const shellFill =
    'linear-gradient(155deg, rgba(255, 255, 255, 0.62) 0%, rgba(244, 249, 255, 0.44) 55%, rgba(235, 245, 255, 0.56) 100%)';

  return {
    baseColor: 'rgba(248, 252, 255, 0.58)',
    tintColor: 'rgba(255, 255, 255, 0.24)',
    overlayColor: 'linear-gradient(135deg, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0.04) 50%, rgba(186, 230, 253, 0.16) 100%)',
    borderColor: 'rgba(255, 255, 255, 0.78)',
    edgeDetailColor: 'rgba(255, 255, 255, 0.92)',
    supportsBlur: true,
    defaultBlur: '20px',
    defaultSaturation: '185%',
    surfaceOpacity: 0.62,
    embossStyle: 'subtle-bevel',
    previewSwatches: ['#FFFFFF', '#E0F2FE', '#BAE6FD'],
    previewBackground:
      'linear-gradient(145deg, rgba(255, 255, 255, 0.82) 0%, rgba(224, 242, 254, 0.58) 52%, rgba(255, 255, 255, 0.74) 100%)',
    previewBorder: 'rgba(255, 255, 255, 0.88)',
    surfaces: buildSurfaceHierarchy({
      pageBg: 'rgba(245, 250, 255, 0.28)',
      headerBg: shellFill,
      mainBg: shellFill,
      sectionBg: 'linear-gradient(155deg, rgba(255, 255, 255, 0.70) 0%, rgba(241, 248, 255, 0.52) 100%)',
      subcardBg: 'linear-gradient(155deg, rgba(255, 255, 255, 0.78) 0%, rgba(246, 250, 255, 0.62) 100%)',
      miniBg: 'rgba(255, 255, 255, 0.72)',
      navBg: 'linear-gradient(160deg, rgba(255, 255, 255, 0.76) 0%, rgba(238, 247, 255, 0.56) 100%)',
      buttonBg: 'linear-gradient(160deg, rgba(255, 255, 255, 0.82) 0%, rgba(240, 247, 255, 0.64) 100%)',
      inputBg: 'rgba(255, 255, 255, 0.74)',
      modalBg: 'linear-gradient(160deg, rgba(255, 255, 255, 0.88) 0%, rgba(242, 248, 255, 0.80) 100%)',
      popupBg: 'linear-gradient(160deg, rgba(255, 255, 255, 0.90) 0%, rgba(242, 248, 255, 0.84) 100%)',
      tooltipBg: 'rgba(255, 255, 255, 0.94)',
      tint: 'rgba(255, 255, 255, 0.16)',
      borderShell: 'rgba(255, 255, 255, 0.82)',
      borderSection: 'rgba(255, 255, 255, 0.76)',
      borderSubcard: 'rgba(255, 255, 255, 0.72)',
      borderInput: 'rgba(148, 163, 184, 0.34)',
      borderFloating: 'rgba(255, 255, 255, 0.90)',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '20px',
      blurCard: '18px',
      blurSubcard: '14px',
      blurFloating: '24px',
      saturation: '185%',
      highlightShell: 'inset 0 1.5px 1px rgba(255, 255, 255, 0.95)',
      highlightCard: 'inset 0 1px 1px rgba(255, 255, 255, 0.90)',
      highlightSubcard: 'inset 0 1px 0 rgba(255, 255, 255, 0.84)',
      baseTexOpacity: 0.22,
    }),
    lighting: {
      ambientGradient: 'radial-gradient(120% 80% at 18% 8%, rgba(255, 255, 255, 0.56) 0%, transparent 62%)',
      rimHighlight: 'rgba(255, 255, 255, 0.94)',
      innerDepth: 'inset 0 -1px 2px rgba(148, 163, 184, 0.16)',
      glossLevel: 'specular',
    },
    reflection: {
      sheenGradient: 'linear-gradient(122deg, rgba(255, 255, 255, 0.65) 0%, rgba(255, 255, 255, 0.08) 38%, transparent 56%)',
      insetReflection: 'inset 0 1.5px 1px rgba(255, 255, 255, 0.94), inset 0 -1px 1px rgba(186, 230, 253, 0.35)',
      sheenOpacity: 0.55,
    },
    shadow: {
      shell: shadowShell,
      card: shadowCard,
      cardHover: shadowCardHover,
      subcard: shadowSubcard,
      subcardHover: shadowSubcardHover,
      floating: shadowFloating,
    },
    texture: {
      cssPattern:
        'radial-gradient(110% 70% at 15% 10%, rgba(255, 255, 255, 0.58) 0%, transparent 58%), radial-gradient(85% 65% at 88% 92%, rgba(186, 230, 253, 0.22) 0%, transparent 55%)',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'normal',
      opacity: 0.24,
    },
    interaction: {
      hoverBorderColor: 'rgba(255, 255, 255, 0.98)',
      hoverSurfaceOverlay: 'rgba(255, 255, 255, 0.16)',
      activeInsetShadow: 'inset 0 2px 5px rgba(15, 23, 42, 0.10)',
      hoverSheenOpacity: 0.72,
    },
  };
}

function createLiquidGlassDark(): MaterialAppearancePreset {
  const shadowShell =
    '0 0 32px -6px rgba(2, 6, 23, 0.64), 0 12px 30px -10px rgba(2, 6, 23, 0.58), inset 0 1px 1px rgba(255, 255, 255, 0.28), inset 0 -1px 1px rgba(2, 6, 23, 0.45)';
  const shadowCard =
    '0 14px 32px -8px rgba(2, 6, 23, 0.56), inset 0 1px 1px rgba(255, 255, 255, 0.24)';
  const shadowCardHover =
    '0 20px 42px -10px rgba(2, 6, 23, 0.72), inset 0 1.5px 1.5px rgba(255, 255, 255, 0.36)';
  const shadowSubcard =
    '0 8px 18px -6px rgba(2, 6, 23, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.18)';
  const shadowSubcardHover =
    '0 12px 24px -6px rgba(2, 6, 23, 0.56), inset 0 1px 0 rgba(255, 255, 255, 0.28)';
  const shadowFloating =
    '0 28px 60px -12px rgba(2, 6, 23, 0.78), inset 0 1px 1px rgba(255, 255, 255, 0.28)';
  const shellFill =
    'linear-gradient(155deg, rgba(22, 34, 56, 0.66) 0%, rgba(14, 22, 38, 0.54) 55%, rgba(18, 29, 49, 0.64) 100%)';

  return {
    baseColor: 'rgba(15, 23, 42, 0.60)',
    tintColor: 'rgba(148, 163, 184, 0.10)',
    overlayColor: 'linear-gradient(135deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.02) 48%, rgba(56, 189, 248, 0.10) 100%)',
    borderColor: 'rgba(255, 255, 255, 0.22)',
    edgeDetailColor: 'rgba(255, 255, 255, 0.34)',
    supportsBlur: true,
    defaultBlur: '20px',
    defaultSaturation: '180%',
    surfaceOpacity: 0.64,
    embossStyle: 'subtle-bevel',
    previewSwatches: ['#1E293B', '#0F172A', '#334155'],
    previewBackground:
      'linear-gradient(145deg, rgba(30, 41, 59, 0.78) 0%, rgba(15, 23, 42, 0.64) 55%, rgba(30, 58, 95, 0.54) 100%)',
    previewBorder: 'rgba(255, 255, 255, 0.26)',
    surfaces: buildSurfaceHierarchy({
      pageBg: 'rgba(10, 15, 28, 0.35)',
      headerBg: shellFill,
      mainBg: shellFill,
      sectionBg: 'linear-gradient(155deg, rgba(26, 39, 64, 0.68) 0%, rgba(15, 23, 42, 0.58) 100%)',
      subcardBg: 'linear-gradient(155deg, rgba(30, 45, 72, 0.74) 0%, rgba(17, 26, 46, 0.68) 100%)',
      miniBg: 'rgba(24, 36, 58, 0.72)',
      navBg: 'linear-gradient(160deg, rgba(30, 44, 70, 0.72) 0%, rgba(17, 26, 46, 0.64) 100%)',
      buttonBg: 'linear-gradient(160deg, rgba(34, 49, 76, 0.78) 0%, rgba(20, 30, 52, 0.68) 100%)',
      inputBg: 'rgba(15, 23, 42, 0.72)',
      modalBg: 'linear-gradient(160deg, rgba(22, 34, 56, 0.90) 0%, rgba(12, 19, 34, 0.86) 100%)',
      popupBg: 'linear-gradient(160deg, rgba(22, 34, 56, 0.92) 0%, rgba(12, 19, 34, 0.88) 100%)',
      tooltipBg: 'rgba(15, 23, 42, 0.95)',
      tint: 'rgba(255, 255, 255, 0.06)',
      borderShell: 'rgba(255, 255, 255, 0.24)',
      borderSection: 'rgba(255, 255, 255, 0.20)',
      borderSubcard: 'rgba(255, 255, 255, 0.16)',
      borderInput: 'rgba(255, 255, 255, 0.22)',
      borderFloating: 'rgba(255, 255, 255, 0.28)',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '20px',
      blurCard: '18px',
      blurSubcard: '14px',
      blurFloating: '24px',
      saturation: '180%',
      highlightShell: 'inset 0 1px 1px rgba(255, 255, 255, 0.28)',
      highlightCard: 'inset 0 1px 0 rgba(255, 255, 255, 0.22)',
      highlightSubcard: 'inset 0 1px 0 rgba(255, 255, 255, 0.16)',
      baseTexOpacity: 0.2,
    }),
    lighting: {
      ambientGradient: 'radial-gradient(120% 80% at 18% 8%, rgba(255, 255, 255, 0.18) 0%, transparent 58%)',
      rimHighlight: 'rgba(255, 255, 255, 0.34)',
      innerDepth: 'inset 0 -1px 2px rgba(2, 6, 23, 0.45)',
      glossLevel: 'specular',
    },
    reflection: {
      sheenGradient: 'linear-gradient(122deg, rgba(255, 255, 255, 0.20) 0%, rgba(255, 255, 255, 0.03) 38%, transparent 56%)',
      insetReflection: 'inset 0 1px 1px rgba(255, 255, 255, 0.28), inset 0 -1px 1px rgba(56, 189, 248, 0.14)',
      sheenOpacity: 0.48,
    },
    shadow: {
      shell: shadowShell,
      card: shadowCard,
      cardHover: shadowCardHover,
      subcard: shadowSubcard,
      subcardHover: shadowSubcardHover,
      floating: shadowFloating,
    },
    texture: {
      cssPattern:
        'radial-gradient(110% 70% at 16% 10%, rgba(255, 255, 255, 0.16) 0%, transparent 58%), radial-gradient(85% 65% at 88% 92%, rgba(56, 189, 248, 0.12) 0%, transparent 55%)',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'screen',
      opacity: 0.2,
    },
    interaction: {
      hoverBorderColor: 'rgba(255, 255, 255, 0.42)',
      hoverSurfaceOverlay: 'rgba(255, 255, 255, 0.08)',
      activeInsetShadow: 'inset 0 2px 6px rgba(2, 6, 23, 0.45)',
      hoverSheenOpacity: 0.65,
    },
  };
}

function createMicaFluentLight(): MaterialAppearancePreset {
  const shadowShell =
    '0 0 24px -4px rgba(15, 23, 42, 0.09), 0 8px 20px -6px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.82)';
  const shadowCard =
    '0 8px 22px -6px rgba(15, 23, 42, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.85)';
  const shadowCardHover =
    '0 14px 30px -8px rgba(15, 23, 42, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.94)';
  const shadowSubcard =
    '0 4px 12px -4px rgba(15, 23, 42, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.80)';
  const shadowSubcardHover =
    '0 8px 18px -4px rgba(15, 23, 42, 0.11), inset 0 1px 0 rgba(255, 255, 255, 0.90)';
  const shadowFloating =
    '0 20px 44px -10px rgba(15, 23, 42, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.92)';

  return {
    baseColor: 'rgba(248, 250, 252, 0.66)',
    tintColor: 'rgba(241, 245, 249, 0.34)',
    overlayColor: 'linear-gradient(180deg, rgba(255, 255, 255, 0.36) 0%, rgba(241, 245, 249, 0.18) 100%)',
    borderColor: 'rgba(255, 255, 255, 0.66)',
    edgeDetailColor: 'rgba(255, 255, 255, 0.86)',
    supportsBlur: true,
    defaultBlur: '26px',
    defaultSaturation: '150%',
    surfaceOpacity: 0.68,
    embossStyle: 'subtle-bevel',
    previewSwatches: ['#F8FAFC', '#E2E8F0', '#CBD5E1'],
    previewBackground:
      'linear-gradient(155deg, rgba(255, 255, 255, 0.78) 0%, rgba(241, 245, 249, 0.62) 100%)',
    previewBorder: 'rgba(255, 255, 255, 0.72)',
    surfaces: buildSurfaceHierarchy({
      pageBg: 'rgba(244, 246, 250, 0.38)',
      headerBg: 'rgba(250, 252, 255, 0.56)',
      mainBg: 'rgba(250, 252, 255, 0.56)',
      sectionBg: 'rgba(255, 255, 255, 0.68)',
      subcardBg: 'rgba(255, 255, 255, 0.78)',
      miniBg: 'rgba(255, 255, 255, 0.84)',
      navBg: 'rgba(255, 255, 255, 0.72)',
      buttonBg: 'rgba(255, 255, 255, 0.78)',
      inputBg: 'rgba(255, 255, 255, 0.84)',
      modalBg: 'rgba(252, 253, 255, 0.88)',
      popupBg: 'rgba(252, 253, 255, 0.90)',
      tooltipBg: 'rgba(255, 255, 255, 0.94)',
      tint: 'rgba(241, 245, 249, 0.25)',
      borderShell: 'rgba(255, 255, 255, 0.66)',
      borderSection: 'rgba(255, 255, 255, 0.72)',
      borderSubcard: 'rgba(148, 163, 184, 0.22)',
      borderInput: 'rgba(148, 163, 184, 0.30)',
      borderFloating: 'rgba(255, 255, 255, 0.82)',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '26px',
      blurCard: '20px',
      blurSubcard: '14px',
      blurFloating: '28px',
      saturation: '150%',
      highlightShell: 'inset 0 1px 0 rgba(255, 255, 255, 0.85)',
      highlightCard: 'inset 0 1px 0 rgba(255, 255, 255, 0.88)',
      highlightSubcard: 'inset 0 1px 0 rgba(255, 255, 255, 0.82)',
      baseTexOpacity: 0.14,
    }),
    lighting: {
      ambientGradient: 'linear-gradient(180deg, rgba(255, 255, 255, 0.42) 0%, transparent 50%)',
      rimHighlight: 'rgba(255, 255, 255, 0.85)',
      innerDepth: 'inset 0 -1px 0 rgba(148, 163, 184, 0.14)',
      glossLevel: 'satin',
    },
    reflection: {
      sheenGradient: 'linear-gradient(160deg, rgba(255, 255, 255, 0.38) 0%, transparent 45%)',
      insetReflection: 'inset 0 1px 0 rgba(255, 255, 255, 0.84)',
      sheenOpacity: 0.34,
    },
    shadow: {
      shell: shadowShell,
      card: shadowCard,
      cardHover: shadowCardHover,
      subcard: shadowSubcard,
      subcardHover: shadowSubcardHover,
      floating: shadowFloating,
    },
    texture: {
      cssPattern:
        'radial-gradient(rgba(15, 23, 42, 0.03) 0.75px, transparent 0.75px), linear-gradient(180deg, rgba(255, 255, 255, 0.28) 0%, transparent 100%)',
      imageAssetKey: 'mica-fluent',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'soft-light',
      opacity: 0.14,
    },
    interaction: {
      hoverBorderColor: 'rgba(255, 255, 255, 0.92)',
      hoverSurfaceOverlay: 'rgba(255, 255, 255, 0.22)',
      activeInsetShadow: 'inset 0 1px 3px rgba(15, 23, 42, 0.10)',
      hoverSheenOpacity: 0.48,
    },
  };
}

function createMicaFluentDark(): MaterialAppearancePreset {
  const shadowShell =
    '0 0 28px -4px rgba(2, 6, 23, 0.56), 0 10px 24px -6px rgba(2, 6, 23, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.14)';
  const shadowCard =
    '0 10px 26px -6px rgba(2, 6, 23, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.12)';
  const shadowCardHover =
    '0 16px 34px -8px rgba(2, 6, 23, 0.64), inset 0 1px 0 rgba(255, 255, 255, 0.20)';
  const shadowSubcard =
    '0 6px 14px -4px rgba(2, 6, 23, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.10)';
  const shadowSubcardHover =
    '0 10px 20px -4px rgba(2, 6, 23, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.16)';
  const shadowFloating =
    '0 24px 54px -10px rgba(2, 6, 23, 0.76), inset 0 1px 0 rgba(255, 255, 255, 0.18)';

  return {
    baseColor: 'rgba(24, 30, 44, 0.72)',
    tintColor: 'rgba(30, 41, 59, 0.38)',
    overlayColor: 'linear-gradient(180deg, rgba(255, 255, 255, 0.08) 0%, rgba(15, 23, 42, 0.18) 100%)',
    borderColor: 'rgba(255, 255, 255, 0.14)',
    edgeDetailColor: 'rgba(255, 255, 255, 0.22)',
    supportsBlur: true,
    defaultBlur: '26px',
    defaultSaturation: '140%',
    surfaceOpacity: 0.74,
    embossStyle: 'subtle-bevel',
    previewSwatches: ['#273142', '#1C2433', '#131924'],
    previewBackground:
      'linear-gradient(155deg, rgba(39, 49, 66, 0.78) 0%, rgba(24, 30, 44, 0.68) 100%)',
    previewBorder: 'rgba(255, 255, 255, 0.16)',
    surfaces: buildSurfaceHierarchy({
      pageBg: 'rgba(15, 20, 30, 0.42)',
      headerBg: 'rgba(26, 33, 48, 0.64)',
      mainBg: 'rgba(26, 33, 48, 0.64)',
      sectionBg: 'rgba(32, 41, 58, 0.74)',
      subcardBg: 'rgba(38, 48, 68, 0.80)',
      miniBg: 'rgba(42, 53, 74, 0.84)',
      navBg: 'rgba(34, 43, 62, 0.76)',
      buttonBg: 'rgba(38, 48, 68, 0.80)',
      inputBg: 'rgba(20, 26, 39, 0.82)',
      modalBg: 'rgba(24, 31, 46, 0.90)',
      popupBg: 'rgba(26, 34, 50, 0.92)',
      tooltipBg: 'rgba(18, 24, 36, 0.96)',
      tint: 'rgba(255, 255, 255, 0.04)',
      borderShell: 'rgba(255, 255, 255, 0.14)',
      borderSection: 'rgba(255, 255, 255, 0.12)',
      borderSubcard: 'rgba(255, 255, 255, 0.10)',
      borderInput: 'rgba(255, 255, 255, 0.16)',
      borderFloating: 'rgba(255, 255, 255, 0.20)',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '26px',
      blurCard: '20px',
      blurSubcard: '14px',
      blurFloating: '28px',
      saturation: '140%',
      highlightShell: 'inset 0 1px 0 rgba(255, 255, 255, 0.14)',
      highlightCard: 'inset 0 1px 0 rgba(255, 255, 255, 0.12)',
      highlightSubcard: 'inset 0 1px 0 rgba(255, 255, 255, 0.09)',
      baseTexOpacity: 0.14,
    }),
    lighting: {
      ambientGradient: 'linear-gradient(180deg, rgba(255, 255, 255, 0.09) 0%, transparent 50%)',
      rimHighlight: 'rgba(255, 255, 255, 0.18)',
      innerDepth: 'inset 0 -1px 0 rgba(2, 6, 23, 0.38)',
      glossLevel: 'satin',
    },
    reflection: {
      sheenGradient: 'linear-gradient(160deg, rgba(255, 255, 255, 0.10) 0%, transparent 45%)',
      insetReflection: 'inset 0 1px 0 rgba(255, 255, 255, 0.14)',
      sheenOpacity: 0.26,
    },
    shadow: {
      shell: shadowShell,
      card: shadowCard,
      cardHover: shadowCardHover,
      subcard: shadowSubcard,
      subcardHover: shadowSubcardHover,
      floating: shadowFloating,
    },
    texture: {
      cssPattern:
        'radial-gradient(rgba(255, 255, 255, 0.04) 0.75px, transparent 0.75px), linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, transparent 100%)',
      imageAssetKey: 'mica-fluent',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'soft-light',
      opacity: 0.12,
    },
    interaction: {
      hoverBorderColor: 'rgba(255, 255, 255, 0.28)',
      hoverSurfaceOverlay: 'rgba(255, 255, 255, 0.06)',
      activeInsetShadow: 'inset 0 2px 5px rgba(2, 6, 23, 0.42)',
      hoverSheenOpacity: 0.4,
    },
  };
}

function createPorcelainLight(): MaterialAppearancePreset {
  const shadowShell =
    '0 0 26px -4px rgba(15, 38, 92, 0.12), 0 8px 18px -6px rgba(29, 78, 216, 0.09), inset 0 2px 3px rgba(255, 255, 255, 0.98), inset 0 -1px 2px rgba(29, 78, 216, 0.12)';
  const shadowCard =
    '0 12px 26px -8px rgba(15, 38, 92, 0.11), inset 0 1.5px 2px rgba(255, 255, 255, 0.96), inset 0 -1px 2px rgba(29, 78, 216, 0.09)';
  const shadowCardHover =
    '0 18px 34px -8px rgba(15, 38, 92, 0.16), inset 0 2px 3px rgba(255, 255, 255, 1), inset 0 -1px 2px rgba(29, 78, 216, 0.14)';
  const shadowSubcard =
    '0 5px 14px -4px rgba(15, 38, 92, 0.07), inset 0 1px 1.5px rgba(255, 255, 255, 0.92)';
  const shadowSubcardHover =
    '0 9px 18px -4px rgba(15, 38, 92, 0.12), inset 0 1px 2px rgba(255, 255, 255, 0.96)';
  const shadowFloating =
    '0 24px 48px -10px rgba(15, 38, 92, 0.20), inset 0 2px 3px rgba(255, 255, 255, 0.98)';
  const glazeShell =
    'radial-gradient(circle at 14% 12%, rgba(255, 255, 255, 0.98) 0%, rgba(255, 255, 255, 0.35) 38%, transparent 66%), radial-gradient(circle at 88% 86%, rgba(29, 78, 216, 0.07) 0%, transparent 56%), linear-gradient(145deg, #FFFFFF 0%, #F7FAFF 56%, #ECF3FE 100%)';

  const qinghuaPatternLight =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cg fill='none' stroke='%231D4ED8' stroke-opacity='0.34' stroke-width='1.05'%3E%3Cellipse cx='80' cy='58' rx='7' ry='15'/%3E%3Cellipse cx='80' cy='102' rx='7' ry='15'/%3E%3Cellipse cx='58' cy='80' rx='15' ry='7'/%3E%3Cellipse cx='102' cy='80' rx='15' ry='7'/%3E%3Cellipse cx='64.5' cy='64.5' rx='6.5' ry='14' transform='rotate(-45 64.5 64.5)'/%3E%3Cellipse cx='95.5' cy='64.5' rx='6.5' ry='14' transform='rotate(45 95.5 64.5)'/%3E%3Cellipse cx='64.5' cy='95.5' rx='6.5' ry='14' transform='rotate(45 64.5 95.5)'/%3E%3Cellipse cx='95.5' cy='95.5' rx='6.5' ry='14' transform='rotate(-45 95.5 95.5)'/%3E%3Ccircle cx='80' cy='80' r='11' stroke-dasharray='2.2 2.2'/%3E%3Ccircle cx='0' cy='0' r='22'/%3E%3Ccircle cx='160' cy='0' r='22'/%3E%3Ccircle cx='0' cy='160' r='22'/%3E%3Ccircle cx='160' cy='160' r='22'/%3E%3Ccircle cx='0' cy='0' r='12' stroke-dasharray='2 2'/%3E%3Ccircle cx='160' cy='0' r='12' stroke-dasharray='2 2'/%3E%3Ccircle cx='0' cy='160' r='12' stroke-dasharray='2 2'/%3E%3Ccircle cx='160' cy='160' r='12' stroke-dasharray='2 2'/%3E%3Cpath d='M62 62 C48 48 42 28 24 22 C36 34 38 48 22 46'/%3E%3Cpath d='M98 62 C112 48 118 28 136 22 C124 34 122 48 138 46'/%3E%3Cpath d='M62 98 C48 112 42 132 24 138 C36 126 38 112 22 114'/%3E%3Cpath d='M98 98 C112 112 118 132 136 138 C124 126 122 112 138 114'/%3E%3C/g%3E%3Cg fill='%231D4ED8' fill-opacity='0.14'%3E%3Ccircle cx='80' cy='80' r='7'/%3E%3Ccircle cx='80' cy='16' r='2.4'/%3E%3Ccircle cx='80' cy='144' r='2.4'/%3E%3Ccircle cx='16' cy='80' r='2.4'/%3E%3Ccircle cx='144' cy='80' r='2.4'/%3E%3C/g%3E%3Cg fill='%23C59B4E' fill-opacity='0.48'%3E%3Ccircle cx='80' cy='80' r='3'/%3E%3Ccircle cx='0' cy='0' r='4'/%3E%3Ccircle cx='160' cy='0' r='4'/%3E%3Ccircle cx='0' cy='160' r='4'/%3E%3Ccircle cx='160' cy='160' r='4'/%3E%3C/g%3E%3C/svg%3E\")";

  return {
    baseColor: '#F7FAFF',
    tintColor: 'rgba(29, 78, 216, 0.04)',
    overlayColor: 'linear-gradient(135deg, rgba(255, 255, 255, 0.65) 0%, transparent 55%)',
    borderColor: '#B8CEF0',
    edgeDetailColor: 'rgba(29, 78, 216, 0.28)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'glazed-rim',
    previewSwatches: ['#FFFFFF', '#1D4ED8', '#C59B4E'],
    previewBackground: glazeShell,
    previewBorder: '#B8CEF0',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#F2F6FD',
      headerBg: glazeShell,
      mainBg: glazeShell,
      sectionBg: 'radial-gradient(circle at 18% 12%, rgba(255, 255, 255, 0.98) 0%, transparent 52%), linear-gradient(145deg, #FFFFFF 0%, #F8FBFF 58%, #EEF4FE 100%)',
      subcardBg: 'linear-gradient(145deg, #F6FAFF 0%, #EBF2FC 100%)',
      miniBg: '#F0F5FE',
      navBg: 'linear-gradient(145deg, #FFFFFF 0%, #EDF4FF 100%)',
      buttonBg: 'linear-gradient(145deg, #FFFFFF 0%, #EDF4FF 100%)',
      inputBg: '#FFFFFF',
      modalBg: 'linear-gradient(145deg, #FFFFFF 0%, #F4F8FF 100%)',
      popupBg: 'linear-gradient(145deg, #FFFFFF 0%, #F4F8FF 100%)',
      tooltipBg: '#F8FBFF',
      tint: 'rgba(29, 78, 216, 0.03)',
      borderShell: '#B8CEF0',
      borderSection: '#C2D5F3',
      borderSubcard: '#CCDDF6',
      borderInput: '#AEC6EC',
      borderFloating: '#B6CCF0',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '0px',
      blurCard: '0px',
      blurSubcard: '0px',
      blurFloating: '0px',
      saturation: '100%',
      highlightShell: 'inset 0 2px 3px rgba(255, 255, 255, 0.98)',
      highlightCard: 'inset 0 1.5px 2px rgba(255, 255, 255, 0.95)',
      highlightSubcard: 'inset 0 1px 1.5px rgba(255, 255, 255, 0.90)',
      baseTexOpacity: 0.18,
    }),
    lighting: {
      ambientGradient: 'radial-gradient(circle at 15% 12%, rgba(255, 255, 255, 0.85) 0%, transparent 54%)',
      rimHighlight: 'rgba(255, 255, 255, 0.98)',
      innerDepth: 'inset 0 -1px 2px rgba(29, 78, 216, 0.12)',
      glossLevel: 'glazed',
    },
    reflection: {
      sheenGradient: 'linear-gradient(125deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0) 48%)',
      insetReflection: 'inset 0 2px 3px rgba(255, 255, 255, 0.98), inset 0 -1px 2px rgba(29, 78, 216, 0.14)',
      sheenOpacity: 0.52,
    },
    shadow: {
      shell: shadowShell,
      card: shadowCard,
      cardHover: shadowCardHover,
      subcard: shadowSubcard,
      subcardHover: shadowSubcardHover,
      floating: shadowFloating,
    },
    texture: {
      cssPattern: qinghuaPatternLight,
      imageAssetKey: 'porcelain-ceramic-macro',
      size: '160px 160px',
      position: 'center',
      repeat: 'repeat',
      blendMode: 'multiply',
      opacity: 0.18,
    },
    interaction: {
      hoverBorderColor: '#8FB2E8',
      hoverSurfaceOverlay: 'rgba(255, 255, 255, 0.25)',
      activeInsetShadow: 'inset 0 2px 4px rgba(15, 38, 92, 0.10)',
      hoverSheenOpacity: 0.68,
    },
  };
}

function createPorcelainDark(): MaterialAppearancePreset {
  const shadowShell =
    '0 0 30px -4px rgba(2, 7, 18, 0.76), 0 10px 22px -6px rgba(37, 99, 235, 0.16), inset 0 1.5px 2px rgba(191, 219, 254, 0.18), inset 0 -1px 2px rgba(147, 197, 253, 0.10)';
  const shadowCard =
    '0 14px 28px -8px rgba(2, 7, 18, 0.68), inset 0 1px 2px rgba(191, 219, 254, 0.14)';
  const shadowCardHover =
    '0 20px 38px -8px rgba(2, 7, 18, 0.78), inset 0 1.5px 2px rgba(191, 219, 254, 0.24)';
  const shadowSubcard =
    '0 8px 16px -6px rgba(2, 7, 18, 0.56), inset 0 1px 1px rgba(191, 219, 254, 0.11)';
  const shadowSubcardHover =
    '0 12px 22px -6px rgba(2, 7, 18, 0.66), inset 0 1px 1.5px rgba(191, 219, 254, 0.18)';
  const shadowFloating =
    '0 26px 56px -12px rgba(2, 7, 18, 0.84), inset 0 1.5px 2px rgba(191, 219, 254, 0.20)';
  const glazeDark =
    'radial-gradient(circle at 16% 12%, rgba(147, 197, 253, 0.14) 0%, transparent 48%), linear-gradient(145deg, #16294C 0%, #0F1D38 56%, #091326 100%)';

  const qinghuaPatternDark =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cg fill='none' stroke='%2360A5FA' stroke-opacity='0.38' stroke-width='1.05'%3E%3Cellipse cx='80' cy='58' rx='7' ry='15'/%3E%3Cellipse cx='80' cy='102' rx='7' ry='15'/%3E%3Cellipse cx='58' cy='80' rx='15' ry='7'/%3E%3Cellipse cx='102' cy='80' rx='15' ry='7'/%3E%3Cellipse cx='64.5' cy='64.5' rx='6.5' ry='14' transform='rotate(-45 64.5 64.5)'/%3E%3Cellipse cx='95.5' cy='64.5' rx='6.5' ry='14' transform='rotate(45 95.5 64.5)'/%3E%3Cellipse cx='64.5' cy='95.5' rx='6.5' ry='14' transform='rotate(45 64.5 95.5)'/%3E%3Cellipse cx='95.5' cy='95.5' rx='6.5' ry='14' transform='rotate(-45 95.5 95.5)'/%3E%3Ccircle cx='80' cy='80' r='11' stroke-dasharray='2.2 2.2'/%3E%3Ccircle cx='0' cy='0' r='22'/%3E%3Ccircle cx='160' cy='0' r='22'/%3E%3Ccircle cx='0' cy='160' r='22'/%3E%3Ccircle cx='160' cy='160' r='22'/%3E%3Ccircle cx='0' cy='0' r='12' stroke-dasharray='2 2'/%3E%3Ccircle cx='160' cy='0' r='12' stroke-dasharray='2 2'/%3E%3Ccircle cx='0' cy='160' r='12' stroke-dasharray='2 2'/%3E%3Ccircle cx='160' cy='160' r='12' stroke-dasharray='2 2'/%3E%3Cpath d='M62 62 C48 48 42 28 24 22 C36 34 38 48 22 46'/%3E%3Cpath d='M98 62 C112 48 118 28 136 22 C124 34 122 48 138 46'/%3E%3Cpath d='M62 98 C48 112 42 132 24 138 C36 126 38 112 22 114'/%3E%3Cpath d='M98 98 C112 112 118 132 136 138 C124 126 122 112 138 114'/%3E%3C/g%3E%3Cg fill='%2360A5FA' fill-opacity='0.14'%3E%3Ccircle cx='80' cy='80' r='7'/%3E%3Ccircle cx='80' cy='16' r='2.4'/%3E%3Ccircle cx='80' cy='144' r='2.4'/%3E%3Ccircle cx='16' cy='80' r='2.4'/%3E%3Ccircle cx='144' cy='80' r='2.4'/%3E%3C/g%3E%3Cg fill='%23E2B86B' fill-opacity='0.52'%3E%3Ccircle cx='80' cy='80' r='3'/%3E%3Ccircle cx='0' cy='0' r='4'/%3E%3Ccircle cx='160' cy='0' r='4'/%3E%3Ccircle cx='0' cy='160' r='4'/%3E%3Ccircle cx='160' cy='160' r='4'/%3E%3C/g%3E%3C/svg%3E\")";

  return {
    baseColor: '#0F1D38',
    tintColor: 'rgba(96, 165, 250, 0.08)',
    overlayColor: 'linear-gradient(135deg, rgba(191, 219, 254, 0.10) 0%, transparent 52%)',
    borderColor: 'rgba(147, 197, 253, 0.28)',
    edgeDetailColor: 'rgba(147, 197, 253, 0.36)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'glazed-rim',
    previewSwatches: ['#0F1D38', '#60A5FA', '#E2B86B'],
    previewBackground: glazeDark,
    previewBorder: 'rgba(147, 197, 253, 0.30)',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#081124',
      headerBg: glazeDark,
      mainBg: glazeDark,
      sectionBg: 'linear-gradient(145deg, #192E54 0%, #112140 58%, #0B162C 100%)',
      subcardBg: 'linear-gradient(145deg, #15284A 0%, #0E1B33 100%)',
      miniBg: '#122240',
      navBg: 'linear-gradient(145deg, #182C51 0%, #101F3B 100%)',
      buttonBg: 'linear-gradient(145deg, #1B315A 0%, #122343 100%)',
      inputBg: '#0C172D',
      modalBg: 'linear-gradient(145deg, #16294C 0%, #0D1930 100%)',
      popupBg: 'linear-gradient(145deg, #16294C 0%, #0D1930 100%)',
      tooltipBg: '#0A1428',
      tint: 'rgba(96, 165, 250, 0.06)',
      borderShell: 'rgba(147, 197, 253, 0.30)',
      borderSection: 'rgba(147, 197, 253, 0.24)',
      borderSubcard: 'rgba(147, 197, 253, 0.18)',
      borderInput: 'rgba(147, 197, 253, 0.28)',
      borderFloating: 'rgba(147, 197, 253, 0.34)',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '0px',
      blurCard: '0px',
      blurSubcard: '0px',
      blurFloating: '0px',
      saturation: '100%',
      highlightShell: 'inset 0 1.5px 2px rgba(191, 219, 254, 0.18)',
      highlightCard: 'inset 0 1px 2px rgba(191, 219, 254, 0.14)',
      highlightSubcard: 'inset 0 1px 1px rgba(191, 219, 254, 0.10)',
      baseTexOpacity: 0.2,
    }),
    lighting: {
      ambientGradient: 'radial-gradient(circle at 16% 12%, rgba(191, 219, 254, 0.14) 0%, transparent 50%)',
      rimHighlight: 'rgba(191, 219, 254, 0.22)',
      innerDepth: 'inset 0 -1px 2px rgba(2, 7, 18, 0.56)',
      glossLevel: 'glazed',
    },
    reflection: {
      sheenGradient: 'linear-gradient(125deg, rgba(191, 219, 254, 0.14) 0%, transparent 48%)',
      insetReflection: 'inset 0 1.5px 2px rgba(191, 219, 254, 0.18)',
      sheenOpacity: 0.42,
    },
    shadow: {
      shell: shadowShell,
      card: shadowCard,
      cardHover: shadowCardHover,
      subcard: shadowSubcard,
      subcardHover: shadowSubcardHover,
      floating: shadowFloating,
    },
    texture: {
      cssPattern: qinghuaPatternDark,
      imageAssetKey: 'porcelain-ceramic-bg',
      size: '160px 160px',
      position: 'center',
      repeat: 'repeat',
      blendMode: 'screen',
      opacity: 0.22,
    },
    interaction: {
      hoverBorderColor: 'rgba(191, 219, 254, 0.48)',
      hoverSurfaceOverlay: 'rgba(147, 197, 253, 0.06)',
      activeInsetShadow: 'inset 0 2px 5px rgba(2, 7, 18, 0.55)',
      hoverSheenOpacity: 0.55,
    },
  };
}

function createCowhideLeatherLight(): MaterialAppearancePreset {
  const shadowShell =
    '0 0 26px -4px rgba(84, 52, 22, 0.15), 0 10px 22px -6px rgba(84, 52, 22, 0.13), inset 0 1.5px 2px rgba(255, 250, 240, 0.84), inset 0 -2px 4px rgba(108, 66, 24, 0.12)';
  const shadowCard =
    '0 12px 24px -8px rgba(84, 52, 22, 0.14), inset 0 1px 2px rgba(255, 250, 240, 0.80), inset 0 -2px 3px rgba(108, 66, 24, 0.10)';
  const shadowCardHover =
    '0 18px 34px -8px rgba(84, 52, 22, 0.20), inset 0 1.5px 2px rgba(255, 250, 240, 0.88)';
  const shadowSubcard =
    '0 6px 14px -4px rgba(84, 52, 22, 0.10), inset 0 1px 1px rgba(255, 250, 240, 0.72)';
  const shadowSubcardHover =
    '0 10px 20px -4px rgba(84, 52, 22, 0.15), inset 0 1px 1.5px rgba(255, 250, 240, 0.80)';
  const shadowFloating =
    '0 24px 48px -10px rgba(68, 40, 16, 0.24), inset 0 1.5px 2px rgba(255, 250, 240, 0.84)';
  const leatherShell =
    'radial-gradient(rgba(120, 74, 28, 0.045) 1px, transparent 1px), linear-gradient(148deg, #FAF3E8 0%, #F1E4D0 55%, #E8D5BA 100%)';

  return {
    baseColor: '#F3E7D5',
    tintColor: 'rgba(164, 108, 42, 0.07)',
    overlayColor: 'linear-gradient(150deg, rgba(255, 250, 240, 0.44) 0%, transparent 62%)',
    borderColor: '#CEB08A',
    edgeDetailColor: 'rgba(146, 92, 34, 0.36)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'stitched-rim',
    previewSwatches: ['#FAF3E8', '#EBD8BC', '#C7A376'],
    previewBackground: leatherShell,
    previewBorder: '#CEB08A',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#F4EBDC',
      headerBg: leatherShell,
      mainBg: leatherShell,
      sectionBg: 'linear-gradient(150deg, #FCF7EE 0%, #F4E8D6 58%, #ECDBC2 100%)',
      subcardBg: 'linear-gradient(150deg, #F7EFE2 0%, #ECE0CC 100%)',
      miniBg: '#F2E7D6',
      navBg: 'linear-gradient(155deg, #FAF3E7 0%, #ECDAC0 100%)',
      buttonBg: 'linear-gradient(155deg, #FCF7EE 0%, #EEDEC7 100%)',
      inputBg: '#FCF8F1',
      modalBg: 'linear-gradient(150deg, #FBF5EB 0%, #EFE2CD 100%)',
      popupBg: 'linear-gradient(150deg, #FBF5EB 0%, #EFE2CD 100%)',
      tooltipBg: '#FAF3E8',
      tint: 'rgba(164, 108, 42, 0.05)',
      borderShell: '#CEB08A',
      borderSection: '#D5BA97',
      borderSubcard: '#DEC7A9',
      borderInput: '#C9AA83',
      borderFloating: '#C8A77E',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '0px',
      blurCard: '0px',
      blurSubcard: '0px',
      blurFloating: '0px',
      saturation: '100%',
      highlightShell: 'inset 0 1.5px 2px rgba(255, 250, 240, 0.84)',
      highlightCard: 'inset 0 1px 2px rgba(255, 250, 240, 0.80)',
      highlightSubcard: 'inset 0 1px 1px rgba(255, 250, 240, 0.72)',
      baseTexOpacity: 0.16,
    }),
    lighting: {
      ambientGradient: 'radial-gradient(circle at 20% 14%, rgba(255, 250, 240, 0.52) 0%, transparent 60%)',
      rimHighlight: 'rgba(255, 250, 240, 0.84)',
      innerDepth: 'inset 0 -2px 4px rgba(108, 66, 24, 0.12)',
      glossLevel: 'matte',
    },
    reflection: {
      sheenGradient: 'linear-gradient(135deg, rgba(255, 248, 234, 0.30) 0%, transparent 50%)',
      insetReflection: 'inset 0 1px 2px rgba(255, 250, 240, 0.80)',
      sheenOpacity: 0.24,
    },
    shadow: {
      shell: shadowShell,
      card: shadowCard,
      cardHover: shadowCardHover,
      subcard: shadowSubcard,
      subcardHover: shadowSubcardHover,
      floating: shadowFloating,
    },
    texture: {
      cssPattern:
        'radial-gradient(rgba(120, 74, 28, 0.06) 0.9px, transparent 0.9px), radial-gradient(rgba(255, 250, 240, 0.32) 0.9px, transparent 0.9px)',
      imageAssetKey: 'cowhide-leather',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'soft-light',
      opacity: 0.14,
    },
    interaction: {
      hoverBorderColor: '#B38956',
      hoverSurfaceOverlay: 'rgba(255, 250, 240, 0.22)',
      activeInsetShadow: 'inset 0 2px 5px rgba(84, 52, 22, 0.18)',
      hoverSheenOpacity: 0.36,
    },
  };
}

function createCowhideLeatherDark(): MaterialAppearancePreset {
  const shadowShell =
    '0 0 32px -4px rgba(8, 4, 2, 0.72), 0 12px 28px -6px rgba(8, 4, 2, 0.64), inset 0 1.5px 3px rgba(255, 222, 178, 0.16), inset 0 -3px 6px rgba(0, 0, 0, 0.56)';
  const shadowCard =
    '0 14px 30px -8px rgba(8, 4, 2, 0.64), inset 0 1.5px 2px rgba(255, 222, 178, 0.14), inset 0 -2px 5px rgba(0, 0, 0, 0.48)';
  const shadowCardHover =
    '0 20px 38px -8px rgba(8, 4, 2, 0.76), inset 0 1.5px 3px rgba(255, 228, 188, 0.22)';
  const shadowSubcard =
    '0 8px 18px -5px rgba(8, 4, 2, 0.52), inset 0 1px 2px rgba(255, 222, 178, 0.11)';
  const shadowSubcardHover =
    '0 12px 24px -5px rgba(8, 4, 2, 0.62), inset 0 1px 2px rgba(255, 222, 178, 0.16)';
  const shadowFloating =
    '0 28px 58px -12px rgba(5, 2, 1, 0.84), inset 0 1.5px 2px rgba(255, 222, 178, 0.16)';
  const leatherDark =
    'radial-gradient(rgba(255, 224, 182, 0.04) 1px, transparent 1px), linear-gradient(148deg, #3A2315 0%, #2B190E 55%, #20120A 100%)';

  return {
    baseColor: '#2B190E',
    tintColor: 'rgba(180, 111, 46, 0.12)',
    overlayColor: 'linear-gradient(150deg, rgba(255, 222, 178, 0.08) 0%, transparent 56%)',
    borderColor: 'rgba(212, 160, 88, 0.34)',
    edgeDetailColor: 'rgba(245, 222, 179, 0.42)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'stitched-rim',
    previewSwatches: ['#4B2E1B', '#2E1B10', '#1E1109'],
    previewBackground: leatherDark,
    previewBorder: 'rgba(212, 160, 88, 0.36)',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#190E08',
      headerBg: leatherDark,
      mainBg: leatherDark,
      sectionBg: 'linear-gradient(150deg, #432818 0%, #311D11 58%, #24140B 100%)',
      subcardBg: 'linear-gradient(150deg, #372114 0%, #26160D 100%)',
      miniBg: '#2D1A0F',
      navBg: 'linear-gradient(155deg, #412718 0%, #2A180E 100%)',
      buttonBg: 'linear-gradient(155deg, #472B1A 0%, #2F1B10 100%)',
      inputBg: '#21130B',
      modalBg: 'linear-gradient(150deg, #392215 0%, #22130B 100%)',
      popupBg: 'linear-gradient(150deg, #392215 0%, #22130B 100%)',
      tooltipBg: '#1D1009',
      tint: 'rgba(180, 111, 46, 0.08)',
      borderShell: 'rgba(212, 160, 88, 0.34)',
      borderSection: 'rgba(212, 160, 88, 0.28)',
      borderSubcard: 'rgba(212, 160, 88, 0.22)',
      borderInput: 'rgba(212, 160, 88, 0.32)',
      borderFloating: 'rgba(212, 160, 88, 0.40)',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '0px',
      blurCard: '0px',
      blurSubcard: '0px',
      blurFloating: '0px',
      saturation: '100%',
      highlightShell: 'inset 0 1.5px 3px rgba(255, 222, 178, 0.16)',
      highlightCard: 'inset 0 1px 2px rgba(255, 222, 178, 0.14)',
      highlightSubcard: 'inset 0 1px 1px rgba(255, 222, 178, 0.10)',
      baseTexOpacity: 0.18,
    }),
    lighting: {
      ambientGradient: 'radial-gradient(circle at 20% 14%, rgba(255, 222, 178, 0.12) 0%, transparent 56%)',
      rimHighlight: 'rgba(255, 222, 178, 0.18)',
      innerDepth: 'inset 0 -3px 6px rgba(0, 0, 0, 0.54)',
      glossLevel: 'matte',
    },
    reflection: {
      sheenGradient: 'linear-gradient(135deg, rgba(255, 222, 178, 0.10) 0%, transparent 48%)',
      insetReflection: 'inset 0 1.5px 2px rgba(255, 222, 178, 0.14)',
      sheenOpacity: 0.22,
    },
    shadow: {
      shell: shadowShell,
      card: shadowCard,
      cardHover: shadowCardHover,
      subcard: shadowSubcard,
      subcardHover: shadowSubcardHover,
      floating: shadowFloating,
    },
    texture: {
      cssPattern:
        'radial-gradient(rgba(255, 224, 182, 0.05) 0.9px, transparent 0.9px), radial-gradient(rgba(0, 0, 0, 0.22) 0.9px, transparent 0.9px)',
      imageAssetKey: 'cowhide-leather',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'overlay',
      opacity: 0.18,
    },
    interaction: {
      hoverBorderColor: 'rgba(245, 200, 126, 0.56)',
      hoverSurfaceOverlay: 'rgba(255, 222, 178, 0.06)',
      activeInsetShadow: 'inset 0 2px 6px rgba(0, 0, 0, 0.62)',
      hoverSheenOpacity: 0.34,
    },
  };
}

function createWalnutWoodLight(): MaterialAppearancePreset {
  const shadowShell =
    '0 0 26px -4px rgba(72, 46, 24, 0.13), 0 10px 22px -6px rgba(72, 46, 24, 0.11), inset 0 1.5px 2px rgba(255, 250, 244, 0.88), inset 0 -1.5px 3px rgba(96, 62, 34, 0.10)';
  const shadowCard =
    '0 12px 24px -8px rgba(72, 46, 24, 0.12), inset 0 1px 2px rgba(255, 250, 244, 0.84)';
  const shadowCardHover =
    '0 18px 34px -8px rgba(72, 46, 24, 0.18), inset 0 1.5px 2px rgba(255, 250, 244, 0.92)';
  const shadowSubcard =
    '0 5px 14px -4px rgba(72, 46, 24, 0.08), inset 0 1px 1px rgba(255, 250, 244, 0.78)';
  const shadowSubcardHover =
    '0 9px 18px -4px rgba(72, 46, 24, 0.13), inset 0 1px 1.5px rgba(255, 250, 244, 0.86)';
  const shadowFloating =
    '0 24px 48px -10px rgba(58, 36, 18, 0.22), inset 0 1.5px 2px rgba(255, 250, 244, 0.88)';
  const walnutLight =
    'repeating-linear-gradient(96deg, rgba(122, 82, 48, 0.03) 0px, rgba(122, 82, 48, 0.03) 2px, transparent 2px, transparent 14px), linear-gradient(142deg, #FAF3EB 0%, #EFE2D3 54%, #E6D3BE 100%)';

  return {
    baseColor: '#F1E5D6',
    tintColor: 'rgba(138, 90, 50, 0.06)',
    overlayColor: 'linear-gradient(125deg, rgba(255, 250, 244, 0.46) 0%, transparent 55%)',
    borderColor: '#CFB59A',
    edgeDetailColor: 'rgba(138, 90, 50, 0.28)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'subtle-bevel',
    previewSwatches: ['#FAF3EB', '#E8D6C2', '#C5A586'],
    previewBackground: walnutLight,
    previewBorder: '#CFB59A',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#F4EBE0',
      headerBg: walnutLight,
      mainBg: walnutLight,
      sectionBg: 'linear-gradient(142deg, #FCF7F1 0%, #F4E9DC 56%, #EBDBC9 100%)',
      subcardBg: 'linear-gradient(142deg, #F7EFE5 0%, #EDE0D0 100%)',
      miniBg: '#F2E8DB',
      navBg: 'linear-gradient(148deg, #FAF4EC 0%, #ECDEC9 100%)',
      buttonBg: 'linear-gradient(148deg, #FCF7F1 0%, #EFE0CE 100%)',
      inputBg: '#FDF9F4',
      modalBg: 'linear-gradient(145deg, #FBF5EE 0%, #EFE2D2 100%)',
      popupBg: 'linear-gradient(145deg, #FBF5EE 0%, #EFE2D2 100%)',
      tooltipBg: '#FAF3EB',
      tint: 'rgba(138, 90, 50, 0.04)',
      borderShell: '#CFB59A',
      borderSection: '#D6BFA6',
      borderSubcard: '#DECBB5',
      borderInput: '#C9AE92',
      borderFloating: '#C7AA8C',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '0px',
      blurCard: '0px',
      blurSubcard: '0px',
      blurFloating: '0px',
      saturation: '100%',
      highlightShell: 'inset 0 1.5px 2px rgba(255, 250, 244, 0.88)',
      highlightCard: 'inset 0 1px 2px rgba(255, 250, 244, 0.84)',
      highlightSubcard: 'inset 0 1px 1px rgba(255, 250, 244, 0.76)',
      baseTexOpacity: 0.16,
    }),
    lighting: {
      ambientGradient: 'linear-gradient(128deg, rgba(255, 250, 244, 0.54) 0%, transparent 56%)',
      rimHighlight: 'rgba(255, 250, 244, 0.88)',
      innerDepth: 'inset 0 -1.5px 3px rgba(96, 62, 34, 0.10)',
      glossLevel: 'satin',
    },
    reflection: {
      sheenGradient: 'linear-gradient(120deg, rgba(255, 250, 244, 0.45) 0%, transparent 48%)',
      insetReflection: 'inset 0 1.5px 2px rgba(255, 250, 244, 0.86)',
      sheenOpacity: 0.34,
    },
    shadow: {
      shell: shadowShell,
      card: shadowCard,
      cardHover: shadowCardHover,
      subcard: shadowSubcard,
      subcardHover: shadowSubcardHover,
      floating: shadowFloating,
    },
    texture: {
      cssPattern:
        'repeating-linear-gradient(94deg, rgba(122, 82, 48, 0.035) 0px, rgba(122, 82, 48, 0.035) 1.5px, transparent 1.5px, transparent 16px)',
      imageAssetKey: 'walnut-wood-macro',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'soft-light',
      opacity: 0.16,
    },
    interaction: {
      hoverBorderColor: '#B5926E',
      hoverSurfaceOverlay: 'rgba(255, 250, 244, 0.22)',
      activeInsetShadow: 'inset 0 2px 5px rgba(72, 46, 24, 0.14)',
      hoverSheenOpacity: 0.48,
    },
  };
}

function createWalnutWoodDark(): MaterialAppearancePreset {
  const shadowShell =
    '0 0 32px -4px rgba(10, 5, 2, 0.74), 0 12px 26px -6px rgba(10, 5, 2, 0.64), inset 0 1.5px 2px rgba(236, 204, 168, 0.16), inset 0 -2px 5px rgba(0, 0, 0, 0.56)';
  const shadowCard =
    '0 14px 30px -8px rgba(10, 5, 2, 0.66), inset 0 1px 2px rgba(236, 204, 168, 0.14)';
  const shadowCardHover =
    '0 20px 38px -8px rgba(10, 5, 2, 0.78), inset 0 1.5px 2px rgba(236, 204, 168, 0.22)';
  const shadowSubcard =
    '0 8px 18px -5px rgba(10, 5, 2, 0.52), inset 0 1px 1.5px rgba(236, 204, 168, 0.10)';
  const shadowSubcardHover =
    '0 12px 24px -5px rgba(10, 5, 2, 0.62), inset 0 1px 2px rgba(236, 204, 168, 0.16)';
  const shadowFloating =
    '0 28px 56px -12px rgba(6, 3, 1, 0.84), inset 0 1.5px 2px rgba(236, 204, 168, 0.18)';
  const walnutDark =
    'repeating-linear-gradient(96deg, rgba(236, 204, 168, 0.03) 0px, rgba(236, 204, 168, 0.03) 2px, transparent 2px, transparent 15px), linear-gradient(142deg, #352318 0%, #261810 56%, #1B110B 100%)';

  return {
    baseColor: '#261810',
    tintColor: 'rgba(180, 125, 76, 0.10)',
    overlayColor: 'linear-gradient(125deg, rgba(236, 204, 168, 0.08) 0%, transparent 52%)',
    borderColor: 'rgba(196, 152, 108, 0.30)',
    edgeDetailColor: 'rgba(218, 178, 134, 0.34)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'subtle-bevel',
    previewSwatches: ['#422B1E', '#2A1B12', '#1A100A'],
    previewBackground: walnutDark,
    previewBorder: 'rgba(196, 152, 108, 0.34)',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#160D08',
      headerBg: walnutDark,
      mainBg: walnutDark,
      sectionBg: 'linear-gradient(142deg, #3C281C 0%, #2C1C13 58%, #20140D 100%)',
      subcardBg: 'linear-gradient(142deg, #322117 0%, #23160F 100%)',
      miniBg: '#291A11',
      navBg: 'linear-gradient(148deg, #3B271B 0%, #271910 100%)',
      buttonBg: 'linear-gradient(148deg, #422B1E 0%, #2B1B12 100%)',
      inputBg: '#1E130C',
      modalBg: 'linear-gradient(145deg, #342217 0%, #20140D 100%)',
      popupBg: 'linear-gradient(145deg, #342217 0%, #20140D 100%)',
      tooltipBg: '#1B110B',
      tint: 'rgba(180, 125, 76, 0.08)',
      borderShell: 'rgba(196, 152, 108, 0.30)',
      borderSection: 'rgba(196, 152, 108, 0.25)',
      borderSubcard: 'rgba(196, 152, 108, 0.19)',
      borderInput: 'rgba(196, 152, 108, 0.28)',
      borderFloating: 'rgba(196, 152, 108, 0.36)',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '0px',
      blurCard: '0px',
      blurSubcard: '0px',
      blurFloating: '0px',
      saturation: '100%',
      highlightShell: 'inset 0 1.5px 2px rgba(236, 204, 168, 0.16)',
      highlightCard: 'inset 0 1px 2px rgba(236, 204, 168, 0.14)',
      highlightSubcard: 'inset 0 1px 1px rgba(236, 204, 168, 0.10)',
      baseTexOpacity: 0.2,
    }),
    lighting: {
      ambientGradient: 'linear-gradient(128deg, rgba(236, 204, 168, 0.12) 0%, transparent 52%)',
      rimHighlight: 'rgba(236, 204, 168, 0.18)',
      innerDepth: 'inset 0 -2px 5px rgba(0, 0, 0, 0.56)',
      glossLevel: 'satin',
    },
    reflection: {
      sheenGradient: 'linear-gradient(120deg, rgba(236, 204, 168, 0.12) 0%, transparent 48%)',
      insetReflection: 'inset 0 1.5px 2px rgba(236, 204, 168, 0.14)',
      sheenOpacity: 0.3,
    },
    shadow: {
      shell: shadowShell,
      card: shadowCard,
      cardHover: shadowCardHover,
      subcard: shadowSubcard,
      subcardHover: shadowSubcardHover,
      floating: shadowFloating,
    },
    texture: {
      cssPattern:
        'repeating-linear-gradient(94deg, rgba(236, 204, 168, 0.035) 0px, rgba(236, 204, 168, 0.035) 1.5px, transparent 1.5px, transparent 16px)',
      imageAssetKey: 'walnut-wood-bg',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'soft-light',
      opacity: 0.2,
    },
    interaction: {
      hoverBorderColor: 'rgba(224, 184, 140, 0.52)',
      hoverSurfaceOverlay: 'rgba(236, 204, 168, 0.06)',
      activeInsetShadow: 'inset 0 2px 6px rgba(0, 0, 0, 0.60)',
      hoverSheenOpacity: 0.44,
    },
  };
}

function createBrushedMetalLight(): MaterialAppearancePreset {
  const shadowShell =
    '0 0 26px -4px rgba(15, 23, 42, 0.14), 0 8px 20px -6px rgba(15, 23, 42, 0.11), inset 0 1.5px 1px rgba(255, 255, 255, 0.96), inset 0 -1px 1.5px rgba(100, 116, 139, 0.24)';
  const shadowCard =
    '0 10px 24px -6px rgba(15, 23, 42, 0.12), inset 0 1.5px 1px rgba(255, 255, 255, 0.94), inset 0 -1px 1px rgba(100, 116, 139, 0.20)';
  const shadowCardHover =
    '0 18px 34px -8px rgba(15, 23, 42, 0.18), inset 0 1.5px 1.5px rgba(255, 255, 255, 0.98)';
  const shadowSubcard =
    '0 5px 14px -4px rgba(15, 23, 42, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.88)';
  const shadowSubcardHover =
    '0 9px 18px -4px rgba(15, 23, 42, 0.14), inset 0 1px 1px rgba(255, 255, 255, 0.94)';
  const shadowFloating =
    '0 24px 50px -10px rgba(15, 23, 42, 0.22), inset 0 1.5px 1px rgba(255, 255, 255, 0.96)';
  const metalLight =
    'repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.16) 0px, rgba(255, 255, 255, 0.16) 1px, rgba(148, 163, 184, 0.06) 1px, rgba(148, 163, 184, 0.06) 3px), linear-gradient(135deg, #F7F9FC 0%, #E7ECF3 48%, #DDE4EE 100%)';

  return {
    baseColor: '#E9EEF5',
    tintColor: 'rgba(148, 163, 184, 0.10)',
    overlayColor: 'linear-gradient(112deg, rgba(255, 255, 255, 0.62) 0%, rgba(255, 255, 255, 0.08) 46%, rgba(148, 163, 184, 0.14) 100%)',
    borderColor: '#BCC7D6',
    edgeDetailColor: 'rgba(255, 255, 255, 0.92)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'metallic-edge',
    previewSwatches: ['#F8FAFC', '#E2E8F0', '#94A3B8'],
    previewBackground: metalLight,
    previewBorder: '#BCC7D6',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#E8EDF4',
      headerBg: metalLight,
      mainBg: metalLight,
      sectionBg: 'linear-gradient(135deg, #FAFBFD 0%, #EDF1F7 52%, #E2E8F0 100%)',
      subcardBg: 'linear-gradient(135deg, #F3F6FA 0%, #E5EBF3 100%)',
      miniBg: '#ECEFF5',
      navBg: 'linear-gradient(135deg, #F8FAFC 0%, #E4E9F1 100%)',
      buttonBg: 'linear-gradient(135deg, #FFFFFF 0%, #E6ECF4 100%)',
      inputBg: '#F8FAFC',
      modalBg: 'linear-gradient(135deg, #F9FBFD 0%, #E8EEF5 100%)',
      popupBg: 'linear-gradient(135deg, #F9FBFD 0%, #E8EEF5 100%)',
      tooltipBg: '#F4F7FB',
      tint: 'rgba(148, 163, 184, 0.08)',
      borderShell: '#BCC7D6',
      borderSection: '#C5CFDC',
      borderSubcard: '#CFD8E3',
      borderInput: '#B4C0D0',
      borderFloating: '#B2BFCF',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '0px',
      blurCard: '0px',
      blurSubcard: '0px',
      blurFloating: '0px',
      saturation: '100%',
      highlightShell: 'inset 0 1.5px 1px rgba(255, 255, 255, 0.96)',
      highlightCard: 'inset 0 1.5px 1px rgba(255, 255, 255, 0.92)',
      highlightSubcard: 'inset 0 1px 0 rgba(255, 255, 255, 0.86)',
      baseTexOpacity: 0.22,
    }),
    lighting: {
      ambientGradient: 'linear-gradient(110deg, rgba(255, 255, 255, 0.65) 0%, transparent 44%, rgba(255, 255, 255, 0.28) 100%)',
      rimHighlight: 'rgba(255, 255, 255, 0.96)',
      innerDepth: 'inset 0 -1px 2px rgba(100, 116, 139, 0.24)',
      glossLevel: 'specular',
    },
    reflection: {
      sheenGradient: 'linear-gradient(108deg, transparent 15%, rgba(255, 255, 255, 0.62) 38%, rgba(255, 255, 255, 0.10) 52%, transparent 72%)',
      insetReflection: 'inset 0 1.5px 1px rgba(255, 255, 255, 0.96), inset 0 -1px 1px rgba(100, 116, 139, 0.22)',
      sheenOpacity: 0.56,
    },
    shadow: {
      shell: shadowShell,
      card: shadowCard,
      cardHover: shadowCardHover,
      subcard: shadowSubcard,
      subcardHover: shadowSubcardHover,
      floating: shadowFloating,
    },
    texture: {
      cssPattern:
        'repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.22) 0px, rgba(255, 255, 255, 0.22) 1px, rgba(100, 116, 139, 0.05) 1px, rgba(100, 116, 139, 0.05) 3px)',
      imageAssetKey: 'brushed-metal-light',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'soft-light',
      opacity: 0.22,
    },
    interaction: {
      hoverBorderColor: '#94A3B8',
      hoverSurfaceOverlay: 'rgba(255, 255, 255, 0.26)',
      activeInsetShadow: 'inset 0 2px 4px rgba(15, 23, 42, 0.16)',
      hoverSheenOpacity: 0.72,
    },
  };
}

function createBrushedMetalDark(): MaterialAppearancePreset {
  const shadowShell =
    '0 0 30px -4px rgba(2, 6, 23, 0.74), 0 12px 26px -6px rgba(2, 6, 23, 0.64), inset 0 1px 1px rgba(226, 232, 240, 0.22), inset 0 -1px 2px rgba(0, 0, 0, 0.62)';
  const shadowCard =
    '0 14px 28px -8px rgba(2, 6, 23, 0.66), inset 0 1px 1px rgba(226, 232, 240, 0.18)';
  const shadowCardHover =
    '0 20px 38px -8px rgba(2, 6, 23, 0.78), inset 0 1px 1.5px rgba(226, 232, 240, 0.28)';
  const shadowSubcard =
    '0 8px 16px -5px rgba(2, 6, 23, 0.52), inset 0 1px 0 rgba(226, 232, 240, 0.14)';
  const shadowSubcardHover =
    '0 12px 22px -5px rgba(2, 6, 23, 0.64), inset 0 1px 1px rgba(226, 232, 240, 0.20)';
  const shadowFloating =
    '0 28px 58px -12px rgba(2, 6, 23, 0.84), inset 0 1px 1px rgba(226, 232, 240, 0.22)';
  const metalDark =
    'repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.035) 0px, rgba(255, 255, 255, 0.035) 1px, transparent 1px, transparent 3px), linear-gradient(135deg, #28303E 0%, #1B222D 52%, #131821 100%)';

  return {
    baseColor: '#1B222D',
    tintColor: 'rgba(148, 163, 184, 0.08)',
    overlayColor: 'linear-gradient(112deg, rgba(226, 232, 240, 0.10) 0%, transparent 48%)',
    borderColor: 'rgba(148, 163, 184, 0.28)',
    edgeDetailColor: 'rgba(226, 232, 240, 0.28)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'metallic-edge',
    previewSwatches: ['#333D4E', '#1E2532', '#121720'],
    previewBackground: metalDark,
    previewBorder: 'rgba(148, 163, 184, 0.30)',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#10141C',
      headerBg: metalDark,
      mainBg: metalDark,
      sectionBg: 'linear-gradient(135deg, #2E3747 0%, #202734 56%, #171D27 100%)',
      subcardBg: 'linear-gradient(135deg, #252E3C 0%, #1A202B 100%)',
      miniBg: '#1F2734',
      navBg: 'linear-gradient(135deg, #2D3646 0%, #1D2430 100%)',
      buttonBg: 'linear-gradient(135deg, #333D4F 0%, #222936 100%)',
      inputBg: '#161B24',
      modalBg: 'linear-gradient(135deg, #27303E 0%, #181E28 100%)',
      popupBg: 'linear-gradient(135deg, #27303E 0%, #181E28 100%)',
      tooltipBg: '#141922',
      tint: 'rgba(148, 163, 184, 0.06)',
      borderShell: 'rgba(148, 163, 184, 0.28)',
      borderSection: 'rgba(148, 163, 184, 0.22)',
      borderSubcard: 'rgba(148, 163, 184, 0.17)',
      borderInput: 'rgba(148, 163, 184, 0.26)',
      borderFloating: 'rgba(148, 163, 184, 0.34)',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '0px',
      blurCard: '0px',
      blurSubcard: '0px',
      blurFloating: '0px',
      saturation: '100%',
      highlightShell: 'inset 0 1px 1px rgba(226, 232, 240, 0.22)',
      highlightCard: 'inset 0 1px 1px rgba(226, 232, 240, 0.16)',
      highlightSubcard: 'inset 0 1px 0 rgba(226, 232, 240, 0.12)',
      baseTexOpacity: 0.24,
    }),
    lighting: {
      ambientGradient: 'linear-gradient(110deg, rgba(226, 232, 240, 0.12) 0%, transparent 45%)',
      rimHighlight: 'rgba(226, 232, 240, 0.24)',
      innerDepth: 'inset 0 -1px 2px rgba(0, 0, 0, 0.62)',
      glossLevel: 'specular',
    },
    reflection: {
      sheenGradient: 'linear-gradient(108deg, transparent 15%, rgba(226, 232, 240, 0.16) 38%, rgba(226, 232, 240, 0.03) 52%, transparent 72%)',
      insetReflection: 'inset 0 1px 1px rgba(226, 232, 240, 0.20)',
      sheenOpacity: 0.44,
    },
    shadow: {
      shell: shadowShell,
      card: shadowCard,
      cardHover: shadowCardHover,
      subcard: shadowSubcard,
      subcardHover: shadowSubcardHover,
      floating: shadowFloating,
    },
    texture: {
      cssPattern:
        'repeating-linear-gradient(90deg, rgba(226, 232, 240, 0.04) 0px, rgba(226, 232, 240, 0.04) 1px, transparent 1px, transparent 3px)',
      imageAssetKey: 'brushed-metal-dark',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'soft-light',
      opacity: 0.24,
    },
    interaction: {
      hoverBorderColor: 'rgba(203, 213, 225, 0.48)',
      hoverSurfaceOverlay: 'rgba(226, 232, 240, 0.06)',
      activeInsetShadow: 'inset 0 2px 6px rgba(0, 0, 0, 0.64)',
      hoverSheenOpacity: 0.58,
    },
  };
}

function createVelvetFabricLight(): MaterialAppearancePreset {
  const shadowShell =
    '0 0 28px -4px rgba(74, 25, 48, 0.16), 0 10px 24px -8px rgba(122, 56, 74, 0.14), inset 0 2px 5px rgba(255, 252, 249, 0.84), inset 0 -3px 7px rgba(118, 58, 72, 0.16)';
  const shadowCard =
    '0 12px 26px -8px rgba(74, 25, 48, 0.14), inset 0 1.5px 4px rgba(255, 252, 249, 0.82), inset 0 -2px 5px rgba(118, 58, 72, 0.14)';
  const shadowCardHover =
    '0 18px 36px -8px rgba(74, 25, 48, 0.20), inset 0 2px 5px rgba(255, 253, 251, 0.90)';
  const shadowSubcard =
    '0 6px 14px -4px rgba(74, 25, 48, 0.10), inset 0 1.5px 3px rgba(255, 251, 248, 0.72)';
  const shadowSubcardHover =
    '0 10px 20px -4px rgba(74, 25, 48, 0.15), inset 0 1.5px 3px rgba(255, 253, 251, 0.82)';
  const shadowFloating =
    '0 24px 50px -10px rgba(74, 25, 48, 0.22), inset 0 2px 5px rgba(255, 252, 249, 0.84)';
  const velvetLight =
    'radial-gradient(ellipse 88% 68% at 20% 14%, rgba(255, 251, 248, 0.56) 0%, transparent 62%), radial-gradient(ellipse 76% 68% at 86% 88%, rgba(136, 68, 86, 0.12) 0%, transparent 60%), linear-gradient(150deg, #FAF3EE 0%, #EFE0D8 55%, #E3CEC3 100%)';

  return {
    baseColor: '#EFE0D8',
    tintColor: 'rgba(158, 59, 104, 0.05)',
    overlayColor: 'radial-gradient(ellipse 80% 60% at 24% 18%, rgba(255, 251, 248, 0.42) 0%, transparent 64%)',
    borderColor: '#CBB0A4',
    edgeDetailColor: 'rgba(158, 59, 104, 0.24)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'soft-pillow',
    previewSwatches: ['#FAF3EE', '#EFE0D8', '#CBB0A4'],
    previewBackground: velvetLight,
    previewBorder: '#CBB0A4',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#F2E4DE',
      headerBg: velvetLight,
      mainBg: velvetLight,
      sectionBg: 'linear-gradient(148deg, #FCF7F3 0%, #F4E6DF 56%, #E8D5CB 100%)',
      subcardBg: 'linear-gradient(152deg, #EFE0D8 0%, #E3CEC4 100%)',
      miniBg: '#EAD7CD',
      navBg: 'linear-gradient(152deg, #FBF6F2 0%, #ECDAD0 100%)',
      buttonBg: 'linear-gradient(180deg, #FCF7F4 0%, #EFE0D8 100%)',
      inputBg: '#FBF5F1',
      modalBg: 'linear-gradient(152deg, #FAF2ED 0%, #ECDAD0 100%)',
      popupBg: 'linear-gradient(152deg, #FAF2ED 0%, #ECDAD0 100%)',
      tooltipBg: '#FAF3EE',
      tint: 'rgba(158, 59, 104, 0.04)',
      borderShell: '#CBB0A4',
      borderSection: '#CEB2A6',
      borderSubcard: '#C8ABA0',
      borderInput: '#C6A99D',
      borderFloating: '#C6A99D',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '0px',
      blurCard: '0px',
      blurSubcard: '0px',
      blurFloating: '0px',
      saturation: '100%',
      highlightShell: 'inset 0 2px 5px rgba(255, 252, 249, 0.84)',
      highlightCard: 'inset 0 1.5px 4px rgba(255, 252, 249, 0.82)',
      highlightSubcard: 'inset 0 1px 3px rgba(255, 251, 248, 0.72)',
      baseTexOpacity: 0.16,
    }),
    lighting: {
      ambientGradient: 'radial-gradient(ellipse 85% 65% at 22% 16%, rgba(255, 251, 248, 0.52) 0%, transparent 64%)',
      rimHighlight: 'rgba(255, 252, 249, 0.82)',
      innerDepth: 'inset 0 -3px 7px rgba(118, 58, 72, 0.16)',
      glossLevel: 'matte',
    },
    reflection: {
      sheenGradient: 'radial-gradient(ellipse 75% 55% at 26% 20%, rgba(255, 252, 249, 0.42) 0%, transparent 65%)',
      insetReflection: 'inset 0 2px 4px rgba(255, 252, 249, 0.82)',
      sheenOpacity: 0.24,
    },
    shadow: {
      shell: shadowShell,
      card: shadowCard,
      cardHover: shadowCardHover,
      subcard: shadowSubcard,
      subcardHover: shadowSubcardHover,
      floating: shadowFloating,
    },
    texture: {
      cssPattern:
        'repeating-linear-gradient(135deg, rgba(255, 252, 249, 0.08) 0px, rgba(255, 252, 249, 0.08) 1px, rgba(128, 66, 78, 0.045) 1px, rgba(128, 66, 78, 0.045) 2px), radial-gradient(ellipse 82% 62% at 22% 16%, rgba(255, 251, 248, 0.46) 0%, transparent 62%)',
      imageAssetKey: 'velvet-fabric-light',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'soft-light',
      opacity: 0.18,
    },
    interaction: {
      hoverBorderColor: '#B59184',
      hoverSurfaceOverlay: 'rgba(255, 252, 249, 0.28)',
      activeInsetShadow: 'inset 0 3px 7px rgba(92, 34, 54, 0.20)',
      hoverSheenOpacity: 0.36,
    },
  };
}

function createVelvetFabricDark(): MaterialAppearancePreset {
  const shadowShell =
    '0 0 34px -4px rgba(5, 1, 5, 0.82), 0 14px 30px -8px rgba(120, 32, 74, 0.22), inset 0 2px 6px rgba(246, 184, 212, 0.22), inset 0 -4px 10px rgba(4, 1, 4, 0.78)';
  const shadowCard =
    '0 14px 30px -8px rgba(5, 1, 5, 0.76), inset 0 1.5px 4px rgba(246, 184, 212, 0.20), inset 0 -3px 8px rgba(4, 1, 4, 0.72)';
  const shadowCardHover =
    '0 20px 42px -8px rgba(5, 1, 5, 0.84), inset 0 2px 5px rgba(248, 196, 218, 0.26)';
  const shadowSubcard =
    '0 8px 18px -5px rgba(5, 1, 5, 0.64), inset 0 1.5px 4px rgba(246, 184, 212, 0.14)';
  const shadowSubcardHover =
    '0 12px 24px -5px rgba(5, 1, 5, 0.74), inset 0 1.5px 4px rgba(246, 184, 212, 0.20)';
  const shadowFloating =
    '0 28px 60px -12px rgba(4, 1, 4, 0.88), inset 0 2px 6px rgba(246, 184, 212, 0.22)';
  const velvetDark =
    'radial-gradient(ellipse 88% 66% at 22% 14%, rgba(230, 138, 174, 0.16) 0%, transparent 60%), radial-gradient(ellipse 76% 68% at 84% 92%, rgba(8, 2, 7, 0.42) 0%, transparent 62%), linear-gradient(152deg, #3A162B 0%, #280E1E 56%, #170712 100%)';

  return {
    baseColor: '#280E1E',
    tintColor: 'rgba(230, 138, 174, 0.10)',
    overlayColor: 'radial-gradient(ellipse 80% 60% at 24% 18%, rgba(246, 184, 212, 0.14) 0%, transparent 62%)',
    borderColor: 'rgba(232, 166, 192, 0.34)',
    edgeDetailColor: 'rgba(232, 166, 192, 0.30)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'soft-pillow',
    previewSwatches: ['#4B1B36', '#280E1E', '#170712'],
    previewBackground: velvetDark,
    previewBorder: 'rgba(232, 166, 192, 0.34)',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#160F19',
      headerBg: velvetDark,
      mainBg: velvetDark,
      sectionBg: 'linear-gradient(148deg, #431932 0%, #2D1022 58%, #1A0814 100%)',
      subcardBg: 'linear-gradient(155deg, #270E1D 0%, #160711 100%)',
      miniBg: '#230D1A',
      navBg: 'linear-gradient(152deg, #3E182E 0%, #240C1B 100%)',
      buttonBg: 'linear-gradient(180deg, #471C34 0%, #280E1E 100%)',
      inputBg: '#1A0914',
      modalBg: 'linear-gradient(152deg, #3A162B 0%, #190813 100%)',
      popupBg: 'linear-gradient(152deg, #3A162B 0%, #190813 100%)',
      tooltipBg: '#170712',
      tint: 'rgba(230, 138, 174, 0.08)',
      borderShell: 'rgba(232, 166, 192, 0.34)',
      borderSection: 'rgba(232, 166, 192, 0.28)',
      borderSubcard: 'rgba(230, 152, 186, 0.22)',
      borderInput: 'rgba(232, 166, 192, 0.30)',
      borderFloating: 'rgba(232, 166, 192, 0.36)',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '0px',
      blurCard: '0px',
      blurSubcard: '0px',
      blurFloating: '0px',
      saturation: '100%',
      highlightShell: 'inset 0 2px 5px rgba(246, 184, 212, 0.22)',
      highlightCard: 'inset 0 1.5px 4px rgba(246, 184, 212, 0.20)',
      highlightSubcard: 'inset 0 1px 3px rgba(246, 184, 212, 0.14)',
      baseTexOpacity: 0.2,
    }),
    lighting: {
      ambientGradient: 'radial-gradient(ellipse 85% 65% at 22% 16%, rgba(242, 162, 196, 0.16) 0%, transparent 60%)',
      rimHighlight: 'rgba(246, 184, 212, 0.22)',
      innerDepth: 'inset 0 -4px 10px rgba(4, 1, 4, 0.78)',
      glossLevel: 'matte',
    },
    reflection: {
      sheenGradient: 'radial-gradient(ellipse 70% 55% at 26% 18%, rgba(246, 184, 212, 0.14) 0%, transparent 62%)',
      insetReflection: 'inset 0 1.5px 3px rgba(246, 184, 212, 0.18)',
      sheenOpacity: 0.2,
    },
    shadow: {
      shell: shadowShell,
      card: shadowCard,
      cardHover: shadowCardHover,
      subcard: shadowSubcard,
      subcardHover: shadowSubcardHover,
      floating: shadowFloating,
    },
    texture: {
      cssPattern:
        'repeating-linear-gradient(135deg, rgba(255, 212, 232, 0.045) 0px, rgba(255, 212, 232, 0.045) 1px, rgba(0, 0, 0, 0.08) 1px, rgba(0, 0, 0, 0.08) 2px), radial-gradient(ellipse 84% 64% at 22% 16%, rgba(230, 138, 174, 0.14) 0%, transparent 60%)',
      imageAssetKey: 'velvet-fabric-dark',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'soft-light',
      opacity: 0.2,
    },
    interaction: {
      hoverBorderColor: 'rgba(246, 184, 212, 0.48)',
      hoverSurfaceOverlay: 'rgba(246, 184, 212, 0.06)',
      activeInsetShadow: 'inset 0 3px 8px rgba(4, 1, 4, 0.78)',
      hoverSheenOpacity: 0.32,
    },
  };
}

function createMarbleStoneLight(): MaterialAppearancePreset {
  const shadowShell =
    '0 0 26px -4px rgba(24, 24, 27, 0.12), 0 10px 22px -8px rgba(154, 107, 47, 0.09), inset 0 1.5px 2px rgba(255, 255, 255, 0.96), inset 0 -1px 1.5px rgba(154, 107, 47, 0.16)';
  const shadowCard =
    '0 12px 24px -8px rgba(24, 24, 27, 0.10), inset 0 1.5px 2px rgba(255, 255, 255, 0.94)';
  const shadowCardHover =
    '0 18px 34px -8px rgba(24, 24, 27, 0.16), inset 0 1.5px 2px rgba(255, 255, 255, 0.98)';
  const shadowSubcard =
    '0 5px 14px -4px rgba(24, 24, 27, 0.07), inset 0 1px 1px rgba(255, 255, 255, 0.90)';
  const shadowSubcardHover =
    '0 9px 18px -4px rgba(24, 24, 27, 0.12), inset 0 1px 1.5px rgba(255, 255, 255, 0.95)';
  const shadowFloating =
    '0 24px 48px -10px rgba(24, 24, 27, 0.20), inset 0 1.5px 2px rgba(255, 255, 255, 0.96)';
  const marbleVeinLightSvg =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='360' height='240' viewBox='0 0 360 240'%3E%3Cpath d='M-10 210 C55 170 95 190 155 132 C205 84 265 92 370 18' fill='none' stroke='%239A6B2F' stroke-width='1.15' stroke-opacity='0.14'/%3E%3Cpath d='M120 154 C150 164 185 186 238 228' fill='none' stroke='%236E6A63' stroke-width='0.8' stroke-opacity='0.11'/%3E%3Cpath d='M35 28 C108 62 145 34 222 86 C268 117 315 112 372 144' fill='none' stroke='%23857E74' stroke-width='0.9' stroke-opacity='0.11'/%3E%3Cpath d='M-8 118 C62 106 104 128 158 98' fill='none' stroke='%23C5A880' stroke-width='0.7' stroke-opacity='0.15'/%3E%3C/svg%3E\")";
  const marbleLight =
    `${marbleVeinLightSvg}, radial-gradient(ellipse 85% 65% at 18% 12%, rgba(255, 255, 255, 0.76) 0%, transparent 58%), linear-gradient(145deg, #FFFFFF 0%, #FAF9F6 54%, #F2EFE8 100%)`;

  return {
    baseColor: '#FAF9F6',
    tintColor: 'rgba(154, 107, 47, 0.04)',
    overlayColor: 'linear-gradient(132deg, rgba(255, 255, 255, 0.62) 0%, transparent 52%)',
    borderColor: '#DDD6CA',
    edgeDetailColor: 'rgba(154, 107, 47, 0.28)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'glazed-rim',
    previewSwatches: ['#FFFFFF', '#F6F4EF', '#C5A880'],
    previewBackground: marbleLight,
    previewBorder: '#DDD6CA',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#F6F4EF',
      headerBg: marbleLight,
      mainBg: marbleLight,
      sectionBg: `${marbleVeinLightSvg}, linear-gradient(145deg, #FFFFFF 0%, #FAF9F6 56%, #F3EFE7 100%)`,
      subcardBg: 'linear-gradient(145deg, #F6F3EC 0%, #EAE5DC 100%)',
      miniBg: '#F1EEE7',
      navBg: 'linear-gradient(145deg, #FFFFFF 0%, #EFECE5 100%)',
      buttonBg: 'linear-gradient(145deg, #FFFFFF 0%, #F1EDE5 100%)',
      inputBg: '#FFFFFF',
      modalBg: 'linear-gradient(145deg, #FFFFFF 0%, #F3EFE7 100%)',
      popupBg: 'linear-gradient(145deg, #FFFFFF 0%, #F3EFE7 100%)',
      tooltipBg: '#FAF9F6',
      tint: 'rgba(154, 107, 47, 0.04)',
      borderShell: '#DDD6CA',
      borderSection: '#E0D9CE',
      borderSubcard: '#E5DED3',
      borderInput: '#D4CCB8',
      borderFloating: '#D6CFC2',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '0px',
      blurCard: '0px',
      blurSubcard: '0px',
      blurFloating: '0px',
      saturation: '100%',
      highlightShell: 'inset 0 1.5px 2px rgba(255, 255, 255, 0.96)',
      highlightCard: 'inset 0 1.5px 2px rgba(255, 255, 255, 0.94)',
      highlightSubcard: 'inset 0 1px 1px rgba(255, 255, 255, 0.88)',
      baseTexOpacity: 0.18,
    }),
    lighting: {
      ambientGradient: 'linear-gradient(132deg, rgba(255, 255, 255, 0.68) 0%, transparent 52%)',
      rimHighlight: 'rgba(255, 255, 255, 0.96)',
      innerDepth: 'inset 0 -1px 2px rgba(154, 107, 47, 0.14)',
      glossLevel: 'glazed',
    },
    reflection: {
      sheenGradient: 'linear-gradient(128deg, rgba(255, 255, 255, 0.64) 0%, transparent 46%)',
      insetReflection: 'inset 0 1.5px 2px rgba(255, 255, 255, 0.96)',
      sheenOpacity: 0.44,
    },
    shadow: {
      shell: shadowShell,
      card: shadowCard,
      cardHover: shadowCardHover,
      subcard: shadowSubcard,
      subcardHover: shadowSubcardHover,
      floating: shadowFloating,
    },
    texture: {
      cssPattern: marbleVeinLightSvg,
      imageAssetKey: 'marble-stone',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'multiply',
      opacity: 0.16,
    },
    interaction: {
      hoverBorderColor: '#BFA98A',
      hoverSurfaceOverlay: 'rgba(255, 255, 255, 0.25)',
      activeInsetShadow: 'inset 0 2px 4px rgba(24, 24, 27, 0.12)',
      hoverSheenOpacity: 0.6,
    },
  };
}

function createMarbleStoneDark(): MaterialAppearancePreset {
  const shadowShell =
    '0 0 32px -4px rgba(2, 4, 8, 0.78), 0 12px 26px -6px rgba(2, 4, 8, 0.68), inset 0 1.5px 2px rgba(255, 255, 255, 0.15), inset 0 -1px 2px rgba(214, 174, 102, 0.18)';
  const shadowCard =
    '0 14px 28px -8px rgba(2, 4, 8, 0.70), inset 0 1px 1.5px rgba(255, 255, 255, 0.12)';
  const shadowCardHover =
    '0 20px 38px -8px rgba(2, 4, 8, 0.82), inset 0 1.5px 2px rgba(255, 255, 255, 0.20)';
  const shadowSubcard =
    '0 8px 16px -5px rgba(2, 4, 8, 0.56), inset 0 1px 1px rgba(255, 255, 255, 0.10)';
  const shadowSubcardHover =
    '0 12px 22px -5px rgba(2, 4, 8, 0.68), inset 0 1px 1.5px rgba(255, 255, 255, 0.15)';
  const shadowFloating =
    '0 28px 58px -12px rgba(2, 4, 8, 0.88), inset 0 1.5px 2px rgba(255, 255, 255, 0.16)';
  const marbleVeinDarkSvg =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='360' height='240' viewBox='0 0 360 240'%3E%3Cpath d='M-10 212 C56 172 96 190 156 132 C208 82 266 94 370 18' fill='none' stroke='%23D6AE66' stroke-width='1.15' stroke-opacity='0.18'/%3E%3Cpath d='M122 154 C154 166 192 190 242 230' fill='none' stroke='%23E2E8F0' stroke-width='0.75' stroke-opacity='0.10'/%3E%3Cpath d='M32 30 C106 64 148 36 226 88 C272 118 318 112 372 146' fill='none' stroke='%23F0C987' stroke-width='0.85' stroke-opacity='0.12'/%3E%3Cpath d='M-8 116 C64 104 106 126 160 96' fill='none' stroke='%23CBD5E1' stroke-width='0.65' stroke-opacity='0.09'/%3E%3C/svg%3E\")";
  const marbleDark =
    `${marbleVeinDarkSvg}, radial-gradient(ellipse 85% 65% at 18% 12%, rgba(255, 255, 255, 0.06) 0%, transparent 56%), linear-gradient(145deg, #252A34 0%, #1B1E24 56%, #111317 100%)`;

  return {
    baseColor: '#1B1E24',
    tintColor: 'rgba(214, 174, 102, 0.06)',
    overlayColor: 'linear-gradient(132deg, rgba(214, 174, 102, 0.09) 0%, transparent 50%)',
    borderColor: 'rgba(214, 174, 102, 0.28)',
    edgeDetailColor: 'rgba(214, 174, 102, 0.30)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'glazed-rim',
    previewSwatches: ['#252A34', '#1B1E24', '#D6AE66'],
    previewBackground: marbleDark,
    previewBorder: 'rgba(214, 174, 102, 0.28)',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#111317',
      headerBg: marbleDark,
      mainBg: marbleDark,
      sectionBg: `${marbleVeinDarkSvg}, linear-gradient(145deg, #272D38 0%, #1C2028 58%, #13161D 100%)`,
      subcardBg: 'linear-gradient(145deg, #20242C 0%, #151820 100%)',
      miniBg: '#1A1F28',
      navBg: 'linear-gradient(145deg, #252B36 0%, #181C24 100%)',
      buttonBg: 'linear-gradient(145deg, #2B323F 0%, #1C2029 100%)',
      inputBg: '#171A20',
      modalBg: 'linear-gradient(145deg, #252A34 0%, #171A20 100%)',
      popupBg: 'linear-gradient(145deg, #252A34 0%, #171A20 100%)',
      tooltipBg: '#13161C',
      tint: 'rgba(214, 174, 102, 0.05)',
      borderShell: 'rgba(214, 174, 102, 0.28)',
      borderSection: 'rgba(214, 174, 102, 0.24)',
      borderSubcard: 'rgba(214, 174, 102, 0.18)',
      borderInput: 'rgba(214, 174, 102, 0.28)',
      borderFloating: 'rgba(214, 174, 102, 0.34)',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '0px',
      blurCard: '0px',
      blurSubcard: '0px',
      blurFloating: '0px',
      saturation: '100%',
      highlightShell: 'inset 0 1.5px 2px rgba(255, 255, 255, 0.15)',
      highlightCard: 'inset 0 1px 1.5px rgba(255, 255, 255, 0.12)',
      highlightSubcard: 'inset 0 1px 1px rgba(255, 255, 255, 0.09)',
      baseTexOpacity: 0.18,
    }),
    lighting: {
      ambientGradient: 'linear-gradient(132deg, rgba(214, 174, 102, 0.11) 0%, transparent 50%)',
      rimHighlight: 'rgba(255, 255, 255, 0.18)',
      innerDepth: 'inset 0 -1px 2px rgba(0, 0, 0, 0.62)',
      glossLevel: 'glazed',
    },
    reflection: {
      sheenGradient: 'linear-gradient(128deg, rgba(255, 255, 255, 0.12) 0%, transparent 46%)',
      insetReflection: 'inset 0 1.5px 2px rgba(255, 255, 255, 0.14)',
      sheenOpacity: 0.36,
    },
    shadow: {
      shell: shadowShell,
      card: shadowCard,
      cardHover: shadowCardHover,
      subcard: shadowSubcard,
      subcardHover: shadowSubcardHover,
      floating: shadowFloating,
    },
    texture: {
      cssPattern: marbleVeinDarkSvg,
      imageAssetKey: 'marble-stone',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'soft-light',
      opacity: 0.16,
    },
    interaction: {
      hoverBorderColor: 'rgba(240, 201, 135, 0.44)',
      hoverSurfaceOverlay: 'rgba(255, 255, 255, 0.05)',
      activeInsetShadow: 'inset 0 2px 6px rgba(0, 0, 0, 0.64)',
      hoverSheenOpacity: 0.5,
    },
  };
}

function createMirrorReflectiveLight(): MaterialAppearancePreset {
  const shadowShell =
    '0 0 28px -4px rgba(15, 23, 42, 0.16), 0 12px 26px -8px rgba(15, 23, 42, 0.15), inset 0 2px 2px rgba(255, 255, 255, 1), inset 0 -1.5px 2px rgba(100, 116, 139, 0.32)';
  const shadowCard =
    '0 14px 28px -8px rgba(15, 23, 42, 0.15), inset 0 2px 2px rgba(255, 255, 255, 0.98), inset 0 -1px 2px rgba(100, 116, 139, 0.26)';
  const shadowCardHover =
    '0 20px 38px -8px rgba(15, 23, 42, 0.22), inset 0 2px 3px rgba(255, 255, 255, 1), inset 0 -1px 2px rgba(71, 85, 105, 0.30)';
  const shadowSubcard =
    '0 6px 16px -4px rgba(15, 23, 42, 0.11), inset 0 1.5px 1px rgba(255, 255, 255, 0.95)';
  const shadowSubcardHover =
    '0 10px 22px -4px rgba(15, 23, 42, 0.16), inset 0 1.5px 1.5px rgba(255, 255, 255, 0.98)';
  const shadowFloating =
    '0 26px 54px -10px rgba(15, 23, 42, 0.26), inset 0 2px 2px rgba(255, 255, 255, 1)';
  const chromeLight =
    'linear-gradient(128deg, #FFFFFF 0%, #EEF3F9 18%, #FFFFFF 33%, #DCE4EF 52%, #F5F8FC 72%, #E2E9F2 88%, #FFFFFF 100%)';

  return {
    baseColor: '#EBF0F6',
    tintColor: 'rgba(203, 213, 225, 0.16)',
    overlayColor:
      'linear-gradient(122deg, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.06) 36%, rgba(255, 255, 255, 0.48) 54%, transparent 74%)',
    borderColor: '#A9B7C9',
    edgeDetailColor: 'rgba(255, 255, 255, 0.98)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'mirror-bevel',
    previewSwatches: ['#FFFFFF', '#DCE5F0', '#94A3B8'],
    previewBackground: chromeLight,
    previewBorder: '#A9B7C9',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#E6ECF3',
      headerBg: chromeLight,
      mainBg: chromeLight,
      sectionBg:
        'linear-gradient(130deg, #FFFFFF 0%, #F1F5FA 28%, #FFFFFF 44%, #E3EAF3 68%, #F8FAFD 100%)',
      subcardBg: 'linear-gradient(132deg, #FAFCFF 0%, #EAF0F7 54%, #F5F8FC 100%)',
      miniBg: 'linear-gradient(135deg, #F6F9FC 0%, #E7EDF5 100%)',
      navBg: 'linear-gradient(130deg, #FFFFFF 0%, #E7EEF6 52%, #F7FAFD 100%)',
      buttonBg: 'linear-gradient(130deg, #FFFFFF 0%, #E5ECF5 56%, #F8FBFE 100%)',
      inputBg: 'linear-gradient(180deg, #F8FAFD 0%, #FFFFFF 100%)',
      modalBg: 'linear-gradient(132deg, #FFFFFF 0%, #EDF2F8 52%, #F9FBFD 100%)',
      popupBg: 'linear-gradient(132deg, #FFFFFF 0%, #EDF2F8 52%, #F9FBFD 100%)',
      tooltipBg: 'linear-gradient(135deg, #FFFFFF 0%, #ECF1F7 100%)',
      tint: 'rgba(203, 213, 225, 0.10)',
      borderShell: '#A9B7C9',
      borderSection: '#B4C1D2',
      borderSubcard: '#C4CFDD',
      borderInput: '#A5B4C6',
      borderFloating: '#9FB0C4',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '0px',
      blurCard: '0px',
      blurSubcard: '0px',
      blurFloating: '0px',
      saturation: '100%',
      highlightShell: 'inset 0 2px 2px rgba(255, 255, 255, 1)',
      highlightCard: 'inset 0 2px 2px rgba(255, 255, 255, 0.98)',
      highlightSubcard: 'inset 0 1.5px 1px rgba(255, 255, 255, 0.94)',
      baseTexOpacity: 0.26,
    }),
    lighting: {
      ambientGradient:
        'linear-gradient(124deg, rgba(255, 255, 255, 0.90) 0%, transparent 32%, rgba(255, 255, 255, 0.52) 52%, transparent 72%)',
      rimHighlight: 'rgba(255, 255, 255, 1)',
      innerDepth: 'inset 0 -1.5px 2px rgba(100, 116, 139, 0.30)',
      glossLevel: 'mirror',
    },
    reflection: {
      sheenGradient:
        'linear-gradient(120deg, transparent 10%, rgba(255, 255, 255, 0.82) 28%, rgba(255, 255, 255, 0.12) 40%, transparent 56%, rgba(255, 255, 255, 0.45) 74%, transparent 88%)',
      insetReflection: 'inset 0 2px 2px rgba(255, 255, 255, 1), inset 0 -1.5px 2px rgba(100, 116, 139, 0.30)',
      sheenOpacity: 0.68,
    },
    shadow: {
      shell: shadowShell,
      card: shadowCard,
      cardHover: shadowCardHover,
      subcard: shadowSubcard,
      subcardHover: shadowSubcardHover,
      floating: shadowFloating,
    },
    texture: {
      cssPattern:
        'linear-gradient(125deg, rgba(255, 255, 255, 0.72) 0%, transparent 24%, rgba(255, 255, 255, 0.44) 46%, transparent 64%, rgba(255, 255, 255, 0.36) 86%, transparent 100%)',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'screen',
      opacity: 0.32,
    },
    interaction: {
      hoverBorderColor: '#889BB2',
      hoverSurfaceOverlay: 'rgba(255, 255, 255, 0.28)',
      activeInsetShadow: 'inset 0 2px 5px rgba(15, 23, 42, 0.18)',
      hoverSheenOpacity: 0.84,
    },
  };
}

function createMirrorReflectiveDark(): MaterialAppearancePreset {
  const shadowShell =
    '0 0 34px -4px rgba(0, 0, 0, 0.84), 0 14px 30px -6px rgba(0, 0, 0, 0.74), inset 0 1.5px 1.5px rgba(241, 245, 249, 0.30), inset 0 -1.5px 2px rgba(0, 0, 0, 0.72)';
  const shadowCard =
    '0 14px 30px -8px rgba(0, 0, 0, 0.76), inset 0 1.5px 1.5px rgba(241, 245, 249, 0.26), inset 0 -1px 2px rgba(0, 0, 0, 0.66)';
  const shadowCardHover =
    '0 22px 42px -8px rgba(0, 0, 0, 0.86), inset 0 1.5px 2px rgba(241, 245, 249, 0.40)';
  const shadowSubcard =
    '0 8px 18px -5px rgba(0, 0, 0, 0.62), inset 0 1px 1px rgba(241, 245, 249, 0.20)';
  const shadowSubcardHover =
    '0 12px 24px -5px rgba(0, 0, 0, 0.72), inset 0 1px 1.5px rgba(241, 245, 249, 0.30)';
  const shadowFloating =
    '0 30px 64px -12px rgba(0, 0, 0, 0.90), inset 0 1.5px 1.5px rgba(241, 245, 249, 0.32)';
  const smokedMirror =
    'linear-gradient(128deg, #2B3444 0%, #161C27 20%, #262F3E 36%, #0E131B 56%, #1D2532 78%, #10151E 100%)';

  return {
    baseColor: '#151B25',
    tintColor: 'rgba(203, 213, 225, 0.08)',
    overlayColor:
      'linear-gradient(122deg, rgba(241, 245, 249, 0.16) 0%, transparent 34%, rgba(226, 232, 240, 0.10) 54%, transparent 74%)',
    borderColor: 'rgba(203, 213, 225, 0.34)',
    edgeDetailColor: 'rgba(241, 245, 249, 0.42)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'mirror-bevel',
    previewSwatches: ['#364154', '#181F2B', '#0B0F16'],
    previewBackground: smokedMirror,
    previewBorder: 'rgba(203, 213, 225, 0.36)',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#090C12',
      headerBg: smokedMirror,
      mainBg: smokedMirror,
      sectionBg:
        'linear-gradient(130deg, #313B4D 0%, #1B222E 28%, #283242 46%, #121720 72%, #202836 100%)',
      subcardBg: 'linear-gradient(132deg, #252E3D 0%, #151B25 56%, #1D2533 100%)',
      miniBg: 'linear-gradient(135deg, #202836 0%, #131821 100%)',
      navBg: 'linear-gradient(130deg, #2C3546 0%, #171D28 54%, #222B3A 100%)',
      buttonBg: 'linear-gradient(130deg, #323D50 0%, #1B222F 56%, #262F3F 100%)',
      inputBg: '#10151E',
      modalBg: 'linear-gradient(132deg, #262F3F 0%, #131822 52%, #1D2431 100%)',
      popupBg: 'linear-gradient(132deg, #262F3F 0%, #131822 52%, #1D2431 100%)',
      tooltipBg: '#0E121A',
      tint: 'rgba(203, 213, 225, 0.06)',
      borderShell: 'rgba(203, 213, 225, 0.34)',
      borderSection: 'rgba(203, 213, 225, 0.28)',
      borderSubcard: 'rgba(203, 213, 225, 0.20)',
      borderInput: 'rgba(203, 213, 225, 0.28)',
      borderFloating: 'rgba(203, 213, 225, 0.40)',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '0px',
      blurCard: '0px',
      blurSubcard: '0px',
      blurFloating: '0px',
      saturation: '100%',
      highlightShell: 'inset 0 1.5px 1.5px rgba(241, 245, 249, 0.30)',
      highlightCard: 'inset 0 1.5px 1.5px rgba(241, 245, 249, 0.26)',
      highlightSubcard: 'inset 0 1px 1px rgba(241, 245, 249, 0.18)',
      baseTexOpacity: 0.24,
    }),
    lighting: {
      ambientGradient:
        'linear-gradient(124deg, rgba(241, 245, 249, 0.18) 0%, transparent 32%, rgba(226, 232, 240, 0.10) 54%, transparent 72%)',
      rimHighlight: 'rgba(241, 245, 249, 0.36)',
      innerDepth: 'inset 0 -1.5px 2px rgba(0, 0, 0, 0.72)',
      glossLevel: 'mirror',
    },
    reflection: {
      sheenGradient:
        'linear-gradient(120deg, transparent 10%, rgba(241, 245, 249, 0.22) 28%, rgba(241, 245, 249, 0.04) 40%, transparent 56%, rgba(226, 232, 240, 0.14) 74%, transparent 88%)',
      insetReflection: 'inset 0 1.5px 1.5px rgba(241, 245, 249, 0.30), inset 0 -1.5px 2px rgba(0, 0, 0, 0.72)',
      sheenOpacity: 0.56,
    },
    shadow: {
      shell: shadowShell,
      card: shadowCard,
      cardHover: shadowCardHover,
      subcard: shadowSubcard,
      subcardHover: shadowSubcardHover,
      floating: shadowFloating,
    },
    texture: {
      cssPattern:
        'linear-gradient(125deg, rgba(241, 245, 249, 0.14) 0%, transparent 26%, rgba(226, 232, 240, 0.08) 48%, transparent 66%)',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'screen',
      opacity: 0.24,
    },
    interaction: {
      hoverBorderColor: 'rgba(241, 245, 249, 0.58)',
      hoverSurfaceOverlay: 'rgba(241, 245, 249, 0.07)',
      activeInsetShadow: 'inset 0 2px 6px rgba(0, 0, 0, 0.74)',
      hoverSheenOpacity: 0.72,
    },
  };
}

function createSoftTouchLight(): MaterialAppearancePreset {
  const shadowShell =
    '0 8px 24px -6px rgba(15, 23, 42, 0.08), 0 2px 6px -2px rgba(15, 23, 42, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.72), inset 0 -1px 2px rgba(148, 163, 184, 0.12)';
  const shadowCard =
    '0 6px 18px -6px rgba(15, 23, 42, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.68), inset 0 -1px 2px rgba(148, 163, 184, 0.10)';
  const shadowCardHover =
    '0 12px 26px -6px rgba(15, 23, 42, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.76)';
  const shadowSubcard =
    '0 3px 10px -3px rgba(15, 23, 42, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.62)';
  const shadowSubcardHover =
    '0 6px 14px -4px rgba(15, 23, 42, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.72)';
  const shadowFloating =
    '0 20px 44px -10px rgba(15, 23, 42, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.74)';

  return {
    baseColor: '#F3F5F9',
    tintColor: 'rgba(148, 163, 184, 0.04)',
    overlayColor: 'none',
    borderColor: '#DDE3EC',
    edgeDetailColor: 'rgba(255, 255, 255, 0.72)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'soft-pillow',
    previewSwatches: ['#F8FAFC', '#EFF2F7', '#E2E8F0'],
    previewBackground: 'linear-gradient(160deg, #F6F8FB 0%, #ECEFF5 100%)',
    previewBorder: '#DDE3EC',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#EDF0F5',
      headerBg: '#F3F5F9',
      mainBg: '#F3F5F9',
      sectionBg: '#F8F9FC',
      subcardBg: '#EFF2F7',
      miniBg: '#ECEFF5',
      navBg: '#F6F8FB',
      buttonBg: '#F7F9FC',
      inputBg: '#FFFFFF',
      modalBg: '#F7F9FC',
      popupBg: '#F8FAFD',
      tooltipBg: '#F8FAFD',
      tint: 'rgba(148, 163, 184, 0.03)',
      borderShell: '#DDE3EC',
      borderSection: '#E1E6EF',
      borderSubcard: '#E5EAF2',
      borderInput: '#D5DCE7',
      borderFloating: '#D6DDE8',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '0px',
      blurCard: '0px',
      blurSubcard: '0px',
      blurFloating: '0px',
      saturation: '100%',
      highlightShell: 'inset 0 1px 0 rgba(255, 255, 255, 0.72)',
      highlightCard: 'inset 0 1px 0 rgba(255, 255, 255, 0.68)',
      highlightSubcard: 'inset 0 1px 0 rgba(255, 255, 255, 0.60)',
      baseTexOpacity: 0.04,
    }),
    lighting: {
      ambientGradient: 'linear-gradient(180deg, rgba(255, 255, 255, 0.22) 0%, transparent 40%)',
      rimHighlight: 'rgba(255, 255, 255, 0.72)',
      innerDepth: 'inset 0 -1px 2px rgba(148, 163, 184, 0.14)',
      glossLevel: 'matte',
    },
    reflection: {
      sheenGradient: 'none',
      insetReflection: 'inset 0 1px 0 rgba(255, 255, 255, 0.68)',
      sheenOpacity: 0.06,
    },
    shadow: {
      shell: shadowShell,
      card: shadowCard,
      cardHover: shadowCardHover,
      subcard: shadowSubcard,
      subcardHover: shadowSubcardHover,
      floating: shadowFloating,
    },
    texture: {
      cssPattern: 'none',
      size: 'auto',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'normal',
      opacity: 0.04,
    },
    interaction: {
      hoverBorderColor: '#C5CFDE',
      hoverSurfaceOverlay: 'rgba(255, 255, 255, 0.18)',
      activeInsetShadow: 'inset 0 2px 5px rgba(15, 23, 42, 0.10)',
      hoverSheenOpacity: 0.1,
    },
  };
}

function createSoftTouchDark(): MaterialAppearancePreset {
  const shadowShell =
    '0 10px 28px -6px rgba(2, 6, 23, 0.56), 0 3px 8px -2px rgba(2, 6, 23, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.06), inset 0 -2px 4px rgba(0, 0, 0, 0.44)';
  const shadowCard =
    '0 8px 22px -6px rgba(2, 6, 23, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.05), inset 0 -1.5px 3px rgba(0, 0, 0, 0.36)';
  const shadowCardHover =
    '0 14px 30px -6px rgba(2, 6, 23, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.09)';
  const shadowSubcard =
    '0 4px 12px -3px rgba(2, 6, 23, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.04)';
  const shadowSubcardHover =
    '0 8px 18px -4px rgba(2, 6, 23, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.07)';
  const shadowFloating =
    '0 24px 52px -10px rgba(2, 6, 23, 0.78), inset 0 1px 0 rgba(255, 255, 255, 0.07)';

  return {
    baseColor: '#171D29',
    tintColor: 'rgba(148, 163, 184, 0.03)',
    overlayColor: 'none',
    borderColor: 'rgba(148, 163, 184, 0.16)',
    edgeDetailColor: 'rgba(255, 255, 255, 0.08)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'soft-pillow',
    previewSwatches: ['#222A3A', '#171D29', '#10141E'],
    previewBackground: 'linear-gradient(160deg, #1E2534 0%, #151A25 100%)',
    previewBorder: 'rgba(148, 163, 184, 0.18)',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#10141D',
      headerBg: '#171D29',
      mainBg: '#171D29',
      sectionBg: '#1D2433',
      subcardBg: '#1A202D',
      miniBg: '#161C28',
      navBg: '#1C2331',
      buttonBg: '#212939',
      inputBg: '#131823',
      modalBg: '#1A212F',
      popupBg: '#1C2332',
      tooltipBg: '#131822',
      tint: 'rgba(148, 163, 184, 0.03)',
      borderShell: 'rgba(148, 163, 184, 0.16)',
      borderSection: 'rgba(148, 163, 184, 0.14)',
      borderSubcard: 'rgba(148, 163, 184, 0.11)',
      borderInput: 'rgba(148, 163, 184, 0.18)',
      borderFloating: 'rgba(148, 163, 184, 0.20)',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '0px',
      blurCard: '0px',
      blurSubcard: '0px',
      blurFloating: '0px',
      saturation: '100%',
      highlightShell: 'inset 0 1px 0 rgba(255, 255, 255, 0.06)',
      highlightCard: 'inset 0 1px 0 rgba(255, 255, 255, 0.05)',
      highlightSubcard: 'inset 0 1px 0 rgba(255, 255, 255, 0.04)',
      baseTexOpacity: 0.04,
    }),
    lighting: {
      ambientGradient: 'linear-gradient(180deg, rgba(255, 255, 255, 0.04) 0%, transparent 40%)',
      rimHighlight: 'rgba(255, 255, 255, 0.07)',
      innerDepth: 'inset 0 -2px 4px rgba(0, 0, 0, 0.44)',
      glossLevel: 'matte',
    },
    reflection: {
      sheenGradient: 'none',
      insetReflection: 'inset 0 1px 0 rgba(255, 255, 255, 0.05)',
      sheenOpacity: 0.05,
    },
    shadow: {
      shell: shadowShell,
      card: shadowCard,
      cardHover: shadowCardHover,
      subcard: shadowSubcard,
      subcardHover: shadowSubcardHover,
      floating: shadowFloating,
    },
    texture: {
      cssPattern: 'none',
      size: 'auto',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'normal',
      opacity: 0.04,
    },
    interaction: {
      hoverBorderColor: 'rgba(148, 163, 184, 0.30)',
      hoverSurfaceOverlay: 'rgba(255, 255, 255, 0.04)',
      activeInsetShadow: 'inset 0 2px 5px rgba(0, 0, 0, 0.48)',
      hoverSheenOpacity: 0.08,
    },
  };
}

const BUILT_IN_MATERIAL_PRESETS: Record<BuiltInMaterialId, MaterialPreset> = {
  'liquid-glass': {
    id: 'liquid-glass',
    nameVi: 'Kính Lỏng Quang Học',
    nameEn: 'Liquid Glass',
    shortLabelVi: 'Kính Lỏng',
    shortLabelEn: 'Liquid Glass',
    descriptionVi:
      'Kính quang học trong suốt với độ mờ khúc xạ sâu, viền phản quang mảnh và ánh sáng specular đa tầng.',
    descriptionEn:
      'Optical translucent glass with refractive backdrop blur, crisp specular rim highlights, and layered depth.',
    category: 'optical',
    icon: 'droplets',
    previewAssetKey: 'liquid-glass-light',
    previewAssetKeyDark: 'liquid-glass-dark',
    traitsVi: ['Kính quang học', 'Khúc xạ sâu', 'Viền specular'],
    traitsEn: ['Optical Glass', 'Backdrop Blur', 'Specular Rim'],
    isTranslucent: true,
    light: createLiquidGlassLight(),
    dark: createLiquidGlassDark(),
  },
  'mica-fluent': {
    id: 'mica-fluent',
    nameVi: 'Kính Mờ Mica Fluent',
    nameEn: 'Mica Fluent',
    shortLabelVi: 'Mica Fluent',
    shortLabelEn: 'Mica Fluent',
    descriptionVi:
      'Bề mặt Mica mờ phân lớp mịn, hòa sắc nền dịu nhẹ với độ bão hòa cân bằng và viền ánh sáng tinh tế.',
    descriptionEn:
      'Layered translucent Mica surfaces with smooth frosted diffusion, balanced saturation, and subtle edge luminance.',
    category: 'optical',
    icon: 'layers',
    previewAssetKey: 'mica-fluent',
    traitsVi: ['Mờ phân lớp', 'Ánh sáng dịu', 'Dễ đọc cao'],
    traitsEn: ['Layered Frost', 'Soft Diffusion', 'High Clarity'],
    isTranslucent: true,
    light: createMicaFluentLight(),
    dark: createMicaFluentDark(),
  },
  'porcelain-ceramic': {
    id: 'porcelain-ceramic',
    nameVi: 'Gốm Sứ Thanh Hoa',
    nameEn: 'Porcelain Ceramic',
    shortLabelVi: 'Gốm Sứ',
    shortLabelEn: 'Porcelain',
    descriptionVi:
      'Bề mặt men sứ bóng mịn trang trí hoa văn liên hoa dây leo Thanh Hoa men lam tinh xảo cùng viền chỉ vàng gốm sứ.',
    descriptionEn:
      'Fine glazed Qinghua porcelain etched with cobalt lotus scrollwork, kiln-gold rim filigree, and smooth ceramic depth.',
    category: 'ceramic-stone',
    icon: 'sparkles',
    previewAssetKey: 'porcelain-ceramic-preview',
    previewAssetKeyDark: 'porcelain-ceramic-bg',
    traitsVi: ['Hoa văn Thanh Hoa', 'Men sứ bóng', 'Chỉ vàng men lam'],
    traitsEn: ['Qinghua Floral', 'Glazed Finish', 'Cobalt & Gold'],
    isTranslucent: false,
    light: createPorcelainLight(),
    dark: createPorcelainDark(),
  },
  'cowhide-leather': {
    id: 'cowhide-leather',
    nameVi: 'Da Bò Thủ Công',
    nameEn: 'Cowhide Leather',
    shortLabelVi: 'Da Bò',
    shortLabelEn: 'Cowhide',
    descriptionVi:
      'Vân da bò tự nhiên có độ sần nhẹ, đường chỉ khâu viền tinh tế ở mép thẻ và chiều sâu thủ công sang trọng.',
    descriptionEn:
      'Natural pebbled full-grain cowhide texture with refined perimeter stitch accents and rich tactile depth.',
    category: 'organic',
    icon: 'briefcase',
    previewAssetKey: 'cowhide-leather',
    traitsVi: ['Vân da thật', 'Chỉ khâu viền', 'Highlight thấp'],
    traitsEn: ['Full-Grain', 'Stitched Rim', 'Tactile Depth'],
    isTranslucent: false,
    light: createCowhideLeatherLight(),
    dark: createCowhideLeatherDark(),
  },
  'walnut-wood': {
    id: 'walnut-wood',
    nameVi: 'Gỗ Óc Chó Tự Nhiên',
    nameEn: 'Walnut Wood',
    shortLabelVi: 'Gỗ Óc Chó',
    shortLabelEn: 'Walnut Wood',
    descriptionVi:
      'Vân gỗ óc chó định hướng tự nhiên, bề mặt hoàn thiện đánh bóng satin ấm áp và chiều sâu mộc mạc cao cấp.',
    descriptionEn:
      'Directional natural walnut grain finished with a warm satin polish and understated architectural depth.',
    category: 'organic',
    icon: 'trees',
    previewAssetKey: 'walnut-wood-macro',
    previewAssetKeyDark: 'walnut-wood-bg',
    traitsVi: ['Vân gỗ dọc', 'Ánh gỗ satin', 'Ấm áp tự nhiên'],
    traitsEn: ['Wood Grain', 'Satin Polish', 'Warm Organic'],
    isTranslucent: false,
    light: createWalnutWoodLight(),
    dark: createWalnutWoodDark(),
  },
  'brushed-metal': {
    id: 'brushed-metal',
    nameVi: 'Kim Loại Phay Xước',
    nameEn: 'Brushed Metal',
    shortLabelVi: 'Kim Loại',
    shortLabelEn: 'Brushed Metal',
    descriptionVi:
      'Vân phay xước định hướng sắc nét, ánh bạc Platinum ở chế độ Sáng và Gunmetal Titanium ở chế độ Tối.',
    descriptionEn:
      'Directional brushed metallic grain transitioning cleanly between Platinum Silver in Light and Gunmetal Titanium in Dark.',
    category: 'metallic',
    icon: 'cpu',
    previewAssetKey: 'brushed-metal-preview',
    previewAssetKeyDark: 'brushed-metal-dark',
    traitsVi: ['Phay xước mảnh', 'Highlight tuyến tính', 'Viền kim loại'],
    traitsEn: ['Brushed Grain', 'Linear Sheen', 'Precision Edge'],
    isTranslucent: false,
    light: createBrushedMetalLight(),
    dark: createBrushedMetalDark(),
  },
  'velvet-fabric': {
    id: 'velvet-fabric',
    nameVi: 'Vải Nhung Hoàng Gia',
    nameEn: 'Velvet Fabric',
    shortLabelVi: 'Vải Nhung',
    shortLabelEn: 'Velvet',
    descriptionVi:
      'Bề mặt sợi nhung mịn hấp thụ ánh sáng mềm mại, gradient sâu không bóng gắt tạo cảm giác êm ái tinh tế.',
    descriptionEn:
      'Plush light-absorbing velvet weave with soft directional bloom, deep shadow pockets, and zero harsh glare.',
    category: 'textile',
    icon: 'feather',
    previewAssetKey: 'velvet-fabric-preview',
    previewAssetKeyDark: 'velvet-fabric-dark',
    traitsVi: ['Sợi nhung mịn', 'Hấp thụ sáng', 'Bóng sâu êm'],
    traitsEn: ['Plush Weave', 'Soft Diffusion', 'Deep Velvet'],
    isTranslucent: false,
    light: createVelvetFabricLight(),
    dark: createVelvetFabricDark(),
  },
  'marble-stone': {
    id: 'marble-stone',
    nameVi: 'Đá Cẩm Thạch Tự Nhiên',
    nameEn: 'Marble Stone',
    shortLabelVi: 'Cẩm Thạch',
    shortLabelEn: 'Marble',
    descriptionVi:
      'Vân đá khoáng chất tự nhiên từ Marble trắng đánh bóng đến Marble đen tuyền, viền đá sắc nét tinh xảo.',
    descriptionEn:
      'Polished natural mineral-veined marble ranging from Carrara White in Light to Nero Obsidian in Dark.',
    category: 'ceramic-stone',
    icon: 'gem',
    previewAssetKey: 'marble-stone',
    traitsVi: ['Vân khoáng chất', 'Đá đánh bóng', 'Viền sắc nét'],
    traitsEn: ['Mineral Veins', 'Polished Stone', 'Crisp Bevel'],
    isTranslucent: false,
    light: createMarbleStoneLight(),
    dark: createMarbleStoneDark(),
  },
  'mirror-reflective': {
    id: 'mirror-reflective',
    nameVi: 'Gương Phản Chiếu',
    nameEn: 'Mirror Reflective',
    shortLabelVi: 'Gương Chrome',
    shortLabelEn: 'Mirror',
    descriptionVi:
      'Bề mặt gương Chrome sáng và gương khói tối với gradient phản quang mềm, specular highlight và viền kim loại phản xạ.',
    descriptionEn:
      'Reflective chrome mirror in Light and smoked mirror in Dark with controlled specular sheen and metallic bevel edges.',
    category: 'metallic',
    icon: 'sparkles',
    traitsVi: ['Chrome / Gương khói', 'Phản quang dịu', 'Viền phản xạ'],
    traitsEn: ['Chrome / Smoked', 'Specular Sheen', 'Reflective Rim'],
    isTranslucent: false,
    light: createMirrorReflectiveLight(),
    dark: createMirrorReflectiveDark(),
  },
  'soft-touch': {
    id: 'soft-touch',
    nameVi: 'Bề Mặt Lì Mịn Soft Touch',
    nameEn: 'Soft Touch Matte',
    shortLabelVi: 'Soft Touch',
    shortLabelEn: 'Soft Touch',
    descriptionVi:
      'Bề mặt lì mịn không phản chiếu gắt, bóng đổ mềm vừa phải mang lại trải nghiệm tối giản và tập trung tuyệt đối.',
    descriptionEn:
      'Velvety anti-glare matte elastomer finish with gentle shadows and calm visual clarity for extended reading.',
    category: 'matte',
    icon: 'circle',
    previewAssetKey: 'soft-touch-light',
    previewAssetKeyDark: 'soft-touch-dark',
    traitsVi: ['Lì mịn anti-glare', 'Bóng mềm', 'Tối giản hiện đại'],
    traitsEn: ['Anti-Glare Matte', 'Soft Shadow', 'Calm Minimal'],
    isTranslucent: false,
    light: createSoftTouchLight(),
    dark: createSoftTouchDark(),
  },
};

/**
 * Mutable extensible registry backing all UMS Material Presets.
 * Supports dynamic registration of new materials (Carbon Fiber, Satin, Granite, Pearl, Chrome, etc.)
 * without modifying any core engine, React context, or UI component files.
 */
const MATERIAL_REGISTRY_MAP = new Map<MaterialId, MaterialPreset>(
  Object.entries(BUILT_IN_MATERIAL_PRESETS) as [MaterialId, MaterialPreset][]
);

export function getMaterialRegistryMap(): ReadonlyMap<MaterialId, MaterialPreset> {
  return MATERIAL_REGISTRY_MAP;
}

export function getAllMaterialPresets(): MaterialPreset[] {
  return Array.from(MATERIAL_REGISTRY_MAP.values());
}

export function getAllMaterialIds(): MaterialId[] {
  return Array.from(MATERIAL_REGISTRY_MAP.keys());
}

export function getMaterialPreset(id: string): MaterialPreset | undefined {
  return MATERIAL_REGISTRY_MAP.get(id as MaterialId);
}

/**
 * Extensibility API: register a custom Material Preset at runtime
 * (e.g. 'carbon-fiber', 'satin-silk', 'granite-stone', 'pearl-nacre', 'chrome').
 */
export function registerMaterialPreset(preset: MaterialPreset): void {
  if (!preset || !preset.id || typeof preset.id !== 'string') {
    throw new Error('Cannot register MaterialPreset without a valid string id.');
  }
  MATERIAL_REGISTRY_MAP.set(preset.id, preset);
}

/**
 * Removes a dynamically registered Material Preset (built-in materials are protected).
 */
export function unregisterMaterialPreset(id: MaterialId): boolean {
  if (Object.prototype.hasOwnProperty.call(BUILT_IN_MATERIAL_PRESETS, id)) {
    return false;
  }
  return MATERIAL_REGISTRY_MAP.delete(id);
}
