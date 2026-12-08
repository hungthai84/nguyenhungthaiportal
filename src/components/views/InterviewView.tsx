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
import { AudioWaveform, Play, Square, Volume2, VolumeX } from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import { WebIcon, createFaIcon } from '@/components/ui/WebIcon';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { cn } from '@/lib/utils';
import {
  enforceBgVideoAttributes,
  normalizePlayableMp4Src,
  restartBgVideoLoop,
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

export const InterviewView: React.FC<InterviewViewProps> = ({ currentTheme = 'liquid-glass' }) => {
  const { showToast } = useToast();
  const { language } = useLanguage();
  const video1Ref = useRef<HTMLVideoElement | null>(null);
  const video2Ref = useRef<HTMLVideoElement | null>(null);
  const hasInitializedRef = useRef<boolean>(false);
  const video1StageRef = useRef<InterviewStreamStage>('primary');
  const video2StageRef = useRef<InterviewStreamStage>('primary');
  const isPlayingVideo2Ref = useRef<boolean>(false);
  const isAudioOnRef = useRef<boolean>(false);
  const pendingSeekSecRef = useRef<number | null>(null);
  const shouldResetVideo2StartRef = useRef<boolean>(false);

  const [currentQIdx, setCurrentQIdx] = useState<number>(0);
  const [video1Stage, setVideo1Stage] = useState<InterviewStreamStage>('primary');
  const [video2Stage, setVideo2Stage] = useState<InterviewStreamStage>('primary');
  const [isPlayingVideo2, setIsPlayingVideo2] = useState<boolean>(false);
  const [isVideo2Ready, setIsVideo2Ready] = useState<boolean>(false);
  const [video2PlayNonce, setVideo2PlayNonce] = useState<number>(0);
  const [isAudioOn, setIsAudioOn] = useState<boolean>(false);

  const currentQ = INTERVIEW_QUESTIONS[currentQIdx] || INTERVIEW_QUESTIONS[0];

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
      enforceVideoAttributes(el, !audioOn, true);
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Nếu trình duyệt chặn phát có tiếng tự động thì lùi về tắt tiếng để luôn phát mượt
          if (audioOn && !isPlayingVideo2Ref.current) {
            isAudioOnRef.current = false;
            setIsAudioOn(false);
            enforceVideoAttributes(el, true, true);
            el.play().catch(() => {});
          }
        });
      }
    },
    [enforceVideoAttributes]
  );

  const tryStartVideo2 = useCallback(
    (el: HTMLVideoElement | null, audioOn: boolean) => {
      if (!el) return;
      enforceVideoAttributes(el, !audioOn, true);
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err) => {
          if (!isPlayingVideo2Ref.current) return;
          if (err && err.name === 'NotAllowedError' && audioOn) {
            isAudioOnRef.current = false;
            setIsAudioOn(false);
            enforceVideoAttributes(el, true, true);
            el.play().catch(() => {});
            showToast('Trình duyệt tạm chặn âm thanh tự động — bấm biểu tượng loa để bật tiếng.');
          }
        });
      }
    },
    [enforceVideoAttributes, showToast]
  );

  const loadVideo1 = useCallback(
    (stage: InterviewStreamStage) => {
      video1StageRef.current = stage;
      setVideo1Stage(stage);
      if (stage === 'iframe') return;

      const video = video1Ref.current;
      if (!video) return;

      video.src = getVideo1StreamUrl(stage);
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

  const loadVideo2 = useCallback(
    (stage: InterviewStreamStage, shouldPlayImmediately: boolean) => {
      video2StageRef.current = stage;
      setVideo2Stage(stage);
      if (stage === 'iframe') return;

      const video = video2Ref.current;
      if (!video) return;

      video.src = getVideo2StreamUrl(stage);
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

  // Khởi tạo Video 1 làm nền mặc định (tắt tiếng, vòng lặp) và gắn sẵn nguồn cho Video 2 (preload metadata)
  useEffect(() => {
    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;
    loadVideo1('primary');
    const v2 = video2Ref.current;
    if (v2) {
      v2.src = getVideo2StreamUrl('primary');
      v2.preload = 'metadata';
      enforceVideoAttributes(v2, true, false);
    }
  }, [enforceVideoAttributes, getVideo2StreamUrl, loadVideo1]);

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
    isPlayingVideo2Ref.current = true;
    isAudioOnRef.current = true;
    shouldResetVideo2StartRef.current = true;
    setIsPlayingVideo2(true);
    setIsAudioOn(true);
    setIsVideo2Ready(false);
    setVideo2PlayNonce((prev) => prev + 1);
    pendingSeekSecRef.current = null;

    if (video2StageRef.current === 'iframe') {
      shouldResetVideo2StartRef.current = false;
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
      const targetSrc = getVideo2StreamUrl(video2StageRef.current);
      if (!v2.src || (INTERVIEW_VIDEO_2_ID ? !v2.src.includes(INTERVIEW_VIDEO_2_ID) && v2.src !== targetSrc : v2.src !== targetSrc)) {
        v2.src = targetSrc;
      }
      v2.preload = 'auto';
      enforceVideoAttributes(v2, false, true);
      if (v2.readyState >= 1 && v2.currentTime > 0.08) {
        try {
          v2.pause();
        } catch {
          // Ignore
        }
        try {
          v2.currentTime = 0;
        } catch {
          shouldResetVideo2StartRef.current = false;
          tryStartVideo2(v2, true);
        }
      } else {
        if (v2.readyState >= 1) {
          try {
            v2.currentTime = 0;
          } catch {
            // Ignore seek exception
          }
        }
        tryStartVideo2(v2, true);
      }
    }

    showToast('Đang phát Video 2 phỏng vấn (mở âm thanh)');
  }, [enforceVideoAttributes, getVideo2StreamUrl, showToast, tryStartVideo2]);

  const handleCancelVideo2 = useCallback(() => {
    isPlayingVideo2Ref.current = false;
    isAudioOnRef.current = false;
    shouldResetVideo2StartRef.current = false;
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
        shouldResetVideo2StartRef.current = false;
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
      })
    ) {
      return;
    }
    if (!INTERVIEW_VIDEO_1_ID) return;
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
      })
    ) {
      return;
    }
    if (!INTERVIEW_VIDEO_2_ID) return;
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
      className="main-card relative w-full max-w-full min-w-0 h-full mx-0 flex-1 flex flex-row items-stretch justify-start p-0 gap-[15px] overflow-x-auto overflow-y-hidden no-scrollbar select-none text-[var(--text-primary)] font-play text-left rounded-none box-border"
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
          className="page-main-card floating-glass-surface floating-surface--main relative flex flex-col p-[15px] rounded-[var(--radius-global,var(--radius-main,14px))] gap-0 justify-start select-none text-[var(--text-primary)] overflow-hidden font-play text-left box-border"
        >
      {/* Main Content Row: Video + Answer Detail always on 1 row & equal height at all sizes */}
      <div
        id="interview-main-content"
        className="w-full max-w-full min-w-0 flex-1 min-h-full h-full grid grid-cols-[minmax(0,7fr)_minmax(0,3fr)] grid-rows-[minmax(0,1fr)] items-stretch gap-[15px] overflow-hidden bg-transparent border-0 shadow-none"
      >
        
        {/* 1. CARD VIDEO PHỎNG VẤN (Đồng bộ giao diện Card Video Giới Thiệu) */}
        <section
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
          className="bento-card glass-card relative flex flex-col w-full h-full min-h-0 max-h-full min-w-0 self-stretch rounded-[var(--radius-card,14px)] p-[5px] transition-all duration-300 z-30 text-left overflow-hidden"
        >
          <div className="relative flex-1 w-full h-full min-h-[220px] rounded-[var(--radius-card,14px)] overflow-hidden bg-slate-950">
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
                  const audioOn = !isPlayingVideo2Ref.current && isAudioOnRef.current;
                  enforceVideoAttributes(v, !audioOn, !isPlayingVideo2Ref.current);
                  if (!isPlayingVideo2Ref.current && v.paused) tryStartVideo1(v, audioOn);
                }}
                onCanPlay={(e) => {
                  const v = e.currentTarget;
                  const audioOn = !isPlayingVideo2Ref.current && isAudioOnRef.current;
                  enforceVideoAttributes(v, !audioOn, !isPlayingVideo2Ref.current);
                  if (!isPlayingVideo2Ref.current && v.paused) tryStartVideo1(v, audioOn);
                }}
                onPlaying={(e) => {
                  const audioOn = !isPlayingVideo2Ref.current && isAudioOnRef.current;
                  enforceVideoAttributes(e.currentTarget, !audioOn, !isPlayingVideo2Ref.current);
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
                  if (isPlayingVideo2Ref.current) return;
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
                    shouldResetVideo2StartRef.current = false;
                    try {
                      v.currentTime = pendingSeekSecRef.current;
                    } catch {
                      // Ignore seek errors
                    }
                    pendingSeekSecRef.current = null;
                  } else if (shouldResetVideo2StartRef.current && v.currentTime > 0.08) {
                    try {
                      v.currentTime = 0;
                      return;
                    } catch {
                      // Ignore
                    }
                  }
                  if (v.paused) tryStartVideo2(v, isAudioOnRef.current);
                }}
                onLoadedData={(e) => {
                  const v = e.currentTarget;
                  if (!isPlayingVideo2Ref.current) return;
                  enforceVideoAttributes(v, !isAudioOnRef.current, true);
                  if (shouldResetVideo2StartRef.current && pendingSeekSecRef.current === null && v.readyState >= 1 && v.currentTime > 0.08) {
                    try {
                      v.currentTime = 0;
                      return;
                    } catch {
                      // Ignore
                    }
                  }
                  if (v.paused) tryStartVideo2(v, isAudioOnRef.current);
                }}
                onCanPlay={(e) => {
                  const v = e.currentTarget;
                  if (!isPlayingVideo2Ref.current) return;
                  enforceVideoAttributes(v, !isAudioOnRef.current, true);
                  if (shouldResetVideo2StartRef.current && pendingSeekSecRef.current === null && v.readyState >= 1 && v.currentTime > 0.08) {
                    try {
                      v.currentTime = 0;
                      return;
                    } catch {
                      // Ignore
                    }
                  }
                  if (v.paused) tryStartVideo2(v, isAudioOnRef.current);
                }}
                onSeeked={(e) => {
                  if (!isPlayingVideo2Ref.current) return;
                  const v = e.currentTarget;
                  if (shouldResetVideo2StartRef.current && v.currentTime <= 0.15) {
                    shouldResetVideo2StartRef.current = false;
                    enforceVideoAttributes(v, !isAudioOnRef.current, true);
                    if (v.paused) tryStartVideo2(v, isAudioOnRef.current);
                  }
                }}
                onPlaying={(e) => {
                  const v = e.currentTarget;
                  if (!isPlayingVideo2Ref.current) {
                    v.pause();
                    return;
                  }
                  if (shouldResetVideo2StartRef.current && pendingSeekSecRef.current === null && v.readyState >= 1 && v.currentTime > 0.15) {
                    try {
                      v.pause();
                      v.currentTime = 0;
                    } catch {
                      shouldResetVideo2StartRef.current = false;
                    }
                    return;
                  }
                  shouldResetVideo2StartRef.current = false;
                  enforceVideoAttributes(v, !isAudioOnRef.current, true);
                  setIsVideo2Ready(true);
                  const v1 = video1Ref.current;
                  if (v1 && !v1.paused) {
                    v1.pause();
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
                  if (!isPlayingVideo2Ref.current) return;
                  if (shouldResetVideo2StartRef.current) return;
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

            {/* Lớp phủ nhẹ ở đáy để nổi bật tiêu đề và nút */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-40 z-[5] bg-gradient-to-t from-black/85 via-black/35 to-transparent"
            />

            {/* Nhãn trạng thái góc trên trái */}
            <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-white text-xs font-medium z-20 pointer-events-none">
              <span
                id="interview-status-dot"
                className={cn(
                  'w-2 h-2 rounded-full animate-pulse',
                  isPlayingVideo2 ? 'bg-amber-400' : 'bg-cyan-400'
                )}
              />
              <span id="interview-status-label">
                {isPlayingVideo2
                  ? isAudioOn
                    ? 'Video 2 • Đang phỏng vấn'
                    : 'Video 2 • Đang tắt âm'
                  : isAudioOn
                    ? 'Video 1 • Đang bật âm'
                    : 'Video 1 • Chế độ chờ'}
              </span>
            </div>

            {/* TIÊU ĐỀ & CÂU HỎI HIỆN TẠI TRONG CARD */}
            <div className="absolute bottom-20 inset-x-0 px-6 text-center pointer-events-none z-10">
              <span className="inline-block px-2.5 py-0.5 mb-1.5 rounded-md bg-white/10 backdrop-blur-md border border-white/15 typo-badge font-semibold uppercase tracking-wider text-cyan-300">
                {language === 'en' ? 'Interview Dialogue' : 'Phỏng Vấn Chuyên Gia'} • Câu{' '}
                {String(currentQ.stt).padStart(2, '0')} · {currentQ.timestamp}
              </span>
              <h1
                id="interview-hero-banner-title"
                className="text-xl sm:text-2xl font-extrabold text-white tracking-tight drop-shadow-md m-0"
              >
                {language === 'en' ? 'Interview Dialogue Video' : 'Phỏng vấn Nguyễn Hùng Thái'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-200/90 mt-1 max-w-xl mx-auto drop-shadow m-0 line-clamp-2">
                {currentQ.questionVi.replace(/^Câu hỏi\s*\d+:\s*/, '')}
              </p>
            </div>

            {/* CỤM NÚT ĐIỀU KHIỂN TRUNG TÂM Ở ĐÁY VIDEO */}
            <div className="absolute bottom-5 inset-x-0 flex justify-center px-4 z-20">
              {!isPlayingVideo2 ? (
                <div
                  id="interview-play-video-capsule"
                  className="intro-pill-btn animate-float-btn relative inline-flex items-center p-[2.5px] rounded-full overflow-hidden shadow-[0_0_25px_rgba(99,102,241,0.45)] hover:shadow-[0_0_38px_rgba(56,189,248,0.85)] hover:scale-105 transition-all duration-300"
                >
                  <span className="animate-border-spin absolute inset-[-150%] bg-[conic-gradient(from_0deg,#38bdf8,#818cf8,#e879f9,#22d3ee,#38bdf8)]" />
                  <div className="relative flex items-center bg-slate-950/90 backdrop-blur-xl rounded-full p-1 text-white">
                    <button
                      type="button"
                      id="interview-btn-sound-toggle"
                      onClick={(e) => {
                        e.stopPropagation();
                        SoundEngine.playTap();
                        toggleAudio();
                      }}
                      title={isAudioOn ? 'Tắt âm thanh Video 1' : 'Bật âm thanh Video 1'}
                      aria-label={isAudioOn ? 'Tắt âm thanh Video 1' : 'Bật âm thanh Video 1'}
                      aria-pressed={isAudioOn}
                      className="w-9 h-9 rounded-full bg-white/10 hover:bg-indigo-500/40 flex items-center justify-center text-cyan-300 hover:text-white transition-all duration-200 shrink-0 cursor-pointer"
                    >
                      {isAudioOn ? (
                        <Volume2 className="w-4 h-4" />
                      ) : (
                        <VolumeX className="w-4 h-4" />
                      )}
                    </button>
                    <span className="w-[1px] h-5 bg-white/15 mx-1.5" />
                    <button
                      type="button"
                      id="interview-btn-play-toggle"
                      onClick={(e) => {
                        e.stopPropagation();
                        SoundEngine.playTap();
                        handlePlayVideo2();
                      }}
                      title="Bấm để chuyển sang Video 2 phỏng vấn và mở âm thanh"
                      className="flex items-center gap-2.5 pr-4 pl-1.5 py-1 rounded-full hover:bg-white/10 transition-colors group cursor-pointer"
                    >
                      <span className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform">
                        <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                      </span>
                      <span className="text-xs sm:text-sm font-bold tracking-wide bg-gradient-to-r from-white via-cyan-100 to-indigo-200 bg-clip-text text-transparent whitespace-nowrap">
                        {language === 'en' ? 'Play Interview' : 'Phát Video'}
                      </span>
                      <Sparkles className="w-4 h-4 text-cyan-400 group-hover:rotate-12 transition-transform shrink-0" />
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  id="interview-play-video-capsule"
                  className="intro-pill-btn animate-float-btn relative inline-flex items-center p-[2.5px] rounded-full overflow-hidden shadow-[0_0_25px_rgba(244,63,94,0.5)] hover:shadow-[0_0_38px_rgba(251,146,60,0.9)] hover:scale-105 transition-all duration-300"
                >
                  <span className="animate-border-spin absolute inset-[-150%] bg-[conic-gradient(from_0deg,#f43f5e,#f59e0b,#fb7185,#f97316,#f43f5e)]" />
                  <div className="relative flex items-center bg-rose-950/90 backdrop-blur-xl rounded-full p-1 text-white">
                    <button
                      type="button"
                      id="interview-btn-sound-toggle"
                      onClick={(e) => {
                        e.stopPropagation();
                        SoundEngine.playTap();
                        toggleAudio();
                      }}
                      title={isAudioOn ? 'Tắt âm thanh Video 2' : 'Bật âm thanh Video 2'}
                      aria-label={isAudioOn ? 'Tắt âm thanh Video 2' : 'Bật âm thanh Video 2'}
                      aria-pressed={isAudioOn}
                      className="w-9 h-9 rounded-full bg-white/10 hover:bg-rose-500/40 flex items-center justify-center text-amber-300 hover:text-white transition-all duration-200 shrink-0 cursor-pointer"
                    >
                      {isAudioOn ? (
                        <Volume2 className="w-4 h-4" />
                      ) : (
                        <VolumeX className="w-4 h-4" />
                      )}
                    </button>
                    <span className="w-[1px] h-5 bg-white/15 mx-1.5" />
                    <button
                      type="button"
                      id="interview-btn-play-toggle"
                      onClick={(e) => {
                        e.stopPropagation();
                        SoundEngine.playTap();
                        handleCancelVideo2();
                      }}
                      title="Bấm để hủy video và quay về Video 1"
                      className="flex items-center gap-2.5 pr-4 pl-1.5 py-1 rounded-full hover:bg-white/10 transition-colors group cursor-pointer"
                    >
                      <span className="w-7 h-7 rounded-full bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform">
                        <Square className="w-3 h-3 fill-current" />
                      </span>
                      <span className="text-xs sm:text-sm font-bold tracking-wide bg-gradient-to-r from-white via-amber-100 to-rose-200 bg-clip-text text-transparent whitespace-nowrap">
                        {language === 'en' ? 'Stop Video' : 'Hủy Video'}
                      </span>
                      <AudioWaveform className="w-4 h-4 text-amber-400 animate-pulse shrink-0" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 2. THẺ CHI TIẾT CÂU TRẢ LỜI (Always same 1 row & equal height with Video card) */}
        <div
          id="interview-answers-card"
          data-element-name="Thẻ Chi Tiết Trả Lời Phỏng Vấn"
          data-element-type="card"
          data-section-card="true"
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

          {/* Nội dung câu hỏi, trả lời & trọng tâm — cùng nền thẻ Chi tiết trả lời, không hiệu ứng */}
          <div
            id="interview-answers-body"
            data-scrollable="true"
            data-no-wheel-horizontal="true"
            className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden glass-scrollbar flex flex-col divide-y divide-[var(--border-subcard,var(--pillar-divider))] bg-transparent border-0 shadow-none"
          >
            {/* Mục 1: Thời gian câu hỏi */}
            <div
              id="interview-time-card"
              className="interview-answer-flat-section py-2.5 flex items-center justify-between gap-2 flex-wrap shrink-0 bg-transparent border-0 shadow-none"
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

            {/* Mục 2: Câu hỏi */}
            <div
              id="interview-asker-card"
              className="interview-answer-flat-section py-3 flex flex-col gap-1.5 shrink-0 bg-transparent border-0 shadow-none"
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

            {/* Mục 3: Câu trả lời */}
            <div
              id="interview-answerer-card"
              className="interview-answer-flat-section py-3 flex flex-col gap-1.5 shrink-0 bg-transparent border-0 shadow-none"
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

            {/* Mục 4: Trọng tâm */}
            <div
              id="interview-insights-card"
              className="interview-answer-flat-section py-3 flex flex-col gap-1.5 shrink-0 bg-transparent border-0 shadow-none"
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