import { useEffect, useRef, useState, type ReactNode, type KeyboardEvent } from 'react';
import { foodDrawing } from '../../art/foodArt';

/**
 * The toolkit for the explainers' live diagrams. Each lesson has its own scene (see ./scenes), drawn for that lesson
 * only: it loops its animation all the time, follows the section being read (`step`), and has parts to tap.
 * Scenes are plain SVG redrawn from one clock, so every movement is smooth and stays in step with the others.
 */
export const W = 480;
export const H = 300;
export const INK = '#1F2A55';

export type Tip = { name: string; text: string };
export type SceneProps = {
  /** The section being read, from 0. */
  step: number;
  /** Seconds since the diagram appeared: drives every loop. */
  t: number;
  /** Shows a part's tip (and reads it aloud). */
  pick: (id: string) => void;
  picked: string | null;
};
export type LiveScene = { Scene: (p: SceneProps) => ReactNode; tips: Record<string, Tip> };

/* ---------- motion ---------- */
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
/** 0→1→0 over a loop of `period` seconds, smooth. */
export const wave = (t: number, period = 2, phase = 0) => 0.5 - 0.5 * Math.cos(((t / period + phase) % 1) * Math.PI * 2);
/** Where a loop of `period` seconds is now, 0 to 1. */
export const loop = (t: number, period: number, phase = 0) => (((t / period + phase) % 1) + 1) % 1;

/** Eases from the old value to a new one over `dur` seconds whenever `value` changes. */
export function useTween(value: number, t: number, dur = 0.7) {
  const r = useRef({ from: value, to: value, at: -99 });
  if (r.current.to !== value) {
    const k = ease(clamp((t - r.current.at) / dur));
    r.current = { from: lerp(r.current.from, r.current.to, k), to: value, at: t };
  }
  return lerp(r.current.from, r.current.to, ease(clamp((t - r.current.at) / dur)));
}
/** 1 while `on`, 0 otherwise, faded smoothly: for parts that appear in one section. */
export const useOn = (on: boolean, t: number, dur = 0.6) => useTween(on ? 1 : 0, t, dur);

/** A point along a polyline at fraction k (0 to 1). */
export function along(pts: readonly (readonly [number, number])[], k: number): [number, number] {
  const seg: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]);
    seg.push(d);
    total += d;
  }
  let want = clamp(k) * total;
  for (let i = 0; i < seg.length; i++) {
    if (want <= seg[i]! || i === seg.length - 1) {
      const f = seg[i] ? want / seg[i]! : 0;
      return [lerp(pts[i]![0], pts[i + 1]![0], f), lerp(pts[i]![1], pts[i + 1]![1], f)];
    }
    want -= seg[i]!;
  }
  return [pts[0]![0], pts[0]![1]];
}
/** A smooth curve through the points (Catmull-Rom), as a dense list of points: draw it with pathD, move along it with along. */
export function spline(pts: readonly (readonly [number, number])[], n = 10): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[Math.min(pts.length - 1, i + 2)]!;
    for (let j = 0; j < n; j++) {
      const u = j / n;
      const u2 = u * u;
      const u3 = u2 * u;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push([pts[pts.length - 1]![0], pts[pts.length - 1]![1]]);
  return out;
}
/** A tube drawn along a path: a darker rim, the body, and a soft shine. */
export function Tube({ d, width, fill, rim, shine = true, opacity = 1, glow = 0 }: { d: string; width: number; fill: string; rim: string; shine?: boolean; opacity?: number; glow?: number }) {
  return (
    <g opacity={opacity} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {glow > 0.01 && <path d={d} stroke="#FFE066" strokeWidth={width + 14} opacity={glow} />}
      <path d={d} stroke={rim} strokeWidth={width + 5} />
      <path d={d} stroke={fill} strokeWidth={width} />
      {shine && <path d={d} stroke="#fff" strokeOpacity={0.35} strokeWidth={width * 0.22} transform={`translate(${-width * 0.18} ${-width * 0.18})`} />}
    </g>
  );
}
export const pathD =(pts: readonly (readonly [number, number])[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');

/** The clock: runs while the diagram is on screen and the tab is visible; still when motion is turned off. */
export function useClock() {
  const [t, setT] = useState(0);
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || typeof requestAnimationFrame === 'undefined') {
      setT(1.2);
      return;
    }
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let seen = true;
    const io = typeof IntersectionObserver !== 'undefined' && host.current ? new IntersectionObserver(([e]) => (seen = !!e?.isIntersecting)) : null;
    if (io && host.current) io.observe(host.current);
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      if (seen && !document.hidden) {
        acc += dt;
        setT(acc);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, []);
  return { t, host };
}

/** A layer of a scene that fades in for one section; not drawn at all while hidden. */
export const Layer = ({ k, children }: { k: number; children: ReactNode }) => (k > 0.01 ? <g opacity={Math.min(1, k)}>{children}</g> : null);

/* ---------- parts ---------- */
/** A part of the diagram to tap. Its tip appears below the diagram and is read aloud. */
export function Spot({ id, pick, picked, children, label, at }: { id: string; pick: (id: string) => void; picked: string | null; children: ReactNode; label: string; at?: [number, number, number] }) {
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick(id);
    }
  };
  return (
    <g role="button" tabIndex={0} aria-label={label} aria-pressed={picked === id} className={`live-spot ${picked === id ? 'is-picked' : ''}`} onClick={() => pick(id)} onKeyDown={key}>
      {children}
      {/* A soft glowing ring says "tap me"; it turns solid once tapped. */}
      {at && <circle className="spot-ring" cx={at[0]} cy={at[1]} r={at[2]} />}
    </g>
  );
}

/** One of the site's food pictures, placed in a diagram: centred on x, y, `s` wide. */
export function Food({ id, x, y, s = 40, rot = 0, opacity = 1 }: { id: string; x: number; y: number; s?: number; rot?: number; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s / 100}) translate(-50 -50)`} opacity={opacity}>
      {foodDrawing(id)}
    </g>
  );
}

/** A small rounded label inside a diagram. */
export function Tag({ x, y, children, fill = '#fff', color = INK, size = 13, opacity = 1, anchor = 'middle' }: { x: number; y: number; children: ReactNode; fill?: string; color?: string; size?: number; opacity?: number; anchor?: 'start' | 'middle' | 'end' }) {
  const text = String(children);
  const w = text.length * size * 0.56 + 16;
  const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  return (
    <g opacity={opacity} pointerEvents="none">
      <rect x={left} y={y - size * 0.9} width={w} height={size * 1.75} rx={size * 0.875} fill={fill} stroke={INK} strokeOpacity={0.12} strokeWidth={1.5} />
      <text x={left + w / 2} y={y + size * 0.36} textAnchor="middle" fontSize={size} fontWeight={800} fill={color} fontFamily="var(--body)">
        {text}
      </text>
    </g>
  );
}

/**
 * The name of a body part (or anything a child may not know), written on the diagram: a white pill with dark words,
 * and, with `to`, a thin pointer line ending in a dot on the part. `hot` lights it up while that part is being read
 * about. `anchor` says which side of the pill sits at x (start: the pill runs right from x; end: it ends at x).
 */
export function Name({ x, y, to, children, hot = false, anchor = 'middle', size = 12, opacity = 1 }: { x: number; y: number; to?: [number, number]; children: string; hot?: boolean; anchor?: 'start' | 'middle' | 'end'; size?: number; opacity?: number }) {
  // A "\n" splits a long name over two lines.
  const lines = children.split('\n');
  const w = Math.max(...lines.map((l) => l.length)) * size * 0.58 + 16;
  const h = size * (0.6 + 1.2 * lines.length);
  const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  // The pointer leaves from the pill's nearest edge.
  const from: [number, number] | null = to ? [clamp(to[0], left, left + w), clamp(to[1], y - h / 2, y + h / 2)] : null;
  return (
    <g opacity={opacity} pointerEvents="none" className="live-name">
      {to && from && (
        <>
          <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={INK} strokeWidth={1.6} strokeOpacity={0.55} strokeDasharray="3 2.5" />
          <circle cx={to[0]} cy={to[1]} r={2.8} fill="#fff" stroke={INK} strokeWidth={1.4} />
        </>
      )}
      <rect x={left} y={y - h / 2} width={w} height={h} rx={Math.min(h / 2, size * 0.9)} fill={hot ? '#FFE066' : '#fff'} stroke={INK} strokeWidth={hot ? 2 : 1.4} strokeOpacity={hot ? 0.9 : 0.5} />
      {lines.map((l, i) => (
        <text key={i} x={left + w / 2} y={y + size * 0.36 + (i - (lines.length - 1) / 2) * size * 1.2} textAnchor="middle" fontSize={size} fontWeight={800} fill={INK} fontFamily="var(--display, var(--body))">
          {l}
        </text>
      ))}
    </g>
  );
}

/** A soft sparkle, for moments of "ta-da". */
export function Sparkle({ x, y, r = 6, t, phase = 0, fill = '#FFC83D' }: { x: number; y: number; r?: number; t: number; phase?: number; fill?: string }) {
  const k = wave(t, 1.6, phase);
  const s = r * (0.4 + 0.8 * k);
  return <path d={`M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z`} fill={fill} opacity={0.35 + 0.65 * k} />;
}
