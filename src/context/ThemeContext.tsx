import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef, ReactNode } from 'react';
import { triggerThemeCrossFade } from '../utils/themeTransition';
import {
  WALLPAPER_PRESETS_LIST,
  WallpaperPreset,
  parseCssStringToStyle,
  getCleanImageUrl,
  isCodePenWallpaper,
  getDefaultWallpaperForMaterial,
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
  DEFAULT_GLOBAL_GLASS_SETTINGS,
  GLOBAL_DESIGN_CONFIG_SYNC_EVENT,
  type GlobalDesignConfig,
  type GlassCustomizationMap,
  type ThemeCornerRadiusMap,
  clampCornerRadius,
  clampGlassSettings,
  cleanupObsoleteThemeKeys,
  clearLegacyResetKeysForActiveTheme,
  getSystemPrefersDark,
  getThemeCustomizationForId,
  migrateToGlobalDesignConfig,
  patchGlobalDesignConfig,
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
  readGlobalDesignConfig,
  readInitialCardStyle,
  readInitialColorSchemeMode,
  readStoredAutoTimeTheme,
  resetAllThemeCustomizationsInStorage,
  resetGlobalDesignConfig,
  resolveEffectiveColorSchemeIsDark,
  resolveFixedDesignSystemStyle,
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
  MATERIAL_SYNC_EVENT,
  getDefaultWallpaperIdForMaterial,
  isInterfaceDefaultWallpaperId,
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

function resolveStoredWallpaperForTheme(
  materialId: MaterialId,
  mode: CardStyleMode,
  rawWallpaper: unknown
): WallpaperPreset {
  const isDarkMode = resolveCardStyleDark(mode);
  if (rawWallpaper && typeof rawWallpaper === 'object') {
    const parsed = rawWallpaper as WallpaperPreset;
    if (parsed.id && !isCodePenWallpaper(parsed)) {
      if (parsed.id === 'none') return parsed;
      if (isInterfaceDefaultWallpaperId(parsed.id)) {
        return getDefaultWallpaperForMaterial(materialId, isDarkMode);
      }
      const presetMatch = WALLPAPER_PRESETS_LIST.find((w) => w.id === parsed.id);
      const merged = presetMatch
        ? { ...presetMatch, ...parsed }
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
  return getDefaultWallpaperForMaterial(materialId, isDarkMode);
}

function resolveCardStyleDark(style: CardStyleMode): boolean {
  return Boolean(CARD_STYLES_MAP[style]?.isDark);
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
    const initialDark = resolveEffectiveColorSchemeIsDark(rawSchemeMode, getSystemPrefersDark());
    const canonicalStyle = resolveFixedDesignSystemStyle(initialDark);
    initialBootRef.current = {
      schemeMode: rawSchemeMode,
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

  const [globalDesignConfig, setGlobalDesignConfigState] = useState<GlobalDesignConfig>(() =>
    migrateToGlobalDesignConfig()
  );

  const [activeWallpaper, setActiveWallpaper] = useState<WallpaperPreset>(() => {
    const initialStyle = initialBootRef.current!.cardStyle;
    const rawStyle = initialBootRef.current!.rawCardStyle;
    const initialMaterial = initialBootRef.current!.materialId;
    const perCanonical = getThemeCustomizationForId(initialStyle);
    if (
      perCanonical.wallpaper &&
      typeof perCanonical.wallpaper === 'object' &&
      !isInterfaceDefaultWallpaperId(String((perCanonical.wallpaper as WallpaperPreset).id || ''))
    ) {
      return resolveStoredWallpaperForTheme(initialMaterial, initialStyle, perCanonical.wallpaper);
    }
    if (rawStyle !== initialStyle) {
      const perLegacy = getThemeCustomizationForId(rawStyle);
      if (
        perLegacy.wallpaper &&
        typeof perLegacy.wallpaper === 'object' &&
        !isInterfaceDefaultWallpaperId(String((perLegacy.wallpaper as WallpaperPreset).id || ''))
      ) {
        return resolveStoredWallpaperForTheme(initialMaterial, initialStyle, perLegacy.wallpaper);
      }
    }
    return getDefaultWallpaperForMaterial(initialMaterial, resolveCardStyleDark(initialStyle));
  });

  const surfaceDepth: SurfaceDepthMode = getThemeNativeSurfaceDepth(cardStyle);

  const [autoTimeTheme, setAutoTimeThemeState] = useState<boolean>(() =>
    readStoredAutoTimeTheme()
  );

  const glassSettings = globalDesignConfig.glass;
  const cornerRadius = globalDesignConfig.cornerRadius.global;
  const waveMotion = globalDesignConfig.effects.waveMotion;
  const customSurfaceColor = globalDesignConfig.brandColors.customSurfaceColor;
  const customPrimaryColor = globalDesignConfig.brandColors.customPrimaryColor;
  const cardEffect = globalDesignConfig.effects.cardEffect;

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
   * UMS Material switcher updates surface material preset ID (--ums-shell-bg & 12 roles)
   * and keeps default interface wallpapers synchronized with the active Material + Light/Dark mode.
   */
  const setMaterial = useCallback((id: MaterialId) => {
    if (!isValidMaterialId(id)) return;
    if (materialIdRef.current === id) return;

    triggerThemeCrossFade(560);
    triggerMaterialTransition();
    materialIdRef.current = id;
    setMaterialIdState(id);
    persistMaterialId(id);

    const currentWp = activeWallpaperRef.current;
    const isDefaultAutoWallpaper =
      !currentWp?.id ||
      (isInterfaceDefaultWallpaperId(currentWp.id) && !currentWp.isCustom);
    if (isDefaultAutoWallpaper) {
      const wantDark = resolveCardStyleDark(cardStyleRef.current);
      const nextWp = getDefaultWallpaperForMaterial(id, wantDark);
      if (nextWp.id !== currentWp?.id || nextWp.value !== currentWp?.value) {
        activeWallpaperRef.current = nextWp;
        setActiveWallpaper(nextWp);
        persistActiveWallpaper(nextWp, { isManualCustom: false });
        window.dispatchEvent(new CustomEvent(WALLPAPER_SYNC_EVENT, { detail: nextWp }));
      }
    }

    window.dispatchEvent(new CustomEvent(MATERIAL_SYNC_EVENT, { detail: id }));
  }, []);

  const resetMaterial = useCallback(() => {
    setMaterial(DEFAULT_MATERIAL_ID);
  }, [setMaterial]);

  const setWaveMotion = useCallback((mode: WaveMotionMode) => {
    const valid = sanitizeWaveMotion(mode);
    const updated = patchGlobalDesignConfig({ effects: { waveMotion: valid } });
    setGlobalDesignConfigState(updated);
    persistWaveMotion(valid);
    window.dispatchEvent(new CustomEvent(WAVE_MOTION_SYNC_EVENT, { detail: valid }));
  }, []);

  const setCustomSurfaceColor = useCallback((rawColor: string) => {
    const nextVal = rawColor !== 'default' && parseHexRgb(rawColor) ? rawColor.toUpperCase() : 'default';
    const updated = patchGlobalDesignConfig({ brandColors: { customSurfaceColor: nextVal } });
    setGlobalDesignConfigState(updated);
    persistCustomSurfaceColor(cardStyleRef.current, nextVal);
    window.dispatchEvent(new CustomEvent(CUSTOM_SURFACE_COLOR_SYNC_EVENT, { detail: nextVal }));
  }, []);

  const setCustomPrimaryColor = useCallback((rawColor: string) => {
    const nextVal = rawColor !== 'default' && parseHexRgb(rawColor) ? rawColor.toUpperCase() : 'default';
    const updated = patchGlobalDesignConfig({ brandColors: { customPrimaryColor: nextVal } });
    setGlobalDesignConfigState(updated);
    persistCustomPrimaryColor(cardStyleRef.current, nextVal);
    window.dispatchEvent(new CustomEvent(CUSTOM_PRIMARY_COLOR_SYNC_EVENT, { detail: nextVal }));
  }, []);

  const setCardEffect = useCallback((effect: CardEffectMode) => {
    const active = cardStyleRef.current;
    const valid = sanitizeCardEffect(effect, active);
    const defaultEffect = THEME_CARD_SPECS[active]?.defaultCardEffect || 'auto';
    const updated = patchGlobalDesignConfig({ effects: { cardEffect: valid } });
    setGlobalDesignConfigState(updated);
    persistCardEffect(active, valid, defaultEffect);
    window.dispatchEvent(new CustomEvent(CARD_EFFECT_SYNC_EVENT, { detail: valid }));
  }, []);

  const resetInterfaceCustomColors = useCallback(() => {
    const defaultEffect: CardEffectMode = DEFAULT_CARD_EFFECT;
    const updated = patchGlobalDesignConfig({
      brandColors: { customSurfaceColor: 'default', customPrimaryColor: 'default' },
      effects: { cardEffect: defaultEffect },
    });
    setGlobalDesignConfigState(updated);
    persistCustomSurfaceColor(cardStyleRef.current, 'default');
    persistCustomPrimaryColor(cardStyleRef.current, 'default');
    persistCardEffect(cardStyleRef.current, defaultEffect, defaultEffect);
    window.dispatchEvent(new CustomEvent(CUSTOM_SURFACE_COLOR_SYNC_EVENT, { detail: 'default' }));
    window.dispatchEvent(new CustomEvent(CUSTOM_PRIMARY_COLOR_SYNC_EVENT, { detail: 'default' }));
    window.dispatchEvent(new CustomEvent(CARD_EFFECT_SYNC_EVENT, { detail: defaultEffect }));
  }, []);

  const setCornerRadius = useCallback((rawRadius: number, targetMode?: CardStyleMode) => {
    const mode = targetMode || cardStyleRef.current;
    const clamped = clampCornerRadius(rawRadius);
    const updated = patchGlobalDesignConfig({
      cornerRadius: {
        global: clamped,
        headerBottom: clamped,
        footerTop: clamped,
      },
    });
    setGlobalDesignConfigState(updated);
    patchThemeCustomizationForId(mode, {
      cornerRadius: clamped === DEFAULT_CORNER_RADIUS ? undefined : clamped,
    });
    const nextMap: ThemeCornerRadiusMap =
      clamped === DEFAULT_CORNER_RADIUS ? {} : { [mode]: clamped };
    persistCornerRadiusMap(nextMap);
    window.dispatchEvent(new CustomEvent(THEME_CORNER_RADIUS_SYNC_EVENT, { detail: nextMap }));
    window.dispatchEvent(new CustomEvent(GLOBAL_CORNER_RADIUS_SYNC_EVENT, { detail: clamped }));
  }, []);

  const resetCornerRadius = useCallback(
    (targetMode?: CardStyleMode) => {
      setCornerRadius(DEFAULT_CORNER_RADIUS, targetMode);
    },
    [setCornerRadius]
  );

  const resetThemeCustomization = useCallback((_targetMode?: CardStyleMode) => {
    const mode = cardStyleRef.current;
    const resetConfig = resetGlobalDesignConfig();
    setGlobalDesignConfigState(resetConfig);
    persistGlassCustomizationsMap({});
    persistCornerRadiusMap({});

    const defaultWp = getDefaultWallpaperForMaterial(
      materialIdRef.current,
      resolveCardStyleDark(mode)
    );
    activeWallpaperRef.current = defaultWp;
    setActiveWallpaper(defaultWp);
    clearLegacyResetKeysForActiveTheme(defaultWp, true);

    window.dispatchEvent(new CustomEvent(GLASS_CUSTOMIZATION_SYNC_EVENT, { detail: {} }));
    window.dispatchEvent(new CustomEvent(THEME_CORNER_RADIUS_SYNC_EVENT, { detail: {} }));
    window.dispatchEvent(new CustomEvent(WALLPAPER_SYNC_EVENT, { detail: defaultWp }));
    window.dispatchEvent(new CustomEvent(CUSTOM_SURFACE_COLOR_SYNC_EVENT, { detail: 'default' }));
    window.dispatchEvent(new CustomEvent(CUSTOM_PRIMARY_COLOR_SYNC_EVENT, { detail: 'default' }));
    window.dispatchEvent(new CustomEvent(CARD_EFFECT_SYNC_EVENT, { detail: DEFAULT_CARD_EFFECT }));
    window.dispatchEvent(new CustomEvent(WAVE_MOTION_SYNC_EVENT, { detail: 'auto' }));
    window.dispatchEvent(new CustomEvent(GLOBAL_CORNER_RADIUS_SYNC_EVENT, { detail: DEFAULT_CORNER_RADIUS }));
  }, []);

  const resetAllThemeCustomizations = useCallback((confirmed: boolean) => {
    if (!confirmed) return;
    resetAllThemeCustomizationsInStorage(true);
    const resetConfig = resetGlobalDesignConfig();
    setGlobalDesignConfigState(resetConfig);
    const mode = cardStyleRef.current;
    const defaultWp = getDefaultWallpaperForMaterial(
      materialIdRef.current,
      resolveCardStyleDark(mode)
    );
    activeWallpaperRef.current = defaultWp;
    setActiveWallpaper(defaultWp);
    clearLegacyResetKeysForActiveTheme(defaultWp, true);

    window.dispatchEvent(new CustomEvent(GLASS_CUSTOMIZATION_SYNC_EVENT, { detail: {} }));
    window.dispatchEvent(new CustomEvent(THEME_CORNER_RADIUS_SYNC_EVENT, { detail: {} }));
    window.dispatchEvent(new CustomEvent(WALLPAPER_SYNC_EVENT, { detail: defaultWp }));
    window.dispatchEvent(new CustomEvent(CUSTOM_SURFACE_COLOR_SYNC_EVENT, { detail: 'default' }));
    window.dispatchEvent(new CustomEvent(CUSTOM_PRIMARY_COLOR_SYNC_EVENT, { detail: 'default' }));
    window.dispatchEvent(new CustomEvent(CARD_EFFECT_SYNC_EVENT, { detail: DEFAULT_CARD_EFFECT }));
    window.dispatchEvent(new CustomEvent(WAVE_MOTION_SYNC_EVENT, { detail: 'auto' }));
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
   * the active UMS Material, manual Wallpaper, Custom Colors, Corner Radius, Glass & Effects intact.
   */
  const applyAppearanceInternal = useCallback(
    (wantDark: boolean, schemeOverride?: ColorSchemeMode) => {
      const normalized = resolveFixedDesignSystemStyle(wantDark);
      if (cardStyleRef.current !== normalized) {
        triggerThemeCrossFade(560);
        triggerMaterialTransition();
      }
      const resolvedScheme: ColorSchemeMode = schemeOverride || (wantDark ? 'dark' : 'light');

      const currentWp = activeWallpaperRef.current;
      const isDefaultAutoWallpaper =
        Boolean(currentWp?.id) &&
        isInterfaceDefaultWallpaperId(currentWp.id) &&
        !currentWp.isCustom;
      const nextWp = isDefaultAutoWallpaper
        ? getDefaultWallpaperForMaterial(materialIdRef.current, wantDark)
        : currentWp;
      const hasCustomWp = !isDefaultAutoWallpaper;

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
      if (nextWp !== currentWp) {
        activeWallpaperRef.current = nextWp;
        setActiveWallpaper(nextWp);
        window.dispatchEvent(new CustomEvent(WALLPAPER_SYNC_EVENT, { detail: nextWp }));
      }

      window.dispatchEvent(new CustomEvent(CARD_STYLE_SYNC_EVENT, { detail: normalized }));
      window.dispatchEvent(new CustomEvent(COLOR_SCHEME_MODE_SYNC_EVENT, { detail: resolvedScheme }));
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
      const targetStyle = resolveFixedDesignSystemStyle(isNight);
      if (targetStyle !== cardStyleRef.current) {
        applyAppearanceInternal(isNight);
      }
    };
    checkTimeTheme();
    const interval = setInterval(checkTimeTheme, 60000);
    return () => clearInterval(interval);
  }, [autoTimeTheme, applyAppearanceInternal]);

  const getGlassSettingsForMode = useCallback(
    (_mode?: CardStyleMode): GlassCustomization => {
      return clampGlassSettings(glassSettings, DEFAULT_GLOBAL_GLASS_SETTINGS);
    },
    [glassSettings]
  );

  const getCornerRadiusForMode = useCallback(
    (_mode?: CardStyleMode): number => {
      return clampCornerRadius(cornerRadius);
    },
    [cornerRadius]
  );

  const getShellCornerRadiiForMode = useCallback(
    (mode?: CardStyleMode): LockedShellCornerRadiusCss => {
      const targetMode = mode || cardStyle;
      getThemeLockedShellCornerPolicy(targetMode);
      return getLockedShellCornerRadiusCss(`${cornerRadius}px`);
    },
    [cardStyle, cornerRadius]
  );

  const isCornerRadiusCustomized = useCallback(
    (_mode?: CardStyleMode): boolean => {
      return cornerRadius !== DEFAULT_CORNER_RADIUS;
    },
    [cornerRadius]
  );

  const isGlassCustomized = useCallback(
    (_mode?: CardStyleMode): boolean => {
      return (
        glassSettings.cardOpacity !== DEFAULT_GLOBAL_GLASS_SETTINGS.cardOpacity ||
        glassSettings.blurIntensity !== DEFAULT_GLOBAL_GLASS_SETTINGS.blurIntensity
      );
    },
    [glassSettings]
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
      applyGlassCssVariables(cardStyle, DEFAULT_GLOBAL_GLASS_SETTINGS, undefined, {
        supportsBlur: activeMaterial.supportsBlur,
        supportsCustomization: true,
      });
    }
    // 4. Universal Material System (UMS) — applies all 12 surface roles & material physics
    const textureImageUrl = getMaterialMediaUrl(activeMaterial.tokens.texture.imageAssetKey);
    applyMaterialToDom(activeMaterial, { textureImageUrl });
    // 5. Overlay user's custom glass blur/opacity when active Material supports blur or custom opacity is active
    if (glassIsCustom) {
      applyGlassCssVariables(cardStyle, glassSettings, undefined, {
        supportsBlur: activeMaterial.supportsBlur,
        supportsCustomization: true,
      });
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
      const canonical = resolveFixedDesignSystemStyle(resolveCardStyleDark(nextStyle));
      setCardStyleState((prev) => (prev === canonical ? prev : canonical));
    };
    const handleMaterialSync = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (typeof detail === 'string' && isValidMaterialId(detail)) {
        materialIdRef.current = detail;
        setMaterialIdState((prev) => (prev === detail ? prev : detail));
      }
    };
    const handleGlobalConfigSync = (e: Event) => {
      const detail = (e as CustomEvent<GlobalDesignConfig>).detail;
      if (detail && typeof detail === 'object') {
        setGlobalDesignConfigState(detail);
      } else {
        setGlobalDesignConfigState(readGlobalDesignConfig());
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
    const handleCornerRadiusSync = (e: Event) => {
      const detail = (e as CustomEvent<number>).detail;
      if (typeof detail === 'number' && Number.isFinite(detail)) {
        const clamped = clampCornerRadius(detail);
        setGlobalDesignConfigState((prev) => {
          if (prev.cornerRadius.global === clamped) return prev;
          return {
            ...prev,
            cornerRadius: {
              ...prev.cornerRadius,
              global: clamped,
              headerBottom: clamped,
              footerTop: clamped,
            },
          };
        });
      }
    };
    const handleWaveMotionSync = (e: Event) => {
      const detail = (e as CustomEvent<WaveMotionMode>).detail;
      const valid = sanitizeWaveMotion(detail);
      if (detail === valid) {
        setGlobalDesignConfigState((prev) =>
          prev.effects.waveMotion === valid ? prev : { ...prev, effects: { ...prev.effects, waveMotion: valid } }
        );
      }
    };
    const handleCustomSurfaceSync = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (typeof detail === 'string') {
        setGlobalDesignConfigState((prev) =>
          prev.brandColors.customSurfaceColor === detail
            ? prev
            : { ...prev, brandColors: { ...prev.brandColors, customSurfaceColor: detail } }
        );
      }
    };
    const handleCustomPrimarySync = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (typeof detail === 'string') {
        setGlobalDesignConfigState((prev) =>
          prev.brandColors.customPrimaryColor === detail
            ? prev
            : { ...prev, brandColors: { ...prev.brandColors, customPrimaryColor: detail } }
        );
      }
    };
    const handleCardEffectSync = (e: Event) => {
      const detail = (e as CustomEvent<CardEffectMode>).detail;
      const valid = sanitizeCardEffect(detail);
      if (detail === valid) {
        setGlobalDesignConfigState((prev) =>
          prev.effects.cardEffect === valid ? prev : { ...prev, effects: { ...prev.effects, cardEffect: valid } }
        );
      }
    };
    window.addEventListener(WALLPAPER_SYNC_EVENT, handleSync);
    window.addEventListener(CARD_STYLE_SYNC_EVENT, handleCardStyleSync);
    window.addEventListener(MATERIAL_SYNC_EVENT, handleMaterialSync);
    window.addEventListener(GLOBAL_DESIGN_CONFIG_SYNC_EVENT, handleGlobalConfigSync);
    window.addEventListener(AUTO_TIME_THEME_SYNC_EVENT, handleAutoTimeThemeSync);
    window.addEventListener(COLOR_SCHEME_MODE_SYNC_EVENT, handleColorSchemeModeSync);
    window.addEventListener(GLOBAL_CORNER_RADIUS_SYNC_EVENT, handleCornerRadiusSync);
    window.addEventListener(WAVE_MOTION_SYNC_EVENT, handleWaveMotionSync);
    window.addEventListener(CUSTOM_SURFACE_COLOR_SYNC_EVENT, handleCustomSurfaceSync);
    window.addEventListener(CUSTOM_PRIMARY_COLOR_SYNC_EVENT, handleCustomPrimarySync);
    window.addEventListener(CARD_EFFECT_SYNC_EVENT, handleCardEffectSync);
    return () => {
      window.removeEventListener(WALLPAPER_SYNC_EVENT, handleSync);
      window.removeEventListener(CARD_STYLE_SYNC_EVENT, handleCardStyleSync);
      window.removeEventListener(MATERIAL_SYNC_EVENT, handleMaterialSync);
      window.removeEventListener(GLOBAL_DESIGN_CONFIG_SYNC_EVENT, handleGlobalConfigSync);
      window.removeEventListener(AUTO_TIME_THEME_SYNC_EVENT, handleAutoTimeThemeSync);
      window.removeEventListener(COLOR_SCHEME_MODE_SYNC_EVENT, handleColorSchemeModeSync);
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
    const expectedDefaultId = getDefaultWallpaperIdForMaterial(materialId, isDark);
    if (
      activeWallpaper.type === 'image' &&
      !activeWallpaper.isCustom &&
      isInterfaceDefaultWallpaperId(activeWallpaper.id) &&
      activeWallpaper.id === expectedDefaultId
    ) {
      activeWpToRender = getDefaultWallpaperForMaterial(materialId, isDark);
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
  }, [activeWallpaper, cardStyle, isDark, materialId]);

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
    const isInterfaceDefault =
      isInterfaceDefaultWallpaperId(nextWp.id) && !nextWp.isCustom;
    const isManualCustom = !isInterfaceDefault;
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
      const targetStyle = resolveFixedDesignSystemStyle(matchesDark);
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
      const nextGlass = clampGlassSettings(
        { ...globalDesignConfig.glass, ...patch },
        DEFAULT_GLOBAL_GLASS_SETTINGS
      );
      const updated = patchGlobalDesignConfig({ glass: nextGlass });
      setGlobalDesignConfigState(updated);
      patchThemeCustomizationForId(mode, {
        cardOpacity:
          nextGlass.cardOpacity === DEFAULT_GLOBAL_GLASS_SETTINGS.cardOpacity
            ? undefined
            : nextGlass.cardOpacity,
        blurIntensity:
          nextGlass.blurIntensity === DEFAULT_GLOBAL_GLASS_SETTINGS.blurIntensity
            ? undefined
            : nextGlass.blurIntensity,
      });
      const nextMap: GlassCustomizationMap = { [mode]: nextGlass };
      persistGlassCustomizationsMap(nextMap);
      window.dispatchEvent(new CustomEvent(GLASS_CUSTOMIZATION_SYNC_EVENT, { detail: nextMap }));
    },
    [cardStyle, globalDesignConfig.glass]
  );

  const resetGlassSettings = useCallback(
    (targetMode?: CardStyleMode) => {
      const mode = targetMode || cardStyle;
      const updated = patchGlobalDesignConfig({ glass: { ...DEFAULT_GLOBAL_GLASS_SETTINGS } });
      setGlobalDesignConfigState(updated);
      patchThemeCustomizationForId(mode, {
        cardOpacity: undefined,
        blurIntensity: undefined,
      });
      persistGlassCustomizationsMap({});
      window.dispatchEvent(new CustomEvent(GLASS_CUSTOMIZATION_SYNC_EVENT, { detail: {} }));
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
