import React, { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import {
  enforceBgVideoAttributes,
  ensureBgVideoPlaying,
  normalizePlayableMp4Src,
  restartBgVideoLoop,
  tryRecoverMp4VideoError,
} from '@/utils/videoPlayback';

export interface VideoBannerProps {
  videoId: string;
  title: string;
  className?: string;
  aspectRatio?: string;
  autoplay?: boolean;
  loop?: boolean;
  muted?: boolean;
  objectPosition?: string;
  /** Giữ lại prop tùy chọn để tương thích ngược */
  lazyRootMargin?: string;
  /**
   * Khi true (mặc định cho Banner Card), video đóng vai trò lớp nền toàn khung card
   * (pointer-events-none, không controls, tự co giãn object-cover) nằm phía dưới nội dung banner.
   */
  backgroundMode?: boolean;
}

/**
 * Component VideoBanner dùng chung cho toàn bộ Banner Card:
 * - Phát ảnh GIF/WebP hoặc video nền MP4 trực tiếp bằng thẻ HTML5 <video> (tự động dự phòng qua /api/media/mp4),
 *   đảm bảo Autoplay, Loop vô tận, Mute mặc định, Không hiển thị nút control và tự co giãn phủ kín khung card.
 */
export const VideoBanner: React.FC<VideoBannerProps> = React.memo(
  ({
    videoId,
    title,
    className,
    aspectRatio,
    autoplay = true,
    loop = true,
    muted = true,
    objectPosition = '50% 50%',
    backgroundMode = true,
  }) => {
    const trimmedInput = (videoId || '').trim();
    const isGifImage = /\.gif(\?|#|$)/i.test(trimmedInput) || trimmedInput.startsWith('data:image/gif');
    const isAnimatedOrStaticImage =
      !isGifImage &&
      (/\.(webp|png|jpe?g|avif)(\?|#|$)/i.test(trimmedInput) ||
        trimmedInput.startsWith('data:image/'));
    const isDirectHttpOrLocal =
      !isGifImage &&
      (trimmedInput.startsWith('http://') ||
        trimmedInput.startsWith('https://') ||
        trimmedInput.startsWith('/'));
    const activeVideoSrc =
      !isAnimatedOrStaticImage && isDirectHttpOrLocal
        ? normalizePlayableMp4Src(trimmedInput)
        : '';

    const videoElRef = useRef<HTMLVideoElement | null>(null);
    const [resolvedVideoSrc, setResolvedVideoSrc] = useState<string>(activeVideoSrc);
    const [isReady, setIsReady] = useState<boolean>(false);

    const enforceVideoAttributes = useCallback(
      (el: HTMLVideoElement | null) => {
        enforceBgVideoAttributes(el, { muted, autoplay, loop });
      },
      [autoplay, loop, muted]
    );

    const tryAutoPlay = useCallback(
      (el: HTMLVideoElement | null) => {
        if (!el || !autoplay) return;
        ensureBgVideoPlaying(el, { muted, autoplay, loop, allowMutedFallback: true });
      },
      [autoplay, loop, muted]
    );

    const attachVideoRef = useCallback(
      (el: HTMLVideoElement | null) => {
        videoElRef.current = el;
        if (el) {
          enforceVideoAttributes(el);
          if (el.readyState >= 2) {
            tryAutoPlay(el);
          }
        }
      },
      [enforceVideoAttributes, tryAutoPlay]
    );

    useEffect(() => {
      setIsReady(false);
      setResolvedVideoSrc(activeVideoSrc);
    }, [videoId, activeVideoSrc]);

    // Pause when tab hides, resume playback on tab return, focus, or user gesture
    useEffect(() => {
      if (isAnimatedOrStaticImage || !autoplay || !activeVideoSrc) return;

      const handleVisibilityOrResume = () => {
        const video = videoElRef.current;
        if (typeof document !== 'undefined' && document.hidden) {
          if (video && !video.paused) {
            video.pause();
          }
          return;
        }
        if (video && video.paused) {
          tryAutoPlay(video);
        }
      };

      handleVisibilityOrResume();
      document.addEventListener('visibilitychange', handleVisibilityOrResume);
      window.addEventListener('focus', handleVisibilityOrResume);
      window.addEventListener('pageshow', handleVisibilityOrResume);
      window.addEventListener('pointerdown', handleVisibilityOrResume, { passive: true });
      window.addEventListener('touchstart', handleVisibilityOrResume, { passive: true });

      return () => {
        document.removeEventListener('visibilitychange', handleVisibilityOrResume);
        window.removeEventListener('focus', handleVisibilityOrResume);
        window.removeEventListener('pageshow', handleVisibilityOrResume);
        window.removeEventListener('pointerdown', handleVisibilityOrResume);
        window.removeEventListener('touchstart', handleVisibilityOrResume);
      };
    }, [activeVideoSrc, autoplay, isAnimatedOrStaticImage, tryAutoPlay, videoId]);

    useEffect(() => {
      return () => {
        const video = videoElRef.current;
        if (video) {
          try {
            if (!video.paused) video.pause();
            video.removeAttribute('src');
            video.load();
          } catch {}
        }
      };
    }, []);

    const handleStreamError = (e: React.SyntheticEvent<HTMLVideoElement>) => {
      tryRecoverMp4VideoError(e.currentTarget, activeVideoSrc, {
        muted,
        autoplay,
        loop,
        allowMutedFallback: true,
        onFallbackSrc: (nextSrc) => setResolvedVideoSrc(nextSrc),
      });
    };

    if (!trimmedInput || isGifImage || (!isAnimatedOrStaticImage && !resolvedVideoSrc)) {
      return null;
    }

    return (
      <div
        data-video-banner-id={videoId}
        data-video-stage={isAnimatedOrStaticImage ? 'image' : 'custom'}
        data-video-autoplay={autoplay ? 'true' : 'false'}
        data-video-loop={loop ? 'true' : 'false'}
        data-video-muted={muted ? 'true' : 'false'}
        style={{
          aspectRatio: aspectRatio || undefined,
          background: 'transparent',
          width: '100%',
          height: '100%',
        }}
        className={cn(
          'video-banner',
          backgroundMode ? 'video-banner--background pointer-events-none select-none' : '',
          className
        )}
      >
        {isAnimatedOrStaticImage && trimmedInput && (
          <img
            key={`banner-image-${videoId}`}
            src={trimmedInput}
            alt={backgroundMode ? '' : title}
            aria-hidden={backgroundMode ? true : undefined}
            referrerPolicy="no-referrer"
            loading="eager"
            decoding="async"
            draggable={false}
            onLoad={() => setIsReady(true)}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              minWidth: '100%',
              minHeight: '100%',
              objectFit: 'cover',
              objectPosition,
              transform: 'translateZ(0) scale(1.02)',
              backfaceVisibility: 'hidden',
            }}
            className={cn(
              'absolute inset-0 w-full h-full min-w-full min-h-full object-cover rounded-[inherit] pointer-events-none select-none banner-video-sharp transition-opacity duration-500',
              isReady ? 'opacity-100' : 'opacity-95'
            )}
          />
        )}

        {!isAnimatedOrStaticImage && resolvedVideoSrc && (
          <video
            ref={attachVideoRef}
            key={`banner-video-${videoId}`}
            src={resolvedVideoSrc}
            autoPlay={autoplay}
            loop={loop}
            muted={muted}
            playsInline
            preload={autoplay ? 'auto' : 'metadata'}
            controls={false}
            disablePictureInPicture
            controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
            aria-hidden={backgroundMode ? true : undefined}
            tabIndex={backgroundMode ? -1 : undefined}
            onLoadedMetadata={(e) => {
              tryAutoPlay(e.currentTarget);
            }}
            onLoadedData={(e) => {
              setIsReady(true);
              tryAutoPlay(e.currentTarget);
            }}
            onCanPlay={(e) => {
              setIsReady(true);
              tryAutoPlay(e.currentTarget);
            }}
            onPlaying={(e) => {
              setIsReady(true);
              enforceVideoAttributes(e.currentTarget);
            }}
            onEnded={(e) => {
              if (!loop) return;
              restartBgVideoLoop(e.currentTarget, { muted, autoplay, loop });
            }}
            onPause={(e) => {
              if (!autoplay) return;
              if (typeof document !== 'undefined' && document.hidden) return;
              const v = e.currentTarget;
              if (v.seeking || v.ended) return;
              tryAutoPlay(v);
            }}
            onError={handleStreamError}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              minWidth: '100%',
              minHeight: '100%',
              objectFit: 'cover',
              objectPosition,
              transform: 'translateZ(0) scale(1.02)',
              backfaceVisibility: 'hidden',
            }}
            className={cn(
              'absolute inset-0 w-full h-full min-w-full min-h-full object-cover rounded-[inherit] pointer-events-none select-none banner-video-sharp transition-opacity duration-500',
              isReady ? 'opacity-100' : 'opacity-95'
            )}
          />
        )}
      </div>
    );
  }
);

VideoBanner.displayName = 'VideoBanner';

export default VideoBanner;
