import {
  UNIFIED_INTERFACE_THEMES,
  CARD_STYLE_PRESETS_LIST,
  CARD_STYLE_GROUPS,
  CARD_STYLES_MAP,
  VALID_CARD_STYLES,
  getCardStyleProperties,
  getCardStyleConfig,
  getLightDarkCounterpart,
  getThemeForMechanism,
} from '../config/ui/cardStyles';
import type { ThemeFamilyGroupMeta } from '../config/ui/cardStyles';
import {
  CARD_STYLE_STORAGE_KEY,
  COLOR_SCHEME_MODE_STORAGE_KEY,
  COLOR_SCHEME_MODE_SYNC_EVENT,
} from '../config/ui/themeDefaults';
import { CardStyleMode, ColorSchemeMode, SurfaceDepthMode, ThemeMechanismMode } from '../config/ui/theme.types';
import {
  MATERIAL_STORAGE_KEY,
  MATERIAL_SYNC_EVENT,
  DEFAULT_MATERIAL_ID,
  BUILT_IN_MATERIAL_IDS,
} from '../config/ui/materialTokens';
import type {
  BuiltInMaterialId,
  MaterialAppearance,
  MaterialId,
  MaterialPreset,
  ResolvedMaterialResult,
} from '../config/ui/material.types';
import { useThemeContext } from '../context/ThemeContext';
import { useMaterial } from '../context/MaterialContext';

export {
  UNIFIED_INTERFACE_THEMES,
  CARD_STYLE_PRESETS_LIST,
  CARD_STYLE_GROUPS,
  CARD_STYLES_MAP,
  VALID_CARD_STYLES,
  getCardStyleProperties,
  getCardStyleConfig,
  getLightDarkCounterpart,
  getThemeForMechanism,
  CARD_STYLE_STORAGE_KEY,
  COLOR_SCHEME_MODE_STORAGE_KEY,
  COLOR_SCHEME_MODE_SYNC_EVENT,
  MATERIAL_STORAGE_KEY,
  MATERIAL_SYNC_EVENT,
  DEFAULT_MATERIAL_ID,
  BUILT_IN_MATERIAL_IDS,
  useMaterial,
};
export type {
  CardStyleMode,
  ColorSchemeMode,
  SurfaceDepthMode,
  ThemeFamilyGroupMeta,
  ThemeMechanismMode,
  BuiltInMaterialId,
  MaterialAppearance,
  MaterialId,
  MaterialPreset,
  ResolvedMaterialResult,
};

export function useTheme() {
  return useThemeContext();
}
