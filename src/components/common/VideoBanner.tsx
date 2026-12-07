import React, { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import {
  enforceBgVideoAttributes,
  ensureBgVideoPlaying,
  extractGoogleDriveFileId,
  normalizePlayableMp4Src,
  restartBgVideoLoop,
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
  /**
   * Khoảng đệm trước khi banner lọt vào viewport (IntersectionObserver rootMargin).
   * Mặc định '250px' để bắt đầu tải ngay khi banner sắp xuất hiện.
   */
  lazyRootMargin?: string;
  /**
   * Khi true (mặc định cho Banner Card), video đóng vai trò lớp nền toàn khung card
   * (pointer-events-none, không controls, tự co giãn object-cover) nằm phía dưới nội dung banner.
   */
  backgroundMode?: boolean;
}

export const buildGoogleDrivePreviewUrl = (videoId: string): string => {
  const cleanId = videoId.trim();
  return `https://drive.google.com/file/d/${encodeURIComponent(cleanId)}/preview?autoplay=1&mute=1&loop=1`;
};

export const buildSameOriginDriveVideoUrl = (videoId: string): string => {
  const cleanId = videoId.trim();
  return `/api/media/drive-video/${encodeURIComponent(cleanId)}`;
};

export const buildDirectDriveVideoUrl = (videoId: string): string => {
  const cleanId = videoId.trim();
  return `https://drive.usercontent.google.com/download?id=${encodeURIComponent(cleanId)}&export=download&confirm=t`;
};

type BannerStreamStage = 'custom' | 'proxy' | 'direct' | 'iframe';

/**
 * Component VideoBanner dùng chung cho toàn bộ Banner Card:
 * - Lazy loading bằng IntersectionObserver: chỉ gắn và tải video khi banner sắp vào viewport.
 * - Tự động tạm dừng khi cuộn ra khỏi viewport để tiết kiệm GPU/băng thông và phát tiếp khi cuộn lại.
 * - Phát video nền trực tiếp bằng thẻ HTML5 <video> qua luồng MP4 trực tiếp hoặc cùng nguồn (206 Partial Content),
 *   đảm bảo Autoplay, Loop vô tận, Mute mặc định, Không hiển thị nút control và tự co giãn phủ kín khung card.
 * - Tự động dự phòng sang luồng MP4 trực tiếp từ Google Drive và cuối cùng sang iframe /preview nếu cần.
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
    lazyRootMargin = '250px',
    backgroundMode = true,
  }) => {
    const trimmedInput = videoId.trim();
    const isAnimatedOrStaticImage =
      /\.(gif|webp|png|jpe?g|avif)(\?|#|$)/i.test(trimmedInput) ||
      trimmedInput.startsWith('data:image/');
    const isDirectHttpOrLocal =
      trimmedInput.startsWith('http://') ||
      trimmedInput.startsWith('https://') ||
      trimmedInput.startsWith('/');
    const extractedDriveId = isAnimatedOrStaticImage ? '' : extractGoogleDriveFileId(trimmedInput);
    const isDriveHostedUrl =
      !isAnimatedOrStaticImage &&
      Boolean(extractedDriveId) &&
      (trimmedInput.includes('drive.google.com') ||
        trimmedInput.includes('drive.usercontent.google.com'));
    const normalizedDirectUrl = isAnimatedOrStaticImage
      ? trimmedInput
      : isDirectHttpOrLocal
        ? normalizePlayableMp4Src(trimmedInput)
        : '';
    const hasCustomDirectStream = isDirectHttpOrLocal && !isDriveHostedUrl;
    const driveFallbackId =
      extractedDriveId || (!isDirectHttpOrLocal && !isAnimatedOrStaticImage ? trimmedInput : '');

    const supportsIO = typeof IntersectionObserver !== 'undefined';
    const containerRef = useRef<HTMLDivElement | null>(null);
    const videoElRef = useRef<HTMLVideoElement | null>(null);
    const isInViewportRef = useRef<boolean>(
      !supportsIO || hasCustomDirectStream || isAnimatedOrStaticImage
    );
    const [shouldLoad, setShouldLoad] = useState<boolean>(
      !supportsIO || hasCustomDirectStream || isAnimatedOrStaticImage
    );
    const initialStage: BannerStreamStage = hasCustomDirectStream ? 'custom' : 'proxy';
    const [stage, setStage] = useState<BannerStreamStage>(initialStage);
    const [isReady, setIsReady] = useState<boolean>(false);

    const enforceVideoAttributes = useCallback(
      (el: HTMLVideoElement | null) => {
        enforceBgVideoAttributes(el, { muted, autoplay, loop });
      },
      [autoplay, loop, muted]
    );

    const tryAutoPlay = useCallback(
      (el: HTMLVideoElement | null) => {
        if (!el || !autoplay || !isInViewportRef.current) return;
        ensureBgVideoPlaying(el, { muted, autoplay, loop, allowMutedFallback: true });
      },
      [autoplay, loop, muted]
    );

    const attachVideoRef = useCallback(
      (el: HTMLVideoElement | null) => {
        videoElRef.current = el;
        if (el) {
          enforceVideoAttributes(el);
          if (el.readyState >= 2 && isInViewportRef.current) {
            tryAutoPlay(el);
          }
        }
      },
      [enforceVideoAttributes, tryAutoPlay]
    );

    useEffect(() => {
      setStage(hasCustomDirectStream ? 'custom' : 'proxy');
      setIsReady(false);
      setShouldLoad(isAnimatedOrStaticImage || hasCustomDirectStream || isInViewportRef.current);
    }, [videoId, hasCustomDirectStream, isAnimatedOrStaticImage]);

    // Lazy load khi banner sắp xuất hiện trong viewport + tạm dừng khi cuộn ra ngoài
    useEffect(() => {
      if (isAnimatedOrStaticImage) {
        isInViewportRef.current = true;
        setShouldLoad(true);
        return;
      }

      const el = containerRef.current;
      if (!el || typeof IntersectionObserver === 'undefined') {
        isInViewportRef.current = true;
        setShouldLoad(true);
        return;
      }

      // Synchronous initial viewport check so mounted banners begin buffering & playing immediately
      try {
        const rect = el.getBoundingClientRect();
        const vw = window.innerWidth || 1280;
        const vh = window.innerHeight || 800;
        if (
          rect.width > 0 &&
          rect.height > 0 &&
          rect.bottom >= -250 &&
          rect.top <= vh + 250 &&
          rect.right >= -250 &&
          rect.left <= vw + 250
        ) {
          isInViewportRef.current = true;
          setShouldLoad(true);
        }
      } catch {
        // Ignore bounding rect check failure
      }

      const observer = new IntersectionObserver(
        (entries) => {
          const isVisible = entries.some((entry) => entry.isIntersecting);
          isInViewportRef.current = isVisible;
          if (isVisible) {
            setShouldLoad(true);
            const video = videoElRef.current;
            if (video && autoplay && stage !== 'iframe') {
              tryAutoPlay(video);
            }
          } else {
            const video = videoElRef.current;
            if (video && !video.paused) {
              video.pause();
            }
          }
        },
        { rootMargin: lazyRootMargin, threshold: 0 }
      );
      observer.observe(el);
      return () => observer.disconnect();
    }, [autoplay, isAnimatedOrStaticImage, lazyRootMargin, stage, tryAutoPlay]);

    // Pause when tab hides, resume playback on tab return, focus, or user gesture
    useEffect(() => {
      if (isAnimatedOrStaticImage || !shouldLoad || !autoplay || stage === 'iframe') return;

      const handleVisibilityOrResume = () => {
        const video = videoElRef.current;
        if (typeof document !== 'undefined' && document.hidden) {
          if (video && !video.paused) {
            video.pause();
          }
          return;
        }
        if (!isInViewportRef.current) return;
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
    }, [autoplay, isAnimatedOrStaticImage, shouldLoad, stage, tryAutoPlay, videoId]);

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

    const activeVideoSrc =
      stage === 'custom'
        ? normalizedDirectUrl
        : stage === 'proxy' && driveFallbackId
          ? buildSameOriginDriveVideoUrl(driveFallbackId)
          : driveFallbackId
            ? buildDirectDriveVideoUrl(driveFallbackId)
            : normalizedDirectUrl;

    const previewSrc = driveFallbackId
      ? buildGoogleDrivePreviewUrl(driveFallbackId)
      : normalizedDirectUrl;

    const handleStreamError = () => {
      if (stage === 'custom') {
        if (driveFallbackId) {
          setStage('proxy');
        }
        return;
      }
      if (stage === 'proxy') {
        setStage('direct');
      } else if (stage === 'direct') {
        setStage('iframe');
      }
    };

    return (
      <div
        ref={containerRef}
        data-video-banner-id={videoId}
        data-video-lazy={shouldLoad ? 'loaded' : 'pending'}
        data-video-stage={isAnimatedOrStaticImage ? 'image' : stage}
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

        {!isAnimatedOrStaticImage && shouldLoad && stage !== 'iframe' && activeVideoSrc && (
          <video
            ref={attachVideoRef}
            key={`banner-video-${videoId}-${stage}`}
            src={activeVideoSrc}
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
              if (!loop || !isInViewportRef.current) return;
              restartBgVideoLoop(e.currentTarget, { muted, autoplay, loop });
            }}
            onPause={(e) => {
              if (!autoplay || !isInViewportRef.current) return;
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

        {!isAnimatedOrStaticImage && shouldLoad && stage === 'iframe' && (
          <iframe
            key={`banner-iframe-${videoId}`}
            src={previewSrc}
            title={title}
            loading="lazy"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            tabIndex={backgroundMode ? -1 : undefined}
            aria-hidden={backgroundMode ? true : undefined}
            onLoad={() => setIsReady(true)}
            className={cn(
              'banner-drive-iframe-cover transition-opacity duration-500',
              isReady ? 'opacity-100' : 'opacity-90'
            )}
          />
        )}
      </div>
    );
  }
);

VideoBanner.displayName = 'VideoBanner';

export default VideoBanner;
