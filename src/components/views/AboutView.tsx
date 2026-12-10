import React, { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo, memo } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/context/LanguageContext';
import { BentoCard } from '@/components/ui/BentoCard';
import { PageBannerCard } from '@/components/common/PageBannerCard';
import { Play } from 'lucide-react';
import { WebIcon, createFaIcon } from '@/components/ui/WebIcon';
import {
  VideoControlCapsule,
  VideoErrorFallback,
  VideoStatusBadge,
} from '@/components/ui/VideoCardOverlay';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { resolveTheme } from '@/config/ui/themeResolver';

const Sparkles = createFaIcon('sparkles');
const MapPin = createFaIcon('map-pin');
const Home = createFaIcon('home');
const Mail = createFaIcon('mail');
const Phone = createFaIcon('phone');
const Globe = createFaIcon('globe');
const Target = createFaIcon('target');
const User = createFaIcon('user');
const BarChart3 = createFaIcon('bar-chart-3');
const Heart = createFaIcon('heart');
const Leaf = createFaIcon('leaf');
const Star = createFaIcon('star');
const Award = createFaIcon('award');
const Clock = createFaIcon('clock');
const HeartHandshake = createFaIcon('heart-handshake');
const Calendar = createFaIcon('calendar');
const ExternalLink = createFaIcon('external-link');
const Quote = createFaIcon('quote');
const UserCheck = createFaIcon('user-check');
const CheckCircle = createFaIcon('check-circle');
const Info = createFaIcon('info');
const Copy = createFaIcon('copy');
import { evaluateOverallLayoutTypography } from '@/config/typographyScale';
import {
  enforceBgVideoAttributes,
  ensureBgVideoPlaying,
  normalizePlayableMp4Src,
  observeVideoVisibility,
  resetMp4FallbackState,
  resetVideoElement,
  restartBgVideoLoop,
  startVideoStallWatchdog,
  tryRecoverMp4VideoError,
} from '@/utils/videoPlayback';

const ABOUT_CARD_GAP_PX = 10;
const ABOUT_SLIDES = [
  { idx: 0, label: 'Giới thiệu 1' },
  { idx: 1, label: 'Giới thiệu 2' },
] as const;

// ============================================================================
// 1. DỮ LIỆU GỐC (GIỮ NGUYÊN 100% DATA CỦA CHUYÊN GIA NGUYỄN HÙNG THÁI)
// ============================================================================

const ABOUT_INTRO_VIDEO_URL =
  'https://cdn.scena.ai/project/8606/e48a67884f3a52e8a68cf06b97979f3b22835ec92bf466a058c0d78da97c83b0.mp4';
const ABOUT_INTRO_PLAYABLE_URL = normalizePlayableMp4Src(ABOUT_INTRO_VIDEO_URL);
const ABOUT_INTRO_VIDEO_2_URL =
  'https://cdn.scena.ai/project/8606/5f84521bf5c51ff234fb0f4029fb9fba29e7e386f13912a56bc7ee25aebcbc10.mp4';
const ABOUT_INTRO_VIDEO_2_PLAYABLE_URL = normalizePlayableMp4Src(ABOUT_INTRO_VIDEO_2_URL);

export interface AboutViewProps {
  currentTheme?: string;
  onShowNotification?: (msg: string) => void;
  onOpenMapModal?: (loc: any) => void;
  onOpenBentoFocusModal?: (key: string) => void;
}

interface ToastMessage {
  id: number;
  message: string;
  type: 'info' | 'success';
}

// ============================================================================
// 2. ỨNG DỤNG CHÍNH: HỒ SƠ CHUYÊN GIA NGUYỄN HÙNG THÁI (ABOUT VIEW)
// ============================================================================

const AboutViewComponent: React.FC<AboutViewProps> = ({
  currentTheme = 'liquid-glass',
  onShowNotification,
} = {}) => {
  const { isDark: themeIsDark, cardStyle } = useTheme();
  const { language } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const resolvedTheme = useMemo(
    () => resolveTheme(cardStyle || currentTheme || 'liquid-glass'),
    [cardStyle, currentTheme]
  );
  const isDark = themeIsDark || resolvedTheme.isDark;
  const isFlatSoftUi = resolvedTheme.id === 'flat-soft-ui';

  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [isTrackSliding, setIsTrackSliding] = useState<boolean>(false);
  const [carouselMetrics, setCarouselMetrics] = useState<{
    containerWidth: number;
    cardWidth: number;
    alignLeftOffset: number;
  }>(() => {
    const vw =
      typeof window !== 'undefined'
        ? document.documentElement.clientWidth || window.innerWidth || 1280
        : 1280;
    const fallbackCardW =
      vw < 768
        ? vw
        : Math.min(1200, Math.max(260, vw - 116));
    const resolvedCardW = Math.min(vw, fallbackCardW);
    return {
      containerWidth: vw,
      cardWidth: resolvedCardW,
      alignLeftOffset: vw < 768 ? 0 : Math.max(0, Math.round((vw - resolvedCardW) / 2)),
    };
  });
  const activeCardIndexRef = useRef<number>(0);
  const aboutContainerRef = useRef<HTMLDivElement>(null);
  const rafLayoutRef = useRef<number | null>(null);
  const slideTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    activeCardIndexRef.current = activeCardIndex;
  }, [activeCardIndex]);

  useEffect(() => {
    return () => {
      if (rafLayoutRef.current) window.cancelAnimationFrame(rafLayoutRef.current);
      if (slideTimerRef.current) window.clearTimeout(slideTimerRef.current);
    };
  }, []);

  useLayoutEffect(() => {
    const container = aboutContainerRef.current;
    if (!container) return;

    const measureCarousel = () => {
      const docW = document.documentElement.clientWidth || window.innerWidth || 1200;
      const containerW = Math.max(260, Math.round(container.clientWidth || docW));
      const rawTargetW = getComputedStyle(document.documentElement)
        .getPropertyValue('--main-card-target-w')
        .trim();
      const parsedTargetW = Number.parseFloat(rawTargetW);
      const targetMaxW = Number.isFinite(parsedTargetW) && parsedTargetW > 300 ? parsedTargetW : 1200;
      const fallbackW =
        docW < 768
          ? containerW
          : Math.min(targetMaxW, Math.max(260, containerW - 116));

      const headerEl = document.getElementById('app-header');
      const footerEl = document.getElementById('app-footer');
      const headerWidth = headerEl ? Math.round(headerEl.getBoundingClientRect().width) : 0;
      const footerWidth = footerEl ? Math.round(footerEl.getBoundingClientRect().width) : 0;
      const anchorWidth =
        docW < 768 ? 0 : headerWidth > 240 ? headerWidth : footerWidth > 240 ? footerWidth : 0;
      const resolvedCardW =
        docW < 768
          ? containerW
          : Math.max(240, Math.min(containerW, anchorWidth > 240 ? anchorWidth : fallbackW));
      const alignLeftOffset = docW < 768 ? 0 : Math.max(0, Math.round((containerW - resolvedCardW) / 2));

      setCarouselMetrics((prev) =>
        prev.containerWidth === containerW &&
        prev.cardWidth === resolvedCardW &&
        prev.alignLeftOffset === alignLeftOffset
          ? prev
          : { containerWidth: containerW, cardWidth: resolvedCardW, alignLeftOffset }
      );
    };

    let rafId: number | null = null;
    const scheduleMeasure = () => {
      measureCarousel();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(measureCarousel);
    };

    measureCarousel();
    rafId = window.requestAnimationFrame(measureCarousel);
    const settleTimer = window.setTimeout(measureCarousel, 260);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(scheduleMeasure);
      ro.observe(container);
      const viewportEl = document.getElementById('global-content-viewport');
      const headerEl = document.getElementById('app-header');
      const footerEl = document.getElementById('app-footer');
      if (viewportEl) ro.observe(viewportEl);
      if (headerEl) ro.observe(headerEl);
      if (footerEl) ro.observe(footerEl);
    }
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, []);

  const rightPeekSpacePx = Math.max(
    0,
    carouselMetrics.containerWidth - (carouselMetrics.alignLeftOffset + carouselMetrics.cardWidth)
  );
  const canShowSidePeek =
    carouselMetrics.alignLeftOffset - ABOUT_CARD_GAP_PX >= 24 &&
    rightPeekSpacePx - ABOUT_CARD_GAP_PX >= 24;

  const aboutMainCardStyle: React.CSSProperties = useMemo(
    () => ({
      width: 'var(--about-card-w)',
      minWidth: 'var(--about-card-w)',
      maxWidth: 'var(--about-card-w)',
      flex: '0 0 var(--about-card-w)',
      height: '100%',
      minHeight: '0px',
      maxHeight: '100%',
      margin: '0px',
      borderRadius: 'var(--radius-global, var(--radius-main, 14px))',
      boxSizing: 'border-box',
    }),
    []
  );

  const scrollToAboutCard = useCallback((targetIdx: number) => {
    const count = ABOUT_SLIDES.length;
    const clamped = Math.max(0, Math.min(count - 1, targetIdx));
    if (clamped !== activeCardIndexRef.current) {
      setIsTrackSliding(true);
      if (slideTimerRef.current) window.clearTimeout(slideTimerRef.current);
      slideTimerRef.current = window.setTimeout(() => {
        setIsTrackSliding(false);
      }, 420);
    }
    activeCardIndexRef.current = clamped;
    setActiveCardIndex(clamped);

    if (rafLayoutRef.current) window.cancelAnimationFrame(rafLayoutRef.current);
    rafLayoutRef.current = window.requestAnimationFrame(() => {
      evaluateOverallLayoutTypography(document.getElementById('global-content-viewport'));
    });
  }, []);

  const handlePrevAboutCard = useCallback(() => {
    if (activeCardIndexRef.current <= 0) return;
    SoundEngine.playTap();
    scrollToAboutCard(activeCardIndexRef.current - 1);
  }, [scrollToAboutCard]);

  const handleNextAboutCard = useCallback(() => {
    if (activeCardIndexRef.current >= ABOUT_SLIDES.length - 1) return;
    SoundEngine.playTap();
    scrollToAboutCard(activeCardIndexRef.current + 1);
  }, [scrollToAboutCard]);

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      if (!start) return;
      const touch = e.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        if (dx < 0 && activeCardIndexRef.current < ABOUT_SLIDES.length - 1) {
          SoundEngine.playTap();
          scrollToAboutCard(activeCardIndexRef.current + 1);
        } else if (dx > 0 && activeCardIndexRef.current > 0) {
          SoundEngine.playTap();
          scrollToAboutCard(activeCardIndexRef.current - 1);
        }
      }
    },
    [scrollToAboutCard]
  );

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('app:slide-changed', {
        detail: { tabIndex: 2, slide: activeCardIndex },
      })
    );
  }, [activeCardIndex]);

  useEffect(() => {
    const handleExternalSlide = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail && (detail.tabIndex === undefined || detail.tabIndex === 2) && typeof detail.slide === 'number') {
        const target = Math.max(0, Math.min(ABOUT_SLIDES.length - 1, detail.slide));
        scrollToAboutCard(target);
      }
    };
    window.addEventListener('app:set-slide', handleExternalSlide);
    return () => window.removeEventListener('app:set-slide', handleExternalSlide);
  }, [scrollToAboutCard]);

  // Hệ thống thông báo Toast
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Card Video Giới Thiệu 2 lớp (Video 1: Chế độ chờ tự động phát, lặp · Video 2: Giới thiệu bản thân có tiếng)
  const video1Ref = useRef<HTMLVideoElement | null>(null);
  const introVideoCardRef = useRef<HTMLDivElement | null>(null);
  const [syncedIntroVideoHeight, setSyncedIntroVideoHeight] = useState<number | null>(null);
  const video2Ref = useRef<HTMLVideoElement | null>(null);
  const isAboutVideoVisibleRef = useRef<boolean>(true);
  const [heroVideoPlaySrc, setHeroVideoPlaySrc] = useState<string>(ABOUT_INTRO_PLAYABLE_URL);
  const [heroVideo2PlaySrc, setHeroVideo2PlaySrc] = useState<string>(ABOUT_INTRO_VIDEO_2_PLAYABLE_URL);
  const [isIntroVideo2Active, setIsIntroVideo2Active] = useState<boolean>(false);
  const [isIntroVid1Ready, setIsIntroVid1Ready] = useState<boolean>(false);
  const [isIntroVid2Ready, setIsIntroVid2Ready] = useState<boolean>(false);
  const [introVid1Error, setIntroVid1Error] = useState<boolean>(false);
  const [isVid1Muted, setIsVid1Muted] = useState<boolean>(true);
  const [isVid2Muted, setIsVid2Muted] = useState<boolean>(false);
  const isIntroVideo2ActiveRef = useRef<boolean>(false);
  isIntroVideo2ActiveRef.current = isIntroVideo2Active;
  const isVid1MutedRef = useRef<boolean>(true);
  isVid1MutedRef.current = isVid1Muted;
  const isVid2MutedRef = useRef<boolean>(false);
  isVid2MutedRef.current = isVid2Muted;

  const [activeMapMode, setActiveMapMode] = useState<'tam_tru' | 'cu_tru' | null>(null);

  useEffect(() => {
    const videoEl = introVideoCardRef.current;
    if (!videoEl) return;

    const measureVideoHeight = () => {
      const h = Math.round(videoEl.getBoundingClientRect().height);
      if (h > 0) {
        setSyncedIntroVideoHeight((prev) => (prev === h ? prev : h));
      }
    };

    let rafId: number | null = null;
    const scheduleMeasure = () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        measureVideoHeight();
      });
    };

    measureVideoHeight();
    scheduleMeasure();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(scheduleMeasure);
      ro.observe(videoEl);
      const introCard1 = document.getElementById('about-intro-card-1');
      if (introCard1) ro.observe(introCard1);
    }

    window.addEventListener('resize', scheduleMeasure, { passive: true });
    window.addEventListener('orientationchange', scheduleMeasure, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
      window.removeEventListener('orientationchange', scheduleMeasure);
    };
  }, [activeCardIndex, activeMapMode, carouselMetrics.cardWidth, carouselMetrics.containerWidth]);

  const attachHeroVideoRef = useCallback((el: HTMLVideoElement | null) => {
    video1Ref.current = el;
    if (!el) return;
    if (isIntroVideo2ActiveRef.current) return;
    enforceBgVideoAttributes(el, { muted: isVid1MutedRef.current, autoplay: true, loop: true });
    ensureBgVideoPlaying(el, { muted: isVid1MutedRef.current, autoplay: true, loop: true });
  }, []);

  const retryIntroVideo1 = useCallback(() => {
    SoundEngine.playTap();
    const v1 = video1Ref.current;
    setIntroVid1Error(false);
    setIsIntroVid1Ready(false);
    setHeroVideoPlaySrc(ABOUT_INTRO_PLAYABLE_URL);
    if (v1) {
      resetMp4FallbackState(v1);
      v1.src = ABOUT_INTRO_PLAYABLE_URL;
      try {
        v1.load();
      } catch {
        // Ignore reload error
      }
      ensureBgVideoPlaying(v1, {
        muted: isVid1MutedRef.current,
        autoplay: !isIntroVideo2ActiveRef.current,
        loop: true,
      });
    }
  }, []);

  const warmUpIntroVideo2 = useCallback(() => {
    const v2 = video2Ref.current;
    if (!v2) return;
    if (v2.preload !== 'auto') v2.preload = 'auto';
    if (v2.readyState === 0 && (v2.networkState === 0 || v2.networkState === 3)) {
      try {
        v2.load();
      } catch {
        // Ignore preload error
      }
    }
  }, []);

  const toggleIntroMute = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    SoundEngine.playTap();
    setIsVid1Muted((prev) => {
      const nextMuted = !prev;
      isVid1MutedRef.current = nextMuted;
      const v1 = video1Ref.current;
      if (v1) {
        v1.muted = nextMuted;
        if (!nextMuted && v1.paused) {
          v1.play().catch(() => {});
        }
      }
      return nextMuted;
    });
  }, []);

  const toggleVid2Mute = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    SoundEngine.playTap();
    setIsVid2Muted((prev) => {
      const nextMuted = !prev;
      isVid2MutedRef.current = nextMuted;
      const v2 = video2Ref.current;
      if (v2) {
        v2.muted = nextMuted;
        if (!nextMuted && v2.paused) {
          v2.play().catch(() => {});
        }
      }
      return nextMuted;
    });
  }, []);

  const switchToVideo2 = useCallback(() => {
    SoundEngine.playTap();
    const v1 = video1Ref.current;
    const v2 = video2Ref.current;
    isIntroVideo2ActiveRef.current = true;
    setIsIntroVideo2Active(true);
    if (v2) {
      v2.preload = 'auto';
      if (v2.error || v2.networkState === 3) {
        resetMp4FallbackState(v2);
        setIsIntroVid2Ready(false);
        setHeroVideo2PlaySrc(ABOUT_INTRO_VIDEO_2_PLAYABLE_URL);
        v2.src = ABOUT_INTRO_VIDEO_2_PLAYABLE_URL;
      } else if (v2.readyState >= 2) {
        setIsIntroVid2Ready(true);
      }
      if (v2.readyState >= 2 && v1 && !v1.paused) {
        v1.pause();
      }
      if (v2.readyState >= 1) {
        try {
          v2.currentTime = 0;
        } catch {
          // Ignore seek errors before metadata
        }
      }
      v2.muted = isVid2MutedRef.current;
      v2.play().catch(() => {
        v2.muted = true;
        isVid2MutedRef.current = true;
        setIsVid2Muted(true);
        v2.play().catch(() => {});
      });
    }
  }, []);

  const stopAndReturnToVideo1 = useCallback(() => {
    SoundEngine.playTap();
    const v1 = video1Ref.current;
    const v2 = video2Ref.current;
    if (v2 && !v2.paused) {
      v2.pause();
    }
    isIntroVideo2ActiveRef.current = false;
    setIsIntroVideo2Active(false);
    if (v1) {
      v1.muted = isVid1MutedRef.current;
      ensureBgVideoPlaying(v1, {
        muted: isVid1MutedRef.current,
        autoplay: true,
        loop: true,
      });
    }
  }, []);

  useEffect(() => {
    if (isIntroVid1Ready || introVid1Error) return;
    return startVideoStallWatchdog(video1Ref.current, () => {
      const v1 = video1Ref.current;
      if (!v1 || v1.readyState >= 2) return;
      const recovered = tryRecoverMp4VideoError(v1, ABOUT_INTRO_VIDEO_URL, {
        muted: isVid1MutedRef.current,
        autoplay: !isIntroVideo2ActiveRef.current,
        loop: true,
        onFallbackSrc: (nextSrc) => setHeroVideoPlaySrc(nextSrc),
      });
      if (!recovered) setIntroVid1Error(true);
    });
  }, [heroVideoPlaySrc, introVid1Error, isIntroVid1Ready]);

  useEffect(() => {
    return observeVideoVisibility(introVideoCardRef.current, (visible) => {
      isAboutVideoVisibleRef.current = visible;
      if (!visible || activeCardIndex !== 0) {
        if (video1Ref.current && !video1Ref.current.paused) video1Ref.current.pause();
        if (video2Ref.current && !video2Ref.current.paused) video2Ref.current.pause();
        return;
      }
      if (isIntroVideo2ActiveRef.current) {
        const v2 = video2Ref.current;
        if (v2 && v2.paused) {
          v2.muted = isVid2MutedRef.current;
          v2.play().catch(() => {});
        }
        return;
      }
      const v1 = video1Ref.current;
      if (v1 && v1.paused) {
        ensureBgVideoPlaying(v1, {
          muted: isVid1MutedRef.current,
          autoplay: true,
          loop: true,
        });
      }
    });
  }, [activeCardIndex]);

  useEffect(() => {
    if (activeCardIndex !== 0) {
      const v1 = video1Ref.current;
      const v2 = video2Ref.current;
      if (v1 && !v1.paused) v1.pause();
      if (v2 && !v2.paused) v2.pause();
      if (isIntroVideo2ActiveRef.current) {
        isIntroVideo2ActiveRef.current = false;
        setIsIntroVideo2Active(false);
      }
      return;
    }
    if (typeof document === 'undefined') return;
    const resumeActiveVideo = () => {
      if (document.hidden || !isAboutVideoVisibleRef.current) return;
      if (isIntroVideo2ActiveRef.current) {
        const v2 = video2Ref.current;
        if (v2 && v2.paused) {
          v2.muted = isVid2MutedRef.current;
          v2.play().catch(() => {});
        }
        return;
      }
      const v1 = video1Ref.current;
      if (v1 && v1.paused) {
        ensureBgVideoPlaying(v1, {
          muted: isVid1MutedRef.current,
          autoplay: true,
          loop: true,
        });
      }
    };
    resumeActiveVideo();
    document.addEventListener('visibilitychange', resumeActiveVideo);
    window.addEventListener('focus', resumeActiveVideo);
    window.addEventListener('pageshow', resumeActiveVideo);
    window.addEventListener('pointerdown', resumeActiveVideo, { passive: true, once: true });
    window.addEventListener('touchstart', resumeActiveVideo, { passive: true, once: true });
    return () => {
      document.removeEventListener('visibilitychange', resumeActiveVideo);
      window.removeEventListener('focus', resumeActiveVideo);
      window.removeEventListener('pageshow', resumeActiveVideo);
      window.removeEventListener('pointerdown', resumeActiveVideo);
      window.removeEventListener('touchstart', resumeActiveVideo);
    };
  }, [activeCardIndex]);

  useEffect(() => {
    return () => {
      resetVideoElement(video1Ref.current);
      resetVideoElement(video2Ref.current);
    };
  }, []);

  // Cross-Highlight Connection giữa 3 Trụ Cột & 3 Giá Trị Cốt Lõi
  const [hoveredPillarOrValue, setHoveredPillarOrValue] = useState<string | null>(null);

  const showToast = useCallback(
    (message: string, type: 'info' | 'success' = 'info') => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message, type }]);
      if (onShowNotification) {
        onShowNotification(message);
      }
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    [onShowNotification]
  );

  const copySnippet = useCallback(
    (text: string, label: string = '') => {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      showToast(label ? `✓ Đã sao chép ${label}: ${text}` : `✓ Đã sao chép: ${text}`, 'success');
    },
    [showToast]
  );


  // Tương quan sáng viền giữa 3 Trụ Cột & 3 Giá Trị Cốt Lõi
  const isPillarHighlighted = useCallback(
    (pillarId: string) => {
      if (hoveredPillarOrValue === pillarId) return true;
      if (pillarId === 'pillar-1' && hoveredPillarOrValue === 'val-2') return true;
      if (pillarId === 'pillar-2' && hoveredPillarOrValue === 'val-3') return true;
      if (pillarId === 'pillar-3' && hoveredPillarOrValue === 'val-1') return true;
      return false;
    },
    [hoveredPillarOrValue]
  );

  const isValueHighlighted = useCallback(
    (valId: string) => {
      if (hoveredPillarOrValue === valId) return true;
      if (valId === 'val-1' && hoveredPillarOrValue === 'pillar-3') return true;
      if (valId === 'val-2' && hoveredPillarOrValue === 'pillar-1') return true;
      if (valId === 'val-3' && hoveredPillarOrValue === 'pillar-2') return true;
      return false;
    },
    [hoveredPillarOrValue]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevAboutCard();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextAboutCard();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handlePrevAboutCard, handleNextAboutCard]);

  // Bản đồ Cư trú / Tạm trú hiển thị trực tiếp bên trong Card Video (#intro-video-card)

  const MAP_LOCATIONS = useMemo(
    () => ({
      tam_tru: {
        id: 'tam_tru' as const,
        label: 'Tạm trú',
        shortValue: 'P.Tân Phú (Q7), TP. Hồ Chí Minh',
        fullAddress: 'Chung Cư Tân Mỹ, Phường Tân Phú, Quận 7, TP. Hồ Chí Minh',
        embedUrl:
          'https://maps.google.com/maps?q=Chung%20C%C6%B0%20T%C3%A2n%20M%E1%BB%B9%2C%20Ph%C6%B0%E1%BB%9Dng%20T%C3%A2n%20Ph%C3%BA%2C%20Qu%E1%BA%ADn%207%2C%20TP.%20H%E1%BB%93%20Ch%C3%AD%20Minh&t=m&z=16&ie=UTF8&iwloc=near&output=embed',
        externalUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Chung Cư Tân Mỹ, Phường Tân Phú, Quận 7, TP. Hồ Chí Minh')}`,
      },
      cu_tru: {
        id: 'cu_tru' as const,
        label: 'Cư trú',
        shortValue: 'Phường Mỹ Tho, Tỉnh Đồng Tháp',
        fullAddress: '7D7 Hoàng Hoa Thám, Phường Mỹ Tho, Tỉnh Đồng Tháp',
        embedUrl:
          'https://maps.google.com/maps?q=7D7%20Ho%C3%A0ng%20Hoa%20Th%C3%A1m%2C%20M%E1%BB%B9%20Tho&t=m&z=16&ie=UTF8&iwloc=near&output=embed',
        externalUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('7D7 Hoàng Hoa Thám, Phường Mỹ Tho, Tỉnh Đồng Tháp')}`,
      },
    }),
    []
  );

  const openMapInVideoCard = useCallback(
    (mode: 'tam_tru' | 'cu_tru') => {
      SoundEngine.playTap();
      const v2 = video2Ref.current;
      if (v2 && !v2.paused) {
        v2.pause();
      }
      if (isIntroVideo2ActiveRef.current) {
        isIntroVideo2ActiveRef.current = false;
        setIsIntroVideo2Active(false);
      }
      setActiveMapMode(mode);
      const loc = MAP_LOCATIONS[mode];
      showToast(`📍 Bản đồ ${loc.label}: ${loc.shortValue}`, 'info');
    },
    [MAP_LOCATIONS, showToast]
  );

  const closeMapInVideoCard = useCallback(() => {
    SoundEngine.playTap();
    setActiveMapMode(null);
    const v1 = video1Ref.current;
    if (v1) {
      v1.muted = isVid1MutedRef.current;
      ensureBgVideoPlaying(v1, {
        muted: isVid1MutedRef.current,
        autoplay: true,
        loop: true,
      });
    }
  }, []);

  // Danh sách hợp nhất dạng Bento Grid Card (11 ô: 5 Cá nhân + 6 Liên hệ & Địa chỉ, xếp khít 6 cột không lỗ trống)
  // Bố cục 6 cột:
  //   Hàng 1: Sinh nhật (2) + Tử vi (4) = 6
  //   Hàng 2: Giới tính (2) + Dân tộc (2) + Hôn nhân (2) = 6
  //   Hàng 3: Điện thoại (3) + Hộp thư (3) = 6
  //   Hàng 4: Tạm trú (4) + Website (2) = 6
  //   Hàng 5: LinkedIn (2) + Cư trú (4) = 6
  const personalBentoItems = useMemo(
    () => [
      {
        id: 'birthday',
        group: 'personal' as const,
        label: 'Sinh nhật',
        value: '22/06/1984',
        icon: Calendar,
        accent: 'amber' as const,
        hint: 'info' as const,
        iconCls: isDark ? 'text-amber-300' : 'text-amber-700',
        chipCls: '',
        bentoSpan: '2' as const,
        mobileOrder: 2,
        action: () => showToast('Sinh nhật: 22/06/1984', 'info'),
      },
      {
        id: 'horoscope',
        group: 'personal' as const,
        label: 'Tử vi & Bản mệnh',
        value: 'Giáp Tý · Hải Trung Kim',
        icon: Sparkles,
        accent: 'purple' as const,
        hint: 'info' as const,
        iconCls: isDark ? 'text-purple-300' : 'text-purple-700',
        chipCls: '',
        bentoSpan: '4' as const,
        mobileOrder: 1,
        action: () => showToast('Tử vi: Giáp Tý Hải Trung Kim', 'info'),
      },
      {
        id: 'gender',
        group: 'personal' as const,
        label: 'Giới tính',
        value: 'Nam giới',
        icon: User,
        accent: 'sky' as const,
        hint: 'info' as const,
        iconCls: isDark ? 'text-sky-300' : 'text-sky-700',
        chipCls: '',
        bentoSpan: '2' as const,
        mobileOrder: 3,
        action: () => showToast('Giới tính: Nam giới', 'info'),
      },
      {
        id: 'ethnicity',
        group: 'personal' as const,
        label: 'Dân tộc',
        value: 'Kinh',
        icon: Globe,
        accent: 'emerald' as const,
        hint: 'info' as const,
        iconCls: isDark ? 'text-emerald-300' : 'text-emerald-700',
        chipCls: '',
        bentoSpan: '2' as const,
        mobileOrder: 4,
        action: () => showToast('Dân tộc: Kinh', 'info'),
      },
      {
        id: 'marital',
        group: 'personal' as const,
        label: 'Hôn nhân',
        value: 'Độc thân',
        icon: Heart,
        accent: 'rose' as const,
        hint: 'info' as const,
        iconCls: isDark ? 'text-rose-300' : 'text-rose-700',
        chipCls: '',
        bentoSpan: '2' as const,
        mobileOrder: 5,
        action: () => showToast('Hôn nhân: Độc thân', 'info'),
      },
      {
        id: 'phone',
        group: 'contact' as const,
        label: 'Điện thoại',
        value: '+84 0909097882',
        icon: Phone,
        accent: 'orange' as const,
        hint: 'link' as const,
        iconCls: isDark ? 'text-orange-300' : 'text-orange-700',
        chipCls: '',
        bentoSpan: '3' as const,
        mobileOrder: 6,
        href: 'https://zalo.me/0909097882',
        action: () => showToast('📞 Zalo: +84 0909097882', 'info'),
      },
      {
        id: 'email',
        group: 'contact' as const,
        label: 'Hộp thư',
        value: 'hungthai84@gmail.com',
        icon: Mail,
        accent: 'pink' as const,
        hint: 'copy' as const,
        iconCls: isDark ? 'text-pink-300' : 'text-pink-700',
        chipCls: '',
        bentoSpan: '3' as const,
        mobileOrder: 7,
        action: () => copySnippet('hungthai84@gmail.com', 'Email'),
      },
      {
        id: 'tam_tru',
        group: 'contact' as const,
        label: 'Tạm trú',
        value: 'P.Tân Phú (Q7), TP. Hồ Chí Minh',
        icon: MapPin,
        accent: 'cyan' as const,
        hint: 'map' as const,
        iconCls: isDark ? 'text-cyan-300' : 'text-cyan-700',
        chipCls: activeMapMode === 'tam_tru' ? 'ring-2 ring-cyan-400' : '',
        bentoSpan: '4' as const,
        mobileOrder: 8,
        action: () => openMapInVideoCard('tam_tru'),
      },
      {
        id: 'website',
        group: 'contact' as const,
        label: 'Website',
        value: 'Vào website',
        icon: Globe,
        accent: 'sky' as const,
        hint: 'link' as const,
        iconCls: isDark ? 'text-sky-300' : 'text-sky-700',
        chipCls: '',
        bentoSpan: '2' as const,
        mobileOrder: 9,
        href: 'https://nguyenhungthai.powerservice.one/',
        action: () => showToast('🌐 Mở Website Nguyễn Hùng Thái', 'info'),
      },
      {
        id: 'linkedin',
        group: 'contact' as const,
        label: 'LinkedIn',
        value: 'Vào linkedin',
        icon: UserCheck,
        accent: 'indigo' as const,
        hint: 'link' as const,
        iconCls: isDark ? 'text-indigo-300' : 'text-indigo-700',
        chipCls: '',
        bentoSpan: '2' as const,
        mobileOrder: 10,
        href: 'https://www.linkedin.com/in/hungthai84/',
        action: () => showToast('🔗 Mở hồ sơ LinkedIn', 'info'),
      },
      {
        id: 'cu_tru',
        group: 'contact' as const,
        label: 'Cư trú',
        value: 'Phường Mỹ Tho, Tỉnh Đồng Tháp',
        icon: Home,
        accent: 'teal' as const,
        hint: 'map' as const,
        iconCls: isDark ? 'text-teal-300' : 'text-teal-700',
        chipCls: activeMapMode === 'cu_tru' ? 'ring-2 ring-teal-400' : '',
        bentoSpan: '4' as const,
        mobileOrder: 11,
        action: () => openMapInVideoCard('cu_tru'),
      },
    ],
    [activeMapMode, copySnippet, isDark, openMapInVideoCard, showToast]
  );

  const toastOverlay = (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            'theme-popup about-toast-card pointer-events-auto flex items-center gap-3 border px-4 py-3 rounded-[var(--radius-popup,14px)] shadow-2xl max-w-sm',
            t.type === 'success'
              ? isDark
                ? 'border-emerald-500/50 text-emerald-300'
                : 'border-emerald-500/40 text-emerald-700'
              : isDark
                ? 'border-purple-500/50 text-purple-300'
                : 'border-purple-500/40 text-purple-700'
          )}
        >
          {t.type === 'success' ? (
            <CheckCircle className="w-5 h-5 shrink-0" />
          ) : (
            <Info className="w-5 h-5 shrink-0" />
          )}
          <span className="text-sm font-bold text-[var(--text-primary)]">
            {t.message}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div
      id="about-page-shell"
      data-element-name="Khung ngoài Trang giới thiệu"
      data-element-type="container"
      data-element-page="about"
      className="relative w-full max-w-full min-w-0 h-full flex-1 flex flex-col items-center justify-start min-h-0 overflow-hidden bg-transparent"
    >
      <div
        ref={aboutContainerRef}
        id="about-page-container"
        data-element-name="Trang giới thiệu"
        data-element-type="container"
        data-element-page="about"
        data-element-parent="global-content-viewport"
        data-theme-mode={isDark ? 'dark' : 'light'}
        data-no-wheel-horizontal="true"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="main-card relative w-full max-w-full min-w-0 h-full mx-0 flex-1 flex flex-row items-stretch justify-center p-0 font-play text-left text-[var(--text-primary)] rounded-none overflow-x-clip overflow-y-visible no-scrollbar box-border"
      >
        {/* Toàn bộ hệ thống CSS tĩnh */}
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Play:wght@400;700&display=swap');

          #about-page-container .bento-app-root {
            font-family: 'Play', sans-serif;
          }

          #about-page-container .bento-card {
            border-radius: 14px;
            padding: 16px;
            position: relative;
            overflow: hidden;
          }

          #about-page-container .gradient-text {
            background-clip: text;
            -webkit-background-clip: text;
            color: transparent;
          }

          #about-page-container .bento-border {
            border: 1px solid var(--border-card, rgba(255, 255, 255, 0.12));
          }

          /* Chuẩn hóa đồng nhất 100% kích thước, độ đậm và giãn cách chữ cho tiêu đề Card & Sub-card */
          #about-page-container .bento-unified-title,
          #about-page-container .about-info-title {
            font-family: 'Play', sans-serif;
            font-size: calc(16px * var(--font-scale, 1)) !important;
            line-height: 1.3 !important;
            font-weight: 700 !important;
            letter-spacing: 0em !important;
          }

          #about-page-container .about-chip-label {
            font-size: calc(12px * var(--font-scale, 1));
            line-height: 1.25;
          }

          #about-page-container .about-triplet-subtitle {
            font-size: var(--fs-body);
            line-height: 1.45;
          }

          #about-page-container .about-chip-value,
          #about-page-container .about-lead-paragraph {
            font-size: calc(14px * var(--font-scale, 1)) !important;
            line-height: 1.45 !important;
          }

          #about-page-container .about-info-chip .about-chip-value {
            white-space: normal !important;
            overflow: visible !important;
            text-overflow: clip !important;
            overflow-wrap: break-word !important;
            display: block !important;
            max-width: 100% !important;
          }

          #about-page-container .about-stat-caption {
            font-size: 0.625rem;
            line-height: 1.2;
          }
        `}</style>

        {typeof document !== 'undefined' ? createPortal(toastOverlay, document.body) : toastOverlay}

        <div
          id="about-cards-track"
          data-element-name="Track Giới thiệu Hàng Ngang"
          data-element-type="container"
          data-element-page="about"
          data-element-parent="about-page-container"
          style={
            {
              display: 'flex',
              flexDirection: 'row',
              flexWrap: 'nowrap',
              alignItems: 'stretch',
              justifyContent: 'flex-start',
              gap: `${ABOUT_CARD_GAP_PX}px`,
              width: 'var(--about-card-w)',
              minWidth: 'var(--about-card-w)',
              maxWidth: 'var(--about-card-w)',
              flex: '0 0 auto',
              marginLeft: 'auto',
              marginRight: 'auto',
              overflow: 'visible',
              height: '100%',
              transform:
                activeCardIndex === 0
                  ? 'translate3d(0px, 0, 0)'
                  : `translate3d(calc(-1 * (var(--about-card-w) + ${ABOUT_CARD_GAP_PX}px)), 0, 0)`,
              transition:
                !shouldReduceMotion && isTrackSliding
                  ? 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)'
                  : 'none',
              willChange: isTrackSliding ? 'transform' : 'auto',
              boxSizing: 'border-box',
            } as React.CSSProperties
          }
          className="page-cards-track flex flex-row flex-nowrap items-stretch gap-[10px] mx-auto h-full overflow-visible box-border"
        >
          {/* ===================================================================== */}
          {/* CARD CHÍNH 1: VIEW RESPONSIVE GRID CARD (VIDEO / BẢN ĐỒ + THẺ LƯỚI)  */}
          {/* ===================================================================== */}
          <div
            id="about-intro-card-1"
            data-main-card="true"
            data-shell-surface="main"
            data-floating-surface="main"
            data-card-level="1"
            data-card-type="hero"
            data-card-surface="glass"
            data-card-elevation="floating"
            data-card-interaction="static"
            data-active-slide={activeCardIndex === 0 ? 'true' : 'false'}
            data-element-name="Thẻ chính Giới thiệu 1"
            data-element-type="card"
            data-element-page="about"
            data-element-parent="about-cards-track"
            onClickCapture={(e) => {
              if (activeCardIndex !== 0) {
                e.preventDefault();
                e.stopPropagation();
                SoundEngine.playTap();
                scrollToAboutCard(0);
              }
            }}
            title={activeCardIndex !== 0 ? 'Nhấn để quay lại Thẻ chính Giới thiệu 1' : undefined}
            style={aboutMainCardStyle}
            className={cn(
              'floating-glass-surface floating-surface--main bento-app-root relative z-10 shrink-0 flex flex-col justify-start overflow-x-hidden overflow-y-auto md:overflow-hidden no-scrollbar font-play text-left text-[var(--text-primary)] antialiased selection:bg-purple-500 selection:text-white transition-opacity duration-200',
              activeCardIndex === 0 ? 'opacity-100' : 'cursor-pointer opacity-70 hover:opacity-95'
            )}
          >
            <div
              id="about-intro-grid-1"
              style={
                syncedIntroVideoHeight
                  ? ({
                      '--synced-intro-video-h': `${syncedIntroVideoHeight}px`,
                    } as React.CSSProperties)
                  : undefined
              }
              className={cn(
                'grid grid-cols-1 md:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] md:grid-rows-[minmax(0,1fr)] gap-3.5 items-stretch content-start md:items-stretch md:content-stretch md:h-full md:min-h-0 flex-1 w-full min-w-0 transition-all duration-500 opacity-100 scale-100',
                activeCardIndex !== 0 && 'pointer-events-none select-none'
              )}
            >
                {/* ------------------------------------------------------------------- */}
                {/* THẺ 1: CARD VIDEO GIỚI THIỆU & BẢN ĐỒ (#intro-video-card - 70%)     */}
                {/* ------------------------------------------------------------------- */}
                <div
                  ref={introVideoCardRef}
                  id="intro-video-card"
                  data-section-card="true"
                  data-media-card="video"
                  data-card-level="2"
                  data-card-type="media"
                  data-card-surface="glass"
                  data-card-elevation="elevated"
                  data-element-name="Card Video Giới Thiệu & Bản Đồ"
                  data-element-type="card"
                  data-element-page="about"
                  data-element-parent="about-intro-card-1"
                  className="bento-card glass-card relative flex flex-col rounded-[var(--radius-card,14px)] p-[5px] transition-all duration-300 min-h-[260px] sm:min-h-[320px] md:min-h-0 md:h-full md:max-h-full h-auto self-start md:self-stretch min-w-0 overflow-hidden"
                >
                  <div className="relative flex-1 w-full h-full aspect-video md:aspect-auto min-h-[230px] sm:min-h-[280px] md:min-h-0 rounded-[var(--radius-card-inner,10px)] overflow-hidden bg-slate-950">
                    {/* VIDEO 1 (Mặc định: Autoplay, Muted, Loop) */}
                    <video
                      id="intro-vid-1"
                      ref={attachHeroVideoRef}
                      src={heroVideoPlaySrc}
                      autoPlay
                      muted={isVid1Muted}
                      loop
                      playsInline
                      preload="auto"
                      controls={false}
                      disablePictureInPicture
                      controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
                      aria-hidden="true"
                      tabIndex={-1}
                      onLoadedMetadata={(e) => {
                        setIntroVid1Error(false);
                        if (isIntroVideo2ActiveRef.current) return;
                        ensureBgVideoPlaying(e.currentTarget, {
                          muted: isVid1MutedRef.current,
                          autoplay: true,
                          loop: true,
                        });
                      }}
                      onLoadedData={(e) => {
                        setIsIntroVid1Ready(true);
                        setIntroVid1Error(false);
                        if (isIntroVideo2ActiveRef.current) return;
                        ensureBgVideoPlaying(e.currentTarget, {
                          muted: isVid1MutedRef.current,
                          autoplay: true,
                          loop: true,
                        });
                      }}
                      onCanPlay={(e) => {
                        setIsIntroVid1Ready(true);
                        setIntroVid1Error(false);
                        if (isIntroVideo2ActiveRef.current) return;
                        ensureBgVideoPlaying(e.currentTarget, {
                          muted: isVid1MutedRef.current,
                          autoplay: true,
                          loop: true,
                        });
                      }}
                      onPlaying={(e) => {
                        setIsIntroVid1Ready(true);
                        setIntroVid1Error(false);
                        enforceBgVideoAttributes(e.currentTarget, {
                          muted: isVid1MutedRef.current,
                          autoplay: true,
                          loop: true,
                        });
                      }}
                      onStalled={(e) => {
                        if (!isIntroVideo2ActiveRef.current && e.currentTarget.readyState >= 2 && e.currentTarget.paused) {
                          ensureBgVideoPlaying(e.currentTarget, {
                            muted: isVid1MutedRef.current,
                            autoplay: true,
                            loop: true,
                          });
                        }
                      }}
                      onPause={(e) => {
                        if (isIntroVideo2ActiveRef.current || !isAboutVideoVisibleRef.current) return;
                        if (typeof document !== 'undefined' && document.hidden) return;
                        if (e.currentTarget.seeking) return;
                        ensureBgVideoPlaying(e.currentTarget, {
                          muted: isVid1MutedRef.current,
                          autoplay: true,
                          loop: true,
                        });
                      }}
                      onEnded={(e) => {
                        if (isIntroVideo2ActiveRef.current) return;
                        restartBgVideoLoop(e.currentTarget, {
                          muted: isVid1MutedRef.current,
                          autoplay: true,
                          loop: true,
                        });
                      }}
                      onError={(e) => {
                        const recovered = tryRecoverMp4VideoError(e.currentTarget, ABOUT_INTRO_VIDEO_URL, {
                          muted: isVid1MutedRef.current,
                          autoplay: !isIntroVideo2ActiveRef.current,
                          loop: true,
                          onFallbackSrc: (nextSrc) => setHeroVideoPlaySrc(nextSrc),
                        });
                        if (!recovered) setIntroVid1Error(true);
                      }}
                      className={cn(
                        'absolute inset-0 w-full h-full object-cover object-[50%_22%] select-none pointer-events-none transition-opacity duration-500',
                        (isIntroVideo2Active && isIntroVid2Ready) || activeMapMode !== null
                          ? 'opacity-0 pointer-events-none z-[1]'
                          : 'opacity-100 z-[2]'
                      )}
                    />

                    {/* VIDEO 2 (Phát nền lặp vô tận khi bấm vào Giới thiệu bản thân) */}
                    <video
                      id="intro-vid-2"
                      ref={video2Ref}
                      src={heroVideo2PlaySrc}
                      autoPlay={isIntroVideo2Active}
                      loop
                      muted={isVid2Muted}
                      playsInline
                      preload={isIntroVideo2Active ? 'auto' : 'none'}
                      controls={false}
                      disablePictureInPicture
                      controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
                      aria-hidden="true"
                      tabIndex={-1}
                      onLoadedMetadata={(e) => {
                        if (isIntroVideo2ActiveRef.current && e.currentTarget.readyState >= 2) {
                          setIsIntroVid2Ready(true);
                          ensureBgVideoPlaying(e.currentTarget, {
                            muted: isVid2MutedRef.current,
                            autoplay: true,
                            loop: true,
                          });
                        }
                      }}
                      onLoadedData={(e) => {
                        setIsIntroVid2Ready(true);
                        if (isIntroVideo2ActiveRef.current && e.currentTarget.paused) {
                          ensureBgVideoPlaying(e.currentTarget, {
                            muted: isVid2MutedRef.current,
                            autoplay: true,
                            loop: true,
                          });
                        }
                      }}
                      onCanPlay={(e) => {
                        setIsIntroVid2Ready(true);
                        if (isIntroVideo2ActiveRef.current && e.currentTarget.paused) {
                          ensureBgVideoPlaying(e.currentTarget, {
                            muted: isVid2MutedRef.current,
                            autoplay: true,
                            loop: true,
                          });
                        }
                      }}
                      onPlaying={(e) => {
                        setIsIntroVid2Ready(true);
                        if (video1Ref.current && !video1Ref.current.paused) {
                          video1Ref.current.pause();
                        }
                        enforceBgVideoAttributes(e.currentTarget, {
                          muted: isVid2MutedRef.current,
                          autoplay: true,
                          loop: true,
                        });
                      }}
                      onPause={(e) => {
                        if (!isIntroVideo2ActiveRef.current || !isAboutVideoVisibleRef.current) return;
                        if (typeof document !== 'undefined' && document.hidden) return;
                        if (e.currentTarget.seeking) return;
                        ensureBgVideoPlaying(e.currentTarget, {
                          muted: isVid2MutedRef.current,
                          autoplay: true,
                          loop: true,
                        });
                      }}
                      onStalled={(e) => {
                        if (isIntroVideo2ActiveRef.current && e.currentTarget.readyState >= 2 && e.currentTarget.paused) {
                          ensureBgVideoPlaying(e.currentTarget, {
                            muted: isVid2MutedRef.current,
                            autoplay: true,
                            loop: true,
                          });
                        }
                      }}
                      onEnded={(e) => {
                        if (!isIntroVideo2ActiveRef.current) return;
                        restartBgVideoLoop(e.currentTarget, {
                          muted: isVid2MutedRef.current,
                          autoplay: true,
                          loop: true,
                        });
                      }}
                      onError={(e) => {
                        const recovered = tryRecoverMp4VideoError(e.currentTarget, ABOUT_INTRO_VIDEO_2_URL, {
                          muted: isVid2MutedRef.current,
                          autoplay: isIntroVideo2ActiveRef.current,
                          loop: true,
                          onFallbackSrc: (nextSrc) => setHeroVideo2PlaySrc(nextSrc),
                        });
                        if (!recovered && isIntroVideo2ActiveRef.current) {
                          stopAndReturnToVideo1();
                          showToast('Không thể tải Video 2 lúc này — đã quay lại Video 1.');
                        }
                      }}
                      className={cn(
                        'absolute inset-0 w-full h-full object-cover object-[50%_22%] select-none pointer-events-none transition-opacity duration-500',
                        isIntroVideo2Active && isIntroVid2Ready && activeMapMode === null
                          ? 'opacity-100 z-[3]'
                          : 'opacity-0 pointer-events-none z-[1]'
                      )}
                    />

                    {introVid1Error && !isIntroVideo2Active && activeMapMode === null && (
                      <VideoErrorFallback
                        message="Luồng video giới thiệu tạm thời bị gián đoạn. Bấm để thử phát lại."
                        retryLabel="Thử phát lại"
                        onRetry={retryIntroVideo1}
                      />
                    )}

                    {/* BẢN ĐỒ GOOGLE MAPS KHI CLICK VÀO THẺ CƯ TRÚ / TẠM TRÚ */}
                    {activeMapMode !== null && (
                      <div
                        id="intro-map-stage"
                        className="absolute inset-0 z-[15] w-full h-full flex flex-col bg-slate-900 rounded-[var(--radius-card,14px)] overflow-hidden"
                      >
                        <iframe
                          key={activeMapMode}
                          title={`Bản đồ ${MAP_LOCATIONS[activeMapMode].label}`}
                          src={MAP_LOCATIONS[activeMapMode].embedUrl}
                          className="w-full h-full border-0 flex-1"
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                        />

                        {/* Thanh điều khiển Bản đồ góc trên */}
                        <div className="absolute top-3 inset-x-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                          <div className="pointer-events-auto inline-flex items-center gap-1.5 p-1 rounded-full bg-slate-950/85 backdrop-blur-md border border-white/15 shadow-lg">
                            <button
                              type="button"
                              onClick={() => openMapInVideoCard('tam_tru')}
                              className={cn(
                                'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer',
                                activeMapMode === 'tam_tru'
                                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                                  : 'text-slate-200 hover:bg-white/10'
                              )}
                            >
                              <MapPin className="w-3.5 h-3.5 shrink-0" />
                              <span>Tạm trú</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openMapInVideoCard('cu_tru')}
                              className={cn(
                                'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer',
                                activeMapMode === 'cu_tru'
                                  ? 'bg-teal-400 text-slate-950 shadow-sm'
                                  : 'text-slate-200 hover:bg-white/10'
                              )}
                            >
                              <Home className="w-3.5 h-3.5 shrink-0" />
                              <span>Cư trú</span>
                            </button>
                          </div>

                          <div className="pointer-events-auto flex items-center gap-1.5">
                            <a
                              href={MAP_LOCATIONS[activeMapMode].externalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/85 hover:bg-slate-900 text-white text-xs font-bold border border-white/15 backdrop-blur-md shadow-lg no-underline transition-all"
                              title="Mở trên Google Maps"
                            >
                              <span>Google Maps</span>
                              <ExternalLink className="w-3.5 h-3.5 shrink-0 text-cyan-300" />
                            </a>
                            <button
                              type="button"
                              onClick={closeMapInVideoCard}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold border border-white/20 shadow-lg cursor-pointer transition-all"
                              title="Quay lại Video giới thiệu"
                            >
                              <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                              <span>Xem Video</span>
                            </button>
                          </div>
                        </div>

                        {/* Thông tin địa chỉ góc dưới bản đồ */}
                        <div className="absolute bottom-3 inset-x-3 z-20 pointer-events-none flex justify-center">
                          <div className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950/85 backdrop-blur-md border border-white/15 text-white text-xs font-bold shadow-xl max-w-full truncate">
                            {activeMapMode === 'tam_tru' ? (
                              <MapPin className="w-4 h-4 shrink-0 text-cyan-400" />
                            ) : (
                              <Home className="w-4 h-4 shrink-0 text-teal-400" />
                            )}
                            <span className="truncate">
                              {MAP_LOCATIONS[activeMapMode].label}: {MAP_LOCATIONS[activeMapMode].fullAddress}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Lớp phủ tương phản đáy & cụm điều khiển đồng bộ chất liệu */}
                    {activeMapMode === null && (
                      <>
                        <div
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-32 sm:h-36 bg-gradient-to-t from-black/85 via-black/45 to-transparent pointer-events-none z-[5]"
                        />

                        {/* Nhãn trạng thái góc trên trái (ẩn khi Video 1 ở chế độ chờ) */}
                        {(isIntroVideo2Active || !isVid1Muted) && (
                          <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 z-20 pointer-events-none">
                            <VideoStatusBadge
                              id="intro-status-label"
                              isActiveSecondary={isIntroVideo2Active}
                              label={
                                isIntroVideo2Active
                                  ? !isIntroVid2Ready
                                    ? 'Video 2 • Đang tải...'
                                    : isVid2Muted
                                      ? 'Video 2 • Đang tắt âm'
                                      : 'Video 2 • Đang giới thiệu'
                                  : 'Video 1 • Đang bật âm'
                              }
                            />
                          </div>
                        )}

                        {/* HÀNG ĐÁY 1 DÒNG: TEXT BÊN TRÁI · NÚT ĐIỀU KHIỂN BÊN PHẢI */}
                        <div
                          id="intro-video-bottom-bar"
                          className="absolute bottom-3 sm:bottom-4 inset-x-3.5 sm:inset-x-5 z-20 flex flex-row flex-nowrap items-end sm:items-center justify-between gap-2.5 sm:gap-4 pointer-events-none"
                        >
                          <div className="min-w-0 flex-1 text-left">
                            <p className="typo-badge font-semibold tracking-[0.06em] text-sky-200/95 drop-shadow m-0 mb-0.5 truncate">
                              Hồ Sơ Cá Nhân · Interactive Profile
                            </p>
                            <h3 className="typo-h3 sm:text-xl font-extrabold text-white tracking-tight drop-shadow-md m-0 truncate">
                              Giới thiệu Nguyễn Hùng Thái
                            </h3>
                            <p className="typo-caption sm:text-sm text-slate-100/95 mt-0.5 drop-shadow m-0 truncate">
                              Head of CS &amp; CX Operations · 22+ năm kinh nghiệm thực chiến
                            </p>
                          </div>

                          <div className="shrink-0 pointer-events-auto flex items-center justify-end">
                            <VideoControlCapsule
                              groupId={isIntroVideo2Active ? 'btn-group-video-2' : 'btn-group-video-1'}
                              isSecondaryActive={isIntroVideo2Active}
                              isSecondaryReady={isIntroVid2Ready}
                              isMuted={isIntroVideo2Active ? isVid2Muted : isVid1Muted}
                              primaryPlayLabel="Giới thiệu bản thân"
                              secondaryStopLabel="Dừng nghe"
                              loadingLabel="Đang tải..."
                              muteLabel={isIntroVideo2Active ? 'Tắt âm thanh Video 2' : 'Tắt âm thanh Video 1'}
                              unmuteLabel={isIntroVideo2Active ? 'Bật âm thanh Video 2' : 'Bật âm thanh Video 1'}
                              onWarmUp={warmUpIntroVideo2}
                              onToggleMute={isIntroVideo2Active ? toggleVid2Mute : toggleIntroMute}
                              onPlaySecondary={switchToVideo2}
                              onStopSecondary={stopAndReturnToVideo1}
                            />
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* ------------------------------------------------------------------- */}
                {/* THẺ 2: CARD THÔNG TIN CÁ NHÂN & LIÊN HỆ - ĐỊA CHỈ (HỢP NHẤT)        */}
                {/* ------------------------------------------------------------------- */}
                <BentoCard
                  id="about-personal-info-card-right"
                  as="div"
                  variant="info"
                  cardType="info"
                  elevation="elevated"
                  surface={isFlatSoftUi ? (isDark ? 'gradient' : 'solid') : (resolvedTheme.effect.surfaceKind === 'glass' ? 'glass' : 'solid')}
                  accent="blue"
                  disableTilt
                  hasRipple={false}
                  isDarkText={!isDark}
                  data-section-card="true"
                  data-card-surface={resolvedTheme.effect.surfaceKind}
                  style={
                    syncedIntroVideoHeight
                      ? ({
                          '--synced-intro-video-h': `${syncedIntroVideoHeight}px`,
                          height: `${syncedIntroVideoHeight}px`,
                          minHeight: `${syncedIntroVideoHeight}px`,
                          maxHeight: `${syncedIntroVideoHeight}px`,
                        } as React.CSSProperties)
                      : undefined
                  }
                  className={cn(
                    'flex flex-col justify-start gap-2.5 h-full self-stretch md:h-full md:min-h-0 md:max-h-full md:self-stretch min-h-0 overflow-hidden',
                    isFlatSoftUi
                      ? isDark
                        ? 'bg-gradient-to-br from-slate-800 via-gray-800 to-slate-900 text-white'
                        : 'bg-[var(--bg-card)] text-[var(--text-primary)]'
                      : 'text-[var(--text-primary)]'
                  )}
                >
                  <div
                    className="about-card-header flex items-center justify-between gap-2 pb-2 border-b shrink-0 min-w-0"
                    style={{
                      borderColor: 'var(--surface-tertiary-border, var(--border-subcard, rgba(148, 163, 184, 0.22)))',
                    }}
                  >
                    <div
                      className="card-header-sync flex items-center gap-2 min-w-0"
                      data-card-accent="blue"
                    >
                      <User className="w-5 h-5 shrink-0" />
                      <h2
                        data-card-title="true"
                        className="bento-unified-title card-title-synced font-bold leading-tight truncate m-0"
                      >
                        Thông tin Cá nhân
                      </h2>
                    </div>
                  </div>

                  <div
                    id="about-personal-bento-grid"
                    data-view-mode="bento-grid-card"
                    className="about-info-grid about-personal-bento-grid grid grid-cols-6 gap-2.5 w-full min-w-0 flex-1 min-h-0 overflow-y-auto overflow-x-hidden glass-scrollbar pr-0.5 content-start items-start relative z-10"
                  >
                    {personalBentoItems.map((item) => {
                      const IconComp = item.icon;
                      const isMapTile = item.hint === 'map';
                      const isMapActive =
                        (item.id === 'tam_tru' && activeMapMode === 'tam_tru') ||
                        (item.id === 'cu_tru' && activeMapMode === 'cu_tru');

                      const tileContent = (
                        <>
                          <IconComp
                            aria-hidden="true"
                            className={cn(
                              'w-10 h-10 absolute -bottom-2 -right-2 opacity-[0.09] pointer-events-none transition-transform duration-300 group-hover/info-tile:scale-110',
                              item.iconCls
                            )}
                          />
                          <div className="relative z-10 flex items-center justify-between gap-1.5 min-w-0">
                            <div
                              className="subcard-header-sync flex items-center gap-1.5 min-w-0"
                              data-subcard-accent={item.accent}
                            >
                              <IconComp className="w-4 h-4 shrink-0" />
                              <span
                                data-subcard-title="true"
                                className="about-info-title subcard-title-synced bento-unified-title font-bold truncate"
                              >
                                {item.label}
                              </span>
                            </div>
                            {item.hint === 'link' ? (
                              <ExternalLink
                                className="w-3.5 h-3.5 shrink-0 opacity-65 group-hover/info-tile:opacity-100 transition-opacity"
                                style={{ color: 'var(--subcard-accent-color)' }}
                              />
                            ) : isMapTile ? (
                              <MapPin
                                className="w-3.5 h-3.5 shrink-0 opacity-80 group-hover/info-tile:opacity-100 transition-opacity"
                                style={{ color: 'var(--subcard-accent-color)' }}
                              />
                            ) : item.hint === 'copy' ? (
                              <Copy
                                className="w-3.5 h-3.5 shrink-0 opacity-65 group-hover/info-tile:opacity-100 transition-opacity"
                                style={{ color: 'var(--subcard-accent-color)' }}
                              />
                            ) : null}
                          </div>
                          <div className="relative z-10 about-chip-value font-bold leading-snug tabular-nums text-[var(--text-primary)] mt-auto pt-1">
                            {item.value}
                          </div>
                        </>
                      );

                      const commonClass = cn(
                        'about-info-chip about-bento-tile sub-card group/info-tile relative overflow-hidden flex flex-col justify-start gap-1.5 p-3 rounded-[var(--subcard-radius,14px)] border cursor-pointer min-w-0 h-auto self-start transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-1',
                        item.chipCls
                      );

                      if ('href' in item && item.href) {
                        return (
                          <a
                            key={item.id}
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-subcard="true"
                            data-card-level="3"
                            data-bento-accent={item.accent}
                            data-subcard-accent={item.accent}
                            data-interactive="true"
                            data-bento-span={item.bentoSpan}
                            data-chip-group={item.group}
                            style={{ '--bento-mobile-order': item.mobileOrder } as React.CSSProperties}
                            onClick={() => item.action?.()}
                            title={`${item.label}: ${item.value}`}
                            className={cn(commonClass, 'no-underline')}
                          >
                            {tileContent}
                          </a>
                        );
                      }

                      return (
                        <div
                          key={item.id}
                          role="button"
                          tabIndex={0}
                          onClick={item.action}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              item.action();
                            }
                          }}
                          data-subcard="true"
                          data-card-level="3"
                          data-bento-accent={item.accent}
                          data-subcard-accent={item.accent}
                          data-interactive="true"
                          data-bento-span={item.bentoSpan}
                          data-chip-group={item.group}
                          data-map-active={isMapActive ? 'true' : undefined}
                          style={{ '--bento-mobile-order': item.mobileOrder } as React.CSSProperties}
                          title={
                            isMapTile
                              ? `${item.label}: ${item.value} (Nhấn để xem Bản đồ bên Card Video)`
                              : `${item.label}: ${item.value}`
                          }
                          className={commonClass}
                        >
                          {tileContent}
                        </div>
                      );
                    })}
                  </div>
                </BentoCard>
              </div>
          </div>

          {/* ===================================================================== */}
          {/* CARD CHÍNH 2: VIEW CARD 2 CỘT (GIỚI THIỆU + TRỤ CỘT + GIÁ TRỊ + TRIẾT LÝ) */}
          {/* ===================================================================== */}
          <div
            id="about-intro-card-2"
            data-main-card="true"
            data-shell-surface="main"
            data-floating-surface="main"
            data-card-level="1"
            data-card-type="hero"
            data-card-surface="glass"
            data-card-elevation="floating"
            data-card-interaction="static"
            data-active-slide={activeCardIndex === 1 ? 'true' : 'false'}
            data-element-name="Thẻ chính Giới thiệu 2"
            data-element-type="card"
            data-element-page="about"
            data-element-parent="about-cards-track"
            onClickCapture={(e) => {
              if (activeCardIndex !== 1) {
                e.preventDefault();
                e.stopPropagation();
                SoundEngine.playTap();
                scrollToAboutCard(1);
              }
            }}
            title={activeCardIndex !== 1 ? 'Xem Thẻ chính Giới thiệu 2' : undefined}
            style={aboutMainCardStyle}
            className={cn(
              'floating-glass-surface floating-surface--main bento-app-root relative z-10 shrink-0 flex flex-col justify-start overflow-hidden font-play text-left text-[var(--text-primary)] antialiased selection:bg-purple-500 selection:text-white transition-opacity duration-200',
              activeCardIndex === 1 ? 'opacity-100' : 'cursor-pointer opacity-70 hover:opacity-95'
            )}
          >
            <div
              id="about-intro-card-2-scroll-viewport"
              data-no-wheel-horizontal="true"
              className={cn(
                'main-card-scroll-viewport w-full h-full flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3.5 items-stretch content-start overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y no-scrollbar box-border',
                activeCardIndex !== 1 && 'pointer-events-none select-none'
              )}
            >
                <PageBannerCard
                  id="about-hero-banner"
                  pageKey="about"
                  elementName="Banner card Giới thiệu cá nhân"
                  icon="user-round"
                  title={
                    language === 'en'
                      ? 'Executive Expert Career Profile'
                      : 'Hồ sơ chuyên gia'
                  }
                  quote={
                    language === 'en'
                      ? 'Excellence in operations, empathy at every touchpoint ♡'
                      : 'Chuẩn mực trong vận hành, tận tâm trong từng điểm chạm ♡'
                  }
                  badges={[
                    { icon: 'briefcase', label: language === 'en' ? 'Head of CS & CX' : 'Trưởng phòng CSKH & CX' },
                    { icon: 'map-pin', label: 'TP. Hồ Chí Minh' },
                  ]}
                  className="col-span-1 md:col-span-2 lg:col-span-12"
                />

                {/* ------------------------------------------------------------------- */}

                {/* THẺ 3: CARD GIỚI THIỆU BẢN THÂN CHUYÊN GIA                          */}
                {/* ------------------------------------------------------------------- */}
                <BentoCard
                  id="about-career-goal-card"
                  as="div"
                  variant={isFlatSoftUi && isDark ? 'gradient' : 'info'}
                  cardType="info"
                  elevation="elevated"
                  surface={isFlatSoftUi ? (isDark ? 'gradient' : 'solid') : (resolvedTheme.effect.surfaceKind === 'glass' ? 'glass' : 'solid')}
                  accent="purple"
                  disableTilt
                  hasRipple={false}
                  isDarkText={!isDark}
                  data-section-card="true"
                  data-card-surface={resolvedTheme.effect.surfaceKind}
                  className={cn(
                    'md:col-span-1 lg:col-span-6 h-full min-h-0 self-stretch flex flex-col justify-start gap-3 relative overflow-hidden',
                    isFlatSoftUi
                      ? isDark
                        ? 'bg-gradient-to-br from-purple-600 via-purple-700 to-indigo-900 text-white'
                        : 'bg-[var(--bg-card)] text-[var(--text-primary)]'
                      : 'text-[var(--text-primary)]'
                  )}
                >
                  <div
                    className={cn(
                      'about-card-header relative z-10 flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b',
                      isFlatSoftUi && isDark
                        ? 'border-white/15'
                        : 'border-[var(--surface-tertiary-border,var(--border-subcard))]'
                    )}
                  >
                    <div
                      className="card-header-sync flex items-center gap-2 min-w-0"
                      data-card-accent="purple"
                    >
                      <User className="w-5 h-5 shrink-0" />
                      <h3
                        data-card-title="true"
                        className="bento-unified-title card-title-synced m-0"
                      >
                        Giới thiệu bản thân
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={cn(
                          'about-chip-label font-bold uppercase px-2.5 py-1 rounded-full border',
                          isDark
                            ? 'bg-purple-950/60 border-purple-300/30 text-purple-100'
                            : 'bg-purple-100/90 border-purple-200 text-purple-800'
                        )}
                      >
                        22+ Năm CX
                      </span>
                    </div>
                  </div>

                  <div className="relative z-10 flex-1 flex items-center">
                    <p
                      className={cn(
                        'text-sm sm:about-lead-paragraph leading-relaxed',
                        isDark ? 'text-purple-100' : 'text-[var(--text-primary)]'
                      )}
                    >
                      Một chuyên gia dịch vụ khách hàng với hơn{' '}
                      <strong
                        className={cn(
                          'font-bold',
                          isDark ? 'text-white' : 'text-purple-800'
                        )}
                      >
                        22 năm kinh nghiệm
                      </strong>{' '}
                      thực chiến. Với tôi, Chăm Sóc Khách Hàng không chỉ là phục vụ, mà là sự đồng
                      hành. Mỗi cuộc trò chuyện, mỗi khoảnh khắc, dù là nhỏ nhất, đều là một cơ hội
                      quý giá để lắng nghe, để thấu hiểu, và để tạo ra những trải nghiệm vượt trên
                      cả sự mong đợi.
                    </p>
                  </div>
                </BentoCard>

                {/* ------------------------------------------------------------------- */}
                {/* THẺ 4: CARD TRỤ CỘT VẬN HÀNH (3 Ô CON MÀU SẮC TƯƠNG ỨNG)            */}
                {/* ------------------------------------------------------------------- */}
                <BentoCard
                  id="about-operating-pillars-card"
                  as="div"
                  variant="info"
                  cardType="nested"
                  elevation="elevated"
                  surface={isFlatSoftUi ? (isDark ? 'gradient' : 'solid') : (resolvedTheme.effect.surfaceKind === 'glass' ? 'glass' : 'solid')}
                  accent="cyan"
                  disableTilt
                  hasRipple={false}
                  isDarkText={!isDark}
                  data-section-card="true"
                  data-card-surface={resolvedTheme.effect.surfaceKind}
                  className={cn(
                    'md:col-span-1 lg:col-span-6 h-full min-h-0 self-stretch flex flex-col justify-start gap-3 relative overflow-hidden',
                    isFlatSoftUi
                      ? isDark
                        ? 'bg-gray-800/90 backdrop-blur-md text-white'
                        : 'bg-[var(--bg-card)] text-[var(--text-primary)]'
                      : 'text-[var(--text-primary)]'
                  )}
                >
                  <div
                    className={cn(
                      'flex items-center justify-between pb-2.5 border-b',
                      isFlatSoftUi && isDark
                        ? 'border-white/10'
                        : 'border-[var(--surface-tertiary-border,var(--border-subcard))]'
                    )}
                  >
                    <div
                      className="card-header-sync flex items-center gap-2 min-w-0"
                      data-card-accent="cyan"
                    >
                      <Target className="w-5 h-5 shrink-0" />
                      <h3
                        data-card-title="true"
                        className="bento-unified-title card-title-synced m-0"
                      >
                        Trụ cột vận hành
                      </h3>
                    </div>
                  </div>

                  <div className="about-triplet-grid flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 items-stretch content-stretch min-w-0">
                    {/* Pillar 1: Hiệu Quả */}
                    <div
                      data-subcard="true"
                      data-pillar-slot="1"
                      data-card-level="3"
                      onMouseEnter={() => setHoveredPillarOrValue('pillar-1')}
                      onMouseLeave={() => setHoveredPillarOrValue(null)}
                      className={cn(
                        'about-triplet-item h-full min-h-0 self-stretch rounded-xl p-3 border shadow-md flex flex-col justify-between relative overflow-hidden min-w-0',
                        isDark
                          ? 'bg-gradient-to-br from-cyan-600/35 to-blue-900/55 border-cyan-400/30'
                          : 'bg-gradient-to-br from-cyan-50 to-sky-100/85 border-cyan-200',
                        isPillarHighlighted('pillar-1')
                          ? isDark
                            ? 'ring-2 ring-cyan-300'
                            : 'ring-2 ring-cyan-500'
                          : ''
                      )}
                    >
                      <BarChart3
                        aria-hidden="true"
                        className={cn(
                          'w-16 h-16 absolute -bottom-2 -right-2 opacity-15 pointer-events-none',
                          isDark ? 'text-cyan-300' : 'text-cyan-600'
                        )}
                      />
                      <div className="relative z-10 flex flex-col justify-between h-full flex-1 gap-1.5 min-w-0">
                        <div className="flex flex-col gap-1.5 min-w-0">
                          <div
                            className="subcard-header-sync flex items-center gap-1.5 min-w-0"
                            data-subcard-accent="cyan"
                          >
                            <BarChart3 className="w-4 h-4 shrink-0" />
                            <h4
                              data-subcard-title="true"
                              className="bento-unified-title subcard-title-synced break-words min-w-0 m-0"
                            >
                              Hiệu quả vận hành
                            </h4>
                          </div>
                          <span
                            className={cn(
                              'about-triplet-subtitle subcard-subtitle-text font-bold',
                              isDark ? 'text-cyan-200' : 'text-cyan-700'
                            )}
                          >
                            Tối ưu &amp; Kết quả
                          </span>
                        </div>
                        <p
                          className={cn(
                            'subcard-body-text leading-relaxed mt-auto pt-1',
                            isDark ? 'text-cyan-50/90' : 'text-[var(--text-secondary)]'
                          )}
                        >
                          Chuẩn hóa SLAs, tối ưu hiệu suất quy trình và tạo kết quả đo lường rõ ràng.
                        </p>
                      </div>
                    </div>

                    {/* Pillar 2: Nhân Văn */}
                    <div
                      data-subcard="true"
                      data-pillar-slot="2"
                      data-card-level="3"
                      onMouseEnter={() => setHoveredPillarOrValue('pillar-2')}
                      onMouseLeave={() => setHoveredPillarOrValue(null)}
                      className={cn(
                        'about-triplet-item h-full min-h-0 self-stretch rounded-xl p-3 border shadow-md flex flex-col justify-between relative overflow-hidden min-w-0',
                        isDark
                          ? 'bg-gradient-to-br from-rose-600/35 via-pink-800/45 to-purple-900/55 border-rose-400/30'
                          : 'bg-gradient-to-br from-rose-50 to-pink-100/85 border-rose-200',
                        isPillarHighlighted('pillar-2')
                          ? isDark
                            ? 'ring-2 ring-pink-300'
                            : 'ring-2 ring-rose-500'
                          : ''
                      )}
                    >
                      <Heart
                        aria-hidden="true"
                        className={cn(
                          'w-16 h-16 absolute -bottom-2 -right-2 opacity-15 pointer-events-none',
                          isDark ? 'text-rose-300' : 'text-rose-600'
                        )}
                      />
                      <div className="relative z-10 flex flex-col justify-between h-full flex-1 gap-1.5 min-w-0">
                        <div className="flex flex-col gap-1.5 min-w-0">
                          <div
                            className="subcard-header-sync flex items-center gap-1.5 min-w-0"
                            data-subcard-accent="rose"
                          >
                            <Heart className="w-4 h-4 shrink-0" />
                            <h4
                              data-subcard-title="true"
                              className="bento-unified-title subcard-title-synced break-words min-w-0 m-0"
                            >
                              Nhân văn con người
                            </h4>
                          </div>
                          <span
                            className={cn(
                              'about-triplet-subtitle subcard-subtitle-text font-bold',
                              isDark ? 'text-rose-200' : 'text-rose-700'
                            )}
                          >
                            Đồng cảm &amp; Thấu hiểu
                          </span>
                        </div>
                        <p
                          className={cn(
                            'subcard-body-text leading-relaxed mt-auto pt-1',
                            isDark ? 'text-rose-50/90' : 'text-slate-700'
                          )}
                        >
                          Lắng nghe chân thành, phục vụ từ tâm và lấy con người làm trọng tâm.
                        </p>
                      </div>
                    </div>

                    {/* Pillar 3: Bền Vững */}
                    <div
                      data-subcard="true"
                      data-pillar-slot="3"
                      data-card-level="3"
                      onMouseEnter={() => setHoveredPillarOrValue('pillar-3')}
                      onMouseLeave={() => setHoveredPillarOrValue(null)}
                      className={cn(
                        'about-triplet-item h-full min-h-0 self-stretch rounded-xl p-3 border shadow-md flex flex-col justify-between relative overflow-hidden min-w-0',
                        isDark
                          ? 'bg-gradient-to-br from-emerald-600/35 to-teal-900/55 border-emerald-400/30'
                          : 'bg-gradient-to-br from-emerald-50 to-teal-100/85 border-emerald-200',
                        isPillarHighlighted('pillar-3')
                          ? isDark
                            ? 'ring-2 ring-emerald-300'
                            : 'ring-2 ring-emerald-500'
                          : ''
                      )}
                    >
                      <Leaf
                        aria-hidden="true"
                        className={cn(
                          'w-16 h-16 absolute -bottom-2 -right-2 opacity-15 pointer-events-none',
                          isDark ? 'text-emerald-300' : 'text-emerald-600'
                        )}
                      />
                      <div className="relative z-10 flex flex-col justify-between h-full flex-1 gap-1.5 min-w-0">
                        <div className="flex flex-col gap-1.5 min-w-0">
                          <div
                            className="subcard-header-sync flex items-center gap-1.5 min-w-0"
                            data-subcard-accent="emerald"
                          >
                            <Leaf className="w-4 h-4 shrink-0" />
                            <h4
                              data-subcard-title="true"
                              className="bento-unified-title subcard-title-synced break-words min-w-0 m-0"
                            >
                              Bền vững dài hạn
                            </h4>
                          </div>
                          <span
                            className={cn(
                              'about-triplet-subtitle subcard-subtitle-text font-bold',
                              isDark ? 'text-emerald-200' : 'text-emerald-700'
                            )}
                          >
                            Giá trị &amp; Tin cậy
                          </span>
                        </div>
                        <p
                          className={cn(
                            'subcard-body-text leading-relaxed mt-auto pt-1',
                            isDark ? 'text-emerald-50/90' : 'text-slate-700'
                          )}
                        >
                          Xây dựng niềm tin vững bền, bảo chứng chất lượng và đồng hành lâu dài.
                        </p>
                      </div>
                    </div>
                  </div>
                </BentoCard>

                {/* ------------------------------------------------------------------- */}
                {/* THẺ 5: CARD GIÁ TRỊ CỐT LÕI (3 Ô CON MÀU SẮC TƯƠNG ỨNG)             */}
                {/* ------------------------------------------------------------------- */}
                <BentoCard
                  id="about-core-values-card"
                  as="div"
                  variant="info"
                  cardType="nested"
                  elevation="elevated"
                  surface={isFlatSoftUi ? (isDark ? 'gradient' : 'solid') : (resolvedTheme.effect.surfaceKind === 'glass' ? 'glass' : 'solid')}
                  accent="amber"
                  disableTilt
                  hasRipple={false}
                  isDarkText={!isDark}
                  data-section-card="true"
                  data-card-surface={resolvedTheme.effect.surfaceKind}
                  className={cn(
                    'md:col-span-1 lg:col-span-6 h-full min-h-0 self-stretch flex flex-col justify-start gap-3 relative overflow-hidden',
                    isFlatSoftUi
                      ? isDark
                        ? 'bg-gray-800/90 backdrop-blur-md text-white'
                        : 'bg-[var(--bg-card)] text-[var(--text-primary)]'
                      : 'text-[var(--text-primary)]'
                  )}
                >
                  <div
                    className={cn(
                      'flex items-center justify-between pb-2.5 border-b',
                      isFlatSoftUi && isDark
                        ? 'border-white/10'
                        : 'border-[var(--surface-tertiary-border,var(--border-subcard))]'
                    )}
                  >
                    <div
                      className="card-header-sync flex items-center gap-2 min-w-0"
                      data-card-accent="amber"
                    >
                      <Star className="w-5 h-5 fill-current shrink-0" />
                      <h3
                        data-card-title="true"
                        className="bento-unified-title card-title-synced m-0"
                      >
                        Giá trị cốt lõi
                      </h3>
                    </div>
                  </div>

                  <div className="about-triplet-grid flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 items-stretch content-stretch min-w-0">
                    {/* Core Value 1: Tận tâm trách nhiệm */}
                    <div
                      data-subcard="true"
                      data-value-slot="1"
                      data-card-level="3"
                      onMouseEnter={() => setHoveredPillarOrValue('val-1')}
                      onMouseLeave={() => setHoveredPillarOrValue(null)}
                      onClick={() =>
                        showToast('Giá trị 01: Tận tâm trách nhiệm - Dốc trọn tâm sức', 'success')
                      }
                      className={cn(
                        'about-triplet-item h-full min-h-0 self-stretch rounded-xl p-3 border shadow-md flex flex-col justify-between relative overflow-hidden cursor-pointer min-w-0',
                        isDark
                          ? 'bg-gradient-to-br from-amber-500/35 via-orange-600/45 to-amber-950/60 border-amber-400/35'
                          : 'bg-gradient-to-br from-amber-50 to-orange-100/85 border-amber-200',
                        isValueHighlighted('val-1')
                          ? isDark
                            ? 'ring-2 ring-amber-300'
                            : 'ring-2 ring-amber-500'
                          : ''
                      )}
                    >
                      <Award
                        aria-hidden="true"
                        className={cn(
                          'w-16 h-16 absolute -bottom-2 -right-2 opacity-15 pointer-events-none',
                          isDark ? 'text-amber-300' : 'text-amber-600'
                        )}
                      />
                      <div className="relative z-10 flex flex-col justify-between h-full flex-1 gap-1.5 min-w-0">
                        <div className="flex flex-col gap-1.5 min-w-0">
                          <div
                            className="subcard-header-sync flex items-center gap-1.5 min-w-0"
                            data-subcard-accent="amber"
                          >
                            <Award className="w-4 h-4 shrink-0" />
                            <h4
                              data-subcard-title="true"
                              className="bento-unified-title subcard-title-synced break-words min-w-0 m-0"
                            >
                              Tận tâm trách nhiệm
                            </h4>
                          </div>
                          <span
                            className={cn(
                              'about-triplet-subtitle subcard-subtitle-text font-bold',
                              isDark ? 'text-amber-200' : 'text-amber-700'
                            )}
                          >
                            Trách nhiệm &amp; Hết lòng
                          </span>
                        </div>
                        <p
                          className={cn(
                            'subcard-body-text leading-relaxed mt-auto pt-1',
                            isDark ? 'text-amber-50/90' : 'text-slate-700'
                          )}
                        >
                          Dốc trọn tâm sức, chăm chút tỉ mỉ từng trải nghiệm khách hàng với tinh thần
                          phụng sự cao nhất.
                        </p>
                      </div>
                    </div>

                    {/* Core Value 2: Kịp thời nhanh nhạy */}
                    <div
                      data-subcard="true"
                      data-value-slot="2"
                      data-card-level="3"
                      onMouseEnter={() => setHoveredPillarOrValue('val-2')}
                      onMouseLeave={() => setHoveredPillarOrValue(null)}
                      onClick={() =>
                        showToast('Giá trị 02: Kịp Thời - Nhanh nhạy & Đúng lúc', 'success')
                      }
                      className={cn(
                        'about-triplet-item h-full min-h-0 self-stretch rounded-xl p-3 border shadow-md flex flex-col justify-between relative overflow-hidden cursor-pointer min-w-0',
                        isDark
                          ? 'bg-gradient-to-br from-pink-600/35 to-purple-900/55 border-pink-400/35'
                          : 'bg-gradient-to-br from-pink-50 to-fuchsia-100/85 border-pink-200',
                        isValueHighlighted('val-2')
                          ? isDark
                            ? 'ring-2 ring-pink-300'
                            : 'ring-2 ring-pink-500'
                          : ''
                      )}
                    >
                      <Clock
                        aria-hidden="true"
                        className={cn(
                          'w-16 h-16 absolute -bottom-2 -right-2 opacity-15 pointer-events-none',
                          isDark ? 'text-pink-300' : 'text-pink-600'
                        )}
                      />
                      <div className="relative z-10 flex flex-col justify-between h-full flex-1 gap-1.5 min-w-0">
                        <div className="flex flex-col gap-1.5 min-w-0">
                          <div
                            className="subcard-header-sync flex items-center gap-1.5 min-w-0"
                            data-subcard-accent="pink"
                          >
                            <Clock className="w-4 h-4 shrink-0" />
                            <h4
                              data-subcard-title="true"
                              className="bento-unified-title subcard-title-synced break-words min-w-0 m-0"
                            >
                              Kịp thời nhanh nhạy
                            </h4>
                          </div>
                          <span
                            className={cn(
                              'about-triplet-subtitle subcard-subtitle-text font-bold',
                              isDark ? 'text-pink-200' : 'text-pink-700'
                            )}
                          >
                            Tốc độ &amp; Đúng lúc
                          </span>
                        </div>
                        <p
                          className={cn(
                            'subcard-body-text leading-relaxed mt-auto pt-1',
                            isDark ? 'text-pink-50/90' : 'text-slate-700'
                          )}
                        >
                          Phản ứng nhanh chóng, đồng hành đúng thời điểm để giải quyết triệt để mọi vướng
                          mắc.
                        </p>
                      </div>
                    </div>

                    {/* Core Value 3: Đồng cảm chân thành */}
                    <div
                      data-subcard="true"
                      data-value-slot="3"
                      data-card-level="3"
                      onMouseEnter={() => setHoveredPillarOrValue('val-3')}
                      onMouseLeave={() => setHoveredPillarOrValue(null)}
                      onClick={() =>
                        showToast('Giá trị 03: Đồng Cảm Chân Thành - Lắng nghe & Thấu cảm', 'success')
                      }
                      className={cn(
                        'about-triplet-item h-full min-h-0 self-stretch rounded-xl p-3 border shadow-md flex flex-col justify-between relative overflow-hidden cursor-pointer min-w-0',
                        isDark
                          ? 'bg-gradient-to-br from-violet-600/35 to-fuchsia-900/55 border-violet-400/35'
                          : 'bg-gradient-to-br from-violet-50 to-purple-100/85 border-violet-200',
                        isValueHighlighted('val-3')
                          ? isDark
                            ? 'ring-2 ring-purple-300'
                            : 'ring-2 ring-violet-500'
                          : ''
                      )}
                    >
                      <HeartHandshake
                        aria-hidden="true"
                        className={cn(
                          'w-16 h-16 absolute -bottom-2 -right-2 opacity-15 pointer-events-none',
                          isDark ? 'text-violet-300' : 'text-violet-600'
                        )}
                      />
                      <div className="relative z-10 flex flex-col justify-between h-full flex-1 gap-1.5 min-w-0">
                        <div className="flex flex-col gap-1.5 min-w-0">
                          <div
                            className="subcard-header-sync flex items-center gap-1.5 min-w-0"
                            data-subcard-accent="violet"
                          >
                            <HeartHandshake className="w-4 h-4 shrink-0" />
                            <h4
                              data-subcard-title="true"
                              className="bento-unified-title subcard-title-synced break-words min-w-0 m-0"
                            >
                              Đồng cảm chân thành
                            </h4>
                          </div>
                          <span
                            className={cn(
                              'about-triplet-subtitle subcard-subtitle-text font-bold',
                              isDark ? 'text-violet-200' : 'text-violet-700'
                            )}
                          >
                            Lắng nghe &amp; Thấu cảm
                          </span>
                        </div>
                        <p
                          className={cn(
                            'subcard-body-text leading-relaxed mt-auto pt-1',
                            isDark ? 'text-violet-50/90' : 'text-slate-700'
                          )}
                        >
                          Đặt trọn trái tim để lắng nghe, thấu hiểu cảm xúc và kết nối sâu sắc với từng
                          khách hàng.
                        </p>
                      </div>
                    </div>
                  </div>
                </BentoCard>

                {/* ------------------------------------------------------------------- */}
                {/* THẺ 6: CARD TRIẾT LÝ TẦM NHÌN & CÂU NÓI HAY                         */}
                {/* ------------------------------------------------------------------- */}
                <BentoCard
                  id="about-philosophy-card"
                  as="div"
                  variant={isFlatSoftUi && isDark ? 'gradient' : 'info'}
                  cardType="info"
                  elevation="elevated"
                  surface={isFlatSoftUi ? (isDark ? 'gradient' : 'solid') : (resolvedTheme.effect.surfaceKind === 'glass' ? 'glass' : 'solid')}
                  accent="purple"
                  disableTilt
                  hasRipple={false}
                  isDarkText={!isDark}
                  data-section-card="true"
                  data-card-surface={resolvedTheme.effect.surfaceKind}
                  className={cn(
                    'md:col-span-1 lg:col-span-6 h-full min-h-0 self-stretch flex flex-col justify-start gap-3 relative overflow-hidden',
                    isFlatSoftUi
                      ? isDark
                        ? 'bg-gradient-to-br from-violet-800 via-purple-900 to-slate-900 text-white'
                        : 'bg-[var(--bg-card)] text-[var(--text-primary)]'
                      : 'text-[var(--text-primary)]'
                  )}
                >
                  <div
                    className={cn(
                      'about-card-header relative z-10 flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b',
                      isFlatSoftUi && isDark
                        ? 'border-white/10'
                        : 'border-[var(--surface-tertiary-border,var(--border-subcard))]'
                    )}
                  >
                    <div
                      className="card-header-sync flex items-center gap-2 min-w-0"
                      data-card-accent="amber"
                    >
                      <Target className="w-5 h-5 shrink-0" />
                      <h3
                        data-card-title="true"
                        className="bento-unified-title card-title-synced m-0"
                      >
                        Triết lý tầm nhìn
                      </h3>
                    </div>
                  </div>

                  <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-2 py-2 gap-2.5">
                    <div
                      className={cn(
                        'w-9 h-9 rounded-full border flex items-center justify-center shadow-xs',
                        isDark
                          ? 'bg-amber-400/15 border-amber-300/30'
                          : 'bg-amber-100 border-amber-200'
                      )}
                    >
                      <Quote
                        className={cn(
                          'w-4 h-4 shrink-0',
                          isDark ? 'text-amber-300' : 'text-amber-700'
                        )}
                      />
                    </div>
                    <blockquote
                      className={cn(
                        'text-sm sm:about-lead-paragraph font-bold italic leading-relaxed',
                        isDark ? 'text-white' : 'text-[var(--text-primary)]'
                      )}
                    >
                      “Tôi luôn nỗ lực để mang lại sản phẩm, dịch vụ chất lượng cao với chi phí hợp lý.
                      Và trên hết, để mỗi khách hàng cảm nhận được một điều đơn giản mà rất lớn: họ luôn
                      được lắng nghe.”
                    </blockquote>
                  </div>
                </BentoCard>
            </div>
          </div>
        </div>
      </div>

      {/* NÚT TRÒN ĐIỀU HƯỚNG TRÁI / PHẢI */}
      {!canShowSidePeek && (
        <div
          aria-label="Điều hướng thẻ ngang Giới thiệu"
          className="pointer-events-none absolute inset-0 z-30"
          style={{ position: 'absolute', inset: 0 }}
        >
          {activeCardIndex > 0 && (
            <button
              type="button"
              id="about-nav-left-btn"
              onClick={handlePrevAboutCard}
              aria-label="Thẻ trước"
              title={`Thẻ trước (${activeCardIndex}/${ABOUT_SLIDES.length})`}
              className="pointer-events-auto absolute top-1/2 -translate-y-1/2 left-2 w-10 h-10 rounded-full bg-[var(--bg-nav-arrow,var(--bg-card))] text-[var(--text-nav-arrow,var(--text-primary))] border border-[var(--border-nav-arrow,var(--border-subcard))] shadow-[var(--shadow-nav-arrow,0_6px_20px_rgba(15,23,42,0.22))] backdrop-blur-md flex items-center justify-center cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
            >
              <WebIcon name="chevron-left" className="w-5 h-5" />
            </button>
          )}
          {activeCardIndex < ABOUT_SLIDES.length - 1 && (
            <button
              type="button"
              id="about-nav-right-btn"
              onClick={handleNextAboutCard}
              aria-label="Thẻ tiếp theo"
              title={`Thẻ tiếp theo (${activeCardIndex + 2}/${ABOUT_SLIDES.length})`}
              className="pointer-events-auto absolute top-1/2 -translate-y-1/2 right-2 w-10 h-10 rounded-full bg-[var(--bg-nav-arrow,var(--bg-card))] text-[var(--text-nav-arrow,var(--text-primary))] border border-[var(--border-nav-arrow,var(--border-subcard))] shadow-[var(--shadow-nav-arrow,0_6px_20px_rgba(15,23,42,0.22))] backdrop-blur-md flex items-center justify-center cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
            >
              <WebIcon name="chevron-right" className="w-5 h-5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export const AboutView = memo(AboutViewComponent);
export default AboutView;
