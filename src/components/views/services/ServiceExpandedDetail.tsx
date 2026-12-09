'use client';

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { createAnimatedIcon } from '@/components/ui/MotionIcons';

const CheckCircle = createAnimatedIcon('check-circle');
const Copy = createAnimatedIcon('copy');
import { DomainData } from '@/types';
import { ServiceAssignmentsMap } from '@/context/BannerVideoContext';
import { ServiceDomainKey } from '@/utils/bannerVideoMatcher';
import { getExpandDetailRevealTransition } from '@/components/ui/ExpandCardMotion';
import { U420CardHoverIcon, U420_STYLES } from '@/components/ui/U420CardHoverIcon';
import { BlurUpImage } from '@/components/ui/BlurUpImage';
import { useSubcardLayout } from '@/hooks/useSubcardLayout';
import { SubcardReorderToolbar, SubcardDragHandle } from '@/components/ui/SubcardReorderControls';

const Activity = createAnimatedIcon('activity');
const Award = createAnimatedIcon('award');
const BookOpen = createAnimatedIcon('book-open');
const Briefcase = createAnimatedIcon('briefcase');
const Building2 = createAnimatedIcon('building-2');
const Compass = createAnimatedIcon('compass');
const ExternalLink = createAnimatedIcon('external-link');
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
  | 'partners'
  | 'capability'
  | 'experience'
  | 'kpis'
  | 'tools'
  | 'focus'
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
  col?: string;
  row?: string;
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
  col,
  row,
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
      el.style.setProperty('--rx', `${(((y - cy) / cy) * -3).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${(((x - cx) / cx) * 3).toFixed(2)}deg`);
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
          ...(col ? { ['--col' as string]: col } : {}),
          ...(row ? { ['--row' as string]: row } : {}),
          ...(typeof order === 'number' ? { order } : {}),
        } as React.CSSProperties
      }
      className={`u420-t bento-item service-bento-tile service-bento-studio-card bento-studio-card bento-card bento-border card-reveal ${
        isVisible ? 'is-visible' : ''
      } relative overflow-hidden flex flex-col ${
        useStudioPastel ? 'text-slate-900' : 'text-[var(--text-primary)]'
      } ${isReorderMode ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'} ${className}`}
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

const TIMELINE_DOT_STYLES = [
  { dot: 'bg-blue-400 ring-blue-400/20', line: 'from-blue-400 to-blue-400/20' },
  { dot: 'bg-purple-400 ring-purple-400/20', line: 'from-purple-400 to-purple-400/20' },
  { dot: 'bg-pink-400 ring-pink-400/20', line: 'from-pink-400 to-pink-400/20' },
  { dot: 'bg-emerald-400 ring-emerald-400/20', line: 'from-emerald-400 to-emerald-400/20' },
];

const KPI_PROGRESS_WIDTHS = ['96%', '92%', '88%', '94%'];

const SERVICE_SUBCARD_DEFAULT_ORDER = [
  'partners',
  'experience',
  'capability',
  'hero',
  'tools',
  'tech',
] as const;

type ServiceSubcardKey = (typeof SERVICE_SUBCARD_DEFAULT_ORDER)[number];

export const ServiceExpandedDetail: React.FC<ServiceExpandedDetailProps> = ({
  expandedDomain,
  expandedMeta,
  allDomains: _allDomains,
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
  onSwitchDomain: _onSwitchDomain,
  renderDomainIcon,
  renderKpiIcon,
}) => {
  const useStudioPastel = Boolean(isFlatSoftLight);
  const showGlassOrbs = useStudioPastel || surfaceKind === 'glass';
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const subcardLayout = useSubcardLayout<ServiceSubcardKey>({
    storageKey: `hungthai_service_subcards_order_v1_${expandedDomain.id}`,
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

  const fullTitle =
    isEn && expandedDomain.titleEn ? expandedDomain.titleEn : expandedDomain.title;
  const formattedTitle = formatFourWordSentenceCase(
    isEn ? expandedMeta.shortTitleEn : expandedMeta.shortTitle
  );
  const summaryText = isEn
    ? expandedDomain.descEn || expandedDomain.subtitleEn || expandedDomain.desc
    : expandedDomain.desc || expandedDomain.subtitle || expandedDomain.coreCompetency;

  const illustrationUrl =
    serviceAssignments[expandedDomain.id as ServiceDomainKey]?.directImageUrl ||
    expandedDomain.customIllustrationUrl ||
    expandedMeta.illustrationSrc;

  const isClosing = interactionState === 'closing';
  const smoothEase: [number, number, number, number] = [0.22, 1, 0.36, 1];
  const FLIP_DURATION_S = 0.8; // 800ms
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

  const copyToast = copiedNotice ? (
    <div className="fixed bottom-6 right-6 z-50 pointer-events-none">
      <div className="toast-enter pointer-events-auto flex items-center gap-3 bg-gray-900/95 backdrop-blur-md border border-emerald-500/50 text-emerald-300 px-4 py-3 rounded-xl shadow-2xl max-w-sm">
        <CheckCircle className="w-5 h-5 shrink-0 text-emerald-400" />
        <span className="text-sm font-bold text-gray-100">
          {isEn ? `Copied: ${copiedNotice}` : `Đã sao chép: ${copiedNotice}`}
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
      {/* Seamless Progressive Morph Veil: starts with clicked card's color & dissolves into full 6-card Grid view during 800ms FLIP */}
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
      {/* 3-Column Bento Grid (--col / --row) + Lucian UX/UI #420 hover lift & Click Scale Up */}
      <style>{`
        html #services-page-container #services-expanded-card .bento-container {
          display: grid !important;
          grid-template-columns: minmax(0, 1fr) !important;
          grid-auto-flow: dense !important;
          gap: 15px !important;
          width: 100% !important;
          min-width: 0 !important;
          align-items: stretch !important;
        }

        html #services-page-container #services-expanded-card .bento-item {
          font-family: 'Play', sans-serif;
          border-radius: var(--radius-card, 16px) !important;
          padding: 18px !important;
          width: 100% !important;
          height: auto !important;
          min-width: 0 !important;
          margin: 0 !important;
          align-self: stretch !important;
          box-sizing: border-box !important;
          grid-column: auto !important;
          grid-row: auto !important;
          transform-origin: center center;
          transition:
            transform 0.46s cubic-bezier(0.34, 1.56, 0.64, 1),
            box-shadow 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
            border-color 0.35s cubic-bezier(0.2, 0.8, 0.2, 1) !important;
        }

        @media (min-width: 50rem) {
          html #services-page-container #services-expanded-card .bento-container {
            grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
            grid-template-rows: repeat(3, auto) !important;
            gap: 15px !important;
          }

          html #services-page-container #services-expanded-card .bento-item {
            grid-column: var(--col, auto) !important;
            grid-row: var(--row, auto) !important;
            height: 100% !important;
            padding: 22px !important;
          }
        }

        html #services-page-container #services-expanded-card:not(.service-expanded-theme-sync) .bento-item {
          background: var(--bento-tile-bg, #1e293b) !important;
          border-radius: 24px !important;
          border: 1px solid rgba(255, 255, 255, 0.12) !important;
          color: #ffffff !important;
          box-shadow:
            0 12px 26px -8px rgba(0, 0, 0, 0.48),
            0 4px 12px -3px rgba(0, 0, 0, 0.32),
            inset 0 1px 0 rgba(255, 255, 255, 0.14) !important;
        }

        html #services-page-container #services-expanded-card .service-bento-studio-card h2:not(.gradient-text),
        html #services-page-container #services-expanded-card .service-bento-studio-card h3:not(.gradient-text) {
          font-family: 'Play', sans-serif !important;
          font-size: 16px !important;
          line-height: 1.3 !important;
          font-weight: 700 !important;
          letter-spacing: 0em !important;
          text-transform: none !important;
        }

        html #services-page-container #services-expanded-card .service-bento-studio-card .gradient-text {
          background-clip: text !important;
          -webkit-background-clip: text !important;
          color: transparent !important;
          font-family: 'Play', sans-serif !important;
          font-size: 16px !important;
          line-height: 1.3 !important;
          font-weight: 700 !important;
        }

        html #services-page-container #services-expanded-card .bento-item[data-bento-tile-id="experience"] {
          container-type: inline-size;
          container-name: bento-exp-tile;
        }

        html #services-page-container #services-expanded-card .bento-exp-logos-row {
          display: flex !important;
          flex-direction: row !important;
          flex-wrap: nowrap !important;
          align-items: center !important;
          gap: 8px !important;
        }

        html #services-page-container #services-expanded-card .bento-exp-logos-row .company-logo-surface {
          margin-left: 0 !important;
          transition:
            margin-left 220ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 220ms ease !important;
        }

        @container bento-exp-tile (max-width: 325px) {
          html #services-page-container #services-expanded-card .bento-exp-logos-row {
            gap: 0px !important;
          }

          html #services-page-container #services-expanded-card .bento-exp-logos-row .company-logo-surface + .company-logo-surface {
            margin-left: -10px !important;
          }
        }

        @media (max-width: 480px) {
          html #services-page-container #services-expanded-card .bento-exp-logos-row {
            gap: 0px !important;
          }

          html #services-page-container #services-expanded-card .bento-exp-logos-row .company-logo-surface + .company-logo-surface {
            margin-left: -10px !important;
          }
        }

        /* ========================================================================= */
        /* LIGHT MODE SERVICE EXPANDED BENTO (Tất cả 8 Bento tiles sáng sắc nét)     */
        /* ========================================================================= */
        html #services-page-container #services-expanded-card.service-bento-light-host {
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
          box-shadow: 0 8px 20px -4px rgba(15, 23, 42, 0.14) !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .theme-modal-close:hover {
          background: #4f46e5 !important;
          color: #ffffff !important;
          border-color: #4f46e5 !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item[data-bento-tile-id="hero"] {
          background: var(--service-hero-matched-bg, linear-gradient(145deg, #ffffff 0%, #f5f3ff 54%, #ede9fe 100%)) !important;
          border-color: rgba(124, 58, 237, 0.24) !important;
          color: #0f172a !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item[data-bento-tile-id="partners"] {
          background: linear-gradient(150deg, #ffffff 0%, #f8fafc 60%, #f3e8ff 100%) !important;
          border-color: rgba(139, 92, 246, 0.22) !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item[data-bento-tile-id="capability"] {
          background: linear-gradient(155deg, #ffffff 0%, #f0f9ff 58%, #e0e7ff 100%) !important;
          border-color: rgba(14, 165, 233, 0.24) !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item[data-bento-tile-id="kpis"] {
          background: linear-gradient(150deg, #ffffff 0%, #fff1f2 58%, #fce7f3 100%) !important;
          border-color: rgba(244, 63, 94, 0.22) !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item[data-bento-tile-id="experience"] {
          background: linear-gradient(150deg, #ffffff 0%, #f8fafc 58%, #eef2ff 100%) !important;
          border-color: rgba(99, 102, 241, 0.22) !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item[data-bento-tile-id="tools"] {
          background: linear-gradient(150deg, #ffffff 0%, #f5f3ff 58%, #fae8ff 100%) !important;
          border-color: rgba(168, 85, 247, 0.24) !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item[data-bento-tile-id="focus"] {
          background: linear-gradient(150deg, #ffffff 0%, #eff6ff 58%, #f5f3ff 100%) !important;
          border-color: rgba(59, 130, 246, 0.22) !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item[data-bento-tile-id="tech"] {
          background: linear-gradient(150deg, #ffffff 0%, #ecfdf5 58%, #ccfbf1 100%) !important;
          border-color: rgba(16, 185, 129, 0.24) !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item {
          color: #0f172a !important;
          box-shadow:
            0 12px 26px -8px rgba(15, 23, 42, 0.08),
            0 4px 10px -4px rgba(15, 23, 42, 0.04),
            inset 0 1px 0 rgba(255, 255, 255, 0.96) !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item .service-bento-subtile {
          background: rgba(255, 255, 255, 0.9) !important;
          border: 1px solid rgba(148, 163, 184, 0.26) !important;
          color: #0f172a !important;
          box-shadow:
            0 4px 12px -4px rgba(15, 23, 42, 0.06),
            inset 0 1px 0 rgba(255, 255, 255, 0.95) !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item .service-bento-subtile:hover {
          background: #ffffff !important;
          border-color: rgba(99, 102, 241, 0.36) !important;
          box-shadow: 0 8px 18px -6px rgba(15, 23, 42, 0.1) !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item h2:not(.gradient-text),
        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item h3:not(.gradient-text) {
          color: #0f172a !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item .gradient-text {
          background: linear-gradient(90deg, #be123c 0%, #db2777 50%, #7c3aed 100%) !important;
          -webkit-background-clip: text !important;
          background-clip: text !important;
          color: transparent !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item .service-light-ink {
          color: #0f172a !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item .service-light-muted {
          color: #475569 !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item .service-light-purple {
          color: #6d28d9 !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item .service-light-cyan {
          color: #0369a1 !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item .service-light-rose {
          color: #be123c !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item .service-light-emerald {
          color: #047857 !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item .service-light-blue {
          color: #1d4ed8 !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item .service-light-track {
          background: rgba(225, 29, 72, 0.14) !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item .service-light-icon-chip {
          background: rgba(244, 63, 94, 0.12) !important;
          color: #be123c !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item .service-light-hero-chip {
          background: rgba(124, 58, 237, 0.12) !important;
          border-color: rgba(124, 58, 237, 0.26) !important;
          color: #6d28d9 !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item .service-light-divider {
          border-color: rgba(148, 163, 184, 0.24) !important;
        }

        html #services-page-container #services-expanded-card.service-bento-light-host .bento-item .service-light-ring {
          --tw-ring-color: #ffffff !important;
        }

        @media (hover: hover) and (pointer: fine) {
          html #services-page-container #services-expanded-card:not(.service-expanded-theme-sync) .bento-item.u420-t:hover {
            transform: perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateY(-4px) scale(1.012) !important;
            border-color: rgba(255, 255, 255, 0.26) !important;
            box-shadow:
              0 0 0 1px rgba(255, 255, 255, 0.22),
              0 18px 32px -18px rgba(0, 0, 0, 0.65),
              inset 0 1px 0 rgba(255, 255, 255, 0.24) !important;
          }

          html #services-page-container #services-expanded-card.service-bento-light-host .bento-item.u420-t:hover {
            border-color: rgba(99, 102, 241, 0.34) !important;
            box-shadow:
              0 20px 36px -10px rgba(15, 23, 42, 0.14),
              0 8px 18px -6px rgba(99, 102, 241, 0.15),
              inset 0 1px 0 rgba(255, 255, 255, 0.98) !important;
          }

          html #services-page-container #services-expanded-card.service-expanded-theme-sync .bento-item.u420-t:hover {
            transform: translateY(-3px) scale(1.008) !important;
          }
        }

        /* ========================================================================= */
        /* FLAT WHITE PAPER BENTO (GIAO DIỆN GIẤY PHẲNG — FLAT-SOFT-UI)             */
        /* ========================================================================= */
        html[data-card-style="flat-soft-ui"] #services-page-container #services-expanded-card.service-flat-soft-bento-studio {
          background-color: #FFFFFF !important;
          background-image: radial-gradient(rgba(28, 25, 23, 0.018) 0.5px, transparent 0.5px) !important;
          background-size: 8px 8px !important;
          border: 1px solid #E2E0D8 !important;
          box-shadow: 0 1px 2px rgba(28, 25, 23, 0.05), 0 4px 12px -4px rgba(28, 25, 23, 0.06) !important;
        }

        html:not(.dark) #services-page-container #services-expanded-card.service-flat-soft-bento-studio .bento-item,
        html:not(.dark) #services-page-container #services-expanded-card.service-flat-soft-bento-studio .bento-item.u420-t {
          background: #FDFCFA !important;
          background-image: none !important;
          border: 1px solid #E4E2DA !important;
          box-shadow: 0 1px 2px rgba(28, 25, 23, 0.04) !important;
          border-radius: 14px !important;
          padding: 16px !important;
          transition:
            transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1),
            box-shadow 0.28s cubic-bezier(0.2, 0.8, 0.2, 1),
            border-color 0.28s cubic-bezier(0.2, 0.8, 0.2, 1) !important;
        }

        html:not(.dark) #services-page-container #services-expanded-card.service-flat-soft-bento-studio .bento-item::before,
        html:not(.dark) #services-page-container #services-expanded-card.service-flat-soft-bento-studio .bento-item::after {
          display: none !important;
          opacity: 0 !important;
        }

        @media (hover: hover) and (pointer: fine) {
          html:not(.dark) #services-page-container #services-expanded-card.service-flat-soft-bento-studio .bento-item.u420-t:hover {
            border-color: #C8C4B8 !important;
            box-shadow: 0 4px 12px -2px rgba(28, 25, 23, 0.09) !important;
          }

          html:not(.dark) #services-page-container #services-expanded-card.service-flat-soft-bento-studio .bento-item[data-fx-mode="spotlight-3d"]:hover,
          html:not(.dark) #services-page-container #services-expanded-card.service-flat-soft-bento-studio .bento-item[data-fx-mode="float-shadow"]:hover,
          html:not(.dark) #services-page-container #services-expanded-card.service-flat-soft-bento-studio .bento-item[data-fx-mode="neon"]:hover,
          html:not(.dark) #services-page-container #services-expanded-card.service-flat-soft-bento-studio .bento-item[data-fx-mode="minimal"]:hover {
            transform: translateY(-2px) !important;
            border-color: #C8C4B8 !important;
            box-shadow: 0 4px 12px -2px rgba(28, 25, 23, 0.09) !important;
          }

          html:not(.dark) #services-page-container #services-expanded-card.service-flat-soft-bento-studio .bento-item:hover svg.shrink-0 {
            transform: scale(1.08);
          }
        }

        html:not(.dark) #services-page-container #services-expanded-card.service-flat-soft-bento-studio .bento-item svg.shrink-0 {
          transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
        }

        html #services-page-container #services-expanded-card .bento-item[data-scale-clicked="true"] {
          transform: translateY(-4px) scale(1.022) !important;
          z-index: 15;
        }

        html #services-page-container #services-expanded-card .bento-item[data-reorder-mode="true"] {
          outline: 2px dashed rgba(251, 191, 36, 0.65) !important;
          outline-offset: -4px !important;
        }

        html #services-page-container #services-expanded-card .bento-item[data-dragging="true"] {
          opacity: 0.48 !important;
          transform: scale(0.97) !important;
        }

        html #services-page-container #services-expanded-card .bento-item[data-drag-over="true"] {
          outline: 2.5px dashed #34d399 !important;
          outline-offset: -3px !important;
          transform: scale(1.015) !important;
          box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.32), 0 18px 34px rgba(0, 0, 0, 0.45) !important;
        }

        @media (max-width: 49.99rem) {
          html #services-page-container #services-expanded-card .bento-container {
            grid-template-columns: minmax(0, 1fr) !important;
            gap: 15px !important;
          }
          html #services-page-container #services-expanded-card .bento-item {
            grid-column: auto !important;
            grid-row: auto !important;
            border-radius: 20px !important;
            padding: 18px !important;
            height: auto !important;
          }
          html:not(.dark) #services-page-container #services-expanded-card.service-flat-soft-bento-studio .bento-item {
            border-radius: 14px !important;
            padding: 15px !important;
          }
        }

        @keyframes toastSlideIn {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .toast-enter {
          animation: toastSlideIn 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        @media (prefers-reduced-motion: reduce) {
          html #services-page-container #services-expanded-card .service-bento-studio-card:hover {
            transform: none !important;
          }
        }
      `}</style>

      {typeof document !== 'undefined' && copyToast ? createPortal(copyToast, document.body) : copyToast}

      {/* Thanh công cụ di dời/lưu sub-card + Nút đóng nổi (Sticky Floating Top Bar) */}
      <div className="relative z-40 mb-3 flex flex-wrap items-center justify-between gap-2">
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
          className="pointer-events-auto ml-auto theme-modal-close nav-arrow-btn w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer bg-gray-900/85 hover:bg-purple-600 text-white border border-white/20 shadow-xl backdrop-blur-md"
          aria-label={isEn ? 'Close service detail' : 'Đóng chi tiết dịch vụ'}
          title={isEn ? 'Close (Esc)' : 'Đóng (Esc)'}
        >
          <X className="w-4 h-4 shrink-0" />
        </motion.button>
      </div>

      {/* Bố cục Bento Grid 3 Cột (Pattern 2: 1x1 + 1x1 + 1x3 + 2x2 + 1x1 + 2x1) */}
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
        className="bento-container bento-grid service-bento-grid w-full min-w-0"
      >
        {/* BENTO ITEM 1 (--row: span 1 | Col 1, Row 1): Doanh nghiệp tiêu biểu */}
        <ExpandedBentoTile
          tileId="partners"
          row="span 1"
          {...getTileReorderProps('partners')}
          useStudioPastel={useStudioPastel}
          fxMode="float-shadow"
          prefersReducedMotion={prefersReducedMotion}
          tileBgCss="linear-gradient(135deg, #1f2937 0%, #111827 100%)"
          className={`justify-between gap-3.5 ${useStudioPastel ? 'bg-gray-800/90' : ''}`}
        >
          <div className="relative z-10 flex flex-col gap-1.5 max-[799px]:pr-11">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Building2 className="w-5 h-5 shrink-0 text-purple-400 service-light-purple" />
                <h3 className="bento-unified-title font-play typo-h4 font-bold text-white tracking-tight m-0 truncate">
                  {isEn ? 'Enterprise Partners' : 'Doanh nghiệp tiêu biểu'}
                </h3>
              </div>
              <span className="text-xs font-bold text-purple-300 service-light-purple shrink-0 tabular-nums whitespace-nowrap">
                {partners.length} {isEn ? 'partners' : 'đối tác'}
              </span>
            </div>
            <p className="text-xs text-slate-300/85 service-light-muted m-0 leading-relaxed">
              {isEn
                ? 'Trusted organizations & ecosystems served directly.'
                : 'Các tập đoàn và hệ sinh thái doanh nghiệp đã trực tiếp vận hành.'}
            </p>
          </div>

          <div
            className={`bento-partners-grid relative z-10 grid gap-2.5 ${
              partners.length <= 2 ? 'grid-cols-1' : 'grid-cols-2'
            }`}
          >
            {partners.map((partner, pIdx) => {
              const content = (
                <>
                  <div className="company-logo-surface w-8 h-8 aspect-square rounded-full overflow-hidden shrink-0 flex items-center justify-center border-0 ring-0 shadow-none bg-transparent">
                    <BlurUpImage
                      src={partner.logo}
                      fallbackSrc={partner.fallbackLogo || illustrationUrl}
                      alt={partner.name}
                      variant="contain"
                      className="w-full h-full object-contain rounded-full block"
                    />
                  </div>
                  <div className="min-w-0 flex-1 flex items-center gap-1">
                    <span className="text-xs font-bold text-slate-100 service-light-ink truncate">
                      {partner.name}
                    </span>
                    {partner.url && (
                      <ExternalLink className="w-3 h-3 text-purple-300 service-light-purple shrink-0" />
                    )}
                  </div>
                </>
              );

              return partner.url ? (
                <a
                  key={partner.name || pIdx}
                  href={partner.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-bento-styled="true"
                  className="service-bento-subtile p-2.5 rounded-2xl bg-slate-900/55 hover:bg-purple-600/30 border border-white/10 hover:border-purple-400/50 flex items-center gap-2 transition-all duration-200 min-w-0"
                  title={partner.name}
                >
                  {content}
                </a>
              ) : (
                <div
                  key={partner.name || pIdx}
                  data-bento-styled="true"
                  className="service-bento-subtile p-2.5 rounded-2xl bg-slate-900/55 border border-white/10 flex items-center gap-2 min-w-0"
                  title={partner.name}
                >
                  {content}
                </div>
              );
            })}
          </div>

          <span className="relative z-10 subcard-subtitle-text typo-body font-semibold text-purple-300/95 service-light-purple leading-snug">
            {expandedDomain.ecosystemNote ||
              (isEn ? 'Verified enterprise track record' : 'Kinh nghiệm triển khai thực tế đa ngành')}
          </span>
        </ExpandedBentoTile>

        {/* BENTO ITEM 2 (--col: 2; --row: 1 | Col 2, Row 1): Kinh nghiệm & Vai trò */}
        <ExpandedBentoTile
          tileId="experience"
          col={useOrderedFlow ? 'auto' : '2'}
          row={useOrderedFlow ? 'span 1' : '1'}
          {...getTileReorderProps('experience')}
          useStudioPastel={useStudioPastel}
          fxMode="minimal"
          prefersReducedMotion={prefersReducedMotion}
          tileBgCss="linear-gradient(135deg, #1e293b 0%, #0f172a 52%, #1e1b4b 100%)"
          className={`justify-between gap-3.5 ${
            useStudioPastel ? 'bg-gradient-to-br from-slate-800 via-slate-900 to-indigo-950' : ''
          }`}
        >
          {showGlassOrbs && (
            <div className="absolute -right-12 -bottom-12 w-44 h-44 rounded-full bg-purple-500/20 blur-3xl pointer-events-none" />
          )}

          <div className="relative z-10 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <Briefcase className="w-5 h-5 shrink-0 text-purple-400 service-light-purple" />
                <h3 className="bento-unified-title font-play typo-h4 font-bold text-white tracking-tight m-0 truncate">
                  {isEn ? 'Experience & Roles' : 'Kinh nghiệm & Vai trò'}
                </h3>
              </div>
              <span className="text-xs font-bold text-purple-300 service-light-purple shrink-0 whitespace-nowrap">
                {rolesHeld.length} {isEn ? 'roles' : 'vị trí'}
              </span>
            </div>

            {expandedDomain.experienceAndScale && (
              <p className="typo-body-sm text-slate-300 service-light-muted leading-relaxed m-0">
                {expandedDomain.experienceAndScale}
              </p>
            )}
          </div>

          {rolesHeld.length > 0 && (
            <div className="service-light-divider relative z-10 flex flex-col gap-1.5 pt-3 border-t border-white/10">
              {rolesHeld.map((role, rIdx) => (
                <span
                  key={rIdx}
                  data-bento-styled="true"
                  className="service-bento-subtile text-xs font-semibold text-purple-200 service-light-purple leading-snug px-2.5 py-1.5 rounded-xl bg-black/25 border border-white/10"
                >
                  {role}
                </span>
              ))}
            </div>
          )}
        </ExpandedBentoTile>

        {/* BENTO ITEM 3 (--row: span 3 | Col 3, Rows 1-3): Năng lực & Trọng tâm vận hành */}
        <ExpandedBentoTile
          tileId="capability"
          row="span 3"
          {...getTileReorderProps('capability')}
          useStudioPastel={useStudioPastel}
          fxMode="spotlight-3d"
          prefersReducedMotion={prefersReducedMotion}
          tileBgCss="linear-gradient(135deg, #0891b2 0%, #1d4ed8 52%, #312e81 100%)"
          className={`justify-between gap-4 ${
            useStudioPastel ? 'bg-gradient-to-br from-cyan-600 via-blue-700 to-indigo-900' : ''
          }`}
        >
          {showGlassOrbs && (
            <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-cyan-300/20 blur-3xl pointer-events-none" />
          )}

          <div className="relative z-10 flex flex-col gap-3">
            <div className="flex items-center gap-2.5 min-[800px]:pr-11">
              <Compass className="w-5 h-5 shrink-0 text-cyan-200 service-light-cyan" />
              <h3 className="bento-unified-title font-play typo-h4 font-bold text-white tracking-tight m-0 truncate">
                {isEn ? 'Capability & Scope' : 'Năng lực & Phạm vi'}
              </h3>
            </div>

            {expandedDomain.operationalCapability && (
              <p className="typo-body-sm text-cyan-50/90 service-light-muted leading-relaxed m-0">
                {expandedDomain.operationalCapability}
              </p>
            )}

            {scaleItems.length > 0 && (
              <div className="flex flex-col gap-2.5">
                {scaleItems.map((item, sIdx) => (
                  <div
                    key={sIdx}
                    data-bento-styled="true"
                    className="service-bento-subtile px-3.5 py-2.5 rounded-2xl bg-black/25 border border-white/15 hover:border-white/30 transition-colors"
                  >
                    <div className="font-play subcard-subtitle-text typo-body font-bold text-cyan-200 service-light-cyan leading-snug">
                      {item.label}
                    </div>
                    <div className="subcard-body-text typo-body text-white/90 service-light-muted leading-relaxed mt-0.5">
                      {item.content}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {challenges.length > 0 && (
            <div className="service-light-divider relative z-10 flex flex-col gap-3 pt-3.5 border-t border-white/15">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 shrink-0 text-blue-300 service-light-blue" />
                <h4 className="bento-unified-title font-play typo-body-sm font-bold text-white tracking-tight m-0 truncate">
                  {isEn ? 'Operational Focus' : 'Trọng tâm vận hành'}
                </h4>
              </div>
              <ol className="flex flex-col justify-between gap-2.5 p-0 m-0 list-none">
                {challenges.map((challenge, cIdx) => {
                  const isLast = cIdx === challenges.length - 1;
                  const palette = TIMELINE_DOT_STYLES[cIdx % TIMELINE_DOT_STYLES.length];
                  return (
                    <li key={cIdx} className="relative flex items-start gap-3">
                      <div className="relative flex flex-col items-center shrink-0 mt-1.5">
                        <span className={`w-2.5 h-2.5 rounded-full ring-4 ${palette.dot}`} />
                        {!isLast && (
                          <span
                            aria-hidden="true"
                            className={`w-[2px] h-full min-h-[16px] bg-gradient-to-b ${palette.line} rounded-full mt-1.5`}
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="typo-body-sm text-slate-100 service-light-ink leading-relaxed m-0 font-medium">
                          {challenge}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </ExpandedBentoTile>

        {/* BENTO ITEM 4 (--col: 1 / span 2; --row: 2 / span 2 | Cols 1-2, Rows 2-3): Tổng quan & Kết quả đạt được */}
        <ExpandedBentoTile
          tileId="hero"
          col={useOrderedFlow ? 'span 2' : '1 / span 2'}
          row={useOrderedFlow ? 'span 2' : '2 / span 2'}
          {...getTileReorderProps('hero')}
          useStudioPastel={useStudioPastel}
          fxMode="spotlight-3d"
          prefersReducedMotion={prefersReducedMotion}
          tileBgCss="linear-gradient(135deg, #9333ea 0%, #7e22ce 50%, #312e81 100%)"
          className={`justify-between gap-4 ${
            useStudioPastel ? 'bg-gradient-to-br from-purple-600 via-purple-700 to-indigo-900' : ''
          }`}
        >
          {showGlassOrbs && (
            <>
              <div className="absolute -right-14 -top-14 w-56 h-56 rounded-full bg-white/10 blur-3xl pointer-events-none" />
              <div className="absolute -left-16 -bottom-16 w-48 h-48 rounded-full bg-indigo-400/20 blur-3xl pointer-events-none" />
            </>
          )}

          <div className="bento-hero-layout relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 min-w-0">
            <div className="flex-1 min-w-0 flex flex-col gap-2.5 w-full">
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <span
                  data-bento-styled={useStudioPastel ? 'true' : undefined}
                  className="service-light-hero-chip inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-purple-950/60 border border-purple-400/35 text-purple-100 shrink-0 shadow-md mt-0.5 sm:mt-0"
                >
                  {renderDomainIcon(
                    expandedMeta.iconKey,
                    'w-5 h-5 shrink-0 stroke-[2.2]',
                    useStudioPastel ? '#6d28d9' : isDarkMode ? '#7dd3fc' : 'var(--color-primary)'
                  )}
                </span>
                <div className="min-w-0 flex flex-col flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-purple-200/95 service-light-purple">
                    <span className="shrink-0 tabular-nums">
                      {isEn ? `Domain #${expandedDomain.id}` : `Lĩnh vực #${expandedDomain.id}`}
                    </span>
                    <span aria-hidden="true" className="text-purple-300/60 service-light-muted">·</span>
                    <span className="break-words text-purple-100/95 service-light-ink">
                      {isEn
                        ? `Service Code ${expandedDomain.serviceCode || expandedDomain.id}`
                        : `Mã dịch vụ ${expandedDomain.serviceCode || expandedDomain.id}`}
                    </span>
                  </div>
                  <h2
                    className="bento-unified-title font-play typo-h3 font-bold tracking-tight leading-snug text-white m-0 mt-1 [text-wrap:balance] break-words"
                    title={fullTitle}
                  >
                    {fullTitle || formattedTitle}
                  </h2>
                </div>
                <U420CardHoverIcon variant="c1" />
              </div>
              {summaryText && (
                <p className="typo-body text-purple-100/90 service-light-muted leading-relaxed m-0 max-w-2xl">
                  {summaryText}
                </p>
              )}
            </div>

            <div className="bento-hero-media relative shrink-0 w-24 h-20 sm:w-36 sm:h-28 flex items-center justify-center self-center sm:self-auto">
              <BlurUpImage
                src={illustrationUrl}
                fallbackSrc={expandedMeta.fallbackIllustration}
                alt={fullTitle}
                priority="eager"
                variant="contain"
                className="w-24 h-20 sm:w-36 sm:h-28 object-contain drop-shadow-2xl select-none transition-transform duration-300 hover:scale-105"
              />
            </div>
          </div>

          <div className="service-light-divider relative z-10 flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-3 border-t border-white/15 text-xs font-semibold text-purple-100/90">
            <span className="text-white service-light-ink font-bold">
              {isEn ? 'Standardized Ops' : 'Vận hành chuẩn hóa'}
            </span>
            {(isEn ? expandedMeta.tagsEn : expandedMeta.tags).slice(0, 4).map((tag, tIdx) => (
              <React.Fragment key={tIdx}>
                <span aria-hidden="true" className="text-purple-300/50 service-light-muted">·</span>
                <span className="text-purple-100/90 service-light-purple">{tag}</span>
              </React.Fragment>
            ))}
          </div>

          {/* Kết quả đạt được & Chỉ số KPI tích hợp trong thẻ trung tâm 2x2 */}
          <div className="service-light-divider relative z-10 flex flex-col gap-3 pt-3.5 border-t border-white/15">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <Zap className="w-5 h-5 shrink-0 text-amber-300 service-light-rose" />
                <h3 className="bento-unified-title gradient-text bg-gradient-to-r from-yellow-200 via-yellow-300 to-pink-200 font-play typo-h4 font-bold tracking-tight m-0 truncate">
                  {isEn ? 'Key Results' : 'Kết quả đạt được'}
                </h3>
              </div>
              <span className="text-xs font-bold text-amber-200 service-light-rose shrink-0 whitespace-nowrap">
                {isEn ? 'SLA Verified' : 'Đạt chuẩn SLA'}
              </span>
            </div>

            <div className="bento-kpi-grid grid grid-cols-1 sm:grid-cols-2 gap-3">
              {expandedMeta.detailKpis.map((kpi, kIdx) => (
                <div
                  key={kIdx}
                  data-bento-styled="true"
                  className="service-bento-subtile rounded-2xl bg-black/25 border border-white/10 hover:border-amber-200/35 p-3 flex flex-col justify-between gap-2 min-w-0 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-lg sm:text-xl font-bold text-amber-200 service-light-rose tabular-nums tracking-tight truncate">
                      {isEn && kpi.valueEn ? kpi.valueEn : kpi.value}
                    </span>
                    <span className="service-light-icon-chip inline-flex items-center justify-center w-7 h-7 rounded-xl bg-white/10 text-yellow-200 shrink-0">
                      {renderKpiIcon(kpi.icon, 'w-3.5 h-3.5 shrink-0')}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-rose-100/90 service-light-muted leading-snug line-clamp-2">
                    {isEn ? kpi.labelEn : kpi.label}
                  </span>
                  <div className="service-light-track w-full bg-black/35 h-1.5 rounded-full overflow-hidden mt-0.5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-yellow-300 to-pink-400"
                      style={{ width: KPI_PROGRESS_WIDTHS[kIdx % KPI_PROGRESS_WIDTHS.length] }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {(expandedDomain.valueDelivered || expandedDomain.keyResultsSummary) && (
              <p className="text-xs text-rose-100/90 service-light-muted leading-relaxed m-0">
                {expandedDomain.valueDelivered || expandedDomain.keyResultsSummary}
              </p>
            )}
          </div>
        </ExpandedBentoTile>

        {/* BENTO ITEM 5 (auto | Col 1, Row 4): Chuẩn mực quản trị */}
        <ExpandedBentoTile
          tileId="tools"
          {...getTileReorderProps('tools')}
          useStudioPastel={useStudioPastel}
          fxMode="spotlight-3d"
          prefersReducedMotion={prefersReducedMotion}
          tileBgCss="linear-gradient(135deg, #7c3aed 0%, #7e22ce 50%, #86198f 100%)"
          className={`justify-between gap-3.5 ${
            useStudioPastel ? 'bg-gradient-to-br from-violet-600 via-purple-700 to-fuchsia-800' : ''
          }`}
        >
          {showGlassOrbs && (
            <div className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full bg-fuchsia-300/20 blur-3xl pointer-events-none" />
          )}

          <div className="relative z-10 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <BookOpen className="w-5 h-5 shrink-0 text-violet-200 service-light-purple" />
                <h3 className="bento-unified-title font-play typo-h4 font-bold text-white tracking-tight m-0 truncate">
                  {isEn ? 'Governance Standards' : 'Chuẩn mực quản trị'}
                </h3>
              </div>
              <span className="text-xs font-bold shrink-0 tabular-nums text-violet-100 service-light-purple whitespace-nowrap">
                {tools.length} {isEn ? 'standards' : 'quy chuẩn'}
              </span>
            </div>
            <p className="text-xs text-violet-100/85 service-light-muted leading-relaxed m-0">
              {isEn
                ? 'Operational governance frameworks, QA standards, and service playbooks (tap to copy):'
                : 'Bộ quy chuẩn chất lượng, phương pháp điều phối và khung quản trị vận hành (chạm để sao chép):'}
            </p>
          </div>

          {tools.length > 0 && (
            <div className="relative z-10 flex flex-wrap gap-2">
              {tools.map((tool, tIdx) => (
                <button
                  key={tIdx}
                  type="button"
                  data-bento-styled="true"
                  onClick={() => handleCopyChip(tool)}
                  title={isEn ? `Copy ${tool}` : `Sao chép ${tool}`}
                  className="service-bento-subtile inline-flex items-center gap-1.5 text-xs bg-white/15 hover:bg-white/25 border border-white/15 hover:border-white/35 text-white px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer active:scale-95"
                >
                  <span>{tool}</span>
                  <Copy className="w-3 h-3 shrink-0 text-violet-200 service-light-purple" />
                </button>
              ))}
            </div>
          )}
        </ExpandedBentoTile>

        {/* BENTO ITEM 6 (--col: span 2 | Cols 2-3, Row 4): Giải pháp công nghệ */}
        <ExpandedBentoTile
          tileId="tech"
          col="span 2"
          {...getTileReorderProps('tech')}
          useStudioPastel={useStudioPastel}
          fxMode="spotlight-3d"
          prefersReducedMotion={prefersReducedMotion}
          tileBgCss="linear-gradient(135deg, #1e293b 0%, #1f2937 52%, #022c22 100%)"
          className={`justify-between gap-3.5 ${
            useStudioPastel ? 'bg-gradient-to-br from-slate-800 via-gray-800 to-emerald-950' : ''
          }`}
        >
          {showGlassOrbs && (
            <div className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-emerald-400/15 blur-3xl pointer-events-none" />
          )}

          <div className="relative z-10 flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <Award className="w-5 h-5 shrink-0 text-emerald-400 service-light-emerald" />
              <h3 className="bento-unified-title font-play typo-h4 font-bold text-white tracking-tight m-0 truncate">
                {isEn ? 'Tech Solutions' : 'Giải pháp công nghệ'}
              </h3>
            </div>
            <span className="text-xs font-bold shrink-0 tabular-nums text-emerald-300 service-light-emerald whitespace-nowrap">
              {techSolutions.length} {isEn ? 'solutions' : 'giải pháp'}
            </span>
          </div>

          <div className="bento-tech-grid relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
            {techSolutions.map((sol, solIdx) => {
              const isOddLast =
                techSolutions.length % 2 === 1 && solIdx === techSolutions.length - 1;
              return (
                <div
                  key={solIdx}
                  data-bento-styled="true"
                  className={`service-bento-subtile p-3.5 rounded-2xl bg-black/25 border border-white/10 hover:border-emerald-400/35 flex flex-col justify-center gap-1.5 transition-colors ${
                    isOddLast ? 'sm:col-span-2' : ''
                  }`}
                >
                  <span className="font-play subcard-subtitle-text typo-body font-bold text-white service-light-ink leading-snug flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400 service-light-emerald" />
                    <span>{sol.name}</span>
                  </span>
                  <span className="subcard-body-text typo-body text-slate-300 service-light-muted leading-relaxed pl-6">
                    {sol.desc}
                  </span>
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
