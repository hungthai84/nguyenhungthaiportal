import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { WebIcon } from '@/components/ui/WebIcon';
import {
  DEFAULT_NAV_SOUND_PREFS,
  NAV_SOUND_GROUPS,
  NAV_SOUND_PREFS_EVENT,
  NAV_SOUND_PRESETS,
  SoundEngine,
  type NavSoundGroupId,
  type NavSoundPrefsMap,
  type NavSoundPresetId,
} from '@/components/ui/SoundEngine';
import { AUDIO_PREF_EVENT, getSavedMutedPref, saveMutedPref } from '@/utils/audioPreference';

export interface NavigationSoundSettingsProps {
  isEn: boolean;
  onShowNotification?: (msg: string) => void;
}

export const NavigationSoundSettings: React.FC<NavigationSoundSettingsProps> = React.memo(
  ({ isEn, onShowNotification }) => {
    const [prefs, setPrefs] = useState<NavSoundPrefsMap>(() => SoundEngine.getNavSoundPrefs());
    const [isGlobalMuted, setIsGlobalMuted] = useState<boolean>(() => getSavedMutedPref(false));
    const [activePreviewGroup, setActivePreviewGroup] = useState<NavSoundGroupId | null>(null);

    useEffect(() => {
      if (typeof window === 'undefined') return;
      const handlePrefsSync = (evt: Event) => {
        const detail = (evt as CustomEvent<NavSoundPrefsMap>).detail;
        setPrefs(detail ? { ...detail } : SoundEngine.getNavSoundPrefs());
      };
      const handleMuteSync = (evt: Event) => {
        const detail = (evt as CustomEvent<{ muted?: boolean }>).detail;
        setIsGlobalMuted(
          typeof detail?.muted === 'boolean' ? detail.muted : getSavedMutedPref(false)
        );
      };
      window.addEventListener(NAV_SOUND_PREFS_EVENT, handlePrefsSync);
      window.addEventListener(AUDIO_PREF_EVENT, handleMuteSync);
      return () => {
        window.removeEventListener(NAV_SOUND_PREFS_EVENT, handlePrefsSync);
        window.removeEventListener(AUDIO_PREF_EVENT, handleMuteSync);
      };
    }, []);

    const isCustomized = useMemo(() => {
      return (Object.keys(DEFAULT_NAV_SOUND_PREFS) as NavSoundGroupId[]).some(
        (groupId) => prefs[groupId] !== DEFAULT_NAV_SOUND_PREFS[groupId]
      );
    }, [prefs]);

    const triggerPreviewVisual = useCallback((groupId: NavSoundGroupId) => {
      setActivePreviewGroup(groupId);
      window.setTimeout(() => {
        setActivePreviewGroup((prev) => (prev === groupId ? null : prev));
      }, 360);
    }, []);

    const handleToggleGlobalSound = useCallback(() => {
      const nextMuted = !isGlobalMuted;
      setIsGlobalMuted(nextMuted);
      SoundEngine.setGlobalMuted(nextMuted);
      saveMutedPref(nextMuted);
      if (!nextMuted) {
        SoundEngine.playNavGroupPreview('headerNav');
      }
      onShowNotification?.(
        isEn
          ? nextMuted
            ? 'Global UI sounds muted'
            : '✓ Global UI sounds enabled'
          : nextMuted
            ? 'Đã tắt âm thanh giao diện toàn trang'
            : '✓ Đã bật âm thanh giao diện toàn trang'
      );
    }, [isEn, isGlobalMuted, onShowNotification]);

    const handleChangePreset = useCallback(
      (groupId: NavSoundGroupId, nextPreset: NavSoundPresetId) => {
        const updated = SoundEngine.setNavGroupSoundPreset(groupId, nextPreset);
        setPrefs(updated);
        if (nextPreset !== 'off') {
          if (isGlobalMuted) {
            setIsGlobalMuted(false);
            SoundEngine.setGlobalMuted(false);
            saveMutedPref(false);
          }
          SoundEngine.playNavGroupPreview(groupId, nextPreset);
          triggerPreviewVisual(groupId);
        }
        const groupMeta = NAV_SOUND_GROUPS.find((g) => g.id === groupId);
        const presetMeta = NAV_SOUND_PRESETS.find((p) => p.id === nextPreset);
        if (groupMeta && presetMeta) {
          onShowNotification?.(
            isEn
              ? `✓ ${groupMeta.labelEn}: ${presetMeta.labelEn}`
              : `✓ ${groupMeta.labelVi}: ${presetMeta.labelVi}`
          );
        }
      },
      [isEn, isGlobalMuted, onShowNotification, triggerPreviewVisual]
    );

    const handlePreviewGroup = useCallback(
      (groupId: NavSoundGroupId) => {
        if (prefs[groupId] === 'off') return;
        if (isGlobalMuted) {
          setIsGlobalMuted(false);
          SoundEngine.setGlobalMuted(false);
          saveMutedPref(false);
        }
        SoundEngine.playNavGroupPreview(groupId);
        triggerPreviewVisual(groupId);
      },
      [isGlobalMuted, prefs, triggerPreviewVisual]
    );

    const handleResetDefaults = useCallback(() => {
      const reset = SoundEngine.resetNavSoundPrefs();
      setPrefs(reset);
      if (!isGlobalMuted) {
        SoundEngine.playNavGroupPreview('headerNav');
      }
      onShowNotification?.(
        isEn
          ? '✓ Restored default navigation sound effects for all 6 groups'
          : '✓ Đã khôi phục âm thanh mặc định cho cả 6 nhóm nút điều hướng'
      );
    }, [isEn, isGlobalMuted, onShowNotification]);

    return (
      <section
        id="navigation-sound-studio"
        data-section-card="true"
        data-card-level="2"
        aria-label={
          isEn
            ? 'Navigation Button Sound Studio'
            : 'Tùy chỉnh âm thanh cho từng nhóm nút điều hướng'
        }
        className="bento-card glass-card w-full p-4 rounded-[var(--radius-card,14px)] border flex flex-col gap-3.5 text-left"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-subcard)]">
          <div className="flex items-center gap-2 min-w-0">
            <WebIcon
              name={isGlobalMuted ? 'volume-x' : 'volume-2'}
              className="w-4 h-4 shrink-0"
              style={{ color: 'var(--text-link, var(--color-primary))' }}
            />
            <div className="flex flex-col min-w-0">
              <h2
                className="typo-h4 font-play font-bold truncate"
                style={{ color: 'var(--text-heading)' }}
              >
                {isEn
                  ? 'Navigation Sound Effects by Button Group'
                  : 'Âm thanh tùy chỉnh theo từng nhóm nút điều hướng'}
              </h2>
              <span className="typo-caption" style={{ color: 'var(--text-muted)' }}>
                {isEn
                  ? 'Assign a distinct acoustic timbre to each navigation group (saved automatically).'
                  : 'Gán âm sắc riêng biệt cho từng nhóm nút điều hướng và tự động lưu trên trình duyệt.'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              id="nav-sound-global-toggle-btn"
              type="button"
              aria-pressed={!isGlobalMuted}
              onClick={handleToggleGlobalSound}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full typo-badge font-bold border cursor-pointer transition-all ${
                !isGlobalMuted
                  ? 'border-transparent'
                  : 'ums-surface-btn bg-[var(--bg-button-secondary)] border-[var(--border-subcard)] text-[var(--text-primary)]'
              }`}
              style={
                !isGlobalMuted
                  ? {
                      background: 'var(--bg-button-primary)',
                      color: 'var(--text-button-primary, #FFFFFF)',
                      borderColor: 'transparent',
                    }
                  : undefined
              }
            >
              <WebIcon name={isGlobalMuted ? 'volume-x' : 'volume-2'} className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isEn
                  ? isGlobalMuted
                    ? 'Sound Muted'
                    : 'Sound On'
                  : isGlobalMuted
                    ? 'Đang tắt âm'
                    : 'Đang bật âm'}
              </span>
            </button>

            <button
              id="nav-sound-reset-btn"
              type="button"
              disabled={!isCustomized}
              onClick={handleResetDefaults}
              className="ums-surface-btn inline-flex items-center gap-1.5 px-3 py-1 rounded-full typo-badge font-bold border border-[var(--border-subcard)] bg-[var(--bg-button-secondary)] text-[var(--text-primary)] cursor-pointer transition-opacity disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <WebIcon name="rotate-ccw" className="w-3.5 h-3.5 shrink-0" />
              <span>{isEn ? 'Reset Defaults' : 'Mặc định'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {NAV_SOUND_GROUPS.map((group) => {
            const currentPreset = prefs[group.id] ?? group.defaultPreset;
            const isGroupMuted = currentPreset === 'off';
            const isPreviewing = activePreviewGroup === group.id;

            return (
              <div
                key={group.id}
                data-sub-card="true"
                className={`sub-card rounded-[var(--radius-subcard,12px)] p-3 border flex flex-col justify-between gap-2.5 transition-transform duration-200 ${
                  isPreviewing ? 'scale-[1.01]' : ''
                }`}
                style={
                  isPreviewing
                    ? { borderColor: 'var(--color-primary)' }
                    : undefined
                }
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 border"
                    style={{
                      background: 'var(--bg-button-secondary)',
                      borderColor: 'var(--border-subcard)',
                      color: isGroupMuted
                        ? 'var(--text-muted)'
                        : 'var(--text-link, var(--color-primary))',
                    }}
                  >
                    <WebIcon name={group.icon} className="w-4 h-4 shrink-0" />
                  </span>
                  <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                    <span
                      className="typo-body-sm font-bold leading-snug truncate"
                      style={{ color: 'var(--text-heading)' }}
                    >
                      {isEn ? group.labelEn : group.labelVi}
                    </span>
                    <span
                      className="typo-caption leading-snug"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {isEn ? group.descEn : group.descVi}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <select
                    id={`nav-sound-select-${group.id}`}
                    aria-label={isEn ? group.labelEn : group.labelVi}
                    value={currentPreset}
                    onChange={(e) =>
                      handleChangePreset(group.id, e.target.value as NavSoundPresetId)
                    }
                    className="flex-1 min-w-0 h-9 px-2.5 rounded-lg border typo-caption font-semibold cursor-pointer focus:outline-none"
                    style={{
                      background: 'var(--bg-card)',
                      borderColor: 'var(--border-subcard)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {NAV_SOUND_PRESETS.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {isEn ? preset.labelEn : preset.labelVi}
                        {preset.id === group.defaultPreset
                          ? isEn
                            ? ' (Default)'
                            : ' (Mặc định)'
                          : ''}
                      </option>
                    ))}
                  </select>

                  <button
                    id={`nav-sound-preview-${group.id}`}
                    type="button"
                    disabled={isGroupMuted}
                    onClick={() => handlePreviewGroup(group.id)}
                    title={isEn ? 'Preview sound' : 'Nghe thử âm thanh'}
                    aria-label={
                      isEn
                        ? `Preview sound for ${group.labelEn}`
                        : `Nghe thử âm thanh ${group.labelVi}`
                    }
                    className="ums-surface-btn h-9 px-3 rounded-lg border border-[var(--border-subcard)] bg-[var(--bg-button-secondary)] text-[var(--text-primary)] typo-badge font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <WebIcon name="play" className="w-3.5 h-3.5 shrink-0" />
                    <span>{isEn ? 'Test' : 'Nghe'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }
);

NavigationSoundSettings.displayName = 'NavigationSoundSettings';

export default NavigationSoundSettings;
