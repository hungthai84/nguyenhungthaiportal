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

const BUILT_IN_MATERIAL_PRESETS: Record<BuiltInMaterialId, MaterialPreset> = {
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
    previewAssetKeyDark: 'cowhide-leather-dark',
    traitsVi: ['Vân da thật', 'Chỉ khâu viền', 'Highlight thấp'],
    traitsEn: ['Full-Grain', 'Stitched Rim', 'Tactile Depth'],
    isTranslucent: false,
    light: createCowhideLeatherLight(),
    dark: createCowhideLeatherDark(),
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
