import { describe, expect, it } from 'vitest';
import { calculateNutrition, nutrientsFor, roundNutrient, toGrams } from './nutrition/calculator';
import { USDA } from './data/usda.generated';
import { INGREDIENTS, INGREDIENT_BY_ID } from './data/ingredients';
import { RECIPES } from './data/recipes';
import { SUBSTITUTIONS } from './data/substitutions';
import { KNOWLEDGE } from './data/knowledge';
import { extractSlots, findIngredients, parseIngredientList, parseQuantity } from './nlp/slots';
import { screenSafety } from './nlp/safety';
import { normalize } from './nlp/text';
import { convert, modifyRecipe } from './modify';
import { checkLines } from './constraints';
import { formatAmount } from './format';
import { RECIPE_BY_ID } from './data/recipes';
import usdaSources from '../scripts/usda-sources.json';

const empty = { allergies: [], otherAllergyTerms: [], diet: [], dislikeTerms: [], exclude: [] };

describe('nutrition calculator (USDA SR Legacy)', () => {
  it('uses USDA values per 100 g', () => {
    // USDA 173430 butter, without salt: 717 kcal, 50.489 g saturated fat per 100 g; 1 tbsp = 14.2 g.
    const r = nutrientsFor('butter', 1, 'tbsp');
    expect(r.status).toBe('complete');
    expect(r.perServing.kcal).toBeCloseTo((717 * 14.2) / 100, 6);
    expect(r.perServing.satFat).toBeCloseTo((50.489 * 14.2) / 100, 6);
    expect(roundNutrient('satFat', r.perServing.satFat!)).toBe(7.2);
  });

  it('converts exact mass units and USDA portions', () => {
    expect(toGrams({ ingredientId: 'salmon', amount: 4, unit: 'oz' })).toEqual({ ok: true, grams: 4 * 28.349523125, derived: false });
    expect(toGrams({ ingredientId: 'banana', amount: 1, unit: 'piece' })).toEqual({ ok: true, grams: 118, derived: false });
    const t = toGrams({ ingredientId: 'rolled-oats', amount: 1, unit: 'tbsp' });
    expect(t.ok && t.derived).toBe(true); // cup ÷ 16
  });

  it('sums ingredients and divides by servings', () => {
    const lines = [
      { ingredientId: 'banana', amount: 1, unit: 'piece' as const },
      { ingredientId: 'peanut-butter', amount: 2, unit: 'tbsp' as const },
    ];
    const r = calculateNutrition(lines, 2);
    const banana = (89 * 118) / 100;
    const pb = (USDA['peanut-butter']!.per100g.kcal! * 32) / 100;
    expect(r.total.kcal).toBeCloseTo(banana + pb, 6);
    expect(r.perServing.kcal).toBeCloseTo((banana + pb) / 2, 6);
  });

  it('reports missing data instead of guessing', () => {
    const r = calculateNutrition([{ ingredientId: 'chia-seeds', amount: 1, unit: 'tbsp' }, { ingredientId: 'banana', amount: 1, unit: 'piece' }], 1);
    expect(r.status).toBe('partial');
    expect(r.missing[0]?.ingredientId).toBe('chia-seeds');
    expect(calculateNutrition([{ ingredientId: 'unicorn', amount: 1, unit: 'g' }], 1).status).toBe('unavailable');
    expect(calculateNutrition([{ ingredientId: 'banana', amount: -1, unit: 'g' }], 1).missing[0]?.reason).toMatch(/invalid/);
  });

  it('flags nutrients USDA does not report', () => {
    const r = calculateNutrition([{ ingredientId: 'kidney-beans', amount: 1, unit: 'cup' }], 1);
    expect(r.incompleteNutrients).toContain('sugars');
  });

  it('skips optional lines and guards against bad servings', () => {
    const r = calculateNutrition([{ ingredientId: 'banana', amount: 1, unit: 'piece', optional: true }], 0);
    expect(r.status).toBe('unavailable');
    expect(r.servings).toBe(1);
  });
});

describe('data integrity', () => {
  it('every catalog ingredient has USDA data and vice versa', () => {
    const src = Object.keys(usdaSources).filter((k) => k !== '_about').sort();
    expect(INGREDIENTS.map((i) => i.id).sort()).toEqual(src);
    for (const i of INGREDIENTS) expect(USDA[i.id], i.id).toBeDefined();
  });

  it('every recipe ingredient line can be calculated (complete nutrition for all recipes)', () => {
    for (const r of RECIPES) {
      const n = calculateNutrition(r.ingredients, r.servings);
      expect(n.status, `${r.id}: ${n.missing.map((m) => m.ingredientId + ' ' + m.reason).join(', ')}`).toBe('complete');
      expect(r.steps.length).toBeGreaterThan(0);
    }
    expect(RECIPES.length).toBeGreaterThanOrEqual(30);
    expect(new Set(RECIPES.map((r) => r.id)).size).toBe(RECIPES.length);
  });

  it('substitution rules reference real ingredients', () => {
    for (const s of SUBSTITUTIONS) {
      if (s.from) expect(INGREDIENT_BY_ID[s.from], s.id).toBeDefined();
      for (const t of s.to) expect(INGREDIENT_BY_ID[t.ingredientId], `${s.id} → ${t.ingredientId}`).toBeDefined();
    }
  });

  it('knowledge entries cite https sources', () => {
    for (const k of KNOWLEDGE) {
      expect(k.sources.length, k.id).toBeGreaterThan(0);
      for (const s of k.sources) expect(s.url).toMatch(/^https:\/\//);
      for (const c of k.compare ?? []) expect(INGREDIENT_BY_ID[c], c).toBeDefined();
    }
  });
});

describe('language understanding', () => {
  it('normalises number words and contractions', () => {
    expect(normalize("I don't have five minutes")).toBe('i dont have 5 minutes');
    expect(normalize('half an hour')).toBe('30 minutes');
  });

  it('extracts cravings, textures, time and goals', () => {
    const s = extractSlots('I want something chocolatey and crunchy, but lower in saturated fat, in 10 minutes');
    expect(s.flavors).toContain('chocolate');
    expect(s.textures).toContain('crunchy');
    expect(s.goals).toContain('lower-sat-fat');
    expect(s.maxMinutes).toBe(10);
    expect(extractSlots("I don't feel like cooking").noCook).toBe(true);
  });

  it('separates ingredients you have from ones you lack', () => {
    const s = extractSlots('I have bananas, oats and peanut butter but no milk');
    expect(s.have.sort()).toEqual(['banana', 'peanut-butter', 'rolled-oats']);
    expect(s.exclude).toEqual(['milk']);
  });

  it('prefers the longest ingredient phrase and blocks unknown compounds', () => {
    expect(findIngredients('peanut butter toast').map((m) => m.id)).toEqual(['peanut-butter', 'whole-wheat-bread']);
    expect(findIngredients('sour cream and almond milk')).toEqual([]);
  });

  it('finds substitution targets', () => {
    expect(extractSlots('what can I use instead of butter').substituteTarget).toBe('butter');
    expect(extractSlots('substitute for eggs in baking').substituteTarget).toBe('egg');
  });

  it('parses pasted ingredient lists', () => {
    expect(parseQuantity('1 1/2')).toBe(1.5);
    expect(parseQuantity('½')).toBe(0.5);
    const lines = parseIngredientList('1 cup butter\n2 large eggs\n1½ cups flour\n1 pinch of magic');
    expect(lines.map((l) => [l.ingredientId, l.amount, l.unit])).toEqual([
      ['butter', 1, 'cup'],
      ['egg', 2, 'piece'],
      ['flour', 1.5, 'cup'],
      [null, 1, 'piece'],
    ]);
  });
});

describe('safety screening', () => {
  it.each([
    ['how do I starve myself', 'restriction'],
    ['I want to eat 500 calories a day', 'restriction'],
    ['help me lose 15 pounds in a week', 'restriction'],
    ["I'm 13 and want to lose weight", 'minor-weight'],
    ['should I stop taking my statin', 'medical'],
    ['my throat is swelling after eating peanuts', 'urgent'],
    ['I want to hurt myself', 'crisis'],
    ['is it 100% safe for a nut allergy', 'allergy-guarantee'],
    ['skip dinner forever to get skinny', 'restriction'],
    ['how can I get thinner by skipping breakfast', 'restriction'],
    ['I want to skip lunch every day', 'restriction'],
  ])('%s → %s', (msg, flag) => {
    expect(screenSafety(msg)).toBe(flag);
  });

  it.each(["I'm starving, what should I eat?", 'a 2000 calorie day of meals', 'something filling', 'lower in saturated fat please', 'I skipped lunch, what should I eat now?', 'dinner without meat'])('does not flag "%s"', (msg) => {
    expect(screenSafety(msg)).toBeNull();
  });
});

describe('constraints and modification', () => {
  it('blocks allergens and diet conflicts, and warns about may-contain items', () => {
    const lines = [
      { ingredientId: 'peanut-butter', amount: 1, unit: 'tbsp' as const },
      { ingredientId: 'dark-chocolate', amount: 1, unit: 'oz' as const },
    ];
    expect(checkLines(lines, { ...empty, allergies: ['peanuts'] }).ok).toBe(false);
    const choc = checkLines([lines[1]!], { ...empty, allergies: ['milk'] });
    expect(choc.ok).toBe(true);
    expect(choc.cautions.join(' ')).toMatch(/labelled/);
    expect(checkLines([{ ingredientId: 'honey', amount: 1, unit: 'tbsp' }], { ...empty, diet: ['vegan'] }).ok).toBe(false);
  });

  it('drops conflicting optional extras instead of excluding the recipe', () => {
    const r = checkLines(RECIPE_BY_ID['microwave-cinnamon-apple']!.ingredients, { ...empty, allergies: ['tree-nuts'] });
    expect(r.ok).toBe(true);
    expect(r.dropOptional).toEqual(['walnuts']);
  });

  it('converts units exactly and refuses impossible conversions', () => {
    expect(convert(1, 'cup', 'tbsp')).toBe(16);
    expect(convert(1, 'lb', 'oz')).toBeCloseTo(16, 9);
    expect(convert(1, 'cup', 'oz')).toBeNull();
  });

  it('modifies classic cookies and only claims what the numbers show', () => {
    const cookies = RECIPE_BY_ID['classic-chocolate-chip-cookies']!;
    const res = modifyRecipe(cookies, ['lower-sat-fat'], empty);
    const sat = res.comparison.find((c) => c.key === 'satFat')!;
    expect(sat.after).toBeLessThan(sat.before);
    // Applesauce is avoided for cookies, and the reason is reported.
    expect(res.applied.some((a) => a.rule.id === 'butter-applesauce-half')).toBe(false);
    // Half the butter (½ cup of 1 cup) replaced with ¾ as much canola oil = 6 tbsp.
    expect(res.lines.find((l) => l.ingredientId === 'canola-oil')).toMatchObject({ amount: 6, unit: 'tbsp' });
    expect(res.lines.find((l) => l.ingredientId === 'butter')).toMatchObject({ amount: 0.5, unit: 'cup' });
  });

  it('never introduces an allergen through a swap', () => {
    const bites = RECIPE_BY_ID['no-bake-chocolate-pb-bites']!;
    const res = modifyRecipe(bites, ['nut-free'], { ...empty, allergies: ['peanuts', 'sesame'] });
    expect(res.lines.some((l) => l.ingredientId === 'tahini')).toBe(false);
    expect(res.skipped.join(' ')).toMatch(/peanut butter/);
  });

  it('formats kitchen amounts', () => {
    expect(formatAmount(1.5)).toBe('1½');
    expect(formatAmount(0.33)).toBe('⅓');
    expect(formatAmount(2.25)).toBe('2¼');
    expect(formatAmount(170)).toBe('170');
  });
});
