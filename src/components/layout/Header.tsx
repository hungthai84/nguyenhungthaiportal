'use client';

import React, { useState, useEffect, useLayoutEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { PageMeta, SiteTheme } from '@/types';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { useLanguage } from '@/context/LanguageContext';
import { WebIcon } from '@/components/ui/WebIcon';
import { cn } from '@/lib/utils';
import { useTheme, useMaterial } from '@/hooks/useTheme';
import type { MaterialId, MaterialPreset } from '@/config/ui/material.types';
import { getMaterialMediaUrl } from '@/config/ui/materialMediaAssets';
import {
  resolveEffectiveNavFamily,
  resolveHeaderNavPillColors,
  resolveMaterialNavPillColors,
  toNavPillCssVars,
} from '@/config/ui/navAccentResolver';
import { RadialContactMenu } from '@/components/layout/RadialContactMenu';

export interface HeaderProps {
  pages: PageMeta[];
  currentPage: number;
  currentTheme?: SiteTheme;
  onSelectPage: (index: number) => void;
  onOpenAiChat?: () => void;
  onShowNotification?: (msg: string) => void;
  isBarsPinned?: boolean;
  onTogglePinBars?: () => void;
}

// Cấu hình giao diện chuẩn theo định dạng nút bên phải của Footer cho tất cả 15 trang
interface HeaderButtonStyle {
  accentColor: string;
  darkAccentColor: string;
  accentBg: string;
  accentBorder: string;
  mainTextColor: string;
  subTextColor: string;
  gradient: string;
  circleBg: string;
  ringColor: string;
  subColor: string;
  subVi: string;
  subEn: string;
}

const PAGE_FOOTER_STYLE_MAP: Record<number, HeaderButtonStyle> = {
  0: {
    accentColor: '#D97706',
    darkAccentColor: '#FBBF24',
    accentBg: 'bg-amber-50/90 dark:bg-amber-950/70',
    accentBorder: 'border-amber-400/80 dark:border-amber-500/80',
    mainTextColor: 'text-amber-950 dark:text-amber-100',
    subTextColor: 'text-amber-700 dark:text-amber-400',
    gradient: 'from-[#B45309] via-[#D97706] to-[#F59E0B]',
    circleBg: 'bg-amber-500/90',
    ringColor: 'ring-amber-400/55',
    subColor: 'text-amber-600 dark:text-amber-300',
    subVi: 'Tổng quan',
    subEn: 'Overview',
  },
  1: {
    accentColor: '#EA580C',
    darkAccentColor: '#FB923C',
    accentBg: 'bg-orange-50/90 dark:bg-orange-950/70',
    accentBorder: 'border-orange-400/80 dark:border-orange-500/80',
    mainTextColor: 'text-orange-950 dark:text-orange-100',
    subTextColor: 'text-orange-700 dark:text-orange-400',
    gradient: 'from-[#C2410C] via-[#EA580C] to-[#F97316]',
    circleBg: 'bg-orange-500/90',
    ringColor: 'ring-orange-400/55',
    subColor: 'text-orange-600 dark:text-orange-300',
    subVi: 'Tâm thư',
    subEn: 'Cover Letter',
  },
  2: {
    accentColor: '#E11D48',
    darkAccentColor: '#FB7185',
    accentBg: 'bg-rose-50/90 dark:bg-rose-950/70',
    accentBorder: 'border-rose-400/80 dark:border-rose-500/80',
    mainTextColor: 'text-rose-950 dark:text-rose-100',
    subTextColor: 'text-rose-700 dark:text-rose-400',
    gradient: 'from-[#BE123C] via-[#E11D48] to-[#F43F5E]',
    circleBg: 'bg-rose-500/90',
    ringColor: 'ring-rose-400/55',
    subColor: 'text-rose-600 dark:text-rose-300',
    subVi: 'Hồ sơ',
    subEn: 'Profile',
  },
  3: {
    accentColor: '#0284C7',
    darkAccentColor: '#38BDF8',
    accentBg: 'bg-sky-50/90 dark:bg-sky-950/70',
    accentBorder: 'border-sky-400/80 dark:border-sky-500/80',
    mainTextColor: 'text-sky-950 dark:text-sky-100',
    subTextColor: 'text-sky-700 dark:text-sky-400',
    gradient: 'from-[#0369A1] via-[#0284C7] to-[#0EA5E9]',
    circleBg: 'bg-sky-500/90',
    ringColor: 'ring-sky-400/55',
    subColor: 'text-sky-600 dark:text-sky-300',
    subVi: 'Đào tạo',
    subEn: 'Education',
  },
  4: {
    accentColor: '#059669',
    darkAccentColor: '#34D399',
    accentBg: 'bg-emerald-50/90 dark:bg-emerald-950/70',
    accentBorder: 'border-emerald-400/80 dark:border-emerald-500/80',
    mainTextColor: 'text-emerald-950 dark:text-emerald-100',
    subTextColor: 'text-emerald-700 dark:text-emerald-400',
    gradient: 'from-[#047857] via-[#059669] to-[#0D9488]',
    circleBg: 'bg-emerald-500/90',
    ringColor: 'ring-emerald-400/55',
    subColor: 'text-emerald-600 dark:text-emerald-300',
    subVi: 'Giải pháp',
    subEn: 'Services',
  },
  5: {
    accentColor: '#0891B2',
    darkAccentColor: '#22D3EE',
    accentBg: 'bg-cyan-50/90 dark:bg-cyan-950/70',
    accentBorder: 'border-cyan-400/80 dark:border-cyan-500/80',
    mainTextColor: 'text-cyan-950 dark:text-cyan-100',
    subTextColor: 'text-cyan-700 dark:text-cyan-400',
    gradient: 'from-[#0E7490] via-[#0891B2] to-[#06B6D4]',
    circleBg: 'bg-cyan-500/90',
    ringColor: 'ring-cyan-400/55',
    subColor: 'text-cyan-600 dark:text-cyan-300',
    subVi: '22+ Năm',
    subEn: '22+ Years',
  },
  6: {
    accentColor: '#7C3AED',
    darkAccentColor: '#A78BFA',
    accentBg: 'bg-violet-50/90 dark:bg-violet-950/70',
    accentBorder: 'border-violet-400/80 dark:border-violet-500/80',
    mainTextColor: 'text-violet-950 dark:text-violet-100',
    subTextColor: 'text-violet-700 dark:text-violet-400',
    gradient: 'from-[#4C1D95] via-[#6D28D9] to-[#8B5CF6]',
    circleBg: 'bg-violet-500/90',
    ringColor: 'ring-violet-400/55',
    subColor: 'text-violet-600 dark:text-violet-300',
    subVi: 'SWOT CX',
    subEn: 'SWOT Matrix',
  },
  7: {
    accentColor: '#0D9488',
    darkAccentColor: '#2DD4BF',
    accentBg: 'bg-teal-50/90 dark:bg-teal-950/70',
    accentBorder: 'border-teal-400/80 dark:border-teal-500/80',
    mainTextColor: 'text-teal-950 dark:text-teal-100',
    subTextColor: 'text-teal-700 dark:text-teal-400',
    gradient: 'from-[#0F766E] via-[#0D9488] to-[#14B8A6]',
    circleBg: 'bg-teal-500/90',
    ringColor: 'ring-teal-400/55',
    subColor: 'text-teal-600 dark:text-teal-300',
    subVi: 'Thực chiến',
    subEn: 'Projects',
  },
  8: {
    accentColor: '#2563EB',
    darkAccentColor: '#60A5FA',
    accentBg: 'bg-blue-50/90 dark:bg-blue-950/70',
    accentBorder: 'border-blue-400/80 dark:border-blue-500/80',
    mainTextColor: 'text-blue-950 dark:text-blue-100',
    subTextColor: 'text-blue-700 dark:text-blue-400',
    gradient: 'from-[#1E40AF] via-[#2563EB] to-[#3B82F6]',
    circleBg: 'bg-blue-500/90',
    ringColor: 'ring-blue-400/55',
    subColor: 'text-blue-600 dark:text-blue-300',
    subVi: 'Công nghệ',
    subEn: 'Systems',
  },
  9: {
    accentColor: '#4D7C0F',
    darkAccentColor: '#A3E635',
    accentBg: 'bg-lime-50/90 dark:bg-lime-950/70',
    accentBorder: 'border-lime-400/80 dark:border-lime-500/80',
    mainTextColor: 'text-lime-950 dark:text-lime-100',
    subTextColor: 'text-lime-700 dark:text-lime-400',
    gradient: 'from-[#3F6212] via-[#4D7C0F] to-[#65A30D]',
    circleBg: 'bg-lime-600/90',
    ringColor: 'ring-lime-400/55',
    subColor: 'text-lime-600 dark:text-lime-300',
    subVi: 'Hỏi & Đáp',
    subEn: 'Interview',
  },
  10: {
    accentColor: '#EA580C',
    darkAccentColor: '#FB923C',
    accentBg: 'bg-orange-50/90 dark:bg-orange-950/70',
    accentBorder: 'border-orange-400/80 dark:border-orange-500/80',
    mainTextColor: 'text-orange-950 dark:text-orange-100',
    subTextColor: 'text-orange-700 dark:text-orange-400',
    gradient: 'from-[#9A3412] via-[#C2410C] to-[#EA580C]',
    circleBg: 'bg-orange-600/90',
    ringColor: 'ring-orange-400/55',
    subColor: 'text-orange-600 dark:text-orange-300',
    subVi: 'Phong thủy',
    subEn: 'Horoscope',
  },
  11: {
    accentColor: '#7C3AED',
    darkAccentColor: '#C084FC',
    accentBg: 'bg-purple-50/90 dark:bg-purple-950/70',
    accentBorder: 'border-purple-400/80 dark:border-purple-500/80',
    mainTextColor: 'text-purple-950 dark:text-purple-100',
    subTextColor: 'text-purple-700 dark:text-purple-400',
    gradient: 'from-[#5B21B6] via-[#7C3AED] to-[#A78BFA]',
    circleBg: 'bg-purple-500/90',
    ringColor: 'ring-purple-400/55',
    subColor: 'text-purple-600 dark:text-purple-300',
    subVi: 'Khoảnh khắc',
    subEn: 'Memories',
  },
  12: {
    accentColor: '#4338CA',
    darkAccentColor: '#A5B4FC',
    accentBg: 'bg-indigo-50/90 dark:bg-indigo-950/70',
    accentBorder: 'border-indigo-400/80 dark:border-indigo-500/80',
    mainTextColor: 'text-indigo-950 dark:text-indigo-100',
    subTextColor: 'text-indigo-700 dark:text-indigo-400',
    gradient: 'from-[#312E81] via-[#4338CA] to-[#6366F1]',
    circleBg: 'bg-indigo-500/90',
    ringColor: 'ring-indigo-400/60',
    subColor: 'text-indigo-600 dark:text-indigo-300',
    subVi: 'Kết nối',
    subEn: 'Contact',
  },
  13: {
    accentColor: '#0284C7',
    darkAccentColor: '#38BDF8',
    accentBg: 'bg-sky-50/90 dark:bg-sky-950/70',
    accentBorder: 'border-sky-400/80 dark:border-sky-500/80',
    mainTextColor: 'text-sky-950 dark:text-sky-100',
    subTextColor: 'text-sky-700 dark:text-sky-400',
    gradient: 'from-[#0284C7] via-[#0EA5E9] to-[#38BDF8]',
    circleBg: 'bg-sky-500/90',
    ringColor: 'ring-sky-400/60',
    subColor: 'text-sky-600 dark:text-sky-300',
    subVi: 'Trợ lý 24/7',
    subEn: '24/7 AI',
  },
  14: {
    accentColor: '#E11D48',
    darkAccentColor: '#FDA4AF',
    accentBg: 'bg-rose-50/90 dark:bg-rose-950/70',
    accentBorder: 'border-rose-400/80 dark:border-rose-500/80',
    mainTextColor: 'text-rose-950 dark:text-rose-100',
    subTextColor: 'text-rose-700 dark:text-rose-400',
    gradient: 'from-[#BE123C] via-[#E11D48] to-[#FB7185]',
    circleBg: 'bg-rose-500/90',
    ringColor: 'ring-rose-400/55',
    subColor: 'text-rose-600 dark:text-rose-300',
    subVi: 'Tùy chỉnh',
    subEn: 'Wallpaper',
  },
};

const HIDDEN_HEADER_PAGE_IDS = [13, 14, 16];
const HEADER_ORDER_IDS = [0, 1, 2, 3, 6, 4, 5, 7, 8, 9, 10, 11, 12];

const NAV_KEY_BY_PAGE_ID: Record<number, string> = {
  0: 'home',
  1: 'letter',
  2: 'profile',
  3: 'education',
  6: 'skills',
  5: 'experience',
  8: 'competency',
  4: 'services',
  7: 'projects',
  9: 'interview',
  10: 'direction',
  11: 'memories',
  16: 'documents',
  12: 'contact',
};

export const Header: React.FC<HeaderProps> = React.memo(({
  pages,
  currentPage,
  currentTheme = 'liquid-glass',
  onSelectPage,
  onShowNotification,
  isBarsPinned = false,
  onTogglePinBars,
}) => {
  const { language } = useLanguage();

  // Hiển thị các trang trên menu icon Header
  const visiblePages = (pages || []).filter(
    (p: any) => p.name !== 'Nội dung không tồn tại' && !HIDDEN_HEADER_PAGE_IDS.includes(p.id)
  );

  const orderedPages = HEADER_ORDER_IDS.map((id) =>
    visiblePages.find((page: any) => page.id === id)
  ).filter(Boolean) as any[];

  const extraPages = visiblePages.filter(
    (p: any) => !HEADER_ORDER_IDS.includes(p.id) && !HIDDEN_HEADER_PAGE_IDS.includes(p.id)
  );
  const headerPages = [...orderedPages, ...extraPages];

  const { cardStyle, isDark, toggleLightDark, customPrimaryColor } = useTheme();
  const { materialId, activeMaterial, materials, setMaterial } = useMaterial();
  void currentTheme;
  const headerFamilyId = resolveEffectiveNavFamily(materialId, cardStyle);

  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const pillBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const navSlotRefs = useRef<(HTMLLIElement | null)[]>([]);
  const materialBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const materialSlotRefs = useRef<(HTMLLIElement | null)[]>([]);
  const contactSlotRef = useRef<HTMLElement | null>(null);

  const [focusedNavIndex, setFocusedNavIndex] = useState<number | null>(null);
  const [hoveredNavIndex, setHoveredNavIndex] = useState<number | null>(null);
  const [hoveredMaterialIndex, setHoveredMaterialIndex] = useState<number | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isContactMenuOpen, setIsContactMenuOpen] = useState(false);
  const [isMaterialBarOpen, setIsMaterialBarOpen] = useState(false);
  const [pendingMaterialId, setPendingMaterialId] = useState<MaterialId | null>(null);
  const [mounted, setMounted] = useState(false);
  const [isCompactMobile, setIsCompactMobile] = useState<boolean>(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [viewportWidth, setViewportWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileMenuPopupRef = useRef<HTMLDivElement>(null);
  const [mobilePopupCoords, setMobilePopupCoords] = useState<{
    top: number;
    left: number;
    width: number;
    maxHeight: number;
  }>({ top: 72, left: 8, width: 300, maxHeight: 420 });

  useEffect(() => {
    setMounted(true);
  }, []);

  const resolvePillColors = (pageId: number) =>
    resolveHeaderNavPillColors({
      pageId,
      materialId,
      cardStyle,
      isDark,
      customPrimaryColor,
    });

  const resolveMaterialPillColors = (presetId: string) =>
    resolveMaterialNavPillColors({
      presetId,
      materialId,
      cardStyle,
      isDark,
      customPrimaryColor,
    });

  const resolvePillAccent = (pageId: number, _paletteIndex?: number) =>
    resolvePillColors(pageId).accent;

  useLayoutEffect(() => {
    const syncViewportState = () => {
      const width = typeof window !== 'undefined' ? window.innerWidth : 1280;
      setViewportWidth(width);
      setIsCompactMobile(width < 768);
    };

    syncViewportState();
    window.addEventListener('resize', syncViewportState);
    return () => window.removeEventListener('resize', syncViewportState);
  }, []);

  // Tự động đóng menu phụ khi chuyển trang
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsContactMenuOpen(false);
    setFocusedNavIndex(null);
    setHoveredNavIndex(null);
  }, [currentPage]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const clearNavHoverAndFocus = () => {
      setHoveredNavIndex(null);
      setHoveredMaterialIndex(null);
      setFocusedNavIndex(null);
    };
    const handleVisibilityChange = () => {
      if (document.hidden) clearNavHoverAndFocus();
    };
    window.addEventListener('blur', clearNavHoverAndFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('blur', clearNavHoverAndFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Đóng thanh chất liệu bằng phím Escape và reset hover state
  useEffect(() => {
    setHoveredMaterialIndex(null);
    if (!isMaterialBarOpen) {
      setPendingMaterialId(null);
      return;
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setPendingMaterialId(null);
      setIsMaterialBarOpen(false);
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isMaterialBarOpen]);

  useEffect(() => {
    if (!isCompactMobile && isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
  }, [isCompactMobile, isMobileMenuOpen]);

  useEffect(() => {
    if (!isMobileMenuOpen || !isCompactMobile) return;

    const updateMobilePopupCoords = () => {
      const triggerEl = mobileTriggerRef.current;
      if (!triggerEl) return;
      const rect = triggerEl.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const left = Math.max(8, Math.min(Math.round(rect.left), vw - 260));
      const top = Math.max(8, Math.round(rect.bottom + 8));
      const width = Math.min(320, Math.max(240, vw - left - 8));
      const maxHeight = Math.max(220, vh - top - 88);
      setMobilePopupCoords({ top, left, width, maxHeight });
    };

    updateMobilePopupCoords();
    const timer = window.setTimeout(updateMobilePopupCoords, 16);

    const handleOutsidePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (mobileTriggerRef.current?.contains(target)) return;
      if (mobileMenuPopupRef.current?.contains(target)) return;
      setIsMobileMenuOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('resize', updateMobilePopupCoords);
    window.addEventListener('scroll', updateMobilePopupCoords, true);
    document.addEventListener('mousedown', handleOutsidePointerDown);
    document.addEventListener('touchstart', handleOutsidePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', updateMobilePopupCoords);
      window.removeEventListener('scroll', updateMobilePopupCoords, true);
      document.removeEventListener('mousedown', handleOutsidePointerDown);
      document.removeEventListener('touchstart', handleOutsidePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileMenuOpen, isCompactMobile]);

  useEffect(() => {
    if (isCompactMobile || isMaterialBarOpen) return;
    const nav = navRef.current;
    if (!nav) return;

    const rafId = window.requestAnimationFrame(() => {
      const activeEl = nav.querySelector(`#nav-item-${currentPage}`) as HTMLElement | null;
      if (!activeEl) return;

      const isScrollable = nav.scrollWidth > nav.clientWidth + 4;
      if (isScrollable) {
        const navRect = nav.getBoundingClientRect();
        const btnRect = activeEl.getBoundingClientRect();
        const btnCenter = btnRect.left - navRect.left + nav.scrollLeft + btnRect.width / 2;
        const maxScroll = Math.max(0, nav.scrollWidth - nav.clientWidth);
        const targetScrollLeft = Math.max(0, Math.min(maxScroll, btnCenter - nav.clientWidth / 2));
        nav.scrollTo({ left: targetScrollLeft, behavior: 'auto' });
      } else if (nav.scrollLeft !== 0) {
        nav.scrollTo({ left: 0, behavior: 'auto' });
      }
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [currentPage, viewportWidth, isCompactMobile, isMaterialBarOpen]);

  useEffect(() => {
    if (!isMaterialBarOpen) return;
    const nav = navRef.current;
    if (!nav) return;

    const rafId = window.requestAnimationFrame(() => {
      const targetId = pendingMaterialId || materialId;
      const activeEl = nav.querySelector(`#header-material-btn-${targetId}`) as HTMLElement | null;
      if (!activeEl) return;

      const isScrollable = nav.scrollWidth > nav.clientWidth + 4;
      if (isScrollable) {
        const navRect = nav.getBoundingClientRect();
        const btnRect = activeEl.getBoundingClientRect();
        const btnCenter = btnRect.left - navRect.left + nav.scrollLeft + btnRect.width / 2;
        const maxScroll = Math.max(0, nav.scrollWidth - nav.clientWidth);
        const targetScrollLeft = Math.max(0, Math.min(maxScroll, btnCenter - nav.clientWidth / 2));
        nav.scrollTo({ left: targetScrollLeft, behavior: 'auto' });
      } else if (nav.scrollLeft !== 0) {
        nav.scrollTo({ left: 0, behavior: 'auto' });
      }
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [isMaterialBarOpen, materialId, pendingMaterialId, viewportWidth]);

  // Tính khoảng chồng mép chính xác để nút phía sau nằm trên nút trước ngay gần tiêu đề của nút trước
  useLayoutEffect(() => {
    if (typeof window === 'undefined' || (isCompactMobile && !isMaterialBarOpen)) return;

    const syncSlotOverlaps = () => {
      const clearancePx = viewportWidth < 1024 ? 8 : 10;
      const updateList = (
        slots: (HTMLLIElement | null)[],
        buttons: (HTMLButtonElement | null)[],
        count: number
      ) => {
        for (let i = 1; i < count; i += 1) {
          const slotEl = slots[i];
          const prevBtnEl = buttons[i - 1];
          if (!slotEl || !prevBtnEl) continue;

          const btnWidth = prevBtnEl.offsetWidth;
          const titleEl = prevBtnEl.querySelector('.nav-pill-title') as HTMLElement | null;
          if (!btnWidth || !titleEl) continue;

          const titleWidth = Math.min(
            titleEl.scrollWidth,
            titleEl.offsetWidth || titleEl.scrollWidth
          );
          const titleEnd = titleEl.offsetLeft + titleWidth;
          const targetX = Math.min(
            btnWidth - 14,
            Math.max(52, Math.round(titleEnd + clearancePx))
          );
          const overlapMl = -Math.max(14, Math.round(btnWidth - targetX));
          slotEl.style.setProperty('--after-prev-ml', `${overlapMl}px`);
        }
      };

      if (isMaterialBarOpen) {
        updateList(materialSlotRefs.current, materialBtnRefs.current, materials.length);
      } else {
        updateList(navSlotRefs.current, pillBtnRefs.current, headerPages.length);
      }
    };

    syncSlotOverlaps();
    const rafId = window.requestAnimationFrame(syncSlotOverlaps);
    let active = true;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) syncSlotOverlaps();
      });
    }

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
    };
  }, [
    language,
    viewportWidth,
    isCompactMobile,
    isMaterialBarOpen,
    headerPages.length,
    materials.length,
  ]);

  const selectedNavIndex = useMemo(() => {
    const idx = headerPages.findIndex((p) => p.id === currentPage);
    return idx >= 0 ? idx : null;
  }, [headerPages, currentPage]);

  const selectedMaterialIndex = useMemo(() => {
    const idx = materials.findIndex((m) => m.id === materialId);
    return idx >= 0 ? idx : null;
  }, [materials, materialId]);

  const handleMaterialKeyDown =
    (index: number, preset: MaterialPreset) => (e: React.KeyboardEvent<HTMLButtonElement>) => {
      const total = materials.length;
      if (total <= 0) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const nextIndex = (index + 1) % total;
        materialBtnRefs.current[nextIndex]?.focus();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prevIndex = (index - 1 + total) % total;
        materialBtnRefs.current[prevIndex]?.focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        materialBtnRefs.current[0]?.focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        materialBtnRefs.current[total - 1]?.focus();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (pendingMaterialId === preset.id) {
          handleApplyMaterialPreset(preset);
        } else {
          SoundEngine.playTap();
          setPendingMaterialId(preset.id);
        }
      }
    };

  const handleNavKeyDown =
    (index: number, pageId: number) => (e: React.KeyboardEvent<HTMLButtonElement>) => {
      const total = headerPages.length;
      if (total <= 0) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const nextIndex = (index + 1) % total;
        pillBtnRefs.current[nextIndex]?.focus();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prevIndex = (index - 1 + total) % total;
        pillBtnRefs.current[prevIndex]?.focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        pillBtnRefs.current[0]?.focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        pillBtnRefs.current[total - 1]?.focus();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (pageId === 12) {
          SoundEngine.playContactNavSound(0);
          setIsContactMenuOpen((prev) => !prev);
        } else {
          SoundEngine.playHeaderNavSound(pageId);
          setIsContactMenuOpen(false);
          onSelectPage(pageId);
        }
      }
    };

  const activePageMeta = useMemo(
    () => (pages || []).find((p: any) => p.id === currentPage) || headerPages[0],
    [pages, currentPage, headerPages]
  );

  const activePageTitle = useMemo(() => {
    if (currentPage === 12) {
      return language === 'en' ? 'Contact' : 'Liên hệ';
    }
    if (!activePageMeta) {
      return language === 'en' ? 'Home' : 'Trang chủ';
    }
    return language === 'en' && activePageMeta.shortTitleEn
      ? activePageMeta.shortTitleEn
      : activePageMeta.shortTitle || activePageMeta.name;
  }, [activePageMeta, currentPage, language]);

  const activeHeaderIdx = headerPages.findIndex((p: any) => p.id === currentPage);
  const mobileTriggerAccent = resolvePillAccent(
    currentPage,
    activeHeaderIdx >= 0 ? activeHeaderIdx : headerPages.length
  );

  const mobileCategoryDrawer =
    mounted && isCompactMobile
      ? createPortal(
          <AnimatePresence>
            {isMobileMenuOpen && (
              <motion.div
                ref={mobileMenuPopupRef}
                id="mobile-nav-menu-popup"
                role="menu"
                aria-label={language === 'en' ? 'Navigation category menu' : 'Danh mục điều hướng'}
                initial={{ opacity: 0, y: -10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="theme-popup border rounded-[var(--radius-popup,16px)] fixed z-[999999] p-3 flex flex-col gap-2 overflow-y-auto horizontal-scroll-smooth pointer-events-auto select-none"
                style={{
                  top: `${mobilePopupCoords.top}px`,
                  left: `${mobilePopupCoords.left}px`,
                  width: `${mobilePopupCoords.width}px`,
                  maxWidth: 'calc(100vw - 16px)',
                  maxHeight: `${mobilePopupCoords.maxHeight}px`,
                  background: 'var(--bg-popup, var(--bg-card, #ffffff))',
                  borderColor: 'var(--border-popup, var(--border-card, var(--border-color)))',
                  boxShadow: 'var(--shadow-popup, var(--shadow-card))',
                }}
              >
                <div
                  className="flex items-center justify-between gap-2 px-1.5 pb-2 border-b"
                  style={{ borderColor: 'var(--border-muted, rgba(148, 163, 184, 0.24))' }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <WebIcon
                      name="layout-grid"
                      animated={false}
                      className="w-4 h-4 shrink-0"
                      style={{ color: mobileTriggerAccent }}
                    />
                    <span
                      className="text-xs font-bold tracking-wider truncate"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {language === 'en' ? 'Menu Categories' : 'Danh mục menu'}
                    </span>
                    <span
                      className="px-1.5 py-0.5 typo-badge font-bold rounded-full shrink-0"
                      style={{
                        backgroundColor: 'color-mix(in srgb, var(--color-primary, #4F46E5) 14%, transparent)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {headerPages.length + 1}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label={language === 'en' ? 'Close menu' : 'Đóng danh mục'}
                    onClick={() => {
                      SoundEngine.playMobileMenuSound(false);
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-7 h-7 rounded-full inline-flex items-center justify-center cursor-pointer transition-opacity hover:opacity-80"
                    style={{
                      background: 'var(--surface-tertiary-bg, rgba(148, 163, 184, 0.14))',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <WebIcon name="x" animated={false} className="w-3.5 h-3.5" />
                  </button>
                </div>

                  <div className="flex flex-col gap-1.5">
                  {headerPages.map((page: any, index: number) => {
                    const styleCfg = PAGE_FOOTER_STYLE_MAP[page.id] || PAGE_FOOTER_STYLE_MAP[0];
                    const isSelected = page.id === currentPage;
                    const pageTitle =
                      language === 'en' && page.shortTitleEn
                        ? page.shortTitleEn
                        : page.shortTitle || page.name;
                    const pageSub = language === 'en' ? styleCfg.subEn : styleCfg.subVi;

                    return (
                      <button
                        key={`mobile-cat-${page.id}`}
                        id={`mobile-nav-item-${page.id}`}
                        type="button"
                        role="menuitem"
                        aria-current={isSelected ? 'page' : undefined}
                        data-active={isSelected ? 'true' : 'false'}
                        onClick={() => {
                          SoundEngine.playHeaderNavSound(page.id);
                          onSelectPage(page.id);
                          setIsMobileMenuOpen(false);
                        }}
                        className="nav-pill relative w-full inline-flex items-center rounded-[999px] gap-[8px] cursor-pointer border px-2 sm:px-3 py-1 sm:py-1.5 text-left"
                        style={
                          {
                            ...toNavPillCssVars(resolvePillColors(page.id)),
                            minHeight: viewportWidth < 640 ? '36px' : '50px',
                          } as React.CSSProperties
                        }
                      >
                        <div className="nav-pill-icon-badge relative z-10 w-[30px] h-[30px] sm:w-[34px] sm:h-[34px] rounded-full flex items-center justify-center shrink-0 leading-none p-0 overflow-hidden ring-1 ring-white/30">
                          <WebIcon
                            name={page.icon || 'home'}
                            isActive={isSelected}
                            className="nav-pill-icon-svg w-[17px] h-[17px] sm:w-[19px] sm:h-[19px] text-center block shrink-0"
                          />
                        </div>
                        <div className="nav-pill-divider w-[1.5px] h-[18px] sm:h-[22px] shrink-0 rounded-[999px]" />
                        <div className="flex items-center justify-between gap-2 min-w-0 flex-1">
                          <span className="nav-pill-title typo-nav font-bold leading-tight font-play tracking-tight truncate">
                            {pageTitle}
                          </span>
                          <span
                            className="typo-caption font-medium opacity-70 truncate shrink-0"
                            style={{ color: 'var(--text-secondary, var(--text-muted))' }}
                          >
                            {pageSub}
                          </span>
                        </div>
                      </button>
                    );
                  })}

                  {/* Liên hệ & Đặt lịch */}
                  {(() => {
                    const contactIdx = headerPages.length;
                    const contactStyleCfg = PAGE_FOOTER_STYLE_MAP[12] || PAGE_FOOTER_STYLE_MAP[0];
                    const isContactSelected = currentPage === 12;
                    return (
                      <button
                        id="mobile-nav-item-contact"
                        type="button"
                        role="menuitem"
                        aria-current={isContactSelected ? 'page' : undefined}
                        data-active={isContactSelected ? 'true' : 'false'}
                        onClick={() => {
                          SoundEngine.playContactNavSound(0);
                          onSelectPage(12);
                          setIsMobileMenuOpen(false);
                        }}
                        className="nav-pill relative w-full inline-flex items-center rounded-[999px] gap-[8px] cursor-pointer border px-2 sm:px-3 py-1 sm:py-1.5 text-left"
                        style={
                          {
                            ...toNavPillCssVars(resolvePillColors(12)),
                            minHeight: viewportWidth < 640 ? '36px' : '50px',
                          } as React.CSSProperties
                        }
                      >
                        <div className="nav-pill-icon-badge relative z-10 w-[30px] h-[30px] sm:w-[34px] sm:h-[34px] rounded-full flex items-center justify-center shrink-0 leading-none p-0 overflow-hidden ring-1 ring-white/30">
                          <WebIcon
                            name="contact"
                            isActive={isContactSelected}
                            className="nav-pill-icon-svg w-[17px] h-[17px] sm:w-[19px] sm:h-[19px] text-center block shrink-0"
                          />
                        </div>
                        <div className="nav-pill-divider w-[1.5px] h-[18px] shrink-0 rounded-[999px]" />
                        <div className="flex items-center justify-between gap-2 min-w-0 flex-1">
                          <span className="nav-pill-title typo-nav font-bold leading-tight font-play tracking-tight truncate">
                            {language === 'en' ? 'Contact' : 'Liên hệ'}
                          </span>
                          <span
                            className="typo-caption font-medium opacity-70 truncate shrink-0"
                            style={{ color: 'var(--text-secondary, var(--text-muted))' }}
                          >
                            {language === 'en' ? contactStyleCfg.subEn : contactStyleCfg.subVi}
                          </span>
                        </div>
                      </button>
                    );
                  })()}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  const isEn = language === 'en';


  const resolveMaterialPreviewUrl = (preset: MaterialPreset): string => {
    if (preset.id === 'cowhide-leather' && isDark) {
      return getMaterialMediaUrl('cowhide-leather-dark-macro');
    }
    const previewAssetKey = isDark
      ? preset.previewAssetKeyDark || preset.previewAssetKey
      : preset.previewAssetKey;
    return previewAssetKey ? getMaterialMediaUrl(previewAssetKey) : '';
  };

  const handleApplyMaterialPreset = (preset: MaterialPreset, appearanceOverride?: 'light' | 'dark') => {
    SoundEngine.playPopupOptionSound();
    setMaterial(preset.id);
    if (appearanceOverride) {
      toggleLightDark(appearanceOverride === 'dark');
    }
    setPendingMaterialId(null);
    setHoveredMaterialIndex(null);
    setIsMaterialBarOpen(false);
  };

  const handleMaterialButtonClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    preset: MaterialPreset
  ) => {
    e.stopPropagation();
    if (e.detail > 0) e.currentTarget.blur();
    if (pendingMaterialId === preset.id) {
      handleApplyMaterialPreset(preset);
      return;
    }
    SoundEngine.playTap();
    setPendingMaterialId(preset.id);
  };

  // Reset pending 1st-click state if user clicks anywhere outside the material switcher buttons
  useEffect(() => {
    if (!pendingMaterialId) return;
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('#header-material-switcher-list')) return;
      setPendingMaterialId(null);
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [pendingMaterialId]);

  const activeMaterialPreviewUrl = resolveMaterialPreviewUrl(activeMaterial.preset);

  /* Nút Icon Chất liệu nền nằm ở khu vực bên trái Header (#app-header) */
  const leftMaterialButtonElement = (
    <div
      id="header-left-material-area"
      data-element-name="Khu vực icon chất liệu nền (Trái Header)"
      data-element-type="container"
      data-element-page="global"
      data-element-parent="app-header"
      className="shrink-0 flex items-center mr-1.5 sm:mr-2 z-20 pointer-events-auto"
    >
      <button
        id="header-material-toggle-btn"
        type="button"
        aria-pressed={isMaterialBarOpen}
        aria-expanded={isMaterialBarOpen}
        data-active={isMaterialBarOpen ? 'true' : 'false'}
        data-preview-material={materialId}
        onClick={(e) => {
          e.stopPropagation();
          if (e.detail > 0) e.currentTarget.blur();
          SoundEngine.playFooterUtilitySound('appearance');
          setIsMobileMenuOpen(false);
          setIsContactMenuOpen(false);
          setPendingMaterialId(null);
          setIsMaterialBarOpen((prev) => !prev);
        }}
        aria-label={
          isEn
            ? isMaterialBarOpen
              ? 'Back to Navigation Menu'
              : `Background Material: ${activeMaterial.preset.nameEn}`
            : isMaterialBarOpen
              ? 'Quay lại menu điều hướng'
              : `Chất liệu nền: ${activeMaterial.preset.nameVi}`
        }
        style={
          {
            '--nav-pill-accent': isMaterialBarOpen ? '#D97706' : mobileTriggerAccent,
            '--material-preview-tex': activeMaterialPreviewUrl
              ? `url("${activeMaterialPreviewUrl}")`
              : 'none',
            width: viewportWidth < 640 ? '36px' : '44px',
            minWidth: viewportWidth < 640 ? '36px' : '44px',
            maxWidth: viewportWidth < 640 ? '36px' : '44px',
            height: viewportWidth < 640 ? '36px' : '44px',
            minHeight: viewportWidth < 640 ? '36px' : '44px',
            maxHeight: viewportWidth < 640 ? '36px' : '44px',
            padding: '0px',
          } as React.CSSProperties
        }
        className="nav-pill header-material-trigger-btn relative inline-flex items-center justify-center rounded-full cursor-pointer border transition-all duration-200 select-none"
      >
        <div className="nav-pill-icon-badge relative z-10 w-[30px] h-[30px] sm:w-[34px] sm:h-[34px] rounded-full flex items-center justify-center shrink-0 leading-none p-0 overflow-hidden ring-1 ring-white/30">
          <WebIcon
            name={isMaterialBarOpen ? 'x' : activeMaterial.preset.icon || 'gem'}
            isActive={isMaterialBarOpen}
            className="nav-pill-icon-svg w-[17px] h-[17px] sm:w-[19px] sm:h-[19px] transition-transform duration-200"
          />
        </div>
      </button>
    </div>
  );

  /* Nút Icon Ghim đưa vào khu vực bên phải bên trong Header (#app-header) */
  const pinButtonElement = onTogglePinBars ? (
    <div
      id="header-pin-btn-wrapper"
      data-element-name="Khung nút ghim thu gọn Header & Footer (Phải Header)"
      data-element-type="container"
      data-element-page="global"
      data-element-parent="app-header"
      className="shrink-0 flex items-center ml-1.5 sm:ml-2 z-20 pointer-events-auto"
    >
      <button
        id="header-pin-bars-btn"
        type="button"
        aria-pressed={isBarsPinned}
        data-active={isBarsPinned ? 'true' : 'false'}
        onClick={(e) => {
          e.stopPropagation();
          if (e.detail > 0) e.currentTarget.blur();
          SoundEngine.playPinButtonSound(!isBarsPinned);
          onTogglePinBars();
        }}
        title={
          isEn
            ? isBarsPinned
              ? 'Auto-hide Header & Footer: ON (Click to show full bars)'
              : 'Auto-hide Header & Footer: OFF (Click to retract bars on hover)'
            : isBarsPinned
              ? 'Đang bật ghim thu gọn Header & Footer (Nhấn để hiển thị đầy đủ)'
              : 'Ghim thu gọn Header & Footer (Nhấn để tự động ẩn khi không rê chuột)'
        }
        aria-label={
          isEn
            ? 'Toggle auto-hide Header and Footer'
            : 'Bật/tắt ghim thu gọn thanh Header và Footer'
        }
        style={
          {
            '--nav-pill-accent': isBarsPinned ? '#10B981' : mobileTriggerAccent,
            width: viewportWidth < 640 ? '36px' : '44px',
            minWidth: viewportWidth < 640 ? '36px' : '44px',
            maxWidth: viewportWidth < 640 ? '36px' : '44px',
            height: viewportWidth < 640 ? '36px' : '44px',
            minHeight: viewportWidth < 640 ? '36px' : '44px',
            maxHeight: viewportWidth < 640 ? '36px' : '44px',
            padding: '0px',
          } as React.CSSProperties
        }
        className="nav-pill relative inline-flex items-center justify-center rounded-full cursor-pointer border transition-all duration-200 select-none"
      >
        <div className="nav-pill-icon-badge relative z-10 w-[30px] h-[30px] sm:w-[34px] sm:h-[34px] rounded-full flex items-center justify-center shrink-0 leading-none p-0 overflow-hidden ring-1 ring-white/30">
          <WebIcon
            name="pin"
            isActive={isBarsPinned}
            className={`nav-pill-icon-svg w-[17px] h-[17px] sm:w-[19px] sm:h-[19px] transition-transform duration-200 ${
              isBarsPinned ? 'rotate-45' : 'rotate-0'
            }`}
          />
        </div>
      </button>
    </div>
  ) : null;


  const headerElement = (
    <header
      ref={headerRef}
      id="app-header"
      data-element-name="Thanh điều hướng Header chính"
      data-element-type="container"
      data-element-page="global"
      data-element-parent="website-root"
      data-shell-surface="header"
      data-floating-surface="header"
      data-card-level="1"
      data-card-surface="glass"
      data-card-elevation="floating"
      data-card-interaction="static"
      data-material-mode={isMaterialBarOpen ? 'open' : 'closed'}
      className={cn(
        'floating-glass-surface floating-surface--header relative mx-auto flex h-full min-w-0 w-[var(--home-main-card-w,var(--header-synced-w,calc(100vw_-_16px)))] max-w-[var(--home-main-card-w,var(--header-synced-w,calc(100vw_-_16px)))] sm:w-[var(--home-main-card-w,var(--header-synced-w,min(calc(100vw_-_32px),var(--main-card-target-w,1200px))))] sm:max-w-[var(--home-main-card-w,var(--header-synced-w,var(--main-card-target-w,1200px)))] md:w-[var(--home-main-card-w,var(--header-synced-w,min(calc(100vw_-_32px),var(--main-card-target-w,1200px))))] md:max-w-[var(--home-main-card-w,var(--header-synced-w,var(--main-card-target-w,1200px)))] shrink-0 items-center justify-between px-2.5 py-[5px] sm:px-4 lg:px-[22px]',
        isMobileMenuOpen || isContactMenuOpen ? 'z-[99999]' : 'z-20'
      )}
    >
      {/* Khu vực bên trái Header: Icon Chất liệu nền */}
      {leftMaterialButtonElement}

      {/* Khu vực giữa Header: Menu icon bình thường HOẶC danh sách nút Chất liệu */}
      <nav
        ref={navRef}
        id="header-center"
        data-theme-synced="true"
        data-material-bar-open={isMaterialBarOpen ? 'true' : 'false'}
        aria-label={
          isMaterialBarOpen
            ? isEn
              ? 'Background material selector'
              : 'Chọn chất liệu nền giao diện'
            : isEn
              ? 'Primary navigation'
              : 'Điều hướng chính'
        }
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') {
            setHoveredNavIndex(null);
            setHoveredMaterialIndex(null);
          }
        }}
        onPointerCancel={() => {
          setHoveredNavIndex(null);
          setHoveredMaterialIndex(null);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            setFocusedNavIndex(null);
          }
        }}
        className={cn(
          'flex-1 min-w-0 h-full flex items-center z-10 py-0 my-auto bg-transparent relative flex-nowrap',
          isCompactMobile && !isMaterialBarOpen
            ? 'justify-center overflow-visible px-0'
            : 'justify-start overflow-x-auto overflow-y-visible horizontal-scroll-smooth px-1.5'
        )}
      >
        {isMaterialBarOpen ? (
          <ul
            id="header-material-switcher-list"
            data-btn-style="pill-flat"
            data-material-bar="true"
            data-theme-family={headerFamilyId}
            className="mx-auto my-0 flex list-none flex-nowrap items-center justify-center p-0 shrink-0"
          >
            {materials.map((preset, mIdx) => {
              const isSelected = materialId === preset.id;
              const isPending = pendingMaterialId === preset.id;
              const isHovered = hoveredMaterialIndex === mIdx;
              const isAfterActive = selectedMaterialIndex !== null && mIdx === selectedMaterialIndex + 1;
              const isAfterHovered = hoveredMaterialIndex !== null && mIdx === hoveredMaterialIndex + 1;
              const isAfterPending =
                pendingMaterialId !== null && mIdx > 0 && materials[mIdx - 1]?.id === pendingMaterialId;
              const materialLabel = isEn ? preset.nameEn : preset.nameVi;

              return (
                <li
                  key={preset.id}
                  ref={(el) => {
                    materialSlotRefs.current[mIdx] = el;
                  }}
                  id={`header-material-slot-${preset.id}`}
                  data-nav-key={`material-${preset.id}`}
                  style={{ '--stack-z': mIdx + 10 } as React.CSSProperties}
                  className={cn(
                    'nav-item-slot header-material-slot shrink-0 list-none',
                    isAfterActive && 'is-after-active',
                    isAfterHovered && 'is-after-hovered',
                    isAfterPending && 'is-after-pending'
                  )}
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') {
                      setHoveredMaterialIndex(mIdx);
                    }
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === 'mouse') {
                      setHoveredMaterialIndex((prev) => (prev === mIdx ? null : prev));
                    }
                  }}
                  onPointerCancel={() => {
                    setHoveredMaterialIndex((prev) => (prev === mIdx ? null : prev));
                  }}
                >
                  <button
                    ref={(el) => {
                      materialBtnRefs.current[mIdx] = el;
                    }}
                    id={`header-material-btn-${preset.id}`}
                    type="button"
                    data-selectable="true"
                    data-nav-key={`material-${preset.id}`}
                    data-preview-material={preset.id}
                    data-pending-apply={isPending ? 'true' : 'false'}
                    data-active={isSelected ? 'true' : 'false'}
                    aria-pressed={isSelected}
                    aria-label={
                      isPending
                        ? isEn
                          ? `Click again to apply ${preset.nameEn}`
                          : `Nhấn lần 2 để áp dụng ${preset.nameVi}`
                        : isEn
                          ? `${preset.nameEn} — click twice to apply`
                          : `${preset.nameVi} — nhấn 2 lần để áp dụng`
                    }
                    title={
                      isPending
                        ? isEn
                          ? `${materialLabel} · Click again to apply`
                          : `${materialLabel} · Nhấn lần 2 để áp dụng`
                        : materialLabel
                    }
                    onKeyDown={handleMaterialKeyDown(mIdx, preset)}
                    onClick={(e) => handleMaterialButtonClick(e, preset)}
                    style={
                      toNavPillCssVars(resolveMaterialPillColors(preset.id)) as React.CSSProperties
                    }
                    className={cn(
                      'nav-item-btn header-material-pill-btn',
                      isSelected && 'is-active',
                      isPending && 'is-pending-confirm'
                    )}
                  >
                    <span className="nav-item-icon-wrap" aria-hidden="true">
                      <WebIcon
                        name={preset.icon || 'layers'}
                        isActive={isSelected}
                        isHovered={isHovered}
                        className="nav-pill-icon-svg w-[19px] h-[19px] shrink-0 block"
                      />
                    </span>
                    <span className="nav-pill-title typo-nav font-bold leading-tight font-play tracking-tight truncate">
                      {materialLabel}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : isCompactMobile ? (
          <div className="relative inline-flex items-center justify-center mx-auto max-w-full my-auto">
            <button
              ref={mobileTriggerRef}
              id="mobile-menu-trigger-btn"
              type="button"
              aria-haspopup="menu"
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-nav-menu-popup"
              data-active={isMobileMenuOpen ? 'true' : 'false'}
              onClick={(e) => {
                if (e.detail > 0) e.currentTarget.blur();
                SoundEngine.playMobileMenuSound(!isMobileMenuOpen);
                setIsMobileMenuOpen((prev) => !prev);
              }}
              className="nav-pill relative z-10 inline-flex items-center rounded-[999px] gap-[8px] cursor-pointer border max-w-full"
              style={
                {
                  ...toNavPillCssVars(resolvePillColors(currentPage)),
                  width: 'auto',
                  maxWidth: '100%',
                  height: viewportWidth < 640 ? '36px' : '50px',
                  minHeight: viewportWidth < 640 ? '36px' : '50px',
                  paddingTop: viewportWidth < 640 ? '1px' : '4px',
                  paddingRight: '12px',
                  paddingBottom: viewportWidth < 640 ? '1px' : '4px',
                  paddingLeft: viewportWidth < 640 ? '4px' : '12px',
                  fontWeight: 'normal',
                } as React.CSSProperties
              }
            >
              <div className="nav-pill-icon-badge relative z-10 w-[30px] h-[30px] sm:w-[34px] sm:h-[34px] rounded-full flex items-center justify-center shrink-0 leading-none p-0 overflow-hidden ring-1 ring-white/30">
                <WebIcon
                  name={isMobileMenuOpen ? 'x' : 'menu'}
                  isActive={isMobileMenuOpen}
                  className="nav-pill-icon-svg w-[17px] h-[17px] sm:w-[19px] sm:h-[19px] text-center block shrink-0"
                />
              </div>
              <div className="nav-pill-divider w-[1.5px] h-[20px] sm:h-[22px] shrink-0 rounded-[999px]" />
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  style={{ fontWeight: 'bold' }}
                  className="nav-pill-title typo-nav font-bold leading-tight font-play tracking-tight truncate"
                >
                  {isEn ? `Menu · ${activePageTitle}` : `Danh mục · ${activePageTitle}`}
                </span>
                <WebIcon
                  name="chevron-down"
                  animated={false}
                  className={`mobile-menu-chevron w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                    isMobileMenuOpen ? 'rotate-180' : ''
                  }`}
                  style={{ color: mobileTriggerAccent }}
                />
              </div>
            </button>
          </div>
        ) : (
          <ul
            data-btn-style="pill-flat"
            data-theme-family={headerFamilyId}
            className="mx-auto my-0 flex list-none flex-nowrap items-center justify-center p-0 shrink-0"
          >
            {headerPages.map((page: any, index: number) => {
              const navKey = NAV_KEY_BY_PAGE_ID[page.id] || 'home';
              const isContactBtn = page.id === 12;
              const isSelected = page.id === currentPage || (isContactBtn && isContactMenuOpen);
              const isHovered = hoveredNavIndex === index;
              const isAfterActive = selectedNavIndex !== null && index === selectedNavIndex + 1;
              const isAfterHovered = hoveredNavIndex !== null && index === hoveredNavIndex + 1;

              const pageTitle =
                isEn && page.shortTitleEn
                  ? page.shortTitleEn
                  : page.shortTitle || page.name;
              const pageSub = isEn
                ? PAGE_FOOTER_STYLE_MAP[page.id]?.subEn || ''
                : PAGE_FOOTER_STYLE_MAP[page.id]?.subVi || '';

              return (
                <li
                  key={page.id}
                  ref={(el) => {
                    navSlotRefs.current[index] = el;
                    if (isContactBtn) {
                      contactSlotRef.current = el;
                    }
                  }}
                  id={`nav-wrapper-${page.id}`}
                  data-nav-key={navKey}
                  style={{ '--stack-z': index + 10 } as React.CSSProperties}
                  className={cn(
                    'nav-item-slot shrink-0 list-none',
                    isAfterActive && 'is-after-active',
                    isAfterHovered && 'is-after-hovered'
                  )}
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') {
                      setHoveredNavIndex(index);
                    }
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === 'mouse') {
                      setHoveredNavIndex((prev) => (prev === index ? null : prev));
                    }
                  }}
                  onPointerCancel={() => {
                    setHoveredNavIndex((prev) => (prev === index ? null : prev));
                  }}
                >
                  <button
                    ref={(el) => {
                      pillBtnRefs.current[index] = el;
                    }}
                    id={`nav-item-${page.id}`}
                    type="button"
                    data-selectable="true"
                    data-nav-key={navKey}
                    data-active={isSelected ? 'true' : 'false'}
                    aria-current={page.id === currentPage ? 'page' : undefined}
                    aria-haspopup={isContactBtn ? 'menu' : undefined}
                    aria-expanded={isContactBtn ? isContactMenuOpen : undefined}
                    onFocus={() => setFocusedNavIndex(index)}
                    onKeyDown={handleNavKeyDown(index, page.id)}
                    onClick={(e) => {
                      if (e.detail > 0) e.currentTarget.blur();
                      if (isContactBtn) {
                        SoundEngine.playContactNavSound(0);
                        setIsContactMenuOpen((prev) => !prev);
                      } else {
                        SoundEngine.playHeaderNavSound(page.id);
                        setIsContactMenuOpen(false);
                        onSelectPage(page.id);
                      }
                    }}
                    title={`${pageTitle}${pageSub ? ` · ${pageSub}` : ''}`}
                    style={
                      toNavPillCssVars(resolvePillColors(page.id)) as React.CSSProperties
                    }
                    className={cn('nav-item-btn', isSelected && 'is-active')}
                  >
                    <span className="nav-item-icon-wrap" aria-hidden="true">
                      <WebIcon
                        name={page.icon || 'home'}
                        isActive={isSelected}
                        isHovered={isHovered}
                        className="nav-pill-icon-svg w-[19px] h-[19px] shrink-0 block"
                      />
                    </span>
                    <span className="nav-pill-title typo-nav font-bold leading-tight font-play tracking-tight truncate">
                      {pageTitle}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </nav>

      {/* Khu vực bên phải Header: Icon nút Ghim */}
      {pinButtonElement}
    </header>
  );

  return (
    <>
      {headerElement}
      {mobileCategoryDrawer}
      <RadialContactMenu
        isOpen={isContactMenuOpen}
        onClose={() => setIsContactMenuOpen(false)}
        onSelectTab={(tabIdx) => {
          setIsContactMenuOpen(false);
          onSelectPage(tabIdx);
        }}
        onShowNotification={onShowNotification}
        currentTab={currentPage}
        position="top"
        align="right"
        anchorRef={contactSlotRef}
      />
    </>
  );
});
