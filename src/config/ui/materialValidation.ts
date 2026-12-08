import type {
  MaterialAppearancePreset,
  MaterialCssVarMap,
  MaterialId,
  MaterialPreset,
  MaterialValidationResult,
} from './material.types.ts';
import {
  DEFAULT_MATERIAL_ID,
  FORBIDDEN_MATERIAL_CSS_VARS,
  MATERIAL_SURFACE_ROLES,
} from './materialTokens.ts';
import { getAllMaterialPresets, getMaterialPreset } from './materialRegistry.ts';

const FORBIDDEN_SET = new Set<string>(FORBIDDEN_MATERIAL_CSS_VARS);

export function isValidMaterialId(value: unknown): value is MaterialId {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return Boolean(getMaterialPreset(trimmed));
}

export function sanitizeMaterialId(
  value: unknown,
  fallback: MaterialId = DEFAULT_MATERIAL_ID
): MaterialId {
  if (typeof value === 'string') {
    const trimmed = value.trim().toLowerCase();
    if (getMaterialPreset(trimmed)) {
      return trimmed as MaterialId;
    }
    const exact = value.trim();
    if (getMaterialPreset(exact)) {
      return exact as MaterialId;
    }
  }
  return isValidMaterialId(fallback) ? fallback : DEFAULT_MATERIAL_ID;
}

function validateAppearancePreset(
  label: 'light' | 'dark',
  tokens: MaterialAppearancePreset | undefined,
  errors: string[]
): void {
  if (!tokens) {
    errors.push(`Missing ${label} appearance tokens`);
    return;
  }
  if (!tokens.baseColor) errors.push(`${label}.baseColor is required`);
  if (!tokens.borderColor) errors.push(`${label}.borderColor is required`);
  if (!tokens.previewBackground) errors.push(`${label}.previewBackground is required`);
  if (!Array.isArray(tokens.previewSwatches) || tokens.previewSwatches.length !== 3) {
    errors.push(`${label}.previewSwatches must contain exactly 3 swatches`);
  }
  if (!tokens.surfaces) {
    errors.push(`${label}.surfaces map is required`);
  } else {
    for (const role of MATERIAL_SURFACE_ROLES) {
      const roleTokens = tokens.surfaces[role];
      if (!roleTokens) {
        errors.push(`${label}.surfaces.${role} is missing`);
        continue;
      }
      if (!roleTokens.background) {
        errors.push(`${label}.surfaces.${role}.background is required`);
      }
      if (!roleTokens.borderColor) {
        errors.push(`${label}.surfaces.${role}.borderColor is required`);
      }
      if (typeof roleTokens.textureOpacity !== 'number' || roleTokens.textureOpacity < 0 || roleTokens.textureOpacity > 1) {
        errors.push(`${label}.surfaces.${role}.textureOpacity must be between 0 and 1`);
      }
    }
  }
  if (!tokens.lighting?.rimHighlight) errors.push(`${label}.lighting.rimHighlight is required`);
  if (!tokens.reflection?.insetReflection) errors.push(`${label}.reflection.insetReflection is required`);
  if (!tokens.shadow?.shell || !tokens.shadow?.card || !tokens.shadow?.subcard || !tokens.shadow?.floating) {
    errors.push(`${label}.shadow hierarchy is incomplete`);
  }
  if (!tokens.texture || typeof tokens.texture.opacity !== 'number') {
    errors.push(`${label}.texture specification is incomplete`);
  }
  if (!tokens.interaction?.hoverBorderColor) {
    errors.push(`${label}.interaction.hoverBorderColor is required`);
  }
}

export function validateMaterialPreset(preset: MaterialPreset): MaterialValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!preset || typeof preset !== 'object') {
    return { valid: false, materialId: 'unknown', errors: ['Preset must be an object'], warnings };
  }

  if (!preset.id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(preset.id)) {
    errors.push(`Invalid material id "${preset.id}" (expected kebab-case)`);
  }
  if (!preset.nameVi?.trim()) errors.push('nameVi is required');
  if (!preset.nameEn?.trim()) errors.push('nameEn is required');
  if (!preset.descriptionVi?.trim()) errors.push('descriptionVi is required');
  if (!preset.descriptionEn?.trim()) errors.push('descriptionEn is required');

  validateAppearancePreset('light', preset.light, errors);
  validateAppearancePreset('dark', preset.dark, errors);

  if (preset.light && preset.dark) {
    if (preset.light.baseColor === preset.dark.baseColor) {
      warnings.push('Light and Dark baseColor are identical; verify appearance contrast.');
    }
    if (preset.light.surfaces?.main?.background === preset.dark.surfaces?.main?.background) {
      errors.push('Light and Dark main surface backgrounds must be distinct.');
    }
  }

  return {
    valid: errors.length === 0,
    materialId: preset.id || 'unknown',
    errors,
    warnings,
  };
}

export function validateMaterialRegistry(): {
  valid: boolean;
  count: number;
  results: MaterialValidationResult[];
  errors: string[];
} {
  const presets = getAllMaterialPresets();
  const results = presets.map((preset) => validateMaterialPreset(preset));
  const errors = results.flatMap((r) => r.errors.map((e) => `[${r.materialId}] ${e}`));
  return {
    valid: errors.length === 0 && presets.length >= 10,
    count: presets.length,
    results,
    errors,
  };
}

/**
 * Verifies that a Material CSS variable map does NOT emit or mutate any
 * Fixed Design System brand, typography, layout, border-radius, or wallpaper token.
 */
export function findForbiddenBrandMutations(vars: MaterialCssVarMap): string[] {
  const violations: string[] = [];
  for (const prop of Object.keys(vars)) {
    if (FORBIDDEN_SET.has(prop)) {
      violations.push(prop);
    }
  }
  return violations;
}

export function assertNoBrandTokenMutation(vars: MaterialCssVarMap): void {
  const violations = findForbiddenBrandMutations(vars);
  if (violations.length > 0) {
    throw new Error(
      `Material Engine attempted to mutate Fixed Design System tokens: ${violations.join(', ')}`
    );
  }
}
