// Magnetic Button, by DesignBookmark (https://designbookmark.com/motion#db-magnetic-button)
'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { WebIcon } from '@/components/ui/WebIcon';
import { useToast } from '@/components/ui/Toast';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/hooks/useTheme';
import { resolveTheme } from '@/config/ui/themeResolver';
import { cn } from '@/lib/utils';
import { AudioHeadphoneNoticeModal } from '@/components/ui/AudioHeadphoneNoticeModal';
import {
  enforceBgVideoAttributes,
  ensureBgVideoPlaying,
  observeVideoVisibility,
  restartBgVideoLoop,
  normalizePlayableMp4Src,
  resetMp4FallbackState,
  tryRecoverMp4VideoError,
  extractYouTubeVideoId,
  buildYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  sendYouTubeCommand,
} from '@/utils/videoPlayback';

interface MagSpring1D {
  x: number;
  v: number;
  t: number;
  k: number;
  c: number;
}

const createMagSpring = (x: number, k = 400, c = 30): MagSpring1D => ({
  x,
  v: 0,
  t: x,
  k,
  c,
});

const stepMagSpring = (s: MagSpring1D, dt: number) => {
  const a = -s.k * (s.x - s.t) - s.c * s.v;
  s.v += a * dt;
  s.x += s.v * dt;
};

const clampMag = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export interface DualLayerVideoPlayerProps {
  video1Id?: string;
  video1Src?: string;
  video2Id?: string;
  video2Src?: string;
  autoPlayVideo1?: boolean;
  muteVideo1?: boolean;
  loopVideo1?: boolean;
  capsuleVariant?: 'home' | 'about';
  shapeVariant?: 'circle' | 'card';
  hideSpeaker?: boolean;
  resumeSignal?: string | number | boolean;
  className?: string;
  style?: React.CSSProperties;
}

type StreamStage = 'custom' | 'iframe';

const DEFAULT_VIDEO_1_ID = '';
const DEFAULT_VIDEO_2_ID = '';

const normalizeMediaSrc = (src?: string): string | undefined => {
  const normalized = normalizePlayableMp4Src(src);
  return normalized || undefined;
};

export const DualLayerVideoPlayer: React.FC<DualLayerVideoPlayerProps> = ({
  video1Id = DEFAULT_VIDEO_1_ID,
  video1Src,
  video2Id = DEFAULT_VIDEO_2_ID,
  video2Src,
  autoPlayVideo1 = true,
  muteVideo1 = true,
  loopVideo1 = true,
  capsuleVariant = 'about',
  shapeVariant = 'circle',
  hideSpeaker = false,
  resumeSignal,
  className,
  style,
}) => {
  const { showToast } = useToast();
  const { language } = useLanguage();
  const { cardStyle, activeMaterial, materialAppearance, isDark } = useTheme();
  const effectiveDark = materialAppearance ? materialAppearance === 'dark' : isDark;
  const resolvedThemeIdForMaterial =
    activeMaterial && activeMaterial.id !== 'liquid-glass'
      ? activeMaterial.id === 'porcelain-ceramic'
        ? effectiveDark
          ? 'porcelain-ceramic-dark'
          : 'porcelain-ceramic-light'
        : cardStyle
      : cardStyle;
  const resolvedTheme = resolveTheme(resolvedThemeIdForMaterial);
  const baseCircleStage = resolvedTheme.componentPresets.circleStage;
  const circleStage =
    activeMaterial?.id === 'porcelain-ceramic'
      ? {
          ...baseCircleStage,
          videoCapsuleBg: effectiveDark
            ? 'radial-gradient(120% 90% at 20% 15%, rgba(147, 197, 253, 0.20) 0%, transparent 64%), linear-gradient(148deg, #1B335E 0%, #102140 58%, #09142B 100%)'
            : 'radial-gradient(120% 90% at 20% 15%, rgba(255, 255, 255, 0.98) 0%, transparent 64%), linear-gradient(148deg, #FFFFFF 0%, #F1F6FE 56%, #E2ECFB 100%)',
          videoCapsuleText: effectiveDark ? '#EFF5FF' : '#102143',
          videoCapsuleBorder: effectiveDark
            ? '1px solid rgba(147, 197, 253, 0.28)'
            : '1px solid rgba(255, 255, 255, 0.90)',
          videoCapsuleShadow: effectiveDark
            ? '0 12px 26px -4px rgba(2, 7, 18, 0.78), inset 2px 3px 6px rgba(191, 219, 254, 0.18), inset -3px -4px 8px rgba(2, 6, 18, 0.62)'
            : '0 12px 24px -4px rgba(24, 54, 112, 0.22), inset 2px 3px 6px rgba(255, 255, 255, 0.96), inset -3px -4px 8px rgba(142, 170, 214, 0.28)',
        }
      : {
          ...baseCircleStage,
          videoCapsuleBg: `var(--ums-navigation-bg, ${baseCircleStage.videoCapsuleBg})`,
          videoCapsuleText: effectiveDark
            ? 'var(--text-primary, #F8FAFC)'
            : 'var(--text-primary, #0F172A)',
          videoCapsuleBorder: `1.5px solid var(--ums-navigation-border, ${baseCircleStage.videoCapsuleBorder})`,
          videoCapsuleShadow: `var(--ums-navigation-shadow, ${baseCircleStage.videoCapsuleShadow})`,
        };
  const supportsMaterialBlur = activeMaterial?.supportsBlur ?? false;
  const isEn = language === 'en';
  const video1Ref = useRef<HTMLVideoElement | null>(null);
  const video2Ref = useRef<HTMLVideoElement | null>(null);
  const yt1IframeRef = useRef<HTMLIFrameElement | null>(null);
  const yt2IframeRef = useRef<HTMLIFrameElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const magBtnRef = useRef<HTMLButtonElement | null>(null);
  const magLblRef = useRef<HTMLSpanElement | null>(null);
  const magCurRef = useRef<HTMLSpanElement | null>(null);

  const yt1Id = extractYouTubeVideoId(video1Src);
  const yt2Id = extractYouTubeVideoId(video2Src);
  const resolvedVideo1Src = yt1Id ? undefined : normalizeMediaSrc(video1Src);
  const resolvedVideo2Src = yt2Id ? undefined : normalizeMediaSrc(video2Src);

  const initialVideo1Stage: StreamStage = yt1Id ? 'iframe' : 'custom';
  const initialVideo2Stage: StreamStage = yt2Id ? 'iframe' : 'custom';

  const video1StageRef = useRef<StreamStage>(initialVideo1Stage);
  const video2StageRef = useRef<StreamStage>(initialVideo2Stage);
  const isPlayingIntroRef = useRef<boolean>(false);
  const isAudioOnRef = useRef<boolean>(!muteVideo1);

  const [video1Stage, setVideo1Stage] = useState<StreamStage>(initialVideo1Stage);
  const [video2Stage, setVideo2Stage] = useState<StreamStage>(initialVideo2Stage);
  const [video1PlaySrc, setVideo1PlaySrc] = useState<string>(resolvedVideo1Src || '');
  const [isVideo1Ready, setIsVideo1Ready] = useState<boolean>(Boolean(yt1Id));
  const [isPlayingIntro, setIsPlayingIntro] = useState<boolean>(false);
  const [isVideo2Ready, setIsVideo2Ready] = useState<boolean>(false);
  const [isAudioNoticeOpen, setIsAudioNoticeOpen] = useState<boolean>(false);
  const [isAudioOn, setIsAudioOn] = useState<boolean>(!muteVideo1);
  const [isPosterError, setIsPosterError] = useState<boolean>(false);

  const getVideo1StreamUrl = useCallback(
    (_stage: StreamStage, _id: string): string => resolvedVideo1Src || '',
    [resolvedVideo1Src]
  );

  const getVideo2StreamUrl = useCallback(
    (_stage: StreamStage, _id: string): string => resolvedVideo2Src || '',
    [resolvedVideo2Src]
  );

  const enforceVideoAttributes = useCallback(
    (el: HTMLVideoElement | null, muted: boolean, autoplay: boolean, loop: boolean = true) => {
      enforceBgVideoAttributes(el, { muted, autoplay, loop });
    },
    []
  );

  const tryStartVideo1 = useCallback(
    (el: HTMLVideoElement | null, audioOn: boolean) => {
      if (!el) return;
      enforceVideoAttributes(el, !audioOn, autoPlayVideo1, loopVideo1);
      if (typeof document !== 'undefined' && document.hidden) return;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err: unknown) => {
          const errName =
            err && typeof err === 'object' && 'name' in err
              ? String((err as { name?: unknown }).name ?? '')
              : '';
          if (errName === 'AbortError') {
            if (el.readyState >= 2 && el.paused && !document.hidden && !isPlayingIntroRef.current) {
              window.setTimeout(() => {
                if (!el.isConnected || !el.paused || document.hidden || isPlayingIntroRef.current) return;
                el.play().catch(() => {});
              }, 80);
            }
            return;
          }
          if (audioOn && !isPlayingIntroRef.current) {
            isAudioOnRef.current = false;
            setIsAudioOn(false);
            enforceVideoAttributes(el, true, autoPlayVideo1, loopVideo1);
            el.play().catch(() => {});
          }
        });
      }
    },
    [autoPlayVideo1, enforceVideoAttributes, loopVideo1]
  );

  const tryStartVideo2 = useCallback(
    (el: HTMLVideoElement | null, audioOn: boolean) => {
      if (!el) return;
      enforceVideoAttributes(el, !audioOn, true, true);
      if (typeof document !== 'undefined' && document.hidden) return;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err: unknown) => {
          if (!isPlayingIntroRef.current) return;
          const errName =
            err && typeof err === 'object' && 'name' in err
              ? String((err as { name?: unknown }).name ?? '')
              : '';
          if (errName === 'AbortError') {
            if (el.readyState >= 2 && el.paused && !document.hidden) {
              window.setTimeout(() => {
                if (!el.isConnected || !el.paused || document.hidden || !isPlayingIntroRef.current) return;
                el.play().catch(() => {});
              }, 100);
            }
            return;
          }
          if (errName === 'NotAllowedError' && audioOn) {
            isAudioOnRef.current = false;
            setIsAudioOn(false);
            enforceVideoAttributes(el, true, true, true);
            el.play().catch(() => {});
            showToast('Trình duyệt tạm chặn âm thanh tự động — bấm biểu tượng loa để bật tiếng.');
            return;
          }
          if (errName === 'NotSupportedError') {
            tryRecoverMp4VideoError(el, resolvedVideo2Src, {
              muted: !isAudioOnRef.current,
              autoplay: true,
              loop: true,
            });
          }
        });
      }
    },
    [enforceVideoAttributes, resolvedVideo2Src, showToast]
  );

  const loadVideo1 = useCallback(
    (stage: StreamStage) => {
      video1StageRef.current = stage;
      setVideo1Stage(stage);
      if (stage === 'iframe') return;

      const nextSrc = getVideo1StreamUrl(stage, video1Id);
      setVideo1PlaySrc(nextSrc);

      const video = video1Ref.current;
      if (!video) return;

      const currentAttrSrc = video.getAttribute('src') || '';
      const hasSameSrc = currentAttrSrc === nextSrc || video.src === nextSrc;
      video.preload = autoPlayVideo1 ? 'auto' : 'metadata';
      const shouldAudioOn = !muteVideo1 && !isPlayingIntroRef.current && isAudioOnRef.current;
      enforceVideoAttributes(video, !shouldAudioOn, autoPlayVideo1, loopVideo1);

      if (!hasSameSrc) {
        resetMp4FallbackState(video);
        video.src = nextSrc;
        try {
          video.load();
        } catch {}
      }

      if (!isPlayingIntroRef.current && autoPlayVideo1) {
        ensureBgVideoPlaying(video, {
          muted: !shouldAudioOn,
          autoplay: autoPlayVideo1,
          loop: loopVideo1,
        });
      }
    },
    [autoPlayVideo1, enforceVideoAttributes, getVideo1StreamUrl, loopVideo1, muteVideo1, video1Id]
  );

  const warmUpVideo2 = useCallback(() => {
    if (video2StageRef.current === 'iframe') return;
    const v2 = video2Ref.current;
    if (!v2) return;
    const targetSrc = getVideo2StreamUrl(video2StageRef.current, video2Id);
    if (!targetSrc) return;
    if (!v2.getAttribute('src')) {
      resetMp4FallbackState(v2);
      v2.preload = 'metadata';
      v2.src = targetSrc;
      try {
        v2.load();
      } catch {}
    }
  }, [getVideo2StreamUrl, video2Id]);

  const loadVideo2 = useCallback(
    (stage: StreamStage, shouldPlayImmediately: boolean) => {
      video2StageRef.current = stage;
      setVideo2Stage(stage);
      if (stage === 'iframe') return;

      const video = video2Ref.current;
      if (!video) return;

      resetMp4FallbackState(video);
      video.src = getVideo2StreamUrl(stage, video2Id);
      video.preload = shouldPlayImmediately ? 'auto' : 'metadata';
      const shouldAudioOn = isPlayingIntroRef.current && isAudioOnRef.current;
      enforceVideoAttributes(video, !shouldAudioOn, shouldPlayImmediately, true);
      try {
        video.load();
      } catch {}
      if (shouldPlayImmediately && isPlayingIntroRef.current) {
        tryStartVideo2(video, shouldAudioOn);
      }
    },
    [enforceVideoAttributes, getVideo2StreamUrl, tryStartVideo2, video2Id]
  );

  useEffect(() => {
    setIsPosterError(false);
    setIsVideo1Ready(Boolean(yt1Id));
    const startStage1: StreamStage = yt1Id ? 'iframe' : 'custom';
    const startStage2: StreamStage = yt2Id ? 'iframe' : 'custom';
    video1StageRef.current = startStage1;
    video2StageRef.current = startStage2;
    setVideo1Stage(startStage1);
    setVideo2Stage(startStage2);

    if (!isPlayingIntroRef.current) {
      isAudioOnRef.current = !muteVideo1;
      setIsAudioOn(!muteVideo1);
    }

    loadVideo1(startStage1);
    const v2 = video2Ref.current;
    if (v2 && !yt2Id) {
      if (isPlayingIntroRef.current) {
        resetMp4FallbackState(v2);
        v2.src = getVideo2StreamUrl(startStage2, video2Id);
        v2.preload = 'auto';
        enforceVideoAttributes(v2, !isAudioOnRef.current, true, true);
        try {
          v2.load();
        } catch {}
        tryStartVideo2(v2, isAudioOnRef.current);
      } else {
        resetMp4FallbackState(v2);
        v2.removeAttribute('src');
        v2.preload = 'none';
        enforceVideoAttributes(v2, true, false, true);
      }
    }
  }, [enforceVideoAttributes, getVideo2StreamUrl, loadVideo1, muteVideo1, tryStartVideo2, video1Id, resolvedVideo1Src, video2Id, resolvedVideo2Src, yt1Id, yt2Id]);

  const isVisibleRef = useRef<boolean>(true);

  useEffect(() => {
    return observeVideoVisibility(rootRef.current, (visible) => {
      isVisibleRef.current = visible;
      const v1 = video1Ref.current;
      const v2 = video2Ref.current;
      if (!visible || (typeof document !== 'undefined' && document.hidden)) {
        if (v1 && !v1.paused) v1.pause();
        if (v2 && !v2.paused) v2.pause();
        return;
      }
      if (isPlayingIntroRef.current) {
        if (v2 && video2StageRef.current !== 'iframe' && v2.paused) {
          tryStartVideo2(v2, isAudioOnRef.current);
        }
      } else if (autoPlayVideo1 && v1 && video1StageRef.current !== 'iframe' && v1.paused) {
        tryStartVideo1(v1, isAudioOnRef.current);
      }
    });
  }, [autoPlayVideo1, tryStartVideo1, tryStartVideo2]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibilityChange = () => {
      const v1 = video1Ref.current;
      const v2 = video2Ref.current;
      if (document.hidden || !isVisibleRef.current) {
        if (v1 && !v1.paused) v1.pause();
        if (v2 && !v2.paused) v2.pause();
      } else if (isPlayingIntroRef.current) {
        if (v2 && video2StageRef.current !== 'iframe' && v2.paused) {
          tryStartVideo2(v2, isAudioOnRef.current);
        }
      } else if (autoPlayVideo1 && v1 && video1StageRef.current !== 'iframe' && v1.paused) {
        tryStartVideo1(v1, isAudioOnRef.current);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleVisibilityChange);
    window.addEventListener('pageshow', handleVisibilityChange);
    window.addEventListener('pointerdown', handleVisibilityChange, { passive: true, once: true });
    window.addEventListener('touchstart', handleVisibilityChange, { passive: true, once: true });
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleVisibilityChange);
      window.removeEventListener('pageshow', handleVisibilityChange);
      window.removeEventListener('pointerdown', handleVisibilityChange);
      window.removeEventListener('touchstart', handleVisibilityChange);
      const v1 = video1Ref.current;
      const v2 = video2Ref.current;
      try {
        if (v1 && !v1.paused) v1.pause();
        if (v2 && !v2.paused) v2.pause();
      } catch {}
    };
  }, [autoPlayVideo1, tryStartVideo1, tryStartVideo2]);

  useEffect(() => {
    if (!resumeSignal || !autoPlayVideo1 || isPlayingIntroRef.current) return;
    if (video1StageRef.current === 'iframe') return;
    const v1 = video1Ref.current;
    if (!v1) return;
    const audioOn = !muteVideo1 && isAudioOnRef.current;
    enforceVideoAttributes(v1, !audioOn, true, loopVideo1);
    ensureBgVideoPlaying(v1, {
      muted: !audioOn,
      autoplay: true,
      loop: loopVideo1,
    });
  }, [autoPlayVideo1, enforceVideoAttributes, loopVideo1, muteVideo1, resumeSignal]);

  const handleVideo1Error = useCallback(
    (e: React.SyntheticEvent<HTMLVideoElement>) => {
      if (video1StageRef.current === 'custom') {
        const audioOn = !muteVideo1 && !isPlayingIntroRef.current && isAudioOnRef.current;
        tryRecoverMp4VideoError(e.currentTarget, resolvedVideo1Src, {
          muted: !audioOn,
          autoplay: autoPlayVideo1 && !isPlayingIntroRef.current,
          loop: loopVideo1,
          onFallbackSrc: setVideo1PlaySrc,
        });
      }
    },
    [autoPlayVideo1, loopVideo1, muteVideo1, resolvedVideo1Src]
  );

  const handleVideo2Error = useCallback(
    (e: React.SyntheticEvent<HTMLVideoElement>) => {
      if (video2StageRef.current === 'custom') {
        const recovered = tryRecoverMp4VideoError(e.currentTarget, resolvedVideo2Src, {
          muted: !isAudioOnRef.current,
          autoplay: isPlayingIntroRef.current,
          loop: true,
        });
        if (!recovered && isPlayingIntroRef.current) {
          isPlayingIntroRef.current = false;
          setIsPlayingIntro(false);
          setIsVideo2Ready(false);
          showToast(
            isEn
              ? 'Unable to load Video 2 right now. Returned to Video 1.'
              : 'Tạm thời không tải được Video 2 — đã quay lại Video 1.'
          );
        }
      }
    },
    [isEn, resolvedVideo2Src, showToast]
  );

  const handlePlayIntro = useCallback(() => {
    isPlayingIntroRef.current = true;
    isAudioOnRef.current = true;
    setIsPlayingIntro(true);
    setIsAudioOn(true);
    setIsVideo2Ready(false);

    if (video2StageRef.current === 'iframe' || yt2Id) {
      setIsVideo2Ready(true);
      if (yt1IframeRef.current) {
        sendYouTubeCommand(yt1IframeRef.current, 'pauseVideo');
      }
      const v1 = video1Ref.current;
      if (v1 && !v1.paused) v1.pause();
      showToast('Đang phát Video 2 (mở âm thanh)');
      return;
    }

    const v2 = video2Ref.current;
    if (v2) {
      const targetSrc = getVideo2StreamUrl(video2StageRef.current, video2Id);
      const currentAttr = v2.getAttribute('src') || '';
      const needsSourceReload =
        !currentAttr ||
        (currentAttr !== targetSrc && !currentAttr.startsWith('/api/media/mp4?'));

      v2.preload = 'auto';
      enforceVideoAttributes(v2, false, true, true);

      if (needsSourceReload) {
        resetMp4FallbackState(v2);
        v2.src = targetSrc;
        try {
          v2.load();
        } catch {}
      } else if (v2.readyState === 0) {
        try {
          v2.load();
        } catch {}
      } else if (v2.readyState >= 1) {
        try {
          v2.currentTime = 0;
        } catch {}
      }

      tryStartVideo2(v2, true);
      showToast(
        v2.readyState >= 3
          ? 'Đang phát Video 2 (mở âm thanh)'
          : 'Đang tải & phát Video 2 (mở âm thanh)...'
      );
      return;
    }
    showToast('Đang tải & phát Video 2 (mở âm thanh)...');
  }, [enforceVideoAttributes, getVideo2StreamUrl, showToast, tryStartVideo2, video2Id, yt2Id]);

  const handleCancelIntro = useCallback(() => {
    isPlayingIntroRef.current = false;
    const restoredAudioOn = !muteVideo1;
    isAudioOnRef.current = restoredAudioOn;
    setIsPlayingIntro(false);
    setIsVideo2Ready(false);
    setIsAudioOn(restoredAudioOn);

    if (yt2IframeRef.current) {
      sendYouTubeCommand(yt2IframeRef.current, 'pauseVideo');
    }

    const v2 = video2Ref.current;
    if (v2) {
      try {
        v2.pause();
      } catch {}
      enforceVideoAttributes(v2, true, false, true);
      if (v2.readyState >= 1) {
        try {
          v2.currentTime = 0;
        } catch {}
      }
    }

    if (yt1Id && yt1IframeRef.current && autoPlayVideo1) {
      sendYouTubeCommand(yt1IframeRef.current, restoredAudioOn ? 'unMute' : 'mute');
      sendYouTubeCommand(yt1IframeRef.current, 'playVideo');
    } else {
      const v1 = video1Ref.current;
      if (v1 && video1StageRef.current !== 'iframe') {
        enforceVideoAttributes(v1, !restoredAudioOn, autoPlayVideo1, loopVideo1);
        if (autoPlayVideo1) {
          tryStartVideo1(v1, restoredAudioOn);
        }
      }
    }
    showToast(restoredAudioOn ? 'Đã quay về Video 1' : 'Đã quay về Video 1 (tắt âm thanh)');
  }, [autoPlayVideo1, enforceVideoAttributes, loopVideo1, muteVideo1, showToast, tryStartVideo1, yt1Id]);

  const toggleVideoMute = useCallback(() => {
    if (!isPlayingIntroRef.current) {
      // Khi đang ở chế độ Video 1 nền lặp mà bấm loa bật tiếng -> Chuyển ngay sang phát video có âm thanh
      handlePlayIntro();
      return;
    }
    const nextAudioOn = !isAudioOnRef.current;
    isAudioOnRef.current = nextAudioOn;
    setIsAudioOn(nextAudioOn);

    if (yt2Id && yt2IframeRef.current) {
      sendYouTubeCommand(yt2IframeRef.current, nextAudioOn ? 'unMute' : 'mute');
      sendYouTubeCommand(yt2IframeRef.current, 'playVideo');
    } else {
      const v2 = video2Ref.current;
      if (v2 && video2StageRef.current !== 'iframe') {
        enforceVideoAttributes(v2, !nextAudioOn, true, true);
        if (v2.paused) tryStartVideo2(v2, nextAudioOn);
      }
    }
    showToast(nextAudioOn ? 'Đã bật âm thanh video' : 'Đã tắt âm thanh video');
  }, [enforceVideoAttributes, handlePlayIntro, showToast, tryStartVideo2, yt2Id]);

  const isHomeControls = capsuleVariant === 'home';
  const isHomeCircle = isHomeControls && shapeVariant !== 'card';
  const isHomeCard = isHomeControls && shapeVariant === 'card';

  // DesignBookmark Magnetic Button physics for Home Play Button (#home-hero-video-play-btn)
  useEffect(() => {
    if (!isHomeControls || typeof window === 'undefined') return;
    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const isCoarsePointer = window.matchMedia
      ? !window.matchMedia('(pointer: fine)').matches
      : false;
    if (prefersReducedMotion || isCoarsePointer) return;

    const field = rootRef.current;
    const mag = magBtnRef.current;
    const lbl = magLblRef.current;
    const cur = magCurRef.current;
    if (!field || !mag || !lbl) return;

    const R = 130;
    const bx = createMagSpring(0, 170, 13);
    const by = createMagSpring(0, 170, 13);
    const lx = createMagSpring(0, 220, 15);
    const ly = createMagSpring(0, 220, 15);
    const sc = createMagSpring(1, 400, 18);
    const co = createMagSpring(0, 200, 26);

    let px: number | null = null;
    let py: number | null = null;
    let last = -1e9;
    let clock = 0;
    let gx = 0;
    let gy = 0;
    let isPressed = false;
    let rafId: number | null = null;
    let lastNow = performance.now();
    let cx = mag.offsetLeft + mag.offsetWidth / 2;
    let cy = mag.offsetTop + mag.offsetHeight / 2;

    const updateRestingCenter = () => {
      cx = mag.offsetLeft + mag.offsetWidth / 2;
      cy = mag.offsetTop + mag.offsetHeight / 2;
    };

    const scheduleLoop = () => {
      if (rafId !== null) return;
      if (document.hidden) return;
      lastNow = performance.now();
      rafId = requestAnimationFrame(loop);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const r = field.getBoundingClientRect();
      px = e.clientX - r.left;
      py = e.clientY - r.top;
      last = clock;
      scheduleLoop();
    };
    const onPointerLeave = () => {
      px = null;
      isPressed = false;
    };
    const onPointerDown = () => {
      isPressed = true;
      sc.t = 0.94;
      scheduleLoop();
    };
    const onPointerUp = () => {
      isPressed = false;
      sc.t = 1;
      sc.v = 3;
      scheduleLoop();
    };
    const onVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        scheduleLoop();
      }
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateRestingCenter) : null;
    ro?.observe(field);
    ro?.observe(mag);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries.some((entry) => entry.isIntersecting);
              if (visible) {
                scheduleLoop();
              } else {
                stopLoop();
              }
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(field);

    field.addEventListener('pointermove', onPointerMove, { passive: true });
    field.addEventListener('pointerleave', onPointerLeave, { passive: true });
    mag.addEventListener('pointerdown', onPointerDown, { passive: true });
    mag.addEventListener('pointerup', onPointerUp, { passive: true });
    mag.addEventListener('pointercancel', onPointerUp, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    const loop = (now: number) => {
      rafId = null;
      if (document.hidden) {
        return;
      }
      const dt = Math.min((now - lastNow) / 1000, 1 / 30);
      lastNow = now;

      const sub = 4;
      const subDt = dt / sub;
      for (let k = 0; k < sub; k++) {
        clock += subDt;
        const ghost = px === null || clock - last > 2.5;
        if (ghost) {
          // 7 s loop: come in from the left, circle the button, leave to the right
          const t = clock % 7;
          if (t < 1.4) {
            gx = cx - 96 + (t / 1.4) * 66;
            gy = cy + 32 - (t / 1.4) * 26;
          } else if (t < 5) {
            const a = ((t - 1.4) / 3.6) * Math.PI * 2 + Math.PI;
            gx = cx + Math.cos(a) * 34;
            gy = cy + Math.sin(a) * 14 + 3;
          } else {
            const prog = (t - 5) / 2;
            gx = cx - 34 + prog * 145;
            gy = cy + 3 + prog * 36;
          }
          co.t = 0.55;
        } else {
          gx = px!;
          gy = py!;
          co.t = 0;
        }

        const dx = gx - cx;
        const dy = gy - cy;
        const d = Math.hypot(dx, dy);
        const pull = d < R ? 1 - (d / R) * 0.35 : 0;

        bx.t = dx * 0.32 * pull;
        by.t = dy * 0.38 * pull;
        lx.t = dx * 0.14 * pull;
        ly.t = dy * 0.18 * pull;
        sc.t = isPressed ? 0.94 : 1 + 0.06 * pull;

        stepMagSpring(bx, subDt);
        stepMagSpring(by, subDt);
        stepMagSpring(lx, subDt);
        stepMagSpring(ly, subDt);
        stepMagSpring(sc, subDt);
        stepMagSpring(co, subDt);
      }

      mag.style.transform = `translate(${bx.x.toFixed(2)}px, ${by.x.toFixed(2)}px) scale(${sc.x.toFixed(4)})`;
      lbl.style.transform = `translate(${lx.x.toFixed(2)}px, ${ly.x.toFixed(2)}px)`;
      if (cur) {
        cur.style.opacity = clampMag(co.x, 0, 1).toFixed(3);
        cur.style.transform = `translate(${gx.toFixed(2)}px, ${gy.toFixed(2)}px)`;
      }

      rafId = requestAnimationFrame(loop);
    };

    scheduleLoop();
    return () => {
      stopLoop();
      ro?.disconnect();
      io?.disconnect();
      field.removeEventListener('pointermove', onPointerMove);
      field.removeEventListener('pointerleave', onPointerLeave);
      mag.removeEventListener('pointerdown', onPointerDown);
      mag.removeEventListener('pointerup', onPointerUp);
      mag.removeEventListener('pointercancel', onPointerUp);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [isHomeControls]);

  const sharedVideoStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    minWidth: '100%',
    minHeight: '100%',
    objectFit: 'cover',
    objectPosition: isHomeControls ? '50% 20%' : '50% 22%',
    transform: isHomeCircle
      ? 'translateZ(0) scale(1.06)'
      : isHomeCard
        ? 'translateZ(0) scale(1.03)'
        : 'translateZ(0) scale(1.02)',
    borderRadius: isHomeCircle ? '50%' : isHomeCard ? '14px' : undefined,
    aspectRatio: isHomeCircle ? '1 / 1' : isHomeCard ? '16 / 10' : undefined,
    backfaceVisibility: 'hidden',
  };

  const sharedVideoClass = cn(
    'absolute inset-0 w-full h-full min-w-full min-h-full object-cover banner-video-sharp select-none pointer-events-none transition-opacity duration-300',
    isHomeCircle
      ? 'rounded-full aspect-square'
      : isHomeCard
        ? 'rounded-[14px]'
        : 'rounded-[inherit]'
  );

  const hasPositionClass = /\b(absolute|fixed|sticky|static)\b/.test(className || '');

  return (
    <div
      ref={rootRef}
      className={cn(
        !hasPositionClass && 'relative',
        isHomeCircle
          ? 'overflow-visible rounded-full aspect-square'
          : isHomeCard
            ? 'overflow-visible rounded-[14px] aspect-[16/10]'
            : 'overflow-hidden rounded-[inherit]',
        'w-full h-full min-w-full min-h-full flex items-center justify-center',
        className
      )}
      style={
        isHomeCircle
          ? { borderRadius: '50%', aspectRatio: '1 / 1', ...style }
          : isHomeCard
            ? { borderRadius: '14px', aspectRatio: '16 / 10', ...style }
            : style
      }
    >
      {/* Dual Video Layer container */}
      <div
        style={
          isHomeCircle
            ? {
                containerType: 'size',
                aspectRatio: '1 / 1',
                borderRadius: '50%',
                clipPath: 'circle(50% at 50% 50%)',
                WebkitClipPath: 'circle(50% at 50% 50%)',
              }
            : isHomeCard
              ? {
                  containerType: 'size',
                  aspectRatio: '16 / 10',
                  borderRadius: '14px',
                  clipPath: 'inset(0 round 14px)',
                  WebkitClipPath: 'inset(0 round 14px)',
                }
              : { containerType: 'size' }
        }
        className={cn(
          isHomeCircle
            ? 'home-circle-video-media rounded-full aspect-square'
            : isHomeCard
              ? 'home-circle-video-media rounded-[14px]'
              : 'project-detail-banner-media rounded-[inherit]',
          'absolute inset-0 pointer-events-none overflow-hidden w-full h-full z-0'
        )}
      >
        {/* Ảnh nền tải trước cho luồng YouTube giúp card không bị trống khi đệm */}
        {yt1Id && !isPosterError && (
          <img
            src={getYouTubeThumbnailUrl(yt1Id, 'hqdefault')}
            alt="Hình nền video"
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            aria-hidden="true"
            onError={() => setIsPosterError(true)}
            style={sharedVideoStyle}
            className={cn(sharedVideoClass, isPlayingIntro && isVideo2Ready ? 'opacity-0 z-0' : 'opacity-100 z-0')}
          />
        )}

        {/* Lớp nền chờ mượt cho luồng MP4 khi đang đọc metadata / khung hình đầu tiên */}
        {!yt1Id && !isVideo1Ready && (
          <div
            aria-hidden="true"
            className={cn(
              'absolute inset-0 z-0 pointer-events-none select-none animate-pulse',
              isHomeCircle ? 'rounded-full' : isHomeCard ? 'rounded-[14px]' : 'rounded-[inherit]'
            )}
            style={{
              background:
                'radial-gradient(circle at 32% 28%, rgba(148, 163, 184, 0.28), rgba(15, 23, 42, 0.55) 72%)',
            }}
          />
        )}

        {/* VIDEO 1 */}
        {yt1Id ? (
          <iframe
            ref={yt1IframeRef}
            key={`yt-video-1-${yt1Id}`}
            src={buildYouTubeEmbedUrl(yt1Id, {
              autoplay: autoPlayVideo1,
              mute: muteVideo1,
              loop: loopVideo1,
              controls: false,
            })}
            title="Video 1"
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            tabIndex={-1}
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: isHomeCircle ? 'max(100%, 178cqh)' : 'max(100%, 178cqh)',
              height: isHomeCircle ? 'max(100%, 56.25cqw)' : 'max(100%, 56.25cqw)',
              minWidth: '100%',
              minHeight: '100%',
              transform: isHomeCircle
                ? 'translate(-50%, -50%) scale(1.18)'
                : 'translate(-50%, -50%) scale(1.06)',
              border: 0,
              pointerEvents: 'none',
            }}
            className={cn(
              'select-none transition-opacity duration-300',
              isPlayingIntro && isVideo2Ready ? 'opacity-0 z-[1]' : 'opacity-100 z-[1]'
            )}
          />
        ) : video1PlaySrc ? (
          <video
            ref={video1Ref}
            src={video1PlaySrc}
            autoPlay={autoPlayVideo1}
            loop={loopVideo1}
            muted={muteVideo1 || !(!isPlayingIntro && isAudioOn)}
            playsInline
            preload={autoPlayVideo1 ? 'auto' : 'metadata'}
            controls={false}
            disablePictureInPicture
            controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
            aria-hidden="true"
            tabIndex={-1}
            onLoadedMetadata={(e) => {
              const v = e.currentTarget;
              const audioOn = !muteVideo1 && !isPlayingIntroRef.current && isAudioOnRef.current;
              enforceVideoAttributes(v, !audioOn, autoPlayVideo1 && !isPlayingIntroRef.current, loopVideo1);
              if (autoPlayVideo1 && !isPlayingIntroRef.current && v.paused) {
                tryStartVideo1(v, audioOn);
              }
            }}
            onLoadedData={(e) => {
              const v = e.currentTarget;
              setIsVideo1Ready(true);
              const audioOn = !muteVideo1 && !isPlayingIntroRef.current && isAudioOnRef.current;
              enforceVideoAttributes(v, !audioOn, autoPlayVideo1 && !isPlayingIntroRef.current, loopVideo1);
              if (autoPlayVideo1 && !isPlayingIntroRef.current && v.paused) {
                tryStartVideo1(v, audioOn);
              }
            }}
            onCanPlay={(e) => {
              const v = e.currentTarget;
              setIsVideo1Ready(true);
              const audioOn = !muteVideo1 && !isPlayingIntroRef.current && isAudioOnRef.current;
              enforceVideoAttributes(v, !audioOn, autoPlayVideo1 && !isPlayingIntroRef.current, loopVideo1);
              if (autoPlayVideo1 && !isPlayingIntroRef.current && v.paused) {
                tryStartVideo1(v, audioOn);
              }
            }}
            onPlaying={(e) => {
              setIsVideo1Ready(true);
              const audioOn = !muteVideo1 && !isPlayingIntroRef.current && isAudioOnRef.current;
              enforceVideoAttributes(e.currentTarget, !audioOn, autoPlayVideo1 && !isPlayingIntroRef.current, loopVideo1);
            }}
            onEnded={(e) => {
              if (isPlayingIntroRef.current || !loopVideo1) return;
              const audioOn = !muteVideo1 && isAudioOnRef.current;
              restartBgVideoLoop(e.currentTarget, { muted: !audioOn, autoplay: autoPlayVideo1, loop: loopVideo1 });
            }}
            onPause={(e) => {
              if (!autoPlayVideo1 || isPlayingIntroRef.current) return;
              if (typeof document !== 'undefined' && document.hidden) return;
              const v = e.currentTarget;
              if (v.seeking) return;
              tryStartVideo1(v, !muteVideo1 && isAudioOnRef.current);
            }}
            onError={handleVideo1Error}
            style={sharedVideoStyle}
            className={cn(sharedVideoClass, isPlayingIntro && isVideo2Ready ? 'opacity-0 z-[1]' : 'opacity-100 z-[1]')}
          />
        ) : null}

        {/* VIDEO 2 */}
        {video2Stage !== 'iframe' ? (
          <video
            ref={video2Ref}
            loop
            muted={!(isPlayingIntro && isAudioOn)}
            playsInline
            preload={isPlayingIntro ? 'auto' : 'none'}
            controls={false}
            disablePictureInPicture
            controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
            aria-hidden="true"
            tabIndex={-1}
            onLoadedMetadata={(e) => {
              const v = e.currentTarget;
              if (!isPlayingIntroRef.current) {
                enforceVideoAttributes(v, true, false, true);
                return;
              }
              enforceVideoAttributes(v, !isAudioOnRef.current, true, true);
              if (v.paused) tryStartVideo2(v, isAudioOnRef.current);
            }}
            onLoadedData={(e) => {
              const v = e.currentTarget;
              if (!isPlayingIntroRef.current) return;
              enforceVideoAttributes(v, !isAudioOnRef.current, true, true);
              if (v.paused) tryStartVideo2(v, isAudioOnRef.current);
            }}
            onCanPlay={(e) => {
              const v = e.currentTarget;
              if (!isPlayingIntroRef.current) return;
              enforceVideoAttributes(v, !isAudioOnRef.current, true, true);
              if (v.paused) tryStartVideo2(v, isAudioOnRef.current);
            }}
            onPlaying={(e) => {
              if (!isPlayingIntroRef.current) {
                e.currentTarget.pause();
                return;
              }
              enforceVideoAttributes(e.currentTarget, !isAudioOnRef.current, true, true);
              setIsVideo2Ready(true);
              const v1 = video1Ref.current;
              if (v1 && !v1.paused) v1.pause();
            }}
            onEnded={(e) => {
              if (!isPlayingIntroRef.current) return;
              const audioOn = isAudioOnRef.current;
              restartBgVideoLoop(e.currentTarget, { muted: !audioOn, autoplay: true, loop: true });
            }}
            onPause={(e) => {
              if (!isPlayingIntroRef.current) return;
              if (typeof document !== 'undefined' && document.hidden) return;
              const v = e.currentTarget;
              if (v.seeking) return;
              tryStartVideo2(v, isAudioOnRef.current);
            }}
            onError={handleVideo2Error}
            style={sharedVideoStyle}
            className={cn(sharedVideoClass, isPlayingIntro && isVideo2Ready ? 'opacity-100 z-[2]' : 'opacity-0 z-[0]')}
          />
        ) : (
          isPlayingIntro && yt2Id && (
            <iframe
              ref={yt2IframeRef}
              key={`yt-video-2-${yt2Id}`}
              src={buildYouTubeEmbedUrl(yt2Id, {
                autoplay: true,
                mute: false,
                loop: true,
                controls: false,
              })}
              title="Video 2"
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              tabIndex={-1}
              aria-hidden="true"
              onLoad={() => {
                setIsVideo2Ready(true);
                if (yt2IframeRef.current) {
                  sendYouTubeCommand(yt2IframeRef.current, isAudioOnRef.current ? 'unMute' : 'mute');
                  sendYouTubeCommand(yt2IframeRef.current, 'playVideo');
                }
              }}
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: 'max(100%, 178cqh)',
                height: 'max(100%, 56.25cqw)',
                minWidth: '100%',
                minHeight: '100%',
                transform: isHomeCircle
                  ? 'translate(-50%, -50%) scale(1.18)'
                  : 'translate(-50%, -50%) scale(1.06)',
                border: 0,
                pointerEvents: 'none',
              }}
              className="select-none z-[2] transition-opacity duration-300 opacity-100"
            />
          )
        )}
      </div>

      {/* Bottom Rim Circular Video Play ("Nghe giới thiệu" circular button formatted to active theme + DesignBookmark Magnetic Button) */}
      {capsuleVariant === 'home' ? (
        <>
          {isPlayingIntro && (
            <button
              id="home-hero-video-mute-btn"
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleVideoMute();
              }}
              style={{
                borderRadius: '50%',
                background: circleStage.videoCapsuleBg,
                color: circleStage.videoCapsuleText,
                border: circleStage.videoCapsuleBorder,
                boxShadow: circleStage.videoCapsuleShadow,
              }}
              className={cn(
                'video-play-btn__sound absolute z-30 w-9 h-9 sm:w-10 sm:h-10 aspect-square p-0 !rounded-full rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 pointer-events-auto select-none',
                isHomeCircle
                  ? 'bottom-[2%] right-[74px] sm:bottom-[3%] sm:right-[86px]'
                  : 'bottom-[3%] right-[68px] sm:bottom-[4%] sm:right-[78px]',
                isAudioOn ? 'text-current' : 'is-muted text-current opacity-90'
              )}
              title={isAudioOn ? (isEn ? 'Mute video' : 'Tắt âm thanh video') : (isEn ? 'Unmute video' : 'Bật âm thanh video')}
              aria-label={isAudioOn ? (isEn ? 'Mute video' : 'Tắt âm thanh video') : (isEn ? 'Unmute video' : 'Bật âm thanh video')}
              aria-pressed={isAudioOn}
            >
              {isAudioOn ? (
                <WebIcon name="volume-2" className="w-4 h-4 text-current shrink-0" />
              ) : (
                <WebIcon name="volume-x" className="w-4 h-4 text-current shrink-0" />
              )}
            </button>
          )}

          <button
            ref={magBtnRef}
            id="home-hero-video-play-btn"
            type="button"
            onPointerEnter={warmUpVideo2}
            onFocus={warmUpVideo2}
            onClick={(e) => {
              e.stopPropagation();
              if (isPlayingIntro) {
                handleCancelIntro();
              } else {
                warmUpVideo2();
                setIsAudioNoticeOpen(true);
              }
            }}
            title={
              isPlayingIntro
                ? isEn
                  ? 'Stop Intro'
                  : 'Dừng giới thiệu'
                : isEn
                  ? 'Listen Intro'
                  : 'Nghe giới thiệu'
            }
            aria-label={
              isPlayingIntro
                ? isEn
                  ? 'Stop Intro'
                  : 'Dừng giới thiệu'
                : isEn
                  ? 'Listen Intro'
                  : 'Nghe giới thiệu'
            }
            aria-pressed={isPlayingIntro}
            style={{
              borderRadius: '50%',
              background: circleStage.videoCapsuleBg,
              color: circleStage.videoCapsuleText,
              border: circleStage.videoCapsuleBorder,
              boxShadow: circleStage.videoCapsuleShadow,
            }}
            className={cn(
              'video-play-btn video-play-btn--home db-magnetic-play-btn',
              isHomeCircle
                ? 'bottom-[6%] right-[6%] sm:bottom-[7%] sm:right-[7%]'
                : 'bottom-[3%] right-[2%] sm:bottom-[4%] sm:right-[3%]',
              isPlayingIntro ? 'is-playing' : '',
              'absolute z-30 w-[52px] h-[52px] sm:w-[58px] sm:h-[58px] aspect-square p-0 !rounded-full rounded-full inline-flex items-center justify-center font-play font-bold pointer-events-auto select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400'
            )}
          >
            <span
              ref={magLblRef}
              className="db-mag-lbl inline-flex items-center justify-center will-change-transform"
            >
              {isPlayingIntro && !isVideo2Ready ? (
                <WebIcon name="refresh-cw" className="w-5 h-5 sm:w-[22px] sm:h-[22px] text-current shrink-0 animate-spin" />
              ) : isPlayingIntro ? (
                <WebIcon name="cancel" className="w-5 h-5 sm:w-[22px] sm:h-[22px] stroke-[2.6] text-current shrink-0" />
              ) : (
                <WebIcon name="play" className="w-5 h-5 sm:w-[22px] sm:h-[22px] fill-current text-current translate-x-[1.5px] shrink-0" />
              )}
            </span>
          </button>

          {/* DesignBookmark Magnetic Button ghost cursor dot when idle */}
          <span
            ref={magCurRef}
            aria-hidden="true"
            style={{
              backgroundColor: circleStage.magneticCursorColor,
              boxShadow: circleStage.magneticCursorGlow,
            }}
            className="db-mag-cur absolute left-0 top-0 z-30 w-3 h-3 -ml-1.5 -mt-1.5 rounded-full opacity-0 pointer-events-none will-change-[transform,opacity]"
          />
        </>
      ) : (
        <div
          style={{
            borderRadius: '999px',
            background: circleStage.videoCapsuleBg,
            color: circleStage.videoCapsuleText,
            border: circleStage.videoCapsuleBorder,
            boxShadow: circleStage.videoCapsuleShadow,
            backdropFilter: supportsMaterialBlur ? 'blur(12px) saturate(140%)' : 'none',
            WebkitBackdropFilter: supportsMaterialBlur ? 'blur(12px) saturate(140%)' : 'none',
          }}
          className={cn(
            'theme-video-capsule video-play-btn',
            'video-play-btn--about bottom-3 right-3 sm:bottom-4 sm:right-4',
            isPlayingIntro ? 'is-playing' : '',
            'absolute z-30 max-w-[calc(100%-24px)] inline-flex items-center gap-2 sm:gap-2.5 px-2.5 sm:px-3.5 py-1.5 !rounded-[999px] rounded-[999px] transition-all duration-200 pointer-events-auto select-none'
          )}
        >
          {!hideSpeaker && (
            <>
              {/* Speaker Toggle Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleVideoMute();
                }}
                className={cn(
                  'video-play-btn__sound w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400',
                  isAudioOn ? 'text-current shadow-xs' : 'is-muted text-white shadow-md'
                )}
                title={isAudioOn ? 'Tắt âm thanh video' : 'Bật âm thanh video'}
                aria-label={isAudioOn ? 'Tắt âm thanh video' : 'Bật âm thanh video'}
                aria-pressed={isAudioOn}
              >
                <span className="flex items-center justify-center">
                  {isAudioOn ? (
                    <WebIcon name="volume-2" className="w-4 h-4 text-current" />
                  ) : (
                    <WebIcon name="volume-x" className="w-4 h-4 text-white" />
                  )}
                </span>
              </button>

              <div className="w-[1px] h-4 bg-current opacity-25 shrink-0" />
            </>
          )}

          {/* Play / Cancel Toggle Button */}
          {!isPlayingIntro ? (
            <button
              type="button"
              onPointerEnter={warmUpVideo2}
              onFocus={warmUpVideo2}
              onClick={(e) => {
                e.stopPropagation();
                warmUpVideo2();
                setIsAudioNoticeOpen(true);
              }}
              style={{ paddingLeft: '8px', paddingRight: '12px', borderRadius: '999px' }}
              className="inline-flex items-center justify-center gap-2 min-h-[34px] pr-3 py-1 !rounded-[999px] rounded-[999px] bg-transparent text-current typo-button tracking-wide whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 font-play"
              title="Bấm để phát video"
            >
              <span className="flex items-center justify-center">
                <WebIcon name="play" className="w-4 h-4 fill-current text-current shrink-0" style={{ height: '16px', width: '16px' }} />
              </span>
              <span className="typo-button text-current whitespace-nowrap font-play text-left">
                Phát Video
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleCancelIntro();
              }}
              style={{ paddingLeft: '8px', paddingRight: '12px', borderRadius: '999px' }}
              className="inline-flex items-center justify-center gap-2 min-h-[34px] pr-3 py-1 !rounded-[999px] rounded-[999px] bg-transparent text-current typo-button tracking-wide whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 font-play"
              title="Bấm để hủy phát video"
            >
              <span className="flex items-center justify-center">
                {!isVideo2Ready ? (
                  <WebIcon name="refresh-cw" className="w-4 h-4 text-current shrink-0 animate-spin" style={{ height: '16px', width: '16px' }} />
                ) : (
                  <WebIcon name="cancel" className="w-4 h-4 stroke-[2.8] text-current shrink-0" style={{ height: '16px', width: '16px' }} />
                )}
              </span>
              <span className="typo-button text-current whitespace-nowrap font-play text-left">
                {!isVideo2Ready ? (isEn ? 'Loading...' : 'Đang tải...') : (isEn ? 'Stop' : 'Hủy Phát')}
              </span>
            </button>
          )}
        </div>
      )}

      <AudioHeadphoneNoticeModal
        isOpen={isAudioNoticeOpen}
        context="video"
        onConfirmWithAudio={() => {
          setIsAudioNoticeOpen(false);
          handlePlayIntro();
        }}
        onCancel={() => setIsAudioNoticeOpen(false)}
      />
    </div>
  );
};

export default DualLayerVideoPlayer;
