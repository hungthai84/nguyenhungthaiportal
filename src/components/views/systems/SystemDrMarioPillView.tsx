'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { SystemData } from '@/types';
import { WebIcon } from '@/components/ui/WebIcon';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { cn } from '@/lib/utils';
import { SYSTEMS_DATA } from '@/data/systems';
import { SYSTEM_DESIGN_MAP, SYSTEM_TECH_SPECS_MAP } from './systemsMeta';
import {
  enforceBgVideoAttributes,
  normalizePlayableMp4Src,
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
  onExpandedChange?: (expanded: boolean) => void;
}

interface MarqueeCardProps {
  sys: SystemData;
  orderNumber: string;
  isEn: boolean;
  isDark: boolean;
  viewLayoutMode: 'grid' | 'list';
  isDuplicate?: boolean;
  onExpand: (sys: SystemData, triggerEl: HTMLElement | null) => void;
  tileRef?: (el: HTMLElement | null) => void;
}

const SystemMarqueeCard: React.FC<MarqueeCardProps> = React.memo(
  ({ sys, orderNumber, isEn, isDark, viewLayoutMode, isDuplicate = false, onExpand, tileRef }) => {
    const meta = SYSTEM_DESIGN_MAP[sys.id] || SYSTEM_DESIGN_MAP.sdp;
    const tech = SYSTEM_TECH_SPECS_MAP[sys.id] || SYSTEM_TECH_SPECS_MAP.sdp;
    const [imageFailed, setImageFailed] = useState(false);

    const code = sys.code || sys.abbr || sys.id.toUpperCase();
    const badge = sys.badge || `${orderNumber} · ${code}`;
    const category = sys.category || (isEn ? tech.ecosystemLabelEn : tech.ecosystemLabel);
    const title = isEn ? sys.nameEn || sys.name || code : sys.nameVi || sys.name || code;
    const desc = isEn ? sys.descEn || sys.description || '' : sys.descVi || sys.description || '';
    const englishSubtitle = sys.nameEn || sys.fullName || code;
    const metricsLabel = sys.metrics || '';
    const dotColor = isDark ? meta.darkAccent : meta.lightAccent;
    const thumbSrc = sys.imageUrl || meta.illustrationSrc || '';
    const isList = viewLayoutMode === 'list';

    return (
      <article
        ref={tileRef}
        id={isDuplicate ? undefined : `system-card-${sys.id}`}
        data-system-pill-id={sys.id}
        data-subcard="true"
        data-card-level="2"
        className={cn(
          'testimonial-card group w-full h-full min-w-0 p-4 flex select-none sm:select-auto text-left box-border',
          isList
            ? 'flex-col sm:flex-row sm:items-stretch sm:justify-between gap-4'
            : 'flex-col justify-between gap-3'
        )}
        aria-hidden={isDuplicate ? 'true' : undefined}
        role={isDuplicate ? undefined : 'button'}
        tabIndex={isDuplicate ? undefined : 0}
        aria-label={isDuplicate ? undefined : isEn ? `View details for ${title}` : `Xem chi tiết ${title}`}
        onClick={(e) => {
          e.preventDefault();
          SoundEngine.playTap();
          onExpand(sys, e.currentTarget);
        }}
        onKeyDown={
          isDuplicate
            ? undefined
            : (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  SoundEngine.playTap();
                  onExpand(sys, e.currentTarget);
                }
              }
        }
      >
        {/* Top / Left block: Top Meta Bar (Badge + Category) + Identity Row (Thumbnail + Title + English Subtitle) */}
        <div
          className={cn(
            'flex flex-col gap-2.5 min-w-0',
            isList
              ? 'sm:w-[300px] md:w-[340px] shrink-0 pb-2.5 sm:pb-0 sm:pr-4 border-b sm:border-b-0 sm:border-r border-[var(--border-subcard)] justify-center'
              : ''
          )}
        >
          <div className="flex items-center justify-between gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-[var(--surface-tertiary-bg,var(--bg-subcard))] border border-[var(--border-subcard)] text-[11px] font-bold text-[var(--text-primary)] shrink-0">
              <span
                className="w-2 h-2 rounded-full inline-block shrink-0"
                style={{ backgroundColor: dotColor }}
                aria-hidden="true"
              />
              <span>{badge}</span>
            </span>
            <span className="text-[11px] font-medium text-[var(--text-muted)] truncate">
              {category}
            </span>
          </div>

          <div className="flex items-center gap-3 min-w-0">
            <div
              aria-hidden="true"
              className="w-[42px] h-[42px] rounded-full overflow-hidden shrink-0 flex items-center justify-center bg-transparent border-0"
            >
              {!imageFailed && thumbSrc ? (
                <img
                  src={thumbSrc}
                  alt=""
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="card-thumb w-full h-full object-cover block rounded-full"
                />
              ) : (
                <span
                  className="w-full h-full flex items-center justify-center text-[11px] font-bold font-mono rounded-full"
                  style={{
                    background: meta.vibrantBg,
                    color: meta.isLightCard ? '#1C1917' : '#FFFFFF',
                  }}
                >
                  {code}
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold leading-snug line-clamp-2" style={{ color: dotColor }}>
                {title}
              </div>
              <div className="text-[11.5px] font-normal text-[var(--text-muted)] truncate mt-0.5">
                {englishSubtitle}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom / Right block: Description + Metrics & Detail Action Footer */}
        <div className={cn('flex flex-col gap-3 min-w-0 flex-1', isList ? 'justify-between' : 'justify-between')}>
          <p
            className={cn(
              'text-[13px] font-normal text-[var(--text-primary)] leading-relaxed m-0',
              isList ? 'line-clamp-2' : 'line-clamp-3'
            )}
          >
            {desc}
          </p>

          <div className="pt-2.5 mt-auto border-t border-[var(--border-subcard)] flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <WebIcon name="activity" className="w-3.5 h-3.5 shrink-0" style={{ color: dotColor }} />
              <span className="text-[11.5px] font-semibold truncate" style={{ color: dotColor }}>
                {metricsLabel}
              </span>
            </div>
            <WebIcon
              name="arrow-up-right"
              className="w-3.5 h-3.5 shrink-0 text-[var(--text-muted)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
            />
          </div>
        </div>
      </article>
    );
  }
);

SystemMarqueeCard.displayName = 'SystemMarqueeCard';

export const SystemDrMarioPillView: React.FC<SystemDrMarioPillViewProps> = React.memo(
  ({
    systems,
    isEn,
    isDark = false,
    viewLayoutMode,
    gridRef,
    onOpenExternalUrl,
    cardRef,
    onExpandedChange,
  }) => {
    const [expandedSystem, setExpandedSystem] = useState<SystemData | null>(null);
    const [showingVideo, setShowingVideo] = useState<boolean>(false);
    const [detailImageFailed, setDetailImageFailed] = useState<boolean>(false);
    const [videoSrc, setVideoSrc] = useState<string>('');

    const lastFocusedCardRef = useRef<HTMLElement | null>(null);
    const closeBtnRef = useRef<HTMLButtonElement | null>(null);
    const detailVideoRef = useRef<HTMLVideoElement | null>(null);

    const closeExpandedCard = useCallback(() => {
      SoundEngine.playTap();
      resetVideoElement(detailVideoRef.current);
      setShowingVideo(false);
      setExpandedSystem(null);
      onExpandedChange?.(false);
      window.setTimeout(() => {
        lastFocusedCardRef.current?.focus?.();
      }, 0);
    }, [onExpandedChange]);

    const openExpandedCard = useCallback((sys: SystemData, triggerEl: HTMLElement | null) => {
      lastFocusedCardRef.current = triggerEl;
      setDetailImageFailed(false);
      setShowingVideo(false);
      setVideoSrc(sys.videoUrl ? normalizePlayableMp4Src(sys.videoUrl) : '');
      setExpandedSystem(sys);
      onExpandedChange?.(true);
      window.setTimeout(() => {
        closeBtnRef.current?.focus();
      }, 0);
    }, [onExpandedChange]);

    // Close expanded detail view if filtered systems change and no longer include it
    useEffect(() => {
      if (expandedSystem && !systems.some((s) => s.id === expandedSystem.id)) {
        setExpandedSystem(null);
        setShowingVideo(false);
      }
    }, [systems, expandedSystem]);

    // Support Esc key to collapse expanded card
    useEffect(() => {
      if (!expandedSystem) return;
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          closeExpandedCard();
        }
      };
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }, [expandedSystem, closeExpandedCard]);

    useEffect(() => {
      return () => {
        resetVideoElement(detailVideoRef.current);
      };
    }, []);

    const getOrderNumber = useCallback((sys: SystemData, fallbackIdx = 0) => {
      const globalIndex = SYSTEMS_DATA.findIndex((s) => s.id === sys.id);
      return String(globalIndex >= 0 ? globalIndex + 1 : fallbackIdx + 1).padStart(2, '0');
    }, []);

    const expandedMeta = expandedSystem
      ? SYSTEM_DESIGN_MAP[expandedSystem.id] || SYSTEM_DESIGN_MAP.sdp
      : null;
    const expandedTech = expandedSystem
      ? SYSTEM_TECH_SPECS_MAP[expandedSystem.id] || SYSTEM_TECH_SPECS_MAP.sdp
      : null;

    const expandedCode = expandedSystem
      ? expandedSystem.code || expandedSystem.abbr || expandedSystem.id.toUpperCase()
      : '';
    const expandedBadge = expandedSystem
      ? expandedSystem.badge || `${getOrderNumber(expandedSystem)} · ${expandedCode}`
      : '';
    const expandedCategory =
      expandedSystem && expandedTech
        ? expandedSystem.category ||
          (isEn ? expandedTech.ecosystemLabelEn : expandedTech.ecosystemLabel)
        : '';
    const expandedTitle = expandedSystem
      ? isEn
        ? expandedSystem.nameEn || expandedSystem.name || expandedCode
        : expandedSystem.nameVi || expandedSystem.name || expandedCode
      : '';
    const expandedFullName = expandedSystem
      ? expandedSystem.fullName || `${expandedSystem.nameEn || expandedCode} — ${expandedTitle}`
      : '';
    const expandedDesc = expandedSystem
      ? isEn
        ? expandedSystem.descEn || expandedSystem.description || ''
        : expandedSystem.descVi || expandedSystem.description || ''
      : '';
    const expandedFeatures = expandedSystem
      ? (isEn
          ? expandedSystem.features
          : expandedSystem.featuresVi ?? expandedSystem.features) ?? []
      : [];
    const expandedThemeColor =
      expandedMeta
        ? isDark
          ? expandedMeta.darkAccent
          : expandedMeta.lightAccent
        : expandedSystem?.themeColor || '#4F46E5';

    return (
      <div id="systems-pill-cards-wrapper" data-view-mode={viewLayoutMode}>
        <section
          aria-label={isEn ? 'Enterprise Systems Ecosystem' : 'Hệ sinh thái nền tảng doanh nghiệp'}
          className="w-full min-w-0"
        >
          <div
            id="marquee-stage"
            ref={gridRef}
            data-view={viewLayoutMode}
            className={cn('marquee-stage', expandedSystem && 'is-expanded')}
          >
            {/* Responsive Card Grid (Equal-height rows in grid mode, full-width horizontal cards in list mode) */}
            {!expandedSystem && (
              <div
                id="systems-staggered-bento-grid"
                data-layout-mode={viewLayoutMode}
                className={cn(
                  'w-full min-w-0 gap-3.5 items-stretch',
                  viewLayoutMode === 'list'
                    ? 'grid grid-cols-1'
                    : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                )}
              >
                {systems.map((sys, idx) => (
                  <SystemMarqueeCard
                    key={`sys-grid-${sys.id}`}
                    sys={sys}
                    orderNumber={getOrderNumber(sys, idx)}
                    isEn={isEn}
                    isDark={isDark}
                    viewLayoutMode={viewLayoutMode}
                    onExpand={openExpandedCard}
                    tileRef={(el) => cardRef?.(sys.id, el)}
                  />
                ))}
              </div>
            )}

            {/* Expanded Detail View when a card is clicked */}
            {expandedSystem && expandedMeta && (
              <div
                id="expanded-detail-view"
                className="expanded-detail-view"
                role="dialog"
                aria-modal="true"
                aria-label={isEn ? 'System details' : 'Chi tiết hệ thống'}
              >
                <article className="expanded-detail-card relative p-5 sm:p-6 md:p-8 flex flex-col justify-between gap-6 text-left min-h-[580px] lg:min-h-[680px] h-full w-full">
                  <button
                    ref={closeBtnRef}
                    type="button"
                    onClick={closeExpandedCard}
                    aria-label={isEn ? 'Close details' : 'Đóng chi tiết'}
                    className="theme-modal-close absolute top-4 right-4 z-30 w-8 h-8 rounded-full border border-[var(--border-subcard)] bg-[var(--surface-primary-bg,var(--bg-card))] text-[var(--text-primary)] flex items-center justify-center transition-colors hover:text-rose-500 hover:border-rose-500 shadow-md cursor-pointer"
                  >
                    <WebIcon name="x" className="w-4 h-4" />
                  </button>

                  {/* Top Header Bar: Code Avatar + System Name */}
                  <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subcard)] pb-5 pr-10">
                    <div className="flex items-center gap-4 min-w-0">
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold tracking-tight shrink-0 border border-[var(--border-subcard)]"
                        style={{
                          background: expandedMeta.vibrantBg,
                          color: expandedMeta.isLightCard ? '#1C1917' : '#FFFFFF',
                        }}
                      >
                        {expandedCode}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider mb-1 text-[var(--color-primary)]">
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="w-2 h-2 rounded-full inline-block shrink-0"
                              style={{ backgroundColor: expandedThemeColor }}
                              aria-hidden="true"
                            />
                            <span>{expandedBadge}</span>
                          </span>
                          <span className="text-[var(--text-muted)]">·</span>
                          <span className="text-[var(--text-muted)]">{expandedCategory}</span>
                          {expandedSystem.metrics && (
                            <>
                              <span className="text-[var(--text-muted)]">·</span>
                              <span>{expandedSystem.metrics}</span>
                            </>
                          )}
                        </div>

                        <h2
                          className="text-xl md:text-2xl font-bold leading-snug m-0"
                          style={{ color: expandedThemeColor }}
                        >
                          {expandedTitle}
                        </h2>
                        <p className="text-xs md:text-sm text-[var(--text-muted)] m-0 mt-0.5">
                          {expandedFullName}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Main 2-Column Content: Media Left & Description + Core Features Right */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch flex-1">
                    <div className="md:col-span-5 flex flex-col gap-2.5 h-full">
                      <div className="w-full aspect-video md:aspect-auto md:h-full min-h-[260px] lg:min-h-[340px] rounded-xl overflow-hidden border border-[var(--border-subcard)] bg-[var(--surface-tertiary-bg,var(--bg-subcard))] relative flex items-center justify-center">
                        {showingVideo && expandedSystem.videoUrl ? (
                          <video
                            ref={(el) => {
                              detailVideoRef.current = el;
                              if (el) {
                                enforceBgVideoAttributes(el, {
                                  muted: true,
                                  autoplay: true,
                                  loop: true,
                                });
                              }
                            }}
                            src={videoSrc || expandedSystem.videoUrl}
                            poster={expandedSystem.imageUrl || undefined}
                            controls
                            autoPlay
                            muted
                            loop
                            playsInline
                            onEnded={(e) => restartBgVideoLoop(e.currentTarget)}
                            onError={(e) => {
                              tryRecoverMp4VideoError(e.currentTarget, expandedSystem.videoUrl, {
                                onFallbackSrc: setVideoSrc,
                              });
                            }}
                            className="w-full h-full object-cover"
                          />
                        ) : !detailImageFailed &&
                          (expandedSystem.imageUrl || expandedMeta.illustrationSrc) ? (
                          <img
                            src={expandedSystem.imageUrl || expandedMeta.illustrationSrc}
                            alt={expandedTitle}
                            referrerPolicy="no-referrer"
                            onError={() => setDetailImageFailed(true)}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div
                            className="w-full h-full flex flex-col items-center justify-center gap-2"
                            style={{
                              background: expandedMeta.vibrantBg,
                              color: expandedMeta.isLightCard ? '#1C1917' : '#FFFFFF',
                            }}
                          >
                            <WebIcon name={expandedMeta.iconName} className="w-10 h-10 opacity-90" />
                            <span className="text-sm font-mono font-bold tracking-wider">
                              {expandedCode}
                            </span>
                          </div>
                        )}
                      </div>

                      {expandedSystem.videoUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            SoundEngine.playTap();
                            setShowingVideo((prev) => !prev);
                          }}
                          className="w-full px-3 py-1.5 rounded-xl border border-[var(--border-subcard)] bg-[var(--surface-tertiary-bg,var(--bg-subcard))] hover:border-[var(--color-primary)] text-xs font-bold text-[var(--text-primary)] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <WebIcon
                            name={showingVideo ? 'image' : 'play'}
                            className="w-3.5 h-3.5 text-[var(--color-primary)]"
                          />
                          <span>
                            {showingVideo
                              ? isEn
                                ? 'View interface preview'
                                : 'Xem hình ảnh giao diện'
                              : isEn
                                ? `Watch ${expandedCode} intro video`
                                : `Xem video giới thiệu ${expandedCode}`}
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="md:col-span-7 flex flex-col justify-between gap-4">
                      <p className="text-sm md:text-base text-[var(--text-primary)] leading-relaxed m-0">
                        {expandedDesc}
                      </p>

                      <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] pt-1">
                        {isEn ? 'Key Capabilities' : 'Tính năng trọng tâm'}
                      </div>

                      <ul className="space-y-2 m-0 p-0 list-none">
                        {expandedFeatures.map((feat, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-sm text-[var(--text-primary)] leading-relaxed"
                          >
                            <span
                              className="mt-2 w-1.5 h-1.5 rounded-full bg-[var(--color-primary)] shrink-0"
                              aria-hidden="true"
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subcard)]">
                        <span className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-muted)]">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
                          <span>{isEn ? 'Production Ready' : 'Sẵn sàng vận hành'}</span>
                        </span>

                        {expandedSystem.url && expandedSystem.url !== '#' && (
                          <button
                            type="button"
                            onClick={(e) => {
                              SoundEngine.playTap();
                              onOpenExternalUrl(e, expandedSystem.url);
                            }}
                            style={{
                              background: 'var(--bg-button-primary, var(--color-primary))',
                              color: 'var(--text-button-primary, #ffffff)',
                            }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs md:text-sm font-bold hover:opacity-95 transition-opacity cursor-pointer"
                          >
                            <span>
                              {isEn
                                ? `Visit ${expandedCode} Platform`
                                : `Truy cập nền tảng ${expandedCode}`}
                            </span>
                            <WebIcon name="external-link" className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }
);

SystemDrMarioPillView.displayName = 'SystemDrMarioPillView';
