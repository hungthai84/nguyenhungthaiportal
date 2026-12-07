'use client';

import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { createAnimatedIcon } from '@/components/ui/MotionIcons';
import { WebIcon } from '@/components/ui/WebIcon';

const Sparkles = createAnimatedIcon('sparkles');
import {
  Award,
  Compass,
  Shield,
  Heart,
  Zap,
  BarChart2,
  Copy,
  Star,
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { useLanguage } from '@/context/LanguageContext';
import { evaluateOverallLayoutTypography } from '@/config/typographyScale';
import { VideoBanner } from '@/components/common/VideoBanner';
import { getDefaultBannerVideoConfig } from '@/data/driveBannerDefaults';
import TuViBookCard from '@/components/views/horoscope/TuViBookCard';
import { CompactBannerMenu } from '@/components/ui/CompactBannerMenu';
import { BentoCard } from '@/components/ui/BentoCard';

const HOROSCOPE_CARD_GAP_PX = 10;

// Danh sách chế độ hiệu ứng thẻ & rê chuột chuẩn Bento Studio (đã xóa hiệu ứng gương lóe sáng)
export const HOROSCOPE_CARD_EFFECT_MODES = [
  { id: 'spotlight-3d', label: 'Hiệu ứng: Ánh sáng 3D', labelEn: 'FX: 3D Spotlight' },
  { id: 'float-shadow', label: 'Hiệu ứng: Nổi Khối & Đổ Bóng', labelEn: 'FX: Float & Shadow' },
  { id: 'neon', label: 'Hiệu ứng: Viền Neon', labelEn: 'FX: Neon Border' },
  { id: 'minimal', label: 'Hiệu ứng: Tối Giản', labelEn: 'FX: Minimal' },
] as const;

export type HoroscopeFxModeId = (typeof HOROSCOPE_CARD_EFFECT_MODES)[number]['id'];

interface HoroscopeBentoCardProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'article' | 'div';
  fxMode: HoroscopeFxModeId;
  cardRef?: React.Ref<HTMLElement>;
  disableTilt?: boolean;
  isDarkText?: boolean;
}

/**
 * Component thẻ HoroscopeBentoCard (ủy quyền hoàn toàn cho Single Card Engine: BentoCard):
 * - Kế thừa chuẩn Global Card System (data-card-level, data-card-type, data-card-surface, data-card-elevation)
 * - Bảo toàn đầy đủ 4 chế độ FX riêng của trang Tử Vi (spotlight-3d, float-shadow, neon, minimal)
 * - Loại bỏ hoàn toàn engine trùng lặp IntersectionObserver / mousemove / ripple
 */
const HoroscopeBentoCard: React.FC<HoroscopeBentoCardProps> = ({
  as = 'article',
  className = '',
  fxMode,
  cardRef,
  disableTilt = false,
  isDarkText = false,
  onClick,
  style,
  children,
  ...rest
}) => (
  <BentoCard
    as={as}
    variant="info"
    level={2}
    cardType="information"
    surface="gradient"
    elevation="elevated"
    fxMode={fxMode}
    cardRef={cardRef}
    disableTilt={disableTilt}
    enableTilt={fxMode === 'spotlight-3d' && !disableTilt}
    isDarkText={isDarkText}
    hasRipple
    onClick={onClick}
    data-horoscope-bento="true"
    data-multicolor-bento="true"
    style={style}
    className={cn(
      'horoscope-bento-studio-card bento-studio-border',
      isDarkText ? 'text-gray-950' : 'text-white',
      className
    )}
    {...rest}
  >
    {children}
  </BentoCard>
);

// Tự động quyết định Responsive Bento Card hay Responsive Grid Card theo số lượng & tính đối xứng của sub-card
const resolveAdaptiveCardLayout = (
  subCardCount: number,
  hasAsymmetricFocalCard: boolean
): 'bento' | 'grid' => {
  if (hasAsymmetricFocalCard) return 'bento';
  if (subCardCount <= 1) return 'bento';
  if (subCardCount % 2 === 1 && subCardCount >= 3) return 'bento';
  return 'grid';
};

export interface HoroscopeViewProps {
  currentTheme?: string;
}

export const HOROSCOPE_SLIDES = [
  { idx: 0, label: '1. Sách tử vi & Luận giải', shortLabel: 'Sách tử vi', rawTitle: 'Sách tử vi trong công việc & Hồ sơ bản mệnh' },
  { idx: 1, label: '6 Trụ cột Triết lý lãnh đạo', shortLabel: '6 Trụ cột Triết lý', rawTitle: '6 Trụ Cột Triết Lý Lãnh Đạo & Hành Động' },
];

const ACTION_PHILOSOPHY_CARDS = [
  {
    title: 'Tư Duy Bằng Chiến Lược',
    color: 'text-sky-600 dark:text-sky-400',
    desc: 'Xây dựng tầm nhìn dài hạn, định hình mô hình vận hành bền vững và dự báo chuẩn xác các xu thế chuyển dịch thị trường.',
  },
  {
    title: 'Dẫn Dắt Bằng Dữ Liệu',
    color: 'text-indigo-600 dark:text-indigo-400',
    desc: 'Mọi quyết định, cải tiến và tối ưu hóa quy trình đều dựa trên số liệu thực chứng minh bạch, khách quan và khoa học.',
  },
  {
    title: 'Thấu Cảm Bằng Trái Tim',
    color: 'text-rose-600 dark:text-rose-400',
    desc: 'Đặt trải nghiệm khách hàng và giá trị con người làm trọng tâm, lắng nghe đa chiều và thấu hiểu sâu sắc từng điểm chạm.',
  },
  {
    title: 'Lấy Chân Lý Làm Gốc',
    color: 'text-emerald-600 dark:text-emerald-400',
    desc: 'Mọi quyết sách đều dựa trên sự thật khách quan, dữ liệu minh bạch và giá trị đạo đức bền vững.',
  },
  {
    title: 'Lấy Hành Động Làm Đường',
    color: 'text-amber-600 dark:text-amber-400',
    desc: 'Không dừng lại ở lý thuyết suông; kiên trì thực thi, tối ưu từng quy trình và từng điểm chạm mỗi ngày.',
  },
  {
    title: 'Lấy Kết Quả Làm Thước Đo',
    color: 'text-purple-600 dark:text-purple-400',
    desc: 'Đo lường thành công bằng sự hài lòng của khách hàng (CSAT), hiệu quả chi phí (Cost-to-Serve) và sự trưởng thành của đội ngũ.',
  },
];

export const HoroscopeView: React.FC<HoroscopeViewProps> = React.memo(() => {
  const { showToast } = useToast();
  const { language, t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();

  // Trạng thái chế độ hiệu ứng Bento Studio (Ánh sáng 3D / Nổi khối / Viền Neon / Tối giản)
  const [fxIndex, setFxIndex] = useState<number>(0);
  const currentFx = HOROSCOPE_CARD_EFFECT_MODES[fxIndex];

  const cycleCardEffectMode = useCallback(() => {
    SoundEngine.playTap();
    setFxIndex((prev) => {
      const next = (prev + 1) % HOROSCOPE_CARD_EFFECT_MODES.length;
      showToast(`Đã bật ${HOROSCOPE_CARD_EFFECT_MODES[next].label}`);
      return next;
    });
  }, [showToast]);

  const copySnippet = useCallback(
    (text: string) => {
      SoundEngine.playTap();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      } else {
        const tempInput = document.createElement('textarea');
        tempInput.value = text;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
      showToast(`Đã sao chép: ${text}`);
    },
    [showToast]
  );

  // Active Card State: 0..5 (6 main cards arranged horizontally with 10px gap, centered like HomeView)
  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [carouselMetrics, setCarouselMetrics] = useState<{
    containerWidth: number;
    cardWidth: number;
    alignLeftOffset: number;
  }>(() => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const fallbackCardW = vw < 640 ? Math.max(260, vw - 16) : Math.min(1050, Math.max(260, vw - 32));
    const resolvedCardW = Math.min(vw, fallbackCardW);
    return {
      containerWidth: vw,
      cardWidth: resolvedCardW,
      alignLeftOffset: Math.max(0, Math.round((vw - resolvedCardW) / 2)),
    };
  });
  const activeCardIndexRef = useRef<number>(0);
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState<boolean>(false);
  const horoscopeBannerVideo = getDefaultBannerVideoConfig('horoscope');
  const filterMenuRef = useRef<HTMLDivElement | null>(null);
  const horoscopeContainerRef = useRef<HTMLDivElement>(null);
  const horoscopeCard1Ref = useRef<HTMLElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const rafLayoutRef = useRef<number | null>(null);

  useEffect(() => {
    activeCardIndexRef.current = activeCardIndex;
  }, [activeCardIndex]);

  useEffect(() => {
    return () => {
      if (rafLayoutRef.current) window.cancelAnimationFrame(rafLayoutRef.current);
    };
  }, []);

  // Đo kích thước khung nhìn và đồng bộ chính xác mép trái + chiều rộng theo Header / Footer (#app-header / #app-footer)
  useEffect(() => {
    const container = horoscopeContainerRef.current;
    if (!container) return;

    const measureCarousel = () => {
      const containerRect = container.getBoundingClientRect();
      const docW = document.documentElement.clientWidth || window.innerWidth || 1000;
      const containerW = Math.max(260, Math.round(containerRect.width || docW));
      const rawTargetW = getComputedStyle(document.documentElement)
        .getPropertyValue('--main-card-target-w')
        .trim();
      const parsedTargetW = Number.parseFloat(rawTargetW);
      const targetMaxW = Number.isFinite(parsedTargetW) && parsedTargetW > 300 ? parsedTargetW : 1050;
      const fallbackW =
        docW < 640
          ? Math.max(260, docW - 16)
          : Math.min(targetMaxW, Math.max(260, docW - 32));
      const anchorEl =
        document.getElementById('app-header') ||
        document.getElementById('app-footer');
      const anchorRect = anchorEl ? anchorEl.getBoundingClientRect() : null;
      const hasValidAnchor = Boolean(anchorRect && anchorRect.width > 240);
      const resolvedCardW = Math.max(
        260,
        Math.min(containerW, hasValidAnchor && anchorRect ? Math.round(anchorRect.width) : fallbackW)
      );
      const alignLeftOffset =
        hasValidAnchor && anchorRect
          ? Math.max(0, Math.round(anchorRect.left - containerRect.left))
          : Math.max(0, Math.round((containerW - resolvedCardW) / 2));

      setCarouselMetrics((prev) =>
        prev.containerWidth === containerW &&
        prev.cardWidth === resolvedCardW &&
        prev.alignLeftOffset === alignLeftOffset
          ? prev
          : { containerWidth: containerW, cardWidth: resolvedCardW, alignLeftOffset }
      );
    };

    measureCarousel();
    const rafId = window.requestAnimationFrame(measureCarousel);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(measureCarousel);
      ro.observe(container);
      const viewportEl = document.getElementById('global-content-viewport');
      const headerEl = document.getElementById('app-header');
      const footerEl = document.getElementById('app-footer');
      if (viewportEl) ro.observe(viewportEl);
      if (headerEl) ro.observe(headerEl);
      if (footerEl) ro.observe(footerEl);
    }
    window.addEventListener('resize', measureCarousel, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measureCarousel);
    };
  }, []);

  const rightPeekSpacePx = Math.max(
    0,
    carouselMetrics.containerWidth - (carouselMetrics.alignLeftOffset + carouselMetrics.cardWidth)
  );
  const trackOffsetX =
    carouselMetrics.alignLeftOffset - activeCardIndex * (carouselMetrics.cardWidth + HOROSCOPE_CARD_GAP_PX);
  const canShowSidePeek =
    carouselMetrics.alignLeftOffset - HOROSCOPE_CARD_GAP_PX >= 24 &&
    rightPeekSpacePx - HOROSCOPE_CARD_GAP_PX >= 24;

  // Horoscope Main Card Style (Tách 6 card chính theo chiều ngang cách nhau 10px, cố định nằm ở center khi chuyển card)
  const horoscopeMainCardStyle: React.CSSProperties = useMemo(
    () => ({
      width: `${carouselMetrics.cardWidth}px`,
      minWidth: `${carouselMetrics.cardWidth}px`,
      maxWidth: `${carouselMetrics.cardWidth}px`,
      flex: '0 0 auto',
      height: '100%',
      minHeight: '0px',
      maxHeight: '100%',
      margin: '0px',
      padding: 'var(--main-card-padding, 20px)',
      gap: '15px',
      borderRadius: 'var(--radius-global, var(--radius-main, 14px))',
      boxSizing: 'border-box',
    }),
    [carouselMetrics.cardWidth]
  );

  const scrollToHoroscopeCard = useCallback(
    (targetIdx: number, _smooth = true, _forcedDirection?: 1 | -1) => {
      const count = HOROSCOPE_SLIDES.length;
      const clamped = Math.max(0, Math.min(count - 1, targetIdx));
      activeCardIndexRef.current = clamped;
      setActiveCardIndex(clamped);

      if (rafLayoutRef.current) window.cancelAnimationFrame(rafLayoutRef.current);
      rafLayoutRef.current = window.requestAnimationFrame(() => {
        evaluateOverallLayoutTypography(document.getElementById('global-content-viewport'));
      });
    },
    []
  );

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
        if (dx < 0 && activeCardIndexRef.current < HOROSCOPE_SLIDES.length - 1) {
          SoundEngine.playTap();
          scrollToHoroscopeCard(activeCardIndexRef.current + 1, true, 1);
        } else if (dx > 0 && activeCardIndexRef.current > 0) {
          SoundEngine.playTap();
          scrollToHoroscopeCard(activeCardIndexRef.current - 1, true, -1);
        }
      }
    },
    [scrollToHoroscopeCard]
  );

  // Interactive 18-page TuViBookCard open/expand & MP3 playback state
  const [isTuViBookOpen, setIsTuViBookOpen] = useState<boolean>(false);
  const [isTuViMp3Playing, setIsTuViMp3Playing] = useState<boolean>(false);
  const [closeBookSignal, setCloseBookSignal] = useState<number>(0);
  const isTuViExpanded = isTuViBookOpen || isTuViMp3Playing;

  useEffect(() => {
    if (activeCardIndex !== 0 && isTuViExpanded) {
      setIsTuViBookOpen(false);
      setIsTuViMp3Playing(false);
      setCloseBookSignal((prev) => prev + 1);
    }
  }, [activeCardIndex, isTuViExpanded]);

  // Sync active slide changes with parent App.tsx
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('app:slide-changed', {
        detail: { tabIndex: 10, slide: activeCardIndex },
      })
    );
  }, [activeCardIndex]);

  // Listen to external slide change events from App.tsx (e.g. footer navigation)
  useEffect(() => {
    const handleExternalSlide = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail && (detail.tabIndex === undefined || detail.tabIndex === 10) && typeof detail.slide === 'number') {
        const target = Math.max(0, Math.min(HOROSCOPE_SLIDES.length - 1, detail.slide));
        scrollToHoroscopeCard(target, true);
      }
    };
    window.addEventListener('app:set-slide', handleExternalSlide);
    return () => window.removeEventListener('app:set-slide', handleExternalSlide);
  }, [scrollToHoroscopeCard]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterMenuRef.current && !filterMenuRef.current.contains(event.target as Node)) {
        setIsFilterDropdownOpen(false);
      }
    };
    if (isFilterDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isFilterDropdownOpen]);

  const handlePrevHoroscopeCard = useCallback(() => {
    if (activeCardIndexRef.current <= 0) return;
    SoundEngine.playTap();
    scrollToHoroscopeCard(activeCardIndexRef.current - 1, true, -1);
  }, [scrollToHoroscopeCard]);

  const handleNextHoroscopeCard = useCallback(() => {
    if (activeCardIndexRef.current >= HOROSCOPE_SLIDES.length - 1) return;
    SoundEngine.playTap();
    scrollToHoroscopeCard(activeCardIndexRef.current + 1, true, 1);
  }, [scrollToHoroscopeCard]);

  // Keyboard navigation Left/Right through 6 horizontal cards
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFilterDropdownOpen) {
        setIsFilterDropdownOpen(false);
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevHoroscopeCard();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextHoroscopeCard();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFilterDropdownOpen, handlePrevHoroscopeCard, handleNextHoroscopeCard]);

  // =========================================================================
  // HERO BANNER TRANG TỬ VI
  // =========================================================================
  const renderHeroBanner = () => (
    <motion.section
      id="horoscope-hero-banner"
      data-element-name="Banner card"
      data-element-type="banner-card"
      data-element-page="horoscope"
      data-section-card="true"
      data-has-compact-menu="true"
      initial={{ opacity: 0, y: -15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="banner-card hero-banner group w-full max-w-full min-h-[140px] h-auto lg:h-[164px] lg:min-h-[164px] lg:max-h-[164px] mx-auto rounded-[var(--radius-banner,14px)] overflow-visible relative border text-[var(--text-primary)] shrink-0 flex flex-col justify-between gap-2 p-[15px] z-30 transition-all duration-300"
      style={{
        padding: '15px',
        width: '100%',
        maxWidth: '100%',
        borderRadius: 'var(--radius-banner, 14px)',
      }}
    >
      <div
        id="horoscope-hero-banner-bg"
        className="project-detail-banner-media absolute inset-0 z-0 rounded-[inherit] overflow-hidden pointer-events-none"
      >
        <VideoBanner
          videoId={horoscopeBannerVideo.videoId}
          title={horoscopeBannerVideo.title}
          className="rounded-[inherit]"
        />
      </div>
      <div className="project-detail-banner-scrim absolute inset-0 pointer-events-none rounded-[inherit] z-0" />

      <div
        id="horoscope-hero-banner-header"
        className="banner-header-row relative z-10 flex items-center justify-between gap-2 w-full min-w-0"
      >
        <div className="card-header-sync flex items-center gap-2 min-w-0" style={{ color: 'var(--text-link, var(--color-primary))' }}>
          <WebIcon name="compass" className="w-5 h-5 shrink-0" />
          <h1
            id="horoscope-hero-banner-title"
            className="typo-h3 card-title-synced font-play not-italic tracking-tight truncate m-0"
            data-card-title="true"
            style={{
              textTransform: 'none',
              fontStyle: 'normal',
              transform: 'none',
            }}
          >
            Bản đồ tử vi
          </h1>
        </div>

        <p
          id="horoscope-hero-banner-quote"
          className="banner-quote typo-h3 font-handwriting font-quote not-italic font-semibold select-none text-left sm:text-right sm:ml-auto whitespace-normal break-words overflow-visible max-w-full sm:max-w-[65%]"
          style={{
            color: 'var(--text-secondary)',
            fontFamily: "var(--font-quote, 'Dancing Script', cursive)",
            fontWeight: 600,
            fontStyle: 'normal',
          }}
        >
          &quot;Khai mở vận mệnh, kiến tạo lộ trình công danh bền vững ♡&quot;
        </p>

        <CompactBannerMenu
          id="horoscope-compact-menu-btn"
          label="Điều khiển"
          ariaLabel="Bộ lọc thẻ phân tích tử vi"
          activeCount={activeCardIndex > 0 ? 1 : 0}
        >
          {(closeMenu) => (
            <>
              <div className="flex flex-col gap-1">
                <span className="typo-label text-[var(--text-muted)] px-1">
                  Bộ lọc thẻ phân tích
                </span>
                {HOROSCOPE_SLIDES.map((slide) => {
                  const isCurrent = activeCardIndex === slide.idx;
                  return (
                    <button
                      key={slide.idx}
                      type="button"
                      data-selected={isCurrent ? 'true' : 'false'}
                      onClick={() => {
                        SoundEngine.playPop();
                        scrollToHoroscopeCard(slide.idx, true);
                        closeMenu();
                        showToast(
                          language === 'en'
                            ? `Switched to ${t(slide.label)}`
                            : `Đã chuyển sang ${slide.label}`
                        );
                      }}
                      className="theme-dropdown-option flex items-center justify-between w-full px-3 py-1.5 rounded-[14px] typo-nav font-play text-left transition-all cursor-pointer"
                    >
                      <span className="truncate">{slide.label}</span>
                      {isCurrent && <WebIcon name="check" className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  cycleCardEffectMode();
                  closeMenu();
                }}
                className="banner-control-pill w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full typo-button font-play cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <span className="truncate">{currentFx.label}</span>
              </button>

              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border-subcard)]">
                <span className="banner-control-pill inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full typo-badge font-play">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  Giáp Tý 1984 · Hải Trung Kim
                </span>
                <span className="banner-control-pill inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full typo-badge font-play">
                  Đoài (Kim) · Kim Tứ Cục
                </span>
              </div>
            </>
          )}
        </CompactBannerMenu>
      </div>

      {/* Vùng Điều Khiển Dưới Banner: Bộ lọc danh mục chuyển thẻ + Chuyển hiệu ứng Bento Studio + Badges */}
      <div
        id="horoscope-hero-banner-controls"
        className="banner-desktop-controls relative z-30 flex flex-wrap items-center justify-between gap-2.5 mt-auto"
        ref={filterMenuRef}
      >
        <div className="flex flex-wrap items-center gap-2 max-w-full min-w-0">
          <div className="relative inline-block text-left max-w-full min-w-0">
            <button
              id="horoscope-filter-toggle-btn"
              type="button"
              onClick={() => {
                SoundEngine.playTap();
                setIsFilterDropdownOpen((prev) => !prev);
              }}
              className="banner-control-pill h-9 inline-flex items-center gap-2 px-3.5 py-0 rounded-full transition-colors cursor-pointer typo-button font-play group max-w-full min-w-0"
              title="Bộ lọc tử vi"
              aria-label="Bộ lọc tử vi"
              aria-expanded={isFilterDropdownOpen}
              aria-haspopup="listbox"
            >
              <WebIcon
                name="sliders"
                className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0"
              />
              <span className="shrink-0">Bộ lọc tử vi</span>
              <span className="banner-count-pill px-2 py-0.5 rounded-full typo-badge font-mono truncate max-w-[140px]">
                {HOROSCOPE_SLIDES[activeCardIndex]?.label || HOROSCOPE_SLIDES[0].label}
              </span>
              <WebIcon
                name="chevron-down"
                className={cn(
                  'w-3.5 h-3.5 text-amber-600 dark:text-amber-400 transition-transform duration-200 shrink-0',
                  isFilterDropdownOpen && 'rotate-180'
                )}
              />
            </button>

            <AnimatePresence>
              {isFilterDropdownOpen && (
                <motion.div
                  id="horoscope-filter-listbox"
                  data-element-type="card"
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  role="listbox"
                  className="banner-dropdown-menu dropdown-menu-enter absolute left-0 top-[calc(100%+8px)] w-max min-w-[14rem] max-w-full rounded-[14px] p-2 z-50 flex flex-col gap-1"
                >
                  <div className="px-2.5 py-1 typo-label text-[var(--text-muted)] tracking-wider border-b border-[var(--border-subcard)] mb-1">
                    Bộ lọc thẻ phân tích
                  </div>
                  {HOROSCOPE_SLIDES.map((slide) => {
                    const isCurrent = activeCardIndex === slide.idx;
                    return (
                      <button
                        key={slide.idx}
                        type="button"
                        data-selected={isCurrent ? 'true' : 'false'}
                        onClick={() => {
                          SoundEngine.playPop();
                          scrollToHoroscopeCard(slide.idx, true);
                          setIsFilterDropdownOpen(false);
                          showToast(
                            language === 'en'
                              ? `Switched to ${t(slide.label)}`
                              : `Đã chuyển sang ${slide.label}`
                          );
                        }}
                        className="theme-dropdown-option flex items-center justify-between w-full px-3 py-2 rounded-[14px] typo-nav font-play text-left transition-all cursor-pointer"
                      >
                        <span>{slide.label}</span>
                        {isCurrent && <WebIcon name="check" className="w-3.5 h-3.5 text-white shrink-0" />}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Nút chuyển đổi 4 chế độ hiệu ứng Bento Studio (Spotlight 3D / Nổi khối / Neon / Tối giản) */}
          <button
            id="horoscope-fx-mode-btn"
            type="button"
            onClick={cycleCardEffectMode}
            title="Đổi hiệu ứng thẻ & rê chuột"
            className="banner-control-pill h-9 inline-flex items-center gap-1.5 px-3.5 py-0 rounded-full transition-colors cursor-pointer typo-button font-bold font-play"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400 shrink-0" />
            <span className="truncate">{currentFx.label}</span>
          </button>
        </div>

        {/* Badges thông tin bản mệnh */}
        <div className="hidden sm:flex items-center gap-2 shrink-0 flex-wrap">
          <span className="banner-control-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full typo-badge font-play">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            Giáp Tý 1984 · Hải Trung Kim
          </span>
          <span className="banner-control-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full typo-badge font-play">
            Đoài (Kim) · Kim Tứ Cục
          </span>
        </div>
      </div>
    </motion.section>
  );

  // =========================================================================
  // CARD 6: 6. LUẬN GIẢI LÁ SỐ TỬ VI (XẾP THEO CHIỀU NGANG VỚI CARD 1)
  // =========================================================================
  const renderCard6LuanGiaiContent = () => (
    <>
      {isTuViExpanded && (
        <div className="absolute top-3 right-3 z-35 flex items-center justify-end w-full pointer-events-none px-3">
          <button
            id="horoscope-card-6-close-btn"
            type="button"
            onClick={() => {
              SoundEngine.playTap();
              setCloseBookSignal((prev) => prev + 1);
              setIsTuViBookOpen(false);
              setIsTuViMp3Playing(false);
            }}
            className="pointer-events-auto px-3.5 py-1.5 rounded-full typo-btn font-semibold bg-amber-500/85 text-slate-950 backdrop-blur-md shadow-lg border border-white/30 hover:bg-amber-400 transition-colors cursor-pointer shrink-0"
          >
            Đóng sách
          </button>
        </div>
      )}

      <div className="w-full flex-1 min-h-0 flex flex-col items-center justify-center min-w-0 relative overflow-hidden">
        <TuViBookCard
          fitToHeight
          isActive={activeCardIndex === 0}
          onBookOpenChange={setIsTuViBookOpen}
          onMp3PlayingChange={setIsTuViMp3Playing}
          closeSignal={closeBookSignal}
        />
      </div>
    </>
  );

  // Quick Header Action helper to jump back to Sách tử vi or step Prev/Next between cards
  const renderCardHeaderQuickNav = (slideNumber: number) => {
    const currentIdx = slideNumber - 1;
    return (
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            SoundEngine.playTap();
            scrollToHoroscopeCard(0, true, -1);
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full typo-badge font-semibold border border-[var(--border-subcard)] bg-[var(--bg-subcard)] text-[var(--text-secondary)] hover:text-[var(--text-heading)] transition-colors cursor-pointer"
          title="Quay lại 1. Sách tử vi & Luận giải"
        >
          <span>← 1. Sách tử vi</span>
        </button>
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            disabled={currentIdx <= 0}
            onClick={() => {
              SoundEngine.playTap();
              scrollToHoroscopeCard(currentIdx - 1, true, -1);
            }}
            className="w-7 h-7 rounded-full border border-[var(--border-subcard)] bg-[var(--bg-subcard)] text-[var(--text-secondary)] hover:text-[var(--text-heading)] disabled:opacity-40 flex items-center justify-center transition-colors cursor-pointer"
            title="Thẻ trước"
            aria-label="Thẻ trước"
          >
            <WebIcon name="chevron-left" className="w-3.5 h-3.5" />
          </button>
          <span className="typo-badge px-2 py-0.5 rounded-full font-mono tabular-nums border border-[var(--border-subcard)] bg-[var(--bg-subcard)] text-[var(--text-secondary)]">
            {slideNumber}/{HOROSCOPE_SLIDES.length}
          </span>
          <button
            type="button"
            disabled={currentIdx >= HOROSCOPE_SLIDES.length - 1}
            onClick={() => {
              SoundEngine.playTap();
              scrollToHoroscopeCard(currentIdx + 1, true, 1);
            }}
            className="w-7 h-7 rounded-full border border-[var(--border-subcard)] bg-[var(--bg-subcard)] text-[var(--text-secondary)] hover:text-[var(--text-heading)] disabled:opacity-40 flex items-center justify-center transition-colors cursor-pointer"
            title="Thẻ tiếp theo"
            aria-label="Thẻ tiếp theo"
          >
            <WebIcon name="chevron-right" className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  };

  // =========================================================================
  // MAIN CARD 2: 6 TRỤ CỘT TRIẾT LÝ LÃNH ĐẠO & HÀNH ĐỘNG
  // =========================================================================
  const renderCardPillarsTrietLy = () => {
    const isActive = activeCardIndex === 1;
    const pillarTemplates = [
      {
        // 01: Mẫu Thẻ 19 (Sky-500 via Blue-600 to Indigo-800)
        bg: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 50%, #3730a3 100%)',
        isDarkText: false,
        icon: <Compass className="lucide shrink-0 w-5 h-5 text-yellow-300" />,
        titleClass: 'text-white',
        descClass: 'text-sky-100/95',
        badgeClass: 'bg-white/15 text-yellow-200 border-white/20',
        footerLabel: 'Tầm nhìn 3–5 năm • Kiến trúc bền vững',
      },
      {
        // 02: Mẫu Thẻ 9 / Thẻ 73 (Slate-900 via Indigo-900 to Violet-950 + Mini Bar Chart)
        bg: 'linear-gradient(135deg, #312e81 0%, #4c1d95 52%, #0f172a 100%)',
        isDarkText: false,
        icon: <BarChart2 className="lucide shrink-0 w-5 h-5 text-cyan-300" />,
        titleClass: 'text-white',
        descClass: 'text-indigo-100/95',
        badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
        footerLabel: '100% Data-Driven • Minh bạch thực chứng',
      },
      {
        // 03: Mẫu Thẻ 10 (Rose-600 via Pink-700 to Purple-900)
        bg: 'linear-gradient(135deg, #e11d48 0%, #be185d 52%, #581c87 100%)',
        isDarkText: false,
        icon: <Heart className="lucide shrink-0 w-5 h-5 text-rose-200" />,
        titleClass: 'text-white',
        descClass: 'text-rose-100/95',
        badgeClass: 'bg-white/15 text-rose-200 border-white/20',
        footerLabel: 'Lắng nghe đa chiều • Thấu cảm từng điểm chạm',
      },
      {
        // 04: Mẫu Thẻ 16 (Emerald-800 via Teal-900 to Gray-900)
        bg: 'linear-gradient(135deg, #065f46 0%, #134e4a 52%, #111827 100%)',
        isDarkText: false,
        icon: <Shield className="lucide shrink-0 w-5 h-5 text-emerald-400" />,
        titleClass: 'text-white',
        descClass: 'text-emerald-100/90',
        badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
        footerLabel: 'Chính trực khách quan • Giá trị đạo đức gốc',
      },
      {
        // 05: Mẫu Thẻ 5 (Cập Nhật Siêu Tốc: Amber-400 via Orange-500 to Orange-600 + text-gray-950)
        bg: 'linear-gradient(135deg, #fbbf24 0%, #f97316 52%, #ea580c 100%)',
        isDarkText: true,
        icon: <Zap className="lucide shrink-0 w-5 h-5 text-gray-950" />,
        titleClass: 'text-gray-950',
        descClass: 'text-gray-900/90 font-medium',
        badgeClass: 'bg-gray-950/15 text-gray-950 border-gray-950/20',
        footerLabel: 'Thực thi quyết liệt • Tối ưu mỗi ngày',
      },
      {
        // 06: Mẫu Thẻ 22 (Đánh Giá Khách Hàng: Fuchsia-700 to Purple-950 + 5 Stars)
        bg: 'linear-gradient(135deg, #a21caf 0%, #6b21a8 52%, #3b0764 100%)',
        isDarkText: false,
        icon: <Award className="lucide shrink-0 w-5 h-5 text-amber-300" />,
        titleClass: 'text-white',
        descClass: 'text-fuchsia-100/95',
        badgeClass: 'bg-amber-400/20 text-amber-300 border-amber-300/30',
        footerLabel: 'Thước đo: CSAT • Cost-to-Serve • Đội ngũ',
      },
    ];

    return (
      <section
        id="horoscope-card-pillars"
        data-element-name="Card chính 6 Trụ Cột Triết Lý Lãnh Đạo & Hành Động"
        data-element-type="card"
        data-main-card="true"
        data-card-level="1"
        data-card-type="hero"
        data-card-surface="glass"
        data-card-elevation="floating"
        data-card-interaction="static"
        data-active-slide={isActive ? 'true' : 'false'}
        data-floating-surface="main"
        data-shell-surface="main"
        data-element-page="horoscope"
        data-element-parent="horoscope-cards-track"
        onClickCapture={(e) => {
          if (!isActive) {
            e.preventDefault();
            e.stopPropagation();
            SoundEngine.playTap();
            scrollToHoroscopeCard(1, true);
          }
        }}
        style={horoscopeMainCardStyle}
        className={cn(
          'page-main-card floating-glass-surface floating-surface--main relative z-10 shrink-0 flex flex-col justify-start p-[15px] gap-[15px] rounded-[var(--radius-global,var(--radius-main,14px))] overflow-y-auto overflow-x-hidden no-scrollbar font-play text-left select-none box-border transition-opacity duration-200',
          isActive ? 'opacity-100' : 'cursor-pointer opacity-45 hover:opacity-80'
        )}
      >
        <div className="w-full flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subcard)] shrink-0 min-w-0 max-w-full">
          <div className="card-header-sync inline-flex items-center gap-2 text-amber-600 dark:text-amber-400 min-w-0 flex-1">
            <WebIcon
              name="sparkles"
              size={16}
              className="w-[16px] h-[16px] shrink-0 card-title-icon text-amber-600 dark:text-amber-400"
              style={{ width: '16px', height: '16px' }}
            />
            <h3
              className="card-title card-title-synced typo-h3 font-play font-bold tracking-tight text-amber-600 dark:text-amber-400 truncate m-0"
              data-card-title="true"
            >
              6 Trụ Cột Triết Lý Lãnh Đạo &amp; Hành Động
            </h3>
          </div>
          {renderCardHeaderQuickNav(2)}
        </div>

        <div
          id="horoscope-card-pillars-grid"
          data-element-name="Lưới nội dung Tử vi main card 4"
          data-element-parent="horoscope-card-pillars"
          data-card-layout={resolveAdaptiveCardLayout(ACTION_PHILOSOPHY_CARDS.length, false)}
          data-subcard-count={ACTION_PHILOSOPHY_CARDS.length}
          className="w-full max-w-full min-w-0 flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 lg:grid-rows-2 items-stretch gap-[15px] p-0 bg-transparent border-0 shadow-none outline-none box-border"
        >
          {ACTION_PHILOSOPHY_CARDS.map((card, idx) => {
            const tpl = pillarTemplates[idx % pillarTemplates.length];
            return (
              <HoroscopeBentoCard
                key={idx}
                fxMode={currentFx.id}
                isDarkText={tpl.isDarkText}
                onClick={() => showToast(`Trụ cột 0${idx + 1}: ${card.title}`)}
                style={{
                  background: tpl.bg,
                  padding: '15px',
                }}
                className="flex flex-col justify-between gap-3 w-full h-full min-h-0 min-w-0 text-left cursor-pointer"
              >
                <div className="relative z-10 w-full flex flex-col gap-2.5 min-w-0">
                  <div
                    className={cn(
                      'pb-2.5 border-b flex items-center justify-between gap-2',
                      tpl.isDarkText ? 'border-gray-950/15' : 'border-white/15'
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {tpl.icon}
                      <h4
                        className={cn(
                          'text-base sm:text-lg font-play font-bold tracking-tight break-words leading-snug m-0',
                          tpl.titleClass
                        )}
                        data-subcard-title="true"
                      >
                        {card.title}
                      </h4>
                    </div>
                    <span
                      className={cn(
                        'text-xs font-mono tabular-nums font-bold px-2.5 py-0.5 rounded-full border shrink-0',
                        tpl.badgeClass
                      )}
                    >
                      0{idx + 1}
                    </span>
                  </div>

                  {idx === 5 && (
                    <div className="flex items-center gap-1 text-amber-300">
                      {[...Array(5)].map((_, sIdx) => (
                        <Star key={sIdx} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  )}

                  <p className={cn('text-xs sm:text-sm leading-relaxed text-left break-words m-0', tpl.descClass)}>
                    {card.desc}
                  </p>
                </div>

                <div
                  className={cn(
                    'relative z-10 pt-2.5 border-t flex items-center justify-between typo-overline font-bold uppercase tracking-wider',
                    tpl.isDarkText ? 'border-gray-950/15 text-gray-950' : 'border-white/15 text-white/80'
                  )}
                >
                  <span className="truncate">{tpl.footerLabel}</span>
                  {idx === 1 && (
                    <div className="flex items-end gap-1 h-4 shrink-0 ml-2">
                      <span className="w-1.5 bg-cyan-400/50 rounded-t h-2" />
                      <span className="w-1.5 bg-cyan-400/75 rounded-t h-3" />
                      <span className="w-1.5 bg-cyan-300 rounded-t h-4" />
                    </div>
                  )}
                </div>
              </HoroscopeBentoCard>
            );
          })}
        </div>

        {/* Câu nói hay bên dưới Card 4 -> Mẫu Thẻ 51 (Trích Dẫn Truyền Cảm Hứng Tương Tác) */}
        <HoroscopeBentoCard
          as="div"
          id="horoscope-card-pillars-quote"
          fxMode={currentFx.id}
          disableTilt
          style={{
            background: 'linear-gradient(135deg, #5b21b6 0%, #4c1d95 48%, #0f172a 100%)',
            padding: '14px 16px',
          }}
          className="shrink-0 w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 box-border"
        >
          <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex items-start sm:items-center gap-3 min-w-0 flex-1">
            <span className="typo-badge font-bold uppercase tracking-wider text-amber-300 bg-amber-400/15 border border-amber-400/30 px-2.5 py-1 rounded-full shrink-0">
              Triết Lý Lãnh Đạo
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-play font-bold italic text-white leading-snug m-0">
                “Lãnh đạo bền vững không đến từ uy quyền áp đặt, mà từ tầm nhìn sáng rõ, dữ liệu minh bạch, trái tim thấu cảm và kỷ luật hành động nhất quán mỗi ngày.”
              </p>
              <span className="typo-caption font-bold text-amber-300 mt-0.5 block">
                — Triết lý lãnh đạo · Nguyễn Hùng Thái
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              copySnippet(
                '“Lãnh đạo bền vững không đến từ uy quyền áp đặt, mà từ tầm nhìn sáng rõ, dữ liệu minh bạch, trái tim thấu cảm và kỷ luật hành động nhất quán mỗi ngày.” — Triết lý lãnh đạo · Nguyễn Hùng Thái'
              )
            }
            className="relative z-10 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-gray-200 transition-colors cursor-pointer shrink-0 self-end sm:self-center"
            title="Sao chép câu nói"
          >
            <Copy className="w-4 h-4" />
          </button>
        </HoroscopeBentoCard>
      </section>
    );
  };

  // =========================================================================
  // CARD 1: BANNER + SÁCH TỬ VI TRONG CÔNG VIỆC (FULL DƯỚI BANNER)
  // =========================================================================
  const renderCard1HoSoVaLuanGiaiMainCard = () => {
    const isActive = activeCardIndex === 0;
    return (
      <section
        id="horoscope-card-1"
        ref={horoscopeCard1Ref}
        data-element-name="Thẻ main chính tử vi 1"
        data-element-type="card"
        data-main-card="true"
        data-card-level="1"
        data-card-type="hero"
        data-card-surface="glass"
        data-card-elevation="floating"
        data-card-interaction="static"
        data-active-slide={isActive ? 'true' : 'false'}
        data-floating-surface="main"
        data-shell-surface="main"
        data-element-page="horoscope"
        data-element-parent="horoscope-cards-track"
        onClickCapture={(e) => {
          if (!isActive) {
            e.preventDefault();
            e.stopPropagation();
            SoundEngine.playTap();
            scrollToHoroscopeCard(0, true);
          }
        }}
        style={horoscopeMainCardStyle}
        className={cn(
          'page-main-card floating-glass-surface floating-surface--main relative z-10 shrink-0 flex flex-col justify-start p-[15px] gap-[15px] rounded-[var(--radius-global,var(--radius-main,14px))] overflow-hidden no-scrollbar font-play text-left select-none box-border transition-opacity duration-200',
          isActive ? 'opacity-100' : 'cursor-pointer opacity-45 hover:opacity-80'
        )}
      >
        {renderHeroBanner()}

        {/* SÁCH TỬ VI NẰM GỌN TRONG KHÔNG GIAN THẺ CHÍNH Ở MỌI KÍCH THƯỚC */}
        <div
          id="horoscope-row-1-horizontal"
          data-card-layout="bento"
          data-subcard-count={1}
          data-book-expanded={isTuViExpanded ? 'true' : 'false'}
          className="relative z-10 w-full max-w-full min-w-0 flex-1 min-h-0 h-full grid grid-cols-1 grid-rows-[minmax(0,1fr)] gap-[15px] p-0 items-stretch bg-transparent box-border overflow-hidden"
          style={{ gap: '15px', padding: '0px', background: 'transparent', width: '100%', height: '100%', minHeight: 0, maxHeight: '100%', flex: '1 1 0%' }}
        >
          <HoroscopeBentoCard
            id="horoscope-card-6"
            data-element-name="Card tử vi 6"
            data-element-type="card"
            data-section-card="true"
            data-element-page="horoscope"
            data-element-parent="horoscope-card-1"
            data-expanded={isTuViExpanded ? 'true' : 'false'}
            fxMode={currentFx.id}
            disableTilt
            style={{
              background: 'linear-gradient(135deg, #1e1b4b 0%, #0f172a 55%, #172554 100%)',
              padding: '5px',
              gap: '0px',
              height: '100%',
              minHeight: 0,
              maxHeight: '100%',
            }}
            className="w-full h-full min-h-0 max-h-full min-w-0 col-span-full flex flex-col justify-between gap-0 p-[5px] overflow-hidden box-border text-left"
          >
            {renderCard6LuanGiaiContent()}
          </HoroscopeBentoCard>
        </div>
      </section>
    );
  };

  return (
    <div
      id="horoscope-page-shell"
      data-fx={currentFx.id}
      className="horoscope-bento-root relative w-full max-w-full min-w-0 h-full flex-1 flex flex-col items-center justify-start min-h-0 overflow-hidden bg-transparent"
    >
      {/* Toàn bộ CSS hiệu ứng thẻ & rê chuột chuẩn Bento Studio (Spotlight 3D, Float Shadow, Neon, Minimal, Ripple) */}
      <style>{`
        .horoscope-bento-studio-card {
          border-radius: 12px !important;
          --mx: 50%;
          --my: 50%;
          --rx: 0deg;
          --ry: 0deg;
          position: relative;
          overflow: hidden;
          transform-style: preserve-3d;
          box-shadow:
            0 12px 26px -8px rgba(0, 0, 0, 0.48),
            0 4px 12px -3px rgba(0, 0, 0, 0.32),
            inset 0 1px 0 rgba(255, 255, 255, 0.14) !important;
          transition:
            transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 0.35s cubic-bezier(0.22, 1, 0.36, 1),
            border-color 0.35s ease,
            background-color 0.3s ease,
            color 0.3s ease,
            opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1) !important;
        }

        .horoscope-bento-studio-card[data-dark-text="false"] {
          color: #ffffff !important;
        }

        .horoscope-bento-studio-card[data-dark-text="true"] {
          color: #030712 !important;
        }

        .horoscope-bento-studio-card:active {
          transform: translateY(-2px) scale(0.992) !important;
          box-shadow:
            0 8px 18px -6px rgba(0, 0, 0, 0.5),
            0 3px 8px -2px rgba(0, 0, 0, 0.35),
            inset 0 1px 0 rgba(255, 255, 255, 0.12) !important;
        }

        .horoscope-bento-studio-card.card-reveal {
          opacity: 0;
          transform: translateY(18px) scale(0.98);
        }

        .horoscope-bento-studio-card.card-reveal.is-visible {
          opacity: 1;
          transform: translateY(0) scale(1);
        }

        /* Lớp ánh sáng Spotlight bám theo con trỏ chuột (không dùng gương lóe sáng) */
        .horoscope-bento-studio-card::before {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: inherit;
          pointer-events: none;
          z-index: 20;
          opacity: 0;
          transition: opacity 0.3s ease;
          background: radial-gradient(
            380px circle at var(--mx) var(--my),
            rgba(255, 255, 255, 0.16),
            rgba(168, 85, 247, 0.08) 40%,
            transparent 72%
          );
        }

        /* Chế độ 1: Ánh sáng Spotlight + Nghiêng 3D + Nổi khối đổ bóng (Mặc định) */
        .horoscope-bento-root[data-fx="spotlight-3d"] .horoscope-bento-studio-card:hover {
          transform: perspective(900px) rotateX(var(--rx)) rotateY(var(--ry)) translateY(-8px) scale(1.015) !important;
          box-shadow:
            0 30px 50px -12px rgba(0, 0, 0, 0.62),
            0 14px 24px -8px rgba(0, 0, 0, 0.42),
            0 0 0 1px rgba(255, 255, 255, 0.24),
            0 0 32px -6px rgba(139, 92, 246, 0.38),
            inset 0 1px 0 rgba(255, 255, 255, 0.28) !important;
          transition:
            transform 0.14s ease-out,
            box-shadow 0.32s cubic-bezier(0.22, 1, 0.36, 1),
            border-color 0.3s ease !important;
        }

        .horoscope-bento-root[data-fx="spotlight-3d"] .horoscope-bento-studio-card:hover::before {
          opacity: 1;
        }

        /* Chế độ 2: Nổi Khối & Đổ Bóng Chuyên Sâu */
        .horoscope-bento-root[data-fx="float-shadow"] .horoscope-bento-studio-card:hover {
          transform: translateY(-10px) scale(1.02) !important;
          box-shadow:
            0 36px 60px -14px rgba(0, 0, 0, 0.68),
            0 18px 28px -10px rgba(0, 0, 0, 0.46),
            0 0 0 1px rgba(255, 255, 255, 0.26),
            inset 0 1px 0 rgba(255, 255, 255, 0.32) !important;
        }

        .horoscope-bento-root[data-fx="float-shadow"] .horoscope-bento-studio-card:hover::before {
          opacity: 0.75;
        }

        /* Chế độ 3: Viền Neon rực rỡ bám chuột + Nổi khối */
        .horoscope-bento-root[data-fx="neon"] .horoscope-bento-studio-card::before {
          background: radial-gradient(
            340px circle at var(--mx) var(--my),
            rgba(56, 189, 248, 0.24),
            rgba(192, 132, 252, 0.16) 42%,
            transparent 72%
          );
        }

        .horoscope-bento-root[data-fx="neon"] .horoscope-bento-studio-card:hover {
          transform: translateY(-8px) scale(1.015) !important;
          border-color: rgba(192, 132, 252, 0.75) !important;
          box-shadow:
            0 28px 46px -12px rgba(0, 0, 0, 0.58),
            0 18px 34px -8px rgba(139, 92, 246, 0.48),
            0 0 26px -2px rgba(56, 189, 248, 0.42),
            inset 0 0 20px rgba(168, 85, 247, 0.14) !important;
        }

        .horoscope-bento-root[data-fx="neon"] .horoscope-bento-studio-card:hover::before {
          opacity: 1;
        }

        /* Chế độ 4: Tối Giản (Nổi nhẹ + Đổ bóng mềm) */
        .horoscope-bento-root[data-fx="minimal"] .horoscope-bento-studio-card:hover {
          transform: translateY(-5px) !important;
          box-shadow:
            0 22px 36px -10px rgba(0, 0, 0, 0.5),
            0 10px 18px -6px rgba(0, 0, 0, 0.32),
            inset 0 1px 0 rgba(255, 255, 255, 0.2) !important;
        }

        /* Vi tương tác biểu tượng bên trong thẻ khi rê chuột */
        .horoscope-bento-studio-card svg.lucide {
          transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .horoscope-bento-studio-card:hover svg.lucide.shrink-0 {
          transform: scale(1.14) rotate(-5deg);
        }

        .bento-studio-border {
          border: 1px solid rgba(255, 255, 255, 0.12) !important;
        }

        .bento-studio-border:hover {
          border-color: rgba(255, 255, 255, 0.28) !important;
        }

        .gradient-text {
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent !important;
          -webkit-text-fill-color: transparent !important;
        }
      `}</style>

      <div
        ref={horoscopeContainerRef}
        id="horoscope-page-container"
        data-element-name="Trang Tử Vi & Phong Thủy"
        data-element-type="container"
        data-element-page="horoscope"
        data-element-parent="global-content-viewport"
        data-no-wheel-horizontal="true"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        style={{
          width: '100%',
          maxWidth: '100%',
          height: '100%',
          maxHeight: '100%',
          minHeight: '0px',
          flex: '1 1 0%',
          marginLeft: '0px',
          marginRight: '0px',
          paddingTop: '0px',
          paddingLeft: '0px',
          paddingRight: '0px',
          paddingBottom: '0px',
          border: 'none',
          borderRadius: '0px',
          background: 'transparent',
          overflow: 'hidden',
        }}
        className="main-card relative w-full max-w-full min-w-0 h-full mx-0 flex-1 flex flex-row items-stretch justify-start p-0 font-play text-left text-[var(--text-primary)] rounded-none overflow-hidden no-scrollbar z-10 select-none box-border"
      >
        <div
          id="horoscope-cards-track"
          data-element-name="Track Tử Vi Hàng Ngang"
          data-element-type="container"
          data-element-page="horoscope"
          data-element-parent="horoscope-page-container"
          style={
            {
              display: 'flex',
              flexDirection: 'row',
              flexWrap: 'nowrap',
              alignItems: 'stretch',
              justifyContent: 'flex-start',
              gap: `${HOROSCOPE_CARD_GAP_PX}px`,
              width: 'max-content',
              height: '100%',
              '--horoscope-card-w': `${carouselMetrics.cardWidth}px`,
              '--horoscope-track-x': `${trackOffsetX}px`,
              transform: `translate3d(${trackOffsetX}px, 0, 0)`,
              transition: shouldReduceMotion
                ? 'none'
                : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
              willChange: 'transform',
              boxSizing: 'border-box',
            } as React.CSSProperties
          }
          className="page-cards-track flex flex-row flex-nowrap items-stretch gap-[10px] h-full box-border"
        >
          {renderCard1HoSoVaLuanGiaiMainCard()}
          {renderCardPillarsTrietLy()}
        </div>
      </div>

      {/* NÚT TRÒN ĐIỀU HƯỚNG TRÁI / PHẢI */}
      {!canShowSidePeek && (
        <div
          aria-label="Điều hướng thẻ ngang Tử vi"
          className="pointer-events-none absolute inset-0 z-30"
          style={{ position: 'absolute', inset: 0 }}
        >
          {activeCardIndex > 0 && (
            <button
              type="button"
              id="horoscope-nav-left-btn"
              onClick={handlePrevHoroscopeCard}
              aria-label={language === 'en' ? 'Previous card' : 'Thẻ trước'}
              title={`${language === 'en' ? 'Previous card' : 'Thẻ trước'} (${activeCardIndex}/${HOROSCOPE_SLIDES.length})`}
              className="pointer-events-auto absolute top-1/2 -translate-y-1/2 left-2 w-10 h-10 rounded-full bg-[var(--bg-nav-arrow,var(--bg-card))] text-[var(--text-nav-arrow,var(--text-primary))] border border-[var(--border-nav-arrow,var(--border-subcard))] shadow-[var(--shadow-nav-arrow,0_6px_20px_rgba(15,23,42,0.22))] backdrop-blur-md flex items-center justify-center cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
            >
              <WebIcon name="chevron-left" className="w-5 h-5" />
            </button>
          )}
          {activeCardIndex < HOROSCOPE_SLIDES.length - 1 && (
            <button
              type="button"
              id="horoscope-nav-right-btn"
              onClick={handleNextHoroscopeCard}
              aria-label={language === 'en' ? 'Next card' : 'Thẻ tiếp theo'}
              title={`${language === 'en' ? 'Next card' : 'Thẻ tiếp theo'} (${activeCardIndex + 2}/${HOROSCOPE_SLIDES.length})`}
              className="pointer-events-auto absolute top-1/2 -translate-y-1/2 right-2 w-10 h-10 rounded-full bg-[var(--bg-nav-arrow,var(--bg-card))] text-[var(--text-nav-arrow,var(--text-primary))] border border-[var(--border-nav-arrow,var(--border-subcard))] shadow-[var(--shadow-nav-arrow,0_6px_20px_rgba(15,23,42,0.22))] backdrop-blur-md flex items-center justify-center cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
            >
              <WebIcon name="chevron-right" className="w-5 h-5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
});