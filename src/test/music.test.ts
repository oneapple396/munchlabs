import { describe, expect, it } from 'vitest';
import { musicFor, musicOn, setMusicOn } from '../audio/music';
import { kidRecipes } from '../kitchen/kidKitchen';

describe('cooking music', () => {
  it('waltzes for Italian dishes and goes zen for calm ones', () => {
    expect(musicFor('x', 'Margherita pita pizzas')).toBe('tuscany');
    expect(musicFor('x', 'Basil pesto pasta with peas')).toBe('tuscany');
    expect(musicFor('x', 'Miso soup with tofu and spinach')).toBe('zen');
    expect(musicFor('x', 'Golden red lentil dal')).toBe('zen');
  });
  it('gives recipes different tunes, the same one every time', () => {
    const tunes = kidRecipes().map((r) => musicFor(r.id, r.title));
    for (const t of ['tuscany', 'zen', 'picnic']) expect(tunes.filter((x) => x === t).length, t).toBeGreaterThan(15);
    expect(kidRecipes().map((r) => musicFor(r.id, r.title))).toEqual(tunes);
  });
  it('remembers music on or off on this device', () => {
    setMusicOn(false);
    expect(musicOn()).toBe(false);
    setMusicOn(true);
    expect(musicOn()).toBe(true);
  });
});
