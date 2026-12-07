const ANIMATED_SCENE_WALLPAPER_IDS = new Set<string>([
  'css-prism-wave-flow',
  'css-sky-rising-bubbles',
  'css-cosmic-bokeh-beams',
  'css-interactive-liquid-blobs',
  'css-mountain-cloud-layers',
  'css-pastel-hsl-particles',
  'css-teal-violet-aurora',
  'css-cyan-xo-motion',
  'css-confetti-floating-balls',
]);

export function isAnimatedSceneWallpaper(id?: string | null): boolean {
  return Boolean(id && ANIMATED_SCENE_WALLPAPER_IDS.has(id));
}
