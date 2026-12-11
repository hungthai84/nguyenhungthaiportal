'use client';

import React, { useState, useMemo, useEffect, useRef, useCallback, Suspense } from 'react';
import { DualLayerVideoPlayer } from '@/components/ui/DualLayerVideoPlayer';
import { motion, AnimatePresence } from 'motion/react';
import { createAnimatedIcon } from '@/components/ui/MotionIcons';
import { WebIcon } from '@/components/ui/WebIcon';

const ExternalLink = createAnimatedIcon('external-link');
const Database = createAnimatedIcon('database');
const Network = createAnimatedIcon('network');
const Table = createAnimatedIcon('table');
import { SYSTEMS_DATA } from '@/data/systems';
import { SiteTheme } from '@/types';
import { useToast } from '@/components/ui/Toast';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { AudioHeadphoneNoticeModal } from '@/components/ui/AudioHeadphoneNoticeModal';
import { cn } from '@/lib/utils';
import { lazyWithRetry } from '@/utils/lazyWithRetry';
const EcosystemDiagramModal = lazyWithRetry(() =>
  import('@/components/common/EcosystemDiagramModal').then((m) => ({
    default: m.EcosystemDiagramModal,
  }))
);
import { useTheme } from '@/hooks/useTheme';
import { resolveTheme } from '@/config/ui/themeResolver';
import { stopActiveSpeech } from '@/utils/speechVoice';
import { useLanguage } from '@/context/LanguageContext';
import { VideoBanner } from '@/components/common/VideoBanner';
import { getDefaultBannerVideoConfig } from '@/data/driveBannerDefaults';
import { CompactBannerMenu } from '@/components/ui/CompactBannerMenu';
import { SpringDropdownMenu, SpringTick } from '@/components/ui/SpringDropdown';
import { SystemDrMarioPillView } from './systems/SystemDrMarioPillView';
import { SYSTEM_TECH_SPECS_MAP, SYSTEM_DESIGN_MAP } from './systems/systemsMeta';
import {
  enforceBgVideoAttributes,
  ensureBgVideoPlaying,
  normalizePlayableMp4Src,
  observeVideoVisibility,
  resetVideoElement,
  restartBgVideoLoop,
  startVideoStallWatchdog,
  tryRecoverMp4VideoError,
} from '@/utils/videoPlayback';

export interface SystemsViewProps {
  currentTheme?: SiteTheme;
  onShowNotification?: (msg: string) => void;
}

const SYSTEM_FLOATING_IDLE_VIDEO_URL =
  'https://cdn.scena.ai/project/8606/581097478f9de72616d982e302e1c8d0aab6d66cbee040430c610424c0c72a44.mp4';
const SYSTEM_FLOATING_INTRO_VIDEO_URL =
  'https://cdn.scena.ai/project/8606/ac120a105730c378447fd67f5e8b6aeb9557b5e4e8854ac2e21148d5316f780b.mp4';

export const SystemsView: React.FC<SystemsViewProps> = React.memo(({ currentTheme }) => {
  const { showToast } = useToast();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const { isDark: themeIsDark, cardStyle } = useTheme();

  const isDark = themeIsDark;
  const isLight = !isDark;
  const resolvedSystemsTheme = resolveTheme(cardStyle);
  const isDarkWalnut =
    resolvedSystemsTheme.familyId === 'walnut-wood' && resolvedSystemsTheme.isDark;
  const isLeatherTheme =
    resolvedSystemsTheme.familyId === 'cowhide-leather' ||
    resolvedSystemsTheme.familyId === 'walnut-wood';

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewLayoutMode, setViewLayoutMode] = useState<'grid' | 'list'>(() => {
    try {
      return typeof window !== 'undefined' &&
        window.localStorage.getItem('hungthai_systems_view_layout') === 'list'
        ? 'list'
        : 'grid';
    } catch {
      return 'grid';
    }
  });
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState<boolean>(false);
  const [isEcosystemDiagramOpen, setIsEcosystemDiagramOpen] = useState<boolean>(false);
  const systemsBannerVideo = getDefaultBannerVideoConfig('systems');
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const systemsGridRef = useRef<HTMLDivElement | null>(null);

  // Floating Intro Video Circle
  const introStageVideoRef = useRef<HTMLVideoElement>(null);
  const [isCircleVideoPlaying, setIsCircleVideoPlaying] = useState<boolean>(false);
  const [isIntroStageMuted, setIsIntroStageMuted] = useState<boolean>(false);
  const [isVideoAudioNoticeOpen, setIsVideoAudioNoticeOpen] = useState<boolean>(false);
  const [isSystemExpanded, setIsSystemExpanded] = useState<boolean>(false);

  // Refs for layout
  const systemsMainRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  const handleSwitchViewLayout = useCallback(
    (nextMode: 'grid' | 'list') => {
      if (nextMode !== viewLayoutMode) {
        SoundEngine.playTap();
      }
      if (nextMode === viewLayoutMode) return;

      try {
        window.localStorage.setItem('hungthai_systems_view_layout', nextMode);
      } catch {
        // Ignore storage errors
      }

      const gridEl = systemsGridRef.current;
      if (!gridEl) {
        setViewLayoutMode(nextMode);
        return;
      }

      const photos = Array.from(gridEl.querySelectorAll<HTMLElement>('.u308-ph'));
      const firstRects = photos.map((p) => p.getBoundingClientRect());
      setViewLayoutMode(nextMode);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const currentGrid = systemsGridRef.current;
          if (!currentGrid) return;
          const nextPhotos = Array.from(currentGrid.querySelectorAll<HTMLElement>('.u308-ph'));
          nextPhotos.forEach((p, i) => {
            const first = firstRects[i];
            if (!first || first.width === 0 || first.height === 0) return;
            const last = p.getBoundingClientRect();
            if (last.width === 0 || last.height === 0) return;
            const dx = first.left - last.left;
            const dy = first.top - last.top;
            const sx = first.width / last.width;
            const sy = first.height / last.height;
            if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) {
              return;
            }
            p.animate(
              [
                { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
                { transform: 'translate(0, 0) scale(1, 1)' },
              ],
              {
                duration: 560,
                delay: i * 25,
                easing: 'cubic-bezier(.3,1.15,.4,1)',
              }
            );
          });

          if (nextMode === 'list') {
            const texts = Array.from(currentGrid.querySelectorAll<HTMLElement>('.u308-tx'));
            texts.forEach((t, i) => {
              t.animate(
                [
                  { opacity: 0, transform: 'translateX(-8px)' },
                  { opacity: 1, transform: 'translateX(0)' },
                ],
                {
                  duration: 320,
                  delay: 300 + i * 30,
                  easing: 'cubic-bezier(.2,.8,.2,1)',
                  fill: 'both',
                }
              );
            });
          }
        });
      });
    },
    [viewLayoutMode]
  );

  useEffect(() => {
    return () => {
      stopActiveSpeech();
    };
  }, []);

  const getSystemCategory = (id: string): string => {
    if (['sdp', 'csc', 'crm', 'clp', 'pos'].includes(id)) return 'cskh';
    if (['erp', 'hrm', 'bpm', 'okr', 'lms'].includes(id)) return 'enterprise';
    if (['bi', 'ai'].includes(id)) return 'ai_analytics';
    return 'cskh';
  };

  const ecosystemSegments = useMemo(
    () => [
      {
        id: 'all',
        label: isEn ? 'All 12 Systems' : 'Tất cả phân hệ',
        count: 12,
      },
      {
        id: 'cskh',
        label: isEn ? 'Customer Ops (CSKH)' : 'Vận hành CSKH',
        count: 5,
      },
      {
        id: 'enterprise',
        label: isEn ? 'Enterprise Management' : 'Quản trị doanh nghiệp',
        count: 5,
      },
      {
        id: 'ai_analytics',
        label: isEn ? 'AI & Analytics' : 'Phân tích & AI',
        count: 2,
      },
    ],
    [isEn]
  );

  const filteredSystems = useMemo(() => {
    let list = [...SYSTEMS_DATA];
    if (activeCategory === 'all' && !searchQuery.trim()) {
      return list;
    }
    if (activeCategory !== 'all') {
      list = list.filter((item) => getSystemCategory(item.id) === activeCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((item) => {
        const matchVi =
          (item.nameVi || item.name || '').toLowerCase().includes(q) ||
          (item.descVi || item.description || '').toLowerCase().includes(q);
        const matchEn =
          (item.nameEn || item.name || '').toLowerCase().includes(q) ||
          (item.descEn || item.description || '').toLowerCase().includes(q);
        const matchCode =
          (item.abbr || item.code || '').toLowerCase().includes(q) ||
          (item.fullName || item.name || '').toLowerCase().includes(q) ||
          (item.metrics || '').toLowerCase().includes(q);
        return matchVi || matchEn || matchCode;
      });
    }
    return list;
  }, [activeCategory, searchQuery]);

  const getAccentColor = useCallback(
    (id: string) => {
      if (isDarkWalnut) {
        return '#F5C478';
      }
      if (isLeatherTheme) {
        return '#FDE68A';
      }
      const meta = SYSTEM_DESIGN_MAP[id] || SYSTEM_DESIGN_MAP.sdp;
      return isLight ? meta.lightAccent : meta.darkAccent;
    },
    [isLeatherTheme, isDarkWalnut, isLight]
  );

  const selectAndScrollSystem = useCallback((id: string) => {
    SoundEngine.playTap();
    setIsCircleVideoPlaying(false);
    window.setTimeout(() => {
      const targetEl = cardRefs.current[id];
      targetEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 80);
  }, []);

  const isIntroStageMutedRef = useRef<boolean>(false);
  isIntroStageMutedRef.current = isIntroStageMuted;
  const [introStageVideoPlaySrc, setIntroStageVideoPlaySrc] = useState<string>(() =>
    normalizePlayableMp4Src(SYSTEM_FLOATING_INTRO_VIDEO_URL)
  );

  useEffect(() => {
    if (!isCircleVideoPlaying) return;
    const video = introStageVideoRef.current;
    if (!video) return;
    try {
      video.currentTime = 0;
    } catch {
      // Ignore seek error
    }
    setIsIntroStageMuted(false);
    isIntroStageMutedRef.current = false;
    ensureBgVideoPlaying(video, {
      muted: false,
      autoplay: true,
      loop: true,
      onMutedFallback: () => {
        isIntroStageMutedRef.current = true;
        setIsIntroStageMuted(true);
      },
    });

    const unobserve = observeVideoVisibility(
      document.getElementById('systems-intro-video-stage'),
      (visible) => {
        const v = introStageVideoRef.current;
        if (!v) return;
        if (!visible || (typeof document !== 'undefined' && document.hidden)) {
          if (!v.paused) v.pause();
          return;
        }
        if (v.paused) {
          ensureBgVideoPlaying(v, {
            muted: isIntroStageMutedRef.current,
            autoplay: true,
            loop: true,
            onMutedFallback: () => {
              isIntroStageMutedRef.current = true;
              setIsIntroStageMuted(true);
            },
          });
        }
      }
    );

    const resumeIntro = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const v = introStageVideoRef.current;
      if (!v || !v.paused) return;
      ensureBgVideoPlaying(v, {
        muted: isIntroStageMutedRef.current,
        autoplay: true,
        loop: true,
        onMutedFallback: () => {
          isIntroStageMutedRef.current = true;
          setIsIntroStageMuted(true);
        },
      });
    };

    document.addEventListener('visibilitychange', resumeIntro);
    window.addEventListener('focus', resumeIntro);
    window.addEventListener('pageshow', resumeIntro);
    return () => {
      document.removeEventListener('visibilitychange', resumeIntro);
      window.removeEventListener('focus', resumeIntro);
      window.removeEventListener('pageshow', resumeIntro);
      unobserve();
      resetVideoElement(introStageVideoRef.current);
    };
  }, [isCircleVideoPlaying]);

  const handleCloseIntroVideo = useCallback(() => {
    SoundEngine.playTap();
    if (introStageVideoRef.current) {
      introStageVideoRef.current.pause();
      introStageVideoRef.current.currentTime = 0;
    }
    setIsCircleVideoPlaying(false);
    showToast(isEn ? 'Closed intro video' : 'Đã đóng video giới thiệu — Hiển thị lại 12 hệ thống');
  }, [isEn, showToast]);

  const handleConfirmPlayCircleVideo = useCallback(() => {
    setIsVideoAudioNoticeOpen(false);
    stopActiveSpeech();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsCircleVideoPlaying(true);
    showToast(isEn ? 'Playing systems intro video' : 'Đang phát video giới thiệu 12 hệ thống 🔊');
  }, [isEn, showToast]);

  const handleToggleCircleVideo = useCallback(() => {
    SoundEngine.playTap();
    if (isCircleVideoPlaying) {
      handleCloseIntroVideo();
      return;
    }
    setIsVideoAudioNoticeOpen(true);
  }, [isCircleVideoPlaying, handleCloseIntroVideo]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterDropdownRef.current && !filterDropdownRef.current.contains(event.target as Node)) {
        setIsFilterDropdownOpen(false);
      }
    };
    if (isFilterDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isFilterDropdownOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (isFilterDropdownOpen) {
        setIsFilterDropdownOpen(false);
      } else if (isEcosystemDiagramOpen) {
        setIsEcosystemDiagramOpen(false);
      } else if (isCircleVideoPlaying) {
        handleCloseIntroVideo();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [
    isFilterDropdownOpen,
    isEcosystemDiagramOpen,
    isCircleVideoPlaying,
    handleCloseIntroVideo,
  ]);

  const handleOpenExternalUrl = (e: React.MouseEvent, url: string) => {
    e.stopPropagation();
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

  return (
    <div
      id="systems-page-container"
      data-element-name="Trang Hệ Thống Vận Hành"
      data-element-type="container"
      data-element-page="systems"
      data-element-parent="global-content-viewport"
      className={cn(
        "main-card relative w-full max-w-full min-w-0 h-full mx-0 flex-1 flex flex-row items-stretch justify-start p-0 gap-[15px] overflow-x-auto overflow-y-hidden no-scrollbar font-play select-none text-left rounded-[var(--radius-global,var(--radius-main,14px))] text-[var(--text-primary)] box-border",
        !isDark && "systems-bento-light-mode"
      )}
    >
      <div
        id="systems-cards-track"
        data-element-name="Track căn giữa Hệ Thống"
        data-element-type="container"
        data-element-page="systems"
        data-element-parent="systems-page-container"
        className="page-cards-track"
      >
        <div
          id="systems-main-card"
          ref={systemsMainRef}
          data-main-card="true"
          data-shell-surface="main"
          data-floating-surface="main"
          data-card-level="1"
          data-card-type="hero"
          data-card-surface="glass"
          data-card-elevation="floating"
          data-card-interaction="static"
          data-detail-open={isCircleVideoPlaying ? 'true' : 'false'}
          data-detail-overlay="false"
          data-element-name="Thẻ chính Trang Hệ Thống Vận Hành"
          data-element-type="card"
          data-element-page="systems"
          data-element-parent="systems-cards-track"
          className="page-main-card floating-glass-surface floating-surface--main relative flex flex-col justify-start p-[15px] gap-0 rounded-[var(--radius-global,var(--radius-main,14px))] overflow-hidden font-play select-none text-left box-border"
          style={{
            padding: '15px',
            gap: '0px',
            borderRadius: 'var(--radius-global, var(--radius-primary-surface, var(--radius-main, 14px)))',
          }}
        >
          <div
            id="systems-main-scroll-viewport"
            className="main-card-scroll-viewport w-full h-full flex-1 min-h-0 flex flex-col items-center justify-start gap-[15px] overflow-y-auto overflow-x-hidden no-scrollbar box-border transition-all duration-500 opacity-100 scale-100"
          >
          {/* 1. HERO BANNER ĐẦU TRANG HỆ THỐNG — ẨN KHI PHÁT VIDEO HOẶC MỞ CHI TIẾT THẺ */}
          {!isCircleVideoPlaying && !isSystemExpanded && (
          <motion.section
            id="systems-hero-banner"
            data-element-name="Banner card"
            data-element-type="banner-card"
            data-element-page="systems"
            data-section-card="true"
            data-card-level="2"
            data-card-type="hero"
            data-card-surface="glass"
            data-card-elevation="elevated"
            data-card-interaction="static"
            data-has-compact-menu="true"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="banner-card hero-banner group w-full max-w-full min-h-[156px] h-auto lg:h-[200px] lg:min-h-[200px] lg:max-h-[200px] mx-0 rounded-[var(--radius-banner,14px)] overflow-visible relative border text-[var(--text-primary)] shrink-0 flex flex-col justify-between gap-2 p-[15px] z-40 transition-all duration-300 box-border"
            style={{
              width: '100%',
              maxWidth: '100%',
              boxSizing: 'border-box',
            }}
          >
            <div
              className="project-detail-banner-media absolute inset-0 z-0 rounded-[inherit] overflow-hidden pointer-events-none"
            >
              <VideoBanner
                videoId={systemsBannerVideo.videoId}
                title={systemsBannerVideo.title}
                className="rounded-[inherit]"
              />
            </div>
            <div className="project-detail-banner-scrim absolute inset-0 pointer-events-none rounded-[inherit] z-0" />

            {/* Vùng Tiêu Đề Banner */}
            <div className="banner-header-row relative z-10 flex flex-nowrap items-center justify-between gap-2 sm:gap-4 w-full min-w-0">
              <div
                className="card-header-sync flex items-center gap-2 min-w-0 shrink-0"
                style={{ color: 'var(--text-link, var(--color-primary))' }}
              >
                <WebIcon name="cpu" className="banner-header-icon w-[22px] h-[22px] shrink-0" />
                <h1
                  className="typo-h3 card-title-synced font-play not-italic tracking-tight truncate"
                  data-card-title="true"
                  style={{ textTransform: 'none', fontStyle: 'normal', transform: 'none' }}
                >
                  {isEn ? 'Enterprise operating systems' : 'Hệ thống vận hành'}
                </h1>
              </div>
              <p
                className="banner-quote typo-h3 font-handwriting font-quote not-italic font-semibold select-none text-right ml-auto whitespace-normal break-words overflow-hidden line-clamp-2 max-w-[54%] xl:max-w-[58%]"
                style={{
                  color: 'var(--text-secondary)',
                  fontFamily: "var(--font-quote, 'Dancing Script', cursive)",
                  fontWeight: 600,
                  fontStyle: 'normal',
                }}
              >
                &quot;Hệ thống thông minh, vận hành tinh gọn và đồng bộ ♡&quot;
              </p>

              <CompactBannerMenu
                id="systems-compact-menu-btn"
                label={isEn ? 'Controls' : 'Điều khiển'}
                ariaLabel={isEn ? 'System search, filters and view mode' : 'Tìm kiếm, bộ lọc phân hệ và sơ đồ'}
                activeCount={(activeCategory !== 'all' ? 1 : 0) + (searchQuery.trim() ? 1 : 0)}
              >
                {(closeMenu) => (
                  <>
                    <div className="flex flex-col gap-1.5">
                      <span className="typo-label text-[var(--text-muted)] px-1">
                        {isEn ? 'Search' : 'Tìm kiếm'}
                      </span>
                      <div className="relative w-full">
                        <WebIcon
                          name="search"
                          className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        />
                        <input
                          id="systems-compact-search-input"
                          type="text"
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                          }}
                          placeholder={isEn ? 'Search systems...' : 'Tìm hệ thống...'}
                          aria-label={isEn ? 'Search systems' : 'Tìm kiếm hệ thống'}
                          className="banner-search-input h-9 w-full pl-8 pr-7 py-0 rounded-full typo-input font-normal font-play focus:outline-none"
                        />
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            aria-label={isEn ? 'Clear search' : 'Xóa từ khóa tìm kiếm'}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-75 hover:opacity-100 cursor-pointer"
                          >
                            <WebIcon name="cancel" className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>



                    <div className="flex flex-col gap-1">
                      <span className="typo-label text-[var(--text-muted)] px-1">
                        {isEn ? 'System segment' : 'Bộ lọc phân hệ'}
                      </span>
                      {ecosystemSegments.map((seg) => {
                        const isActive = activeCategory === seg.id;
                        return (
                          <button
                            key={seg.id}
                            type="button"
                            data-selected={isActive ? 'true' : undefined}
                            onClick={() => {
                              SoundEngine.playTap();
                              setActiveCategory(seg.id);
                              setIsCircleVideoPlaying(false);
                              closeMenu();
                            }}
                            className={cn(
                              'theme-dropdown-option w-full flex items-center justify-between px-3 py-1.5 rounded-[14px] typo-nav font-play transition-all cursor-pointer text-left',
                              isActive ? 'shadow-xs font-bold' : ''
                            )}
                          >
                            <span>{seg.label}</span>
                            {isActive && <WebIcon name="check" className="w-3.5 h-3.5 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-col gap-1.5 pt-1 border-t border-[var(--border-subcard)]">
                      <button
                        type="button"
                        onClick={() => {
                          SoundEngine.playTechChimeExpand();
                          setIsEcosystemDiagramOpen(true);
                          closeMenu();
                        }}
                        className="banner-primary-cta h-9 w-full inline-flex items-center justify-center gap-1.5 px-3 rounded-full typo-button font-play cursor-pointer"
                      >
                        <WebIcon name="git-merge" className="w-3.5 h-3.5 shrink-0" />
                        <span>{isEn ? 'Architecture' : 'Sơ đồ hệ thống'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          handleToggleCircleVideo();
                          closeMenu();
                        }}
                        className="banner-control-pill h-9 w-full inline-flex items-center justify-center gap-1.5 px-3 rounded-full typo-button font-play cursor-pointer"
                      >
                        <WebIcon name={isCircleVideoPlaying ? 'cancel' : 'play'} className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {isCircleVideoPlaying
                            ? isEn
                              ? 'Close intro video'
                              : 'Đóng video giới thiệu'
                            : isEn
                              ? 'Watch intro video'
                              : 'Video giới thiệu'}
                        </span>
                      </button>

                      <div className="flex flex-col gap-1 pt-1">
                        <span className="typo-label text-[var(--text-muted)] px-1">
                          {isEn ? 'View mode' : 'Chế độ hiển thị'}
                        </span>
                        <div className="u308-vs w-full grid grid-cols-2">
                          <button
                            type="button"
                            className="u308-v w-full"
                            aria-pressed={viewLayoutMode !== 'list'}
                            onClick={() => {
                              handleSwitchViewLayout('grid');
                              closeMenu();
                            }}
                          >
                            <WebIcon name="layout-grid" className="w-3.5 h-3.5 shrink-0" />
                            <span>{isEn ? 'Grid' : 'Dạng lưới'}</span>
                          </button>
                          <button
                            type="button"
                            className="u308-v w-full"
                            aria-pressed={viewLayoutMode === 'list'}
                            onClick={() => {
                              handleSwitchViewLayout('list');
                              closeMenu();
                            }}
                          >
                            <WebIcon name="list" className="w-3.5 h-3.5 shrink-0" />
                            <span>{isEn ? 'List' : 'Danh sách'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </CompactBannerMenu>
            </div>

            {/* Bộ điều khiển dưới banner */}
            <div
              id="systems-hero-banner-controls"
              className="banner-desktop-controls relative z-30 flex flex-nowrap items-center justify-between gap-2 mt-auto w-full min-w-0"
              ref={filterDropdownRef}
            >
              <div className="systems-banner-left-group flex flex-nowrap items-center gap-1.5 xl:gap-2 min-w-0 shrink">
                {/* Bộ lọc phân hệ */}
                <div className="relative inline-block text-left shrink-0">
                  <button
                    id="systems-filter-toggle-btn"
                    type="button"
                    onClick={() => {
                      SoundEngine.playTap();
                      setIsFilterDropdownOpen((prev) => !prev);
                    }}
                    className="banner-control-pill h-9 inline-flex items-center gap-1.5 xl:gap-2 px-2.5 xl:px-3.5 py-0 rounded-full transition-colors cursor-pointer typo-button font-bold font-play group whitespace-nowrap shrink-0"
                    title={isEn ? 'System Filter' : 'Bộ lọc phân hệ'}
                    aria-label={isEn ? 'System Filter' : 'Bộ lọc phân hệ'}
                    aria-expanded={isFilterDropdownOpen}
                    aria-haspopup="listbox"
                  >
                    <WebIcon name="sliders" className="w-4 h-4 text-[var(--color-primary)] shrink-0" />
                    <span>{isEn ? 'System Filter' : 'Bộ lọc phân hệ'}</span>
                    {activeCategory !== 'all' && (
                      <span className="banner-count-pill px-1.5 py-0.5 rounded-full typo-badge font-mono max-w-[92px] xl:max-w-[124px] truncate">
                        {ecosystemSegments.find((s) => s.id === activeCategory)?.label}
                      </span>
                    )}
                    <WebIcon
                      name="chevron-down"
                      className={cn(
                        'w-3.5 h-3.5 transition-transform duration-200 shrink-0',
                        isFilterDropdownOpen && 'rotate-180'
                      )}
                    />
                  </button>

                  <AnimatePresence>
                    {isFilterDropdownOpen && (
                      <SpringDropdownMenu
                        id="systems-filter-listbox"
                        data-element-type="card"
                        placement="down"
                        origin="0% 0%"
                        role="listbox"
                        className="banner-dropdown-menu bento-card glass-card absolute left-0 top-[calc(100%+8px)] w-max min-w-[14.5rem] max-w-full rounded-[14px] py-2 px-2 z-50 flex flex-col gap-1"
                      >
                        {ecosystemSegments.map((seg) => {
                          const isActive = activeCategory === seg.id;
                          return (
                            <button
                              key={seg.id}
                              type="button"
                              role="option"
                              aria-selected={isActive}
                              data-selected={isActive ? 'true' : undefined}
                                onClick={() => {
                                  SoundEngine.playTap();
                                  setActiveCategory(seg.id);
                                  setIsCircleVideoPlaying(false);
                                  setIsFilterDropdownOpen(false);
                                }}
                                className={cn(
                                  'theme-dropdown-option w-full flex items-center justify-between px-3 py-2 rounded-[14px] typo-nav font-play transition-all cursor-pointer text-left',
                                  isActive ? 'shadow-xs font-bold' : ''
                                )}
                              >
                                <span>{seg.label}</span>
                                {isActive && <SpringTick active={isActive} />}
                              </button>
                            );
                          })}
                        </SpringDropdownMenu>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Sơ đồ hệ thống */}
                  <button
                    id="systems-architecture-btn"
                    type="button"
                    onClick={() => {
                      SoundEngine.playTechChimeExpand();
                      setIsEcosystemDiagramOpen(true);
                    }}
                    className="banner-primary-cta h-9 inline-flex items-center gap-1.5 px-2.5 xl:px-3.5 py-0 rounded-full transition-all cursor-pointer typo-button font-play whitespace-nowrap shrink-0"
                    title={isEn ? 'System Architecture Diagram' : 'Mở Sơ đồ liên kết hệ thống'}
                  >
                    <WebIcon name="git-merge" className="w-3.5 h-3.5 text-current shrink-0" />
                    <span>{isEn ? 'Architecture' : 'Sơ đồ hệ thống'}</span>
                  </button>


                </div>

                {/* Tìm kiếm + Badge số lượng + Video tròn giới thiệu */}
                <div className="flex items-center gap-1.5 xl:gap-2 ml-auto shrink min-w-0">
                  <div id="systems-search-wrap" className="relative w-32 lg:w-36 xl:w-44 2xl:w-48 min-w-[116px] shrink">
                    <WebIcon
                      name="search"
                      className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    />
                    <input
                      id="systems-search-input"
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                      }}
                    placeholder={isEn ? 'Search systems...' : 'Tìm hệ thống...'}
                    aria-label={isEn ? 'Search systems' : 'Tìm kiếm hệ thống'}
                    className="banner-search-input h-9 w-full pl-8 pr-7 py-0 rounded-full typo-input font-normal font-play focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label={isEn ? 'Clear search' : 'Xóa từ khóa tìm kiếm'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-75 hover:opacity-100 cursor-pointer"
                    >
                      <WebIcon name="cancel" className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Lucian UX/UI #308 Grid / List switcher */}
                <div
                  className="u308-vs shrink-0 relative"
                  role="group"
                  aria-label={isEn ? 'Switch Grid or List view' : 'Chuyển đổi chế độ hiển thị Lưới hoặc Danh sách'}
                >
                  <button
                    id="systems-view-grid-btn"
                    type="button"
                    className="u308-v"
                    data-v="grid"
                    aria-pressed={viewLayoutMode !== 'list'}
                    aria-label={isEn ? 'Grid view' : 'Chế độ dạng lưới (Grid view)'}
                    title={isEn ? 'Grid view' : 'Hiển thị dạng lưới (Grid)'}
                    onClick={() => handleSwitchViewLayout('grid')}
                  >
                    <WebIcon name="layout-grid" className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden sm:inline">{isEn ? 'Grid' : 'Dạng lưới'}</span>
                  </button>
                  <button
                    id="systems-view-list-btn"
                    type="button"
                    className="u308-v"
                    data-v="list"
                    aria-pressed={viewLayoutMode === 'list'}
                    aria-label={isEn ? 'List view' : 'Chế độ dạng danh sách (List view)'}
                    title={isEn ? 'List view' : 'Hiển thị dạng danh sách'}
                    onClick={() => handleSwitchViewLayout('list')}
                  >
                    <WebIcon name="list" className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden sm:inline">{isEn ? 'List' : 'Danh sách'}</span>
                  </button>
                </div>

                <div
                  id="systems-intro-video-circle-btn"
                  role="button"
                  tabIndex={0}
                  onClick={handleToggleCircleVideo}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleToggleCircleVideo();
                    }
                  }}
                  aria-label={
                    isCircleVideoPlaying
                      ? isEn
                        ? 'Close intro video'
                        : 'Đóng video giới thiệu hệ thống'
                      : isEn
                        ? 'Watch intro video'
                        : 'Xem video giới thiệu hệ thống'
                  }
                  title={
                    isCircleVideoPlaying
                      ? isEn
                        ? 'Close intro video'
                        : 'Đóng video giới thiệu hệ thống'
                      : isEn
                        ? 'Watch intro video'
                        : 'Xem video giới thiệu hệ thống'
                  }
                  className={cn(
                    'video-play-btn video-play-btn--systems relative shrink-0 w-10 h-10 xl:w-12 xl:h-12 rounded-full aspect-square p-0.5 flex items-center justify-center cursor-pointer transition-all duration-300 group',
                    isCircleVideoPlaying ? 'is-playing ring-4 ring-[var(--color-primary)]/45' : ''
                  )}
                >
                  <div
                    className="relative w-full h-full rounded-full overflow-hidden border"
                    style={{
                      background: 'var(--bg-card)',
                      borderColor: 'var(--border-card)',
                    }}
                  >
                    <DualLayerVideoPlayer
                      video1Id=""
                      video2Id=""
                      video1Src={SYSTEM_FLOATING_IDLE_VIDEO_URL}
                      video2Src={SYSTEM_FLOATING_INTRO_VIDEO_URL}
                      autoPlayVideo1={true}
                      muteVideo1={true}
                      loopVideo1={true}
                      className="absolute inset-0 z-0 pointer-events-none"
                    />
                    <div
                      className={cn(
                        'absolute inset-0 rounded-full flex items-center justify-center transition-all duration-300',
                        isCircleVideoPlaying
                          ? 'bg-slate-950/45 group-hover:bg-slate-950/60'
                          : 'bg-slate-950/20 group-hover:bg-slate-950/40'
                      )}
                    >
                      <span
                        style={
                          isCircleVideoPlaying
                            ? { background: '#E11D48', borderColor: 'rgba(255,255,255,0.75)' }
                            : {
                                background: 'var(--bg-button-primary)',
                                color: 'var(--text-button-primary, #FFFFFF)',
                                borderColor: 'rgba(255,255,255,0.72)',
                              }
                        }
                        className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center border shadow-md backdrop-blur-sm transition-colors duration-300 ${
                          isCircleVideoPlaying ? 'text-white' : ''
                        }`}
                      >
                        <WebIcon
                          name={isCircleVideoPlaying ? 'cancel' : 'play'}
                          className={cn(
                            'w-3.5 h-3.5',
                            !isCircleVideoPlaying && 'ml-0.5'
                          )}
                        />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>
          )}

          {/* 2. VÙNG HIỂN THỊ CHÍNH (VIDEO GIỚI THIỆU / BẢNG MA TRẬN / 12 THẺ + FLIP MORPH EXPANSION) */}
          {isCircleVideoPlaying ? (
            <motion.div
              id="systems-intro-video-stage-wrap"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              className="flex-1 w-full h-full min-h-0 flex items-stretch justify-center p-0"
            >
              <div
                id="systems-intro-video-stage"
                data-element-type="card"
                data-section-card="true"
                className="bento-card glass-card w-full h-full flex flex-col rounded-[var(--radius-main,14px)] overflow-hidden border-0 shadow-2xl bg-black relative"
                style={{ borderRadius: 'var(--radius-main, 14px)' }}
              >
                <div className="relative w-full h-full flex-1 bg-black rounded-[inherit] overflow-hidden">
                  <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        const v = introStageVideoRef.current;
                        if (!v) return;
                        const nextMuted = !v.muted;
                        v.muted = nextMuted;
                        setIsIntroStageMuted(nextMuted);
                        showToast(
                          nextMuted ? 'Đã tắt âm thanh video' : 'Đã bật âm thanh video 🔊'
                        );
                      }}
                      title={isIntroStageMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                      className="w-8 h-8 rounded-full bg-black/55 hover:bg-black/75 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition cursor-pointer shadow-md"
                    >
                      <WebIcon
                        name={isIntroStageMuted ? 'volume-x' : 'volume-2'}
                        className="w-4 h-4 text-cyan-300"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={handleCloseIntroVideo}
                      title="Đóng video và hiện lại 12 thẻ hệ thống"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-600/90 hover:bg-rose-500 backdrop-blur-md border border-white/20 text-white typo-button font-play transition cursor-pointer shadow-md"
                    >
                      <WebIcon name="cancel" className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Close Video' : 'Đóng video'}</span>
                    </button>
                  </div>

                  <video
                    ref={(el) => {
                      introStageVideoRef.current = el;
                      if (el) {
                        enforceBgVideoAttributes(el, {
                          muted: isIntroStageMutedRef.current,
                          autoplay: true,
                          loop: true,
                        });
                      }
                    }}
                    src={introStageVideoPlaySrc}
                    controls={false}
                    disablePictureInPicture
                    controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
                    autoPlay
                    loop
                    playsInline
                    preload="auto"
                    muted={isIntroStageMuted}
                    aria-hidden="true"
                    tabIndex={-1}
                    onLoadedMetadata={(e) =>
                      ensureBgVideoPlaying(e.currentTarget, {
                        muted: isIntroStageMutedRef.current,
                        autoplay: true,
                        loop: true,
                        onMutedFallback: () => {
                          isIntroStageMutedRef.current = true;
                          setIsIntroStageMuted(true);
                        },
                      })
                    }
                    onLoadedData={(e) =>
                      ensureBgVideoPlaying(e.currentTarget, {
                        muted: isIntroStageMutedRef.current,
                        autoplay: true,
                        loop: true,
                        onMutedFallback: () => {
                          isIntroStageMutedRef.current = true;
                          setIsIntroStageMuted(true);
                        },
                      })
                    }
                    onCanPlay={(e) =>
                      ensureBgVideoPlaying(e.currentTarget, {
                        muted: isIntroStageMutedRef.current,
                        autoplay: true,
                        loop: true,
                        onMutedFallback: () => {
                          isIntroStageMutedRef.current = true;
                          setIsIntroStageMuted(true);
                        },
                      })
                    }
                    onPlaying={(e) =>
                      enforceBgVideoAttributes(e.currentTarget, {
                        muted: isIntroStageMutedRef.current,
                        autoplay: true,
                        loop: true,
                      })
                    }
                    onPause={(e) => {
                      if (typeof document !== 'undefined' && document.hidden) return;
                      if (e.currentTarget.seeking) return;
                      ensureBgVideoPlaying(e.currentTarget, {
                        muted: isIntroStageMutedRef.current,
                        autoplay: true,
                        loop: true,
                        onMutedFallback: () => {
                          isIntroStageMutedRef.current = true;
                          setIsIntroStageMuted(true);
                        },
                      });
                    }}
                    onEnded={(e) =>
                      restartBgVideoLoop(e.currentTarget, {
                        muted: isIntroStageMutedRef.current,
                        autoplay: true,
                        loop: true,
                        onMutedFallback: () => {
                          isIntroStageMutedRef.current = true;
                          setIsIntroStageMuted(true);
                        },
                      })
                    }
                    onError={(e) => {
                      tryRecoverMp4VideoError(e.currentTarget, SYSTEM_FLOATING_INTRO_VIDEO_URL, {
                        muted: isIntroStageMutedRef.current,
                        autoplay: true,
                        loop: true,
                        onFallbackSrc: (nextSrc) => setIntroStageVideoPlaySrc(nextSrc),
                        onMutedFallback: () => {
                          isIntroStageMutedRef.current = true;
                          setIsIntroStageMuted(true);
                        },
                      });
                    }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: '50% 18%',
                      transform: 'translateZ(0)',
                      backfaceVisibility: 'hidden',
                      filter: 'contrast(1.08) saturate(1.1) brightness(1.04)',
                    }}
                    className="absolute inset-0 w-full h-full object-cover bg-black rounded-[inherit] banner-video-sharp"
                  />
                </div>
              </div>
            </motion.div>
          ) : filteredSystems.length === 0 ? (
            <div className="theme-muted-surface text-center py-14 px-4 rounded-[14px] backdrop-blur-md flex flex-col items-center justify-center flex-1 shadow-xs">
              <div
                className="w-12 h-12 rounded-[14px] bg-indigo-500/15 flex items-center justify-center mb-2"
                style={{ color: 'var(--color-primary)' }}
              >
                <WebIcon name="search" className="w-6 h-6" />
              </div>
              <p
                className="typo-h3 font-play"
                style={{ color: 'var(--text-heading, var(--text-primary))' }}
              >
                {isEn ? 'No matching systems found' : 'Không tìm thấy hệ thống phù hợp'}
              </p>
              <p className="typo-body-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                {isEn
                  ? 'Try searching CRM, ERP, LMS, AI, or SLA...'
                  : 'Hãy thử nhập từ khóa khác như "CRM", "ERP", "LMS" hoặc "CSKH"...'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
                style={{ background: 'var(--bg-button-primary)', color: 'var(--text-button-primary, #FFFFFF)' }}
                className="mt-4 px-5 py-2 rounded-full typo-button hover:opacity-90 transition cursor-pointer shadow-sm"
              >
                {isEn ? 'Show All 12 Systems' : 'Xem lại tất cả 12 hệ thống'}
              </button>
            </div>
          ) : (
            /* CHẾ ĐỘ XEM THẺ CARD ĐỒNG BỘ DỰ ÁN (#308 & #050) */
            <SystemDrMarioPillView
              systems={filteredSystems}
              isEn={isEn}
              isDark={isDark}
              viewLayoutMode={viewLayoutMode}
              gridRef={systemsGridRef}
              onOpenExternalUrl={handleOpenExternalUrl}
              cardRef={(id, el) => {
                cardRefs.current[id] = el;
              }}
              onExpandedChange={setIsSystemExpanded}
            />
          )}
          </div>
        </div>
      </div>

      {/* SƠ ĐỒ LIÊN KẾT HỆ THỐNG MODAL */}
      {isEcosystemDiagramOpen && (
        <Suspense fallback={null}>
          <EcosystemDiagramModal
            isOpen={isEcosystemDiagramOpen}
            onClose={() => setIsEcosystemDiagramOpen(false)}
            onShowNotification={showToast}
          />
        </Suspense>
      )}
      <AudioHeadphoneNoticeModal
        isOpen={isVideoAudioNoticeOpen}
        context="video"
        onConfirmWithAudio={handleConfirmPlayCircleVideo}
        onCancel={() => setIsVideoAudioNoticeOpen(false)}
      />
    </div>
  );
});

export default SystemsView;
