/**
 * Vite-bundled local texture and preview image assets for Universal Material System.
 * Isolated from pure TypeScript registry/resolver modules so Node-based unit tests
 * (tsx --test) can import materialRegistry/materialResolver without image loader errors.
 */
import dongSonBronzeLight from '@/assets/images/dong_son_bronze_light_1796823190347.jpg';
import dongSonBronzeDark from '@/assets/images/dong_son_bronze_dark_1796823188280.jpg';
import wpLiquidGlass from '@/assets/images/wp_liquid_glass_1795447886339.jpg';
import darkRainbowGlassWallpaper from '@/assets/images/wallpaper_dark_rainbow_glass_clean_1795175810945.jpg';
import wpMicaFluent from '@/assets/images/mica_fluent_bloom_light_1796773443442.jpg';
import wpMicaFluentDark from '@/assets/images/mica_fluent_bloom_dark_1796773455825.jpg';
import porcelainMacro from '@/assets/images/porcelain_glaze_light_1796774963873.jpg';
import porcelainBg from '@/assets/images/porcelain_glaze_dark_1796774964649.jpg';
import wpPorcelainCeramic from '@/assets/images/porcelain_glaze_light_1796774963873.jpg';
import wpCowhideLeather from '@/assets/images/wp_cowhide_leather_1796588920336.jpg';
import wpCowhideLeatherDark from '@/assets/images/cowhide_leather_dark_wallpaper_1796783187880.jpg';
import cowhideLeatherDarkMacro from '@/assets/images/cowhide_leather_dark_texture_1796783177305.jpg';
import walnutMacro from '@/assets/images/walnut_wood_texture_macro_1796664717888.jpg';
import walnutBg from '@/assets/images/walnut_wood_grain_bg_1795551578186.jpg';
import metalLightFlat from '@/assets/images/metal_surface_platinum_flat_1796661900618.jpg';
import metalDarkFlat from '@/assets/images/metal_surface_black_flat_1796661899380.jpg';
import wpBrushedMetal from '@/assets/images/wp_brushed_metal_1796588915857.jpg';
import velvetLightTexture from '@/assets/images/velvet_texture_light_1796661196789.jpg';
import velvetDarkTexture from '@/assets/images/velvet_texture_dark_1796661198909.jpg';
import wpVelvetFabric from '@/assets/images/wp_velvet_fabric_1796588917854.jpg';
import wpMarbleStone from '@/assets/images/wp_marble_stone_1796588918840.jpg';
import wpFlatSoftUi from '@/assets/images/wp_flat_soft_ui_1795447887016.jpg';
import wpDarkFlatSoftUi from '@/assets/images/wp_dark_flat_soft_ui_1795447886342.jpg';
import wpBentoLight from '@/assets/images/bento_grid_light_wallpaper_1796924164991.jpg';
import wpBentoDark from '@/assets/images/bento_grid_dark_wallpaper_1796924165919.jpg';
import wpSoftPlasticLight from '@/assets/images/soft_plastic_light_wallpaper_1796924167883.jpg';
import wpSoftPlasticDark from '@/assets/images/soft_plastic_dark_wallpaper_1796924167687.jpg';
import wpMirrorLight from '@/assets/images/mirror_light_wallpaper_1796932683866.jpg';
import wpMirrorDark from '@/assets/images/mirror_dark_wallpaper_1796932684830.jpg';
import type { MaterialMediaAssetKey } from './material.types';

export const MATERIAL_MEDIA_URL_BY_KEY: Record<MaterialMediaAssetKey, string> = {
  'dong-son-bronze-light': dongSonBronzeLight,
  'dong-son-bronze-dark': dongSonBronzeDark,
  'liquid-glass-light': wpLiquidGlass,
  'liquid-glass-dark': darkRainbowGlassWallpaper,
  'mica-fluent': wpMicaFluent,
  'mica-fluent-dark': wpMicaFluentDark,
  'porcelain-ceramic-macro': porcelainMacro,
  'porcelain-ceramic-bg': porcelainBg,
  'porcelain-ceramic-preview': wpPorcelainCeramic,
  'cowhide-leather': wpCowhideLeather,
  'cowhide-leather-dark': wpCowhideLeatherDark,
  'cowhide-leather-dark-macro': cowhideLeatherDarkMacro,
  'walnut-wood-macro': walnutMacro,
  'walnut-wood-bg': walnutBg,
  'brushed-metal-light': metalLightFlat,
  'brushed-metal-dark': metalDarkFlat,
  'brushed-metal-preview': wpBrushedMetal,
  'velvet-fabric-light': velvetLightTexture,
  'velvet-fabric-dark': velvetDarkTexture,
  'velvet-fabric-preview': wpVelvetFabric,
  'marble-stone': wpMarbleStone,
  'soft-touch-light': wpFlatSoftUi,
  'soft-touch-dark': wpDarkFlatSoftUi,
  'bento-light': wpBentoLight,
  'bento-dark': wpBentoDark,
  'soft-plastic-light': wpSoftPlasticLight,
  'soft-plastic-dark': wpSoftPlasticDark,
  'mirror-light': wpMirrorLight,
  'mirror-dark': wpMirrorDark,
};

export function getMaterialMediaUrl(key?: MaterialMediaAssetKey): string {
  if (!key) return '';
  return MATERIAL_MEDIA_URL_BY_KEY[key] || '';
}
