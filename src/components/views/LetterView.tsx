'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createFaIcon } from '@/components/ui/WebIcon';
import { useTheme } from '@/hooks/useTheme';
import { resolveTheme } from '@/config/ui/themeResolver';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { cn } from '@/lib/utils';
import type { ExperienceMilestone } from '@/data/experience';
import {
  LETTER_CAREER_MILESTONES,
  LETTER_CORE_PILLARS,
  LETTER_EXPERIENCE_CARDS,
  LETTER_LEADERSHIP_STATS,
  LETTER_PARTNER_BRANDS,
  createLetterMonogramFallback,
} from '@/data/letterData';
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

const Mail = createFaIcon('mail');
const MailOpen = createFaIcon('mail-open');
const FastForward = createFaIcon('fast-forward');
const ArrowRight = createFaIcon('arrow-right');
const MessageCircle = createFaIcon('message-circle');
const VolumeX = createFaIcon('volume-x');
const Volume2 = createFaIcon('volume-2');
const TrendingUp = createFaIcon('trending-up');
const ChevronLeft = createFaIcon('chevron-left');
const ChevronRight = createFaIcon('chevron-right');
const Award = createFaIcon('award');
const Users = createFaIcon('users');
const Briefcase = createFaIcon('briefcase');
const Compass = createFaIcon('compass');
const Layers = createFaIcon('layers');

export const getThemeLetterContent = (cardStyle: string) => {
  const { familyId } = resolveTheme(cardStyle);
  if (familyId === 'cowhide-leather') {
    return {
      title: 'Thư Ngỏ Tôn Vinh Giá Trị Cổ Điển & Bền Vững',
      greeting: 'Kính chào Quý Lãnh đạo & Đối tác chiến lược!',
      intro:
        'Với bề dày 22+ năm thực chiến kiến tạo và chuẩn hóa hệ thống chăm sóc khách hàng, tôi trân trọng gửi gắm tâm huyết đồng hành cùng sự phát triển bền vững của Quý Công ty.',
      focusArea: 'Quản Trị Vận Hành Cổ Điển & Bền Vững',
      quote: '“Giá trị cốt lõi của dịch vụ đỉnh cao nằm ở sự tận tâm qua từng năm tháng.”',
      partnershipText:
        'Sẵn sàng kề vai sát cánh cùng Quý Công ty xây dựng nền móng vận hành vững chắc, nhân văn và trường tồn.',
    };
  }
  if (familyId === 'walnut-wood') {
    return {
      title: 'Thư Ngỏ Quản Trị Doanh Nghiệp & Kiến Trúc Trưởng',
      greeting: 'Kính chào Hội Đồng Quản Trị & Ban Tổng Giám Đốc!',
      intro:
        'Trong vai trò cố vấn và chuyên gia vận hành hệ thống, tôi mang đến góc nhìn quản trị toàn diện, kết hợp chặt chẽ giữa chiến lược, con người và công nghệ.',
      focusArea: 'Quản Trị Doanh Nghiệp & Kiến Trúc Tổng Thể',
      quote: '“Người giữ được nền tảng vững chắc sẽ tạo nên giá trị trường tồn cho tổ chức.”',
      partnershipText:
        'Hân hạnh đồng hành cùng ban lãnh đạo để kiện toàn cấu trúc vận hành, tối ưu hóa nguồn lực và hiện thực hóa mục tiêu chiến lược.',
    };
  }
  if (familyId === 'deep-ocean') {
    return {
      title: 'Thư Ngỏ Giải Pháp Chăm Sóc Khách Hàng Toàn Diện',
      greeting: 'Kính chào Quý Công ty & Đội ngũ Vận Hành!',
      intro:
        'Hòa mình vào dòng chảy chuyển đổi số, tôi chuyên tâm kiến tạo các trung tâm chăm sóc khách hàng đa kênh với độ sẵn sàng cao và trải nghiệm liền mạch.',
      focusArea: 'Hệ Thống Tổng Đài Đa Kênh & CX Sâu Thẳm',
      quote:
        '“Dịch vụ xuất sắc là đại dương bao la được nuôi dưỡng từ hàng triệu giọt đồng cảm nhỏ nhất.”',
      partnershipText:
        'Cam kết mang đến giải pháp vận hành liền mạch, minh bạch và tối ưu hóa trải nghiệm khách hàng vượt trội.',
    };
  }
  return {
    title: 'Thư Ngỏ Hành Trình Chuyên Sâu & Tâm Huyết',
    greeting: 'Kính chào Quý Công ty!',
    intro:
      'Trân trọng chào mừng bạn đến với không gian giới thiệu hành trình và năng lực chuyên môn của Nguyễn Hùng Thái trong lĩnh vực quản trị vận hành và chăm sóc khách hàng.',
    focusArea: 'Vận Hành Chăm Sóc Khách Hàng & Chuyển Đổi Số',
    quote: '“Thành công không chỉ đến từ năng lực, mà từ sự chân thành và tinh thần phụng sự.”',
    partnershipText:
      'Mong muốn được đồng hành cùng Quý Công ty để xây dựng một hệ thống chăm sóc khách hàng hiện đại, lấy khách hàng làm trung tâm.',
  };
};

// URL Video 1 (Chế độ chờ) & Video 2 (AI phản hồi chat) theo dữ liệu đính kèm
export const LETTER_VIDEO_1_ID = '';
export const LETTER_VIDEO_2_ID = '';
export const LETTER_SLIDE_1_VIDEO_URL =
  'https://cdn.scena.ai/project/10223/73bc236e3e9c7f6be95f2e882e26e6ff67b5f2a108d180fba8b33518146ff2b7.mp4';
export const LETTER_SLIDE_2_VIDEO_URL =
  'https://cdn.scena.ai/project/10169/0f6e39f01533134c70012f61be38d29126100c0300c9c0ea607adb305b5f7102.mp4';

const VIDEO_IDLE_PLAYABLE_URL = normalizePlayableMp4Src(LETTER_SLIDE_1_VIDEO_URL);
const VIDEO_AI_REPLY_PLAYABLE_URL = normalizePlayableMp4Src(LETTER_SLIDE_2_VIDEO_URL);
const WELCOME_SESSION_KEY = 'nht_welcome_letter_seen_v1';

interface WelcomeEnvelopeIntroProps {
  onRevealStart?: () => void;
  onComplete?: () => void;
}

const WelcomeEnvelopeIntro: React.FC<WelcomeEnvelopeIntroProps> = ({
  onRevealStart,
  onComplete,
}) => {
  const { cardStyle, isDark } = useTheme();
  const isFlatSoftLight = !isDark;
  const themeLetter = getThemeLetterContent(cardStyle);

  const [isVisible, setIsVisible] = useState(false);
  const [isOpened, setIsOpened] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const isOpenedRef = useRef(false);
  const isClosedRef = useRef(false);
  const autoOpenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const crossFadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideOverlayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAllIntroTimers = () => {
    if (autoOpenTimerRef.current) clearTimeout(autoOpenTimerRef.current);
    if (crossFadeTimerRef.current) clearTimeout(crossFadeTimerRef.current);
    if (hideOverlayTimerRef.current) clearTimeout(hideOverlayTimerRef.current);
  };

  const handleSkipIntro = () => {
    if (isClosedRef.current) return;
    isClosedRef.current = true;
    clearAllIntroTimers();

    try {
      sessionStorage.setItem(WELCOME_SESSION_KEY, 'true');
    } catch {
      // Ignore storage access restrictions
    }

    setIsClosing(true);
    onRevealStart?.();

    hideOverlayTimerRef.current = setTimeout(() => {
      setIsVisible(false);
      onComplete?.();
    }, 450);
  };

  const handleOpenEnvelope = () => {
    if (isOpenedRef.current || isClosedRef.current) return;
    isOpenedRef.current = true;
    SoundEngine.playTap?.();

    if (autoOpenTimerRef.current) clearTimeout(autoOpenTimerRef.current);
    setIsOpened(true);

    try {
      sessionStorage.setItem(WELCOME_SESSION_KEY, 'true');
    } catch {
      // Ignore storage access restrictions
    }

    crossFadeTimerRef.current = setTimeout(() => {
      if (isClosedRef.current) return;
      isClosedRef.current = true;
      onRevealStart?.();
      setIsClosing(true);
    }, 1500);

    hideOverlayTimerRef.current = setTimeout(() => {
      setIsVisible(false);
      onComplete?.();
    }, 2150);
  };

  useEffect(() => {
    setIsVisible(true);

    autoOpenTimerRef.current = setTimeout(() => {
      handleOpenEnvelope();
    }, 1200);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isClosedRef.current) {
        handleSkipIntro();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearAllIntroTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isVisible) return null;

  return (
    <div
      id="welcomeEnvelopeOverlay"
      className={`nht-welcome-overlay ${isClosing ? 'is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcomeLetterHeading"
    >
      <button
        id="skipIntroBtn"
        type="button"
        onClick={handleSkipIntro}
        className="no-theme-btn absolute top-3 right-3 sm:top-4 sm:right-4 z-30 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-opacity duration-200 cursor-pointer hover:opacity-75"
        style={{
          background: 'transparent',
          backgroundColor: 'transparent',
          color: 'var(--text-primary)',
          border: 'none',
          boxShadow: 'none',
          outline: 'none',
          backdropFilter: 'none',
          WebkitBackdropFilter: 'none',
        }}
      >
        <span>Bỏ qua</span>
        <FastForward className="w-3 h-3" />
      </button>

      <div
        id="envelopeStage"
        className={`nht-envelope-stage ${isOpened ? 'is-opened' : ''}`}
      >
        <div
          className="nht-envelope-3d-wrapper cursor-pointer"
          onClick={handleOpenEnvelope}
        >
          <div className="nht-envelope-back">
            <div className="nht-envelope-lining" />
          </div>

          <div
            id="welcomeLetterSheet"
            className="nht-welcome-letter-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="h-1.5 w-full rounded-full mb-3.5 opacity-90"
              style={{
                background:
                  'repeating-linear-gradient(-45deg, var(--color-primary, #4f46e5), var(--color-primary, #4f46e5) 10px, transparent 10px, transparent 16px, var(--color-accent, #f59e0b) 16px, var(--color-accent, #f59e0b) 26px, transparent 26px, transparent 32px)',
              }}
            />

            <div className="flex items-center justify-between gap-3 mb-2.5 nht-letter-stagger nht-letter-stagger-1">
              <div>
                <p
                  className="typo-overline font-bold tracking-wide mb-0.5"
                  style={{ color: 'var(--color-accent, var(--color-primary, #d97706))' }}
                >
                  Lời chào trân trọng
                </p>
                <h2
                  id="welcomeLetterHeading"
                  className="text-xl sm:text-2xl font-bold tracking-tight"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {themeLetter.title}
                </h2>
              </div>
            </div>

            <div
              className="space-y-2.5 typo-body-sm"
              style={{ color: 'var(--text-secondary, var(--text-primary))' }}
            >
              <p className="nht-letter-stagger nht-letter-stagger-2">
                {themeLetter.intro}
              </p>
              <p className="nht-letter-stagger nht-letter-stagger-3">
                Lĩnh vực chuyên môn trọng tâm:{' '}
                <strong
                  className="font-bold"
                  style={{ color: 'var(--text-link, var(--color-primary))' }}
                >
                  {themeLetter.focusArea}
                </strong>
                .
              </p>
              <p
                className="italic font-semibold pl-3 py-0.5 nht-letter-stagger nht-letter-stagger-4"
                style={{
                  color: 'var(--text-primary)',
                  borderLeft: '2px solid var(--color-accent, var(--color-primary, #f59e0b))',
                }}
              >
                {themeLetter.quote}
              </p>
            </div>

            <div
              className="mt-4 pt-3 border-t border-dashed flex flex-col sm:flex-row sm:items-end justify-between gap-3 nht-letter-stagger nht-letter-stagger-5"
              style={{ borderColor: 'var(--border-subcard, var(--border-color))' }}
            >
              <div>
                <p className="text-xs" style={{ color: 'var(--text-muted, var(--text-secondary))' }}>
                  Trân trọng,
                </p>
                <p className="font-bold text-sm mt-0.5" style={{ color: 'var(--text-primary)' }}>
                  Nguyễn Hùng Thái
                </p>
              </div>
            </div>
          </div>

          <div className="nht-envelope-front-pocket" aria-hidden="true">
            <svg
              viewBox="0 0 440 275"
              preserveAspectRatio="none"
              className="w-full h-full block"
              data-thin-stroke="true"
            >
              <defs>
                <linearGradient id="nhtEnvLeftFlap" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={isFlatSoftLight ? '#e0e7ff' : '#4338ca'} />
                  <stop offset="100%" stopColor={isFlatSoftLight ? '#c7d2fe' : '#312e81'} />
                </linearGradient>
                <linearGradient id="nhtEnvRightFlap" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor={isFlatSoftLight ? '#eef2ff' : '#4f46e5'} />
                  <stop offset="100%" stopColor={isFlatSoftLight ? '#c7d2fe' : '#312e81'} />
                </linearGradient>
                <linearGradient id="nhtEnvBottomFlap" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor={isFlatSoftLight ? '#f8fafc' : '#4f46e5'} />
                  <stop offset="55%" stopColor={isFlatSoftLight ? '#e0e7ff' : '#3730a3'} />
                  <stop offset="100%" stopColor={isFlatSoftLight ? '#ddd6fe' : '#2e1065'} />
                </linearGradient>
              </defs>
              <polygon points="0,0 226,142 0,275" fill="url(#nhtEnvLeftFlap)" />
              <polygon points="440,0 214,142 440,275" fill="url(#nhtEnvRightFlap)" />
              <path
                d="M 0,275 L 204,138 Q 220,127 236,138 L 440,275 Z"
                fill="url(#nhtEnvBottomFlap)"
              />
              <path
                d="M 0,275 L 204,138 Q 220,127 236,138 L 440,275"
                fill="none"
                stroke={
                  isFlatSoftLight ? 'rgba(99, 102, 241, 0.32)' : 'rgba(253, 224, 71, 0.35)'
                }
                strokeWidth="1.2"
              />
            </svg>
          </div>

          <div className="nht-envelope-gold-trim" aria-hidden="true" />

          <div className="nht-envelope-top-flap" aria-hidden="true">
            <svg
              viewBox="0 0 440 165"
              preserveAspectRatio="none"
              className="w-full h-full block"
              data-thin-stroke="true"
            >
              <defs>
                <linearGradient id="nhtEnvTopFlap" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor={isFlatSoftLight ? '#ffffff' : '#6366f1'} />
                  <stop offset="100%" stopColor={isFlatSoftLight ? '#dbeafe' : '#3730a3'} />
                </linearGradient>
              </defs>
              <path
                d="M 18,0 L 422,0 Q 440,0 434,14 L 234,151 Q 220,161 206,151 L 6,14 Q 0,0 18,0 Z"
                fill="url(#nhtEnvTopFlap)"
              />
              <path
                d="M 8,14 L 206,151 Q 220,161 234,151 L 432,14"
                fill="none"
                stroke={
                  isFlatSoftLight ? 'rgba(99, 102, 241, 0.38)' : 'rgba(253, 224, 71, 0.45)'
                }
                strokeWidth="1.25"
              />
            </svg>
          </div>
        </div>

        <div className="nht-envelope-cta-area mt-4">
          <p
            className="font-semibold text-sm sm:text-base flex items-center justify-center gap-2"
            style={{ color: 'var(--text-primary)' }}
          >
            <MailOpen
              className="w-4 h-4 shrink-0"
              style={{ color: 'var(--color-accent, var(--color-primary, #d97706))' }}
            />
            <span>Bạn có một lá thư mới · Chạm để mở thư</span>
          </p>
          <button
            id="openEnvelopeBtn"
            type="button"
            onClick={handleOpenEnvelope}
            className="no-theme-btn hidden"
            aria-hidden="true"
          >
            <span>Mở thư</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface LetterBentoCardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  id?: string;
  dataLetterCard?: string;
  dataSectionCard?: string;
}

const LetterBentoCard: React.FC<LetterBentoCardProps> = ({
  children,
  className = '',
  style = {},
  id,
  dataLetterCard,
  dataSectionCard = 'true',
}) => (
  <div
    id={id}
    style={style}
    data-section-card={dataSectionCard}
    data-letter-card={dataLetterCard}
    className={cn(
      'bento-card nht-bento-item nht-letter-bento-card rounded-[0.875rem] p-5 sm:p-6 transition-all duration-200',
      className
    )}
  >
    {children}
  </div>
);

export interface LetterViewProps {
  currentTheme?: string;
  onOpenBannerStudio?: (pageId: number) => void;
  onShowNotification: (msg: string) => void;
  onOpenMilestoneModal?: (item: ExperienceMilestone) => void;
}

export const LetterView: React.FC<LetterViewProps> = React.memo(() => {
  const [introState, setIntroState] = useState<'active' | 'revealed'>('active');
  const [selectedMilestoneIndex, setSelectedMilestoneIndex] = useState(3);
  const [isMuted, setIsMuted] = useState(true);
  const [activeVideoSrc, setActiveVideoSrc] = useState(VIDEO_IDLE_PLAYABLE_URL);
  const [isAiReplying, setIsAiReplying] = useState(false);
  const [aiStatusText, setAiStatusText] = useState('Video 1 · Chế độ chờ');
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const letterScrollViewportRef = useRef<HTMLDivElement>(null);
  const videoCardRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isVideoVisibleRef = useRef<boolean>(true);
  const isMutedRef = useRef<boolean>(true);
  isMutedRef.current = isMuted;
  const activeRawUrlRef = useRef<string>(LETTER_SLIDE_1_VIDEO_URL);
  activeRawUrlRef.current = isAiReplying ? LETTER_SLIDE_2_VIDEO_URL : LETTER_SLIDE_1_VIDEO_URL;

  const attachVideoRef = useCallback((el: HTMLVideoElement | null) => {
    videoRef.current = el;
    if (!el) return;
    enforceBgVideoAttributes(el, { muted: isMutedRef.current, autoplay: true, loop: true });
    ensureBgVideoPlaying(el, { muted: isMutedRef.current, autoplay: true, loop: true });
  }, []);

  const triggerAiChatVideoReply = useCallback(() => {
    SoundEngine.playTap();
    const video = videoRef.current;
    setIsAiReplying(true);
    setVideoError(false);
    setActiveVideoSrc(VIDEO_AI_REPLY_PLAYABLE_URL);
    setAiStatusText('Video 2 · AI đang phản hồi chat...');
    setIsMuted(true);
    isMutedRef.current = true;
    if (!video) return;
    resetMp4FallbackState(video);
    video.src = VIDEO_AI_REPLY_PLAYABLE_URL;
    video.muted = true;
    try {
      video.currentTime = 0;
    } catch {
      // Ignore seek error before metadata
    }
    ensureBgVideoPlaying(video, { muted: true, autoplay: true, loop: true });
  }, []);

  const toggleBentoVideoMute = useCallback(() => {
    SoundEngine.playTap();
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && video.paused) {
      video.play().catch(() => {});
    }
  }, []);

  const retryVideoPlayback = useCallback(() => {
    SoundEngine.playTap();
    const video = videoRef.current;
    const rawUrl = activeRawUrlRef.current;
    const playableUrl = normalizePlayableMp4Src(rawUrl);
    setVideoError(false);
    setVideoReady(false);
    setActiveVideoSrc(playableUrl);
    if (video) {
      resetMp4FallbackState(video);
      video.src = playableUrl;
      try {
        video.load();
      } catch {
        // Ignore load errors
      }
      ensureBgVideoPlaying(video, {
        muted: isMutedRef.current,
        autoplay: true,
        loop: true,
      });
    }
  }, []);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (
        event?.data &&
        (event.data.type === 'AI_CHAT_REPLY' || event.data.action === 'ai_reply')
      ) {
        triggerAiChatVideoReply();
      }
    };

    const handleCustomReply = () => {
      triggerAiChatVideoReply();
    };

    window.addEventListener('message', handleMessage);
    window.addEventListener('ai-chat-reply', handleCustomReply);

    return () => {
      window.removeEventListener('message', handleMessage);
      window.removeEventListener('ai-chat-reply', handleCustomReply);
    };
  }, [triggerAiChatVideoReply]);

  useEffect(() => {
    if (videoReady || videoError) return;
    return startVideoStallWatchdog(videoRef.current, () => {
      const video = videoRef.current;
      if (!video || video.readyState >= 2) return;
      const recovered = tryRecoverMp4VideoError(video, activeRawUrlRef.current, {
        muted: isMutedRef.current,
        autoplay: true,
        loop: true,
        onFallbackSrc: (nextSrc) => setActiveVideoSrc(nextSrc),
      });
      if (!recovered) setVideoError(true);
    });
  }, [videoReady, videoError, activeVideoSrc]);

  useEffect(() => {
    return observeVideoVisibility(videoCardRef.current, (visible) => {
      isVideoVisibleRef.current = visible;
      const video = videoRef.current;
      if (!video) return;
      if (!visible) {
        if (!video.paused) video.pause();
        return;
      }
      if (video.paused) {
        ensureBgVideoPlaying(video, {
          muted: isMutedRef.current,
          autoplay: true,
          loop: true,
        });
      }
    });
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const resumeVideo = () => {
      if (document.hidden || !isVideoVisibleRef.current) return;
      const video = videoRef.current;
      if (video && video.paused) {
        ensureBgVideoPlaying(video, {
          muted: isMutedRef.current,
          autoplay: true,
          loop: true,
        });
      }
    };

    if (introState === 'revealed') {
      resumeVideo();
    }

    document.addEventListener('visibilitychange', resumeVideo);
    window.addEventListener('focus', resumeVideo);
    window.addEventListener('pageshow', resumeVideo);
    window.addEventListener('pointerdown', resumeVideo, { passive: true, once: true });
    window.addEventListener('touchstart', resumeVideo, { passive: true, once: true });

    return () => {
      document.removeEventListener('visibilitychange', resumeVideo);
      window.removeEventListener('focus', resumeVideo);
      window.removeEventListener('pageshow', resumeVideo);
      window.removeEventListener('pointerdown', resumeVideo);
      window.removeEventListener('touchstart', resumeVideo);
    };
  }, [introState]);

  useEffect(() => {
    return () => {
      resetVideoElement(videoRef.current);
    };
  }, []);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('app:slide-changed', { detail: { tabIndex: 1, slide: 0 } })
    );

    const handleExternalSlide = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail && (detail.tabIndex === undefined || detail.tabIndex === 1)) {
        letterScrollViewportRef.current?.scrollTo({
          top: 0,
          behavior: 'smooth',
        });
      }
    };
    window.addEventListener('app:set-slide', handleExternalSlide);
    return () => window.removeEventListener('app:set-slide', handleExternalSlide);
  }, []);

  const stepMilestone = (delta: number) => {
    SoundEngine.playTap();
    setSelectedMilestoneIndex(
      (prev) =>
        (prev + delta + LETTER_CAREER_MILESTONES.length) % LETTER_CAREER_MILESTONES.length
    );
  };

  const handleScrollToMilestones = () => {
    SoundEngine.playTap();
    document.getElementById('career-milestones')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const activeMilestone = LETTER_CAREER_MILESTONES[selectedMilestoneIndex];
  const progressPercentage =
    (selectedMilestoneIndex / (LETTER_CAREER_MILESTONES.length - 1)) * 100;

  return (
    <div
      id="letter-page-shell"
      className="relative w-full max-w-full min-w-0 h-full flex-1 flex flex-col items-center justify-start min-h-0 overflow-hidden bg-transparent"
    >
      <style>{`
        #letter-main-scroll-viewport {
          display: block !important;
          width: 100% !important;
          max-width: 100% !important;
          height: 100% !important;
          min-height: 0 !important;
          max-height: 100% !important;
          flex: 1 1 0% !important;
          overflow-y: auto !important;
          overflow-x: hidden !important;
          overscroll-behavior-y: contain !important;
          touch-action: pan-y !important;
          -webkit-overflow-scrolling: touch !important;
          border-radius: var(--radius-card, 14px) !important;
        }

        #letter-main-scroll-viewport #contentGrid {
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
          box-sizing: border-box !important;
        }

        #letter-main-scroll-viewport #contentGrid .nht-letter-bento-card {
          height: 100% !important;
          min-height: 100% !important;
          align-self: stretch !important;
        }

        .nht-letter-exp-grid {
          display: grid !important;
          align-items: stretch !important;
        }

        .nht-letter-exp-grid > .nht-letter-exp-card,
        .nht-letter-exp-grid > div {
          height: 100% !important;
          min-height: 100% !important;
          align-self: stretch !important;
          display: flex !important;
          flex-direction: column !important;
          justify-content: space-between !important;
        }

        .nht-letter-exp-card-inner {
          display: flex !important;
          flex-direction: column !important;
          justify-content: space-between !important;
          flex: 1 1 0% !important;
          height: 100% !important;
          width: 100% !important;
        }

        .nht-letter-sheet {
          display: block;
          width: 100%;
          height: auto !important;
          min-height: max-content;
          flex: 0 0 auto;
          background: transparent;
          border-radius: var(--radius-card, 14px);
          border: none;
          position: relative;
          overflow: hidden;
          color: var(--text-primary, inherit);
        }

        .nht-letter-top-border,
        .nht-letter-bottom-border {
          height: 7px;
          width: 100%;
          background: repeating-linear-gradient(
            -45deg,
            #4f46e5,
            #4f46e5 14px,
            #ffffff 14px,
            #ffffff 22px,
            #f59e0b 22px,
            #f59e0b 36px,
            #ffffff 36px,
            #ffffff 44px
          );
          opacity: 0.9;
        }

        .nht-letter-left-border,
        .nht-letter-right-border {
          position: absolute;
          top: 7px;
          bottom: 7px;
          width: 7px;
          background: repeating-linear-gradient(
            -45deg,
            #4f46e5,
            #4f46e5 14px,
            #ffffff 14px,
            #ffffff 22px,
            #f59e0b 22px,
            #f59e0b 36px,
            #ffffff 36px,
            #ffffff 44px
          );
          opacity: 0.9;
          pointer-events: none;
          z-index: 20;
        }

        .nht-letter-left-border {
          left: 0;
        }

        .nht-letter-right-border {
          right: 0;
        }

        .nht-envelope-flap-line {
          position: absolute;
          top: 7px;
          left: 7px;
          right: 7px;
          width: calc(100% - 14px);
          height: 54px;
          pointer-events: none;
          z-index: 1;
          opacity: 0.55;
        }

        .font-quote {
          font-family: 'Dancing Script', cursive;
        }

        .nht-gradient-text {
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
        }

        .nht-letter-bento-card {
          transition:
            transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1),
            border-color 220ms ease;
        }

        .nht-letter-bento-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 18px 34px -12px rgba(15, 23, 42, 0.28);
        }

        @media (prefers-reduced-motion: reduce) {
          .nht-letter-bento-card:hover {
            transform: none;
          }
        }

        @keyframes nhtMarqueeLTR {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0%); }
        }

        .nht-marquee-ltr {
          display: flex;
          width: max-content;
          animation: nhtMarqueeLTR 24s linear infinite;
        }

        .nht-marquee-ltr:hover {
          animation-play-state: paused;
        }

        @media (prefers-reduced-motion: reduce) {
          .nht-marquee-ltr {
            animation: none;
          }
        }

        /* Welcome Envelope Intro: Giữ nguyên hiệu ứng mở bao thư 3D */
        .nht-welcome-overlay {
          position: absolute;
          inset: 0;
          z-index: 40;
          background: transparent !important;
          background-color: transparent !important;
          background-image: none !important;
          border: none !important;
          outline: none !important;
          box-shadow: none !important;
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
          color: var(--text-primary);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          border-radius: 0 !important;
          transition:
            opacity 0.75s cubic-bezier(0.22, 1, 0.36, 1),
            visibility 0.75s ease;
          overflow: visible;
        }

        .nht-welcome-overlay.is-closing {
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
        }

        .nht-envelope-stage {
          perspective: 1400px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 100%;
          max-width: 500px;
          max-height: 100%;
          opacity: 0;
          transform: scale(0.9) translateY(14px);
          animation: nhtEnvelopeEntrance 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          transition:
            transform 0.8s cubic-bezier(0.22, 1, 0.36, 1),
            opacity 0.7s ease;
        }

        .nht-welcome-overlay.is-closing .nht-envelope-stage {
          opacity: 0;
        }

        @keyframes nhtEnvelopeEntrance {
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        .nht-envelope-3d-wrapper {
          position: relative;
          width: min(420px, 88%, 78vw);
          aspect-ratio: 16 / 10;
          height: auto;
          flex-shrink: 0;
          transform-style: preserve-3d;
          transition: transform 0.85s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.65s ease;
        }

        .nht-envelope-stage.is-opened .nht-envelope-3d-wrapper {
          transform: translateY(14px) scale(0.98);
        }

        .nht-envelope-back {
          position: absolute;
          inset: 0;
          border-radius: 18px;
          background: linear-gradient(145deg, #312e81 0%, #1e1b4b 100%);
          box-shadow:
            0 25px 50px -12px rgba(30, 27, 75, 0.35),
            0 0 0 1px rgba(255, 255, 255, 0.25) inset;
          z-index: 1;
          transform: translateZ(0px);
        }

        .nht-envelope-lining {
          position: absolute;
          inset: 6px;
          border-radius: 14px;
          background: repeating-linear-gradient(
            -45deg,
            rgba(255, 255, 255, 0.04),
            rgba(255, 255, 255, 0.04) 8px,
            rgba(251, 191, 36, 0.06) 8px,
            rgba(251, 191, 36, 0.06) 16px
          );
          z-index: 2;
        }

        .nht-welcome-letter-sheet {
          position: absolute;
          left: 50%;
          top: 50%;
          bottom: auto;
          width: min(410px, 94%);
          max-height: min(56vh, 330px);
          overflow-y: auto;
          transform: translate(-50%, -44%) translateZ(2px) scale(0.84);
          transform-origin: center center;
          opacity: 0;
          background: var(--surface-primary-bg, var(--bg-card, #ffffff));
          color: var(--text-primary);
          border-radius: var(--radius-card, 16px);
          border: var(--card-border-width, 1.5px) solid var(--surface-secondary-border, var(--border-subcard, rgba(148, 163, 184, 0.35)));
          box-shadow: var(--shadow-card-hover, 0 22px 48px -10px rgba(15, 23, 42, 0.3));
          backdrop-filter: blur(var(--glass-card-blur, 18px)) saturate(140%);
          -webkit-backdrop-filter: blur(var(--glass-card-blur, 18px)) saturate(140%);
          padding: 1.15rem 1.35rem;
          z-index: 4;
          pointer-events: none;
          will-change: transform, opacity;
          transition:
            transform 0.88s cubic-bezier(0.22, 1, 0.36, 1) 0.34s,
            opacity 0.55s ease 0.32s,
            box-shadow 0.8s ease;
        }

        .nht-envelope-stage.is-opened .nht-welcome-letter-sheet {
          transform: translate(-50%, -50%) translateZ(28px) scale(1);
          opacity: 1;
          z-index: 26;
          pointer-events: auto;
        }

        .nht-welcome-overlay.is-closing .nht-welcome-letter-sheet {
          opacity: 0;
        }

        .nht-letter-stagger {
          opacity: 0;
          transform: translateY(8px);
          transition: opacity 0.45s ease, transform 0.45s ease;
        }

        .nht-envelope-stage.is-opened .nht-letter-stagger {
          opacity: 1;
          transform: translateY(0);
        }

        .nht-envelope-stage.is-opened .nht-letter-stagger-1 { transition-delay: 0.55s; }
        .nht-envelope-stage.is-opened .nht-letter-stagger-2 { transition-delay: 0.68s; }
        .nht-envelope-stage.is-opened .nht-letter-stagger-3 { transition-delay: 0.8s; }
        .nht-envelope-stage.is-opened .nht-letter-stagger-4 { transition-delay: 0.92s; }
        .nht-envelope-stage.is-opened .nht-letter-stagger-5 { transition-delay: 1.04s; }

        .nht-envelope-front-pocket {
          position: absolute;
          inset: 0;
          border-radius: 18px;
          overflow: hidden;
          z-index: 5;
          transform: translateZ(6px);
          pointer-events: none;
          filter: drop-shadow(0 -3px 6px rgba(15, 23, 42, 0.16));
        }

        .nht-envelope-gold-trim {
          position: absolute;
          inset: 0;
          border-radius: 18px;
          border: 1.5px solid rgba(253, 224, 71, 0.45);
          z-index: 7;
          transform: translateZ(8px);
          pointer-events: none;
        }

        .nht-envelope-top-flap {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 60%;
          transform-origin: top center;
          transform: translateZ(10px) rotateX(0deg);
          z-index: 8;
          pointer-events: none;
          filter: drop-shadow(0 6px 12px rgba(15, 23, 42, 0.28));
          transition:
            transform 0.78s cubic-bezier(0.34, 1.35, 0.64, 1),
            z-index 0s linear 0.28s;
        }

        .nht-envelope-stage.is-opened .nht-envelope-top-flap {
          transform: translateZ(2px) rotateX(176deg);
          z-index: 2;
        }

        .nht-envelope-cta-area {
          margin-top: 1.15rem;
          text-align: center;
          transition: opacity 0.4s ease, transform 0.4s ease;
        }

        .nht-envelope-stage.is-opened .nht-envelope-cta-area {
          opacity: 0;
          transform: translateY(10px);
          pointer-events: none;
        }

        .nht-letter-sheet-reveal {
          transition: opacity 0.55s ease;
        }

        .nht-letter-sheet-reveal.intro-active {
          opacity: 0;
          transform: none;
          filter: none;
        }

        .nht-letter-sheet-reveal.intro-revealed {
          opacity: 1;
          transform: none;
          filter: none;
        }

        @media (prefers-reduced-motion: reduce) {
          .nht-welcome-overlay,
          .nht-envelope-stage,
          .nht-envelope-3d-wrapper,
          .nht-envelope-top-flap,
          .nht-welcome-letter-sheet,
          .nht-letter-stagger,
          .nht-letter-sheet-reveal {
            transition-duration: 0.1s !important;
            animation-duration: 0.1s !important;
          }
        }

        /* ===================================================================== */
        /* LIGHT MODE & MULTI-THEME OVERRIDES (PRESERVES ACCENTS & ICONS)        */
        /* ===================================================================== */
        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-envelope-back {
          background: linear-gradient(145deg, #e0e7ff 0%, #c7d2fe 100%) !important;
          box-shadow:
            0 20px 42px -12px rgba(79, 70, 229, 0.18),
            0 0 0 1px rgba(99, 102, 241, 0.24) inset !important;
        }

        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-envelope-gold-trim {
          border-color: rgba(99, 102, 241, 0.30) !important;
        }

        /* 1. Flat Soft UI Light — Clean editorial white & warm stone surfaces */
        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) {
          background: #FFFFFF !important;
          background-image: none !important;
          border: 1px solid #E2E0D8 !important;
          box-shadow: 0 2px 10px -2px rgba(28, 25, 23, 0.06) !important;
          color: #1C1917 !important;
        }

        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) .nht-letter-heading,
        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) .nht-letter-body strong {
          color: #1C1917 !important;
        }

        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) .nht-letter-body {
          color: #44403C !important;
        }

        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) .nht-letter-muted {
          color: #57534E !important;
        }

        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) .nht-letter-eyebrow {
          background: #EEF2FF !important;
          border-color: #C7D2FE !important;
          color: #3730A3 !important;
        }

        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) .nht-letter-accent-divider {
          border-color: #E7E5DF !important;
        }

        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) .font-quote {
          color: #4338CA !important;
        }

        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) .nht-gradient-text {
          background: none !important;
          -webkit-background-clip: border-box !important;
          background-clip: border-box !important;
          color: #1C1917 !important;
        }

        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) :is(
          .nht-letter-milestone-detail,
          .nht-letter-pillar-box,
          .nht-letter-kpi-box,
          .nht-letter-signoff-box,
          .nht-letter-stepper-btn,
          .nht-letter-brand-pill
        ) {
          background: #F8F7F3 !important;
          border-color: #E2E0D8 !important;
          color: #1C1917 !important;
        }

        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-letter-kpi-value {
          color: #4338CA !important;
        }

        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-letter-cta-btn {
          background: #4338CA !important;
          color: #FFFFFF !important;
          border-color: transparent !important;
        }

        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-letter-cta-btn * {
          color: #FFFFFF !important;
        }

        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-letter-timeline-track-bg {
          background: #E2E0D8 !important;
        }

        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-letter-timeline-step-btn[data-active="true"] {
          background: #EEF2FF !important;
          border: 1px solid #C7D2FE !important;
        }

        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-letter-timeline-step-btn .nht-letter-step-dot {
          border-color: #FFFFFF !important;
        }

        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-letter-step-year {
          color: color-mix(in srgb, var(--step-brand-color, #4338CA) 78%, #0F172A) !important;
        }

        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-letter-exp-accent-icon {
          color: color-mix(in srgb, var(--exp-brand-color, #4338CA) 82%, #0F172A) !important;
        }

        html[data-card-style="flat-soft-ui"]:not(.dark) #letter-page-container .nht-letter-brand-name {
          color: #1C1917 !important;
        }

        /* 2. Non-flat-soft-ui, Non-Bento themes — Sync with CSS Design Tokens */
        html:root[data-card-style]:not([data-card-style="flat-soft-ui"]):not([data-material-id="bento"]) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) {
          background: var(--surface-secondary-bg, var(--bg-card)) !important;
          background-image: none !important;
          border: var(--card-border-width, 1px) solid var(--surface-secondary-border, var(--border-card)) !important;
          box-shadow: var(--surface-secondary-shadow, var(--shadow-card)) !important;
          color: var(--text-primary) !important;
        }

        html:root[data-card-style]:not([data-card-style="flat-soft-ui"]):not([data-material-id="bento"]) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) .nht-letter-heading,
        html:root[data-card-style]:not([data-card-style="flat-soft-ui"]):not([data-material-id="bento"]) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) .nht-letter-body strong {
          color: var(--text-heading, var(--text-primary)) !important;
        }

        html:root[data-card-style]:not([data-card-style="flat-soft-ui"]):not([data-material-id="bento"]) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) .nht-letter-body {
          color: var(--text-secondary, var(--text-primary)) !important;
        }

        html:root[data-card-style]:not([data-card-style="flat-soft-ui"]):not([data-material-id="bento"]) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) .nht-letter-muted {
          color: var(--text-muted, var(--text-secondary)) !important;
        }

        html:root[data-card-style]:not([data-card-style="flat-soft-ui"]):not([data-material-id="bento"]) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) .nht-letter-accent-divider {
          border-color: var(--border-subcard, rgba(148, 163, 184, 0.24)) !important;
        }

        html:root[data-card-style]:not([data-card-style="flat-soft-ui"]):not([data-material-id="bento"]) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) .nht-letter-eyebrow {
          background: var(--surface-tertiary-bg, var(--bg-subcard)) !important;
          border-color: var(--surface-tertiary-border, var(--border-subcard)) !important;
          color: var(--text-link, var(--color-primary)) !important;
        }

        html:root[data-card-style]:not([data-card-style="flat-soft-ui"]):not([data-material-id="bento"]) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) .font-quote,
        html:root[data-card-style]:not([data-card-style="flat-soft-ui"]):not([data-material-id="bento"]) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) .nht-letter-kpi-value {
          color: var(--text-link, var(--color-primary)) !important;
        }

        html:root[data-card-style]:not([data-card-style="flat-soft-ui"]):not([data-material-id="bento"]) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) .nht-gradient-text {
          background: none !important;
          -webkit-background-clip: border-box !important;
          background-clip: border-box !important;
          color: var(--text-heading, var(--text-link, var(--color-primary))) !important;
        }

        html:root[data-card-style]:not([data-card-style="flat-soft-ui"]):not([data-material-id="bento"]) #letter-page-container .nht-letter-bento-card:not(#bento-letter-video) :is(
          .nht-letter-milestone-detail,
          .nht-letter-pillar-box,
          .nht-letter-kpi-box,
          .nht-letter-brand-pill,
          .nht-letter-signoff-box,
          .nht-letter-stepper-btn
        ) {
          background: var(--surface-tertiary-bg, var(--bg-subcard)) !important;
          border-color: var(--surface-tertiary-border, var(--border-subcard)) !important;
          color: var(--text-primary) !important;
        }

        html:root[data-card-style]:not([data-card-style="flat-soft-ui"]):not([data-material-id="bento"]):not(.dark) #letter-page-container .nht-letter-timeline-track-bg {
          background: rgba(15, 23, 42, 0.14) !important;
        }

        html:root[data-card-style]:not([data-card-style="flat-soft-ui"]):not([data-material-id="bento"]):not(.dark) #letter-page-container .nht-letter-step-year {
          color: color-mix(in srgb, var(--step-brand-color, #4338CA) 78%, #0F172A) !important;
        }

        html:root[data-card-style]:not([data-card-style="flat-soft-ui"]):not([data-material-id="bento"]):not(.dark) #letter-page-container .nht-letter-exp-accent-icon {
          color: color-mix(in srgb, var(--exp-brand-color, #4338CA) 82%, #0F172A) !important;
        }

        html:root[data-card-style]:not([data-card-style="flat-soft-ui"]):not([data-material-id="bento"]):not(.dark) #letter-page-container .nht-letter-brand-name {
          color: var(--text-primary, #0F172A) !important;
        }

        html:root[data-card-style]:not([data-card-style="flat-soft-ui"]):not([data-material-id="bento"]) #letter-page-container .nht-letter-cta-btn {
          background: var(--color-primary, #4f46e5) !important;
          color: #ffffff !important;
          border-color: transparent !important;
        }

        html:root[data-card-style]:not([data-card-style="flat-soft-ui"]):not([data-material-id="bento"]) #letter-page-container .nht-letter-cta-btn * {
          color: #ffffff !important;
        }

        /* Brand top accent line on Experience cards in non-Bento themes */
        html:root[data-card-style]:not([data-material-id="bento"]) #letter-page-container .nht-letter-exp-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: var(--exp-brand-color, var(--color-primary, #4f46e5));
          opacity: 0.9;
          pointer-events: none;
        }
      `}</style>

      <div
        id="letter-page-container"
        data-element-name="Trang Thư Ngỏ"
        data-element-type="container"
        data-element-page="letter"
        data-element-parent="global-content-viewport"
        data-no-wheel-horizontal="true"
        data-letter-intro-active={introState === 'active' ? 'true' : 'false'}
        className="main-card relative w-full max-w-full min-w-0 h-full mx-0 flex-1 flex flex-col items-center justify-start p-0 font-play text-left text-[var(--text-primary)] rounded-none overflow-visible z-10 select-none box-border bg-transparent"
      >
        <div
          id="letter-cards-track"
          data-element-name="Khung Thư Ngỏ Chính"
          data-element-type="container"
          data-element-page="letter"
          data-element-parent="letter-page-container"
          className="page-cards-track relative w-full max-w-full min-w-0 h-full flex-1 min-h-0 flex flex-col items-stretch overflow-visible m-0 p-0 box-border"
        >
          <div
            id="letter-main-card"
            data-element-name="Thẻ chính Thư ngỏ"
            data-element-type="card"
            data-main-card="true"
            data-shell-surface="main"
            data-floating-surface="main"
            data-card-level="1"
            data-card-type="hero"
            data-card-surface="glass"
            data-card-elevation="floating"
            data-card-interaction="static"
            data-element-page="letter"
            data-element-parent="letter-cards-track"
            data-letter-intro-active={introState === 'active' ? 'true' : 'false'}
            style={{
              padding: 'var(--main-card-padding, 15px)',
              borderRadius:
                'var(--radius-global, var(--radius-primary-surface, var(--radius-main, 14px)))',
            }}
            className="group/letter page-main-card floating-glass-surface floating-surface--main relative z-10 w-full max-w-full min-w-0 h-full flex-1 min-h-0 flex flex-col justify-start p-[14px] sm:p-[15px] overflow-hidden font-play text-left box-border opacity-100 transition-colors duration-200"
          >
            {/* Hiệu ứng mở phong bì thư 3D trong khung Thư ngỏ */}
            <WelcomeEnvelopeIntro
              onRevealStart={() => setIntroState('revealed')}
              onComplete={() => setIntroState('revealed')}
            />

            <div
              ref={letterScrollViewportRef}
              id="letter-main-scroll-viewport"
              data-element-name="Card nội dung thư ngỏ"
              data-element-type="container"
              data-element-page="letter"
              data-element-parent="letter-main-card"
              data-no-wheel-horizontal="true"
              className={`main-card-scroll-viewport block w-full max-w-full min-w-0 h-full flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y glass-scrollbar box-border rounded-[var(--radius-card,14px)] transition-opacity duration-500 ${
                introState === 'active'
                  ? 'opacity-0 invisible pointer-events-none'
                  : 'opacity-100 visible'
              }`}
            >
              <div
                id="pageContainer"
                className={`nht-letter-sheet nht-letter-sheet-reveal w-full mx-auto shrink-0 ${
                  introState === 'active' ? 'intro-active' : 'intro-revealed'
                }`}
              >
                {/* Viền kẻ kiểu lá thư cổ điển được giữ lại nguyên vẹn */}
                <div className="nht-letter-top-border" aria-hidden="true" />
                <div className="nht-letter-left-border" aria-hidden="true" />
                <div className="nht-letter-right-border" aria-hidden="true" />

                <svg
                  className="nht-envelope-flap-line"
                  viewBox="0 0 1200 60"
                  preserveAspectRatio="none"
                  data-thin-stroke="true"
                  aria-hidden="true"
                >
                  <path
                    d="M0,0 L600,56 L1200,0"
                    fill="none"
                    stroke="currentColor"
                    className="text-[var(--border-subcard)]"
                    strokeWidth="1.2"
                    strokeDasharray="6 4"
                  />
                </svg>

                {/* Bố cục Bento Grid thích ứng theo không gian (12 cột Tablet/Desktop · 1 cột Mobile) */}
                <div className="px-3.5 sm:px-6 lg:px-7 py-5 sm:py-6 relative z-10">
                  <div
                    id="contentGrid"
                    className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 items-stretch"
                  >
                    {/* CARD 1 (2/3 HÀNG ĐẦU): THÔNG ĐIỆP HỢP TÁC & LỜI CHÀO MỞ ĐẦU */}
                    <LetterBentoCard
                      id="letter-profile-capability-card"
                      dataLetterCard="hero"
                      className="md:col-span-7 lg:col-span-8 bg-gradient-to-br from-purple-600 to-indigo-800 text-white border border-white/15 flex flex-col justify-between relative overflow-hidden"
                    >
                      <div className="relative z-10">
                        <div className="nht-letter-eyebrow inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-purple-100 text-xs font-bold mb-4">
                          <Mail className="w-3.5 h-3.5 shrink-0" />
                          <span>Thư Ngỏ Hợp Tác · 22+ Năm Kinh Nghiệm CX</span>
                        </div>
                        <h1 className="nht-letter-heading text-2xl sm:text-3xl lg:text-4xl font-bold mb-3.5 leading-tight text-white">
                          Kính chào Quý Công ty!
                        </h1>
                        <p className="nht-letter-body text-sm sm:text-base lg:text-lg text-purple-100 leading-relaxed max-w-2xl">
                          Tôi là{' '}
                          <strong className="text-white font-bold">Nguyễn Hùng Thái</strong>,
                          Trưởng phòng Chăm sóc Khách hàng với hơn{' '}
                          <strong className="text-amber-300 font-bold">22 năm kinh nghiệm</strong>{' '}
                          trong lĩnh vực xây dựng, vận hành và phát triển hệ thống dịch vụ khách
                          hàng đa ngành.
                        </p>
                      </div>

                      <div className="nht-letter-accent-divider relative z-10 mt-5 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
                        <p className="font-quote text-xl sm:text-2xl text-amber-200 font-bold leading-snug">
                          &ldquo;Thành công không chỉ đến từ năng lực, mà từ sự chân thành và tinh
                          thần phụng sự.&rdquo;
                        </p>
                        <button
                          type="button"
                          onClick={handleScrollToMilestones}
                          className="nht-letter-cta-btn inline-flex items-center text-white bg-purple-700 hover:bg-purple-600 transition-colors duration-200 text-sm font-semibold py-2 px-4 rounded-xl w-max shrink-0 cursor-pointer border border-white/20"
                        >
                          <span className="nht-letter-cta-label">Hành trình 22 năm</span>
                          <ArrowRight className="ml-2 w-4 h-4 shrink-0" />
                        </button>
                      </div>
                    </LetterBentoCard>

                    {/* CARD 2 (1/3 HÀNG ĐẦU): THẺ VIDEO AI PHẢN HỒI CHAT */}
                    <div
                      id="bento-letter-video"
                      ref={videoCardRef}
                      data-section-card="true"
                      data-media-card="video"
                      data-card-level="2"
                      data-card-type="media"
                      style={{ padding: '5px' }}
                      className="bento-card nht-letter-bento-card md:col-span-5 lg:col-span-4 rounded-[0.875rem] bg-gray-800/95 border border-white/15 relative overflow-hidden flex flex-col justify-between min-h-[260px] md:min-h-[280px] transition-all duration-200"
                    >
                      <div className="relative w-full h-full min-h-[250px] rounded-[10px] overflow-hidden bg-gray-950 flex-1">
                        <video
                          id="letter-bento-video-player"
                          ref={attachVideoRef}
                          src={activeVideoSrc}
                          autoPlay
                          loop
                          muted={isMuted}
                          playsInline
                          preload="auto"
                          controls={false}
                          disablePictureInPicture
                          controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
                          aria-hidden="true"
                          tabIndex={-1}
                          onLoadedData={(e) => {
                            setVideoReady(true);
                            setVideoError(false);
                            ensureBgVideoPlaying(e.currentTarget, {
                              muted: isMutedRef.current,
                              autoplay: true,
                              loop: true,
                            });
                          }}
                          onCanPlay={() => {
                            setVideoReady(true);
                            setVideoError(false);
                          }}
                          onPlaying={(e) => {
                            setVideoReady(true);
                            setVideoError(false);
                            enforceBgVideoAttributes(e.currentTarget, {
                              muted: isMutedRef.current,
                              autoplay: true,
                              loop: true,
                            });
                          }}
                          onPause={(e) => {
                            if (!isVideoVisibleRef.current) return;
                            if (typeof document !== 'undefined' && document.hidden) return;
                            if (e.currentTarget.seeking) return;
                            ensureBgVideoPlaying(e.currentTarget, {
                              muted: isMutedRef.current,
                              autoplay: true,
                              loop: true,
                            });
                          }}
                          onEnded={(e) => {
                            restartBgVideoLoop(e.currentTarget, {
                              muted: isMutedRef.current,
                              autoplay: true,
                              loop: true,
                            });
                          }}
                          onError={(e) => {
                            const recovered = tryRecoverMp4VideoError(
                              e.currentTarget,
                              activeRawUrlRef.current,
                              {
                                muted: isMutedRef.current,
                                autoplay: true,
                                loop: true,
                                onFallbackSrc: (nextSrc) => setActiveVideoSrc(nextSrc),
                              }
                            );
                            if (!recovered) setVideoError(true);
                          }}
                          className="w-full h-full object-cover object-[50%_22%] block"
                        />

                        {videoError && (
                          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-gray-950/90 text-center p-4 gap-2.5">
                            <p className="text-xs text-gray-200">
                              Luồng video tạm gián đoạn. Bấm để thử phát lại.
                            </p>
                            <button
                              type="button"
                              onClick={retryVideoPlayback}
                              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
                            >
                              Thử phát lại
                            </button>
                          </div>
                        )}

                        {/* Trạng thái AI phản hồi chat */}
                        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 typo-badge font-bold text-emerald-300">
                            <span
                              className={cn(
                                'w-2 h-2 rounded-full shrink-0',
                                isAiReplying ? 'bg-amber-400' : 'bg-emerald-400'
                              )}
                            />
                            <span className="truncate">{aiStatusText}</span>
                          </span>
                        </div>

                        {/* Thanh điều khiển nhanh */}
                        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={triggerAiChatVideoReply}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-600/90 hover:bg-indigo-500 text-white text-xs font-semibold backdrop-blur-md border border-white/20 transition-colors cursor-pointer"
                            title="Kích hoạt phát video khi AI phản hồi chat"
                          >
                            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>AI Phản hồi</span>
                          </button>
                          <button
                            type="button"
                            onClick={toggleBentoVideoMute}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/70 hover:bg-black/85 text-white text-xs font-semibold backdrop-blur-md border border-white/20 transition-colors cursor-pointer"
                          >
                            {isMuted ? (
                              <>
                                <VolumeX className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                                <span>Tắt tiếng</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                <span>Đang bật tiếng</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* DÒNG THỜI GIAN SỰ NGHIỆP (GIAO DIỆN TIMELINE THANH TIẾN TRÌNH TƯƠNG TÁC) */}
                    <LetterBentoCard
                      id="career-milestones"
                      dataLetterCard="career"
                      className="md:col-span-12 bg-gray-800/95 border border-white/10 text-white overflow-hidden relative flex flex-col justify-between"
                    >
                      <div className="relative z-10 flex flex-col justify-between h-full">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                            <div className="flex items-center gap-3">
                              <span className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-400/35 flex items-center justify-center text-blue-400 shrink-0">
                                <TrendingUp className="w-4 h-4" />
                              </span>
                              <div>
                                <h2 className="nht-letter-heading text-xl sm:text-2xl font-bold text-white leading-tight">
                                  Dòng Thời Gian Sự Nghiệp (2002 – 2023+)
                                </h2>
                                <p className="nht-letter-muted text-xs text-gray-300 mt-0.5">
                                  Hành trình 22+ năm phát triển hệ thống dịch vụ khách hàng đa
                                  ngành
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="nht-letter-eyebrow text-xs font-bold text-blue-300 px-3 py-1.5 rounded-full bg-blue-500/15 border border-blue-400/30 tabular-nums">
                                Giai đoạn {selectedMilestoneIndex + 1} /{' '}
                                {LETTER_CAREER_MILESTONES.length}
                              </span>
                              <button
                                type="button"
                                onClick={() => stepMilestone(-1)}
                                aria-label="Cột mốc trước"
                                className="nht-letter-stepper-btn p-2 rounded-lg bg-gray-900/80 hover:bg-white/15 border border-white/15 text-gray-200 transition-colors cursor-pointer"
                              >
                                <ChevronLeft className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => stepMilestone(1)}
                                aria-label="Cột mốc tiếp theo"
                                className="nht-letter-stepper-btn p-2 rounded-lg bg-gray-900/80 hover:bg-white/15 border border-white/15 text-gray-200 transition-colors cursor-pointer"
                              >
                                <ChevronRight className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Thanh tiến trình trục ngang có vạch nối sáng đi qua chính giữa tâm cột mốc */}
                          <div className="relative pt-2 pb-4 mb-2">
                            <div className="hidden md:block absolute left-[7.14%] right-[7.14%] top-[62px] h-1 -translate-y-1/2 pointer-events-none">
                              <div className="nht-letter-timeline-track-bg w-full h-full rounded-full bg-gray-700/80" />
                              <div
                                className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-emerald-400 transition-all duration-300"
                                style={{ width: `${progressPercentage}%` }}
                              />
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2 sm:gap-2.5 relative z-10">
                              {LETTER_CAREER_MILESTONES.map((item, idx) => {
                                const isActive = idx === selectedMilestoneIndex;
                                const isPassed = idx <= selectedMilestoneIndex;
                                return (
                                  <button
                                    key={item.year}
                                    type="button"
                                    data-active={isActive ? 'true' : 'false'}
                                    style={{
                                      ['--step-brand-color' as string]: `#${item.fallbackColor}`,
                                    }}
                                    onClick={() => {
                                      SoundEngine.playTap();
                                      setSelectedMilestoneIndex(idx);
                                    }}
                                    className={cn(
                                      'nht-letter-timeline-step-btn group flex flex-col items-center text-center p-2.5 rounded-xl transition-all cursor-pointer border',
                                      isActive
                                        ? 'bg-white/10 border-white/30 shadow-sm'
                                        : 'border-transparent hover:bg-white/5 opacity-85 hover:opacity-100'
                                    )}
                                  >
                                    <div className="relative mb-2">
                                      <img
                                        src={item.logo}
                                        alt={item.company}
                                        referrerPolicy="no-referrer"
                                        onError={(e) => {
                                          e.currentTarget.src = createLetterMonogramFallback(
                                            item.year.slice(-2),
                                            item.fallbackColor
                                          );
                                        }}
                                        className={cn(
                                          'w-9 h-9 rounded-full object-cover border-2 bg-white transition-transform',
                                          isActive
                                            ? 'border-amber-300 scale-110 shadow-md'
                                            : 'border-white/25'
                                        )}
                                      />
                                    </div>
                                    <span
                                      className={cn(
                                        'nht-letter-step-dot w-3 h-3 rounded-full border-2 border-gray-900 mb-1.5 transition-all',
                                        isActive
                                          ? 'bg-amber-400 ring-4 ring-amber-400/35 scale-125'
                                          : isPassed
                                            ? item.dotColor
                                            : 'bg-gray-500'
                                      )}
                                    />
                                    <span
                                      className={cn(
                                        'nht-letter-step-year text-xs font-bold leading-none mb-1 tabular-nums',
                                        isActive ? 'text-amber-300' : item.textColor
                                      )}
                                    >
                                      {item.year}
                                    </span>
                                    <span className="nht-letter-heading typo-badge font-semibold text-white line-clamp-1">
                                      {item.company}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        {/* Active Milestone Detail Box */}
                        <div
                          className={cn(
                            'nht-letter-milestone-detail p-4 rounded-xl border text-xs sm:text-sm leading-relaxed text-gray-100 transition-all',
                            activeMilestone.boxBg
                          )}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
                            <img
                              src={activeMilestone.logo}
                              alt={activeMilestone.company}
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                e.currentTarget.src = createLetterMonogramFallback(
                                  activeMilestone.year.slice(-2),
                                  activeMilestone.fallbackColor
                                );
                              }}
                              className="w-12 h-12 rounded-xl object-cover border border-white/25 bg-white shrink-0 shadow-sm"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className="px-2.5 py-0.5 rounded-md font-bold text-xs text-white tabular-nums"
                                    style={{ backgroundColor: `#${activeMilestone.fallbackColor}` }}
                                  >
                                    {activeMilestone.year}
                                  </span>
                                  <span className="nht-letter-heading font-bold text-white text-sm sm:text-base">
                                    {activeMilestone.company}
                                  </span>
                                  <span className="nht-letter-muted text-xs font-medium text-gray-300">
                                    · {activeMilestone.role}
                                  </span>
                                </div>
                              </div>
                              <p className="nht-letter-body text-gray-200 text-xs sm:text-sm leading-relaxed">
                                {activeMilestone.summary}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </LetterBentoCard>

                    {/* KHỐI CÁC THẺ NĂM BỐ CỤC 2 CỘT ĐỀU NHAU (8 THẺ) */}
                    <div className="nht-letter-exp-grid md:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-stretch">
                      {LETTER_EXPERIENCE_CARDS.map((card) => (
                        <LetterBentoCard
                          key={card.id}
                          dataLetterCard="experience"
                          style={{
                            ['--exp-brand-color' as string]: `#${card.fallbackColor}`,
                          }}
                          className={cn(
                            'nht-letter-exp-card bg-gradient-to-br text-white border border-white/15 flex flex-col justify-between relative overflow-hidden h-full min-h-full self-stretch',
                            card.gradient
                          )}
                        >
                          <div className="nht-letter-exp-card-inner relative z-10 flex flex-col justify-between h-full flex-1 w-full">
                            <div className="flex-1 flex flex-col">
                              <div className="nht-letter-accent-divider flex items-start justify-between gap-3 pb-3 mb-3 border-b border-white/15">
                                <h2 className="nht-letter-heading text-lg sm:text-xl font-bold text-white leading-snug">
                                  {card.title}
                                </h2>
                                <img
                                  src={card.logo}
                                  alt={card.alt}
                                  referrerPolicy="no-referrer"
                                  onError={(e) => {
                                    e.currentTarget.src = createLetterMonogramFallback(
                                      card.fallbackText,
                                      card.fallbackColor
                                    );
                                  }}
                                  className="w-10 h-10 rounded-full object-cover border border-white/25 bg-white shrink-0"
                                />
                              </div>
                              <p
                                className={cn(
                                  'nht-letter-body text-sm leading-relaxed mb-4 flex-1',
                                  card.bodyTextColor
                                )}
                              >
                                {card.descriptionSegments.map((seg, segIdx) =>
                                  seg.highlight === 'amber' ? (
                                    <strong key={segIdx} className="text-amber-200 font-bold">
                                      {seg.text}
                                    </strong>
                                  ) : seg.highlight === 'white' ? (
                                    <strong key={segIdx} className="text-white font-bold">
                                      {seg.text}
                                    </strong>
                                  ) : (
                                    <React.Fragment key={segIdx}>{seg.text}</React.Fragment>
                                  )
                                )}
                              </p>
                            </div>

                            <div
                              className={cn(
                                'nht-letter-accent-divider nht-letter-body pt-3 border-t border-white/15 space-y-2 text-xs mt-auto shrink-0',
                                card.bodyTextColor
                              )}
                            >
                              <div className="flex items-start gap-2">
                                <Award
                                  className={cn(
                                    'nht-letter-exp-accent-icon w-4 h-4 shrink-0 mt-0.5',
                                    card.iconColor
                                  )}
                                />
                                <span>
                                  <strong className="text-white">Chức vụ:</strong> {card.role}
                                </span>
                              </div>
                              <div className="flex items-start gap-2">
                                <Users
                                  className={cn(
                                    'nht-letter-exp-accent-icon w-4 h-4 shrink-0 mt-0.5',
                                    card.iconColor
                                  )}
                                />
                                <span>
                                  <strong className="text-white">Quản lý:</strong> {card.management}
                                </span>
                              </div>
                              <div className="flex items-start gap-2">
                                <Briefcase
                                  className={cn(
                                    'nht-letter-exp-accent-icon w-4 h-4 shrink-0 mt-0.5',
                                    card.iconColor
                                  )}
                                />
                                <span>
                                  <strong className="text-white">Công việc:</strong> {card.work}
                                </span>
                              </div>
                            </div>
                          </div>
                        </LetterBentoCard>
                      ))}
                    </div>

                    {/* HÀNG TIẾP THEO (2 CỘT ĐỀU CHIỀU CAO): NGUYÊN TẮC CỐT LÕI & TRIẾT LÝ QUẢN TRỊ */}
                    <div className="md:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-stretch">
                      {/* CARD: BA NGUYÊN TẮC CỐT LÕI */}
                      <LetterBentoCard
                        dataLetterCard="pillars"
                        className="bg-gradient-to-br from-amber-400 to-orange-600 text-gray-900 border border-amber-300/35 flex flex-col justify-between h-full"
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-2.5">
                            <Compass className="w-5 h-5 text-amber-700 shrink-0" />
                            <span className="nht-letter-muted text-xs font-bold tracking-wide text-gray-900/85">
                              Nền tảng vận hành
                            </span>
                          </div>
                          <h2 className="nht-letter-heading text-xl sm:text-2xl font-bold mb-4 text-gray-950">
                            Ba Nguyên Tắc Cốt Lõi
                          </h2>
                          <div className="space-y-3 text-sm">
                            {LETTER_CORE_PILLARS.map((pillar) => (
                              <div
                                key={pillar.id}
                                data-letter-pillar={pillar.id}
                                className="nht-letter-pillar-box p-3.5 rounded-xl bg-black/10 border border-black/10"
                              >
                                <p className="nht-letter-heading font-bold text-gray-950 mb-0.5">
                                  {pillar.title}
                                </p>
                                <p className="nht-letter-body text-gray-900/90 text-xs leading-relaxed">
                                  {pillar.desc}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </LetterBentoCard>

                      {/* CARD: TRIẾT LÝ QUẢN TRỊ */}
                      <LetterBentoCard
                        dataLetterCard="philosophy"
                        className="bg-gradient-to-br from-teal-500 to-emerald-800 text-white border border-white/15 flex flex-col justify-between h-full"
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-2.5">
                            <Layers className="w-5 h-5 text-emerald-300 shrink-0" />
                            <span className="nht-letter-muted text-xs font-bold tracking-wide text-emerald-200">
                              Tư duy quản trị
                            </span>
                          </div>
                          <h2 className="nht-letter-heading text-xl sm:text-2xl font-bold mb-4 text-white">
                            Triết Lý Quản Trị &amp; Lãnh Đạo
                          </h2>
                          <p className="nht-letter-body text-emerald-50 text-sm leading-relaxed mb-5">
                            Quản trị dịch vụ khách hàng bền vững không chỉ nằm ở việc giải quyết sự
                            cố, mà là chủ động kiến tạo trải nghiệm nhất quán thông qua{' '}
                            <strong className="text-white">dữ liệu vận hành minh bạch</strong>,{' '}
                            <strong className="text-white">quy trình tinh gọn</strong> và{' '}
                            <strong className="text-white">đội ngũ tận tâm</strong>.
                          </p>
                        </div>
                        <div className="nht-letter-accent-divider grid grid-cols-3 gap-2.5 pt-3.5 border-t border-white/15 text-center">
                          {LETTER_LEADERSHIP_STATS.map((stat) => (
                            <div
                              key={stat.label}
                              className="nht-letter-kpi-box p-3 rounded-xl bg-black/20 border border-white/10"
                            >
                              <p className="nht-letter-kpi-value text-xl sm:text-2xl font-extrabold text-amber-300 tabular-nums leading-tight">
                                {stat.value}
                              </p>
                              <p className="nht-letter-muted typo-badge text-emerald-100 mt-1">
                                {stat.label}
                              </p>
                            </div>
                          ))}
                        </div>
                      </LetterBentoCard>
                    </div>

                    {/* THẺ ĐỘC LẬP 1: THƯƠNG HIỆU ĐỒNG HÀNH */}
                    <LetterBentoCard
                      dataLetterCard="brands"
                      className="md:col-span-12 bg-gray-800/95 border border-white/10 text-white overflow-hidden relative"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                        <div className="flex items-center gap-2.5">
                          <Briefcase className="w-5 h-5 text-indigo-400 shrink-0" />
                          <h2 className="nht-letter-heading text-xl sm:text-2xl font-bold text-white">
                            Thương Hiệu Đồng Hành
                          </h2>
                        </div>
                        <span className="nht-letter-eyebrow text-xs font-bold px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                          8 Tập đoàn &amp; Doanh nghiệp tiêu biểu
                        </span>
                      </div>

                      <div
                        className="relative w-full overflow-hidden py-1"
                        style={{
                          maskImage:
                            'linear-gradient(to right, transparent, black 4%, black 96%, transparent)',
                          WebkitMaskImage:
                            'linear-gradient(to right, transparent, black 4%, black 96%, transparent)',
                        }}
                      >
                        <div className="nht-marquee-ltr gap-4">
                          {[0, 1].map((loopIndex) => (
                            <div
                              key={loopIndex}
                              className="flex items-center gap-4 shrink-0"
                              aria-hidden={loopIndex === 1 ? 'true' : undefined}
                            >
                              {LETTER_PARTNER_BRANDS.map((brand) => (
                                <div
                                  key={`${loopIndex}-${brand.name}`}
                                  className={cn(
                                    'nht-letter-brand-pill flex flex-row items-center gap-3 px-4 py-2.5 rounded-xl bg-gray-900/75 border transition-colors shrink-0',
                                    brand.borderClass
                                  )}
                                >
                                  <img
                                    src={brand.logo}
                                    alt={brand.name}
                                    referrerPolicy="no-referrer"
                                    onError={(e) => {
                                      e.currentTarget.src = createLetterMonogramFallback(
                                        brand.fallbackText,
                                        brand.fallbackColor
                                      );
                                    }}
                                    className={cn(
                                      'w-9 h-9 rounded-full object-cover bg-white border shrink-0 shadow-sm',
                                      brand.imgBorderClass
                                    )}
                                  />
                                  <span
                                    className={cn(
                                      'nht-letter-brand-name text-sm font-bold whitespace-nowrap',
                                      brand.textClass
                                    )}
                                  >
                                    {brand.name}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    </LetterBentoCard>

                    {/* THẺ ĐỘC LẬP 2: CAM KẾT ĐỒNG HÀNH & PHÁT TRIỂN BỀN VỮNG KÈM CHỮ KÝ */}
                    <LetterBentoCard
                      dataLetterCard="partnership"
                      className="md:col-span-12 bg-gradient-to-br from-blue-600 to-indigo-900 text-white border border-white/15 overflow-hidden relative"
                    >
                      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6">
                        <div className="max-w-2xl">
                          <div className="nht-letter-eyebrow inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-yellow-200 text-xs font-bold mb-3">
                            <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <span>Cam kết đồng hành bền vững</span>
                          </div>
                          <h2 className="nht-letter-heading text-2xl sm:text-3xl font-bold mb-2.5 nht-gradient-text bg-gradient-to-r from-yellow-300 to-pink-200">
                            Đồng Hành &amp; Phát Triển Bền Vững
                          </h2>
                          <p className="nht-letter-body text-blue-100 text-sm sm:text-base leading-relaxed">
                            Tôi mong muốn được đồng hành cùng Quý Công ty trong việc xây dựng một hệ
                            thống chăm sóc khách hàng hiện đại, lấy khách hàng làm trung tâm, tối
                            ưu hiệu quả vận hành và tạo ra giá trị phát triển bền vững. Xin trân
                            trọng cảm ơn Quý Công ty đã dành thời gian lắng nghe!
                          </p>
                        </div>
                        <div className="nht-letter-signoff-box shrink-0 bg-black/25 border border-white/15 rounded-2xl px-6 py-4 text-left md:text-right">
                          <p className="nht-letter-muted text-xs text-blue-200 tracking-wide mb-1">
                            Trân trọng,
                          </p>
                          <p className="font-quote text-3xl sm:text-4xl text-yellow-300 font-bold leading-none mb-1.5">
                            Nguyễn Hùng Thái
                          </p>
                          <p className="nht-letter-body text-xs text-white/85 font-semibold">
                            Trưởng phòng Chăm sóc Khách hàng
                          </p>
                        </div>
                      </div>
                    </LetterBentoCard>
                  </div>
                </div>

                {/* Viền kẻ đáy kiểu lá thư */}
                <div className="nht-letter-bottom-border" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default LetterView;
