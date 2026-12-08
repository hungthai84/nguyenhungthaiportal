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
  enforceBgVideoAttributes,
  ensureBgVideoPlaying,
  normalizePlayableMp4Src,
  restartBgVideoLoop,
  tryRecoverMp4VideoError,
} from '@/utils/videoPlayback';

export interface SystemDrMarioPillViewProps {
  systems: SystemData[];
  isEn: boolean;
  onOpenExternalUrl: (e: React.MouseEvent, url: string) => void;
  cardRef?: (id: string, el: HTMLElement | null) => void;
}

type PillOrientation = 'left' | 'top' | 'right' | 'bottom';

/**
 * Balanced 4-orientation interlocking pattern matching Dr. Mario Pill Cards (v2):
 * Every 4 cards fill an exact 4x2 block on 4-column desktop with zero orphan holes
 * while mixing all 4 directions (left, top, right, bottom) evenly.
 */
const PILL_ORIENTATION_PATTERN: PillOrientation[] = [
  'left',
  'top',
  'bottom',
  'right',
  'top',
  'left',
  'bottom',
  'right',
  'bottom',
  'top',
  'left',
  'right',
];

interface DrMarioPillTileProps {
  sys: SystemData;
  orderNumber: string;
  orientation: PillOrientation;
  isEn: boolean;
  isSelected: boolean;
  onSelectSpecs: (id: string) => void;
  onOpenExternalUrl: (e: React.MouseEvent, url: string) => void;
  tileRef?: (el: HTMLElement | null) => void;
}

const DrMarioPillTile: React.FC<DrMarioPillTileProps> = React.memo(
  ({
    sys,
    orderNumber,
    orientation,
    isEn,
    isSelected,
    onSelectSpecs,
    onOpenExternalUrl,
    tileRef,
  }) => {
    const meta = SYSTEM_DESIGN_MAP[sys.id] || SYSTEM_DESIGN_MAP.sdp;
    const tech = SYSTEM_TECH_SPECS_MAP[sys.id] || SYSTEM_TECH_SPECS_MAP.sdp;

    const [isHoverPreview, setIsHoverPreview] = useState(false);
    const [isPinnedVideo, setIsPinnedVideo] = useState(false);
    const isVideoActive = isHoverPreview || isPinnedVideo;

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const [videoSrc, setVideoSrc] = useState<string>(() =>
      sys.videoUrl ? normalizePlayableMp4Src(sys.videoUrl) : ''
    );

    useEffect(() => {
      setVideoSrc(sys.videoUrl ? normalizePlayableMp4Src(sys.videoUrl) : '');
    }, [sys.videoUrl]);

    useEffect(() => {
      const video = videoRef.current;
      if (!video || !sys.videoUrl) return;

      if (isVideoActive) {
        enforceBgVideoAttributes(video);
        ensureBgVideoPlaying(video, { muted: true, autoplay: true, loop: true });
      } else {
        video.pause();
        try {
          video.currentTime = 0;
        } catch {
          // Ignore seek errors while unloading
        }
      }
    }, [isVideoActive, sys.videoUrl, videoSrc]);

    const leftTextColor = meta.isLightCard ? '#1C1917' : '#FFFFFF';
    const isVertical = orientation === 'top' || orientation === 'bottom';

    return (
      <article
        ref={tileRef}
        id={`drmario-pill-${sys.id}`}
        data-system-pill-id={sys.id}
        data-orientation={orientation}
        data-selected={isSelected ? 'true' : 'false'}
        className={cn('drmario-v2-card p-0 rounded-[999px]', `card-${orientation}`)}
        style={
          {
            '--pill-accent': meta.cardTheme,
            '--pill-left-bg': meta.vibrantBg,
            '--pill-left-text': leftTextColor,
            borderRadius: '999px',
            paddingLeft: '0px',
            paddingTop: '0px',
            paddingRight: '0px',
            paddingBottom: '0px',
          } as React.CSSProperties
        }
      >
        {/* 50% MEDIA HALF (.card-image) */}
        <div
          className="card-image"
          onMouseEnter={() => {
            if (sys.videoUrl) setIsHoverPreview(true);
          }}
          onMouseLeave={() => setIsHoverPreview(false)}
        >
          <img
            src={meta.illustrationSrc || sys.imageUrl}
            alt={`${sys.abbr} — ${isEn ? sys.nameEn : sys.nameVi}`}
            loading="lazy"
            className={cn(
              'transition-opacity duration-300',
              isVideoActive ? 'opacity-0' : 'opacity-100'
            )}
          />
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
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}

          {/* Subtle Gradient Vignette for Badge Legibility */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-14 pointer-events-none"
            style={{
              background:
                'linear-gradient(0deg, rgba(15, 23, 42, 0.72) 0%, rgba(15, 23, 42, 0) 100%)',
            }}
          />

          {/* Compact Code + Index Stamp on Media Half */}
          <div
            className={cn(
              'absolute inset-x-3 flex items-center justify-between gap-1.5 z-10',
              orientation === 'bottom' ? 'top-2.5' : 'bottom-2.5'
            )}
          >
            <span
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold shadow-xs"
              style={{
                background: meta.vibrantBg,
                color: leftTextColor,
              }}
            >
              <WebIcon name={meta.iconName} className="w-3 h-3 shrink-0" />
              <span>
                {orderNumber} · {sys.abbr}
              </span>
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
                className="w-6 h-6 rounded-full flex items-center justify-center bg-black/65 text-white hover:bg-black/85 transition-colors cursor-pointer shrink-0"
              >
                <WebIcon name={isVideoActive ? 'pause' : 'play'} className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* 50% CONTENT HALF (.card-text) */}
        <div className="card-text">
          <div
            className={cn(
              'flex items-center gap-1.5 text-[10.5px] font-mono font-semibold uppercase tracking-wide max-w-full',
              isVertical ? 'justify-center' : 'justify-start'
            )}
            style={{ color: meta.cardTheme }}
          >
            <span className="truncate">
              {isEn ? tech.ecosystemLabelEn : tech.ecosystemLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">{tech.uptimePct}</span>
          </div>

          <h3
            className="font-play font-bold text-[14.5px] leading-snug tracking-tight line-clamp-2 max-w-full"
            style={{ color: 'var(--pill-text)' }}
            title={isEn ? sys.nameEn : sys.nameVi}
          >
            {isEn ? sys.nameEn : sys.nameVi}
          </h3>

          <p className="text-[12px] line-clamp-2 max-w-full">
            {isEn ? sys.descEn : sys.descVi}
          </p>

          <div
            className={cn(
              'flex flex-wrap items-center gap-1.5 pt-1 max-w-full',
              isVertical ? 'justify-center' : 'justify-start'
            )}
          >
            <button
              type="button"
              onClick={() => {
                SoundEngine.playTap();
                onSelectSpecs(sys.id);
              }}
              aria-pressed={isSelected}
              className="drmario-v2-action"
            >
              <WebIcon
                name={isSelected ? 'chevron-up' : 'info'}
                className="w-3 h-3 shrink-0"
              />
              <span>
                {isSelected
                  ? isEn
                    ? 'Close'
                    : 'Đóng'
                  : isEn
                    ? 'Specs'
                    : 'Chi tiết'}
              </span>
            </button>

            {sys.url ? (
              <button
                type="button"
                onClick={(e) => onOpenExternalUrl(e, sys.url)}
                className="drmario-v2-action drmario-v2-action--primary"
              >
                <span>{isEn ? 'Live' : 'Truy cập'}</span>
                <WebIcon name="external-link" className="w-3 h-3 shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={(e) => onOpenExternalUrl(e, '')}
                className="drmario-v2-action opacity-85"
              >
                <span>{isEn ? 'Soon' : 'Tích hợp'}</span>
              </button>
            )}
          </div>
        </div>
      </article>
    );
  }
);

DrMarioPillTile.displayName = 'DrMarioPillTile';

export const SystemDrMarioPillView: React.FC<SystemDrMarioPillViewProps> = React.memo(
  ({ systems, isEn, onOpenExternalUrl, cardRef }) => {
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
      const el = document.getElementById(`drmario-pill-${targetId}`);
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
      <div id="systems-pill-cards-wrapper" data-view-mode="drmario-pill-v2">
        {/* Selected System Technical Spec Drawer (keeps interlocking grid 100% intact) */}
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
                style={{ '--pill-accent': selectedMeta.cardTheme } as React.CSSProperties}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subcard)]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-bold shrink-0"
                      style={{
                        background: selectedMeta.vibrantBg,
                        color: selectedMeta.isLightCard ? '#1C1917' : '#FFFFFF',
                      }}
                    >
                      <WebIcon name={selectedMeta.iconName} className="w-3.5 h-3.5" />
                      <span>{selectedSystem.abbr}</span>
                    </span>
                    <div className="min-w-0">
                      <h4 className="font-play font-bold text-sm text-[var(--text-primary)] truncate">
                        {isEn ? selectedSystem.nameEn : selectedSystem.nameVi}
                      </h4>
                      <p className="text-xs text-[var(--text-muted)] truncate">
                        {selectedSystem.metrics} · {selectedTech.slaCommitment}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {selectedSystem.url && (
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
                      className="w-7 h-7 rounded-full flex items-center justify-center border border-[var(--border-subcard)] bg-[var(--bg-subcard)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <WebIcon name="cancel" className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3">
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <span
                      className="text-[11px] font-mono font-bold uppercase tracking-wider"
                      style={{ color: selectedMeta.cardTheme }}
                    >
                      {isEn ? 'Core Capabilities' : 'Chức năng trọng tâm'}
                    </span>
                    <ul className="flex flex-col gap-1.5 text-[13px] leading-relaxed">
                      {selectedFeatures.map((feat, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-[var(--text-primary)]"
                        >
                          <WebIcon
                            name="check"
                            className="w-3.5 h-3.5 mt-1 shrink-0"
                            style={{ color: selectedMeta.cardTheme }}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col gap-1.5 min-w-0">
                    <span
                      className="text-[11px] font-mono font-bold uppercase tracking-wider"
                      style={{ color: selectedMeta.cardTheme }}
                    >
                      {isEn ? 'Technical Architecture' : 'Thông số kiến trúc'}
                    </span>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2 text-[12px]">
                      <div className="min-w-0">
                        <dt className="text-[var(--text-muted)] text-[11px]">
                          {isEn ? 'Database' : 'Cơ sở dữ liệu'}
                        </dt>
                        <dd className="font-mono font-semibold text-[var(--text-primary)] truncate">
                          {selectedTech.database}
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-[var(--text-muted)] text-[11px]">
                          {isEn ? 'API Protocol' : 'Giao thức API'}
                        </dt>
                        <dd className="font-mono font-semibold text-[var(--text-primary)] truncate">
                          {selectedTech.apiProtocol}
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-[var(--text-muted)] text-[11px]">SLA</dt>
                        <dd className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                          {selectedTech.slaCommitment}
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-[var(--text-muted)] text-[11px]">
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
                    <span className="text-[11px] font-semibold text-[var(--text-muted)]">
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
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold border border-[var(--border-subcard)] bg-[var(--bg-subcard)] text-[var(--text-primary)] hover:border-[var(--color-primary)] transition-colors cursor-pointer"
                        >
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: targetMeta.cardTheme }}
                          />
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

        {/* Exact Dr. Mario Pill Cards (v2) Interlocking Dense Grid */}
        <div id="systems-pill-cards-grid" className="drmario-v2-container">
          {systems.map((sys, idx) => {
            const globalIndex = SYSTEMS_DATA.findIndex((s) => s.id === sys.id);
            const orderNumber = String(globalIndex >= 0 ? globalIndex + 1 : idx + 1).padStart(
              2,
              '0'
            );
            const orientation =
              PILL_ORIENTATION_PATTERN[idx % PILL_ORIENTATION_PATTERN.length];

            return (
              <DrMarioPillTile
                key={sys.id}
                sys={sys}
                orderNumber={orderNumber}
                orientation={orientation}
                isEn={isEn}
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
