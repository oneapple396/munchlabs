/** Small deterministic helpers for animation: easing, phases, seeded randomness and colour mixing. */
export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** Progress through the part of the loop between a and b. */
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
export const easeOut = (x: number) => 1 - (1 - x) ** 3;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0 → 1 → 0 across a phase. */
export const bump = (x: number) => Math.sin(clamp01(x) * Math.PI);

/** Seeded random numbers, so a scene looks the same every time it's drawn. */
export function rand(seed: number): () => number {
  let s = (seed * 2654435761 + 1013904223) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export function mixColor(a: string, b: string, k: number): string {
  const x = hex(a);
  const y = hex(b);
  return `#${x.map((v, i) => Math.round(v + (y[i]! - v) * clamp01(k)).toString(16).padStart(2, '0')).join('')}`;
}
export function blendAll(colors: { c: string; w: number }[]): string {
  const total = colors.reduce((n, x) => n + x.w, 0) || 1;
  const sum = [0, 0, 0];
  for (const { c, w } of colors) hex(c).forEach((v, i) => (sum[i]! += (v * w) / total));
  return `#${sum.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
}
