'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SystemData } from '@/types';
import { WebIcon } from '@/components/ui/WebIcon';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { cn } from '@/lib/utils';
import { SYSTEMS_DATA } from '@/data/systems';
import {
  SYSTEM_DESIGN_MAP,
  SYSTEM_TECH_SPECS_MAP,
  SYSTEM_CONNECTIONS_MAP,
} from './systemsMeta';
import {
  normalizePlayableMp4Src,
  observeVideoVisibility,
  resetVideoElement,
  restartBgVideoLoop,
  tryRecoverMp4VideoError,
} from '@/utils/videoPlayback';

export interface SystemDrMarioPillViewProps {
  systems: SystemData[];
  isEn: boolean;
  isDark?: boolean;
  viewLayoutMode: 'grid' | 'list';
  gridRef?: React.RefObject<HTMLDivElement | null>;
  onOpenExternalUrl: (e: React.MouseEvent, url: string) => void;
  cardRef?: (id: string, el: HTMLElement | null) => void;
}

interface SystemCardTileProps {
  sys: SystemData;
  orderNumber: string;
  isEn: boolean;
  isDark: boolean;
  isSelected: boolean;
  onSelectSpecs: (id: string) => void;
  onOpenExternalUrl: (e: React.MouseEvent, url: string) => void;
  tileRef?: (el: HTMLElement | null) => void;
}

const SystemCardTile: React.FC<SystemCardTileProps> = React.memo(
  ({
    sys,
    orderNumber,
    isEn,
    isDark,
    isSelected,
    onSelectSpecs,
    onOpenExternalUrl,
    tileRef,
  }) => {
    const meta = SYSTEM_DESIGN_MAP[sys.id] || SYSTEM_DESIGN_MAP.sdp;
    const tech = SYSTEM_TECH_SPECS_MAP[sys.id] || SYSTEM_TECH_SPECS_MAP.sdp;
    const cardColor = isDark ? meta.darkAccent : meta.lightAccent;
    const uptimeNum = Number.parseFloat(tech.uptimePct) || 99.98;

    const [isHoverPreview, setIsHoverPreview] = useState(false);
    const [isPinnedVideo, setIsPinnedVideo] = useState(false);
    const [imageFailed, setImageFailed] = useState(false);
    const isVideoActive = isHoverPreview || isPinnedVideo;

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const [videoSrc, setVideoSrc] = useState<string>(() =>
      sys.videoUrl ? normalizePlayableMp4Src(sys.videoUrl) : ''
    );

    useEffect(() => {
      setVideoSrc(sys.videoUrl ? normalizePlayableMp4Src(sys.videoUrl) : '');
    }, [sys.videoUrl]);

    useEffect(() => {
      const tileEl = document.getElementById(`system-card-${sys.id}`);
      return observeVideoVisibility(tileEl, (visible) => {
        if (!visible && videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
        }
      });
    }, [sys.id]);

    useEffect(() => {
      return () => {
        resetVideoElement(videoRef.current);
      };
    }, []);

    const leftTextColor = meta.isLightCard ? '#1C1917' : '#FFFFFF';
    const displayName = isEn ? sys.nameEn : sys.nameVi;
    const displayDesc = isEn ? sys.descEn : sys.descVi;
    const segmentLabel = isEn ? tech.ecosystemLabelEn : tech.ecosystemLabel;

    return (
      <article
        ref={tileRef}
        id={`system-card-${sys.id}`}
        data-system-pill-id={sys.id}
        data-element-type="card"
        data-section-card="true"
        data-card-level="2"
        data-card-type="media"
        data-card-surface="glass"
        data-card-elevation="elevated"
        data-card-interaction="clickable"
        data-selected={isSelected ? 'true' : 'false'}
        role="button"
        tabIndex={0}
        onClick={() => {
          SoundEngine.playTap();
          onSelectSpecs(sys.id);
        }}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            SoundEngine.playTap();
            onSelectSpecs(sys.id);
          }
        }}
        className="system-card-tile project-card card-item bento-card glass-card u050 u308-it relative h-full p-0 flex flex-col justify-between border select-none cursor-pointer font-play min-w-0 overflow-hidden"
        style={
          {
            borderColor: `${cardColor}45`,
            padding: 0,
            '--u050-accent': cardColor,
            '--pill-accent': cardColor,
          } as React.CSSProperties
        }
      >
        {/* 1. Ảnh bìa thẻ Hệ thống (.u308-ph cho FLIP morphing giữa Grid và List) */}
        <div
          data-media-card="image"
          className="project-card-banner u308-ph relative z-10 w-full m-0 px-3 pt-3 pb-0 bg-transparent shrink-0 box-border border-0"
          onMouseEnter={() => {
            if (sys.videoUrl) setIsHoverPreview(true);
          }}
          onMouseLeave={() => setIsHoverPreview(false)}
        >
          <div className="project-card-banner-frame relative w-full aspect-[16/10] overflow-hidden rounded-[10px] bg-[var(--surface-tertiary-bg,var(--bg-subcard))] border border-[var(--border-subcard)]">
            <div
              aria-hidden="true"
              className="absolute inset-0 flex flex-col items-center justify-center gap-1 p-2"
              style={{ background: meta.vibrantBg, color: leftTextColor }}
            >
              <WebIcon name={meta.iconName} className="w-7 h-7 opacity-90" />
              <span className="text-xs font-mono font-bold tracking-wider">
                {sys.abbr}
              </span>
            </div>

            {!imageFailed && (
              <img
                src={meta.illustrationSrc || sys.imageUrl}
                alt={`${sys.abbr} — ${displayName}`}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className={cn(
                  'relative z-[1] w-full h-full object-cover object-center rounded-[10px] block m-0 p-0 transition-opacity duration-300',
                  isVideoActive ? 'opacity-0' : 'opacity-100'
                )}
              />
            )}

            {sys.videoUrl && isVideoActive && (
              <video
                ref={videoRef}
                src={videoSrc}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                onEnded={(e) => restartBgVideoLoop(e.currentTarget)}
                onError={(e) => {
                  tryRecoverMp4VideoError(e.currentTarget, sys.videoUrl, {
                    onFallbackSrc: setVideoSrc,
                  });
                }}
                className="absolute inset-0 z-[2] w-full h-full object-cover rounded-[10px]"
              />
            )}

            <div
              className="project-card-banner-scrim absolute inset-0 z-[3] pointer-events-none rounded-[10px]"
              style={{
                background:
                  'linear-gradient(180deg, rgba(15, 23, 42, 0.38) 0%, rgba(15, 23, 42, 0.04) 45%, rgba(15, 23, 42, 0.56) 100%)',
              }}
            />

            <span className="project-card-group-badge absolute top-2.5 left-2.5 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full typo-badge font-semibold text-white bg-slate-950/60 border border-white/25 backdrop-blur-md max-w-[64%] truncate pointer-events-none">
              <span className="u050-dot" aria-hidden="true" />
              <WebIcon name="layers" className="w-3 h-3 shrink-0" style={{ color: '#38BDF8' }} />
              <span className="truncate">{segmentLabel}</span>
            </span>

            <span className="project-card-code-badge education-year-badge banner-control-pill absolute top-2.5 right-2.5 z-20 typo-badge font-mono px-2.5 py-1 rounded-full inline-flex items-center gap-1 font-semibold pointer-events-none">
              <WebIcon
                name={meta.iconName}
                className="w-3 h-3 shrink-0"
                style={{ color: 'var(--text-link, var(--color-primary))' }}
              />
              <span>{sys.abbr}</span>
            </span>

            {sys.videoUrl && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  SoundEngine.playTap();
                  setIsPinnedVideo((prev) => !prev);
                }}
                aria-label={
                  isPinnedVideo
                    ? isEn
                      ? `Pause ${sys.abbr} preview`
                      : `Dừng video ${sys.abbr}`
                    : isEn
                      ? `Play ${sys.abbr} preview`
                      : `Phát video ${sys.abbr}`
                }
                title={
                  isPinnedVideo
                    ? isEn
                      ? 'Pause video preview'
                      : 'Dừng xem thử video'
                    : isEn
                      ? 'Play video preview'
                      : 'Xem thử video'
                }
                className={cn(
                  'absolute bottom-2 right-2 z-20 w-7 h-7 rounded-full flex items-center justify-center bg-slate-950/65 text-white hover:bg-slate-950/85 backdrop-blur-sm border border-white/25 shadow-sm transition-opacity duration-200 cursor-pointer shrink-0',
                  isPinnedVideo ? 'opacity-100' : 'opacity-80 group-hover:opacity-100'
                )}
              >
                <WebIcon name={isVideoActive ? 'pause' : 'play'} className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 2. Thân thẻ Hệ thống (.u308-tx cho hiệu ứng trượt chữ khi sang List) */}
        <div className="project-card-body project-card__content u308-tx relative z-10 flex-1 flex flex-col justify-between gap-[var(--space-subcard-gap,12px)] p-[var(--grid-cards-padding,var(--space-card-padding,16px))] min-w-0">
          <div className="min-w-0 flex flex-col gap-1.5">
            <div className="card-header-sync w-full min-w-0 min-h-[2.85em]" style={{ color: cardColor }}>
              <h3
                className="u050-h typo-h4 card-title-synced font-play font-bold leading-snug m-0 p-0 w-full min-w-0 text-left block line-clamp-2"
                data-card-title="true"
                style={{
                  color: cardColor,
                  display: 'block',
                  textWrap: 'wrap',
                  wordBreak: 'normal',
                  overflowWrap: 'break-word',
                }}
                title={`${orderNumber} · ${sys.abbr} — ${displayName}`}
              >
                <span className="project-card-order-num font-mono font-bold mr-1.5 inline" style={{ color: cardColor }}>
                  {orderNumber}
                </span>
                <WebIcon
                  name={meta.iconName}
                  className="project-card-title-icon w-4 h-4 inline align-[-2px] mr-1.5 shrink-0"
                  style={{ color: cardColor }}
                />
                <span className="project-card-title-text inline" style={{ color: cardColor }}>
                  {displayName}
                </span>
              </h3>
            </div>

            <p className="typo-caption text-[var(--text-secondary)] leading-relaxed break-words m-0 line-clamp-2">
              {displayDesc}
            </p>

            {/* Thông tin mở rộng chỉ hiển thị ở chế độ Danh sách 2 cột (List view #308) */}
            <div className="u308-list-extra flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 text-xs text-[var(--text-secondary)] min-w-0">
              <span className="font-bold text-[var(--text-primary)] truncate">
                {sys.abbr}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{tech.slaCommitment}</span>
            </div>
          </div>

          <div className="project-card__actions mt-auto flex flex-col gap-2 pt-2.5 border-t border-[var(--border-subcard)] min-w-0">
            <div className="flex items-center gap-2 w-full min-w-0">
              <div className="flex-1 h-1.5 rounded-full bg-[var(--pillar-progress-track,rgba(148,163,184,0.28))] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(85, uptimeNum))}%`, backgroundColor: cardColor }}
                />
              </div>
              <span className="typo-badge font-mono font-bold tabular-nums shrink-0" style={{ color: cardColor }}>
                {tech.uptimePct}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 w-full min-w-0">
              {sys.url && sys.url !== '#' ? (
                <button
                  type="button"
                  className="u050-btn shrink-0 whitespace-nowrap"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenExternalUrl(e, sys.url);
                  }}
                >
                  <span>{isEn ? 'Live' : 'Truy cập'}</span>
                  <WebIcon name="external-link" className="w-3.5 h-3.5 shrink-0" />
                </button>
              ) : (
                <button
                  type="button"
                  className="u050-btn shrink-0 whitespace-nowrap opacity-85"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenExternalUrl(e, '');
                  }}
                >
                  <WebIcon name="clock" className="w-3.5 h-3.5 shrink-0" />
                  <span>{isEn ? 'Soon' : 'Tích hợp'}</span>
                </button>
              )}

              <span
                className="inline-flex items-center gap-1 typo-caption font-bold shrink-0 whitespace-nowrap"
                style={{ color: cardColor }}
              >
                <span>
                  {isSelected
                    ? isEn
                      ? 'Close'
                      : 'Đóng'
                    : isEn
                      ? 'Details'
                      : 'Chi tiết'}
                </span>
                <WebIcon
                  name={isSelected ? 'chevron-up' : 'arrow-right'}
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: cardColor }}
                />
              </span>
            </div>
          </div>
        </div>
      </article>
    );
  }
);

SystemCardTile.displayName = 'SystemCardTile';

export const SystemDrMarioPillView: React.FC<SystemDrMarioPillViewProps> = React.memo(
  ({
    systems,
    isEn,
    isDark = false,
    viewLayoutMode,
    gridRef,
    onOpenExternalUrl,
    cardRef,
  }) => {
    const [selectedSystemId, setSelectedSystemId] = useState<string | null>(null);
    const specPanelRef = useRef<HTMLDivElement | null>(null);

    const selectedSystem = selectedSystemId
      ? systems.find((s) => s.id === selectedSystemId) ||
        SYSTEMS_DATA.find((s) => s.id === selectedSystemId) ||
        null
      : null;

    const handleSelectSpecs = useCallback((id: string) => {
      setSelectedSystemId((prev) => (prev === id ? null : id));
    }, []);

    useEffect(() => {
      if (selectedSystemId && specPanelRef.current) {
        specPanelRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, [selectedSystemId]);

    const handleJumpToSystem = useCallback((targetId: string) => {
      SoundEngine.playTap();
      setSelectedSystemId(targetId);
      const el = document.getElementById(`system-card-${targetId}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, []);

    const selectedMeta = selectedSystem
      ? SYSTEM_DESIGN_MAP[selectedSystem.id] || SYSTEM_DESIGN_MAP.sdp
      : null;
    const selectedTech = selectedSystem
      ? SYSTEM_TECH_SPECS_MAP[selectedSystem.id] || SYSTEM_TECH_SPECS_MAP.sdp
      : null;
    const selectedFeatures = selectedSystem
      ? (isEn
          ? selectedSystem.features
          : selectedSystem.featuresVi ?? selectedSystem.features) ?? []
      : [];
    const selectedConnections = selectedSystem
      ? SYSTEM_CONNECTIONS_MAP[selectedSystem.id] || []
      : [];

    return (
      <div id="systems-pill-cards-wrapper" data-view-mode={viewLayoutMode}>
        {/* Selected System Technical Spec Drawer */}
        <AnimatePresence initial={false}>
          {selectedSystem && selectedMeta && selectedTech && (
            <motion.div
              ref={specPanelRef}
              key={`spec-panel-${selectedSystem.id}`}
              initial={{ opacity: 0, y: -10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div
                className="drmario-v2-spec-panel"
                style={{ '--pill-accent': isDark ? selectedMeta.darkAccent : selectedMeta.lightAccent } as React.CSSProperties}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subcard)]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full typo-badge font-mono font-bold shrink-0"
                      style={{
                        background: selectedMeta.vibrantBg,
                        color: selectedMeta.isLightCard ? '#1C1917' : '#FFFFFF',
                      }}
                    >
                      <WebIcon name={selectedMeta.iconName} className="w-3.5 h-3.5" />
                      <span>{selectedSystem.abbr}</span>
                    </span>
                    <div className="min-w-0">
                      <h4 className="typo-h4 font-play font-bold text-[var(--text-primary)] truncate">
                        {isEn ? selectedSystem.nameEn : selectedSystem.nameVi}
                      </h4>
                      <p className="typo-caption text-[var(--text-muted)] truncate">
                        {selectedSystem.metrics} · {selectedTech.slaCommitment}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {selectedSystem.url && selectedSystem.url !== '#' && (
                      <button
                        type="button"
                        onClick={(e) => onOpenExternalUrl(e, selectedSystem.url)}
                        className="drmario-v2-action drmario-v2-action--primary h-7 px-3"
                        style={
                          {
                            '--pill-left-bg': selectedMeta.vibrantBg,
                            '--pill-left-text': selectedMeta.isLightCard ? '#1C1917' : '#FFFFFF',
                          } as React.CSSProperties
                        }
                      >
                        <span>{isEn ? 'Open Live Portal' : 'Mở hệ thống'}</span>
                        <WebIcon name="external-link" className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playTap();
                        setSelectedSystemId(null);
                      }}
                      aria-label={isEn ? 'Close details' : 'Đóng chi tiết'}
                      className="theme-modal-close w-7 h-7 rounded-full flex items-center justify-center border border-[var(--border-subcard)] bg-[var(--bg-subcard)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <WebIcon name="cancel" className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3">
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <span
                      className="typo-badge font-mono font-bold uppercase tracking-wider"
                      style={{ color: isDark ? selectedMeta.darkAccent : selectedMeta.lightAccent }}
                    >
                      {isEn ? 'Core Capabilities' : 'Chức năng trọng tâm'}
                    </span>
                    <ul className="flex flex-col gap-1.5 typo-body-sm leading-relaxed">
                      {selectedFeatures.map((feat, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-[var(--text-primary)]"
                        >
                          <WebIcon
                            name="check"
                            className="w-3.5 h-3.5 mt-1 shrink-0"
                            style={{ color: isDark ? selectedMeta.darkAccent : selectedMeta.lightAccent }}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col gap-1.5 min-w-0">
                    <span
                      className="typo-badge font-mono font-bold uppercase tracking-wider"
                      style={{ color: isDark ? selectedMeta.darkAccent : selectedMeta.lightAccent }}
                    >
                      {isEn ? 'Technical Architecture' : 'Thông số kiến trúc'}
                    </span>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2 typo-caption">
                      <div className="min-w-0">
                        <dt className="text-[var(--text-muted)] typo-badge">
                          {isEn ? 'Database' : 'Cơ sở dữ liệu'}
                        </dt>
                        <dd className="font-mono font-semibold text-[var(--text-primary)] truncate">
                          {selectedTech.database}
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-[var(--text-muted)] typo-badge">
                          {isEn ? 'API Protocol' : 'Giao thức API'}
                        </dt>
                        <dd className="font-mono font-semibold text-[var(--text-primary)] truncate">
                          {selectedTech.apiProtocol}
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-[var(--text-muted)] typo-badge">SLA</dt>
                        <dd className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                          {selectedTech.slaCommitment}
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-[var(--text-muted)] typo-badge">
                          {isEn ? 'Security' : 'Bảo mật'}
                        </dt>
                        <dd className="font-semibold text-[var(--text-primary)] truncate">
                          {selectedTech.isoSecurity}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                {selectedConnections.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-[var(--border-subcard)] flex flex-wrap items-center gap-2">
                    <span className="typo-badge font-semibold text-[var(--text-muted)]">
                      {isEn ? 'Synced with:' : 'Liên kết đồng bộ:'}
                    </span>
                    {selectedConnections.map((connId) => {
                      const targetSys = SYSTEMS_DATA.find((s) => s.id === connId);
                      const targetMeta = SYSTEM_DESIGN_MAP[connId];
                      if (!targetSys || !targetMeta) return null;
                      return (
                        <button
                          key={connId}
                          type="button"
                          onClick={() => handleJumpToSystem(connId)}
                          className="ums-surface-btn inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full typo-badge font-mono font-bold border border-[var(--border-subcard)] bg-[var(--bg-subcard)] text-[var(--text-primary)] hover:border-[var(--color-primary)] transition-colors cursor-pointer"
                        >
                          <span>{targetSys.abbr}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Responsive Card Grid / List matching ProjectsView (#308 & #050) */}
        <div
          id="systems-grid"
          ref={gridRef}
          data-view={viewLayoutMode}
          className="unified-cards-grid projects-grid projects-responsive-grid card-grid u308-list w-full min-w-0 items-stretch"
        >
          {systems.map((sys, idx) => {
            const globalIndex = SYSTEMS_DATA.findIndex((s) => s.id === sys.id);
            const orderNumber = String(globalIndex >= 0 ? globalIndex + 1 : idx + 1).padStart(
              2,
              '0'
            );

            return (
              <SystemCardTile
                key={sys.id}
                sys={sys}
                orderNumber={orderNumber}
                isEn={isEn}
                isDark={isDark}
                isSelected={selectedSystemId === sys.id}
                onSelectSpecs={handleSelectSpecs}
                onOpenExternalUrl={onOpenExternalUrl}
                tileRef={(el) => cardRef?.(sys.id, el)}
              />
            );
          })}
        </div>
      </div>
    );
  }
);

SystemDrMarioPillView.displayName = 'SystemDrMarioPillView';
