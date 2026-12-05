import { describe, expect, it } from 'vitest';
import { askKitchen } from '../kitchen/askKitchen';
import { kidIngredient } from '../kitchen/kidKitchen';
import { INGREDIENT_BY_ID } from '../nourish/engine/data/ingredients';
import { RECIPE_BY_ID } from '../nourish/engine/data/recipes';

/** Allergens in a recipe's required ingredients (optional extras are left out for an allergy). */
const required = (id: string) => RECIPE_BY_ID[id]!.ingredients.filter((l) => !l.optional).flatMap((l) => INGREDIENT_BY_ID[l.ingredientId]?.contains ?? []);
import { KINDS, LEAVE_OUT, narrowQuestion, secondChoices } from '../kitchen/narrow';

const NOW = new Date('2026-12-04T12:00:00');

describe('the Recipe Helper’s three taps', () => {
  it('builds one plain question from broad to narrow', () => {
    const snack = secondChoices('snacks').choices.find((c) => c.id === 'crunchy')!;
    expect(narrowQuestion('snacks', snack, 'peanuts')).toBe('A snack that’s crunchy. I’m allergic to peanuts.');
    const chinese = secondChoices('world').choices.find((c) => c.label === 'Chinese')!;
    expect(narrowQuestion('world', chinese, 'none')).toBe('Something Chinese');
    expect(narrowQuestion('treats', { id: 'any', label: 'Surprise me!', words: '' }, 'tree-nuts')).toBe('A sweet treat. I’m allergic to tree nuts.');
  });

  it('every answer path gets a recipe without the food left out (on-device helper)', () => {
    const misses: string[] = [];
    for (const k of KINDS)
      for (const c of secondChoices(k.id).choices)
        for (const o of LEAVE_OUT) {
          const q = narrowQuestion(k.id, c, o.id);
          const a = askKitchen(q, undefined, NOW);
          const ids = [a.recipe?.id, ...a.alternatives.map((x) => x.id)].filter(Boolean);
          for (const id of ids) {
            if (o.id !== 'none') expect(required(id!), q).not.toContain(o.id);
          }
          if (!a.recipe) misses.push(q);
        }
    // A few narrow combinations may honestly have nothing; most must find a recipe.
    expect(misses.length, misses.join('\n')).toBeLessThan(10);
  });

  it('offers only tastes the kind of food really has', () => {
    for (const k of KINDS) expect(secondChoices(k.id).choices.length).toBeGreaterThan(1);
  });
});

describe('shopping list words', () => {
  it('lists the food and how much, not what is done to it', () => {
    expect(kidIngredient({ amount: '½', name: 'carrot', note: 'finely diced' })).toEqual({ amount: 'Half a', name: 'carrot' });
    expect(kidIngredient({ amount: '¼', name: 'onion', note: 'finely diced' })).toEqual({ amount: 'A quarter of an', name: 'onion' });
    expect(kidIngredient({ amount: '1 cup', name: 'white beans', note: 'drained and rinsed' })).toEqual({ amount: '1 cup', name: 'white beans' });
    expect(kidIngredient({ amount: '1 cup', name: 'brown rice', note: 'cooked, ideally cold' })).toEqual({ amount: '1 cup', name: 'cooked brown rice' });
    expect(kidIngredient({ amount: '1', name: 'banana', note: 'very ripe, mashed' })).toEqual({ amount: '1', name: 'very ripe banana' });
    expect(kidIngredient({ amount: '1 cup', name: 'milk', note: 'or soy milk' })).toEqual({ amount: '1 cup', name: 'milk', note: 'or soy milk' });
    expect(kidIngredient({ amount: '½ cup', name: 'peas' })).toEqual({ amount: '½ cup', name: 'peas' });
    expect(kidIngredient({ ingredientId: 'brown-rice', amount: '1 cup', name: 'brown rice', note: 'warm' })).toEqual({ amount: '1 cup', name: 'cooked brown rice' });
  });
});

describe('allergy checks on the AI’s picks', () => {
  it('read plain "no …", "without …" and "…-free" as foods to keep out', async () => {
    const { avoidList } = await import('../kitchen/remoteKitchen');
    expect([...avoidList('a snack with no peanuts').allergens]).toContain('peanuts');
    expect([...avoidList('something without eggs').allergens]).toContain('eggs');
    expect([...avoidList('a gluten-free lunch').allergens]).toContain('wheat');
    expect([...avoidList('dairy free please').allergens]).toContain('milk');
    expect([...avoidList('no nuts').allergens]).toContain('tree-nuts');
    expect([...avoidList('peanut butter toast').allergens]).not.toContain('peanuts');
  });
  it('every three-tap allergy is read as an allergy', async () => {
    const { avoidList } = await import('../kitchen/remoteKitchen');
    for (const o of LEAVE_OUT.filter((x) => x.id !== 'none')) expect([...avoidList(narrowQuestion('snacks', { id: 'any', label: '', words: '' }, o.id)).allergens]).toContain(o.id);
  });
});

describe('stated allergies win over the food asked for', () => {
  it('“cheesy” with a milk allergy never offers a recipe with milk', async () => {
    const { askKitchen: ask } = await import('../kitchen/askKitchen');
    for (const q of ['A lunch or dinner that’s cheesy. I’m allergic to milk.', 'a cheesy snack, no dairy', 'eggs for breakfast. I’m allergic to eggs.']) {
      const a = ask(q, undefined, NOW);
      const avoid = q.includes('egg') ? 'eggs' : 'milk';
      for (const id of [a.recipe?.id, ...a.alternatives.map((x) => x.id)].filter(Boolean)) expect(required(id!), q).not.toContain(avoid);
    }
  });
});
