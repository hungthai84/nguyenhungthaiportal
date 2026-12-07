import React, { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo, memo } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/context/LanguageContext';
import { BentoCard } from '@/components/ui/BentoCard';
import { WebIcon, createFaIcon } from '@/components/ui/WebIcon';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { resolveTheme } from '@/config/ui/themeResolver';

const Sparkles = createFaIcon('sparkles');
const Play = createFaIcon('play');
const MapPin = createFaIcon('map-pin');
const Home = createFaIcon('home');
const Mail = createFaIcon('mail');
const Phone = createFaIcon('phone');
const Globe = createFaIcon('globe');
const Volume2 = createFaIcon('volume-2');
const VolumeX = createFaIcon('volume-x');
const X = createFaIcon('x');
const Target = createFaIcon('target');
const User = createFaIcon('user');
const BarChart3 = createFaIcon('bar-chart-3');
const Heart = createFaIcon('heart');
const Leaf = createFaIcon('leaf');
const Star = createFaIcon('star');
const Award = createFaIcon('award');
const Clock = createFaIcon('clock');
const HeartHandshake = createFaIcon('heart-handshake');
const Navigation = createFaIcon('navigation');
const Bot = createFaIcon('bot');
const Calendar = createFaIcon('calendar');
const Building2 = createFaIcon('building-2');
const ExternalLink = createFaIcon('external-link');
const Quote = createFaIcon('quote');
const UserCheck = createFaIcon('user-check');
const CheckCircle = createFaIcon('check-circle');
const Info = createFaIcon('info');
const Maximize2 = createFaIcon('maximize-2');
const Copy = createFaIcon('copy');
import { evaluateOverallLayoutTypography } from '@/config/typographyScale';
import {
  enforceBgVideoAttributes,
  ensureBgVideoPlaying,
  restartBgVideoLoop,
} from '@/utils/videoPlayback';

const ABOUT_CARD_GAP_PX = 10;
const ABOUT_SLIDES = [
  { idx: 0, label: 'Giới thiệu 1' },
  { idx: 1, label: 'Giới thiệu 2' },
] as const;

// ============================================================================
// 1. DỮ LIỆU GỐC (GIỮ NGUYÊN 100% DATA CỦA CHUYÊN GIA NGUYỄN HÙNG THÁI)
// ============================================================================

const ABOUT_VIDEO_1_STREAM_URL =
  'https://cdn.scena.ai/project/8606/e48a67884f3a52e8a68cf06b97979f3b22835ec92bf466a058c0d78da97c83b0.mp4';
const ABOUT_VIDEO_2_STREAM_URL =
  'https://cdn.scena.ai/project/9626/42eba857297b415c8be72327102671129b5ebbdbaab55ac9eb6897411b4bdeda.mp4';

const ABOUT_PROFILE_STATS = [
  {
    id: 'experience',
    icon: Calendar,
    labelVi: 'Kinh nghiệm CX & CS',
    metric: '22+',
    unitVi: 'Năm',
    color: '#38bdf8',
    desc: 'Hơn hai thập kỷ trực tiếp điều hành, thiết lập quy chuẩn và nâng cấp dịch vụ.',
  },
  {
    id: 'scale',
    icon: Building2,
    labelVi: 'Quy mô lớn',
    metric: '8+',
    unitVi: 'Môi trường',
    color: '#c084fc',
    desc: 'Từng quản lý và xây dựng hệ thống tại hơn 8 tập đoàn, doanh nghiệp quy mô lớn.',
  },
  {
    id: 'automation',
    icon: Bot,
    labelVi: 'Tự động hoá',
    metric: '24/7',
    unitVi: 'AI CRM',
    color: '#34d399',
    desc: 'Tích hợp công nghệ AI, CRM & quy trình tự động hoá chăm sóc khách hàng 24/7.',
  },
  {
    id: 'csat',
    icon: Heart,
    labelVi: 'Tỷ lệ hài lòng KH',
    metric: '99%',
    unitVi: 'CSAT',
    color: '#fb7185',
    desc: 'Chỉ số hài lòng khách hàng (CSAT) liên tục duy trì ở mức cao kỷ lục.',
  },
];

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
      vw < 640
        ? Math.max(260, vw - 16)
        : vw < 768
          ? Math.min(1200, Math.max(260, vw - 32))
          : Math.min(1200, Math.max(260, vw - 116));
    const resolvedCardW = Math.min(vw, fallbackCardW);
    return {
      containerWidth: vw,
      cardWidth: resolvedCardW,
      alignLeftOffset: Math.max(0, Math.round((vw - resolvedCardW) / 2)),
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
        docW < 640
          ? Math.max(260, containerW - 16)
          : docW < 768
            ? Math.min(targetMaxW, Math.max(260, containerW - 32))
            : Math.min(targetMaxW, Math.max(260, containerW - 116));

      const headerEl = document.getElementById('app-header');
      const footerEl = document.getElementById('app-footer');
      const headerWidth = headerEl ? Math.round(headerEl.getBoundingClientRect().width) : 0;
      const footerWidth = footerEl ? Math.round(footerEl.getBoundingClientRect().width) : 0;
      const anchorWidth = headerWidth > 240 ? headerWidth : footerWidth > 240 ? footerWidth : 0;
      const resolvedCardW = Math.max(
        240,
        Math.min(containerW, anchorWidth > 240 ? anchorWidth : fallbackW)
      );
      const alignLeftOffset = Math.max(0, Math.round((containerW - resolvedCardW) / 2));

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

  // Media Card 1: 'video' | 'map'
  const [activeHeroMedia, setActiveHeroMedia] = useState<'video' | 'map'>('video');
  const [activeHeroMapType, setActiveHeroMapType] = useState<'tam_tru' | 'cu_tru'>('tam_tru');

  // Dual-Layer Video State & Refs
  const video1Ref = useRef<HTMLVideoElement>(null);
  const video2Ref = useRef<HTMLVideoElement>(null);
  const [isPlayingIntro, setIsPlayingIntro] = useState(false);
  const [isVideo2Ready, setIsVideo2Ready] = useState(false);
  const [isAudioOn, setIsAudioOn] = useState(false);
  const [introProgress, setIntroProgress] = useState(0);
  const [introTimeLabel, setIntroTimeLabel] = useState('00:00');
  const isPlayingIntroRef = useRef(false);
  const isAudioOnRef = useRef(false);
  const activeHeroMediaRef = useRef<'video' | 'map'>('video');
  isPlayingIntroRef.current = isPlayingIntro;
  isAudioOnRef.current = isAudioOn;
  activeHeroMediaRef.current = activeHeroMedia;

  useEffect(() => {
    if (activeHeroMedia !== 'video' || typeof document === 'undefined') return;
    const resumeActiveVideo = () => {
      if (document.hidden || activeHeroMediaRef.current !== 'video') return;
      if (isPlayingIntroRef.current) {
        const v2 = video2Ref.current;
        if (v2 && v2.paused) {
          ensureBgVideoPlaying(v2, {
            muted: !isAudioOnRef.current,
            autoplay: true,
            loop: true,
            onMutedFallback: () => setIsAudioOn(false),
          });
        }
      } else {
        const v1 = video1Ref.current;
        if (v1 && v1.paused) {
          ensureBgVideoPlaying(v1, {
            muted: !isAudioOnRef.current,
            autoplay: true,
            loop: true,
            onMutedFallback: () => setIsAudioOn(false),
          });
        }
      }
    };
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
  }, [activeHeroMedia]);

  // Cross-Highlight Connection giữa 3 Trụ Cột & 3 Giá Trị Cốt Lõi
  const [hoveredPillarOrValue, setHoveredPillarOrValue] = useState<string | null>(null);

  // Modal phóng to chi tiết từng Bento Card
  const [focusedBentoCard, setFocusedBentoCard] = useState<'hero' | 'stats' | null>(null);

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

  // Điều khiển Video 1 (nền mặc định) & Video 2 (giới thiệu có tiếng)
  const handlePlayIntro = useCallback(() => {
    isPlayingIntroRef.current = true;
    isAudioOnRef.current = true;
    setIsPlayingIntro(true);
    setIsAudioOn(true);
    setIsVideo2Ready(false);

    const v2 = video2Ref.current;
    if (v2) {
      enforceBgVideoAttributes(v2, { muted: false, autoplay: true, loop: true });
      try {
        v2.currentTime = 0;
      } catch {
        // Ignore seek before metadata
      }
      const p = v2.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          isAudioOnRef.current = false;
          setIsAudioOn(false);
          enforceBgVideoAttributes(v2, { muted: true, autoplay: true, loop: true });
          v2.play().catch(() => {});
          showToast('Trình duyệt tạm chặn âm thanh tự động — bấm biểu tượng loa để bật tiếng.');
        });
      }
    }
    showToast('Đang phát Video 2 giới thiệu (mở âm thanh)', 'success');
  }, [showToast]);

  const handleCancelIntro = useCallback(() => {
    isPlayingIntroRef.current = false;
    isAudioOnRef.current = false;
    setIsPlayingIntro(false);
    setIsVideo2Ready(false);
    setIsAudioOn(false);
    setIntroProgress(0);
    setIntroTimeLabel('00:00');

    const v2 = video2Ref.current;
    if (v2) {
      v2.pause();
      enforceBgVideoAttributes(v2, { muted: true, autoplay: false, loop: true });
      try {
        v2.currentTime = 0;
      } catch {
        // Ignore seek error
      }
    }

    const v1 = video1Ref.current;
    if (v1) {
      ensureBgVideoPlaying(v1, { muted: true, autoplay: true, loop: true });
    }
    showToast('Đã hủy video — quay về Video 1 mặc định (tắt âm thanh)', 'info');
  }, [showToast]);

  const toggleVideoMute = useCallback(() => {
    const nextAudio = !isAudioOn;
    isAudioOnRef.current = nextAudio;
    setIsAudioOn(nextAudio);

    if (isPlayingIntro) {
      const v2 = video2Ref.current;
      if (v2) {
        enforceBgVideoAttributes(v2, { muted: !nextAudio, autoplay: true, loop: true });
        if (v2.paused) v2.play().catch(() => {});
      }
    } else {
      const v1 = video1Ref.current;
      if (v1) {
        enforceBgVideoAttributes(v1, { muted: !nextAudio, autoplay: true, loop: true });
        if (v1.paused) v1.play().catch(() => {});
      }
    }
    showToast(nextAudio ? 'Đã bật âm thanh video' : 'Đã tắt âm thanh video', 'info');
  }, [isAudioOn, isPlayingIntro, showToast]);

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
      if (e.key === 'Escape') {
        if (focusedBentoCard) setFocusedBentoCard(null);
        else if (isPlayingIntro) handleCancelIntro();
        return;
      }
      if (focusedBentoCard) return;
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key.toLowerCase() === 'm') {
        setActiveHeroMedia((prev) => (prev === 'video' ? 'map' : 'video'));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevAboutCard();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextAboutCard();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusedBentoCard, isPlayingIntro, handleCancelIntro, handlePrevAboutCard, handleNextAboutCard]);

  // Danh sách thông tin Cá nhân (Giữ nguyên 100% dữ liệu)
  const personalItems = useMemo(
    () => [
      {
        id: 'birthday',
        label: 'Sinh nhật',
        value: '22/06/1984',
        icon: Calendar,
        accent: 'amber' as const,
        hint: 'info' as const,
        iconCls: isDark ? 'text-amber-300' : 'text-amber-700',
        iconBoxCls: isDark
          ? 'bg-amber-400/15 border-amber-300/25'
          : 'bg-amber-500/15 border-amber-400/35',
        chipCls: isDark
          ? 'bg-gradient-to-br from-amber-500/18 via-amber-500/10 to-orange-900/20 border-amber-400/30 hover:border-amber-300/55 hover:from-amber-500/25'
          : 'bg-gradient-to-br from-amber-50/95 via-amber-50/75 to-orange-100/75 border-amber-300/65 hover:border-amber-400',
        chipSpan: 'half' as const,
        colSpan: 'col-span-1 sm:col-span-3',
        action: () => showToast('Sinh nhật: 22/06/1984', 'info'),
      },
      {
        id: 'horoscope',
        label: 'Tử vi',
        value: 'Giáp Tý · Hải Trung Kim',
        icon: Sparkles,
        accent: 'purple' as const,
        hint: 'info' as const,
        iconCls: isDark ? 'text-purple-300' : 'text-purple-700',
        iconBoxCls: isDark
          ? 'bg-purple-400/15 border-purple-300/25'
          : 'bg-purple-500/15 border-purple-400/35',
        chipCls: isDark
          ? 'bg-gradient-to-br from-purple-500/18 via-purple-500/10 to-indigo-900/20 border-purple-400/30 hover:border-purple-300/55 hover:from-purple-500/25'
          : 'bg-gradient-to-br from-purple-50/95 via-purple-50/75 to-indigo-100/75 border-purple-300/65 hover:border-purple-400',
        chipSpan: 'half' as const,
        colSpan: 'col-span-1 sm:col-span-3',
        action: () => showToast('Tử vi: Giáp Tý - Mệnh Hải Trung Kim', 'info'),
      },
      {
        id: 'gender',
        label: 'Giới tính',
        value: 'Nam giới',
        icon: User,
        accent: 'sky' as const,
        hint: 'info' as const,
        iconCls: isDark ? 'text-sky-300' : 'text-sky-700',
        iconBoxCls: isDark
          ? 'bg-sky-400/15 border-sky-300/25'
          : 'bg-sky-500/15 border-sky-400/35',
        chipCls: isDark
          ? 'bg-gradient-to-br from-sky-500/18 via-sky-500/10 to-blue-900/20 border-sky-400/30 hover:border-sky-300/55 hover:from-sky-500/25'
          : 'bg-gradient-to-br from-sky-50/95 via-sky-50/75 to-blue-100/75 border-sky-300/65 hover:border-sky-400',
        chipSpan: 'third' as const,
        colSpan: 'col-span-1 sm:col-span-2',
        action: () => showToast('Giới tính: Nam giới', 'info'),
      },
      {
        id: 'ethnicity',
        label: 'Dân tộc',
        value: 'Kinh',
        icon: Globe,
        accent: 'emerald' as const,
        hint: 'info' as const,
        iconCls: isDark ? 'text-emerald-300' : 'text-emerald-700',
        iconBoxCls: isDark
          ? 'bg-emerald-400/15 border-emerald-300/25'
          : 'bg-emerald-500/15 border-emerald-400/35',
        chipCls: isDark
          ? 'bg-gradient-to-br from-emerald-500/18 via-emerald-500/10 to-teal-900/20 border-emerald-400/30 hover:border-emerald-300/55 hover:from-emerald-500/25'
          : 'bg-gradient-to-br from-emerald-50/95 via-emerald-50/75 to-teal-100/75 border-emerald-300/65 hover:border-emerald-400',
        chipSpan: 'third' as const,
        colSpan: 'col-span-1 sm:col-span-2',
        action: () => showToast('Dân tộc: Kinh', 'info'),
      },
      {
        id: 'marital',
        label: 'Hôn nhân',
        value: 'Độc thân',
        icon: Heart,
        accent: 'rose' as const,
        hint: 'info' as const,
        iconCls: isDark ? 'text-rose-300' : 'text-rose-700',
        iconBoxCls: isDark
          ? 'bg-rose-400/15 border-rose-300/25'
          : 'bg-rose-500/15 border-rose-400/35',
        chipCls: isDark
          ? 'bg-gradient-to-br from-rose-500/18 via-rose-500/10 to-pink-900/20 border-rose-400/30 hover:border-rose-300/55 hover:from-rose-500/25'
          : 'bg-gradient-to-br from-rose-50/95 via-rose-50/75 to-pink-100/75 border-rose-300/65 hover:border-rose-400',
        chipSpan: 'third-last' as const,
        colSpan: 'col-span-1 sm:col-span-2',
        action: () => showToast('Hôn nhân: Độc thân', 'info'),
      },
    ],
    [isDark, showToast]
  );

  // Danh sách thông tin Liên hệ (Giữ nguyên 100% dữ liệu)
  const contactItems = useMemo(
    () => [
      {
        id: 'phone',
        label: 'Điện thoại',
        value: '+84 0909097882',
        icon: Phone,
        accent: 'orange' as const,
        hint: 'link' as const,
        iconCls: isDark ? 'text-orange-300' : 'text-orange-700',
        iconBoxCls: isDark
          ? 'bg-orange-400/15 border-orange-300/25'
          : 'bg-orange-500/15 border-orange-400/35',
        chipCls: isDark
          ? 'bg-gradient-to-br from-orange-500/18 via-orange-500/10 to-amber-900/20 border-orange-400/30 hover:border-orange-300/55 hover:from-orange-500/25'
          : 'bg-gradient-to-br from-orange-50/95 via-orange-50/75 to-amber-100/75 border-orange-300/65 hover:border-orange-400',
        chipSpan: 'contact-pair' as const,
        colSpan: 'col-span-1 sm:col-span-3',
        href: 'https://zalo.me/0909097882',
        action: () => showToast('📞 Zalo: +84 0909097882', 'info'),
      },
      {
        id: 'email',
        label: 'Hộp thư',
        value: 'hungthai84@gmail.com',
        icon: Mail,
        accent: 'pink' as const,
        hint: 'copy' as const,
        iconCls: isDark ? 'text-pink-300' : 'text-pink-700',
        iconBoxCls: isDark
          ? 'bg-pink-400/15 border-pink-300/25'
          : 'bg-pink-500/15 border-pink-400/35',
        chipCls: isDark
          ? 'bg-gradient-to-br from-pink-500/18 via-pink-500/10 to-rose-900/20 border-pink-400/30 hover:border-pink-300/55 hover:from-pink-500/25'
          : 'bg-gradient-to-br from-pink-50/95 via-pink-50/75 to-rose-100/75 border-pink-300/65 hover:border-pink-400',
        chipSpan: 'contact-pair' as const,
        colSpan: 'col-span-1 sm:col-span-3',
        action: () => copySnippet('hungthai84@gmail.com', 'Email'),
      },
      {
        id: 'website',
        label: 'Website',
        value: 'Vào website',
        icon: Globe,
        accent: 'sky' as const,
        hint: 'link' as const,
        iconCls: isDark ? 'text-sky-300' : 'text-sky-700',
        iconBoxCls: isDark
          ? 'bg-sky-400/15 border-sky-300/25'
          : 'bg-sky-500/15 border-sky-400/35',
        chipCls: isDark
          ? 'bg-gradient-to-br from-sky-500/18 via-sky-500/10 to-cyan-900/20 border-sky-400/30 hover:border-sky-300/55 hover:from-sky-500/25'
          : 'bg-gradient-to-br from-sky-50/95 via-sky-50/75 to-cyan-100/75 border-sky-300/65 hover:border-sky-400',
        chipSpan: 'half' as const,
        colSpan: 'col-span-1 sm:col-span-3',
        href: 'https://nguyenhungthai.powerservice.one/',
        action: () => showToast('🌐 Mở Website Nguyễn Hùng Thái', 'info'),
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        value: 'Vào linkedin',
        icon: UserCheck,
        accent: 'indigo' as const,
        hint: 'link' as const,
        iconCls: isDark ? 'text-indigo-300' : 'text-indigo-700',
        iconBoxCls: isDark
          ? 'bg-indigo-400/15 border-indigo-300/25'
          : 'bg-indigo-500/15 border-indigo-400/35',
        chipCls: isDark
          ? 'bg-gradient-to-br from-indigo-500/18 via-indigo-500/10 to-violet-900/20 border-indigo-400/30 hover:border-indigo-300/55 hover:from-indigo-500/25'
          : 'bg-gradient-to-br from-indigo-50/95 via-indigo-50/75 to-violet-100/75 border-indigo-300/65 hover:border-indigo-400',
        chipSpan: 'half' as const,
        colSpan: 'col-span-1 sm:col-span-3',
        href: 'https://www.linkedin.com/in/hungthai84/',
        action: () => showToast('🔗 Mở hồ sơ LinkedIn', 'info'),
      },
      {
        id: 'tam_tru',
        label: 'Tạm trú',
        value: 'P.Tân Phú (Q7) , TP. Hồ Chí Minh',
        icon: MapPin,
        accent: 'cyan' as const,
        hint: 'map' as const,
        iconCls: isDark ? 'text-cyan-300' : 'text-cyan-700',
        iconBoxCls: isDark
          ? 'bg-cyan-400/15 border-cyan-300/25'
          : 'bg-cyan-500/15 border-cyan-400/35',
        chipCls: cn(
          isDark
            ? 'bg-gradient-to-br from-cyan-500/18 via-cyan-500/10 to-sky-900/20 border-cyan-400/30 hover:border-cyan-300/55 hover:from-cyan-500/25'
            : 'bg-gradient-to-br from-cyan-50/95 via-cyan-50/75 to-sky-100/75 border-cyan-300/65 hover:border-cyan-400',
          activeHeroMedia === 'map' && activeHeroMapType === 'tam_tru'
            ? isDark
              ? 'ring-2 ring-cyan-300'
              : 'ring-2 ring-cyan-500'
            : ''
        ),
        chipSpan: 'address' as const,
        colSpan: 'col-span-1 sm:col-span-3',
        action: () => {
          setActiveHeroMedia('map');
          setActiveHeroMapType('tam_tru');
          showToast('📍 Tạm trú: P.Tân Phú (Q7) , TP. Hồ Chí Minh', 'info');
        },
      },
      {
        id: 'cu_tru',
        label: 'Cư trú',
        value: 'Phường Mỹ Tho, Tỉnh Đồng Tháp',
        icon: Home,
        accent: 'teal' as const,
        hint: 'map' as const,
        iconCls: isDark ? 'text-teal-300' : 'text-teal-700',
        iconBoxCls: isDark
          ? 'bg-teal-400/15 border-teal-300/25'
          : 'bg-teal-500/15 border-teal-400/35',
        chipCls: cn(
          isDark
            ? 'bg-gradient-to-br from-teal-500/18 via-teal-500/10 to-emerald-900/20 border-teal-400/30 hover:border-teal-300/55 hover:from-teal-500/25'
            : 'bg-gradient-to-br from-teal-50/95 via-teal-50/75 to-emerald-100/75 border-teal-300/65 hover:border-teal-400',
          activeHeroMedia === 'map' && activeHeroMapType === 'cu_tru'
            ? isDark
              ? 'ring-2 ring-teal-300'
              : 'ring-2 ring-teal-500'
            : ''
        ),
        chipSpan: 'address' as const,
        colSpan: 'col-span-1 sm:col-span-3',
        action: () => {
          setActiveHeroMedia('map');
          setActiveHeroMapType('cu_tru');
          showToast('📍 Cư trú: Phường Mỹ Tho, Tỉnh Đồng Tháp', 'info');
        },
      },
    ],
    [activeHeroMapType, activeHeroMedia, copySnippet, isDark, showToast]
  );

  const toastOverlay = (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            'pointer-events-auto flex items-center gap-3 backdrop-blur-md border px-4 py-3 rounded-xl shadow-2xl max-w-sm',
            isDark ? 'bg-gray-900/95' : 'bg-white/95',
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
          <span
            className={cn(
              'text-sm font-bold',
              isDark ? 'text-gray-100' : 'text-slate-900'
            )}
          >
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
        {/* Toàn bộ hệ thống CSS tĩnh (Đã xóa toàn bộ hiệu ứng động) */}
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
            transition: none !important;
            transform: none !important;
          }

          #about-page-container .bento-card:hover {
            transform: none !important;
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
          #about-page-container .bento-unified-title {
            font-family: 'Play', sans-serif;
            font-size: 16px !important;
            line-height: 1.3 !important;
            font-weight: 700 !important;
            letter-spacing: 0em !important;
          }

          #about-page-container .about-chip-label {
            font-size: 0.6875rem;
            line-height: 1.25;
          }

          #about-page-container .about-chip-value {
            font-size: 0.8125rem;
            line-height: 1.35;
          }

          #about-page-container .about-stat-caption {
            font-size: 0.625rem;
            line-height: 1.2;
          }

          #about-page-container .about-lead-paragraph {
            font-size: 0.9375rem;
            line-height: 1.625;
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
          {/* CARD CHÍNH 1: VIDEO / BẢN ĐỒ + THÔNG TIN CHI TIẾT                     */}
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
              'floating-glass-surface floating-surface--main bento-app-root relative z-10 shrink-0 flex flex-col justify-start overflow-x-hidden overflow-y-auto no-scrollbar font-play text-left text-[var(--text-primary)] antialiased selection:bg-purple-500 selection:text-white transition-opacity duration-200',
              activeCardIndex === 0 ? 'opacity-100' : 'cursor-pointer opacity-70 hover:opacity-95'
            )}
          >
            <div
              id="about-intro-grid-1"
              className={cn(
                'grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch w-full min-w-0 transition-all duration-500 opacity-100 scale-100',
                activeCardIndex !== 0 && 'pointer-events-none select-none'
              )}
            >
                {/* ------------------------------------------------------------------- */}
                {/* THẺ 1: CARD VIDEO GIỚI THIỆU / BẢN ĐỒ TƯƠNG TÁC                    */}
                {/* ------------------------------------------------------------------- */}
                <BentoCard
                  id="about-hero-video-container"
                  as="div"
                  variant="info"
                  cardType="hero"
                  elevation="elevated"
                  surface={isFlatSoftUi ? (isDark ? 'gradient' : 'solid') : (resolvedTheme.effect.surfaceKind === 'glass' ? 'glass' : 'solid')}
                  accent="cyan"
                  disableTilt
                  hasRipple={false}
                  isDarkText={!isDark}
                  data-about-video-card="true"
                  data-section-card="true"
                  data-card-level="2"
                  data-card-type="media"
                  data-card-surface={resolvedTheme.effect.surfaceKind}
                  data-hero-mode={activeHeroMedia}
                  className={cn(
                    'lg:col-span-7 flex flex-col justify-between gap-2.5 p-[15px] min-h-[260px] sm:min-h-[340px] min-w-0',
                    isFlatSoftUi
                      ? isDark
                        ? 'bg-gray-800/90 backdrop-blur-md text-white'
                        : 'bg-[var(--bg-card)] text-[var(--text-primary)]'
                      : 'text-[var(--text-primary)]'
                  )}
                >
                  {/* Card Header Bar (Đồng bộ Card Video Phỏng Vấn & 24 Theme) */}
                  <div
                    className="about-video-card-header flex items-center justify-between gap-2 pb-2 border-b shrink-0 min-w-0"
                    style={{
                      borderColor: 'var(--surface-tertiary-border, var(--border-subcard, rgba(148, 163, 184, 0.22)))',
                    }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-7 h-7 rounded-lg border flex items-center justify-center shrink-0"
                        style={{
                          background: 'var(--surface-tertiary-bg, var(--bg-subcard))',
                          borderColor: 'var(--surface-tertiary-border, var(--border-subcard, rgba(148, 163, 184, 0.24)))',
                        }}
                      >
                        <WebIcon
                          name={activeHeroMedia === 'video' ? 'video' : 'map-pin'}
                          className="w-3.5 h-3.5 shrink-0"
                          style={{ color: 'var(--text-link, var(--color-primary, #0ea5e9))' }}
                        />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 min-w-0">
                          <h2
                            className="typo-title-card font-bold leading-tight truncate"
                            style={{ color: 'var(--text-heading, var(--text-primary))' }}
                          >
                            {activeHeroMedia === 'video'
                              ? isPlayingIntro
                                ? 'Đang phát Video Giới Thiệu'
                                : 'Card Video Giới Thiệu'
                              : 'Bản đồ Định vị & Địa chỉ'}
                          </h2>
                          {activeHeroMedia === 'video' && isPlayingIntro && (
                            <span
                              className="font-mono typo-label tabular-nums shrink-0 opacity-80 hidden sm:inline"
                              style={{ color: 'var(--text-secondary, var(--text-muted))' }}
                            >
                              {introTimeLabel}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          SoundEngine.playTap();
                          setActiveHeroMedia((prev) => (prev === 'video' ? 'map' : 'video'));
                        }}
                        className="h-7 px-2.5 rounded-lg border typo-caption font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                        style={{
                          background: 'var(--surface-interactive-bg, var(--surface-tertiary-bg, rgba(148, 163, 184, 0.14)))',
                          borderColor: 'var(--surface-tertiary-border, var(--border-subcard, rgba(148, 163, 184, 0.28)))',
                          color: 'var(--text-primary)',
                        }}
                        title={activeHeroMedia === 'video' ? 'Xem bản đồ định vị' : 'Quay lại video giới thiệu'}
                      >
                        {activeHeroMedia === 'video' ? (
                          <>
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span className="hidden sm:inline">Bản đồ</span>
                          </>
                        ) : (
                          <>
                            <WebIcon name="video" className="w-3.5 h-3.5 shrink-0" />
                            <span className="hidden sm:inline">Video</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setFocusedBentoCard('hero')}
                        className="w-7 h-7 rounded-lg border inline-flex items-center justify-center cursor-pointer transition-colors"
                        style={{
                          background: 'var(--surface-interactive-bg, var(--surface-tertiary-bg, rgba(148, 163, 184, 0.14)))',
                          borderColor: 'var(--surface-tertiary-border, var(--border-subcard, rgba(148, 163, 184, 0.28)))',
                          color: 'var(--text-primary)',
                        }}
                        title="Mở rộng xem video giới thiệu"
                        aria-label="Mở rộng xem video giới thiệu"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div
                    data-media-card={activeHeroMedia === 'video' ? 'video' : undefined}
                    className="about-hero-media-frame relative w-full h-full flex-1 rounded-xl overflow-hidden min-h-[210px] flex items-center justify-center border bg-slate-950 shadow-inner"
                    style={{
                      borderColor: 'var(--surface-tertiary-border, var(--border-subcard, rgba(148, 163, 184, 0.25)))',
                    }}
                  >
                    {activeHeroMedia === 'video' ? (
                      <div
                        data-intro-video-card="true"
                        data-playing={isPlayingIntro ? 'true' : 'false'}
                        className="absolute inset-0 w-full h-full overflow-hidden group/intro-card bg-slate-950"
                      >
                        {/* VIDEO 1 — Hình nền chân dung mặc định (tự động phát, tắt âm thanh, phát vòng lặp) */}
                        <video
                          ref={(el) => {
                            video1Ref.current = el;
                            if (el) {
                              enforceBgVideoAttributes(el, {
                                muted: !(!isPlayingIntroRef.current && isAudioOnRef.current),
                                autoplay: !isPlayingIntroRef.current,
                                loop: true,
                              });
                            }
                          }}
                          src={ABOUT_VIDEO_1_STREAM_URL}
                          autoPlay
                          loop
                          muted={!(!isPlayingIntro && isAudioOn)}
                          playsInline
                          preload="auto"
                          controls={false}
                          disablePictureInPicture
                          controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
                          aria-hidden="true"
                          tabIndex={-1}
                          onLoadedMetadata={(e) => {
                            if (isPlayingIntroRef.current) return;
                            ensureBgVideoPlaying(e.currentTarget, {
                              muted: !isAudioOnRef.current,
                              autoplay: true,
                              loop: true,
                              onMutedFallback: () => setIsAudioOn(false),
                            });
                          }}
                          onLoadedData={(e) => {
                            if (isPlayingIntroRef.current) return;
                            ensureBgVideoPlaying(e.currentTarget, {
                              muted: !isAudioOnRef.current,
                              autoplay: true,
                              loop: true,
                              onMutedFallback: () => setIsAudioOn(false),
                            });
                          }}
                          onCanPlay={(e) => {
                            if (isPlayingIntroRef.current) return;
                            ensureBgVideoPlaying(e.currentTarget, {
                              muted: !isAudioOnRef.current,
                              autoplay: true,
                              loop: true,
                              onMutedFallback: () => setIsAudioOn(false),
                            });
                          }}
                          onPlaying={(e) => {
                            enforceBgVideoAttributes(e.currentTarget, {
                              muted: !(!isPlayingIntroRef.current && isAudioOnRef.current),
                              autoplay: !isPlayingIntroRef.current,
                              loop: true,
                            });
                          }}
                          onPause={(e) => {
                            if (isPlayingIntroRef.current || activeHeroMediaRef.current !== 'video') return;
                            if (typeof document !== 'undefined' && document.hidden) return;
                            if (e.currentTarget.seeking) return;
                            ensureBgVideoPlaying(e.currentTarget, {
                              muted: !isAudioOnRef.current,
                              autoplay: true,
                              loop: true,
                              onMutedFallback: () => setIsAudioOn(false),
                            });
                          }}
                          onEnded={(e) => {
                            if (isPlayingIntroRef.current) return;
                            restartBgVideoLoop(e.currentTarget, {
                              muted: !isAudioOnRef.current,
                              autoplay: true,
                              loop: true,
                              onMutedFallback: () => setIsAudioOn(false),
                            });
                          }}
                          className={`absolute inset-0 w-full h-full object-cover object-[50%_22%] select-none pointer-events-none transition-all duration-500 ${
                            isPlayingIntro && isVideo2Ready
                              ? 'opacity-0 scale-100 z-[1]'
                              : 'opacity-100 group-hover/intro-card:scale-[1.02] z-[1]'
                          }`}
                        />

                        {/* VIDEO 2 — Video giới thiệu chuyên gia khi bấm Phát Video */}
                        <video
                          ref={(el) => {
                            video2Ref.current = el;
                            if (el) {
                              enforceBgVideoAttributes(el, {
                                muted: !(isPlayingIntroRef.current && isAudioOnRef.current),
                                autoplay: isPlayingIntroRef.current,
                                loop: true,
                              });
                            }
                          }}
                          src={ABOUT_VIDEO_2_STREAM_URL}
                          loop
                          muted={!(isPlayingIntro && isAudioOn)}
                          playsInline
                          preload="auto"
                          controls={false}
                          disablePictureInPicture
                          controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
                          aria-hidden="true"
                          tabIndex={-1}
                          onLoadedMetadata={(e) => {
                            if (!isPlayingIntroRef.current) return;
                            ensureBgVideoPlaying(e.currentTarget, {
                              muted: !isAudioOnRef.current,
                              autoplay: true,
                              loop: true,
                              onMutedFallback: () => setIsAudioOn(false),
                            });
                          }}
                          onLoadedData={(e) => {
                            if (!isPlayingIntroRef.current) return;
                            ensureBgVideoPlaying(e.currentTarget, {
                              muted: !isAudioOnRef.current,
                              autoplay: true,
                              loop: true,
                              onMutedFallback: () => setIsAudioOn(false),
                            });
                          }}
                          onCanPlay={(e) => {
                            if (!isPlayingIntroRef.current) return;
                            ensureBgVideoPlaying(e.currentTarget, {
                              muted: !isAudioOnRef.current,
                              autoplay: true,
                              loop: true,
                              onMutedFallback: () => setIsAudioOn(false),
                            });
                          }}
                          onTimeUpdate={(e) => {
                            if (!isPlayingIntroRef.current) return;
                            const v = e.currentTarget;
                            const dur = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 0;
                            const cur = Math.max(0, v.currentTime || 0);
                            if (dur > 0) {
                              setIntroProgress(Math.min(100, (cur / dur) * 100));
                              const fmt = (sec: number) => {
                                const m = Math.floor(sec / 60);
                                const s = Math.floor(sec % 60);
                                return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
                              };
                              setIntroTimeLabel(`${fmt(cur)} / ${fmt(dur)}`);
                            }
                          }}
                          onPlaying={(e) => {
                            if (isPlayingIntroRef.current) {
                              enforceBgVideoAttributes(e.currentTarget, {
                                muted: !isAudioOnRef.current,
                                autoplay: true,
                                loop: true,
                              });
                              setIsVideo2Ready(true);
                              if (video1Ref.current && !video1Ref.current.paused) {
                                video1Ref.current.pause();
                              }
                            } else {
                              e.currentTarget.pause();
                            }
                          }}
                          onPause={(e) => {
                            if (!isPlayingIntroRef.current || activeHeroMediaRef.current !== 'video') return;
                            if (typeof document !== 'undefined' && document.hidden) return;
                            if (e.currentTarget.seeking) return;
                            ensureBgVideoPlaying(e.currentTarget, {
                              muted: !isAudioOnRef.current,
                              autoplay: true,
                              loop: true,
                              onMutedFallback: () => setIsAudioOn(false),
                            });
                          }}
                          onEnded={(e) => {
                            if (!isPlayingIntroRef.current) return;
                            restartBgVideoLoop(e.currentTarget, {
                              muted: !isAudioOnRef.current,
                              autoplay: true,
                              loop: true,
                              onMutedFallback: () => setIsAudioOn(false),
                            });
                          }}
                          className={`absolute inset-0 w-full h-full object-cover object-[50%_22%] select-none pointer-events-none transition-opacity duration-500 ${
                            isPlayingIntro && isVideo2Ready ? 'opacity-100 z-[2]' : 'opacity-0 z-[0]'
                          }`}
                        />

                        {/* Lớp phủ chuyển sắc mềm để tiêu đề & nút điều khiển card video luôn sắc nét */}
                        <div
                          aria-hidden="true"
                          className={`absolute inset-0 z-[5] pointer-events-none transition-opacity duration-300 ${
                            isPlayingIntro
                              ? 'bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/20'
                              : 'bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-slate-950/25'
                          }`}
                        />

                        {/* Nút Play trung tâm khi card đang ở trạng thái chờ */}
                        {!isPlayingIntro && (
                          <button
                            type="button"
                            onClick={handlePlayIntro}
                            aria-label="Phát video giới thiệu Nguyễn Hùng Thái"
                            className="absolute inset-0 z-10 flex items-center justify-center cursor-pointer focus-visible:outline-none"
                          >
                            <span className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/20 hover:bg-white/30 group-hover/intro-card:scale-105 active:scale-95 backdrop-blur-md border border-white/45 text-white shadow-2xl inline-flex items-center justify-center transition-all duration-300">
                              <Play className="w-6 h-6 sm:w-7 sm:h-7 translate-x-0.5 text-white" />
                            </span>
                          </button>
                        )}

                        {/* Chân Card Video Giới Thiệu: Tiêu đề + Mô tả + Bộ điều khiển phát & thanh tiến trình */}
                        <div className="absolute bottom-0 inset-x-0 z-30 p-3 sm:p-4 flex flex-col gap-2.5">
                          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
                            <div className="min-w-0 text-left">
                              <h3 className="typo-h4 font-bold text-white leading-tight drop-shadow-sm truncate">
                                Giới thiệu Nguyễn Hùng Thái
                              </h3>
                              <p className="typo-caption text-white/80 font-medium mt-0.5 truncate">
                                Head of CS & CX Operations · 22+ năm kinh nghiệm thực chiến
                              </p>
                            </div>

                            <div className="inline-flex items-center gap-2 shrink-0 self-start sm:self-end">
                              <button
                                type="button"
                                onClick={toggleVideoMute}
                                className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer backdrop-blur-md border transition-colors ${
                                  isAudioOn
                                    ? 'bg-emerald-500/25 border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/35'
                                    : 'bg-slate-950/70 border-white/20 text-white hover:bg-slate-950/90'
                                }`}
                                title={isAudioOn ? 'Tắt âm thanh video' : 'Bật âm thanh video'}
                                aria-label={isAudioOn ? 'Tắt âm thanh video' : 'Bật âm thanh video'}
                              >
                                {isAudioOn ? (
                                  <Volume2 className="w-4 h-4" />
                                ) : (
                                  <VolumeX className="w-4 h-4" />
                                )}
                              </button>

                              {!isPlayingIntro ? (
                                <button
                                  type="button"
                                  onClick={handlePlayIntro}
                                  className="h-9 px-3.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold typo-caption inline-flex items-center gap-2 cursor-pointer transition-colors shadow-lg whitespace-nowrap"
                                >
                                  <Play className="w-3.5 h-3.5 shrink-0" />
                                  <span>Phát video</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={handleCancelIntro}
                                  className="h-9 px-3.5 rounded-lg bg-slate-950/75 hover:bg-rose-600/90 border border-white/25 text-white font-bold typo-caption inline-flex items-center gap-2 cursor-pointer backdrop-blur-md transition-colors shadow-lg whitespace-nowrap"
                                >
                                  <X className="w-3.5 h-3.5 shrink-0" />
                                  <span>Dừng video</span>
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Thanh tiến trình video tương tác (hiện khi đang phát video giới thiệu) */}
                          {isPlayingIntro && (
                            <div
                              role="slider"
                              tabIndex={0}
                              aria-label="Tiến trình video giới thiệu"
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-valuenow={Math.round(introProgress)}
                              onClick={(e) => {
                                const v = video2Ref.current;
                                if (!v || !Number.isFinite(v.duration) || v.duration <= 0) return;
                                const rect = e.currentTarget.getBoundingClientRect();
                                const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                                v.currentTime = ratio * v.duration;
                                setIntroProgress(ratio * 100);
                              }}
                              onKeyDown={(e) => {
                                const v = video2Ref.current;
                                if (!v || !Number.isFinite(v.duration) || v.duration <= 0) return;
                                if (e.key === 'ArrowRight') {
                                  v.currentTime = Math.min(v.duration, v.currentTime + 5);
                                } else if (e.key === 'ArrowLeft') {
                                  v.currentTime = Math.max(0, v.currentTime - 5);
                                }
                              }}
                              className="w-full h-1.5 rounded-full bg-white/25 overflow-hidden cursor-pointer hover:h-2 transition-all"
                            >
                              <div
                                className="h-full bg-cyan-400 rounded-full transition-[width] duration-150"
                                style={{ width: `${introProgress}%` }}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      /* CHẾ ĐỘ BẢN ĐỒ GOOGLE MAPS TƯƠNG TÁC */
                      <div className="absolute inset-0 w-full h-full z-10 flex flex-col justify-between">
                        <iframe
                          title={
                            activeHeroMapType === 'tam_tru'
                              ? 'Bản đồ Tạm trú: Chung Cư Tân Mỹ'
                              : 'Bản đồ Cư trú: 7D7 Hoàng Hoa Tám'
                          }
                          src={`https://maps.google.com/maps?q=${encodeURIComponent(
                            activeHeroMapType === 'tam_tru'
                              ? 'Chung Cư Tân Mỹ , Phường Tân mỹ , TP. Hồ Chí Minh'
                              : '7D7 Hoàng Hoa Tám, Phường Mỹ Tho, Tỉnh Đồng Tháp'
                          )}&t=&z=16&ie=UTF8&iwloc=B&output=embed`}
                          className="absolute inset-0 w-full h-full border-0 z-0"
                          loading="lazy"
                          allowFullScreen
                        />

                        <div className="relative z-20 p-2 sm:p-3 flex flex-wrap items-center justify-between gap-2">
                          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-gray-950/85 backdrop-blur-md border border-white/20 shadow-lg">
                            <button
                              type="button"
                              onClick={() => setActiveHeroMapType('tam_tru')}
                              className={`px-2.5 sm:px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                                activeHeroMapType === 'tam_tru'
                                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white'
                                  : 'text-gray-300 hover:text-white'
                              }`}
                            >
                              <span className="w-2 h-2 rounded-full bg-red-500 ring-1 ring-white" />
                              <span>Tạm trú</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveHeroMapType('cu_tru')}
                              className={`px-2.5 sm:px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                                activeHeroMapType === 'cu_tru'
                                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white'
                                  : 'text-gray-300 hover:text-white'
                              }`}
                            >
                              <span className="w-2 h-2 rounded-full bg-red-500 ring-1 ring-white" />
                              <span>Cư trú</span>
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => setActiveHeroMedia('video')}
                            className="px-2.5 sm:px-3 py-1.5 rounded-full shadow-lg bg-gray-950/85 hover:bg-gray-900 backdrop-blur-md border border-white/20 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Quay lại video</span>
                          </button>
                        </div>

                        <div className="relative z-20 m-2 sm:m-3 p-2.5 sm:p-3 rounded-xl bg-gray-950/90 backdrop-blur-md border border-white/20 text-white shadow-xl flex flex-col gap-2">
                          <div className="flex items-start gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-red-600/20 border border-red-500/50 flex items-center justify-center shrink-0 text-base">
                              📍
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                <span className="font-bold text-xs text-cyan-300">
                                  {activeHeroMapType === 'tam_tru'
                                    ? 'Tạm trú hiện tại'
                                    : 'Cư trú quê quán'}
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/30 about-stat-caption font-bold">
                                  Đã ghim đỏ trên Map
                                </span>
                              </div>
                              <p className="text-xs text-gray-100 font-bold mt-0.5 leading-snug break-words">
                                {activeHeroMapType === 'tam_tru'
                                  ? 'Chung Cư Tân Mỹ , Phường Tân mỹ , TP. Hồ Chí Minh'
                                  : '7D7 Hoàng Hoa Tám, Phường Mỹ Tho, Tỉnh Đồng Tháp'}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-white/10 text-xs">
                            <a
                              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                activeHeroMapType === 'tam_tru'
                                  ? 'Chung Cư Tân Mỹ , Phường Tân mỹ , TP. Hồ Chí Minh'
                                  : '7D7 Hoàng Hoa Tám, Phường Mỹ Tho, Tỉnh Đồng Tháp'
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-bold inline-flex items-center gap-1.5"
                            >
                              <span>Mở Google Maps</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>

                            <a
                              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                                activeHeroMapType === 'tam_tru'
                                  ? 'Chung Cư Tân Mỹ , Phường Tân mỹ , TP. Hồ Chí Minh'
                                  : '7D7 Hoàng Hoa Tám, Phường Mỹ Tho, Tỉnh Đồng Tháp'
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white font-bold inline-flex items-center gap-1.5"
                            >
                              <span>Chỉ đường</span>
                              <Navigation className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </BentoCard>

                {/* ------------------------------------------------------------------- */}
                {/* THẺ 2: CARD THÔNG TIN CHI TIẾT (CÁ NHÂN & LIÊN HỆ GỘP CHUNG)        */}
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
                  className={cn(
                    'lg:col-span-5 flex flex-col justify-between gap-2',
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
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-7 h-7 rounded-lg border flex items-center justify-center shrink-0"
                        style={{
                          background: 'var(--surface-tertiary-bg, var(--bg-subcard))',
                          borderColor: 'var(--surface-tertiary-border, var(--border-subcard, rgba(148, 163, 184, 0.24)))',
                        }}
                      >
                        <User
                          className="w-3.5 h-3.5 shrink-0"
                          style={{ color: 'var(--text-link, var(--color-primary, #0ea5e9))' }}
                        />
                      </span>
                      <h2
                        className="typo-title-card font-bold leading-tight truncate"
                        style={{ color: 'var(--text-heading, var(--text-primary))' }}
                      >
                        Thông tin Cá nhân &amp; Liên hệ
                      </h2>
                    </div>
                  </div>

                  <div className="about-info-grid flex-1 grid grid-cols-1 sm:grid-cols-6 gap-2 w-full min-w-0 content-stretch items-stretch relative z-10 overflow-y-auto no-scrollbar">
                    {personalItems.map((item) => {
                      const IconComp = item.icon;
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
                          data-card-level="3"
                          data-bento-accent={item.accent}
                          data-interactive="true"
                          data-chip-span={item.chipSpan}
                          data-chip-group="personal"
                          title={`${item.label}: ${item.value}`}
                          className={cn(
                            'about-info-chip group/info-tile relative overflow-hidden flex flex-col justify-between gap-1.5 p-2.5 rounded-[var(--subcard-radius,11px)] border cursor-pointer min-w-0 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-1',
                            item.colSpan,
                            item.chipCls
                          )}
                        >
                          <IconComp
                            aria-hidden="true"
                            className={cn(
                              'w-9 h-9 absolute -bottom-1.5 -right-1.5 opacity-[0.08] pointer-events-none transition-transform duration-300 group-hover/info-tile:scale-110',
                              item.iconCls
                            )}
                          />
                          <div className="relative z-10 flex items-center justify-between gap-1.5 min-w-0">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className={cn(
                                  'w-5 h-5 rounded-md border flex items-center justify-center shrink-0',
                                  item.iconBoxCls
                                )}
                              >
                                <IconComp className={cn('w-3 h-3 shrink-0', item.iconCls)} />
                              </span>
                              <span className={cn('about-chip-label font-bold truncate', item.iconCls)}>
                                {item.label}
                              </span>
                            </div>
                          </div>
                          <div
                            className={cn(
                              'relative z-10 about-chip-value font-bold leading-snug break-words tabular-nums',
                              isDark ? 'text-white' : 'text-[var(--text-primary)]'
                            )}
                          >
                            {item.value}
                          </div>
                        </div>
                      );
                    })}

                    {contactItems.map((item) => {
                      const IconComp = item.icon;
                      const isMapActive =
                        activeHeroMedia === 'map' &&
                        ((item.id === 'tam_tru' && activeHeroMapType === 'tam_tru') ||
                          (item.id === 'cu_tru' && activeHeroMapType === 'cu_tru'));
                      const tileContent = (
                        <>
                          <IconComp
                            aria-hidden="true"
                            className={cn(
                              'w-9 h-9 absolute -bottom-1.5 -right-1.5 opacity-[0.08] pointer-events-none transition-transform duration-300 group-hover/info-tile:scale-110',
                              item.iconCls
                            )}
                          />
                          <div className="relative z-10 flex items-center justify-between gap-1.5 min-w-0">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className={cn(
                                  'w-5 h-5 rounded-md border flex items-center justify-center shrink-0',
                                  item.iconBoxCls
                                )}
                              >
                                <IconComp className={cn('w-3 h-3 shrink-0', item.iconCls)} />
                              </span>
                              <span className={cn('about-chip-label font-bold truncate', item.iconCls)}>
                                {item.label}
                              </span>
                            </div>
                            {item.hint === 'link' ? (
                              <ExternalLink
                                className={cn(
                                  'w-3 h-3 shrink-0 opacity-50 group-hover/info-tile:opacity-100 transition-opacity',
                                  item.iconCls
                                )}
                              />
                            ) : item.hint === 'copy' ? (
                              <Copy
                                className={cn(
                                  'w-3 h-3 shrink-0 opacity-50 group-hover/info-tile:opacity-100 transition-opacity',
                                  item.iconCls
                                )}
                              />
                            ) : item.hint === 'map' ? (
                              <Navigation
                                className={cn(
                                  'w-3 h-3 shrink-0 transition-opacity',
                                  isMapActive
                                    ? 'opacity-100'
                                    : 'opacity-50 group-hover/info-tile:opacity-100',
                                  item.iconCls
                                )}
                              />
                            ) : null}
                          </div>
                          <div
                            className={cn(
                              'relative z-10 about-chip-value font-bold leading-snug break-words tabular-nums',
                              isDark ? 'text-white' : 'text-[var(--text-primary)]'
                            )}
                          >
                            {item.value}
                          </div>
                        </>
                      );

                      if (item.href) {
                        return (
                          <a
                            key={item.id}
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-card-level="3"
                            data-bento-accent={item.accent}
                            data-interactive="true"
                            data-chip-span={item.chipSpan}
                            data-chip-group="contact"
                            onClick={() => item.action?.()}
                            title={`${item.label}: ${item.value}`}
                            className={cn(
                              'about-info-chip group/info-tile relative overflow-hidden flex flex-col justify-between gap-1.5 p-2.5 rounded-[var(--subcard-radius,11px)] border cursor-pointer min-w-0 no-underline transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-1',
                              item.colSpan,
                              item.chipCls
                            )}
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
                          data-card-level="3"
                          data-bento-accent={item.accent}
                          data-interactive="true"
                          data-chip-span={item.chipSpan}
                          data-chip-group="contact"
                          title={`${item.label}: ${item.value}`}
                          className={cn(
                            'about-info-chip group/info-tile relative overflow-hidden flex flex-col justify-between gap-1.5 p-2.5 rounded-[var(--subcard-radius,11px)] border cursor-pointer min-w-0 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-1',
                            item.colSpan,
                            item.chipCls
                          )}
                        >
                          {tileContent}
                        </div>
                      );
                    })}
                  </div>
                </BentoCard>

                {/* ------------------------------------------------------------------- */}
                {/* THẺ 2: CARD THÔNG TIN CHI TIẾT (CÁ NHÂN & LIÊN HỆ GỘP CHUNG)        */}
                {/* ------------------------------------------------------------------- */}
              </div>
          </div>

          {/* ===================================================================== */}
          {/* CARD CHÍNH 2: GIỚI THIỆU BẢN THÂN + TRỤ CỘT + GIÁ TRỊ + TRIẾT LÝ      */}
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
                'main-card-scroll-viewport w-full h-full flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3.5 items-stretch content-stretch overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y no-scrollbar box-border',
                activeCardIndex !== 1 && 'pointer-events-none select-none'
              )}
            >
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
                    'md:col-span-1 lg:col-span-5 h-full min-h-0 flex flex-col justify-between gap-3 relative overflow-hidden',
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
                      className={cn(
                        'flex items-start gap-2 min-w-0',
                        isDark ? 'text-purple-200' : 'text-purple-700'
                      )}
                    >
                      <User
                        className={cn(
                          'w-5 h-5 shrink-0 mt-0.5',
                          isDark ? 'text-purple-200' : 'text-purple-700'
                        )}
                      />
                      <h3
                        className={cn(
                          'bento-unified-title',
                          isDark ? 'text-purple-200' : 'text-purple-700'
                        )}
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
                    'md:col-span-2 lg:col-span-7 h-full min-h-0 flex flex-col justify-between gap-3 relative overflow-hidden',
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
                    <div className={cn('flex items-start gap-2', isDark ? 'text-cyan-400' : 'text-cyan-700')}>
                      <Target className={cn('w-5 h-5 shrink-0 mt-0.5', isDark ? 'text-cyan-400' : 'text-cyan-700')} />
                      <h3 className={cn('bento-unified-title', isDark ? 'text-cyan-400' : 'text-cyan-700')}>
                        Trụ cột vận hành
                      </h3>
                    </div>
                  </div>

                  <div className="about-triplet-grid flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 items-stretch min-w-0">
                    {/* Pillar 1: Hiệu Quả */}
                    <div
                      data-pillar-slot="1"
                      data-card-level="3"
                      onMouseEnter={() => setHoveredPillarOrValue('pillar-1')}
                      onMouseLeave={() => setHoveredPillarOrValue(null)}
                      className={cn(
                        'about-triplet-item h-full min-h-0 rounded-xl p-3 border shadow-md flex flex-col justify-start relative overflow-hidden min-w-0',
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
                      <div className="relative z-10 flex flex-col gap-1.5 min-w-0">
                        <div
                          className={cn(
                            'flex items-start gap-1.5 min-w-0',
                            isDark ? 'text-cyan-300' : 'text-cyan-800'
                          )}
                        >
                          <BarChart3
                            className={cn(
                              'w-4 h-4 shrink-0 mt-0.5',
                              isDark ? 'text-cyan-300' : 'text-cyan-700'
                            )}
                          />
                          <h4
                            className={cn(
                              'bento-unified-title break-words min-w-0',
                              isDark ? 'text-cyan-300' : 'text-cyan-800'
                            )}
                          >
                            Hiệu quả vận hành
                          </h4>
                        </div>
                        <span
                          className={cn(
                            'about-chip-label font-bold',
                            isDark ? 'text-cyan-200' : 'text-cyan-700'
                          )}
                        >
                          Tối ưu &amp; Kết quả
                        </span>
                        <p
                          className={cn(
                            'text-xs leading-relaxed',
                            isDark ? 'text-cyan-50/90' : 'text-slate-700'
                          )}
                        >
                          Chuẩn hóa SLAs, tối ưu hiệu suất quy trình và tạo kết quả đo lường rõ ràng.
                        </p>
                      </div>
                    </div>

                    {/* Pillar 2: Nhân Văn */}
                    <div
                      data-pillar-slot="2"
                      data-card-level="3"
                      onMouseEnter={() => setHoveredPillarOrValue('pillar-2')}
                      onMouseLeave={() => setHoveredPillarOrValue(null)}
                      className={cn(
                        'about-triplet-item h-full min-h-0 rounded-xl p-3 border shadow-md flex flex-col justify-start relative overflow-hidden min-w-0',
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
                      <div className="relative z-10 flex flex-col gap-1.5 min-w-0">
                        <div
                          className={cn(
                            'flex items-start gap-1.5 min-w-0',
                            isDark ? 'text-rose-300' : 'text-rose-800'
                          )}
                        >
                          <Heart
                            className={cn(
                              'w-4 h-4 shrink-0 mt-0.5',
                              isDark ? 'text-rose-300' : 'text-rose-700'
                            )}
                          />
                          <h4
                            className={cn(
                              'bento-unified-title break-words min-w-0',
                              isDark ? 'text-rose-300' : 'text-rose-800'
                            )}
                          >
                            Nhân văn con người
                          </h4>
                        </div>
                        <span
                          className={cn(
                            'about-chip-label font-bold',
                            isDark ? 'text-rose-200' : 'text-rose-700'
                          )}
                        >
                          Đồng cảm &amp; Thấu hiểu
                        </span>
                        <p
                          className={cn(
                            'text-xs leading-relaxed',
                            isDark ? 'text-rose-50/90' : 'text-slate-700'
                          )}
                        >
                          Lắng nghe chân thành, phục vụ từ tâm và lấy con người làm trọng tâm.
                        </p>
                      </div>
                    </div>

                    {/* Pillar 3: Bền Vững */}
                    <div
                      data-pillar-slot="3"
                      data-card-level="3"
                      onMouseEnter={() => setHoveredPillarOrValue('pillar-3')}
                      onMouseLeave={() => setHoveredPillarOrValue(null)}
                      className={cn(
                        'about-triplet-item h-full min-h-0 rounded-xl p-3 border shadow-md flex flex-col justify-start relative overflow-hidden min-w-0',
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
                      <div className="relative z-10 flex flex-col gap-1.5 min-w-0">
                        <div
                          className={cn(
                            'flex items-start gap-1.5 min-w-0',
                            isDark ? 'text-emerald-300' : 'text-emerald-800'
                          )}
                        >
                          <Leaf
                            className={cn(
                              'w-4 h-4 shrink-0 mt-0.5',
                              isDark ? 'text-emerald-300' : 'text-emerald-700'
                            )}
                          />
                          <h4
                            className={cn(
                              'bento-unified-title break-words min-w-0',
                              isDark ? 'text-emerald-300' : 'text-emerald-800'
                            )}
                          >
                            Bền vững dài hạn
                          </h4>
                        </div>
                        <span
                          className={cn(
                            'about-chip-label font-bold',
                            isDark ? 'text-emerald-200' : 'text-emerald-700'
                          )}
                        >
                          Giá trị &amp; Tin cậy
                        </span>
                        <p
                          className={cn(
                            'text-xs leading-relaxed',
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
                    'md:col-span-2 lg:col-span-7 h-full min-h-0 flex flex-col justify-between gap-3 relative overflow-hidden',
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
                    <div className={cn('flex items-start gap-2', isDark ? 'text-amber-300' : 'text-amber-700')}>
                      <Star
                        className={cn(
                          'w-5 h-5 fill-current shrink-0 mt-0.5',
                          isDark ? 'text-amber-300' : 'text-amber-600'
                        )}
                      />
                      <h3 className={cn('bento-unified-title', isDark ? 'text-amber-300' : 'text-amber-700')}>
                        Giá trị cốt lõi
                      </h3>
                    </div>
                  </div>

                  <div className="about-triplet-grid flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 items-stretch min-w-0">
                    {/* Core Value 1: Tận tâm trách nhiệm */}
                    <div
                      data-value-slot="1"
                      data-card-level="3"
                      onMouseEnter={() => setHoveredPillarOrValue('val-1')}
                      onMouseLeave={() => setHoveredPillarOrValue(null)}
                      onClick={() =>
                        showToast('Giá trị 01: Tận tâm trách nhiệm - Dốc trọn tâm sức', 'success')
                      }
                      className={cn(
                        'about-triplet-item h-full min-h-0 rounded-xl p-3 border shadow-md flex flex-col justify-start relative overflow-hidden cursor-pointer min-w-0',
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
                      <div className="relative z-10 flex flex-col gap-1.5 min-w-0">
                        <div
                          className={cn(
                            'flex items-start gap-1.5 min-w-0',
                            isDark ? 'text-amber-300' : 'text-amber-800'
                          )}
                        >
                          <Award
                            className={cn(
                              'w-4 h-4 shrink-0 mt-0.5',
                              isDark ? 'text-amber-300' : 'text-amber-700'
                            )}
                          />
                          <h4
                            className={cn(
                              'bento-unified-title break-words min-w-0',
                              isDark ? 'text-amber-300' : 'text-amber-800'
                            )}
                          >
                            Tận tâm trách nhiệm
                          </h4>
                        </div>
                        <span
                          className={cn(
                            'about-chip-label font-bold',
                            isDark ? 'text-amber-200' : 'text-amber-700'
                          )}
                        >
                          Trách nhiệm &amp; Hết lòng
                        </span>
                        <p
                          className={cn(
                            'text-xs leading-relaxed',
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
                      data-value-slot="2"
                      data-card-level="3"
                      onMouseEnter={() => setHoveredPillarOrValue('val-2')}
                      onMouseLeave={() => setHoveredPillarOrValue(null)}
                      onClick={() =>
                        showToast('Giá trị 02: Kịp Thời - Nhanh nhạy & Đúng lúc', 'success')
                      }
                      className={cn(
                        'about-triplet-item h-full min-h-0 rounded-xl p-3 border shadow-md flex flex-col justify-start relative overflow-hidden cursor-pointer min-w-0',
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
                      <div className="relative z-10 flex flex-col gap-1.5 min-w-0">
                        <div
                          className={cn(
                            'flex items-start gap-1.5 min-w-0',
                            isDark ? 'text-pink-300' : 'text-pink-800'
                          )}
                        >
                          <Clock
                            className={cn(
                              'w-4 h-4 shrink-0 mt-0.5',
                              isDark ? 'text-pink-300' : 'text-pink-700'
                            )}
                          />
                          <h4
                            className={cn(
                              'bento-unified-title break-words min-w-0',
                              isDark ? 'text-pink-300' : 'text-pink-800'
                            )}
                          >
                            Kịp thời nhanh nhạy
                          </h4>
                        </div>
                        <span
                          className={cn(
                            'about-chip-label font-bold',
                            isDark ? 'text-pink-200' : 'text-pink-700'
                          )}
                        >
                          Tốc độ &amp; Đúng lúc
                        </span>
                        <p
                          className={cn(
                            'text-xs leading-relaxed',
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
                      data-value-slot="3"
                      data-card-level="3"
                      onMouseEnter={() => setHoveredPillarOrValue('val-3')}
                      onMouseLeave={() => setHoveredPillarOrValue(null)}
                      onClick={() =>
                        showToast('Giá trị 03: Đồng Cảm Chân Thành - Lắng nghe & Thấu cảm', 'success')
                      }
                      className={cn(
                        'about-triplet-item h-full min-h-0 rounded-xl p-3 border shadow-md flex flex-col justify-start relative overflow-hidden cursor-pointer min-w-0',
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
                      <div className="relative z-10 flex flex-col gap-1.5 min-w-0">
                        <div
                          className={cn(
                            'flex items-start gap-1.5 min-w-0',
                            isDark ? 'text-violet-300' : 'text-violet-800'
                          )}
                        >
                          <HeartHandshake
                            className={cn(
                              'w-4 h-4 shrink-0 mt-0.5',
                              isDark ? 'text-violet-300' : 'text-violet-700'
                            )}
                          />
                          <h4
                            className={cn(
                              'bento-unified-title break-words min-w-0',
                              isDark ? 'text-violet-300' : 'text-violet-800'
                            )}
                          >
                            Đồng cảm chân thành
                          </h4>
                        </div>
                        <span
                          className={cn(
                            'about-chip-label font-bold',
                            isDark ? 'text-violet-200' : 'text-violet-700'
                          )}
                        >
                          Lắng nghe &amp; Thấu cảm
                        </span>
                        <p
                          className={cn(
                            'text-xs leading-relaxed',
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
                    'md:col-span-1 lg:col-span-5 h-full min-h-0 flex flex-col justify-between gap-3 relative overflow-hidden',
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
                      className={cn(
                        'flex items-start gap-2 min-w-0',
                        isDark ? 'text-amber-300' : 'text-amber-700'
                      )}
                    >
                      <Target
                        className={cn(
                          'w-5 h-5 shrink-0 mt-0.5',
                          isDark ? 'text-amber-300' : 'text-amber-700'
                        )}
                      />
                      <h3
                        className={cn(
                          'bento-unified-title',
                          isDark ? 'text-amber-300' : 'text-amber-700'
                        )}
                      >
                        Triết lý tầm nhìn
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          copySnippet(
                            '“Tôi luôn nỗ lực để mang lại sản phẩm, dịch vụ chất lượng cao với chi phí hợp lý. Và trên hết, để mỗi khách hàng cảm nhận được một điều đơn giản mà rất lớn: họ luôn được lắng nghe.” — Nguyễn Hùng Thái',
                            'Triết lý tầm nhìn'
                          )
                        }
                        className={cn(
                          'p-1.5 rounded-lg cursor-pointer',
                          isDark
                            ? 'bg-white/10 hover:bg-white/20 text-gray-200'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        )}
                        title="Sao chép câu nói"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <span
                        className={cn(
                          'about-chip-label font-bold uppercase tracking-wider border px-2.5 py-0.5 rounded-full',
                          isDark
                            ? 'text-amber-300 bg-amber-400/15 border-amber-400/30'
                            : 'text-amber-800 bg-amber-100/90 border-amber-200'
                        )}
                      >
                        Tầm nhìn 2026+
                      </span>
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

      {/* ===================================================================== */}
      {/* MODAL PHÓNG TO CHI TIẾT (HERO / 4 DẤU ẤN)                             */}
      {/* ===================================================================== */}
      {focusedBentoCard &&
        (() => {
          const modalNode = (
            <div
              onClick={() => setFocusedBentoCard(null)}
              className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className={cn(
                  'theme-modal-card w-full max-w-4xl rounded-2xl border p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto',
                  isFlatSoftUi
                    ? isDark
                      ? 'bg-gray-900/95 border-white/15 text-white'
                      : 'bg-white/95 border-slate-200 text-slate-900'
                    : 'bg-[var(--bg-popup,var(--surface-primary-bg,var(--bg-card)))] border-[var(--border-popup,var(--surface-primary-border,var(--border-card)))] text-[var(--text-primary)]'
                )}
              >
                <div
                  className={cn(
                    'flex items-center justify-between pb-3 mb-4 border-b',
                    isFlatSoftUi
                      ? isDark ? 'border-white/10' : 'border-slate-200'
                      : 'border-[var(--surface-tertiary-border,var(--border-subcard))]'
                  )}
                >
                  <div
                    className={cn(
                      'flex items-start gap-2.5',
                      focusedBentoCard === 'hero'
                        ? isDark
                          ? 'text-cyan-400'
                          : 'text-cyan-700'
                        : isDark
                          ? 'text-emerald-400'
                          : 'text-emerald-700'
                    )}
                  >
                    {focusedBentoCard === 'hero' ? (
                      <Bot
                        className={cn(
                          'w-5 h-5 shrink-0 mt-0.5',
                          isDark ? 'text-cyan-400' : 'text-cyan-700'
                        )}
                      />
                    ) : (
                      <BarChart3
                        className={cn(
                          'w-5 h-5 shrink-0 mt-0.5',
                          isDark ? 'text-emerald-400' : 'text-emerald-700'
                        )}
                      />
                    )}
                    <h3
                      className={cn(
                        'text-lg font-bold leading-tight',
                        focusedBentoCard === 'hero'
                          ? isDark
                            ? 'text-cyan-400'
                            : 'text-cyan-700'
                          : isDark
                            ? 'text-emerald-400'
                            : 'text-emerald-700'
                      )}
                    >
                      {focusedBentoCard === 'hero'
                        ? 'Chân Dung Chuyên Gia & Trợ Lý Ảo'
                        : '4 Dấu Ấn Năng Lực Vận Hành Thực Chiến'}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFocusedBentoCard(null)}
                    className={cn(
                      'p-2 rounded-full cursor-pointer',
                      isDark
                        ? 'bg-white/10 hover:bg-white/20 text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    )}
                    aria-label="Đóng cửa sổ"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {focusedBentoCard === 'hero' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
                    <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-white/15">
                      <video
                        ref={(el) =>
                          enforceBgVideoAttributes(el, { muted: true, autoplay: true, loop: true })
                        }
                        src={ABOUT_VIDEO_2_STREAM_URL}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="auto"
                        controls={false}
                        disablePictureInPicture
                        controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
                        aria-hidden="true"
                        tabIndex={-1}
                        onLoadedMetadata={(e) =>
                          ensureBgVideoPlaying(e.currentTarget, {
                            muted: true,
                            autoplay: true,
                            loop: true,
                          })
                        }
                        onLoadedData={(e) =>
                          ensureBgVideoPlaying(e.currentTarget, {
                            muted: true,
                            autoplay: true,
                            loop: true,
                          })
                        }
                        onCanPlay={(e) =>
                          ensureBgVideoPlaying(e.currentTarget, {
                            muted: true,
                            autoplay: true,
                            loop: true,
                          })
                        }
                        onPlaying={(e) =>
                          enforceBgVideoAttributes(e.currentTarget, {
                            muted: true,
                            autoplay: true,
                            loop: true,
                          })
                        }
                        onPause={(e) => {
                          if (typeof document !== 'undefined' && document.hidden) return;
                          if (e.currentTarget.seeking) return;
                          ensureBgVideoPlaying(e.currentTarget, {
                            muted: true,
                            autoplay: true,
                            loop: true,
                          });
                        }}
                        onEnded={(e) =>
                          restartBgVideoLoop(e.currentTarget, {
                            muted: true,
                            autoplay: true,
                            loop: true,
                          })
                        }
                        className="w-full h-full object-cover object-[50%_20%] pointer-events-none select-none"
                      />
                    </div>
                    <div
                      className={cn(
                        'space-y-3 text-sm',
                        isDark ? 'text-gray-200' : 'text-slate-700'
                      )}
                    >
                      <div
                        className={cn(
                          'inline-flex items-center gap-1.5 text-xs font-bold',
                          isDark ? 'text-cyan-400' : 'text-cyan-700'
                        )}
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Lãnh Đạo Vận Hành CX 22+ Năm</span>
                      </div>
                      <h4
                        className={cn(
                          'text-xl font-bold',
                          isDark ? 'text-white' : 'text-slate-900'
                        )}
                      >
                        Nguyễn Hùng Thái
                      </h4>
                      <p className="leading-relaxed">
                        Một chuyên gia dịch vụ khách hàng với hơn{' '}
                        <strong className={isDark ? 'text-white' : 'text-slate-900'}>
                          22 năm kinh nghiệm thực chiến
                        </strong>
                        . Với tôi, Chăm Sóc Khách Hàng không chỉ là phục vụ, mà là sự đồng hành. Mỗi
                        cuộc trò chuyện, mỗi khoảnh khắc, dù là nhỏ nhất, đều là một cơ hội quý giá:
                        để lắng nghe, để thấu hiểu, và để tạo ra những trải nghiệm vượt trên cả sự
                        mong đợi.
                      </p>
                      <div
                        className={cn(
                          'p-2.5 rounded-xl border font-bold text-center text-xs sm:text-sm',
                          isDark
                            ? 'bg-purple-600/25 border-purple-400/30 text-purple-200'
                            : 'bg-purple-50 border-purple-200 text-purple-800'
                        )}
                      >
                        Hiệu quả – Nhân văn – Bền vững
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {ABOUT_PROFILE_STATS.map((stat) => {
                        const IconComp = stat.icon;
                        return (
                          <div
                            key={stat.id}
                            className={cn(
                              'p-4 rounded-xl border flex flex-col justify-between',
                              isFlatSoftUi
                                ? isDark
                                  ? 'bg-gray-800/90 border-white/10'
                                  : 'bg-slate-50 border-slate-200'
                                : 'bg-[var(--surface-secondary-bg,var(--bg-card))] border-[var(--surface-secondary-border,var(--border-subcard))]'
                            )}
                          >
                            <div
                              className="w-9 h-9 rounded-xl flex items-center justify-center"
                              style={{ backgroundColor: `${stat.color}25` }}
                            >
                              <IconComp className="w-4 h-4" style={{ color: stat.color }} />
                            </div>
                            <div className="my-3">
                              <span
                                className="text-2xl font-bold block"
                                style={{ color: stat.color }}
                              >
                                {stat.metric}
                              </span>
                              <span
                                className={cn(
                                  'text-xs font-bold block mt-0.5',
                                  isFlatSoftUi
                                    ? isDark ? 'text-gray-400' : 'text-slate-600'
                                    : 'text-[var(--text-muted,var(--text-secondary))]'
                                )}
                              >
                                {stat.unitVi}
                              </span>
                            </div>
                            <p
                              className={cn(
                                'text-xs leading-relaxed',
                                isFlatSoftUi
                                  ? isDark ? 'text-gray-300' : 'text-slate-700'
                                  : 'text-[var(--text-secondary,var(--text-primary))]'
                              )}
                            >
                              {stat.desc}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                    <div
                      className={cn(
                        'p-3.5 rounded-xl border text-xs sm:text-sm',
                        isFlatSoftUi
                          ? isDark
                            ? 'bg-white/5 border-white/10 text-gray-300'
                            : 'bg-slate-50 border-slate-200 text-slate-700'
                          : 'bg-[var(--surface-tertiary-bg,var(--bg-subcard))] border-[var(--surface-tertiary-border,var(--border-subcard))] text-[var(--text-secondary,var(--text-primary))]'
                      )}
                    >
                      <strong className={isFlatSoftUi ? (isDark ? 'text-white' : 'text-slate-900') : 'text-[var(--text-heading,var(--text-primary))]'}>
                        💡 Triết lý đo lường thực chiến:
                      </strong>{' '}
                      Số liệu phản ánh năng lực kiểm soát chi tiết từ vi mô (từng cuộc gọi, khiếu
                      nại, phản hồi khách hàng) đến vĩ mô (chiến lược ngân sách, nhân sự, kiến trúc
                      hệ thống CRM và chuyển đổi số).
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
          return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
        })()}
    </div>
  );
};

export const AboutView = memo(AboutViewComponent);
export default AboutView;
