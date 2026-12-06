import { describe, expect, it } from 'vitest';
import { beatsBetween, beatsFor, stepSpeech } from '../kitchen/cookSounds';
import { kidGuide, kidRecipes } from '../kitchen/kidKitchen';
import type { Scene } from '../nourish/kitchen/scene/schema';

const scene = (action: Scene['action'], to = 'chopped') => ({ action, items: [{ to }], durationMs: 4000 }) as unknown as Scene;

describe('cooking guide sounds and reading', () => {
  it('chops once per knife stroke, finishing with the done sound', () => {
    const b = beatsFor(scene('chop'));
    expect(b).toHaveLength(8);
    expect(b.at(-1)!.cue).toBe('chop-done');
    expect(b.every((x) => x.at > 0 && x.at < 1)).toBe(true);
    expect(beatsFor(scene('slice', 'halved'))).toHaveLength(1);
  });
  it('cooking sizzles, stirring stirs, and waiting is quiet', () => {
    expect(beatsFor(scene('cook'))[0]!.cue).toBe('sizzle-start');
    expect(beatsFor(scene('stir')).every((x) => x.cue === 'stir')).toBe(true);
    expect(beatsFor(scene('chill'))).toEqual([]);
    expect(beatsFor(scene('still'))).toEqual([]);
  });
  it('finds the beats passed in one tick, also when the loop wraps round', () => {
    const b = [{ at: 0.1, cue: 'chop' as const }, { at: 0.5, cue: 'chop' as const }];
    expect(beatsBetween(b, 0.4, 0.6).map((x) => x.at)).toEqual([0.5]);
    expect(beatsBetween(b, 0.9, 0.2).map((x) => x.at)).toEqual([0.1]);
    expect(beatsBetween(b, 0.5, 0.5)).toEqual([]);
  });
  it('reads every step of every recipe as whole sentences', () => {
    for (const r of kidRecipes()) {
      for (const s of kidGuide(r.id)?.steps ?? []) {
        const said = stepSpeech(s);
        expect(said.startsWith(s.text.trim())).toBe(true);
        expect(said).toMatch(/[.!?]$/);
      }
    }
  });
});
