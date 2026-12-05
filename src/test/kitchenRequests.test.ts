import { describe, expect, it } from 'vitest';
import { askKitchen } from '../kitchen/askKitchen';
import { kitchenCatalog } from '../kitchen/catalog';
import { nutrientWish, requestedCuisine, requestedFoods } from '../kitchen/foodMatch';

const byId = (id: string) => kitchenCatalog().find((r) => r.id === id)!;
const hasTuna = (id: string) => byId(id).ingredients.some((i) => /tuna/.test(i));

describe('the on-device helper obeys the same request rules', () => {
  it('regression: "something with seafood with less sodium" offers tuna, least salty first', () => {
    // Before the fix: "Ooh, how about cottage cheese with pineapple? Yum!"
    const a = askKitchen('I would like something with seafood with less sodium');
    expect(a.recipe?.id).toBe('tuna-white-bean-salad');
    expect([a.recipe!.id, ...a.alternatives.map((x) => x.id)].every(hasTuna)).toBe(true);
    expect(a.text).toBe('Here’s a seafood idea with less salt: tuna and white bean salad! All the Kitchen’s seafood recipes use tuna.');
  });

  it('less sodium puts the recipe with the least salt first', () => {
    const a = askKitchen('a snack with less salt');
    const ids = [a.recipe!.id, ...a.alternatives.map((x) => x.id)];
    const sodium = ids.map((id) => byId(id).perServing?.sodium ?? Infinity);
    expect(sodium).toEqual([...sodium].sort((x, y) => x - y));
  });

  it('says plainly when there is no recipe with that food', () => {
    const a = askKitchen('can I make something with shrimp');
    expect(a.text).toMatch(/^I don’t have any shrimp recipes in the Kitchen\. For seafood, I only have tuna dishes\./);
    expect([a.recipe?.id, ...a.alternatives.map((x) => x.id)].filter(Boolean).every((id) => hasTuna(id!))).toBe(true);
  });

  it('reads foods and wishes, and ignores foods the child leaves out', () => {
    expect(requestedFoods('seafood please').map((g) => g.key)).toEqual(['seafood']);
    expect(requestedFoods('fish, maybe tuna').map((g) => g.key)).toEqual(['tuna']);
    expect(requestedFoods('a snack with no fish')).toEqual([]);
    expect(requestedFoods('I am allergic to eggs')).toEqual([]);
    expect(requestedFoods('egg-free muffins')).toEqual([]);
    expect(requestedFoods('eggplant dip')).toEqual([]);
    expect(nutrientWish('less sodium')?.key).toBe('sodium');
    expect(nutrientWish('not too salty')?.key).toBe('sodium');
    expect(nutrientWish('something crunchy')).toBeNull();
  });
});

describe('cuisines on the on-device helper', () => {
  it('regression: chicken in a Chinese style gives a Chinese chicken dish', () => {
    const a = askKitchen('Could I have some sort of chicken in a Chinese style');
    expect(a.recipe?.id).toBe('chicken-broccoli-stir-fry');
  });

  it('a cuisine chip only offers that cuisine', () => {
    for (const c of ['Chinese', 'Japanese', 'Korean', 'French', 'Italian', 'American', 'Russian', 'Indian']) {
      const a = askKitchen(`Something ${c}`);
      for (const id of [a.recipe?.id, ...a.alternatives.map((x) => x.id)].filter(Boolean)) expect(byId(id!).cuisine).toBe(c);
    }
  });

  it('"french fries" is not French food', () => {
    expect(requestedCuisine('can I have french fries')).toBeNull();
    expect(requestedCuisine('something French')).toBe('French');
  });
});
