import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { WebIcon } from '@/components/ui/WebIcon';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { SpringDropdownMenu, SpringTick } from '@/components/ui/SpringDropdown';
import { CompactBannerMenu } from '@/components/ui/CompactBannerMenu';
import { VideoBanner } from '@/components/common/VideoBanner';
import { getDefaultBannerVideoConfig } from '@/data/driveBannerDefaults';
import type { ActiveThemeFamilyId, ThemeFamilyGroupMeta, ThemeMechanismMode } from '@/config/ui/theme.types';
import type { VisualThemeMode } from '@/config/ui/themeDefaults';

export interface InterfaceHeroBannerProps {
  isEn: boolean;
  isNeumorphismActive: boolean;
  visualThemeMode: VisualThemeMode;
  cardStyleGroups: readonly ThemeFamilyGroupMeta[];
  displayedThemesCount: number;
  selectedFamilyFilter: 'all' | ActiveThemeFamilyId;
  onSelectFamilyFilter: (family: 'all' | ActiveThemeFamilyId) => void;
  selectedMechanismFilter: 'all' | ThemeMechanismMode;
  onSelectMechanismFilter: (mechanism: 'all' | ThemeMechanismMode) => void;
  onClearFilters: () => void;
  onToggleVisualThemeMode: () => void;
  themeGridCols: 2 | 1;
  onToggleThemeGridCols: () => void;
  isSandboxOpen: boolean;
  onToggleSandbox: () => void;
}

const MECHANISM_OPTIONS: ReadonlyArray<{
  id: 'all' | ThemeMechanismMode;
  labelVi: string;
  labelEn: string;
}> = [
  { id: 'all', labelVi: 'Tất cả', labelEn: 'All' },
  { id: 'light', labelVi: 'Sáng', labelEn: 'Light' },
  { id: 'dark', labelVi: 'Tối', labelEn: 'Dark' },
  { id: 'color', labelVi: 'Màu', labelEn: 'Color' },
];

export const InterfaceHeroBanner: React.FC<InterfaceHeroBannerProps> = React.memo(
  ({
    isEn,
    isNeumorphismActive,
    visualThemeMode,
    cardStyleGroups,
    displayedThemesCount,
    selectedFamilyFilter,
    onSelectFamilyFilter,
    selectedMechanismFilter,
    onSelectMechanismFilter,
    onClearFilters,
    onToggleVisualThemeMode,
    themeGridCols,
    onToggleThemeGridCols,
    isSandboxOpen,
    onToggleSandbox,
  }) => {
    const [isFamilyFilterOpen, setIsFamilyFilterOpen] = useState(false);
    const familyFilterMenuRef = useRef<HTMLDivElement | null>(null);
    const interfaceBannerVideo = getDefaultBannerVideoConfig('interface');

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          familyFilterMenuRef.current &&
          !familyFilterMenuRef.current.contains(event.target as Node)
        ) {
          setIsFamilyFilterOpen(false);
        }
      };
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          setIsFamilyFilterOpen(false);
        }
      };
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        window.removeEventListener('keydown', handleKeyDown);
      };
    }, []);

    const hasActiveFilter = selectedFamilyFilter !== 'all' || selectedMechanismFilter !== 'all';
    const activeFilterCount =
      (selectedFamilyFilter !== 'all' ? 1 : 0) + (selectedMechanismFilter !== 'all' ? 1 : 0);

    return (
      <section
        id="interface-hero-banner"
        data-element-name="Banner card Giao diện"
        data-element-type="banner-card"
        data-element-page="interface"
        data-section-card="true"
        data-card-level="2"
        data-card-type="hero"
        data-card-surface="glass"
        data-card-elevation="elevated"
        data-card-interaction="static"
        data-has-compact-menu="true"
        className={`banner-card hero-banner group w-full max-w-full min-h-[156px] h-auto lg:h-[200px] lg:min-h-[200px] lg:max-h-[200px] mx-auto rounded-[var(--radius-banner,14px)] overflow-visible relative ${
          isNeumorphismActive ? 'border-0' : 'border'
        } text-[var(--text-primary)] shrink-0 flex flex-col justify-between gap-2 p-[15px] z-30 transition-all duration-300`}
      >
        <div className="project-detail-banner-media absolute inset-0 z-0 rounded-[inherit] overflow-hidden pointer-events-none">
          <VideoBanner
            videoId={interfaceBannerVideo.videoId}
            title={interfaceBannerVideo.title}
            className="rounded-[inherit]"
          />
        </div>
        <div className="project-detail-banner-scrim absolute inset-0 pointer-events-none rounded-[inherit] z-0" />

        <div className="banner-header-row relative z-10 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4 w-full min-w-0">
          <div className="card-header-sync flex items-center gap-2 min-w-0" style={{ color: 'var(--text-link, var(--color-primary))' }}>
            <WebIcon name="palette" className="w-[22px] h-[22px] shrink-0" />
            <h1
              className="typo-h3 card-title-synced font-play not-italic tracking-tight truncate"
              data-card-title="true"
            >
              {isEn ? 'Interface theme studio' : 'Cấu hình giao diện'}
            </h1>
          </div>
          <p
            className="banner-quote typo-h3 font-handwriting font-quote not-italic font-semibold select-none text-left sm:text-right sm:ml-auto whitespace-normal break-words overflow-visible max-w-full sm:max-w-[60%]"
            style={{
              color: 'var(--text-secondary)',
              fontFamily: "var(--font-quote, 'Dancing Script', cursive)",
              fontWeight: 600,
              fontStyle: 'normal',
            }}
          >
            &quot;Tinh tế từng sắc màu, kiến tạo không gian sống động ♡&quot;
          </p>

          <CompactBannerMenu
            id="interface-compact-menu-btn"
            label={isEn ? 'Controls' : 'Điều khiển'}
            ariaLabel={isEn ? 'Theme filters and interface controls' : 'Bộ lọc nhóm giao diện và chế độ hiển thị'}
            activeCount={activeFilterCount}
          >
            {(closeMenu) => (
              <>
                <div className="flex flex-col gap-1.5">
                  <span className="typo-label text-[var(--text-muted)] px-1">
                    {isEn ? 'Color mode' : 'Chế độ Sáng / Tối / Màu'}
                  </span>
                  <div className="banner-control-pill w-full grid grid-cols-4 gap-1 p-1 rounded-full">
                    {MECHANISM_OPTIONS.map((item) => {
                      const active = selectedMechanismFilter === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            SoundEngine.playTap();
                            onSelectMechanismFilter(item.id);
                          }}
                          className={`h-7 px-2 rounded-full typo-badge font-bold cursor-pointer transition-all whitespace-nowrap border-0 ${
                            active ? 'shadow-xs' : 'opacity-80 hover:opacity-100'
                          }`}
                          style={
                            active
                              ? { background: 'var(--bg-button-primary)', color: 'var(--text-button-primary, #FFFFFF)' }
                              : { color: 'var(--text-primary)' }
                          }
                        >
                          {isEn ? item.labelEn : item.labelVi}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="typo-label text-[var(--text-muted)] px-1">
                    {isEn ? 'Theme family' : 'Nhóm giao diện'}
                  </span>
                  <button
                    type="button"
                    data-selected={selectedFamilyFilter === 'all' ? 'true' : 'false'}
                    onClick={() => {
                      SoundEngine.playTap();
                      onSelectFamilyFilter('all');
                      closeMenu();
                    }}
                    className="theme-dropdown-option w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-[14px] typo-nav font-play transition-all cursor-pointer text-left"
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <WebIcon name="grid" className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{isEn ? 'All Families' : 'Tất cả giao diện'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 shrink-0">
                      <span className="typo-badge font-mono opacity-75 tabular-nums">{displayedThemesCount}</span>
                      {selectedFamilyFilter === 'all' && <WebIcon name="check" className="w-3.5 h-3.5 shrink-0" />}
                    </span>
                  </button>

                  {cardStyleGroups.map((grp) => {
                    const isSelectedTab = selectedFamilyFilter === grp.id;
                    return (
                      <button
                        key={grp.id}
                        type="button"
                        data-selected={isSelectedTab ? 'true' : 'false'}
                        onClick={() => {
                          SoundEngine.playTap();
                          onSelectFamilyFilter(grp.id);
                          closeMenu();
                        }}
                        className="theme-dropdown-option w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-[14px] typo-nav font-play transition-all cursor-pointer text-left"
                      >
                        <span className="inline-flex items-center gap-2 truncate">
                          <WebIcon name={grp.icon} className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{isEn ? grp.labelEn : grp.label}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          <span className="typo-badge font-mono opacity-75 tabular-nums">{grp.presets.length}</span>
                          {isSelectedTab && <WebIcon name="check" className="w-3.5 h-3.5 shrink-0" />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-col gap-1.5 pt-1 border-t border-[var(--border-subcard)]">
                  <button
                    type="button"
                    aria-pressed={isNeumorphismActive}
                    onClick={() => {
                      onToggleVisualThemeMode();
                      closeMenu();
                    }}
                    className="banner-control-pill h-9 w-full inline-flex items-center justify-center gap-2 px-3 rounded-full typo-button font-bold cursor-pointer transition-all"
                    style={
                      isNeumorphismActive
                        ? {
                            background: 'var(--bg-button-primary)',
                            color: 'var(--text-button-primary, #FFFFFF)',
                          }
                        : undefined
                    }
                  >
                    <WebIcon name={isNeumorphismActive ? 'sparkles' : 'layers'} className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {isEn
                        ? isNeumorphismActive
                          ? 'Theme: Neumorphism'
                          : 'Theme: Standard'
                        : isNeumorphismActive
                          ? 'Chế độ: Nổi khối'
                          : 'Chế độ: Chuẩn'}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={themeGridCols === 1}
                    onClick={() => {
                      onToggleThemeGridCols();
                      closeMenu();
                    }}
                    className="banner-control-pill h-9 w-full inline-flex items-center justify-center gap-1.5 px-3 rounded-full typo-button font-bold cursor-pointer transition-all"
                  >
                    <WebIcon name={themeGridCols === 2 ? 'layout-grid' : 'list'} className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {isEn
                        ? themeGridCols === 2
                          ? 'View: 2 Columns'
                          : 'View: 1 Column'
                        : themeGridCols === 2
                          ? 'Hiển thị: 2 cột'
                          : 'Hiển thị: 1 cột'}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={isSandboxOpen}
                    onClick={() => {
                      SoundEngine.playTap();
                      onToggleSandbox();
                      closeMenu();
                    }}
                    className="banner-control-pill h-9 w-full inline-flex items-center justify-center gap-1.5 px-3 rounded-full typo-button font-bold cursor-pointer transition-all"
                  >
                    <WebIcon name="sliders" className="w-3.5 h-3.5 shrink-0" />
                    <span>{isEn ? 'UI Kit' : 'Bộ mẫu'}</span>
                  </button>

                  {hasActiveFilter && (
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playTap();
                        onClearFilters();
                        closeMenu();
                      }}
                      className="banner-control-pill h-9 w-full inline-flex items-center justify-center gap-1.5 px-3 rounded-full typo-button font-bold cursor-pointer transition-all"
                    >
                      <WebIcon name="x" className="w-3.5 h-3.5 shrink-0" />
                      <span>{isEn ? 'Clear filters' : 'Xóa lọc'}</span>
                    </button>
                  )}
                </div>
              </>
            )}
          </CompactBannerMenu>
        </div>

        <div
          id="interface-hero-banner-controls"
          className="banner-desktop-controls relative z-30 flex flex-wrap items-center justify-between gap-2 mt-auto w-full"
        >
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <div className="relative inline-block text-left" ref={familyFilterMenuRef}>
              <button
                id="interface-family-filter-btn"
                type="button"
                onClick={() => {
                  SoundEngine.playTap();
                  setIsFamilyFilterOpen((prev) => !prev);
                }}
                className="banner-control-pill h-9 inline-flex items-center gap-2 px-3.5 py-0 rounded-full transition-colors cursor-pointer typo-button font-bold font-play"
                title={isEn ? 'Theme family filter' : 'Bộ lọc nhóm giao diện'}
                aria-label={isEn ? 'Theme family filter' : 'Bộ lọc nhóm giao diện'}
                aria-expanded={isFamilyFilterOpen}
                aria-haspopup="listbox"
              >
                <WebIcon name="sliders" className="w-4 h-4 shrink-0" />
                <span>
                  {selectedFamilyFilter === 'all'
                    ? isEn
                      ? `All Families (${displayedThemesCount})`
                      : `Tất cả nhóm (${displayedThemesCount})`
                    : (() => {
                        const activeGrp = cardStyleGroups.find((g) => g.id === selectedFamilyFilter);
                        if (!activeGrp) return isEn ? 'Filter' : 'Bộ lọc';
                        return `${isEn ? activeGrp.labelEn : activeGrp.label} (${activeGrp.presets.length})`;
                      })()}
                </span>
                <WebIcon
                  name="chevron-down"
                  className={`w-3.5 h-3.5 transition-transform duration-200 shrink-0 ${
                    isFamilyFilterOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {isFamilyFilterOpen && (
                  <SpringDropdownMenu
                    id="interface-family-filter-listbox"
                    data-element-type="card"
                    placement="down"
                    origin="0% 0%"
                    role="listbox"
                    className="banner-dropdown-menu bento-card glass-card absolute left-0 top-[calc(100%+8px)] w-max min-w-[14.5rem] max-w-full rounded-[14px] py-2 px-2 z-50 flex flex-col gap-1"
                  >
                    <button
                      type="button"
                      role="option"
                      aria-selected={selectedFamilyFilter === 'all'}
                      data-selected={selectedFamilyFilter === 'all' ? 'true' : 'false'}
                      onClick={() => {
                        SoundEngine.playTap();
                        onSelectFamilyFilter('all');
                        setIsFamilyFilterOpen(false);
                      }}
                      className="theme-dropdown-option w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-[14px] typo-nav font-play transition-all cursor-pointer text-left"
                    >
                      <span className="inline-flex items-center gap-2 truncate">
                        <WebIcon name="grid" className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{isEn ? 'All Families' : 'Tất cả giao diện'}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 shrink-0">
                        <span className="typo-badge font-mono opacity-75 tabular-nums">
                          {displayedThemesCount}
                        </span>
                        {selectedFamilyFilter === 'all' && (
                          <SpringTick active={selectedFamilyFilter === 'all'} />
                        )}
                      </span>
                    </button>

                    {cardStyleGroups.map((grp) => {
                      const isSelectedTab = selectedFamilyFilter === grp.id;
                      return (
                        <button
                          key={grp.id}
                          type="button"
                          role="option"
                          aria-selected={isSelectedTab}
                          data-selected={isSelectedTab ? 'true' : 'false'}
                          onClick={() => {
                            SoundEngine.playTap();
                            onSelectFamilyFilter(grp.id);
                            setIsFamilyFilterOpen(false);
                          }}
                          className="theme-dropdown-option w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-[14px] typo-nav font-play transition-all cursor-pointer text-left"
                        >
                          <span className="inline-flex items-center gap-2 truncate">
                            <WebIcon name={grp.icon} className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{isEn ? grp.labelEn : grp.label}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5 shrink-0">
                            <span className="typo-badge font-mono opacity-75 tabular-nums">
                              {grp.presets.length}
                            </span>
                            {isSelectedTab && <SpringTick active={isSelectedTab} />}
                          </span>
                        </button>
                      );
                    })}
                  </SpringDropdownMenu>
                )}
              </AnimatePresence>
            </div>

            <div
              role="group"
              aria-label={isEn ? 'Filter by mechanism' : 'Lọc theo chế độ Sáng, Tối, Màu'}
              className={`banner-control-pill h-9 inline-flex items-center gap-1 px-1.5 py-1 rounded-full ${
                isNeumorphismActive ? 'border-0' : 'border'
              }`}
            >
              {MECHANISM_OPTIONS.map((item) => {
                const active = selectedMechanismFilter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      SoundEngine.playTap();
                      onSelectMechanismFilter(item.id);
                    }}
                    className={`px-2.5 py-0.5 rounded-full typo-badge font-bold cursor-pointer transition-all whitespace-nowrap border-0 ${
                      active ? 'shadow-xs' : 'opacity-80 hover:opacity-100'
                    }`}
                    style={
                      active
                        ? { background: 'var(--bg-button-primary)', color: 'var(--text-button-primary, #FFFFFF)' }
                        : { color: 'var(--text-primary)' }
                    }
                  >
                    {isEn ? item.labelEn : item.labelVi}
                  </button>
                );
              })}
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  SoundEngine.playTap();
                  onClearFilters();
                }}
                className={`banner-control-pill h-9 inline-flex items-center gap-1.5 px-3 py-0 rounded-full ${
                  isNeumorphismActive ? 'border-0' : 'border'
                } typo-button font-bold cursor-pointer transition-all hover:opacity-90 whitespace-nowrap shrink-0`}
                title={isEn ? 'Clear filters' : 'Xóa bộ lọc'}
              >
                <WebIcon name="x" className="w-3.5 h-3.5 shrink-0" />
                <span>{isEn ? 'Clear' : 'Xóa lọc'}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              id="interface-neu-standard-toggle-btn"
              type="button"
              role="switch"
              aria-checked={isNeumorphismActive}
              aria-pressed={isNeumorphismActive}
              data-visual-mode={visualThemeMode}
              onClick={onToggleVisualThemeMode}
              className={`banner-control-pill h-9 inline-flex items-center gap-2 px-3.5 py-0 rounded-full typo-button font-bold cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                isNeumorphismActive ? 'border-0' : 'border'
              }`}
              style={
                isNeumorphismActive
                  ? {
                      background: 'var(--bg-button-primary)',
                      color: 'var(--text-button-primary, #FFFFFF)',
                    }
                  : undefined
              }
              title={
                isEn
                  ? isNeumorphismActive
                    ? 'Switch to Standard visual theme'
                    : 'Switch to Neumorphism visual theme'
                  : isNeumorphismActive
                    ? 'Chuyển về giao diện Chuẩn'
                    : 'Chuyển sang giao diện Nổi khối'
              }
            >
              <WebIcon
                name={isNeumorphismActive ? 'sparkles' : 'layers'}
                className="w-3.5 h-3.5 shrink-0"
              />
              <span>
                {isEn
                  ? isNeumorphismActive
                    ? 'Theme: Neumorphism'
                    : 'Theme: Standard'
                  : isNeumorphismActive
                    ? 'Chế độ: Nổi khối'
                    : 'Chế độ: Chuẩn'}
              </span>
            </button>

            <button
              id="interface-grid-cols-toggle-btn"
              type="button"
              aria-pressed={themeGridCols === 1}
              onClick={onToggleThemeGridCols}
              className={`banner-control-pill h-9 inline-flex items-center gap-1.5 px-3 py-0 rounded-full typo-button font-bold cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                isNeumorphismActive ? 'border-0' : 'border'
              }`}
              title={
                isEn
                  ? themeGridCols === 2
                    ? 'Switch to 1-column card view'
                    : 'Switch to 2-column card view'
                  : themeGridCols === 2
                    ? 'Đổi kích thước thẻ sang 1 cột'
                    : 'Đổi kích thước thẻ sang 2 cột'
              }
            >
              <WebIcon name={themeGridCols === 2 ? 'layout-grid' : 'list'} className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isEn
                  ? themeGridCols === 2
                    ? '2 Cols'
                    : '1 Col'
                  : themeGridCols === 2
                    ? '2 cột'
                    : '1 cột'}
              </span>
            </button>

            <button
              id="interface-uikit-toggle-btn"
              type="button"
              aria-pressed={isSandboxOpen}
              onClick={() => {
                SoundEngine.playTap();
                onToggleSandbox();
              }}
              className={`banner-control-pill h-9 inline-flex items-center gap-1.5 px-3 py-0 rounded-full typo-button font-bold cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                isNeumorphismActive ? 'border-0' : 'border'
              }`}
              title={isEn ? 'Toggle Neumorphism UI Kit' : 'Bật/tắt bộ mẫu giao diện'}
            >
              <WebIcon name="sliders" className="w-3.5 h-3.5 shrink-0" />
              <span>{isEn ? 'UI Kit' : 'Bộ mẫu'}</span>
            </button>
          </div>
        </div>
      </section>
    );
  }
);
