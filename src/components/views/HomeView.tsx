'use client';

import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AudioWaveform, Loader2, Play, RotateCcw, Square, Volume2, VolumeX } from 'lucide-react';
import { WebIcon, createFaIcon } from '@/components/ui/WebIcon';
import { SiteTheme } from '@/types';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/context/LanguageContext';
import { evaluateOverallLayoutTypography } from '@/config/typographyScale';
import { resolveTheme } from '@/config/ui/themeResolver';
import { cn } from '@/lib/utils';
import {
  enforceBgVideoAttributes,
  ensureBgVideoPlaying,
  normalizePlayableMp4Src,
  resetMp4FallbackState,
  restartBgVideoLoop,
  tryRecoverMp4VideoError,
} from '@/utils/videoPlayback';

const Sparkles = createFaIcon('sparkles');

export interface HomeViewProps {
  slideIndex?: number;
  currentTheme?: SiteTheme;
  onNavigateContact: () => void;
  onNavigatePage?: (pageIndex: number) => void;
  onOpenPagesCarousel?: () => void;
  onShowNotification?: (msg: string) => void;
}

// Video 1 & Video 2 Trang chủ: Phong Thái Lãnh Đạo & Tầm Nhìn (MP4)
export const HOME_VIDEO_1_SRC =
  'https://cdn.scena.ai/project/10169/eae59f7007421658e611c298c206755ca060c878d07087694c06935208b9d8f9.mp4';
export const HOME_VIDEO_2_SRC =
  'https://cdn.scena.ai/project/10169/0f6e39f01533134c70012f61be38d29126100c0300c9c0ea607adb305b5f7102.mp4';

const HOME_VIDEO_1_PLAYABLE_URL = normalizePlayableMp4Src(HOME_VIDEO_1_SRC);
const HOME_VIDEO_2_PLAYABLE_URL = normalizePlayableMp4Src(HOME_VIDEO_2_SRC);

export const HomeView: React.FC<HomeViewProps> = React.memo(({
  currentTheme = 'liquid-glass',
  onNavigateContact,
  onNavigatePage,
  onShowNotification,
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const { cardStyle } = useTheme();
  const prefersReducedMotion = useReducedMotion();

  const effectiveCardStyle = cardStyle || currentTheme;
  const resolvedHomeTheme = resolveTheme(effectiveCardStyle);
  const { buttons: btnPresets, circleStage } = resolvedHomeTheme.componentPresets;
  const { socialIconVariants } = circleStage;

  const homeContainerRef = useRef<HTMLDivElement | null>(null);

  // Card Video Trang Chủ 2 lớp (Video 1: Nền tự động phát, lặp vô tận · Video 2: Giới thiệu tự động phát, lặp vô tận)
  const homeVideo1Ref = useRef<HTMLVideoElement | null>(null);
  const homeVideo2Ref = useRef<HTMLVideoElement | null>(null);
  const [homeVideo1PlaySrc, setHomeVideo1PlaySrc] = useState<string>(HOME_VIDEO_1_PLAYABLE_URL);
  const [homeVideo2PlaySrc, setHomeVideo2PlaySrc] = useState<string>(HOME_VIDEO_2_PLAYABLE_URL);
  const [isHomeVideo2Active, setIsHomeVideo2Active] = useState<boolean>(false);
  const [isHomeVid1Ready, setIsHomeVid1Ready] = useState<boolean>(false);
  const [isHomeVid2Ready, setIsHomeVid2Ready] = useState<boolean>(false);
  const [homeVid1Error, setHomeVid1Error] = useState<boolean>(false);
  const [homeVid2Error, setHomeVid2Error] = useState<boolean>(false);
  const [isHomeVid1Muted, setIsHomeVid1Muted] = useState<boolean>(true);
  const [isHomeVid2Muted, setIsHomeVid2Muted] = useState<boolean>(false);
  const isHomeVideo2ActiveRef = useRef<boolean>(false);
  isHomeVideo2ActiveRef.current = isHomeVideo2Active;
  const isHomeVid1MutedRef = useRef<boolean>(true);
  isHomeVid1MutedRef.current = isHomeVid1Muted;
  const isHomeVid2MutedRef = useRef<boolean>(false);
  isHomeVid2MutedRef.current = isHomeVid2Muted;

  const recoverHomeVideo1 = useCallback((el: HTMLVideoElement | null): boolean => {
    if (!el) return false;
    const recovered = tryRecoverMp4VideoError(el, HOME_VIDEO_1_SRC, {
      muted: isHomeVid1MutedRef.current,
      autoplay: !isHomeVideo2ActiveRef.current,
      loop: true,
      onFallbackSrc: (nextSrc) => setHomeVideo1PlaySrc(nextSrc),
    });
    if (!recovered) {
      setHomeVid1Error(true);
    }
    return recovered;
  }, []);

  const recoverHomeVideo2 = useCallback(
    (el: HTMLVideoElement | null): boolean => {
      if (!el) return false;
      const recovered = tryRecoverMp4VideoError(el, HOME_VIDEO_2_SRC, {
        muted: isHomeVid2MutedRef.current,
        autoplay: isHomeVideo2ActiveRef.current,
        loop: true,
        onFallbackSrc: (nextSrc) => setHomeVideo2PlaySrc(nextSrc),
      });
      if (!recovered) {
        setHomeVid2Error(true);
        if (isHomeVideo2ActiveRef.current) {
          isHomeVideo2ActiveRef.current = false;
          setIsHomeVideo2Active(false);
          onShowNotification?.(
            isEn
              ? 'Unable to play Video 2 right now. Returned to Video 1.'
              : 'Không thể phát Video 2 lúc này — đã quay lại Video 1.'
          );
          const v1 = homeVideo1Ref.current;
          if (v1) {
            ensureBgVideoPlaying(v1, {
              muted: isHomeVid1MutedRef.current,
              autoplay: true,
              loop: true,
            });
          }
        }
      }
      return recovered;
    },
    [isEn, onShowNotification]
  );

  const tryStartHomeVideo2 = useCallback(
    (el: HTMLVideoElement | null, muted: boolean) => {
      if (!el || !isHomeVideo2ActiveRef.current) return;
      el.preload = 'auto';
      enforceBgVideoAttributes(el, { muted, autoplay: true, loop: true });
      if (typeof document !== 'undefined' && document.hidden) return;
      if (el.readyState === 0) {
        try {
          el.load();
        } catch {
          // Ignore load error; onError handles proxy fallback
        }
        return;
      }
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err: unknown) => {
          if (!isHomeVideo2ActiveRef.current) return;
          const errName =
            err && typeof err === 'object' && 'name' in err
              ? String((err as { name?: unknown }).name ?? '')
              : '';
          if (errName === 'AbortError') {
            if (el.readyState >= 2 && el.paused && !document.hidden) {
              window.setTimeout(() => {
                if (!el.isConnected || !el.paused || document.hidden || !isHomeVideo2ActiveRef.current) return;
                el.play().catch(() => {});
              }, 90);
            }
            return;
          }
          if (errName === 'NotAllowedError' && !muted) {
            isHomeVid2MutedRef.current = true;
            setIsHomeVid2Muted(true);
            enforceBgVideoAttributes(el, { muted: true, autoplay: true, loop: false });
            el.play().catch(() => {});
            onShowNotification?.(
              isEn
                ? 'Browser blocked unmuted playback — tap the speaker icon to unmute.'
                : 'Trình duyệt tạm chặn âm thanh tự động — bấm biểu tượng loa để bật tiếng.'
            );
            return;
          }
          if (errName === 'NotSupportedError') {
            recoverHomeVideo2(el);
          }
        });
      }
    },
    [isEn, onShowNotification, recoverHomeVideo2]
  );

  const attachHomeVideo1Ref = useCallback((el: HTMLVideoElement | null) => {
    homeVideo1Ref.current = el;
    if (!el) return;
    if (isHomeVideo2ActiveRef.current) return;
    enforceBgVideoAttributes(el, { muted: isHomeVid1MutedRef.current, autoplay: true, loop: true });
    ensureBgVideoPlaying(el, { muted: isHomeVid1MutedRef.current, autoplay: true, loop: true });
  }, []);

  const warmUpHomeVideo2 = useCallback(() => {
    const v2 = homeVideo2Ref.current;
    if (!v2) return;
    if (v2.preload !== 'auto') {
      v2.preload = 'auto';
    }
    if (v2.readyState === 0 && (v2.networkState === 0 || v2.networkState === 3)) {
      try {
        v2.load();
      } catch {
        // Ignore preload errors
      }
    }
  }, []);

  const retryHomeVideo1 = useCallback(() => {
    SoundEngine.playTap();
    const v1 = homeVideo1Ref.current;
    setHomeVid1Error(false);
    setIsHomeVid1Ready(false);
    setHomeVideo1PlaySrc(HOME_VIDEO_1_PLAYABLE_URL);
    if (v1) {
      resetMp4FallbackState(v1);
      v1.src = HOME_VIDEO_1_PLAYABLE_URL;
      try {
        v1.load();
      } catch {
        // Ignore reload exception
      }
      ensureBgVideoPlaying(v1, {
        muted: isHomeVid1MutedRef.current,
        autoplay: !isHomeVideo2ActiveRef.current,
        loop: true,
      });
    }
  }, []);

  const toggleHomeVid1Mute = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    SoundEngine.playTap();
    setIsHomeVid1Muted((prev) => {
      const nextMuted = !prev;
      isHomeVid1MutedRef.current = nextMuted;
      const v1 = homeVideo1Ref.current;
      if (v1) {
        v1.muted = nextMuted;
        if (!nextMuted && v1.paused) {
          v1.play().catch(() => {});
        }
      }
      return nextMuted;
    });
  }, []);

  const toggleHomeVid2Mute = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    SoundEngine.playTap();
    setIsHomeVid2Muted((prev) => {
      const nextMuted = !prev;
      isHomeVid2MutedRef.current = nextMuted;
      const v2 = homeVideo2Ref.current;
      if (v2) {
        v2.muted = nextMuted;
        if (!nextMuted && v2.paused) {
          v2.play().catch(() => {});
        }
      }
      return nextMuted;
    });
  }, []);

  const switchToHomeVideo2 = useCallback(() => {
    SoundEngine.playTap();
    const v1 = homeVideo1Ref.current;
    const v2 = homeVideo2Ref.current;
    setHomeVid2Error(false);
    isHomeVideo2ActiveRef.current = true;
    setIsHomeVideo2Active(true);
    if (v2) {
      if (v2.error || v2.networkState === 3) {
        resetMp4FallbackState(v2);
        setIsHomeVid2Ready(false);
        setHomeVideo2PlaySrc(HOME_VIDEO_2_PLAYABLE_URL);
        v2.src = HOME_VIDEO_2_PLAYABLE_URL;
      } else if (v2.readyState >= 2) {
        setIsHomeVid2Ready(true);
      }
      v2.preload = 'auto';
      if (v2.readyState >= 2 && v1 && !v1.paused) {
        v1.pause();
      }
      if (v2.readyState >= 1 && v2.currentTime > 0.25) {
        try {
          v2.currentTime = 0;
        } catch {
          // Ignore seek errors
        }
      }
      tryStartHomeVideo2(v2, isHomeVid2MutedRef.current);
    }
  }, [tryStartHomeVideo2]);

  const stopAndReturnToHomeVideo1 = useCallback(() => {
    SoundEngine.playTap();
    const v1 = homeVideo1Ref.current;
    const v2 = homeVideo2Ref.current;
    if (v2 && !v2.paused) {
      v2.pause();
    }
    isHomeVideo2ActiveRef.current = false;
    setIsHomeVideo2Active(false);
    if (v1) {
      v1.muted = isHomeVid1MutedRef.current;
      ensureBgVideoPlaying(v1, {
        muted: isHomeVid1MutedRef.current,
        autoplay: true,
        loop: true,
      });
    }
  }, []);

  // Watchdog: if direct CDN stalls before first frame arrives, fall back to same-origin /api/media/mp4 range proxy
  useEffect(() => {
    if (isHomeVid1Ready || homeVid1Error) return;
    const timer = window.setTimeout(() => {
      const v1 = homeVideo1Ref.current;
      if (!v1 || v1.readyState >= 2) return;
      if (v1.dataset.mp4FallbackStage !== 'reloaded') {
        recoverHomeVideo1(v1);
      }
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [homeVid1Error, homeVideo1PlaySrc, isHomeVid1Ready, recoverHomeVideo1]);

  useEffect(() => {
    if (!isHomeVideo2Active || isHomeVid2Ready || homeVid2Error) return;
    const timer = window.setTimeout(() => {
      const v2 = homeVideo2Ref.current;
      if (!v2 || v2.readyState >= 2 || !isHomeVideo2ActiveRef.current) return;
      if (v2.dataset.mp4FallbackStage !== 'reloaded') {
        recoverHomeVideo2(v2);
      }
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [homeVid2Error, homeVideo2PlaySrc, isHomeVid2Ready, isHomeVideo2Active, recoverHomeVideo2]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const resumeActiveVideo = () => {
      if (document.hidden) return;
      if (isHomeVideo2ActiveRef.current) {
        const v2 = homeVideo2Ref.current;
        if (v2 && v2.paused) {
          tryStartHomeVideo2(v2, isHomeVid2MutedRef.current);
        }
        return;
      }
      const v1 = homeVideo1Ref.current;
      if (v1 && v1.paused) {
        ensureBgVideoPlaying(v1, {
          muted: isHomeVid1MutedRef.current,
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
  }, [tryStartHomeVideo2]);

  // Broadcast active slide state (single screen on Home)
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('app:slide-changed', {
        detail: { tabIndex: 0, slide: 0, totalSlides: 1 },
      })
    );
  }, []);

  // Width calculations for centered 1000px main card
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );

  useLayoutEffect(() => {
    const container = homeContainerRef.current;
    const updateWidths = () => {
      if (typeof window !== 'undefined') {
        setViewportWidth(window.innerWidth);
      }
      evaluateOverallLayoutTypography(document.getElementById('global-content-viewport'));
    };
    updateWidths();
    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateWidths) : null;
    if (ro && container) {
      ro.observe(container);
    }
    window.addEventListener('resize', updateWidths);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateWidths);
    };
  }, []);

  const peekReserve = viewportWidth < 640 ? 16 : 32;
  const homeCardWidth = Math.min(1050, Math.max(260, viewportWidth - peekReserve));
  const homeSideInset = 0;

  const handleQuickNavigateAbout = (e: React.MouseEvent) => {
    e.stopPropagation();
    SoundEngine.playPageFlip();
    onNavigatePage?.(2);
  };

  const handleQuickNavigateContact = (e: React.MouseEvent) => {
    e.stopPropagation();
    SoundEngine.playPageFlip();
    onNavigateContact();
  };

  const handleQuickNavigatePdf = (e: React.MouseEvent) => {
    e.stopPropagation();
    SoundEngine.playTap();
    onNavigatePage?.(16);
    onShowNotification?.(
      isEn ? 'Opening CV Resume preview' : 'Đang mở bản xem trước Hồ sơ cá nhân'
    );
  };

  const contactSocialLinks: Array<{
    id: string;
    icon: string;
    label: string;
    href?: string;
    external?: boolean;
    gradient: string;
    glow: string;
    borderColor: string;
    iconColor: string;
    onClick?: (e: React.MouseEvent) => void;
  }> = [
    {
      id: 'home-social-email',
      icon: 'mail',
      label: 'Email · hungthai84@gmail.com',
      href: 'mailto:hungthai84@gmail.com',
      gradient: socialIconVariants.emailBg,
      glow: socialIconVariants.glowShadow,
      borderColor: socialIconVariants.borderColor,
      iconColor: socialIconVariants.iconColor,
    },
    {
      id: 'home-social-phone',
      icon: 'phone',
      label: 'Zalo & Điện thoại · +84 0909097882',
      href: 'https://zalo.me/0909097882',
      external: true,
      gradient: socialIconVariants.phoneBg,
      glow: socialIconVariants.glowShadow,
      borderColor: socialIconVariants.borderColor,
      iconColor: socialIconVariants.iconColor,
    },
    {
      id: 'home-social-linkedin',
      icon: 'linkedin',
      label: 'LinkedIn · linkedin.com/in/hungthai84',
      href: 'https://www.linkedin.com/in/hungthai84/',
      external: true,
      gradient: socialIconVariants.linkedinBg,
      glow: socialIconVariants.glowShadow,
      borderColor: socialIconVariants.borderColor,
      iconColor: socialIconVariants.iconColor,
    },
    {
      id: 'home-social-website',
      icon: 'globe',
      label: 'Trang web · nguyenhungthai.powerservice.one',
      href: 'https://nguyenhungthai.powerservice.one/',
      external: true,
      gradient: socialIconVariants.websiteBg,
      glow: socialIconVariants.glowShadow,
      borderColor: socialIconVariants.borderColor,
      iconColor: socialIconVariants.iconColor,
    },
    {
      id: 'home-social-pdf',
      icon: 'file-text',
      label: isEn ? 'View & Download CV Profile' : 'Xem & Tải Hồ sơ năng lực',
      gradient: socialIconVariants.pdfBg,
      glow: socialIconVariants.glowShadow,
      borderColor: socialIconVariants.borderColor,
      iconColor: socialIconVariants.iconColor,
      onClick: handleQuickNavigatePdf,
    },
  ];

  const mainCardInlineStyle: React.CSSProperties = {
    width: 'var(--home-main-card-w, min(calc(100vw - 32px), var(--main-card-target-w, 1200px)))',
    maxWidth: 'var(--main-card-target-w, 1200px)',
    flex: '0 0 auto',
    height: '100%',
    minHeight: '0px',
    maxHeight: '100%',
    margin: '0 auto',
    padding: 'var(--main-card-padding, clamp(12px, 1.5vw, 20px))',
    gap: 'clamp(10px, 1.2vw, 15px)',
    borderRadius: 'var(--radius-global, var(--radius-main, 14px))',
  };

  return (
    <div
      ref={homeContainerRef}
      id="home-page-container"
      data-element-name="Trang chủ cá nhân"
      data-element-type="container"
      data-element-page="home"
      data-element-parent="global-content-viewport"
      style={{
        ['--about-card-w' as any]: `${homeCardWidth}px`,
        ['--about-side-inset' as any]: `${homeSideInset}px`,
      }}
      className="main-card relative w-full max-w-full min-w-0 min-h-0 h-full mx-auto flex-1 flex flex-row items-center justify-center p-0 overflow-visible no-scrollbar select-none font-play box-border"
    >
      <div
        id="home-cards-track"
        data-element-name="Track căn giữa Trang chủ"
        data-element-type="container"
        data-element-page="home"
        data-element-parent="home-page-container"
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          minHeight: '100%',
          width: '100%',
          paddingTop: '0px',
          paddingBottom: '0px',
          paddingLeft: '0px',
          paddingRight: '0px',
          boxSizing: 'border-box',
          overflow: 'visible',
        }}
        className="page-cards-track relative w-full h-full min-h-full box-border overflow-visible"
      >
        {/* SCREEN 1: HERO PORTRAIT & LEADERSHIP VISION */}
        <div
          id="home-main-card-1"
          data-main-card="true"
          data-shell-surface="main"
          data-floating-surface="main"
          data-card-level="1"
          data-card-type="hero"
          data-card-surface="glass"
          data-card-elevation="floating"
          data-card-interaction="static"
          data-element-name="Thẻ chính Trang chủ 1 - Tầm nhìn Lãnh đạo"
          data-element-type="card"
          data-element-page="home"
          data-element-parent="home-cards-track"
          style={mainCardInlineStyle}
          className="page-main-card floating-glass-surface floating-surface--main home-screen-main-card relative shrink-0 flex flex-col justify-center items-center overflow-hidden select-none font-play box-border opacity-100"
        >
          <div
            id="home-hero-stage-1"
            data-element-name="Bố cục Trang chủ 2 cột ngang"
            data-element-type="container"
            data-element-page="home"
            data-element-parent="home-main-card-1"
            className="relative flex-1 w-full min-w-0 min-h-0 flex flex-col justify-start md:justify-center overflow-y-auto md:overflow-hidden no-scrollbar rounded-[var(--radius-card,14px)] box-border text-left !p-0 bg-transparent border-0 shadow-none transition-all duration-500 opacity-100 scale-100"
            style={{
              borderRadius: 'var(--radius-card, 14px)',
              background: 'transparent',
              border: 'none',
              boxShadow: 'none',
              backdropFilter: 'none',
              WebkitBackdropFilter: 'none',
            }}
          >
            <div className="relative z-10 w-full my-auto grid grid-cols-1 md:grid-cols-12 items-center gap-3 sm:gap-5 lg:gap-6 px-3 py-2 sm:px-6 sm:py-4 lg:px-8 lg:py-4">
              {/* Cột Trái: Tiêu đề, mô tả, nút CTA & liên kết */}
              <div className="md:col-span-6 flex flex-col justify-center items-start gap-2.5 sm:gap-5 min-w-0 order-2 md:order-1">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border typo-badge font-semibold"
                  style={{
                    background: circleStage.badgeBg,
                    borderColor: circleStage.badgeBorder,
                    color: circleStage.badgeText,
                  }}
                >
                  <WebIcon name="award" className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {isEn
                      ? '22+ Years · CX & Contact Center Leader'
                      : '22+ Năm Thực Chiến · Chuyên Gia CSKH & CX'}
                  </span>
                </div>

                <h1
                  id="home-hero-heading"
                  className="font-play font-extrabold tracking-tight leading-[1.12] typo-h1 max-w-xl"
                  style={{ color: 'var(--text-heading, var(--text-primary))' }}
                >
                  <span className="block">Nguyễn Hùng Thái</span>
                  <span
                    className="block mt-0.5 typo-h2 font-bold"
                    style={{ color: 'var(--text-link, var(--color-primary))' }}
                  >
                    {isEn
                      ? 'Customer Experience & Digital Transformation'
                      : 'Vận Hành CSKH & Chuyển Đổi Số'}
                  </span>
                </h1>

                <p
                  className="typo-body leading-relaxed max-w-lg font-medium"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {isEn
                    ? 'Over 22 years designing, standardizing, and leading large-scale Contact Center & omnichannel CRM operations across telecom, e-commerce, finance, and fintech. Effective – Human-centric – Sustainable.'
                    : 'Hơn 22 năm kinh nghiệm thực chiến kiến tạo, chuẩn hóa quy trình và điều hành hệ thống tổng đài đa kênh quy mô lớn tại các doanh nghiệp hàng đầu. Hiệu quả – Nhân văn – Bền vững.'}
                </p>

                <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
                  <button
                    id="home-hero-cta-primary"
                    type="button"
                    onClick={handleQuickNavigateAbout}
                    onMouseEnter={() => SoundEngine.playTap()}
                    style={{
                      background: btnPresets.primaryBg,
                      color: btnPresets.primaryText,
                      borderColor: btnPresets.primaryBorder,
                      boxShadow: btnPresets.primaryShadow,
                    }}
                    className="w-full sm:w-[190px] min-w-[185px] h-[48px] min-h-[48px] px-4 py-2.5 rounded-[var(--radius-global,14px)] font-extrabold typo-button hover:brightness-105 hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center justify-center gap-2 cursor-pointer border"
                  >
                    <WebIcon name="user-round" strokeWidth={2.6} className="w-4 h-4 shrink-0" />
                    <span className="font-extrabold">{isEn ? 'Explore Profile' : 'Hồ Sơ Năng Lực'}</span>
                  </button>

                  <button
                    id="home-hero-cta-secondary"
                    type="button"
                    onClick={handleQuickNavigateContact}
                    onMouseEnter={() => SoundEngine.playTap()}
                    style={{
                      background: btnPresets.secondaryBg,
                      color: btnPresets.secondaryText,
                      borderColor: btnPresets.secondaryBorder,
                      boxShadow: btnPresets.secondaryShadow,
                    }}
                    className="w-full sm:w-[190px] min-w-[185px] h-[48px] min-h-[48px] px-4 py-2.5 rounded-[var(--radius-global,14px)] border font-extrabold typo-button hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <WebIcon
                      name="mail"
                      strokeWidth={2.6}
                      className="w-4 h-4 shrink-0"
                    />
                    <span className="font-extrabold">{isEn ? 'Contact & Booking' : 'Liên Hệ Ngay'}</span>
                  </button>
                </div>

                <div
                  className="flex flex-wrap items-center gap-3.5 sm:gap-4 pt-3 sm:pt-5"
                  aria-label={isEn ? 'Quick contact links' : 'Kênh kết nối nhanh'}
                >
                  {contactSocialLinks.map((item) => {
                    const sharedClasses =
                      'w-9 h-9 rounded-full inline-flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 hover:brightness-110 cursor-pointer border';
                    const itemStyle: React.CSSProperties = {
                      background: item.gradient,
                      borderColor: item.borderColor,
                      boxShadow: item.glow,
                      color: item.iconColor,
                    };

                    if (item.href) {
                      return (
                        <a
                          key={item.id}
                          id={item.id}
                          href={item.href}
                          target={item.external ? '_blank' : undefined}
                          rel={item.external ? 'noopener noreferrer' : undefined}
                          aria-label={item.label}
                          title={item.label}
                          onClick={() => SoundEngine.playTap()}
                          className={sharedClasses}
                          style={itemStyle}
                        >
                          <WebIcon name={item.icon} className="w-[17px] h-[17px] text-current" />
                        </a>
                      );
                    }

                    return (
                      <button
                        key={item.id}
                        id={item.id}
                        type="button"
                        aria-label={item.label}
                        title={item.label}
                        onClick={item.onClick}
                        className={sharedClasses}
                        style={itemStyle}
                      >
                        <WebIcon name={item.icon} className="w-[17px] h-[17px] text-current" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cột Phải: Card Video Trang Chủ tương tác 2 lớp (#home-video-card) */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                className="w-full min-w-0 md:col-span-6 flex items-stretch justify-center order-1 md:order-2 py-0 sm:py-2"
              >
                <div
                  id="home-video-card"
                  data-section-card="true"
                  data-media-card="video"
                  data-card-level="2"
                  data-card-type="media"
                  data-card-surface="glass"
                  data-card-elevation="elevated"
                  data-element-name="Card Video Trang Chủ"
                  data-element-type="card"
                  data-element-page="home"
                  data-element-parent="home-hero-stage-1"
                  className="bento-card glass-card relative flex flex-col items-stretch justify-center w-full aspect-video min-h-[260px] sm:min-h-[320px] lg:min-h-[350px] mx-auto rounded-[var(--radius-card,14px)] p-[5px] transition-all duration-300 overflow-hidden"
                >
                  <div className="relative flex-1 w-full h-full min-h-[250px] sm:min-h-[310px] lg:min-h-[340px] rounded-[var(--radius-card,14px)] overflow-hidden bg-slate-950">
                    {/* VIDEO 1 (Nền video mặc định: Autoplay, Muted, Loop vô tận) */}
                    <video
                      id="home-vid-1"
                      ref={attachHomeVideo1Ref}
                      src={homeVideo1PlaySrc}
                      autoPlay
                      muted={isHomeVid1Muted}
                      loop
                      playsInline
                      preload="auto"
                      controls={false}
                      disablePictureInPicture
                      controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
                      aria-hidden="true"
                      tabIndex={-1}
                      onLoadedMetadata={(e) => {
                        setHomeVid1Error(false);
                        if (isHomeVideo2ActiveRef.current && isHomeVid2Ready) return;
                        ensureBgVideoPlaying(e.currentTarget, {
                          muted: isHomeVid1MutedRef.current,
                          autoplay: true,
                          loop: true,
                        });
                      }}
                      onLoadedData={(e) => {
                        setIsHomeVid1Ready(true);
                        setHomeVid1Error(false);
                        if (isHomeVideo2ActiveRef.current && isHomeVid2Ready) return;
                        ensureBgVideoPlaying(e.currentTarget, {
                          muted: isHomeVid1MutedRef.current,
                          autoplay: true,
                          loop: true,
                        });
                      }}
                      onCanPlay={(e) => {
                        setIsHomeVid1Ready(true);
                        setHomeVid1Error(false);
                        if (isHomeVideo2ActiveRef.current && isHomeVid2Ready) return;
                        ensureBgVideoPlaying(e.currentTarget, {
                          muted: isHomeVid1MutedRef.current,
                          autoplay: true,
                          loop: true,
                        });
                      }}
                      onPlaying={(e) => {
                        setIsHomeVid1Ready(true);
                        setHomeVid1Error(false);
                        enforceBgVideoAttributes(e.currentTarget, {
                          muted: isHomeVid1MutedRef.current,
                          autoplay: true,
                          loop: true,
                        });
                      }}
                      onPause={(e) => {
                        if (isHomeVideo2ActiveRef.current) return;
                        if (typeof document !== 'undefined' && document.hidden) return;
                        if (e.currentTarget.seeking) return;
                        ensureBgVideoPlaying(e.currentTarget, {
                          muted: isHomeVid1MutedRef.current,
                          autoplay: true,
                          loop: true,
                        });
                      }}
                      onStalled={(e) => {
                        if (e.currentTarget.readyState < 2) {
                          recoverHomeVideo1(e.currentTarget);
                        }
                      }}
                      onEnded={(e) => {
                        if (isHomeVideo2ActiveRef.current) return;
                        restartBgVideoLoop(e.currentTarget, {
                          muted: isHomeVid1MutedRef.current,
                          autoplay: true,
                          loop: true,
                        });
                      }}
                      onError={(e) => {
                        recoverHomeVideo1(e.currentTarget);
                      }}
                      className={cn(
                        'absolute inset-0 w-full h-full object-cover object-[50%_22%] select-none pointer-events-none transition-opacity duration-500',
                        isHomeVideo2Active && isHomeVid2Ready
                          ? 'opacity-0 pointer-events-none z-[1]'
                          : 'opacity-100 z-[2]'
                      )}
                    />

                    {/* VIDEO 2 (Nền video giới thiệu: Autoplay, Loop vô tận khi kích hoạt) */}
                    <video
                      id="home-vid-2"
                      ref={homeVideo2Ref}
                      src={homeVideo2PlaySrc}
                      autoPlay={isHomeVideo2Active}
                      loop
                      muted={isHomeVid2Muted}
                      playsInline
                      preload="metadata"
                      controls={false}
                      disablePictureInPicture
                      controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
                      aria-hidden="true"
                      tabIndex={-1}
                      onLoadedMetadata={(e) => {
                        setHomeVid2Error(false);
                        if (isHomeVideo2ActiveRef.current && e.currentTarget.readyState >= 2) {
                          setIsHomeVid2Ready(true);
                          tryStartHomeVideo2(e.currentTarget, isHomeVid2MutedRef.current);
                        }
                      }}
                      onLoadedData={(e) => {
                        setIsHomeVid2Ready(true);
                        setHomeVid2Error(false);
                        if (isHomeVideo2ActiveRef.current && e.currentTarget.paused) {
                          tryStartHomeVideo2(e.currentTarget, isHomeVid2MutedRef.current);
                        }
                      }}
                      onCanPlay={(e) => {
                        setIsHomeVid2Ready(true);
                        setHomeVid2Error(false);
                        if (isHomeVideo2ActiveRef.current && e.currentTarget.paused) {
                          tryStartHomeVideo2(e.currentTarget, isHomeVid2MutedRef.current);
                        }
                      }}
                      onPlaying={(e) => {
                        setIsHomeVid2Ready(true);
                        setHomeVid2Error(false);
                        const v1 = homeVideo1Ref.current;
                        if (v1 && !v1.paused) {
                          v1.pause();
                        }
                        enforceBgVideoAttributes(e.currentTarget, {
                          muted: isHomeVid2MutedRef.current,
                          autoplay: true,
                          loop: true,
                        });
                      }}
                      onStalled={(e) => {
                        if (isHomeVideo2ActiveRef.current && e.currentTarget.readyState < 2) {
                          recoverHomeVideo2(e.currentTarget);
                        }
                      }}
                      onEnded={(e) => {
                        if (!isHomeVideo2ActiveRef.current) return;
                        restartBgVideoLoop(e.currentTarget, {
                          muted: isHomeVid2MutedRef.current,
                          autoplay: true,
                          loop: true,
                        });
                      }}
                      onError={(e) => {
                        recoverHomeVideo2(e.currentTarget);
                      }}
                      className={cn(
                        'absolute inset-0 w-full h-full object-cover object-[50%_22%] select-none pointer-events-none transition-opacity duration-500',
                        isHomeVideo2Active && isHomeVid2Ready
                          ? 'opacity-100 z-[3]'
                          : 'opacity-0 pointer-events-none z-[1]'
                      )}
                    />

                    {/* Trạng thái tải / lỗi dự phòng nếu video chưa sẵn sàng */}
                    {homeVid1Error && !isHomeVideo2Active && (
                      <div className="absolute inset-0 z-[15] flex flex-col items-center justify-center gap-3 bg-slate-950/85 backdrop-blur-sm px-6 text-center">
                        <p className="text-xs sm:text-sm text-slate-200 m-0">
                          {isEn
                            ? 'Video stream was interrupted. Tap below to reload.'
                            : 'Luồng video tạm thời bị gián đoạn. Bấm bên dưới để tải lại.'}
                        </p>
                        <button
                          type="button"
                          onClick={retryHomeVideo1}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Retry Video' : 'Thử tải lại video'}</span>
                        </button>
                      </div>
                    )}

                    {/* Lớp phủ nhẹ ở đáy để nổi bật nút */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none z-[5]"
                    />

                    {/* Nhãn trạng thái căn giữa đỉnh hình tròn */}
                    <div className="absolute top-4 sm:top-5 inset-x-0 flex justify-center z-20 pointer-events-none">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-white text-[11px] sm:text-xs font-medium">
                        <span
                          id="home-status-dot"
                          className={cn(
                            'w-2 h-2 rounded-full animate-pulse',
                            isHomeVideo2Active ? 'bg-amber-400' : 'bg-cyan-400'
                          )}
                        />
                        <span id="home-status-label">
                          {isHomeVideo2Active
                            ? !isHomeVid2Ready
                              ? isEn
                                ? 'Video 2 • Loading...'
                                : 'Video 2 • Đang tải...'
                              : isHomeVid2Muted
                                ? isEn
                                  ? 'Video 2 • Muted'
                                  : 'Video 2 • Đang tắt âm'
                                : isEn
                                  ? 'Video 2 • Playing Intro'
                                  : 'Video 2 • Đang giới thiệu'
                            : isHomeVid1Muted
                              ? isEn
                                ? 'Video 1 • Standby'
                                : 'Video 1 • Chế độ chờ'
                              : isEn
                                ? 'Video 1 • Sound On'
                                : 'Video 1 • Đang bật âm'}
                        </span>
                      </div>
                    </div>

                    {/* TIÊU ĐỀ & MÔ TẢ TRONG CARD TRÒN */}
                    <div className="absolute bottom-[68px] sm:bottom-[76px] inset-x-0 px-8 sm:px-10 text-center pointer-events-none z-10">
                      <span className="inline-block px-2.5 py-0.5 mb-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 typo-badge font-semibold uppercase tracking-wider text-cyan-300">
                        {isEn ? 'Leadership Profile • Interactive Video' : 'Hồ Sơ Lãnh Đạo • Interactive Profile'}
                      </span>
                      <h3 className="text-lg sm:text-xl font-extrabold text-white tracking-tight drop-shadow-md m-0">
                        {isEn ? 'Nguyen Hung Thai' : 'Nguyễn Hùng Thái'}
                      </h3>
                      <p className="text-[11px] sm:text-xs text-slate-200/90 mt-0.5 max-w-[240px] sm:max-w-[270px] mx-auto drop-shadow m-0 line-clamp-2">
                        {isEn
                          ? 'Leadership Presence · CX & Contact Center Operations'
                          : 'Phong Thái Lãnh Đạo · Vận Hành CSKH & Trải Nghiệm Khách Hàng'}
                      </p>
                    </div>

                    {/* CỤM NÚT ĐIỀU KHIỂN TRUNG TÂM Ở ĐÁY VIDEO */}
                    <div className="absolute bottom-5 sm:bottom-6 inset-x-0 flex justify-center px-6 z-20">
                      {!isHomeVideo2Active ? (
                        /* NÚT TRẠNG THÁI 1: NGHE GIỚI THIỆU (Dành cho Video 1) */
                        <div
                          id="home-btn-group-video-1"
                          onMouseEnter={warmUpHomeVideo2}
                          onFocus={warmUpHomeVideo2}
                          onTouchStart={warmUpHomeVideo2}
                          className="intro-pill-btn animate-float-btn relative inline-flex items-center p-[2.5px] rounded-full overflow-hidden shadow-[0_0_25px_rgba(99,102,241,0.45)] hover:shadow-[0_0_38px_rgba(56,189,248,0.85)] hover:scale-105 transition-all duration-300"
                        >
                          <span className="animate-border-spin absolute inset-[-150%] bg-[conic-gradient(from_0deg,#38bdf8,#818cf8,#e879f9,#22d3ee,#38bdf8)]" />
                          <div className="relative flex items-center bg-slate-950/90 backdrop-blur-xl rounded-full p-1 text-white">
                            <button
                              type="button"
                              onClick={toggleHomeVid1Mute}
                              title={
                                isHomeVid1Muted
                                  ? isEn
                                    ? 'Unmute Video 1'
                                    : 'Bật âm thanh Video 1'
                                  : isEn
                                    ? 'Mute Video 1'
                                    : 'Tắt âm thanh Video 1'
                              }
                              aria-label={
                                isHomeVid1Muted
                                  ? isEn
                                    ? 'Unmute Video 1'
                                    : 'Bật âm thanh Video 1'
                                  : isEn
                                    ? 'Mute Video 1'
                                    : 'Tắt âm thanh Video 1'
                              }
                              className="w-9 h-9 rounded-full bg-white/10 hover:bg-indigo-500/40 flex items-center justify-center text-cyan-300 hover:text-white transition-all duration-200 shrink-0 cursor-pointer"
                            >
                              {isHomeVid1Muted ? (
                                <VolumeX className="w-4 h-4" />
                              ) : (
                                <Volume2 className="w-4 h-4" />
                              )}
                            </button>
                            <span className="w-[1px] h-5 bg-white/15 mx-1.5" />
                            <button
                              type="button"
                              onClick={switchToHomeVideo2}
                              className="flex items-center gap-2.5 pr-4 pl-1.5 py-1 rounded-full hover:bg-white/10 transition-colors group cursor-pointer"
                            >
                              <span className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform">
                                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                              </span>
                              <span className="text-xs sm:text-sm font-bold tracking-wide bg-gradient-to-r from-white via-cyan-100 to-indigo-200 bg-clip-text text-transparent whitespace-nowrap">
                                {isEn ? 'Listen Intro' : 'Nghe giới thiệu'}
                              </span>
                              <Sparkles className="w-4 h-4 text-cyan-400 group-hover:rotate-12 transition-transform shrink-0" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* NÚT TRẠNG THÁI 2: DỪNG NGHE (Dành cho Video 2 - Tông Hổ Phách / Đỏ Cam) */
                        <div
                          id="home-btn-group-video-2"
                          className="intro-pill-btn animate-float-btn relative inline-flex items-center p-[2.5px] rounded-full overflow-hidden shadow-[0_0_25px_rgba(244,63,94,0.5)] hover:shadow-[0_0_38px_rgba(251,146,60,0.9)] hover:scale-105 transition-all duration-300"
                        >
                          <span className="animate-border-spin absolute inset-[-150%] bg-[conic-gradient(from_0deg,#f43f5e,#f59e0b,#fb7185,#f97316,#f43f5e)]" />
                          <div className="relative flex items-center bg-rose-950/90 backdrop-blur-xl rounded-full p-1 text-white">
                            <button
                              type="button"
                              onClick={toggleHomeVid2Mute}
                              title={
                                isHomeVid2Muted
                                  ? isEn
                                    ? 'Unmute Video 2'
                                    : 'Bật âm thanh Video 2'
                                  : isEn
                                    ? 'Mute Video 2'
                                    : 'Tắt âm thanh Video 2'
                              }
                              aria-label={
                                isHomeVid2Muted
                                  ? isEn
                                    ? 'Unmute Video 2'
                                    : 'Bật âm thanh Video 2'
                                  : isEn
                                    ? 'Mute Video 2'
                                    : 'Tắt âm thanh Video 2'
                              }
                              className="w-9 h-9 rounded-full bg-white/10 hover:bg-rose-500/40 flex items-center justify-center text-amber-300 hover:text-white transition-all duration-200 shrink-0 cursor-pointer"
                            >
                              {isHomeVid2Muted ? (
                                <VolumeX className="w-4 h-4" />
                              ) : (
                                <Volume2 className="w-4 h-4" />
                              )}
                            </button>
                            <span className="w-[1px] h-5 bg-white/15 mx-1.5" />
                            <button
                              type="button"
                              onClick={stopAndReturnToHomeVideo1}
                              className="flex items-center gap-2.5 pr-4 pl-1.5 py-1 rounded-full hover:bg-white/10 transition-colors group cursor-pointer"
                            >
                              <span className="w-7 h-7 rounded-full bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform">
                                {!isHomeVid2Ready ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Square className="w-3 h-3 fill-current" />
                                )}
                              </span>
                              <span className="text-xs sm:text-sm font-bold tracking-wide bg-gradient-to-r from-white via-amber-100 to-rose-200 bg-clip-text text-transparent whitespace-nowrap">
                                {!isHomeVid2Ready
                                  ? isEn
                                    ? 'Loading...'
                                    : 'Đang tải...'
                                  : isEn
                                    ? 'Stop Listening'
                                    : 'Dừng nghe'}
                              </span>
                              <AudioWaveform className="w-4 h-4 text-amber-400 animate-pulse shrink-0" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

