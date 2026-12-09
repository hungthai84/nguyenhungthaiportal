'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface ThienDaoIntroStageProps {
  isHidden: boolean;
  isAbsorbing: boolean;
  onOpenScroll: () => void;
  onOpenCompatTool: () => void;
}

/**
 * Màn mở đầu trang Tử Vi phong cách Thủy Mặc Đạo Gia ("Thiên Đạo & Thiên Quy"):
 * - Trình tự xuất hiện (Ink-Wash Staggered Entrance):
 *   1. Sương mù giấy xuyến & quầng sáng kim quang lan tỏa
 *   2. Núi non thủy mặc hai bên + vách đá & Đạo Nhân trầm tư bên cây tùng
 *   3. Vòng Thiên Cầu kim quang + Thái Cực Song Ngư Thủy Mặc xoay chuyển & 2 cá Koi Âm Dương
 *   4. Song cuộn Thiên Thư bay lơ lửng + mây vân tường + thẻ ngọc "一生二" đung đưa
 *   5. Thư pháp "THIÊN ĐẠO & THIÊN QUY" + triện ấn + câu kết "Thuận Thiên Giả Tồn - Nghịch Thiên Giả Vong"
 * - Hiệu ứng sống liên tục: mây khói trôi, hạt kim sa bay nhẹ, parallax theo chuột, cá Koi bơi trong vòng Thái Cực.
 */
export const ThienDaoIntroStage: React.FC<ThienDaoIntroStageProps> = ({
  isHidden,
  isAbsorbing,
  onOpenScroll,
  onOpenCompatTool,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [parallax, setParallax] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [introEntered, setIntroEntered] = useState(false);
  const [isBursting, setIsBursting] = useState(false);

  // Kích hoạt chuỗi hiệu ứng mở màn ngay khi vào trang Tử Vi
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setIntroEntered(true);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleTriggerOpen = () => {
    setIsBursting(true);
    window.setTimeout(() => setIsBursting(false), 750);
    onOpenScroll();
  };

  // Hiệu ứng hạt linh khí vàng & tinh bụi nhẹ trôi trên nền thủy mặc
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || isHidden) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(300, rect.width);
      height = Math.max(300, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    interface QiParticle {
      x: number;
      y: number;
      r: number;
      vx: number;
      vy: number;
      alpha: number;
      phase: number;
      isStar: boolean;
    }

    const particles: QiParticle[] = Array.from({ length: 42 }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: idx % 6 === 0 ? 2.4 + Math.random() * 1.4 : 0.9 + Math.random() * 1.5,
      vx: (Math.random() - 0.35) * 0.22,
      vy: -0.12 - Math.random() * 0.25,
      alpha: 0.22 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      isStar: idx % 7 === 0,
    }));

    const render = (now: number) => {
      ctx.clearRect(0, 0, width, height);
      const t = now * 0.001;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx + Math.sin(t * 0.7 + p.phase) * 0.14;
        p.y += p.vy;

        if (p.y < -12) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 10;
        if (p.x > width + 12) p.x = -10;

        const twinkle = 0.45 + 0.55 * Math.sin(t * 1.9 + p.phase);
        const a = p.alpha * twinkle;

        if (p.isStar) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.fillStyle = `rgba(218, 184, 108, ${a.toFixed(3)})`;
          const s = p.r * 2.2;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.quadraticCurveTo(0.4, -0.4, s, 0);
          ctx.quadraticCurveTo(0.4, 0.4, 0, s);
          ctx.quadraticCurveTo(-0.4, 0.4, -s, 0);
          ctx.quadraticCurveTo(-0.4, -0.4, 0, -s);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(212, 179, 105, ${a.toFixed(3)})`;
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [isHidden]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setParallax({
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    });
  };

  const handlePointerLeave = () => {
    setParallax({ x: 0, y: 0 });
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`thiendao-intro-stage ${introEntered ? 'is-entered' : ''} ${
        isHidden ? 'is-hidden' : ''
      } ${isAbsorbing ? 'is-absorbing' : ''}`}
      data-preserve-color="true"
    >
      <style>{`
        .thiendao-intro-stage {
          position: relative;
          width: 100%;
          height: 100%;
          min-height: 440px;
          border-radius: inherit;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          padding: 20px 22px 18px;
          color: #3d3322;
          background:
            radial-gradient(circle at 50% 48%, rgba(255, 251, 236, 0.96) 0%, rgba(236, 235, 220, 0.92) 34%, rgba(203, 212, 198, 0.95) 72%, rgba(169, 181, 168, 0.98) 100%);
          transition: opacity 0.65s ease, transform 0.72s cubic-bezier(0.22, 1, 0.36, 1), filter 0.65s ease;
          user-select: none;
        }

        .thiendao-intro-stage.is-hidden {
          position: absolute;
          inset: 0;
          opacity: 0;
          transform: scale(1.06);
          filter: blur(8px);
          pointer-events: none;
        }

        .thiendao-intro-stage.is-absorbing .thiendao-taiji-portal {
          animation: thiendaoAbsorbPulse 0.9s ease-out;
        }

        @keyframes thiendaoAbsorbPulse {
          0% { transform: scale(0.84); filter: drop-shadow(0 0 38px rgba(217, 178, 92, 0.85)); }
          55% { transform: scale(1.06); filter: drop-shadow(0 0 48px rgba(255, 241, 198, 0.95)); }
          100% { transform: scale(1); }
        }

        /* Kết cấu giấy xuyến cổ & hào quang kim quang */
        .thiendao-paper-grain {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          background:
            radial-gradient(ellipse at 14% 16%, rgba(255, 250, 235, 0.78) 0%, transparent 50%),
            radial-gradient(ellipse at 86% 20%, rgba(164, 178, 166, 0.42) 0%, transparent 48%),
            radial-gradient(ellipse at 50% 96%, rgba(246, 243, 232, 0.9) 0%, transparent 42%);
        }

        .thiendao-qi-canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 2;
        }

        /* Lớp sơn thủy thủy mặc nền sau */
        .thiendao-landscape-svg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 1;
          transition: transform 0.35s ease-out;
        }

        /* Mây sương trôi ngang liên tục */
        .thiendao-mist-layer {
          position: absolute;
          left: -12%;
          right: -12%;
          bottom: 0;
          height: 44%;
          pointer-events: none;
          z-index: 3;
          background:
            radial-gradient(ellipse 38% 60% at 18% 85%, rgba(250, 247, 238, 0.92) 0%, transparent 72%),
            radial-gradient(ellipse 42% 55% at 52% 95%, rgba(252, 249, 240, 0.95) 0%, transparent 74%),
            radial-gradient(ellipse 36% 62% at 84% 86%, rgba(248, 245, 234, 0.9) 0%, transparent 72%);
          animation: thiendaoMistDrift 18s ease-in-out infinite alternate;
        }

        .thiendao-mist-ribbon {
          position: absolute;
          top: 12%;
          left: -8%;
          right: -8%;
          height: 36%;
          pointer-events: none;
          z-index: 2;
          opacity: 0.52;
          background:
            radial-gradient(ellipse 46% 32% at 76% 34%, rgba(255, 253, 246, 0.85) 0%, transparent 70%),
            radial-gradient(ellipse 36% 24% at 24% 66%, rgba(255, 253, 246, 0.72) 0%, transparent 70%);
          animation: thiendaoMistDriftReverse 24s ease-in-out infinite alternate;
        }

        @keyframes thiendaoMistDrift {
          0% { transform: translate3d(-2.5%, 0, 0); }
          100% { transform: translate3d(2.5%, -6px, 0); }
        }
        @keyframes thiendaoMistDriftReverse {
          0% { transform: translate3d(2.2%, -4px, 0); }
          100% { transform: translate3d(-2.2%, 6px, 0); }
        }

        /* ================= TIÊU ĐỀ THƯ PHÁP GÓC TRÁI TRÊN ================= */
        .thiendao-title-cluster {
          position: absolute;
          top: 18px;
          left: 24px;
          z-index: 6;
          text-align: left;
          opacity: 0;
          transform: translateY(14px);
          transition: opacity 0.95s ease 0.15s, transform 0.95s cubic-bezier(0.22, 1, 0.36, 1) 0.15s;
        }
        .thiendao-intro-stage.is-entered .thiendao-title-cluster {
          opacity: 1;
          transform: translateY(0);
        }

        .thiendao-title-row {
          display: flex;
          align-items: flex-start;
          gap: 10px;
        }

        .thiendao-main-title {
          margin: 0;
          font-size: clamp(22px, 3vw, 34px);
          line-height: 1.06;
          font-weight: 700;
          letter-spacing: 0.04em;
          color: #46371e;
          text-shadow: 0 1px 0 rgba(255, 251, 238, 0.9), 0 4px 16px rgba(173, 141, 78, 0.25);
        }

        .thiendao-main-title-amp {
          color: #7c5e2c;
          margin-right: 4px;
        }

        .thiendao-seal-stamp {
          display: inline-flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 28px;
          height: 46px;
          border-radius: 5px;
          border: 1.5px solid #9d7b41;
          background: linear-gradient(180deg, rgba(250, 244, 224, 0.92), rgba(235, 222, 186, 0.88));
          color: #7d5b28;
          font-size: 11px;
          font-weight: 700;
          line-height: 1.15;
          letter-spacing: 0;
          box-shadow: inset 0 0 0 1.5px rgba(157, 123, 65, 0.28), 0 2px 8px rgba(70, 55, 30, 0.14);
          margin-top: 2px;
          flex-shrink: 0;
        }

        .thiendao-subtitle {
          margin: 6px 0 0;
          font-family: var(--font-quote, 'Dancing Script', cursive);
          font-size: clamp(16px, 1.8vw, 21px);
          font-weight: 700;
          color: #4d4129;
          letter-spacing: 0.02em;
          text-shadow: 0 1px 6px rgba(255, 252, 242, 0.9);
        }

        .thiendao-profile-chip {
          margin-top: 7px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 3px 10px;
          border-radius: 999px;
          background: rgba(250, 246, 234, 0.78);
          border: 1px solid rgba(164, 130, 68, 0.45);
          color: #5b4827;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.04em;
          backdrop-filter: blur(4px);
        }

        /* ================= THẺ NGỌC TREO "一 生 二" BÊN TRÁI ================= */
        .thiendao-pendant-wrap {
          position: absolute;
          top: 132px;
          left: 34px;
          z-index: 5;
          pointer-events: none;
          opacity: 0;
          transform: translateY(-10px);
          transition: opacity 1.1s ease 0.35s, transform 1.1s ease 0.35s;
        }
        .thiendao-intro-stage.is-entered .thiendao-pendant-wrap {
          opacity: 1;
          transform: translateY(0);
        }
        .thiendao-pendant-swing {
          transform-origin: 48px 18px;
          animation: thiendaoPendantSwing 5.6s ease-in-out infinite alternate;
        }
        @keyframes thiendaoPendantSwing {
          0% { transform: rotate(-2.8deg); }
          100% { transform: rotate(2.8deg); }
        }

        /* ================= VÒNG THÁI CỰC SONG NGƯ TRUNG TÂM ================= */
        .thiendao-center-hub {
          position: relative;
          z-index: 6;
          flex: 1;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 12px;
        }

        .thiendao-taiji-portal {
          position: relative;
          width: min(390px, 76vw);
          height: min(390px, 76vw);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          opacity: 0;
          transform: scale(0.86);
          transition: opacity 1s ease 0.2s, transform 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.2s, filter 0.4s ease;
          background: transparent;
          border: none;
          padding: 0;
        }
        .thiendao-intro-stage.is-entered .thiendao-taiji-portal {
          opacity: 1;
          transform: scale(1);
        }
        .thiendao-taiji-portal:hover {
          transform: scale(1.035);
          filter: drop-shadow(0 0 32px rgba(214, 174, 88, 0.62));
        }
        .thiendao-taiji-portal:active {
          transform: scale(0.98);
        }

        .thiendao-spin-cw-slow {
          transform-origin: 240px 240px;
          animation: thiendaoSpinCW 72s linear infinite;
        }
        .thiendao-spin-ccw-slow {
          transform-origin: 240px 240px;
          animation: thiendaoSpinCCW 96s linear infinite;
        }
        .thiendao-taiji-core-spin {
          transform-origin: 240px 240px;
          animation: thiendaoSpinCW 36s linear infinite;
        }
        .thiendao-taiji-portal:hover .thiendao-taiji-core-spin {
          animation-duration: 18s;
        }

        @keyframes thiendaoSpinCW {
          to { transform: rotate(360deg); }
        }
        @keyframes thiendaoSpinCCW {
          to { transform: rotate(-360deg); }
        }

        .thiendao-scroll-float-tr {
          transform-origin: 368px 104px;
          animation: thiendaoScrollBobTR 5.4s ease-in-out infinite alternate;
        }
        .thiendao-scroll-float-bl {
          transform-origin: 108px 362px;
          animation: thiendaoScrollBobBL 6.2s ease-in-out infinite alternate;
        }
        @keyframes thiendaoScrollBobTR {
          0% { transform: translate(0, 0) rotate(-3deg); }
          100% { transform: translate(6px, -9px) rotate(3deg); }
        }
        @keyframes thiendaoScrollBobBL {
          0% { transform: translate(0, 0) rotate(2deg); }
          100% { transform: translate(-6px, 8px) rotate(-3deg); }
        }

        .thiendao-cloud-breathe {
          animation: thiendaoCloudBreathe 7s ease-in-out infinite alternate;
        }
        @keyframes thiendaoCloudBreathe {
          0% { transform: translateX(-4px); opacity: 0.92; }
          100% { transform: translateX(4px); opacity: 1; }
        }

        .thiendao-rays-pulse {
          transform-origin: 240px 240px;
          animation: thiendaoRaysPulse 5s ease-in-out infinite alternate;
        }
        @keyframes thiendaoRaysPulse {
          0% { opacity: 0.55; transform: scale(0.97); }
          100% { opacity: 0.95; transform: scale(1.03); }
        }

        /* Gợi ý bấm nổi nhẹ ở viền dưới Thái Cực */
        .thiendao-enter-hint {
          position: absolute;
          bottom: 10px;
          left: 50%;
          transform: translateX(-50%);
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 12px;
          border-radius: 999px;
          background: rgba(52, 41, 22, 0.82);
          border: 1px solid rgba(232, 200, 126, 0.85);
          color: #fdf6e2;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.04em;
          white-space: nowrap;
          box-shadow: 0 4px 14px rgba(45, 35, 18, 0.35);
          animation: thiendaoHintPulse 2.6s ease-in-out infinite;
          pointer-events: none;
        }
        @keyframes thiendaoHintPulse {
          0%, 100% { opacity: 0.88; transform: translateX(-50%) translateY(0); }
          50% { opacity: 1; transform: translateX(-50%) translateY(-2px); }
        }

        /* ================= CHÂN TRANG THƯ PHÁP & NÚT TRA CỨU ================= */
        .thiendao-footer-bar {
          position: relative;
          z-index: 7;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          opacity: 0;
          transform: translateY(12px);
          transition: opacity 1s ease 0.45s, transform 1s ease 0.45s;
        }
        .thiendao-intro-stage.is-entered .thiendao-footer-bar {
          opacity: 1;
          transform: translateY(0);
        }

        .thiendao-proverb {
          margin: 0;
          text-align: center;
          font-family: var(--font-quote, 'Dancing Script', cursive);
          font-size: clamp(20px, 2.5vw, 30px);
          font-weight: 700;
          color: #362c1b;
          letter-spacing: 0.02em;
          text-shadow: 0 1px 10px rgba(255, 252, 240, 0.95);
          line-height: 1.2;
        }

        .thiendao-actions-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .thiendao-action-btn {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 7px 15px;
          border-radius: 999px;
          font-size: 12.5px;
          font-weight: 700;
          letter-spacing: 0.03em;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .thiendao-action-btn.primary {
          background: linear-gradient(135deg, #5a4422 0%, #3a2b14 100%);
          border: 1px solid #d9b66b;
          color: #fff6de;
          box-shadow: 0 4px 14px rgba(58, 43, 20, 0.28);
        }
        .thiendao-action-btn.primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(176, 134, 54, 0.42);
          border-color: #f3d997;
        }

        .thiendao-action-btn.secondary {
          background: rgba(252, 248, 236, 0.86);
          border: 1px solid rgba(154, 121, 58, 0.65);
          color: #4a391e;
          box-shadow: 0 3px 12px rgba(74, 57, 30, 0.14);
          backdrop-filter: blur(4px);
        }
        .thiendao-action-btn.secondary:hover {
          transform: translateY(-2px);
          background: rgba(255, 252, 242, 0.96);
          border-color: #b88e3d;
          color: #2f230f;
        }

        /* Áo Đạo Nhân phất phơ nhẹ */
        .thiendao-sage-robe {
          transform-origin: 924px 418px;
          animation: thiendaoRobeFlutter 4.4s ease-in-out infinite alternate;
        }
        @keyframes thiendaoRobeFlutter {
          0% { transform: skewX(0deg); }
          100% { transform: skewX(2.4deg); }
        }

        /* Vòng sóng kim quang bung nở khi bấm Khai Mở */
        .thiendao-burst-ring {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 240px;
          height: 240px;
          margin-left: -120px;
          margin-top: -120px;
          border-radius: 50%;
          border: 2.5px solid #e6c473;
          box-shadow: 0 0 36px rgba(230, 196, 115, 0.85), inset 0 0 24px rgba(255, 248, 220, 0.75);
          pointer-events: none;
          z-index: 9;
          animation: thiendaoBurstExpand 0.72s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes thiendaoBurstExpand {
          0% { transform: scale(0.55); opacity: 0.95; }
          100% { transform: scale(2.8); opacity: 0; }
        }

        @media (prefers-reduced-motion: reduce) {
          .thiendao-mist-layer,
          .thiendao-mist-ribbon,
          .thiendao-pendant-swing,
          .thiendao-spin-cw-slow,
          .thiendao-spin-ccw-slow,
          .thiendao-taiji-core-spin,
          .thiendao-scroll-float-tr,
          .thiendao-scroll-float-bl,
          .thiendao-cloud-breathe,
          .thiendao-rays-pulse,
          .thiendao-sage-robe,
          .thiendao-enter-hint {
            animation: none !important;
          }
        }

        @media (max-width: 767px) {
          .thiendao-intro-stage {
            padding: 14px 12px 14px;
            min-height: 520px;
          }
          .thiendao-title-cluster {
            position: relative;
            top: 0;
            left: 0;
            text-align: center;
            display: flex;
            flex-direction: column;
            align-items: center;
          }
          .thiendao-pendant-wrap {
            display: none;
          }
          .thiendao-taiji-portal {
            width: min(310px, 82vw);
            height: min(310px, 82vw);
          }
        }
      `}</style>

      {/* Lớp 1: Giấy xuyến cổ & hào quang nền */}
      <div className="thiendao-paper-grain" aria-hidden="true" />
      <div className="thiendao-mist-ribbon" aria-hidden="true" />

      {/* Lớp 2: Bức tranh Sơn Thủy Thủy Mặc + Vách đá & Đạo Nhân bên phải */}
      <svg
        className="thiendao-landscape-svg no-theme-sync"
        data-preserve-color="true"
        viewBox="0 0 1200 660"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        style={{
          transform: `translate3d(${(parallax.x * -10).toFixed(1)}px, ${(parallax.y * -6).toFixed(1)}px, 0) scale(1.03)`,
        }}
      >
        <defs>
          <linearGradient id="tdMtnFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9aa799" stopOpacity="0.58" />
            <stop offset="65%" stopColor="#c4cec1" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#eef0e4" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="tdMtnMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#72806f" stopOpacity="0.82" />
            <stop offset="48%" stopColor="#969e87" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#e8eadc" stopOpacity="0.06" />
          </linearGradient>
          <linearGradient id="tdMtnNear" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6c6952" stopOpacity="0.92" />
            <stop offset="42%" stopColor="#858f79" stopOpacity="0.86" />
            <stop offset="100%" stopColor="#d7ddd0" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id="tdCliffRock" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c6bc9d" />
            <stop offset="45%" stopColor="#898269" />
            <stop offset="100%" stopColor="#4c4a3c" />
          </linearGradient>
          <linearGradient id="tdMistSwipe" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fbf8ee" stopOpacity="0" />
            <stop offset="35%" stopColor="#fbf8ee" stopOpacity="0.72" />
            <stop offset="70%" stopColor="#f4f1e4" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#fbf8ee" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Dãy núi mờ xa phía sau */}
        <path
          d="M-20 430 Q95 295 190 340 T360 390 L360 660 L-20 660 Z"
          fill="url(#tdMtnFar)"
        />
        <path
          d="M810 420 Q925 250 1020 310 Q1090 210 1220 330 L1220 660 L810 660 Z"
          fill="url(#tdMtnFar)"
        />

        {/* Đỉnh núi thủy mặc trung cảnh bên trái */}
        <path
          d="M-30 560 L48 392 Q78 345 104 388 L142 320 Q176 266 216 318 L272 396 Q304 440 342 520 L342 660 L-30 660 Z"
          fill="url(#tdMtnMid)"
        />
        <path
          d="M-10 610 L62 490 Q108 424 156 462 L212 520 Q256 565 296 635 L-10 635 Z"
          fill="url(#tdMtnNear)"
        />
        {/* Sống núi ánh vàng nhẹ bên trái */}
        <path
          d="M178 292 L202 365 M164 316 L138 394 M114 452 L145 538"
          stroke="#e5d7b0"
          strokeWidth="1.6"
          strokeOpacity="0.55"
          fill="none"
          strokeLinecap="round"
        />

        {/* Đỉnh núi thủy mặc bên phải */}
        <path
          d="M930 460 L1005 316 Q1042 230 1076 296 L1120 375 Q1165 302 1225 366 L1225 660 L930 660 Z"
          fill="url(#tdMtnMid)"
        />
        <path
          d="M1018 338 L1046 254 L1068 335"
          stroke="#e3d3a5"
          strokeWidth="1.8"
          strokeOpacity="0.55"
          fill="none"
        />

        {/* Dải mây khói uốn lượn từ góc phải trên xuống dưới */}
        <path
          d="M720 175 C835 190, 915 110, 1045 130 C1110 140, 1165 110, 1220 90 L1220 155 C1130 190, 1020 220, 925 225 C835 230, 770 212, 710 198 Z"
          fill="url(#tdMistSwipe)"
        />
        <path
          d="M140 520 C245 470, 325 495, 425 462 C365 516, 265 548, 130 568 Z"
          fill="url(#tdMistSwipe)"
        />

        {/* Vách đá bên phải & cây tùng cổ thụ */}
        <g>
          {/* Mặt vách đá nhô ra */}
          <path
            d="M862 430 L965 408 L1065 426 L1220 388 L1220 660 L945 660 L918 548 L884 486 Z"
            fill="url(#tdCliffRock)"
          />
          {/* Mặt phẳng đỉnh vách đá sáng */}
          <path
            d="M862 430 L964 408 L1064 426 L1018 450 L926 446 Z"
            fill="#d4cbb0"
            fillOpacity="0.88"
          />
          {/* Nét gân đá thủy mặc */}
          <path
            d="M884 452 L926 446 L948 525 M964 448 L984 548 M1024 446 L1052 532"
            stroke="#4c4a3c"
            strokeWidth="1.8"
            strokeOpacity="0.58"
            fill="none"
          />

          {/* Cây tùng cổ thụ bám trên vách đá phải */}
          <g stroke="#3e4234" fill="none" strokeLinecap="round">
            <path d="M1078 418 C1065 394, 1054 388, 1028 386" strokeWidth="3.5" />
            <path d="M1066 402 C1084 384, 1106 378, 1128 384" strokeWidth="2.8" />
            <ellipse cx="1024" cy="382" rx="22" ry="6.5" fill="#4f5b4a" stroke="none" opacity="0.88" />
            <ellipse cx="1058" cy="378" rx="18" ry="5.5" fill="#5d6a56" stroke="none" opacity="0.84" />
            <ellipse cx="1102" cy="374" rx="26" ry="7" fill="#475343" stroke="none" opacity="0.86" />
          </g>

          {/* Đạo Nhân đứng trầm tư nhìn về Thái Cực */}
          <g transform="translate(0, 0)">
            {/* Bóng dưới chân */}
            <ellipse cx="924" cy="434" rx="14" ry="3.5" fill="#4b4739" opacity="0.34" />
            {/* Thân áo dài thủy mặc */}
            <path
              className="thiendao-sage-robe"
              d="M918 378 C913 394, 912 414, 910 432 L936 432 C936 414, 934 394, 929 378 Z"
              fill="#b8baa8"
              stroke="#464639"
              strokeWidth="1.3"
            />
            {/* Nếp tà áo ngoài */}
            <path
              d="M919 382 C922 396, 926 410, 932 428"
              stroke="#5b5b4b"
              strokeWidth="1.2"
              fill="none"
            />
            {/* Tay chắp sau lưng / ống tay rộng */}
            <path
              d="M918 383 C910 392, 911 404, 920 406 C926 407, 932 400, 930 387"
              fill="#c8cab8"
              stroke="#464639"
              strokeWidth="1.2"
            />
            {/* Đầu & búi tóc Đạo gia */}
            <circle cx="923" cy="368" r="5.5" fill="#e6dcc6" stroke="#464639" strokeWidth="1.1" />
            <path
              d="M920 364 C923 360, 928 362, 928 367 C926 367, 923 367, 920 364 Z"
              fill="#2e2d26"
            />
            <circle cx="924.5" cy="361" r="2.4" fill="#2e2d26" />
          </g>
        </g>
      </svg>

      {/* Lớp 3: Hạt kim sa linh khí trên Canvas */}
      <canvas ref={canvasRef} className="thiendao-qi-canvas" aria-hidden="true" />

      {/* Lớp 4: Mây sương chân núi trôi nhẹ */}
      <div className="thiendao-mist-layer" aria-hidden="true" />

      {/* Lớp 5: Tiêu đề thư pháp "THIÊN ĐẠO & THIÊN QUY" + Triện Ấn */}
      <div className="thiendao-title-cluster">
        <div className="thiendao-title-row">
          <h2 className="thiendao-main-title">
            THIÊN ĐẠO
            <br />
            <span className="thiendao-main-title-amp">&amp;</span>
            THIÊN QUY
          </h2>
          <span className="thiendao-seal-stamp" aria-label="Triện ấn Giáp Tý">
            <span>甲</span>
            <span>子</span>
          </span>
        </div>
        <p className="thiendao-subtitle">Quy Luật Vô Hình Của Vũ Trụ</p>
        <div className="thiendao-profile-chip">
          <span>✦</span>
          <span>Nguyễn Hùng Thái · Giáp Tý 1984 · Hải Trung Kim</span>
        </div>
      </div>

      {/* Lớp 6: Mây vân tường & Thẻ ngọc treo "一 生 二" bên trái */}
      <div className="thiendao-pendant-wrap" aria-hidden="true">
        <svg
          width="96"
          height="260"
          viewBox="0 0 96 260"
          className="no-theme-sync"
          data-preserve-color="true"
        >
          <defs>
            <linearGradient id="tdJadePlaque" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fdf9ec" />
              <stop offset="55%" stopColor="#efe5c6" />
              <stop offset="100%" stopColor="#dfd0a2" />
            </linearGradient>
            <linearGradient id="tdTasselGold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c79e4e" />
              <stop offset="65%" stopColor="#e2c37c" />
              <stop offset="100%" stopColor="#9d7732" />
            </linearGradient>
          </defs>
          {/* Đám mây treo bên trên */}
          <path
            d="M12 24 C10 14, 24 8, 36 14 C44 6, 62 6, 70 15 C82 14, 88 22, 82 30 C74 36, 22 36, 12 24 Z"
            fill="#f7f2e3"
            stroke="#b59457"
            strokeWidth="1.4"
          />
          <path
            d="M24 23 C30 18, 42 19, 48 23 C54 18, 66 19, 72 24"
            fill="none"
            stroke="#c6a667"
            strokeWidth="1.1"
            strokeLinecap="round"
          />

          {/* Cụm thẻ ngọc đung đưa */}
          <g className="thiendao-pendant-swing">
            {/* Dây treo & nút Đồng Tâm Kết */}
            <line x1="48" y1="30" x2="48" y2="52" stroke="#a6813e" strokeWidth="1.6" />
            <path
              d="M48 50 L56 58 L48 66 L40 58 Z M42 52 L54 64 M54 52 L42 64"
              fill="none"
              stroke="#b78e42"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <line x1="48" y1="66" x2="48" y2="78" stroke="#a6813e" strokeWidth="1.6" />

            {/* Thẻ ngọc khắc chữ 一 生 二 */}
            <rect
              x="33"
              y="78"
              width="30"
              height="92"
              rx="12"
              fill="url(#tdJadePlaque)"
              stroke="#a88342"
              strokeWidth="1.8"
            />
            <rect
              x="37"
              y="83"
              width="22"
              height="82"
              rx="8"
              fill="none"
              stroke="#c9a864"
              strokeWidth="0.9"
            />
            <text
              x="48"
              y="107"
              textAnchor="middle"
              fill="#5d4826"
              fontSize="15"
              fontWeight="700"
            >
              一
            </text>
            <text
              x="48"
              y="130"
              textAnchor="middle"
              fill="#5d4826"
              fontSize="15"
              fontWeight="700"
            >
              生
            </text>
            <text
              x="48"
              y="153"
              textAnchor="middle"
              fill="#5d4826"
              fontSize="15"
              fontWeight="700"
            >
              二
            </text>

            {/* Hạt ngọc bích & Tua rua lụa vàng */}
            <line x1="48" y1="170" x2="48" y2="180" stroke="#a6813e" strokeWidth="1.6" />
            <circle cx="48" cy="184" r="5" fill="#6aa597" stroke="#9e7a39" strokeWidth="1.3" />
            <path
              d="M44 190 L52 190 L56 244 Q48 250 40 244 Z"
              fill="url(#tdTasselGold)"
              opacity="0.92"
            />
            <path
              d="M46 192 L44 242 M48 192 L48 245 M50 192 L52 242"
              stroke="#8b6525"
              strokeWidth="0.8"
              strokeOpacity="0.65"
            />
          </g>
        </svg>
      </div>

      {/* Vòng sóng kim quang bung nở khi bấm khai mở */}
      {isBursting && <div className="thiendao-burst-ring" aria-hidden="true" />}

      {/* Lớp 7: VÒNG THÁI CỰC SONG NGƯ THỦY MẶC & SONG CUỘN THIÊN THƯ (BẤM ĐỂ KHAI MỞ) */}
      <div className="thiendao-center-hub">
        <button
          type="button"
          className="thiendao-taiji-portal no-theme-btn"
          onClick={handleTriggerOpen}
          title="Chạm vào Thái Cực Song Ngư để khai mở quyển trục Tử Vi"
          aria-label="Khai mở quyển trục Tử Vi từ Thái Cực Song Ngư"
          style={{
            transform: introEntered
              ? `translate3d(${(parallax.x * 8).toFixed(1)}px, ${(parallax.y * 6).toFixed(1)}px, 0)`
              : undefined,
          }}
        >
          <svg
            viewBox="0 0 480 480"
            width="100%"
            height="100%"
            className="no-theme-sync"
            data-preserve-color="true"
          >
            <defs>
              <radialGradient id="tdGoldenHalo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fff9e2" stopOpacity="0.95" />
                <stop offset="58%" stopColor="#e5c77e" stopOpacity="0.34" />
                <stop offset="85%" stopColor="#d1b063" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#d1b063" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="tdYangCream" cx="35%" cy="35%" r="72%">
                <stop offset="0%" stopColor="#fffdf7" />
                <stop offset="55%" stopColor="#efe9d8" />
                <stop offset="100%" stopColor="#c5ccb9" />
              </radialGradient>
              <radialGradient id="tdYinInk" cx="65%" cy="62%" r="72%">
                <stop offset="0%" stopColor="#3c433e" />
                <stop offset="52%" stopColor="#1b201e" />
                <stop offset="100%" stopColor="#0d1110" />
              </radialGradient>
              <linearGradient id="tdGoldRim" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f5e2ad" />
                <stop offset="45%" stopColor="#c89f4e" />
                <stop offset="75%" stopColor="#f7e8bc" />
                <stop offset="100%" stopColor="#8d6a2b" />
              </linearGradient>
              <linearGradient id="tdScrollPaper" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f9f2dc" />
                <stop offset="100%" stopColor="#ddc896" />
              </linearGradient>
              <clipPath id="tdTaijiClip">
                <circle cx="240" cy="240" r="134" />
              </clipPath>
            </defs>

            {/* Hào quang tỏa sáng sau Thái Cực */}
            <circle cx="240" cy="240" r="228" fill="url(#tdGoldenHalo)" data-preserve-fill="true" />

            {/* Các tia kim quang 8 hướng & tinh đồ hình học */}
            <g className="thiendao-rays-pulse" stroke="#c9a555" strokeLinecap="round">
              <line x1="240" y1="18" x2="240" y2="462" strokeWidth="1.2" strokeOpacity="0.55" />
              <line x1="18" y1="240" x2="462" y2="240" strokeWidth="1.2" strokeOpacity="0.55" />
              <line x1="84" y1="84" x2="396" y2="396" strokeWidth="0.9" strokeOpacity="0.35" />
              <line x1="396" y1="84" x2="84" y2="396" strokeWidth="0.9" strokeOpacity="0.35" />
            </g>

            {/* Vòng Thiên Cầu hình học quay chậm theo chiều kim đồng hồ */}
            <g className="thiendao-spin-cw-slow" fill="none" stroke="#c5a153">
              <circle cx="240" cy="240" r="196" strokeWidth="0.9" strokeOpacity="0.45" />
              <circle cx="240" cy="240" r="176" strokeWidth="1.1" strokeDasharray="3 7" strokeOpacity="0.65" />
              <polygon
                points="240,56 370,110 424,240 370,370 240,424 110,370 56,240 110,110"
                strokeWidth="0.8"
                strokeOpacity="0.32"
              />
              {/* Điểm sao trên quỹ đạo */}
              <circle cx="240" cy="44" r="3.2" fill="#e6c879" stroke="none" />
              <circle cx="436" cy="240" r="2.6" fill="#e6c879" stroke="none" />
              <circle cx="240" cy="436" r="3" fill="#e6c879" stroke="none" />
              <circle cx="44" cy="240" r="2.6" fill="#e6c879" stroke="none" />
              <circle cx="378" cy="102" r="2.4" fill="#fff7da" stroke="none" />
              <circle cx="102" cy="378" r="2.4" fill="#fff7da" stroke="none" />
            </g>

            {/* Vòng Bát Quái ẩn mờ quay ngược chiều */}
            <g className="thiendao-spin-ccw-slow">
              <circle
                cx="240"
                cy="240"
                r="156"
                fill="none"
                stroke="#bfa059"
                strokeWidth="1.2"
                strokeOpacity="0.65"
              />
              {['☰', '☱', '☲', '☳', '☴', '☵', '☶', '☷'].map((trigram, idx) => (
                <text
                  key={trigram}
                  x="240"
                  y="95"
                  textAnchor="middle"
                  fill="#8c6c32"
                  fillOpacity="0.72"
                  fontSize="13"
                  fontWeight="700"
                  transform={`rotate(${idx * 45} 240 240)`}
                >
                  {trigram}
                </text>
              ))}
            </g>

            {/* Khung viền kim loại cổ của đĩa Thái Cực */}
            <circle
              cx="240"
              cy="240"
              r="141"
              fill="none"
              stroke="url(#tdGoldRim)"
              strokeWidth="4.2"
            />
            <circle
              cx="240"
              cy="240"
              r="135"
              fill="none"
              stroke="#fff7dd"
              strokeWidth="1.2"
              strokeOpacity="0.85"
            />

            {/* LÕI THÁI CỰC THỦY MẶC & SONG NGƯ ÂM DƯƠNG XOAY MƯỢT */}
            <g clipPath="url(#tdTaijiClip)">
              <g className="thiendao-taiji-core-spin">
                {/* Nửa sáng (Dương - thủy mặc kem ngọc) */}
                <circle cx="240" cy="240" r="136" fill="url(#tdYangCream)" />

                {/* Nửa tối (Âm - mực tàu tinh hà) */}
                <path
                  d="M240 104 A136 136 0 0 1 240 376 A68 68 0 0 1 240 240 A68 68 0 0 0 240 104 Z"
                  fill="url(#tdYinInk)"
                />

                {/* Dải khí vàng uốn lượn dọc đường cong chữ S Thái Cực */}
                <path
                  d="M240 106 C284 126, 286 206, 240 240 C194 274, 196 354, 240 374"
                  fill="none"
                  stroke="#e3c173"
                  strokeWidth="2.4"
                  strokeOpacity="0.8"
                />
                <path
                  d="M234 114 C272 138, 276 208, 236 242 C202 270, 206 346, 245 368"
                  fill="none"
                  stroke="#fff8e0"
                  strokeWidth="1.2"
                  strokeOpacity="0.65"
                />

                {/* Bụi sao lấp lánh bên phần Âm (mực tối) */}
                <circle cx="315" cy="195" r="1.4" fill="#f8e8be" opacity="0.85" />
                <circle cx="336" cy="245" r="1.8" fill="#ffffff" opacity="0.9" />
                <circle cx="298" cy="316" r="1.3" fill="#f3d68b" opacity="0.8" />
                <circle cx="268" cy="285" r="1.1" fill="#ffffff" opacity="0.7" />
                <circle cx="326" cy="282" r="1.5" fill="#e8c775" opacity="0.75" />

                {/* Hoa sen thủy mặc nhỏ điểm xuyết */}
                <g transform="translate(154, 294) scale(0.75)" opacity="0.78">
                  <path d="M0 0 C-8 -12, -4 -22, 0 -26 C4 -22, 8 -12, 0 0 Z" fill="#efe4c6" stroke="#997c46" strokeWidth="1" />
                  <path d="M0 0 C-15 -6, -18 -14, -14 -20 C-7 -16, -3 -8, 0 0 Z" fill="#e4d6b1" stroke="#997c46" strokeWidth="1" />
                  <path d="M0 0 C15 -6, 18 -14, 14 -20 C7 -16, 3 -8, 0 0 Z" fill="#e4d6b1" stroke="#997c46" strokeWidth="1" />
                </g>
                <g transform="translate(324, 184) rotate(180) scale(0.7)" opacity="0.72">
                  <path d="M0 0 C-8 -12, -4 -22, 0 -26 C4 -22, 8 -12, 0 0 Z" fill="#d9c696" stroke="#e5cf94" strokeWidth="0.9" />
                  <path d="M0 0 C-15 -6, -18 -14, -14 -20 C-7 -16, -3 -8, 0 0 Z" fill="#b8a577" stroke="#e5cf94" strokeWidth="0.9" />
                  <path d="M0 0 C15 -6, 18 -14, 14 -20 C7 -16, 3 -8, 0 0 Z" fill="#b8a577" stroke="#e5cf94" strokeWidth="0.9" />
                </g>

                {/* BẠCH NGƯ (Cá Koi trắng thủy mặc bơi lên ở nửa sáng bên trái) */}
                <g>
                  {/* Thân cá trắng uốn lượn */}
                  <path
                    d="M174 282 C152 250, 154 206, 188 184 C202 175, 212 182, 206 196 C192 214, 184 242, 188 272 C191 292, 184 304, 174 282 Z"
                    fill="#fcfaf3"
                    stroke="#6f7368"
                    strokeWidth="1.5"
                  />
                  {/* Đuôi lụa mềm của Bạch Ngư */}
                  <path
                    d="M180 284 C166 300, 152 308, 146 318 C164 316, 178 308, 185 294 C190 310, 198 320, 210 326 C204 310, 196 294, 186 280 Z"
                    fill="#f1eee2"
                    stroke="#85897d"
                    strokeWidth="1.1"
                    opacity="0.9"
                  />
                  {/* Vây ngực mềm */}
                  <path
                    d="M172 214 C156 218, 148 228, 144 238 C156 236, 166 230, 174 222 Z"
                    fill="#ece9dc"
                    stroke="#85897d"
                    strokeWidth="1"
                  />
                  <path
                    d="M194 218 C206 226, 210 238, 208 248 C199 242, 193 234, 190 225 Z"
                    fill="#ece9dc"
                    stroke="#85897d"
                    strokeWidth="1"
                  />
                  {/* Đường sống lưng & mắt cá */}
                  <path
                    d="M196 192 C176 216, 172 246, 180 278"
                    fill="none"
                    stroke="#b5a47d"
                    strokeWidth="1.2"
                    strokeDasharray="3 2"
                  />
                  <circle cx="195" cy="189" r="2.1" fill="#2c2f2c" />
                </g>

                {/* HẮC NGƯ (Cá Koi đen ánh kim bơi xuống ở nửa tối bên phải) */}
                <g>
                  <path
                    d="M306 198 C328 230, 326 274, 292 296 C278 305, 268 298, 274 284 C288 266, 296 238, 292 208 C289 188, 296 176, 306 198 Z"
                    fill="#2b312e"
                    stroke="#d9be7c"
                    strokeWidth="1.4"
                  />
                  {/* Đuôi lụa mềm của Hắc Ngư */}
                  <path
                    d="M300 196 C314 180, 328 172, 334 162 C316 164, 302 172, 295 186 C290 170, 282 160, 270 154 C276 170, 284 186, 294 200 Z"
                    fill="#3a413d"
                    stroke="#cbb06f"
                    strokeWidth="1"
                    opacity="0.92"
                  />
                  {/* Vây ngực ánh kim */}
                  <path
                    d="M308 266 C324 262, 332 252, 336 242 C324 244, 314 250, 306 258 Z"
                    fill="#434b46"
                    stroke="#cbb06f"
                    strokeWidth="1"
                  />
                  <path
                    d="M286 262 C274 254, 270 242, 272 232 C281 238, 287 246, 290 255 Z"
                    fill="#434b46"
                    stroke="#cbb06f"
                    strokeWidth="1"
                  />
                  <path
                    d="M284 288 C304 264, 308 234, 300 202"
                    fill="none"
                    stroke="#e7cb83"
                    strokeWidth="1.2"
                    strokeDasharray="3 2"
                  />
                  <circle cx="285" cy="291" r="2.1" fill="#f7e6b7" />
                </g>

                {/* MẮT ÂM DƯƠNG (Âm trong Dương ở trên, Dương trong Âm ở dưới) */}
                <g>
                  <circle cx="240" cy="172" r="20" fill="#1d2220" stroke="#c8a85e" strokeWidth="1.5" />
                  <circle cx="236" cy="168" r="5" fill="#7c857e" opacity="0.45" />
                  <circle cx="240" cy="308" r="20" fill="#fbf6e6" stroke="#d5b365" strokeWidth="1.6" />
                  <circle cx="240" cy="308" r="7" fill="#fffdf6" />
                  <circle cx="240" cy="308" r="2.2" fill="#8b6b31" />
                </g>
              </g>
            </g>

            {/* Mây vân tường ôm viền trên-trái và dưới-phải Thái Cực */}
            <g className="thiendao-cloud-breathe">
              <path
                d="M112 162 C104 146, 124 132, 142 140 C152 124, 178 124, 188 140 C206 138, 214 154, 202 166 C188 176, 124 176, 112 162 Z"
                fill="#faf6ea"
                stroke="#b79654"
                strokeWidth="1.6"
              />
              <path
                d="M130 156 C138 148, 152 148, 160 156 C168 148, 182 148, 190 156"
                fill="none"
                stroke="#c7a766"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <path
                d="M276 348 C268 332, 288 318, 306 326 C318 310, 344 312, 354 328 C372 326, 380 344, 366 356 C352 366, 288 364, 276 348 Z"
                fill="#faf6ea"
                stroke="#b79654"
                strokeWidth="1.6"
              />
              <path
                d="M294 342 C304 334, 318 334, 326 342 C334 334, 348 334, 356 342"
                fill="none"
                stroke="#c7a766"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </g>

            {/* Cuộn Thiên Thư bay góc trên phải */}
            <g className="thiendao-scroll-float-tr">
              <g transform="translate(362, 108) rotate(32)">
                <rect
                  x="-24"
                  y="-30"
                  width="48"
                  height="64"
                  rx="4"
                  fill="url(#tdScrollPaper)"
                  stroke="#9c7b3e"
                  strokeWidth="1.5"
                />
                <rect x="-29" y="-34" width="58" height="8" rx="4" fill="#b7924f" stroke="#705526" strokeWidth="1.2" />
                <rect x="-29" y="30" width="58" height="7" rx="3.5" fill="#b7924f" stroke="#705526" strokeWidth="1.2" />
                <path
                  d="M-10 -16 L-10 18 M0 -14 L0 20 M10 -16 L10 14"
                  stroke="#7b6338"
                  strokeWidth="1.3"
                  strokeDasharray="4 3"
                  strokeLinecap="round"
                />
              </g>
            </g>

            {/* Cuộn Thiên Thư bay góc dưới trái */}
            <g className="thiendao-scroll-float-bl">
              <g transform="translate(114, 358) rotate(-28)">
                <rect
                  x="-22"
                  y="-28"
                  width="44"
                  height="58"
                  rx="4"
                  fill="url(#tdScrollPaper)"
                  stroke="#9c7b3e"
                  strokeWidth="1.5"
                />
                <rect x="-27" y="-32" width="54" height="7.5" rx="3.5" fill="#b7924f" stroke="#705526" strokeWidth="1.2" />
                <rect x="-27" y="26" width="54" height="7" rx="3.5" fill="#b7924f" stroke="#705526" strokeWidth="1.2" />
                <path
                  d="M-9 -14 L-9 16 M0 -12 L0 18 M9 -14 L9 12"
                  stroke="#7b6338"
                  strokeWidth="1.3"
                  strokeDasharray="3.5 3"
                  strokeLinecap="round"
                />
              </g>
            </g>
          </svg>

          <span className="thiendao-enter-hint">
            <span>☯</span>
            <span>Chạm Thái Cực để Khai Mở Thiên Thư</span>
          </span>
        </button>
      </div>

      {/* Lớp 8: Câu thư pháp đáy & cụm nút tương tác */}
      <div className="thiendao-footer-bar">
        <p className="thiendao-proverb">Thuận Thiên Giả Tồn - Nghịch Thiên Giả Vong</p>
        <div className="thiendao-actions-row">
          <button
            type="button"
            className="thiendao-action-btn primary no-theme-btn"
            onClick={handleTriggerOpen}
          >
            <span>📜</span>
            <span>Khai Mở Quyển Trục Tử Vi</span>
          </button>
          <button
            type="button"
            className="thiendao-action-btn secondary no-theme-btn"
            onClick={onOpenCompatTool}
          >
            <span>🔮</span>
            <span>Tra Cứu Năm Sinh Hợp Công Việc</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ThienDaoIntroStage;
