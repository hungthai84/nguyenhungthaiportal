'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { createFaIcon } from '@/components/ui/WebIcon';

const Globe = createFaIcon('globe');
const DollarSign = createFaIcon('dollar-sign');
const Users = createFaIcon('users');
const Briefcase = createFaIcon('briefcase');
const FileText = createFaIcon('file-text');
const Target = createFaIcon('target');
const Gift = createFaIcon('gift');
const GraduationCap = createFaIcon('graduation-cap');
const Headphones = createFaIcon('headphones');
const TrendingUp = createFaIcon('trending-up');
const Cpu = createFaIcon('cpu');
const ShoppingCart = createFaIcon('shopping-cart');
const X = createFaIcon('x');
const ExternalLink = createFaIcon('external-link');
import { SystemData } from '@/types';
import { BlurUpImage } from '@/components/ui/BlurUpImage';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { useTheme } from '@/hooks/useTheme';
import { resolveTheme } from '@/config/ui/themeResolver';
import { getCardSettleTransition } from '@/components/ui/ExpandCardMotion';
import {
  enforceBgVideoAttributes,
  ensureBgVideoPlaying,
  normalizePlayableMp4Src,
  observeVideoVisibility,
  resetVideoElement,
  restartBgVideoLoop,
  tryRecoverMp4VideoError,
} from '@/utils/videoPlayback';

export interface SystemBentoStyleConfig {
  cardBg: string;
  darkCardBg: string;
  borderTint: string;
  accentText: string;
  darkAccentText: string;
  badgeTextColor: string;
  pillBg: string;
  archetype:
    | 'portal'
    | 'stats'
    | 'social'
    | 'team'
    | 'roadmap'
    | 'progress'
    | 'tiers'
    | 'learning'
    | 'kanban'
    | 'chart'
    | 'ai'
    | 'commerce';
}

export const BENTO_SYSTEM_STYLES: Record<string, SystemBentoStyleConfig> = {
  sdp: {
    cardBg: 'linear-gradient(155deg, #ffffff 0%, #fffbeb 100%)',
    darkCardBg: 'linear-gradient(135deg, #d97706 0%, #92400e 52%, #1e1b4b 100%)',
    borderTint: 'rgba(217, 119, 6, 0.24)',
    accentText: '#b45309',
    darkAccentText: '#fde047',
    badgeTextColor: '#92400e',
    pillBg: 'rgba(217, 119, 6, 0.10)',
    archetype: 'portal',
  },
  erp: {
    cardBg: 'linear-gradient(155deg, #ffffff 0%, #f0fdfa 100%)',
    darkCardBg: 'linear-gradient(135deg, #0d9488 0%, #115e59 55%, #0f172a 100%)',
    borderTint: 'rgba(13, 148, 136, 0.24)',
    accentText: '#0f766e',
    darkAccentText: '#5eead4',
    badgeTextColor: '#0f766e',
    pillBg: 'rgba(13, 148, 136, 0.10)',
    archetype: 'stats',
  },
  crm: {
    cardBg: 'linear-gradient(155deg, #ffffff 0%, #fff1f2 100%)',
    darkCardBg: 'linear-gradient(135deg, #e11d48 0%, #9f1239 55%, #3b0764 100%)',
    borderTint: 'rgba(225, 29, 72, 0.24)',
    accentText: '#be123c',
    darkAccentText: '#fda4af',
    badgeTextColor: '#be123c',
    pillBg: 'rgba(225, 29, 72, 0.10)',
    archetype: 'social',
  },
  hrm: {
    cardBg: 'linear-gradient(155deg, #ffffff 0%, #eff6ff 100%)',
    darkCardBg: 'linear-gradient(135deg, #1d4ed8 0%, #1e3a8a 58%, #0f172a 100%)',
    borderTint: 'rgba(37, 99, 235, 0.24)',
    accentText: '#1d4ed8',
    darkAccentText: '#93c5fd',
    badgeTextColor: '#1e40af',
    pillBg: 'rgba(37, 99, 235, 0.10)',
    archetype: 'team',
  },
  bpm: {
    cardBg: 'linear-gradient(155deg, #ffffff 0%, #fff7ed 100%)',
    darkCardBg: 'linear-gradient(135deg, #ea580c 0%, #9a3412 58%, #1c1917 100%)',
    borderTint: 'rgba(234, 88, 12, 0.24)',
    accentText: '#c2410c',
    darkAccentText: '#fdba74',
    badgeTextColor: '#c2410c',
    pillBg: 'rgba(234, 88, 12, 0.10)',
    archetype: 'roadmap',
  },
  okr: {
    cardBg: 'linear-gradient(155deg, #ffffff 0%, #f7fee7 100%)',
    darkCardBg: 'linear-gradient(135deg, #4d7c0f 0%, #14532d 58%, #0f172a 100%)',
    borderTint: 'rgba(101, 163, 13, 0.24)',
    accentText: '#3f6212',
    darkAccentText: '#bef264',
    badgeTextColor: '#3f6212',
    pillBg: 'rgba(101, 163, 13, 0.10)',
    archetype: 'progress',
  },
  clp: {
    cardBg: 'linear-gradient(155deg, #ffffff 0%, #ecfeff 100%)',
    darkCardBg: 'linear-gradient(135deg, #0f766e 0%, #164e63 58%, #090d16 100%)',
    borderTint: 'rgba(8, 145, 178, 0.24)',
    accentText: '#0e7490',
    darkAccentText: '#67e8f9',
    badgeTextColor: '#0f766e',
    pillBg: 'rgba(8, 145, 178, 0.10)',
    archetype: 'tiers',
  },
  lms: {
    cardBg: 'linear-gradient(155deg, #ffffff 0%, #eef2ff 100%)',
    darkCardBg: 'linear-gradient(135deg, #2563eb 0%, #3730a3 58%, #1e1b4b 100%)',
    borderTint: 'rgba(79, 70, 229, 0.24)',
    accentText: '#3730a3',
    darkAccentText: '#bfdbfe',
    badgeTextColor: '#1d4ed8',
    pillBg: 'rgba(79, 70, 229, 0.10)',
    archetype: 'learning',
  },
  csc: {
    cardBg: 'linear-gradient(155deg, #ffffff 0%, #fff7ed 100%)',
    darkCardBg: 'linear-gradient(135deg, #c2410c 0%, #7c2d12 58%, #18181b 100%)',
    borderTint: 'rgba(194, 65, 12, 0.24)',
    accentText: '#9a3412',
    darkAccentText: '#fed7aa',
    badgeTextColor: '#c2410c',
    pillBg: 'rgba(194, 65, 12, 0.10)',
    archetype: 'kanban',
  },
  bi: {
    cardBg: 'linear-gradient(155deg, #ffffff 0%, #f5f3ff 100%)',
    darkCardBg: 'linear-gradient(135deg, #6d28d9 0%, #4c1d95 55%, #0f172a 100%)',
    borderTint: 'rgba(109, 40, 217, 0.24)',
    accentText: '#6d28d9',
    darkAccentText: '#ddd6fe',
    badgeTextColor: '#6d28d9',
    pillBg: 'rgba(109, 40, 217, 0.10)',
    archetype: 'chart',
  },
  ai: {
    cardBg: 'linear-gradient(155deg, #ffffff 0%, #fdf4ff 100%)',
    darkCardBg: 'linear-gradient(135deg, #5b21b6 0%, #86198f 55%, #1e1b4b 100%)',
    borderTint: 'rgba(162, 28, 175, 0.24)',
    accentText: '#86198f',
    darkAccentText: '#f5d0fe',
    badgeTextColor: '#4c1d95',
    pillBg: 'rgba(162, 28, 175, 0.10)',
    archetype: 'ai',
  },
  pos: {
    cardBg: 'linear-gradient(155deg, #ffffff 0%, #f0f9ff 100%)',
    darkCardBg: 'linear-gradient(135deg, #0284c7 0%, #1e40af 58%, #0f172a 100%)',
    borderTint: 'rgba(2, 132, 199, 0.24)',
    accentText: '#0369a1',
    darkAccentText: '#7dd3fc',
    badgeTextColor: '#0369a1',
    pillBg: 'rgba(2, 132, 199, 0.10)',
    archetype: 'commerce',
  },
};

const SystemIcon: React.FC<{
  iconName?: string;
  className?: string;
  style?: React.CSSProperties;
}> = ({ iconName, className = 'w-4 h-4', style }) => {
  const props = { className, style };
  switch (iconName) {
    case 'globe':
      return <Globe {...props} />;
    case 'chart':
      return <DollarSign {...props} />;
    case 'users':
      return <Users {...props} />;
    case 'briefcase':
      return <Briefcase {...props} />;
    case 'file-text':
      return <FileText {...props} />;
    case 'target':
      return <Target {...props} />;
    case 'gift':
      return <Gift {...props} />;
    case 'graduation':
      return <GraduationCap {...props} />;
    case 'headphones':
      return <Headphones {...props} />;
    case 'trending':
      return <TrendingUp {...props} />;
    case 'robot':
      return <Cpu {...props} />;
    case 'shopping-cart':
      return <ShoppingCart {...props} />;
    default:
      return <Globe {...props} />;
  }
};

export interface SystemBentoCardProps {
  sys: SystemData;
  isEn: boolean;
  showToast: (msg: string) => void;
  cardRef?: (el: HTMLElement | null) => void;
}

export const SystemBentoCard: React.FC<SystemBentoCardProps> = ({
  sys,
  isEn,
  showToast,
  cardRef,
}) => {
  const { isDark, cardStyle } = useTheme();
  const resolvedTheme = resolveTheme(cardStyle);
  const isFlatSoftUi = resolvedTheme.id === 'flat-soft-ui';
  const prefersReducedMotion = useReducedMotion();
  const bentoStyle = BENTO_SYSTEM_STYLES[sys.id] || BENTO_SYSTEM_STYLES.sdp;

  const [imgFailed, setImgFailed] = useState(false);
  const [isThumbHovered, setIsThumbHovered] = useState(false);
  const [isVideoFull, setIsVideoFull] = useState(false);
  const [inlineVideoStyle, setInlineVideoStyle] = useState<React.CSSProperties>({});
  const [inlineVideoFit, setInlineVideoFit] = useState<'object-cover' | 'object-contain'>(
    'object-contain'
  );

  const thumbImgRef = useRef<HTMLImageElement>(null);
  const inlineVideoRef = useRef<HTMLVideoElement>(null);
  const fullVideoRef = useRef<HTMLVideoElement>(null);
  const normalizedSystemVideoUrl = sys.videoUrl ? normalizePlayableMp4Src(sys.videoUrl) : '';
  const [fullVideoPlaySrc, setFullVideoPlaySrc] = useState<string>(normalizedSystemVideoUrl);
  const [inlineVideoPlaySrc, setInlineVideoPlaySrc] = useState<string>(normalizedSystemVideoUrl);
  const isThumbHoveredRef = useRef(false);
  const isVideoFullRef = useRef(false);
  isThumbHoveredRef.current = isThumbHovered;
  isVideoFullRef.current = isVideoFull;

  useEffect(() => {
    setFullVideoPlaySrc(normalizedSystemVideoUrl);
    setInlineVideoPlaySrc(normalizedSystemVideoUrl);
  }, [normalizedSystemVideoUrl]);

  const displayName = isEn ? sys.nameEn || sys.name : sys.nameVi || sys.name;
  const displayDesc = isEn
    ? sys.descEn || sys.description
    : sys.descVi || sys.description;
  const displayFullName = sys.nameEn || sys.fullName || sys.name;
  const displayCollapsedSubMeta = isEn
    ? sys.metrics || sys.category || displayFullName
    : sys.nameEn || sys.metrics || displayFullName;
  const badgeText = sys.code || sys.abbr || sys.badge;

  const smartAlignInlineVideo = useCallback(() => {
    const videoEl = inlineVideoRef.current;
    const imgEl = thumbImgRef.current;
    if (!videoEl || !imgEl) return;

    const imgRect = imgEl.getBoundingClientRect();
    const parentRect = imgEl.parentElement?.getBoundingClientRect();

    if (imgRect.width > 0 && imgRect.height > 0 && parentRect && parentRect.width > 0) {
      setInlineVideoStyle({
        left: `${imgRect.left - parentRect.left}px`,
        top: `${imgRect.top - parentRect.top}px`,
        width: `${imgRect.width}px`,
        height: `${imgRect.height}px`,
      });
    }

    if (videoEl.videoWidth && videoEl.videoHeight && imgRect.width && imgRect.height) {
      const videoRatio = videoEl.videoWidth / videoEl.videoHeight;
      const imgRatio = imgRect.width / imgRect.height;
      setInlineVideoFit(
        Math.abs(videoRatio - imgRatio) < 0.35 ? 'object-cover' : 'object-contain'
      );
    }
  }, []);

  const handleThumbMouseEnter = () => {
    if (isVideoFull || !sys.videoUrl) return;
    isThumbHoveredRef.current = true;
    setIsThumbHovered(true);
    smartAlignInlineVideo();
    if (inlineVideoRef.current) {
      ensureBgVideoPlaying(inlineVideoRef.current, { muted: true, autoplay: true, loop: true });
    }
  };

  const handleThumbMouseLeave = () => {
    isThumbHoveredRef.current = false;
    setIsThumbHovered(false);
    if (inlineVideoRef.current) {
      enforceBgVideoAttributes(inlineVideoRef.current, { muted: true, autoplay: false, loop: true });
      inlineVideoRef.current.pause();
    }
  };

  const enterFullCardVideo = useCallback(() => {
    if (!sys.videoUrl) return;
    SoundEngine.playTap();
    isVideoFullRef.current = true;
    isThumbHoveredRef.current = false;
    setIsVideoFull(true);
    setIsThumbHovered(false);
    if (inlineVideoRef.current) inlineVideoRef.current.pause();
    if (fullVideoRef.current) {
      try {
        fullVideoRef.current.currentTime = 0;
      } catch {
        // Ignore seek before metadata
      }
      ensureBgVideoPlaying(fullVideoRef.current, { muted: true, autoplay: true, loop: true });
    }
  }, [sys.videoUrl]);

  const exitFullCardVideo = useCallback(() => {
    SoundEngine.playTap();
    isVideoFullRef.current = false;
    setIsVideoFull(false);
    if (fullVideoRef.current) {
      enforceBgVideoAttributes(fullVideoRef.current, { muted: true, autoplay: false, loop: true });
      fullVideoRef.current.pause();
    }
  }, []);

  useEffect(() => {
    return observeVideoVisibility(inlineVideoRef.current, (visible) => {
      if (!visible) {
        if (inlineVideoRef.current && !inlineVideoRef.current.paused) inlineVideoRef.current.pause();
        if (fullVideoRef.current && !fullVideoRef.current.paused) fullVideoRef.current.pause();
      }
    });
  }, []);

  useEffect(() => {
    return () => {
      resetVideoElement(inlineVideoRef.current);
      resetVideoElement(fullVideoRef.current);
    };
  }, []);

  const handleOpenExternalUrl = (e: React.MouseEvent, url: string) => {
    e.stopPropagation();
    SoundEngine.playTap();
    if (!url || url === '#') {
      showToast(
        isEn
          ? 'BI Dashboard API integration is being finalized.'
          : 'Hệ thống BI Dashboard đang hoàn thiện tích hợp API thời gian thực!'
      );
      return;
    }
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCardKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Escape' && isVideoFull) {
      e.preventDefault();
      exitFullCardVideo();
    }
  };

  const settleTransition = getCardSettleTransition(Boolean(prefersReducedMotion));
  const activeAccent = isFlatSoftUi
    ? isDark
      ? bentoStyle.darkAccentText
      : bentoStyle.accentText
    : 'var(--text-link, var(--color-primary))';
  const activeBg = isDark ? bentoStyle.darkCardBg : bentoStyle.cardBg;
  const dividerBorderCls = isFlatSoftUi
    ? isDark
      ? 'border-white/15'
      : 'border-slate-900/10'
    : 'border-[var(--border-subcard)]';

  return (
    <motion.article
      ref={cardRef}
      id={`systems-card-${sys.id}`}
      data-element-name={`Thẻ hệ thống ${sys.abbr}`}
      data-element-type="card"
      data-section-card="true"
      data-card-level="2"
      data-card-type="interactive"
      data-card-surface={isFlatSoftUi ? 'gradient' : resolvedTheme.effect.surfaceKind}
      data-card-elevation="elevated"
      data-card-interaction="static"
      data-element-page="systems"
      data-element-parent="systems-cards-grid"
      data-multicolor-bento={isFlatSoftUi ? 'true' : undefined}
      data-system-bento-studio="true"
      data-video-full={isVideoFull ? 'true' : 'false'}
      data-thumb-hover={isThumbHovered ? 'true' : 'false'}
      onKeyDown={handleCardKeyDown}
      whileHover={!prefersReducedMotion ? { y: -4, scale: 1.01 } : undefined}
      transition={{
        y: settleTransition,
        scale: {
          type: 'spring',
          stiffness: 320,
          damping: 22,
          mass: 0.85,
        },
      }}
      style={
        {
          '--theme-color': sys.themeColor || '#38bdf8',
          '--badge-dark': bentoStyle.badgeTextColor,
          '--sys-bento-accent': activeAccent,
          '--sys-bento-border': bentoStyle.borderTint,
          ...(isFlatSoftUi
            ? {
                '--sys-bento-bg': activeBg,
                background: activeBg,
                backgroundImage: activeBg,
              }
            : {}),
          zIndex: 1,
        } as React.CSSProperties
      }
      className={`sys-bento-studio-card system-card bento-card rounded-[var(--radius-card,14px)] h-full min-h-[158px] sm:min-h-[168px] p-3.5 sm:px-4 sm:py-3.5 justify-between relative ${
        isFlatSoftUi
          ? isDark
            ? 'text-white'
            : 'text-slate-900'
          : 'text-[var(--text-primary)]'
      } flex flex-col text-left`}
    >
      {/* Video toàn thẻ khi nhấp vào hình minh họa */}
      {sys.videoUrl && (
        <>
          <div
            onClick={(e) => {
              if (isVideoFull) {
                e.stopPropagation();
                exitFullCardVideo();
              }
            }}
            className={`card-video-wrapper absolute inset-0 overflow-hidden rounded-[var(--radius-card,14px)] ${
              isVideoFull
                ? 'opacity-100 z-30 pointer-events-auto cursor-pointer'
                : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <video
              ref={(el) => {
                fullVideoRef.current = el;
                if (el) {
                  enforceBgVideoAttributes(el, {
                    muted: true,
                    autoplay: isVideoFullRef.current,
                    loop: true,
                  });
                }
              }}
              src={fullVideoPlaySrc}
              muted
              loop
              playsInline
              preload="auto"
              controls={false}
              disablePictureInPicture
              controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
              aria-hidden="true"
              tabIndex={-1}
              onLoadedMetadata={(e) => {
                if (isVideoFullRef.current) {
                  ensureBgVideoPlaying(e.currentTarget, { muted: true, autoplay: true, loop: true });
                } else {
                  enforceBgVideoAttributes(e.currentTarget, { muted: true, autoplay: false, loop: true });
                }
              }}
              onCanPlay={(e) => {
                if (!isVideoFullRef.current) return;
                ensureBgVideoPlaying(e.currentTarget, { muted: true, autoplay: true, loop: true });
              }}
              onPause={(e) => {
                if (!isVideoFullRef.current) return;
                if (typeof document !== 'undefined' && document.hidden) return;
                if (e.currentTarget.seeking) return;
                ensureBgVideoPlaying(e.currentTarget, { muted: true, autoplay: true, loop: true });
              }}
              onEnded={(e) => {
                if (!isVideoFullRef.current) return;
                restartBgVideoLoop(e.currentTarget, { muted: true, autoplay: true, loop: true });
              }}
              onError={(e) => {
                tryRecoverMp4VideoError(e.currentTarget, sys.videoUrl, {
                  muted: true,
                  autoplay: isVideoFullRef.current,
                  loop: true,
                  onFallbackSrc: (nextSrc) => setFullVideoPlaySrc(nextSrc),
                });
              }}
              className="w-full h-full object-cover origin-center pointer-events-none select-none"
            />
          </div>

          {isVideoFull && (
            <button
              type="button"
              title={isEn ? 'Exit video' : 'Thoát video'}
              aria-label={isEn ? 'Exit video' : 'Thoát video'}
              onClick={(e) => {
                e.stopPropagation();
                exitFullCardVideo();
              }}
              className="absolute top-3 right-3 z-40 w-8 h-8 rounded-full bg-slate-900/75 hover:bg-slate-900 text-white flex items-center justify-center shadow-md cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </>
      )}

      {/* Lớp chuyển màu nền sang màu trắng khi rê chuột vào hình */}
      <div className="card-video-bg-sync" />

      {/* TOP BAR: Icon + Tên hệ thống + Liên kết mở trực tiếp */}
      <div
        className={`card-header-top relative z-10 w-full shrink-0 pb-1.5 mb-2 border-b ${dividerBorderCls} flex items-center justify-between gap-2 ${
          isVideoFull ? 'opacity-0 pointer-events-none' : ''
        }`}
      >
        <h3
          className="sys-card-title flex items-center gap-1.5 text-sm font-bold leading-snug min-w-0 flex-1 m-0 font-play"
          style={{ color: activeAccent }}
          title={displayName}
        >
          <SystemIcon
            iconName={sys.iconName}
            className="sys-icon w-4 h-4 shrink-0"
            style={{ color: activeAccent }}
          />
          <span className="truncate">{displayName}</span>
        </h3>

        {sys.url && (
          <button
            type="button"
            onClick={(e) => handleOpenExternalUrl(e, sys.url)}
            title={isEn ? `Open ${sys.abbr} portal` : `Mở cổng ${sys.abbr}`}
            aria-label={isEn ? `Open ${sys.abbr} portal` : `Mở cổng ${sys.abbr}`}
            className={`inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0 transition-colors cursor-pointer ${
              isDark
                ? 'hover:bg-white/15 text-white/85 hover:text-white'
                : 'hover:bg-slate-900/8 text-slate-600 hover:text-slate-900'
            }`}
            style={{ color: activeAccent }}
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </button>
        )}
      </div>

      {/* Horizontal Card responsive (Ảnh bên trái & nội dung bên phải trên desktop/tablet; xếp dọc trên mobile) */}
      <div
        data-card-orientation="horizontal-responsive"
        className={`card-body-row relative z-10 flex-1 min-h-0 flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center sm:gap-3 ${
          isVideoFull ? 'opacity-0 pointer-events-none' : ''
        }`}
      >
        <div
          role={sys.videoUrl ? 'button' : undefined}
          tabIndex={sys.videoUrl ? 0 : undefined}
          onClick={(e) => {
            if (!sys.videoUrl) return;
            e.stopPropagation();
            if (isVideoFull) {
              exitFullCardVideo();
            } else {
              enterFullCardVideo();
            }
          }}
          onKeyDown={(e) => {
            if (!sys.videoUrl) return;
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              if (isVideoFull) {
                exitFullCardVideo();
              } else {
                enterFullCardVideo();
              }
            }
          }}
          onMouseEnter={handleThumbMouseEnter}
          onMouseLeave={handleThumbMouseLeave}
          title={
            sys.videoUrl
              ? isEn
                ? 'Click to watch full-card video'
                : 'Nhấp để xem video toàn thẻ'
              : undefined
          }
          aria-label={
            sys.videoUrl
              ? isEn
                ? `Play ${sys.abbr} video`
                : `Xem video toàn thẻ ${sys.abbr}`
              : undefined
          }
          className={`card-thumb-btn relative z-20 w-full h-[116px] sm:w-[33%] sm:max-w-[116px] sm:h-[96px] flex items-center justify-center shrink-0 overflow-hidden rounded-xl ${
            sys.videoUrl ? 'cursor-pointer' : ''
          }`}
        >
          {!imgFailed && sys.imageUrl ? (
            <BlurUpImage
              ref={thumbImgRef}
              src={sys.imageUrl}
              alt={sys.abbr}
              variant="contain"
              onLoad={smartAlignInlineVideo}
              onError={() => setImgFailed(true)}
              className={`card-thumb-img w-full h-full object-contain select-none ${
                isThumbHovered ? 'opacity-0' : 'opacity-100'
              }`}
            />
          ) : (
            <div
              className={`w-14 h-14 flex items-center justify-center ${
                isDark ? 'text-white' : 'text-slate-700'
              }`}
            >
              <SystemIcon iconName={sys.iconName} className="w-7 h-7" />
            </div>
          )}

          {sys.videoUrl && (
            <video
              ref={(el) => {
                inlineVideoRef.current = el;
                if (el) {
                  enforceBgVideoAttributes(el, {
                    muted: true,
                    autoplay: isThumbHoveredRef.current,
                    loop: true,
                  });
                }
              }}
              src={inlineVideoPlaySrc}
              muted
              loop
              playsInline
              preload="auto"
              controls={false}
              disablePictureInPicture
              controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
              aria-hidden="true"
              tabIndex={-1}
              onLoadedMetadata={(e) => {
                smartAlignInlineVideo();
                if (isThumbHoveredRef.current) {
                  ensureBgVideoPlaying(e.currentTarget, { muted: true, autoplay: true, loop: true });
                } else {
                  enforceBgVideoAttributes(e.currentTarget, { muted: true, autoplay: false, loop: true });
                }
              }}
              onCanPlay={(e) => {
                if (!isThumbHoveredRef.current) return;
                ensureBgVideoPlaying(e.currentTarget, { muted: true, autoplay: true, loop: true });
              }}
              onPause={(e) => {
                if (!isThumbHoveredRef.current) return;
                if (typeof document !== 'undefined' && document.hidden) return;
                if (e.currentTarget.seeking) return;
                ensureBgVideoPlaying(e.currentTarget, { muted: true, autoplay: true, loop: true });
              }}
              onEnded={(e) => {
                if (!isThumbHoveredRef.current) return;
                restartBgVideoLoop(e.currentTarget, { muted: true, autoplay: true, loop: true });
              }}
              onError={(e) => {
                tryRecoverMp4VideoError(e.currentTarget, sys.videoUrl, {
                  muted: true,
                  autoplay: isThumbHoveredRef.current,
                  loop: true,
                  onFallbackSrc: (nextSrc) => setInlineVideoPlaySrc(nextSrc),
                });
              }}
              style={{
                ...inlineVideoStyle,
                transform: 'scale(2)',
                transformOrigin: 'center center',
              }}
              className={`card-inline-video absolute inset-0 w-full h-full ${inlineVideoFit} pointer-events-none ${
                isThumbHovered ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}
        </div>

        <div className="card-content flex-1 sm:h-full flex flex-col justify-between gap-1.5 min-w-0">
          <p
            className={`sys-desc-copy typo-body-sm leading-snug m-0 line-clamp-3 ${
              isFlatSoftUi
                ? isDark
                  ? 'text-white/90'
                  : 'text-slate-800'
                : 'text-[var(--text-primary)]'
            }`}
            title={displayDesc}
          >
            {displayDesc}
          </p>

          <div
            className={`sys-bottom-meta pt-1.5 mt-auto border-t ${dividerBorderCls} flex items-center justify-between gap-2 min-w-0`}
          >
            <span
              className="sys-abbr-badge typo-badge font-bold tracking-wide truncate shrink-0"
              style={{ color: activeAccent }}
            >
              {badgeText}
            </span>
            <div
              className={`sys-fullname-copy typo-caption leading-tight truncate m-0 text-right ${
                isFlatSoftUi
                  ? isDark
                    ? 'text-white/85'
                    : 'text-slate-600'
                  : 'text-[var(--text-secondary)]'
              }`}
              title={displayFullName}
            >
              {displayCollapsedSubMeta}
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
};

export default SystemBentoCard;
