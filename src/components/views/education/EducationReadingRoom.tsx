'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { EducationCourse, CredentialVerifyInfo } from '@/data/education';
import { WebIcon } from '@/components/ui/WebIcon';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { EducationBookCoverGraphic, getEditorialCoverMeta } from './EducationBookCoverArtwork';
import { cn, formatCardTitle } from '@/lib/utils';
import { VideoBanner } from '@/components/common/VideoBanner';
import { getDefaultBannerVideoConfig } from '@/data/driveBannerDefaults';
import { CompactBannerMenu } from '@/components/ui/CompactBannerMenu';
import { SpringDropdownMenu, SpringTick } from '@/components/ui/SpringDropdown';

export interface EducationReadingRoomProps {
  courses: EducationCourse[];
  verificationMap: Record<number, CredentialVerifyInfo>;
  isEn: boolean;
  disableEscapeKey?: boolean;
  onDetailStateChange?: (isOpen: boolean) => void;
  onNavigateSkillToSwot?: (skill: string) => void;
  onOpenVerifyModal?: (course: EducationCourse, e?: React.MouseEvent) => void;
  onOpenLightbox?: (imgSrc: string, title: string, e?: React.MouseEvent) => void;
}

const NO_CERT_FALLBACK = 'https://i.postimg.cc/05cJC8p7/Vien-thong-di-dong.webp';
const DEFAULT_COURSE_IMG = 'https://i.postimg.cc/4dt8YHyc/Thiet-ke-website.png';

export const EducationReadingRoom: React.FC<EducationReadingRoomProps> = ({
  courses,
  verificationMap,
  isEn,
  disableEscapeKey,
  onDetailStateChange,
  onNavigateSkillToSwot,
  onOpenVerifyModal,
  onOpenLightbox,
}) => {
  const [activeCourseId, setActiveCourseId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterDecade, setFilterDecade] = useState<string>('all');
  const [filterMaxYear, setFilterMaxYear] = useState<number>(2026);
  const [filterMinYear, setFilterMinYear] = useState<number>(1999);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState<boolean>(false);
  const [readCourses, setReadCourses] = useState<Record<number, boolean>>({});
  const categoryMenuRef = useRef<HTMLDivElement | null>(null);
  const educationBannerVideo = getDefaultBannerVideoConfig('education');

  useEffect(() => {
    if (!isCategoryDropdownOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (categoryMenuRef.current && !categoryMenuRef.current.contains(event.target as Node)) {
        setIsCategoryDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsCategoryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCategoryDropdownOpen]);

  const activeCourse = useMemo(
    () => courses.find((c) => c.id === activeCourseId) || null,
    [courses, activeCourseId]
  );

  const isReaderOpen = activeCourse !== null;

  // Sync state with parent (EducationView)
  useEffect(() => {
    onDetailStateChange?.(isReaderOpen);
  }, [isReaderOpen, onDetailStateChange]);

  // Keyboard navigation for Reader
  useEffect(() => {
    if (!isReaderOpen || disableEscapeKey) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        SoundEngine.playBookClose();
        setActiveCourseId(null);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        SoundEngine.playBookPageTurn(-1);
        setCurrentPage((p) => Math.max(0, p - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        SoundEngine.playBookPageTurn(1);
        setCurrentPage((p) => Math.min(7, p + 1));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isReaderOpen, disableEscapeKey]);

  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isOpening3D, setIsOpening3D] = useState(false);
  const openingTimerRef = useRef<number | null>(null);

  const handleOpenBook = useCallback((course: EducationCourse) => {
    SoundEngine.playBookOpen();
    setActiveCourseId(course.id);
    setCurrentPage(0);
    setReadCourses((prev) => ({ ...prev, [course.id]: true }));
    if (openingTimerRef.current) {
      window.clearTimeout(openingTimerRef.current);
      openingTimerRef.current = null;
    }
    if (!prefersReducedMotion) {
      setIsOpening3D(true);
      openingTimerRef.current = window.setTimeout(() => {
        setIsOpening3D(false);
        openingTimerRef.current = null;
      }, 720);
    } else {
      setIsOpening3D(false);
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (openingTimerRef.current) window.clearTimeout(openingTimerRef.current);
    };
  }, []);

  const handleCloseBook = useCallback(() => {
    SoundEngine.playBookClose();
    setActiveCourseId(null);
  }, []);

  const handleSelectPage = useCallback((pageNum: number) => {
    setCurrentPage((prev) => {
      const dir = pageNum >= prev ? 1 : -1;
      SoundEngine.playBookPageTurn(dir);
      return pageNum;
    });
  }, []);

  const handleSetDecade = useCallback((decade: string) => {
    SoundEngine.playTap();
    setFilterDecade(decade);
    if (decade === 'all') {
      setFilterMinYear(1999);
      setFilterMaxYear(2026);
    } else if (decade === '2020s') {
      setFilterMinYear(2020);
      setFilterMaxYear(2026);
    } else if (decade === '2010s') {
      setFilterMinYear(2010);
      setFilterMaxYear(2019);
    } else if (decade === '2000s') {
      setFilterMinYear(2000);
      setFilterMaxYear(2009);
    } else if (decade === '1990s') {
      setFilterMinYear(1999);
      setFilterMaxYear(1999);
    }
  }, []);

  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      const matchCat = filterCategory === 'all' || c.category === filterCategory;
      const yr = parseInt(c.year, 10);
      const matchYr = isNaN(yr) || (yr >= filterMinYear && yr <= filterMaxYear);
      return matchCat && matchYr;
    });
  }, [courses, filterCategory, filterMinYear, filterMaxYear]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    courses.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return Array.from(set);
  }, [courses]);

  // Rows for 3D Bookshelf (split into 2 rows)
  const shelfRows = useMemo(() => {
    const mid = Math.ceil(filteredCourses.length / 2);
    return [filteredCourses.slice(0, mid), filteredCourses.slice(mid)];
  }, [filteredCourses]);

  const activeCoverMeta = activeCourse ? getEditorialCoverMeta(activeCourse.id) : null;

  return (
    <div
      id="education-reading-room"
      className="edu-room-root relative w-full h-full min-h-0 flex flex-col overflow-hidden select-none font-play"
    >
      {/* ========================================================================= */}
      {/* 1. BOOKSHELF VIEW                                                         */}
      {/* ========================================================================= */}
      {!isReaderOpen && (
        <div className="relative w-full h-full min-h-0 flex-1 flex flex-col justify-between p-[var(--main-card-padding,15px)] overflow-y-auto no-scrollbar gap-[var(--space-card-gap,12px)] box-border">
          <section
            id="education-hero-banner"
            data-element-name="Banner card Học vấn"
            data-element-type="banner-card"
            data-element-page="education"
            data-section-card="true"
            data-card-level="2"
            data-card-type="hero"
            data-card-surface="glass"
            data-card-elevation="elevated"
            data-card-interaction="static"
            data-has-compact-menu="true"
            className="banner-card hero-banner group w-full max-w-full min-h-[156px] h-auto lg:h-[200px] lg:min-h-[200px] lg:max-h-[200px] mx-0 rounded-[var(--radius-banner,14px)] overflow-visible relative border text-[var(--text-primary)] shrink-0 flex flex-col justify-between gap-2 p-[var(--space-card-padding,16px)] z-30 transition-all duration-300 box-border"
            style={{
              padding: 'var(--space-card-padding, 16px)',
              width: '100%',
              maxWidth: '100%',
              borderRadius: 'var(--radius-banner, 14px)',
              boxSizing: 'border-box',
            }}
          >
            <div className="project-detail-banner-media absolute inset-0 z-0 rounded-[inherit] overflow-hidden pointer-events-none">
              <VideoBanner
                videoId={educationBannerVideo.videoId}
                title={educationBannerVideo.title}
                className="rounded-[inherit]"
              />
            </div>
            <div className="project-detail-banner-scrim absolute inset-0 pointer-events-none rounded-[inherit] z-0" />

            <div
              id="education-hero-banner-header"
              className="banner-header-row relative z-10 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4 w-full min-w-0"
            >
              <div
                className="card-header-sync flex items-center gap-2 min-w-0"
                style={{ color: 'var(--text-link, var(--color-primary))' }}
              >
                <WebIcon name="graduation-cap" className="banner-header-icon w-[22px] h-[22px] shrink-0" />
                <h1
                  className="typo-h3 card-title-synced font-bold font-play not-italic tracking-tight truncate"
                  data-card-title="true"
                  style={{ fontWeight: 700, textTransform: 'none', fontStyle: 'normal', transform: 'none' }}
                >
                  {isEn ? 'Academic Portfolio & Credentials' : 'Hồ Sơ Học Vấn & Bằng Cấp'}
                </h1>
              </div>

              <p
                className="banner-quote typo-h3 font-handwriting font-quote not-italic font-semibold select-none text-left sm:text-right sm:ml-auto whitespace-normal break-words overflow-visible max-w-full sm:max-w-[58%]"
                style={{
                  color: 'var(--text-secondary)',
                  fontFamily: "var(--font-quote, 'Dancing Script', cursive)",
                  fontWeight: 600,
                  fontStyle: 'normal',
                }}
              >
                {isEn ? '"Continuous learning, foundational mastery ♡"' : '"Học tập không ngừng, vững vàng chuyên môn ♡"'}
              </p>

              <span className="edu-header-timeline-slot hidden items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[var(--border-subcard)] typo-badge font-mono font-semibold text-[var(--text-secondary)] shrink-0 ml-auto">
                <WebIcon name="calendar" className="w-3 h-3 shrink-0" />
                <span>{filterMinYear}–{filterMaxYear}</span>
              </span>

              <CompactBannerMenu
                id="education-compact-menu-btn"
                label={isEn ? 'Filters' : 'Bộ lọc'}
                ariaLabel={isEn ? 'Filter courses & timeline' : 'Bộ lọc khóa học và mốc thời gian'}
                activeCount={(filterCategory !== 'all' ? 1 : 0) + (filterDecade !== 'all' || filterMaxYear < 2026 ? 1 : 0)}
              >
                {(closeMenu) => (
                  <>
                    <div className="flex flex-col gap-1">
                      <span className="typo-label text-[var(--text-muted)] px-1">
                        {isEn ? 'Program Categories' : 'Nhóm chương trình'}
                      </span>
                      <button
                        type="button"
                        data-selected={filterCategory === 'all' ? 'true' : undefined}
                        onClick={() => {
                          SoundEngine.playTap();
                          setFilterCategory('all');
                          closeMenu();
                        }}
                        className="theme-dropdown-option w-full flex items-center justify-between px-3 py-1.5 rounded-[12px] typo-nav font-play transition-all cursor-pointer text-left"
                      >
                        <span className="truncate">
                          {isEn ? 'All Programs' : 'Tất cả'} ({courses.length})
                        </span>
                        {filterCategory === 'all' && <WebIcon name="check" className="w-3.5 h-3.5 text-current shrink-0" />}
                      </button>
                      {categories.map((cat) => {
                        const isSelected = filterCategory === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            data-selected={isSelected ? 'true' : undefined}
                            onClick={() => {
                              SoundEngine.playTap();
                              setFilterCategory(cat);
                              closeMenu();
                            }}
                            className="theme-dropdown-option w-full flex items-center justify-between px-3 py-1.5 rounded-[12px] typo-nav font-play transition-all cursor-pointer text-left"
                          >
                            <span className="truncate">{cat}</span>
                            {isSelected && <WebIcon name="check" className="w-3.5 h-3.5 text-current shrink-0" />}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-col gap-1.5 pt-1 border-t border-[var(--border-subcard)]">
                      <span className="typo-label text-[var(--text-muted)] px-1">
                        {isEn ? 'Timeline & Decades' : 'Mốc thời gian'}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {[
                          { id: 'all', label: isEn ? 'All' : 'Tất cả' },
                          { id: '2020s', label: '2020–2026' },
                          { id: '2010s', label: '2010–2019' },
                          { id: '2000s', label: '2000–2009' },
                          { id: '1990s', label: '1999' },
                        ].map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => handleSetDecade(d.id)}
                            className={cn(
                              'px-2.5 py-1 rounded-full typo-badge font-semibold transition-colors cursor-pointer border',
                              filterDecade === d.id
                                ? 'bg-[var(--color-primary)] text-white border-transparent'
                                : 'bg-transparent border-[var(--border-subcard)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                            )}
                          >
                            {d.label}
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="typo-badge font-mono font-semibold text-[var(--text-secondary)] whitespace-nowrap">
                          {filterMinYear} — {filterMaxYear}
                        </span>
                        <input
                          type="range"
                          min={1999}
                          max={2026}
                          value={filterMaxYear}
                          onChange={(e) => {
                            const yr = Number(e.target.value);
                            setFilterMaxYear(yr);
                            setFilterDecade('custom');
                            SoundEngine.playTap();
                          }}
                          className="w-32 h-1.5 bg-[var(--border-subcard)] rounded-lg appearance-none cursor-pointer accent-[var(--text-link,var(--color-primary))]"
                          aria-label={isEn ? `Max year: ${filterMaxYear}` : `Đến năm: ${filterMaxYear}`}
                        />
                      </div>
                    </div>
                  </>
                )}
              </CompactBannerMenu>
            </div>

            <div
              id="education-hero-banner-filter-row"
              className="banner-desktop-controls relative z-30 flex flex-wrap items-center justify-between gap-2 mt-auto w-full min-w-0"
            >
              {/* Left: Category Dropdown + Active Count */}
              <div ref={categoryMenuRef} className="relative inline-flex items-center gap-2 text-left shrink-0">
                <button
                  id="education-filter-toggle-btn"
                  type="button"
                  onClick={() => {
                    SoundEngine.playTap();
                    setIsCategoryDropdownOpen((prev) => !prev);
                  }}
                  className="banner-control-pill h-9 inline-flex items-center gap-2 px-3.5 py-0 rounded-full transition-colors cursor-pointer typo-button font-bold font-play"
                  title={isEn ? 'Filter by category' : 'Lọc theo lĩnh vực học vấn'}
                  aria-label={isEn ? 'Filter by category' : 'Lọc theo lĩnh vực học vấn'}
                  aria-expanded={isCategoryDropdownOpen}
                  aria-haspopup="listbox"
                >
                  <WebIcon name="sliders" className="w-4 h-4 shrink-0" />
                  <span>{filterCategory === 'all' ? (isEn ? 'All Programs' : 'Tất cả chương trình') : filterCategory}</span>
                  <span className="banner-count-pill px-2 py-0.5 rounded-full border typo-badge font-mono font-semibold tabular-nums">
                    {filteredCourses.length}/{courses.length}
                  </span>
                  <WebIcon
                    name="chevron-down"
                    className={cn(
                      'w-3.5 h-3.5 transition-transform duration-200 shrink-0',
                      isCategoryDropdownOpen && 'rotate-180'
                    )}
                  />
                </button>

                <AnimatePresence>
                  {isCategoryDropdownOpen && (
                    <SpringDropdownMenu
                      id="education-filter-listbox"
                      data-element-type="card"
                      placement="down"
                      origin="0% 0%"
                      role="listbox"
                      className="banner-dropdown-menu bento-card glass-card absolute left-0 top-[calc(100%+8px)] w-max min-w-[14rem] max-w-full rounded-[14px] py-2 px-2 z-50 flex flex-col gap-1"
                    >
                      <button
                        type="button"
                        role="option"
                        aria-selected={filterCategory === 'all'}
                        data-selected={filterCategory === 'all' ? 'true' : undefined}
                        onClick={() => {
                          SoundEngine.playTap();
                          setFilterCategory('all');
                          setIsCategoryDropdownOpen(false);
                        }}
                        className={cn(
                          'theme-dropdown-option w-full flex items-center justify-between px-3 py-1.5 rounded-[14px] typo-nav font-semibold font-play transition-all cursor-pointer text-left',
                          filterCategory === 'all' ? 'shadow-xs font-bold' : ''
                        )}
                      >
                        <span className="truncate">
                          {isEn ? 'All Programs' : 'Tất cả'} ({courses.length})
                        </span>
                        {filterCategory === 'all' && <SpringTick active />}
                      </button>
                      {categories.map((cat) => {
                        const isSelected = filterCategory === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            data-selected={isSelected ? 'true' : undefined}
                            onClick={() => {
                              SoundEngine.playTap();
                              setFilterCategory(cat);
                              setIsCategoryDropdownOpen(false);
                            }}
                            className={cn(
                              'theme-dropdown-option w-full flex items-center justify-between px-3 py-1.5 rounded-[14px] typo-nav font-semibold font-play transition-all cursor-pointer text-left',
                              isSelected ? 'shadow-xs font-bold' : ''
                            )}
                          >
                            <span className="truncate">{cat}</span>
                            {isSelected && <SpringTick active />}
                          </button>
                        );
                      })}
                    </SpringDropdownMenu>
                  )}
                </AnimatePresence>
              </div>

              {/* Right: Decade Quick Pills + Year Range Slider */}
              <div className="flex items-center gap-1.5 flex-wrap justify-end ml-auto min-w-0">
                <div className="hidden md:flex items-center gap-1 flex-wrap">
                  {[
                    { id: 'all', label: isEn ? 'All' : 'Tất cả' },
                    { id: '2020s', label: '2020–2026' },
                    { id: '2010s', label: '2010–2019' },
                    { id: '2000s', label: '2000–2009' },
                    { id: '1990s', label: '1999' },
                  ].map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => handleSetDecade(d.id)}
                      aria-pressed={filterDecade === d.id}
                      className={cn(
                        'banner-control-pill h-8 px-2.5 rounded-full typo-badge font-semibold transition-colors cursor-pointer border whitespace-nowrap',
                        filterDecade === d.id && 'is-active bg-[var(--color-primary)] text-white border-transparent'
                      )}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>

                <div className="banner-control-pill h-9 inline-flex items-center gap-2 px-3 rounded-full border shrink-0">
                  <WebIcon name="calendar" className="w-3.5 h-3.5 shrink-0 text-[var(--color-primary)]" />
                  <span className="typo-badge font-mono font-semibold whitespace-nowrap tabular-nums">
                    {filterMinYear} — {filterMaxYear}
                  </span>
                  <input
                    type="range"
                    min={1999}
                    max={2026}
                    value={filterMaxYear}
                    onChange={(e) => {
                      const yr = Number(e.target.value);
                      setFilterMaxYear(yr);
                      setFilterDecade('custom');
                      SoundEngine.playTap();
                    }}
                    className="w-20 sm:w-28 h-1.5 bg-[var(--border-subcard)] rounded-lg appearance-none cursor-pointer accent-[var(--text-link,var(--color-primary))]"
                    title={isEn ? `Max year: ${filterMaxYear}` : `Đến năm: ${filterMaxYear}`}
                    aria-label={isEn ? `Max year: ${filterMaxYear}` : `Đến năm: ${filterMaxYear}`}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Card nội dung học vấn chứa 2 kệ sách */}
          <div
            id="education-bookshelf-card"
            data-element-name="Card nội dung học vấn chứa 2 kệ sách"
            data-element-type="card"
            data-section-card="true"
            data-card-level="2"
            data-card-surface="glass"
            className="bento-card glass-card w-full flex-1 min-h-0 rounded-[var(--radius-card,14px)] border border-[var(--border-subcard)] p-[15px] flex flex-col justify-between gap-3 box-border"
          >
            {/* 3D Interactive Bookshelf Grid */}
            <div className="edu-room-shelf my-auto py-2 flex flex-col justify-center">
            {shelfRows.map((rowCourses, rowIdx) => (
              <div
                key={`shelf-row-${rowIdx}`}
                className="edu-room-shelf-row"
                style={{ '--row-idx': rowIdx } as React.CSSProperties}
              >
                {rowCourses.map((course, idx) => {
                  const meta = getEditorialCoverMeta(course.id);
                  const isRead = readCourses[course.id];
                  return (
                    <button
                      key={course.id}
                      type="button"
                      onClick={() => handleOpenBook(course)}
                      className="edu-room-book"
                      style={
                        {
                          '--i': idx,
                          '--accent': meta.accent,
                          '--paper-bg': meta.paperBg,
                          '--done': isRead ? 1 : 0,
                        } as React.CSSProperties
                      }
                      title={`${course.title} (${course.year}) - ${course.issuer}`}
                    >
                      <div className="edu-room-under">
                        <div className="edu-room-slab s1" />
                        <div className="edu-room-slab s2" />
                        <div className="edu-room-slab s3" />
                        <div className="edu-room-slab s4" />
                      </div>

                      <div
                        className="edu-room-cover edu-editorial-cover"
                        data-cover-placement={meta.placement}
                        data-cover-tone={meta.tone}
                      >
                        <EducationBookCoverGraphic courseId={course.id} />

                        <div className="edu-editorial-text">
                          <span className="edu-editorial-year">
                            {isEn ? `Year ${course.year}` : `Năm ${course.year}`}
                          </span>
                          <b className="edu-editorial-title">{formatCardTitle(course.title)}</b>
                          <small className="edu-editorial-issuer">{course.issuer}</small>
                        </div>
                      </div>

                      <div className="edu-room-marks">
                        <span className="edu-room-mark done">✓</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Bookshelf Footer Tip */}
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] pt-2 border-t border-[var(--border-subcard,rgba(148,163,184,0.2))]">
            <span className="flex items-center gap-1.5">
              <WebIcon name="sparkles" className="w-3.5 h-3.5 text-[var(--color-primary)]" />
              <span>
                {isEn
                  ? 'Click any book cover to enter the 3D Reading Room'
                  : 'Nhấn vào cuốn sách bất kỳ để lật mở toàn bộ hồ sơ, hình ảnh & bằng cấp'}
              </span>
            </span>
              <span className="font-semibold tabular-nums">
                {Object.keys(readCourses).length}/{courses.length} {isEn ? 'viewed' : 'đã xem'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. 3D BOOK READING ROOM (PAGE-FLIP READER)                                 */}
      {/* ========================================================================= */}
      {isReaderOpen && activeCourse && activeCoverMeta && (
        <div className="relative w-full h-full min-h-0 flex-1 flex flex-col justify-between bg-stone-900/90 text-stone-100 p-2 sm:p-4 overflow-hidden">
          {/* Top Reading Navigation Bar */}
          <div className="flex items-center justify-between gap-2.5 pb-2 border-b border-white/15 shrink-0 z-20">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={handleCloseBook}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                <WebIcon name="arrow-left" className="w-3.5 h-3.5" />
                <span>{isEn ? 'Bookshelf' : 'Giá Sách'}</span>
              </button>

              <div className="min-w-0 flex items-center gap-2">
                <span
                  className="px-2 py-0.5 rounded-full text-[10.5px] font-bold text-white shrink-0"
                  style={{ backgroundColor: activeCoverMeta.accent }}
                >
                  {activeCourse.year}
                </span>
                <h3 className="text-xs sm:text-sm font-bold truncate text-white m-0">
                  {activeCourse.title}
                </h3>
              </div>
            </div>

            {/* Quick Page Jump Pills */}
            <div className="hidden md:flex items-center gap-1 bg-black/40 px-2 py-1 rounded-full border border-white/15 text-[11px]">
              {[
                { p: 0, label: isEn ? 'Cover' : 'Bìa' },
                { p: 1, label: isEn ? '1. Profile' : '1. Hồ sơ' },
                { p: 2, label: isEn ? '2. Modules' : '2. Học phần' },
                { p: 3, label: isEn ? '3. Outcomes' : '3. Ứng dụng' },
                { p: 4, label: isEn ? '4. Skills' : '4. Kỹ năng' },
                { p: 5, label: isEn ? '5. Photos' : '5. Hình khóa học' },
                { p: 6, label: isEn ? '6. Degree' : '6. Bằng cấp' },
                { p: 7, label: isEn ? 'Back' : 'Bìa sau' },
              ].map((item) => (
                <button
                  key={item.p}
                  type="button"
                  onClick={() => handleSelectPage(item.p)}
                  className={`px-2 py-0.5 rounded-full font-bold transition-colors cursor-pointer ${
                    currentPage === item.p
                      ? 'bg-white text-stone-900'
                      : 'text-stone-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Right Controls: Prev / Next / Close */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleSelectPage(Math.max(0, currentPage - 1))}
                disabled={currentPage === 0}
                aria-label={isEn ? 'Previous page' : 'Trang trước'}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:pointer-events-none text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <WebIcon name="chevron-left" className="w-4 h-4" />
              </button>

              <span className="text-[11px] font-bold tabular-nums px-2 py-0.5 rounded bg-white/10 text-white shrink-0">
                {currentPage === 0
                  ? (isEn ? 'Cover' : 'Bìa')
                  : currentPage === 7
                  ? (isEn ? 'Back' : 'Sau')
                  : `${currentPage}/6`}
              </span>

              <button
                type="button"
                onClick={() => handleSelectPage(Math.min(7, currentPage + 1))}
                disabled={currentPage === 7}
                aria-label={isEn ? 'Next page' : 'Trang tiếp'}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:pointer-events-none text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <WebIcon name="chevron-right" className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleCloseBook}
                aria-label={isEn ? 'Close reader' : 'Đóng đọc sách'}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-rose-600/80 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer ml-1"
              >
                <WebIcon name="cancel" className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Book Pages Container (3D Book Opening Stage) */}
          <div
            className="relative flex-1 min-h-0 w-full flex items-center justify-center p-1 sm:p-3 overflow-hidden"
            style={{ perspective: '1800px' }}
          >
            <motion.div
              key={`book-3d-shell-${activeCourse.id}`}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.45, rotateY: -26, rotateX: 10 }
              }
              animate={{ opacity: 1, scale: 1, rotateY: 0, rotateX: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.12 : 0.56, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformStyle: 'preserve-3d' }}
              className="relative w-full max-w-[820px] aspect-[4/3] sm:aspect-[16/10] max-h-[82vh] rounded-[16px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] border border-stone-700/60 overflow-hidden flex flex-col bg-[#FAF9F5] text-stone-900"
            >
              {/* 3D Flipping Front Cover Leaf when opening a book */}
              <AnimatePresence>
                {isOpening3D && !prefersReducedMotion && (
                  <motion.div
                    key={`book-3d-cover-${activeCourse.id}`}
                    aria-hidden="true"
                    initial={{ rotateY: 0, opacity: 1 }}
                    animate={{ rotateY: -162, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                      transformOrigin: 'left center',
                      transformStyle: 'preserve-3d',
                      backfaceVisibility: 'hidden',
                      backgroundColor: activeCoverMeta.paperBg,
                    }}
                    className="absolute inset-0 z-40 pointer-events-none rounded-[16px] shadow-2xl overflow-hidden"
                  >
                    <div
                      className="edu-room-cover edu-editorial-cover !relative !inset-auto w-full h-full"
                      data-cover-placement={activeCoverMeta.placement}
                      data-cover-tone={activeCoverMeta.tone}
                    >
                      <EducationBookCoverGraphic courseId={activeCourse.id} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              {/* PAGE 0: BÌA TRƯỚC (EDITORIAL COVER) */}
              {currentPage === 0 && (
                <div
                  className="relative w-full h-full flex flex-col justify-between overflow-hidden cursor-pointer"
                  onClick={() => handleSelectPage(1)}
                  style={{ backgroundColor: activeCoverMeta.paperBg }}
                >
                  <div
                    className="edu-room-cover edu-editorial-cover !relative !inset-auto w-full h-full"
                    data-cover-placement={activeCoverMeta.placement}
                    data-cover-tone={activeCoverMeta.tone}
                  >
                    <EducationBookCoverGraphic courseId={activeCourse.id} />
                    <div className="edu-editorial-text p-6 sm:p-10">
                      <span className="edu-editorial-year text-xs sm:text-sm">
                        {isEn ? `Year ${activeCourse.year}` : `Năm ${activeCourse.year}`} · {activeCourse.code}
                      </span>
                      <b className="edu-editorial-title text-xl sm:text-3xl font-extrabold font-play mt-1">
                        {formatCardTitle(activeCourse.title)}
                      </b>
                      <small className="edu-editorial-issuer text-xs sm:text-sm font-semibold mt-2">
                        {activeCourse.issuer}
                      </small>
                    </div>
                  </div>

                  <div className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/75 text-white text-xs font-bold pointer-events-none">
                    <span>{isEn ? 'Open Book' : 'Lật mở sách'}</span>
                    <WebIcon name="arrow-right" className="w-3.5 h-3.5" />
                  </div>
                </div>
              )}

              {/* PAGE 1: TRANG 1 HỒ SƠ HỌC VẤN (Bo cong 14px + Hình banner + Thông tin cơ bản) */}
              {currentPage === 1 && (
                <div className="relative w-full h-full flex flex-col justify-between p-4 sm:p-6 overflow-y-auto no-scrollbar">
                  <div className="flex items-center justify-between gap-2 border-b border-black/10 pb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-black/6 text-[11px] font-bold text-stone-700">
                      {activeCourse.type} · {activeCourse.code}
                    </span>
                    <span className="text-[11px] font-bold text-stone-500">
                      {isEn ? `Year ${activeCourse.year}` : `Năm ${activeCourse.year}`}
                    </span>
                  </div>

                  {/* Hình banner học vấn bo cong 14px */}
                  <div className="relative my-3 w-full aspect-[16/7.5] max-h-[200px] overflow-hidden rounded-[14px] border border-black/10 bg-stone-200/80 shadow-xs">
                    <img
                      src={activeCourse.courseImg || activeCourse.image || DEFAULT_COURSE_IMG}
                      alt={activeCourse.title}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = DEFAULT_COURSE_IMG;
                      }}
                      className="w-full h-full object-cover rounded-[14px]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none rounded-[14px]" />
                    <span className="absolute bottom-2 left-2.5 px-2 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-bold backdrop-blur-xs">
                      {activeCourse.category}
                    </span>
                  </div>

                  {/* Thông tin cơ bản khóa học (Font chữ typo-body-sm bằng kích thước card giới thiệu) */}
                  <div className="flex flex-col gap-2 flex-1">
                    <h3 className="text-base sm:text-lg font-bold font-play text-stone-900 leading-snug m-0">
                      {activeCourse.title}
                    </h3>

                    <p className="typo-body-sm text-[var(--text-secondary,rgba(15,23,42,0.85))] font-medium leading-relaxed m-0 text-[12.5px] sm:text-[13px]">
                      {activeCourse.desc}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-auto pt-2 border-t border-black/10 text-xs">
                      <div>
                        <span className="text-stone-500 block">{isEn ? 'Issuer:' : 'Đơn vị đào tạo & cấp:'}</span>
                        <strong className="text-stone-900">{activeCourse.issuer}</strong>
                      </div>
                      <div>
                        <span className="text-stone-500 block">{isEn ? 'Program Type:' : 'Loại hình đào tạo:'}</span>
                        <strong className="text-stone-900">{activeCourse.type}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="mt-2 text-center text-[11px] font-bold text-stone-400">1</div>
                </div>
              )}

              {/* PAGE 2: HỌC PHẦN ĐÀO TẠO (MODULES) */}
              {currentPage === 2 && (
                <div className="relative w-full h-full flex flex-col justify-between p-4 sm:p-6 overflow-y-auto no-scrollbar">
                  <div className="flex items-center justify-between gap-2 border-b border-black/10 pb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-black/6 text-[11px] font-bold text-stone-700">
                      {isEn ? 'Curriculum & Modules' : 'Học Phần & Nội Dung Đào Tạo'}
                    </span>
                    <span className="text-[11px] font-bold text-stone-500">
                      {activeCourse.modules?.length || 0} {isEn ? 'Modules' : 'Học phần'}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2.5 my-3 flex-1 justify-center">
                    {activeCourse.modules && activeCourse.modules.length > 0 ? (
                      activeCourse.modules.map((mod, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-[12px] border border-black/8 bg-stone-100/70 flex items-start gap-2.5"
                        >
                          <span
                            className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0 mt-0.5"
                            style={{ backgroundColor: activeCoverMeta.accent }}
                          >
                            {idx + 1}
                          </span>
                          <p className="typo-body-sm text-stone-800 font-medium leading-relaxed m-0 text-[12.5px] sm:text-[13px] flex-1">
                            {mod}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="typo-body-sm text-stone-500 text-center italic">
                        {isEn ? 'Curriculum details not available.' : 'Nội dung học phần đang cập nhật.'}
                      </p>
                    )}
                  </div>

                  <div className="mt-2 text-center text-[11px] font-bold text-stone-400">2</div>
                </div>
              )}

              {/* PAGE 3: ỨNG DỤNG THỰC TIỄN & KẾT QUẢ ĐẠT ĐƯỢC */}
              {currentPage === 3 && (
                <div className="relative w-full h-full flex flex-col justify-between p-4 sm:p-6 overflow-y-auto no-scrollbar">
                  <div className="flex items-center justify-between gap-2 border-b border-black/10 pb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-black/6 text-[11px] font-bold text-stone-700">
                      {isEn ? 'Practical Outcomes' : 'Ứng Dụng Thực Tiễn & Kết Quả'}
                    </span>
                    <span className="text-[11px] font-bold text-stone-500">{activeCourse.code}</span>
                  </div>

                  <div className="flex flex-col gap-3 my-3 flex-1 justify-center">
                    {activeCourse.result && (
                      <div className="p-3 rounded-[12px] border border-emerald-600/20 bg-emerald-500/10 flex flex-col gap-1">
                        <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wide flex items-center gap-1.5">
                          <WebIcon name="check-circle-02" className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Achievement / Result:' : 'Kết quả & Dấu ấn đạt được:'}</span>
                        </span>
                        <p className="typo-body-sm text-stone-800 font-medium leading-relaxed m-0 text-[12.5px] sm:text-[13px]">
                          {activeCourse.result}
                        </p>
                      </div>
                    )}

                    {activeCourse.application && (
                      <div className="p-3 rounded-[12px] border border-sky-600/20 bg-sky-500/10 flex flex-col gap-1">
                        <span className="text-[11px] font-bold text-sky-800 uppercase tracking-wide flex items-center gap-1.5">
                          <WebIcon name="zap" className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Practical Application:' : 'Ứng dụng trong công việc:'}</span>
                        </span>
                        <p className="typo-body-sm text-stone-800 font-medium leading-relaxed m-0 text-[12.5px] sm:text-[13px]">
                          {activeCourse.application}
                        </p>
                      </div>
                    )}

                    {activeCourse.focus && (
                      <div className="p-3 rounded-[12px] border border-amber-600/20 bg-amber-500/10 flex flex-col gap-1">
                        <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wide flex items-center gap-1.5">
                          <WebIcon name="target" className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Core Strategic Focus:' : 'Trọng tâm chiến lược:'}</span>
                        </span>
                        <p className="typo-body-sm text-stone-800 font-medium leading-relaxed m-0 text-[12.5px] sm:text-[13px]">
                          {activeCourse.focus}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-2 text-center text-[11px] font-bold text-stone-400">3</div>
                </div>
              )}

              {/* PAGE 4: KỸ NĂNG & ĐỊNH HƯỚNG MA TRẬN SWOT */}
              {currentPage === 4 && (
                <div className="relative w-full h-full flex flex-col justify-between p-4 sm:p-6 overflow-y-auto no-scrollbar">
                  <div className="flex items-center justify-between gap-2 border-b border-black/10 pb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-black/6 text-[11px] font-bold text-stone-700">
                      {isEn ? 'Competencies & SWOT Link' : 'Kỹ Năng Đầu Ra & Liên Kết SWOT'}
                    </span>
                    <span className="text-[11px] font-bold text-stone-500">
                      {activeCourse.skills?.length || 0} {isEn ? 'Skills' : 'Kỹ năng'}
                    </span>
                  </div>

                  <div className="flex flex-col gap-3 my-3 flex-1 justify-center">
                    {activeCourse.orientation && (
                      <div className="p-3 rounded-[12px] border border-black/8 bg-stone-100/70">
                        <span className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-1">
                          {isEn ? 'Strategic Orientation' : 'Định hướng năng lực'}
                        </span>
                        <p className="typo-body-sm text-stone-800 font-medium leading-relaxed m-0 text-[12.5px] sm:text-[13px]">
                          {activeCourse.orientation}
                        </p>
                      </div>
                    )}

                    <div className="p-3 rounded-[12px] border border-black/8 bg-stone-100/70">
                      <span className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block mb-2">
                        {isEn ? 'Interactive Acquired Skills (Click to view SWOT)' : 'Kỹ năng chuyên môn (Nhấn để xem SWOT)'}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {activeCourse.skills && activeCourse.skills.length > 0 ? (
                          activeCourse.skills.map((skill, sIdx) => (
                            <button
                              key={sIdx}
                              type="button"
                              onClick={() => onNavigateSkillToSwot?.(skill)}
                              className="px-2.5 py-1 rounded-full text-xs font-bold border border-black/15 bg-white text-stone-800 hover:border-blue-600 hover:text-blue-600 transition-colors flex items-center gap-1 cursor-pointer shadow-2xs"
                              title={isEn ? `View ${skill} in SWOT Matrix` : `Xem ${skill} trong Ma trận SWOT`}
                            >
                              <span>{skill}</span>
                              <WebIcon name="arrow-up-right" className="w-3 h-3 text-stone-400" />
                            </button>
                          ))
                        ) : (
                          <span className="text-xs text-stone-500 italic">Đang cập nhật kỹ năng.</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-2 text-center text-[11px] font-bold text-stone-400">4</div>
                </div>
              )}

              {/* PAGE 5: HÌNH KHÓA HỌC (ẢNH TƯ LIỆU ĐÀO TẠO THỰC TẾ) */}
              {currentPage === 5 && (
                <div className="relative w-full h-full flex flex-col justify-between p-4 sm:p-6 overflow-y-auto no-scrollbar">
                  <div className="flex items-center justify-between gap-2 border-b border-black/10 pb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-black/6 text-[11px] font-bold text-stone-700 flex items-center gap-1.5">
                      <WebIcon name="camera" className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Training Photo' : 'Hình Khóa Học'}</span>
                    </span>
                    <span className="text-[11px] font-bold text-stone-500">{activeCourse.year}</span>
                  </div>

                  <div className="my-auto flex flex-col items-center justify-center gap-2">
                    <div
                      className="relative w-full aspect-[16/10] max-h-[310px] rounded-[14px] overflow-hidden border border-black/15 bg-stone-900 shadow-md group cursor-pointer"
                      onClick={() =>
                        onOpenLightbox?.(
                          activeCourse.courseImg || activeCourse.image || DEFAULT_COURSE_IMG,
                          `${activeCourse.title} - ${isEn ? 'Training Photo' : 'Hình ảnh khóa học'}`
                        )
                      }
                    >
                      <img
                        src={activeCourse.courseImg || activeCourse.image || DEFAULT_COURSE_IMG}
                        alt={activeCourse.title}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = DEFAULT_COURSE_IMG;
                        }}
                        className="w-full h-full object-cover object-center"
                      />
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center pointer-events-none">
                        <span className="px-3 py-1.5 rounded-full bg-black/70 text-white text-xs font-bold flex items-center gap-1.5 backdrop-blur-xs">
                          <WebIcon name="maximize" className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Enlarge Photo' : 'Phóng to ảnh'}</span>
                        </span>
                      </div>
                    </div>

                    <div className="w-full flex items-center justify-between text-xs text-stone-600 px-1">
                      <span className="font-semibold truncate">{activeCourse.title}</span>
                      <span className="shrink-0">{activeCourse.issuer}</span>
                    </div>
                  </div>

                  <div className="mt-2 text-center text-[11px] font-bold text-stone-400">5</div>
                </div>
              )}

              {/* PAGE 6: BẰNG CẤP & CHỨNG CHỈ (NẾU KHÔNG CÓ LẤY LINK KHÔNG BẰNG CẤP) */}
              {currentPage === 6 && (() => {
                const hasRealCert = Boolean(activeCourse.certImg && activeCourse.certImg.trim() !== '');
                const certImageSrc = hasRealCert ? activeCourse.certImg : NO_CERT_FALLBACK;
                const verifyInfo = verificationMap[activeCourse.id];

                return (
                  <div className="relative w-full h-full flex flex-col justify-between p-4 sm:p-6 overflow-y-auto no-scrollbar">
                    <div className="flex items-center justify-between gap-2 border-b border-black/10 pb-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-black/6 text-[11px] font-bold text-stone-700 flex items-center gap-1.5">
                        <WebIcon name="award" className="w-3.5 h-3.5 text-amber-600" />
                        <span>{isEn ? 'Degree & Certificate' : 'Bằng Cấp & Chứng Chỉ'}</span>
                      </span>

                      {verifyInfo && (
                        <button
                          type="button"
                          onClick={(e) => onOpenVerifyModal?.(activeCourse, e)}
                          className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer shadow-2xs hover:bg-emerald-700 transition-colors"
                        >
                          <WebIcon name="shield-check" className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Verify Digital ID' : 'Xác thực số'}</span>
                        </button>
                      )}
                    </div>

                    <div className="my-auto flex flex-col items-center justify-center gap-2.5">
                      <div
                        className="relative w-full aspect-[16/10] max-h-[290px] rounded-[14px] overflow-hidden border border-black/15 bg-stone-900 shadow-md group cursor-pointer"
                        onClick={() =>
                          onOpenLightbox?.(
                            certImageSrc,
                            `${activeCourse.title} - ${isEn ? 'Official Credential' : 'Chứng chỉ / Bằng cấp chính thức'}`
                          )
                        }
                      >
                        <img
                          src={certImageSrc}
                          alt={activeCourse.title}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = NO_CERT_FALLBACK;
                          }}
                          className="w-full h-full object-contain bg-stone-950 p-1"
                        />
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/5 transition-colors flex items-center justify-center pointer-events-none">
                          <span className="px-3 py-1.5 rounded-full bg-black/75 text-white text-xs font-bold flex items-center gap-1.5 backdrop-blur-xs">
                            <WebIcon name="maximize" className="w-3.5 h-3.5" />
                            <span>{isEn ? 'View Original Degree' : 'Xem văn bằng gốc'}</span>
                          </span>
                        </div>
                      </div>

                      <div className="w-full flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
                        <div className="min-w-0">
                          <div className="font-bold text-stone-900 truncate">
                            {hasRealCert
                              ? (isEn ? 'Verified Accredited Certificate' : 'Văn bằng / Chứng nhận chính quy')
                              : (isEn ? 'Program Certificate Placeholder' : 'Hồ sơ chuyên môn (Dự phòng văn bằng)')}
                          </div>
                          <div className="text-stone-500 text-[11px] truncate">
                            {verifyInfo ? `Mã: ${verifyInfo.credentialId}` : activeCourse.code} · {activeCourse.issuer}
                          </div>
                        </div>

                        {verifyInfo && (
                          <button
                            type="button"
                            onClick={(e) => onOpenVerifyModal?.(activeCourse, e)}
                            className="px-3 py-1 rounded-full border border-emerald-600/30 text-emerald-800 text-xs font-bold hover:bg-emerald-50 transition-colors cursor-pointer"
                          >
                            {isEn ? 'Registry details' : 'Chi tiết tra cứu'}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-2 text-center text-[11px] font-bold text-stone-400">6</div>
                  </div>
                );
              })()}

              {/* PAGE 7: BÌA SAU (COVER BACK) */}
              {currentPage === 7 && (
                <div
                  className="relative w-full h-full flex flex-col justify-between p-6 sm:p-10 bg-[#F1EFE9] text-stone-900 select-none cursor-pointer"
                  onClick={handleCloseBook}
                >
                  <div className="flex items-center justify-between border-b border-black/10 pb-3">
                    <span className="font-mono text-xs font-bold text-stone-500 tracking-wider">
                      {activeCourse.code} · 2002-2026
                    </span>
                    <span className="w-7 h-7 rounded-full bg-stone-300 flex items-center justify-center text-stone-700">
                      <WebIcon name="check" className="w-4 h-4" />
                    </span>
                  </div>

                  <div className="my-auto flex flex-col items-center justify-center text-center gap-3 max-w-md mx-auto">
                    <span
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md"
                      style={{ backgroundColor: activeCoverMeta.accent }}
                    >
                      <WebIcon name="award" className="w-6 h-6" />
                    </span>

                    <h4 className="text-base sm:text-lg font-bold font-play text-stone-900 m-0">
                      {activeCourse.title}
                    </h4>

                    <p className="typo-body-sm text-stone-600 font-medium leading-relaxed m-0 text-xs sm:text-[13px]">
                      {isEn
                        ? 'Continuous learning and standard validation across 22+ years of leadership and executive technology operations.'
                        : 'Hành trình học tập liên tục và chuẩn hóa năng lực quản trị, công nghệ suốt 22+ năm sự nghiệp.'}
                    </p>

                    <button
                      type="button"
                      onClick={handleCloseBook}
                      className="mt-3 px-4 py-2 rounded-full text-white text-xs font-bold shadow-md hover:opacity-90 transition-opacity flex items-center gap-1.5 cursor-pointer"
                      style={{ backgroundColor: activeCoverMeta.accent }}
                    >
                      <WebIcon name="book-open" className="w-4 h-4" />
                      <span>{isEn ? 'Return to Bookshelf' : 'Đóng sách & Về giá sách'}</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-black/10 text-[11px] text-stone-500">
                    <span>{activeCourse.issuer}</span>
                    <span className="font-mono">ID: {activeCourse.id}/14</span>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EducationReadingRoom;