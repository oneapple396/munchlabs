import { factFor, type Mission } from './missions';

/**
 * Snack Blaster rules, with no drawing code: `step` moves the world forward by `dt` seconds.
 * Randomness comes from a seeded generator kept in the state, so a whole game can be replayed in tests.
 *
 * 2C structure: snacks arrive in waves, each wave in a formation (line, V, sweep, orbit or rain). The
 * target can change every two waves, and every fourth wave is a golden bonus wave in which every snack is
 * a target. The first wave arrives almost at once and is gentle, so something fun happens in seconds.
 */
export const W = 400;
export const H = 600;
export const PLAYER_Y = H - 62;
export const SHOT_SPEED = 640;
export const FIRE_GAP = 0.22;
export const TARGET_R = 27;
export const SHOT_R = 7;
const MAX = { shots: 30, targets: 16, particles: 260, popups: 10, rings: 12 };

export type BlasterMode = 'easy' | 'normal' | 'hard';
export const MODE_INFO: Record<BlasterMode, { name: string; about: string; speed: number; hearts: number | null; seconds: number | null; assist: number }> = {
  easy: { name: 'Easy', about: 'Slow snacks, no hearts, shots help aim.', speed: 0.6, hearts: null, seconds: 90, assist: 0.6 },
  normal: { name: 'Normal', about: 'Faster formations. Five hearts.', speed: 0.85, hearts: 5, seconds: 120, assist: 0.25 },
  hard: { name: 'Hard', about: 'Endless and speeding up. Three hearts.', speed: 1.05, hearts: 3, seconds: null, assist: 0 },
};

export type Formation = 'line' | 'v' | 'sweep' | 'orbit' | 'rain';
export interface Target {
  id: number;
  /** A food id, or null for a power-up star. */
  food: string | null;
  right: boolean;
  x: number;
  y: number;
  /** Where the formation puts this snack, relative to the formation's centre. */
  ox: number;
  oy: number;
  formation: Formation;
  phase: number;
  age: number;
  power?: PowerKind;
  /** Rain snacks fall on their own. */
  vy: number;
  /** Once every target in a wave is hit, the rest float away so the next wave comes quickly. */
  leaving?: boolean;
}
export type PowerKind = 'triple' | 'slow' | 'big';
export interface Shot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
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
export interface Ring {
  x: number;
  y: number;
  life: number;
  color: string;
}
export type BlasterEvent =
  | { type: 'shoot' }
  | { type: 'right'; food: string; text: string; combo: number }
  | { type: 'wrong'; food: string; text: string }
  | { type: 'power'; kind: PowerKind }
  | { type: 'wave'; wave: number; bonus: boolean; mission: Mission; changed: boolean }
  | { type: 'over' };

export interface BlasterState {
  /** Missions the target can rotate through. One mission = it never changes. */
  pool: Mission[];
  mission: Mission;
  mode: BlasterMode;
  time: number;
  seed: number;
  player: { x: number; cool: number; recoil: number };
  shots: Shot[];
  targets: Target[];
  particles: Particle[];
  popups: Popup[];
  rings: Ring[];
  /** Screen shake left, in seconds (drawing ignores it when motion is reduced). */
  shake: number;
  score: number;
  combo: number;
  bestCombo: number;
  hits: number;
  wrongs: number;
  hearts: number | null;
  power: { kind: PowerKind; until: number } | null;
  wave: number;
  bonus: boolean;
  /** Seconds until the next wave starts (a short breather between waves). */
  nextWaveIn: number;
  /** Formation centre and motion clock for the current wave. */
  fx: number;
  fy: number;
  nextId: number;
  over: boolean;
  /** Foods hit correctly, for the end screen. */
  found: { food: string; mission: string }[];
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

export function startBlaster(pool: Mission[], mode: BlasterMode, seed = 12345): BlasterState {
  return {
    pool,
    mission: pool[0]!,
    mode,
    time: 0,
    seed: seed >>> 0 || 1,
    player: { x: W / 2, cool: 0, recoil: 0 },
    shots: [],
    targets: [],
    particles: [],
    popups: [],
    rings: [],
    shake: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    hits: 0,
    wrongs: 0,
    hearts: MODE_INFO[mode].hearts,
    power: null,
    wave: 0,
    bonus: false,
    nextWaveIn: 0.3,
    fx: W / 2,
    fy: -60,
    nextId: 1,
    over: false,
    found: [],
    events: [],
  };
}

/** How fast things move now. Hard speeds up slowly, to at most 1.8 times. */
export function speedOf(s: BlasterState): number {
  const base = MODE_INFO[s.mode].speed;
  const ramp = s.mode === 'hard' ? Math.min(1.8, 1 + s.wave * 0.05) : Math.min(1.25, 1 + s.wave * 0.025);
  const slow = s.power?.kind === 'slow' ? 0.5 : 1;
  return base * ramp * slow;
}
export const timeLeft = (s: BlasterState) => {
  const total = MODE_INFO[s.mode].seconds;
  return total === null ? null : Math.max(0, total - s.time);
};

/** 1 to 3 stars from correct hits. */
export const starsFor = (s: BlasterState) => (s.hits >= 30 ? 3 : s.hits >= 15 ? 2 : 1);

const FORMATIONS: Formation[] = ['line', 'v', 'sweep', 'orbit', 'rain'];

/** Offsets of each snack in a formation of n. */
function layout(f: Formation, n: number): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const k = i - (n - 1) / 2;
    if (f === 'line' || f === 'sweep') out.push([k * 62, 0]);
    else if (f === 'v') out.push([k * 56, Math.abs(k) * -40]);
    else if (f === 'orbit') out.push([Math.cos((i / n) * Math.PI * 2) * 90, Math.sin((i / n) * Math.PI * 2) * 90]);
    else out.push([0, 0]);
  }
  return out;
}

function startWave(s: BlasterState) {
  s.wave++;
  s.bonus = s.wave % 4 === 0;
  // The target changes every two waves when there is more than one mission to rotate through.
  const before = s.mission;
  if (s.pool.length > 1 && s.wave > 1 && (s.wave - 1) % 2 === 0) {
    const others = s.pool.filter((m) => m.id !== s.mission.id);
    s.mission = pick(s, others);
  }
  const f: Formation = s.wave === 1 ? 'line' : s.bonus ? 'sweep' : pick(s, FORMATIONS);
  const n = s.wave === 1 ? 5 : f === 'orbit' ? 6 : f === 'rain' ? 8 : 5 + Math.floor(rand(s) * 3);
  const rightFoods = s.mission.foods.filter((x) => s.mission.right(x));
  const otherFoods = s.mission.foods.filter((x) => !s.mission.right(x));
  s.fx = W / 2;
  s.fy = f === 'orbit' ? -100 : -40;
  const slots = layout(f, n);
  // The first wave is kind: four targets and one snack that isn't.
  const wrongSlot = s.wave === 1 ? 2 : -1;
  slots.forEach(([ox, oy], i) => {
    const power = !s.bonus && s.wave > 1 && rand(s) < 0.07;
    const right = s.bonus || (s.wave === 1 ? i !== wrongSlot : rand(s) < 0.55);
    const t: Target = {
      id: s.nextId++,
      food: power ? null : right ? pick(s, rightFoods) : pick(s, otherFoods),
      right: power ? false : right,
      x: f === 'rain' ? 40 + rand(s) * (W - 80) : s.fx + ox,
      y: f === 'rain' ? -30 - i * 30 : s.fy + oy,
      ox,
      oy,
      formation: f,
      phase: rand(s) * Math.PI * 2,
      age: 0,
      vy: 60 + rand(s) * 30,
    };
    if (power) t.power = pick<PowerKind>(s, ['triple', 'slow', 'big']);
    s.targets.push(t);
  });
  if (s.targets.length > MAX.targets) s.targets.splice(0, s.targets.length - MAX.targets);
  s.events.push({ type: 'wave', wave: s.wave, bonus: s.bonus, mission: s.mission, changed: s.mission.id !== before.id || s.wave === 1 });
}

function burst(s: BlasterState, x: number, y: number, color: string, n: number) {
  for (let i = 0; i < n; i++) {
    const a = rand(s) * Math.PI * 2;
    const v = 60 + rand(s) * 180;
    s.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0.45 + rand(s) * 0.4, color, size: 3 + rand(s) * 5 });
  }
  if (s.particles.length > MAX.particles) s.particles.splice(0, s.particles.length - MAX.particles);
  s.rings.push({ x, y, life: 0.35, color });
  if (s.rings.length > MAX.rings) s.rings.shift();
}

function popup(s: BlasterState, x: number, y: number, text: string, good: boolean) {
  s.popups.push({ x: Math.min(W - 70, Math.max(70, x)), y, text, good, life: 1.5 });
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
    rings: prev.rings.map((x) => ({ ...x })),
    found: prev.found,
    events: [],
  };
  s.time += dt;
  s.shake = Math.max(0, s.shake - dt);
  const speed = speedOf(s);
  if (s.power && s.time >= s.power.until) s.power = null;

  // Cannon: keys move it; a pointer pulls it smoothly.
  const p = s.player;
  const move = 340 * dt;
  if (input.aimX !== null) p.x += Math.max(-move * 1.5, Math.min(move * 1.5, input.aimX - p.x));
  if (input.left) p.x -= move;
  if (input.right) p.x += move;
  p.x = Math.max(28, Math.min(W - 28, p.x));
  p.cool = Math.max(0, p.cool - dt);
  p.recoil = Math.max(0, p.recoil - dt * 6);
  if (input.fire && p.cool === 0 && s.shots.length < MAX.shots) {
    const spread = s.power?.kind === 'triple' ? [-0.2, 0, 0.2] : [0];
    const r = s.power?.kind === 'big' ? SHOT_R * 2.2 : SHOT_R;
    for (const a of spread) s.shots.push({ x: p.x, y: PLAYER_Y - 26, vx: Math.sin(a) * SHOT_SPEED, vy: -Math.cos(a) * SHOT_SPEED, r });
    p.cool = FIRE_GAP;
    p.recoil = 1;
    s.events.push({ type: 'shoot' });
  }

  // Shots fly up. Easy and Normal nudge a shot toward the nearest snack in front of it (aim assist).
  const assist = MODE_INFO[s.mode].assist;
  for (const sh of s.shots) {
    if (assist > 0) {
      const near = s.targets.filter((t) => t.y < sh.y && t.y > sh.y - 220 && Math.abs(t.x - sh.x) < 46).sort((a, b) => Math.abs(a.x - sh.x) - Math.abs(b.x - sh.x))[0];
      if (near) sh.vx += Math.sign(near.x - sh.x) * assist * 900 * dt;
    }
    sh.x += sh.vx * dt;
    sh.y += sh.vy * dt;
  }
  s.shots = s.shots.filter((sh) => sh.y > -20 && sh.x > -20 && sh.x < W + 20);

  // The formation moves as one; rain snacks fall on their own. Snacks that float away simply leave.
  // A new formation glides in quickly to where it can be played, then drifts at its own pace.
  const t0 = s.targets.find((t) => !t.leaving);
  const f = t0?.formation;
  if (f && f !== 'rain') {
    const entering = s.fy < (f === 'orbit' ? 120 : 70);
    s.fy += (entering ? 170 : f === 'orbit' ? 26 : f === 'sweep' ? 14 : 34) * speed * dt;
    if (f === 'sweep') s.fx = W / 2 + Math.sin(s.time * 0.9 * speed) * (W / 2 - 160);
    else s.fx = W / 2 + Math.sin(s.time * 0.6) * 40;
  }
  for (const t of s.targets) {
    t.age += dt;
    if (t.leaving) {
      t.y -= 320 * dt;
      continue;
    }
    if (t.formation === 'rain') {
      t.y += t.vy * speed * dt;
      t.x += Math.sin(t.age * 2 + t.phase) * 30 * dt;
    } else if (t.formation === 'orbit') {
      const a = Math.atan2(t.oy, t.ox) + t.age * 0.8 * speed;
      const r = Math.hypot(t.ox, t.oy);
      t.x = s.fx + Math.cos(a) * r;
      t.y = s.fy + Math.sin(a) * r;
    } else {
      t.x = s.fx + t.ox + Math.sin(t.age * 2 + t.phase) * 4;
      t.y = s.fy + t.oy + Math.cos(t.age * 2.4 + t.phase) * 3;
    }
  }
  s.targets = s.targets.filter((t) => t.y < H + TARGET_R * 2 && t.y > -TARGET_R * 3 - (t.leaving ? 0 : 900));

  // Hits.
  for (const sh of s.shots) {
    const t = s.targets.find((x) => !x.leaving && (x.x - sh.x) ** 2 + (x.y - sh.y) ** 2 <= (TARGET_R + sh.r) ** 2);
    if (!t) continue;
    sh.y = -999;
    s.targets = s.targets.filter((x) => x !== t);
    if (t.power) {
      s.power = { kind: t.power, until: s.time + 7 };
      burst(s, t.x, t.y, '#FFD166', 24);
      popup(s, t.x, t.y, t.power === 'triple' ? 'Triple shot!' : t.power === 'slow' ? 'Slow motion!' : 'Big shots!', true);
      s.events.push({ type: 'power', kind: t.power });
    } else if (t.right) {
      s.combo++;
      s.bestCombo = Math.max(s.bestCombo, s.combo);
      s.hits++;
      const mult = Math.min(5, 1 + Math.floor(s.combo / 3));
      s.score += 10 * mult * (s.bonus ? 2 : 1);
      if (!s.found.some((x) => x.food === t.food && x.mission === s.mission.id)) s.found = [...s.found, { food: t.food!, mission: s.mission.id }];
      const text = s.bonus ? `+${10 * mult * 2}` : factFor(s.mission, t.food!);
      burst(s, t.x, t.y, s.mission.color, 20);
      s.shake = 0.12;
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

  // Effects fade.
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
  for (const r of s.rings) r.life -= dt;
  s.rings = s.rings.filter((r) => r.life > 0);

  // Every target hit: the others float away and the next wave comes sooner.
  if (s.targets.length && !s.targets.some((t) => t.right && !t.leaving)) for (const t of s.targets) t.leaving = true;

  // Next wave once this one is cleared (the rest may still be floating away) or has gone: a short breather, no long wait.
  if (!s.targets.some((t) => !t.leaving)) {
    s.nextWaveIn -= dt;
    if (s.nextWaveIn <= 0) {
      startWave(s);
      s.nextWaveIn = 0.8;
    }
  }

  const left = timeLeft(s);
  if ((left !== null && left <= 0) || s.hearts === 0) {
    s.over = true;
    s.events.push({ type: 'over' });
  }
  return s;
}
