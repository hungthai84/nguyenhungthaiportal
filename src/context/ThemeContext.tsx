import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef, ReactNode } from 'react';
import { triggerThemeCrossFade } from '../utils/themeTransition';
import {
  WALLPAPER_PRESETS_LIST,
  WallpaperPreset,
  parseCssStringToStyle,
  getCleanImageUrl,
  isCodePenWallpaper,
  getThemeBackgroundForMode,
} from '../data/wallpapers';
import { toOptimizedWebPUrl } from '../utils/imageWebp';
import {
  isNeumorphismCardStyle,
  COLOR_SCHEME_MODE_SYNC_EVENT,
  DEFAULT_CARD_STYLE,
  DEFAULT_CORNER_RADIUS,
  DEFAULT_CARD_EFFECT,
  GLOBAL_CORNER_RADIUS_SYNC_EVENT,
  THEME_CORNER_RADIUS_SYNC_EVENT,
  WAVE_MOTION_SYNC_EVENT,
  CUSTOM_SURFACE_COLOR_STORAGE_KEY,
  CUSTOM_SURFACE_COLOR_SYNC_EVENT,
  CUSTOM_PRIMARY_COLOR_STORAGE_KEY,
  CUSTOM_PRIMARY_COLOR_SYNC_EVENT,
  CARD_EFFECT_SYNC_EVENT,
  GLASS_CUSTOMIZATION_SYNC_EVENT,
  AUTO_TIME_THEME_SYNC_EVENT,
  THEME_CARD_SPECS,
  THEME_DEFAULT_GLASS_SETTINGS,
  THEME_DEFAULT_WALLPAPER_ID,
  WALLPAPER_SYNC_EVENT,
  CARD_STYLE_SYNC_EVENT,
  getHydratedThemeBackground,
  getThemeNativeSurfaceDepth,
  LOCKED_SHELL_CORNER_POLICY,
  type LockedShellCornerPolicy,
  type LockedShellCornerRadiusCss,
  getLockedShellCornerRadiusCss,
  getThemeLockedShellCornerPolicy,
} from '../config/ui/themeDefaults';
import {
  CardEffectMode,
  CardStyleMode,
  ColorSchemeMode,
  GlassCustomization,
  SurfaceDepthMode,
  WaveMotionMode,
} from '../config/ui/theme.types';
import {
  CARD_STYLES_MAP,
  getCardStyleProperties,
  getLightDarkCounterpart,
  normalizeCardStyle,
} from '../config/ui/cardStyles';
import {
  type GlassCustomizationMap,
  type ThemeCornerRadiusMap,
  clampCornerRadius,
  clampGlassSettings,
  cleanupObsoleteThemeKeys,
  clearLegacyResetKeysForActiveTheme,
  getSystemPrefersDark,
  getThemeCustomizationForId,
  patchThemeCustomizationForId,
  persistActiveThemeSelection,
  persistActiveWallpaper,
  persistAutoTimeTheme,
  persistCardEffect,
  persistCornerRadiusMap,
  persistCustomPrimaryColor,
  persistCustomSurfaceColor,
  persistGlassCustomizationsMap,
  persistVisualThemeMode,
  persistWaveMotion,
  readInitialCardStyle,
  readInitialColorSchemeMode,
  readStoredAutoTimeTheme,
  readStoredCardEffect,
  readStoredCustomColor,
  readStoredGlassCustomizations,
  readStoredThemeCornerRadii,
  readStoredWaveMotion,
  resetAllThemeCustomizationsInStorage,
  resetThemeCustomizationForId,
  sanitizeCardEffect,
  sanitizeWaveMotion,
} from '../config/ui/themePersistence';
import {
  applyCardEffectAttributes,
  applyColorSchemeModeAttribute,
  applyCustomPrimaryColorVariables,
  applyCustomSurfaceColorVariables,
  applyGlassCssVariables,
  applyGlobalCornerRadiusCssVariables,
  applyThemeByIdToDom,
  applyWallpaperToDom,
  applyWaveMotionAttribute,
  parseHexRgb,
  resetLegacyFontScaleOnDom,
  type WallpaperDomPayload,
} from '../config/ui/themeRuntime';
import { SoundEngine } from '../components/ui/SoundEngine';
import type {
  MaterialAppearance,
  MaterialId,
  ResolvedMaterialResult,
} from '../config/ui/material.types';
import {
  DEFAULT_MATERIAL_ID,
  FIXED_DESIGN_SYSTEM_DARK_STYLE,
  FIXED_DESIGN_SYSTEM_LIGHT_STYLE,
  MATERIAL_SYNC_EVENT,
  getMaterialNativeAppearance,
} from '../config/ui/materialTokens';
import {
  mapLegacyThemeToMaterialId,
  resolveMaterial,
} from '../config/ui/materialResolver';
import {
  applyMaterialToDom,
  migrateMaterialFromLegacyStorage,
  persistMaterialId,
  triggerMaterialTransition,
} from '../config/ui/materialRuntime';
import { isValidMaterialId } from '../config/ui/materialValidation';
import { getMaterialMediaUrl } from '../config/ui/materialMediaAssets';
import {
  clearBentoRandomColors,
  startBentoRandomColorObserver,
  stopBentoRandomColorObserver,
  syncBentoRandomColors,
} from '../config/ui/bentoRandomColorEngine';

function getDefaultWallpaperForTheme(mode: CardStyleMode): WallpaperPreset {
  const targetId = THEME_DEFAULT_WALLPAPER_ID[mode];
  return WALLPAPER_PRESETS_LIST.find((w) => w.id === targetId) || WALLPAPER_PRESETS_LIST[0];
}

const MATERIAL_THEME_STYLE_PAIR: Record<
  string,
  { light: CardStyleMode; dark: CardStyleMode }
> = {
  'dong-son-bronze': { light: 'light-dong-son-bronze', dark: 'dong-son-bronze' },
  'cowhide-leather': { light: 'light-cowhide-leather', dark: 'cowhide-leather' },
  'mica-fluent': { light: 'mica-fluent', dark: 'dark-mica-fluent' },
  bento: { light: 'mica-fluent', dark: 'dark-mica-fluent' },
  'soft-plastic': { light: 'mica-fluent', dark: 'dark-mica-fluent' },
};

function getThemeStyleForMaterial(matId: MaterialId, wantDark: boolean): CardStyleMode {
  const pair = MATERIAL_THEME_STYLE_PAIR[matId];
  if (pair) return wantDark ? pair.dark : pair.light;
  return resolveFixedDesignSystemStyle(wantDark);
}

function getDefaultWallpaperForMaterial(matId: MaterialId, wantDark: boolean): WallpaperPreset {
  return getDefaultWallpaperForTheme(getThemeStyleForMaterial(matId, wantDark));
}

function resolveStoredWallpaperForTheme(
  mode: CardStyleMode,
  rawWallpaper: unknown
): WallpaperPreset {
  if (rawWallpaper && typeof rawWallpaper === 'object') {
    const parsed = rawWallpaper as WallpaperPreset;
    if (parsed.id && !isCodePenWallpaper(parsed)) {
      if (parsed.id === 'none') return parsed;
      if (
        parsed.id.startsWith('theme-bg-') &&
        parsed.id !== THEME_DEFAULT_WALLPAPER_ID[mode]
      ) {
        return getDefaultWallpaperForTheme(mode);
      }
      const presetMatch = WALLPAPER_PRESETS_LIST.find((w) => w.id === parsed.id);
      const merged = presetMatch
        ? presetMatch.id.startsWith('theme-bg-') && !presetMatch.isCustom
          ? { ...parsed, ...presetMatch }
          : { ...presetMatch, ...parsed }
        : parsed;
      if (
        merged.value ||
        merged.bg ||
        (merged.previewStyle && Object.keys(merged.previewStyle).length > 0)
      ) {
        return merged;
      }
    }
  }
  return getDefaultWallpaperForTheme(mode);
}

function resolveCardStyleDark(style: CardStyleMode): boolean {
  return Boolean(CARD_STYLES_MAP[style]?.isDark);
}

function resolveFixedDesignSystemStyle(isDarkAppearance: boolean): CardStyleMode {
  return isDarkAppearance ? FIXED_DESIGN_SYSTEM_DARK_STYLE : FIXED_DESIGN_SYSTEM_LIGHT_STYLE;
}

export interface ThemeContextType {
  isDark: boolean;
  colorSchemeMode: ColorSchemeMode;
  setColorSchemeMode: (mode: ColorSchemeMode) => void;
  currentWallpaper: string;
  activeWallpaper: WallpaperPreset;
  setWallpaper: (wpOrBg: WallpaperPreset | string) => void;
  cardStyle: CardStyleMode;
  setCardStyle: (mode: CardStyleMode) => void;
  toggleLightDark: (targetDark?: boolean) => void;
  getCardStyleProps: (mode?: CardStyleMode) => React.CSSProperties;
  /** Universal Material System (UMS) — 100% independent of Theme/Appearance */
  materialId: MaterialId;
  materialAppearance: MaterialAppearance;
  activeMaterial: ResolvedMaterialResult;
  setMaterial: (id: MaterialId) => void;
  resetMaterial: () => void;
  glassSettings: GlassCustomization;
  getGlassSettingsForMode: (mode: CardStyleMode) => GlassCustomization;
  isGlassCustomized: (mode?: CardStyleMode) => boolean;
  updateGlassSettings: (patch: Partial<GlassCustomization>, targetMode?: CardStyleMode) => void;
  resetGlassSettings: (targetMode?: CardStyleMode) => void;
  surfaceDepth: SurfaceDepthMode;
  autoTimeTheme: boolean;
  setAutoTimeTheme: (enabled: boolean) => void;
  toggleAutoTimeTheme: () => void;
  cornerRadius: number;
  getCornerRadiusForMode: (mode: CardStyleMode) => number;
  shellCornerPolicy: LockedShellCornerPolicy;
  getShellCornerRadiiForMode: (mode?: CardStyleMode) => LockedShellCornerRadiusCss;
  isCornerRadiusCustomized: (mode?: CardStyleMode) => boolean;
  setCornerRadius: (radius: number, targetMode?: CardStyleMode) => void;
  resetCornerRadius: (targetMode?: CardStyleMode) => void;
  waveMotion: WaveMotionMode;
  setWaveMotion: (mode: WaveMotionMode) => void;
  customSurfaceColor: string;
  setCustomSurfaceColor: (color: string) => void;
  customPrimaryColor: string;
  setCustomPrimaryColor: (color: string) => void;
  cardEffect: CardEffectMode;
  setCardEffect: (effect: CardEffectMode) => void;
  resetInterfaceCustomColors: () => void;
  resetThemeCustomization: (targetMode?: CardStyleMode) => void;
  resetAllThemeCustomizations: (confirmed: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const initialBootRef = useRef<{
    schemeMode: ColorSchemeMode;
    rawCardStyle: CardStyleMode;
    cardStyle: CardStyleMode;
    materialId: MaterialId;
  } | null>(null);
  if (!initialBootRef.current) {
    const rawSchemeMode = readInitialColorSchemeMode();
    const rawCardStyle = readInitialCardStyle(rawSchemeMode);
    const migrated = migrateMaterialFromLegacyStorage();
    const nativeAppearance = getMaterialNativeAppearance(migrated.materialId);
    const initialDark = nativeAppearance === 'dark';
    const schemeMode: ColorSchemeMode = initialDark ? 'dark' : 'light';
    const canonicalStyle = getThemeStyleForMaterial(migrated.materialId, initialDark);
    initialBootRef.current = {
      schemeMode,
      rawCardStyle,
      cardStyle: canonicalStyle,
      materialId: migrated.materialId,
    };
  }

  const [colorSchemeMode, setColorSchemeModeState] = useState<ColorSchemeMode>(
    initialBootRef.current.schemeMode
  );

  const [cardStyle, setCardStyleState] = useState<CardStyleMode>(
    initialBootRef.current.cardStyle
  );

  const [materialId, setMaterialIdState] = useState<MaterialId>(
    initialBootRef.current.materialId
  );

  const [activeWallpaper, setActiveWallpaper] = useState<WallpaperPreset>(() => {
    const initialStyle = initialBootRef.current!.cardStyle;
    const rawStyle = initialBootRef.current!.rawCardStyle;
    const initialMaterial = initialBootRef.current!.materialId;
    const initialDark = resolveCardStyleDark(initialStyle);
    const perCanonical = getThemeCustomizationForId(initialStyle);
    if (
      perCanonical.wallpaper &&
      typeof perCanonical.wallpaper === 'object' &&
      !String((perCanonical.wallpaper as WallpaperPreset).id || '').startsWith('theme-bg-')
    ) {
      return resolveStoredWallpaperForTheme(initialStyle, perCanonical.wallpaper);
    }
    if (rawStyle !== initialStyle) {
      const perLegacy = getThemeCustomizationForId(rawStyle);
      if (
        perLegacy.wallpaper &&
        typeof perLegacy.wallpaper === 'object' &&
        !String((perLegacy.wallpaper as WallpaperPreset).id || '').startsWith('theme-bg-')
      ) {
        return resolveStoredWallpaperForTheme(initialStyle, perLegacy.wallpaper);
      }
    }
    return getDefaultWallpaperForMaterial(initialMaterial, initialDark);
  });

  const [glassCustomizations, setGlassCustomizations] = useState<GlassCustomizationMap>(() =>
    readStoredGlassCustomizations()
  );

  const surfaceDepth: SurfaceDepthMode = getThemeNativeSurfaceDepth(cardStyle);

  const [autoTimeTheme, setAutoTimeThemeState] = useState<boolean>(() =>
    readStoredAutoTimeTheme()
  );

  const [themeCornerRadii, setThemeCornerRadii] = useState<ThemeCornerRadiusMap>(() =>
    readStoredThemeCornerRadii()
  );

  const [waveMotion, setWaveMotionState] = useState<WaveMotionMode>(() =>
    readStoredWaveMotion()
  );

  const [customSurfaceColor, setCustomSurfaceColorState] = useState<string>(() => {
    const canonicalColor = readStoredCustomColor(
      CUSTOM_SURFACE_COLOR_STORAGE_KEY,
      undefined,
      initialBootRef.current!.cardStyle
    );
    if (canonicalColor !== 'default') return canonicalColor;
    if (initialBootRef.current!.rawCardStyle !== initialBootRef.current!.cardStyle) {
      return readStoredCustomColor(
        CUSTOM_SURFACE_COLOR_STORAGE_KEY,
        undefined,
        initialBootRef.current!.rawCardStyle
      );
    }
    return 'default';
  });

  const [customPrimaryColor, setCustomPrimaryColorState] = useState<string>(() => {
    const canonicalColor = readStoredCustomColor(
      CUSTOM_PRIMARY_COLOR_STORAGE_KEY,
      undefined,
      initialBootRef.current!.cardStyle
    );
    if (canonicalColor !== 'default') return canonicalColor;
    if (initialBootRef.current!.rawCardStyle !== initialBootRef.current!.cardStyle) {
      return readStoredCustomColor(
        CUSTOM_PRIMARY_COLOR_STORAGE_KEY,
        undefined,
        initialBootRef.current!.rawCardStyle
      );
    }
    return 'default';
  });

  const [cardEffect, setCardEffectState] = useState<CardEffectMode>(() =>
    readStoredCardEffect(initialBootRef.current!.cardStyle)
  );

  const activeWallpaperRef = useRef<WallpaperPreset>(activeWallpaper);
  useEffect(() => {
    activeWallpaperRef.current = activeWallpaper;
  }, [activeWallpaper]);

  const cardStyleRef = useRef<CardStyleMode>(cardStyle);
  useEffect(() => {
    cardStyleRef.current = cardStyle;
  }, [cardStyle]);

  const materialIdRef = useRef<MaterialId>(materialId);
  useEffect(() => {
    materialIdRef.current = materialId;
  }, [materialId]);

  const customSurfaceColorRef = useRef<string>(customSurfaceColor);
  useEffect(() => {
    customSurfaceColorRef.current = customSurfaceColor;
  }, [customSurfaceColor]);

  const customPrimaryColorRef = useRef<string>(customPrimaryColor);
  useEffect(() => {
    customPrimaryColorRef.current = customPrimaryColor;
  }, [customPrimaryColor]);

  const cardEffectRef = useRef<CardEffectMode>(cardEffect);
  useEffect(() => {
    cardEffectRef.current = cardEffect;
  }, [cardEffect]);

  const isDark = resolveCardStyleDark(cardStyle);
  const materialAppearance: MaterialAppearance = isDark ? 'dark' : 'light';

  const activeMaterial = useMemo<ResolvedMaterialResult>(
    () => resolveMaterial(materialId, materialAppearance),
    [materialId, materialAppearance]
  );

  /**
   * UMS Material switcher with native Light/Dark appearance mapping per material:
   * - 'dong-son-bronze' -> Light ('light-dong-son-bronze')
   * - 'cowhide-leather' -> Dark ('cowhide-leather')
   * - 'mica-fluent'     -> Light ('mica-fluent')
   * - 'bento'           -> Dark ('dark-mica-fluent')
   */
  const setMaterial = useCallback((id: MaterialId) => {
    if (!isValidMaterialId(id)) return;
    const wantDark = getMaterialNativeAppearance(id) === 'dark';
    const nextScheme: ColorSchemeMode = wantDark ? 'dark' : 'light';
    const nextStyle = getThemeStyleForMaterial(id, wantDark);
    if (materialIdRef.current === id && cardStyleRef.current === nextStyle) return;

    triggerThemeCrossFade(560);
    triggerMaterialTransition();
    materialIdRef.current = id;
    setMaterialIdState(id);
    persistMaterialId(id);
    window.dispatchEvent(new CustomEvent(MATERIAL_SYNC_EVENT, { detail: id }));

    const currentWp = activeWallpaperRef.current;
    const isManualCustomWp =
      Boolean(currentWp?.id) &&
      currentWp.id !== 'none' &&
      !currentWp.id.startsWith('theme-bg-') &&
      currentWp.id !== THEME_DEFAULT_WALLPAPER_ID[cardStyleRef.current];

    const nextWp =
      currentWp?.id === 'none' || isManualCustomWp
        ? currentWp
        : getDefaultWallpaperForMaterial(id, wantDark);

    const nextDefaultEffect = THEME_CARD_SPECS[nextStyle]?.defaultCardEffect || DEFAULT_CARD_EFFECT;
    const nextEffect = sanitizeCardEffect(cardEffectRef.current, nextStyle);
    persistActiveThemeSelection({
      themeId: nextStyle,
      colorSchemeMode: nextScheme,
      isDark: wantDark,
      isManualSwitch: false,
      hasCustomWallpaper: isManualCustomWp,
      customSurfaceColor: customSurfaceColorRef.current,
      customPrimaryColor: 'default',
      cardEffect: nextEffect,
      defaultCardEffect: nextDefaultEffect,
      wallpaper: nextWp,
    });
    cardStyleRef.current = nextStyle;
    setCardStyleState(nextStyle);
    setColorSchemeModeState(nextScheme);
    // Reset any previous custom primary override so the material's own dedicated or 14-color palette takes effect cleanly
    if (customPrimaryColorRef.current !== 'default') {
      customPrimaryColorRef.current = 'default';
      setCustomPrimaryColorState('default');
      window.dispatchEvent(new CustomEvent(CUSTOM_PRIMARY_COLOR_SYNC_EVENT, { detail: 'default' }));
    }
    window.dispatchEvent(new CustomEvent(CARD_STYLE_SYNC_EVENT, { detail: nextStyle }));
    window.dispatchEvent(new CustomEvent(COLOR_SCHEME_MODE_SYNC_EVENT, { detail: nextScheme }));

    if (nextWp && nextWp.id !== currentWp?.id) {
      persistActiveWallpaper(nextWp, { isManualCustom: false });
      activeWallpaperRef.current = nextWp;
      setActiveWallpaper(nextWp);
      window.dispatchEvent(new CustomEvent(WALLPAPER_SYNC_EVENT, { detail: nextWp }));
    }
  }, []);

  const resetMaterial = useCallback(() => {
    setMaterial(DEFAULT_MATERIAL_ID);
  }, [setMaterial]);

  const setWaveMotion = useCallback((mode: WaveMotionMode) => {
    const valid = sanitizeWaveMotion(mode);
    setWaveMotionState(valid);
    persistWaveMotion(valid);
    window.dispatchEvent(new CustomEvent(WAVE_MOTION_SYNC_EVENT, { detail: valid }));
  }, []);

  const setCustomSurfaceColor = useCallback((rawColor: string) => {
    const nextVal = rawColor !== 'default' && parseHexRgb(rawColor) ? rawColor.toUpperCase() : 'default';
    setCustomSurfaceColorState(nextVal);
    persistCustomSurfaceColor(cardStyleRef.current, nextVal);
    window.dispatchEvent(new CustomEvent(CUSTOM_SURFACE_COLOR_SYNC_EVENT, { detail: nextVal }));
  }, []);

  const setCustomPrimaryColor = useCallback((rawColor: string) => {
    const nextVal = rawColor !== 'default' && parseHexRgb(rawColor) ? rawColor.toUpperCase() : 'default';
    setCustomPrimaryColorState(nextVal);
    persistCustomPrimaryColor(cardStyleRef.current, nextVal);
    window.dispatchEvent(new CustomEvent(CUSTOM_PRIMARY_COLOR_SYNC_EVENT, { detail: nextVal }));
  }, []);

  const setCardEffect = useCallback((effect: CardEffectMode) => {
    const active = cardStyleRef.current;
    const valid = sanitizeCardEffect(effect, active);
    const defaultEffect = THEME_CARD_SPECS[active]?.defaultCardEffect || 'float';
    setCardEffectState(valid);
    persistCardEffect(active, valid, defaultEffect);
    window.dispatchEvent(new CustomEvent(CARD_EFFECT_SYNC_EVENT, { detail: valid }));
  }, []);

  const resetInterfaceCustomColors = useCallback(() => {
    setCustomSurfaceColor('default');
    setCustomPrimaryColor('default');
    setCardEffect(THEME_CARD_SPECS[cardStyleRef.current]?.defaultCardEffect || 'default');
  }, [setCustomSurfaceColor, setCustomPrimaryColor, setCardEffect]);

  const setCornerRadius = useCallback((rawRadius: number, targetMode?: CardStyleMode) => {
    const mode = targetMode || cardStyleRef.current;
    const clamped = clampCornerRadius(rawRadius);
    patchThemeCustomizationForId(mode, {
      cornerRadius: clamped === DEFAULT_CORNER_RADIUS ? undefined : clamped,
    });
    setThemeCornerRadii((prev) => {
      const nextMap: ThemeCornerRadiusMap = { ...prev };
      if (clamped === DEFAULT_CORNER_RADIUS) {
        delete nextMap[mode];
      } else {
        nextMap[mode] = clamped;
      }
      persistCornerRadiusMap(nextMap);
      window.dispatchEvent(new CustomEvent(THEME_CORNER_RADIUS_SYNC_EVENT, { detail: nextMap }));
      if (mode === cardStyleRef.current) {
        window.dispatchEvent(new CustomEvent(GLOBAL_CORNER_RADIUS_SYNC_EVENT, { detail: clamped }));
      }
      return nextMap;
    });
  }, []);

  const resetCornerRadius = useCallback(
    (targetMode?: CardStyleMode) => {
      setCornerRadius(DEFAULT_CORNER_RADIUS, targetMode);
    },
    [setCornerRadius]
  );

  const resetThemeCustomization = useCallback((targetMode?: CardStyleMode) => {
    const mode = normalizeCardStyle(targetMode || cardStyleRef.current);
    resetThemeCustomizationForId(mode);

    setGlassCustomizations((prev) => {
      if (!prev[mode]) return prev;
      const nextMap = { ...prev };
      delete nextMap[mode];
      persistGlassCustomizationsMap(nextMap);
      window.dispatchEvent(new CustomEvent(GLASS_CUSTOMIZATION_SYNC_EVENT, { detail: nextMap }));
      return nextMap;
    });

    setThemeCornerRadii((prev) => {
      if (prev[mode] === undefined) return prev;
      const nextMap = { ...prev };
      delete nextMap[mode];
      persistCornerRadiusMap(nextMap);
      window.dispatchEvent(new CustomEvent(THEME_CORNER_RADIUS_SYNC_EVENT, { detail: nextMap }));
      return nextMap;
    });

    if (mode === cardStyleRef.current) {
      const defaultWp = getDefaultWallpaperForMaterial(materialIdRef.current, resolveCardStyleDark(mode));
      const defaultEffect = THEME_CARD_SPECS[mode]?.defaultCardEffect || DEFAULT_CARD_EFFECT;
      activeWallpaperRef.current = defaultWp;
      setActiveWallpaper(defaultWp);
      setCustomSurfaceColorState('default');
      setCustomPrimaryColorState('default');
      setCardEffectState(defaultEffect);
      clearLegacyResetKeysForActiveTheme(defaultWp, false);

      window.dispatchEvent(new CustomEvent(WALLPAPER_SYNC_EVENT, { detail: defaultWp }));
      window.dispatchEvent(new CustomEvent(CUSTOM_SURFACE_COLOR_SYNC_EVENT, { detail: 'default' }));
      window.dispatchEvent(new CustomEvent(CUSTOM_PRIMARY_COLOR_SYNC_EVENT, { detail: 'default' }));
      window.dispatchEvent(new CustomEvent(CARD_EFFECT_SYNC_EVENT, { detail: defaultEffect }));
      window.dispatchEvent(new CustomEvent(GLOBAL_CORNER_RADIUS_SYNC_EVENT, { detail: DEFAULT_CORNER_RADIUS }));
    }
  }, []);

  const resetAllThemeCustomizations = useCallback((confirmed: boolean) => {
    if (!confirmed) return;
    resetAllThemeCustomizationsInStorage(true);
    setGlassCustomizations({});
    setThemeCornerRadii({});
    const mode = cardStyleRef.current;
    const defaultWp = getDefaultWallpaperForTheme(mode);
    const defaultEffect = THEME_CARD_SPECS[mode]?.defaultCardEffect || DEFAULT_CARD_EFFECT;
    activeWallpaperRef.current = defaultWp;
    setActiveWallpaper(defaultWp);
    setCustomSurfaceColorState('default');
    setCustomPrimaryColorState('default');
    setCardEffectState(defaultEffect);
    clearLegacyResetKeysForActiveTheme(defaultWp, true);

    window.dispatchEvent(new CustomEvent(GLASS_CUSTOMIZATION_SYNC_EVENT, { detail: {} }));
    window.dispatchEvent(new CustomEvent(THEME_CORNER_RADIUS_SYNC_EVENT, { detail: {} }));
    window.dispatchEvent(new CustomEvent(WALLPAPER_SYNC_EVENT, { detail: defaultWp }));
    window.dispatchEvent(new CustomEvent(CUSTOM_SURFACE_COLOR_SYNC_EVENT, { detail: 'default' }));
    window.dispatchEvent(new CustomEvent(CUSTOM_PRIMARY_COLOR_SYNC_EVENT, { detail: 'default' }));
    window.dispatchEvent(new CustomEvent(CARD_EFFECT_SYNC_EVENT, { detail: defaultEffect }));
    window.dispatchEvent(new CustomEvent(GLOBAL_CORNER_RADIUS_SYNC_EVENT, { detail: DEFAULT_CORNER_RADIUS }));
  }, []);

  const setAutoTimeTheme = useCallback((enabled: boolean) => {
    setAutoTimeThemeState(enabled);
    persistAutoTimeTheme(enabled);
    window.dispatchEvent(new CustomEvent(AUTO_TIME_THEME_SYNC_EVENT, { detail: enabled }));
  }, []);

  const toggleAutoTimeTheme = useCallback(() => {
    setAutoTimeTheme(!autoTimeTheme);
  }, [autoTimeTheme, setAutoTimeTheme]);

  /**
   * Switches ONLY the Fixed Design System Light/Dark appearance while keeping
   * the active UMS Material, manual Wallpaper, Custom Colors, and Card Effect intact.
   */
  const applyAppearanceInternal = useCallback(
    (wantDark: boolean, schemeOverride?: ColorSchemeMode) => {
      const normalized = getThemeStyleForMaterial(materialIdRef.current, wantDark);
      if (cardStyleRef.current !== normalized) {
        triggerThemeCrossFade(560);
        triggerMaterialTransition();
      }
      const resolvedScheme: ColorSchemeMode = schemeOverride || (wantDark ? 'dark' : 'light');

      const currentWp = activeWallpaperRef.current;
      const isCurrentManualWp =
        Boolean(currentWp?.id) &&
        !currentWp.id.startsWith('theme-bg-') &&
        currentWp.id !== THEME_DEFAULT_WALLPAPER_ID[cardStyleRef.current];

      const savedForNext = getThemeCustomizationForId(normalized);
      const savedNextWp = savedForNext.wallpaper as WallpaperPreset | undefined;
      const hasManualSavedNext = Boolean(
        savedNextWp?.id && !String(savedNextWp.id).startsWith('theme-bg-')
      );
      const nextWp = isCurrentManualWp
        ? currentWp
        : hasManualSavedNext
          ? resolveStoredWallpaperForTheme(normalized, savedNextWp)
          : getDefaultWallpaperForMaterial(materialIdRef.current, wantDark);
      const hasCustomWp =
        isCurrentManualWp ||
        Boolean(hasManualSavedNext && nextWp.id !== THEME_DEFAULT_WALLPAPER_ID[normalized]);

      const nextSurface = customSurfaceColorRef.current;
      const nextPrimary = customPrimaryColorRef.current;
      const defaultEffect = THEME_CARD_SPECS[normalized]?.defaultCardEffect || DEFAULT_CARD_EFFECT;
      const nextEffect = sanitizeCardEffect(cardEffectRef.current, normalized);

      persistActiveThemeSelection({
        themeId: normalized,
        colorSchemeMode: resolvedScheme,
        isDark: wantDark,
        isManualSwitch: !schemeOverride,
        hasCustomWallpaper: hasCustomWp,
        customSurfaceColor: nextSurface,
        customPrimaryColor: nextPrimary,
        cardEffect: nextEffect,
        defaultCardEffect: defaultEffect,
        wallpaper: nextWp,
      });

      cardStyleRef.current = normalized;
      setCardStyleState(normalized);
      setColorSchemeModeState(resolvedScheme);
      activeWallpaperRef.current = nextWp;
      setActiveWallpaper(nextWp);

      window.dispatchEvent(new CustomEvent(CARD_STYLE_SYNC_EVENT, { detail: normalized }));
      window.dispatchEvent(new CustomEvent(COLOR_SCHEME_MODE_SYNC_EVENT, { detail: resolvedScheme }));
      window.dispatchEvent(new CustomEvent(WALLPAPER_SYNC_EVENT, { detail: nextWp }));
    },
    []
  );

  /**
   * Backward-compatible bridge for any legacy caller passing a CardStyleMode.
   * Maps legacy theme IDs into UMS Material + orthogonal Light/Dark appearance.
   */
  const setCardStyle = useCallback(
    (mode: CardStyleMode) => {
      const normalized = normalizeCardStyle(mode);
      const mappedMaterial = mapLegacyThemeToMaterialId(normalized);
      const wantDark = resolveCardStyleDark(normalized);
      if (isValidMaterialId(mappedMaterial) && mappedMaterial !== materialIdRef.current) {
        materialIdRef.current = mappedMaterial;
        setMaterialIdState(mappedMaterial);
        persistMaterialId(mappedMaterial);
        window.dispatchEvent(new CustomEvent(MATERIAL_SYNC_EVENT, { detail: mappedMaterial }));
      }
      applyAppearanceInternal(wantDark);
    },
    [applyAppearanceInternal]
  );

  useEffect(() => {
    if (!autoTimeTheme) return;
    const checkTimeTheme = () => {
      const hour = new Date().getHours();
      const isNight = hour >= 18 || hour < 6;
      const targetStyle = getThemeStyleForMaterial(materialIdRef.current, isNight);
      if (targetStyle !== cardStyleRef.current) {
        applyAppearanceInternal(isNight);
      }
    };
    checkTimeTheme();
    const interval = setInterval(checkTimeTheme, 60000);
    return () => clearInterval(interval);
  }, [autoTimeTheme, applyAppearanceInternal]);

  const getGlassSettingsForMode = useCallback(
    (mode: CardStyleMode): GlassCustomization => {
      const defaults = THEME_DEFAULT_GLASS_SETTINGS[mode] || THEME_DEFAULT_GLASS_SETTINGS[DEFAULT_CARD_STYLE];
      const custom = glassCustomizations[mode];
      return custom ? clampGlassSettings(custom, defaults) : { ...defaults };
    },
    [glassCustomizations]
  );

  const glassSettings = getGlassSettingsForMode(cardStyle);

  const getCornerRadiusForMode = useCallback(
    (mode: CardStyleMode): number => {
      const custom = themeCornerRadii[mode];
      return typeof custom === 'number' && Number.isFinite(custom) ? clampCornerRadius(custom) : DEFAULT_CORNER_RADIUS;
    },
    [themeCornerRadii]
  );

  const cornerRadius = getCornerRadiusForMode(cardStyle);

  const getShellCornerRadiiForMode = useCallback(
    (mode?: CardStyleMode): LockedShellCornerRadiusCss => {
      const targetMode = mode || cardStyle;
      getThemeLockedShellCornerPolicy(targetMode);
      return getLockedShellCornerRadiusCss(`${getCornerRadiusForMode(targetMode)}px`);
    },
    [cardStyle, getCornerRadiusForMode]
  );

  const isCornerRadiusCustomized = useCallback(
    (mode?: CardStyleMode): boolean => {
      const target = mode || cardStyle;
      return getCornerRadiusForMode(target) !== DEFAULT_CORNER_RADIUS;
    },
    [cardStyle, getCornerRadiusForMode]
  );

  const isGlassCustomized = useCallback(
    (mode?: CardStyleMode): boolean => {
      const target = mode || cardStyle;
      const defaults = THEME_DEFAULT_GLASS_SETTINGS[target] || THEME_DEFAULT_GLASS_SETTINGS[DEFAULT_CARD_STYLE];
      const current = getGlassSettingsForMode(target);
      return current.cardOpacity !== defaults.cardOpacity || current.blurIntensity !== defaults.blurIntensity;
    },
    [cardStyle, getGlassSettingsForMode]
  );

  // Ordered Fixed Design System + Universal Material System DOM Adapter pass
  useEffect(() => {
    persistVisualThemeMode(cardStyle, isNeumorphismCardStyle(cardStyle));
    // 1. Fixed Design System Light/Dark Brand tokens & attributes
    applyThemeByIdToDom(cardStyle, {
      colorSchemeMode,
      cardEffect,
      waveMotion,
    });
    // 2. Clear stale custom surface overrides BEFORE applying Material tokens if default
    if (customSurfaceColor === 'default') {
      applyCustomSurfaceColorVariables('default');
    }
    // 3. Clear stale glass blur overrides BEFORE applying Material tokens when inactive/non-blur
    const glassIsCustom = isGlassCustomized(cardStyle);
    if (!activeMaterial.supportsBlur || !glassIsCustom) {
      const defaults = THEME_DEFAULT_GLASS_SETTINGS[cardStyle] || THEME_DEFAULT_GLASS_SETTINGS[DEFAULT_CARD_STYLE];
      applyGlassCssVariables(cardStyle, defaults);
    }
    // 4. Universal Material System (UMS) — applies all 12 surface roles & material physics
    const textureImageUrl = getMaterialMediaUrl(activeMaterial.tokens.texture.imageAssetKey);
    applyMaterialToDom(activeMaterial, { textureImageUrl });
    // 5. Overlay user's custom glass blur/opacity ONLY when the active Material supports blur
    if (activeMaterial.supportsBlur && glassIsCustom) {
      applyGlassCssVariables(cardStyle, glassSettings);
    }
    // 6. Preserve user's explicit custom surface color & primary color across Material switches
    if (customSurfaceColor !== 'default') {
      applyCustomSurfaceColorVariables(customSurfaceColor);
    }
    applyCustomPrimaryColorVariables(customPrimaryColor, isDark);
    SoundEngine.setThemeSoundMode(cardStyle);
  }, [
    cardStyle,
    colorSchemeMode,
    cardEffect,
    waveMotion,
    activeMaterial,
    glassSettings,
    isGlassCustomized,
    customSurfaceColor,
    customPrimaryColor,
    isDark,
  ]);

  useEffect(() => {
    if (activeMaterial.id !== 'bento') {
      stopBentoRandomColorObserver();
      clearBentoRandomColors();
      return;
    }

    syncBentoRandomColors({ forceReshuffle: true });
    const rafId = window.requestAnimationFrame(() => {
      syncBentoRandomColors({ forceReshuffle: false });
    });
    const stopObserver = startBentoRandomColorObserver();

    return () => {
      window.cancelAnimationFrame(rafId);
      stopObserver();
    };
  }, [activeMaterial.id, activeMaterial.appearance]);

  useEffect(() => {
    applyGlobalCornerRadiusCssVariables(cornerRadius);
  }, [cornerRadius, cardStyle]);

  useEffect(() => {
    applyWaveMotionAttribute(waveMotion);
  }, [waveMotion]);

  useEffect(() => {
    const effectiveEffect =
      cardEffect === 'default'
        ? THEME_CARD_SPECS[cardStyle]?.defaultCardEffect || 'float'
        : cardEffect;
    applyCardEffectAttributes(cardEffect, effectiveEffect);
  }, [cardEffect, cardStyle]);

  useEffect(() => {
    cleanupObsoleteThemeKeys();
    resetLegacyFontScaleOnDom();
  }, []);

  // Sync state between components
  useEffect(() => {
    const handleSync = (e: Event) => {
      const detail = (e as CustomEvent<WallpaperPreset>).detail;
      if (detail && detail.id) {
        setActiveWallpaper((prev) => (prev.id === detail.id && prev.value === detail.value ? prev : detail));
      }
    };
    const handleCardStyleSync = (e: Event) => {
      const nextStyle = normalizeCardStyle((e as CustomEvent<string>).detail);
      const canonical = getThemeStyleForMaterial(materialIdRef.current, resolveCardStyleDark(nextStyle));
      setCardStyleState((prev) => (prev === canonical ? prev : canonical));
    };
    const handleMaterialSync = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (typeof detail === 'string' && isValidMaterialId(detail)) {
        materialIdRef.current = detail;
        setMaterialIdState((prev) => (prev === detail ? prev : detail));
      }
    };
    const handleGlassSync = (e: Event) => {
      const detail = (e as CustomEvent<GlassCustomizationMap>).detail;
      if (detail && typeof detail === 'object') {
        setGlassCustomizations(detail);
      }
    };
    const handleAutoTimeThemeSync = (e: Event) => {
      const detail = (e as CustomEvent<boolean>).detail;
      if (typeof detail === 'boolean') {
        setAutoTimeThemeState(detail);
      }
    };
    const handleColorSchemeModeSync = (e: Event) => {
      const detail = (e as CustomEvent<ColorSchemeMode>).detail;
      if (detail === 'light' || detail === 'dark' || detail === 'system') {
        setColorSchemeModeState((prev) => (prev === detail ? prev : detail));
      }
    };
    const handleThemeCornerRadiusSync = (e: Event) => {
      const detail = (e as CustomEvent<ThemeCornerRadiusMap>).detail;
      if (detail && typeof detail === 'object') {
        setThemeCornerRadii(detail);
      }
    };
    const handleCornerRadiusSync = (e: Event) => {
      const detail = (e as CustomEvent<number>).detail;
      if (typeof detail === 'number' && Number.isFinite(detail)) {
        const clamped = clampCornerRadius(detail);
        const active = cardStyleRef.current;
        setThemeCornerRadii((prev) => {
          const currentVal = prev[active] ?? DEFAULT_CORNER_RADIUS;
          if (currentVal === clamped) return prev;
          const next = { ...prev };
          if (clamped === DEFAULT_CORNER_RADIUS) delete next[active];
          else next[active] = clamped;
          return next;
        });
      }
    };
    const handleWaveMotionSync = (e: Event) => {
      const detail = (e as CustomEvent<WaveMotionMode>).detail;
      const valid = sanitizeWaveMotion(detail);
      if (detail === valid) {
        setWaveMotionState((prev) => (prev === valid ? prev : valid));
      }
    };
    const handleCustomSurfaceSync = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (typeof detail === 'string') {
        setCustomSurfaceColorState((prev) => (prev === detail ? prev : detail));
      }
    };
    const handleCustomPrimarySync = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (typeof detail === 'string') {
        setCustomPrimaryColorState((prev) => (prev === detail ? prev : detail));
      }
    };
    const handleCardEffectSync = (e: Event) => {
      const detail = (e as CustomEvent<CardEffectMode>).detail;
      const valid = sanitizeCardEffect(detail);
      if (detail === valid) {
        setCardEffectState((prev) => (prev === valid ? prev : valid));
      }
    };
    window.addEventListener(WALLPAPER_SYNC_EVENT, handleSync);
    window.addEventListener(CARD_STYLE_SYNC_EVENT, handleCardStyleSync);
    window.addEventListener(MATERIAL_SYNC_EVENT, handleMaterialSync);
    window.addEventListener(GLASS_CUSTOMIZATION_SYNC_EVENT, handleGlassSync);
    window.addEventListener(AUTO_TIME_THEME_SYNC_EVENT, handleAutoTimeThemeSync);
    window.addEventListener(COLOR_SCHEME_MODE_SYNC_EVENT, handleColorSchemeModeSync);
    window.addEventListener(THEME_CORNER_RADIUS_SYNC_EVENT, handleThemeCornerRadiusSync);
    window.addEventListener(GLOBAL_CORNER_RADIUS_SYNC_EVENT, handleCornerRadiusSync);
    window.addEventListener(WAVE_MOTION_SYNC_EVENT, handleWaveMotionSync);
    window.addEventListener(CUSTOM_SURFACE_COLOR_SYNC_EVENT, handleCustomSurfaceSync);
    window.addEventListener(CUSTOM_PRIMARY_COLOR_SYNC_EVENT, handleCustomPrimarySync);
    window.addEventListener(CARD_EFFECT_SYNC_EVENT, handleCardEffectSync);
    return () => {
      window.removeEventListener(WALLPAPER_SYNC_EVENT, handleSync);
      window.removeEventListener(CARD_STYLE_SYNC_EVENT, handleCardStyleSync);
      window.removeEventListener(MATERIAL_SYNC_EVENT, handleMaterialSync);
      window.removeEventListener(GLASS_CUSTOMIZATION_SYNC_EVENT, handleGlassSync);
      window.removeEventListener(AUTO_TIME_THEME_SYNC_EVENT, handleAutoTimeThemeSync);
      window.removeEventListener(COLOR_SCHEME_MODE_SYNC_EVENT, handleColorSchemeModeSync);
      window.removeEventListener(THEME_CORNER_RADIUS_SYNC_EVENT, handleThemeCornerRadiusSync);
      window.removeEventListener(GLOBAL_CORNER_RADIUS_SYNC_EVENT, handleCornerRadiusSync);
      window.removeEventListener(WAVE_MOTION_SYNC_EVENT, handleWaveMotionSync);
      window.removeEventListener(CUSTOM_SURFACE_COLOR_SYNC_EVENT, handleCustomSurfaceSync);
      window.removeEventListener(CUSTOM_PRIMARY_COLOR_SYNC_EVENT, handleCustomPrimarySync);
      window.removeEventListener(CARD_EFFECT_SYNC_EVENT, handleCardEffectSync);
    };
  }, []);

  // Delegate wallpaper DOM updates exclusively to themeRuntime.applyWallpaperToDom
  useEffect(() => {
    const themeBgSpec = getHydratedThemeBackground(cardStyle);
    persistActiveWallpaper(activeWallpaper);

    let activeWpToRender = activeWallpaper;
    if (
      activeWallpaper.type === 'image' &&
      !activeWallpaper.isCustom &&
      activeWallpaper.id.startsWith('theme-bg-') &&
      activeWallpaper.id === THEME_DEFAULT_WALLPAPER_ID[cardStyle]
    ) {
      const autoBgUrl = getThemeBackgroundForMode(cardStyle, isDark);
      activeWpToRender = {
        ...activeWallpaper,
        value: autoBgUrl,
        bg: `url('${autoBgUrl}') center/cover no-repeat`,
      };
    }

    const hasWallpaper = !(
      activeWpToRender.id === 'none' ||
      (!activeWpToRender.value &&
        !activeWpToRender.bg &&
        (!activeWpToRender.previewStyle || Object.keys(activeWpToRender.previewStyle).length === 0))
    );

    const payload: WallpaperDomPayload = {
      fallbackGradient: themeBgSpec.fallbackGradient,
      overlayBg: themeBgSpec.overlayBg,
      hasWallpaper,
      mode: 'fallback',
    };

    if (!hasWallpaper) {
      payload.mode = 'none';
    } else if (activeWpToRender.type === 'image') {
      const imgVal = activeWpToRender.value || activeWpToRender.bg || '';
      const cleanUrl = getCleanImageUrl(imgVal);
      if (cleanUrl) {
        payload.mode = 'image';
        payload.imageUrl = toOptimizedWebPUrl(cleanUrl, { width: 1920, quality: 84 });
      }
    } else if (activeWpToRender.type === 'webgl') {
      payload.mode = 'webgl';
      payload.webglBackground =
        activeWpToRender.value ||
        activeWpToRender.bg ||
        'radial-gradient(circle at center, #ffffff 0%, #ecefff 35%, #c2d1ff 100%)';
    } else if (activeWpToRender.type === 'css' || activeWpToRender.type === 'gradient') {
      payload.mode = 'css';
      const cssText = activeWpToRender.value || activeWpToRender.bg || '';
      const parsed =
        activeWpToRender.previewStyle && Object.keys(activeWpToRender.previewStyle).length > 0
          ? activeWpToRender.previewStyle
          : parseCssStringToStyle(cssText);
      if (parsed.background) {
        payload.cssBackground = String(parsed.background);
      } else if (parsed.backgroundImage) {
        payload.cssBackgroundImage = String(parsed.backgroundImage);
        if (parsed.backgroundColor) {
          payload.cssBackgroundColor = String(parsed.backgroundColor);
        }
        if (parsed.backgroundSize) {
          payload.cssBackgroundSize = String(parsed.backgroundSize);
        }
      } else if (cssText) {
        payload.cssBackground = cssText;
      }
    }

    applyWallpaperToDom(payload);
  }, [activeWallpaper, cardStyle, isDark]);

  const setWallpaper = useCallback((wpOrBg: WallpaperPreset | string) => {
    let nextWp: WallpaperPreset;
    if (typeof wpOrBg === 'string') {
      const matched = WALLPAPER_PRESETS_LIST.find(
        (w) => w.value === wpOrBg || w.bg === wpOrBg || w.id === wpOrBg
      );
      if (matched) {
        nextWp = matched;
      } else {
        nextWp = {
          id: `custom-${Date.now()}`,
          name: 'Hình nền tùy chỉnh',
          type: wpOrBg.startsWith('http') ? 'image' : 'css',
          value: wpOrBg,
          bg: wpOrBg,
        };
      }
    } else {
      nextWp = { ...wpOrBg };
    }
    const activeTheme = cardStyleRef.current;
    const activeDefaultId = THEME_DEFAULT_WALLPAPER_ID[activeTheme];
    const isManualCustom = nextWp.id !== activeDefaultId;
    patchThemeCustomizationForId(activeTheme, {
      wallpaper: isManualCustom ? nextWp : undefined,
    });
    persistActiveWallpaper(nextWp, { isManualCustom });
    activeWallpaperRef.current = nextWp;
    setActiveWallpaper(nextWp);
    window.dispatchEvent(new CustomEvent(WALLPAPER_SYNC_EVENT, { detail: nextWp }));
  }, []);

  const setColorSchemeMode = useCallback(
    (mode: ColorSchemeMode) => {
      const nextScheme: ColorSchemeMode = mode === 'dark' || mode === 'light' || mode === 'system' ? mode : 'system';
      const wantDark = nextScheme === 'system' ? getSystemPrefersDark() : nextScheme === 'dark';
      applyAppearanceInternal(wantDark, nextScheme);
    },
    [applyAppearanceInternal]
  );

  useEffect(() => {
    applyColorSchemeModeAttribute(colorSchemeMode);
  }, [colorSchemeMode]);

  useEffect(() => {
    if (colorSchemeMode !== 'system' || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const syncWithSystem = (matchesDark: boolean) => {
      const targetStyle = getThemeStyleForMaterial(materialIdRef.current, matchesDark);
      if (targetStyle !== cardStyleRef.current) {
        applyAppearanceInternal(matchesDark, 'system');
      }
    };
    syncWithSystem(mq.matches);
    const onChange = (event: MediaQueryListEvent) => syncWithSystem(event.matches);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, [colorSchemeMode, applyAppearanceInternal]);

  const toggleLightDark = useCallback(
    (targetDark?: boolean) => {
      const wantDark = typeof targetDark === 'boolean' ? targetDark : !isDark;
      if (wantDark === isDark && colorSchemeMode !== 'system') return;
      applyAppearanceInternal(wantDark);
    },
    [isDark, colorSchemeMode, applyAppearanceInternal]
  );

  const getCardStyleProps = useCallback(
    (mode?: CardStyleMode) => {
      return getCardStyleProperties(mode || cardStyle);
    },
    [cardStyle]
  );

  const updateGlassSettings = useCallback(
    (patch: Partial<GlassCustomization>, targetMode?: CardStyleMode) => {
      const mode = targetMode || cardStyle;
      const defaults = THEME_DEFAULT_GLASS_SETTINGS[mode] || THEME_DEFAULT_GLASS_SETTINGS[DEFAULT_CARD_STYLE];
      setGlassCustomizations((prev) => {
        const current = prev[mode] || defaults;
        const nextForMode = clampGlassSettings({ ...current, ...patch }, defaults);
        const nextMap: GlassCustomizationMap = { ...prev };
        if (
          nextForMode.cardOpacity === defaults.cardOpacity &&
          nextForMode.blurIntensity === defaults.blurIntensity
        ) {
          delete nextMap[mode];
          patchThemeCustomizationForId(mode, {
            cardOpacity: undefined,
            blurIntensity: undefined,
          });
        } else {
          nextMap[mode] = nextForMode;
          patchThemeCustomizationForId(mode, {
            cardOpacity: nextForMode.cardOpacity === defaults.cardOpacity ? undefined : nextForMode.cardOpacity,
            blurIntensity: nextForMode.blurIntensity === defaults.blurIntensity ? undefined : nextForMode.blurIntensity,
          });
        }
        persistGlassCustomizationsMap(nextMap);
        window.dispatchEvent(new CustomEvent(GLASS_CUSTOMIZATION_SYNC_EVENT, { detail: nextMap }));
        return nextMap;
      });
    },
    [cardStyle]
  );

  const resetGlassSettings = useCallback(
    (targetMode?: CardStyleMode) => {
      const mode = targetMode || cardStyle;
      patchThemeCustomizationForId(mode, {
        cardOpacity: undefined,
        blurIntensity: undefined,
      });
      setGlassCustomizations((prev) => {
        if (!prev[mode]) return prev;
        const nextMap: GlassCustomizationMap = { ...prev };
        delete nextMap[mode];
        persistGlassCustomizationsMap(nextMap);
        window.dispatchEvent(new CustomEvent(GLASS_CUSTOMIZATION_SYNC_EVENT, { detail: nextMap }));
        return nextMap;
      });
    },
    [cardStyle]
  );

  const currentWallpaper = activeWallpaper.value || activeWallpaper.bg || '';

  const contextValue = useMemo<ThemeContextType>(
    () => ({
      isDark,
      colorSchemeMode,
      setColorSchemeMode,
      currentWallpaper,
      activeWallpaper,
      setWallpaper,
      cardStyle,
      setCardStyle,
      toggleLightDark,
      getCardStyleProps,
      materialId,
      materialAppearance,
      activeMaterial,
      setMaterial,
      resetMaterial,
      glassSettings,
      getGlassSettingsForMode,
      isGlassCustomized,
      updateGlassSettings,
      resetGlassSettings,
      surfaceDepth,
      autoTimeTheme,
      setAutoTimeTheme,
      toggleAutoTimeTheme,
      cornerRadius,
      getCornerRadiusForMode,
      shellCornerPolicy: LOCKED_SHELL_CORNER_POLICY,
      getShellCornerRadiiForMode,
      isCornerRadiusCustomized,
      setCornerRadius,
      resetCornerRadius,
      waveMotion,
      setWaveMotion,
      customSurfaceColor,
      setCustomSurfaceColor,
      customPrimaryColor,
      setCustomPrimaryColor,
      cardEffect,
      setCardEffect,
      resetInterfaceCustomColors,
      resetThemeCustomization,
      resetAllThemeCustomizations,
    }),
    [
      isDark,
      colorSchemeMode,
      setColorSchemeMode,
      currentWallpaper,
      activeWallpaper,
      setWallpaper,
      cardStyle,
      setCardStyle,
      toggleLightDark,
      getCardStyleProps,
      materialId,
      materialAppearance,
      activeMaterial,
      setMaterial,
      resetMaterial,
      glassSettings,
      getGlassSettingsForMode,
      isGlassCustomized,
      updateGlassSettings,
      resetGlassSettings,
      surfaceDepth,
      autoTimeTheme,
      setAutoTimeTheme,
      toggleAutoTimeTheme,
      cornerRadius,
      getCornerRadiusForMode,
      getShellCornerRadiiForMode,
      isCornerRadiusCustomized,
      setCornerRadius,
      resetCornerRadius,
      waveMotion,
      setWaveMotion,
      customSurfaceColor,
      setCustomSurfaceColor,
      customPrimaryColor,
      setCustomPrimaryColor,
      cardEffect,
      setCardEffect,
      resetInterfaceCustomColors,
      resetThemeCustomization,
      resetAllThemeCustomizations,
    ]
  );

  return <ThemeContext.Provider value={contextValue}>{children}</ThemeContext.Provider>;
};

export const useThemeContext = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeContext must be used within a ThemeProvider');
  }
  return context;
};
