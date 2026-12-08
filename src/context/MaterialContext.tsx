import React, { ReactNode } from 'react';
import { useThemeContext } from './ThemeContext';
import { getAllMaterialPresets } from '../config/ui/materialRegistry';
import type {
  MaterialAppearance,
  MaterialId,
  MaterialPreset,
  ResolvedMaterialResult,
} from '../config/ui/material.types';

export interface MaterialContextValue {
  materialId: MaterialId;
  materialAppearance: MaterialAppearance;
  activeMaterial: ResolvedMaterialResult;
  materials: readonly MaterialPreset[];
  setMaterial: (id: MaterialId) => void;
  resetMaterial: () => void;
  isDark: boolean;
  setMaterialAppearance: (appearance: MaterialAppearance) => void;
  toggleMaterialAppearance: (targetDark?: boolean) => void;
}

/**
 * Pass-through wrapper preserved for ergonomic composition without duplicating
 * React Context state. The single authoritative UMS Material state lives inside
 * ThemeProvider (eliminating any risk of duplicate Material Engines).
 */
export const MaterialProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  return <>{children}</>;
};

/**
 * Primary hook for consuming the Universal Material System (UMS) across any
 * component (Material Studio, Footer Quick Selector, or custom surfaces).
 */
export function useMaterial(): MaterialContextValue {
  const {
    materialId,
    materialAppearance,
    activeMaterial,
    setMaterial,
    resetMaterial,
    isDark,
    toggleLightDark,
  } = useThemeContext();

  const materials = getAllMaterialPresets();

  const setMaterialAppearance = (appearance: MaterialAppearance) => {
    toggleLightDark(appearance === 'dark');
  };

  return {
    materialId,
    materialAppearance,
    activeMaterial,
    materials,
    setMaterial,
    resetMaterial,
    isDark,
    setMaterialAppearance,
    toggleMaterialAppearance: toggleLightDark,
  };
}
