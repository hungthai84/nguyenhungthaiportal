import React, { Suspense, useState, useEffect, useLayoutEffect, useCallback, useMemo, useRef } from 'react';
import { motion, MotionConfig, AnimatePresence } from 'motion/react';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { MobileTopBarAndFloatingNav } from './components/layout/MobileTopBarAndFloatingNav';
import { HomeView } from './components/views/HomeView';
import { GlobalLoadingOverlay } from './components/common/GlobalLoadingOverlay';
import { PageIntroReveal } from './components/common/PageIntroReveal';
import { MaterialBackgroundTransition } from './components/layout/MaterialBackgroundTransition';
import { useLanguage } from './context/LanguageContext';

import { MapLocation } from './data/aboutData';
import { ExperienceMilestone } from './data/experience';
import { TABS_DATA, MENU_ICON_PAGE_ORDER } from './data/tabs';
import { useTheme } from './hooks/useTheme';
import { useGlobalHorizontalScroll } from './hooks/useGlobalHorizontalScroll';
import { useDesktopMomentumScroll } from './hooks/useDesktopMomentumScroll';
import { parseCssStringToStyle, getCleanImageUrl } from './data/wallpapers';
import {
  applyTypographyScaleToDocument,
  evaluateOverallLayoutTypography,
} from './config/typographyScale';
import { SoundEngine } from './components/ui/SoundEngine';
import { isAnimatedSceneWallpaper } from './components/backgrounds/animatedSceneUtils';
import {
  enforceBgVideoAttributes,
  ensureBgVideoPlaying,
  normalizePlayableMp4Src,
  restartBgVideoLoop,
  tryRecoverMp4VideoError,
} from './utils/videoPlayback';
import { lazyWithRetry } from './utils/lazyWithRetry';
import { startBannerQuoteAutoContrastObserver } from './utils/bannerQuoteAutoContrast';

const AnimatedSceneWallpaper = lazyWithRetry(() =>
  import('./components/backgrounds/AnimatedSceneWallpaper').then((m) => ({
    default: m.AnimatedSceneWallpaper,
  }))
);

const MapModal = lazyWithRetry(() =>
  import('./components/common/MapModal').then((m) => ({ default: m.MapModal }))
);
const BentoFocusModal = lazyWithRetry(() =>
  import('./components/common/BentoFocusModal').then((m) => ({ default: m.BentoFocusModal }))
);
const MilestoneModal = lazyWithRetry(() =>
  import('./components/common/MilestoneModal').then((m) => ({ default: m.MilestoneModal }))
);
const XRayInspector = lazyWithRetry(() =>
  import('./components/common/XRayInspector').then((m) => ({ default: m.XRayInspector }))
);

const LetterView = lazyWithRetry(() =>
  import('./components/views/LetterView').then((m) => ({ default: m.LetterView }))
);
const AboutView = lazyWithRetry(() =>
  import('./components/views/AboutView').then((m) => ({ default: m.AboutView }))
);
const EducationView = lazyWithRetry(() =>
  import('./components/views/EducationView').then((m) => ({ default: m.EducationView }))
);
const ServicesView = lazyWithRetry(() =>
  import('./components/views/ServicesView').then((m) => ({ default: m.ServicesView }))
);
const ExperienceView = lazyWithRetry(() =>
  import('./components/views/ExperienceView').then((m) => ({ default: m.ExperienceView }))
);
const SkillsView = lazyWithRetry(() =>
  import('./components/views/SkillsView').then((m) => ({ default: m.SkillsView }))
);
const ProjectsView = lazyWithRetry(() =>
  import('./components/views/ProjectsView').then((m) => ({ default: m.ProjectsView }))
);
const SystemsView = lazyWithRetry(() =>
  import('./components/views/SystemsView').then((m) => ({ default: m.SystemsView }))
);
const InterviewView = lazyWithRetry(() =>
  import('./components/views/InterviewView').then((m) => ({ default: m.InterviewView }))
);
const HoroscopeView = lazyWithRetry(() =>
  import('./components/views/HoroscopeView').then((m) => ({ default: m.HoroscopeView }))
);
const MemoriesView = lazyWithRetry(() =>
  import('./components/views/MemoriesView').then((m) => ({ default: m.MemoriesView }))
);
const AiAssistantView = lazyWithRetry(() =>
  import('./components/views/AiAssistantView').then((m) => ({ default: m.AiAssistantView }))
);
const WallpaperView = lazyWithRetry(() =>
  import('./components/views/WallpaperView').then((m) => ({ default: m.WallpaperView }))
);
const ContactView = lazyWithRetry(() =>
  import('./components/views/ContactView').then((m) => ({ default: m.ContactView }))
);
const PdfView = lazyWithRetry(() =>
  import('./components/views/PdfView').then((m) => ({ default: m.PdfView }))
);

// Thứ tự trang theo đúng Menu Icon trên Header (0..11 -> Liên hệ 12; Tải PDF 16 nằm ở nhóm nút Footer)
const MENU_ICON_ORDER = MENU_ICON_PAGE_ORDER;
const PAGE_SLIDE_COUNTS: Record<number, number> = {
  0: 1,
  1: 1,
  2: 2,
  5: 1,
  10: 1,
};
const MAIN_CARD_DEFAULT_PAGES = new Set([2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14]);

const WEBSITE_ROOT_STYLE: React.CSSProperties = {
  padding: '0px',
  gap: '0px',
  width: '100%',
  height: '100dvh',
  minHeight: '100dvh',
  maxHeight: '100dvh',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  position: 'relative',
  boxSizing: 'border-box',
};

const WALLPAPER_CONTENT_STYLE: React.CSSProperties = {
  opacity: 1,
  filter: 'none',
  WebkitFilter: 'none',
  backdropFilter: 'none',
  transform: 'scale(1)',
};

const WALLPAPER_DIM_STYLE: React.CSSProperties = {
  backgroundColor: 'transparent',
  filter: 'none',
  WebkitFilter: 'none',
  backdropFilter: 'none',
};

const WALLPAPER_IMG_STYLE: React.CSSProperties = {
  filter: 'none',
  WebkitFilter: 'none',
  backdropFilter: 'none',
};

const WALLPAPER_VIDEO_STYLE: React.CSSProperties = {
  transform: 'translateZ(0)',
  backfaceVisibility: 'hidden',
};

const EMPTY_STYLE: React.CSSProperties = {};

const HEADER_PIN_BAR_STYLE: React.CSSProperties = {
  background: 'linear-gradient(90deg, #F59E0B 0%, #EC4899 35%, #6366F1 70%, #06B6D4 100%)',
  boxShadow: '0 0 8px rgba(236, 72, 153, 0.45)',
};

const FOOTER_PIN_BAR_STYLE: React.CSSProperties = {
  background: 'linear-gradient(90deg, #06B6D4 0%, #6366F1 35%, #EC4899 70%, #F59E0B 100%)',
  boxShadow: '0 0 8px rgba(99, 102, 241, 0.45)',
};

const MOTION_PAGE_INITIAL = { opacity: 0, scale: 0.97, y: 8 };
const MOTION_PAGE_ANIMATE = { opacity: 1, scale: 1, y: 0 };
const MOTION_PAGE_EXIT = { opacity: 0, scale: 0.97, y: -4 };
const MOTION_PAGE_TRANSITION = {
  opacity: { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const },
  scale: { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const },
  y: { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const },
};

export default function App() {
  const { language } = useLanguage();
  const [currentTabIndex, setCurrentTabIndex] = useState<number>(0);

  const [mapLocation, setMapLocation] = useState<MapLocation | null>(null);
  const [bentoFocusKey, setBentoFocusKey] = useState<string | null>(null);
  const [selectedMilestone, setSelectedMilestone] = useState<ExperienceMilestone | null>(null);
  const [experienceActiveKey, setExperienceActiveKey] = useState<string>('2013');
  const [experienceShowJobCard, setExperienceShowJobCard] = useState<boolean>(false);
  const [projectNavigationRequest, setProjectNavigationRequest] = useState<{
    projectId: string | null;
    returnTabIndex: number | null;
    nonce: number;
  } | null>(null);

  const [pageSlides, setPageSlides] = useState<Record<number, number>>({
    0: 0,
    5: 0,
  });
  const [pendingSlideTarget, setPendingSlideTarget] = useState<{
    tabIndex: number;
    slide: number;
  } | null>(null);

  const { isDark, cardStyle, activeWallpaper, setWallpaper, activeMaterial } = useTheme();
  const currentTabIndexRef = useRef(currentTabIndex);
  currentTabIndexRef.current = currentTabIndex;
  const pageSlidesRef = useRef(pageSlides);
  pageSlidesRef.current = pageSlides;
  const mainViewportRef = useRef<HTMLElement | null>(null);
  const [loadedWallpaperUrl, setLoadedWallpaperUrl] = useState<string>('');
  const wallpaperImgRef = useRef<HTMLImageElement | null>(null);
  const wallpaperVideoRef = useRef<HTMLVideoElement | null>(null);
  const [wallpaperVideoError, setWallpaperVideoError] = useState<boolean>(false);

  const resetPageToMainCard = useCallback((tabIndex: number) => {
    if (!MAIN_CARD_DEFAULT_PAGES.has(tabIndex)) return;
    setPageSlides((prev) => (prev[tabIndex] === 0 ? prev : { ...prev, [tabIndex]: 0 }));
    setPendingSlideTarget({ tabIndex, slide: 0 });
    if (tabIndex === 5) {
      setExperienceActiveKey('2013');
      setExperienceShowJobCard(false);
    }
  }, []);
  const activeImageUrl =
    activeWallpaper?.type === 'image' && activeWallpaper?.id !== 'none'
      ? getCleanImageUrl(activeWallpaper.value || activeWallpaper.bg || '')
      : '';
  const activeWallpaperVideoSrc =
    activeWallpaper?.type === 'video'
      ? normalizePlayableMp4Src(activeWallpaper.value || activeWallpaper.bg || '')
      : '';
  const [wallpaperVideoPlaySrc, setWallpaperVideoPlaySrc] = useState<string>(activeWallpaperVideoSrc);
  const isYoutubeWallpaperVideo =
    activeWallpaperVideoSrc.includes('youtube.com') || activeWallpaperVideoSrc.includes('youtu.be');

  useEffect(() => {
    if (!activeImageUrl) {
      setLoadedWallpaperUrl('');
      return;
    }
    if (wallpaperImgRef.current?.complete && wallpaperImgRef.current.naturalWidth > 0) {
      setLoadedWallpaperUrl(activeImageUrl);
    }
  }, [activeImageUrl]);

  useEffect(() => {
    setWallpaperVideoError(false);
    setWallpaperVideoPlaySrc(activeWallpaperVideoSrc);
  }, [activeWallpaper?.id, activeWallpaperVideoSrc]);

  const attachWallpaperVideoRef = useCallback((el: HTMLVideoElement | null) => {
    wallpaperVideoRef.current = el;
    if (!el) return;
    enforceBgVideoAttributes(el, { muted: true, autoplay: true, loop: true });
    if (el.readyState >= 2) {
      ensureBgVideoPlaying(el, { muted: true, autoplay: true, loop: true });
    }
  }, []);

  useEffect(() => {
    if (activeWallpaper?.type !== 'video' || isYoutubeWallpaperVideo || wallpaperVideoError) return;

    const resumeWallpaperVideo = () => {
      const video = wallpaperVideoRef.current;
      if (!video) return;
      if (typeof document !== 'undefined' && document.hidden) {
        if (!video.paused) video.pause();
        return;
      }
      ensureBgVideoPlaying(video, { muted: true, autoplay: true, loop: true });
    };

    resumeWallpaperVideo();
    document.addEventListener('visibilitychange', resumeWallpaperVideo);
    window.addEventListener('focus', resumeWallpaperVideo);
    window.addEventListener('pageshow', resumeWallpaperVideo);
    window.addEventListener('pointerdown', resumeWallpaperVideo, { passive: true });
    window.addEventListener('touchstart', resumeWallpaperVideo, { passive: true });

    return () => {
      document.removeEventListener('visibilitychange', resumeWallpaperVideo);
      window.removeEventListener('focus', resumeWallpaperVideo);
      window.removeEventListener('pageshow', resumeWallpaperVideo);
      window.removeEventListener('pointerdown', resumeWallpaperVideo);
      window.removeEventListener('touchstart', resumeWallpaperVideo);
    };
  }, [activeWallpaper?.type, activeWallpaperVideoSrc, isYoutubeWallpaperVideo, wallpaperVideoError]);

  useGlobalHorizontalScroll();
  useDesktopMomentumScroll();

  // Tự động đánh giá độ sáng/màu môi trường xung quanh cho toàn bộ câu nói hay (.banner-quote)
  useEffect(() => {
    return startBannerQuoteAutoContrastObserver();
  }, []);

  // Phát âm thanh click nhẹ khi bấm trên toàn ứng dụng (không tạo hiệu ứng lún nút)
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactiveEl = target.closest(
        'button, a, [role="button"], [role="tab"], [role="option"], article, [data-element-type="card"], .cursor-pointer, input[type="button"], input[type="submit"], summary'
      );
      if (interactiveEl) {
        SoundEngine.playTap();
      }
    };

    document.addEventListener('click', handleGlobalClick, true);
    return () => {
      document.removeEventListener('click', handleGlobalClick, true);
    };
  }, []);

  const handleSelectTabWithSound = useCallback((nextIndex: number) => {
    setProjectNavigationRequest(null);
    resetPageToMainCard(nextIndex);
    setCurrentTabIndex((prev) => {
      if (prev !== nextIndex) {
        SoundEngine.playPageFlip();
      } else {
        SoundEngine.playTap();
      }
      return nextIndex;
    });
  }, [resetPageToMainCard]);

  const handleOpenProjectFromJob = useCallback((projectId?: string) => {
    setExperienceShowJobCard(true);
    setProjectNavigationRequest({
      projectId: projectId || null,
      returnTabIndex: 5,
      nonce: Date.now(),
    });
    setCurrentTabIndex((prev) => {
      if (prev !== 7) {
        SoundEngine.playPageFlip();
      } else {
        SoundEngine.playTap();
      }
      return 7;
    });
  }, []);

  const handleReturnFromProjectDetail = useCallback(() => {
    const targetTab = projectNavigationRequest?.returnTabIndex ?? 5;
    setProjectNavigationRequest(null);
    resetPageToMainCard(targetTab);
    SoundEngine.playPageFlip();
    setCurrentTabIndex(targetTab);
  }, [projectNavigationRequest, resetPageToMainCard]);

  // Lắng nghe sự kiện thay đổi slide từ các trang con (Thư Ngỏ, Giới thiệu, Kinh nghiệm, Tử vi)
  useEffect(() => {
    const handleSlideChanged = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail && typeof detail.tabIndex === 'number' && typeof detail.slide === 'number') {
        setPageSlides((prev) => {
          if (prev[detail.tabIndex] === detail.slide) return prev;
          SoundEngine.playPageFlip();
          return { ...prev, [detail.tabIndex]: detail.slide };
        });
      }
    };
    const handleNavigateTab = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (typeof detail === 'number') {
        handleSelectTabWithSound(detail);
      }
    };
    window.addEventListener('app:slide-changed', handleSlideChanged);
    window.addEventListener('app:navigate-tab', handleNavigateTab);
    return () => {
      window.removeEventListener('app:slide-changed', handleSlideChanged);
      window.removeEventListener('app:navigate-tab', handleNavigateTab);
    };
  }, [handleSelectTabWithSound]);

  // Khi chuyển sang trang mới cần nhảy tới slide đầu hoặc slide cuối của trang đó
  useEffect(() => {
    if (pendingSlideTarget && pendingSlideTarget.tabIndex === currentTabIndex) {
      const target = pendingSlideTarget;
      setPendingSlideTarget(null);
      setPageSlides((prev) => ({ ...prev, [target.tabIndex]: target.slide }));
      const timer = setTimeout(() => {
        window.dispatchEvent(
          new CustomEvent('app:set-slide', {
            detail: { tabIndex: target.tabIndex, slide: target.slide },
          })
        );
      }, 30);
      return () => clearTimeout(timer);
    }
  }, [currentTabIndex, pendingSlideTarget]);

  // Sync document title
  useEffect(() => {
    document.title = 'Nguyễn Hùng Thái';
  }, []);

  const showNotification = useCallback((_msg: string) => {}, []);

  // Trạng thái Ghim / Tự động thu gọn thanh Header và Footer
  const [isBarsPinned, setIsBarsPinned] = useState<boolean>(false);
  const [isHeaderHovered, setIsHeaderHovered] = useState<boolean>(false);
  const [isFooterHovered, setIsFooterHovered] = useState<boolean>(false);

  const handleHeaderMouseEnter = useCallback(() => setIsHeaderHovered(true), []);
  const handleHeaderMouseLeave = useCallback(() => setIsHeaderHovered(false), []);
  const handleFooterMouseEnter = useCallback(() => setIsFooterHovered(true), []);
  const handleFooterMouseLeave = useCallback(() => setIsFooterHovered(false), []);

  const handleTogglePinBars = useCallback(() => {
    setIsBarsPinned((prev) => {
      const next = !prev;
      showNotification(
        next
          ? 'Đã bật chế độ thu gọn Header & Footer — Rê chuột lên mép trên/dưới để mở thanh điều hướng'
          : 'Đã tắt chế độ thu gọn — Hiển thị đầy đủ thanh Header & Footer'
      );
      return next;
    });
  }, [showNotification]);

  // Âm thanh toàn cục khi click chuột và khi chọn phần tử tương tác
  useEffect(() => {
    const handleGlobalMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactiveEl = target.closest(
        'button, a, [role="button"], [role="tab"], [role="menuitem"], [role="option"], input[type="checkbox"], input[type="radio"], select, summary, [data-selectable="true"]'
      ) as HTMLElement | null;

      if (interactiveEl) {
        const isSelectionControl =
          interactiveEl.matches(
            '[role="tab"], [role="option"], [role="menuitem"], input[type="checkbox"], input[type="radio"], select, [data-selectable="true"], .nav-pill'
          );
        if (isSelectionControl) {
          SoundEngine.playSelect();
        } else {
          SoundEngine.playClick();
        }
      } else {
        SoundEngine.playClick();
      }
    };

    const handleGlobalChange = () => {
      SoundEngine.playSelect();
    };

    document.addEventListener('mousedown', handleGlobalMouseDown, true);
    document.addEventListener('change', handleGlobalChange, true);
    return () => {
      document.removeEventListener('mousedown', handleGlobalMouseDown, true);
      document.removeEventListener('change', handleGlobalChange, true);
    };
  }, []);

  // Kết nối hệ thống Typography tập trung & đánh giá bố cục tổng thể (src/config/typographyScale.ts)
  useEffect(() => {
    applyTypographyScaleToDocument();
  }, []);

  useEffect(() => {
    const viewportEl = mainViewportRef.current;
    let rafId: number | null = null;
    const scheduleEvaluate = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        evaluateOverallLayoutTypography(viewportEl);
      });
    };

    scheduleEvaluate();
    // Re-evaluate after route transition settles so final unscaled bounds are captured
    const settleTimer = window.setTimeout(scheduleEvaluate, 320);

    if (!viewportEl) {
      return () => {
        if (rafId !== null) cancelAnimationFrame(rafId);
        window.clearTimeout(settleTimer);
      };
    }

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            scheduleEvaluate();
          })
        : null;
    if (ro) {
      ro.observe(viewportEl);
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      ro?.disconnect();
    };
  }, [currentTabIndex, pageSlides, experienceShowJobCard, experienceActiveKey]);

  // Hiệu ứng Flex đàn hồi theo vị trí con trỏ cho Main Card chính ở tất cả các trang (chỉ trên thiết bị có chuột & không giảm chuyển động)
  useEffect(() => {
    const viewportEl = mainViewportRef.current;
    if (!viewportEl || typeof window === 'undefined') return;
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      return;
    }

    let rafId: number | null = null;
    let activeCard: HTMLElement | null = null;

    const resetCardFlex = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.removeProperty('--mc-flex-rx');
      el.style.removeProperty('--mc-flex-ry');
    };

    const handlePointerMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const card = target?.closest(
        '[data-main-card="true"]:not(#pdf-page-container):not(#app-header):not(#app-footer), .page-main-card:not(#pdf-page-container)'
      ) as HTMLElement | null;

      if (activeCard && activeCard !== card) {
        resetCardFlex(activeCard);
      }
      activeCard = card;
      if (!card) return;

      const clientX = e.clientX;
      const clientY = e.clientY;

      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (!activeCard) return;
        const rect = activeCard.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width - 0.5) * 2));
        const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height - 0.5) * 2));
        const maxDeg = 0.55;
        activeCard.style.setProperty('--mc-flex-rx', `${(-ny * maxDeg).toFixed(3)}deg`);
        activeCard.style.setProperty('--mc-flex-ry', `${(nx * maxDeg).toFixed(3)}deg`);
      });
    };

    const handlePointerLeave = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      resetCardFlex(activeCard);
      activeCard = null;
    };

    viewportEl.addEventListener('pointermove', handlePointerMove, { passive: true });
    viewportEl.addEventListener('pointerleave', handlePointerLeave);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      resetCardFlex(activeCard);
      viewportEl.removeEventListener('pointermove', handlePointerMove);
      viewportEl.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [currentTabIndex]);

  // Đồng bộ chính xác chiều cao và chiều ngang giữa Header (#app-header) và Footer (#app-footer) ở mọi kích thước
  useLayoutEffect(() => {
    const rootEl = document.getElementById('website-root');
    const headerEl = document.getElementById('app-header');
    const footerEl = document.getElementById('app-footer');
    if (!rootEl) return;

    let rafId: number | null = null;
    const applySyncedShellMetrics = () => {
      const vw = Math.max(
        280,
        Math.round(document.documentElement.clientWidth || window.innerWidth || 1280)
      );
      const rawTargetW = getComputedStyle(document.documentElement)
        .getPropertyValue('--main-card-target-w')
        .trim();
      const parsedTargetW = Number.parseFloat(rawTargetW);
      const targetMaxW = Number.isFinite(parsedTargetW) && parsedTargetW > 300 ? parsedTargetW : 1200;
      const targetWidth =
        vw < 640
          ? Math.max(260, vw - 16)
          : vw < 768
            ? Math.min(targetMaxW, Math.max(260, vw - 32))
            : Math.min(targetMaxW, Math.max(260, vw - 116));

      if (targetWidth > 0) {
        const wVal = `${targetWidth}px`;
        rootEl.style.setProperty('--home-main-card-w', wVal);
        rootEl.style.setProperty('--header-synced-w', wVal);
        document.documentElement.style.setProperty('--home-main-card-w', wVal);
        document.documentElement.style.setProperty('--header-synced-w', wVal);
      }

      const headerMeasured = headerEl ? Math.round(headerEl.getBoundingClientRect().height) : 64;
      const footerMeasured = footerEl ? Math.round(footerEl.getBoundingClientRect().height) : 0;

      const hVal = `${Math.max(0, headerMeasured)}px`;
      rootEl.style.setProperty('--header-bar-h', hVal);
      document.documentElement.style.setProperty('--header-bar-h', hVal);

      const fVal = `${Math.max(0, footerMeasured)}px`;
      rootEl.style.setProperty('--footer-bar-h', fVal);
      document.documentElement.style.setProperty('--footer-bar-h', fVal);
    };

    const scheduleSync = () => {
      applySyncedShellMetrics();
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        applySyncedShellMetrics();
      });
    };

    applySyncedShellMetrics();
    const settleTimer = window.setTimeout(applySyncedShellMetrics, 160);
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => scheduleSync())
        : null;
    if (headerEl) ro?.observe(headerEl);
    if (footerEl) ro?.observe(footerEl);
    const homeTarget = document.getElementById('home-main-card-1');
    if (homeTarget) ro?.observe(homeTarget);
    const mainViewport = document.getElementById('app-content-wrapper') || document.getElementById('global-content-viewport');
    if (mainViewport) ro?.observe(mainViewport);
    window.addEventListener('resize', scheduleSync, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      ro?.disconnect();
      window.removeEventListener('resize', scheduleSync);
    };
  }, [currentTabIndex, cardStyle, isDark]);

  // Gán ID định danh nhẹ nhàng trong thời gian rảnh (idle) khi chuyển trang, không dùng MutationObserver hay innerText gây reflow
  useEffect(() => {
    const rootEl = document.getElementById('website-root');
    if (!rootEl) return;

    const assignMissingIds = () => {
      const pageInfo = TABS_DATA[currentTabIndex];
      const pageSlug = pageInfo?.id !== undefined ? `p${currentTabIndex}` : 'global';
      const pageTitle = pageInfo?.name || 'Trang';
      const elements = rootEl.querySelectorAll(
        'section:not([id]), article:not([id]), header:not([id]), footer:not([id]), nav:not([id]), main:not([id]), button:not([id]), a:not([id]), input:not([id]), select:not([id]), textarea:not([id])'
      );
      const counters: Record<string, number> = {};

      elements.forEach((el) => {
        const htmlEl = el as HTMLElement;
        const tag = el.tagName.toLowerCase();
        counters[tag] = (counters[tag] || 0) + 1;
        el.id = `el-${pageSlug}-${tag}-${counters[tag]}`;

        if (!htmlEl.getAttribute('data-element-name')) {
          const titleAttr = htmlEl.getAttribute('title');
          const ariaLabel = htmlEl.getAttribute('aria-label');
          const placeholderAttr = htmlEl.getAttribute('placeholder');
          const rawText = (htmlEl.textContent || '').trim().replace(/\s+/g, ' ');
          const derivedName =
            (titleAttr && titleAttr.trim()) ||
            (ariaLabel && ariaLabel.trim()) ||
            (placeholderAttr && `Ô nhập: ${placeholderAttr.trim()}`) ||
            (rawText ? `${tag.toUpperCase()}: ${rawText.slice(0, 36)}` : `Thẻ nội dung ${pageTitle}`);

          htmlEl.setAttribute('data-element-name', derivedName);
          if (!htmlEl.getAttribute('data-element-page')) {
            htmlEl.setAttribute('data-element-page', pageSlug);
          }
        }
      });
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    let idleId: number | null = null;
    const timerId = window.setTimeout(() => {
      if (typeof win.requestIdleCallback === 'function') {
        idleId = win.requestIdleCallback(assignMissingIds, { timeout: 1200 });
      } else {
        assignMissingIds();
      }
    }, 240);

    return () => {
      window.clearTimeout(timerId);
      if (idleId !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
    };
  }, [currentTabIndex]);

  // Điều hướng Tới trang / Qua trang theo đúng thứ tự trang trên Menu Icon (Header)
  const navigatePage = useCallback((direction: number, preventLoop = false) => {
    const activeIdx = currentTabIndexRef.current;
    const currentPos = MENU_ICON_ORDER.indexOf(activeIdx);
    const isInMenuOrder = currentPos !== -1;

    if (!isInMenuOrder) {
      SoundEngine.playPageFlip();
      const fallbackTab =
        direction >= 0
          ? MENU_ICON_ORDER[0]
          : MENU_ICON_ORDER[MENU_ICON_ORDER.length - 1];
      const fallbackSlides = PAGE_SLIDE_COUNTS[fallbackTab] || 1;
      if (MAIN_CARD_DEFAULT_PAGES.has(fallbackTab)) {
        resetPageToMainCard(fallbackTab);
      } else if (fallbackSlides > 1) {
        setPendingSlideTarget({
          tabIndex: fallbackTab,
          slide: direction >= 0 ? 0 : fallbackSlides - 1,
        });
      }
      setCurrentTabIndex(fallbackTab);
      return;
    }

    const totalSlides = PAGE_SLIDE_COUNTS[activeIdx] || 1;
    const currentSlide = pageSlidesRef.current[activeIdx] ?? 0;

    if (direction > 0) {
      if (totalSlides > 1 && currentSlide < totalSlides - 1) {
        SoundEngine.playPageFlip();
        const nextSlide = currentSlide + 1;
        setPageSlides((prev) => ({ ...prev, [activeIdx]: nextSlide }));
        window.dispatchEvent(
          new CustomEvent('app:set-slide', {
            detail: { tabIndex: activeIdx, slide: nextSlide },
          })
        );
        return;
      }
      if (preventLoop && currentPos >= MENU_ICON_ORDER.length - 1) {
        return;
      }
      SoundEngine.playPageFlip();
      const nextPos = (currentPos + 1) % MENU_ICON_ORDER.length;
      const nextTab = MENU_ICON_ORDER[nextPos];
      if (MAIN_CARD_DEFAULT_PAGES.has(nextTab)) {
        resetPageToMainCard(nextTab);
      } else if ((PAGE_SLIDE_COUNTS[nextTab] || 1) > 1) {
        setPendingSlideTarget({ tabIndex: nextTab, slide: 0 });
      }
      setCurrentTabIndex(nextTab);
    } else if (direction < 0) {
      if (totalSlides > 1 && currentSlide > 0) {
        SoundEngine.playPageFlip();
        const prevSlide = currentSlide - 1;
        setPageSlides((prev) => ({ ...prev, [activeIdx]: prevSlide }));
        window.dispatchEvent(
          new CustomEvent('app:set-slide', {
            detail: { tabIndex: activeIdx, slide: prevSlide },
          })
        );
        return;
      }
      if (preventLoop && currentPos <= 0) {
        return;
      }
      SoundEngine.playPageFlip();
      const prevPos = (currentPos - 1 + MENU_ICON_ORDER.length) % MENU_ICON_ORDER.length;
      const prevTab = MENU_ICON_ORDER[prevPos];
      const prevTotalSlides = PAGE_SLIDE_COUNTS[prevTab] || 1;
      if (MAIN_CARD_DEFAULT_PAGES.has(prevTab)) {
        resetPageToMainCard(prevTab);
      } else if (prevTotalSlides > 1) {
        setPendingSlideTarget({ tabIndex: prevTab, slide: prevTotalSlides - 1 });
      }
      setCurrentTabIndex(prevTab);
    }
  }, [resetPageToMainCard]);

  const activeTheme = cardStyle || (isDark ? 'dark-liquid-glass' : 'liquid-glass');

  const activeOrderIdx = MENU_ICON_ORDER.includes(currentTabIndex) ? currentTabIndex : 0;
  const activeOrderPos = MENU_ICON_ORDER.indexOf(activeOrderIdx);
  const activeSlideIdx = pageSlides[activeOrderIdx] ?? 0;
  const activeTotalSlides = PAGE_SLIDE_COUNTS[activeOrderIdx] || 1;
  const hasPrevPage = activeOrderPos > 0 || activeSlideIdx > 0;
  const isAtLastPage =
    activeOrderPos === MENU_ICON_ORDER.length - 1 && activeSlideIdx >= activeTotalSlides - 1;
  const hasNextPage = !isAtLastPage;

  const handleBackToTop = useCallback(() => {
    SoundEngine.playPageFlip();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const rootEl = document.getElementById('website-root');
    if (rootEl) {
      rootEl.scrollTo({ top: 0, behavior: 'smooth' });
      rootEl
        .querySelectorAll<HTMLElement>(
          '.overflow-y-auto, .overflow-auto, #app-content-wrapper, #global-content-viewport, .main-card'
        )
        .forEach((el) => {
          el.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
  }, []);

  const handleNavigateContact = useCallback(() => handleSelectTabWithSound(12), [handleSelectTabWithSound]);
  const handleMobileNavigatePage = useCallback((dir: number) => navigatePage(dir, true), [navigatePage]);
  const handleOpenAiAssistant = useCallback(() => handleSelectTabWithSound(13), [handleSelectTabWithSound]);
  const handleOpenWallpaper = useCallback(() => {
    handleSelectTabWithSound(14);
    showNotification('Mở trang Hình Nền & Giao diện (Lưu trữ lâu dài)');
  }, [handleSelectTabWithSound, showNotification]);
  const handleOpenPdf = useCallback(() => handleSelectTabWithSound(16), [handleSelectTabWithSound]);
  const handleOpenMilestoneModal = useCallback((item: ExperienceMilestone) => setSelectedMilestone(item), []);
  const handleOpenMapModal = useCallback((loc: MapLocation) => setMapLocation(loc), []);
  const handleOpenBentoFocusModal = useCallback((key: string) => setBentoFocusKey(key), []);
  const handleCloseMapModal = useCallback(() => setMapLocation(null), []);
  const handleCloseBentoFocusModal = useCallback(() => setBentoFocusKey(null), []);
  const handleCloseMilestoneModal = useCallback(() => setSelectedMilestone(null), []);
  const handleCloseWallpaperView = useCallback(() => setCurrentTabIndex(0), []);
  const handlePdfNavigateTab = useCallback((tab: number) => setCurrentTabIndex(tab), []);
  const handleWallpaperImageLoad = useCallback(() => setLoadedWallpaperUrl(activeImageUrl), [activeImageUrl]);
  const handleWallpaperImageError = useCallback(() => setLoadedWallpaperUrl(''), []);

  const hasReturnProjectOrigin =
    projectNavigationRequest?.returnTabIndex !== null &&
    projectNavigationRequest?.returnTabIndex !== undefined;

  const activeViewElement = useMemo(() => {
    switch (currentTabIndex) {
      case 0:
        return (
          <HomeView
            currentTheme={activeTheme}
            slideIndex={pageSlides[0] ?? 0}
            onShowNotification={showNotification}
            onNavigateContact={handleNavigateContact}
            onNavigatePage={handleSelectTabWithSound}
          />
        );
      case 1:
        return (
          <LetterView
            currentTheme={activeTheme}
            onShowNotification={showNotification}
            onOpenMilestoneModal={handleOpenMilestoneModal}
          />
        );
      case 2:
        return (
          <AboutView
            currentTheme={activeTheme}
            onShowNotification={showNotification}
            onOpenMapModal={handleOpenMapModal}
            onOpenBentoFocusModal={handleOpenBentoFocusModal}
          />
        );
      case 3:
        return <EducationView currentTheme={activeTheme} />;
      case 4:
        return <ServicesView currentTheme={activeTheme} />;
      case 5:
        return (
          <ExperienceView
            currentTheme={activeTheme}
            onShowNotification={showNotification}
            onNavigateTab={handleSelectTabWithSound}
            activeKey={experienceActiveKey}
            onActiveKeyChange={setExperienceActiveKey}
            showJobCard={experienceShowJobCard}
            onShowJobCardChange={setExperienceShowJobCard}
            onOpenProjectFromJob={handleOpenProjectFromJob}
          />
        );
      case 6:
        return <SkillsView currentTheme={activeTheme} />;
      case 7:
        return (
          <ProjectsView
            currentTheme={activeTheme}
            requestedProject={projectNavigationRequest}
            onReturnToOrigin={hasReturnProjectOrigin ? handleReturnFromProjectDetail : undefined}
          />
        );
      case 8:
        return (
          <SystemsView
            currentTheme={activeTheme}
            onShowNotification={showNotification}
          />
        );
      case 9:
        return (
          <InterviewView
            currentTheme={activeTheme}
            onShowNotification={showNotification}
          />
        );
      case 10:
        return <HoroscopeView currentTheme={activeTheme} />;
      case 11:
        return <MemoriesView currentTheme={activeTheme} />;
      case 12:
        return <ContactView currentTheme={activeTheme} onShowNotification={showNotification} />;
      case 13:
        return (
          <AiAssistantView
            currentTheme={activeTheme}
            onSelectTab={handleSelectTabWithSound}
            onShowNotification={showNotification}
          />
        );
      case 14:
        return (
          <WallpaperView
            activeWallpaper={activeWallpaper}
            onSelectWallpaper={setWallpaper}
            onShowNotification={showNotification}
            onClose={handleCloseWallpaperView}
          />
        );
      case 16:
        return <PdfView onShowNotification={showNotification} onNavigateTab={handlePdfNavigateTab} />;
      default:
        return (
          <HomeView
            currentTheme={activeTheme}
            slideIndex={pageSlides[0] ?? 0}
            onShowNotification={showNotification}
            onNavigateContact={handleNavigateContact}
            onNavigatePage={handleSelectTabWithSound}
          />
        );
    }
  }, [
    currentTabIndex,
    activeTheme,
    pageSlides,
    showNotification,
    handleNavigateContact,
    handleSelectTabWithSound,
    handleOpenMilestoneModal,
    handleOpenMapModal,
    handleOpenBentoFocusModal,
    experienceActiveKey,
    experienceShowJobCard,
    handleOpenProjectFromJob,
    projectNavigationRequest,
    hasReturnProjectOrigin,
    handleReturnFromProjectDetail,
    activeWallpaper,
    setWallpaper,
    handleCloseWallpaperView,
    handlePdfNavigateTab,
  ]);

  const hasActiveWallpaper = useMemo(
    () =>
      !(
        activeWallpaper?.id === 'none' ||
        (!activeWallpaper?.value &&
          !activeWallpaper?.bg &&
          (!activeWallpaper?.previewStyle || Object.keys(activeWallpaper.previewStyle).length === 0))
      ),
    [activeWallpaper]
  );

  const wallpaperLayerStyle = useMemo<React.CSSProperties>(
    () => ({
      backgroundColor: 'var(--app-bg-base, var(--color-bg))',
      backgroundImage: hasActiveWallpaper
        ? 'none'
        : 'var(--app-bg-gradient, var(--ambient-base-bg, var(--theme-bg-fallback, var(--bg-main))))',
      filter: 'none',
      WebkitFilter: 'none',
      backdropFilter: 'none',
    }),
    [hasActiveWallpaper]
  );

  const wallpaperCssStyle = useMemo<React.CSSProperties>(
    () =>
      activeWallpaper?.previewStyle && Object.keys(activeWallpaper.previewStyle).length > 0
        ? activeWallpaper.previewStyle
        : parseCssStringToStyle(activeWallpaper?.value || activeWallpaper?.bg || ''),
    [activeWallpaper]
  );

  const wallpaperImageContainerStyle = useMemo<React.CSSProperties>(
    () => ({
      background: activeWallpaper?.previewStyle?.background
        ? String(activeWallpaper.previewStyle.background)
        : 'transparent',
    }),
    [activeWallpaper]
  );

  const headerContainerStyle = useMemo<React.CSSProperties>(
    () => ({
      flex: '0 0 auto',
      height: isBarsPinned ? '14px' : 'var(--shell-bar-h, clamp(68px, 9dvh, 84px))',
      maxHeight: isBarsPinned ? '14px' : '88px',
      minHeight: isBarsPinned ? '14px' : '68px',
      padding: '0px',
      boxSizing: 'border-box',
      maxWidth: '100%',
      width: '100%',
      marginLeft: '0px',
      marginRight: '0px',
      marginTop: '0px',
      marginBottom: '0px',
      borderRadius: '0px',
      transition:
        'height 380ms cubic-bezier(0.22, 1, 0.36, 1), min-height 380ms cubic-bezier(0.22, 1, 0.36, 1), max-height 380ms cubic-bezier(0.22, 1, 0.36, 1)',
    }),
    [isBarsPinned]
  );

  const headerWrapperStyle = useMemo<React.CSSProperties>(
    () => ({
      width: '100%',
      height: 'var(--shell-bar-h, clamp(68px, 9dvh, 84px))',
      minHeight: '68px',
      maxHeight: '88px',
      display: 'flex',
      alignItems: 'stretch',
      justifyContent: 'center',
      boxSizing: 'border-box',
      position: isBarsPinned ? 'absolute' : 'relative',
      top: 0,
      left: 0,
      right: 0,
      transform:
        isBarsPinned && !isHeaderHovered ? 'translateY(calc(-100% + 14px))' : 'translateY(0)',
      opacity: 1,
      pointerEvents: 'auto',
      transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
    }),
    [isBarsPinned, isHeaderHovered]
  );

  const footerContainerStyle = useMemo<React.CSSProperties>(
    () => ({
      flex: '0 0 auto',
      height: isBarsPinned ? '14px' : 'var(--shell-bar-h, clamp(68px, 9dvh, 84px))',
      maxHeight: isBarsPinned ? '14px' : '88px',
      minHeight: isBarsPinned ? '14px' : '68px',
      padding: '0px',
      boxSizing: 'border-box',
      maxWidth: '100%',
      width: '100%',
      marginLeft: '0px',
      marginRight: '0px',
      marginTop: '0px',
      marginBottom: '0px',
      borderRadius: '0px',
      transition:
        'height 380ms cubic-bezier(0.22, 1, 0.36, 1), min-height 380ms cubic-bezier(0.22, 1, 0.36, 1), max-height 380ms cubic-bezier(0.22, 1, 0.36, 1)',
    }),
    [isBarsPinned]
  );

  const footerWrapperStyle = useMemo<React.CSSProperties>(
    () => ({
      width: '100%',
      height: 'var(--shell-bar-h, clamp(68px, 9dvh, 84px))',
      minHeight: '68px',
      maxHeight: '88px',
      display: 'flex',
      alignItems: 'stretch',
      justifyContent: 'center',
      boxSizing: 'border-box',
      position: isBarsPinned ? 'absolute' : 'relative',
      bottom: 0,
      left: 0,
      right: 0,
      transform:
        isBarsPinned && !isFooterHovered ? 'translateY(calc(100% - 14px))' : 'translateY(0)',
      opacity: 1,
      pointerEvents: 'auto',
      transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
    }),
    [isBarsPinned, isFooterHovered]
  );

  const isPdfView = currentTabIndex === 16;

  const mainViewportStyle = useMemo<React.CSSProperties>(
    () => ({
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box',
      flex: isPdfView ? '0 0 auto' : '1 1 0%',
      height: 'auto',
      minHeight: isPdfView ? 'calc(100dvh - 30px)' : '0px',
      maxHeight: isPdfView ? 'none' : '100%',
      minWidth: 0,
      marginLeft: 'auto',
      marginRight: 'auto',
      marginTop: '0px',
      marginBottom: '0px',
      paddingTop: isPdfView ? '16px' : '10px',
      paddingBottom: isPdfView ? '16px' : '10px',
      paddingLeft: '0px',
      paddingRight: '0px',
    }),
    [isPdfView]
  );

  return (
    <MotionConfig reducedMotion="user">
    <div
      id="website-root"
      data-bars-pinned={isBarsPinned ? 'true' : 'false'}
      data-element-name="Khung chứa toàn bộ trang web"
      data-element-type="container"
      data-element-page="global"
      style={WEBSITE_ROOT_STYLE}
      className="w-full h-[100dvh] overflow-hidden flex flex-col items-center m-0 p-0 select-text relative"
    >
      {/* GLOBAL UNIFIED AMBIENT GLASS BACKGROUND & WALLPAPER SYSTEM */}
      <div
        id="global-wallpaper-layer"
        data-theme-card-style={cardStyle}
        data-has-wallpaper={hasActiveWallpaper ? 'true' : 'false'}
        data-element-name="Lớp nền hình nền động toàn website"
        data-element-type="media"
        data-element-page="global"
        data-element-parent="website-root"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
        style={wallpaperLayerStyle}
      >
        {/* Lớp 1 – Base Background: Chỉ hiển thị khi chưa đặt hình nền */}
        {!hasActiveWallpaper && <div aria-hidden="true" className="ambient-layer-base" />}

        {/* Active Theme Texture / Custom Wallpaper (0% blur, sắc nét ở mọi kích thước) */}
        {hasActiveWallpaper && (
          <div
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-300"
            style={WALLPAPER_CONTENT_STYLE}
          >
            {activeWallpaper.type === 'video' ? (
              isYoutubeWallpaperVideo ? (
                <div
                  className="w-full h-full relative overflow-hidden flex items-center justify-center bg-cover bg-center"
                  style={activeWallpaper.previewStyle || EMPTY_STYLE}
                >
                  <iframe
                    key={activeWallpaper.id + '-' + activeWallpaperVideoSrc}
                    src={activeWallpaperVideoSrc}
                    title={activeWallpaper.name}
                    className="w-[120vw] h-[120vh] min-w-[120vw] min-h-[120vh] border-0 pointer-events-none scale-125"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : wallpaperVideoError ? (
                <div
                  key={activeWallpaper.id + '-fallback'}
                  className="w-full h-full bg-cover bg-center transition-opacity duration-500"
                  style={activeWallpaper.previewStyle || EMPTY_STYLE}
                />
              ) : (
                <video
                  ref={attachWallpaperVideoRef}
                  key={activeWallpaper.id + '-' + activeWallpaperVideoSrc}
                  src={wallpaperVideoPlaySrc}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  controls={false}
                  disablePictureInPicture
                  controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
                  onLoadedMetadata={(e) => {
                    ensureBgVideoPlaying(e.currentTarget, { muted: true, autoplay: true, loop: true });
                  }}
                  onLoadedData={(e) => {
                    ensureBgVideoPlaying(e.currentTarget, { muted: true, autoplay: true, loop: true });
                  }}
                  onCanPlay={(e) => {
                    ensureBgVideoPlaying(e.currentTarget, { muted: true, autoplay: true, loop: true });
                  }}
                  onPlaying={(e) => {
                    enforceBgVideoAttributes(e.currentTarget, { muted: true, autoplay: true, loop: true });
                  }}
                  onEnded={(e) => {
                    restartBgVideoLoop(e.currentTarget, { muted: true, autoplay: true, loop: true });
                  }}
                  onPause={(e) => {
                    if (typeof document !== 'undefined' && document.hidden) return;
                    const v = e.currentTarget;
                    if (v.seeking) return;
                    ensureBgVideoPlaying(v, { muted: true, autoplay: true, loop: true });
                  }}
                  onError={(e) => {
                    if (
                      tryRecoverMp4VideoError(
                        e.currentTarget,
                        activeWallpaper.value || activeWallpaper.bg || activeWallpaperVideoSrc,
                        {
                          muted: true,
                          autoplay: true,
                          loop: true,
                          onFallbackSrc: (nextSrc) => setWallpaperVideoPlaySrc(nextSrc),
                        }
                      )
                    ) {
                      return;
                    }
                    setWallpaperVideoError(true);
                  }}
                  style={WALLPAPER_VIDEO_STYLE}
                  className="w-full h-full min-w-full min-h-full object-cover banner-video-sharp"
                />
              )
            ) : activeWallpaper.type === 'css' || activeWallpaper.type === 'gradient' ? (
              isAnimatedSceneWallpaper(activeWallpaper.id) ? (
                <Suspense fallback={null}>
                  <AnimatedSceneWallpaper
                    key={activeWallpaper.id}
                    id={activeWallpaper.id}
                    isDark={isDark}
                  />
                </Suspense>
              ) : (
                <div
                  key={activeWallpaper.id}
                  className="w-full h-full transition-all duration-500"
                  style={wallpaperCssStyle}
                />
              )
            ) : (
              <div
                key={activeWallpaper.id}
                className="relative w-full h-full overflow-hidden transition-all duration-500"
                style={wallpaperImageContainerStyle}
              >
                {activeImageUrl && (
                  <img
                    ref={wallpaperImgRef}
                    key={activeImageUrl}
                    src={activeImageUrl}
                    alt=""
                    aria-hidden="true"
                    decoding="async"
                    onLoad={handleWallpaperImageLoad}
                    onError={handleWallpaperImageError}
                    style={WALLPAPER_IMG_STYLE}
                    className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 ${
                      loadedWallpaperUrl === activeImageUrl ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                )}
              </div>
            )}
          </div>
        )}

        {/* Lớp điều chỉnh độ tối nền (Dim Scrim) — luôn giữ trong suốt 0% mờ */}
        <div
          id="global-wallpaper-dim-layer"
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={WALLPAPER_DIM_STYLE}
        />

        {/* Các lớp Ambient Glow / Abstract Wave / Depth / Transition chỉ dùng khi không đặt hình nền */}
        {!hasActiveWallpaper && (
          <>
            <div aria-hidden="true" className="ambient-layer-glow">
              <span className="ambient-orb ambient-orb--1" />
              <span className="ambient-orb ambient-orb--2" />
              <span className="ambient-orb ambient-orb--3" />
              <span className="ambient-orb ambient-orb--4" />
            </div>

            <div aria-hidden="true" className="ambient-layer-abstract">
              <span className="ambient-wave ambient-wave--1" />
              <span className="ambient-wave ambient-wave--2" />
              <span className="ambient-wave ambient-wave--3" />
            </div>

            <div aria-hidden="true" className="ambient-layer-depth" />

            <div aria-hidden="true" className="ambient-layer-transition" />
          </>
        )}

        {/* Hiệu ứng chuyển đổi mượt mà giữa các chất liệu nền toàn website */}
        <MaterialBackgroundTransition
          activeMaterial={activeMaterial}
          hasActiveWallpaper={hasActiveWallpaper}
          activeWallpaper={activeWallpaper}
          activeImageUrl={activeImageUrl}
          wallpaperCssStyle={wallpaperCssStyle}
        />
      </div>

      {/* HEADER: Top Zone 9% chiều cao, nội dung bên trong căn giữa tối đa 1200px (Ẩn khi xem Trang Tải PDF) */}
      {currentTabIndex !== 16 && (
        <div
          id="app-header-container"
          data-pinned={isBarsPinned ? 'true' : 'false'}
          data-hovered={isHeaderHovered ? 'true' : 'false'}
          onMouseEnter={handleHeaderMouseEnter}
          onMouseLeave={handleHeaderMouseLeave}
          style={headerContainerStyle}
          className="w-full relative z-20 hidden md:flex items-stretch justify-center bg-transparent border-0 shadow-none overflow-visible"
        >
          {/* Dấu gạch màu ở chính giữa phần nhỏ của Header khi Header thụt lên phía trên */}
          {isBarsPinned && (
            <div
              id="header-pin-hover-handle"
              onMouseEnter={handleHeaderMouseEnter}
              title="Rê chuột để trượt thanh Header từ trên xuống"
              className={`absolute top-0 left-1/2 -translate-x-1/2 z-[130] h-[14px] px-6 flex items-center justify-center cursor-pointer transition-opacity duration-200 ${
                isHeaderHovered ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
            >
              <span
                className="w-14 h-[4px] rounded-full block"
                style={HEADER_PIN_BAR_STYLE}
              />
            </div>
          )}

          <div
            id="app-header-wrapper"
            data-element-name="Khung DIV bọc Header"
            data-element-type="container"
            data-element-page="global"
            data-element-parent="app-header-container"
            style={headerWrapperStyle}
            className="w-full flex items-stretch justify-center bg-transparent border-0 shadow-none"
          >
            <Header
              pages={TABS_DATA}
              currentPage={currentTabIndex}
              currentTheme={activeTheme}
              onSelectPage={handleSelectTabWithSound}
              onShowNotification={showNotification}
              isBarsPinned={isBarsPinned}
              onTogglePinBars={handleTogglePinBars}
            />
          </div>
        </div>
      )}

      {/* MOBILE MODE: Thanh điều khiển phía trên Thẻ chính (Menu Danh mục Icon bên trái + Thời tiết bên phải) & Nút nổi chuyển trang góc dưới phải */}
      <MobileTopBarAndFloatingNav
        currentTabIndex={currentTabIndex >= TABS_DATA.length ? 0 : currentTabIndex}
        onSelectPage={handleSelectTabWithSound}
        onNavigatePage={handleMobileNavigatePage}
        onBackToTop={handleBackToTop}
        onShowNotification={showNotification}
        hasPrevPage={hasPrevPage}
        hasNextPage={hasNextPage}
        isAtLastPage={isAtLastPage}
      />

      {/* MAIN CENTER CARD: Center Zone 82% chiều cao, padding trên/dưới 10px, trái/phải 0px (100% khi xem Trang Tải PDF) */}
      <main
        ref={mainViewportRef}
        id="app-content-wrapper"
        data-viewport="app-content-wrapper"
        data-element-name="Khung hiển thị nội dung chính"
        data-element-type="container"
        data-element-page="global"
        data-element-parent="website-root"
        style={mainViewportStyle}
        className={`w-full ${
          currentTabIndex === 16
            ? 'max-w-full overflow-visible py-4'
            : currentTabIndex === 10
              ? 'max-w-full overflow-x-clip overflow-y-visible'
              : 'max-w-full overflow-visible'
        } mx-auto my-0 min-h-0 rounded-none px-0 flex flex-col justify-between shadow-none relative z-20 text-left bg-transparent [&>div]:w-full [&>div]:h-full [&>div]:max-w-full [&>div]:flex-1 [&>section]:w-full [&>section]:h-full [&>section]:max-w-full [&>section]:flex-1`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`page-view-${currentTabIndex}`}
            initial={MOTION_PAGE_INITIAL}
            animate={MOTION_PAGE_ANIMATE}
            exit={MOTION_PAGE_EXIT}
            transition={MOTION_PAGE_TRANSITION}
            className="tab-content-host w-full h-full flex flex-col items-center flex-1 min-h-0 overflow-visible"
          >
            <Suspense fallback={<GlobalLoadingOverlay />}>
              <PageIntroReveal key={currentTabIndex} tabIndex={currentTabIndex} isEn={language === 'en'}>
                {activeViewElement}
              </PageIntroReveal>
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* FOOTER: Bottom Zone 9% chiều cao, nội dung bên trong căn giữa tối đa 1200px (Ẩn khi xem Trang Tải PDF) */}
      {currentTabIndex !== 16 && (
        <div
          id="el-p0-div-98"
          data-element-name="Phần tử DIV (#el-p0-div-98)"
          data-element-type="container"
          data-element-page="p0"
          data-pinned={isBarsPinned ? 'true' : 'false'}
          data-hovered={isFooterHovered ? 'true' : 'false'}
          onMouseEnter={handleFooterMouseEnter}
          onMouseLeave={handleFooterMouseLeave}
          style={footerContainerStyle}
          className="w-full relative z-20 hidden md:flex items-stretch justify-center bg-transparent border-0 shadow-none overflow-visible"
        >
          {/* Dấu gạch màu ở chính giữa phần nhỏ của Footer khi Footer thụt xuống phía dưới */}
          {isBarsPinned && (
            <div
              id="footer-pin-hover-handle"
              onMouseEnter={handleFooterMouseEnter}
              title="Rê chuột để trượt thanh Footer từ dưới lên"
              className={`absolute bottom-0 left-1/2 -translate-x-1/2 z-[130] h-[14px] px-6 flex items-center justify-center cursor-pointer transition-opacity duration-200 ${
                isFooterHovered ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
            >
              <span
                className="w-14 h-[4px] rounded-full block"
                style={FOOTER_PIN_BAR_STYLE}
              />
            </div>
          )}

          <div
            id="app-footer-wrapper"
            data-element-name="Khung DIV bọc Footer"
            data-element-type="container"
            data-element-page="global"
            data-element-parent="el-p0-div-98"
            style={footerWrapperStyle}
            className="w-full flex items-stretch justify-center bg-transparent border-0 shadow-none"
          >
            <Footer
              currentTabIndex={currentTabIndex >= TABS_DATA.length ? 0 : currentTabIndex}
              onNavigate={navigatePage}
              onSelectTab={handleSelectTabWithSound}
              onShowNotification={showNotification}
              onOpenAiAssistant={handleOpenAiAssistant}
              onOpenWallpaper={handleOpenWallpaper}
              onOpenPdf={handleOpenPdf}
            />
          </div>
        </div>
      )}

      {/* MODALS & INSPECTOR */}
      <Suspense fallback={null}>
        {mapLocation && (
          <MapModal location={mapLocation} onClose={handleCloseMapModal} />
        )}
        {bentoFocusKey && (
          <BentoFocusModal cardKey={bentoFocusKey} onClose={handleCloseBentoFocusModal} />
        )}
        {selectedMilestone && (
          <MilestoneModal item={selectedMilestone} onClose={handleCloseMilestoneModal} />
        )}
        <XRayInspector onShowNotification={showNotification} />
      </Suspense>
    </div>
    </MotionConfig>
  );
}
