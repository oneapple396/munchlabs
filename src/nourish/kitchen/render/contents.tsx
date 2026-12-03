/**
 * What's inside a container: pools, heaps, spoonfuls and pieces that go from separate (mix 0) to combined (mix 1).
 */
import type { ReactElement } from 'react';
import { assetFor, type AssetDef } from '../assets/registry';
import { Piece, Whole, pieceFor } from '../assets/art';
import { MUFFIN_CUPS, SURFACE, type Surface } from '../assets/props';
import type { ContainerId, StateId } from '../scene/schema';
import { blendAll, bump, clamp01, ease, lerp, mixColor, rand } from './math';

export interface Inside {
  a: AssetDef;
  state: StateId;
  /** How much of it is in the container so far (0–1). */
  k: number;
}

const FLOURY = new Set(['flour', 'whole-wheat-flour', 'rolled-oats', 'breadcrumbs']);
const BIG_WHOLE = new Set(['avocado', 'tomato', 'onion', 'banana', 'apple', 'potato', 'sweet-potato', 'pear', 'mango', 'butter', 'mozzarella', 'salmon', 'cod', 'cheese', 'chicken', 'block', 'zucchini', 'carrot']);

export const isWet = (i: Inside) =>
  i.a.form === 'liquid' || i.a.form === 'paste' || i.state === 'mashed' || i.state === 'melted' || (i.a.form === 'egg' && (i.state === 'mixed' || i.state === 'cracked')) || (i.a.art === 'butter' && i.state === 'mixed');
const isDry = (i: Inside) => i.a.form === 'powder';
const strength = (i: Inside) => (i.a.art === 'shaker' ? 0.18 : i.a.id === 'cocoa-powder' ? 2.2 : /oil|vanilla|juice/.test(i.a.id) ? 0.35 : i.a.form === 'egg' ? 1.2 : i.a.form === 'powder' ? 1.4 : 1.6);
const heavy = new Set(['blueberries', 'raspberries', 'strawberries']);
const tone = (i: Inside) => (i.state === 'mashed' ? i.a.flesh ?? i.a.base : i.a.form === 'egg' ? '#FFD45E' : i.a.base);

/** Colour of everything combined. */
export function blendOf(items: Inside[]): string {
  const wetDry = items.filter((i) => (isWet(i) || isDry(i)) && i.k > 0);
  return wetDry.length ? blendAll(wetDry.map((i) => ({ c: tone(i), w: strength(i) * i.k }))) : '#E9D9B0';
}

/** Batter, dough or a patty mix that is portioned out. */
export const isDough = (items: Inside[], mixed: boolean) =>
  mixed && items.some((i) => isWet(i)) && items.some((i) => FLOURY.has(i.a.id) || i.a.art === 'mince') && !items.some((i) => i.a.art === 'chicken' || i.a.form === 'leaf');

const bulky = (i: Inside) => !isWet(i) && !isDry(i) && i.a.form !== 'sheet';

function Blob({ x, y, rx, ry, c, dark, o = 1 }: { x: number; y: number; rx: number; ry: number; c: string; dark: string; o?: number }) {
  if (rx < 2) return null;
  return (
    <g opacity={o}>
      <ellipse cx={x} cy={y + ry * 0.12} rx={rx} ry={ry} fill={dark} opacity={0.35} />
      <path d={`M${x - rx} ${y}C${x - rx} ${y - ry * 1.15} ${x - rx * 0.2} ${y - ry * 1.05} ${x + rx * 0.2} ${y - ry * 0.95}S${x + rx} ${y - ry * 0.7} ${x + rx} ${y}S${x + rx * 0.3} ${y + ry} ${x} ${y + ry}S${x - rx} ${y + ry * 0.8} ${x - rx} ${y}Z`} fill={c} />
      <ellipse cx={x - rx * 0.3} cy={y - ry * 0.4} rx={rx * 0.28} ry={ry * 0.18} fill="#fff" opacity={0.45} />
    </g>
  );
}

function Heap({ x, y, rx, ry, c, dark, o = 1 }: { x: number; y: number; rx: number; ry: number; c: string; dark: string; o?: number }) {
  if (rx < 2) return null;
  return (
    <g opacity={o}>
      <path d={`M${x - rx} ${y + ry * 0.35}C${x - rx * 0.7} ${y - ry * 0.4} ${x - rx * 0.35} ${y - ry * 1.5} ${x} ${y - ry * 1.5}S${x + rx * 0.7} ${y - ry * 0.4} ${x + rx} ${y + ry * 0.35}C${x + rx * 0.5} ${y + ry} ${x - rx * 0.5} ${y + ry} ${x - rx} ${y + ry * 0.35}Z`} fill={c} />
      <path d={`M${x} ${y - ry * 1.5}C${x + rx * 0.35} ${y - ry * 1.5} ${x + rx * 0.7} ${y - ry * 0.4} ${x + rx} ${y + ry * 0.35}C${x + rx * 0.7} ${y + ry * 0.8} ${x + rx * 0.3} ${y + ry * 0.85} ${x + rx * 0.05} ${y + ry * 0.85}C${x + rx * 0.4} ${y} ${x + rx * 0.2} ${y - ry} ${x} ${y - ry * 1.5}Z`} fill={dark} opacity={0.4} />
    </g>
  );
}

/** Two raw (or fried) eggs: clear white with a round yolk. */
function Eggs({ s, n = 2, cook = 0, k = 1 }: { s: Surface; n?: number; cook?: number; k?: number }) {
  const white = cook ? mixColor('#EAF2F5', '#FFFFFF', cook) : '#EAF2F5';
  return (
    <g opacity={k}>
      <ellipse cx={s.cx} cy={s.cy} rx={s.rx * 0.72} ry={s.ry * 0.8} fill={white} opacity={cook ? 0.97 : 0.88} />
      <ellipse cx={s.cx - s.rx * 0.2} cy={s.cy - s.ry * 0.3} rx={s.rx * 0.22} ry={s.ry * 0.14} fill="#fff" />
      {Array.from({ length: n }, (_, i) => {
        const x = s.cx + (n === 1 ? 0 : (i - (n - 1) / 2) * s.rx * 0.5);
        return (
          <g key={i}>
            <ellipse cx={x} cy={s.cy - 1} rx={20} ry={13} fill="#F2A81D" />
            <ellipse cx={x} cy={s.cy - 4} rx={20} ry={12.5} fill="#FFC83D" />
            <ellipse cx={x - 6} cy={s.cy - 8} rx={6} ry={3} fill="#FFF0B8" />
          </g>
        );
      })}
    </g>
  );
}

export interface ContentsProps {
  container: ContainerId;
  items: Inside[];
  mix: number;
  cook?: number;
  /** Adds a gentle turn so stirred food moves. */
  spin?: number;
  water?: boolean;
  surface?: Surface;
  dough?: boolean;
  /** 0–1: how many portions have been set out. */
  portions?: number;
  flat?: boolean;
  /** How many eggs to show when they're whole. */
  eggs?: number;
}

export function Contents({ container, items: raw, mix, cook = 0, spin = 0, water, surface, dough, portions = 1, flat, eggs = 2 }: ContentsProps): ReactElement | null {
  const items = raw.filter((i) => i.k > 0.01);
  if (container === 'muffin' && !surface)
    return (
      <g>
        {MUFFIN_CUPS.map(([x, y], i) => (
          <Contents key={i} container="bowl" items={items} mix={mix} cook={cook} surface={{ cx: x, cy: y - 2, rx: 42, ry: 15, rimY: y }} flat />
        ))}
      </g>
    );
  const s = surface ?? SURFACE[container];
  if (!items.length && !water) return null;
  const tall = !surface && (container === 'jar' || container === 'blender');
  if (dough) return <Portions container={container} items={items} cook={cook} k={portions} s={s} />;

  const sheet = items.find((i) => i.a.form === 'sheet');
  const wet = items.filter(isWet);
  const dry = items.filter(isDry);
  const solids = items.filter(bulky);
  const egg = wet.find((i) => i.a.form === 'egg' && i.state === 'cracked');
  const fried = items.find((i) => i.a.form === 'egg' && i.state === 'cooked');
  const pools = wet.filter((i) => i !== egg);
  const base = blendOf(items);
  const baseCooked = mixColor(base, '#B9773A', cook * 0.28);
  const n = Math.max(1, items.filter((i) => i.a.form !== 'sheet').length);
  const centre = (idx: number, spread = 0.46): [number, number] => {
    if (n === 1) return [0, 0];
    const ang = (idx / n) * Math.PI * 2 + 0.7;
    return [Math.cos(ang) * s.rx * spread, Math.sin(ang) * s.ry * spread];
  };
  const order = new Map(items.filter((i) => i.a.form !== 'sheet').map((i, k) => [i.a.id, k]));
  const anyBase = wet.length > 0 || dry.length > 0;
  const onSheet = !!sheet && !tall;

  if (tall) return <Tall container={container as 'jar' | 'blender'} items={items} mix={mix} base={base} spin={spin} />;

  const parts: ReactElement[] = [];
  if (sheet) {
    const scale = sheet.a.art === 'tortilla' ? Math.min(1.5, s.rx / 92) : sheet.a.art === 'bread' ? 1.25 : sheet.a.art === 'bun' ? 1.15 : 1.35;
    const colour: AssetDef = sheet.state === 'cooked' || cook > 0 ? { ...sheet.a, base: mixColor(sheet.a.base, sheet.a.cooked ?? sheet.a.base, sheet.state === 'cooked' ? 1 : cook), flesh: mixColor(sheet.a.flesh ?? sheet.a.base, sheet.a.cooked ?? sheet.a.base, (sheet.state === 'cooked' ? 1 : cook) * 0.6) } : sheet.a;
    parts.push(
      sheet.a.art === 'bread' ? (
        <g key="sheet" transform={`translate(${s.cx} ${s.cy - 4}) scale(${scale * 1.15} ${scale * 0.72})`}>
          <path d="M-58 20C-70 6-64-26-36-26H36C64-26 70 6 58 20V48C58 53 54 54 50 54H-50C-54 54-58 53-58 48Z" fill={colour.dark} />
          <Whole a={colour} />
        </g>
      ) : (
        <Whole key="sheet" a={colour} x={s.cx} y={s.cy - 10} s={scale} />
      ),
    );
  }
  if (water) parts.push(<ellipse key="water" cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} fill="#BEE0FA" />);

  const spreadScale = onSheet ? 0.5 : 1;
  const areaRx = s.rx * (onSheet ? 0.58 : s.rect ? 0.92 : 0.97);
  const areaRy = s.ry * (onSheet ? 0.5 : s.rect ? 0.92 : 0.95);

  // Wet pools, separate at first.
  pools.forEach((i) => {
    const [dx, dy] = centre(order.get(i.a.id) ?? 0, 0.34 * spreadScale);
    const share = pools.length + (egg ? 1 : 0) === 1 ? 0.94 : 0.6;
    const small = /oil|juice|vanilla/.test(i.a.id) && items.length > 1 ? 0.5 : i.a.art === 'shaker' ? 0.3 : 1;
    const k = Math.sqrt(i.k) * share * small;
    const c = mixColor(tone(i), '#B9773A', cook * 0.15);
    if (container === 'tray' && solids.length && (i.a.form === 'liquid' || i.a.id === 'dark-chocolate') && mix > 0.2) return;
    parts.push(<Blob key={`w-${i.a.id}`} x={s.cx + dx * (1 - mix)} y={s.cy + dy * (1 - mix)} rx={areaRx * k} ry={areaRy * k} c={c} dark={i.a.dark} o={i.a.form === 'liquid' && /oil|broth|vinegar/.test(i.a.id) ? 0.85 : 1} />);
  });
  if (egg) parts.push(<g key="eggs" opacity={1 - clamp01(mix * 1.6)}><Eggs s={s} n={Math.min(3, eggs)} k={egg.k} cook={cook} /></g>);
  if (fried) {
    if (mix > 0.5)
      parts.push(
        <g key="curds">
          {Array.from({ length: 13 }, (_, j) => {
            const r = rand(j + 41);
            const th = r() * 6.28;
            const d = Math.sqrt(r());
            return <Piece key={j} a={{ ...fried.a, flesh: '#FFD95E', dark: '#E5AE2E' }} kind="chunk" x={s.cx + Math.cos(th) * areaRx * 0.75 * d} y={s.cy + Math.sin(th) * areaRy * 0.7 * d} s={1.5} seed={j} />;
          })}
        </g>,
      );
    else parts.push(<Eggs key="fried" s={{ ...s, rx: s.rx * 0.8, ry: s.ry * 0.85, cy: s.cy - (onSheet ? 12 : 0) }} n={onSheet ? 1 : Math.min(3, eggs)} cook={1} />);
  }
  // Dry heaps.
  dry.forEach((i) => {
    const [dx, dy] = centre(order.get(i.a.id) ?? 0, 0.42 * spreadScale);
    const size = i.a.art === 'shaker' ? 0.17 : 0.42;
    parts.push(<Heap key={`d-${i.a.id}`} x={s.cx + dx * (1 - mix * 0.5)} y={s.cy + dy * (1 - mix * 0.5)} rx={s.rx * size * Math.sqrt(i.k) * spreadScale} ry={s.ry * size * 1.15 * Math.sqrt(i.k) * spreadScale} c={mixColor(i.a.base, i.a.dark, i.a.base === '#FFFFFF' ? 0.12 : 0)} dark={i.a.dark} o={1 - clamp01(mix * 1.25)} />);
  });
  // Combined.
  if (mix > 0.05 && anyBase && (wet.length > 1 || dry.length > 1 || (wet.length && dry.length) || egg)) {
    const k = ease(clamp01(mix * 1.15));
    const loose = !wet.length;
    // On a tray, oil and spices coat the food instead of forming a pool.
    const coats = !!s.rect && container === 'tray' && solids.length > 0 && !wet.some((i) => i.a.form === 'paste');
    parts.push(
      <g key="combined" opacity={coats ? k * 0.12 : k}>
        {loose ? <Heap x={s.cx} y={s.cy} rx={areaRx * 0.8} ry={areaRy * 0.85} c={baseCooked} dark={mixColor(baseCooked, '#4A3322', 0.4)} /> : <ellipse cx={s.cx} cy={s.cy} rx={areaRx} ry={areaRy} fill={baseCooked} />}
        {!loose && <path d={`M${s.cx - areaRx} ${s.cy}A${areaRx} ${areaRy} 0 0 0 ${s.cx + areaRx} ${s.cy}A${areaRx} ${areaRy * 0.8} 0 0 1 ${s.cx - areaRx} ${s.cy}Z`} fill="#14284B" opacity={0.08} />}
        <g fill="none" strokeLinecap="round" stroke="#fff" opacity={0.28 + bump(mix) * 0.4} transform={`translate(${s.cx} ${s.cy}) scale(1 ${areaRy / areaRx}) rotate(${spin})`}>
          <path d={`M${-areaRx * 0.6} 0a${areaRx * 0.6} ${areaRx * 0.6} 0 0 1 ${areaRx * 1.1} ${-areaRx * 0.2}`} strokeWidth={9} />
          <path d={`M${areaRx * 0.42} ${areaRx * 0.3}a${areaRx * 0.45} ${areaRx * 0.45} 0 0 1 ${-areaRx * 0.75} ${areaRx * 0.1}`} strokeWidth={7} />
        </g>
      </g>,
    );
  }
  // Pieces.
  const pieces: { key: string; y: number; el: ReactElement }[] = [];
  const list = solids.filter((i) => i !== fried);
  list.forEach((i, li) => {
    const whole = (i.state === 'whole' || i.state === 'halved') && BIG_WHOLE.has(i.a.art);
    const cooked = i.state === 'cooked' ? 1 : cook;
    const oi = order.get(i.a.id) ?? li;
    const [cx0, cy0] = centre(oi, 0.5 * (onSheet ? 0.6 : 1));
    if (whole || ((i.a.art === 'salmon' || i.a.art === 'cod') && !['diced', 'chopped'].includes(i.state)) || (i.a.id === 'raw-chicken-breast' && i.state === 'whole')) {
      const count = ['salmon', 'cod', 'chicken', 'pear', 'sweet-potato'].includes(i.a.art) ? 2 : 1;
      const size = flat ? 0.3 : Math.min(0.85, (s.rx / 150) * (count === 2 ? 0.72 : 0.8));
      const col = cooked && i.a.cooked ? { ...i.a, base: mixColor(i.a.base, i.a.cooked, cooked), flesh: i.a.flesh ? mixColor(i.a.flesh, i.a.cooked, cooked) : undefined } : i.a;
      for (let c = 0; c < count; c++) {
        const x = s.cx + (count === 2 ? (c - 0.5) * s.rx * 0.95 : cx0 * 0.7);
        pieces.push({ key: `${i.a.id}-${c}`, y: s.cy + 20, el: <Whole key={`${i.a.id}-${c}`} a={col} half={i.state === 'halved'} x={x} y={s.cy - 12 + (count === 2 ? 0 : cy0 * 0.5)} s={size * Math.max(0.2, i.k)} /> });
      }
      return;
    }
    if (i.a.art === 'strawberry' && i.state === 'whole' && !flat) {
      const dipped = items.some((x) => x.a.id === 'dark-chocolate');
      for (let c = 0; c < 8; c++) {
        const x = s.cx + ((c % 4) - 1.5) * s.rx * 0.46;
        const y = s.cy + (c < 4 ? -0.45 : 0.45) * s.ry;
        pieces.push({
          key: `sb-${c}`,
          y,
          el: (
            <g key={`sb-${c}`} transform={`translate(${x} ${y - 8}) scale(${Math.min(0.75, s.rx / 250)})`}>
              <path d="M-32-16C-32-32-12-36 0-32 12-36 32-32 32-16 32 10 14 34 0 40-14 34-32 10-32-16Z" fill={i.a.base} />
              {dipped && <path d="M-31-4C-18 4-8-6 4 2S24-6 31-4C28 14 12 34 0 40-12 34-28 14-31-4Z" fill="#5A3425" />}
              <path d="M0-30l-22-8 13-1-7-9 14 6 2-8 4 8 13-6-6 9 13 1-22 8Z" fill="#3F9A50" />
            </g>
          ),
        });
      }
      return;
    }
    const kind = pieceFor(i.a, i.state === 'whole' || i.state === 'cooked' || i.state === 'mixed' ? (i.state === 'cooked' && i.a.cut && i.a.piece !== 'floret' ? 'diced' : 'whole') : i.state);
    const large = ['stick', 'wedge', 'floret', 'chunk', 'disc', 'noodle', 'leaf', 'tube'].includes(kind);
    const room = Math.max(1, list.length);
    const area = (s.rx * s.ry) / (124 * 38);
    const count = Math.round(clampN((large ? 17 : 30) / Math.sqrt(room), 5, 26) * clampN(area, 0.35, 1.35) * (onSheet ? 0.6 : 1) * i.k);
    const size = (large ? 1.15 : 1.1) * clampN(Math.sqrt(area), 0.6, 1.25) * (onSheet ? 0.95 : 1);
    for (let j = 0; j < count; j++) {
      const r = rand(oi * 97 + j * 13 + 7);
      const th = r() * Math.PI * 2;
      const d = Math.sqrt(r());
      const near = room === 1 ? 0.86 : 0.4;
      const ax = cx0 + Math.cos(th) * s.rx * near * d * (onSheet ? 0.55 : 1);
      const ay = cy0 + Math.sin(th) * s.ry * near * d * (onSheet ? 0.5 : 1);
      const th2 = r() * Math.PI * 2;
      const d2 = Math.sqrt(r()) * 0.86;
      const square = s.rect && !onSheet;
      const bx = square ? (r() * 2 - 1) * areaRx * 0.95 : Math.cos(th2) * areaRx * d2;
      const by = square ? (r() * 2 - 1) * areaRy * 0.9 : Math.sin(th2) * areaRy * d2;
      const m = ease(mix);
      let x = lerp(ax, bx, m);
      let y = lerp(ay, by, m);
      if (spin && !square) {
        const q = (spin * Math.PI) / 180 * 0.35;
        const ux = x / s.rx;
        const uy = y / s.ry;
        x = (ux * Math.cos(q) - uy * Math.sin(q)) * s.rx;
        y = (ux * Math.sin(q) + uy * Math.cos(q)) * s.ry;
      }
      if (!square) {
        // Stay inside the container.
        const lim = onSheet ? 0.6 : 0.86;
        const over = Math.hypot(x / s.rx, y / s.ry) / lim;
        if (over > 1) {
          x /= over;
          y /= over;
        }
      }
      const lift = onSheet ? 12 : list.length > 1 || !anyBase ? 3 + (j % 3) * 2 : 0;
      pieces.push({ key: `${i.a.id}-${j}`, y: s.cy + y, el: <Piece key={`${i.a.id}-${j}`} a={i.a} kind={kind} x={s.cx + x} y={s.cy + y - lift} s={size} seed={j + oi * 31} cook={cooked} /> });
    }
  });
  pieces.sort((p, q) => p.y - q.y);
  return (
    <g>
      {parts}
      {pieces.map((p) => p.el)}
    </g>
  );
}

const clampN = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

/** Cookies, pancakes, clusters and patties set out one by one. */
function Portions({ container, items, cook, k, s }: { container: ContainerId; items: Inside[]; cook: number; k: number; s: Surface }) {
  const c = blendOf(items);
  const meat = items.some((i) => i.a.art === 'mince' || i.a.id === 'black-beans');
  const mince = items.find((i) => i.a.art === 'mince');
  const bean = items.find((i) => i.a.id === 'black-beans');
  const tint = mince ? mince.a.base : bean ? mixColor('#6B5560', c, 0.35) : items.some((i) => i.a.id === 'dark-chocolate') ? '#6A4030' : c;
  const colour = mixColor(tint, mince ? '#8A5A38' : '#B97A36', cook * (mince ? 0.8 : 0.55));
  const bits = items.filter((i) => !isWet(i) && !isDry(i) && i.a.form !== 'sheet' && i.a.art !== 'mince' && i.a.id !== 'black-beans');
  const pan = container === 'pan';
  const spots: [number, number, number][] = pan
    ? [[-64, -10, 1], [62, -12, 1], [0, 16, 1]]
    : container === 'plate'
      ? [[-46, 0, 0.95], [44, -4, 0.95], [0, 14, 0.95]]
      : Array.from({ length: 8 }, (_, i) => [((i % 4) - 1.5) * 96, Math.floor(i / 4) * 52 - 26, 0.86] as [number, number, number]);
  return (
    <g>
      {spots.map(([dx, dy, sc], i) => {
        const on = clamp01(k * spots.length - i);
        if (on <= 0) return null;
        const rx = (pan || container === 'plate' ? 54 : 34) * sc * (0.85 + 0.15 * cook) * (0.6 + 0.4 * on);
        const ry = (pan || container === 'plate' ? 19 : 14) * sc * (0.6 + 0.4 * on);
        const h = (meat ? 11 : pan ? 6 : 12) * (1 - cook * 0.35);
        const x = s.cx + dx;
        const y = s.cy + dy;
        const r = rand(i + 5);
        return (
          <g key={i}>
            <path d={`M${x - rx} ${y - h / 2}V${y + h / 2}A${rx} ${ry} 0 0 0 ${x + rx} ${y + h / 2}V${y - h / 2}Z`} fill={mixColor(colour, '#5A3418', 0.38)} />
            <ellipse cx={x} cy={y - h / 2} rx={rx} ry={ry} fill={colour} />
            <ellipse cx={x - rx * 0.2} cy={y - h / 2 - ry * 0.3} rx={rx * 0.5} ry={ry * 0.35} fill="#fff" opacity={0.16} />
            {pan && cook > 0.3 && !meat && [[-16, 2], [10, -5], [22, 5], [-2, 7]].map(([p, q], j) => <circle key={j} cx={x + p!} cy={y - h / 2 + q!} r={2.4} fill={mixColor(colour, '#7A4A1E', 0.5)} opacity={cook} />)}
            {bits.slice(0, 2).flatMap((b, bi) =>
              Array.from({ length: 4 }, (_, j) => <Piece key={`${bi}-${j}`} a={b.a} x={x + (r() * 2 - 1) * rx * 0.62} y={y - h / 2 + (r() * 2 - 1) * ry * 0.55} s={0.55} seed={j + i * 3} />),
            )}
          </g>
        );
      })}
    </g>
  );
}

/** See-through containers show the food from the side. */
function Tall({ container, items, mix, base, spin }: { container: 'jar' | 'blender'; items: Inside[]; mix: number; base: string; spin: number }) {
  const g = container === 'jar' ? { x: 255, w: 130, bottom: 366, top: 218, dx: 0 } : { x: 252, w: 136, bottom: 288, top: 164, dx: 10 };
  const amount = clamp01(items.reduce((n, i) => n + i.k, 0) / Math.max(1, items.length));
  const top = lerp(g.bottom - 24, g.top, amount);
  const layers = items.length;
  const solids = items.filter((i) => !isWet(i) && !isDry(i));
  const combined = items.some((i) => isWet(i) || isDry(i)) ? base : mixColor(items[0]!.a.base, '#FFFFFF', 0.1);
  const all = container === 'blender' ? blendAll(items.map((i) => ({ c: i.a.flesh ?? i.a.base, w: heavy.has(i.a.id) ? 4 : i.a.id === 'cocoa-powder' || i.a.form === 'leaf' ? 1.6 : strength(i) }))) : combined;
  const left = (y: number) => g.x + (container === 'blender' ? ((y - 110) / 182) * 18 - 14 : 0);
  const right = (y: number) => 640 - left(y);
  return (
    <g>
      {items.map((i, n) => {
        const y1 = lerp(g.bottom, top, n / layers);
        const y2 = lerp(g.bottom, top, (n + 1) / layers);
        return (
          <g key={i.a.id} opacity={1 - clamp01(mix * 1.3)}>
            <path d={`M${left(y1)} ${y1}L${left(y2)} ${y2}Q320 ${y2 - 8} ${right(y2)} ${y2}L${right(y1)} ${y1}Q320 ${y1 + 10} ${left(y1)} ${y1}Z`} fill={isWet(i) || isDry(i) ? tone(i) : mixColor(i.a.base, '#FFFFFF', 0.35)} />
            {!isWet(i) && !isDry(i) && Array.from({ length: 9 }, (_, j) => {
              const r = rand(n * 31 + j);
              return <Piece key={j} a={i.a} kind={pieceFor(i.a, i.state)} x={lerp(left(y1) + 16, right(y1) - 16, r())} y={lerp(y2 + 6, y1 - 4, r())} s={1.05} seed={j} />;
            })}
          </g>
        );
      })}
      {mix > 0.03 && (
        <g opacity={clamp01(mix * 1.25)}>
          <path d={`M${left(g.bottom)} ${g.bottom}L${left(top)} ${top}Q320 ${top - 10 + Math.sin(spin / 14) * 4} ${right(top)} ${top}L${right(g.bottom)} ${g.bottom}Q320 ${g.bottom + 12} ${left(g.bottom)} ${g.bottom}Z`} fill={all} />
          <ellipse cx={320} cy={top + 1} rx={(right(top) - left(top)) / 2} ry={12} fill={mixColor(all, '#FFFFFF', 0.3)} />
          <g stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.4}>
            <path d={`M${300 + Math.sin(spin / 20) * 18} ${top + 34}q24 14 44 0`} />
            <path d={`M${290 + Math.cos(spin / 20) * 16} ${top + 70}q22 14 40 0`} />
          </g>
          {container === 'jar' &&
            solids.flatMap((i, n) =>
              Array.from({ length: 7 }, (_, j) => {
                const r = rand(n * 53 + j + 3);
                return <Piece key={`${n}-${j}`} a={i.a} kind={pieceFor(i.a, i.state)} x={lerp(g.x + 18, g.x + g.w - 18, r())} y={lerp(top + 16, g.bottom - 12, r())} s={0.95} seed={j} />;
              }),
            )}
        </g>
      )}
    </g>
  );
}

export function insideOf(list: { ingredientId: string; state: StateId }[], k = 1): Inside[] {
  return list.map((c) => ({ a: assetFor(c.ingredientId), state: c.state, k })).filter((x): x is Inside => !!x.a);
}
