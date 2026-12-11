'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  INTERVIEW_QUESTIONS,
  INTERVIEW_VIDEO_1_ALT_STREAM_URL,
  INTERVIEW_VIDEO_1_ID,
  INTERVIEW_VIDEO_1_STREAM_URL,
  INTERVIEW_VIDEO_1_URL,
  INTERVIEW_VIDEO_2_ALT_STREAM_URL,
  INTERVIEW_VIDEO_2_ID,
  INTERVIEW_VIDEO_2_STREAM_URL,
  INTERVIEW_VIDEO_2_URL,
} from '@/data/interview';
import { useToast } from '@/components/ui/Toast';
import { WebIcon, createFaIcon } from '@/components/ui/WebIcon';
import {
  VideoControlCapsule,
  VideoErrorFallback,
  VideoStatusBadge,
} from '@/components/ui/VideoCardOverlay';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { cn } from '@/lib/utils';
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
import { useLanguage } from '@/context/LanguageContext';

const Sparkles = createFaIcon('sparkles');

export interface InterviewViewProps {
  currentTheme?: string;
  onShowNotification?: (msg: string) => void;
}

type InterviewStreamStage = 'primary' | 'alt' | 'iframe';

const INTERVIEW_VIDEO_SHARED_STYLE: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  minWidth: '100%',
  minHeight: '100%',
  objectFit: 'cover',
  objectPosition: '50% 22%',
  transform: 'translateZ(0) scale(1.02)',
  backfaceVisibility: 'hidden',
};

const INTERVIEW_VIDEO_SHARED_CLASS =
  'absolute inset-0 w-full h-full min-w-full min-h-full object-cover rounded-[inherit] banner-video-sharp select-none pointer-events-none transition-opacity duration-300';

const INTERVIEW_VIDEO_1_PLAYABLE_URL = normalizePlayableMp4Src(INTERVIEW_VIDEO_1_STREAM_URL);
const INTERVIEW_VIDEO_2_PLAYABLE_URL = normalizePlayableMp4Src(INTERVIEW_VIDEO_2_STREAM_URL);

export const InterviewView: React.FC<InterviewViewProps> = ({ currentTheme = 'liquid-glass' }) => {
  const { showToast } = useToast();
  const { language } = useLanguage();
  const interviewCardRef = useRef<HTMLDivElement | null>(null);
  const video1Ref = useRef<HTMLVideoElement | null>(null);
  const video2Ref = useRef<HTMLVideoElement | null>(null);
  const video1StageRef = useRef<InterviewStreamStage>('primary');
  const video2StageRef = useRef<InterviewStreamStage>('primary');
  const isPlayingVideo2Ref = useRef<boolean>(false);
  const isAudioOnRef = useRef<boolean>(false);
  const pendingSeekSecRef = useRef<number | null>(null);
  const isInterviewCardVisibleRef = useRef<boolean>(true);

  const [currentQIdx, setCurrentQIdx] = useState<number>(0);
  const [syncedInterviewVideoHeight, setSyncedInterviewVideoHeight] = useState<number | null>(null);
  const [video1Stage, setVideo1Stage] = useState<InterviewStreamStage>('primary');
  const [video2Stage, setVideo2Stage] = useState<InterviewStreamStage>('primary');
  const [video1PlaySrc, setVideo1PlaySrc] = useState<string>(INTERVIEW_VIDEO_1_PLAYABLE_URL);
  const [video2PlaySrc, setVideo2PlaySrc] = useState<string>(INTERVIEW_VIDEO_2_PLAYABLE_URL);
  const [isPlayingVideo2, setIsPlayingVideo2] = useState<boolean>(false);
  const [isVid1Ready, setIsVid1Ready] = useState<boolean>(false);
  const [isVideo2Ready, setIsVideo2Ready] = useState<boolean>(false);
  const [vid1Error, setVid1Error] = useState<boolean>(false);
  const [video2PlayNonce, setVideo2PlayNonce] = useState<number>(0);
  const [isAudioOn, setIsAudioOn] = useState<boolean>(false);

  const getVideo1StreamUrl = useCallback((stage: InterviewStreamStage): string => {
    return normalizePlayableMp4Src(
      stage === 'alt' ? INTERVIEW_VIDEO_1_ALT_STREAM_URL : INTERVIEW_VIDEO_1_STREAM_URL
    );
  }, []);

  const getVideo2StreamUrl = useCallback((stage: InterviewStreamStage): string => {
    return normalizePlayableMp4Src(
      stage === 'alt' ? INTERVIEW_VIDEO_2_ALT_STREAM_URL : INTERVIEW_VIDEO_2_STREAM_URL
    );
  }, []);

  const enforceVideoAttributes = useCallback((el: HTMLVideoElement | null, muted: boolean, autoplay: boolean) => {
    enforceBgVideoAttributes(el, { muted, autoplay, loop: true });
  }, []);

  const tryStartVideo1 = useCallback(
    (el: HTMLVideoElement | null, audioOn: boolean) => {
      if (!el) return;
      ensureBgVideoPlaying(el, {
        muted: !audioOn,
        autoplay: true,
        loop: true,
        allowMutedFallback: true,
        onMutedFallback: () => {
          if (!isPlayingVideo2Ref.current) {
            isAudioOnRef.current = false;
            setIsAudioOn(false);
          }
        },
      });
    },
    []
  );

  const tryStartVideo2 = useCallback(
    (el: HTMLVideoElement | null, audioOn: boolean) => {
      if (!el) return;
      ensureBgVideoPlaying(el, {
        muted: !audioOn,
        autoplay: true,
        loop: true,
        allowMutedFallback: true,
        onMutedFallback: () => {
          if (isPlayingVideo2Ref.current) {
            isAudioOnRef.current = false;
            setIsAudioOn(false);
            showToast('Trình duyệt tạm chặn âm thanh tự động — bấm biểu tượng loa để bật tiếng.');
          }
        },
      });
    },
    [showToast]
  );

  const loadVideo1 = useCallback(
    (stage: InterviewStreamStage) => {
      video1StageRef.current = stage;
      setVideo1Stage(stage);
      if (stage === 'iframe') return;

      const nextSrc = getVideo1StreamUrl(stage);
      setVideo1PlaySrc(nextSrc);

      const video = video1Ref.current;
      if (!video) return;

      resetMp4FallbackState(video);
      video.src = nextSrc;
      video.preload = 'auto';
      const shouldAudioOn = !isPlayingVideo2Ref.current && isAudioOnRef.current;
      enforceVideoAttributes(video, !shouldAudioOn, true);
      try {
        video.load();
      } catch {
        // Ignore reload exception
      }
      if (!isPlayingVideo2Ref.current) {
        tryStartVideo1(video, shouldAudioOn);
      }
    },
    [enforceVideoAttributes, getVideo1StreamUrl, tryStartVideo1]
  );

  const retryVideo1 = useCallback(() => {
    SoundEngine.playTap();
    setVid1Error(false);
    setIsVid1Ready(false);
    loadVideo1('primary');
  }, [loadVideo1]);

  const warmUpVideo2 = useCallback(() => {
    const v2 = video2Ref.current;
    if (!v2) return;
    if (!v2.getAttribute('src')) {
      v2.src = video2PlaySrc;
    }
    if (v2.preload !== 'auto') v2.preload = 'auto';
    if (v2.readyState === 0 && (v2.networkState === 0 || v2.networkState === 3)) {
      try {
        v2.load();
      } catch {
        // Ignore
      }
    }
  }, [video2PlaySrc]);

  useEffect(() => {
    if (isVid1Ready || vid1Error || video1StageRef.current === 'iframe') return;
    return startVideoStallWatchdog(video1Ref.current, () => {
      const v1 = video1Ref.current;
      if (!v1 || v1.readyState >= 2) return;
      const audioOn = !isPlayingVideo2Ref.current && isAudioOnRef.current;
      const recovered = tryRecoverMp4VideoError(v1, INTERVIEW_VIDEO_1_STREAM_URL, {
        muted: !audioOn,
        autoplay: !isPlayingVideo2Ref.current,
        loop: true,
        onFallbackSrc: (nextSrc) => setVideo1PlaySrc(nextSrc),
      });
      if (!recovered) setVid1Error(true);
    });
  }, [isVid1Ready, vid1Error, video1PlaySrc]);

  useEffect(() => {
    if (!isPlayingVideo2 || isVideo2Ready || video2StageRef.current === 'iframe') return;
    return startVideoStallWatchdog(
      video2Ref.current,
      () => {
        const v2 = video2Ref.current;
        if (!v2 || v2.readyState >= 2 || !isPlayingVideo2Ref.current) return;
        const recovered = tryRecoverMp4VideoError(v2, INTERVIEW_VIDEO_2_STREAM_URL, {
          muted: !isAudioOnRef.current,
          autoplay: true,
          loop: true,
          onFallbackSrc: (nextSrc) => setVideo2PlaySrc(nextSrc),
        });
        if (!recovered && isPlayingVideo2Ref.current) {
          isPlayingVideo2Ref.current = false;
          isAudioOnRef.current = false;
          setIsPlayingVideo2(false);
          setIsVideo2Ready(false);
          setIsAudioOn(false);
          tryStartVideo1(video1Ref.current, false);
          showToast('Video phỏng vấn 2 tải quá lâu — đã quay lại Video 1.');
        }
      },
      14000
    );
  }, [isPlayingVideo2, isVideo2Ready, showToast, tryStartVideo1, video2PlaySrc]);

  useEffect(() => {
    const videoEl = interviewCardRef.current;
    if (!videoEl) return;

    const measureVideoHeight = () => {
      const h = Math.round(videoEl.getBoundingClientRect().height);
      if (h > 0) {
        setSyncedInterviewVideoHeight((prev) => (prev === h ? prev : h));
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
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleMeasure) : null;
    if (ro) ro.observe(videoEl);
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, []);

  useEffect(() => {
    return observeVideoVisibility(interviewCardRef.current, (visible) => {
      isInterviewCardVisibleRef.current = visible;
      const v1 = video1Ref.current;
      const v2 = video2Ref.current;
      if (!visible || (typeof document !== 'undefined' && document.hidden)) {
        if (v1 && !v1.paused) v1.pause();
        if (v2 && !v2.paused) v2.pause();
        return;
      }
      if (isPlayingVideo2Ref.current) {
        if (v2 && video2StageRef.current !== 'iframe' && v2.paused) {
          tryStartVideo2(v2, isAudioOnRef.current);
        }
      } else {
        if (v1 && video1StageRef.current !== 'iframe' && v1.paused) {
          tryStartVideo1(v1, isAudioOnRef.current);
        }
      }
    });
  }, [tryStartVideo1, tryStartVideo2]);

  useEffect(() => {
    return () => {
      resetVideoElement(video1Ref.current);
      resetVideoElement(video2Ref.current);
    };
  }, []);

  const currentQ = INTERVIEW_QUESTIONS[currentQIdx] || INTERVIEW_QUESTIONS[0];

  const loadVideo2 = useCallback(
    (stage: InterviewStreamStage, shouldPlayImmediately: boolean) => {
      video2StageRef.current = stage;
      setVideo2Stage(stage);
      if (stage === 'iframe') return;

      const nextSrc = getVideo2StreamUrl(stage);
      setVideo2PlaySrc(nextSrc);

      const video = video2Ref.current;
      if (!video) return;

      resetMp4FallbackState(video);
      video.src = nextSrc;
      video.preload = shouldPlayImmediately ? 'auto' : 'metadata';
      const shouldAudioOn = isPlayingVideo2Ref.current && isAudioOnRef.current;
      enforceVideoAttributes(video, !shouldAudioOn, shouldPlayImmediately);
      try {
        video.load();
      } catch {
        // Ignore reload exception
      }
      if (shouldPlayImmediately && isPlayingVideo2Ref.current) {
        tryStartVideo2(video, shouldAudioOn);
      }
    },
    [enforceVideoAttributes, getVideo2StreamUrl, tryStartVideo2]
  );

  // Khởi động Video 1 an toàn với React StrictMode (luôn đảm bảo src và autoplay sau mỗi lần mount)
  useEffect(() => {
    const v1 = video1Ref.current;
    if (v1 && video1StageRef.current !== 'iframe') {
      if (!v1.getAttribute('src')) {
        v1.src = video1PlaySrc;
      }
      v1.preload = 'auto';
      const audioOn = !isPlayingVideo2Ref.current && isAudioOnRef.current;
      enforceVideoAttributes(v1, !audioOn, !isPlayingVideo2Ref.current);
      if (v1.readyState >= 2) {
        setIsVid1Ready(true);
        setVid1Error(false);
      } else if (v1.readyState === 0) {
        try {
          v1.load();
        } catch {
          // Ignore
        }
      }
      if (!isPlayingVideo2Ref.current) {
        tryStartVideo1(v1, audioOn);
      }
    }

    const v2 = video2Ref.current;
    if (v2 && video2StageRef.current !== 'iframe') {
      if (!v2.getAttribute('src')) {
        v2.src = video2PlaySrc;
      }
      if (!isPlayingVideo2Ref.current) {
        v2.preload = 'metadata';
        enforceVideoAttributes(v2, true, false);
      }
    }
  }, [enforceVideoAttributes, tryStartVideo1, video1PlaySrc, video2PlaySrc]);

  // Tự động tiếp tục phát khi quay lại tab hoặc chạm lần đầu trên thiết bị di động
  useEffect(() => {
    const resumeActivePlayback = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (isPlayingVideo2Ref.current) {
        if (video2StageRef.current === 'iframe') return;
        const v2 = video2Ref.current;
        if (!v2 || !v2.paused) return;
        tryStartVideo2(v2, isAudioOnRef.current);
      } else {
        if (video1StageRef.current === 'iframe') return;
        const v1 = video1Ref.current;
        if (!v1 || !v1.paused) return;
        tryStartVideo1(v1, isAudioOnRef.current);
      }
    };
    document.addEventListener('visibilitychange', resumeActivePlayback);
    window.addEventListener('focus', resumeActivePlayback);
    window.addEventListener('pageshow', resumeActivePlayback);
    window.addEventListener('pointerdown', resumeActivePlayback, { passive: true, once: true });
    window.addEventListener('touchstart', resumeActivePlayback, { passive: true, once: true });
    return () => {
      document.removeEventListener('visibilitychange', resumeActivePlayback);
      window.removeEventListener('focus', resumeActivePlayback);
      window.removeEventListener('pageshow', resumeActivePlayback);
      window.removeEventListener('pointerdown', resumeActivePlayback);
      window.removeEventListener('touchstart', resumeActivePlayback);
    };
  }, [tryStartVideo1, tryStartVideo2]);

  const handlePlayVideo2 = useCallback(() => {
    SoundEngine.playTap();
    isPlayingVideo2Ref.current = true;
    isAudioOnRef.current = true;
    setIsPlayingVideo2(true);
    setIsAudioOn(true);
    setVideo2PlayNonce((prev) => prev + 1);
    pendingSeekSecRef.current = null;

    if (video2StageRef.current === 'iframe') {
      setIsVideo2Ready(true);
      const v1 = video1Ref.current;
      if (v1 && !v1.paused) {
        v1.pause();
      }
      showToast('Đang phát Video 2 phỏng vấn (mở âm thanh)');
      return;
    }

    const v2 = video2Ref.current;
    if (v2) {
      v2.preload = 'auto';
      const needsReload = !v2.getAttribute('src') || v2.error || v2.networkState === 3;
      if (needsReload) {
        resetMp4FallbackState(v2);
        setIsVideo2Ready(false);
        setVideo2PlaySrc(INTERVIEW_VIDEO_2_PLAYABLE_URL);
        v2.src = INTERVIEW_VIDEO_2_PLAYABLE_URL;
        try {
          v2.load();
        } catch {
          // Ignore
        }
      } else if (v2.readyState >= 2) {
        setIsVideo2Ready(true);
        const v1 = video1Ref.current;
        if (v1 && !v1.paused) {
          v1.pause();
        }
      } else {
        setIsVideo2Ready(false);
      }

      if (v2.readyState >= 1) {
        try {
          v2.currentTime = 0;
        } catch {
          // Ignore seek exception
        }
      }
      enforceVideoAttributes(v2, false, true);
      tryStartVideo2(v2, true);
    }

    showToast('Đang phát Video 2 phỏng vấn (mở âm thanh)');
  }, [enforceVideoAttributes, showToast, tryStartVideo2]);

  const handleCancelVideo2 = useCallback(() => {
    SoundEngine.playTap();
    isPlayingVideo2Ref.current = false;
    isAudioOnRef.current = false;
    pendingSeekSecRef.current = null;
    setIsPlayingVideo2(false);
    setIsVideo2Ready(false);
    setIsAudioOn(false);

    const v2 = video2Ref.current;
    if (v2) {
      try {
        v2.pause();
      } catch {
        // Ignore
      }
      enforceVideoAttributes(v2, true, false);
      if (v2.readyState >= 1) {
        try {
          v2.currentTime = 0;
        } catch {
          // Ignore
        }
      }
    }

    const v1 = video1Ref.current;
    if (v1 && video1StageRef.current !== 'iframe') {
      enforceVideoAttributes(v1, true, true);
      tryStartVideo1(v1, false);
    }

    showToast('Đã hủy video — quay về Video 1 mặc định (tắt âm thanh)');
  }, [enforceVideoAttributes, showToast, tryStartVideo1]);

  const togglePlayVideo = useCallback(() => {
    if (isPlayingVideo2Ref.current) {
      handleCancelVideo2();
    } else {
      handlePlayVideo2();
    }
  }, [handleCancelVideo2, handlePlayVideo2]);

  const toggleAudio = useCallback(() => {
    const nextAudioOn = !isAudioOnRef.current;
    isAudioOnRef.current = nextAudioOn;
    setIsAudioOn(nextAudioOn);

    if (isPlayingVideo2Ref.current) {
      const v2 = video2Ref.current;
      if (v2 && video2StageRef.current !== 'iframe') {
        enforceVideoAttributes(v2, !nextAudioOn, true);
        if (v2.paused) {
          tryStartVideo2(v2, nextAudioOn);
        }
      }
    } else {
      const v1 = video1Ref.current;
      if (v1 && video1StageRef.current !== 'iframe') {
        enforceVideoAttributes(v1, !nextAudioOn, true);
        if (v1.paused) {
          tryStartVideo1(v1, nextAudioOn);
        }
      }
    }

    showToast(nextAudioOn ? 'Đã bật âm thanh video' : 'Đã tắt âm thanh video');
  }, [enforceVideoAttributes, showToast, tryStartVideo1, tryStartVideo2]);

  const selectQuestion = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(INTERVIEW_QUESTIONS.length - 1, idx));
      setCurrentQIdx(clamped);
      const q = INTERVIEW_QUESTIONS[clamped];

      if (isPlayingVideo2Ref.current && video2StageRef.current !== 'iframe') {
        const v2 = video2Ref.current;
        if (v2) {
          if (v2.readyState >= 1) {
            try {
              const maxDur = Number.isFinite(v2.duration) && v2.duration > 0 ? v2.duration : q.startSec;
              const target = Math.min(q.startSec, Math.max(0, maxDur - 0.5));
              v2.currentTime = target;
              pendingSeekSecRef.current = null;
            } catch {
              pendingSeekSecRef.current = q.startSec;
            }
          } else {
            pendingSeekSecRef.current = q.startSec;
          }
          if (v2.paused) {
            tryStartVideo2(v2, isAudioOnRef.current);
          }
        }
      }

      showToast(`Đã chọn Câu ${String(q.stt).padStart(2, '0')}: ${q.categoryVi}`);
    },
    [showToast, tryStartVideo2]
  );

  // Phím tắt điều khiển nhanh (Space: Phát/Hủy Video 2, M: Bật/Tắt tiếng, Mũi tên Trái/Phải: Chuyển câu)
  useEffect(() => {
    const handleInterviewShortcuts = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }

      if (e.code === 'Space' && tag !== 'BUTTON' && tag !== 'A') {
        e.preventDefault();
        togglePlayVideo();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        toggleAudio();
      } else if (e.key === 'ArrowLeft' && currentQIdx > 0) {
        e.preventDefault();
        selectQuestion(currentQIdx - 1);
      } else if (e.key === 'ArrowRight' && currentQIdx < INTERVIEW_QUESTIONS.length - 1) {
        e.preventDefault();
        selectQuestion(currentQIdx + 1);
      }
    };

    window.addEventListener('keydown', handleInterviewShortcuts);
    return () => window.removeEventListener('keydown', handleInterviewShortcuts);
  }, [currentQIdx, selectQuestion, toggleAudio, togglePlayVideo]);

  const handleVideo1Error = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const audioOn = !isPlayingVideo2Ref.current && isAudioOnRef.current;
    if (
      tryRecoverMp4VideoError(e.currentTarget, INTERVIEW_VIDEO_1_STREAM_URL, {
        muted: !audioOn,
        autoplay: !isPlayingVideo2Ref.current,
        loop: true,
        onFallbackSrc: (nextSrc) => setVideo1PlaySrc(nextSrc),
      })
    ) {
      return;
    }
    if (!INTERVIEW_VIDEO_1_ID) {
      setVid1Error(true);
      return;
    }
    if (video1StageRef.current === 'primary') {
      loadVideo1('alt');
    } else if (video1StageRef.current === 'alt') {
      video1StageRef.current = 'iframe';
      setVideo1Stage('iframe');
    }
  };

  const handleVideo2Error = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    if (
      tryRecoverMp4VideoError(e.currentTarget, INTERVIEW_VIDEO_2_STREAM_URL, {
        muted: !isAudioOnRef.current,
        autoplay: isPlayingVideo2Ref.current,
        loop: true,
        onFallbackSrc: (nextSrc) => setVideo2PlaySrc(nextSrc),
      })
    ) {
      return;
    }
    if (!INTERVIEW_VIDEO_2_ID) {
      if (isPlayingVideo2Ref.current) {
        handleCancelVideo2();
        showToast('Không thể tải Video 2 lúc này — đã quay lại Video 1.');
      }
      return;
    }
    if (video2StageRef.current === 'primary') {
      loadVideo2('alt', isPlayingVideo2Ref.current);
    } else if (video2StageRef.current === 'alt') {
      video2StageRef.current = 'iframe';
      setVideo2Stage('iframe');
      if (isPlayingVideo2Ref.current) {
        setIsVideo2Ready(true);
      }
    }
  };

  void currentTheme;

  const activeVideoSlot = isPlayingVideo2 ? 2 : 1;
  const activeVideoId = isPlayingVideo2 ? INTERVIEW_VIDEO_2_ID : INTERVIEW_VIDEO_1_ID;

  return (
    <div
      id="interview-page-container"
      data-element-name="Trang Phỏng Vấn"
      data-element-type="container"
      data-element-page="interview"
      data-element-parent="global-content-viewport"
      data-no-wheel-horizontal="true"
      className="main-card relative w-full max-w-full min-w-0 h-full mx-0 flex-1 flex flex-row items-stretch justify-start p-0 gap-[15px] overflow-hidden no-scrollbar select-none text-[var(--text-primary)] font-play text-left rounded-none box-border"
    >
      <div
        id="interview-cards-track"
        data-element-name="Track căn giữa Phỏng Vấn"
        data-element-type="container"
        data-element-page="interview"
        data-element-parent="interview-page-container"
        className="page-cards-track"
      >
        <div
          id="interview-main-card"
          data-main-card="true"
          data-shell-surface="main"
          data-floating-surface="main"
          data-card-level="1"
          data-card-type="hero"
          data-card-surface="glass"
          data-card-elevation="floating"
          data-card-interaction="static"
          data-element-name="Thẻ chính Trang Phỏng Vấn"
          data-element-type="card"
          data-element-page="interview"
          data-element-parent="interview-cards-track"
          className="page-main-card floating-glass-surface floating-surface--main relative flex flex-col p-[15px] rounded-[var(--radius-global,var(--radius-main,14px))] gap-[12px] justify-start select-none text-[var(--text-primary)] overflow-hidden font-play text-left box-border"
        >
      {/* Main Content Row: Video + Answer Detail always on 1 row & equal height at md+ */}
      <div
        id="interview-main-content"
        className="w-full max-w-full min-w-0 flex-1 min-h-0 flex flex-col md:grid md:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] md:grid-rows-[minmax(0,1fr)] items-stretch gap-[15px] overflow-hidden bg-transparent border-0 shadow-none"
      >
        
        {/* 1. CARD VIDEO PHỎNG VẤN (Đồng bộ giao diện Card Video Giới Thiệu) */}
        <section
          ref={interviewCardRef}
          id="interview-questions-card"
          data-section-card="true"
          data-media-card="video"
          data-card-level="2"
          data-card-type="media"
          data-card-surface="glass"
          data-card-elevation="elevated"
          data-element-name="Card Video Phỏng Vấn"
          data-element-type="card"
          data-element-page="interview"
          data-element-parent="interview-main-content"
          data-video-slot={activeVideoSlot}
          data-video-id={activeVideoId}
          className="bento-card glass-card relative flex flex-col w-full h-full min-h-[260px] md:min-h-0 max-h-full min-w-0 self-stretch rounded-[var(--radius-card,14px)] p-[5px] transition-all duration-300 z-30 text-left overflow-hidden"
        >
          <div className="relative flex-1 w-full h-full min-h-[260px] rounded-[var(--radius-card-inner,10px)] overflow-hidden bg-[var(--bg-card)]">
            {/* Lớp nền Video Phỏng vấn: Video 1 (mặc định tắt tiếng, vòng lặp) & Video 2 (phát mở tiếng khi bấm Phát Video) */}
            <div
              id="interview-video-background-layer"
              style={{ containerType: 'size' }}
              className="project-detail-banner-media absolute inset-0 pointer-events-none overflow-hidden rounded-[inherit] w-full h-full z-0"
            >
            {/* VIDEO 1 — Màn hình nền mặc định (tự động phát, vòng lặp, tắt âm thanh, không control) */}
            {video1Stage !== 'iframe' ? (
              <video
                ref={video1Ref}
                id="interview-bg-video-1"
                src={video1PlaySrc}
                data-video-slot={1}
                data-video-id={INTERVIEW_VIDEO_1_ID}
                data-video-layer-active={!(isPlayingVideo2 && isVideo2Ready) ? 'true' : 'false'}
                autoPlay
                loop
                muted={!(!isPlayingVideo2 && isAudioOn)}
                playsInline
                preload="auto"
                controls={false}
                disablePictureInPicture
                controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
                aria-hidden="true"
                tabIndex={-1}
                onLoadedMetadata={(e) => {
                  const v = e.currentTarget;
                  const audioOn = !isPlayingVideo2Ref.current && isAudioOnRef.current;
                  enforceVideoAttributes(v, !audioOn, !isPlayingVideo2Ref.current);
                  if (!isPlayingVideo2Ref.current && v.paused) tryStartVideo1(v, audioOn);
                }}
                onLoadedData={(e) => {
                  const v = e.currentTarget;
                  setIsVid1Ready(true);
                  setVid1Error(false);
                  const audioOn = !isPlayingVideo2Ref.current && isAudioOnRef.current;
                  enforceVideoAttributes(v, !audioOn, !isPlayingVideo2Ref.current);
                  if (!isPlayingVideo2Ref.current && v.paused) tryStartVideo1(v, audioOn);
                }}
                onCanPlay={(e) => {
                  const v = e.currentTarget;
                  setIsVid1Ready(true);
                  setVid1Error(false);
                  const audioOn = !isPlayingVideo2Ref.current && isAudioOnRef.current;
                  enforceVideoAttributes(v, !audioOn, !isPlayingVideo2Ref.current);
                  if (!isPlayingVideo2Ref.current && v.paused) tryStartVideo1(v, audioOn);
                }}
                onPlaying={(e) => {
                  setIsVid1Ready(true);
                  setVid1Error(false);
                  const audioOn = !isPlayingVideo2Ref.current && isAudioOnRef.current;
                  enforceVideoAttributes(e.currentTarget, !audioOn, !isPlayingVideo2Ref.current);
                }}
                onStalled={(e) => {
                  if (!isPlayingVideo2Ref.current && e.currentTarget.readyState >= 2 && e.currentTarget.paused) {
                    tryStartVideo1(e.currentTarget, isAudioOnRef.current);
                  }
                }}
                onEnded={(e) => {
                  if (isPlayingVideo2Ref.current) return;
                  const audioOn = isAudioOnRef.current;
                  restartBgVideoLoop(e.currentTarget, {
                    muted: !audioOn,
                    autoplay: true,
                    loop: true,
                    onMutedFallback: () => {
                      isAudioOnRef.current = false;
                      setIsAudioOn(false);
                    },
                  });
                }}
                onPause={(e) => {
                  if (isPlayingVideo2Ref.current || !isInterviewCardVisibleRef.current) return;
                  if (typeof document !== 'undefined' && document.hidden) return;
                  const v = e.currentTarget;
                  if (v.seeking) return;
                  tryStartVideo1(v, isAudioOnRef.current);
                }}
                onError={handleVideo1Error}
                style={INTERVIEW_VIDEO_SHARED_STYLE}
                className={cn(
                  INTERVIEW_VIDEO_SHARED_CLASS,
                  isPlayingVideo2 && isVideo2Ready ? 'opacity-0 z-[1]' : 'opacity-100 z-[1]'
                )}
              />
            ) : (
              <iframe
                key={`interview-bg-iframe-1-${INTERVIEW_VIDEO_1_ID}`}
                src={INTERVIEW_VIDEO_1_URL}
                title="Video phỏng vấn 1 - Nguyễn Hùng Thái"
                allow="autoplay; fullscreen; picture-in-picture"
                tabIndex={-1}
                aria-hidden="true"
                className={cn(
                  'banner-drive-iframe-cover absolute top-1/2 left-1/2 border-0 pointer-events-none select-none transition-opacity duration-300',
                  isPlayingVideo2 && isVideo2Ready ? 'opacity-0 z-[1]' : 'opacity-100 z-[1]'
                )}
              />
            )}

            {/* VIDEO 2 — Tự động phát từ đầu, vòng lặp, mở âm thanh mặc định, không control */}
            {video2Stage !== 'iframe' ? (
              <video
                ref={video2Ref}
                id="interview-bg-video-2"
                src={video2PlaySrc}
                data-video-slot={2}
                data-video-id={INTERVIEW_VIDEO_2_ID}
                data-video-preparing={isPlayingVideo2 && !isVideo2Ready ? 'true' : 'false'}
                data-video-layer-active={isPlayingVideo2 && isVideo2Ready ? 'true' : 'false'}
                loop
                muted={!(isPlayingVideo2 && isAudioOn)}
                playsInline
                preload={isPlayingVideo2 ? 'auto' : 'metadata'}
                controls={false}
                disablePictureInPicture
                controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
                aria-hidden="true"
                tabIndex={-1}
                onLoadedMetadata={(e) => {
                  const v = e.currentTarget;
                  if (!isPlayingVideo2Ref.current) {
                    enforceVideoAttributes(v, true, false);
                    return;
                  }
                  enforceVideoAttributes(v, !isAudioOnRef.current, true);
                  if (pendingSeekSecRef.current !== null) {
                    try {
                      v.currentTime = pendingSeekSecRef.current;
                    } catch {
                      // Ignore seek errors
                    }
                    pendingSeekSecRef.current = null;
                  }
                  if (v.readyState >= 2) {
                    setIsVideo2Ready(true);
                  }
                  if (v.paused) tryStartVideo2(v, isAudioOnRef.current);
                }}
                onLoadedData={(e) => {
                  const v = e.currentTarget;
                  if (!isPlayingVideo2Ref.current) return;
                  setIsVideo2Ready(true);
                  enforceVideoAttributes(v, !isAudioOnRef.current, true);
                  if (v.paused) tryStartVideo2(v, isAudioOnRef.current);
                }}
                onCanPlay={(e) => {
                  const v = e.currentTarget;
                  if (!isPlayingVideo2Ref.current) return;
                  setIsVideo2Ready(true);
                  enforceVideoAttributes(v, !isAudioOnRef.current, true);
                  if (v.paused) tryStartVideo2(v, isAudioOnRef.current);
                }}
                onPlaying={(e) => {
                  const v = e.currentTarget;
                  if (!isPlayingVideo2Ref.current) {
                    v.pause();
                    return;
                  }
                  enforceVideoAttributes(v, !isAudioOnRef.current, true);
                  setIsVideo2Ready(true);
                  const v1 = video1Ref.current;
                  if (v1 && !v1.paused) {
                    v1.pause();
                  }
                }}
                onStalled={(e) => {
                  if (isPlayingVideo2Ref.current && e.currentTarget.readyState >= 2 && e.currentTarget.paused) {
                    tryStartVideo2(e.currentTarget, isAudioOnRef.current);
                  }
                }}
                onEnded={(e) => {
                  if (!isPlayingVideo2Ref.current) return;
                  const audioOn = isAudioOnRef.current;
                  restartBgVideoLoop(e.currentTarget, {
                    muted: !audioOn,
                    autoplay: true,
                    loop: true,
                    onMutedFallback: () => {
                      isAudioOnRef.current = false;
                      setIsAudioOn(false);
                    },
                  });
                }}
                onPause={(e) => {
                  if (!isPlayingVideo2Ref.current || !isInterviewCardVisibleRef.current) return;
                  if (typeof document !== 'undefined' && document.hidden) return;
                  const v = e.currentTarget;
                  if (v.seeking) return;
                  tryStartVideo2(v, isAudioOnRef.current);
                }}
                onError={handleVideo2Error}
                style={INTERVIEW_VIDEO_SHARED_STYLE}
                className={cn(
                  INTERVIEW_VIDEO_SHARED_CLASS,
                  isPlayingVideo2 && isVideo2Ready ? 'opacity-100 z-[2]' : 'opacity-0 z-[0]'
                )}
              />
            ) : (
              isPlayingVideo2 && (
                <iframe
                  key={`interview-bg-iframe-2-${INTERVIEW_VIDEO_2_ID}-${video2PlayNonce}`}
                  src={INTERVIEW_VIDEO_2_URL}
                  title="Video phỏng vấn 2 - Nguyễn Hùng Thái"
                  allow="autoplay; fullscreen; picture-in-picture"
                  tabIndex={-1}
                  aria-hidden="true"
                  className="banner-drive-iframe-cover absolute top-1/2 left-1/2 border-0 pointer-events-none select-none z-[2]"
                />
              )
            )}
            </div>

            {vid1Error && !isPlayingVideo2 && (
              <VideoErrorFallback
                message={language === 'en' ? 'Interview stream was interrupted. Tap below to reload.' : 'Luồng video phỏng vấn tạm thời bị gián đoạn. Bấm để thử phát lại.'}
                retryLabel={language === 'en' ? 'Retry Video' : 'Thử tải lại video'}
                onRetry={retryVideo1}
              />
            )}

            {/* Lớp phủ tương phản đáy để nổi bật tiêu đề và nút */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-44 z-[5] bg-gradient-to-t from-black/85 via-black/45 to-transparent"
            />

            {/* Nhãn trạng thái góc trên trái (ẩn khi Video 1 ở chế độ chờ) */}
            {(isPlayingVideo2 || isAudioOn) && (
              <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 z-20 pointer-events-none">
                <VideoStatusBadge
                  id="interview-status-label"
                  isActiveSecondary={isPlayingVideo2}
                  label={
                    isPlayingVideo2
                      ? !isVideo2Ready
                        ? language === 'en' ? 'Video 2 • Loading...' : 'Video 2 • Đang tải...'
                        : isAudioOn
                          ? language === 'en' ? 'Video 2 • Interviewing' : 'Video 2 • Đang phỏng vấn'
                          : language === 'en' ? 'Video 2 • Muted' : 'Video 2 • Đang tắt âm'
                      : language === 'en' ? 'Video 1 • Sound On' : 'Video 1 • Đang bật âm'
                  }
                />
              </div>
            )}

            {/* TIÊU ĐỀ & CÂU HỎI HIỆN TẠI TRONG CARD */}
            <div className="absolute bottom-[68px] sm:bottom-[76px] inset-x-0 px-5 sm:px-6 text-center pointer-events-none z-10">
              <p className="typo-badge font-semibold uppercase tracking-[0.14em] text-sky-200/95 drop-shadow m-0 mb-1">
                {language === 'en' ? 'Interview Dialogue' : 'Phỏng Vấn Chuyên Gia'} · Câu{' '}
                {String(currentQ.stt).padStart(2, '0')} · {currentQ.timestamp}
              </p>
              <h1
                id="interview-hero-banner-title"
                className="text-lg sm:text-2xl font-extrabold text-white tracking-tight drop-shadow-md m-0"
              >
                {language === 'en' ? 'Expert Interview Dialogue Video' : 'Phỏng vấn chuyên gia'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-100/95 mt-0.5 sm:mt-1 max-w-xl mx-auto drop-shadow m-0 line-clamp-2">
                {currentQ.questionVi.replace(/^Câu hỏi\s*\d+:\s*/, '')}
              </p>
            </div>

            {/* CỤM NÚT ĐIỀU KHIỂN ĐỒNG BỘ CHẤT LIỆU Ở ĐÁY VIDEO */}
            <div className="absolute bottom-4 sm:bottom-5 inset-x-0 flex justify-center px-4 z-20">
              <VideoControlCapsule
                groupId={isPlayingVideo2 ? 'interview-btn-group-video-2' : 'interview-btn-group-video-1'}
                isSecondaryActive={isPlayingVideo2}
                isSecondaryReady={isVideo2Ready}
                isMuted={!isAudioOn}
                primaryPlayLabel={language === 'en' ? 'Play Interview' : 'Phát Video'}
                secondaryStopLabel={language === 'en' ? 'Stop Video' : 'Hủy Video'}
                loadingLabel={language === 'en' ? 'Loading...' : 'Đang tải...'}
                muteLabel={language === 'en' ? 'Mute Video' : 'Tắt âm thanh video'}
                unmuteLabel={language === 'en' ? 'Unmute Video' : 'Bật âm thanh video'}
                onWarmUp={warmUpVideo2}
                onToggleMute={toggleAudio}
                onPlaySecondary={handlePlayVideo2}
                onStopSecondary={handleCancelVideo2}
              />
            </div>
          </div>
        </section>

        {/* 2. THẺ CHI TIẾT CÂU TRẢ LỜI (Always same 1 row & equal height with Video card) */}
        <div
          id="interview-answers-card"
          data-element-name="Thẻ Chi Tiết Trả Lời Phỏng Vấn"
          data-element-type="card"
          data-section-card="true"
          data-card-level="2"
          style={{ borderRadius: '14px' }}
          className="w-full h-full min-h-0 max-h-full min-w-0 self-stretch flex flex-col rounded-[14px] bento-card glass-card border p-[15px] transition-all duration-300 text-left justify-start gap-3 relative overflow-hidden"
        >
          {/* Header Tiêu đề thẻ (Pinned) */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 pb-2 border-b border-[var(--border-subcard)] min-w-0 shrink-0">
            <h3 className="card-title card-header-sync card-title-synced typo-h3 flex items-center gap-2 text-pink-600 dark:text-pink-400 min-w-0" data-card-title="true">
              <WebIcon name="message-square" className="w-5 h-5 shrink-0" />
              <span className="truncate">Chi tiết trả lời</span>
            </h3>
            <span className="typo-caption font-semibold text-[var(--text-secondary)] shrink-0 tabular-nums whitespace-nowrap">
              {String(currentQ.stt).padStart(2, '0')}/{String(INTERVIEW_QUESTIONS.length).padStart(2, '0')}
              <span aria-hidden="true" className="mx-1 opacity-60">·</span>
              <span className="text-[var(--text-link,var(--color-primary))]">{currentQ.categoryVi}</span>
            </span>
          </div>

          {/* Nội dung câu hỏi, trả lời & trọng tâm — chia thành các sub-card đồng bộ chất liệu, chiều ngang bằng nhau & trượt dọc mượt */}
          <div
            id="interview-answers-body"
            data-scrollable="true"
            data-no-wheel-horizontal="true"
            onWheel={(e) => e.stopPropagation()}
            className="flex-1 min-h-0 w-full min-w-0 overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y glass-scrollbar flex flex-col items-stretch gap-2.5 py-0.5 pr-1 bg-transparent border-0 shadow-none"
          >
            {/* Sub-card 1: Thời gian câu hỏi */}
            <div
              id="interview-time-card"
              data-subcard="true"
              data-sub-card="true"
              data-card-level="3"
              className="sub-card w-full min-w-0 max-w-full box-border rounded-[var(--radius-subcard,12px)] border border-[var(--border-subcard)] px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap shrink-0"
            >
              <div className="interview-time-heading subcard-header-sync typo-h4 flex items-center gap-2 text-sky-600 dark:text-sky-400">
                <WebIcon name="clock" className="w-4 h-4 shrink-0" />
                <span className="subcard-title-synced tracking-wide text-sky-600 dark:text-sky-400" data-subcard-title="true">
                  Thời gian câu hỏi
                </span>
              </div>
              <div
                id="interview-time-badge"
                className="inline-flex items-center gap-1.5 font-mono typo-label shrink-0 tabular-nums text-[var(--text-heading)]"
              >
                <span className="font-semibold">{currentQ.timestamp}</span>
                <span className="opacity-45">·</span>
                <span className="typo-badge font-mono tabular-nums text-[var(--text-muted)]">
                  {Math.round(currentQ.endSec - currentQ.startSec)}s
                </span>
              </div>
            </div>

            {/* Sub-card 2: Câu hỏi */}
            <div
              id="interview-asker-card"
              data-subcard="true"
              data-sub-card="true"
              data-card-level="3"
              className="sub-card w-full min-w-0 max-w-full box-border rounded-[var(--radius-subcard,12px)] border border-[var(--border-subcard)] p-3.5 flex flex-col gap-1.5 shrink-0"
            >
              <div className="interview-asker-heading subcard-header-sync typo-h4 flex items-center gap-2 flex-wrap text-indigo-600 dark:text-indigo-400">
                <WebIcon name="circle-help" className="w-4 h-4 shrink-0" />
                <span className="subcard-title-synced tracking-wide text-indigo-600 dark:text-indigo-400 break-words" data-subcard-title="true">
                  Câu hỏi {String(currentQ.stt).padStart(2, '0')} Phỏng vấn
                </span>
              </div>
              <h3
                id="interview-question-title"
                className="typo-body font-semibold text-[var(--text-heading)] m-0 leading-relaxed break-words"
              >
                {currentQ.questionVi.replace(/^Câu hỏi\s*\d+:\s*/, '')}
              </h3>
            </div>

            {/* Sub-card 3: Câu trả lời */}
            <div
              id="interview-answerer-card"
              data-subcard="true"
              data-sub-card="true"
              data-card-level="3"
              className="sub-card w-full min-w-0 max-w-full box-border rounded-[var(--radius-subcard,12px)] border border-[var(--border-subcard)] p-3.5 flex flex-col gap-1.5 shrink-0"
            >
              <div className="interview-answerer-heading subcard-header-sync typo-h4 flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                <WebIcon name="user-round" className="w-4 h-4 shrink-0" />
                <span className="subcard-title-synced tracking-wide text-emerald-700 dark:text-emerald-400" data-subcard-title="true">
                  Câu trả lời : Hùng Thái
                </span>
              </div>
              <p className="typo-body text-[var(--text-secondary)] leading-relaxed break-words m-0">
                {currentQ.answerVi}
              </p>
            </div>

            {/* Sub-card 4: Trọng tâm */}
            <div
              id="interview-insights-card"
              data-subcard="true"
              data-sub-card="true"
              data-card-level="3"
              className="sub-card w-full min-w-0 max-w-full box-border rounded-[var(--radius-subcard,12px)] border border-[var(--border-subcard)] p-3.5 flex flex-col gap-1.5 shrink-0"
            >
              <div className="interview-insights-heading subcard-header-sync typo-h4 flex items-center gap-2 text-amber-700 dark:text-amber-400">
                <WebIcon name="target" className="w-4 h-4 shrink-0" />
                <span className="subcard-title-synced tracking-wide text-amber-700 dark:text-amber-400" data-subcard-title="true">
                  Trọng tâm
                </span>
              </div>
              <p className="typo-body text-[var(--text-secondary)] leading-relaxed break-words m-0">
                {currentQ.keyTakeawayVi}
              </p>
            </div>
          </div>

          {/* Navigation Footer (Pinned) */}
          <div className="pt-2.5 border-t border-[var(--pillar-divider)] flex items-center justify-between gap-1.5 sm:gap-2 shrink-0 relative z-10 min-w-0">
            <button
              type="button"
              disabled={currentQIdx === 0}
              onClick={() => selectQuestion(currentQIdx - 1)}
              className="theme-prev-next-btn typo-button disabled:opacity-35 disabled:pointer-events-none cursor-pointer inline-flex items-center justify-center gap-1 transition-all min-h-[34px] sm:min-h-[36px] py-1 sm:py-1.5 px-2 sm:px-3.5 rounded-full border whitespace-nowrap shrink-0"
            >
              <span>‹ Trước</span>
            </button>

            <button
              type="button"
              onClick={() => selectQuestion(currentQIdx)}
              title="Phát lại câu hỏi hiện tại"
              className="typo-button text-[var(--text-link,var(--color-primary))] hover:bg-[var(--bg-subcard)] inline-flex items-center justify-center gap-1 cursor-pointer min-h-[34px] sm:min-h-[36px] py-1 sm:py-1.5 px-2 sm:px-3 rounded-full transition-all whitespace-nowrap shrink-0"
            >
              <WebIcon name="rotate-ccw" className="w-3.5 h-3.5 shrink-0" />
              <span>Lại</span>
            </button>

            <button
              type="button"
              disabled={currentQIdx === INTERVIEW_QUESTIONS.length - 1}
              onClick={() => selectQuestion(currentQIdx + 1)}
              className="theme-prev-next-btn typo-button disabled:opacity-35 disabled:pointer-events-none cursor-pointer inline-flex items-center justify-center gap-1 transition-all min-h-[34px] sm:min-h-[36px] py-1 sm:py-1.5 px-2 sm:px-3.5 rounded-full border whitespace-nowrap shrink-0"
            >
              <span>Tiếp ›</span>
            </button>
          </div>
        </div>
      </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewView;