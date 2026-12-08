import React from 'react';
import type { MaterialAppearance, MaterialPreset } from '@/config/ui/material.types';

export interface MaterialPreviewProps {
  preset: MaterialPreset;
  activeAppearance: MaterialAppearance;
  isEn: boolean;
}

const AppearanceMiniature: React.FC<{
  preset: MaterialPreset;
  appearance: MaterialAppearance;
  isCurrentAppearance: boolean;
  label: string;
}> = ({ preset, appearance, isCurrentAppearance, label }) => {
  const modeTokens = appearance === 'dark' ? preset.dark : preset.light;
  const swatches = modeTokens.previewSwatches;
  const textInk = appearance === 'dark' ? '#F8FAFC' : '#0F172A';
  const mutedInk = appearance === 'dark' ? 'rgba(226, 232, 240, 0.72)' : 'rgba(51, 65, 85, 0.74)';
  const backdropBg =
    appearance === 'dark'
      ? 'linear-gradient(135deg, #0b1220 0%, #162238 55%, #0f172a 100%)'
      : 'linear-gradient(135deg, #dbeafe 0%, #e0f2fe 52%, #f1f5f9 100%)';

  return (
    <div
      className="relative flex flex-col gap-1.5 rounded-[10px] p-2 border overflow-hidden transition-colors duration-200"
      style={{
        background: backdropBg,
        borderColor: isCurrentAppearance
          ? 'var(--color-primary)'
          : appearance === 'dark'
            ? 'rgba(255, 255, 255, 0.14)'
            : 'rgba(15, 23, 42, 0.12)',
      }}
    >
      <div className="flex items-center justify-between gap-1">
        <span
          className="typo-badge font-bold tracking-wide uppercase"
          style={{ color: textInk, fontSize: '10px', lineHeight: 1.2 }}
        >
          {label}
        </span>
        <span className="inline-flex items-center gap-0.5" aria-hidden="true">
          {swatches.slice(0, 3).map((hex, i) => (
            <span
              key={`${preset.id}-${appearance}-sw-${i}`}
              className="w-2 h-2 rounded-full border border-white/50 shrink-0"
              style={{ backgroundColor: hex }}
            />
          ))}
        </span>
      </div>

      {/* Miniature Shell + Card + Subcard Hierarchy Preview */}
      <div
        className="relative rounded-[8px] p-1.5 border overflow-hidden"
        style={{
          background: modeTokens.surfaces.main.background,
          borderColor: modeTokens.surfaces.main.borderColor,
          boxShadow: modeTokens.shadow.card,
        }}
      >
        {/* Subtle Material Texture Overlay */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: modeTokens.texture.cssPattern,
            backgroundSize: modeTokens.texture.size,
            opacity: Math.min(0.65, modeTokens.texture.opacity + 0.12),
          }}
        />
        {/* Rim Specular Sheen */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background: modeTokens.reflection.sheenGradient,
            opacity: Math.min(0.6, modeTokens.reflection.sheenOpacity + 0.12),
          }}
        />
        <div className="relative z-10 flex flex-col gap-1">
          <div className="flex items-center justify-between gap-1">
            <span
              className="h-1.5 w-10 rounded-full"
              style={{ backgroundColor: 'var(--color-primary)' }}
            />
            <span
              className="h-1.5 w-5 rounded-full"
              style={{ backgroundColor: mutedInk }}
            />
          </div>
          <div
            className="rounded-[6px] px-1.5 py-1 border flex items-center justify-between gap-1"
            style={{
              background: modeTokens.surfaces.subcard.background,
              borderColor: modeTokens.surfaces.subcard.borderColor,
              boxShadow: modeTokens.shadow.subcard,
            }}
          >
            <span
              className="h-1.5 w-12 rounded-full"
              style={{ backgroundColor: textInk, opacity: 0.72 }}
            />
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: 'var(--color-accent, var(--color-primary))' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export const MaterialPreview: React.FC<MaterialPreviewProps> = React.memo(
  ({ preset, activeAppearance, isEn }) => {
    return (
      <div className="grid grid-cols-2 gap-2 w-full">
        <AppearanceMiniature
          preset={preset}
          appearance="light"
          isCurrentAppearance={activeAppearance === 'light'}
          label={isEn ? 'Light' : 'Sáng'}
        />
        <AppearanceMiniature
          preset={preset}
          appearance="dark"
          isCurrentAppearance={activeAppearance === 'dark'}
          label={isEn ? 'Dark' : 'Tối'}
        />
      </div>
    );
  }
);
