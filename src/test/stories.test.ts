import { describe, expect, it } from 'vitest';
import { isKnownArt } from '../art/propArt';
import { PIP_EXPRESSIONS } from '../art/Pip';
import { BUDDIES } from '../art/Buddy';
import { PEOPLE } from '../learn/story/Person';
import { STORIES } from '../learn/story/stories';
import { ALL_LESSONS } from '../learn/units';

const knownActor = (id: string) => {
  if (id.startsWith('person:')) return id.slice(7) in PEOPLE;
  if (id.startsWith('pip:')) return (PIP_EXPRESSIONS as string[]).includes(id.slice(4));
  if (id.startsWith('buddy:')) return id.split(':')[1]! in BUDDIES;
  return isKnownArt(id);
};

describe('lesson story pages', () => {
  it('every lesson has a story as its second page', () => {
    for (const l of ALL_LESSONS) {
      expect(STORIES[l.id], l.id).toBeDefined();
      expect(l.screens[1]?.kind, l.id).toBe('story');
    }
    expect(Object.keys(STORIES).every((id) => ALL_LESSONS.some((l) => l.id === id))).toBe(true);
  });
  it('tells each story in 3 or 4 short parts, with pictures that exist', () => {
    for (const [id, s] of Object.entries(STORIES)) {
      expect(s.beats.length, id).toBeGreaterThanOrEqual(3);
      expect(s.beats.length, id).toBeLessThanOrEqual(4);
      for (const b of s.beats) {
        expect(b.text.length, `${id}: ${b.head}`).toBeLessThan(260);
        expect(b.actors.length + (b.fx?.length ?? 0), `${id}: ${b.head}`).toBeGreaterThan(0);
        for (const a of b.actors) expect(knownActor(a.art), `${id}: ${a.art}`).toBe(true);
        for (const a of b.actors) {
          expect(a.x).toBeGreaterThanOrEqual(0);
          expect(a.x).toBeLessThanOrEqual(100);
        }
      }
    }
  });
  it('never calls foods good or bad, or talks about body size', () => {
    for (const [id, s] of Object.entries(STORIES))
      for (const b of s.beats) expect(`${b.head} ${b.text}`, id).not.toMatch(/\b(junk|bad food|good food|unhealthy|fat people|weight|diet\b|skinny|calorie count)/i);
  });
});

describe('questions', () => {
  it('every question in every lesson offers at least four answers, with pictures that exist', () => {
    for (const l of ALL_LESSONS)
      for (const s of l.screens) {
        if (s.kind !== 'choose') continue;
        expect(s.choices.length, `${l.id}: ${s.title}`).toBeGreaterThanOrEqual(4);
        expect(new Set(s.choices.map((c) => c.label)).size, `${l.id}: ${s.title}`).toBe(s.choices.length);
        for (const c of s.choices) if (c.art) expect(isKnownArt(c.art), `${l.id}: ${c.art}`).toBe(true);
      }
  });
  it('predictions never promise there is no wrong guess', () => {
    for (const l of ALL_LESSONS) for (const s of l.screens) if (s.kind === 'choose') expect(`${s.prompt ?? ''}`, l.id).not.toMatch(/no wrong/i);
  });
});
