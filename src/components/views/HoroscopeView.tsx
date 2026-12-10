'use client';

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { WebIcon } from '@/components/ui/WebIcon';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/hooks/useTheme';
import { HOROSCOPE_DATA } from '@/data/horoscope';
import { cn } from '@/lib/utils';

export interface HoroscopeViewProps {
  currentTheme?: string;
}

export const HoroscopeView: React.FC<HoroscopeViewProps> = React.memo(({ currentTheme = 'liquid-glass' }) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const { isDark } = useTheme();

  // Active card: 0 = Thẻ chính Tử vi 1, 1 = Thẻ chính Tử vi 2
  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);

  const handleSelectCard = useCallback((index: number) => {
    SoundEngine.playTap();
    setActiveCardIndex(index);
  }, []);

  const handleNext = useCallback(() => {
    SoundEngine.playTap();
    setActiveCardIndex((prev) => (prev === 0 ? 1 : 0));
  }, []);

  const handlePrev = useCallback(() => {
    SoundEngine.playTap();
    setActiveCardIndex((prev) => (prev === 1 ? 0 : 1));
  }, []);

  // Keyboard navigation support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev]);

  // Touch / swipe support
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        handlePrev();
      } else {
        handleNext();
      }
    }
    setTouchStartX(null);
  };

  // Scoped card width styling matching Education / Main card spec
  const mainCardStyle = useMemo<React.CSSProperties>(() => ({
    width: 'var(--home-main-card-w, min(calc(100vw - 32px), var(--main-card-target-w, 1200px)))',
    maxWidth: 'var(--home-main-card-w, var(--main-card-target-w, 1200px))',
    minWidth: 0,
    height: '100%',
    minHeight: '100%',
    maxHeight: '100%',
    flex: '1 0 100%',
    boxSizing: 'border-box',
  }), []);

  return (
    <div
      id="horoscope-page-container"
      data-element-name="Trang Tử Vi"
      data-element-type="container"
      data-element-page="horoscope"
      data-element-parent="global-content-viewport"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="main-card relative w-full max-w-full min-w-0 h-full mx-0 flex-1 flex flex-col items-center justify-start p-0 gap-0 overflow-hidden no-scrollbar font-play select-none text-left rounded-none box-border"
    >
      {/* Top Card Switcher Bar */}
      <div className="w-full max-w-[var(--home-main-card-w,min(calc(100vw_-_32px),var(--main-card-target-w,1200px)))] px-2 sm:px-4 py-2 flex items-center justify-between z-30 shrink-0">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => handleSelectCard(0)}
            className={cn(
              'px-3 sm:px-4 py-1.5 rounded-full text-[12px] sm:text-[13px] font-bold transition-all duration-200 cursor-pointer border flex items-center gap-1.5',
              activeCardIndex === 0
                ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white border-transparent shadow-md scale-102'
                : 'bg-white/40 dark:bg-slate-800/40 text-[var(--text-secondary)] border-white/20 hover:bg-white/60 dark:hover:bg-slate-700/60'
            )}
          >
            <WebIcon name="compass" className="w-3.5 h-3.5" />
            <span>{isEn ? 'Horoscope 1: Profile & Star Map' : 'Tử vi 1: Bản đồ Mệnh & Sao chiếu'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectCard(1)}
            className={cn(
              'px-3 sm:px-4 py-1.5 rounded-full text-[12px] sm:text-[13px] font-bold transition-all duration-200 cursor-pointer border flex items-center gap-1.5',
              activeCardIndex === 1
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-transparent shadow-md scale-102'
                : 'bg-white/40 dark:bg-slate-800/40 text-[var(--text-secondary)] border-white/20 hover:bg-white/60 dark:hover:bg-slate-700/60'
            )}
          >
            <WebIcon name="sparkles" className="w-3.5 h-3.5" />
            <span>{isEn ? 'Horoscope 2: Leadership & Strategy' : 'Tử vi 2: Ứng dụng Quản trị & Lãnh đạo'}</span>
          </button>
        </div>

        {/* Carousel Arrow Navigation */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrev}
            aria-label={isEn ? 'Previous card' : 'Thẻ trước'}
            className="w-8 h-8 rounded-full border border-white/30 bg-white/40 dark:bg-slate-800/50 flex items-center justify-center hover:scale-105 active:scale-95 transition-all text-[var(--text-primary)] cursor-pointer"
          >
            <WebIcon name="chevron-left" className="w-4 h-4" />
          </button>
          <span className="text-[12px] font-bold text-[var(--text-muted)] px-1">
            {activeCardIndex + 1} / 2
          </span>
          <button
            type="button"
            onClick={handleNext}
            aria-label={isEn ? 'Next card' : 'Thẻ tiếp theo'}
            className="w-8 h-8 rounded-full border border-white/30 bg-white/40 dark:bg-slate-800/50 flex items-center justify-center hover:scale-105 active:scale-95 transition-all text-[var(--text-primary)] cursor-pointer"
          >
            <WebIcon name="chevron-right" className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Track containing 2 Main Cards formatted like Education main card */}
      <div
        id="horoscope-cards-track"
        data-element-name="Track căn giữa Tử Vi"
        data-element-type="container"
        data-element-page="horoscope"
        data-element-parent="horoscope-page-container"
        className="page-cards-track flex-1 w-full max-w-full flex flex-row flex-nowrap items-stretch justify-start overflow-hidden min-h-0 box-border transition-transform duration-350 ease-out"
        style={{
          transform: `translateX(-${activeCardIndex * 100}%)`,
        }}
      >
        {/* ===================================================================== */}
        {/* THẺ CHÍNH TỬ VI 1 (horoscope-card-1): BẢN ĐỒ MỆNH & SAO CHIẾU        */}
        {/* ===================================================================== */}
        <article
          id="horoscope-card-1"
          data-main-card="true"
          data-shell-surface="main"
          data-floating-surface="main"
          data-card-level="1"
          data-card-type="hero"
          data-card-surface="glass"
          data-card-elevation="floating"
          data-card-interaction="static"
          data-element-name="Thẻ chính Tử vi 1"
          data-element-type="card"
          data-element-page="horoscope"
          data-element-parent="horoscope-cards-track"
          style={mainCardStyle}
          className="page-main-card floating-glass-surface floating-surface--main relative mx-auto flex h-full min-h-0 max-h-full shrink-0 flex-col justify-start gap-0 overflow-hidden p-0 text-left font-play box-border"
        >
          <div
            id="horoscope-main-scroll-viewport-1"
            className="main-card-scroll-viewport w-full max-w-full min-w-0 h-full flex-1 min-h-0 flex flex-col items-stretch justify-start overflow-y-auto no-scrollbar box-border p-3 sm:p-5 lg:p-6 gap-3.5"
          >
            {/* Header Hero Strip */}
            <div
              data-section-card="true"
              className="w-full rounded-[14px] p-4 sm:p-5 border border-white/30 dark:border-white/10 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-[12px] bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-md shrink-0">
                  <WebIcon name="compass" className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300">
                      Giáp Tý 1984
                    </span>
                    <span className="text-[11px] font-medium text-[var(--text-muted)]">
                      Hải Trung Kim
                    </span>
                  </div>
                  <h1 className="text-[20px] sm:text-[24px] font-bold text-[var(--text-primary)] m-0 leading-tight">
                    {isEn ? 'Astrology Profile & Cosmic Blueprint' : 'Bản Đồ Tử Vi & Mệnh Lý Giáp Tý (1984)'}
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold bg-white/50 dark:bg-slate-800/60 border border-white/20 text-[var(--text-secondary)]">
                  <WebIcon name="shield-check" className="w-3.5 h-3.5 text-emerald-500" />
                  {isEn ? 'Verified Analysis' : 'Phân tích chuẩn mệnh'}
                </span>
              </div>
            </div>

            {/* 4 Pillars Grid (Bát tự 4 Trụ) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 w-full shrink-0">
              <div
                data-subcard="true"
                className="sub-card p-3 rounded-[12px] border border-white/30 dark:border-white/10 flex flex-col justify-between"
              >
                <span className="text-[11.5px] font-medium text-[var(--text-muted)] uppercase tracking-wider">
                  {isEn ? 'Year Pillar' : 'Trụ Năm'}
                </span>
                <span className="text-[16px] sm:text-[18px] font-bold text-[var(--text-primary)] mt-1">
                  Giáp Tý
                </span>
                <span className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                  {isEn ? 'Sea Gold (Hải Trung Kim)' : 'Hải Trung Kim (Vàng đáy biển)'}
                </span>
              </div>

              <div
                data-subcard="true"
                className="sub-card p-3 rounded-[12px] border border-white/30 dark:border-white/10 flex flex-col justify-between"
              >
                <span className="text-[11.5px] font-medium text-[var(--text-muted)] uppercase tracking-wider">
                  {isEn ? 'Month Pillar' : 'Trụ Tháng'}
                </span>
                <span className="text-[16px] sm:text-[18px] font-bold text-[var(--text-primary)] mt-1">
                  Bính Dần
                </span>
                <span className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                  {isEn ? 'Fire & Wood' : 'Lô Trung Hỏa (Lửa trong lò)'}
                </span>
              </div>

              <div
                data-subcard="true"
                className="sub-card p-3 rounded-[12px] border border-white/30 dark:border-white/10 flex flex-col justify-between"
              >
                <span className="text-[11.5px] font-medium text-[var(--text-muted)] uppercase tracking-wider">
                  {isEn ? 'Day Pillar' : 'Trụ Ngày'}
                </span>
                <span className="text-[16px] sm:text-[18px] font-bold text-[var(--text-primary)] mt-1">
                  Mậu Tuất
                </span>
                <span className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                  {isEn ? 'Plains Wood' : 'Bình Địa Mộc (Gỗ đồng bằng)'}
                </span>
              </div>

              <div
                data-subcard="true"
                className="sub-card p-3 rounded-[12px] border border-white/30 dark:border-white/10 flex flex-col justify-between"
              >
                <span className="text-[11.5px] font-medium text-[var(--text-muted)] uppercase tracking-wider">
                  {isEn ? 'Hour Pillar' : 'Trụ Giờ'}
                </span>
                <span className="text-[16px] sm:text-[18px] font-bold text-[var(--text-primary)] mt-1">
                  Kỷ Mùi
                </span>
                <span className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                  {isEn ? 'Heavenly Fire' : 'Thiên Thượng Hỏa (Lửa trên trời)'}
                </span>
              </div>
            </div>

            {/* Core Palaces Detail Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full flex-1">
              {/* Cung Mệnh & Thân */}
              <div
                data-subcard="true"
                className="sub-card p-4 rounded-[14px] border border-white/30 dark:border-white/10 flex flex-col justify-start gap-2.5"
              >
                <div className="flex items-center justify-between pb-2 border-b border-white/20">
                  <div className="flex items-center gap-2">
                    <WebIcon name="user-check" className="w-4 h-4 text-amber-500" />
                    <h3 className="text-[15px] font-bold text-[var(--text-primary)] m-0">
                      {isEn ? 'Destiny & Body (Mệnh & Thân)' : 'Cung Mệnh & Thân Đồng Cung'}
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300">
                    Thân cư Mệnh
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed text-[var(--text-secondary)] m-0">
                  {isEn
                    ? 'Stars Tử Vi and Thiên Phủ coordinate with Hóa Khoa and Hóa Quyền. Strong strategic mindset, executive leadership presence, and principled discipline.'
                    : 'Tử Vi & Thiên Phủ đồng cung tọa thủ, hội chiếu Hóa Khoa, Hóa Quyền. Khí chất điềm đạm, bản lĩnh kiên định, tư duy chiến lược sâu rộng và phong thái lãnh đạo công bằng.'}
                </p>
                <div className="mt-auto pt-2 flex flex-wrap gap-1.5">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white/40 dark:bg-slate-800/40 border border-white/20">
                    Tử Vi (Đế Tinh)
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white/40 dark:bg-slate-800/40 border border-white/20">
                    Thiên Phủ (Kho Lệnh)
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white/40 dark:bg-slate-800/40 border border-white/20">
                    Hóa Khoa & Quyền
                  </span>
                </div>
              </div>

              {/* Cung Quan Lộc */}
              <div
                data-subcard="true"
                className="sub-card p-4 rounded-[14px] border border-white/30 dark:border-white/10 flex flex-col justify-start gap-2.5"
              >
                <div className="flex items-center justify-between pb-2 border-b border-white/20">
                  <div className="flex items-center gap-2">
                    <WebIcon name="briefcase" className="w-4 h-4 text-blue-500" />
                    <h3 className="text-[15px] font-bold text-[var(--text-primary)] m-0">
                      {isEn ? 'Career Palace (Quan Lộc)' : 'Cung Quan Lộc (Sự Nghiệp)'}
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-300">
                    Thiên Tướng
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed text-[var(--text-secondary)] m-0">
                  {isEn
                    ? 'Thiên Tướng and Vũ Khúc illuminate operational governance. Excellent capability to organize complex operations, establish SOP frameworks, and lead cross-functional teams.'
                    : 'Chính tinh Thiên Tướng đắc địa, tương trợ Vũ Khúc. Năng lực xây dựng hệ thống quy chuẩn SOP, vận hành trung tâm Contact Center quy mô lớn và khả năng gắn kết đội ngũ chặt chẽ.'}
                </p>
                <div className="mt-auto pt-2 flex flex-wrap gap-1.5">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white/40 dark:bg-slate-800/40 border border-white/20">
                    Thiên Tướng (Chỉ Huy)
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white/40 dark:bg-slate-800/40 border border-white/20">
                    Tả Phù & Hữu Bật
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white/40 dark:bg-slate-800/40 border border-white/20">
                    Quốc Ấn
                  </span>
                </div>
              </div>

              {/* Cung Thiên Di & Nô Bộc */}
              <div
                data-subcard="true"
                className="sub-card p-4 rounded-[14px] border border-white/30 dark:border-white/10 flex flex-col justify-start gap-2.5"
              >
                <div className="flex items-center justify-between pb-2 border-b border-white/20">
                  <div className="flex items-center gap-2">
                    <WebIcon name="users" className="w-4 h-4 text-emerald-500" />
                    <h3 className="text-[15px] font-bold text-[var(--text-primary)] m-0">
                      {isEn ? 'Travel & Team (Thiên Di & Nô Bộc)' : 'Cung Thiên Di & Nô Bộc'}
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                    Hóa Lộc
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed text-[var(--text-secondary)] m-0">
                  {isEn
                    ? 'Broad social empathy, active network partnership, high emotional intelligence (EQ) in managing customer relationships and team coaching.'
                    : 'Giao tế rộng rãi, thấu cảm tâm lý khách hàng và nhân viên. Tố chất đàm phán, hòa giải xung đột và xây dựng môi trường làm việc nhân văn, chuyên nghiệp.'}
                </p>
                <div className="mt-auto pt-2 flex flex-wrap gap-1.5">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white/40 dark:bg-slate-800/40 border border-white/20">
                    Thái Dương
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white/40 dark:bg-slate-800/40 border border-white/20">
                    Thiên Khôi & Việt
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white/40 dark:bg-slate-800/40 border border-white/20">
                    Đào Hồng Hỷ
                  </span>
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* ===================================================================== */}
        {/* THẺ CHÍNH TỬ VI 2 (horoscope-card-2): ỨNG DỤNG QUẢN TRỊ & LÃNH ĐẠO     */}
        {/* ===================================================================== */}
        <article
          id="horoscope-card-2"
          data-main-card="true"
          data-shell-surface="main"
          data-floating-surface="main"
          data-card-level="1"
          data-card-type="hero"
          data-card-surface="glass"
          data-card-elevation="floating"
          data-card-interaction="static"
          data-element-name="Thẻ chính Tử vi 2"
          data-element-type="card"
          data-element-page="horoscope"
          data-element-parent="horoscope-cards-track"
          style={mainCardStyle}
          className="page-main-card floating-glass-surface floating-surface--main relative mx-auto flex h-full min-h-0 max-h-full shrink-0 flex-col justify-start gap-0 overflow-hidden p-0 text-left font-play box-border"
        >
          <div
            id="horoscope-main-scroll-viewport-2"
            className="main-card-scroll-viewport w-full max-w-full min-w-0 h-full flex-1 min-h-0 flex flex-col items-stretch justify-start overflow-y-auto no-scrollbar box-border p-3 sm:p-5 lg:p-6 gap-3.5"
          >
            {/* Header Hero Strip */}
            <div
              data-section-card="true"
              className="w-full rounded-[14px] p-4 sm:p-5 border border-white/30 dark:border-white/10 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-[12px] bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md shrink-0">
                  <WebIcon name="sparkles" className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-700 dark:text-purple-300">
                      {isEn ? 'Strategy & Wisdom' : 'Triết Lý & Chiến Lược'}
                    </span>
                    <span className="text-[11px] font-medium text-[var(--text-muted)]">
                      {isEn ? 'CX Governance' : 'Vận hành Dịch vụ Khách hàng'}
                    </span>
                  </div>
                  <h2 className="text-[20px] sm:text-[24px] font-bold text-[var(--text-primary)] m-0 leading-tight">
                    {isEn ? 'Horoscope in Leadership & Operations' : 'Ứng Dụng Tử Vi Trong Quản Trị & Lãnh Đạo'}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold bg-white/50 dark:bg-slate-800/60 border border-white/20 text-[var(--text-secondary)]">
                  <WebIcon name="heart-handshake" className="w-3.5 h-3.5 text-indigo-500" />
                  {isEn ? 'Servant Leadership' : 'Tận tâm phụng sự'}
                </span>
              </div>
            </div>

            {/* Core Leadership Application Principles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full flex-1">
              {/* Nguyên tắc 1: Thuận theo tự nhiên */}
              <div
                data-subcard="true"
                className="sub-card p-4 rounded-[14px] border border-white/30 dark:border-white/10 flex flex-col justify-start gap-2.5"
              >
                <div className="flex items-center gap-2 pb-2 border-b border-white/20">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                    <WebIcon name="leaf" className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-[var(--text-primary)] m-0">
                      {isEn ? 'Flow with Nature (Thuận Theo Tự Nhiên)' : 'Thuận Theo Tự Nhiên Để Tâm An Trí Sáng'}
                    </h3>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {isEn ? 'Mindset & Stress Management' : 'Nền tảng tâm thế & quản trị áp lực'}
                    </span>
                  </div>
                </div>
                <p className="text-[13px] leading-relaxed text-[var(--text-secondary)] m-0">
                  {isEn
                    ? 'In the demanding environment of 24/7 Contact Centers, maintaining composure and equilibrium is the key to clear decision-making during crisis escalations.'
                    : 'Trong môi trường dịch vụ khách hàng 24/7 với áp lực SLA khắt khe, việc giữ cho tâm trí điềm tĩnh, sáng suốt giúp người điều hành nhận định vấn đề khách quan và đưa ra quyết định xử lý sự cố chuẩn xác.'}
                </p>
                <div className="mt-auto pt-2 text-[12px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <WebIcon name="check-circle" className="w-3.5 h-3.5" />
                  {isEn ? 'Balance SLA stress & Service Recovery' : 'Cân bằng áp lực & Phục hồi dịch vụ xuất sắc'}
                </div>
              </div>

              {/* Nguyên tắc 2: Dụng nhân như dụng mộc */}
              <div
                data-subcard="true"
                className="sub-card p-4 rounded-[14px] border border-white/30 dark:border-white/10 flex flex-col justify-start gap-2.5"
              >
                <div className="flex items-center gap-2 pb-2 border-b border-white/20">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/15 flex items-center justify-center text-blue-600 dark:text-blue-400">
                    <WebIcon name="users" className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-[var(--text-primary)] m-0">
                      {isEn ? 'Talent Assignment by Element' : 'Dụng Nhân Như Dụng Mộc'}
                    </h3>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {isEn ? 'Placement according to strengths' : 'Bố trí nhân sự theo thế mạnh & thiên hướng'}
                    </span>
                  </div>
                </div>
                <p className="text-[13px] leading-relaxed text-[var(--text-secondary)] m-0">
                  {isEn
                    ? 'Assigning individuals to roles that match their natural temperament—placing meticulous analysts in QA/WFM and empathetic communicators in frontline care.'
                    : 'Thấu hiểu tính cách và thiên hướng của từng nhân sự để sắp xếp vị trí phù hợp: người tỉ mỉ phụ trách QA/WFM, người thấu cảm làm frontline CS, người quyết đoán điều phối khủng hoảng.'}
                </p>
                <div className="mt-auto pt-2 text-[12px] font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1">
                  <WebIcon name="check-circle" className="w-3.5 h-3.5" />
                  {isEn ? 'Maximized team cohesion & performance' : 'Gia tăng tối đa hiệu suất và sự gắn kết'}
                </div>
              </div>

              {/* Nguyên tắc 3: Dẫn dắt bằng kết quả thực chiến */}
              <div
                data-subcard="true"
                className="sub-card p-4 rounded-[14px] border border-white/30 dark:border-white/10 flex flex-col justify-start gap-2.5"
              >
                <div className="flex items-center gap-2 pb-2 border-b border-white/20">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/15 flex items-center justify-center text-purple-600 dark:text-purple-400">
                    <WebIcon name="target" className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-[var(--text-primary)] m-0">
                      {isEn ? 'Leading by Measurable Results' : 'Dẫn Dắt Bằng Kết Quả & Minh Bạch'}
                    </h3>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {isEn ? 'Data-driven & Action-oriented' : 'Đo lường rõ ràng, hành động thực chất'}
                    </span>
                  </div>
                </div>
                <p className="text-[13px] leading-relaxed text-[var(--text-secondary)] m-0">
                  {isEn
                    ? 'Combining traditional strategic philosophy with real-time analytics dashboards (Power BI, Omnichannel KPIs) for objective and fair management.'
                    : 'Kết hợp triết lý quản trị bền vững với hệ thống dashboard thời gian thực (Power BI, CSAT, FCR) để đánh giá công tâm, tạo niềm tin vững chắc cho toàn bộ tổ chức.'}
                </p>
                <div className="mt-auto pt-2 text-[12px] font-semibold text-purple-600 dark:text-purple-400 flex items-center gap-1">
                  <WebIcon name="check-circle" className="w-3.5 h-3.5" />
                  {isEn ? 'Transparent KPIs & Performance Culture' : 'Minh bạch KPI & Văn hóa hiệu suất cao'}
                </div>
              </div>

              {/* Nguyên tắc 4: Kết hợp truyền thống & Công nghệ AI hiện đại */}
              <div
                data-subcard="true"
                className="sub-card p-4 rounded-[14px] border border-white/30 dark:border-white/10 flex flex-col justify-start gap-2.5"
              >
                <div className="flex items-center gap-2 pb-2 border-b border-white/20">
                  <div className="w-8 h-8 rounded-lg bg-orange-500/15 flex items-center justify-center text-orange-600 dark:text-orange-400">
                    <WebIcon name="cpu" className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-[var(--text-primary)] m-0">
                      {isEn ? 'Synergy of Wisdom & Modern AI' : 'Giao Thoa Trí Tuệ & Công Nghệ AI'}
                    </h3>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {isEn ? 'Human touch + AI automation' : 'Tâm lý con người kết hợp tự động hóa'}
                    </span>
                  </div>
                </div>
                <p className="text-[13px] leading-relaxed text-[var(--text-secondary)] m-0">
                  {isEn
                    ? 'Using AI Agent workflows for routine processes while empowering team leaders to handle deep emotional and complex customer interactions.'
                    : 'Ứng dụng AI Agent và tự động hóa xử lý các yêu cầu lặp lại, giải phóng nguồn lực nhân sự tập trung vào thấu cảm, cá nhân hóa trải nghiệm khách hàng cao cấp.'}
                </p>
                <div className="mt-auto pt-2 text-[12px] font-semibold text-orange-600 dark:text-orange-400 flex items-center gap-1">
                  <WebIcon name="check-circle" className="w-3.5 h-3.5" />
                  {isEn ? 'Next-gen Customer Experience' : 'Kiến tạo trải nghiệm khách hàng vượt trội'}
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
});

HoroscopeView.displayName = 'HoroscopeView';

export default HoroscopeView;
