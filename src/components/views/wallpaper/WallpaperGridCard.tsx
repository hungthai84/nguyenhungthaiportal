import React, { useEffect, useRef, useState } from 'react';
import {
  WallpaperPreset,
  parseCssStringToStyle,
  getCleanImageUrl,
  getWallpaperThumbnailUrl,
} from '@/data/wallpapers';
import { isInterfaceDefaultWallpaperId } from '@/config/ui/materialTokens';
import { WebIcon } from '@/components/ui/WebIcon';
import { BlurUpImage } from '@/components/ui/BlurUpImage';
import { AnimatedSceneWallpaper } from '@/components/backgrounds/AnimatedSceneWallpaper';
import { isAnimatedSceneWallpaper } from '@/components/backgrounds/animatedSceneUtils';

import {
  enforceBgVideoAttributes,
  ensureBgVideoPlaying,
  normalizePlayableMp4Src,
  observeVideoVisibility,
  resetVideoElement,
  restartBgVideoLoop,
  startVideoStallWatchdog,
  tryRecoverMp4VideoError,
} from '@/utils/videoPlayback';

const FALLBACK_GRADIENT =
  'linear-gradient(135deg, #0284c7 0%, #4f46e5 50%, #e11d48 100%)';

const INTERFACE_WALLPAPER_SHORT_LABELS: Record<string, { vi: string; en: string }> = {
  'theme-bg-light-dong-son-bronze': { vi: 'Trống Đồng · Sáng', en: 'Lac Viet · Light' },
  'theme-bg-dong-son-bronze': { vi: 'Trống Đồng · Tối', en: 'Lac Viet · Dark' },
  'theme-bg-light-cowhide-leather': { vi: 'Da Bò · Sáng', en: 'Cowhide · Light' },
  'theme-bg-cowhide-leather': { vi: 'Da Bò · Tối', en: 'Cowhide · Dark' },
  'theme-bg-mica-fluent': { vi: 'Mica Fluent · Sáng', en: 'Mica Fluent · Light' },
  'theme-bg-dark-mica-fluent': { vi: 'Mica Fluent · Tối', en: 'Mica Fluent · Dark' },
  'theme-bg-bento-light': { vi: 'Bento Sắc Màu · Sáng', en: 'Bento Grid · Light' },
  'theme-bg-bento-dark': { vi: 'Bento Sắc Màu · Tối', en: 'Bento Grid · Dark' },
  'theme-bg-soft-plastic-light': { vi: 'Nhựa Dẻo · Sáng', en: 'Soft Plastic · Light' },
  'theme-bg-soft-plastic-dark': { vi: 'Nhựa Dẻo · Tối', en: 'Soft Plastic · Dark' },
  'theme-bg-mirror-light': { vi: 'Gương · Sáng', en: 'Mirror · Light' },
  'theme-bg-mirror-dark': { vi: 'Gương · Tối', en: 'Mirror · Dark' },
};

const LazyWallpaperVideo: React.FC<{ src: string }> = React.memo(({ src }) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isVisibleRef = useRef<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);
  const [isReady, setIsReady] = useState<boolean>(false);
  const playableSrc = normalizePlayableMp4Src(src);
  const [currentPlaySrc, setCurrentPlaySrc] = useState<string>(playableSrc);

  useEffect(() => {
    setHasError(false);
    setIsReady(false);
    setCurrentPlaySrc(playableSrc);
  }, [playableSrc]);

  useEffect(() => {
    if (hasError) return;
    return observeVideoVisibility(wrapperRef.current, (visible) => {
      isVisibleRef.current = visible;
      const video = videoRef.current;
      if (!video) return;
      if (!visible || (typeof document !== 'undefined' && document.hidden)) {
        if (!video.paused) {
          try {
            video.pause();
          } catch {
            // Ignore pause error
          }
        }
        return;
      }
      if (video.paused) {
        ensureBgVideoPlaying(video, { muted: true, autoplay: true, loop: true });
      }
    });
  }, [hasError]);

  useEffect(() => {
    if (hasError || isReady || !currentPlaySrc) return;
    return startVideoStallWatchdog(
      videoRef.current,
      () => {
        const video = videoRef.current;
        if (!video || !isVisibleRef.current) return;
        const recovered = tryRecoverMp4VideoError(video, src, {
          muted: true,
          autoplay: true,
          loop: true,
          onFallbackSrc: (nextSrc) => setCurrentPlaySrc(nextSrc),
        });
        if (!recovered) setHasError(true);
      },
      5200
    );
  }, [currentPlaySrc, hasError, isReady, src]);

  useEffect(() => {
    if (hasError || typeof document === 'undefined') return;
    const resume = () => {
      const video = videoRef.current;
      if (!video) return;
      if (document.hidden || !isVisibleRef.current) {
        if (!video.paused) {
          try {
            video.pause();
          } catch {
            // Ignore pause exception
          }
        }
        return;
      }
      ensureBgVideoPlaying(video, { muted: true, autoplay: true, loop: true });
    };

    document.addEventListener('visibilitychange', resume);
    window.addEventListener('focus', resume);
    window.addEventListener('pageshow', resume);
    window.addEventListener('pointerdown', resume, { passive: true, once: true });
    window.addEventListener('touchstart', resume, { passive: true, once: true });
    return () => {
      document.removeEventListener('visibilitychange', resume);
      window.removeEventListener('focus', resume);
      window.removeEventListener('pageshow', resume);
      window.removeEventListener('pointerdown', resume);
      window.removeEventListener('touchstart', resume);
    };
  }, [hasError]);

  useEffect(() => {
    return () => {
      resetVideoElement(videoRef.current);
    };
  }, []);

  if (hasError) {
    return (
      <div
        style={{ background: FALLBACK_GRADIENT }}
        className="w-full h-full rounded-[inherit] flex items-center justify-center"
      >
        <WebIcon name="video" className="w-6 h-6 text-white/80" />
      </div>
    );
  }

  return (
    <div ref={wrapperRef} className="w-full h-full rounded-[inherit] overflow-hidden">
      <video
        ref={(el) => {
          videoRef.current = el;
          if (el) {
            enforceBgVideoAttributes(el, { muted: true, autoplay: true, loop: true });
          }
        }}
        src={currentPlaySrc}
        autoPlay
        loop
        muted
        playsInline
        controls={false}
        disablePictureInPicture
        controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
        preload="metadata"
        aria-hidden="true"
        tabIndex={-1}
        onLoadedMetadata={(e) => {
          if (!isVisibleRef.current) return;
          ensureBgVideoPlaying(e.currentTarget, { muted: true, autoplay: true, loop: true });
        }}
        onLoadedData={(e) => {
          setIsReady(true);
          if (!isVisibleRef.current) return;
          ensureBgVideoPlaying(e.currentTarget, { muted: true, autoplay: true, loop: true });
        }}
        onCanPlay={(e) => {
          setIsReady(true);
          if (!isVisibleRef.current) return;
          ensureBgVideoPlaying(e.currentTarget, { muted: true, autoplay: true, loop: true });
        }}
        onPlaying={(e) => {
          setIsReady(true);
          enforceBgVideoAttributes(e.currentTarget, {
            muted: true,
            autoplay: true,
            loop: true,
          });
        }}
        onStalled={(e) => {
          if (e.currentTarget.readyState < 2 && isVisibleRef.current) {
            const recovered = tryRecoverMp4VideoError(e.currentTarget, src, {
              muted: true,
              autoplay: true,
              loop: true,
              onFallbackSrc: (nextSrc) => setCurrentPlaySrc(nextSrc),
            });
            if (!recovered) setHasError(true);
          }
        }}
        onPause={(e) => {
          if (!isVisibleRef.current) return;
          if (typeof document !== 'undefined' && document.hidden) return;
          const v = e.currentTarget;
          if (v.seeking) return;
          ensureBgVideoPlaying(v, { muted: true, autoplay: true, loop: true });
        }}
        onEnded={(e) => {
          restartBgVideoLoop(e.currentTarget, { muted: true, autoplay: true, loop: true });
        }}
        onError={(e) => {
          if (
            tryRecoverMp4VideoError(e.currentTarget, src, {
              muted: true,
              autoplay: true,
              loop: true,
              onFallbackSrc: (nextSrc) => setCurrentPlaySrc(nextSrc),
            })
          ) {
            return;
          }
          setHasError(true);
        }}
        style={{
          objectFit: 'cover',
          transform: 'translateZ(0) scale(1.005)',
          backfaceVisibility: 'hidden',
        }}
        className="w-full h-full min-w-full min-h-full object-cover rounded-[inherit] block pointer-events-none select-none banner-video-sharp"
      />
    </div>
  );
});

LazyWallpaperVideo.displayName = 'LazyWallpaperVideo';

export interface WallpaperGridCardProps {
  wp: WallpaperPreset;
  localizedName: string;
  isSelected: boolean;
  isCustomAdded: boolean;
  isEn: boolean;
  nonePreviewStyle?: React.CSSProperties;
  onApply: (wp: WallpaperPreset) => void;
  onDelete: (wp: WallpaperPreset, e: React.MouseEvent) => void;
}

export const WallpaperGridCard: React.FC<WallpaperGridCardProps> = React.memo(
  ({
    wp,
    localizedName,
    isSelected,
    isCustomAdded,
    isEn,
    nonePreviewStyle,
    onApply,
    onDelete,
  }) => {
    const titleWords = localizedName.trim().split(/\s+/);
    const title4Words =
      titleWords.length <= 4 ? localizedName : titleWords.slice(0, 4).join(' ');

    return (
      <div
        id={`wallpaper-card-${wp.id}`}
        role="button"
        tabIndex={0}
        aria-pressed={isSelected}
        onClick={() => onApply(wp)}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onApply(wp);
          }
        }}
        title={isEn ? localizedName : wp.name}
        data-element-type="card"
        data-card-shape="horizontal-rect"
        data-card-level="2"
        data-card-type="media"
        data-card-surface="glass"
        data-card-elevation="elevated"
        data-card-interaction="clickable"
        data-media-card={wp.type === 'video' ? 'video' : 'image'}
        style={{
          borderRadius: 'var(--radius-card, 14px)',
          padding: '0px',
          contentVisibility: 'auto',
          containIntrinsicSize: '280px 158px',
        }}
        className={`themed-image-card wallpaper-rect-card group relative flex flex-col rounded-[var(--radius-card,14px)] overflow-hidden transition-all duration-300 cursor-pointer select-none aspect-[16/9] min-h-[138px] sm:min-h-[150px] w-full h-auto ${
          isSelected
            ? 'ring-2 ring-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.35)]'
            : ''
        }`}
      >
        {/* NỀN HÌNH & VIDEO LẮP ĐẦY 100% CARD */}
        <div
          id={`wallpaper-card-media-${wp.id}`}
          style={{
            borderRadius: 'var(--radius-card, 14px)',
            background: 'transparent',
          }}
          className="relative flex-1 w-full h-full z-0 rounded-[inherit] overflow-hidden bg-transparent"
        >
          {wp.id === 'none' ? (
            <div
              id="wallpaper-card-preview-none"
              style={{
                ...(nonePreviewStyle || {}),
                borderRadius: 'var(--radius-card, 14px)',
              }}
              className="w-full h-full rounded-[inherit] flex items-center justify-center transition-all"
            />
          ) : wp.type === 'video' ? (
            wp.value.includes('youtube.com') || wp.value.includes('youtu.be') ? (
              <div
                className="w-full h-full rounded-[inherit] bg-cover bg-center"
                style={
                  wp.previewStyle || {
                    backgroundImage:
                      "url('https://img.youtube.com/vi/Jox6R5-rIH0/hqdefault.jpg')",
                  }
                }
              />
            ) : (
              <LazyWallpaperVideo src={wp.value} />
            )
          ) : wp.type === 'css' || wp.type === 'gradient' ? (
            isAnimatedSceneWallpaper(wp.id) ? (
              <AnimatedSceneWallpaper
                id={wp.id}
                compact
                className="rounded-[inherit]"
              />
            ) : (
              <div
                className="w-full h-full"
                style={
                  wp.previewStyle && Object.keys(wp.previewStyle).length > 0
                    ? wp.previewStyle
                    : parseCssStringToStyle(wp.value)
                }
              />
            )
          ) : (
            <BlurUpImage
              src={getWallpaperThumbnailUrl(wp.value || wp.bg || '')}
              fallbackSrc={getCleanImageUrl(wp.value || wp.bg || '')}
              alt={wp.name}
              variant="cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const parent = e.currentTarget.parentElement;
                if (parent) {
                  parent.style.background = FALLBACK_GRADIENT;
                }
              }}
              className="w-full h-full object-cover rounded-[inherit] block brightness-110 contrast-110 saturate-110"
            />
          )}
        </div>

        {/* THÔNG TIN GỌN TRONG CARD */}
        <div
          id={`wallpaper-card-content-${wp.id}`}
          style={{
            padding: '10px',
          }}
          className="absolute inset-0 z-20 w-full h-full flex flex-col justify-between p-[10px] pointer-events-none"
        >
          <div className="flex items-center justify-between gap-1.5 w-full relative z-20">
            <span className="themed-image-card-badge px-2 py-0.5 rounded-full typo-badge font-mono shadow-xs bg-slate-950/55 text-white backdrop-blur-xs">
              {isInterfaceDefaultWallpaperId(wp.id)
                ? isEn
                  ? 'Default'
                  : 'Mặc định'
                : wp.id === 'none'
                ? isEn
                  ? 'System'
                  : 'Hệ thống'
                : wp.type}
            </span>

            <div className="flex items-center gap-1.5">
              {isSelected && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white typo-badge shadow-xs flex items-center gap-1">
                  <WebIcon name="check" className="w-2.5 h-2.5" />
                  <span>{isEn ? 'Active' : 'Đang dùng'}</span>
                </span>
              )}
              {isCustomAdded &&
                wp.id !== 'none' &&
                !isInterfaceDefaultWallpaperId(wp.id) && (
                  <button
                    id={`wallpaper-card-delete-${wp.id}`}
                    type="button"
                    onClick={(e) => onDelete(wp, e)}
                    title={isEn ? 'Delete this wallpaper' : 'Xóa hình nền này'}
                    className="pointer-events-auto w-5 h-5 rounded-full bg-rose-600/90 hover:bg-rose-500 text-white flex items-center justify-center shadow-sm cursor-pointer"
                  >
                    <WebIcon name="x" className="w-3 h-3" />
                  </button>
                )}
            </div>
          </div>

          <div className="w-full mt-auto flex items-center justify-between gap-1.5 pt-1">
            <span className="px-2 py-0.5 rounded-full bg-slate-950/55 text-white backdrop-blur-xs typo-badge font-play font-semibold truncate max-w-full">
              {INTERFACE_WALLPAPER_SHORT_LABELS[wp.id]
                ? isEn
                  ? INTERFACE_WALLPAPER_SHORT_LABELS[wp.id].en
                  : INTERFACE_WALLPAPER_SHORT_LABELS[wp.id].vi
                : wp.id === 'none'
                ? isEn
                  ? 'No Wallpaper (Theme Base)'
                  : 'Nền gốc giao diện'
                : title4Words}
            </span>
          </div>
        </div>
      </div>
    );
  }
);

WallpaperGridCard.displayName = 'WallpaperGridCard';

export default WallpaperGridCard;
