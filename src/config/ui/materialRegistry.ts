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
    'radial-gradient(rgba(120, 74, 28, 0.045) 1px, transparent 1px), linear-gradient(148deg, #FBF2E4 0%, #EEDBC0 54%, #DFC39C 100%)';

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
      sectionBg: 'linear-gradient(148deg, #FFFBF3 0%, #F5E8D5 54%, #EAD4B5 100%)',
      subcardBg: 'linear-gradient(148deg, #FFFDF8 0%, #FAF3E8 54%, #F1E3CE 100%)',
      miniBg: '#FAF3E8',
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
      imageAssetKey: 'cowhide-leather-dark-macro',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'overlay',
      opacity: 0.24,
    },
    interaction: {
      hoverBorderColor: 'rgba(245, 200, 126, 0.56)',
      hoverSurfaceOverlay: 'rgba(255, 222, 178, 0.06)',
      activeInsetShadow: 'inset 0 2px 6px rgba(0, 0, 0, 0.62)',
      hoverSheenOpacity: 0.34,
    },
  };
}

function createDongSonBronzeLight(): MaterialAppearancePreset {
  const shadowShell =
    '0 0 28px -4px rgba(86, 62, 18, 0.17), 0 12px 24px -6px rgba(74, 52, 14, 0.15), inset 0 1.5px 2px rgba(255, 250, 232, 0.86), inset 0 -2px 5px rgba(102, 72, 20, 0.16)';
  const shadowCard =
    '0 12px 26px -8px rgba(74, 52, 14, 0.15), inset 0 1px 2px rgba(255, 250, 232, 0.82), inset 0 -2px 4px rgba(102, 72, 20, 0.12)';
  const shadowCardHover =
    '0 18px 36px -8px rgba(86, 62, 18, 0.22), inset 0 1.5px 2px rgba(255, 252, 238, 0.90)';
  const shadowSubcard =
    '0 6px 14px -4px rgba(74, 52, 14, 0.11), inset 0 1px 1.5px rgba(255, 250, 232, 0.78)';
  const shadowSubcardHover =
    '0 10px 22px -4px rgba(86, 62, 18, 0.16), inset 0 1px 2px rgba(255, 250, 232, 0.84)';
  const shadowFloating =
    '0 24px 50px -10px rgba(56, 38, 10, 0.26), inset 0 1.5px 2px rgba(255, 250, 232, 0.86)';
  const bronzeLightShell =
    'radial-gradient(circle at 50% 0%, rgba(255, 248, 220, 0.42) 0%, transparent 58%), repeating-linear-gradient(135deg, rgba(139, 94, 26, 0.03) 0px, rgba(139, 94, 26, 0.03) 2px, transparent 2px, transparent 8px), linear-gradient(148deg, #F6EED9 0%, #E7D6B0 54%, #D7BE8A 100%)';

  return {
    baseColor: '#EAE0C6',
    tintColor: 'rgba(154, 107, 30, 0.08)',
    overlayColor: 'linear-gradient(150deg, rgba(255, 250, 230, 0.46) 0%, transparent 62%)',
    borderColor: '#BFA065',
    edgeDetailColor: 'rgba(139, 94, 26, 0.42)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'metallic-edge',
    previewSwatches: ['#F6EED9', '#DFC896', '#9A6B1E'],
    previewBackground: bronzeLightShell,
    previewBorder: '#BFA065',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#EFE7D4',
      headerBg: bronzeLightShell,
      mainBg: bronzeLightShell,
      sectionBg: 'linear-gradient(148deg, #FBF6E8 0%, #EFE2C4 54%, #E2CD9F 100%)',
      subcardBg: 'linear-gradient(148deg, #FDF9EE 0%, #F5ECD6 54%, #EAE0C2 100%)',
      miniBg: '#F6EEDB',
      navBg: 'linear-gradient(155deg, #F9F2DF 0%, #E7D5AE 100%)',
      buttonBg: 'linear-gradient(155deg, #FBF5E6 0%, #EAD9B4 100%)',
      inputBg: '#FCF8EE',
      modalBg: 'linear-gradient(150deg, #FAF4E3 0%, #EAE0C4 100%)',
      popupBg: 'linear-gradient(150deg, #FAF4E3 0%, #EAE0C4 100%)',
      tooltipBg: '#F7F0DE',
      tint: 'rgba(154, 107, 30, 0.06)',
      borderShell: '#BFA065',
      borderSection: '#C8AC74',
      borderSubcard: '#D4BD8E',
      borderInput: '#B89759',
      borderFloating: '#B59252',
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
      highlightShell: 'inset 0 1.5px 2px rgba(255, 250, 232, 0.86)',
      highlightCard: 'inset 0 1px 2px rgba(255, 250, 232, 0.82)',
      highlightSubcard: 'inset 0 1px 1px rgba(255, 250, 232, 0.76)',
      baseTexOpacity: 0.16,
    }),
    lighting: {
      ambientGradient: 'radial-gradient(circle at 18% 12%, rgba(255, 249, 224, 0.56) 0%, transparent 58%)',
      rimHighlight: 'rgba(255, 249, 224, 0.86)',
      innerDepth: 'inset 0 -2px 5px rgba(102, 72, 20, 0.15)',
      glossLevel: 'satin',
    },
    reflection: {
      sheenGradient: 'linear-gradient(135deg, rgba(255, 246, 212, 0.36) 0%, transparent 52%)',
      insetReflection: 'inset 0 1.5px 2px rgba(255, 250, 232, 0.82)',
      sheenOpacity: 0.28,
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
        'radial-gradient(rgba(139, 94, 26, 0.06) 0.9px, transparent 0.9px), radial-gradient(rgba(30, 96, 82, 0.04) 0.9px, transparent 0.9px)',
      imageAssetKey: 'dong-son-bronze-light',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'soft-light',
      opacity: 0.15,
    },
    interaction: {
      hoverBorderColor: '#9A6B1E',
      hoverSurfaceOverlay: 'rgba(255, 248, 220, 0.24)',
      activeInsetShadow: 'inset 0 2px 5px rgba(86, 62, 18, 0.20)',
      hoverSheenOpacity: 0.4,
    },
  };
}

function createDongSonBronzeDark(): MaterialAppearancePreset {
  const shadowShell =
    '0 0 34px -4px rgba(4, 3, 1, 0.78), 0 14px 30px -6px rgba(6, 5, 2, 0.70), inset 0 1.5px 3px rgba(226, 184, 87, 0.20), inset 0 -3px 7px rgba(0, 0, 0, 0.64)';
  const shadowCard =
    '0 14px 32px -8px rgba(4, 3, 1, 0.70), inset 0 1.5px 2px rgba(226, 184, 87, 0.16), inset 0 -2px 5px rgba(0, 0, 0, 0.56)';
  const shadowCardHover =
    '0 20px 40px -8px rgba(4, 3, 1, 0.80), inset 0 1.5px 3px rgba(240, 207, 123, 0.24)';
  const shadowSubcard =
    '0 8px 18px -5px rgba(4, 3, 1, 0.56), inset 0 1px 2px rgba(226, 184, 87, 0.13)';
  const shadowSubcardHover =
    '0 12px 24px -5px rgba(4, 3, 1, 0.66), inset 0 1px 2px rgba(240, 207, 123, 0.18)';
  const shadowFloating =
    '0 28px 60px -12px rgba(3, 2, 1, 0.86), inset 0 1.5px 2px rgba(226, 184, 87, 0.20)';
  const bronzeDarkShell =
    'radial-gradient(circle at 22% 14%, rgba(79, 179, 152, 0.08) 0%, transparent 48%), radial-gradient(circle at 80% 18%, rgba(226, 184, 87, 0.08) 0%, transparent 50%), linear-gradient(148deg, #272115 0%, #1C180F 55%, #14110A 100%)';

  return {
    baseColor: '#1B170E',
    tintColor: 'rgba(202, 154, 52, 0.12)',
    overlayColor: 'linear-gradient(150deg, rgba(240, 207, 123, 0.09) 0%, transparent 58%)',
    borderColor: 'rgba(214, 174, 82, 0.36)',
    edgeDetailColor: 'rgba(226, 184, 87, 0.44)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'metallic-edge',
    previewSwatches: ['#3A301C', '#221D12', '#12100B'],
    previewBackground: bronzeDarkShell,
    previewBorder: 'rgba(214, 174, 82, 0.38)',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#12100B',
      headerBg: bronzeDarkShell,
      mainBg: bronzeDarkShell,
      sectionBg: 'linear-gradient(150deg, #2E2618 0%, #211C11 58%, #18140C 100%)',
      subcardBg: 'linear-gradient(150deg, #251F14 0%, #1A160D 100%)',
      miniBg: '#201B11',
      navBg: 'linear-gradient(155deg, #2C2517 0%, #1C170E 100%)',
      buttonBg: 'linear-gradient(155deg, #322A1A 0%, #201A10 100%)',
      inputBg: '#16130B',
      modalBg: 'linear-gradient(150deg, #282215 0%, #17130B 100%)',
      popupBg: 'linear-gradient(150deg, #282215 0%, #17130B 100%)',
      tooltipBg: '#15120A',
      tint: 'rgba(202, 154, 52, 0.08)',
      borderShell: 'rgba(214, 174, 82, 0.36)',
      borderSection: 'rgba(214, 174, 82, 0.30)',
      borderSubcard: 'rgba(214, 174, 82, 0.24)',
      borderInput: 'rgba(214, 174, 82, 0.34)',
      borderFloating: 'rgba(226, 184, 87, 0.44)',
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
      highlightShell: 'inset 0 1.5px 3px rgba(226, 184, 87, 0.20)',
      highlightCard: 'inset 0 1px 2px rgba(226, 184, 87, 0.16)',
      highlightSubcard: 'inset 0 1px 1px rgba(226, 184, 87, 0.12)',
      baseTexOpacity: 0.20,
    }),
    lighting: {
      ambientGradient: 'radial-gradient(circle at 20% 14%, rgba(226, 184, 87, 0.14) 0%, transparent 56%)',
      rimHighlight: 'rgba(226, 184, 87, 0.22)',
      innerDepth: 'inset 0 -3px 6px rgba(0, 0, 0, 0.58)',
      glossLevel: 'satin',
    },
    reflection: {
      sheenGradient: 'linear-gradient(135deg, rgba(240, 207, 123, 0.14) 0%, transparent 50%)',
      insetReflection: 'inset 0 1.5px 2px rgba(226, 184, 87, 0.18)',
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
        'radial-gradient(rgba(226, 184, 87, 0.05) 0.9px, transparent 0.9px), radial-gradient(rgba(79, 179, 152, 0.04) 0.9px, transparent 0.9px)',
      imageAssetKey: 'dong-son-bronze-dark',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'overlay',
      opacity: 0.22,
    },
    interaction: {
      hoverBorderColor: 'rgba(240, 207, 123, 0.62)',
      hoverSurfaceOverlay: 'rgba(226, 184, 87, 0.07)',
      activeInsetShadow: 'inset 0 2px 6px rgba(0, 0, 0, 0.65)',
      hoverSheenOpacity: 0.38,
    },
  };
}

function createMicaFluentLight(): MaterialAppearancePreset {
  const shadowShell =
    '0 12px 32px -8px rgba(15, 23, 42, 0.12), 0 4px 12px -4px rgba(15, 23, 42, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.92)';
  const shadowCard =
    '0 10px 26px -8px rgba(15, 23, 42, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.88)';
  const shadowCardHover =
    '0 16px 34px -8px rgba(79, 70, 229, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.95)';
  const shadowSubcard =
    '0 4px 12px -4px rgba(15, 23, 42, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.82)';
  const shadowSubcardHover =
    '0 8px 18px -4px rgba(79, 70, 229, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.90)';
  const shadowFloating =
    '0 24px 52px -12px rgba(15, 23, 42, 0.20), inset 0 1px 0 rgba(255, 255, 255, 0.94)';
  const micaLightShell =
    'linear-gradient(145deg, rgba(255, 255, 255, 0.82) 0%, rgba(243, 247, 255, 0.76) 54%, rgba(236, 243, 254, 0.80) 100%)';

  return {
    baseColor: '#EEF3FB',
    tintColor: 'rgba(255, 255, 255, 0.56)',
    overlayColor: 'linear-gradient(145deg, rgba(255, 255, 255, 0.52) 0%, rgba(238, 244, 255, 0.22) 100%)',
    borderColor: 'rgba(255, 255, 255, 0.78)',
    edgeDetailColor: 'rgba(148, 163, 184, 0.28)',
    supportsBlur: true,
    defaultBlur: '22px',
    defaultSaturation: '165%',
    surfaceOpacity: 0.82,
    embossStyle: 'subtle-bevel',
    previewSwatches: ['#FFFFFF', '#EAF1FB', '#4F46E5'],
    previewBackground: micaLightShell,
    previewBorder: 'rgba(255, 255, 255, 0.86)',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#EEF3FB',
      headerBg: micaLightShell,
      mainBg: micaLightShell,
      sectionBg: 'linear-gradient(148deg, rgba(255, 255, 255, 0.84) 0%, rgba(246, 249, 255, 0.76) 100%)',
      subcardBg: 'linear-gradient(148deg, rgba(255, 255, 255, 0.90) 0%, rgba(241, 246, 254, 0.82) 100%)',
      miniBg: 'rgba(255, 255, 255, 0.86)',
      navBg: 'rgba(255, 255, 255, 0.78)',
      buttonBg: 'rgba(255, 255, 255, 0.84)',
      inputBg: 'rgba(255, 255, 255, 0.90)',
      modalBg: 'linear-gradient(150deg, rgba(255, 255, 255, 0.92) 0%, rgba(243, 247, 255, 0.88) 100%)',
      popupBg: 'linear-gradient(150deg, rgba(255, 255, 255, 0.92) 0%, rgba(243, 247, 255, 0.88) 100%)',
      tooltipBg: 'rgba(255, 255, 255, 0.94)',
      tint: 'rgba(255, 255, 255, 0.40)',
      borderShell: 'rgba(255, 255, 255, 0.82)',
      borderSection: 'rgba(203, 213, 225, 0.62)',
      borderSubcard: 'rgba(203, 213, 225, 0.55)',
      borderInput: 'rgba(148, 163, 184, 0.45)',
      borderFloating: 'rgba(255, 255, 255, 0.90)',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '22px',
      blurCard: '18px',
      blurSubcard: '12px',
      blurFloating: '24px',
      saturation: '165%',
      highlightShell: 'inset 0 1px 0 rgba(255, 255, 255, 0.94)',
      highlightCard: 'inset 0 1px 0 rgba(255, 255, 255, 0.88)',
      highlightSubcard: 'inset 0 1px 0 rgba(255, 255, 255, 0.84)',
      baseTexOpacity: 0.04,
    }),
    lighting: {
      ambientGradient: 'radial-gradient(circle at 16% 10%, rgba(255, 255, 255, 0.72) 0%, transparent 56%)',
      rimHighlight: 'rgba(255, 255, 255, 0.92)',
      innerDepth: 'inset 0 -1px 0 rgba(15, 23, 42, 0.06)',
      glossLevel: 'specular',
    },
    reflection: {
      sheenGradient: 'linear-gradient(135deg, rgba(255, 255, 255, 0.55) 0%, transparent 50%)',
      insetReflection: 'inset 0 1px 0 rgba(255, 255, 255, 0.92)',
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
      cssPattern: 'none',
      imageAssetKey: 'mica-fluent',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'normal',
      opacity: 0.04,
    },
    interaction: {
      hoverBorderColor: 'rgba(79, 70, 229, 0.38)',
      hoverSurfaceOverlay: 'rgba(255, 255, 255, 0.45)',
      activeInsetShadow: 'inset 0 2px 4px rgba(15, 23, 42, 0.10)',
      hoverSheenOpacity: 0.48,
    },
  };
}

function createMicaFluentDark(): MaterialAppearancePreset {
  const shadowShell =
    '0 18px 44px -10px rgba(2, 6, 23, 0.68), 0 6px 18px -4px rgba(2, 6, 23, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.14)';
  const shadowCard =
    '0 14px 32px -8px rgba(2, 6, 23, 0.56), inset 0 1px 0 rgba(255, 255, 255, 0.12)';
  const shadowCardHover =
    '0 20px 42px -8px rgba(2, 6, 23, 0.70), inset 0 1px 0 rgba(255, 255, 255, 0.20)';
  const shadowSubcard =
    '0 8px 20px -5px rgba(2, 6, 23, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.10)';
  const shadowSubcardHover =
    '0 12px 26px -5px rgba(2, 6, 23, 0.56), inset 0 1px 0 rgba(255, 255, 255, 0.16)';
  const shadowFloating =
    '0 28px 60px -12px rgba(2, 6, 23, 0.80), inset 0 1px 0 rgba(255, 255, 255, 0.16)';
  const micaDarkShell =
    'linear-gradient(148deg, rgba(24, 33, 54, 0.78) 0%, rgba(16, 23, 40, 0.82) 55%, rgba(12, 18, 32, 0.86) 100%)';

  return {
    baseColor: '#0E1424',
    tintColor: 'rgba(129, 140, 248, 0.08)',
    overlayColor: 'linear-gradient(148deg, rgba(255, 255, 255, 0.07) 0%, transparent 56%)',
    borderColor: 'rgba(255, 255, 255, 0.14)',
    edgeDetailColor: 'rgba(148, 163, 184, 0.22)',
    supportsBlur: true,
    defaultBlur: '24px',
    defaultSaturation: '170%',
    surfaceOpacity: 0.80,
    embossStyle: 'subtle-bevel',
    previewSwatches: ['#1E293B', '#11182B', '#60CDFF'],
    previewBackground: micaDarkShell,
    previewBorder: 'rgba(255, 255, 255, 0.16)',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#0A0F1C',
      headerBg: micaDarkShell,
      mainBg: micaDarkShell,
      sectionBg: 'linear-gradient(150deg, rgba(28, 38, 62, 0.78) 0%, rgba(18, 25, 44, 0.84) 100%)',
      subcardBg: 'linear-gradient(150deg, rgba(32, 44, 72, 0.76) 0%, rgba(20, 28, 48, 0.82) 100%)',
      miniBg: 'rgba(24, 34, 58, 0.80)',
      navBg: 'rgba(28, 38, 64, 0.74)',
      buttonBg: 'rgba(32, 44, 74, 0.80)',
      inputBg: 'rgba(15, 22, 38, 0.86)',
      modalBg: 'linear-gradient(150deg, rgba(22, 31, 52, 0.90) 0%, rgba(13, 19, 34, 0.94) 100%)',
      popupBg: 'linear-gradient(150deg, rgba(22, 31, 52, 0.90) 0%, rgba(13, 19, 34, 0.94) 100%)',
      tooltipBg: 'rgba(15, 22, 38, 0.94)',
      tint: 'rgba(129, 140, 248, 0.06)',
      borderShell: 'rgba(255, 255, 255, 0.14)',
      borderSection: 'rgba(255, 255, 255, 0.12)',
      borderSubcard: 'rgba(255, 255, 255, 0.10)',
      borderInput: 'rgba(148, 163, 184, 0.24)',
      borderFloating: 'rgba(255, 255, 255, 0.18)',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '24px',
      blurCard: '18px',
      blurSubcard: '12px',
      blurFloating: '26px',
      saturation: '170%',
      highlightShell: 'inset 0 1px 0 rgba(255, 255, 255, 0.16)',
      highlightCard: 'inset 0 1px 0 rgba(255, 255, 255, 0.12)',
      highlightSubcard: 'inset 0 1px 0 rgba(255, 255, 255, 0.10)',
      baseTexOpacity: 0.04,
    }),
    lighting: {
      ambientGradient: 'radial-gradient(circle at 18% 12%, rgba(96, 205, 255, 0.12) 0%, transparent 56%)',
      rimHighlight: 'rgba(255, 255, 255, 0.16)',
      innerDepth: 'inset 0 -2px 5px rgba(2, 6, 23, 0.45)',
      glossLevel: 'specular',
    },
    reflection: {
      sheenGradient: 'linear-gradient(135deg, rgba(255, 255, 255, 0.12) 0%, transparent 50%)',
      insetReflection: 'inset 0 1px 0 rgba(255, 255, 255, 0.15)',
      sheenOpacity: 0.28,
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
      imageAssetKey: 'mica-fluent-dark',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'normal',
      opacity: 0.04,
    },
    interaction: {
      hoverBorderColor: 'rgba(129, 140, 248, 0.44)',
      hoverSurfaceOverlay: 'rgba(255, 255, 255, 0.06)',
      activeInsetShadow: 'inset 0 2px 6px rgba(2, 6, 23, 0.56)',
      hoverSheenOpacity: 0.40,
    },
  };
}

function createBentoLight(): MaterialAppearancePreset {
  const shadowShell =
    '0 12px 28px -8px rgba(17, 24, 39, 0.10), 0 4px 10px -4px rgba(17, 24, 39, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.96)';
  const shadowCard =
    '0 8px 20px -6px rgba(17, 24, 39, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.94)';
  const shadowCardHover =
    '0 14px 30px -6px rgba(124, 58, 237, 0.16), 0 4px 12px -4px rgba(37, 99, 235, 0.10)';
  const shadowSubcard =
    '0 3px 8px -2px rgba(17, 24, 39, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.90)';
  const shadowSubcardHover =
    '0 8px 16px -4px rgba(124, 58, 237, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.95)';
  const shadowFloating =
    '0 22px 48px -12px rgba(17, 24, 39, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.96)';
  const bentoLightShell =
    'radial-gradient(circle at 8% 12%, rgba(124, 58, 237, 0.06) 0%, transparent 44%), radial-gradient(circle at 92% 88%, rgba(16, 185, 129, 0.05) 0%, transparent 46%), linear-gradient(155deg, #FFFFFF 0%, #F9FAFB 58%, #F3F4F6 100%)';

  return {
    baseColor: '#F3F4F6',
    tintColor: 'rgba(124, 58, 237, 0.05)',
    overlayColor: 'linear-gradient(148deg, rgba(255, 255, 255, 0.56) 0%, rgba(243, 244, 246, 0.18) 100%)',
    borderColor: '#E5E7EB',
    edgeDetailColor: 'rgba(124, 58, 237, 0.24)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'subtle-bevel',
    previewSwatches: ['#FFFFFF', '#7C3AED', '#10B981'],
    previewBackground: bentoLightShell,
    previewBorder: '#D1D5DB',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#F3F4F6',
      headerBg: bentoLightShell,
      mainBg: bentoLightShell,
      sectionBg:
        'radial-gradient(circle at 12% 0%, rgba(124, 58, 237, 0.05) 0%, transparent 52%), linear-gradient(155deg, #FFFFFF 0%, #F9FAFB 100%)',
      subcardBg: '#F9FAFB',
      miniBg: '#F3F4F6',
      navBg: '#FFFFFF',
      buttonBg: '#FFFFFF',
      inputBg: '#F9FAFB',
      modalBg: 'linear-gradient(155deg, #FFFFFF 0%, #F9FAFB 100%)',
      popupBg: 'linear-gradient(155deg, #FFFFFF 0%, #F9FAFB 100%)',
      tooltipBg: '#FFFFFF',
      tint: 'rgba(124, 58, 237, 0.04)',
      borderShell: '#E5E7EB',
      borderSection: '#E5E7EB',
      borderSubcard: '#E5E7EB',
      borderInput: '#D1D5DB',
      borderFloating: '#D1D5DB',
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
      highlightShell: 'inset 0 1px 0 rgba(255, 255, 255, 0.96)',
      highlightCard: 'inset 0 1px 0 rgba(255, 255, 255, 0.94)',
      highlightSubcard: 'inset 0 1px 0 rgba(255, 255, 255, 0.90)',
      baseTexOpacity: 0.04,
    }),
    lighting: {
      ambientGradient: 'radial-gradient(circle at 16% 12%, rgba(124, 58, 237, 0.07) 0%, transparent 56%)',
      rimHighlight: 'rgba(255, 255, 255, 0.94)',
      innerDepth: 'inset 0 -1px 0 rgba(17, 24, 39, 0.05)',
      glossLevel: 'satin',
    },
    reflection: {
      sheenGradient: 'linear-gradient(135deg, rgba(255, 255, 255, 0.42) 0%, transparent 52%)',
      insetReflection: 'inset 0 1px 0 rgba(255, 255, 255, 0.92)',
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
        'radial-gradient(rgba(124, 58, 237, 0.045) 1px, transparent 1px), radial-gradient(rgba(16, 185, 129, 0.035) 1px, transparent 1px)',
      size: '24px 24px',
      position: '0 0, 12px 12px',
      repeat: 'repeat',
      blendMode: 'normal',
      opacity: 0.05,
    },
    interaction: {
      hoverBorderColor: '#8B5CF6',
      hoverSurfaceOverlay: 'rgba(124, 58, 237, 0.04)',
      activeInsetShadow: 'inset 0 2px 4px rgba(17, 24, 39, 0.08)',
      hoverSheenOpacity: 0.34,
    },
  };
}

function createBentoDark(): MaterialAppearancePreset {
  const shadowShell =
    '0 18px 42px -10px rgba(3, 7, 18, 0.72), 0 4px 12px -4px rgba(3, 7, 18, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08)';
  const shadowCard =
    '0 12px 26px -8px rgba(3, 7, 18, 0.58), inset 0 1px 0 rgba(255, 255, 255, 0.07)';
  const shadowCardHover =
    '0 18px 36px -8px rgba(147, 51, 234, 0.28), 0 6px 16px -4px rgba(3, 7, 18, 0.68)';
  const shadowSubcard =
    '0 6px 14px -4px rgba(3, 7, 18, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.06)';
  const shadowSubcardHover =
    '0 10px 20px -4px rgba(147, 51, 234, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.10)';
  const shadowFloating =
    '0 26px 56px -12px rgba(3, 7, 18, 0.84), inset 0 1px 0 rgba(255, 255, 255, 0.10)';
  const bentoDarkShell = '#1F2937';

  return {
    baseColor: '#111827',
    tintColor: 'rgba(147, 51, 234, 0.10)',
    overlayColor: 'linear-gradient(150deg, rgba(147, 51, 234, 0.08) 0%, transparent 56%)',
    borderColor: '#374151',
    edgeDetailColor: 'rgba(167, 139, 250, 0.34)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'subtle-bevel',
    previewSwatches: ['#1F2937', '#9333EA', '#FACC15'],
    previewBackground:
      'linear-gradient(135deg, #9333EA 0%, #3730A3 38%, #1F2937 68%, #22C55E 100%)',
    previewBorder: '#4B5563',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#111827',
      headerBg: bentoDarkShell,
      mainBg: bentoDarkShell,
      sectionBg: '#1F2937',
      subcardBg: '#374151',
      miniBg: '#374151',
      navBg: '#1F2937',
      buttonBg: '#374151',
      inputBg: '#111827',
      modalBg: '#1F2937',
      popupBg: '#1F2937',
      tooltipBg: '#111827',
      tint: 'rgba(147, 51, 234, 0.08)',
      borderShell: '#374151',
      borderSection: '#374151',
      borderSubcard: '#4B5563',
      borderInput: '#4B5563',
      borderFloating: '#4B5563',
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
      highlightShell: 'inset 0 1px 0 rgba(255, 255, 255, 0.08)',
      highlightCard: 'inset 0 1px 0 rgba(255, 255, 255, 0.07)',
      highlightSubcard: 'inset 0 1px 0 rgba(255, 255, 255, 0.06)',
      baseTexOpacity: 0.04,
    }),
    lighting: {
      ambientGradient: 'radial-gradient(circle at 18% 12%, rgba(147, 51, 234, 0.14) 0%, transparent 54%)',
      rimHighlight: 'rgba(255, 255, 255, 0.08)',
      innerDepth: 'inset 0 -2px 5px rgba(3, 7, 18, 0.45)',
      glossLevel: 'satin',
    },
    reflection: {
      sheenGradient: 'linear-gradient(135deg, rgba(167, 139, 250, 0.10) 0%, transparent 50%)',
      insetReflection: 'inset 0 1px 0 rgba(255, 255, 255, 0.08)',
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
        'radial-gradient(rgba(167, 139, 250, 0.05) 1px, transparent 1px), radial-gradient(rgba(34, 197, 94, 0.04) 1px, transparent 1px)',
      size: '24px 24px',
      position: '0 0, 12px 12px',
      repeat: 'repeat',
      blendMode: 'normal',
      opacity: 0.05,
    },
    interaction: {
      hoverBorderColor: '#9333EA',
      hoverSurfaceOverlay: 'rgba(75, 85, 99, 0.35)',
      activeInsetShadow: 'inset 0 2px 6px rgba(3, 7, 18, 0.65)',
      hoverSheenOpacity: 0.36,
    },
  };
}

function createSoftPlasticLight(): MaterialAppearancePreset {
  const shadowShell =
    '-8px -8px 18px rgba(255, 255, 255, 0.94), 8px 8px 20px rgba(174, 187, 206, 0.56), inset 1px 1px 2px rgba(255, 255, 255, 0.92), inset -1px -1px 2px rgba(174, 187, 206, 0.24)';
  const shadowCard =
    '-6px -6px 14px rgba(255, 255, 255, 0.95), 6px 6px 16px rgba(174, 187, 206, 0.52), inset 1px 1px 1.5px rgba(255, 255, 255, 0.90)';
  const shadowCardHover =
    '-8px -8px 18px rgba(255, 255, 255, 0.98), 8px 8px 20px rgba(154, 170, 194, 0.62), 0 6px 18px rgba(59, 130, 246, 0.16), inset 1px 1px 2px rgba(255, 255, 255, 0.96)';
  const shadowSubcard =
    '-4px -4px 9px rgba(255, 255, 255, 0.92), 4px 4px 10px rgba(174, 187, 206, 0.46), inset 1px 1px 1px rgba(255, 255, 255, 0.88)';
  const shadowSubcardHover =
    '-5px -5px 12px rgba(255, 255, 255, 0.96), 5px 5px 13px rgba(158, 173, 196, 0.54), inset 1px 1px 1.5px rgba(255, 255, 255, 0.94)';
  const shadowFloating =
    '-10px -10px 24px rgba(255, 255, 255, 0.96), 12px 12px 28px rgba(160, 175, 198, 0.62), inset 1.5px 1.5px 2px rgba(255, 255, 255, 0.95)';
  const softPlasticLightShell =
    'radial-gradient(circle at 14% 12%, rgba(255, 255, 255, 0.72) 0%, transparent 52%), linear-gradient(145deg, #F5F7FB 0%, #EDF1F7 54%, #E4E9F2 100%)';

  const hierarchy = buildSurfaceHierarchy({
    pageBg: '#ECF0F6',
    headerBg: softPlasticLightShell,
    mainBg: softPlasticLightShell,
    sectionBg: 'linear-gradient(145deg, #F7F9FC 0%, #EEF2F8 55%, #E6ECF4 100%)',
    subcardBg: 'linear-gradient(145deg, #F9FAFD 0%, #EFF3F9 100%)',
    miniBg: 'linear-gradient(145deg, #E8EDF5 0%, #F3F6FB 100%)',
    navBg: 'linear-gradient(145deg, #F7F9FC 0%, #E9EEF6 100%)',
    buttonBg: 'linear-gradient(145deg, #F8FAFD 0%, #EAEFF7 100%)',
    inputBg: 'linear-gradient(145deg, #E4E9F2 0%, #F1F5FA 100%)',
    modalBg: 'linear-gradient(145deg, #F6F8FC 0%, #EBF0F7 100%)',
    popupBg: 'linear-gradient(145deg, #F6F8FC 0%, #EBF0F7 100%)',
    tooltipBg: '#F4F7FB',
    tint: 'rgba(59, 130, 246, 0.04)',
    borderShell: 'rgba(255, 255, 255, 0.88)',
    borderSection: 'rgba(255, 255, 255, 0.86)',
    borderSubcard: 'rgba(255, 255, 255, 0.82)',
    borderInput: 'rgba(255, 255, 255, 0.76)',
    borderFloating: 'rgba(255, 255, 255, 0.92)',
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
    highlightShell: 'inset 1.5px 1.5px 2.5px rgba(255, 255, 255, 0.94)',
    highlightCard: 'inset 1px 1px 2px rgba(255, 255, 255, 0.92)',
    highlightSubcard: 'inset 1px 1px 1.5px rgba(255, 255, 255, 0.88)',
    baseTexOpacity: 0.05,
  });

  hierarchy.input.shadow =
    'inset 3px 3px 6px rgba(174, 187, 206, 0.58), inset -3px -3px 6px rgba(255, 255, 255, 0.94)';

  return {
    baseColor: '#ECF0F6',
    tintColor: 'rgba(59, 130, 246, 0.05)',
    overlayColor: 'linear-gradient(145deg, rgba(255, 255, 255, 0.65) 0%, rgba(228, 233, 242, 0.20) 100%)',
    borderColor: 'rgba(255, 255, 255, 0.88)',
    edgeDetailColor: 'rgba(174, 187, 206, 0.45)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'soft-pillow',
    previewSwatches: ['#F4F7FB', '#4F7DF3', '#E864C6'],
    previewBackground: softPlasticLightShell,
    previewBorder: 'rgba(255, 255, 255, 0.92)',
    surfaces: hierarchy,
    lighting: {
      ambientGradient: 'radial-gradient(circle at 16% 12%, rgba(255, 255, 255, 0.82) 0%, transparent 58%)',
      rimHighlight: 'rgba(255, 255, 255, 0.96)',
      innerDepth: 'inset -2px -2px 5px rgba(174, 187, 206, 0.38)',
      glossLevel: 'matte',
    },
    reflection: {
      sheenGradient: 'linear-gradient(135deg, rgba(255, 255, 255, 0.62) 0%, transparent 50%)',
      insetReflection: 'inset 1.5px 1.5px 2.5px rgba(255, 255, 255, 0.94)',
      sheenOpacity: 0.28,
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
        'radial-gradient(rgba(148, 163, 184, 0.045) 0.8px, transparent 0.8px), radial-gradient(rgba(255, 255, 255, 0.45) 0.8px, transparent 0.8px)',
      imageAssetKey: 'soft-touch-light',
      size: '16px 16px',
      position: '0 0, 8px 8px',
      repeat: 'repeat',
      blendMode: 'soft-light',
      opacity: 0.05,
    },
    interaction: {
      hoverBorderColor: 'rgba(79, 125, 243, 0.48)',
      hoverSurfaceOverlay: 'rgba(255, 255, 255, 0.45)',
      activeInsetShadow:
        'inset 3px 3px 7px rgba(174, 187, 206, 0.62), inset -3px -3px 7px rgba(255, 255, 255, 0.95)',
      hoverSheenOpacity: 0.36,
    },
  };
}

function createSoftPlasticDark(): MaterialAppearancePreset {
  const shadowShell =
    '-7px -7px 16px rgba(48, 57, 74, 0.68), 8px 8px 20px rgba(11, 14, 21, 0.82), inset 1px 1px 2px rgba(255, 255, 255, 0.08), inset -1px -1px 2px rgba(9, 12, 18, 0.55)';
  const shadowCard =
    '-5px -5px 13px rgba(48, 57, 74, 0.62), 6px 6px 15px rgba(11, 14, 21, 0.76), inset 1px 1px 1.5px rgba(255, 255, 255, 0.07)';
  const shadowCardHover =
    '-6px -6px 16px rgba(56, 66, 86, 0.72), 8px 8px 18px rgba(9, 12, 18, 0.86), 0 6px 18px rgba(79, 125, 243, 0.24), inset 1px 1px 2px rgba(255, 255, 255, 0.11)';
  const shadowSubcard =
    '-3px -3px 8px rgba(48, 57, 74, 0.56), 4px 4px 10px rgba(11, 14, 21, 0.72), inset 1px 1px 1px rgba(255, 255, 255, 0.06)';
  const shadowSubcardHover =
    '-4px -4px 10px rgba(56, 66, 86, 0.64), 5px 5px 12px rgba(9, 12, 18, 0.80), inset 1px 1px 1.5px rgba(255, 255, 255, 0.09)';
  const shadowFloating =
    '-9px -9px 22px rgba(48, 57, 74, 0.70), 12px 12px 28px rgba(8, 10, 16, 0.90), inset 1px 1px 2px rgba(255, 255, 255, 0.10)';
  const softPlasticDarkShell =
    'radial-gradient(circle at 14% 12%, rgba(79, 125, 243, 0.08) 0%, transparent 50%), linear-gradient(145deg, #272E3D 0%, #212734 54%, #1B202C 100%)';

  const hierarchy = buildSurfaceHierarchy({
    pageBg: '#1E2430',
    headerBg: softPlasticDarkShell,
    mainBg: softPlasticDarkShell,
    sectionBg: 'linear-gradient(145deg, #293040 0%, #222836 55%, #1C222E 100%)',
    subcardBg: 'linear-gradient(145deg, #2D3546 0%, #232A38 100%)',
    miniBg: 'linear-gradient(145deg, #1E2430 0%, #262D3C 100%)',
    navBg: 'linear-gradient(145deg, #282F3E 0%, #1F2532 100%)',
    buttonBg: 'linear-gradient(145deg, #2B3343 0%, #212735 100%)',
    inputBg: 'linear-gradient(145deg, #191E28 0%, #212734 100%)',
    modalBg: 'linear-gradient(145deg, #282F3E 0%, #1E2430 100%)',
    popupBg: 'linear-gradient(145deg, #282F3E 0%, #1E2430 100%)',
    tooltipBg: '#1C222E',
    tint: 'rgba(79, 125, 243, 0.06)',
    borderShell: 'rgba(255, 255, 255, 0.08)',
    borderSection: 'rgba(255, 255, 255, 0.07)',
    borderSubcard: 'rgba(255, 255, 255, 0.06)',
    borderInput: 'rgba(255, 255, 255, 0.08)',
    borderFloating: 'rgba(255, 255, 255, 0.10)',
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
    highlightShell: 'inset 1px 1px 2px rgba(255, 255, 255, 0.08)',
    highlightCard: 'inset 1px 1px 1.5px rgba(255, 255, 255, 0.07)',
    highlightSubcard: 'inset 1px 1px 1px rgba(255, 255, 255, 0.06)',
    baseTexOpacity: 0.06,
  });

  hierarchy.input.shadow =
    'inset 3px 3px 6px rgba(10, 13, 20, 0.78), inset -2px -2px 5px rgba(52, 62, 80, 0.52)';

  return {
    baseColor: '#1E2430',
    tintColor: 'rgba(79, 125, 243, 0.07)',
    overlayColor: 'linear-gradient(145deg, rgba(255, 255, 255, 0.05) 0%, transparent 56%)',
    borderColor: 'rgba(255, 255, 255, 0.08)',
    edgeDetailColor: 'rgba(148, 163, 184, 0.18)',
    supportsBlur: false,
    defaultBlur: '0px',
    defaultSaturation: '100%',
    surfaceOpacity: 1,
    embossStyle: 'soft-pillow',
    previewSwatches: ['#272E3D', '#4F7DF3', '#2DD4BF'],
    previewBackground: softPlasticDarkShell,
    previewBorder: 'rgba(255, 255, 255, 0.10)',
    surfaces: hierarchy,
    lighting: {
      ambientGradient: 'radial-gradient(circle at 18% 12%, rgba(79, 125, 243, 0.12) 0%, transparent 56%)',
      rimHighlight: 'rgba(255, 255, 255, 0.09)',
      innerDepth: 'inset -2px -2px 5px rgba(9, 12, 18, 0.62)',
      glossLevel: 'matte',
    },
    reflection: {
      sheenGradient: 'linear-gradient(135deg, rgba(255, 255, 255, 0.07) 0%, transparent 50%)',
      insetReflection: 'inset 1px 1px 2px rgba(255, 255, 255, 0.08)',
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
        'radial-gradient(rgba(255, 255, 255, 0.035) 0.8px, transparent 0.8px), radial-gradient(rgba(0, 0, 0, 0.22) 0.8px, transparent 0.8px)',
      imageAssetKey: 'soft-touch-dark',
      size: '16px 16px',
      position: '0 0, 8px 8px',
      repeat: 'repeat',
      blendMode: 'overlay',
      opacity: 0.06,
    },
    interaction: {
      hoverBorderColor: 'rgba(96, 165, 250, 0.44)',
      hoverSurfaceOverlay: 'rgba(255, 255, 255, 0.05)',
      activeInsetShadow:
        'inset 3px 3px 7px rgba(10, 13, 20, 0.82), inset -2px -2px 6px rgba(52, 62, 80, 0.56)',
      hoverSheenOpacity: 0.32,
    },
  };
}

function createMirrorLight(): MaterialAppearancePreset {
  const shadowShell =
    '0 14px 36px -8px rgba(15, 23, 42, 0.14), 0 3px 10px -2px rgba(71, 85, 105, 0.12), inset 0 1.5px 0 rgba(255, 255, 255, 0.98), inset 0 -1.5px 0 rgba(148, 163, 184, 0.36)';
  const shadowCard =
    '0 10px 26px -6px rgba(15, 23, 42, 0.11), 0 2px 6px rgba(100, 116, 139, 0.10), inset 0 1.5px 0 rgba(255, 255, 255, 0.98), inset 0 -1px 0 rgba(148, 163, 184, 0.30)';
  const shadowCardHover =
    '0 14px 32px -6px rgba(15, 23, 42, 0.15), 0 4px 12px rgba(100, 116, 139, 0.14), inset 0 1.5px 0 rgba(255, 255, 255, 1)';
  const shadowSubcard =
    '0 5px 14px -4px rgba(15, 23, 42, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.96), inset 0 -1px 0 rgba(148, 163, 184, 0.24)';
  const shadowSubcardHover =
    '0 8px 18px -4px rgba(15, 23, 42, 0.12), inset 0 1px 0 rgba(255, 255, 255, 1)';
  const shadowFloating =
    '0 24px 54px -10px rgba(15, 23, 42, 0.22), 0 6px 18px -4px rgba(71, 85, 105, 0.14), inset 0 1.5px 0 rgba(255, 255, 255, 0.98)';
  const mirrorLightShell =
    'linear-gradient(135deg, rgba(255, 255, 255, 0.88) 0%, rgba(235, 242, 250, 0.72) 28%, rgba(255, 255, 255, 0.92) 52%, rgba(218, 228, 240, 0.74) 76%, rgba(248, 251, 255, 0.88) 100%)';

  return {
    baseColor: '#EEF3F9',
    tintColor: 'rgba(148, 163, 184, 0.10)',
    overlayColor:
      'linear-gradient(128deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.12) 48%, rgba(226, 232, 240, 0.35) 100%)',
    borderColor: 'rgba(255, 255, 255, 0.95)',
    edgeDetailColor: 'rgba(148, 163, 184, 0.55)',
    supportsBlur: true,
    defaultBlur: '22px',
    defaultSaturation: '175%',
    surfaceOpacity: 0.84,
    embossStyle: 'mirror-bevel',
    previewSwatches: ['#FFFFFF', '#CBD5E1', '#334155'],
    previewBackground: mirrorLightShell,
    previewBorder: 'rgba(255, 255, 255, 0.96)',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#E9EFF6',
      headerBg: mirrorLightShell,
      mainBg: mirrorLightShell,
      sectionBg:
        'linear-gradient(135deg, rgba(255, 255, 255, 0.90) 0%, rgba(232, 239, 248, 0.74) 48%, rgba(255, 255, 255, 0.86) 100%)',
      subcardBg:
        'linear-gradient(138deg, rgba(255, 255, 255, 0.86) 0%, rgba(236, 242, 250, 0.72) 100%)',
      miniBg:
        'linear-gradient(135deg, rgba(248, 250, 252, 0.92) 0%, rgba(226, 232, 240, 0.78) 100%)',
      navBg:
        'linear-gradient(135deg, rgba(255, 255, 255, 0.92) 0%, rgba(226, 234, 244, 0.80) 100%)',
      buttonBg:
        'linear-gradient(135deg, rgba(255, 255, 255, 0.94) 0%, rgba(226, 232, 240, 0.82) 100%)',
      inputBg: 'rgba(248, 250, 252, 0.86)',
      modalBg:
        'linear-gradient(135deg, rgba(255, 255, 255, 0.94) 0%, rgba(236, 242, 249, 0.88) 100%)',
      popupBg:
        'linear-gradient(135deg, rgba(255, 255, 255, 0.94) 0%, rgba(236, 242, 249, 0.88) 100%)',
      tooltipBg: 'rgba(255, 255, 255, 0.96)',
      tint: 'rgba(148, 163, 184, 0.08)',
      borderShell: 'rgba(255, 255, 255, 0.95)',
      borderSection: 'rgba(255, 255, 255, 0.92)',
      borderSubcard: 'rgba(203, 213, 225, 0.78)',
      borderInput: 'rgba(148, 163, 184, 0.45)',
      borderFloating: 'rgba(255, 255, 255, 0.96)',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '22px',
      blurCard: '18px',
      blurSubcard: '12px',
      blurFloating: '24px',
      saturation: '175%',
      highlightShell: 'inset 0 1.5px 0 rgba(255, 255, 255, 0.98)',
      highlightCard: 'inset 0 1.5px 0 rgba(255, 255, 255, 0.96)',
      highlightSubcard: 'inset 0 1px 0 rgba(255, 255, 255, 0.92)',
      baseTexOpacity: 0.03,
    }),
    lighting: {
      ambientGradient:
        'linear-gradient(125deg, rgba(255, 255, 255, 0.82) 0%, rgba(255, 255, 255, 0.08) 45%, rgba(203, 213, 225, 0.28) 100%)',
      rimHighlight: 'rgba(255, 255, 255, 0.98)',
      innerDepth: 'inset 0 -1.5px 0 rgba(148, 163, 184, 0.34)',
      glossLevel: 'mirror',
    },
    reflection: {
      sheenGradient:
        'linear-gradient(132deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.08) 38%, rgba(255, 255, 255, 0.45) 68%, transparent 100%)',
      insetReflection: 'inset 0 1.5px 0 rgba(255, 255, 255, 0.98)',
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
        'linear-gradient(135deg, rgba(255, 255, 255, 0.32) 0%, transparent 42%, rgba(226, 232, 240, 0.24) 72%, transparent 100%)',
      imageAssetKey: 'mirror-light',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'screen',
      opacity: 0.04,
    },
    interaction: {
      hoverBorderColor: 'rgba(100, 116, 139, 0.55)',
      hoverSurfaceOverlay: 'rgba(255, 255, 255, 0.52)',
      activeInsetShadow: 'inset 0 2px 5px rgba(15, 23, 42, 0.12)',
      hoverSheenOpacity: 0.68,
    },
  };
}

function createMirrorDark(): MaterialAppearancePreset {
  const shadowShell =
    '0 18px 44px -10px rgba(2, 6, 23, 0.74), 0 4px 14px -2px rgba(15, 23, 42, 0.55), inset 0 1.5px 0 rgba(248, 250, 252, 0.34), inset 0 -1px 0 rgba(148, 163, 184, 0.16)';
  const shadowCard =
    '0 14px 32px -8px rgba(2, 6, 23, 0.64), inset 0 1px 0 rgba(248, 250, 252, 0.26), inset 0 -1px 0 rgba(148, 163, 184, 0.12)';
  const shadowCardHover =
    '0 18px 40px -8px rgba(2, 6, 23, 0.76), inset 0 1px 0 rgba(248, 250, 252, 0.36)';
  const shadowSubcard =
    '0 8px 20px -5px rgba(2, 6, 23, 0.52), inset 0 1px 0 rgba(248, 250, 252, 0.22)';
  const shadowSubcardHover =
    '0 12px 26px -5px rgba(2, 6, 23, 0.62), inset 0 1px 0 rgba(248, 250, 252, 0.30)';
  const shadowFloating =
    '0 28px 60px -12px rgba(2, 6, 23, 0.85), inset 0 1.5px 0 rgba(248, 250, 252, 0.32)';
  const mirrorDarkShell =
    'linear-gradient(135deg, rgba(51, 65, 85, 0.74) 0%, rgba(20, 28, 44, 0.84) 30%, rgba(71, 85, 105, 0.62) 52%, rgba(15, 23, 42, 0.88) 76%, rgba(30, 41, 59, 0.82) 100%)';

  return {
    baseColor: '#0B1120',
    tintColor: 'rgba(203, 213, 225, 0.08)',
    overlayColor:
      'linear-gradient(128deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.02) 48%, rgba(148, 163, 184, 0.10) 100%)',
    borderColor: 'rgba(226, 232, 240, 0.30)',
    edgeDetailColor: 'rgba(226, 232, 240, 0.38)',
    supportsBlur: true,
    defaultBlur: '22px',
    defaultSaturation: '175%',
    surfaceOpacity: 0.82,
    embossStyle: 'mirror-bevel',
    previewSwatches: ['#0F172A', '#64748B', '#E2E8F0'],
    previewBackground: mirrorDarkShell,
    previewBorder: 'rgba(226, 232, 240, 0.34)',
    surfaces: buildSurfaceHierarchy({
      pageBg: '#070B14',
      headerBg: mirrorDarkShell,
      mainBg: mirrorDarkShell,
      sectionBg:
        'linear-gradient(135deg, rgba(51, 65, 85, 0.68) 0%, rgba(18, 26, 42, 0.84) 50%, rgba(45, 58, 78, 0.72) 100%)',
      subcardBg:
        'linear-gradient(138deg, rgba(56, 70, 92, 0.64) 0%, rgba(20, 29, 46, 0.82) 100%)',
      miniBg:
        'linear-gradient(135deg, rgba(45, 58, 78, 0.74) 0%, rgba(15, 23, 42, 0.86) 100%)',
      navBg:
        'linear-gradient(135deg, rgba(51, 65, 85, 0.76) 0%, rgba(18, 26, 42, 0.86) 100%)',
      buttonBg:
        'linear-gradient(135deg, rgba(56, 70, 92, 0.80) 0%, rgba(22, 31, 49, 0.88) 100%)',
      inputBg: 'rgba(11, 17, 32, 0.86)',
      modalBg:
        'linear-gradient(135deg, rgba(40, 52, 72, 0.90) 0%, rgba(13, 19, 34, 0.94) 100%)',
      popupBg:
        'linear-gradient(135deg, rgba(40, 52, 72, 0.90) 0%, rgba(13, 19, 34, 0.94) 100%)',
      tooltipBg: 'rgba(15, 23, 42, 0.96)',
      tint: 'rgba(203, 213, 225, 0.08)',
      borderShell: 'rgba(226, 232, 240, 0.30)',
      borderSection: 'rgba(226, 232, 240, 0.24)',
      borderSubcard: 'rgba(203, 213, 225, 0.20)',
      borderInput: 'rgba(148, 163, 184, 0.32)',
      borderFloating: 'rgba(226, 232, 240, 0.34)',
      shadowShell,
      shadowCard,
      shadowCardHover,
      shadowSubcard,
      shadowSubcardHover,
      shadowFloating,
      blurShell: '22px',
      blurCard: '18px',
      blurSubcard: '12px',
      blurFloating: '24px',
      saturation: '175%',
      highlightShell: 'inset 0 1.5px 0 rgba(248, 250, 252, 0.32)',
      highlightCard: 'inset 0 1px 0 rgba(248, 250, 252, 0.26)',
      highlightSubcard: 'inset 0 1px 0 rgba(248, 250, 252, 0.20)',
      baseTexOpacity: 0.04,
    }),
    lighting: {
      ambientGradient:
        'linear-gradient(125deg, rgba(248, 250, 252, 0.16) 0%, rgba(255, 255, 255, 0.02) 45%, rgba(148, 163, 184, 0.10) 100%)',
      rimHighlight: 'rgba(248, 250, 252, 0.34)',
      innerDepth: 'inset 0 -1.5px 0 rgba(2, 6, 23, 0.55)',
      glossLevel: 'mirror',
    },
    reflection: {
      sheenGradient:
        'linear-gradient(132deg, rgba(248, 250, 252, 0.22) 0%, rgba(255, 255, 255, 0.02) 40%, rgba(203, 213, 225, 0.14) 70%, transparent 100%)',
      insetReflection: 'inset 0 1.5px 0 rgba(248, 250, 252, 0.30)',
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
      cssPattern:
        'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, transparent 45%, rgba(148, 163, 184, 0.07) 75%, transparent 100%)',
      imageAssetKey: 'mirror-dark',
      size: 'cover',
      position: 'center',
      repeat: 'no-repeat',
      blendMode: 'screen',
      opacity: 0.04,
    },
    interaction: {
      hoverBorderColor: 'rgba(248, 250, 252, 0.45)',
      hoverSurfaceOverlay: 'rgba(255, 255, 255, 0.08)',
      activeInsetShadow: 'inset 0 2px 6px rgba(2, 6, 23, 0.65)',
      hoverSheenOpacity: 0.54,
    },
  };
}

const BUILT_IN_MATERIAL_PRESETS: Record<BuiltInMaterialId, MaterialPreset> = {
  'dong-son-bronze': {
    id: 'dong-son-bronze',
    nameVi: 'Trống Đồng Lạc Việt',
    nameEn: 'Lac Viet Bronze',
    shortLabelVi: 'Trống Lạc Việt',
    shortLabelEn: 'Lac Viet',
    descriptionVi:
      'Chất liệu đồng đúc cổ Lạc Việt chạm khắc hoa văn mặt trời và chim Lạc tinh xảo, ánh kim đồng vàng cổ kết hợp sắc xanh ngọc gỉ đồng đặc trưng.',
    descriptionEn:
      'Ancient Vietnamese Lac Viet cast bronze surface with sun-star and Lac bird motifs, burnished antique gold sheen, and dedicated bronze-patina palette.',
    category: 'metallic',
    icon: 'sun',
    previewAssetKey: 'dong-son-bronze-light',
    previewAssetKeyDark: 'dong-son-bronze-dark',
    traitsVi: ['Đồng cổ Lạc Việt', 'Hoa văn Lạc Việt', 'Nhóm màu riêng'],
    traitsEn: ['Cast Bronze', 'Lac Viet Motifs', 'Dedicated Palette'],
    isTranslucent: false,
    light: createDongSonBronzeLight(),
    dark: createDongSonBronzeDark(),
  },
  'cowhide-leather': {
    id: 'cowhide-leather',
    nameVi: 'Da Bò Thủ Công',
    nameEn: 'Cowhide Leather',
    shortLabelVi: 'Da Bò',
    shortLabelEn: 'Cowhide',
    descriptionVi:
      'Vân da bò tự nhiên có độ sần nhẹ, đường chỉ khâu viền tinh tế ở mép thẻ cùng nhóm màu nâu cognac & kem cổ điển dành riêng.',
    descriptionEn:
      'Natural pebbled full-grain cowhide texture with refined perimeter stitch accents and dedicated cognac & warm ivory palette.',
    category: 'organic',
    icon: 'briefcase',
    previewAssetKey: 'cowhide-leather',
    previewAssetKeyDark: 'cowhide-leather-dark',
    traitsVi: ['Vân da thật', 'Chỉ khâu viền', 'Nhóm màu riêng'],
    traitsEn: ['Full-Grain', 'Stitched Rim', 'Dedicated Palette'],
    isTranslucent: false,
    light: createCowhideLeatherLight(),
    dark: createCowhideLeatherDark(),
  },
  'mica-fluent': {
    id: 'mica-fluent',
    nameVi: 'Mica Fluent',
    nameEn: 'Mica Fluent',
    shortLabelVi: 'Mica Fluent',
    shortLabelEn: 'Mica Fluent',
    descriptionVi:
      'Bề mặt kính mờ Mica Fluent xuyên thấu hiện đại chuẩn Fluent Design, kết hợp trọn bộ 14 sắc màu hiện đại riêng biệt cho toàn website.',
    descriptionEn:
      'Modern translucent Mica Fluent surface with luminous frosted depth paired with the full 14-color modern website spectrum.',
    category: 'optical',
    icon: 'sparkles',
    previewAssetKey: 'mica-fluent',
    previewAssetKeyDark: 'mica-fluent-dark',
    traitsVi: ['Kính mờ Mica', '14 màu hiện đại', 'Ánh sáng viền'],
    traitsEn: ['Frosted Mica', '14 Modern Colors', 'Specular Rim'],
    isTranslucent: true,
    light: createMicaFluentLight(),
    dark: createMicaFluentDark(),
  },
  bento: {
    id: 'bento',
    nameVi: 'Bento Sắc Màu',
    nameEn: 'Bento Grid',
    shortLabelVi: 'Bento',
    shortLabelEn: 'Bento',
    descriptionVi:
      'Chất liệu thẻ Bento mô-đun sắc nét lấy cảm hứng từ bảng màu Tím-Chàm, Ngọc Lục Bảo, Hổ Phách & Xám Slate đậm hiện đại với viền gọn và điểm nhấn đa sắc.',
    descriptionEn:
      'Modular crisp Bento card surface inspired by dark Slate-800/700 layers accented with vibrant Indigo-Purple, Emerald, Amber, Pink, and Cobalt washes.',
    category: 'matte',
    icon: 'layout-grid',
    previewAssetKey: 'bento-light',
    previewAssetKeyDark: 'bento-dark',
    traitsVi: ['Slate Bento', 'Sắc tím-ngọc-cam', '14 màu hiện đại'],
    traitsEn: ['Crisp Bento', 'Multi-Accent', '14 Modern Colors'],
    isTranslucent: false,
    light: createBentoLight(),
    dark: createBentoDark(),
  },
  'soft-plastic': {
    id: 'soft-plastic',
    nameVi: 'Nhựa Dẻo Cao Cấp',
    nameEn: 'Soft Matte Plastic',
    shortLabelVi: 'Nhựa Dẻo',
    shortLabelEn: 'Soft Plastic',
    descriptionVi:
      'Chất liệu nhựa mờ cao cấp, bề mặt mềm mịn đàn hồi chuẩn Soft UI với bóng đổ nổi khối êm ái, rãnh lõm thanh trượt tinh tế cùng sắc xanh lam, tím hồng, ngọc lam & xanh bạc hà tươi sáng.',
    descriptionEn:
      'Premium soft-touch matte elastomeric plastic surface with tactile neumorphic extruded pillows, recessed tracks, and vibrant sky-blue, cobalt, magenta-pink, cyan, and mint accents.',
    category: 'matte',
    icon: 'layers',
    previewAssetKey: 'soft-plastic-light',
    previewAssetKeyDark: 'soft-plastic-dark',
    traitsVi: ['Nhựa mờ mềm mịn', 'Nổi khối êm ái', 'Sắc màu Soft UI'],
    traitsEn: ['Soft-Touch Matte', 'Tactile Pillow', 'Vibrant Soft UI'],
    isTranslucent: false,
    light: createSoftPlasticLight(),
    dark: createSoftPlasticDark(),
  },
  mirror: {
    id: 'mirror',
    nameVi: 'Gương Phản Chiếu',
    nameEn: 'Reflective Mirror',
    shortLabelVi: 'Gương',
    shortLabelEn: 'Mirror',
    descriptionVi:
      'Chất liệu mặt gương thủy tinh tráng bạc phản chiếu cao cấp với đường cắt vát kim cương sắc sảo, ánh phản quang chéo sang trọng cùng bộ 14 sắc màu hiện đại tương phản rõ nét.',
    descriptionEn:
      'High-gloss silvered optical mirror surface with diamond-cut bevel highlights, diagonal specular reflections, and full 14-color modern spectrum contrast.',
    category: 'optical',
    icon: 'gem',
    previewAssetKey: 'mirror-light',
    previewAssetKeyDark: 'mirror-dark',
    traitsVi: ['Gương tráng bạc', 'Phản chiếu vát cạnh', '14 màu hiện đại'],
    traitsEn: ['Silvered Mirror', 'Diamond Bevel', '14 Modern Colors'],
    isTranslucent: true,
    light: createMirrorLight(),
    dark: createMirrorDark(),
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
