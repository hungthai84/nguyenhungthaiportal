import wpDongSonBronzeLight from '@/assets/images/dong_son_bronze_light_1796823190347.jpg';
import wpDongSonBronzeDark from '@/assets/images/dong_son_bronze_dark_1796823188280.jpg';
import darkRainbowGlassWallpaper from '@/assets/images/wallpaper_dark_rainbow_glass_clean_1795175810945.jpg';
import walnutWoodWallpaper from '@/assets/images/walnut_wood_grain_bg_1795551578186.jpg';
import deepOceanWallpaper from '@/assets/images/wallpaper_deep_ocean_1795175773255.jpg';
import wpFlatSoftUi from '@/assets/images/wp_flat_soft_ui_1795447887016.jpg';
import wpDarkFlatSoftUi from '@/assets/images/wp_dark_flat_soft_ui_1795447886342.jpg';
import wpLiquidGlass from '@/assets/images/wp_liquid_glass_1795447886339.jpg';
import wpPorcelainCeramicLight from '@/assets/images/porcelain_glaze_light_1796774963873.jpg';
import wpPorcelainCeramicDark from '@/assets/images/porcelain_glaze_dark_1796774964649.jpg';
import wpBrushedMetal from '@/assets/images/wp_brushed_metal_1796588915857.jpg';
import wpVelvetFabric from '@/assets/images/wp_velvet_fabric_1796588917854.jpg';
import wpMarbleStone from '@/assets/images/wp_marble_stone_1796588918840.jpg';
import wpCowhideLeather from '@/assets/images/wp_cowhide_leather_1796588920336.jpg';
import wpCowhideLeatherDark from '@/assets/images/cowhide_leather_dark_wallpaper_1796783187880.jpg';
import wpMicaFluent from '@/assets/images/mica_fluent_bloom_light_1796773443442.jpg';
import wpDarkMicaFluent from '@/assets/images/mica_fluent_bloom_dark_1796773455825.jpg';
import type { ThemeBackgroundSpec, ThemeMediaAssetKey } from './theme.types';

const MEDIA_URL_BY_KEY: Record<ThemeMediaAssetKey, string> = {
  'dong-son-bronze-light': wpDongSonBronzeLight,
  'dong-son-bronze-dark': wpDongSonBronzeDark,
  'dark-liquid-glass': darkRainbowGlassWallpaper,
  'walnut-wood': walnutWoodWallpaper,
  'deep-ocean': deepOceanWallpaper,
  'flat-soft-ui': wpFlatSoftUi,
  'dark-flat-soft-ui': wpDarkFlatSoftUi,
  'liquid-glass': wpLiquidGlass,
  'mica-fluent': wpMicaFluent,
  'dark-mica-fluent': wpDarkMicaFluent,
  'cowhide-leather': wpCowhideLeather,
  'cowhide-leather-dark': wpCowhideLeatherDark,
  'porcelain-ceramic': wpPorcelainCeramicLight,
  'porcelain-ceramic-dark': wpPorcelainCeramicDark,
  'brushed-metal': wpBrushedMetal,
  'velvet-fabric': wpVelvetFabric,
  'marble-stone': wpMarbleStone,
};

export function getThemeMediaUrl(key?: ThemeMediaAssetKey): string {
  if (!key) return '';
  return MEDIA_URL_BY_KEY[key] || '';
}

export function hydrateThemeBackgroundSpec(spec: ThemeBackgroundSpec): ThemeBackgroundSpec {
  if (!spec.mediaKey) return spec;
  const resolved = getThemeMediaUrl(spec.mediaKey);
  if (!resolved) return spec;
  return {
    ...spec,
    imagePath: resolved,
  };
}
