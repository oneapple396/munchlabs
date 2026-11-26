import { factFor, type Mission } from './missions';

/**
 * Snack Blaster rules, with no drawing code: `step` moves the world forward by `dt` seconds.
 * Randomness comes from a seeded generator kept in the state, so a whole game can be replayed in tests.
 */
export const W = 400;
export const H = 600;
export const PLAYER_Y = H - 62;
export const SHOT_SPEED = 620;
export const FIRE_GAP = 0.26;
export const TARGET_R = 27;
export const SHOT_R = 7;
const MAX = { shots: 30, targets: 14, particles: 260, popups: 10 };

export type BlasterMode = 'relaxed' | 'challenge' | 'endless';
export const MODE_INFO: Record<BlasterMode, { name: string; about: string; speed: number; hearts: number | null; seconds: number | null }> = {
  relaxed: { name: 'Relaxed', about: 'Slow snacks, no hearts to lose. 90 seconds.', speed: 0.62, hearts: null, seconds: 90 },
  challenge: { name: 'Challenge', about: 'Faster snacks. Wrong hits cost a heart. 60 seconds.', speed: 1, hearts: 3, seconds: 60 },
  endless: { name: 'Endless', about: 'It keeps getting faster. Play until 3 wrong hits.', speed: 0.8, hearts: 3, seconds: null },
};

export type Pattern = 'drift' | 'zig' | 'swoop' | 'bob';
export interface Target {
  id: number;
  /** A food id, or null for a power-up star. */
  food: string | null;
  right: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  pattern: Pattern;
  phase: number;
  age: number;
  power?: PowerKind;
}
export type PowerKind = 'triple' | 'slow';
export interface Shot {
  x: number;
  y: number;
  vx: number;
  vy: number;
}
export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}
export interface Popup {
  x: number;
  y: number;
  text: string;
  good: boolean;
  life: number;
}
export type BlasterEvent = { type: 'shoot' } | { type: 'right'; food: string; text: string; combo: number } | { type: 'wrong'; food: string; text: string } | { type: 'power'; kind: PowerKind } | { type: 'over' };

export interface BlasterState {
  mission: Mission;
  mode: BlasterMode;
  time: number;
  seed: number;
  player: { x: number; cool: number; recoil: number };
  shots: Shot[];
  targets: Target[];
  particles: Particle[];
  popups: Popup[];
  score: number;
  combo: number;
  bestCombo: number;
  hits: number;
  wrongs: number;
  hearts: number | null;
  power: { kind: PowerKind; until: number } | null;
  spawnIn: number;
  nextId: number;
  over: boolean;
  /** Foods hit correctly, for the end screen. */
  found: string[];
  events: BlasterEvent[];
}
export interface Input {
  left: boolean;
  right: boolean;
  fire: boolean;
  /** Where a finger or mouse is pointing, in world units, or null. The cannon glides there. */
  aimX: number | null;
}

/** xorshift32: small, fast and repeatable. Returns [0, 1). */
function rand(s: BlasterState): number {
  let x = s.seed;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  s.seed = x >>> 0 || 1;
  return s.seed / 4294967296;
}
const pick = <T>(s: BlasterState, list: readonly T[]): T => list[Math.floor(rand(s) * list.length)]!;

export function startBlaster(mission: Mission, mode: BlasterMode, seed = 12345): BlasterState {
  return {
    mission,
    mode,
    time: 0,
    seed: seed >>> 0 || 1,
    player: { x: W / 2, cool: 0, recoil: 0 },
    shots: [],
    targets: [],
    particles: [],
    popups: [],
    score: 0,
    combo: 0,
    bestCombo: 0,
    hits: 0,
    wrongs: 0,
    hearts: MODE_INFO[mode].hearts,
    power: null,
    spawnIn: 0.4,
    nextId: 1,
    over: false,
    found: [],
    events: [],
  };
}

/** How fast things move now. Endless speeds up slowly, to at most twice as fast. */
export function speedOf(s: BlasterState): number {
  const base = MODE_INFO[s.mode].speed;
  const ramp = s.mode === 'endless' ? Math.min(2, 1 + s.time / 120) : 1;
  const slow = s.power?.kind === 'slow' ? 0.5 : 1;
  return base * ramp * slow;
}
export const timeLeft = (s: BlasterState) => {
  const total = MODE_INFO[s.mode].seconds;
  return total === null ? null : Math.max(0, total - s.time);
};

/** 1 to 3 stars from correct hits. Relaxed always earns at least one for finishing. */
export function starsFor(s: BlasterState): number {
  return s.hits >= 18 ? 3 : s.hits >= 10 ? 2 : 1;
}

function spawn(s: BlasterState) {
  if (s.targets.length >= MAX.targets) return;
  const power = rand(s) < 0.06;
  const rightFoods = s.mission.foods.filter((f) => s.mission.right(f));
  const otherFoods = s.mission.foods.filter((f) => !s.mission.right(f));
  const right = !power && rand(s) < 0.55;
  const food = power ? null : right ? pick(s, rightFoods) : pick(s, otherFoods);
  const pattern = pick<Pattern>(s, ['drift', 'drift', 'zig', 'swoop', 'bob']);
  const fromLeft = rand(s) < 0.5;
  const t: Target = {
    id: s.nextId++,
    food,
    right,
    pattern,
    phase: rand(s) * Math.PI * 2,
    age: 0,
    x: pattern === 'swoop' ? (fromLeft ? -TARGET_R : W + TARGET_R) : TARGET_R + rand(s) * (W - 2 * TARGET_R),
    y: pattern === 'swoop' ? 60 + rand(s) * 120 : -TARGET_R,
    vx: pattern === 'swoop' ? (fromLeft ? 90 : -90) : 0,
    vy: pattern === 'bob' ? 34 : pattern === 'swoop' ? 22 : 58 + rand(s) * 26,
  };
  if (power) t.power = rand(s) < 0.5 ? 'triple' : 'slow';
  s.targets.push(t);
}

function burst(s: BlasterState, x: number, y: number, color: string, n: number) {
  for (let i = 0; i < n; i++) {
    const a = rand(s) * Math.PI * 2;
    const v = 60 + rand(s) * 170;
    s.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0.5 + rand(s) * 0.4, color, size: 3 + rand(s) * 4 });
  }
  if (s.particles.length > MAX.particles) s.particles.splice(0, s.particles.length - MAX.particles);
}

function popup(s: BlasterState, x: number, y: number, text: string, good: boolean) {
  s.popups.push({ x: Math.min(W - 70, Math.max(70, x)), y, text, good, life: 1.6 });
  if (s.popups.length > MAX.popups) s.popups.shift();
}

/** Moves the game forward. Returns a new state; the old one is not changed. */
export function step(prev: BlasterState, input: Input, dtIn: number): BlasterState {
  if (prev.over) return prev;
  const dt = Math.min(0.05, Math.max(0, dtIn));
  const s: BlasterState = {
    ...prev,
    player: { ...prev.player },
    shots: prev.shots.map((x) => ({ ...x })),
    targets: prev.targets.map((x) => ({ ...x })),
    particles: prev.particles.map((x) => ({ ...x })),
    popups: prev.popups.map((x) => ({ ...x })),
    found: prev.found,
    events: [],
  };
  s.time += dt;
  const speed = speedOf(s);
  if (s.power && s.time >= s.power.until) s.power = null;

  // Cannon: keys move it; a pointer pulls it smoothly.
  const p = s.player;
  const move = 330 * dt;
  if (input.aimX !== null) p.x += Math.max(-move * 1.4, Math.min(move * 1.4, input.aimX - p.x));
  if (input.left) p.x -= move;
  if (input.right) p.x += move;
  p.x = Math.max(28, Math.min(W - 28, p.x));
  p.cool = Math.max(0, p.cool - dt);
  p.recoil = Math.max(0, p.recoil - dt * 6);
  if (input.fire && p.cool === 0 && s.shots.length < MAX.shots) {
    const spread = s.power?.kind === 'triple' ? [-0.22, 0, 0.22] : [0];
    for (const a of spread) s.shots.push({ x: p.x, y: PLAYER_Y - 26, vx: Math.sin(a) * SHOT_SPEED, vy: -Math.cos(a) * SHOT_SPEED });
    p.cool = FIRE_GAP;
    p.recoil = 1;
    s.events.push({ type: 'shoot' });
  }

  // Shots fly up and leave the screen.
  for (const sh of s.shots) {
    sh.x += sh.vx * dt;
    sh.y += sh.vy * dt;
  }
  s.shots = s.shots.filter((sh) => sh.y > -20 && sh.x > -20 && sh.x < W + 20);

  // Targets follow their pattern. Ones that float away simply leave: missing is never punished.
  for (const t of s.targets) {
    t.age += dt;
    if (t.pattern === 'zig') t.x += Math.cos(t.age * 2.2 + t.phase) * 70 * dt * speed;
    if (t.pattern === 'bob') t.x += Math.sin(t.age * 1.4 + t.phase) * 90 * dt * speed;
    if (t.pattern === 'swoop') t.vy += 14 * dt;
    t.x += t.vx * dt * speed;
    t.y += t.vy * dt * speed;
    if (t.pattern !== 'swoop') t.x = Math.max(TARGET_R, Math.min(W - TARGET_R, t.x));
  }
  s.targets = s.targets.filter((t) => t.y < H + TARGET_R && t.x > -TARGET_R * 2 && t.x < W + TARGET_R * 2);

  // Hits.
  for (const sh of s.shots) {
    const t = s.targets.find((x) => (x.x - sh.x) ** 2 + (x.y - sh.y) ** 2 <= (TARGET_R + SHOT_R) ** 2);
    if (!t) continue;
    sh.y = -999;
    s.targets = s.targets.filter((x) => x !== t);
    if (t.power) {
      s.power = { kind: t.power, until: s.time + (t.power === 'triple' ? 8 : 6) };
      burst(s, t.x, t.y, '#FFD166', 22);
      popup(s, t.x, t.y, t.power === 'triple' ? 'Triple shot!' : 'Slow motion!', true);
      s.events.push({ type: 'power', kind: t.power });
    } else if (t.right) {
      s.combo++;
      s.bestCombo = Math.max(s.bestCombo, s.combo);
      s.hits++;
      s.score += 10 * Math.min(5, s.combo);
      if (!s.found.includes(t.food!)) s.found = [...s.found, t.food!];
      const text = factFor(s.mission, t.food!);
      burst(s, t.x, t.y, s.mission.color, 18);
      popup(s, t.x, t.y, text, true);
      s.events.push({ type: 'right', food: t.food!, text, combo: s.combo });
    } else {
      s.combo = 0;
      s.wrongs++;
      if (s.hearts !== null) s.hearts = Math.max(0, s.hearts - 1);
      const text = factFor(s.mission, t.food!);
      burst(s, t.x, t.y, '#9AA6C2', 8);
      popup(s, t.x, t.y, text, false);
      s.events.push({ type: 'wrong', food: t.food!, text });
    }
  }
  s.shots = s.shots.filter((sh) => sh.y > -20);

  // Particles and popups fade.
  for (const q of s.particles) {
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.vy += 260 * dt;
    q.life -= dt;
  }
  s.particles = s.particles.filter((q) => q.life > 0);
  for (const q of s.popups) {
    q.y -= 26 * dt;
    q.life -= dt;
  }
  s.popups = s.popups.filter((q) => q.life > 0);

  // New snacks.
  s.spawnIn -= dt * speed;
  if (s.spawnIn <= 0) {
    spawn(s);
    s.spawnIn = 1.05 + rand(s) * 0.5;
  }

  const left = timeLeft(s);
  if ((left !== null && left <= 0) || s.hearts === 0) {
    s.over = true;
    s.events.push({ type: 'over' });
  }
  return s;
}
