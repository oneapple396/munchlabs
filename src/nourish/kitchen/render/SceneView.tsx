/**
 * Draws one cooking scene at one moment. Pure: the same scene and t (0–1) always give the same picture, so
 * animations can pause, jump to a still frame, be tested, and never depend on timers.
 */
import type { ReactElement, ReactNode } from 'react';
import { assetFor, type AssetDef } from '../assets/registry';
import { Piece, Whole, pieceFor } from '../assets/art';
import { Backdrop, ContainerBack, ContainerFront, Hob, PrepBowl, Shadow, Steam, SURFACE, Tool } from '../assets/props';
import type { ContainerId, Scene, SceneItem } from '../scene/schema';
import { Contents, insideOf, isDough, isWet, blendOf, type Inside } from './contents';
import { bump, clamp01, ease, easeOut, lerp, mixColor, rand, seg } from './math';

export const STAGE = { w: 640, h: 440 };

interface P {
  scene: Scene;
  t: number;
}

/** Fades the moving parts so a loop restarts smoothly. */
const loopFade = (t: number) => Math.min(seg(t, 0, 0.035), 1 - seg(t, 0.975, 1));

const arts = (items: SceneItem[]) => items.map((i) => ({ i, a: assetFor(i.ingredientId) })).filter((x): x is { i: SceneItem; a: AssetDef } => !!x.a);

function Vessel({ id, hot = 0, children }: { id: ContainerId; hot?: number; children?: ReactNode }) {
  const stove = hot > 0 && (id === 'pan' || id === 'pot');
  return (
    <g>
      {stove && <Hob cx={id === 'pan' ? 296 : 320} cy={id === 'pan' ? 338 : 362} on={hot} />}
      {!stove && id === 'pan' && <Shadow cx={296} cy={360} rx={150} />}
      {!stove && id === 'pot' && <Shadow cy={372} rx={130} />}
      <ContainerBack id={id} />
      {children}
      <ContainerFront id={id} />
    </g>
  );
}

const existing = (s: Scene): Inside[] => insideOf(s.contents);
const doughOf = (s: Scene, items: Inside[]) => ['tray', 'pan', 'plate'].includes(s.container) && isDough(items, s.mixed);

// ---------- Knife work ----------

function Knife({ scene, t }: P) {
  const [x0] = arts(scene.items);
  if (!x0) return null;
  const { a, i } = x0;
  const halves = i.to === 'halved';
  const long = !!a.long || a.art === 'sweet-potato' || a.art === 'zucchini';
  const scale = long ? 1.35 : ['cherry-tomato', 'strawberry', 'leafy', 'herb', 'bits', 'mushroom', 'garlic'].includes(a.art) ? 1.35 : 1.5;
  const half = (long ? 106 : a.art === 'chicken' || a.art === 'block' ? 80 : 66) * scale;
  const cx = 300;
  const cy = 282;
  const left = cx - half;
  const right = cx + half;
  const cuts = halves ? 1 : scene.action === 'dice' ? 7 : scene.action === 'chop' ? 8 : 6;
  const work = seg(t, 0.07, 0.78);
  const c = work * cuts;
  const k = Math.min(cuts - 1, Math.floor(c));
  const f = clamp01(c - k);
  const done = t >= 0.78;
  // Each stroke: move across, come straight down to the board, lift.
  const down = f < 0.35 ? 0 : f < 0.6 ? ease(seg(f, 0.35, 0.6)) : 1 - ease(seg(f, 0.68, 1));
  const at = (n: number) => (halves ? cx : lerp(right, left, (n + 1) / (cuts + 0.35)));
  const kx = lerp(k === 0 ? at(0) + 40 : at(k - 1), at(k), ease(seg(f, 0, 0.35)));
  const cutCount = done ? cuts : k + (f > 0.58 ? 1 : 0);
  const edge = cutCount === 0 ? right + 60 : at(cutCount - 1);
  const leave = ease(seg(t, 0.78, 0.86));
  const enter = easeOut(seg(t, 0, 0.07));
  const kind = pieceFor(a, i.to, scene.cut);
  const remaining = !halves && !done;
  const fine = scene.action === 'chop' ? lerp(1.5, 1.05, work) : scene.action === 'dice' ? 1.7 : kind === 'disc' ? (long ? 2.05 : 1.9) : kind === 'stick' ? 1.35 : 1.5;
  const perCut = scene.action === 'dice' ? 5 : scene.action === 'chop' ? 6 : kind === 'disc' ? (long ? 2 : 1) : kind === 'stick' ? 3 : 3;
  const pieces: ReactElement[] = [];
  if (!halves) {
    for (let n = 0; n < cutCount; n++) {
      const x1 = at(n);
      const x2 = n === 0 ? right : at(n - 1);
      const age = done ? 1 : clamp01(c - n - 0.58);
      for (let j = 0; j < perCut + (n === cuts - 1 && done ? 2 : 0); j++) {
        const r = rand(n * 17 + j * 5 + 3);
        const home = (x1 + x2) / 2 + (r() - 0.5) * (x2 - x1);
        const settle = easeOut(Math.min(1, age * 1.6));
        const shift = 14 + (cuts - n) * 0.6;
        const px = home + shift * settle + (r() - 0.5) * 12 * settle;
        const py = cy + 16 + (kind === 'disc' ? (j - (perCut - 1) / 2) * 24 : (r() - 0.5) * 58) + settle * 8;
        const hop = Math.sin(Math.min(1, age * 2) * Math.PI) * 12;
        pieces.push(<Piece key={`${n}-${j}`} a={a} kind={kind} x={px} y={py - hop} s={fine} seed={n * 9 + j} />);
      }
    }
  }
  const order = pieces;
  const apart = halves ? ease(seg(t, 0.5, 0.72)) : 0;
  const split = halves && t > 0.44;
  return (
    <Vessel id="board">
      <g opacity={loopFade(t)}>
        <ellipse cx={cx} cy={cy + 52} rx={half * 0.9} ry={12} fill="#7A4E22" opacity={0.18 * (remaining ? 1 : 0.4)} />
        {split ? (
          <>
            <Whole a={a} half x={cx - apart * 92} y={cy + apart * 10} s={scale * 0.92} rot={-apart * 6} />
            <Whole a={a} half x={cx + apart * 96} y={cy + apart * 4} s={scale * 0.92} rot={apart * 8} />
          </>
        ) : halves ? (
          <Whole a={a} x={cx} y={cy} s={scale} />
        ) : (
          remaining && (
            <svg x={left - 60} y={120} width={Math.max(1, edge - (left - 60))} height={300} viewBox={`${left - 60} 120 ${Math.max(1, edge - (left - 60))} 300`}>
              <Whole a={a} x={cx} y={cy} s={scale} />
              {cutCount > 0 && a.flesh && !a.long && !['chocolate', 'chicken', 'butter', 'pear'].includes(a.art) && <path d={`M${edge - 3} ${cy - 26 * scale}Q${edge - 9} ${cy + 8} ${edge - 3} ${cy + 38 * scale}`} stroke={a.flesh} strokeWidth={6} fill="none" opacity={0.7} strokeLinecap="round" />}
            </svg>
          )
        )}
        {order}
        <g opacity={enter * (1 - leave)}>
          <ellipse cx={kx + 2} cy={cy + 46} rx={24} ry={6} fill="#14305E" opacity={0.1 + down * 0.1} />
          <Tool id="knife" x={kx} y={cy + 4 - (1 - down) * 62 - leave * 60} />
        </g>
      </g>
    </Vessel>
  );
}

function Grate({ scene, t }: P) {
  const [x0] = arts(scene.items);
  if (!x0) return null;
  const { a } = x0;
  const work = seg(t, 0.08, 0.82);
  const stroke = (work * 7) % 1;
  const y = 214 + (stroke < 0.5 ? ease(stroke * 2) : 1 - ease((stroke - 0.5) * 2)) * 72;
  const size = lerp(0.78, 0.42, work) * (a.long ? 0.72 : 1);
  const shreds = Math.floor(work * 34);
  const done = seg(t, 0.82, 0.92);
  return (
    <Vessel id="board">
      <g opacity={loopFade(t)}>
        {Array.from({ length: shreds }, (_, j) => {
          const r = rand(j + 9);
          const th = r() * 6.28;
          const d = Math.sqrt(r()) * lerp(0.4, 1, work);
          return <Piece key={j} a={a} kind="strand" x={320 + Math.cos(th) * 96 * d} y={344 + Math.sin(th) * 18 * d - (1 - d) * 12} s={1.25} seed={j} />;
        })}
        <Tool id="grater" x={320} y={338} />
        {Array.from({ length: Math.ceil(shreds / 2) }, (_, j) => {
          const r = rand(j + 77);
          return <Piece key={`f${j}`} a={a} kind="strand" x={320 + (r() * 2 - 1) * 70} y={352 + r() * 10} s={1.2} seed={j} />;
        })}
        <g opacity={1 - done}>
          <Whole a={a} half={a.art === 'onion'} x={322} y={y} s={size} rot={a.long ? 72 : 0} />
        </g>
      </g>
    </Vessel>
  );
}

// ---------- Eggs ----------

function Crack({ scene, t }: P) {
  const c = scene.container;
  const s = SURFACE[c];
  const a = assetFor('egg')!;
  const rimX = s.cx + (c === 'pan' ? 158 : 146);
  const rimY = s.rimY - 2;
  // Two taps on the rim, then over the middle, then open.
  const come = ease(seg(t, 0.02, 0.12));
  const tap = t < 0.36 ? bump(seg(t, 0.14, 0.22)) + bump(seg(t, 0.25, 0.33)) : 0;
  const over = ease(seg(t, 0.37, 0.5));
  const open = ease(seg(t, 0.52, 0.64));
  const fall = seg(t, 0.56, 0.74);
  const landed = ease(seg(t, 0.72, 0.82));
  const gone = ease(seg(t, 0.78, 0.92));
  const cracked = t > 0.3;
  const ex = lerp(lerp(rimX + 70, rimX + 12, come), s.cx, over);
  const ey = lerp(lerp(rimY - 110, rimY - 50, come) + tap * 26, s.cy - 138, over);
  const prior = existing(scene).filter((x) => x.a.id !== 'egg');
  const count = Math.min(3, scene.eggs ?? 1);
  // Eggs cracked before this one are already there.
  const eggs: Inside = { a, state: 'cracked', k: count > 1 ? Math.max(landed, 0.999) : landed };
  const shownEggs = count > 1 ? (landed > 0.5 ? count : count - 1) : 1;
  return (
    <Vessel id={c} hot={c === 'pan' ? 0.8 : 0}>
      <g opacity={loopFade(t)}>
        <Contents container={c} items={[...prior, eggs]} mix={scene.mixed && prior.length ? 0.02 : 0} eggs={shownEggs} />
        {fall > 0 && fall < 1 && (
          <g transform={`translate(${s.cx} ${lerp(ey + 18, s.cy, fall * fall)})`}>
            <path d={`M-18 -34C-30 0-30 16 0 ${20 + bump(fall) * 14}C30 16 30 0 18 -34Z`} fill="#EAF2F5" opacity={0.85} />
            <circle r={17} fill="#FFC83D" />
            <ellipse cx={-5} cy={-6} rx={5} ry={3} fill="#FFF0B8" />
          </g>
        )}
        {open <= 0 ? (
          <g transform={`translate(${ex} ${ey}) rotate(${lerp(74, 90, over)})`}>
            <Whole a={a} s={0.86} />
            {cracked && <path d="M6-34l-7 13 11 10-12 12 9 14-6 12" stroke="#8E6F50" strokeWidth={3} fill="none" strokeLinejoin="round" strokeLinecap="round" />}
          </g>
        ) : (
          [-1, 1].map((d) => (
            <g key={d} transform={`translate(${lerp(ex + d * (14 + open * 40), s.cx + d * 196, gone)} ${lerp(ey - open * 6, 352, gone)}) rotate(${d * (18 + open * 34 + gone * 60)})`} opacity={1 - seg(t, 0.93, 0.98)}>
              <path d={d < 0 ? 'M-34-6C-36-34-8-46 20-40L12-26 22-12 10 2 20 16 8 30C-16 32-32 18-34-6Z' : 'M34-6C36-34 8-46-20-40L-8-26-20-12-8 2-20 16-10 30C16 32 32 18 34-6Z'} fill={a.base} />
              <path d={d < 0 ? 'M20-40L12-26 22-12 10 2 20 16 8 30C2 10 4-20 20-40Z' : 'M-20-40L-8-26-20-12-8 2-20 16-10 30C-2 10-4-20-20-40Z'} fill="#FFFDF8" />
            </g>
          ))
        )}
      </g>
    </Vessel>
  );
}

// ---------- Pouring, adding, sprinkling ----------

const SPOUT: Record<string, [number, number]> = { bottle: [0, -74], carton: [-22, -62], jar: [-38, -46], can: [-38, -36], tub: [-52, -24], bag: [-38, -50] };
function turn([x, y]: [number, number], deg: number, s: number): [number, number] {
  const q = (deg * Math.PI) / 180;
  return [(x * Math.cos(q) - y * Math.sin(q)) * s, (x * Math.sin(q) + y * Math.cos(q)) * s];
}

/** Splits a loop between several ingredients, one after another. */
function turns(t: number, n: number): { at: number; u: number } {
  const x = Math.min(n - 0.0001, (t / 0.94) * n);
  return t >= 0.94 ? { at: n, u: 1 } : { at: Math.floor(x), u: x - Math.floor(x) };
}

function Pour({ scene, t }: P) {
  const c = scene.container;
  const s = SURFACE[c];
  const list = arts(scene.items).slice(0, 4);
  const { at, u } = turns(t, list.length);
  const flow = seg(u, 0.26, 0.74);
  const items: Inside[] = [...existing(scene), ...list.map(({ i, a }, n) => ({ a, state: i.to, k: n < at ? 1 : n === at ? ease(flow) : 0 }))];
  const now = list[at];
  let hand: ReactElement | null = null;
  if (now) {
    const { a, i } = now;
    const tilt = ease(seg(u, 0.1, 0.28)) * (1 - ease(seg(u, 0.74, 0.9)));
    const show = Math.min(seg(u, 0, 0.1), 1 - seg(u, 0.9, 1));
    const on = u > 0.27 && u < 0.75;
    const landY = c === 'jar' || c === 'blender' ? s.cy + 40 : s.cy - 4;
    const tone = a.form === 'egg' ? '#FFD45E' : a.base === '#FFFFFF' ? '#FFFFFF' : a.base;
    const line = mixColor(tone, a.dark, a.base === '#FFFFFF' ? 0.28 : 0.1);
    if (a.art === 'lemon' || a.art === 'lime') {
      const squeeze = 1 - 0.16 * tilt;
      const x = s.cx + 8;
      const y = landY - 138;
      hand = (
        <g opacity={show}>
          {on && [0, 1, 2, 3].map((d) => {
            const q = (u * 7 + d / 4) % 1;
            return <path key={d} d="M0-8C5-1 6 2 6 5a6 6 0 0 1-12 0C-6 2-5-1 0-8Z" fill={a.light} stroke={a.dark} strokeWidth={1} transform={`translate(${x + (d - 1.5) * 7} ${lerp(y + 34, landY, q * q)}) scale(${1.2 - q * 0.2})`} />;
          })}
          <g transform={`translate(${x} ${y}) scale(${squeeze} ${2 - squeeze})`}>
            <path d="M-44-6C-40-44 40-44 44-6C30 12-30 12-44-6Z" fill={a.base} />
            <path d="M-44-6C-30-16 30-16 44-6C30 12-30 12-44-6Z" fill="#FFFDF0" />
            <path d="M-36-5C-24-12 24-12 36-5C24 7-24 7-36-5Z" fill={mixColor(a.base, a.light, 0.45)} />
            <path d="M-22-28C-10-34 4-35 14-32" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.5} fill="none" />
          </g>
        </g>
      );
    } else {
      const egg = a.form === 'egg' || i.from === 'melted' || i.from === 'mixed';
      const deg = -(egg ? 48 : 98) * tilt;
      const size = 1.02;
      const sp = egg ? ([0, 0] as [number, number]) : SPOUT[a.art] ?? [0, -60];
      const full = turn(sp, -(egg ? 48 : 98), size);
      const ox = s.cx + 18 - full[0];
      const oy = landY - (c === 'jar' || c === 'blender' ? 150 : 128) - full[1];
      const tip = turn(sp, deg, size);
      const sx = ox + tip[0];
      const sy = oy + tip[1];
      const w = /oil|syrup|honey|vanilla|soy-sauce|vinegar/.test(a.id) ? 7 : 13;
      const grow = easeOut(seg(u, 0.26, 0.34));
      const end = ease(seg(u, 0.68, 0.75));
      hand = (
        <g opacity={show}>
          {on && (
            <g>
              <path d={`M${sx} ${lerp(sy, landY, end)}C${sx - 10} ${lerp(sy, landY, end) + 12} ${s.cx + 4} ${sy + 40} ${s.cx + 2} ${lerp(sy, landY, grow)}`} stroke={line} strokeWidth={w + 2.5} fill="none" strokeLinecap="round" />
              <path d={`M${sx} ${lerp(sy, landY, end)}C${sx - 10} ${lerp(sy, landY, end) + 12} ${s.cx + 4} ${sy + 40} ${s.cx + 2} ${lerp(sy, landY, grow)}`} stroke={tone} strokeWidth={w} fill="none" strokeLinecap="round" />
              {grow > 0.9 && <ellipse cx={s.cx + 2} cy={landY} rx={w + 10 + Math.sin(u * 60) * 3} ry={5} fill="none" stroke={line} strokeWidth={2.5} opacity={0.8} />}
            </g>
          )}
          {egg ? (
            <PrepBowl x={ox} y={oy} tilt={48 * tilt}>
              <ellipse cx={lerp(52, 34, tilt)} cy={1} rx={lerp(42, 26, flow)} ry={9} fill={tone} />
            </PrepBowl>
          ) : (
            <g transform={`translate(${ox} ${oy}) rotate(${deg}) scale(${size})`}>
              <Whole a={a} />
            </g>
          )}
        </g>
      );
    }
  }
  const tall = c === 'jar' || c === 'blender';
  return (
    <Vessel id={c} hot={c === 'pan' || c === 'pot' ? 0.7 : 0}>
      <g opacity={loopFade(t)}>
        <Contents container={c} items={items} mix={scene.mixed && !tall ? 0.85 : 0} dough={doughOf(scene, existing(scene))} />
        {hand}
      </g>
    </Vessel>
  );
}

/** Things tipped in from a prep bowl, one after another. */
function Add({ scene, t }: P) {
  const c = scene.container;
  const s = SURFACE[c];
  const list = arts(scene.items).slice(0, 5);
  const { at, u } = turns(t, list.length);
  const pouring = seg(u, 0.3, 0.8);
  const items: Inside[] = [...existing(scene), ...list.map(({ i, a }, n) => ({ a, state: i.to, k: n < at ? 1 : n === at ? ease(seg(pouring, 0.25, 1)) : 0 }))];
  const now = list[at];
  let hand: ReactElement | null = null;
  if (now) {
    const { a, i } = now;
    const tilt = ease(seg(u, 0.1, 0.32)) * (1 - ease(seg(u, 0.82, 0.95)));
    const show = Math.min(seg(u, 0, 0.1), 1 - seg(u, 0.92, 1));
    const landY = c === 'jar' || c === 'blender' ? s.cy + 30 : s.cy - 6;
    const ox = s.cx + 44;
    const oy = landY - 124;
    const soft = a.form === 'paste' || i.from === 'mashed';
    const big = a.form === 'protein' && i.from === 'whole' && a.art !== 'mince';
    const kind = pieceFor(a, i.from === 'mixed' || i.from === 'cooked' ? (a.cut && a.piece !== 'floret' ? 'diced' : 'whole') : i.from);
    const sheet = a.form === 'sheet';
    const q0 = ease(seg(u, 0.25, 0.75));
    hand = sheet || big || (a.form === 'egg' && i.from === 'cooked') ? (
      <g opacity={1 - seg(u, 0.8, 0.95)}>
        {a.form === 'egg' ? (
          <g transform={`translate(${lerp(ox + 60, s.cx, q0)} ${lerp(oy - 10, s.cy - 14, q0)})`}>
            <ellipse rx={58} ry={22} fill="#FFFFFF" />
            <ellipse cy={-4} rx={18} ry={11} fill="#FFC83D" />
          </g>
        ) : (
          <Whole a={a} half={i.from === 'halved'} x={lerp(ox + 60, s.cx, q0)} y={lerp(oy - 20, s.cy - 14, q0)} s={sheet ? 1.1 : 0.9} />
        )}
      </g>
    ) : (
      <g opacity={show}>
        {pouring > 0 && pouring < 1 &&
          (soft ? (
            [0, 1, 2].map((d) => {
              const q = clamp01(pouring * 2.2 - d * 0.55);
              if (q <= 0 || q >= 1) return null;
              return <Piece key={d} a={{ ...a, flesh: i.from === 'mashed' ? a.flesh ?? a.base : a.base }} kind="chunk" x={lerp(ox, s.cx + (d - 1) * 14, q)} y={lerp(oy + 12, landY, q * q)} s={1.9} seed={d} />;
            })
          ) : (
            Array.from({ length: 16 }, (_, d) => {
              const q = (pouring * 2.4 + d / 16) % 1;
              const r = rand(d + 3);
              const spread = s.rx * 0.42;
              return <Piece key={d} a={a} kind={kind} x={lerp(ox + 6, s.cx + (r() * 2 - 1) * spread, q)} y={lerp(oy + 10, landY + (r() - 0.5) * s.ry * 0.5, q * q) - Math.sin(q * 3.14) * 8} s={1.1} seed={d} />;
            })
          ))}
        <PrepBowl x={ox} y={oy} tilt={50 * tilt}>
          <g opacity={1 - ease(seg(pouring, 0.5, 1))}>
            {soft ? (
              <ellipse cx={50} cy={-2} rx={38} ry={11} fill={i.from === 'mashed' ? a.flesh ?? a.base : a.base} />
            ) : (
              Array.from({ length: 10 }, (_, d) => {
                const r = rand(d + 51);
                return <Piece key={d} a={a} kind={kind} x={50 + (r() * 2 - 1) * 34} y={-3 + (r() * 2 - 1) * 8} s={1} seed={d} />;
              })
            )}
          </g>
        </PrepBowl>
      </g>
    );
  }
  return (
    <Vessel id={c} hot={c === 'pan' || c === 'pot' ? 0.7 : 0}>
      <g opacity={loopFade(t)}>
        <Contents container={c} items={items} mix={scene.mixed && c !== 'jar' && c !== 'blender' ? 0.8 : 0} water={false} />
        {(c === 'pan' || c === 'pot') && scene.contents.length > 0 && <Steam cx={s.cx} y={s.cy - 24} t={t} o={0.5} />}
        {hand}
      </g>
    </Vessel>
  );
}

function Sprinkle({ scene, t }: P) {
  const c = scene.container;
  const s = SURFACE[c];
  const list = arts(scene.items).slice(0, 5);
  const { at, u } = turns(t, list.length);
  const go = seg(u, 0.22, 0.8);
  const items: Inside[] = [...existing(scene), ...list.map(({ i, a }, n) => ({ a, state: i.to, k: n < at ? 1 : n === at ? go : 0 }))];
  const now = list[at];
  let hand: ReactElement | null = null;
  if (now) {
    const { a, i } = now;
    const shaker = a.art === 'shaker';
    const tilt = ease(seg(u, 0.08, 0.24)) * (1 - ease(seg(u, 0.8, 0.94)));
    const show = Math.min(seg(u, 0, 0.08), 1 - seg(u, 0.92, 1));
    const shake = go > 0 && go < 1 ? Math.sin(u * 58) * 5 : 0;
    const sway = Math.sin(go * Math.PI * 2) * s.rx * 0.36;
    const landY = s.cy - 6;
    const kind = pieceFor(a, i.from);
    const fine = a.form === 'powder' && a.piece === 'grain';
    const grain = mixColor(a.base, a.base === '#FFFFFF' ? '#7F9CC4' : a.dark, a.base === '#FFFFFF' ? 0.7 : 0.05);
    const hx = s.cx + 30 + sway * 0.6;
    const hy = landY - 148;
    const fromX = shaker ? hx - 34 : hx + 8;
    const fromY = shaker ? hy + 34 : hy + 18;
    hand = (
      <g opacity={show}>
        {go > 0 && go < 1 &&
          Array.from({ length: fine ? 34 : 15 }, (_, d) => {
            const q = (go * 3 + d / (fine ? 34 : 15)) % 1;
            const r = rand(d + 13);
            const x = lerp(fromX, s.cx + sway * 0.6 + (r() * 2 - 1) * s.rx * 0.42, q);
            const y = lerp(fromY, landY + (r() - 0.5) * s.ry * 0.7, q * q);
            return fine ? <circle key={d} cx={x} cy={y} r={1.6 + r() * 1.5} fill={grain} /> : <Piece key={d} a={a} kind={kind} x={x} y={y} s={0.95} seed={d} />;
          })}
        {shaker ? (
          <g transform={`translate(${hx + shake * 0.5} ${hy + shake}) rotate(${-132 * tilt}) scale(1.05)`}>
            <Whole a={a} />
          </g>
        ) : (
          <PrepBowl x={hx + 6} y={hy + 12 + shake * 0.4} tilt={44 * tilt}>
            <g opacity={1 - ease(seg(go, 0.5, 1))}>
              {fine ? <path d="M16 2C26-16 40-20 52-20S78-16 88 2C70 10 34 10 16 2Z" fill={mixColor(a.base, a.dark, a.base === '#FFFFFF' ? 0.1 : 0)} /> : Array.from({ length: 9 }, (_, d) => {
                const r = rand(d + 91);
                return <Piece key={d} a={a} kind={kind} x={50 + (r() * 2 - 1) * 34} y={-3 + (r() * 2 - 1) * 7} s={1} seed={d} />;
              })}
            </g>
          </PrepBowl>
        )}
      </g>
    );
  }
  return (
    <Vessel id={c} hot={(c === 'pan' || c === 'pot') ? 0.6 : 0}>
      <g opacity={loopFade(t)}>
        <Contents container={c} items={items} mix={scene.mixed && c !== 'jar' ? 0.85 : 0} dough={doughOf(scene, existing(scene))} />
        {hand}
      </g>
    </Vessel>
  );
}

// ---------- Mixing ----------

function Stir({ scene, t, whisk }: P & { whisk?: boolean }) {
  const c = scene.container;
  const s = SURFACE[c];
  const items: Inside[] = [...existing(scene), ...insideOf(scene.items.map((i) => ({ ingredientId: i.ingredientId, state: i.from })))];
  const work = seg(t, 0.06, 0.9);
  const rounds = whisk ? 9 : 4;
  const ang = work * Math.PI * 2 * rounds;
  const mix = scene.mixed && !scene.items.length ? 1 : ease(seg(t, 0.12, 0.86));
  const inn = ease(seg(t, 0, 0.07));
  const out = ease(seg(t, 0.9, 0.97));
  const tall = c === 'jar' || c === 'mug';
  const rect = !!s.rect;
  const rx = s.rx * (tall ? 0.42 : rect ? 0.5 : 0.52) * (whisk ? 0.8 + 0.2 * Math.sin(ang * 0.5) : 1);
  const ry = s.ry * (rect ? 0.5 : 0.5);
  const x = s.cx + Math.cos(ang) * rx;
  const y = s.cy + Math.sin(ang) * ry + (tall ? 6 : 4) - (1 - inn) * 90 - out * 110;
  // Soft butter starts as chunks and disappears into the mix.
  const shown = items.map((i) => (i.a.id === 'butter' && i.state === 'whole' ? { ...i, state: (mix > 0.45 ? 'mixed' : 'diced') as 'mixed' } : i));
  const eggOnly = items.length > 0 && items.every((i) => i.a.form === 'egg');
  const hot = c === 'pan' || c === 'pot' ? 0.8 : 0;
  return (
    <Vessel id={c} hot={hot}>
      <g opacity={loopFade(t)}>
        <Contents container={c} items={shown} mix={mix} spin={(ang * 180) / Math.PI} dough={false} eggs={scene.eggs} />
        {whisk && (
          <g opacity={mix * 0.9}>
            {Array.from({ length: 9 }, (_, j) => {
              const r = rand(j + 61);
              const th = r() * 6.28 + ang * 0.2;
              return <ellipse key={j} cx={s.cx + Math.cos(th) * s.rx * 0.72 * Math.sqrt(r())} cy={s.cy + Math.sin(th) * s.ry * 0.7 * Math.sqrt(r())} rx={4 + r() * 4} ry={2.5} fill="#fff" opacity={eggOnly ? 0.6 : 0.4} />;
            })}
          </g>
        )}
        {hot > 0 && <Steam cx={s.cx} y={s.cy - 30} t={t} o={0.45} />}
        <g opacity={inn * (1 - out)}>
          <ellipse cx={x} cy={y + 2} rx={whisk ? 30 : 24} ry={whisk ? 9 : 7} fill="#14305E" opacity={0.16} />
          <Tool id={whisk ? (scene.tool === 'fork' ? 'fork' : 'whisk') : scene.tool === 'spatula' ? 'spatula' : 'spoon'} x={x} y={y} tilt={(whisk ? 22 : 26) + Math.cos(ang) * 6} />
          {/* The end of the tool is under the surface. */}
          {!rect && out === 0 && inn === 1 && <path d={`M${x - 26} ${y - 3}q26 13 52 0`} stroke="#fff" strokeWidth={3} fill="none" opacity={0.55} strokeLinecap="round" />}
        </g>
      </g>
    </Vessel>
  );
}

function Mash({ scene, t }: P) {
  const c = scene.container;
  const s = SURFACE[c];
  const main = arts(scene.items);
  const presses = 7;
  const work = seg(t, 0.06, 0.86);
  const p = work * presses;
  const k = Math.min(presses - 1, Math.floor(p));
  const f = p - k;
  const press = f < 0.45 ? 0 : f < 0.65 ? ease(seg(f, 0.45, 0.65)) : 1 - ease(seg(f, 0.7, 1));
  const done = ease(clamp01((k + (f > 0.62 ? 1 : 0)) / presses));
  const spots = [[-0.4, -0.1], [0.36, -0.2], [0, 0.3], [-0.5, 0.3], [0.5, 0.25], [0.05, -0.35], [-0.1, 0.1]];
  const [a1, b1] = spots[k]!;
  const [a0, b0] = spots[Math.max(0, k - 1)]!;
  const m = ease(seg(f, 0, 0.4));
  const x = s.cx + lerp(a0!, a1!, m) * s.rx * 0.75;
  const y = s.cy + lerp(b0!, b1!, m) * s.ry * 0.75;
  const out = ease(seg(t, 0.86, 0.94));
  // Soft fruit is mashed without its skin.
  const before = insideOf(scene.items.map((i) => ({ ingredientId: i.ingredientId, state: (assetFor(i.ingredientId)?.cut ? (assetFor(i.ingredientId)?.art === 'banana' ? 'sliced' : 'diced') : 'whole') as 'whole' })));
  const after: Inside[] = main.map(({ a }) => ({ a, state: 'mashed', k: done }));
  const rest = existing(scene);
  return (
    <Vessel id={c}>
      <g opacity={loopFade(t)}>
        <Contents container={c} items={[...after, ...rest]} mix={done} />
        <g opacity={1 - ease(seg(done, 0.45, 0.95))} transform={`translate(0 ${done * 12}) `}>
          <g transform={`translate(${s.cx} ${s.cy}) scale(${1 + done * 0.12} ${1 - done * 0.45}) translate(${-s.cx} ${-s.cy})`}>
            <Contents container={c} items={before} mix={0} />
          </g>
        </g>
        {done > 0.2 &&
          Array.from({ length: 9 }, (_, j) => {
            const r = rand(j + 23);
            const th = r() * 6.28;
            const d = Math.sqrt(r()) * 0.75;
            const a = main[0]?.a;
            return a ? <Piece key={j} a={a} kind="chunk" x={s.cx + Math.cos(th) * s.rx * d} y={s.cy + Math.sin(th) * s.ry * d} s={lerp(1.4, 0.75, done)} seed={j} /> : null;
          })}
        <g opacity={1 - out}>
          <Tool id="fork" x={x} y={y + 6 - (1 - press) * 46 - out * 60} tilt={28} />
        </g>
      </g>
    </Vessel>
  );
}

function Spread({ scene, t }: P) {
  const c = scene.container;
  const s = SURFACE[c];
  const [x0] = arts(scene.items);
  if (!x0) return null;
  const { a, i } = x0;
  const colour = i.from === 'mashed' || i.to === 'mashed' ? a.flesh ?? a.base : a.base;
  const base = existing(scene);
  const sheet = base.find((b) => b.a.form === 'sheet');
  const work = ease(seg(t, 0.12, 0.84));
  const out = ease(seg(t, 0.86, 0.94));
  const inn = ease(seg(t, 0, 0.1));
  const w0 = sheet ? (sheet.a.art === 'bread' ? 66 : sheet.a.art === 'pita' ? 100 : 108) : s.rx * 0.82;
  const halfOnly = scene.cut === 'halves';
  const w = halfOnly ? w0 * 0.5 : w0;
  const h = sheet ? (sheet.a.art === 'bread' ? 34 : 34) : s.ry * 0.74;
  const cx = s.cx - (halfOnly ? w0 * 0.46 : 0);
  const cy = s.cy - (sheet ? (sheet.a.art === 'bread' ? 2 : 2) : 2);
  const edge = lerp(cx - w, cx + w, work);
  const zig = Math.sin(work * Math.PI * 7) * h * 0.55;
  const under = base.filter((b) => b.a.form === 'sheet');
  const over = base.filter((b) => b.a.form !== 'sheet');
  const width = Math.max(1, edge - (cx - w - 6));
  return (
    <Vessel id={c}>
      <g opacity={loopFade(t)}>
        <Contents container={c} items={under} mix={0} />
        {!sheet && <Contents container={c} items={over.filter((o) => isWet(o) && o.a.id !== a.id && o.a.form === 'paste')} mix={1} />}
        <svg x={cx - w - 6} y={cy - h - 20} width={width} height={h * 2 + 40} viewBox={`${cx - w - 6} ${cy - h - 20} ${width} ${h * 2 + 40}`}>
          {sheet || s.rect === undefined ? (
            <g>
              <ellipse cx={cx} cy={cy + 4} rx={w * 0.94} ry={h * 0.9} fill={mixColor(colour, a.dark, 0.35)} />
              <path d={`M${cx - w * 0.94} ${cy}C${cx - w} ${cy - h * 0.7} ${cx - w * 0.4} ${cy - h * 0.95} ${cx} ${cy - h * 0.86}S${cx + w} ${cy - h * 0.6} ${cx + w * 0.94} ${cy}S${cx + w * 0.5} ${cy + h * 0.95} ${cx} ${cy + h * 0.88}S${cx - w * 0.9} ${cy + h * 0.7} ${cx - w * 0.94} ${cy}Z`} fill={colour} />
            </g>
          ) : (
            <g>
              <rect x={cx - w} y={cy - h + 5} width={w * 2} height={h * 2} rx={26} fill={mixColor(colour, a.dark, 0.4)} />
              <rect x={cx - w} y={cy - h} width={w * 2} height={h * 2} rx={26} fill={colour} />
            </g>
          )}
          <path d={Array.from({ length: 6 }, (_, j) => `M${cx - w * 0.8 + j * w * 0.28} ${cy - h * 0.5}q${w * 0.1} ${h * 0.5} 0 ${h}`).join('')} stroke="#fff" strokeWidth={5} opacity={0.35} fill="none" strokeLinecap="round" />
        </svg>
        <g opacity={inn * (1 - out)}>
          {work < 0.98 && <ellipse cx={edge} cy={cy + zig} rx={lerp(24, 10, work)} ry={lerp(13, 6, work)} fill={colour} stroke={mixColor(colour, a.dark, 0.4)} strokeWidth={2} />}
          <Tool id={scene.tool === 'spoon' ? 'spoon' : 'butter-knife'} x={edge + 4} y={cy + zig + 4 - out * 60} tilt={scene.tool === 'spoon' ? 36 : 60} />
        </g>
      </g>
    </Vessel>
  );
}

// ---------- Moving food ----------

function Transfer({ scene, t }: P) {
  const c = scene.container;
  const s = SURFACE[c];
  const named = scene.items.length ? insideOf(scene.items.map((i) => ({ ingredientId: i.ingredientId, state: i.to }))) : [];
  const all = [...existing(scene), ...named];
  const dough = isDough(existing(scene), scene.mixed) && (c === 'tray' || c === 'plate' || c === 'pan');
  const trips = 3;
  const x = seg(t, 0.04, 0.9) * trips;
  const k = Math.min(trips - 1, Math.floor(x));
  const f = x - k;
  const go = ease(seg(f, 0.3, 0.62));
  const back = ease(seg(f, 0.76, 1));
  const landed = t > 0.9 ? 1 : (k + (f > 0.66 ? 1 : 0)) / trips;
  const sx = 96;
  const sy = 212;
  const tx = s.cx + (k - 1) * s.rx * 0.4;
  const ty = s.cy - 8;
  const px = lerp(lerp(sx, tx, go), k < trips - 1 ? sx : tx + 50, back);
  const py = lerp(lerp(sy, ty, go), k < trips - 1 ? sy : ty - 100, back) - Math.sin(go * 3.14) * 70 - Math.sin(back * 3.14) * 46;
  const loaded = f > 0.16 && f < 0.68;
  const lead = all.filter((i) => i.a.form !== 'sheet');
  const colour = blendOf(all);
  const shown: Inside[] = all.map((i) => ({ ...i, k: i.a.form === 'sheet' ? 1 : landed }));
  const solids = lead.filter((i) => !isWet(i) && i.a.form !== 'powder');
  const halved = solids.find((i) => i.state === 'halved');
  return (
    <Vessel id={c}>
      <g opacity={loopFade(t)}>
        <Contents container={c} items={dough ? all : shown} mix={scene.mixed ? 1 : 0} dough={dough} portions={landed} />
        <g>
          <Shadow cx={96} cy={262} rx={66} ry={10} />
          <path d="M34 214C34 246 60 262 84 262H108C132 262 158 246 158 214Z" fill="#22B8CF" />
          <ellipse cx={96} cy={214} rx={62} ry={18} fill="#fff" />
          <ellipse cx={96} cy={216} rx={55} ry={14} fill="#C9EEF4" />
          <Contents container="bowl" items={lead.slice(0, 5).map((i) => ({ ...i, k: 1 }))} mix={scene.mixed ? 1 : 0.7} surface={{ cx: 96, cy: 214, rx: 50 * (1 - landed * 0.45), ry: 12 * (1 - landed * 0.3), rimY: 214 }} flat />
        </g>
        <g opacity={1 - seg(t, 0.9, 0.95)}>
          <Tool id="spoon" x={px} y={py + 6} tilt={lerp(22, 44, go)} />
          {loaded &&
            (dough || !solids.length ? (
              <ellipse cx={px + 12} cy={py - 18} rx={18} ry={13} fill={dough && solids.some((i) => i.a.id === 'dark-chocolate') ? '#6A4030' : colour} stroke="#14305E" strokeOpacity={0.12} strokeWidth={2} />
            ) : (
              <g>
                {[0, 1, 2].map((d) => {
                  const it = halved ?? solids[(d + k) % solids.length]!;
                  return <Piece key={d} a={it.a} kind={halved ? 'chunk' : pieceFor(it.a, it.state === 'cooked' || it.state === 'mixed' ? (it.a.cut && it.a.piece !== 'floret' ? 'diced' : 'whole') : it.state)} x={px + 8 + d * 8} y={py - 18 - (d % 2) * 6} s={1.1} seed={d + k} cook={it.state === 'cooked' ? 1 : 0} />;
                })}
              </g>
            ))}
        </g>
      </g>
    </Vessel>
  );
}

function Flip({ scene, t }: P) {
  const s = SURFACE.pan;
  const items = existing(scene);
  const dough = isDough(items, true);
  const lead = items.find((i) => ['salmon', 'cod', 'tortilla', 'pita', 'chicken'].includes(i.a.art));
  const colour = lead ? lead.a.base : dough ? blendOf(items) : '#E9C88D';
  const mince = items.find((i) => i.a.art === 'mince');
  const filled = lead?.a.art === 'tortilla' && items.some((i) => i.a.form !== 'sheet' && !isWet(i));
  const raw = lead ? colour : mince ? mixColor(mince.a.base, '#8A5A38', 0.5) : items.some((i) => i.a.id === 'black-beans') ? '#6B5560' : colour;
  const brown = lead?.a.cooked ? mixColor(lead.a.cooked, '#A9662A', 0.15) : mixColor(raw, mince ? '#5F3A22' : '#A9662A', 0.6);
  const slide = ease(seg(t, 0.04, 0.24));
  const lift = ease(seg(t, 0.28, 0.44));
  const over = seg(t, 0.42, 0.68);
  const drop = ease(seg(t, 0.64, 0.76));
  const away = ease(seg(t, 0.76, 0.9));
  const h = (lift - drop) * 92;
  const flipY = Math.cos(over * Math.PI);
  const x = s.cx - Math.sin(over * 3.14) * 16;
  const y = s.cy - 4 - h;
  const top = over < 0.5 ? mixColor(raw, '#FFF3D6', 0.15) : brown;
  const rx = lead?.a.art === 'tortilla' ? 104 : lead ? 92 : 78;
  const ry = Math.max(3, (rx * 0.35) * Math.abs(flipY));
  return (
    <Vessel id="pan" hot={1}>
      <g opacity={loopFade(t)}>
        <ellipse cx={s.cx} cy={s.cy + 6} rx={rx * (1 - h / 260)} ry={rx * 0.33} fill="#0E1A33" opacity={0.35} />
        <g opacity={1 - away}>
          <Tool id="spatula" x={lerp(s.cx + 190, x + 30, slide) + away * 150} y={y + 16 + away * -30 - bump(over) * 6} tilt={62 - bump(over) * 26} />
        </g>
        <g transform={`translate(${x} ${y})`}>
          {filled ? (
            <g>
              <path d={`M${-rx} 4V14A${rx} ${ry * 1.3} 0 0 0 ${rx} 14V4Z`} fill={mixColor(top, '#4A2E16', 0.4)} />
              <path d={`M${-rx} -2H${rx}V7H${-rx}Z`} fill="#F6D98A" />
              <path d={`M${-rx} 0A${rx} ${ry * 1.3} 0 0 0 ${rx} 0Z`} fill={top} />
            </g>
          ) : (
            <g>
              <path d={`M${-rx} 0V9A${rx} ${ry} 0 0 0 ${rx} 9V0Z`} fill={mixColor(top, '#4A2E16', 0.4)} />
              <ellipse rx={rx} ry={ry} fill={top} />
            </g>
          )}
          {lead && Math.abs(flipY) > 0.3 && (lead.a.art === 'salmon' || lead.a.art === 'cod') && <path d={`M${-rx * 0.6} ${-ry * 0.4}q12 ${ry * 0.4} 0 ${ry * 0.8}M${-rx * 0.15} ${-ry * 0.6}q12 ${ry * 0.6} 0 ${ry * 1.2}M${rx * 0.35} ${-ry * 0.5}q12 ${ry * 0.5} 0 ${ry}`} stroke={lead.a.light} strokeWidth={4} fill="none" strokeLinecap="round" />}
          {over >= 0.5 && !filled && Math.abs(flipY) > 0.35 && [[-0.4, -0.2], [0.2, 0.2], [0.5, -0.25], [-0.1, 0.45]].map(([p, q], j) => <ellipse key={j} cx={p! * rx} cy={q! * ry} rx={rx * 0.13} ry={ry * 0.14} fill="#7A4A1E" opacity={0.28} />)}
          {over < 0.5 && dough && !mince && [[-0.4, -0.2], [0.2, 0.2], [0.5, -0.25], [-0.1, 0.4], [0.05, -0.4]].map(([p, q], j) => <circle key={j} cx={p! * rx} cy={q! * ry} r={4} fill="#B98A4A" opacity={0.6} />)}
        </g>
        <Steam cx={s.cx} y={s.cy - 34} t={t} o={0.5} />
      </g>
    </Vessel>
  );
}

// ---------- Heat ----------

function Bubbles({ s, t, n = 12, o = 0.8 }: { s: { cx: number; cy: number; rx: number; ry: number }; t: number; n?: number; o?: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, j) => {
        const r = rand(j + 31);
        const th = r() * 6.28;
        const d = Math.sqrt(r()) * 0.85;
        const q = (t * 5 + r()) % 1;
        return <circle key={j} cx={s.cx + Math.cos(th) * s.rx * d} cy={s.cy + Math.sin(th) * s.ry * d - q * 5} r={2 + q * 7} fill="none" stroke="#fff" strokeWidth={2.2} opacity={(1 - q) * o} />;
      })}
    </g>
  );
}

function Cook({ scene, t }: P) {
  const c = scene.container;
  const s = SURFACE[c];
  const items: Inside[] = [...existing(scene), ...insideOf(scene.items.map((i) => ({ ingredientId: i.ingredientId, state: i.from })))];
  const cook = ease(seg(t, 0.1, 0.9));
  const dough = isDough(items, scene.mixed);
  const tool = scene.tool === 'spatula' && !dough && !items.some((i) => i.a.form === 'egg' && i.state === 'cracked');
  const sweep = Math.sin(t * Math.PI * 8);
  const x = s.cx + sweep * s.rx * 0.5;
  const y = s.cy + Math.cos(t * Math.PI * 8) * s.ry * 0.28 + 8;
  const melting = scene.items.some((i) => i.to === 'melted' && i.from !== 'melted');
  const shown: Inside[] = melting ? items.map((i) => (i.a.melt ? { ...i, state: cook > 0.35 ? 'melted' : i.state, k: cook > 0.35 ? clamp01(0.4 + cook * 0.6) : 1 } : i)) : items;
  const fry = items.some((i) => i.a.form === 'egg' && i.state === 'cracked');
  const scramble = items.some((i) => i.a.form === 'egg' && i.state === 'mixed') && !dough;
  const onlyOil = items.every((i) => i.a.form === 'liquid');
  return (
    <Vessel id={c} hot={1}>
      <g opacity={loopFade(t)}>
        <Contents container={c} items={scramble && cook > 0.4 ? shown.map((i) => (i.a.form === 'egg' ? { ...i, state: 'cooked' as const } : i)) : shown} eggs={scene.eggs} mix={fry ? 0 : scene.mixed ? 1 : tool ? lerp(0.35, 1, cook) : onlyOil ? lerp(0, 1, cook) : 0.5} cook={cook} dough={dough} portions={dough ? clamp01(cook * 2.4 + 0.1) : 1} spin={tool ? sweep * 26 : 0} />
        {melting && cook < 0.5 && cook > 0.35 && arts(scene.items).filter((z) => z.a.melt).map(({ a }) => <Whole key={a.id} a={a} x={s.cx} y={s.cy - 10} s={0.5 * (1 - cook)} />)}
        <Bubbles s={{ ...s, rx: s.rx * 0.9, ry: s.ry * 0.8 }} t={t} n={10} o={0.55} />
        {tool && (
          <g>
            <ellipse cx={x} cy={y + 2} rx={34} ry={8} fill="#0E1A33" opacity={0.25} />
            <Tool id="spatula" x={x} y={y} tilt={54 + sweep * 5} />
          </g>
        )}
        <Steam cx={s.cx} y={s.cy - 38} t={t} o={0.35 + cook * 0.5} />
      </g>
    </Vessel>
  );
}

function Simmer({ scene, t }: P) {
  const c = scene.container;
  const s = SURFACE[c];
  const items: Inside[] = [...existing(scene), ...insideOf(scene.items.map((i) => ({ ingredientId: i.ingredientId, state: i.from })))];
  const cook = ease(seg(t, 0.08, 0.92));
  const boiled = !items.some(isWet);
  return (
    <Vessel id={c} hot={1}>
      <g opacity={loopFade(t)}>
        <Contents container={c} items={items} mix={1} cook={cook * 0.8} water={boiled} spin={t * 90} />
        <Bubbles s={s} t={t} n={18} o={0.95} />
        <Steam cx={s.cx} y={s.rimY - 24} t={t} o={0.9} />
      </g>
    </Vessel>
  );
}

function OvenBody({ open, glow, readout, dial, ready, children }: { open: number; glow: number; readout?: string; dial: number; ready?: boolean; children?: ReactNode }) {
  const inner = mixColor('#1B2C4E', '#D9642B', glow * 0.75);
  return (
    <g>
      <Shadow cy={412} rx={236} ry={18} />
      <rect x={112} y={44} width={416} height={364} rx={26} fill="#C7D6E9" />
      <rect x={112} y={44} width={416} height={350} rx={26} fill="#F4F9FF" />
      <rect x={112} y={44} width={416} height={74} rx={26} fill="#2F6FE4" />
      <rect x={112} y={92} width={416} height={26} fill="#2F6FE4" />
      <rect x={244} y={60} width={152} height={42} rx={12} fill="#14284B" />
      <text x={320} y={90} textAnchor="middle" fontFamily="Outfit Variable, sans-serif" fontWeight={600} fontSize={26} fill={glow > 0.05 ? '#FFD27A' : '#8DBBFF'}>
        {readout ?? (glow > 0.05 ? 'ON' : '– –')}
      </text>
      {[176, 464].map((x, i) => (
        <g key={x} transform={`translate(${x} 81) rotate(${i ? dial * 150 : 0})`}>
          <circle r={21} fill="#fff" />
          <circle r={21} fill="none" stroke="#BFD9FA" strokeWidth={3} />
          <path d="M0-4V-16" stroke="#2F6FE4" strokeWidth={5} strokeLinecap="round" />
        </g>
      ))}
      <circle cx={424} cy={81} r={7} fill={ready ? '#3DDC97' : glow > 0.03 ? '#FFB347' : '#6C8FC7'} />
      <rect x={146} y={140} width={348} height={222} rx={18} fill="#1B2C4E" />
      <rect x={156} y={150} width={328} height={202} rx={12} fill={inner} />
      <path d="M170 322H470M170 246H470" stroke="#90A5C6" strokeWidth={4} opacity={0.8} />
      <path d="M176 338q18-12 36 0t36 0 36 0 36 0 36 0 36 0 36 0 36 0" stroke="#FF8A3C" strokeWidth={6} fill="none" opacity={glow} strokeLinecap="round" />
      {children}
      {/* The door: folds down towards us when open. */}
      <g transform={`translate(0 ${362}) scale(1 ${Math.max(0.02, 1 - open)}) translate(0 -362)`} opacity={open > 0.97 ? 0 : 1}>
        <rect x={146} y={140} width={348} height={222} rx={18} fill="none" stroke="#DCE8F7" strokeWidth={16} />
        <rect x={156} y={150} width={328} height={202} rx={12} fill="#BFD9FA" opacity={0.16} />
        <path d="M186 166L240 166 196 240Z" fill="#fff" opacity={0.18} />
        <rect x={196} y={124} width={248} height={16} rx={8} fill="#8FA7C7" />
      </g>
      {open > 0.02 && <path d={`M146 362H494L${lerp(494, 536, open)} ${lerp(362, 414, open)}H${lerp(146, 104, open)}Z`} fill="#B9CBE3" stroke="#8FA7C7" strokeWidth={4} />}
    </g>
  );
}

function Bake({ scene, t }: P) {
  const items: Inside[] = [...existing(scene), ...insideOf(scene.items.map((i) => ({ ingredientId: i.ingredientId, state: i.from })))].filter((v, n, l) => l.findIndex((z) => z.a.id === v.a.id) === n);
  const slide = ease(seg(t, 0.08, 0.24));
  const close = ease(seg(t, 0.24, 0.34));
  const open = t < 0.34 ? 1 - close : ease(seg(t, 0.86, 0.94));
  const glow = 0.45 + 0.4 * close;
  const cook = ease(seg(t, 0.36, 0.84));
  const raw = items.map((i) => ({ ...i, state: i.state === 'cooked' ? ('cooked' as const) : i.state }));
  const dough = scene.container === 'tray' && isDough(items, scene.mixed);
  const k = lerp(0.82, 0.56, slide);
  const ty = lerp(372, 250, slide);
  const inner = (
    <g transform={`translate(${320 - 320 * k} ${ty - 300 * k}) scale(${k})`}>
      <ContainerBack id={scene.container} />
      <Contents container={scene.container} items={raw} mix={scene.mixed ? 1 : 0.9} cook={cook} dough={dough} />
      <ContainerFront id={scene.container} />
    </g>
  );
  return (
    <g opacity={loopFade(t)}>
      <OvenBody open={open} glow={glow} dial={1} readout={scene.readout}>
        {inner}
        {slide >= 1 && <rect x={156} y={150} width={328} height={202} rx={12} fill="#FF9A4A" opacity={0.1 + 0.07 * Math.sin(t * 30)} />}
        {cook > 0.1 && cook < 1 && <Steam cx={320} y={216} t={t} o={0.35} />}
      </OvenBody>
      {slide < 1 && inner}
    </g>
  );
}

function Preheat({ scene, t }: P) {
  const turnOn = ease(seg(t, 0.1, 0.3));
  const glow = ease(seg(t, 0.25, 0.8));
  return (
    <g opacity={loopFade(t)}>
      <OvenBody open={0} glow={glow} dial={turnOn} readout={turnOn > 0.5 ? scene.readout : undefined} ready={t > 0.84}>
        <g opacity={glow * 0.7} stroke="#FFC98A" strokeWidth={6} fill="none" strokeLinecap="round">
          {[230, 320, 410].map((x, i) => (
            <path key={x} d={`M${x} ${300 - ((t * 3 + i / 3) % 1) * 24}q-10-14 0-28t0-28`} />
          ))}
        </g>
      </OvenBody>
    </g>
  );
}

function Microwave({ scene, t }: P) {
  const items: Inside[] = [...existing(scene), ...insideOf(scene.items.map((i) => ({ ingredientId: i.ingredientId, state: i.from })))];
  const run = t > 0.12 && t < 0.88;
  const cook = ease(seg(t, 0.16, 0.86));
  const melts = scene.items.some((i) => i.to === 'melted');
  const shown = items.map((i) => (melts && i.a.melt ? { ...i, state: cook > 0.45 ? ('melted' as const) : i.state } : i));
  const spin = Math.sin(t * Math.PI * 4) * 12;
  const k = scene.container === 'plate' ? 0.6 : 0.58;
  return (
    <g opacity={loopFade(t)}>
      <Shadow cy={386} rx={266} ry={16} />
      <rect x={62} y={96} width={516} height={282} rx={26} fill="#C7D6E9" />
      <rect x={62} y={92} width={516} height={276} rx={26} fill="#F4F9FF" />
      <rect x={88} y={118} width={352} height={224} rx={20} fill="#1B2C4E" />
      <rect x={100} y={130} width={328} height={200} rx={14} fill={run ? '#FFE9BD' : '#3B527F'} />
      <ellipse cx={264} cy={306} rx={124} ry={18} fill={run ? '#E9CE97' : '#2D4370'} />
      <g transform={`translate(${264 + spin * 0.4 - 320 * k} ${288 - 336 * k}) scale(${k})`}>
        <ContainerBack id={scene.container} />
        <Contents container={scene.container} items={shown} mix={scene.mixed || melts ? (melts ? clamp01(cook * 1.4) : 1) : 0.8} cook={melts ? 0 : cook * 0.4} spin={spin} />
        <ContainerFront id={scene.container} />
      </g>
      {run && <g stroke="#FF9A4A" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.55 + 0.3 * Math.sin(t * 40)}>{[144, 384].map((x) => <path key={x} d={`M${x} 168q-9 12 0 24t0 24`} />)}</g>}
      {cook > 0.4 && <Steam cx={264} y={206} t={t} o={(cook - 0.4) * 1.1} />}
      <path d="M116 142L200 142 132 226Z" fill="#fff" opacity={0.16} />
      <rect x={456} y={118} width={100} height={44} rx={10} fill="#14284B" />
      <text x={506} y={148} textAnchor="middle" fontFamily="Outfit Variable, sans-serif" fontWeight={600} fontSize={20} fill={run ? '#FFD27A' : '#8DBBFF'}>
        {run ? 'ON' : '– –'}
      </text>
      {[0, 1, 2].map((r) => [0, 1, 2].map((q) => <circle key={`${r}${q}`} cx={476 + q * 30} cy={192 + r * 32} r={10} fill="#DCE8F7" />))}
      <rect x={462} y={298} width={88} height={36} rx={12} fill="#2F6FE4" />
    </g>
  );
}

function Toast({ scene, t }: P) {
  const [x0] = arts(scene.items);
  if (!x0) return null;
  const { a } = x0;
  const down = ease(seg(t, 0.1, 0.26));
  const up = t > 0.78 ? easeOut(seg(t, 0.78, 0.86)) + bump(seg(t, 0.84, 0.94)) * 0.12 : 0;
  const cook = ease(seg(t, 0.3, 0.78));
  const y = lerp(150, 238, down) - up * 92;
  const col = { ...a, base: mixColor(a.base, a.cooked ?? a.base, cook), flesh: mixColor(a.flesh ?? a.base, a.cooked ?? a.base, cook * 0.75) };
  const hot = t > 0.26 && t < 0.8;
  return (
    <g opacity={loopFade(t)}>
      <Shadow cy={384} rx={200} />
      <rect x={146} y={214} width={348} height={26} rx={12} fill="#8FA7C7" />
      <rect x={196} y={216} width={248} height={18} rx={9} fill={hot ? '#FF8A3C' : '#22365F'} />
      {[-62, 62].map((dx) => (
        <Whole key={dx} a={col} x={320 + dx} y={y} s={1.12} />
      ))}
      <path d="M136 240C136 222 146 216 160 216H196V236H444V216H480C494 216 504 222 504 240V356C504 372 494 380 480 380H160C146 380 136 372 136 356Z" fill="#3B7BEA" />
      <path d="M440 380H480C494 380 504 372 504 356V240C504 222 494 216 480 216H462C470 260 468 340 440 380Z" fill="#1F55C0" opacity={0.65} />
      <path d="M166 244V350" stroke="#8DBBFF" strokeWidth={10} strokeLinecap="round" />
      <path d="M504 250V350" stroke="#1F55C0" strokeWidth={8} strokeLinecap="round" />
      <rect x={496} y={lerp(256, 326, down) - up * 70} width={40} height={18} rx={8} fill="#DCE8F7" />
      <circle cx={320} cy={318} r={20} fill="#fff" />
      <path d="M320 318V304" stroke="#2F6FE4" strokeWidth={5} strokeLinecap="round" />
      {up > 0.4 && <Steam cx={320} y={120} t={t} o={0.6} />}
    </g>
  );
}

function Blend({ scene, t }: P) {
  const items: Inside[] = [...existing(scene), ...insideOf(scene.items.map((i) => ({ ingredientId: i.ingredientId, state: i.from })))];
  const run = t > 0.16 && t < 0.9;
  const mix = ease(seg(t, 0.18, 0.78));
  const jitter = run ? Math.sin(t * 220) * 1.6 : 0;
  return (
    <g transform={`translate(${jitter} 0)`}>
      <Vessel id="blender">
        <g opacity={loopFade(t)}>
          <Contents container="blender" items={items} mix={mix} spin={t * 2400} />
          <path d="M298 284L320 274 342 284" stroke="#8EA6C6" strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
      </Vessel>
    </g>
  );
}

function Chill({ scene, t }: P) {
  const items: Inside[] = [...existing(scene), ...insideOf(scene.items.map((i) => ({ ingredientId: i.ingredientId, state: i.from })))];
  const slide = ease(seg(t, 0.1, 0.34));
  const close = ease(seg(t, 0.38, 0.56));
  const set = ease(seg(t, 0.5, 0.95));
  const k = lerp(0.62, 0.42, slide);
  const dough = scene.container === 'tray' && isDough(items, scene.mixed);
  return (
    <g opacity={loopFade(t)}>
      <Shadow cy={420} rx={190} ry={14} />
      <rect x={176} y={20} width={288} height={396} rx={26} fill="#B9CBE3" />
      <rect x={176} y={20} width={280} height={390} rx={26} fill="#F4F9FF" />
      <rect x={196} y={40} width={240} height={350} rx={16} fill="#D5EAFC" />
      <rect x={196} y={40} width={240} height={70} rx={16} fill="#BFE0FA" />
      {[150, 262, 350].map((y) => (
        <rect key={y} x={196} y={y} width={240} height={8} rx={4} fill="#9CC3EC" />
      ))}
      <g transform={`translate(212 300)`}>
        <Whole a={assetFor('milk')!} x={22} y={8} s={0.62} />
        <Whole a={assetFor('apple')!} x={72} y={22} s={0.42} />
      </g>
      <g transform={`translate(${lerp(400, 316, slide) - 320 * k} ${lerp(330, 244, slide) - 352 * k}) scale(${k})`}>
        <ContainerBack id={scene.container} />
        <Contents container={scene.container} items={items} mix={scene.mixed ? 1 : 0.8} dough={dough} />
        <ContainerFront id={scene.container} />
      </g>
      <g fill="none" stroke="#3B9BEA" strokeWidth={3.5} strokeLinecap="round" opacity={set}>
        {[[236, 82], [398, 84], [318, 74], [372, 196], [246, 200]].map(([x, y], i) => (
          <path key={i} transform={`translate(${x} ${y}) rotate(${i * 20}) scale(${0.7 + 0.25 * Math.sin(t * 14 + i)})`} d="M0-12V12M-10-6L10 6M-10 6L10-6" />
        ))}
      </g>
      {/* Door swings shut from the right (clear glass panel, so the food stays visible). */}
      <g transform={`translate(456 0) scale(${Math.max(0.05, lerp(0.2, 1, close))} 1) translate(-456 0)`}>
        <rect x={176} y={20} width={280} height={390} rx={26} fill="#DCEBFC" opacity={lerp(0.9, 0.2, close)} stroke="#8DBBFF" strokeWidth={8} />
        <path d="M204 60L270 60 216 150Z" fill="#fff" opacity={0.5} />
        <rect x={188} y={180} width={12} height={110} rx={6} fill="#2F6FE4" />
      </g>
    </g>
  );
}

function Drain({ scene, t }: P) {
  const list = arts(scene.items);
  const items: Inside[] = list.map(({ a, i }) => ({ a, state: i.from === 'cooked' ? 'whole' : i.from, k: 1 }));
  const run = t > 0.1 && t < 0.72;
  const drip = seg(t, 0.14, 0.95);
  const surface = { cx: 320, cy: 214, rx: 104, ry: 26, rimY: 200 };
  return (
    <g opacity={loopFade(t)}>
      <Shadow cy={404} rx={236} ry={16} />
      <path d="M92 300H548L526 396C524 404 518 406 510 406H130C122 406 116 404 114 396Z" fill="#B9CBE3" />
      <ellipse cx={320} cy={302} rx={228} ry={36} fill="#E6EEF8" />
      <ellipse cx={320} cy={306} rx={214} ry={30} fill="#9CB4D3" />
      <ellipse cx={320} cy={314} rx={lerp(60, 180, drip)} ry={lerp(10, 22, drip)} fill="#BEE0FA" />
      <path d="M470 206V96C470 60 420 44 372 52" stroke="#8FA7C7" strokeWidth={20} fill="none" strokeLinecap="round" />
      <path d="M466 200V98C466 68 424 54 374 60" stroke="#E6EEF8" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M372 46V72" stroke="#8FA7C7" strokeWidth={22} strokeLinecap="round" />
      <Tool id="colander" x={320} y={226} />
      <Contents container="bowl" items={items} mix={1} surface={surface} spin={Math.sin(t * 12) * 24} />
      {run && (
        <g opacity={0.85}>
          <path d={`M372 78C372 120 ${352 + Math.sin(t * 50) * 3} 150 338 206`} stroke="#8CC8F5" strokeWidth={16} fill="none" strokeLinecap="round" />
          <path d={`M368 80C368 120 ${348 + Math.sin(t * 50) * 3} 150 334 204`} stroke="#E3F4FF" strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      )}
      {t > 0.14 &&
        t < 0.94 &&
        Array.from({ length: 11 }, (_, j) => {
          const q = (t * 6 + j / 11) % 1;
          return <path key={j} d="M0-7C4-1 5 1 5 4a5 5 0 0 1-10 0C-5 1-4-1 0-7Z" fill="#6DB9F2" opacity={t > 0.72 ? 1 - seg(t, 0.72, 0.94) : 1} transform={`translate(${246 + j * 15} ${lerp(296, 318, q)})`} />;
        })}
    </g>
  );
}

function Wrap({ scene, t }: P) {
  const s = SURFACE.plate;
  const [x0] = arts(scene.items);
  if (!x0) return null;
  const { a } = x0;
  const fill = existing(scene).filter((i) => i.a.form !== 'sheet');
  const sides = ease(seg(t, 0.14, 0.36));
  const roll = ease(seg(t, 0.4, 0.78));
  const cx = s.cx;
  const cy = s.cy - 4;
  const body = a.base;
  if (scene.cut === 'halves') {
    const f = ease(seg(t, 0.25, 0.7));
    const sx = Math.cos(f * Math.PI);
    return (
      <Vessel id="plate">
        <g opacity={loopFade(t)}>
          <g transform={`translate(${f * 40} 0)`}>
            <path d={`M${cx} ${cy - 46}A122 48 0 0 0 ${cx} ${cy + 50}Z`} fill={a.dark} transform="translate(0 5)" />
            <path d={`M${cx} ${cy - 46}A122 48 0 0 0 ${cx} ${cy + 50}Z`} fill={body} />
            <Contents container="plate" items={fill} mix={0.6} surface={{ cx: cx - 52, cy: cy + 2, rx: 52, ry: 28, rimY: cy }} />
            <g transform={`translate(${cx} 0) scale(${sx} 1) translate(${-cx} 0)`}>
              <path d={`M${cx} ${cy - 46}A122 48 0 0 1 ${cx} ${cy + 50}Z`} fill={f > 0.5 ? mixColor(body, a.light, 0.4) : body} />
              <ellipse cx={cx + 60} cy={cy - 4} rx={9} ry={4} fill={a.dark} opacity={0.35} />
            </g>
          </g>
        </g>
      </Vessel>
    );
  }
  return (
    <Vessel id="plate">
      <g opacity={loopFade(t)}>
        <g opacity={1 - seg(roll, 0.75, 1)}>
          <g transform={`translate(${cx} ${cy}) scale(${1 - sides * 0.22} ${1 - roll * 0.5}) translate(${-cx} ${-cy})`}>
            <Whole a={a} x={cx} y={cy - 8} s={1.42} />
            <Contents container="plate" items={fill} mix={0.6} surface={{ cx, cy: cy - 4, rx: 74, ry: 24, rimY: cy }} />
          </g>
          {sides > 0.02 &&
            [-1, 1].map((d) => (
              <path key={d} d={`M${cx + d * 112} ${cy - 22}C${cx + d * lerp(140, 64, sides)} ${cy - 16} ${cx + d * lerp(140, 56, sides)} ${cy + 18} ${cx + d * 112} ${cy + 26}C${cx + d * 124} ${cy + 10} ${cx + d * 124} ${cy - 8} ${cx + d * 112} ${cy - 22}Z`} fill={mixColor(body, a.light, 0.35)} stroke={a.dark} strokeOpacity={0.4} strokeWidth={2} />
            ))}
        </g>
        {roll > 0.02 && (
          <g transform={`translate(${cx} ${lerp(cy + 34, cy - 2, roll)})`}>
            <ellipse cx={0} cy={26} rx={120} ry={13} fill="#14305E" opacity={0.14} />
            <path d={`M-108 ${-4 - roll * 20}C-122 ${-4 - roll * 20} -122 24 -108 24H108C122 24 122 ${-4 - roll * 20} 108 ${-4 - roll * 20}Z`} fill={body} />
            <path d="M-108 12C-40 22 40 22 108 12C114 18 114 24 108 24H-108C-114 24-114 18-108 12Z" fill={a.dark} opacity={0.45} />
            <path d={`M-92 ${2 - roll * 14}C-30 ${-6 - roll * 14} 30 ${-6 - roll * 14} 92 ${2 - roll * 14}`} stroke={a.light} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.9} />
            <path d={`M-104 ${10 - roll * 4}C-40 ${-2} 20 ${14} 104 ${4}`} stroke={a.dark} strokeWidth={3} fill="none" opacity={0.55} />
            {[-70, -10, 48].map((x) => (
              <ellipse key={x} cx={x} cy={-2 - roll * 8} rx={9} ry={4} fill={a.dark} opacity={0.35} />
            ))}
          </g>
        )}
      </g>
    </Vessel>
  );
}

function Dip({ scene, t }: P) {
  const s = SURFACE.bowl;
  const [x0] = arts(scene.items);
  if (!x0) return null;
  const { a } = x0;
  const pool = existing(scene);
  const colour = pool.length ? (pool.some((p) => p.a.id === 'dark-chocolate') ? '#5A3425' : blendOf(pool)) : a.base;
  const down = ease(seg(t, 0.12, 0.34)) - ease(seg(t, 0.46, 0.64));
  const side = ease(seg(t, 0.66, 0.86));
  const coated = t > 0.34;
  const x = lerp(s.cx, 534, side);
  const y = lerp(150, 236, down) + side * 168;
  const wet = pool.filter(isWet).length ? pool : pool.map((p) => ({ ...p, state: 'melted' as const }));
  const strawberry = a.art === 'strawberry';
  return (
    <Vessel id="bowl">
      <g opacity={loopFade(t)}>
        <Contents container="bowl" items={wet} mix={1} />
        <g transform={`translate(${x} ${y})`}>
          {strawberry ? (
            <g transform="scale(1.25)">
              <path d="M-32-16C-32-32-12-36 0-32 12-36 32-32 32-16 32 10 14 34 0 40-14 34-32 10-32-16Z" fill={a.base} />
              {[[-14, -10], [2, -14], [16, -8]].map(([p, q], i) => <ellipse key={i} cx={p} cy={q} rx={1.6} ry={2.6} fill="#FFE08A" />)}
              {coated && <path d="M-31-4C-18 4-8-6 4 2S24-6 31-4C28 14 12 34 0 40-12 34-28 14-31-4Z" fill={colour} />}
              <path d="M0-30l-22-8 13-1-7-9 14 6 2-8 4 8 13-6-6 9 13 1-22 8Z" fill="#3F9A50" />
            </g>
          ) : (
            <g transform="rotate(80)">
              <path d="M-58-14C-30-22 30-22 60-10 66 6 40 18 0 18-40 20-68 6-58-14Z" fill={a.base} />
              {coated && <path d="M-10-18C20-22 50-18 60-10 66 6 40 18 0 18-8 8-4-8-10-18Z" fill={colour} opacity={0.75} />}
              <path d="M-40-10C-10-16 20-16 46-8" stroke={a.light} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
            </g>
          )}
        </g>
        {down > 0.85 && <path d={`M${s.cx - 46} ${s.cy}q46 22 92 0`} stroke={mixColor(colour, '#FFFFFF', 0.35)} strokeWidth={6} fill="none" strokeLinecap="round" />}
      </g>
    </Vessel>
  );
}

function Rest({ scene, t }: P) {
  const c = scene.container;
  const s = SURFACE[c];
  const items = existing(scene);
  const warm = items.some((i) => i.state === 'cooked');
  return (
    <Vessel id={c}>
      <Contents container={c} items={items} mix={scene.mixed ? 1 : 0.8} dough={doughOf(scene, items)} cook={warm && doughOf(scene, items) ? 1 : 0} />
      {warm && <Steam cx={s.cx} y={s.cy - 34} t={t} o={0.7 * (1 - seg(t, 0, 0.95))} />}
      <g transform="translate(548 110)">
        <circle r={38} fill="#fff" />
        <circle r={38} fill="none" stroke="#BFD9FA" strokeWidth={6} />
        <path d={`M0 0V-24`} stroke="#14284B" strokeWidth={5} strokeLinecap="round" transform={`rotate(${t * 360})`} />
        <path d="M0 0L14 6" stroke="#2F6FE4" strokeWidth={5} strokeLinecap="round" />
        <circle r={4} fill="#14284B" />
      </g>
    </Vessel>
  );
}

function Still({ scene }: P) {
  const c = scene.container;
  const items = existing(scene);
  const shown = arts(scene.items).slice(0, 4);
  const aside = shown.filter(({ i }) => !items.some((x) => x.a.id === i.ingredientId));
  const spots = [[104, 356], [536, 356], [92, 250], [548, 250]];
  const hot = (c === 'pan' || c === 'pot') && items.length > 0 ? 0.5 : 0;
  return (
    <g>
      <Vessel id={c} hot={hot}>
        <Contents container={c} items={[...items, ...insideOf(aside.length > 2 ? aside.map(({ i }) => ({ ingredientId: i.ingredientId, state: i.from })) : [])]} mix={scene.mixed ? 1 : 0.5} dough={doughOf(scene, items)} />
      </Vessel>
      {aside.length <= 2 &&
        aside.map(({ a, i }, n) => {
          const [x, y] = spots[n]!;
          return (
            <g key={a.id}>
              <Shadow cx={x} cy={y! + 34} rx={44} ry={8} />
              <Whole a={a} half={i.from === 'halved'} x={x} y={y} s={a.long ? 0.55 : 0.8} />
            </g>
          );
        })}
    </g>
  );
}

const VIEWS: Record<Scene['action'], (p: P) => ReactElement | null> = {
  slice: Knife, dice: Knife, chop: Knife, grate: Grate, crack: Crack, pour: Pour, add: Add, stir: Stir, whisk: (p) => Stir({ ...p, whisk: true }), mash: Mash, spread: Spread, sprinkle: Sprinkle, flip: Flip,
  transfer: Transfer, cook: Cook, simmer: Simmer, bake: Bake, preheat: Preheat, microwave: Microwave, toast: Toast, blend: Blend, chill: Chill, drain: Drain, wrap: Wrap, dip: Dip, rest: Rest, still: Still,
};

const HEAT = new Set(['cook', 'simmer', 'flip']);

export function SceneView({ scene, t }: P) {
  const View = VIEWS[scene.action];
  return (
    <g>
      <Backdrop warm={HEAT.has(scene.action) ? 1 : 0} />
      <View scene={scene} t={clamp01(t)} />
    </g>
  );
}

/** The frame that best shows the action, used when nothing is moving. */
export const KEY_FRAME: Partial<Record<Scene['action'], number>> = { slice: 0.52, dice: 0.5, chop: 0.5, grate: 0.6, crack: 0.62, pour: 0.5, add: 0.55, stir: 0.5, whisk: 0.5, mash: 0.5, spread: 0.6, sprinkle: 0.5, flip: 0.5, transfer: 0.5, cook: 0.6, simmer: 0.5, bake: 0.6, preheat: 0.7, microwave: 0.6, toast: 0.5, blend: 0.5, chill: 0.3, drain: 0.4, wrap: 0.5, dip: 0.5, rest: 0.3, still: 0 };
