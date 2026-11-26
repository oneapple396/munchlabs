import { describe, expect, it } from 'vitest';
import { FOOD_BY_ID } from '../foods/foods';
import { amount, per100 } from '../foods/helpers';
import { factFor, getMission, MISSIONS } from '../games/blaster/missions';
import { H, MODE_INFO, PLAYER_Y, startBlaster, step, TARGET_R, W, type BlasterState, type Input } from '../games/blaster/model';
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
  it('is repeatable: the same seed and input give the same game', () => {
    const a = run(startBlaster(MISSIONS[0]!, 'relaxed', 7), 40, aimAt(true));
    const b = run(startBlaster(MISSIONS[0]!, 'relaxed', 7), 40, aimAt(true));
    expect(a.score).toBe(b.score);
    expect(a.targets.map((t) => t.food)).toEqual(b.targets.map((t) => t.food));
  });
  it('a careful player scores, builds combos, and finishes a relaxed round with stars', () => {
    const s = run(startBlaster(getMission('fiber')!, 'relaxed', 3), 200, aimAt(true));
    expect(s.over).toBe(true);
    expect(s.time).toBeGreaterThanOrEqual(MODE_INFO.relaxed.seconds! - 0.1);
    expect(s.hits).toBeGreaterThan(10);
    expect(s.wrongs).toBeLessThan(s.hits / 2); // snacks in the way can still be hit by accident
    expect(s.bestCombo).toBeGreaterThanOrEqual(3);
    expect(s.found.length).toBeGreaterThanOrEqual(3);
    for (const f of s.found) expect(getMission('fiber')!.right(f)).toBe(true);
  });
  it('relaxed mode has no hearts to lose; challenge wrong hits cost hearts and can end the round', () => {
    const relaxed = run(startBlaster(MISSIONS[1]!, 'relaxed', 9), 60, aimAt(false));
    expect(relaxed.hearts).toBeNull();
    expect(relaxed.wrongs).toBeGreaterThan(0);
    expect(relaxed.over).toBe(false);
    const challenge = run(startBlaster(MISSIONS[1]!, 'challenge', 9), 60, aimAt(false));
    expect(challenge.hearts).toBe(0);
    expect(challenge.over).toBe(true);
  });
  it('missing snacks is never punished', () => {
    const s = run(startBlaster(MISSIONS[2]!, 'challenge', 4), 30);
    expect(s.hearts).toBe(3);
    expect(s.score).toBe(0);
  });
  it('stays stable for a 20-minute endless session: bounded lists, no runaway numbers', () => {
    let s = startBlaster(MISSIONS[3]!, 'endless', 11);
    let sweep = 0;
    for (let t = 0; t < 20 * 60; t += 1 / 30) {
      sweep += 1 / 30;
      s = step(s, { left: false, right: false, fire: true, aimX: (Math.sin(sweep) * 0.5 + 0.5) * W }, 1 / 30);
      if (s.over) s = { ...s, over: false, hearts: 3 }; // keep playing to stress the loop
      expect(s.shots.length).toBeLessThanOrEqual(30);
      expect(s.targets.length).toBeLessThanOrEqual(14);
      expect(s.particles.length).toBeLessThanOrEqual(260);
      expect(s.popups.length).toBeLessThanOrEqual(10);
    }
    for (const t of s.targets) {
      expect(Number.isFinite(t.x) && Number.isFinite(t.y)).toBe(true);
      expect(t.y).toBeLessThan(H + TARGET_R + 1);
    }
    expect(s.player.x).toBeGreaterThanOrEqual(28);
    expect(s.player.x).toBeLessThanOrEqual(W - 28);
    expect(PLAYER_Y).toBeLessThan(H);
    expect(Number.isFinite(s.score)).toBe(true);
  });
});
