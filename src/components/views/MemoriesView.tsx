'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, LayoutGroup } from 'motion/react';
import { WebIcon } from '@/components/ui/WebIcon';
import {
  MEMORIES_DATA,
  MEMORIES_COMPANIES,
  MEMORIES_CATEGORIES,
} from '@/data/memories';
import { MemoryPhoto } from '@/types';
import { useToast } from '@/components/ui/Toast';
import { cn, formatCardTitle } from '@/lib/utils';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/context/LanguageContext';
import { VideoBanner } from '@/components/common/VideoBanner';
import { ViewState } from '@/components/common/ViewState';
import { getDefaultBannerVideoConfig } from '@/data/driveBannerDefaults';
import { CompactBannerMenu } from '@/components/ui/CompactBannerMenu';
import { BlurUpImage } from '@/components/ui/BlurUpImage';
import { resolveTheme } from '@/config/ui/themeResolver';

export interface MemoriesViewProps {
  currentTheme?: string;
}

interface FlipMemoryCardProps {
  item: MemoryPhoto;
  index: number;
  isExpanded: boolean;
  isFirst: boolean;
  isEn: boolean;
  companyLabel: string;
  onExpand: (id: string) => void;
  onCollapse: () => void;
  onMoveToTop: (id: string) => void;
  onOpenLightbox: (idx: number) => void;
}

const FLIP_LAYOUT_TRANSITION = {
  layout: {
    duration: 0.72,
    ease: [0.45, 0, 0.55, 1] as const,
  },
};

/* Curated Pinterest waterfall row spans (8px track units) before natural ratio measurement */
const PINTEREST_DEFAULT_SPANS = [36, 25, 42, 29, 38, 27, 34, 44, 31, 37, 26, 40];

/**
 * Thẻ kỷ niệm bố cục Pinterest Masonry Waterfall kết hợp hiệu ứng FLIP click phóng lớn:
 * - Tự điều chỉnh chiều cao theo tỷ lệ tự nhiên của từng bức ảnh (kiểu Pinterest)
 * - Click vào thẻ để phóng to mượt 2 cột (FLIP layout transition), hiển thị lớp màu chuyển mượt
 *   cùng phần mô tả trượt lên (.details-view)
 * - Hỗ trợ "Đưa lên đầu" (Move to top) và mở Lightbox xem toàn màn hình
 * - Giữ nguyên 100% dữ liệu MEMORIES_DATA
 */
const FlipMemoryCard: React.FC<FlipMemoryCardProps> = React.memo(
  ({
    item,
    index,
    isExpanded,
    isFirst,
    isEn,
    companyLabel,
    onExpand,
    onCollapse,
    onMoveToTop,
    onOpenLightbox,
  }) => {
    const idStr = String(item.id);
    const idHash = Math.abs(
      idStr.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
    );
    const toneIndex = idHash % 6;
    const defaultSpan = PINTEREST_DEFAULT_SPANS[(idHash + index) % PINTEREST_DEFAULT_SPANS.length];
    const [pinRowSpan, setPinRowSpan] = useState<number>(defaultSpan);
    const articleRef = useRef<HTMLElement | null>(null);

    const handleImageLoad = useCallback(
      (e: React.SyntheticEvent<HTMLImageElement>) => {
        const img = e.currentTarget;
        if (!img.naturalWidth || !img.naturalHeight) return;
        const rawRatio = img.naturalHeight / img.naturalWidth;
        // Giữ nhịp Pinterest sinh động (từ ảnh ngang 4:3 tới ảnh dọc 2:3)
        const clampedRatio = Math.max(0.72, Math.min(1.52, rawRatio));
        const colW = articleRef.current?.clientWidth || 235;
        // Bù nhịp đa dạng nhẹ cho các ảnh cùng tỷ lệ ngang để bố cục luôn so le tự nhiên như Pinterest
        const staggerJitter = rawRatio >= 0.85 && rawRatio <= 1.15 ? ((idHash % 3) - 1) * 2 : 0;
        const computedSpan = Math.max(
          22,
          Math.min(50, Math.round((colW * clampedRatio + 14) / 8) + staggerJitter)
        );
        setPinRowSpan(computedSpan);
      },
      [idHash]
    );

    const handleCardClick = () => {
      if (isExpanded) return;
      SoundEngine.playTap();
      onExpand(idStr);
    };

    return (
      <motion.article
        ref={articleRef}
        layout
        transition={FLIP_LAYOUT_TRANSITION}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        id={`memory-card-${item.id}`}
        data-element-name={`Thẻ kỷ niệm: ${item.titleVi}`}
        data-memory-photo-card="true"
        data-tone={toneIndex}
        data-expanded={isExpanded ? 'true' : 'false'}
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        onClick={handleCardClick}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !isExpanded) {
            e.preventDefault();
            SoundEngine.playTap();
            onExpand(idStr);
          } else if (e.key === 'Escape' && isExpanded) {
            e.preventDefault();
            onCollapse();
          }
        }}
        style={{ '--pin-row-span': String(pinRowSpan) } as React.CSSProperties}
        className={cn(
          'memories-flip-article group',
          isExpanded && 'is-details'
        )}
      >
        {/* Lớp hình ảnh full-bleed */}
        <div className="memories-flip-media">
          <BlurUpImage
            src={item.imageUrl}
            fallbackSrc="https://i.postimg.cc/zBnjzm2t/Khong-bang-cap.png"
            alt={item.titleVi}
            priority={index < 8 ? 'eager' : 'lazy'}
            variant="cover"
            onLoad={handleImageLoad}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Lớp nền tối nhẹ giúp tiêu đề rõ nét trên nền ảnh */}
        <div className="memories-flip-top-scrim" aria-hidden="true" />

        {/* Lớp nội dung + overlay chuyển màu 13 điểm dừng mượt */}
        <section className="memories-flip-description text-left">
          {/* Hàng trên: Năm/Nhãn — ẩn mặc định để ảnh rõ nét, hiện khi rê chuột hoặc mở rộng */}
          <motion.div
            layout="position"
            className="memories-pin-hover-top flex items-start justify-between gap-2 min-w-0"
          >
            <div className="min-w-0 flex flex-col gap-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="px-2 py-0.5 rounded-full typo-badge font-mono font-bold bg-black/60 text-amber-300 backdrop-blur-sm border border-white/20">
                  {item.year}
                </span>
                {isExpanded && (
                  <span className="typo-overline font-bold uppercase tracking-wider text-white/90 drop-shadow-xs truncate">
                    {item.tagVi}
                  </span>
                )}
              </div>

              {isExpanded && (
                <h2 className="font-play font-bold text-white leading-snug drop-shadow-sm m-0 typo-h3 line-clamp-2">
                  {formatCardTitle(item.titleVi)}
                </h2>
              )}
            </div>

            {isExpanded ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  SoundEngine.playTap();
                  onCollapse();
                }}
                aria-label={isEn ? 'Collapse photo card' : 'Thu gọn thẻ ảnh'}
                title={isEn ? 'Collapse' : 'Thu gọn'}
                className="w-8 h-8 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/25 flex items-center justify-center shrink-0 transition-colors cursor-pointer backdrop-blur-sm"
              >
                <WebIcon name="cancel" className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  SoundEngine.playTap();
                  onOpenLightbox(index);
                }}
                aria-label={isEn ? 'Open full photo' : 'Xem ảnh toàn màn hình'}
                title={isEn ? 'Full View' : 'Xem ảnh lớn'}
                className="memories-pin-quick-zoom w-7 h-7 rounded-full bg-black/60 hover:bg-black/85 text-white border border-white/25 flex items-center justify-center shrink-0 cursor-pointer backdrop-blur-sm"
              >
                <WebIcon name="maximize" className="w-3.5 h-3.5" />
              </button>
            )}
          </motion.div>

          {/* Chi tiết chân thẻ chỉ hiện khi rê chuột vào ảnh (hover) */}
          <div className="memories-pin-collapsed-caption mt-auto pt-3 min-w-0 flex flex-col gap-1">
            <h2 className="font-play font-bold text-white leading-snug drop-shadow-sm m-0 typo-body-sm line-clamp-2">
              {formatCardTitle(item.titleVi)}
            </h2>
            <div className="flex items-center gap-1.5 typo-badge font-medium text-white/85 min-w-0">
              <span className="truncate">{item.tagVi}</span>
              {item.locationVi && (
                <>
                  <span aria-hidden="true" className="opacity-60">·</span>
                  <span className="truncate text-emerald-200">{item.locationVi}</span>
                </>
              )}
            </div>
            {item.descVi && (
              <p className="typo-caption text-white/85 leading-snug line-clamp-2 m-0 drop-shadow-xs">
                {item.descVi}
              </p>
            )}
          </div>

          {/* Phần chi tiết trượt lên (.details-view) chỉ hiện trên thẻ đang mở rộng */}
          <div className="memories-flip-details-view flex flex-col gap-3 mt-auto pt-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 typo-caption font-mono text-white/85">
              {item.locationVi && (
                <span className="inline-flex items-center gap-1">
                  <WebIcon name="location" className="w-3 h-3 text-emerald-300 shrink-0" />
                  <span>{item.locationVi}</span>
                </span>
              )}
              {companyLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{companyLabel}</span>
                </>
              )}
              {item.teamSize && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{item.teamSize}</span>
                </>
              )}
            </div>

            <p className="typo-body-sm leading-relaxed text-white/95 line-clamp-4 m-0 drop-shadow-xs">
              {item.descVi}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {!isFirst && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    SoundEngine.playTap();
                    onMoveToTop(idStr);
                  }}
                  className="memories-flip-action-btn"
                >
                  <WebIcon name="arrow-up" className="w-3.5 h-3.5 shrink-0" />
                  <span>{isEn ? 'Move to top' : 'Đưa lên đầu'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  SoundEngine.playTap();
                  onOpenLightbox(index);
                }}
                className="memories-flip-action-btn memories-flip-action-btn--ghost"
              >
                <WebIcon name="maximize" className="w-3.5 h-3.5 shrink-0" />
                <span>{isEn ? 'Full View' : 'Xem ảnh lớn'}</span>
              </button>
            </div>
          </div>
        </section>
      </motion.article>
    );
  }
);
FlipMemoryCard.displayName = 'FlipMemoryCard';

interface LazyFilmstripThumbProps {
  src: string;
  alt: string;
  isActive: boolean;
  isNearActive: boolean;
  filmstripRootRef?: React.RefObject<HTMLElement | null>;
}

const LazyFilmstripThumb: React.FC<LazyFilmstripThumbProps> = React.memo(
  ({ src, alt, isActive, isNearActive, filmstripRootRef }) => {
    return (
      <BlurUpImage
        src={src}
        alt={alt}
        rootRef={filmstripRootRef}
        rootMargin="0px 160px"
        priority={isActive || isNearActive ? 'eager' : 'lazy'}
        variant="cover"
        className="w-full h-full object-cover rounded-[inherit]"
      />
    );
  }
);
LazyFilmstripThumb.displayName = 'LazyFilmstripThumb';

export const MemoriesView: React.FC<MemoriesViewProps> = ({ currentTheme = 'liquid-glass' }) => {
  const { showToast } = useToast();
  const { isDark: themeIsDark, cardStyle } = useTheme();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const resolvedTheme = useMemo(() => resolveTheme(cardStyle || currentTheme), [cardStyle, currentTheme]);
  const isDark = themeIsDark || resolvedTheme.isDark;
  const [companyFilter, setCompanyFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortMode, setSortMode] = useState<'default' | 'alpha'>('default');
  const [pinnedOrderIds, setPinnedOrderIds] = useState<string[]>([]);
  const [expandedCardId, setExpandedCardId] = useState<string | null>(() => {
    const defaultMomoCard = MEMORIES_DATA.find(
      (item) =>
        item.id === 'momo-1' ||
        item.titleVi.includes('MoMo • Gắn kết Đội ngũ Chăm Sóc Khách Hàng')
    );
    if (defaultMomoCard) return String(defaultMomoCard.id);
    const firstValid = MEMORIES_DATA.find(
      (item) => !/logo_|_logo|\/logo\//i.test(item.imageUrl || '')
    );
    return firstValid ? String(firstValid.id) : null;
  });
  const [activeLightboxIdx, setActiveLightboxIdx] = useState<number | null>(null);
  const [isSlideshowPlaying, setIsSlideshowPlaying] = useState<boolean>(false);
  const [isLightboxImgLoaded, setIsLightboxImgLoaded] = useState<boolean>(false);
  const memoriesBannerVideo = getDefaultBannerVideoConfig('memories');
  const mainCardScrollRef = useRef<HTMLDivElement>(null);
  const gridScrollRef = useRef<HTMLDivElement>(null);
  const filmstripRef = useRef<HTMLDivElement>(null);

  const filteredMemories = useMemo(() => {
    const base = MEMORIES_DATA.filter((item) => {
      if (/logo_|_logo|\/logo\//i.test(item.imageUrl || '')) return false;
      if (companyFilter !== 'all' && item.companyId !== companyFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        return (
          item.titleVi.toLowerCase().includes(q) ||
          item.descVi.toLowerCase().includes(q) ||
          String(item.year).toLowerCase().includes(q) ||
          item.locationVi.toLowerCase().includes(q) ||
          item.tagVi.toLowerCase().includes(q)
        );
      }
      return true;
    });

    const ordered =
      sortMode === 'alpha'
        ? [...base].sort((a, b) =>
            a.titleVi.localeCompare(b.titleVi, 'vi', { sensitivity: 'base' })
          )
        : base;

    if (pinnedOrderIds.length === 0) return ordered;

    const pinRank = new Map<string, number>();
    pinnedOrderIds.forEach((id, idx) => pinRank.set(id, idx));

    return [...ordered].sort((a, b) => {
      const rankA = pinRank.has(String(a.id)) ? pinRank.get(String(a.id))! : Number.MAX_SAFE_INTEGER;
      const rankB = pinRank.has(String(b.id)) ? pinRank.get(String(b.id))! : Number.MAX_SAFE_INTEGER;
      return rankA - rankB;
    });
  }, [companyFilter, categoryFilter, searchQuery, sortMode, pinnedOrderIds]);

  const handleMoveToTop = useCallback(
    (id: string) => {
      setPinnedOrderIds((prev) => [id, ...prev.filter((existing) => existing !== id)]);
      setExpandedCardId(id);
      if (gridScrollRef.current) {
        gridScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
      showToast(isEn ? 'Moved memory card to the top' : 'Đã đưa thẻ kỷ niệm lên đầu danh sách');
    },
    [isEn, showToast]
  );

  const handleToggleAlphaSort = useCallback(() => {
    SoundEngine.playTap();
    setPinnedOrderIds([]);
    setSortMode((prev) => {
      const next = prev === 'alpha' ? 'default' : 'alpha';
      showToast(
        next === 'alpha'
          ? isEn
            ? 'Sorted memories A → Z'
            : 'Đã sắp xếp kỷ niệm theo thứ tự A → Z'
          : isEn
            ? 'Restored default timeline order'
            : 'Đã khôi phục thứ tự mặc định'
      );
      return next;
    });
  }, [isEn, showToast]);

  const activePhoto: MemoryPhoto | null =
    activeLightboxIdx !== null ? filteredMemories[activeLightboxIdx] || null : null;

  useEffect(() => {
    setIsLightboxImgLoaded(false);
  }, [activePhoto?.imageUrl]);

  // Auto-scroll active photo thumbnail into view in lightbox filmstrip
  useEffect(() => {
    if (activeLightboxIdx !== null && filmstripRef.current) {
      const activeThumb = filmstripRef.current.children[activeLightboxIdx] as HTMLElement;
      if (activeThumb) {
        activeThumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  }, [activeLightboxIdx]);

  // Slideshow timer
  useEffect(() => {
    if (!isSlideshowPlaying || activeLightboxIdx === null || filteredMemories.length <= 1) return;
    const interval = setInterval(() => {
      setActiveLightboxIdx((prev) =>
        prev !== null ? (prev < filteredMemories.length - 1 ? prev + 1 : 0) : 0
      );
    }, 4000);
    return () => clearInterval(interval);
  }, [isSlideshowPlaying, activeLightboxIdx, filteredMemories.length]);

  // Keyboard controls for lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeLightboxIdx === null) return;
      if (e.key === 'Escape') {
        setActiveLightboxIdx(null);
        setIsSlideshowPlaying(false);
      } else if (e.key === 'ArrowLeft') {
        setActiveLightboxIdx((prev) =>
          prev !== null ? (prev > 0 ? prev - 1 : filteredMemories.length - 1) : 0
        );
      } else if (e.key === 'ArrowRight') {
        setActiveLightboxIdx((prev) =>
          prev !== null ? (prev < filteredMemories.length - 1 ? prev + 1 : 0) : 0
        );
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsSlideshowPlaying((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeLightboxIdx, filteredMemories.length]);

  const handleShareLink = () => {
    if (activePhoto) {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        navigator.clipboard.writeText(activePhoto.imageUrl);
        showToast(isEn ? 'Copied photo link to clipboard!' : 'Đã sao chép liên kết ảnh vào clipboard!');
      } else {
        showToast(isEn ? `Photo link: ${activePhoto.imageUrl}` : `Liên kết ảnh: ${activePhoto.imageUrl}`);
      }
    }
  };

  const handleResetFilters = () => {
    setCompanyFilter('all');
    setCategoryFilter('all');
    setSearchQuery('');
    setSortMode('default');
    setPinnedOrderIds([]);
    showToast(isEn ? 'Reset all memory filters' : 'Đã đặt lại toàn bộ bộ lọc');
  };

  const activeFiltersCount =
    (companyFilter !== 'all' ? 1 : 0) +
    (categoryFilter !== 'all' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0) +
    (sortMode === 'alpha' ? 1 : 0);

  return (
    <div
      id="memories-page-container"
      data-element-name="Trang Kỷ Niệm & Thư Thư"
      data-element-type="container"
      data-element-page="memories"
      data-element-parent="global-content-viewport"
      className="main-card relative w-full max-w-full min-w-0 h-full mx-0 flex-1 flex flex-row items-stretch justify-start p-0 gap-[15px] overflow-x-auto overflow-y-hidden no-scrollbar font-play select-none text-left rounded-none box-border"
    >
      <div
        id="memories-cards-track"
        data-element-name="Track căn giữa Kỷ Niệm"
        data-element-type="container"
        data-element-page="memories"
        data-element-parent="memories-page-container"
        className="page-cards-track"
      >
        <div
          ref={mainCardScrollRef}
          id="memories-main-card"
          data-main-card="true"
          data-shell-surface="main"
          data-floating-surface="main"
          data-card-level="1"
          data-card-type="hero"
          data-card-surface="glass"
          data-card-elevation="floating"
          data-card-interaction="static"
          data-element-name="Thẻ chính Trang Kỷ Niệm"
          data-element-type="card"
          data-element-page="memories"
          data-element-parent="memories-cards-track"
          style={{ padding: '10px', gap: '10px' }}
          className="page-main-card floating-glass-surface floating-surface--main relative flex flex-col justify-start p-[10px] gap-[10px] rounded-[var(--radius-global,var(--radius-main,14px))] overflow-x-hidden overflow-y-auto glass-scrollbar font-play select-none text-left box-border"
        >
          <div
            style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box' }}
            className="w-full flex flex-col justify-start items-center gap-[10px] transition-all duration-500 opacity-100 scale-100"
          >
            {/* 1. HERO BANNER TRANG KỶ NIỆM */}
            <section
              id="memories-hero-banner"
              data-element-name="Banner chính trang Kỷ Niệm"
              data-element-type="section"
              data-element-page="memories"
              data-element-parent="memories-main-card"
              data-section-card="true"
              data-card-level="2"
              data-card-type="hero"
              data-card-surface="glass"
              data-card-elevation="elevated"
              data-card-interaction="static"
              data-has-compact-menu="true"
              className="banner-card hero-banner group w-full max-w-full min-h-[156px] h-auto lg:h-[200px] lg:min-h-[200px] lg:max-h-[200px] mx-auto rounded-[var(--radius-banner,14px)] overflow-visible relative border text-[var(--text-primary)] shrink-0 flex flex-col justify-between gap-2 p-[15px] z-30 transition-all duration-300 box-border"
              style={{
                padding: '15px',
                width: '100%',
                maxWidth: '100%',
                borderRadius: 'var(--radius-banner, 14px)',
              }}
            >
              {/* Lớp nền video và scrim */}
              <div className="project-detail-banner-media absolute inset-0 z-0 rounded-[inherit] overflow-hidden pointer-events-none">
                <VideoBanner
                  videoId={memoriesBannerVideo.videoId}
                  title={memoriesBannerVideo.title}
                  className="rounded-[inherit]"
                />
              </div>
              <div className="project-detail-banner-scrim absolute inset-0 pointer-events-none rounded-[inherit] z-0" />

              {/* Hàng trên: Tiêu đề bên trái, Quote chữ ký bên phải */}
              <div className="banner-header-row relative z-10 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4 w-full min-w-0">
                <div
                  className="card-header-sync flex items-center gap-2 min-w-0"
                  style={{ color: 'var(--text-link, var(--color-primary))' }}
                >
                  <WebIcon name="camera-retro" className="w-[22px] h-[22px] shrink-0" />
                  <h1
                    id="memories-hero-banner-title"
                    className="typo-h3 card-title-synced font-bold font-play not-italic tracking-tight truncate"
                    data-card-title="true"
                    style={{ textTransform: 'none', fontStyle: 'normal', transform: 'none' }}
                  >
                    {isEn ? 'Memorable Milestones' : 'Khoảnh Khắc Kỷ Niệm'}
                  </h1>
                </div>

                <p
                  id="memories-hero-banner-quote"
                  className="banner-quote typo-h3 font-handwriting font-quote not-italic font-semibold select-none text-left sm:text-right sm:ml-auto whitespace-normal break-words overflow-visible max-w-full sm:max-w-[65%]"
                  style={{
                    color: 'var(--text-secondary)',
                    fontFamily: "var(--font-quote, 'Dancing Script', cursive)",
                    fontWeight: 600,
                    fontStyle: 'normal',
                  }}
                >
                  {isEn
                    ? '"Preserving memorable milestones across every journey ♡"'
                    : '"Lưu giữ những khoảnh khắc đáng nhớ trong từng hành trình ♡"'}
                </p>

                {/* Nút Điều Khiển Gọn (Compact Menu) Đồng Bộ Hệ Thống */}
                <CompactBannerMenu
                  id="memories-compact-menu-btn"
                  label={isEn ? 'Controls' : 'Điều khiển'}
                  ariaLabel={isEn ? 'Memory filters and search' : 'Bộ lọc và tìm kiếm kỷ niệm'}
                  activeCount={activeFiltersCount}
                >
                  {(closeMenu) => (
                    <>
                      {/* Tìm kiếm */}
                      <div className="flex flex-col gap-1.5">
                        <span className="typo-label text-[var(--text-muted)] px-1">
                          {isEn ? 'Search' : 'Tìm kiếm'}
                        </span>
                        <div className="relative w-full">
                          <WebIcon
                            name="search"
                            className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          />
                          <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={isEn ? 'Search title, year, tag...' : 'Tìm tên, năm, chủ đề, nơi chốn...'}
                            className="banner-search-input h-9 w-full pl-8 pr-8 py-0 rounded-full typo-input font-play focus:outline-none"
                          />
                          {searchQuery && (
                            <button
                              type="button"
                              onClick={() => setSearchQuery('')}
                              aria-label={isEn ? 'Clear search' : 'Xóa từ khóa'}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                            >
                              <WebIcon name="x" className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Sắp xếp A-Z (FLIP Reorder) */}
                      <div className="flex flex-col gap-1.5">
                        <span className="typo-label text-[var(--text-muted)] px-1">
                          {isEn ? 'Order' : 'Sắp xếp'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            handleToggleAlphaSort();
                            closeMenu();
                          }}
                          className="banner-control-pill h-9 w-full inline-flex items-center justify-center gap-1.5 px-3 rounded-full typo-button font-play cursor-pointer"
                        >
                          <WebIcon name="sliders" className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {sortMode === 'alpha'
                              ? isEn
                                ? 'Default order'
                                : 'Thứ tự mặc định'
                              : isEn
                                ? 'Alphabetical (A → Z)'
                                : 'Sắp xếp A → Z'}
                          </span>
                        </button>
                      </div>

                      {/* Lọc theo chủ đề */}
                      <div className="flex flex-col gap-1">
                        <span className="typo-label text-[var(--text-muted)] px-1">
                          {isEn ? 'Category' : 'Chủ đề'}
                        </span>
                        {MEMORIES_CATEGORIES.map((cat) => {
                          const isActive = categoryFilter === cat.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              data-selected={isActive ? 'true' : 'false'}
                              onClick={() => {
                                SoundEngine.playTap();
                                setCategoryFilter(cat.id);
                                closeMenu();
                              }}
                              className="theme-dropdown-option w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-[12px] typo-nav font-play transition-all cursor-pointer text-left"
                            >
                              <span className="inline-flex items-center gap-2 min-w-0">
                                <WebIcon name={cat.icon} className="w-3.5 h-3.5 shrink-0 opacity-85" />
                                <span className="truncate">{cat.labelVi}</span>
                              </span>
                              {isActive && <WebIcon name="check" className="w-3.5 h-3.5 shrink-0 text-emerald-400" />}
                            </button>
                          );
                        })}
                      </div>

                      {/* Lọc theo đơn vị công tác */}
                      <div className="flex flex-col gap-1">
                        <span className="typo-label text-[var(--text-muted)] px-1">
                          {isEn ? 'Organization' : 'Đơn vị'}
                        </span>
                        {MEMORIES_COMPANIES.map((comp) => {
                          const isActive = companyFilter === comp.id;
                          return (
                            <button
                              key={comp.id}
                              type="button"
                              data-selected={isActive ? 'true' : 'false'}
                              onClick={() => {
                                SoundEngine.playTap();
                                setCompanyFilter(comp.id);
                                closeMenu();
                              }}
                              className="theme-dropdown-option w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-[12px] typo-nav font-play transition-all cursor-pointer text-left"
                            >
                              <span className="inline-flex items-center gap-2 min-w-0">
                                <WebIcon name="building" className="w-3.5 h-3.5 shrink-0 opacity-85" />
                                <span className="truncate">{comp.labelVi}</span>
                              </span>
                              {isActive && <WebIcon name="check" className="w-3.5 h-3.5 shrink-0 text-emerald-400" />}
                            </button>
                          );
                        })}
                      </div>

                      {/* Nút đặt lại */}
                      {activeFiltersCount > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            handleResetFilters();
                            closeMenu();
                          }}
                          className="w-full mt-1 px-3 py-2 rounded-[12px] text-xs font-semibold text-rose-500 hover:bg-rose-500/10 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <WebIcon name="rotate-ccw" className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Reset all filters' : 'Đặt lại bộ lọc'}</span>
                        </button>
                      )}
                    </>
                  )}
                </CompactBannerMenu>
              </div>

              {/* Hàng điều khiển nhanh dưới Banner (Desktop: Sắp xếp A-Z FLIP + Gợi ý click thẻ) */}
              <div className="banner-desktop-controls relative z-20 flex flex-wrap items-center justify-between gap-2 mt-auto w-full">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    id="memories-alpha-order-btn"
                    type="button"
                    onClick={handleToggleAlphaSort}
                    style={
                      sortMode === 'alpha'
                        ? {
                            background: 'var(--bg-button-primary)',
                            color: 'var(--text-button-primary, #FFFFFF)',
                          }
                        : undefined
                    }
                    className="banner-control-pill h-8 inline-flex items-center gap-1.5 px-3 rounded-full typo-button font-play cursor-pointer transition-all"
                  >
                    <WebIcon name="sliders" className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {sortMode === 'alpha'
                        ? isEn
                          ? 'Sorted A → Z'
                          : 'Đang xếp A → Z'
                        : isEn
                          ? 'Alphabetical order'
                          : 'Sắp xếp A → Z'}
                    </span>
                  </button>

                  {pinnedOrderIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playTap();
                        setPinnedOrderIds([]);
                      }}
                      className="banner-control-pill h-8 inline-flex items-center gap-1.5 px-3 rounded-full typo-button font-play cursor-pointer"
                    >
                      <WebIcon name="rotate-ccw" className="w-3.5 h-3.5 shrink-0" />
                      <span>{isEn ? 'Reset order' : 'Khôi phục vị trí'}</span>
                    </button>
                  )}
                </div>

                <span className="typo-caption font-mono text-[var(--text-secondary)]">
                  {filteredMemories.length} {isEn ? 'photos · Click any card to expand' : 'ảnh kỷ niệm · Nhấn thẻ để phóng lớn'}
                </span>
              </div>
            </section>

            {/* 2. LƯỚI ẢNH FLIP EXPANDABLE GRID */}
            <div
              ref={gridScrollRef}
              data-scrollable="true"
              data-no-wheel-horizontal="true"
              style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box' }}
              className="flex-1 w-full max-w-full min-h-0 overflow-y-auto overflow-x-hidden glass-scrollbar px-[10px] pb-[10px]"
            >
              {filteredMemories.length === 0 ? (
                <div className="w-full flex-grow relative min-h-[360px]">
                  <ViewState
                    id="memories-empty-card"
                    variant="empty"
                    icon="camera"
                    title={isEn ? 'No memory photos match the filter.' : 'Không tìm thấy ảnh kỷ niệm phù hợp với bộ lọc.'}
                    description={isEn ? 'Try selecting another company or category.' : 'Hãy thử chọn lại công ty hoặc chủ đề khác.'}
                    actionLabel={isEn ? '↻ Reset filters' : '↻ Đặt lại bộ lọc'}
                    onAction={handleResetFilters}
                  />
                </div>
              ) : (
                <LayoutGroup id="memories-flip-layout-group">
                  <div id="memories-grid" className="memories-flip-grid">
                    {filteredMemories.map((item, idx) => {
                      const companyLabel =
                        MEMORIES_COMPANIES.find((c) => c.id === item.companyId)?.labelVi ||
                        item.companyId ||
                        '';
                      return (
                        <FlipMemoryCard
                          key={item.id}
                          item={item}
                          index={idx}
                          isExpanded={expandedCardId === String(item.id)}
                          isFirst={idx === 0}
                          isEn={isEn}
                          companyLabel={companyLabel}
                          onExpand={setExpandedCardId}
                          onCollapse={() => setExpandedCardId(null)}
                          onMoveToTop={handleMoveToTop}
                          onOpenLightbox={(selectIdx) => setActiveLightboxIdx(selectIdx)}
                        />
                      );
                    })}
                  </div>
                </LayoutGroup>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. LIGHTBOX MODAL VỚI SLIDESHOW & FILMSTRIP THUMBNAILS */}
      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${isEn ? 'View memory photo' : 'Xem ảnh kỷ niệm'}: ${activePhoto.titleVi}`}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-5"
          style={{
            background: 'var(--bg-modal-backdrop)',
            backdropFilter: 'blur(var(--blur-modal, 8px))',
            WebkitBackdropFilter: 'blur(var(--blur-modal, 8px))',
          }}
          onClick={() => {
            setActiveLightboxIdx(null);
            setIsSlideshowPlaying(false);
          }}
        >
          <div
            id="memories-lightbox-card"
            data-element-type="card"
            className="theme-modal-card w-full max-w-6xl max-h-[94vh] overflow-y-auto no-scrollbar rounded-[14px] flex flex-col relative text-left border border-[var(--border-subcard)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Ảnh lớn & Điều khiển */}
            <div
              style={{ borderRadius: 'var(--radius-card, 14px)' }}
              className={cn(
                'relative w-full h-72 sm:h-[460px] md:h-[520px] rounded-[var(--radius-card,14px)] flex items-center justify-center overflow-hidden',
                isDark ? 'bg-[#0B1220]' : 'bg-slate-100'
              )}
            >
              <BlurUpImage
                src={activePhoto.imageUrl}
                alt={activePhoto.titleVi}
                priority="eager"
                variant="contain"
                onReadyChange={(ok) => {
                  if (ok) setIsLightboxImgLoaded(true);
                }}
                className={cn(
                  'w-full h-full object-contain rounded-[inherit] select-none',
                  isLightboxImgLoaded ? 'opacity-100' : 'opacity-95'
                )}
              />
              <div
                className={cn(
                  'absolute inset-0 pointer-events-none',
                  isDark
                    ? 'bg-gradient-to-t from-[#111827] via-transparent to-[#0B1220]/60'
                    : 'bg-gradient-to-t from-slate-900/75 via-transparent to-slate-900/20'
                )}
              />

              {/* Nút lùi */}
              <button
                type="button"
                onClick={() =>
                  setActiveLightboxIdx((prev) =>
                    prev !== null ? (prev > 0 ? prev - 1 : filteredMemories.length - 1) : 0
                  )
                }
                title={isEn ? 'Previous photo (Left arrow)' : 'Ảnh trước (Mũi tên trái)'}
                className="nav-arrow-btn theme-prev-next-btn absolute left-3 top-1/2 -translate-y-1/2 p-3 rounded-full transition-all shadow-lg hover:scale-110 cursor-pointer z-20"
              >
                <WebIcon name="chevron-left" className="w-5 h-5 stroke-[2.5]" />
              </button>

              {/* Nút tới */}
              <button
                type="button"
                onClick={() =>
                  setActiveLightboxIdx((prev) =>
                    prev !== null ? (prev < filteredMemories.length - 1 ? prev + 1 : 0) : 0
                  )
                }
                title={isEn ? 'Next photo (Right arrow)' : 'Ảnh tiếp theo (Mũi tên phải)'}
                className="nav-arrow-btn theme-prev-next-btn absolute right-3 top-1/2 -translate-y-1/2 p-3 rounded-full transition-all shadow-lg hover:scale-110 cursor-pointer z-20"
              >
                <WebIcon name="chevron-right" className="w-5 h-5 stroke-[2.5]" />
              </button>

              {/* Thanh thao tác phía trên */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-20">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#111827]/85 backdrop-blur-md border border-white/20 typo-badge font-mono text-[#E2E8F0]">
                    {(activeLightboxIdx ?? 0) + 1} / {filteredMemories.length}
                  </span>

                  {/* Bật / Tắt Slideshow */}
                  <button
                    type="button"
                    onClick={() => setIsSlideshowPlaying(!isSlideshowPlaying)}
                    title={isSlideshowPlaying ? 'Tạm dừng trình chiếu' : 'Tự động trình chiếu 4s'}
                    className={`px-3 py-1 rounded-full typo-button flex items-center gap-1.5 transition-all cursor-pointer border ${
                      isSlideshowPlaying
                        ? 'bg-emerald-600 text-white border-emerald-500 shadow ring-2 ring-emerald-400/50'
                        : 'ums-surface-btn text-[var(--text-primary)] border-[var(--border-subcard)]'
                    }`}
                  >
                    {isSlideshowPlaying ? (
                      <WebIcon name="pause" className="w-3.5 h-3.5" />
                    ) : (
                      <WebIcon name="play" className="w-3.5 h-3.5" />
                    )}
                    <span>{isSlideshowPlaying ? (isEn ? 'Pause' : 'Tạm dừng') : (isEn ? 'Slideshow' : 'Trình chiếu')}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleShareLink}
                    title={isEn ? 'Copy photo URL' : 'Sao chép link ảnh'}
                    className="ums-surface-btn p-2 rounded-full transition-colors border cursor-pointer"
                  >
                    <WebIcon name="share" className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    aria-label={isEn ? 'Close photo viewer' : 'Đóng trình xem ảnh'}
                    onClick={() => {
                      setActiveLightboxIdx(null);
                      setIsSlideshowPlaying(false);
                    }}
                    title="Đóng (Phím Esc)"
                    className="theme-modal-close p-2 rounded-full transition-colors border cursor-pointer font-bold"
                  >
                    <WebIcon name="cancel" className="w-5 h-5 stroke-[2.5]" />
                  </button>
                </div>
              </div>

              {/* Tiêu đề & Thông tin hiển thị dưới ảnh */}
              <div className="absolute bottom-3 left-4 right-4 flex flex-col gap-1.5 z-20 pointer-events-none">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="typo-badge font-mono tracking-wider text-[#6EE7B7] bg-emerald-950/90 px-3 py-0.5 rounded-full border border-emerald-500/40">
                    {activePhoto.tagVi}
                  </span>
                  <span className="typo-badge font-mono text-[#E2E8F0] bg-[#1F2937]/90 px-3 py-0.5 rounded-full border border-white/15">
                    {activePhoto.year}
                  </span>
                  <span className="typo-badge font-mono capitalize text-[#FCD34D] bg-amber-950/80 px-3 py-0.5 rounded-full border border-amber-500/40">
                    {MEMORIES_COMPANIES.find((c) => c.id === activePhoto.companyId)?.labelVi || activePhoto.companyId}
                  </span>
                </div>
                <h3 className="typo-popup-title text-[#F8FAFC] flex items-center gap-2">
                  <WebIcon name="camera" className="w-5 h-5 shrink-0 text-[#6EE7B7]" />
                  <span>{activePhoto.titleVi}</span>
                </h3>
              </div>
            </div>

            {/* Dải cuộn ảnh thu nhỏ (Filmstrip) */}
            <div
              ref={filmstripRef}
              className="theme-modal-footer w-full flex items-center gap-2 px-4 py-2 overflow-x-auto horizontal-scroll-smooth border-t border-[var(--border-subcard)]/60"
            >
              {filteredMemories.map((thumb, tIdx) => (
                <button
                  key={thumb.id}
                  type="button"
                  onClick={() => setActiveLightboxIdx(tIdx)}
                  className={`w-14 h-10 rounded-[8px] overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                    activeLightboxIdx === tIdx
                      ? 'border-emerald-400 scale-105 shadow-md'
                      : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <LazyFilmstripThumb
                    src={thumb.imageUrl}
                    alt={thumb.titleVi}
                    isActive={activeLightboxIdx === tIdx}
                    isNearActive={
                      activeLightboxIdx !== null && Math.abs(activeLightboxIdx - tIdx) <= 3
                    }
                    filmstripRootRef={filmstripRef}
                  />
                </button>
              ))}
            </div>

            {/* Mô tả chi tiết */}
            <div className="p-4 sm:p-6 flex flex-col gap-4">
              <div className="flex items-center gap-4 typo-caption font-mono text-[var(--text-secondary)] border-b border-[var(--border-subcard)] pb-3 flex-wrap">
                <div className="flex items-center gap-1.5 text-[var(--text-primary)]">
                  <WebIcon name="location" className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{activePhoto.locationVi}</span>
                </div>
                {activePhoto.teamSize && (
                  <div className="flex items-center gap-1.5 text-[var(--color-primary)]">
                    <WebIcon name="users" className="w-3.5 h-3.5" />
                    <span>Quy mô: {activePhoto.teamSize}</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5 text-[var(--text-heading,var(--text-primary))]">
                  <WebIcon name="building" className="w-3.5 h-3.5" />
                  <span>{MEMORIES_COMPANIES.find((c) => c.id === activePhoto.companyId)?.labelVi}</span>
                </div>
              </div>

              <p className="typo-body text-[var(--text-primary)] leading-relaxed m-0">
                {activePhoto.descVi}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemoriesView;
