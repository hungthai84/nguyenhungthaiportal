import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { WebIcon } from '@/components/ui/WebIcon';
import { CompactBannerMenu } from '@/components/ui/CompactBannerMenu';
import { VideoBanner } from '@/components/common/VideoBanner';
import { getDefaultBannerVideoConfig } from '@/data/driveBannerDefaults';
import { useTheme, useMaterial } from '@/hooks/useTheme';
import type { MaterialCategory, MaterialId } from '@/config/ui/material.types';
import { useLanguage } from '@/context/LanguageContext';
import { MaterialGallery } from '@/components/materials/MaterialGallery';
import { MaterialSettings } from '@/components/materials/MaterialSettings';
import { NavigationSoundSettings } from '@/components/ui/NavigationSoundSettings';

const MATERIAL_STUDIO_PREFS_KEY = 'hungthai_material_studio_prefs_v1';

type MaterialCategoryFilter = 'all' | MaterialCategory;

interface MaterialStudioPrefs {
  categoryFilter: MaterialCategoryFilter;
  gridCols: 1 | 2;
  isSettingsOpen: boolean;
}

const CATEGORY_OPTIONS: ReadonlyArray<{
  id: MaterialCategoryFilter;
  icon: string;
  labelVi: string;
  labelEn: string;
}> = [
  { id: 'all', icon: 'grid', labelVi: 'Tất cả', labelEn: 'All' },
  { id: 'organic', icon: 'briefcase', labelVi: 'Da Bò Thủ Công', labelEn: 'Cowhide Leather' },
];

function readMaterialStudioPrefs(): MaterialStudioPrefs {
  const fallback: MaterialStudioPrefs = {
    categoryFilter: 'all',
    gridCols: 2,
    isSettingsOpen: false,
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(MATERIAL_STUDIO_PREFS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<MaterialStudioPrefs>;
    const validCat = CATEGORY_OPTIONS.some((c) => c.id === parsed.categoryFilter)
      ? (parsed.categoryFilter as MaterialCategoryFilter)
      : fallback.categoryFilter;
    return {
      categoryFilter: validCat,
      gridCols: parsed.gridCols === 1 ? 1 : 2,
      isSettingsOpen:
        typeof parsed.isSettingsOpen === 'boolean'
          ? parsed.isSettingsOpen
          : fallback.isSettingsOpen,
    };
  } catch {
    return fallback;
  }
}

export interface InterfaceViewProps {
  onShowNotification?: (msg: string) => void;
}

export const InterfaceView: React.FC<InterfaceViewProps> = React.memo(({ onShowNotification }) => {
  const { isDark, toggleLightDark } = useTheme();
  const { materialId, materialAppearance, activeMaterial, materials, setMaterial } = useMaterial();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const interfaceBannerVideo = getDefaultBannerVideoConfig('interface');

  const initialPrefs = useMemo(() => readMaterialStudioPrefs(), []);
  const [categoryFilter, setCategoryFilter] = useState<MaterialCategoryFilter>(
    initialPrefs.categoryFilter
  );
  const [gridCols, setGridCols] = useState<1 | 2>(initialPrefs.gridCols);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(initialPrefs.isSettingsOpen);

  useEffect(() => {
    try {
      const payload: MaterialStudioPrefs = {
        categoryFilter,
        gridCols,
        isSettingsOpen,
      };
      localStorage.setItem(MATERIAL_STUDIO_PREFS_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [categoryFilter, gridCols, isSettingsOpen]);

  const visibleMaterials = useMemo(() => {
    if (categoryFilter === 'all') return materials;
    return materials.filter((m) => m.category === categoryFilter);
  }, [materials, categoryFilter]);

  const handleSelectMaterial = useCallback(
    (nextId: MaterialId) => {
      const target = materials.find((m) => m.id === nextId);
      const label = target ? (isEn ? target.nameEn : target.nameVi) : nextId;
      SoundEngine.playGlassChime();
      setMaterial(nextId);
      onShowNotification?.(
        isEn
          ? `✓ Applied material: ${label} & synced background`
          : `✓ Đã áp dụng chất liệu: ${label} & đồng bộ hình nền`
      );
    },
    [materials, isEn, setMaterial, onShowNotification]
  );

  const handleToggleAppearance = useCallback(
    (wantDark: boolean) => {
      SoundEngine.playGlassChime();
      toggleLightDark(wantDark);
      onShowNotification?.(
        isEn
          ? `✓ Switched to ${wantDark ? 'Dark' : 'Light'} Mode (${activeMaterial.preset.nameEn})`
          : `✓ Chuyển sang chế độ ${wantDark ? 'Tối' : 'Sáng'} (${activeMaterial.preset.nameVi})`
      );
    },
    [toggleLightDark, isEn, onShowNotification, activeMaterial.preset.nameEn, activeMaterial.preset.nameVi]
  );

  const handleToggleGridCols = useCallback(() => {
    SoundEngine.playTap();
    setGridCols((prev) => (prev === 2 ? 1 : 2));
  }, []);

  const handleToggleSettings = useCallback(() => {
    SoundEngine.playTap();
    setIsSettingsOpen((prev) => !prev);
  }, []);

  const activeFilterCount = categoryFilter === 'all' ? 0 : 1;

  return (
    <div
      id="interface-page-container"
      data-element-name="Material Studio – Thư Viện Chất Liệu"
      data-element-type="container"
      data-element-page="interface"
      data-element-parent="global-content-viewport"
      className="main-card relative w-full max-w-full min-w-0 h-full mx-0 flex-1 flex flex-row items-stretch justify-start p-0 gap-[15px] overflow-x-auto overflow-y-hidden no-scrollbar font-play select-none text-left rounded-none box-border"
    >
      <div
        id="interface-cards-track"
        data-element-name="Track căn giữa Material Studio"
        data-element-type="container"
        data-element-page="interface"
        data-element-parent="interface-page-container"
        className="page-cards-track"
      >
        <div
          id="interface-main-card"
          data-main-card="true"
          data-shell-surface="main"
          data-floating-surface="main"
          data-card-level="1"
          data-card-type="hero"
          data-card-surface="glass"
          data-card-elevation="floating"
          data-card-interaction="static"
          data-element-name="Thẻ chính Trang Material Studio"
          data-element-type="card"
          data-element-page="interface"
          data-element-parent="interface-cards-track"
          className="page-main-card floating-glass-surface floating-surface--main relative flex flex-col justify-start p-[15px] gap-[15px] rounded-[var(--radius-global,var(--radius-main,14px))] overflow-x-hidden overflow-y-auto glass-scrollbar font-play select-none text-left box-border"
        >
          <div className="w-full flex flex-col justify-start gap-[15px] transition-all duration-500 opacity-100 scale-100">
            {/* Hero Banner — Fixed Geometry & Video Banner preserved */}
            <section
              id="interface-hero-banner"
              data-element-name="Banner card Material Studio"
              data-element-type="banner-card"
              data-element-page="interface"
              data-section-card="true"
              data-card-level="2"
              data-card-type="hero"
              data-card-surface="glass"
              data-card-elevation="elevated"
              data-card-interaction="static"
              data-has-compact-menu="true"
              className="banner-card hero-banner group w-full max-w-full min-h-[156px] h-auto lg:h-[200px] lg:min-h-[200px] lg:max-h-[200px] mx-auto rounded-[var(--radius-banner,14px)] overflow-visible relative border text-[var(--text-primary)] shrink-0 flex flex-col justify-between gap-2 p-[15px] z-30 transition-all duration-300"
            >
              <div className="project-detail-banner-media absolute inset-0 z-0 rounded-[inherit] overflow-hidden pointer-events-none">
                <VideoBanner
                  videoId={interfaceBannerVideo.videoId}
                  title={interfaceBannerVideo.title}
                  className="rounded-[inherit]"
                />
              </div>
              <div className="project-detail-banner-scrim absolute inset-0 pointer-events-none rounded-[inherit] z-0" />

              {/* Header Row */}
              <div className="banner-header-row relative z-10 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4 w-full min-w-0">
                <div
                  className="card-header-sync flex items-center gap-2 min-w-0"
                  style={{ color: 'var(--text-link, var(--color-primary))' }}
                >
                  <WebIcon name="layers" className="w-[22px] h-[22px] shrink-0" />
                  <h1
                    className="typo-h3 card-title-synced font-play not-italic tracking-tight truncate"
                    data-card-title="true"
                  >
                    {isEn ? 'Material Studio – Material Library' : 'Material Studio – Thư viện Chất liệu'}
                  </h1>
                </div>

                <p
                  className="banner-quote typo-h3 font-handwriting font-quote not-italic font-semibold select-none text-left sm:text-right sm:ml-auto whitespace-normal break-words overflow-visible max-w-full sm:max-w-[54%]"
                  style={{
                    color: 'var(--text-secondary)',
                    fontFamily: "var(--font-quote, 'Dancing Script', cursive)",
                    fontWeight: 600,
                    fontStyle: 'normal',
                  }}
                >
                  {isEn
                    ? '"One Design System, Unlimited Surface Materials ♡"'
                    : '"Một hệ thiết kế chuẩn mực, muôn vàn chất liệu tinh tế ♡"'}
                </p>

                <CompactBannerMenu
                  id="interface-compact-menu-btn"
                  label={isEn ? 'Studio' : 'Tùy chỉnh'}
                  ariaLabel={isEn ? 'Material Studio controls' : 'Điều khiển Material Studio'}
                  activeCount={activeFilterCount}
                >
                  {(closeMenu) => (
                    <>
                      <div className="flex flex-col gap-1.5">
                        <span className="typo-label text-[var(--text-muted)] px-1">
                          {isEn ? 'Appearance' : 'Chế độ Sáng / Tối'}
                        </span>
                        <div className="banner-control-pill w-full grid grid-cols-2 gap-1 p-1 rounded-full">
                          <button
                            type="button"
                            aria-pressed={!isDark}
                            onClick={() => handleToggleAppearance(false)}
                            className="h-7 px-2 rounded-full typo-badge font-bold cursor-pointer border-0 inline-flex items-center justify-center gap-1"
                            style={
                              !isDark
                                ? {
                                    background: 'var(--bg-button-primary)',
                                    color: 'var(--text-button-primary, #FFFFFF)',
                                  }
                                : { color: 'var(--text-primary)' }
                            }
                          >
                            <WebIcon name="sun" className="w-3 h-3" />
                            <span>{isEn ? 'Light' : 'Sáng'}</span>
                          </button>
                          <button
                            type="button"
                            aria-pressed={isDark}
                            onClick={() => handleToggleAppearance(true)}
                            className="h-7 px-2 rounded-full typo-badge font-bold cursor-pointer border-0 inline-flex items-center justify-center gap-1"
                            style={
                              isDark
                                ? {
                                    background: 'var(--bg-button-primary)',
                                    color: 'var(--text-button-primary, #FFFFFF)',
                                  }
                                : { color: 'var(--text-primary)' }
                            }
                          >
                            <WebIcon name="moon" className="w-3 h-3" />
                            <span>{isEn ? 'Dark' : 'Tối'}</span>
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <span className="typo-label text-[var(--text-muted)] px-1">
                          {isEn ? 'Material Category' : 'Nhóm chất liệu'}
                        </span>
                        {CATEGORY_OPTIONS.map((cat) => {
                          const selected = categoryFilter === cat.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              data-selected={selected ? 'true' : 'false'}
                              onClick={() => {
                                SoundEngine.playTap();
                                setCategoryFilter(cat.id);
                                closeMenu();
                              }}
                              className="theme-dropdown-option w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-[14px] typo-nav font-play cursor-pointer text-left"
                            >
                              <span className="inline-flex items-center gap-2 truncate">
                                <WebIcon name={cat.icon} className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{isEn ? cat.labelEn : cat.labelVi}</span>
                              </span>
                              {selected && <WebIcon name="check" className="w-3.5 h-3.5 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-col gap-1.5 pt-1 border-t border-[var(--border-subcard)]">
                        <button
                          type="button"
                          onClick={() => {
                            handleToggleGridCols();
                            closeMenu();
                          }}
                          className="banner-control-pill h-9 w-full inline-flex items-center justify-center gap-1.5 px-3 rounded-full typo-button font-bold cursor-pointer"
                        >
                          <WebIcon name={gridCols === 2 ? 'layout-grid' : 'list'} className="w-3.5 h-3.5" />
                          <span>
                            {isEn
                              ? gridCols === 2
                                ? 'View: 2 Columns'
                                : 'View: 1 Column'
                              : gridCols === 2
                                ? 'Hiển thị: 2 cột'
                                : 'Hiển thị: 1 cột'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            handleToggleSettings();
                            closeMenu();
                          }}
                          className="banner-control-pill h-9 w-full inline-flex items-center justify-center gap-1.5 px-3 rounded-full typo-button font-bold cursor-pointer"
                        >
                          <WebIcon name="sliders" className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Surface Settings' : 'Tùy chỉnh bề mặt'}</span>
                        </button>
                      </div>
                    </>
                  )}
                </CompactBannerMenu>
              </div>

              {/* Desktop Control Row */}
              <div
                id="interface-hero-banner-controls"
                className="banner-desktop-controls relative z-30 flex flex-wrap items-center justify-between gap-2 mt-auto w-full"
              >
                {/* Category Filter Pills */}
                <div
                  role="group"
                  aria-label={isEn ? 'Material Category Filter' : 'Bộ lọc nhóm chất liệu'}
                  className="banner-control-pill h-9 inline-flex items-center gap-1 px-1.5 py-1 rounded-full border overflow-x-auto no-scrollbar max-w-full"
                >
                  {CATEGORY_OPTIONS.map((cat) => {
                    const active = categoryFilter === cat.id;
                    const count =
                      cat.id === 'all'
                        ? materials.length
                        : materials.filter((m) => m.category === cat.id).length;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          SoundEngine.playTap();
                          setCategoryFilter(cat.id);
                        }}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full typo-badge font-bold cursor-pointer transition-all whitespace-nowrap border-0 ${
                          active ? 'shadow-xs' : 'opacity-80 hover:opacity-100'
                        }`}
                        style={
                          active
                            ? {
                                background: 'var(--bg-button-primary)',
                                color: 'var(--text-button-primary, #FFFFFF)',
                              }
                            : { color: 'var(--text-primary)' }
                        }
                      >
                        <WebIcon name={cat.icon} className="w-3 h-3 shrink-0" />
                        <span>{isEn ? cat.labelEn : cat.labelVi}</span>
                        <span className="opacity-75 font-mono text-[10px]">{count}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Right Controls: Independent Light/Dark + Grid Cols + Surface Controls */}
                <div className="flex items-center gap-2 shrink-0">
                  <div
                    role="group"
                    aria-label={isEn ? 'Light / Dark Mode' : 'Chế độ Sáng / Tối'}
                    className="banner-control-pill h-9 inline-flex items-center gap-1 px-1.5 py-1 rounded-full border"
                  >
                    <button
                      id="material-studio-light-btn"
                      type="button"
                      aria-pressed={!isDark}
                      onClick={() => handleToggleAppearance(false)}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full typo-badge font-bold cursor-pointer transition-all border-0 ${
                        !isDark ? 'shadow-xs' : 'opacity-80 hover:opacity-100'
                      }`}
                      style={
                        !isDark
                          ? {
                              background: 'var(--bg-button-primary)',
                              color: 'var(--text-button-primary, #FFFFFF)',
                            }
                          : { color: 'var(--text-primary)' }
                      }
                    >
                      <WebIcon name="sun" className="w-3 h-3 shrink-0" />
                      <span>{isEn ? 'Light' : 'Sáng'}</span>
                    </button>
                    <button
                      id="material-studio-dark-btn"
                      type="button"
                      aria-pressed={isDark}
                      onClick={() => handleToggleAppearance(true)}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full typo-badge font-bold cursor-pointer transition-all border-0 ${
                        isDark ? 'shadow-xs' : 'opacity-80 hover:opacity-100'
                      }`}
                      style={
                        isDark
                          ? {
                              background: 'var(--bg-button-primary)',
                              color: 'var(--text-button-primary, #FFFFFF)',
                            }
                          : { color: 'var(--text-primary)' }
                      }
                    >
                      <WebIcon name="moon" className="w-3 h-3 shrink-0" />
                      <span>{isEn ? 'Dark' : 'Tối'}</span>
                    </button>
                  </div>

                  <button
                    id="interface-grid-cols-toggle-btn"
                    type="button"
                    aria-pressed={gridCols === 1}
                    onClick={handleToggleGridCols}
                    className="banner-control-pill h-9 inline-flex items-center gap-1.5 px-3 py-0 rounded-full border typo-button font-bold cursor-pointer transition-all whitespace-nowrap shrink-0"
                  >
                    <WebIcon name={gridCols === 2 ? 'layout-grid' : 'list'} className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {isEn
                        ? gridCols === 2
                          ? '2 Cols'
                          : '1 Col'
                        : gridCols === 2
                          ? '2 cột'
                          : '1 cột'}
                    </span>
                  </button>

                  <button
                    id="interface-nav-sound-jump-btn"
                    type="button"
                    onClick={() => {
                      SoundEngine.playNavGroupPreview('headerNav');
                      const el = document.getElementById('navigation-sound-studio');
                      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="banner-control-pill h-9 inline-flex items-center gap-1.5 px-3 py-0 rounded-full border typo-button font-bold cursor-pointer transition-all whitespace-nowrap shrink-0"
                  >
                    <WebIcon name="volume-2" className="w-3.5 h-3.5 shrink-0" />
                    <span>{isEn ? 'Nav Sounds' : 'Âm thanh ĐH'}</span>
                  </button>

                  <button
                    id="interface-settings-toggle-btn"
                    type="button"
                    aria-pressed={isSettingsOpen}
                    onClick={handleToggleSettings}
                    className="banner-control-pill h-9 inline-flex items-center gap-1.5 px-3 py-0 rounded-full border typo-button font-bold cursor-pointer transition-all whitespace-nowrap shrink-0"
                    style={
                      isSettingsOpen
                        ? {
                            background: 'var(--bg-button-primary)',
                            color: 'var(--text-button-primary, #FFFFFF)',
                            borderColor: 'transparent',
                          }
                        : undefined
                    }
                  >
                    <WebIcon name="sliders" className="w-3.5 h-3.5 shrink-0" />
                    <span>{isEn ? 'Controls' : 'Tùy chỉnh'}</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Independent Fixed Design System & Optical Surface Controls */}
            {isSettingsOpen && (
              <MaterialSettings isEn={isEn} onShowNotification={onShowNotification} />
            )}

            {/* Curated Universal Material System Gallery */}
            <MaterialGallery
              materials={visibleMaterials}
              activeMaterialId={materialId}
              activeAppearance={materialAppearance}
              gridCols={gridCols}
              isEn={isEn}
              onSelectMaterial={handleSelectMaterial}
              onResetCategory={() => setCategoryFilter('all')}
            />

            {/* Per-group Navigation Button Sound Studio */}
            <NavigationSoundSettings isEn={isEn} onShowNotification={onShowNotification} />
          </div>
        </div>
      </div>
    </div>
  );
});

export default InterfaceView;
