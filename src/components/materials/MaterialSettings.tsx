import React from 'react';
import { WebIcon } from '@/components/ui/WebIcon';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { useTheme, useMaterial } from '@/hooks/useTheme';
import {
  DEFAULT_CORNER_RADIUS,
  MAX_CORNER_RADIUS,
  MIN_CORNER_RADIUS,
} from '@/config/ui/themeDefaults';
import { DEFAULT_MATERIAL_ID } from '@/config/ui/materialTokens';
import type { ColorSchemeMode } from '@/config/ui/theme.types';

export interface MaterialSettingsProps {
  isEn: boolean;
  onShowNotification?: (msg: string) => void;
}

const APPEARANCE_MODES: ReadonlyArray<{
  id: ColorSchemeMode;
  icon: string;
  labelVi: string;
  labelEn: string;
}> = [
  { id: 'light', icon: 'sun', labelVi: 'Sáng', labelEn: 'Light' },
  { id: 'dark', icon: 'moon', labelVi: 'Tối', labelEn: 'Dark' },
  { id: 'system', icon: 'monitor', labelVi: 'Hệ thống', labelEn: 'System' },
];

export const MaterialSettings: React.FC<MaterialSettingsProps> = React.memo(
  ({ isEn, onShowNotification }) => {
    const {
      colorSchemeMode,
      setColorSchemeMode,
      cornerRadius,
      setCornerRadius,
      resetCornerRadius,
      isCornerRadiusCustomized,
      glassSettings,
      updateGlassSettings,
      resetGlassSettings,
      isGlassCustomized,
    } = useTheme();
    const { materialId, activeMaterial, resetMaterial } = useMaterial();

    const blurEnabled = activeMaterial.supportsBlur;
    const isDefaultMat = materialId === DEFAULT_MATERIAL_ID;

    const handleSchemeChange = (mode: ColorSchemeMode) => {
      SoundEngine.playGlassChime();
      setColorSchemeMode(mode);
      onShowNotification?.(
        isEn
          ? `✓ Appearance switched to ${mode.toUpperCase()} (Material preserved)`
          : `✓ Đã chuyển chế độ ${mode === 'light' ? 'Sáng' : mode === 'dark' ? 'Tối' : 'Hệ thống'} (Giữ nguyên chất liệu)`
      );
    };

    const handleResetMaterial = () => {
      SoundEngine.playGlassChime();
      resetMaterial();
      onShowNotification?.(
        isEn
          ? '✓ Reset surface material to Liquid Glass (Wallpaper & Brand preserved)'
          : '✓ Đã đặt lại chất liệu về Kính Lỏng (Giữ nguyên Hình nền & Màu thương hiệu)'
      );
    };

    return (
      <section
        id="material-studio-settings"
        data-section-card="true"
        data-card-level="2"
        className="bento-card glass-card w-full p-4 rounded-[var(--radius-card,14px)] border flex flex-col gap-3.5 text-left"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-subcard)]">
          <div className="flex items-center gap-2 min-w-0">
            <WebIcon
              name="sliders"
              className="w-4 h-4 shrink-0"
              style={{ color: 'var(--text-link, var(--color-primary))' }}
            />
            <h2 className="typo-h4 font-play font-bold truncate" style={{ color: 'var(--text-heading)' }}>
              {isEn ? 'Design System & Surface Controls' : 'Tùy chỉnh Hệ Thiết Kế & Quang Học Bề Mặt'}
            </h2>
          </div>

          <button
            type="button"
            disabled={isDefaultMat}
            onClick={handleResetMaterial}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full typo-badge font-bold border cursor-pointer transition-opacity disabled:opacity-45 disabled:cursor-not-allowed"
            style={{
              background: 'var(--bg-button-secondary)',
              borderColor: 'var(--border-subcard)',
              color: 'var(--text-primary)',
            }}
          >
            <WebIcon name="rotate-ccw" className="w-3.5 h-3.5 shrink-0" />
            <span>{isEn ? 'Reset Material' : 'Đặt lại Chất liệu'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* 1. Independent Light / Dark / System Appearance */}
          <div
            data-sub-card="true"
            className="sub-card rounded-[var(--radius-subcard,12px)] p-3 border flex flex-col justify-between gap-2.5"
          >
            <div className="flex flex-col gap-0.5">
              <span className="typo-body-sm font-bold" style={{ color: 'var(--text-heading)' }}>
                {isEn ? 'Independent Light / Dark' : 'Chế độ Sáng / Tối độc lập'}
              </span>
              <span className="typo-badge" style={{ color: 'var(--text-muted)' }}>
                {isEn
                  ? 'Changes appearance without switching Material'
                  : 'Đổi Sáng/Tối không làm đổi chất liệu đang chọn'}
              </span>
            </div>

            <div
              role="group"
              aria-label={isEn ? 'Appearance Mode' : 'Chế độ Sáng Tối'}
              className="grid grid-cols-3 gap-1 p-1 rounded-full border"
              style={{
                background: 'var(--bg-nested-card)',
                borderColor: 'var(--border-subcard)',
              }}
            >
              {APPEARANCE_MODES.map((opt) => {
                const active = colorSchemeMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSchemeChange(opt.id)}
                    className="inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-full typo-badge font-bold cursor-pointer transition-all border-0"
                    style={
                      active
                        ? {
                            background: 'var(--bg-button-primary)',
                            color: 'var(--text-button-primary, #FFFFFF)',
                          }
                        : { color: 'var(--text-secondary)' }
                    }
                  >
                    <WebIcon name={opt.icon} className="w-3 h-3 shrink-0" />
                    <span>{isEn ? opt.labelEn : opt.labelVi}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Fixed Design System Corner Radius (Shell Corners Locked) */}
          <div
            data-sub-card="true"
            className="sub-card rounded-[var(--radius-subcard,12px)] p-3 border flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="typo-body-sm font-bold truncate" style={{ color: 'var(--text-heading)' }}>
                  {isEn ? 'Global Corner Radius' : 'Bo góc Hệ Thiết Kế'}
                </span>
                <span className="typo-badge" style={{ color: 'var(--text-muted)' }}>
                  {isEn ? 'Header bottom · Footer top locked' : 'Khóa 2 góc dưới Header & 2 góc trên Footer'}
                </span>
              </div>
              <span
                className="typo-badge font-mono font-bold px-2 py-0.5 rounded-full border shrink-0 tabular-nums"
                style={{
                  background: 'var(--bg-nested-card)',
                  borderColor: 'var(--border-subcard)',
                  color: 'var(--text-link, var(--color-primary))',
                }}
              >
                {cornerRadius}px
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="range"
                min={MIN_CORNER_RADIUS}
                max={MAX_CORNER_RADIUS}
                step={1}
                value={cornerRadius}
                aria-label={isEn ? 'Global corner radius' : 'Độ bo góc toàn hệ thống'}
                onChange={(e) => setCornerRadius(Number(e.target.value))}
                className="w-full accent-[var(--color-primary)] cursor-pointer"
              />
              {isCornerRadiusCustomized() && (
                <button
                  type="button"
                  onClick={() => {
                    SoundEngine.playTap();
                    resetCornerRadius();
                  }}
                  title={isEn ? `Reset to ${DEFAULT_CORNER_RADIUS}px` : `Đặt lại ${DEFAULT_CORNER_RADIUS}px`}
                  className="p-1.5 rounded-full border cursor-pointer shrink-0"
                  style={{
                    background: 'var(--bg-button-secondary)',
                    borderColor: 'var(--border-subcard)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <WebIcon name="rotate-ccw" className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* 3. Optical Blur Controls (ONLY for blur-capable Materials) */}
          <div
            data-sub-card="true"
            className="sub-card rounded-[var(--radius-subcard,12px)] p-3 border flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="typo-body-sm font-bold truncate" style={{ color: 'var(--text-heading)' }}>
                  {isEn ? 'Optical Blur Intensity' : 'Độ mờ Quang Học (Blur)'}
                </span>
                <span className="typo-badge" style={{ color: 'var(--text-muted)' }}>
                  {blurEnabled
                    ? isEn
                      ? `Supported by ${activeMaterial.preset.nameEn}`
                      : `Hỗ trợ trên ${activeMaterial.preset.nameVi}`
                    : isEn
                      ? 'Opaque material — blur disabled by physics'
                      : 'Chất liệu đặc — tự động tắt blur để giữ vật lý'}
                </span>
              </div>
              <span
                className="typo-badge font-mono font-bold px-2 py-0.5 rounded-full border shrink-0 tabular-nums"
                style={{
                  background: 'var(--bg-nested-card)',
                  borderColor: 'var(--border-subcard)',
                  color: blurEnabled ? 'var(--text-link, var(--color-primary))' : 'var(--text-muted)',
                }}
              >
                {blurEnabled ? `${glassSettings.blurIntensity}px` : '0px'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="range"
                min={4}
                max={32}
                step={1}
                disabled={!blurEnabled}
                value={blurEnabled ? glassSettings.blurIntensity : 0}
                aria-label={isEn ? 'Optical blur intensity' : 'Cường độ mờ quang học'}
                onChange={(e) => updateGlassSettings({ blurIntensity: Number(e.target.value) })}
                className="w-full accent-[var(--color-primary)] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              />
              {blurEnabled && isGlassCustomized() && (
                <button
                  type="button"
                  onClick={() => {
                    SoundEngine.playTap();
                    resetGlassSettings();
                  }}
                  title={isEn ? 'Reset blur settings' : 'Đặt lại độ mờ mặc định'}
                  className="p-1.5 rounded-full border cursor-pointer shrink-0"
                  style={{
                    background: 'var(--bg-button-secondary)',
                    borderColor: 'var(--border-subcard)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <WebIcon name="rotate-ccw" className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }
);
