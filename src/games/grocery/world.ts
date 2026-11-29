import { COLS, REGISTERS, ROWS, SLOTS, solid, START, T, type Slot } from './layout';

/**
 * Grocery Quest movement: walking with collisions, tap-to-move paths, other shoppers, and what is in reach.
 * Pure functions on plain data; time comes in as `dt`.
 */
/** A slim collision circle, so walkers fit easily through the one-tile aisles. */
export const RADIUS = 11;
export const SPEED = 190; // world pixels per second
export type Dir = 'down' | 'up' | 'left' | 'right';

export interface Walker {
  x: number;
  y: number;
  dir: Dir;
  moving: boolean;
  /** Walking cycle, for the step animation. */
  stride: number;
}
export interface Shopper extends Walker {
  who: 'momo' | 'sunny' | 'bo';
  path: [number, number][];
  wait: number;
}
export interface World {
  time: number;
  seed: number;
  player: Walker;
  path: [number, number][];
  shoppers: Shopper[];
}

const center = (c: number, r: number): [number, number] => [c * T + T / 2, r * T + T / 2];
export const tileOf = (x: number, y: number): [number, number] => [Math.floor(x / T), Math.floor(y / T)];

function rand(w: World): number {
  let x = w.seed;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  w.seed = x >>> 0 || 1;
  return w.seed / 4294967296;
}

const FLOOR: [number, number][] = [];
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!solid(c, r)) FLOOR.push([c, r]);

export function startWorld(seed = 99): World {
  const w: World = { time: 0, seed, player: { x: START.x, y: START.y, dir: 'up', moving: false, stride: 0 }, path: [], shoppers: [] };
  const spots: [number, number][] = [[6, 3], [18, 7], [12, 11]];
  (['momo', 'sunny', 'bo'] as const).forEach((who, i) => {
    const [x, y] = center(...spots[i]!);
    w.shoppers.push({ who, x, y, dir: 'down', moving: false, stride: 0, path: [], wait: 1 + i });
  });
  return w;
}

/** True when a circle at (x, y) overlaps a solid tile. */
export function blocked(x: number, y: number, r = RADIUS): boolean {
  const c0 = Math.floor((x - r) / T);
  const c1 = Math.floor((x + r - 0.01) / T);
  const r0 = Math.floor((y - r) / T);
  const r1 = Math.floor((y + r - 0.01) / T);
  for (let rr = r0; rr <= r1; rr++) for (let cc = c0; cc <= c1; cc++) if (solid(cc, rr)) return true;
  return false;
}

/**
 * Moves a walker, sliding along walls and shelves instead of stopping dead. Two helpers make the aisles easy:
 * - Corner assist: pushing into the corner of a shelf glides you sideways into the open lane next to it.
 * - Lane centering: walking along an aisle gently centres you in it, so you don't scrape the shelves.
 */
export function walk(w: Walker, dx: number, dy: number, dt: number, speed = SPEED): Walker {
  const len = Math.hypot(dx, dy);
  if (len < 0.01) return { ...w, moving: false };
  const vx = (dx / len) * speed * dt;
  const vy = (dy / len) * speed * dt;
  const step = speed * dt;
  let { x, y } = w;
  const toward = (from: number, to: number, max: number) => from + Math.max(-max, Math.min(max, to - from));
  const blockedX = blocked(x + vx, y);
  if (!blockedX) x += vx;
  const blockedY = blocked(x, y + vy);
  if (!blockedY) y += vy;
  // Corner assist: blocked going up or down → line up with the nearest open column, then carry on.
  if (blockedY && Math.abs(vy) > 1e-6 && Math.abs(dy) >= Math.abs(dx) * 0.5) {
    const col = Math.floor(x / T) * T + T / 2;
    for (const cx of [col, col - T, col + T].sort((a, b) => Math.abs(a - x) - Math.abs(b - x))) {
      if (Math.abs(cx - x) > T * 0.7 || blocked(cx, y + Math.sign(vy) * T * 0.6)) continue;
      const nx = toward(x, cx, step);
      if (!blocked(nx, y)) x = nx;
      break;
    }
  }
  // Corner assist: blocked going left or right → line up with the nearest open row.
  if (blockedX && Math.abs(vx) > 1e-6 && Math.abs(dx) >= Math.abs(dy) * 0.5) {
    const row = Math.floor(y / T) * T + T / 2;
    for (const cy of [row, row - T, row + T].sort((a, b) => Math.abs(a - y) - Math.abs(b - y))) {
      if (Math.abs(cy - y) > T * 0.7 || blocked(x + Math.sign(vx) * T * 0.6, cy)) continue;
      const ny = toward(y, cy, step);
      if (!blocked(x, ny)) y = ny;
      break;
    }
  }
  // Lane centering: in a one-tile aisle (shelves on both sides), drift to the middle while walking along it.
  if (Math.abs(dx) > Math.abs(dy) * 2) {
    const [c, r] = tileOf(x, y);
    if (solid(c, r - 1) && solid(c, r + 1)) {
      const ny = toward(y, r * T + T / 2, step * 0.35);
      if (!blocked(x, ny)) y = ny;
    }
  } else if (Math.abs(dy) > Math.abs(dx) * 2) {
    const [c, r] = tileOf(x, y);
    if (solid(c - 1, r) && solid(c + 1, r)) {
      const nx = toward(x, c * T + T / 2, step * 0.35);
      if (!blocked(nx, y)) x = nx;
    }
  }
  const dir: Dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
  const moved = Math.hypot(x - w.x, y - w.y);
  return { x, y, dir, moving: moved > 0.01, stride: w.stride + moved / 22 };
}

/** Shortest walk between two floor tiles (breadth-first search on the grid). Empty if there is no way. */
export function findPath(from: [number, number], to: [number, number]): [number, number][] {
  if (solid(...to)) return [];
  const key = (c: number, r: number) => r * COLS + c;
  const prev = new Map<number, number>();
  const queue: [number, number][] = [from];
  prev.set(key(...from), -1);
  while (queue.length) {
    const [c, r] = queue.shift()!;
    if (c === to[0] && r === to[1]) break;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nc = c + dc;
      const nr = r + dr;
      if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS || solid(nc, nr) || prev.has(key(nc, nr))) continue;
      prev.set(key(nc, nr), key(c, r));
      queue.push([nc, nr]);
    }
  }
  if (!prev.has(key(...to))) return [];
  const out: [number, number][] = [];
  for (let k = key(...to); k !== -1; k = prev.get(k)!) out.unshift([k % COLS, Math.floor(k / COLS)]);
  return out.slice(1).map(([c, r]) => center(c, r));
}

/**
 * Where to walk when the player taps a spot. A shelf or register sends the player to the floor tile in front of it.
 * Returns the floor tile, or null if nothing is reachable.
 */
export function standingSpot(x: number, y: number): [number, number] | null {
  const [c, r] = tileOf(x, y);
  if (!solid(c, r)) return [c, r];
  for (const [dc, dr] of [[0, 1], [0, -1], [-1, 0], [1, 0]] as const) if (!solid(c + dc, r + dr)) return [c + dc, r + dr];
  return null;
}

export function goTo(w: World, x: number, y: number): World {
  const to = standingSpot(x, y);
  if (!to) return w;
  const path = findPath(tileOf(w.player.x, w.player.y), to);
  // The last step lands where the player tapped (within that tile), not just the tile's middle.
  if (path.length && !solid(...tileOf(x, y))) path[path.length - 1] = [x, y];
  return { ...w, path };
}

export interface StepInput {
  dx: number;
  dy: number;
}

export function stepWorld(prev: World, input: StepInput, dt: number): World {
  const w: World = { ...prev, path: prev.path, shoppers: prev.shoppers.map((s) => ({ ...s })) };
  w.time += Math.min(0.05, dt);
  dt = Math.min(0.05, dt);
  if (Math.hypot(input.dx, input.dy) > 0.1) {
    w.path = [];
    w.player = walk(w.player, input.dx, input.dy, dt);
  } else if (w.path.length) {
    const [tx, ty] = w.path[0]!;
    const dist = Math.hypot(tx - w.player.x, ty - w.player.y);
    if (dist < 4) w.path = w.path.slice(1);
    else w.player = walk(w.player, tx - w.player.x, ty - w.player.y, Math.min(dt, dist / SPEED));
    if (!w.path.length) w.player = { ...w.player, moving: false };
  } else w.player = { ...w.player, moving: false };

  // Other shoppers wander between floor tiles. They are scenery: nobody bumps into anybody.
  for (const s of w.shoppers) {
    if (s.path.length) {
      const [tx, ty] = s.path[0]!;
      const dist = Math.hypot(tx - s.x, ty - s.y);
      if (dist < 3) s.path = s.path.slice(1);
      else Object.assign(s, walk(s, tx - s.x, ty - s.y, Math.min(dt, dist / 90), 90));
      if (!s.path.length) {
        s.moving = false;
        s.wait = 1.5 + rand(w) * 3;
      }
    } else if ((s.wait -= dt) <= 0) {
      const dest = FLOOR[Math.floor(rand(w) * FLOOR.length)]!;
      s.path = findPath(tileOf(s.x, s.y), dest).slice(0, 14);
      if (!s.path.length) s.wait = 1;
    }
  }
  return w;
}

/** The middle of a product on its shelf, in world pixels. */
export const slotPoint = (s: Slot): [number, number] => [s.c * T + (s.side ? 0.72 : 0.28) * T, s.r * T + T / 2];

/**
 * The product the player can reach. Generous on purpose: a shelf right above or below, or one row further across
 * the two-tile aisle (with nothing in between), and up to a tile sideways. The shelf you face and the closest
 * product win.
 */
export function slotInReach(p: Walker, slots: readonly Slot[] = SLOTS): Slot | null {
  const [pc, pr] = tileOf(p.x, p.y);
  let best: Slot | null = null;
  let bestD = Infinity;
  for (const s of slots) {
    const rows = Math.abs(s.r - pr);
    if (s.c < pc - 2 || s.c > pc + 2 || rows < 1 || rows > 2) continue;
    if (rows === 2 && solid(s.c, (s.r + pr) / 2)) continue;
    const [sx, sy] = slotPoint(s);
    const facing = (s.r < pr && p.dir === 'up') || (s.r > pr && p.dir === 'down') ? 0 : 40;
    const d = Math.abs(sx - p.x) + Math.abs(sy - p.y) * 0.35 + facing;
    if (Math.abs(sx - p.x) < T * 1.05 && d < bestD) {
      best = s;
      bestD = d;
    }
  }
  return best;
}

/** True when this particular product is within the player's (generous) reach. */
export function canReach(p: Walker, s: Slot): boolean {
  const [pc, pr] = tileOf(p.x, p.y);
  const rows = Math.abs(s.r - pr);
  if (s.c < pc - 2 || s.c > pc + 2 || rows < 1 || rows > 2) return false;
  if (rows === 2 && solid(s.c, (s.r + pr) / 2)) return false;
  return Math.abs(slotPoint(s)[0] - p.x) < T * 1.05;
}

export const registerInReach =(p: Walker) => REGISTERS.some(([c, r]) => Math.hypot(c * T + T / 2 - p.x, r * T + T / 2 - p.y) < T * 1.35);
