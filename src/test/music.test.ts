import { describe, expect, it } from 'vitest';
import { MUSIC_INTRO, MUSIC_NAME, musicFor, musicOn, setMusicOn, type Tune } from '../audio/music';
import { WORLD } from '../audio/worldMusic';
import { kidRecipes } from '../kitchen/kidKitchen';

describe('cooking music', () => {
  it('plays each cuisine’s own music', () => {
    const cases: [string, Tune][] = [
      ['Margherita pita pizzas', 'tuscany'],
      ['Basil pesto pasta with peas', 'tuscany'],
      ['Miso soup with tofu and spinach', 'japanese'],
      ['Rainbow bibimbap with a fried egg', 'korean'],
      ['Egg and vegetable fried rice', 'chinese'],
      ['Golden red lentil dal', 'indian'],
      ['Japanese chicken curry with vegetables', 'japanese'],
      ['Black bean and corn tacos', 'mexican'],
      ['Shakshuka', 'spanish'],
      ['Beet borscht with beans', 'russian'],
      ['Greek salad with chickpeas', 'greek'],
      ['Classic chocolate chip cookies', 'jazz'],
      ['Smoky black bean burgers', 'mexican'],
      ['Classic stovetop mac and cheese', 'american'],
      ['Ratatouille with white beans', 'piano'],
    ];
    for (const [title, tune] of cases) expect(musicFor('x', title), title).toBe(tune);
  });
  it('uses lots of different music across the recipes, the same for a recipe every time', () => {
    const tunes = kidRecipes().map((r) => musicFor(r.id, r.title));
    const used = new Set(tunes);
    expect(used.size).toBe(Object.keys(MUSIC_NAME).length);
    for (const t of used) expect(tunes.filter((x) => x === t).length, t).toBeGreaterThan(1);
    expect(kidRecipes().map((r) => musicFor(r.id, r.title))).toEqual(tunes);
  });
  it('has a name, a hello from Rosa and a piece for every tune', () => {
    for (const t of Object.keys(MUSIC_NAME) as Tune[]) {
      expect(MUSIC_INTRO[t]).toMatch(/[.!]$/);
      if (!['tuscany', 'zen', 'picnic'].includes(t)) expect(WORLD[t as keyof typeof WORLD], t).toBeTypeOf('function');
    }
  });
  it('remembers music on or off on this device', () => {
    setMusicOn(false);
    expect(musicOn()).toBe(false);
    setMusicOn(true);
    expect(musicOn()).toBe(true);
  });
});
