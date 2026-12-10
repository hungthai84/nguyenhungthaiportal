import {
  ACTIVE_THEME_MODES,
  DELETED_THEME_MIGRATION_MAP,
} from './themeMigration.ts';
import { resolveCounterpart, resolveTheme } from './themeResolver.ts';
import {
  ACTIVE_WALLPAPER_STORAGE_KEY_REF,
  DEFAULT_UI_SEED_KEY,
  GLOBAL_DESIGN_CONFIG_STORAGE_KEY,
  THEME_STORAGE_KEY,
} from './themePersistence.ts';
import {
  ADAPTIVE_ACCENT_STORAGE_KEY,
  CARD_STYLE_STORAGE_KEY,
  COLOR_SCHEME_MODE_STORAGE_KEY,
  DEFAULT_CARD_STYLE,
  DEFAULT_CORNER_RADIUS,
  MAX_CORNER_RADIUS,
  MIN_CORNER_RADIUS,
  THEME_CORNER_RADIUS_STORAGE_KEY,
  WALLPAPER_MANUAL_STORAGE_KEY,
  WALLPAPER_OVERLAY_STORAGE_KEY,
} from './themeTokens.ts';
import {
  BUILT_IN_MATERIAL_IDS,
  DEFAULT_MATERIAL_ID,
  MATERIAL_STORAGE_KEY,
} from './materialTokens.ts';
import { getAllMaterialPresets } from './materialRegistry.ts';
import { mapLegacyThemeToMaterialId } from './materialResolver.ts';

/**
 * Historical short/localized alias fallbacks preserved for zero-FOUC first-paint boot.
 * Authoritative mappings from DELETED_THEME_MIGRATION_MAP always take precedence.
 */
const HISTORICAL_BOOT_ALIASES: Record<string, string> = {
  'soft-indigo': 'light-cowhide-leather',
  'dark-soft-indigo': 'cowhide-leather',
  'guong-da-sac': 'light-cowhide-leather',
  'guong-da-sac-sang': 'light-cowhide-leather',
  'guong-don-sac': 'light-cowhide-leather',
  'guong-da-sac-toi': 'cowhide-leather',
  'iceblueneu': 'light-cowhide-leather',
  'darkiceblueneu': 'cowhide-leather',
  'da-thuoc': 'cowhide-leather',
  'da-ca-sau-trang': 'light-cowhide-leather',
  'da-den': 'cowhide-leather',
  'da-bo': 'cowhide-leather',
  'noi-khoi-kinh-mo': 'light-cowhide-leather',
  'flat-soft': 'light-cowhide-leather',
  'dark-flat-soft': 'cowhide-leather',
  'dark-luxury': 'cowhide-leather',
  'minimalism': 'light-cowhide-leather',
  'bento-multicolor': 'light-cowhide-leather',
};

export interface ThemeBootPayload {
  defaultTheme: string;
  defaultMaterial: string;
  seedKey: string;
  storageKeys: {
    themeStorage: string;
    materialStorage: string;
    globalDesignConfig: string;
    style: string;
    scheme: string;
    wallpaper: string;
    wallpaperManual: string;
    overlay: string;
    adaptive: string;
    themeCornerRadius: string;
  };
  validStyles: string[];
  validMaterials: string[];
  blurCapableMaterials: string[];
  legacyMaterialMap: Record<string, string>;
  aliasMap: Record<string, string>;
  darkThemes: string[];
  colorThemes: string[];
  flatThemes: string[];
  toDarkMap: Record<string, string>;
  toLightMap: Record<string, string>;
  effectMap: Record<string, string>;
  surfaceKindMap: Record<string, string>;
  defaultRadius: number;
  minRadius: number;
  maxRadius: number;
}

export function buildThemeBootPayload(): ThemeBootPayload {
  const validStyles = [...ACTIVE_THEME_MODES];
  const allMaterials = getAllMaterialPresets();
  const validMaterials = allMaterials.length > 0
    ? allMaterials.map((m) => m.id)
    : [...BUILT_IN_MATERIAL_IDS];
  const blurCapableMaterials = allMaterials
    .filter((m) => m.light.supportsBlur || m.dark.supportsBlur)
    .map((m) => m.id);
  const aliasMap: Record<string, string> = {
    ...HISTORICAL_BOOT_ALIASES,
    ...DELETED_THEME_MIGRATION_MAP,
  };
  const legacyMaterialMap: Record<string, string> = {};
  for (const id of validStyles) {
    legacyMaterialMap[id] = mapLegacyThemeToMaterialId(id);
  }
  for (const aliasKey of Object.keys(aliasMap)) {
    legacyMaterialMap[aliasKey] = mapLegacyThemeToMaterialId(aliasKey);
  }

  const darkThemes: string[] = [];
  const colorThemes: string[] = [];
  const flatThemes: string[] = [];
  const toDarkMap: Record<string, string> = {};
  const toLightMap: Record<string, string> = {};
  const effectMap: Record<string, string> = {};
  const surfaceKindMap: Record<string, string> = {};

  for (const id of validStyles) {
    const resolved = resolveTheme(id);

    if (resolved.isDark) {
      darkThemes.push(id);
    }
    if (resolved.mechanism === 'color') {
      colorThemes.push(id);
    }
    if (resolved.surfaceDepth === 'flat') {
      flatThemes.push(id);
    }

    const darkCounterpart = resolveCounterpart(id, true);
    const lightCounterpart = resolveCounterpart(id, false);
    if (darkCounterpart && darkCounterpart !== id) {
      toDarkMap[id] = darkCounterpart;
    }
    if (lightCounterpart && lightCounterpart !== id) {
      toLightMap[id] = lightCounterpart;
    }

    effectMap[id] = resolved.effectId;
    surfaceKindMap[id] = resolved.effect.surfaceKind;
  }

  return {
    defaultTheme: DEFAULT_CARD_STYLE,
    defaultMaterial: DEFAULT_MATERIAL_ID,
    seedKey: DEFAULT_UI_SEED_KEY,
    storageKeys: {
      themeStorage: THEME_STORAGE_KEY,
      materialStorage: MATERIAL_STORAGE_KEY,
      globalDesignConfig: GLOBAL_DESIGN_CONFIG_STORAGE_KEY,
      style: CARD_STYLE_STORAGE_KEY,
      scheme: COLOR_SCHEME_MODE_STORAGE_KEY,
      wallpaper: ACTIVE_WALLPAPER_STORAGE_KEY_REF,
      wallpaperManual: WALLPAPER_MANUAL_STORAGE_KEY,
      overlay: WALLPAPER_OVERLAY_STORAGE_KEY,
      adaptive: ADAPTIVE_ACCENT_STORAGE_KEY,
      themeCornerRadius: THEME_CORNER_RADIUS_STORAGE_KEY,
    },
    validStyles,
    validMaterials,
    blurCapableMaterials,
    legacyMaterialMap,
    aliasMap,
    darkThemes,
    colorThemes,
    flatThemes,
    toDarkMap,
    toLightMap,
    effectMap,
    surfaceKindMap,
    defaultRadius: DEFAULT_CORNER_RADIUS,
    minRadius: MIN_CORNER_RADIUS,
    maxRadius: MAX_CORNER_RADIUS,
  };
}

export function buildThemeBootInlineScript(): string {
  const payload = buildThemeBootPayload();
  // Escape closing script tags safely in serialized JSON
  const serialized = JSON.stringify(payload).replace(/<\/script/gi, '<\\/script');

  return `(function(){try{var CFG=${serialized};var DEFAULT_THEME=CFG.defaultTheme;var K=CFG.storageKeys;var SEED_KEY=CFG.seedKey;if(localStorage.getItem(SEED_KEY)!=='1'){localStorage.setItem(SEED_KEY,'1');}var v3=null;try{var rawV3=localStorage.getItem(K.themeStorage);if(rawV3){var parsedV3=JSON.parse(rawV3);if(parsedV3&&typeof parsedV3==='object'){v3=parsedV3;}}}catch(e0){}var rawStyle=(v3&&typeof v3.activeThemeId==='string')?v3.activeThemeId:(localStorage.getItem(K.style)||localStorage.getItem('hungthai_card_style'));var trimmed=rawStyle?String(rawStyle).trim():'';var lower=trimmed.toLowerCase();var legacyStyle=trimmed;if(CFG.validStyles.indexOf(legacyStyle)===-1){if(CFG.aliasMap[trimmed]){legacyStyle=CFG.aliasMap[trimmed];}else if(CFG.validStyles.indexOf(lower)!==-1){legacyStyle=lower;}else if(CFG.aliasMap[lower]){legacyStyle=CFG.aliasMap[lower];}else if(lower.slice(-5)==='-dark'){var stripped=lower.slice(0,-5);if(CFG.validStyles.indexOf(stripped)!==-1){legacyStyle=stripped;}else if(CFG.aliasMap[stripped]){legacyStyle=CFG.aliasMap[stripped];}}}if(!legacyStyle||CFG.validStyles.indexOf(legacyStyle)===-1){legacyStyle=DEFAULT_THEME;}var rawMat=null;try{rawMat=localStorage.getItem(K.materialStorage);}catch(eMat){}var matTrim=rawMat?String(rawMat).trim().toLowerCase():'';var materialId=(matTrim&&CFG.validMaterials.indexOf(matTrim)!==-1)?matTrim:(CFG.legacyMaterialMap[legacyStyle]||CFG.legacyMaterialMap[lower]||CFG.defaultMaterial);if(CFG.validMaterials.indexOf(materialId)===-1){materialId=CFG.defaultMaterial;}var rawScheme=null;try{rawScheme=localStorage.getItem(K.scheme);}catch(eSch){}var storedScheme=(rawScheme==='light'||rawScheme==='dark'||rawScheme==='system')?rawScheme:(v3&&(v3.colorSchemeMode==='light'||v3.colorSchemeMode==='dark'||v3.colorSchemeMode==='system')?v3.colorSchemeMode:null);var sysDark=false;try{sysDark=Boolean(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches);}catch(eMq){}var isDarkInit=storedScheme==='dark'?true:storedScheme==='light'?false:storedScheme==='system'?sysDark:(CFG.darkThemes.indexOf(legacyStyle)!==-1);var schemeMode=storedScheme||(isDarkInit?'dark':'light');var cardStyle=legacyStyle;if(isDarkInit&&CFG.toDarkMap[cardStyle]){cardStyle=CFG.toDarkMap[cardStyle];}else if(!isDarkInit&&CFG.toLightMap[cardStyle]){cardStyle=CFG.toLightMap[cardStyle];}if(!cardStyle||CFG.validStyles.indexOf(cardStyle)===-1){cardStyle=isDarkInit?'dong-son-bronze':'light-dong-son-bronze';}var root=document.documentElement;var mechanism=CFG.colorThemes.indexOf(cardStyle)!==-1?'color':(isDarkInit?'dark':'light');root.setAttribute('data-theme-id',cardStyle);root.setAttribute('data-theme-appearance',mechanism);root.setAttribute('data-card-style',cardStyle);root.setAttribute('data-color-scheme-mode',schemeMode);root.setAttribute('data-theme-mechanism',mechanism);if(CFG.effectMap[cardStyle]){root.setAttribute('data-theme-effect',CFG.effectMap[cardStyle]);}if(CFG.surfaceKindMap[cardStyle]){root.setAttribute('data-surface-kind',CFG.surfaceKindMap[cardStyle]);}root.style.colorScheme=isDarkInit?'dark':'light';if(isDarkInit){root.classList.add('dark');root.setAttribute('data-theme',cardStyle);root.setAttribute('data-theme-mode','dark');}else{root.classList.remove('dark');root.setAttribute('data-theme',cardStyle);root.setAttribute('data-theme-mode','light');}var resolvedSurface=CFG.flatThemes.indexOf(cardStyle)!==-1?'flat':'depth';root.setAttribute('data-surface-depth',resolvedSurface);root.removeAttribute('data-layer-depth');root.setAttribute('data-ums','active');root.setAttribute('data-material-id',materialId);root.setAttribute('data-material-appearance',isDarkInit?'dark':'light');root.setAttribute('data-material-blur-capable',CFG.blurCapableMaterials.indexOf(materialId)!==-1?'true':'false');var customRadius=CFG.defaultRadius;var foundGlobalRadius=false;try{var rawGdc=localStorage.getItem(K.globalDesignConfig);if(rawGdc){var gdc=JSON.parse(rawGdc);var gRad=gdc&&gdc.cornerRadius&&gdc.cornerRadius.global;if(typeof gRad==='number'&&isFinite(gRad)){customRadius=Math.min(CFG.maxRadius,Math.max(CFG.minRadius,Math.round(gRad)));foundGlobalRadius=true;}}}catch(eGdc){}if(!foundGlobalRadius){try{var v3Radius=v3&&v3.customizations&&(v3.customizations[cardStyle]&&v3.customizations[cardStyle].cornerRadius!==undefined?v3.customizations[cardStyle].cornerRadius:(v3.customizations[legacyStyle]&&v3.customizations[legacyStyle].cornerRadius));if(v3Radius!==undefined&&v3Radius!==null){var numV3Radius=Number(v3Radius);if(isFinite(numV3Radius)){customRadius=Math.min(CFG.maxRadius,Math.max(CFG.minRadius,Math.round(numV3Radius)));}}else{var rawRadiusMap=localStorage.getItem(K.themeCornerRadius);if(rawRadiusMap){var parsedRadiusMap=JSON.parse(rawRadiusMap);var mapVal=parsedRadiusMap&&(parsedRadiusMap[cardStyle]!==undefined?parsedRadiusMap[cardStyle]:parsedRadiusMap[legacyStyle]);if(mapVal!==undefined&&mapVal!==null){var numRadius=Number(mapVal);if(isFinite(numRadius)){customRadius=Math.min(CFG.maxRadius,Math.max(CFG.minRadius,Math.round(numRadius)));}}}}}catch(e2){}}var radiusPx=customRadius+'px';var headerShape='0px 0px '+radiusPx+' '+radiusPx;var footerShape=radiusPx+' '+radiusPx+' 0px 0px';root.setAttribute('data-shell-corners-locked','true');root.style.setProperty('--radius-global',radiusPx);root.style.setProperty('--radius-main',radiusPx);root.style.setProperty('--radius-card',radiusPx);root.style.setProperty('--radius-subcard',radiusPx);root.style.setProperty('--radius-primary-surface',radiusPx);root.style.setProperty('--surface-radius-main',radiusPx);root.style.setProperty('--surface-radius-header',radiusPx);root.style.setProperty('--radius-header',radiusPx);root.style.setProperty('--radius-header-shape',headerShape);root.style.setProperty('--radius-header-tl','0px');root.style.setProperty('--radius-header-tr','0px');root.style.setProperty('--radius-header-bl',radiusPx);root.style.setProperty('--radius-header-br',radiusPx);root.style.setProperty('--surface-radius-footer',radiusPx);root.style.setProperty('--radius-footer',radiusPx);root.style.setProperty('--radius-footer-shape',footerShape);root.style.setProperty('--radius-footer-tl',radiusPx);root.style.setProperty('--radius-footer-tr',radiusPx);root.style.setProperty('--radius-footer-bl','0px');root.style.setProperty('--radius-footer-br','0px');root.style.setProperty('--wallpaper-bg-blur','0px');root.style.setProperty('--wallpaper-bg-dim','0');root.style.setProperty('--wallpaper-bg-scale','1');var fontScale=1;try{var rawFs=localStorage.getItem('hungthai_font_scale_v1');if(rawFs){var parsedFs=parseFloat(rawFs);if(isFinite(parsedFs)&&parsedFs>0){var ratio=parsedFs>10?parsedFs/100:parsedFs;fontScale=Math.round(Math.min(1.15,Math.max(0.9,ratio))*100)/100;}}}catch(e3){}root.style.setProperty('--font-scale',String(fontScale));if(fontScale!==1){root.setAttribute('data-font-scale',String(Math.round(fontScale*100)));}else{root.removeAttribute('data-font-scale');}root.style.zoom='';}catch(e){}})();`;
}

export const THEME_BOOT_SCRIPT_MARKER = '<!-- __THEME_BOOT_SCRIPT__ -->';

export function injectThemeBootScriptIntoHtml(html: string): string {
  const scriptTag = `<script id="theme-boot-sync">${buildThemeBootInlineScript()}</script>`;
  if (html.includes(THEME_BOOT_SCRIPT_MARKER)) {
    return html.replace(THEME_BOOT_SCRIPT_MARKER, scriptTag);
  }
  const existingPattern = /<script\s+id="theme-boot-sync"[^>]*>[\s\S]*?<\/script>/i;
  if (existingPattern.test(html)) {
    return html.replace(existingPattern, scriptTag);
  }
  return html.replace('</head>', `    ${scriptTag}\n  </head>`);
}
