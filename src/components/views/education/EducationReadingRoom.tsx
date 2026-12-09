'use client';

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createFaIcon } from '@/components/ui/WebIcon';

const BarChart3 = createFaIcon('bar-chart-3');
const BookOpen = createFaIcon('book-open');
const Check = createFaIcon('check');
const CheckSquare = createFaIcon('check-square');
const ChevronDown = createFaIcon('chevron-down');
const ChevronUp = createFaIcon('chevron-up');
const Code2 = createFaIcon('code-2');
const Crown = createFaIcon('crown');
const ExternalLink = createFaIcon('external-link');
const GraduationCap = createFaIcon('graduation-cap');
const Headphones = createFaIcon('headphones');
const Maximize2 = createFaIcon('maximize-2');
const MessageSquare = createFaIcon('message-square');
const Mic = createFaIcon('mic');
const Minimize2 = createFaIcon('minimize-2');
const Monitor = createFaIcon('monitor');
const Network = createFaIcon('network');
const Server = createFaIcon('server');
const ShieldAlert = createFaIcon('shield-alert');
const ShieldCheck = createFaIcon('shield-check');
const Star = createFaIcon('star');
const UserPlus = createFaIcon('user-plus');
const Users = createFaIcon('users');
const X = createFaIcon('x');
import type { CredentialVerifyInfo, EducationCourse } from '@/data/education';
import { getDefaultBannerVideoConfig } from '@/data/driveBannerDefaults';
import { VideoBanner } from '@/components/common/VideoBanner';
import { CompactBannerMenu } from '@/components/ui/CompactBannerMenu';
import { SoundEngine } from '@/components/ui/SoundEngine';
import {
  EducationBookCoverGraphic,
  getEditorialCoverMeta,
} from './EducationBookCoverArtwork';

const PATTERNS = [
  'edu-room-p-sun',
  'edu-room-p-stripes',
  'edu-room-p-rings',
  'edu-room-p-dots',
  'edu-room-p-arch',
  'edu-room-p-split',
  'edu-room-p-waves',
  'edu-room-p-grid',
] as const;

const DISTINCT_COURSE_PALETTE = [
  '#2563EB',
  '#06B6D4',
  '#E11D48',
  '#10B981',
  '#8B5CF6',
  '#F59E0B',
  '#EC4899',
  '#6366F1',
  '#14B8A6',
  '#84CC16',
  '#1E3A8A',
  '#F97316',
  '#D946EF',
  '#475569',
];

function resolveCourseAccent(course: EducationCourse, index: number): string {
  const editorialAccent = getEditorialCoverMeta(course.id).accent;
  return editorialAccent || course.accentColor || DISTINCT_COURSE_PALETTE[index % DISTINCT_COURSE_PALETTE.length];
}

function CourseIcon({
  course,
  className = 'w-4 h-4',
}: {
  course: EducationCourse;
  className?: string;
}) {
  const t = (course.title || '').toLowerCase();
  if (t.includes('agent') || t.includes('web') || t.includes('lập trình')) {
    return <Code2 className={className} strokeWidth={2.2} aria-hidden="true" />;
  }
  if (t.includes('dữ liệu') || t.includes('bi') || t.includes('data')) {
    return <BarChart3 className={className} strokeWidth={2.2} aria-hidden="true" />;
  }
  if (t.includes('cấp cao') || t.includes('lãnh đạo')) {
    return <Crown className={className} strokeWidth={2.2} aria-hidden="true" />;
  }
  if (t.includes('rủi ro') || t.includes('khủng hoảng') || t.includes('risk')) {
    return <ShieldAlert className={className} strokeWidth={2.2} aria-hidden="true" />;
  }
  if (t.includes('dự án') || t.includes('pmp') || t.includes('project')) {
    return <CheckSquare className={className} strokeWidth={2.2} aria-hidden="true" />;
  }
  if (t.includes('cấp trung') || t.includes('giám sát')) {
    return <Users className={className} strokeWidth={2.2} aria-hidden="true" />;
  }
  if (t.includes('đào tạo') || t.includes('giảng viên') || t.includes('train')) {
    return <GraduationCap className={className} strokeWidth={2.2} aria-hidden="true" />;
  }
  if (t.includes('thuyết trình') || t.includes('hùng biện')) {
    return <Mic className={className} strokeWidth={2.2} aria-hidden="true" />;
  }
  if (t.includes('phỏng vấn')) {
    return <MessageSquare className={className} strokeWidth={2.2} aria-hidden="true" />;
  }
  if (t.includes('tuyển dụng') || t.includes('nhân lực')) {
    return <UserPlus className={className} strokeWidth={2.2} aria-hidden="true" />;
  }
  if (t.includes('cử nhân') || t.includes('công nghệ thông tin')) {
    return <Monitor className={className} strokeWidth={2.2} aria-hidden="true" />;
  }
  if (t.includes('mcsa') || t.includes('máy chủ') || t.includes('microsoft')) {
    return <Server className={className} strokeWidth={2.2} aria-hidden="true" />;
  }
  if (t.includes('ccna') || t.includes('cisco') || t.includes('mạng')) {
    return <Network className={className} strokeWidth={2.2} aria-hidden="true" />;
  }
  if (t.includes('tổng đài') || t.includes('mobifone') || t.includes('call')) {
    return <Headphones className={className} strokeWidth={2.2} aria-hidden="true" />;
  }
  return <BookOpen className={className} strokeWidth={2.2} aria-hidden="true" />;
}

/* =====================================================================
 * KOKONUT UI PAGE-FLIP PHYSICS & GEOMETRY ENGINE (TypeScript React)
 * ===================================================================== */
const SINGLE_BELOW = 640;
const HIDDEN = Symbol('hidden');
const PEEK_ZONE = 68;
const PEEK_MAX = 36;
const DRAG_SLOP = 4;

interface Point {
  x: number;
  y: number;
}

interface TurnState {
  dir: 1 | -1;
  corner: Point;
  at: Point;
}

interface PressState {
  start: Point;
  dragging: boolean;
  back?: boolean;
}

type PageSlot = React.ReactNode | null | typeof HIDDEN | undefined;

interface SpreadPages {
  left?: React.ReactNode;
  right?: React.ReactNode;
  turning?: React.ReactNode;
  back?: PageSlot;
}

const sub = (a: Point, b: Point): Point => ({ x: a.x - b.x, y: a.y - b.y });
const dot = (a: Point, b: Point): number => a.x * b.x + a.y * b.y;
const len = (a: Point): number => Math.hypot(a.x, a.y);
const lerp = (a: Point, b: Point, t: number): Point => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

function within(p: Point, center: Point, radius: number): Point {
  const d = sub(p, center);
  const l = len(d);
  if (l <= radius) return p;
  return { x: center.x + (d.x / l) * radius, y: center.y + (d.y / l) * radius };
}

function clipPolygon(poly: Point[], m: Point, n: Point, keepNegative: boolean): Point[] {
  const side = (p: Point) => {
    const d = dot(sub(p, m), n);
    return keepNegative ? -d : d;
  };
  const out: Point[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const da = side(a);
    const db = side(b);
    if (da >= 0) out.push(a);
    if ((da >= 0) !== (db >= 0)) {
      out.push(lerp(a, b, da / (da - db)));
    }
  }
  return out;
}

const polygonStr = (points: Point[], dx: number): string =>
  points.length
    ? `polygon(${points
        .map((p) => `${(p.x - dx).toFixed(2)}px ${p.y.toFixed(2)}px`)
        .join(', ')})`
    : 'polygon(0 0)';

function foldStyles(turn: TurnState, w: number, h: number) {
  const x0 = turn.dir === 1 ? w : 0;
  const page: Point[] = [
    { x: x0, y: 0 },
    { x: x0 + w, y: 0 },
    { x: x0 + w, y: h },
    { x: x0, y: h },
  ];
  const d = sub(turn.at, turn.corner);
  const l = len(d);
  if (l < 0.5) return null;
  const n = { x: d.x / l, y: d.y / l };
  const m = lerp(turn.corner, turn.at, 0.5);
  const front = clipPolygon(page, m, n, false);
  const flap = clipPolygon(page, m, n, true);
  const a = 1 - 2 * n.x * n.x;
  const bc = -2 * n.x * n.y;
  const dd = 1 - 2 * n.y * n.y;
  const k = 2 * dot(m, n);
  const bx = k * n.x;
  const by = k * n.y;
  const e = a * x0 + bx - x0;
  const f = bc * x0 + by;
  return {
    front: { clipPath: polygonStr(front, x0) } as React.CSSProperties,
    flap: {
      clipPath: polygonStr(flap, x0),
      transform: `matrix(${a}, ${bc}, ${bc}, ${dd}, ${e}, ${f})`,
    } as React.CSSProperties,
    progress: Math.min(1, l / (2 * w)),
  };
}

function twoPages(pages: React.ReactNode[], spread: number, dir?: 1 | -1): SpreadPages {
  const leftOf = (s: number) => (s > 0 ? pages[2 * s - 1] : undefined);
  const rightOf = (s: number) => pages[2 * s];
  if (!dir) {
    return { left: leftOf(spread), right: rightOf(spread) };
  }
  const target = spread + dir;
  return dir === 1
    ? {
        left: leftOf(spread),
        right: rightOf(target),
        turning: rightOf(spread),
        back: leftOf(target),
      }
    : {
        left: leftOf(target),
        right: rightOf(spread),
        turning: leftOf(spread),
        back: rightOf(target),
      };
}

function onePage(pages: React.ReactNode[], page: number, dir?: 1 | -1): SpreadPages {
  if (dir === 1) {
    return { right: pages[page + 1], turning: pages[page], back: null };
  }
  if (dir === -1) {
    return { right: pages[page], back: pages[page - 1] ?? HIDDEN };
  }
  return { right: pages[page] };
}

function centerShift({ left, right }: SpreadPages): number {
  if (left === undefined) return -0.25;
  return right === undefined ? 0.25 : 0;
}

const easeTurn = (t: number) => 1 - Math.pow(1 - t, 3.4);
const easeSettle = (t: number) => 1 - Math.pow(1 - t, 2.8);

function Paper({
  side,
  back = false,
  style,
  className = '',
  children,
}: {
  side: 'left' | 'right';
  back?: boolean;
  style?: React.CSSProperties;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      style={style}
      className={`edu-room-paper absolute top-0 h-full w-1/2 origin-top-left overflow-hidden text-stone-900 ring-1 ring-black/10 ${
        back ? 'edu-room-paper--back bg-[#f1efe9]' : 'bg-[#fbfaf7]'
      } ${
        side === 'left'
          ? 'edu-room-paper--left left-0 shadow-[inset_-1px_0_0_rgba(0,0,0,0.08),-8px_16px_34px_-14px_rgba(0,0,0,0.45)]'
          : 'edu-room-paper--right left-1/2 shadow-[inset_1px_0_0_rgba(0,0,0,0.08),8px_16px_34px_-14px_rgba(0,0,0,0.45)]'
      } ${className}`}
    >
      <div className={`h-full w-full ${back ? '-scale-x-100' : ''}`}>
        <div className="relative h-full w-full">{children}</div>
      </div>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 w-[8%] from-black/[0.08] to-transparent ${
          side === 'left' ? 'right-0 bg-gradient-to-l' : 'left-0 bg-gradient-to-r'
        }`}
      />
    </div>
  );
}

function InteractivePageFlip({
  pages,
  autoOpen = true,
  disableKeyboardNav = false,
}: {
  pages: React.ReactNode[];
  autoOpen?: boolean;
  disableKeyboardNav?: boolean;
}) {
  const bookRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [single, setSingle] = useState(false);
  const singleRef = useRef(false);
  const [spread, setSpread] = useState(0);
  const [turn, setTurn] = useState<TurnState | null>(null);
  const [heading, setHeading] = useState<number | null>(null);

  const turnRef = useRef<TurnState | null>(null);
  const pressRef = useRef<PressState | null>(null);
  const rafRef = useRef<number | null>(null);
  const playingRef = useRef(false);
  const committingRef = useRef(false);
  const spreadRef = useRef(0);
  spreadRef.current = spread;

  const spreads = single ? pages.length : Math.floor(pages.length / 2) + 1;

  const stop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    playingRef.current = false;
  }, []);

  const setAt = useCallback((next: TurnState | null) => {
    turnRef.current = next;
    setTurn(next);
  }, []);

  useLayoutEffect(() => {
    const book = bookRef.current;
    const frame = frameRef.current;
    if (!(book && frame)) return;

    const measure = () => {
      const narrow = frame.clientWidth < SINGLE_BELOW;
      if (narrow !== singleRef.current) {
        singleRef.current = narrow;
        setSingle(narrow);
        setSpread((s) => (narrow ? Math.max(0, 2 * s - 1) : Math.ceil(s / 2)));
      }
      setSize({ w: book.clientWidth / 2, h: book.clientHeight });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    observer.observe(book);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => stop(), [stop]);

  const reach = useCallback(
    (p: Point, corner: Point): Point => {
      const { w, h } = size;
      const spineSame = { x: w, y: corner.y };
      const spineOther = { x: w, y: corner.y === 0 ? h : 0 };
      return within(within(p, spineSame, w), spineOther, Math.hypot(w, h));
    },
    [size]
  );

  const cornerFor = useCallback(
    (dir: 1 | -1, y: number): Point => ({
      x: dir === 1 ? 2 * size.w : 0,
      y: y < size.h / 2 ? 0 : size.h,
    }),
    [size]
  );

  const run = useCallback(
    (from: TurnState, to: Point, complete: boolean) => {
      stop();
      const start = { ...from.at };
      const lift = complete ? size.h * 0.14 * (from.corner.y === 0 ? 1 : -1) : 0;
      committingRef.current = complete;
      const next = spreadRef.current + from.dir;
      if (complete) {
        setHeading(next);
        SoundEngine.playTap();
      }
      playingRef.current = true;
      const duration = complete ? 560 : 300;
      const t0 = performance.now();

      const step = (now: number) => {
        const raw = Math.min(1, (now - t0) / duration);
        const eased = complete ? easeTurn(raw) : easeSettle(raw);
        const p = lerp(start, to, eased);
        setAt({
          ...from,
          at: { x: p.x, y: p.y + Math.sin(Math.PI * raw) * lift },
        });

        if (raw < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          playingRef.current = false;
          committingRef.current = false;
          setAt(null);
          setHeading(null);
          if (complete) {
            setSpread(next);
          }
        }
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [setAt, size.h, stop]
  );

  const canTurn = useCallback(
    (dir: 1 | -1) => (dir === 1 ? spread < spreads - 1 : spread > 0),
    [spread, spreads]
  );

  const go = useCallback(
    (dir: 1 | -1) => {
      if (!(canTurn(dir) && size.w) || committingRef.current) return;
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        SoundEngine.playTap();
        setSpread((s) => s + dir);
        return;
      }
      const corner = cornerFor(dir, size.h);
      run(
        { dir, corner, at: { x: corner.x - dir * 1, y: corner.y - 1 } },
        { x: corner.x - dir * 2 * size.w, y: corner.y },
        true
      );
    },
    [canTurn, cornerFor, run, size]
  );

  // Auto-open cover to pages 1-2 upon entering reader inside the popup
  const hasAutoOpenedRef = useRef(false);
  useEffect(() => {
    if (!autoOpen || hasAutoOpenedRef.current || !size.w || spread !== 0) return;
    hasAutoOpenedRef.current = true;
    const timer = window.setTimeout(() => {
      go(1);
    }, 240);
    return () => window.clearTimeout(timer);
  }, [autoOpen, go, size.w, spread]);

  // Keyboard Left/Right navigation
  useEffect(() => {
    if (disableKeyboardNav) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        go(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        go(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, disableKeyboardNav]);

  const localPoint = (event: React.PointerEvent<HTMLDivElement>): Point => {
    const book = bookRef.current;
    const rect = book?.getBoundingClientRect();
    const k = book && rect && book.offsetWidth ? rect.width / book.offsetWidth : 1;
    return rect
      ? { x: (event.clientX - rect.left) / k, y: (event.clientY - rect.top) / k }
      : { x: 0, y: 0 };
  };

  const peek = (p: Point) => {
    const dir: 1 | -1 = p.x >= size.w ? 1 : -1;
    const corner = cornerFor(dir, p.y);
    const near = canTurn(dir) && len(sub(p, corner)) < PEEK_ZONE;
    const current = turnRef.current;
    if (!near) {
      if (current) {
        run(current, current.corner, false);
      }
      return;
    }
    stop();
    const toward = sub(p, corner);
    const l = Math.max(1, len(toward));
    const lift = Math.min(PEEK_MAX, l * 0.6 + 14);
    setAt({
      dir,
      corner,
      at: reach(
        {
          x: corner.x + (toward.x / l) * lift,
          y: corner.y + (toward.y / l) * lift,
        },
        corner
      ),
    });
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !size.w || committingRef.current) return;
    const targetEl = event.target as HTMLElement | null;
    if (targetEl?.closest('button, a')) return;

    const p = localPoint(event);
    const backZone = single && p.x < size.w * 1.3;
    const dir: 1 | -1 = p.x >= size.w && !backZone ? 1 : -1;
    if (!canTurn(dir)) return;

    stop();
    event.currentTarget.setPointerCapture(event.pointerId);
    if (single && dir === -1) {
      pressRef.current = { start: p, dragging: false, back: true };
      return;
    }
    pressRef.current = { start: p, dragging: false };
    const current = turnRef.current;
    const corner = current?.dir === dir ? current.corner : cornerFor(dir, p.y);
    setAt({ dir, corner, at: current?.dir === dir ? current.at : corner });
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const p = localPoint(event);
    const press = pressRef.current;
    const current = turnRef.current;
    if (press?.back) {
      press.dragging = press.dragging || len(sub(p, press.start)) >= DRAG_SLOP;
      return;
    }
    if (press && current) {
      if (!press.dragging && len(sub(p, press.start)) < DRAG_SLOP) return;
      press.dragging = true;
      setAt({ ...current, at: reach(p, current.corner) });
      return;
    }
    if (event.pointerType === 'mouse' && !playingRef.current) {
      peek(p);
    }
  };

  const onPointerUp = () => {
    const press = pressRef.current;
    const current = turnRef.current;
    pressRef.current = null;
    if (press?.back) {
      if (!press.dragging) go(-1);
      return;
    }
    if (!(press && current)) return;
    const crossed = current.dir === 1 ? current.at.x < size.w : current.at.x > size.w;
    const complete = press.dragging ? crossed : true;
    run(
      current,
      complete
        ? { x: current.corner.x - current.dir * 2 * size.w, y: current.corner.y }
        : current.corner,
      complete
    );
  };

  const onPointerLeave = () => {
    const current = turnRef.current;
    if (!pressRef.current && current && !playingRef.current) {
      run(current, current.corner, false);
    }
  };

  const fold = turn && size.w ? foldStyles(turn, size.w, size.h) : null;
  const { left, right, turning, back } = single
    ? onePage(pages, spread, turn?.dir)
    : twoPages(pages, spread, turn?.dir);
  const shift = single ? 0 : centerShift(twoPages(pages, heading ?? spread));

  return (
    <div ref={frameRef} className="flex w-full max-w-[1000px] flex-col items-center overflow-x-clip">
      <div
        className={`shrink-0 rounded-md ${
          single
            ? 'w-[200%] self-start'
            : 'w-[min(100%,672px)] max-lg:w-[min(100%,570px)] mx-auto transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]'
        }`}
        style={{ transform: `translateX(${single ? -50 : shift * 100}%)` }}
      >
        <div
          ref={bookRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={onPointerLeave}
          className="relative aspect-[10/7] max-h-[470px] max-lg:max-h-[399px] max-sm:h-[370px] max-sm:max-h-[56dvh] w-full mx-auto touch-none select-none cursor-grab active:cursor-grabbing"
        >
          {left !== undefined && <Paper side="left">{left}</Paper>}
          {right !== undefined && <Paper side="right">{right}</Paper>}
          {turn && turning !== undefined && (
            <Paper
              side={turn.dir === 1 ? 'right' : 'left'}
              style={fold ? fold.front : undefined}
              className="pointer-events-none z-20"
            >
              {turning}
            </Paper>
          )}
          {turn && fold && back !== undefined && back !== HIDDEN && (
            <div
              className="pointer-events-none absolute inset-0 z-30"
              style={{
                filter: `drop-shadow(0 ${(2 + fold.progress * 6).toFixed(1)}px ${(
                  6 +
                  fold.progress * 10
                ).toFixed(1)}px rgba(0, 0, 0, ${(0.15 + (1 - fold.progress) * 0.12).toFixed(3)}))`,
              }}
            >
              <Paper back side={turn.dir === 1 ? 'right' : 'left'} style={fold.flap}>
                {back}
              </Paper>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function BookCoverArt({
  course,
  accent,
  isEn,
}: {
  course: EducationCourse;
  accent: string;
  pattern?: string;
  isEn: boolean;
}) {
  const meta = getEditorialCoverMeta(course.id);
  return (
    <span
      className="edu-room-cover edu-editorial-cover"
      data-cover-placement={meta.placement}
      data-cover-tone={meta.tone}
      style={
        {
          '--accent': accent,
          '--paper-bg': meta.paperBg,
        } as React.CSSProperties
      }
    >
      <EducationBookCoverGraphic courseId={course.id} />
      <span className="edu-editorial-text">
        <span className="edu-editorial-year">
          {isEn ? `YEAR ${course.year}` : `NĂM ${course.year}`}
        </span>
        <b className="edu-editorial-title">{course.title}</b>
        <small className="edu-editorial-issuer">{course.issuer}</small>
      </span>
    </span>
  );
}

export interface EducationReadingRoomProps {
  courses: EducationCourse[];
  verificationMap: Record<number, CredentialVerifyInfo>;
  isEn?: boolean;
  disableEscapeKey?: boolean;
  onDetailStateChange?: (isOpen: boolean) => void;
  onNavigateSkillToSwot?: (skill: string) => void;
  onOpenVerifyModal?: (course: EducationCourse, e?: React.MouseEvent) => void;
  onOpenLightbox?: (imgSrc: string, title: string, e?: React.MouseEvent) => void;
}

const CATEGORY_EN_MAP: Record<string, string> = {
  'Công nghệ': 'Technology',
  'Quản lý': 'Management',
  'Đào tạo': 'Training & HR',
  'Kỹ năng': 'Skills',
};

export const EducationReadingRoom: React.FC<EducationReadingRoomProps> = ({
  courses,
  verificationMap,
  isEn = false,
  disableEscapeKey = false,
  onDetailStateChange,
  onNavigateSkillToSwot,
  onOpenVerifyModal,
  onOpenLightbox,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [isBannerCompact, setIsBannerCompact] = useState<boolean>(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [readerOpen, setReaderOpen] = useState<boolean>(false);
  const [mediaTab, setMediaTab] = useState<'course' | 'cert'>('course');
  const [cols, setCols] = useState<number>(7);
  const [bookSize, setBookSize] = useState<number>(142);
  const [isResized, setIsResized] = useState<boolean>(false);

  const eduBannerVideo = useMemo(() => getDefaultBannerVideoConfig('education'), []);

  const shelfRef = useRef<HTMLDivElement | null>(null);
  const cardBookRef = useRef<HTMLDivElement | null>(null);

  const [progress, setProgress] = useState<Record<number, { done: boolean; fav: boolean }>>(() => {
    const initial: Record<number, { done: boolean; fav: boolean }> = {};
    courses.forEach((c) => {
      let done = false;
      let fav = false;
      try {
        done = localStorage.getItem(`edu-room.done${c.id}`) === '1';
        fav = localStorage.getItem(`edu-room.fav${c.id}`) === '1';
      } catch {
        done = false;
        fav = false;
      }
      initial[c.id] = { done, fav };
    });
    return initial;
  });

  useEffect(() => {
    onDetailStateChange?.(selectedId !== null);
  }, [selectedId, onDetailStateChange]);

  const updateCourseProgress = useCallback(
    (id: number, patch: Partial<{ done: boolean; fav: boolean }>) => {
      setProgress((prev) => {
        const current = prev[id] ?? { done: false, fav: false };
        const nextItem = { ...current, ...patch };
        try {
          localStorage.setItem(`edu-room.done${id}`, nextItem.done ? '1' : '0');
          localStorage.setItem(`edu-room.fav${id}`, nextItem.fav ? '1' : '0');
        } catch {
          // Ignore storage restrictions
        }
        return { ...prev, [id]: nextItem };
      });
    },
    []
  );

  const toggleDone = useCallback(
    (id: number) => {
      SoundEngine.playTap();
      updateCourseProgress(id, { done: !progress[id]?.done });
    },
    [progress, updateCourseProgress]
  );

  const toggleFav = useCallback(
    (id: number) => {
      SoundEngine.playTap();
      updateCourseProgress(id, { fav: !progress[id]?.fav });
    },
    [progress, updateCourseProgress]
  );

  // Derive category filter tabs directly from existing course data (without modifying src/data/education.ts)
  const categoryTabs = useMemo(() => {
    const uniqueCats: string[] = [];
    for (const c of courses) {
      if (c.category && !uniqueCats.includes(c.category)) {
        uniqueCats.push(c.category);
      }
    }
    return [
      {
        key: 'all',
        label: isEn ? `All (${courses.length})` : `Tất cả (${courses.length})`,
      },
      ...uniqueCats.map((cat) => ({
        key: cat,
        label: isEn ? CATEGORY_EN_MAP[cat] || cat : cat,
      })),
    ];
  }, [courses, isEn]);

  // Responsive Shelf Column & Book Size Calculation
  useEffect(() => {
    const shelfEl = shelfRef.current;
    if (!shelfEl) return;

    let firstMeasure = true;
    const recalc = () => {
      const width = shelfEl.clientWidth || Math.min(window.innerWidth - 48, 1180);
      let optimalCols = 2;
      if (width >= 1020) optimalCols = 7;
      else if (width >= 820) optimalCols = 5;
      else if (width >= 620) optimalCols = 4;
      else if (width >= 420) optimalCols = 3;

      const gapRatio = 0.11;
      const padRatio = 0.24;
      const rawSize = (width - 16) / (optimalCols + (optimalCols - 1) * gapRatio + padRatio);
      const maxBookSize = optimalCols >= 7 ? 142 : optimalCols >= 4 ? 148 : 154;
      const nextSize = Math.max(108, Math.min(maxBookSize, Math.floor(rawSize)));

      setCols(optimalCols);
      setBookSize(nextSize);
      if (!firstMeasure) {
        setIsResized(true);
      }
      firstMeasure = false;
    };

    recalc();
    const observer = new ResizeObserver(recalc);
    observer.observe(shelfEl);
    return () => observer.disconnect();
  }, []);

  // Escape Key Handler (yields to Lightbox / Verification modal)
  useEffect(() => {
    if (disableEscapeKey) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.key !== 'Escape') return;
      if (readerOpen) {
        SoundEngine.playBookClose();
        setReaderOpen(false);
      } else if (selectedId !== null) {
        SoundEngine.playBookClose();
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [readerOpen, selectedId, disableEscapeKey]);

  const doneCount = useMemo(
    () => courses.filter((c) => progress[c.id]?.done).length,
    [courses, progress]
  );

  const shelfRows = useMemo(() => {
    const rows: EducationCourse[][] = [];
    const totalRows = Math.ceil(courses.length / cols);
    for (let r = 0; r < totalRows; r++) {
      rows.push(courses.slice(r * cols, (r + 1) * cols));
    }
    return rows;
  }, [courses, cols]);

  const activeCourse = useMemo(
    () => courses.find((c) => c.id === selectedId) || null,
    [courses, selectedId]
  );

  const activeIndex = useMemo(
    () => (activeCourse ? Math.max(0, courses.findIndex((c) => c.id === activeCourse.id)) : 0),
    [courses, activeCourse]
  );

  const activeAccent = activeCourse ? resolveCourseAccent(activeCourse, activeIndex) : '#2563EB';
  const activeVerify = activeCourse ? verificationMap[activeCourse.id] : undefined;

  // Build 6-face interactive book pages (Front Cover + Pages 1..4 + Back Cover)
  const readerPages = useMemo(() => {
    if (!activeCourse) return [];
    const pattern = PATTERNS[activeIndex % PATTERNS.length];
    const verify = verificationMap[activeCourse.id];
    const isDone = Boolean(progress[activeCourse.id]?.done);
    const fallbackImg =
      'https://placehold.co/600x400/e2e8f0/475569?text=H%E1%BB%93+S%C6%A1+H%E1%BB%8Dc+V%E1%BA%A5n';
    const imgSrc =
      mediaTab === 'cert' && activeCourse.certImg
        ? activeCourse.certImg
        : activeCourse.courseImg || activeCourse.image;

    return [
      // Page 0: Editorial Front Cover matching the 3D Bookshelf Cover Artwork
      (() => {
        const coverMeta = getEditorialCoverMeta(activeCourse.id);
        return (
          <div
            key="cover-front"
            data-cover-placement={coverMeta.placement}
            data-cover-tone={coverMeta.tone}
            style={
              {
                '--accent': activeAccent,
                '--paper-bg': coverMeta.paperBg,
              } as React.CSSProperties
            }
            className="edu-room-pf-cover edu-editorial-cover relative mx-auto flex h-full w-1/2 flex-col overflow-hidden rounded-r-[10px] shadow-[inset_1px_0_0_rgba(0,0,0,0.08),8px_16px_34px_-14px_rgba(0,0,0,0.45)] ring-1 ring-black/15"
          >
            <EducationBookCoverGraphic courseId={activeCourse.id} />
            <div className="edu-editorial-text">
              <span className="edu-editorial-year">
                {isEn ? `YEAR ${activeCourse.year}` : `NĂM ${activeCourse.year}`}
              </span>
              <h2 className="edu-editorial-title m-0">{activeCourse.title}</h2>
              <p className="edu-editorial-issuer m-0">{activeCourse.issuer}</p>
            </div>
            <span className="edu-editorial-flip-hint">
              {isEn ? 'Drag to flip ↻' : 'Kéo góc để lật ↻'}
            </span>
          </div>
        );
      })(),

      // Page 1: Media (Course vs Certificate) & Registry Verification
      <div
        key="page-1"
        className="flex h-full flex-col overflow-y-auto px-5 pt-4 pb-3 text-xs sm:px-6 sm:pt-5 sm:pb-4 sm:text-[13px]"
      >
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="inline-flex rounded-full bg-black/6 p-0.5">
            <button
              type="button"
              onClick={() => {
                SoundEngine.playTap();
                setMediaTab('course');
              }}
              className={`cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                mediaTab === 'course'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              {isEn ? 'Course Photo' : 'Ảnh khóa học'}
            </button>
            <button
              type="button"
              onClick={() => {
                SoundEngine.playTap();
                setMediaTab('cert');
              }}
              className={`cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                mediaTab === 'cert'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              {isEn ? 'Certificate' : 'Văn bằng / Chứng chỉ'}
            </button>
          </div>
          <span className="shrink-0 rounded-full bg-black/6 px-2.5 py-1 text-[11px] font-bold text-stone-700">
            {isEn ? `Year ${activeCourse.year}` : `Năm ${activeCourse.year}`}
          </span>
        </div>

        {imgSrc ? (
          <button
            type="button"
            onClick={(e) => onOpenLightbox?.(imgSrc, activeCourse.title, e)}
            aria-label={isEn ? 'Zoom credential image' : 'Phóng to hình ảnh'}
            className="group relative mb-2.5 grid h-36 w-full shrink-0 cursor-zoom-in place-items-center overflow-hidden rounded-xl border border-black/10 bg-stone-200/70 sm:h-40"
          >
            <img
              src={imgSrc}
              alt={activeCourse.title}
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = fallbackImg;
              }}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <span className="pointer-events-none absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-bold text-white opacity-0 transition-opacity group-hover:opacity-100">
              <Maximize2 className="h-3 w-3" />
              <span>{isEn ? 'Zoom' : 'Phóng to'}</span>
            </span>
          </button>
        ) : (
          <div className="mb-2.5 flex h-36 w-full shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl border border-black/10 bg-stone-200/60 text-stone-500 sm:h-40">
            <GraduationCap className="h-7 w-7 opacity-60" />
            <span className="text-xs font-semibold">
              {isEn ? 'No credential image attached' : 'Chưa đính kèm hình ảnh văn bằng'}
            </span>
          </div>
        )}

        <div className="flex flex-col gap-1.5 rounded-xl border border-black/8 bg-stone-100/90 p-3">
          <div className="flex items-center justify-between gap-2 border-b border-dashed border-black/12 pb-1.5">
            <span className="text-[11px] font-bold tracking-wider text-stone-500 uppercase">
              {isEn ? 'Credential Verification' : 'Xác thực văn bằng'}
            </span>
            <span className="rounded-full bg-emerald-600/15 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-800">
              {verify?.status || (isEn ? 'Verified' : 'Đã xác thực')}
            </span>
          </div>
          <div className="flex justify-between gap-2 text-xs">
            <span className="text-stone-500">{isEn ? 'Credential ID:' : 'Mã chứng chỉ:'}</span>
            <strong className="font-bold text-stone-900">
              {verify?.credentialId || activeCourse.code}
            </strong>
          </div>
          <div className="flex justify-between gap-2 text-xs">
            <span className="text-stone-500">{isEn ? 'Issuer:' : 'Đơn vị cấp:'}</span>
            <strong className="text-right font-bold text-stone-900">
              {verify?.organization || activeCourse.issuer}
            </strong>
          </div>
          <div className="flex justify-between gap-2 text-xs">
            <span className="text-stone-500">{isEn ? 'Registry:' : 'Hệ thống:'}</span>
            <strong className="text-right font-bold text-stone-900">
              {verify?.registryName || (isEn ? 'Internal Registry' : 'Hệ thống nội bộ')}
            </strong>
          </div>
          <div className="mt-1 flex items-center gap-1.5">
            <a
              href={verify?.verifyUrl || '#'}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => SoundEngine.playTap()}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-black/10 bg-white px-2.5 py-1.5 text-[11px] font-bold text-stone-800 transition hover:bg-stone-50"
            >
              <span>{isEn ? 'Verify Online' : 'Tra cứu cổng xác thực'}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
            {onOpenVerifyModal && verify && (
              <button
                type="button"
                onClick={(e) => onOpenVerifyModal(activeCourse, e)}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 rounded-lg border border-emerald-600/25 bg-emerald-600/10 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800 transition hover:bg-emerald-600/20"
                title={isEn ? 'Inspect digital credential' : 'Xem thẻ xác thực số'}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{isEn ? 'Details' : 'Mã số'}</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-auto pt-2 text-center text-[11px] font-bold text-stone-400">1</div>
      </div>,

      // Page 2: Overview, Orientation, Focus & Core Skills
      <div
        key="page-2"
        className="flex h-full flex-col overflow-y-auto px-5 pt-4 pb-3 text-[12.5px] sm:px-6 sm:pt-5 sm:pb-4 sm:text-[13px]"
      >
        <p className="mb-1 text-[11px] font-bold tracking-widest text-stone-500 uppercase">
          {activeCourse.type} · {activeCourse.code}
        </p>
        <h3 className="mb-3 flex items-start gap-2 border-b border-black/10 pb-2 text-base font-bold leading-snug text-stone-900 sm:text-lg">
          <span
            className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center"
            style={{
              color: activeAccent,
            }}
          >
            <CourseIcon course={activeCourse} className="h-full w-full" />
          </span>
          <span>{activeCourse.title}</span>
        </h3>

        <div className="mb-3">
          <div className="mb-1 subcard-subtitle-text typo-body font-bold tracking-wider text-stone-600 uppercase">
            {isEn ? 'Program Overview' : 'Tổng quan chương trình'}
          </div>
          <p className="leading-relaxed text-stone-700">{activeCourse.desc}</p>
        </div>

        {(activeCourse.focus || activeCourse.orientation) && (
          <div className="mb-3">
            <div className="mb-1 subcard-subtitle-text typo-body font-bold tracking-wider text-stone-600 uppercase">
              {isEn ? 'Orientation & Focus' : 'Định hướng & Trọng tâm'}
            </div>
            <p className="leading-relaxed text-stone-700">
              {activeCourse.focus || activeCourse.orientation}
            </p>
          </div>
        )}

        {(activeCourse.skills || []).length > 0 && (
          <div className="mb-2">
            <div className="mb-1.5 subcard-subtitle-text typo-body font-bold tracking-wider text-stone-600 uppercase">
              {isEn ? 'Core Skills' : 'Kỹ năng cốt lõi'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(activeCourse.skills || []).map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => onNavigateSkillToSwot?.(skill)}
                  title={isEn ? 'View related skill in SWOT matrix' : 'Xem kỹ năng liên quan tại trang Kỹ năng SWOT'}
                  className="ums-surface-btn cursor-pointer rounded-md border border-[var(--border-subcard)] px-2.5 py-1 text-[11px] font-bold transition"
                >
                  {skill}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-auto pt-2 text-center text-[11px] font-bold text-stone-400">2</div>
      </div>,

      // Page 3: Detailed Modules
      <div
        key="page-3"
        className="flex h-full flex-col overflow-y-auto px-5 pt-4 pb-3 text-[12.5px] sm:px-6 sm:pt-5 sm:pb-4 sm:text-[13px]"
      >
        <p className="mb-1 text-[11px] font-bold tracking-widest text-stone-500 uppercase">
          {isEn ? 'Detailed Curriculum' : 'Chương trình chi tiết'}
        </p>
        <h3 className="mb-3 border-b border-black/10 pb-2 text-base font-bold text-stone-900 sm:text-lg">
          {isEn ? 'Training Modules' : 'Nội dung đào tạo'}
        </h3>

        <ul className="edu-room-modules-list list-none p-0 m-0">
          {(activeCourse.modules || []).map((mod, idx) => (
            <li
              key={idx}
              className="relative rounded-lg border border-black/6 bg-stone-100/80 py-2 pr-3 pl-6 leading-snug text-stone-800"
            >
              <span
                className="absolute top-2 left-2.5 font-bold"
                style={{ color: activeAccent }}
              >
                •
              </span>
              {mod}
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-2 text-center text-[11px] font-bold text-stone-400">3</div>
      </div>,

      // Page 4: Practical Application, Result & Completion Mark
      <div
        key="page-4"
        className="flex h-full flex-col overflow-y-auto px-5 pt-4 pb-3 text-[12.5px] sm:px-6 sm:pt-5 sm:pb-4 sm:text-[13px]"
      >
        <p className="mb-1 text-[11px] font-bold tracking-widest text-stone-500 uppercase">
          {isEn ? 'Value & Achievements' : 'Giá trị & Thành tựu'}
        </p>
        <h3 className="mb-3 border-b border-black/10 pb-2 text-base font-bold text-stone-900 sm:text-lg">
          {isEn ? 'Application & Outcomes' : 'Ứng dụng & Kết quả'}
        </h3>

        {activeCourse.application && (
          <div className="mb-3">
            <div className="mb-1 subcard-subtitle-text typo-body font-bold tracking-wider text-stone-600 uppercase">
              {isEn ? 'Practical Application' : 'Ứng dụng thực tiễn'}
            </div>
            <p className="leading-relaxed text-stone-700">{activeCourse.application}</p>
          </div>
        )}

        {activeCourse.result && (
          <div className="mb-3">
            <div className="mb-1 subcard-subtitle-text typo-body font-bold tracking-wider text-stone-600 uppercase">
              {isEn ? 'Key Outcome' : 'Kết quả đạt được'}
            </div>
            <p className="leading-relaxed text-stone-700">{activeCourse.result}</p>
          </div>
        )}

        <button
          type="button"
          onClick={() => toggleDone(activeCourse.id)}
          className={`mx-auto mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-5 py-2 text-xs font-bold transition active:scale-95 ${
            isDone
              ? 'border-emerald-600/40 bg-emerald-600/15 text-emerald-800'
              : 'border-stone-300 bg-stone-100 text-stone-800 hover:bg-stone-200/80'
          }`}
        >
          {isDone ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>{isEn ? 'Marked as Read' : 'Đã hoàn thành xem'}</span>
            </>
          ) : (
            <span>{isEn ? 'Mark as Read' : 'Đánh dấu đã xem'}</span>
          )}
        </button>

        <div className="mt-auto pt-2 text-center text-[11px] font-bold text-stone-400">4</div>
      </div>,

      // Page 5: Back Cover
      <div
        key="cover-back"
        style={{ '--accent': activeAccent } as React.CSSProperties}
        className={`edu-room-pf-cover ${pattern} relative mx-auto flex h-full w-1/2 flex-col items-center justify-center overflow-hidden rounded-l-[10px] p-5 text-center text-white shadow-[inset_-1px_0_0_rgba(0,0,0,0.08),-8px_16px_34px_-14px_rgba(0,0,0,0.45)] ring-1 ring-black/15 sm:p-6`}
      >
        <i className="edu-room-art" aria-hidden="true" />
        <div className="relative flex flex-col items-center gap-2.5">
          <span className="text-2xl opacity-90" aria-hidden="true">
            ❦
          </span>
          <p className="text-base font-bold leading-snug sm:text-lg">{activeCourse.title}</p>
          <p className="text-xs font-bold tracking-widest uppercase opacity-85">
            {activeCourse.issuer} · {isEn ? `Year ${activeCourse.year}` : `Năm ${activeCourse.year}`}
          </p>
          <p className="mt-1 text-xs opacity-80">
            {isEn ? 'Archive ID:' : 'Mã lưu trữ:'} {verify?.credentialId || activeCourse.code}
          </p>
        </div>
      </div>,
    ];
  }, [
    activeCourse,
    activeIndex,
    activeAccent,
    verificationMap,
    mediaTab,
    progress,
    isEn,
    toggleDone,
    onNavigateSkillToSwot,
    onOpenVerifyModal,
    onOpenLightbox,
  ]);

  const handleBookPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const target = e.currentTarget;
    const rect = target.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / rect.width;
    const my = (e.clientY - rect.top) / rect.height;
    target.style.setProperty('--mx', mx.toFixed(3));
    target.style.setProperty('--my', my.toFixed(3));
  };

  const handleBookPointerLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.style.removeProperty('--mx');
    e.currentTarget.style.removeProperty('--my');
  };

  const handleCardBookMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!cardBookRef.current) return;
    const rect = cardBookRef.current.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / rect.width;
    const my = (e.clientY - rect.top) / rect.height;
    cardBookRef.current.style.setProperty('--mx', mx.toFixed(3));
    cardBookRef.current.style.setProperty('--my', my.toFixed(3));
  };

  const handleCardBookLeave = () => {
    if (!cardBookRef.current) return;
    cardBookRef.current.style.removeProperty('--mx');
    cardBookRef.current.style.removeProperty('--my');
  };

  const handleCloseModal = () => {
    SoundEngine.playBookClose();
    setReaderOpen(false);
    setSelectedId(null);
  };

  const timelineSpines = (
    <>
      <span className="edu-room-spine-strip hidden sm:flex items-end gap-[3px]" aria-hidden="true">
        {courses.map((course, idx) => (
          <i
            key={course.id}
            title={`${course.title} (${isEn ? 'Year' : 'Năm'} ${course.year})`}
            style={
              {
                '--accent': resolveCourseAccent(course, idx),
                '--done': progress[course.id]?.done ? '1' : '0',
              } as React.CSSProperties
            }
            className="edu-room-spine"
          />
        ))}
      </span>
      <span className="leading-none whitespace-nowrap">
        {isEn ? 'Read' : 'Đã xem'}{' '}
        <strong className="font-bold text-[var(--text-primary)]">{doneCount}</strong> /{' '}
        {courses.length}
      </span>
    </>
  );

  return (
    <div id="education-reading-room" className="edu-room-root">
      {/* Main Scroll Area */}
      <div className="relative z-[1] flex flex-1 min-h-0 flex-col justify-between overflow-x-hidden overflow-y-auto no-scrollbar py-3 sm:py-4 pb-5">
        {/* Compact / Expandable Hero Banner Card */}
        <div className="edu-room-header-anim mx-auto w-[min(100%-24px,1210px)] shrink-0 mb-2">
          <div
            id="education-hero-banner"
            data-element-name="Banner card"
            data-element-type="banner-card"
            data-section-card="true"
            data-card-level="2"
            data-card-type="hero"
            data-has-compact-menu="true"
            data-banner-compact={isBannerCompact ? 'true' : 'false'}
            className="banner-card hero-banner group relative rounded-[var(--radius-banner,14px)] border overflow-visible text-[var(--text-primary)] shrink-0 flex flex-col justify-between transition-all duration-300 z-30"
          >
            {/* Background media & protective scrim (shown when expanded on desktop) */}
            <div
              id="education-hero-banner-bg"
              className="project-detail-banner-media absolute inset-0 z-0 rounded-[inherit] overflow-hidden pointer-events-none"
            >
              <VideoBanner
                videoId={eduBannerVideo.videoId}
                title={eduBannerVideo.title}
                className="rounded-[inherit]"
              />
            </div>
            <div className="project-detail-banner-scrim absolute inset-0 pointer-events-none rounded-[inherit] z-0" />

            {/* Top Header Row */}
            <div
              id="education-hero-banner-header"
              className="banner-header-row relative z-20 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3 w-full min-w-0"
            >
              <div
                className="card-header-sync flex items-center gap-2 min-w-0"
                style={{ color: 'var(--text-link, var(--color-primary))' }}
              >
                <GraduationCap className="banner-header-icon w-5 h-5 shrink-0" />
                <h1
                  id="education-hero-banner-title"
                  className="typo-h3 card-title-synced font-play not-italic tracking-tight truncate m-0"
                  data-card-title="true"
                  style={{ textTransform: 'none', fontStyle: 'normal', transform: 'none' }}
                >
                  {isEn ? 'Education & Certifications' : 'Học Vấn & Chứng Chỉ Chuyên Môn'}
                </h1>
              </div>

              <p
                id="education-hero-banner-quote"
                className="banner-quote typo-h3 font-handwriting font-quote not-italic font-semibold select-none text-left sm:text-right sm:ml-auto whitespace-normal break-words overflow-visible max-w-full sm:max-w-[52%] m-0"
                style={{
                  color: 'var(--text-secondary)',
                  fontFamily: "var(--font-quote, 'Dancing Script', cursive)",
                  fontWeight: 600,
                  fontStyle: 'normal',
                }}
              >
                {isEn
                  ? '"Knowledge is the key to every future door ♡"'
                  : '"Tri thức là chìa khóa mở mọi cánh cửa tương lai ♡"'}
              </p>

              <div className="edu-banner-header-actions flex items-center gap-2 shrink-0 ml-auto">
                <div className="edu-header-timeline-slot items-center gap-2.5 text-[13px] text-[var(--text-secondary)] tabular-nums">
                  {timelineSpines}
                </div>

                <CompactBannerMenu
                  id="education-compact-menu-btn"
                  alwaysVisible={isBannerCompact}
                  label={isEn ? 'Filters' : 'Bộ lọc'}
                  ariaLabel={
                    isEn
                      ? 'Filter education courses and toggle banner'
                      : 'Lọc khóa học và thu gọn banner'
                  }
                  activeCount={activeCategory !== 'all' ? 1 : 0}
                >
                  {(closeMenu) => (
                    <>
                      <div className="flex flex-col gap-1">
                        <span className="typo-label text-[var(--text-muted)] px-1">
                          {isEn ? 'Course Categories' : 'Danh mục đào tạo'}
                        </span>
                        {categoryTabs.map((tab) => {
                          const active = activeCategory === tab.key;
                          return (
                            <button
                              key={tab.key}
                              type="button"
                              data-selected={active ? 'true' : 'false'}
                              onClick={() => {
                                SoundEngine.playTap();
                                setActiveCategory(tab.key);
                                closeMenu();
                              }}
                              className="theme-dropdown-option w-full flex items-center justify-between px-3 py-1.5 rounded-[12px] typo-nav font-play transition-all cursor-pointer text-left"
                            >
                              <span className="truncate">{tab.label}</span>
                              {active && <Check className="w-3.5 h-3.5 text-current shrink-0" />}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          SoundEngine.playTap();
                          setIsBannerCompact((prev) => !prev);
                          closeMenu();
                        }}
                        className="edu-banner-menu-toggle banner-control-pill w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full typo-button font-play cursor-pointer"
                      >
                        {isBannerCompact ? (
                          <Maximize2 className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0" />
                        ) : (
                          <Minimize2 className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0" />
                        )}
                        <span>
                          {isBannerCompact
                            ? isEn
                              ? 'Expand Banner'
                              : 'Mở rộng banner'
                            : isEn
                              ? 'Collapse Banner'
                              : 'Thu gọn banner'}
                        </span>
                      </button>
                    </>
                  )}
                </CompactBannerMenu>

                <button
                  id="education-banner-toggle-btn"
                  type="button"
                  onClick={() => {
                    SoundEngine.playTap();
                    setIsBannerCompact((prev) => !prev);
                  }}
                  aria-expanded={!isBannerCompact}
                  aria-label={
                    isBannerCompact
                      ? isEn
                        ? 'Expand banner'
                        : 'Mở rộng banner'
                      : isEn
                        ? 'Collapse banner'
                        : 'Thu gọn banner'
                  }
                  title={
                    isBannerCompact
                      ? isEn
                        ? 'Expand banner'
                        : 'Mở rộng banner'
                      : isEn
                        ? 'Collapse banner'
                        : 'Thu gọn banner'
                  }
                  className="banner-control-pill h-9 inline-flex items-center gap-1.5 px-3 py-0 rounded-full cursor-pointer typo-button font-play shrink-0 whitespace-nowrap"
                >
                  {isBannerCompact ? (
                    <ChevronDown className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0" />
                  ) : (
                    <ChevronUp className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0" />
                  )}
                  <span>
                    {isBannerCompact
                      ? isEn
                        ? 'Expand'
                        : 'Mở rộng'
                      : isEn
                        ? 'Collapse'
                        : 'Thu gọn'}
                  </span>
                </button>
              </div>
            </div>

            {/* Expanded Bottom Control Row (Category Filters & Timeline) */}
            <div
              id="education-hero-banner-filter-row"
              className="banner-desktop-controls relative z-20 flex flex-wrap items-center justify-between gap-2 mt-auto w-full"
            >
              <div
                role="tablist"
                aria-label={isEn ? 'Filter by category' : 'Lọc theo danh mục'}
                className="flex flex-wrap gap-1.5 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:pb-1 no-scrollbar"
              >
                {categoryTabs.map((tab) => {
                  const active = activeCategory === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        SoundEngine.playTap();
                        setActiveCategory(tab.key);
                      }}
                      className={`shrink-0 cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold leading-none transition ${
                        active ? 'edu-room-tab--active' : 'edu-room-tab'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div
                id="education-banner-timeline"
                className="flex flex-wrap items-center gap-2 text-[13px] text-[var(--text-secondary)] tabular-nums"
              >
                <span className="banner-control-pill inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full typo-badge font-bold whitespace-nowrap">
                  <BookOpen className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0" />
                  <span>
                    {isEn
                      ? `${courses.length} Programs`
                      : `${courses.length} Chương trình`}
                  </span>
                </span>
                <span className="banner-control-pill inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full typo-badge font-bold whitespace-nowrap">
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0" />
                  <span>{isEn ? 'Verified' : 'Chứng thực số'}</span>
                </span>
                {timelineSpines}
              </div>
            </div>
          </div>
        </div>

        {/* Responsive 3D Wooden Bookshelf Grid */}
        <div
          ref={shelfRef}
          role="region"
          aria-label={isEn ? 'Education bookshelf' : 'Kệ sách học vấn'}
          style={
            {
              '--size': `${bookSize}px`,
              '--r': `${(bookSize * 0.015).toFixed(2)}px`,
            } as React.CSSProperties
          }
          className={`edu-room-shelf ${isResized ? 'edu-room-is-resized' : ''} ${
            selectedId !== null ? 'edu-room-shelf--dimmed' : ''
          }`}
        >
          {shelfRows.map((rowCourses, rowIndex) => (
            <div
              key={rowIndex}
              className="edu-room-shelf-row"
              style={{ '--row-idx': String(rowIndex) } as React.CSSProperties}
            >
              {rowCourses.map((course, offset) => {
                const globalIdx = rowIndex * cols + offset;
                const pattern = PATTERNS[globalIdx % PATTERNS.length];
                const accent = resolveCourseAccent(course, globalIdx);
                const isDimmed = activeCategory !== 'all' && course.category !== activeCategory;
                const isSelected = selectedId === course.id;

                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => {
                      SoundEngine.playBookOpen();
                      setReaderOpen(false);
                      setMediaTab('course');
                      setSelectedId(course.id);
                    }}
                    onPointerMove={handleBookPointerMove}
                    onPointerLeave={handleBookPointerLeave}
                    title={`${course.title} (${course.year}) — ${course.issuer}`}
                    aria-label={`${course.title} (${course.year}) - ${course.issuer}`}
                    style={
                      {
                        '--i': String(globalIdx),
                        '--done': progress[course.id]?.done ? '1' : '0',
                        '--fav': progress[course.id]?.fav ? '1' : '0',
                      } as React.CSSProperties
                    }
                    className={`edu-room-book ${isSelected ? 'invisible' : ''} ${
                      isDimmed ? 'opacity-25 grayscale' : ''
                    }`}
                  >
                    <span
                      className="edu-room-under"
                      style={{ '--accent': accent } as React.CSSProperties}
                      aria-hidden="true"
                    >
                      <i className="edu-room-slab s4" />
                      <i className="edu-room-slab s3" />
                      <i className="edu-room-slab s2" />
                      <i className="edu-room-slab s1" />
                    </span>
                    <BookCoverArt
                      course={course}
                      accent={accent}
                      pattern={pattern}
                      isEn={isEn}
                    />
                    <span className="edu-room-marks" aria-hidden="true">
                      <i className="edu-room-mark done">✓</i>
                      <i className="edu-room-mark fav">★</i>
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Course Preview & Interactive Page-Flip Reader inside the Same Popup Card */}
      {activeCourse && (
        <>
          <div
            onClick={handleCloseModal}
            className="absolute inset-0 z-10 cursor-pointer bg-stone-900/25 max-sm:fixed"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="edu-room-card-title"
            className={`absolute top-1/2 left-1/2 z-20 h-[min(575px,calc(100%-24px))] max-h-[calc(100%-20px)] w-[min(1180px,calc(100%-20px))] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[var(--radius-card,14px)] shadow-[0_40px_80px_-30px_rgba(30,41,59,0.55),0_0_0_1px_rgba(0,0,0,0.1)] transition-colors duration-300 max-sm:fixed max-sm:inset-x-2 max-sm:bottom-2 max-sm:top-auto max-sm:max-h-[88dvh] max-sm:w-auto max-sm:translate-x-0 max-sm:translate-y-0 ${
              readerOpen
                ? 'edu-room-reader-dialog flex flex-col items-center justify-center p-3 sm:p-5 max-sm:h-[84dvh]'
                : 'edu-room-preview-dialog grid grid-cols-[260px_1fr] items-center gap-7 overflow-y-auto p-7 pr-12 lg:grid-cols-[285px_1fr] lg:p-10 lg:pr-12 max-md:grid-cols-1 max-md:gap-4 max-md:p-5 max-md:text-center'
            }`}
          >
            <button
              type="button"
              onClick={handleCloseModal}
              aria-label={isEn ? 'Close card' : 'Đóng thẻ'}
              className={`absolute top-3.5 right-3.5 z-30 grid h-9 w-9 cursor-pointer place-items-center rounded-full transition ${
                readerOpen
                  ? 'bg-white/15 text-white hover:bg-white/25'
                  : 'bg-white/85 text-stone-800 shadow-xs hover:bg-white'
              }`}
            >
              <X className="h-4 w-4" />
            </button>

            {readerOpen ? (
              <div className="flex h-full w-full items-center justify-center">
                <InteractivePageFlip
                  key={activeCourse.id}
                  pages={readerPages}
                  autoOpen
                  disableKeyboardNav={disableEscapeKey}
                />
              </div>
            ) : (
              <>
                {/* Left Column: 3D Book in Exact Shelf Format Scaled Up Slightly */}
                <div
                  className="relative grid h-full min-h-[265px] w-full place-items-center max-md:h-auto max-md:py-2"
                  style={
                    {
                      '--size': `${Math.round(Math.max(136, bookSize) * 1.28)}px`,
                      '--r': `${(Math.round(Math.max(136, bookSize) * 1.28) * 0.015).toFixed(2)}px`,
                    } as React.CSSProperties
                  }
                >
                  <div
                    ref={cardBookRef}
                    onPointerMove={handleCardBookMove}
                    onPointerLeave={handleCardBookLeave}
                    onClick={() => {
                      SoundEngine.playBookOpen();
                      setReaderOpen(true);
                    }}
                    style={
                      {
                        '--done': progress[activeCourse.id]?.done ? '1' : '0',
                        '--fav': progress[activeCourse.id]?.fav ? '1' : '0',
                      } as React.CSSProperties
                    }
                    className="edu-room-stage-book cursor-pointer"
                    title={isEn ? 'Click to open interactive book' : 'Nhấp để mở sách lật trang'}
                  >
                    <span
                      className="edu-room-under"
                      style={{ '--accent': activeAccent } as React.CSSProperties}
                      aria-hidden="true"
                    >
                      <i className="edu-room-slab s4" />
                      <i className="edu-room-slab s3" />
                      <i className="edu-room-slab s2" />
                      <i className="edu-room-slab s1" />
                    </span>
                    <BookCoverArt
                      course={activeCourse}
                      accent={activeAccent}
                      pattern={PATTERNS[activeIndex % PATTERNS.length]}
                      isEn={isEn}
                    />
                    <span className="edu-room-marks" aria-hidden="true">
                      <i className="edu-room-mark done">✓</i>
                      <i className="edu-room-mark fav">★</i>
                    </span>
                  </div>
                </div>

                {/* Right Column: Credential Info & Actions */}
                <div className="flex min-w-0 flex-col">
                  <div className="mb-3 flex flex-wrap gap-2 max-md:justify-center">
                    <span className="rounded-full bg-black/6 px-3 py-1.5 text-xs font-bold tracking-wide text-stone-800">
                      {activeVerify?.credentialId || activeCourse.code}
                    </span>
                    <span className="rounded-full bg-black/6 px-3 py-1.5 text-xs font-bold tracking-wide text-stone-800">
                      {isEn
                        ? CATEGORY_EN_MAP[activeCourse.category] || activeCourse.type
                        : activeCourse.category || activeCourse.type}
                    </span>
                    {onOpenVerifyModal && activeVerify ? (
                      <button
                        type="button"
                        onClick={(e) => onOpenVerifyModal(activeCourse, e)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-emerald-600/15 px-3 py-1.5 text-xs font-bold tracking-wide text-emerald-800 transition hover:bg-emerald-600/25"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>{activeVerify.status || (isEn ? 'Verified' : 'Đã xác thực')}</span>
                      </button>
                    ) : (
                      <span className="rounded-full bg-emerald-600/15 px-3 py-1.5 text-xs font-bold tracking-wide text-emerald-800">
                        {activeVerify?.status || (isEn ? 'Verified' : 'Đã xác thực')}
                      </span>
                    )}
                  </div>

                  <h2
                    id="edu-room-card-title"
                    className="inline-flex items-start gap-2.5 text-[clamp(20px,2.5vw,28px)] font-bold leading-tight tracking-tight text-stone-900 max-md:justify-center"
                  >
                    <span
                      className="mt-1.5 flex h-6 w-6 shrink-0 items-center justify-center"
                      style={{
                        color: activeAccent,
                      }}
                    >
                      <CourseIcon course={activeCourse} className="h-6 w-6" />
                    </span>
                    <span>{activeCourse.title}</span>
                  </h2>

                  <p className="mt-1.5 mb-3.5 text-sm font-medium text-stone-500 sm:text-base">
                    {activeCourse.issuer} · {isEn ? `Year ${activeCourse.year}` : `Năm ${activeCourse.year}`}
                  </p>

                  <p className="text-[14.5px] leading-relaxed text-stone-700 sm:text-[15.5px]">
                    {activeCourse.desc}
                  </p>

                  {(activeCourse.skills || []).length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2 max-md:justify-center">
                      {(activeCourse.skills || []).map((skill) => (
                        <button
                          key={skill}
                          type="button"
                          onClick={() => onNavigateSkillToSwot?.(skill)}
                          title={
                            isEn
                              ? 'Jump to matching skill in SWOT matrix'
                              : 'Xem kỹ năng liên quan trong ma trận SWOT'
                          }
                          className="ums-surface-btn cursor-pointer rounded-lg border border-[var(--border-subcard)] px-3 py-1.5 text-xs font-bold transition"
                        >
                          {skill}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="mt-6 flex items-center gap-3 max-md:justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playBookOpen();
                        setReaderOpen(true);
                      }}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-stone-900 px-7 py-3 text-sm font-bold text-white transition hover:bg-stone-800 active:scale-95 max-sm:flex-1"
                    >
                      {progress[activeCourse.id]?.done && (
                        <Check className="h-4 w-4 text-emerald-400" />
                      )}
                      <span>
                        {progress[activeCourse.id]?.done
                          ? isEn
                            ? 'Re-read Details'
                            : 'Xem lại chi tiết'
                          : isEn
                          ? 'Open Interactive Book'
                          : 'Xem chi tiết'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleFav(activeCourse.id)}
                      aria-pressed={Boolean(progress[activeCourse.id]?.fav)}
                      aria-label={isEn ? 'Bookmark favorite' : 'Đánh dấu yêu thích'}
                      className={`grid h-[44px] w-[44px] shrink-0 cursor-pointer place-items-center rounded-full border text-lg transition active:scale-95 ${
                        progress[activeCourse.id]?.fav
                          ? 'bg-amber-200 text-amber-700 border-amber-300'
                          : 'ums-surface-btn text-[var(--text-secondary)]'
                      }`}
                    >
                      <Star
                        className="h-5 w-5"
                        fill={progress[activeCourse.id]?.fav ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>
                </div>
              </>
            )}
          </aside>
        </>
      )}
    </div>
  );
};

export default EducationReadingRoom;
