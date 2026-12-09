'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useMaterial, useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/context/LanguageContext';
import { SoundEngine } from '@/components/ui/SoundEngine';
import { PullCordLight } from './PullCordLight';

export interface HangingSignAndBulbWidgetProps {
  onShowNotification?: (msg: string) => void;
}

const SIGN_PULL_THRESHOLD = 18;
const SIGN_PULL_MAX = 36;
const MIN_DESKTOP_WIDTH = 1440;
const MIN_DESKTOP_HEIGHT = 620;
const MIN_LEFT_GUTTER_PX = 120;

/**
 * Cụm Bảng Hiệu Chiều Dọc (có dây kéo + chuông đồng nhỏ đổi giao diện)
 * và Bóng Đèn Dây Kéo (kéo đổi qua lại Sáng/Tối: Sáng -> Đèn tắt, Tối -> Đèn sáng).
 * Vị trí: Góc trên bên trái website, ngay sát mép trái thanh Header.
 */
export const HangingSignAndBulbWidget: React.FC<HangingSignAndBulbWidgetProps> = React.memo(
  ({ onShowNotification }) => {
    const { isDark, toggleLightDark } = useTheme();
    const { materialId, materials, activeMaterial, setMaterial } = useMaterial();
    const { language } = useLanguage();
    const isEn = language === 'en';

    // Ẩn cụm bảng hiệu & bóng đèn dây khi thay đổi kích thước màn hình nhỏ hơn ngưỡng an toàn
    const [hasSafeSpace, setHasSafeSpace] = useState<boolean>(() => {
      if (typeof window === 'undefined') return false;
      return (
        window.innerWidth >= MIN_DESKTOP_WIDTH &&
        window.innerHeight >= MIN_DESKTOP_HEIGHT
      );
    });

    // Trạng thái kéo & rung chuông cho Bảng Hiệu
    const [signPullY, setSignPullY] = useState(0);
    const [isSignDragging, setIsSignDragging] = useState(false);
    const [isBellRinging, setIsBellRinging] = useState(false);

    const signDragRef = useRef<{
      startY: number;
      triggered: boolean;
      moved: boolean;
      pointerId: number;
    } | null>(null);

    const bellTimerRef = useRef<number | null>(null);

    useEffect(() => {
      if (typeof window === 'undefined') return;

      const evaluateSpace = () => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        if (vw < MIN_DESKTOP_WIDTH || vh < MIN_DESKTOP_HEIGHT) {
          setHasSafeSpace(false);
          return;
        }
        const headerEl = document.getElementById('app-header');
        if (headerEl) {
          const rect = headerEl.getBoundingClientRect();
          setHasSafeSpace(rect.left >= MIN_LEFT_GUTTER_PX);
        } else {
          setHasSafeSpace(true);
        }
      };

      evaluateSpace();
      window.addEventListener('resize', evaluateSpace, { passive: true });
      window.addEventListener('orientationchange', evaluateSpace, { passive: true });

      let ro: ResizeObserver | null = null;
      const headerEl = document.getElementById('app-header');
      if (headerEl && typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(evaluateSpace);
        ro.observe(headerEl);
      }

      return () => {
        window.removeEventListener('resize', evaluateSpace);
        window.removeEventListener('orientationchange', evaluateSpace);
        ro?.disconnect();
      };
    }, []);

    useEffect(() => {
      return () => {
        if (bellTimerRef.current) window.clearTimeout(bellTimerRef.current);
      };
    }, []);

    // Chuyển sang giao diện / chất liệu kế tiếp & rung chuông (khi chỉ còn 1 chất liệu mặc định: chuyển đổi Sáng / Tối Da Bò Thủ Công)
    const triggerSwitchThemeMaterial = useCallback(() => {
      if (!materials || materials.length === 0) return;
      SoundEngine.playBrassBellRing();

      setIsBellRinging(false);
      window.requestAnimationFrame(() => {
        setIsBellRinging(true);
      });
      if (bellTimerRef.current) window.clearTimeout(bellTimerRef.current);
      bellTimerRef.current = window.setTimeout(() => {
        setIsBellRinging(false);
      }, 950);

      if (materials.length <= 1) {
        const nextDark = !isDark;
        const onlyPreset = materials[0];
        setMaterial(onlyPreset.id);
        toggleLightDark(nextDark);
        const label = isEn ? onlyPreset.nameEn : onlyPreset.nameVi;
        onShowNotification?.(
          isEn
            ? `🔔 ${label} · ${nextDark ? 'Dark' : 'Light'} Mode`
            : `🔔 ${label} · Chế độ ${nextDark ? 'Tối' : 'Sáng'}`
        );
        return;
      }

      const currentIdx = materials.findIndex((m) => m.id === materialId);
      const nextPreset = materials[(currentIdx + 1) % materials.length];
      if (!nextPreset) return;

      setMaterial(nextPreset.id);

      const label = isEn ? nextPreset.nameEn : nextPreset.nameVi;
      onShowNotification?.(
        isEn ? `🔔 Switched interface: ${label}` : `🔔 Đã chuyển giao diện: ${label}`
      );
    }, [isDark, isEn, materialId, materials, onShowNotification, setMaterial, toggleLightDark]);

    // Chuyển qua lại giữa Sáng (đèn tắt) và Tối (đèn sáng)
    const triggerToggleBulbLightDark = useCallback(() => {
      const nextDark = !isDark; // nextDark === true => Bật đèn (giao diện tối)
      SoundEngine.playPullChainClick(nextDark);
      toggleLightDark(nextDark);

      onShowNotification?.(
        nextDark
          ? isEn
            ? '💡 Lamp ON · Dark Mode activated'
            : '💡 Đã bật đèn · Chuyển sang Giao diện Tối'
          : isEn
            ? '☀️ Lamp OFF · Light Mode activated'
            : '☀️ Đã tắt đèn · Chuyển sang Giao diện Sáng'
      );
    }, [isDark, isEn, onShowNotification, toggleLightDark]);

    // Xử lý kéo dây Bảng Hiệu (hỗ trợ cả kéo thả xuống & bấm trực tiếp)
    const handleSignPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.currentTarget.setPointerCapture(e.pointerId);
      signDragRef.current = {
        startY: e.clientY,
        triggered: false,
        moved: false,
        pointerId: e.pointerId,
      };
      setIsSignDragging(true);
    };

    const handleSignPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
      const drag = signDragRef.current;
      if (!drag) return;
      const dy = Math.max(0, e.clientY - drag.startY);
      if (dy > 4) drag.moved = true;
      const damped = Math.min(SIGN_PULL_MAX, dy * 0.68);
      setSignPullY(damped);

      if (!drag.triggered && damped >= SIGN_PULL_THRESHOLD) {
        drag.triggered = true;
        triggerSwitchThemeMaterial();
      }
    };

    const handleSignPointerEnd = (e: React.PointerEvent<HTMLButtonElement>) => {
      const drag = signDragRef.current;
      if (!drag) return;
      try {
        if (e.currentTarget.hasPointerCapture(drag.pointerId)) {
          e.currentTarget.releasePointerCapture(drag.pointerId);
        }
      } catch {}
      signDragRef.current = null;
      setIsSignDragging(false);

      // Nếu người dùng bấm nhanh (không kéo đủ ngưỡng), tự động chạy nhịp giật dây xuống rồi nảy lên
      if (!drag.triggered && !drag.moved) {
        setSignPullY(22);
        triggerSwitchThemeMaterial();
        window.setTimeout(() => setSignPullY(0), 170);
      } else {
        setSignPullY(0);
      }
    };

    const currentMaterialName = isEn
      ? activeMaterial?.preset?.nameEn || 'Theme'
      : activeMaterial?.preset?.nameVi || 'Giao diện';

    // Giao diện sáng => Đèn tắt (isBulbLit = false); Giao diện tối => Đèn sáng (isBulbLit = true)
    const isBulbLit = isDark;

    if (!hasSafeSpace) {
      return null;
    }

    return (
      <div
        id="header-left-hanging-controls"
        data-element-name="Bảng hiệu dọc kéo chuông & Bóng đèn dây kéo"
        data-element-type="container"
        data-element-page="global"
        className="hidden min-[1440px]:flex items-start gap-1 pointer-events-none select-none z-[135]"
        style={{
          position: 'fixed',
          top: '0px',
          left: 'max(8px, calc(50% - (var(--home-main-card-w, min(calc(100vw - 116px), var(--main-card-target-w, 1200px))) / 2) - 118px))',
        }}
      >
        <style>{`
          @media (max-width: 1439px), (max-height: 619px) {
            #header-left-hanging-controls {
              display: none !important;
            }
          }
          #header-left-hanging-controls .hsb-sign-btn {
            background: transparent;
            border: none;
            padding: 0;
            margin: 0;
            outline: none;
            touch-action: none;
            cursor: grab;
          }
          #header-left-hanging-controls .hsb-sign-btn:active {
            cursor: grabbing;
          }
          #header-left-hanging-controls .hsb-sign-btn:focus-visible .hsb-sign-plaque {
            outline: 2px dashed var(--color-primary, #f59e0b);
            outline-offset: 3px;
          }

          #header-left-hanging-controls .hsb-sign-plaque {
            position: relative;
            width: 34px;
            min-height: 82px;
            padding: 7px 4px;
            border-radius: 7px;
            background: var(--bg-card, rgba(255, 255, 255, 0.92));
            border: 1.5px solid var(--border-card, rgba(180, 130, 62, 0.55));
            box-shadow:
              0 8px 18px -6px rgba(15, 23, 42, 0.32),
              inset 0 1px 0 rgba(255, 255, 255, 0.28);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 4px;
            transition: box-shadow 0.25s ease, border-color 0.25s ease;
          }
          #header-left-hanging-controls .hsb-sign-plaque::before {
            content: '';
            position: absolute;
            inset: 3px;
            border-radius: 4px;
            border: 1px dashed rgba(217, 164, 65, 0.58);
            pointer-events: none;
          }
          #header-left-hanging-controls .hsb-sign-btn:hover .hsb-sign-plaque {
            border-color: #d9a441;
            box-shadow:
              0 10px 22px -6px rgba(180, 125, 36, 0.42),
              inset 0 1px 0 rgba(255, 245, 210, 0.42);
          }

          #header-left-hanging-controls .hsb-vertical-label {
            writing-mode: vertical-rl;
            text-orientation: mixed;
            font-size: 10px;
            font-weight: 700;
            letter-spacing: 0.14em;
            line-height: 1;
            text-transform: uppercase;
            color: var(--text-heading, var(--text-primary));
          }

          #header-left-hanging-controls .hsb-bell-pivot {
            transform-origin: 50% 2px;
          }
          #header-left-hanging-controls .hsb-bell-pivot.is-ringing {
            animation: hsbBellRingSwing 0.92s cubic-bezier(0.36, 0.07, 0.19, 0.97);
          }
          @keyframes hsbBellRingSwing {
            0% { transform: rotate(0deg); }
            14% { transform: rotate(22deg); }
            28% { transform: rotate(-20deg); }
            44% { transform: rotate(14deg); }
            60% { transform: rotate(-10deg); }
            76% { transform: rotate(5deg); }
            88% { transform: rotate(-3deg); }
            100% { transform: rotate(0deg); }
          }

          @media (prefers-reduced-motion: reduce) {
            #header-left-hanging-controls .hsb-bell-pivot.is-ringing {
              animation: none !important;
            }
          }
        `}</style>

        {/* 1. BẢNG HIỆU CHIỀU DỌC CÓ CỌNG DÂY & CHIẾC CHUÔNG NHỎ (KÉO XUỐNG CHUYỂN ĐỔI GIAO DIỆN) */}
        <button
          id="hanging-theme-signboard"
          type="button"
          className="hsb-sign-btn no-theme-btn pointer-events-auto relative flex flex-col items-center group"
          onPointerDown={handleSignPointerDown}
          onPointerMove={handleSignPointerMove}
          onPointerUp={handleSignPointerEnd}
          onPointerCancel={handleSignPointerEnd}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setSignPullY(20);
              triggerSwitchThemeMaterial();
              window.setTimeout(() => setSignPullY(0), 170);
            }
          }}
          aria-label={
            isEn
              ? `Pull signboard bell to switch interface (Current: ${currentMaterialName})`
              : `Kéo dây chuông bảng hiệu để chuyển giao diện (Hiện tại: ${currentMaterialName})`
          }
          title={
            isEn
              ? `Pull down to switch theme (${currentMaterialName})`
              : `Kéo xuống để đổi giao diện (${currentMaterialName})`
          }
        >
          {/* Thanh gắn đỉnh trên cùng */}
          <span
            aria-hidden="true"
            className="w-7 h-1.5 rounded-b-md block shadow-xs"
            style={{
              background: 'linear-gradient(90deg, #785524, #e2c170, #785524)',
            }}
          />

          {/* Hai dây treo bảng hiệu co giãn nhẹ khi kéo */}
          <div
            aria-hidden="true"
            className="flex items-stretch justify-between w-5"
            style={{
              height: `${10 + signPullY * 0.35}px`,
              transition: isSignDragging ? 'none' : 'height 0.36s cubic-bezier(0.22, 1.4, 0.36, 1)',
            }}
          >
            <span className="w-[1.5px] h-full bg-amber-600/80 block" />
            <span className="w-[1.5px] h-full bg-amber-600/80 block" />
          </div>

          {/* Thân bảng hiệu chiều dọc */}
          <div
            className="hsb-sign-plaque"
            style={{
              transform: `translateY(${signPullY * 0.15}px)`,
              transition: isSignDragging ? 'none' : 'transform 0.36s cubic-bezier(0.22, 1.4, 0.36, 1)',
            }}
          >
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full border border-amber-400/80"
              style={{
                background: 'radial-gradient(circle at 35% 35%, #fef08a, #b45309)',
              }}
            />
            <span className="hsb-vertical-label">
              {isEn ? 'THEME' : 'GIAO DIỆN'}
            </span>
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-amber-500/80"
            />
          </div>

          {/* Cọng dây kéo phía dưới bảng hiệu */}
          <span
            aria-hidden="true"
            className="w-[2px] block rounded-full"
            style={{
              height: `${18 + signPullY * 0.65}px`,
              background: 'linear-gradient(180deg, #b47b2b, #e8c776, #8f5c1a)',
              transition: isSignDragging ? 'none' : 'height 0.34s cubic-bezier(0.22, 1.45, 0.36, 1)',
            }}
          />

          {/* Chiếc chuông đồng nhỏ rung khi kéo */}
          <div
            className={`hsb-bell-pivot ${isBellRinging ? 'is-ringing' : ''}`}
            aria-hidden="true"
          >
            <svg
              width="22"
              height="24"
              viewBox="0 0 24 26"
              className="no-theme-sync drop-shadow-md"
              data-preserve-color="true"
            >
              <defs>
                <linearGradient id="hsbBrassBell" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fef3c7" />
                  <stop offset="38%" stopColor="#eab308" />
                  <stop offset="76%" stopColor="#b45309" />
                  <stop offset="100%" stopColor="#713f12" />
                </linearGradient>
              </defs>
              {/* Khuyên đỉnh chuông */}
              <circle cx="12" cy="3" r="2.2" fill="none" stroke="#d9a441" strokeWidth="1.6" />
              {/* Thân chuông */}
              <path
                d="M12 5 C8 5, 6 9, 5.4 14.5 C5 17.5, 3.6 19, 2.8 20.2 L21.2 20.2 C20.4 19, 19 17.5, 18.6 14.5 C18 9, 16 5, 12 5 Z"
                fill="url(#hsbBrassBell)"
                stroke="#784910"
                strokeWidth="1"
              />
              {/* Ánh sáng phản chiếu trên thân chuông */}
              <path
                d="M9.4 7.8 C8.2 10.2, 7.8 13.5, 7.5 16.8"
                fill="none"
                stroke="#fffbeb"
                strokeWidth="1.3"
                strokeOpacity="0.72"
                strokeLinecap="round"
              />
              {/* Quả lắc chuông */}
              <circle cx="12" cy="22.4" r="2.3" fill="#b45309" stroke="#fef08a" strokeWidth="0.7" />
            </svg>
          </div>
        </button>

        {/* 2. ĐÈN THẢ KÉO DÂY (#465 Pull Cord Light — GIAO DIỆN SÁNG -> ĐÈN TẮT | GIAO DIỆN TỐI -> ĐÈN SÁNG) */}
        <PullCordLight
          id="hanging-light-bulb-switch"
          isOn={isBulbLit}
          onToggle={triggerToggleBulbLightDark}
          scale={0.56}
          ariaLabel={
            isBulbLit
              ? isEn
                ? 'Pull wooden bead to turn light OFF (Switch to Light Mode)'
                : 'Kéo hạt gỗ dây đèn để tắt đèn (Chuyển sang Giao diện Sáng)'
              : isEn
                ? 'Pull wooden bead to turn light ON (Switch to Dark Mode)'
                : 'Kéo hạt gỗ dây đèn để bật đèn (Chuyển sang Giao diện Tối)'
          }
          title={
            isBulbLit
              ? isEn
                ? 'Lamp ON (Dark Mode) · Pull wooden bead down to turn OFF'
                : 'Đèn đang sáng (Giao diện Tối) · Kéo hạt gỗ xuống để tắt đèn'
              : isEn
                ? 'Lamp OFF (Light Mode) · Pull wooden bead down to turn ON'
                : 'Đèn đang tắt (Giao diện Sáng) · Kéo hạt gỗ xuống để bật đèn'
          }
          statusOnText={isEn ? 'Light on · Dark Mode' : 'Đèn đang bật · Giao diện Tối'}
          statusOffText={isEn ? 'Light off · Light Mode' : 'Đèn đang tắt · Giao diện Sáng'}
        />
      </div>
    );
  }
);

HangingSignAndBulbWidget.displayName = 'HangingSignAndBulbWidget';

export default HangingSignAndBulbWidget;
