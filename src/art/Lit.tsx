import { useId, type ReactNode } from 'react';

/**
 * The one lighting rule for all artwork: light comes from the top left, so every solid shape gets a
 * darker crescent on its lower right. `children` are details clipped to the shape.
 */
export function Lit({ d, fill, shade, shift = 6, children }: { d: string; fill: string; shade: string; shift?: number; children?: ReactNode }) {
  const id = `l${useId().replace(/:/g, '')}`;
  return (
    <g>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={shade} />
      <g clipPath={`url(#${id})`}>
        <path d={d} fill={fill} transform={`translate(${-shift} ${-shift})`} />
        {children}
      </g>
    </g>
  );
}

export const Shine = ({ x, y, rx = 7, ry = 4, r = -32, o = 0.5 }: { x: number; y: number; rx?: number; ry?: number; r?: number; o?: number }) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" opacity={o} transform={`rotate(${r} ${x} ${y})`} />
);

export const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
export const oval = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
export const rrect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;

/** Small deterministic pseudo-random numbers, so artwork never changes between renders. */
export const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
