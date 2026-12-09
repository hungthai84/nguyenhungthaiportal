import React from 'react';
import { WebIcon } from '@/components/ui/WebIcon';
import type { MaterialAppearance, MaterialId, MaterialPreset } from '@/config/ui/material.types';
import { MaterialPresetCard } from './MaterialPresetCard';

export interface MaterialGalleryProps {
  materials: readonly MaterialPreset[];
  activeMaterialId: MaterialId;
  activeAppearance: MaterialAppearance;
  gridCols: 1 | 2;
  isEn: boolean;
  onSelectMaterial: (id: MaterialId) => void;
  onResetCategory?: () => void;
}

export const MaterialGallery: React.FC<MaterialGalleryProps> = React.memo(
  ({
    materials,
    activeMaterialId,
    activeAppearance,
    gridCols,
    isEn,
    onSelectMaterial,
    onResetCategory,
  }) => {
    if (materials.length === 0) {
      return (
        <div
          data-section-card="true"
          className="bento-card glass-card w-full p-8 rounded-[var(--radius-card,14px)] border flex flex-col items-center justify-center gap-3 text-center"
        >
          <WebIcon name="layers" className="w-8 h-8 opacity-60" />
          <p className="typo-body font-bold" style={{ color: 'var(--text-primary)' }}>
            {isEn
              ? 'No materials match this category filter.'
              : 'Không có chất liệu nào thuộc nhóm lọc này.'}
          </p>
          {onResetCategory && (
            <button
              type="button"
              onClick={onResetCategory}
              className="px-4 py-1.5 rounded-full typo-button font-bold cursor-pointer border-0"
              style={{
                background: 'var(--bg-button-primary)',
                color: 'var(--text-button-primary, #FFFFFF)',
              }}
            >
              {isEn ? 'Show All Materials' : 'Hiển thị tất cả chất liệu'}
            </button>
          )}
        </div>
      );
    }

    return (
      <section
        id="material-studio-gallery"
        aria-label={isEn ? 'Material Library Grid' : 'Thư viện Chất Liệu Bề Mặt'}
        className={`w-full grid gap-[15px] ${
          gridCols === 1 || materials.length <= 1 ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
        }`}
      >
        {materials.map((preset) => (
          <MaterialPresetCard
            key={preset.id}
            preset={preset}
            isActive={activeMaterialId === preset.id}
            activeAppearance={activeAppearance}
            isEn={isEn}
            onSelect={onSelectMaterial}
          />
        ))}
      </section>
    );
  }
);
