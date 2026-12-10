'use client';

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { createAnimatedIcon } from '@/components/ui/MotionIcons';
import { WebIcon } from '@/components/ui/WebIcon';
import { DomainData } from '@/types';
import { ServiceAssignmentsMap } from '@/context/BannerVideoContext';
import { ServiceDomainKey } from '@/utils/bannerVideoMatcher';
import { getExpandDetailRevealTransition } from '@/components/ui/ExpandCardMotion';
import { U420CardHoverIcon, U420_STYLES } from '@/components/ui/U420CardHoverIcon';
import { BlurUpImage } from '@/components/ui/BlurUpImage';
import { useSubcardLayout } from '@/hooks/useSubcardLayout';
import { SubcardReorderToolbar, SubcardDragHandle } from '@/components/ui/SubcardReorderControls';

const ArrowDown = createAnimatedIcon('arrow-down');
const ArrowUp = createAnimatedIcon('arrow-up');
const Award = createAnimatedIcon('award');
const BarChart3 = createAnimatedIcon('bar-chart-3');
const BookOpen = createAnimatedIcon('book-open');
const Building2 = createAnimatedIcon('building-2');
const CheckCircle = createAnimatedIcon('check-circle');
const Copy = createAnimatedIcon('copy');
const Cpu = createAnimatedIcon('cpu');
const ExternalLink = createAnimatedIcon('external-link');
const Layers = createAnimatedIcon('layers');
const RefreshCw = createAnimatedIcon('refresh-cw');
const Server = createAnimatedIcon('server');
const Shield = createAnimatedIcon('shield');
const Star = createAnimatedIcon('star');
const Sun = createAnimatedIcon('sun');
const Terminal = createAnimatedIcon('terminal');
const X = createAnimatedIcon('x');
const Zap = createAnimatedIcon('zap');

export type ServiceInteractionState = 'idle' | 'hovered' | 'expanding' | 'expanded' | 'closing';

export type DomainIconKey =
  | 'smartphone'
  | 'shopping-bag'
  | 'shield-check'
  | 'gamepad-2'
  | 'wallet'
  | 'cpu';

export type KpiIconKey =
  | 'users'
  | 'zap'
  | 'clock'
  | 'smile'
  | 'trending-up'
  | 'activity'
  | 'layers'
  | 'award'
  | 'heart-handshake'
  | 'rotate-ccw'
  | 'shield-check';

export interface DomainUiMeta {
  shortTitle: string;
  shortTitleEn: string;
  iconKey: DomainIconKey;
  accentLight: string;
  accentDark: string;
  cardGradient: string;
  tintBg: string;
  isLightCard?: boolean;
  illustrationSrc: string;
  fallbackIllustration: string;
  detailKpis: {
    icon: KpiIconKey;
    value: string;
    valueEn?: string;
    label: string;
    labelEn: string;
    percent?: number;
    trend?: 'up' | 'down';
  }[];
  tags: string[];
  tagsEn: string[];
}

export const formatFourWordSentenceCase = (rawText: string): string => {
  const words = rawText
    .replace(/[&/–—\-:.,()]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 4);
  if (words.length === 0) return '';
  const joined = words.join(' ').toLocaleLowerCase('vi-VN');
  return joined.charAt(0).toLocaleUpperCase('vi-VN') + joined.slice(1);
};

type BentoTileId =
  | 'hero'
  | 'kpis'
  | 'capability'
  | 'focus'
  | 'partners'
  | 'experience'
  | 'tools'
  | 'tech';

export interface ServiceScaleOrigin {
  originX: string;
  originY: string;
  initialScale: number;
  offsetX: number;
  offsetY: number;
  clipTopPct?: number;
  clipRightPct?: number;
  clipBottomPct?: number;
  clipLeftPct?: number;
  isMobile?: boolean;
  cardBgCss?: string;
  isDarkTextCard?: boolean;
}

interface ExpandedBentoTileProps {
  tileId: BentoTileId;
  tileBgCss: string;
  order?: number;
  isReorderMode?: boolean;
  dragProps?: React.HTMLAttributes<HTMLDivElement>;
  dragHandleNode?: React.ReactNode;
  useStudioPastel?: boolean;
  fxMode?: 'spotlight-3d' | 'float-shadow' | 'neon' | 'minimal';
  prefersReducedMotion?: boolean;
  className?: string;
  children: React.ReactNode;
}

const ExpandedBentoTile: React.FC<ExpandedBentoTileProps> = ({
  tileId,
  tileBgCss,
  order,
  isReorderMode = false,
  dragProps,
  dragHandleNode,
  useStudioPastel = false,
  fxMode = 'spotlight-3d',
  prefersReducedMotion = false,
  className = '',
  children,
}) => {
  const tileRef = useRef<HTMLDivElement | null>(null);
  const [isScaleClicked, setIsScaleClicked] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const clickTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const el = tileRef.current;
    if (!el) return;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (clickTimerRef.current) {
        window.clearTimeout(clickTimerRef.current);
      }
    };
  }, [prefersReducedMotion]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isReorderMode) return;
    const el = tileRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mx', `${x.toFixed(1)}px`);
    el.style.setProperty('--my', `${y.toFixed(1)}px`);
    if (fxMode === 'spotlight-3d' && !prefersReducedMotion && rect.width > 0 && rect.height > 0) {
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      el.style.setProperty('--rx', `${(((y - cy) / cy) * -2.5).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${(((x - cx) / cx) * 2.5).toFixed(2)}deg`);
    }
  };

  const handleMouseLeave = () => {
    const el = tileRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isReorderMode) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input')) return;
    const el = tileRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.3;
    const ripple = document.createElement('span');
    ripple.className = 'bento-card-ripple';
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left}px`;
    ripple.style.top = `${e.clientY - rect.top}px`;
    el.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 680);
  };

  const handleTileClick = () => {
    setIsScaleClicked(true);
    if (clickTimerRef.current) {
      window.clearTimeout(clickTimerRef.current);
    }
    clickTimerRef.current = window.setTimeout(() => {
      setIsScaleClicked(false);
    }, 340);
  };

  return (
    <div
      ref={tileRef}
      {...dragProps}
      data-subcard="true"
      data-section-card="true"
      data-card-level="2"
      data-multicolor-bento={useStudioPastel ? 'true' : undefined}
      data-bento-styled={useStudioPastel ? 'true' : undefined}
      data-bento-tile-id={tileId}
      data-fx-mode={fxMode}
      data-scale-clicked={isScaleClicked ? 'true' : 'false'}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseDown={handleMouseDown}
      onClick={isReorderMode ? undefined : handleTileClick}
      style={
        {
          ...(useStudioPastel ? { ['--bento-tile-bg' as string]: tileBgCss } : {}),
          ...(typeof order === 'number' ? { order } : {}),
        } as React.CSSProperties
      }
      className={`u420-t bento-item service-bento-tile service-bento-studio-card bento-studio-card bento-card bento-border card-reveal ${
        isVisible ? 'is-visible' : ''
      } relative overflow-hidden flex flex-col justify-between h-full min-h-0 ${
        useStudioPastel ? 'text-slate-900' : 'text-[var(--text-primary)]'
      } ${isReorderMode ? 'cursor-grab active:cursor-grabbing' : ''} ${className}`}
    >
      {dragHandleNode}
      {children}
    </div>
  );
};

interface ServiceExpandedDetailProps {
  expandedDomain: DomainData;
  expandedMeta: DomainUiMeta;
  allDomains: DomainData[];
  serviceAssignments: ServiceAssignmentsMap;
  interactionState: ServiceInteractionState;
  scaleOrigin?: ServiceScaleOrigin;
  minHeightPx?: number;
  prefersReducedMotion: boolean;
  isEn: boolean;
  isDarkMode?: boolean;
  isFlatSoftLight?: boolean;
  isLeatherTheme: boolean;
  themeId?: string;
  themeFamilyId?: string;
  surfaceKind?: string;
  expandedCardRef: React.RefObject<HTMLDivElement | null>;
  expandedBodyRef: React.RefObject<HTMLDivElement | null>;
  closeButtonRef: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onExpandComplete?: () => void;
  onSwitchDomain: (domain: DomainData) => void;
  renderDomainIcon: (key: DomainIconKey, className?: string, color?: string) => React.ReactNode;
  renderKpiIcon: (key: KpiIconKey, className?: string) => React.ReactNode;
}

const KPI_STYLE_VARIANTS = [
  { dot: 'bg-cyan-400', bar: 'bg-cyan-400', text: 'text-cyan-300 service-light-cyan', fallbackPercent: 98, defaultTrend: 'up' as const },
  { dot: 'bg-emerald-400', bar: 'bg-emerald-400', text: 'text-emerald-300 service-light-emerald', fallbackPercent: 96, defaultTrend: 'up' as const },
  { dot: 'bg-purple-400', bar: 'bg-purple-400', text: 'text-purple-300 service-light-purple', fallbackPercent: 86, defaultTrend: 'down' as const },
  { dot: 'bg-pink-400', bar: 'bg-pink-400', text: 'text-pink-300 service-light-rose', fallbackPercent: 94, defaultTrend: 'down' as const },
];

const DEFAULT_SCALE_ICONS = ['users', 'activity', 'shield', 'globe'] as const;

const FOCUS_ICON_MAP_BY_DOMAIN: Record<string, string[]> = {
  '01': ['zap', 'wifi', 'check-circle', 'clock'],
  '02': ['share-2', 'layers', 'shield', 'message-square'],
  '03': ['file-text', 'heart', 'eye', 'server'],
  '04': ['key-round', 'shield-alert', 'trending-up', 'zap'],
  '05': ['refresh-cw', 'shield', 'alert-triangle', 'zap'],
};

const SERVICE_SUBCARD_DEFAULT_ORDER = [
  'hero',
  'kpis',
  'capability',
  'focus',
  'partners',
  'experience',
  'tools',
  'tech',
] as const;

type ServiceSubcardKey = (typeof SERVICE_SUBCARD_DEFAULT_ORDER)[number];

export const ServiceExpandedDetail: React.FC<ServiceExpandedDetailProps> = ({
  expandedDomain,
  expandedMeta,
  allDomains,
  serviceAssignments,
  interactionState,
  scaleOrigin,
  minHeightPx,
  prefersReducedMotion,
  isEn,
  isDarkMode = false,
  isFlatSoftLight = false,
  themeId,
  themeFamilyId,
  surfaceKind,
  expandedCardRef,
  expandedBodyRef,
  closeButtonRef,
  onClose,
  onExpandComplete,
  onSwitchDomain,
  renderDomainIcon,
}) => {
  const useStudioPastel = Boolean(isFlatSoftLight);
  const showGlassOrbs = useStudioPastel || surfaceKind === 'glass';
  const iconColor = expandedMeta.accentLight || '#8b5cf6';
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const subcardLayout = useSubcardLayout<ServiceSubcardKey>({
    storageKey: `hungthai_service_subcards_order_v3_${expandedDomain.id}`,
    defaultOrder: SERVICE_SUBCARD_DEFAULT_ORDER,
  });
  const useOrderedFlow = subcardLayout.isCustomLayout || subcardLayout.isReorderMode;

  const getTileReorderProps = (key: ServiceSubcardKey) => {
    const idx = subcardLayout.order.indexOf(key);
    return {
      order: useOrderedFlow ? idx : undefined,
      isReorderMode: subcardLayout.isReorderMode,
      dragProps: subcardLayout.getDragProps(key),
      dragHandleNode: subcardLayout.isReorderMode ? (
        <SubcardDragHandle
          isEn={isEn}
          index={idx}
          total={subcardLayout.order.length}
          onMovePrev={() => subcardLayout.shiftItem(key, -1)}
          onMoveNext={() => subcardLayout.shiftItem(key, 1)}
        />
      ) : null,
    };
  };

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyChip = useCallback((label: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(label).catch(() => {});
    }
    setCopiedNotice(label);
    if (copyTimerRef.current) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedNotice(null);
    }, 2400);
  }, []);

  const handleSwitchNext = useCallback(() => {
    if (!allDomains.length) return;
    const currentIdx = allDomains.findIndex((d) => d.id === expandedDomain.id);
    const nextIdx = currentIdx >= 0 ? (currentIdx + 1) % allDomains.length : 0;
    const nextDomain = allDomains[nextIdx];
    if (nextDomain) {
      onSwitchDomain(nextDomain);
    }
  }, [allDomains, expandedDomain.id, onSwitchDomain]);

  const serviceCode = expandedDomain.serviceCode || expandedDomain.id;
  const fullTitle =
    isEn && expandedDomain.titleEn ? expandedDomain.titleEn : expandedDomain.title;
  const formattedTitle = formatFourWordSentenceCase(
    isEn ? expandedMeta.shortTitleEn : expandedMeta.shortTitle
  );
  const heroCardTitleFormatted = formatFourWordSentenceCase(fullTitle || formattedTitle);
  const summaryText = isEn
    ? expandedDomain.descEn || expandedDomain.subtitleEn || expandedDomain.desc
    : expandedDomain.desc || expandedDomain.subtitle || expandedDomain.coreCompetency;
  const statusLabel = isEn
    ? expandedDomain.statusBadgeEn || 'SLA Verified'
    : expandedDomain.statusBadge || 'Đạt chuẩn SLA';

  const illustrationUrl =
    serviceAssignments[expandedDomain.id as ServiceDomainKey]?.directImageUrl ||
    expandedDomain.customIllustrationUrl ||
    expandedMeta.illustrationSrc;

  const isClosing = interactionState === 'closing';
  const smoothEase: [number, number, number, number] = [0.22, 1, 0.36, 1];
  const FLIP_DURATION_S = 0.8;
  const flipLayoutTransition = prefersReducedMotion
    ? { duration: 0 }
    : {
        duration: FLIP_DURATION_S,
        ease: smoothEase,
      };
  const originX = scaleOrigin?.originX || '50%';
  const originY = scaleOrigin?.originY || '50%';
  const isMobileExpand = Boolean(scaleOrigin?.isMobile);
  const lockToGridHeight = Boolean(minHeightPx && minHeightPx > 0 && !isMobileExpand);
  const morphVeilBg = scaleOrigin?.cardBgCss || expandedMeta.cardGradient;

  useEffect(() => {
    if (prefersReducedMotion && !isClosing) {
      onExpandComplete?.();
    }
  }, [prefersReducedMotion, isClosing, onExpandComplete]);

  const partners = expandedDomain.companyLogos || [];
  const scaleItems = expandedDomain.scaleAndScope || [];
  const challenges = expandedDomain.operationalChallenges || [];
  const techSolutions = expandedDomain.techSolutions || [];
  const rolesHeld = expandedDomain.rolesHeld || [];
  const tools = expandedDomain.tools || [];
  const focusIcons = FOCUS_ICON_MAP_BY_DOMAIN[expandedDomain.id] || FOCUS_ICON_MAP_BY_DOMAIN['01'];

  const copyToast = copiedNotice ? (
    <div className="fixed bottom-6 right-6 z-50 pointer-events-none">
      <div className="toast-enter pointer-events-auto flex items-center gap-3 bg-gray-900/95 backdrop-blur-md border border-emerald-500/50 text-emerald-300 px-4 py-3 rounded-xl shadow-2xl max-w-sm">
        <CheckCircle className="w-5 h-5 shrink-0 text-emerald-400" />
        <span className="text-sm font-bold text-gray-100">
          {isEn ? `Copied: "${copiedNotice}"` : `Đã sao chép quy chuẩn: "${copiedNotice}"`}
        </span>
      </div>
    </div>
  ) : null;

  return (
    <motion.div
      id="services-expanded-card"
      ref={expandedCardRef}
      layout
      layoutId={`service-card-flip-${expandedDomain.id}`}
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0.96 }}
      animate={{ opacity: 1 }}
      exit={
        prefersReducedMotion
          ? { opacity: 0, transition: { duration: 0.1 } }
          : {
              opacity: 0,
              transition: {
                duration: 0.42,
                ease: smoothEase,
              },
            }
      }
      transition={{
        layout: flipLayoutTransition,
        opacity: {
          duration: prefersReducedMotion ? 0 : 0.28,
          ease: smoothEase,
        },
      }}
      onLayoutAnimationComplete={() => {
        if (!isClosing) {
          onExpandComplete?.();
        }
      }}
      data-element-type="card"
      data-section-card="true"
      data-bento-styled={useStudioPastel ? 'true' : undefined}
      data-bento-canvas={useStudioPastel ? 'true' : undefined}
      data-theme-id={themeId}
      data-theme-family={themeFamilyId}
      data-card-surface={useStudioPastel ? 'gradient' : surfaceKind}
      data-expand-motion="true"
      data-flip-motion="true"
      data-expanded="true"
      data-scale-up-motion="true"
      data-compact-service-card="true"
      data-bento-service-detail="true"
      data-bento-layout="v2-4row"
      data-locked-grid-height={lockToGridHeight ? 'true' : 'false'}
      data-interaction-state={interactionState}
      role="region"
      aria-label={fullTitle}
      className={`u420-scope service-expanded-bento-shell service-card--expanded service-card-flip-surface col-start-1 row-start-1 bento-card glass-card relative w-full min-w-0 rounded-[var(--radius-card,var(--radius-global,16px))] p-3 sm:p-4 md:p-5 box-border text-[var(--text-primary)] shadow-2xl no-scrollbar ${
        useStudioPastel
          ? 'service-bento-light-host service-flat-soft-bento-studio'
          : 'service-expanded-theme-sync'
      }`}
      style={{
        minHeight: minHeightPx && !isMobileExpand ? `${minHeightPx}px` : undefined,
        borderRadius: useStudioPastel ? 16 : undefined,
        transformOrigin: `${originX} ${originY}`,
        willChange: 'transform, opacity',
        ...(useStudioPastel && scaleOrigin?.cardBgCss
          ? { ['--service-hero-matched-bg' as string]: scaleOrigin.cardBgCss }
          : {}),
      } as React.CSSProperties}
    >
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0.94 }}
          animate={{ opacity: 0 }}
          exit={{
            opacity: 0.92,
            transition: { duration: 0.32, ease: smoothEase },
          }}
          transition={{ duration: 0.52, delay: 0.1, ease: smoothEase }}
          className="absolute inset-0 z-30 pointer-events-none rounded-[inherit]"
          style={{ background: morphVeilBg }}
        />
      )}
      <style>{U420_STYLES}</style>
      <style>{`
        html #services-page-container #services-expanded-card .service-bento-4row {
          display: grid !important;
          gap: 16px !important;
          width: 100% !important;
          min-width: 0 !important;
          align-items: stretch !important;
        }

        html #services-page-container #services-expanded-card .bento-item {
          font-family: 'Play', sans-serif;
          border-radius: var(--radius-card, 16px) !important;
          padding: 18px !important;
          width: 100% !important;
          min-width: 0 !important;
          margin: 0 !important;
          box-sizing: border-box !important;
          transform-origin: center center;
          transition:
            transform 0.42s cubic-bezier(0.34, 1.56, 0.64, 1),
            box-shadow 0.32s cubic-bezier(0.2, 0.8, 0.2, 1),
            border-color 0.32s cubic-bezier(0.2, 0.8, 0.2, 1) !important;
        }

        @media (min-width: 768px) {
          html #services-page-container #services-expanded-card .service-bento-4row {
            align-items: stretch !important;
          }

          html #services-page-container #services-expanded-card .service-bento-4row > .bento-item {
            padding: 20px !important;
            height: 100% !important;
            min-height: 0 !important;
            align-self: stretch !important;
          }
        }

        html #services-page-container #services-expanded-card .bento-subgrid-equal {
          align-items: stretch !important;
        }

        html #services-page-container #services-expanded-card .bento-subgrid-equal > .service-bento-subtile {
          height: 100% !important;
          min-height: 0 !important;
          align-self: stretch !important;
        }

        html:not([data-material-id="bento"]) #services-page-container #services-expanded-card:not(.service-expanded-theme-sync) .bento-item {
          background: var(--bento-tile-bg, #1e293b) !important;
          border-radius: 16px !important;
          border: 1px solid rgba(255, 255, 255, 0.12) !important;
          color: #ffffff !important;
          box-shadow:
            0 12px 26px -8px rgba(0, 0, 0, 0.42),
            0 4px 12px -3px rgba(0, 0, 0, 0.28),
            inset 0 1px 0 rgba(255, 255, 255, 0.12) !important;
        }

        html #services-page-container #services-expanded-card .service-bento-studio-card .gradient-text {
          background-clip: text !important;
          -webkit-background-clip: text !important;
          color: transparent !important;
        }

        html:not([data-material-id="bento"]) #services-page-container #services-expanded-card.service-bento-light-host {
          background: rgba(255, 255, 255, 0.94) !important;
          border: 1px solid rgba(148, 163, 184, 0.24) !important;
          box-shadow:
            0 20px 48px -12px rgba(15, 23, 42, 0.12),
            0 6px 18px -4px rgba(15, 23, 42, 0.06),
            inset 0 1px 0 rgba(255, 255, 255, 0.96) !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .theme-modal-close {
          background: rgba(255, 255, 255, 0.94) !important;
          color: #0f172a !important;
          border: 1px solid rgba(148, 163, 184, 0.36) !important;
          box-shadow: 0 6px 16px -4px rgba(15, 23, 42, 0.12) !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .theme-modal-close:hover {
          background: #4f46e5 !important;
          color: #ffffff !important;
          border-color: #4f46e5 !important;
        }

        @media (hover: hover) and (pointer: fine) {
          html #services-page-container #services-expanded-card:not(.service-expanded-theme-sync) .bento-item.u420-t:hover {
            transform: perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateY(-3px) scale(1.008) !important;
            border-color: rgba(255, 255, 255, 0.24) !important;
          }
        }
      `}</style>

      {typeof document !== 'undefined' && copyToast ? createPortal(copyToast, document.body) : copyToast}

      {/* Top Modal Action Bar */}
      <div className="relative z-40 pb-3 mb-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span
            data-bento-styled={useStudioPastel ? 'true' : undefined}
            className="px-2.5 py-1 rounded-lg bg-purple-900/60 border border-purple-500/40 text-purple-200 text-xs font-bold tracking-wide uppercase truncate max-w-full"
          >
            {isEn
              ? `SERVICE ${serviceCode} • ${fullTitle}`
              : `MÃ DỊCH VỤ ${serviceCode} • ${expandedDomain.title}`}
          </span>
          <span className="text-xs font-medium text-slate-400 hidden sm:inline-flex items-center gap-1">
            <span>{isEn ? 'Press' : 'Nhấn'}</span>
            <kbd className="px-1.5 py-0.5 bg-slate-800/80 border border-white/15 rounded text-slate-200 font-semibold text-xs">
              ESC
            </kbd>
            <span>{isEn ? 'or close to return' : 'hoặc nút đóng để quay lại'}</span>
          </span>
          <SubcardReorderToolbar
            isEn={isEn}
            isReorderMode={subcardLayout.isReorderMode}
            isDirty={subcardLayout.isDirty}
            isCustomLayout={subcardLayout.isCustomLayout}
            saveNotice={subcardLayout.saveNotice}
            onStartReorder={() => subcardLayout.setIsReorderMode(true)}
            onSave={() =>
              subcardLayout.saveLayout(
                isEn ? 'Saved service layout!' : 'Đã lưu bố cục sub-card!'
              )
            }
            onCancel={subcardLayout.cancelReorder}
            onReset={() =>
              subcardLayout.resetLayout(
                isEn ? 'Restored default layout' : 'Đã đặt lại vị trí mặc định'
              )
            }
          />
        </div>

        <div className="flex items-center gap-2 ml-auto shrink-0">
          {allDomains.length > 1 && (
            <button
              type="button"
              onClick={handleSwitchNext}
              data-bento-styled={useStudioPastel ? 'true' : undefined}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/85 hover:bg-slate-700 text-white border border-white/15 text-xs font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-purple-400 shrink-0" />
              <span>{isEn ? 'Next Service' : 'Chuyển dịch vụ tiếp theo'}</span>
            </button>
          )}

          <motion.button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.84 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.84, transition: { duration: 0.22, ease: smoothEase } }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.4,
              delay: prefersReducedMotion ? 0 : 0.26,
              ease: smoothEase,
            }}
            className="pointer-events-auto theme-modal-close nav-arrow-btn w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer bg-slate-800/90 hover:bg-rose-600 text-slate-200 hover:text-white border border-white/15 shadow-lg backdrop-blur-md"
            aria-label={isEn ? 'Close service detail' : 'Đóng chi tiết dịch vụ'}
            title={isEn ? 'Close (Esc)' : 'Đóng (Esc)'}
          >
            <X className="w-4 h-4 shrink-0" />
          </motion.button>
        </div>
      </div>

      {/* Bento Detail Grid */}
      <motion.div
        key={expandedDomain.id}
        ref={expandedBodyRef}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={
          prefersReducedMotion
            ? { opacity: 0 }
            : {
                opacity: 0,
                y: 8,
                scale: 0.985,
                transition: { duration: 0.24, ease: smoothEase },
              }
        }
        transition={
          prefersReducedMotion
            ? getExpandDetailRevealTransition(true, isClosing)
            : { duration: 0.48, delay: 0.2, ease: smoothEase }
        }
        data-layout="bento-grid"
        className="bento-container service-bento-grid service-bento-4row grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch w-full min-w-0"
      >
        {/* =============================================================== */}
        {/* ROW 1A (7 cols): Main Hero Card                                 */}
        {/* =============================================================== */}
        <ExpandedBentoTile
          tileId="hero"
          {...getTileReorderProps('hero')}
          useStudioPastel={useStudioPastel}
          fxMode="spotlight-3d"
          prefersReducedMotion={prefersReducedMotion}
          tileBgCss="linear-gradient(135deg, #6d28d9 0%, #4338ca 52%, #1e1b4b 100%)"
          className="md:col-span-12 lg:col-span-7 gap-4"
        >
          {showGlassOrbs && (
            <div className="absolute -top-10 -right-10 w-36 h-36 bg-amber-300 rounded-full blur-3xl opacity-20 pointer-events-none" />
          )}

          <div className="relative z-10 flex flex-col gap-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                {renderDomainIcon(
                  expandedMeta.iconKey,
                  'w-7 h-7 shrink-0 stroke-[2.2]',
                  iconColor
                )}
                <div className="min-w-0 flex-1">
                  <h2
                    className="bento-unified-title font-play typo-h3 font-bold leading-tight m-0 [text-wrap:balance] break-words"
                    style={{ color: iconColor }}
                    title={fullTitle}
                  >
                    {heroCardTitleFormatted}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span
                  data-bento-styled={useStudioPastel ? 'true' : undefined}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border border-white/20 bg-black/25 text-white"
                >
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  <span>{statusLabel}</span>
                </span>
                <U420CardHoverIcon variant="c1" />
              </div>
            </div>

            <div className="bento-hero-layout flex flex-col sm:flex-row gap-4 items-center">
              <div className="flex-1 min-w-0 w-full">
                {summaryText && (
                  <p className="typo-body-sm text-white/90 leading-relaxed m-0 mb-3">
                    {summaryText}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-1.5">
                  {(isEn ? expandedMeta.tagsEn : expandedMeta.tags).slice(0, 4).map((tag, tIdx) => (
                    <span
                      key={tIdx}
                      data-bento-styled={useStudioPastel ? 'true' : undefined}
                      className="px-2.5 py-1 rounded-md bg-black/25 border border-white/10 text-white text-xs font-semibold"
                    >
                      {tag.startsWith('#') ? tag : `#${tag}`}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bento-hero-media w-full sm:w-44 h-28 rounded-lg overflow-hidden shadow-md shrink-0 bg-black/20">
                <BlurUpImage
                  src={illustrationUrl}
                  fallbackSrc={expandedMeta.fallbackIllustration}
                  alt={fullTitle}
                  priority="eager"
                  variant="cover"
                  className="w-full h-full object-cover select-none transition-transform duration-300 hover:scale-105"
                />
              </div>
            </div>
          </div>

          {(expandedDomain.summaryNote || expandedDomain.valueDelivered || expandedDomain.keyResultsSummary) && (
            <div
              data-bento-styled={useStudioPastel ? 'true' : undefined}
              className="relative z-10 rounded-lg p-3 border border-white/15 bg-black/25 flex items-start gap-2.5"
            >
              <Sun className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
              <p className="text-xs font-medium text-white/95 leading-snug m-0">
                {expandedDomain.summaryNote ||
                  expandedDomain.valueDelivered ||
                  expandedDomain.keyResultsSummary}
              </p>
            </div>
          )}
        </ExpandedBentoTile>

        {/* =============================================================== */}
        {/* ROW 1B (5 cols): Dedicated KPI Results Card                     */}
        {/* =============================================================== */}
        <ExpandedBentoTile
          tileId="kpis"
          {...getTileReorderProps('kpis')}
          useStudioPastel={useStudioPastel}
          fxMode="spotlight-3d"
          prefersReducedMotion={prefersReducedMotion}
          tileBgCss="linear-gradient(145deg, #1f2937 0%, #111827 100%)"
          className="md:col-span-12 lg:col-span-5 gap-3"
        >
          {showGlassOrbs && (
            <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-emerald-500 rounded-full blur-3xl opacity-15 pointer-events-none" />
          )}

          <div className="relative z-10 flex flex-col gap-3 flex-1">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <Zap className="w-5 h-5 shrink-0" style={{ color: iconColor }} />
                <h3
                  className="bento-unified-title font-play typo-h4 font-bold m-0 truncate"
                  style={{ color: iconColor }}
                >
                  {formatFourWordSentenceCase(isEn ? 'Key Results' : 'Kết quả đạt được')}
                </h3>
              </div>
              <span
                data-bento-styled={useStudioPastel ? 'true' : undefined}
                className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-900/50 text-emerald-300 border border-emerald-500/25 shrink-0 whitespace-nowrap"
              >
                {isEn ? 'Verified KPIs' : 'KPI Thực tế'}
              </span>
            </div>

            <div className="bento-kpi-grid bento-subgrid-equal grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 flex-1">
              {expandedMeta.detailKpis.map((kpi, kIdx) => {
                const palette = KPI_STYLE_VARIANTS[kIdx % KPI_STYLE_VARIANTS.length];
                const trend = kpi.trend || palette.defaultTrend;
                const percent = kpi.percent ?? palette.fallbackPercent;
                return (
                  <div
                    key={kIdx}
                    data-bento-styled={useStudioPastel ? 'true' : undefined}
                    className="bg-slate-900/80 text-white rounded-lg p-3 border border-white/10 transition-colors flex flex-col justify-center h-full"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs text-slate-300 font-medium leading-tight">
                        {isEn ? kpi.labelEn : kpi.label}
                      </span>
                      <span className={`text-base font-bold ${palette.text} shrink-0 tabular-nums`}>
                        {isEn && kpi.valueEn ? kpi.valueEn : kpi.value}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className={`w-2 h-2 ${palette.dot} rounded-full shrink-0`} />
                      <div className="flex-grow h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${palette.bar} rounded-full transition-all duration-500`}
                          style={{ width: `${Math.max(12, Math.min(100, percent))}%` }}
                        />
                      </div>
                      {trend === 'down' ? (
                        <ArrowDown className={`w-3 h-3 shrink-0 ${palette.text}`} />
                      ) : (
                        <ArrowUp className={`w-3 h-3 shrink-0 ${palette.text}`} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </ExpandedBentoTile>

        {/* =============================================================== */}
        {/* ROW 2A (6 cols): Capacity & Scope Card                          */}
        {/* =============================================================== */}
        <ExpandedBentoTile
          tileId="capability"
          {...getTileReorderProps('capability')}
          useStudioPastel={useStudioPastel}
          fxMode="spotlight-3d"
          prefersReducedMotion={prefersReducedMotion}
          tileBgCss="linear-gradient(145deg, #1f2937 0%, #1e293b 100%)"
          className="md:col-span-6 lg:col-span-6 gap-3"
        >
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-5 h-5 shrink-0" style={{ color: iconColor }} />
              <h3
                className="bento-unified-title font-play typo-h4 font-bold m-0 truncate"
                style={{ color: iconColor }}
              >
                {formatFourWordSentenceCase(
                  isEn
                    ? 'Operational Capability'
                    : expandedDomain.operationalCapabilityLabel || 'Năng lực vận hành'
                )}
              </h3>
            </div>
            {expandedDomain.operationalCapability && (
              <p className="typo-body-sm text-slate-300 leading-relaxed m-0">
                {expandedDomain.operationalCapability}
              </p>
            )}
          </div>

          {scaleItems.length > 0 && (
            <div className="bento-subgrid-equal relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
              {scaleItems.map((item, sIdx) => {
                const iconName =
                  item.icon || DEFAULT_SCALE_ICONS[sIdx % DEFAULT_SCALE_ICONS.length];
                return (
                  <div
                    key={sIdx}
                    data-bento-styled={useStudioPastel ? 'true' : undefined}
                    className="bg-slate-700/60 border border-white/10 rounded-lg p-2.5 flex items-start gap-2 h-full"
                  >
                    <WebIcon
                      name={iconName}
                      className="w-3.5 h-3.5 shrink-0 mt-0.5"
                      style={{ color: iconColor }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white leading-snug">
                        {item.label}
                      </div>
                      <div className="text-xs text-slate-300 leading-snug mt-0.5">
                        {item.content}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ExpandedBentoTile>

        {/* =============================================================== */}
        {/* ROW 2B (6 cols): Operational Focus Card                         */}
        {/* =============================================================== */}
        <ExpandedBentoTile
          tileId="focus"
          {...getTileReorderProps('focus')}
          useStudioPastel={useStudioPastel}
          fxMode="spotlight-3d"
          prefersReducedMotion={prefersReducedMotion}
          tileBgCss="linear-gradient(145deg, #1f2937 0%, #1e1b4b 100%)"
          className="md:col-span-6 lg:col-span-6 gap-3"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-600 opacity-10 pointer-events-none" />
          <div className="relative z-10 flex flex-col gap-2.5 flex-1">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 shrink-0" style={{ color: iconColor }} />
              <h3
                className="bento-unified-title font-play typo-h4 font-bold m-0 truncate"
                style={{ color: iconColor }}
              >
                {formatFourWordSentenceCase(isEn ? 'Operational Focus' : 'Trọng tâm điều hành')}
              </h3>
            </div>

            {challenges.length > 0 && (
              <div className="flex flex-col gap-2 flex-1">
                {challenges.map((challenge, cIdx) => {
                  const iconName = focusIcons[cIdx % focusIcons.length];
                  return (
                    <div
                      key={cIdx}
                      data-bento-styled={useStudioPastel ? 'true' : undefined}
                      className="flex-1 flex items-start gap-2.5 bg-slate-900/60 rounded-lg px-3 py-2.5 border border-white/10"
                    >
                      <WebIcon
                        name={iconName}
                        className="w-3.5 h-3.5 shrink-0 mt-0.5"
                        style={{ color: iconColor }}
                      />
                      <span className="typo-body-sm text-slate-200 leading-snug">
                        {challenge}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </ExpandedBentoTile>

        {/* =============================================================== */}
        {/* ROW 3A (4 cols): Enterprise Partners Card                       */}
        {/* =============================================================== */}
        <ExpandedBentoTile
          tileId="partners"
          {...getTileReorderProps('partners')}
          useStudioPastel={useStudioPastel}
          fxMode="float-shadow"
          prefersReducedMotion={prefersReducedMotion}
          tileBgCss="linear-gradient(135deg, #1f2937 0%, #111827 100%)"
          className="md:col-span-4 lg:col-span-4 gap-3"
        >
          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <Building2 className="w-5 h-5 shrink-0" style={{ color: iconColor }} />
                <h3
                  className="bento-unified-title font-play typo-h4 font-bold m-0 truncate"
                  style={{ color: iconColor }}
                >
                  {formatFourWordSentenceCase(isEn ? 'Enterprise Partners' : 'Doanh nghiệp tiêu biểu')}
                </h3>
              </div>
              <span
                data-bento-styled={useStudioPastel ? 'true' : undefined}
                className="text-xs font-semibold px-2 py-0.5 rounded bg-purple-900/50 text-purple-300 border border-purple-500/25 shrink-0 whitespace-nowrap"
              >
                {partners.length} {isEn ? 'entities' : 'đơn vị'}
              </span>
            </div>
            <p className="typo-body-sm text-slate-400 m-0 mb-3 leading-snug">
              {isEn
                ? 'Trusted organizations & ecosystems served directly.'
                : 'Tập đoàn và hệ sinh thái đã trực tiếp vận hành.'}
            </p>

            <div
              className={`bento-partners-grid bento-subgrid-equal grid gap-2 mb-1 ${
                partners.length <= 1 ? 'grid-cols-1' : 'grid-cols-2'
              }`}
            >
              {partners.map((partner, pIdx) => {
                const inner = (
                  <>
                    <div className="company-logo-surface w-7 h-7 aspect-square rounded-full overflow-hidden shrink-0 flex items-center justify-center border-0 ring-0 shadow-none bg-transparent">
                      <BlurUpImage
                        src={partner.logo}
                        fallbackSrc={partner.fallbackLogo || illustrationUrl}
                        alt={partner.name}
                        variant="contain"
                        className="w-full h-full object-contain rounded-full block"
                      />
                    </div>
                    <span className="text-xs font-semibold text-white truncate flex-1">
                      {partner.name}
                    </span>
                    {partner.url && (
                      <ExternalLink className="w-3 h-3 text-purple-300 shrink-0 opacity-75 group-hover:opacity-100" />
                    )}
                  </>
                );

                return partner.url ? (
                  <a
                    key={partner.name || pIdx}
                    href={partner.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-bento-styled={useStudioPastel ? 'true' : undefined}
                    className="group flex items-center gap-2 bg-slate-700/80 hover:bg-slate-600/95 transition-colors duration-200 px-2.5 py-2 rounded-lg border border-white/10 min-w-0 h-full"
                    title={partner.name}
                  >
                    {inner}
                  </a>
                ) : (
                  <div
                    key={partner.name || pIdx}
                    data-bento-styled={useStudioPastel ? 'true' : undefined}
                    className="flex items-center gap-2 bg-slate-700/80 px-2.5 py-2 rounded-lg border border-white/10 min-w-0 h-full"
                    title={partner.name}
                  >
                    {inner}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative z-10 flex items-start gap-2 typo-body-sm text-slate-300 pt-2.5 border-t border-white/15">
            <Shield className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
            <span className="leading-snug">
              {expandedDomain.ecosystemNote ||
                (isEn
                  ? 'Verified enterprise track record'
                  : 'Kinh nghiệm triển khai thực tế đa ngành')}
            </span>
          </div>
        </ExpandedBentoTile>

        {/* =============================================================== */}
        {/* ROW 3B (4 cols): Experience & Roles Card                        */}
        {/* =============================================================== */}
        <ExpandedBentoTile
          tileId="experience"
          {...getTileReorderProps('experience')}
          useStudioPastel={useStudioPastel}
          fxMode="minimal"
          prefersReducedMotion={prefersReducedMotion}
          tileBgCss="linear-gradient(135deg, #db2777 0%, #9333ea 100%)"
          className="md:col-span-4 lg:col-span-4 gap-3"
        >
          {showGlassOrbs && (
            <div className="absolute top-0 right-0 w-28 h-28 bg-amber-300 rounded-full blur-3xl opacity-25 pointer-events-none" />
          )}

          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <Layers className="w-5 h-5 shrink-0" style={{ color: iconColor }} />
              <h3
                className="bento-unified-title font-play typo-h4 font-bold m-0 truncate"
                style={{ color: iconColor }}
              >
                {formatFourWordSentenceCase(isEn ? 'Experience & Roles' : 'Kinh nghiệm & Vai trò')}
              </h3>
            </div>
            {expandedDomain.experienceAndScale && (
              <p className="typo-body-sm text-pink-100 leading-relaxed m-0">
                {expandedDomain.experienceAndScale}
              </p>
            )}
          </div>

          {rolesHeld.length > 0 && (
            <div className="relative z-10 space-y-1.5 pt-2.5 border-t border-white/20">
              {rolesHeld.map((role, rIdx) => (
                <div
                  key={rIdx}
                  className="flex items-center gap-2 typo-body-sm font-semibold text-white"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-300 shrink-0" />
                  <span className="leading-snug">{role}</span>
                </div>
              ))}
            </div>
          )}
        </ExpandedBentoTile>

        {/* =============================================================== */}
        {/* ROW 3C (4 cols): Governance Standards Card                      */}
        {/* =============================================================== */}
        <ExpandedBentoTile
          tileId="tools"
          {...getTileReorderProps('tools')}
          useStudioPastel={useStudioPastel}
          fxMode="spotlight-3d"
          prefersReducedMotion={prefersReducedMotion}
          tileBgCss="linear-gradient(135deg, #2563eb 0%, #3730a3 100%)"
          className="md:col-span-4 lg:col-span-4 gap-3"
        >
          {showGlassOrbs && (
            <div className="absolute -top-8 -right-8 w-28 h-28 bg-amber-400 rounded-full blur-2xl opacity-20 pointer-events-none" />
          )}

          <div className="relative z-10 flex flex-col flex-1">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <BookOpen className="w-5 h-5 shrink-0" style={{ color: iconColor }} />
                <h3
                  className="bento-unified-title font-play typo-h4 font-bold m-0 truncate"
                  style={{ color: iconColor }}
                >
                  {formatFourWordSentenceCase(isEn ? 'Governance Standards' : 'Chuẩn mực quản trị')}
                </h3>
              </div>
              <span className="text-xs font-semibold text-blue-200 shrink-0 whitespace-nowrap">
                {tools.length} {isEn ? 'standards' : 'quy chuẩn'}
              </span>
            </div>

            <p className="typo-body-sm text-blue-100 m-0 mb-3">
              {isEn ? 'Tap any standard to copy quickly.' : 'Chạm vào từng quy chuẩn để sao chép nhanh.'}
            </p>

            {tools.length > 0 && (
              <div className="bento-subgrid-equal grid grid-cols-2 gap-1.5">
                {tools.map((tool, tIdx) => (
                  <button
                    key={tIdx}
                    type="button"
                    data-bento-styled={useStudioPastel ? 'true' : undefined}
                    onClick={() => handleCopyChip(tool)}
                    title={isEn ? `Copy ${tool}` : `Sao chép ${tool}`}
                    className="bg-white/10 hover:bg-white/20 active:scale-95 transition-all rounded-lg px-2.5 py-2 flex items-center gap-1.5 text-left cursor-pointer border border-white/10 min-w-0 h-full"
                  >
                    <Copy className="w-3 h-3 text-amber-300 shrink-0" />
                    <span className="text-xs font-semibold text-white truncate">
                      {tool}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </ExpandedBentoTile>

        {/* =============================================================== */}
        {/* ROW 4 (12 cols): Technology Solutions Card                      */}
        {/* =============================================================== */}
        <ExpandedBentoTile
          tileId="tech"
          {...getTileReorderProps('tech')}
          useStudioPastel={useStudioPastel}
          fxMode="spotlight-3d"
          prefersReducedMotion={prefersReducedMotion}
          tileBgCss="linear-gradient(135deg, #1f2937 0%, #111827 100%)"
          className="md:col-span-12 lg:col-span-12 gap-3"
        >
          <div className="relative z-10 flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <Cpu className="w-5 h-5 shrink-0" style={{ color: iconColor }} />
              <h3
                className="bento-unified-title font-play typo-h4 font-bold m-0 truncate"
                style={{ color: iconColor }}
              >
                {formatFourWordSentenceCase(isEn ? 'Technology Solutions' : 'Giải pháp công nghệ triển khai')}
              </h3>
            </div>
            <span className="text-xs font-semibold text-emerald-400 shrink-0 whitespace-nowrap">
              {techSolutions.length} {isEn ? 'core solutions' : 'giải pháp cốt lõi'}
            </span>
          </div>

          <div className="bento-tech-grid bento-subgrid-equal relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1">
            {techSolutions.map((sol, solIdx) => {
              const chipTone =
                solIdx === 0
                  ? 'bg-purple-500/20 text-purple-300'
                  : solIdx === 1
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-amber-500/20 text-amber-300';
              return (
                <div
                  key={solIdx}
                  data-bento-styled={useStudioPastel ? 'true' : undefined}
                  className="bg-slate-700/65 rounded-lg p-3 border border-white/10 hover:border-emerald-400/35 flex flex-col justify-start gap-1.5 transition-colors h-full"
                >
                  <div className="flex items-center gap-2">
                    <div
                      data-bento-styled={useStudioPastel ? 'true' : undefined}
                      className={`w-7 h-7 rounded-md ${chipTone} flex items-center justify-center shrink-0`}
                    >
                      {solIdx === 0 ? (
                        <Server className="w-3.5 h-3.5 shrink-0" />
                      ) : solIdx === 1 ? (
                        <Zap className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <BarChart3 className="w-3.5 h-3.5 shrink-0" />
                      )}
                    </div>
                    <h4 className="font-play text-xs font-bold text-white leading-tight m-0">
                      {sol.name}
                    </h4>
                  </div>
                  <p className="typo-body-sm text-slate-300 leading-relaxed m-0">
                    {sol.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </ExpandedBentoTile>
      </motion.div>
    </motion.div>
  );
};

export default ServiceExpandedDetail;
