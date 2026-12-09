import React from 'react';
import { WebIcon } from '@/components/ui/WebIcon';
import { getMaterialMediaUrl } from '@/config/ui/materialMediaAssets';
import type { MaterialAppearance, MaterialId, MaterialPreset } from '@/config/ui/material.types';
import { MaterialPreview } from './MaterialPreview';

export interface MaterialPresetCardProps {
  preset: MaterialPreset;
  isActive: boolean;
  activeAppearance: MaterialAppearance;
  isEn: boolean;
  onSelect: (id: MaterialId) => void;
}

export const MaterialPresetCard: React.FC<MaterialPresetCardProps> = React.memo(
  ({ preset, isActive, activeAppearance, isEn, onSelect }) => {
    const modeTokens = activeAppearance === 'dark' ? preset.dark : preset.light;
    const previewKey =
      activeAppearance === 'dark' && preset.previewAssetKeyDark
        ? preset.previewAssetKeyDark
        : preset.previewAssetKey;
    const previewImgUrl = getMaterialMediaUrl(previewKey);
    const title = isEn ? preset.nameEn : preset.nameVi;
    const subtitle = isEn ? preset.shortLabelEn : preset.shortLabelVi;
    const description = isEn ? preset.descriptionEn : preset.descriptionVi;

    return (
      <article
        id={`material-card-${preset.id}`}
        data-section-card="true"
        data-card-level="2"
        data-material-card-id={preset.id}
        data-active={isActive ? 'true' : 'false'}
        onClick={() => onSelect(preset.id)}
        className="bento-card glass-card group relative flex flex-col justify-between gap-3 p-3.5 rounded-[var(--radius-card,14px)] border cursor-pointer transition-all duration-300 text-left"
        style={
          isActive
            ? {
                borderColor: 'var(--color-primary)',
                boxShadow:
                  '0 0 0 1.5px color-mix(in srgb, var(--color-primary) 55%, transparent), var(--shadow-card)',
              }
            : undefined
        }
      >
        {/* Top Visual Material Swatch Banner (Zero layout jump fixed height) */}
        <div className="relative w-full h-[132px] rounded-[var(--radius-subcard,12px)] overflow-hidden border border-[var(--border-subcard)] shrink-0">
          {previewImgUrl ? (
            <img
              src={previewImgUrl}
              alt={title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div
              className="w-full h-full relative"
              style={{
                background: modeTokens.surfaces.main.background,
              }}
            >
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  backgroundImage: modeTokens.texture.cssPattern,
                  backgroundSize: modeTokens.texture.size,
                  opacity: 0.72,
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background: modeTokens.reflection.sheenGradient,
                  opacity: 0.82,
                }}
              />
            </div>
          )}

          {/* Subtle gradient scrim for crisp badge legibility */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(15, 23, 42, 0.34) 0%, rgba(15, 23, 42, 0.04) 48%, rgba(15, 23, 42, 0.56) 100%)',
            }}
          />

          {/* Top-left Material Category / Physics Trait Pills */}
          <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 z-10">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full typo-badge font-bold text-white border border-white/25"
              style={{ background: 'rgba(15, 23, 42, 0.56)', backdropFilter: 'blur(8px)' }}
            >
              <WebIcon name={preset.icon || 'layers'} className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{subtitle}</span>
            </span>

            {isActive && (
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full typo-badge font-bold shrink-0 shadow-xs"
                style={{
                  background: 'var(--bg-button-primary)',
                  color: 'var(--text-button-primary, #FFFFFF)',
                }}
              >
                <WebIcon name="check" className="w-3 h-3 shrink-0" />
                <span>{isEn ? 'Active' : 'Đang dùng'}</span>
              </span>
            )}
          </div>

          {/* Bottom-left Material Optical Traits */}
          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5 z-10">
            <div className="inline-flex items-center gap-1.5 flex-wrap">
              <span
                className="px-2 py-0.5 rounded-full typo-badge font-bold text-white/95 border border-white/20"
                style={{ background: 'rgba(15, 23, 42, 0.52)', fontSize: '10px' }}
              >
                {preset.isTranslucent
                  ? isEn
                    ? 'Translucent'
                    : 'Bán trong suốt'
                  : isEn
                    ? 'Opaque Surface'
                    : 'Bề mặt đặc'}
              </span>
              <span
                className="px-2 py-0.5 rounded-full typo-badge font-bold text-white/95 border border-white/20"
                style={{ background: 'rgba(15, 23, 42, 0.52)', fontSize: '10px' }}
              >
                {modeTokens.supportsBlur
                  ? isEn
                    ? `Blur ${modeTokens.defaultBlur}`
                    : `Mờ ${modeTokens.defaultBlur}`
                  : isEn
                    ? 'No Blur'
                    : 'Không Blur'}
              </span>
            </div>
            <span
              className="px-2 py-0.5 rounded-full typo-badge font-bold text-white/95 border border-white/20 shrink-0"
              style={{ background: 'rgba(15, 23, 42, 0.52)', fontSize: '10px' }}
            >
              {isEn ? 'Light · Dark' : 'Sáng · Tối'}
            </span>
          </div>
        </div>

        {/* Title & Concise Surface Physics Description */}
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3
              className="typo-h4 font-play font-bold truncate"
              style={{
                color: isActive ? 'var(--text-link, var(--color-primary))' : 'var(--text-heading)',
              }}
            >
              {title}
            </h3>
            <span
              className="typo-badge font-mono opacity-65 shrink-0"
              style={{ color: 'var(--text-muted)', fontSize: '10px' }}
            >
              {preset.id}
            </span>
          </div>
          <p
            className="typo-body-sm leading-relaxed line-clamp-2"
            style={{ color: 'var(--text-secondary)' }}
          >
            {description}
          </p>
        </div>

        {/* Miniature Light & Dark Surface Hierarchy Preview */}
        <MaterialPreview
          preset={preset}
          activeAppearance={activeAppearance}
          isEn={isEn}
        />

        {/* Footer Action Bar */}
        <div className="flex items-center justify-between gap-2 pt-1 mt-auto">
          <div className="inline-flex items-center gap-1.5 text-[var(--text-muted)] typo-badge">
            <WebIcon name="shield" className="w-3.5 h-3.5 shrink-0" />
            <span>{isEn ? 'Brand & Layout Locked' : 'Giữ nguyên Màu & Bố cục'}</span>
          </div>

          <button
            type="button"
            aria-pressed={isActive}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(preset.id);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full typo-button font-bold cursor-pointer transition-all shrink-0 border ${
              isActive
                ? 'border-transparent'
                : 'ums-surface-btn bg-[var(--bg-button-secondary)] text-[var(--text-primary)] border-[var(--border-subcard)]'
            }`}
            style={
              isActive
                ? {
                    background: 'var(--bg-button-primary)',
                    color: 'var(--text-button-primary, #FFFFFF)',
                    borderColor: 'transparent',
                  }
                : undefined
            }
          >
            <WebIcon name={isActive ? 'check' : 'sparkles'} className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isActive
                ? isEn
                  ? 'Selected'
                  : 'Đang áp dụng'
                : isEn
                  ? 'Apply'
                  : 'Chọn chất liệu'}
            </span>
          </button>
        </div>
      </article>
    );
  }
);
