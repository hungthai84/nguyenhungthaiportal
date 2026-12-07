import type { ActiveCardStyleMode, CardStyleMode } from './theme.types.ts';
import { ACTIVE_THEME_MODES, LEGACY_DELETED_THEME_IDS } from './themeMigration.ts';

export const LOCKED_SHELL_CORNER_POLICY = Object.freeze({
  header: Object.freeze({
    topLeft: '0px',
    topRight: '0px',
    bottomLeft: 'theme-custom',
    bottomRight: 'theme-custom',
  }),
  footer: Object.freeze({
    topLeft: 'theme-custom',
    topRight: 'theme-custom',
    bottomLeft: '0px',
    bottomRight: '0px',
  }),
});

export type LockedShellCornerPolicy = typeof LOCKED_SHELL_CORNER_POLICY;

export interface LockedShellCornerRadiusCss {
  headerTopLeft: string;
  headerTopRight: string;
  headerBottomLeft: string;
  headerBottomRight: string;
  headerRadius: string;
  footerTopLeft: string;
  footerTopRight: string;
  footerBottomLeft: string;
  footerBottomRight: string;
  footerRadius: string;
}

export function getLockedShellCornerRadiusCss(radiusPx: string): LockedShellCornerRadiusCss {
  return {
    headerTopLeft: '0px',
    headerTopRight: '0px',
    headerBottomLeft: radiusPx,
    headerBottomRight: radiusPx,
    headerRadius: `0px 0px ${radiusPx} ${radiusPx}`,
    footerTopLeft: radiusPx,
    footerTopRight: radiusPx,
    footerBottomLeft: '0px',
    footerBottomRight: '0px',
    footerRadius: `${radiusPx} ${radiusPx} 0px 0px`,
  };
}

export const ALL_THEME_STYLE_MODES: CardStyleMode[] = [];

export const THEME_LOCKED_SHELL_CORNERS: Record<CardStyleMode, LockedShellCornerPolicy> =
  {} as Record<CardStyleMode, LockedShellCornerPolicy>;

export function syncShellCornerPolicyModes(activeModes: readonly ActiveCardStyleMode[]): void {
  const seen = new Set<CardStyleMode>();
  ALL_THEME_STYLE_MODES.length = 0;

  for (const key of Object.keys(THEME_LOCKED_SHELL_CORNERS)) {
    delete THEME_LOCKED_SHELL_CORNERS[key as CardStyleMode];
  }

  for (const mode of [...activeModes, ...LEGACY_DELETED_THEME_IDS]) {
    if (!seen.has(mode)) {
      seen.add(mode);
      ALL_THEME_STYLE_MODES.push(mode);
      THEME_LOCKED_SHELL_CORNERS[mode] = LOCKED_SHELL_CORNER_POLICY;
    }
  }
}

syncShellCornerPolicyModes(ACTIVE_THEME_MODES);

export function getThemeLockedShellCornerPolicy(style?: CardStyleMode): LockedShellCornerPolicy {
  if (style && THEME_LOCKED_SHELL_CORNERS[style]) {
    return THEME_LOCKED_SHELL_CORNERS[style];
  }
  return LOCKED_SHELL_CORNER_POLICY;
}
