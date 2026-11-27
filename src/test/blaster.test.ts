import { describe, expect, it } from 'vitest';
import { FOOD_BY_ID } from '../foods/foods';
import { amount, per100 } from '../foods/helpers';
import { factFor, getMission, MISSIONS } from '../games/blaster/missions';
import { H, MODE_INFO, PLAYER_Y, startBlaster, step, W, type BlasterState, type Input } from '../games/blaster/model';
import { REGISTRY } from '../progress/registry';

const idle: Input = { left: false, right: false, fire: false, aimX: null };
const run = (s: BlasterState, seconds: number, input: (s: BlasterState) => Input = () => idle) => {
  let x = s;
  for (let t = 0; t < seconds && !x.over; t += 1 / 60) x = step(x, input(x), 1 / 60);
  return x;
};
/** Aims at the lowest target of the wanted kind and fires: a simple, perfect player. */
const aimAt = (wantRight: boolean) => (s: BlasterState): Input => {
  const t = [...s.targets].filter((x) => (x.right || !!x.power) === wantRight && x.y > 0).sort((a, b) => b.y - a.y)[0];
  return { ...idle, aimX: t ? t.x : null, fire: !!t && Math.abs(t.x - s.player.x) < 8 };
};

describe('Snack Blaster missions', () => {
  it('every mission has real foods, several targets and several others, worked out from USDA data', () => {
    for (const m of MISSIONS) {
      for (const f of m.foods) expect(FOOD_BY_ID.has(f), `${m.id} ${f}`).toBe(true);
      expect(new Set(m.foods).size, m.id).toBe(m.foods.length);
      expect(m.foods.filter(m.right).length, m.id).toBeGreaterThanOrEqual(4);
      expect(m.foods.filter((f) => !m.right(f)).length, m.id).toBeGreaterThanOrEqual(4);
      expect(REGISTRY.blasterLevels).toContain(m.id);
      expect(REGISTRY.blasterLevels).toContain('mixed-hard');
    }
  });
  it('targets agree with the numbers the lessons teach', () => {
    const m = (id: string) => getMission(id)!;
    expect(m('protein').right('lentils')).toBe(true);
    expect(m('protein').right('apple')).toBe(false);
    expect(m('fiber').right('lentils')).toBe(true);
    expect(m('fiber').right('milk')).toBe(false);
    expect(m('low-sodium').right('apple')).toBe(true);
    expect(m('low-sodium').right('pretzels')).toBe(false);
    for (const f of m('low-sodium').foods) expect(m('low-sodium').right(f)).toBe(amount(f, 'sodium') <= 115);
    for (const f of m('juicy').foods) expect(m('juicy').right(f)).toBe(per100(f, 'water') >= 85);
    expect(factFor(m('fiber'), 'lentils')).toBe('Lentils: 7.8 g fiber');
    expect(factFor(m('juicy'), 'cucumber')).toBe('Cucumber: 95.2% water');
  });
});

describe('Snack Blaster play', () => {
  const fiber = [getMission('fiber')!];
  it('is repeatable: the same seed and input give the same game', () => {
    const a = run(startBlaster(MISSIONS.slice(0, 3), 'normal', 7), 40, aimAt(true));
    const b = run(startBlaster(MISSIONS.slice(0, 3), 'normal', 7), 40, aimAt(true));
    expect(a.score).toBe(b.score);
    expect(a.targets.map((t) => t.food)).toEqual(b.targets.map((t) => t.food));
  });
  it('something fun happens in the first seconds: a gentle first wave of mostly targets', () => {
    const s = run(startBlaster(fiber, 'easy', 3), 1);
    expect(s.wave).toBe(1);
    expect(s.targets.filter((t) => t.right).length).toBe(4);
    const played = run(startBlaster(fiber, 'easy', 3), 12, aimAt(true));
    expect(played.hits).toBeGreaterThanOrEqual(3);
  });
  it('waves change formation, the target rotates in mixed play, and every fourth wave is golden', () => {
    let s = startBlaster(MISSIONS.slice(0, 5), 'normal', 21);
    const formations = new Set<string>();
    const targets = new Set<string>();
    let golden = 0;
    for (let t = 0; t < 240 && !s.over; t += 1 / 60) {
      s = step(s, aimAt(true)(s), 1 / 60);
      for (const e of s.events) if (e.type === 'wave') {
        targets.add(e.mission.id);
        if (e.bonus) golden++;
      }
      if (s.targets[0]) formations.add(s.targets[0].formation);
      if (s.hearts !== null && s.hearts < 2) s = { ...s, hearts: 5 };
    }
    expect(formations.size).toBeGreaterThanOrEqual(3);
    expect(targets.size).toBeGreaterThanOrEqual(2);
    expect(golden).toBeGreaterThanOrEqual(1);
  });
  it('a careful player finishes an easy round with stars, and found foods match their target', () => {
    const s = run(startBlaster(fiber, 'easy', 3), 200, aimAt(true));
    expect(s.over).toBe(true);
    expect(s.time).toBeGreaterThanOrEqual(MODE_INFO.easy.seconds! - 0.1);
    expect(s.hits).toBeGreaterThan(15);
    expect(s.bestCombo).toBeGreaterThanOrEqual(3);
    for (const f of s.found) expect(getMission(f.mission)!.right(f.food)).toBe(true);
  });
  it('difficulties really differ: easy has no hearts and assists aim; hard is endless and loses hearts', () => {
    expect(MODE_INFO.easy.hearts).toBeNull();
    expect(MODE_INFO.easy.assist).toBeGreaterThan(MODE_INFO.hard.assist);
    expect(MODE_INFO.hard.seconds).toBeNull();
    const hard = run(startBlaster(fiber, 'hard', 9), 120, aimAt(false));
    expect(hard.hearts).toBe(0);
    expect(hard.over).toBe(true);
    const easy = run(startBlaster(fiber, 'easy', 9), 60, aimAt(false));
    expect(easy.hearts).toBeNull();
    expect(easy.over).toBe(false);
  });
  it('missing snacks is never punished', () => {
    const s = run(startBlaster(fiber, 'hard', 4), 30);
    expect(s.hearts).toBe(3);
    expect(s.score).toBe(0);
  });
  it('stays stable for a 20-minute hard session: bounded lists, no runaway numbers', () => {
    let s = startBlaster(MISSIONS.slice(0, 5), 'hard', 11);
    let sweep = 0;
    for (let t = 0; t < 20 * 60; t += 1 / 30) {
      sweep += 1 / 30;
      s = step(s, { left: false, right: false, fire: true, aimX: (Math.sin(sweep) * 0.5 + 0.5) * W }, 1 / 30);
      if (s.over) s = { ...s, over: false, hearts: 3 };
      expect(s.shots.length).toBeLessThanOrEqual(30);
      expect(s.targets.length).toBeLessThanOrEqual(16);
      expect(s.particles.length).toBeLessThanOrEqual(260);
      expect(s.popups.length).toBeLessThanOrEqual(10);
    }
    for (const t of s.targets) expect(Number.isFinite(t.x) && Number.isFinite(t.y)).toBe(true);
    expect(s.wave).toBeGreaterThan(20);
    expect(PLAYER_Y).toBeLessThan(H);
    expect(Number.isFinite(s.score)).toBe(true);
  });
});

describe('Snack Blaster pacing', () => {
  it('keeps the screen busy: no empty stretch over 2.5 seconds in the first 30, on any difficulty', () => {
    for (const mode of ['easy', 'normal', 'hard'] as const) {
      let s = startBlaster(MISSIONS, mode, 4242);
      let gap = 0;
      let maxGap = 0;
      for (let t = 0; t < 30 && !s.over; t += 1 / 60) {
        s = step(s, aimAt(true)(s), 1 / 60);
        gap = s.targets.some((x) => x.y > 0) ? 0 : gap + 1 / 60;
        maxGap = Math.max(maxGap, gap);
      }
      expect(maxGap, mode).toBeLessThan(2.5);
      expect(s.hits, mode).toBeGreaterThanOrEqual(15);
    }
  });
});
