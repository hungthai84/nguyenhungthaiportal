import React from 'react';
import type {
  CardStyleConfig,
  CardStyleMode,
  ThemeFamilyGroupMeta,
} from '@/config/ui/theme.types';
import { THEME_FOUR_WORD_NAMES } from '@/config/ui/cardStyles';
import { THEME_VISUAL_META } from '@/config/ui/themeRegistry';
import { getHydratedThemeBackground } from '@/config/ui/themeDefaults';
import { ThemePresetCard } from './ThemePresetCard';

export interface VisibleThemeEntry {
  preset: CardStyleConfig;
  group: ThemeFamilyGroupMeta;
}

export interface ThemeGalleryProps {
  entries: readonly VisibleThemeEntry[];
  activeCardStyle: CardStyleMode;
  isEn: boolean;
  themeGridCols: 2 | 1;
  isNeumorphismActive: boolean;
  presetSampleStyles: Record<CardStyleMode, React.CSSProperties>;
  activeVideoPreviewId: CardStyleMode | null;
  failedVideoIds: Record<string, boolean>;
  expandedThemeId: CardStyleMode | null;
  translate: (text: string) => string;
  onSelectTheme: (mode: CardStyleMode, label: string) => void;
  onToggleVideo: (id: CardStyleMode) => void;
  onVideoError: (id: CardStyleMode) => void;
  onToggleExpand: (mode: CardStyleMode) => void;
  onResetFilters: () => void;
}

export const ThemeGallery: React.FC<ThemeGalleryProps> = React.memo(
  ({
    entries,
    activeCardStyle,
    isEn,
    themeGridCols,
    isNeumorphismActive,
    presetSampleStyles,
    activeVideoPreviewId,
    failedVideoIds,
    expandedThemeId,
    translate,
    onSelectTheme,
    onToggleVideo,
    onVideoError,
    onToggleExpand,
    onResetFilters,
  }) => {
    return (
      <div className="flex flex-col gap-[12px] min-w-0">
        {entries.length === 0 ? (
          <div
            data-subcard="true"
            className={`sub-card p-[15px] ${
              isNeumorphismActive ? 'border-0' : 'border'
            } flex flex-col sm:flex-row items-center justify-between gap-[15px]`}
            style={
              isNeumorphismActive
                ? { background: 'var(--bg-subcard)' }
                : { background: 'var(--bg-subcard)', borderColor: 'var(--border-subcard)' }
            }
          >
            <p className="typo-body-sm" style={{ color: 'var(--text-secondary)' }}>
              {isEn
                ? 'No themes match the current filter combination.'
                : 'Không có giao diện nào khớp với bộ lọc hiện tại.'}
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="px-3.5 py-1.5 rounded-full typo-badge font-bold cursor-pointer whitespace-nowrap shrink-0 border-0"
              style={{
                background: 'var(--bg-button-primary)',
                color: 'var(--text-button-primary, #FFFFFF)',
              }}
            >
              {isEn ? 'Show all themes' : 'Hiện tất cả giao diện'}
            </button>
          </div>
        ) : (
          <div
            id="interface-themes-grid"
            data-cols={String(themeGridCols)}
            data-card-layout="responsive-grid"
            data-card-shape="horizontal-rect"
            data-element-name="Danh sách tất cả thẻ giao diện"
            data-element-type="container"
            data-element-page="interface"
            className={`interface-themes-grid unified-cards-grid card-grid grid gap-4 items-stretch w-full max-w-full min-w-0 ${
              themeGridCols === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
            }`}
          >
            {entries.map(({ preset, group }) => {
              const groupIcon = group.icon || 'palette';
              const groupLabel = isEn ? group.labelEn : group.label;

              return (
                <ThemePresetCard
                  key={preset.id}
                  preset={preset}
                  groupIcon={groupIcon}
                  groupLabel={groupLabel}
                  meta={THEME_VISUAL_META[preset.id]}
                  bgSpec={getHydratedThemeBackground(preset.id)}
                  sampleProps={presetSampleStyles[preset.id] || preset.cardSampleStyle}
                  isActive={activeCardStyle === preset.id}
                  isEn={isEn}
                  isVideoVisible={
                    activeVideoPreviewId === preset.id && !failedVideoIds[preset.id]
                  }
                  hasVideoFailed={Boolean(failedVideoIds[preset.id])}
                  displayPresetName={
                    isEn
                      ? THEME_FOUR_WORD_NAMES[preset.id]?.en || translate(preset.name)
                      : THEME_FOUR_WORD_NAMES[preset.id]?.vi || preset.name
                  }
                  displayEnglishName={THEME_FOUR_WORD_NAMES[preset.id]?.en || preset.name}
                  displayShortBadge={isEn ? translate(preset.shortBadge) : preset.shortBadge}
                  displayDesc={isEn ? translate(preset.desc) : preset.desc}
                  onSelectTheme={onSelectTheme}
                  onToggleVideo={onToggleVideo}
                  onVideoError={onVideoError}
                  isExpanded={expandedThemeId === preset.id}
                  onToggleExpand={onToggleExpand}
                />
              );
            })}
          </div>
        )}
      </div>
    );
  }
);
