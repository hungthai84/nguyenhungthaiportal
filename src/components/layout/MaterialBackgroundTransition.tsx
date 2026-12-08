import React, { useEffect, useRef, useState } from 'react';
import type { ResolvedMaterialResult } from '@/config/ui/material.types';
import { MATERIAL_TRANSITION_DURATION_MS } from '@/config/ui/materialTokens';
import type { WallpaperPreset } from '@/data/wallpapers';

export interface MaterialBackgroundTransitionProps {
  activeMaterial: ResolvedMaterialResult;
  hasActiveWallpaper: boolean;
  activeWallpaper: WallpaperPreset;
  activeImageUrl: string;
  wallpaperCssStyle: React.CSSProperties;
}

interface SnapshotState {
  material: ResolvedMaterialResult;
  hasActiveWallpaper: boolean;
  wallpaperId: string;
  wallpaperType: WallpaperPreset['type'];
  imageUrl: string;
  cssStyle: React.CSSProperties;
  previewStyle?: React.CSSProperties;
}

interface ActiveTransition {
  key: number;
  from: SnapshotState;
  toMaterial: ResolvedMaterialResult;
  wallpaperChanged: boolean;
  isTranslucentSwitch: boolean;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function buildMaterialCanvasStyle(
  material: ResolvedMaterialResult,
  hasWallpaperOverlay: boolean
): React.CSSProperties {
  const { tokens } = material;
  const layers: string[] = [];
  const sizes: string[] = [];
  const repeats: string[] = [];
  const positions: string[] = [];

  if (tokens.lighting.ambientGradient && tokens.lighting.ambientGradient !== 'none') {
    layers.push(tokens.lighting.ambientGradient);
    sizes.push('100% 100%');
    repeats.push('no-repeat');
    positions.push('center');
  }

  if (tokens.texture.cssPattern && tokens.texture.cssPattern !== 'none') {
    layers.push(tokens.texture.cssPattern);
    sizes.push(tokens.texture.size || 'auto');
    repeats.push(tokens.texture.repeat || 'repeat');
    positions.push(tokens.texture.position || 'center');
  }

  if (tokens.surfaces.page.background && tokens.surfaces.page.background !== 'none') {
    const pageBg = tokens.surfaces.page.background;
    if (pageBg.includes('gradient(') || pageBg.includes('url(')) {
      layers.push(pageBg);
      sizes.push('100% 100%');
      repeats.push('no-repeat');
      positions.push('center');
    }
  }

  if (tokens.surfaces.main.background && tokens.surfaces.main.background !== 'none') {
    const mainBg = tokens.surfaces.main.background;
    if (mainBg.includes('gradient(') || mainBg.includes('url(')) {
      layers.push(mainBg);
      sizes.push('100% 100%');
      repeats.push('no-repeat');
      positions.push('center');
    }
  }

  const style: React.CSSProperties = {
    backgroundColor: tokens.baseColor,
    ['--ums-transition-peak-opacity' as string]: hasWallpaperOverlay ? '0.68' : '1',
  };

  if (layers.length > 0) {
    style.backgroundImage = layers.join(', ');
    style.backgroundSize = sizes.join(', ');
    style.backgroundRepeat = repeats.join(', ');
    style.backgroundPosition = positions.join(', ');
  }

  return style;
}

function buildIncomingAtmosphereStyle(
  material: ResolvedMaterialResult,
  hasWallpaper: boolean
): React.CSSProperties {
  const { tokens } = material;
  const layers: string[] = [];
  const sizes: string[] = [];
  const repeats: string[] = [];
  const positions: string[] = [];

  if (tokens.lighting.ambientGradient && tokens.lighting.ambientGradient !== 'none') {
    layers.push(tokens.lighting.ambientGradient);
    sizes.push('100% 100%');
    repeats.push('no-repeat');
    positions.push('center');
  }

  if (tokens.texture.cssPattern && tokens.texture.cssPattern !== 'none') {
    layers.push(tokens.texture.cssPattern);
    sizes.push(tokens.texture.size || 'auto');
    repeats.push(tokens.texture.repeat || 'repeat');
    positions.push(tokens.texture.position || 'center');
  }

  if (tokens.surfaces.main.background && tokens.surfaces.main.background !== 'none') {
    const bg = tokens.surfaces.main.background;
    if (bg.includes('gradient(') || bg.includes('url(')) {
      layers.push(bg);
      sizes.push('100% 100%');
      repeats.push('no-repeat');
      positions.push('center');
    }
  }

  const style: React.CSSProperties = {
    backgroundColor: tokens.tintColor,
    ['--ums-incoming-peak-opacity' as string]: hasWallpaper ? '0.52' : '0.82',
  };

  if (layers.length > 0) {
    style.backgroundImage = layers.join(', ');
    style.backgroundSize = sizes.join(', ');
    style.backgroundRepeat = repeats.join(', ');
    style.backgroundPosition = positions.join(', ');
  }

  return style;
}

function buildSpecularSweepStyle(material: ResolvedMaterialResult): React.CSSProperties {
  const { tokens } = material;
  const rimColor = tokens.lighting.rimHighlight || 'rgba(255, 255, 255, 0.45)';
  const tint = tokens.tintColor || 'rgba(255, 255, 255, 0.16)';

  return {
    backgroundImage: `linear-gradient(108deg, transparent 18%, ${tint} 36%, ${rimColor} 50%, ${tint} 64%, transparent 82%)`,
  };
}

export const MaterialBackgroundTransition: React.FC<MaterialBackgroundTransitionProps> = React.memo(
  ({
    activeMaterial,
    hasActiveWallpaper,
    activeWallpaper,
    activeImageUrl,
    wallpaperCssStyle,
  }) => {
    const wallpaperId = activeWallpaper?.id || 'none';
    const wallpaperType = activeWallpaper?.type || 'image';

    const prevSnapshotRef = useRef<SnapshotState>({
      material: activeMaterial,
      hasActiveWallpaper,
      wallpaperId,
      wallpaperType,
      imageUrl: activeImageUrl,
      cssStyle: wallpaperCssStyle,
      previewStyle: activeWallpaper?.previewStyle,
    });

    const seqRef = useRef<number>(0);
    const cleanupTimerRef = useRef<number | null>(null);
    const [transition, setTransition] = useState<ActiveTransition | null>(null);

    useEffect(() => {
      const prev = prevSnapshotRef.current;
      const materialChanged =
        prev.material.id !== activeMaterial.id ||
        prev.material.appearance !== activeMaterial.appearance;
      const wallpaperChanged =
        prev.hasActiveWallpaper !== hasActiveWallpaper ||
        prev.wallpaperId !== wallpaperId ||
        prev.imageUrl !== activeImageUrl;

      const nextSnapshot: SnapshotState = {
        material: activeMaterial,
        hasActiveWallpaper,
        wallpaperId,
        wallpaperType,
        imageUrl: activeImageUrl,
        cssStyle: wallpaperCssStyle,
        previewStyle: activeWallpaper?.previewStyle,
      };

      if (!materialChanged && !wallpaperChanged) {
        prevSnapshotRef.current = nextSnapshot;
        return;
      }

      if (prefersReducedMotion()) {
        prevSnapshotRef.current = nextSnapshot;
        setTransition(null);
        return;
      }

      seqRef.current += 1;
      const nextKey = seqRef.current;

      setTransition({
        key: nextKey,
        from: prev,
        toMaterial: activeMaterial,
        wallpaperChanged,
        isTranslucentSwitch: hasActiveWallpaper,
      });

      prevSnapshotRef.current = nextSnapshot;

      if (cleanupTimerRef.current !== null) {
        window.clearTimeout(cleanupTimerRef.current);
      }

      cleanupTimerRef.current = window.setTimeout(() => {
        setTransition((current) => (current && current.key === nextKey ? null : current));
        cleanupTimerRef.current = null;
      }, MATERIAL_TRANSITION_DURATION_MS + 90);
    }, [
      activeMaterial,
      hasActiveWallpaper,
      wallpaperId,
      wallpaperType,
      activeImageUrl,
      wallpaperCssStyle,
      activeWallpaper?.previewStyle,
    ]);

    useEffect(() => {
      return () => {
        if (cleanupTimerRef.current !== null) {
          window.clearTimeout(cleanupTimerRef.current);
          cleanupTimerRef.current = null;
        }
      };
    }, []);

    if (!transition) return null;

    const { from, toMaterial, wallpaperChanged } = transition;
    const renderOutgoingWallpaper =
      wallpaperChanged &&
      from.hasActiveWallpaper &&
      ((from.wallpaperType === 'image' && Boolean(from.imageUrl)) ||
        from.wallpaperType === 'css' ||
        from.wallpaperType === 'gradient');

    return (
      <div
        id="ums-material-bg-transition"
        key={transition.key}
        aria-hidden="true"
        data-from-material={from.material.id}
        data-to-material={toMaterial.id}
        data-from-appearance={from.material.appearance}
        data-to-appearance={toMaterial.appearance}
        className="ums-bg-transition-stage absolute inset-0 z-[5] pointer-events-none overflow-hidden"
      >
        {/* 1. Outgoing Material / Wallpaper Surface Cross-Dissolve */}
        {renderOutgoingWallpaper ? (
          from.wallpaperType === 'image' && from.imageUrl ? (
            <div className="ums-bg-outgoing-layer absolute inset-0 overflow-hidden">
              <img
                src={from.imageUrl}
                alt=""
                aria-hidden="true"
                className="w-full h-full object-cover object-center"
              />
            </div>
          ) : (
            <div
              className="ums-bg-outgoing-layer absolute inset-0"
              style={from.cssStyle}
            />
          )
        ) : (
          <div
            className="ums-bg-outgoing-layer absolute inset-0"
            style={buildMaterialCanvasStyle(from.material, hasActiveWallpaper)}
          />
        )}

        {/* 2. Incoming Material Atmosphere Veil (Texture + Lighting Reveal) */}
        <div
          className="ums-bg-incoming-layer absolute inset-0"
          style={buildIncomingAtmosphereStyle(toMaterial, hasActiveWallpaper)}
        />

        {/* 3. Directional Specular Material Sweep Ribbon */}
        <div
          className="ums-bg-sweep-layer absolute pointer-events-none"
          style={buildSpecularSweepStyle(toMaterial)}
        />
      </div>
    );
  }
);
