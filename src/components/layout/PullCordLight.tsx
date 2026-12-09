/* Lucian UX/UI Prompt #465 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#465 */
'use client';

import React, { useCallback, useEffect, useId, useRef } from 'react';

export interface PullCordLightProps {
  /** Controlled lamp state (true = warm light ON, false = OFF) */
  isOn: boolean;
  /** Invoked when the user pulls past threshold or clicks/activates the wooden bead */
  onToggle: () => void;
  /** Optional element ID applied to the interactive switch button */
  id?: string;
  /** Accessible label for the switch button */
  ariaLabel?: string;
  /** Native tooltip title for the switch button */
  title?: string;
  /** Screen-reader live region text when turned on */
  statusOnText?: string;
  /** Screen-reader live region text when turned off */
  statusOffText?: string;
  /** Optional visual scale factor (pointer physics auto-compensate via bounding rect) */
  scale?: number;
  /** Optional additional class name on the outer wrapper */
  className?: string;
}

interface SpringChannel {
  v: number;
  t: number;
  s: number;
}

const PX = 150;
const PY = -40;
const AX = 176;
const AY = 126;
const RX = 176;
const RY = 206;
const PULL = 26;

function createSpring(): SpringChannel {
  return { v: 0, t: 0, s: 0 };
}

function stepSpring(p: SpringChannel, k: number, c: number, dt: number): void {
  const a = k * (p.t - p.v) - c * p.s;
  p.s += a * dt;
  p.v += p.s * dt;
}

export const PullCordLight: React.FC<PullCordLightProps> = React.memo(
  ({
    isOn,
    onToggle,
    id,
    ariaLabel = 'Light',
    title,
    statusOnText = 'Light on',
    statusOffText = 'Light off',
    scale = 1,
    className = '',
  }) => {
    const rawId = useId();
    const uid = `u465${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

    const rootRef = useRef<HTMLDivElement | null>(null);
    const beadRef = useRef<HTMLButtonElement | null>(null);
    const cordPathRef = useRef<SVGPathElement | null>(null);
    const lampGroupRef = useRef<SVGGElement | null>(null);
    const liveRef = useRef<HTMLParagraphElement | null>(null);

    const onToggleRef = useRef(onToggle);
    onToggleRef.current = onToggle;

    const physicsRef = useRef({
      by: createSpring(),
      bx: createSpring(),
      lm: createSpring(),
      drag: null as {
        x: number;
        y: number;
        k: number;
        bx: number;
        moved: boolean;
      } | null,
      raf: 0,
      ticked: false,
      skipClick: false,
    });

    const isReducedMotion = useCallback(() => {
      if (typeof window === 'undefined' || !window.matchMedia) return false;
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }, []);

    const paint = useCallback(() => {
      const pc = cordPathRef.current;
      const lamp = lampGroupRef.current;
      const bd = beadRef.current;
      if (!pc || !lamp || !bd) return;

      const { by, bx, lm } = physicsRef.current;
      const th = (lm.v * Math.PI) / 180;
      const c = Math.cos(th);
      const s = Math.sin(th);
      const ax = PX + (AX - PX) * c - (AY - PY) * s;
      const ay = PY + (AX - PX) * s + (AY - PY) * c;
      const ex = RX + bx.v;
      const ey = RY + by.v;
      const mx = (ax + ex) / 2 - bx.s * 0.012;
      const my = (ay + ey) / 2;

      pc.setAttribute(
        'd',
        `M${ax.toFixed(2)} ${ay.toFixed(2)}Q${mx.toFixed(2)} ${my.toFixed(2)} ${ex.toFixed(2)} ${ey.toFixed(2)}`
      );
      lamp.setAttribute('transform', `rotate(${lm.v.toFixed(3)} ${PX} ${PY})`);
      bd.style.setProperty('--u465-bx', `${bx.v.toFixed(2)}px`);
      bd.style.setProperty('--u465-by', `${by.v.toFixed(2)}px`);
      bd.style.setProperty(
        '--u465-br',
        `${((-Math.atan2(ex - mx, ey - my) * 180) / Math.PI).toFixed(2)}deg`
      );
    }, []);

    const frame = useCallback(() => {
      const st = physicsRef.current;
      st.raf = 0;
      const root = rootRef.current;
      if (!root || !root.isConnected) return;

      for (let i = 0; i < 4; i++) {
        if (!st.drag) {
          stepSpring(st.by, 210, 6.5, 1 / 240);
          stepSpring(st.bx, 34, 1.6, 1 / 240);
        }
        stepSpring(st.lm, 26, 2.2, 1 / 240);
      }

      paint();

      const calm = [st.by, st.bx, st.lm].every(
        (p) => Math.abs(p.v - p.t) < 0.02 && Math.abs(p.s) < 0.05
      );
      if (st.drag || !calm) {
        st.raf = window.requestAnimationFrame(frame);
      } else {
        st.by.v = st.bx.v = st.lm.v = 0;
        paint();
      }
    }, [paint]);

    const run = useCallback(() => {
      const st = physicsRef.current;
      if (!st.raf) {
        st.raf = window.requestAnimationFrame(frame);
      }
    }, [frame]);

    const release = useCallback(
      (fromY: number, sway: number) => {
        const st = physicsRef.current;
        if (isReducedMotion()) {
          st.by.v = st.bx.v = st.lm.v = 0;
          st.by.s = st.bx.s = st.lm.s = 0;
          paint();
          return;
        }
        st.by.v = fromY;
        st.by.s = -fromY * 6;
        st.bx.s += sway;
        st.lm.s += sway * 0.05 + (fromY > 0 ? 3 : 0);
        run();
      },
      [isReducedMotion, paint, run]
    );

    const triggerToggle = useCallback(() => {
      onToggleRef.current();
    }, []);

    useEffect(() => {
      paint();
      return () => {
        if (physicsRef.current.raf) {
          window.cancelAnimationFrame(physicsRef.current.raf);
          physicsRef.current.raf = 0;
        }
      };
    }, [paint]);

    const handlePointerDown = useCallback(
      (e: React.PointerEvent<HTMLButtonElement>) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        const root = rootRef.current;
        if (!root) return;
        const r = root.getBoundingClientRect();
        const st = physicsRef.current;
        st.drag = {
          x: e.clientX,
          y: e.clientY,
          k: root.offsetWidth / (r.width || 1),
          bx: st.bx.v,
          moved: false,
        };
        st.ticked = false;
        st.by.s = st.bx.s = 0;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore pointer capture errors
        }
        run();
      },
      [run]
    );

    const handlePointerMove = useCallback(
      (e: React.PointerEvent<HTMLButtonElement>) => {
        const st = physicsRef.current;
        if (!st.drag) return;
        const dx = (e.clientX - st.drag.x) * st.drag.k;
        const dy = (e.clientY - st.drag.y) * st.drag.k;
        if (Math.abs(dx) + Math.abs(dy) > 3) st.drag.moved = true;
        st.by.v = dy > 0 ? 64 * (1 - Math.exp(-dy / 64)) : dy * 0.12;
        st.bx.v = Math.max(-26, Math.min(26, st.drag.bx + dx * 0.45));
        if (!st.ticked && st.by.v > PULL) {
          st.ticked = true;
          const bd = beadRef.current;
          if (bd) {
            bd.classList.remove('is-tick');
            void bd.offsetWidth;
            bd.classList.add('is-tick');
          }
        }
        paint();
      },
      [paint]
    );

    const handlePointerEnd = useCallback(
      (e: React.PointerEvent<HTMLButtonElement>) => {
        const st = physicsRef.current;
        if (!st.drag) return;
        const d = st.drag;
        st.drag = null;
        try {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore pointer release errors
        }
        if (!d.moved) return;
        st.skipClick = true;
        window.setTimeout(() => {
          st.skipClick = false;
        }, 0);
        if (st.by.v > PULL) {
          triggerToggle();
        }
        release(st.by.v, st.bx.v * -2 + (st.by.v > PULL ? 40 : 0));
      },
      [release, triggerToggle]
    );

    const handleClick = useCallback(() => {
      const st = physicsRef.current;
      if (st.skipClick) {
        st.skipClick = false;
        return;
      }
      triggerToggle();
      release(40, 46);
    }, [release, triggerToggle]);

    const coneId = `${uid}-cone`;
    const glowId = `${uid}-glow`;
    const poolId = `${uid}-pool`;
    const shadeId = `${uid}-sh`;
    const brassId = `${uid}-br`;

    const scaledW = Math.round(136 * scale);
    const scaledH = Math.round(258 * scale);

    return (
      <div
        className={`u465-host ${className}`.trim()}
        style={{
          position: 'relative',
          width: `${scaledW}px`,
          height: `${scaledH}px`,
          pointerEvents: 'none',
          overflow: 'visible',
          flexShrink: 0,
        }}
      >
        <style>{`
          .u465, .u465 *, .u465 *::before, .u465 *::after {
            box-sizing: border-box;
          }
          .u465 {
            --ux-ink-3: var(--text-muted, #8E8A97);
            --ux-accent: var(--color-primary, #6A57F2);
            --ux-ease: cubic-bezier(.2, .8, .2, 1);
            --ux-spring: cubic-bezier(.34, 1.45, .64, 1);
            position: absolute;
            top: 0;
            left: 50%;
            width: 340px;
            height: 300px;
            margin-left: -170px;
            transform-origin: 50% 0%;
            pointer-events: none;
            -webkit-tap-highlight-color: transparent;
          }
          .u465-sv {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            overflow: visible;
            pointer-events: none;
          }
          .u465-ln {
            opacity: 0;
            transition: opacity .45s var(--ux-ease);
          }
          .u465.is-on .u465-ln {
            opacity: 1;
            animation: u465-flick .62s linear;
          }
          @keyframes u465-flick {
            0% { opacity: 0; }
            12% { opacity: .75; }
            22% { opacity: .15; }
            34% { opacity: .9; }
            46% { opacity: .45; }
            62%, 100% { opacity: 1; }
          }
          .u465-cd {
            fill: none;
            stroke: var(--ux-ink-3);
            stroke-width: 1.6;
            stroke-linecap: round;
          }
          .u465-pc {
            fill: none;
            stroke: #8B7A63;
            stroke-width: 1.5;
            stroke-linecap: round;
          }
          .u465-in {
            transition: fill .35s var(--ux-ease);
          }
          .u465.is-on .u465-in {
            fill: #FFE6A3;
          }
          .u465-bu {
            transition: fill .35s var(--ux-ease);
          }
          .u465.is-on .u465-bu {
            fill: #FFF9E3;
          }
          .u465-bd {
            position: absolute;
            left: 178px;
            top: 206px;
            width: 36px;
            height: 44px;
            padding: 0;
            border: 0;
            border-radius: 12px;
            background: transparent;
            box-shadow: none;
            outline: none;
            cursor: grab;
            pointer-events: auto;
            touch-action: none;
            user-select: none;
            -webkit-user-select: none;
            transform-origin: 50% 0;
            transform: translate(var(--u465-bx, 0px), var(--u465-by, 0px)) rotate(var(--u465-br, 0deg));
          }
          .u465-bd:active {
            cursor: grabbing;
          }
          .u465 .u465-bd:focus-visible {
            outline: 2px solid var(--ux-accent);
            outline-offset: 2px;
          }
          .u465-bd svg {
            position: absolute;
            left: 50%;
            top: 0;
            width: 18px;
            height: 28px;
            margin-left: -9px;
            overflow: visible;
            filter: drop-shadow(0 3px 3px rgba(60, 30, 10, .28));
            transition: transform .3s var(--ux-spring);
          }
          .u465-bd:hover svg {
            transform: scale(1.08);
          }
          .u465-bd.is-tick svg {
            animation: u465-tick .28s cubic-bezier(.34, 1.8, .5, 1);
          }
          @keyframes u465-tick {
            40% { transform: scale(1.18, .9); }
          }
          .u465-live {
            position: absolute;
            width: 1px;
            height: 1px;
            overflow: hidden;
            clip-path: inset(50%);
            white-space: nowrap;
          }
          @media (prefers-reduced-motion: reduce) {
            .u465, .u465 *, .u465 *::before, .u465 *::after {
              animation-duration: .001ms !important;
              animation-iteration-count: 1 !important;
              transition-duration: .001ms !important;
              scroll-behavior: auto !important;
            }
          }
        `}</style>

        <div
          ref={rootRef}
          className={`u465${isOn ? ' is-on' : ''}`}
          style={{ transform: `scale(${scale})` }}
        >
          <svg
            className="u465-sv no-theme-sync"
            viewBox="0 0 340 300"
            aria-hidden="true"
            data-preserve-color="true"
          >
            <defs>
              <linearGradient id={coneId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#FFD58A" stopOpacity=".62" />
                <stop offset=".55" stopColor="#FFC56E" stopOpacity=".2" />
                <stop offset="1" stopColor="#FFB85C" stopOpacity="0" />
              </linearGradient>
              <radialGradient id={glowId} cx=".5" cy=".5" r=".5">
                <stop offset="0" stopColor="#FFE3A0" stopOpacity=".75" />
                <stop offset=".4" stopColor="#FFC977" stopOpacity=".28" />
                <stop offset="1" stopColor="#FFB45C" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={poolId} cx=".5" cy=".5" r=".5">
                <stop offset="0" stopColor="#FFCF80" stopOpacity=".42" />
                <stop offset="1" stopColor="#FFCF80" stopOpacity="0" />
              </radialGradient>
              <linearGradient id={shadeId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#F6C861" />
                <stop offset=".6" stopColor="#E4A436" />
                <stop offset="1" stopColor="#C98722" />
              </linearGradient>
              <linearGradient id={brassId} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#9C7432" />
                <stop offset=".4" stopColor="#E8C77F" />
                <stop offset="1" stopColor="#8E672A" />
              </linearGradient>
            </defs>
            <g transform="translate(20 0)">
              <g ref={lampGroupRef} className="u465-lamp">
                <g className="u465-ln">
                  <path d="M98 130h104l92 176H6z" fill={`url(#${coneId})`} />
                  <ellipse cx="150" cy="282" rx="128" ry="18" fill={`url(#${poolId})`} />
                  <circle cx="150" cy="132" r="92" fill={`url(#${glowId})`} />
                </g>
                <path className="u465-cd" d="M150 -40V58" />
                <rect x="141" y="54" width="18" height="16" rx="3" fill={`url(#${brassId})`} />
                <path d="M86 128c0-34 26-60 64-60s64 26 64 60z" fill={`url(#${shadeId})`} />
                <path
                  d="M141 70.5c3 1.6 15 1.6 18 0"
                  fill="none"
                  stroke="#9C6E22"
                  strokeOpacity=".45"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M100 112c4-20 20-34 40-38"
                  fill="none"
                  stroke="#FFF2C8"
                  strokeOpacity=".55"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <ellipse className="u465-in" cx="150" cy="128" rx="64" ry="7" fill="#7E5A22" />
                <circle className="u465-bu" cx="150" cy="132" r="12" fill="#EEE8DA" />
                <path
                  d="M145 130c2-3 8-3 10 0"
                  fill="none"
                  stroke="#C9A35F"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  opacity=".8"
                />
              </g>
              <path ref={cordPathRef} className="u465-pc" d="M176 126V206" />
            </g>
          </svg>

          <button
            ref={beadRef}
            id={id}
            type="button"
            className="u465-bd no-theme-btn"
            role="switch"
            aria-checked={isOn}
            aria-label={ariaLabel}
            title={title}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onClick={handleClick}
          >
            <svg viewBox="0 0 18 28" aria-hidden="true" className="no-theme-sync" data-preserve-color="true">
              <path
                d="M9 1.5c1.2 0 2 .9 2 2.2v1.6c3.6 1.6 5.6 5.6 5.6 10.4 0 6-3.4 10.3-7.6 10.3S1.4 21.7 1.4 15.7c0-4.8 2-8.8 5.6-10.4V3.7c0-1.3.8-2.2 2-2.2z"
                fill="#B97A42"
              />
              <path
                d="M5.2 11.5c-1 1.6-1.4 3.4-1.3 5.4"
                fill="none"
                stroke="#E8B884"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d="M12.6 9.6c1.4 1.4 2.2 3.4 2.4 5.6M3.4 19.4c1.6.8 3.4 1.2 5.6 1.2"
                fill="none"
                stroke="#8E5A2C"
                strokeWidth=".9"
                strokeLinecap="round"
                opacity=".6"
              />
            </svg>
          </button>

          <p ref={liveRef} className="u465-live" role="status">
            {isOn ? statusOnText : statusOffText}
          </p>
        </div>
      </div>
    );
  }
);

PullCordLight.displayName = 'PullCordLight';

export default PullCordLight;
