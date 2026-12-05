// @ts-check
/**
 * The Kitchen's request rules, shared by the server (api/_lib/kitchenAI.js, for the language model's picks) and the
 * browser (src/kitchen/askKitchen.ts, for the on-device engine), so both paths obey the same rules:
 *
 * - When a request names a food ("seafood", "tuna", "eggs", "beans"), every recipe offered must contain it.
 * - "Less salt / sodium" or "less sugar" ranks those recipes by what one serving holds (lowest first);
 *   "more protein / fibre" ranks highest first.
 * - If no kid recipe has that food, the answer says so plainly instead of offering something unrelated.
 * - An allergy or food the question says to keep out ("I'm allergic to milk", "no peanuts") is never in a recipe
 *   offered, whatever else it asks for.
 *
 * Plain JavaScript (with foodMatch.d.ts for types) so the server can use it without a build step.
 */

/** @typedef {{ id: string, title: string, cuisine?: string, allergens?: string[], ingredients: string[], perServing: Record<string, number> | null }} MatchRecipe */
/** @typedef {{ key: string, label: string, ask: RegExp, has: RegExp, parent?: string }} FoodGroup */

const SEAFOOD = /\b(tuna|salmon|cod|tilapia|trout|shrimp|prawns?|crab|sardines?|anchov\w*|fish|scallops?|clams?|mussels?|lobster)\b/i;

/** Foods a child may ask for by name. `ask` is matched on the question, `has` on a recipe's ingredient names. */
/** @type {FoodGroup[]} */
export const FOOD_GROUPS = [
  { key: 'seafood', label: 'seafood', ask: /\b(sea ?food|fish(y)?)\b/i, has: SEAFOOD },
  { key: 'tuna', label: 'tuna', ask: /\btuna\b/i, has: /\btuna\b/i, parent: 'seafood' },
  { key: 'salmon', label: 'salmon', ask: /\bsalmon\b/i, has: /\bsalmon\b/i, parent: 'seafood' },
  { key: 'shrimp', label: 'shrimp', ask: /\b(shrimps?|prawns?)\b/i, has: /\b(shrimps?|prawns?)\b/i, parent: 'seafood' },
  { key: 'crab', label: 'crab', ask: /\bcrabs?\b/i, has: /\bcrab\b/i, parent: 'seafood' },
  { key: 'cod', label: 'cod', ask: /\bcod\b/i, has: /\bcod\b/i, parent: 'seafood' },
  { key: 'chicken', label: 'chicken', ask: /\bchicken\b/i, has: /\bchicken\b/i },
  { key: 'meat', label: 'meat', ask: /\b(meat|meaty|beef|pork|ham|bacon|sausages?|turkey)\b/i, has: /\b(chicken|beef|pork|ham|bacon|sausage|turkey)\b/i },
  { key: 'eggs', label: 'egg', ask: /\beggs?\b/i, has: /\beggs?\b/i },
  { key: 'beans', label: 'bean', ask: /\b(beans|chickpeas?|lentils?)\b/i, has: /(?<!green )\bbeans\b|\bchickpeas\b|\blentils\b/i },
  { key: 'cheese', label: 'cheese', ask: /\bchees(e|y)\b/i, has: /\bcheese\b/i },
  { key: 'tofu', label: 'tofu', ask: /\btofu\b/i, has: /\btofu\b/i },
  { key: 'rice', label: 'rice', ask: /\brice\b/i, has: /\brice\b/i },
  { key: 'pasta', label: 'pasta', ask: /\b(pasta|noodles?|spaghetti|macaroni)\b/i, has: /\b(pasta|noodles|spaghetti|macaroni)\b/i },
];

/** Words just before a food that mean "leave it out" ("no fish", "allergic to eggs", "instead of cheese"). */
const NOT_BEFORE = /\b(no|not|without|allergic( to)?|hate|don'?t|dont|instead of|except|never|nothing with|free of)\s+(any\s+|the\s+|a\s+)?$/i;
const NOT_AFTER = /^[-\s]?free\b/i;

/**
 * The foods a question asks for (not the ones it says to leave out). A specific food ("tuna") replaces its
 * general group ("seafood") when both are named.
 * @param {string} question
 * @returns {FoodGroup[]}
 */
export function requestedFoods(question) {
  const found = FOOD_GROUPS.filter((g) => {
    const re = new RegExp(g.ask.source, 'gi');
    for (let m = re.exec(question); m; m = re.exec(question)) {
      const before = question.slice(Math.max(0, m.index - 30), m.index);
      const after = question.slice(m.index + m[0].length);
      if (!NOT_BEFORE.test(before) && !NOT_AFTER.test(after)) return true;
    }
    return false;
  });
  return found.filter((g) => !found.some((x) => x.parent === g.key));
}

/** Allergen words a child may use, as the recipes' allergen ids. */
const ALLERGEN_WORDS = [
  { id: 'peanuts', word: /\bpeanuts?\b/gi },
  { id: 'tree-nuts', word: /\b(tree ?nuts?|nuts|almonds?|walnuts?|cashews?|pecans?)\b/gi },
  { id: 'eggs', word: /\beggs?\b/gi },
  { id: 'milk', word: /\b(milk|dairy|lactose)\b/gi },
  { id: 'wheat', word: /\b(wheat|gluten)\b/gi },
  { id: 'fish', word: /\bfish\b/gi },
  { id: 'shellfish', word: /\b(shellfish|shrimps?|prawns?|crabs?)\b/gi },
  { id: 'soy', word: /\b(soy|soya)\b/gi },
  { id: 'sesame', word: /\bsesame\b/gi },
];

/**
 * Allergens a question says to keep out: "I'm allergic to milk", "no peanuts", "without eggs", "gluten-free".
 * Every recipe offered must be free of them, whatever else the question asks for ("cheesy" with a milk allergy).
 * @param {string} question
 * @returns {string[]}
 */
export function avoidedAllergens(question) {
  return ALLERGEN_WORDS.filter(({ word }) => {
    const re = new RegExp(word.source, 'gi');
    for (let m = re.exec(question); m; m = re.exec(question)) {
      const before = question.slice(Math.max(0, m.index - 30), m.index);
      const after = question.slice(m.index + m[0].length);
      if (NOT_BEFORE.test(before) || NOT_AFTER.test(after) || /\b(allergic|allergy|allergies|can'?t (have|eat))\b/i.test(before)) return true;
    }
    return false;
  }).map((a) => a.id);
}

/** @typedef {{ key: 'sodium' | 'sugars' | 'protein' | 'fiber', lower: boolean, label: string }} NutrientWish */

/**
 * What the question wants more or less of, if anything.
 * @param {string} question
 * @returns {NutrientWish | null}
 */
export function nutrientWish(question) {
  const q = question.toLowerCase();
  if (/\b(less|lower|low|little|not (too |very )?much|reduced)[- ]?(sodium|salt)\b|\bnot (too |very )?salty\b|\blow[- ]sodium\b|\bless salty\b/.test(q)) return { key: 'sodium', lower: true, label: 'less salt' };
  if (/\b(less|lower|low|little|not (too |very )?much|reduced)[- ]?sugar\b|\bnot (too |very )?sweet\b/.test(q)) return { key: 'sugars', lower: true, label: 'less sugar' };
  if (/\b(more|high|higher|lots of|extra|plenty of)[- ]?protein\b|\bprotein[- ]?(packed|rich)\b/.test(q)) return { key: 'protein', lower: false, label: 'lots of protein' };
  if (/\b(more|high|higher|lots of|extra|plenty of)[- ]?fib(re|er)\b/.test(q)) return { key: 'fiber', lower: false, label: 'lots of fibre' };
  return null;
}

/** @param {MatchRecipe} r @param {FoodGroup} g */
const hasFood = (r, g) => r.ingredients.some((i) => g.has.test(i));

/** Cuisines on the "Cook around the world" chips, as the Kitchen's recipes label them. */
const CUISINES = [
  { label: 'Chinese', ask: /\b(chinese|china)\b/i },
  { label: 'Japanese', ask: /\b(japanese|japan)\b/i },
  { label: 'Korean', ask: /\b(korean|korea)\b/i },
  { label: 'French', ask: /\b(french(?! fries)|france)\b/i },
  { label: 'Italian', ask: /\b(italian|italy)\b/i },
  { label: 'American', ask: /\b(american|america|usa)\b/i },
  { label: 'Russian', ask: /\b(russian|russia)\b/i },
  { label: 'Indian', ask: /\b(indian|india)\b/i },
];

/**
 * The cuisine a question asks for ("Chinese style"), or null.
 * @param {string} question
 * @returns {string | null}
 */
export function requestedCuisine(question) {
  for (const c of CUISINES) {
    const m = c.ask.exec(question);
    if (m && !NOT_BEFORE.test(question.slice(Math.max(0, m.index - 30), m.index))) return c.label;
  }
  return null;
}

/**
 * Applies the rules to recipes picked for a question (by the language model or the on-device engine).
 * Returns the ids to offer, best first, and the plain words to say when the picks had to change.
 * @param {string} question
 * @param {MatchRecipe[]} recipes the Kitchen's kid recipes
 * @param {string[]} picked ids chosen for this question, best first
 * @returns {{ ids: string[], changed: boolean, text: string | null, foods: string[], cuisine: string | null, wish: NutrientWish | null }}
 */
export function applyRequest(question, recipes, picked) {
  // Allergies first: recipes with an allergen the question keeps out are never offered.
  const avoid = avoidedAllergens(question);
  const safe = (/** @type {MatchRecipe} */ r) => !avoid.some((a) => (r.allergens ?? []).includes(a));
  const everything = recipes;
  const allById = new Map(everything.map((r) => [r.id, r]));
  const unsafe = picked.some((id) => { const r = allById.get(id); return !!r && !safe(r); });
  picked = picked.filter((id) => { const r = allById.get(id); return !r || safe(r); });
  recipes = recipes.filter(safe);
  const foods = requestedFoods(question);
  const cuisine = requestedCuisine(question);
  const wish = nutrientWish(question);
  const byId = new Map(recipes.map((r) => [r.id, r]));
  const amount = (/** @type {MatchRecipe} */ r) => r.perServing?.[wish?.key ?? ''] ?? (wish?.lower ? Infinity : -Infinity);
  /** @param {MatchRecipe[]} xs */
  const rank = (xs) => (wish ? [...xs].sort((a, b) => (wish.lower ? amount(a) - amount(b) : amount(b) - amount(a))) : xs);
  const pickedRecipes = picked.map((id) => byId.get(id)).filter((r) => !!r);
  const label = foods.map((g) => g.label).join(' and ');
  const what = [cuisine, label].filter(Boolean).join(' ');
  const keys = foods.map((g) => g.key);
  const out = (/** @type {string[]} */ ids, /** @type {boolean} */ changed, /** @type {string | null} */ text) => ({ ids, changed, text, foods: keys, cuisine, wish });

  if (!foods.length && !cuisine) {
    if (!wish || pickedRecipes.length < 2) return out(picked, unsafe, null);
    const ids = rank(pickedRecipes).map((r) => r.id);
    return out(ids, unsafe || ids[0] !== picked[0], null);
  }

  const ofCuisine = (/** @type {MatchRecipe} */ r) => !cuisine || r.cuisine === cuisine;
  const pool = recipes.filter((r) => ofCuisine(r) && foods.every((g) => hasFood(r, g)));
  if (!pool.length && avoid.length && everything.some((r) => ofCuisine(r) && foods.every((g) => hasFood(r, g)))) {
    // There are recipes with that food, but they all have the allergen: say so, and offer safe ones.
    const others = pickedRecipes.length ? pickedRecipes : rank(recipes.filter(ofCuisine));
    const first = others[0];
    const has = listWords(avoid.map((a) => ALLERGEN_LABEL[a] ?? a));
    const text = first ? `The Kitchen’s ${what} recipes all have ${has} in them, so how about ${lower(first.title)}?` : `The Kitchen’s ${what} recipes all have ${has} in them. What else would you like?`;
    return out(others.slice(0, 3).map((r) => r.id), true, text);
  }
  if (!pool.length) {
    if (cuisine && foods.length) {
      // No dish has both: offer that cuisine's dishes, and say so.
      const dishes = rank(recipes.filter(ofCuisine));
      const first = dishes[0];
      const text = first ? `I don’t have a ${cuisine} dish with ${label} yet. How about ${lower(first.title)}? It’s a ${cuisine} favourite.` : `I don’t have any ${what} recipes yet. What else would you like?`;
      return out(dishes.slice(0, 3).map((r) => r.id), true, text);
    }
    if (!foods.length) return out([], true, `I don’t have any ${cuisine} recipes yet. What else would you like?`);
    // Nothing in the Kitchen has it. Offer the wider group if there is one ("no shrimp, but tuna"), never something unrelated.
    const parent = foods.length === 1 && foods[0]?.parent ? FOOD_GROUPS.find((g) => g.key === foods[0]?.parent) : undefined;
    const wider = parent ? rank(recipes.filter((r) => hasFood(r, parent))) : [];
    const ids = wider.slice(0, 3).map((r) => r.id);
    const kinds = [...new Set(wider.flatMap((r) => r.ingredients.map((i) => i.match(SEAFOOD)?.[0]?.toLowerCase()).filter(Boolean)))];
    const text = ids.length
      ? `I don’t have any ${label} recipes in the Kitchen. For ${parent?.label}, I only have ${listWords(kinds)} dishes. How about ${lower(wider[0]?.title ?? '')}?`
      : `I don’t have any ${label} recipes in the Kitchen yet.${foods.some((g) => g.key === 'chicken' || g.key === 'meat') ? ' Recipes with raw meat are for grown-up cooks.' : ''} What else would you like?`;
    return out(ids, true, text);
  }

  const kept = pickedRecipes.filter((r) => pool.includes(r));
  const ordered = wish ? rank(pool) : [...kept, ...pool.filter((r) => !kept.includes(r))];
  const ids = ordered.slice(0, 3).map((r) => r.id);
  const changed = unsafe || ids[0] !== picked[0] || pickedRecipes.some((r) => !pool.includes(r));
  if (!changed) return out(ids, false, null);
  const first = ordered[0];
  const onlyTuna = foods.some((g) => g.key === 'seafood') && pool.every((r) => r.ingredients.some((i) => /\btuna\b/i.test(i)));
  const text = `Here’s ${aOrAn(what)} ${what} idea${wish ? ` with ${wish.label}` : ''}: ${lower(first?.title ?? '')}!${onlyTuna ? ' All the Kitchen’s seafood recipes use tuna.' : ''}`;
  return out(ids, true, text);
}

/** @param {string} s */
const lower = (s) => (/^(Chinese|Japanese|Korean|French|Italian|American|Russian|Indian|Greek|Mexican|Thai|Caprese|Margherita|Olivier|Niçoise)\b/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
/** @type {Record<string, string>} */
const ALLERGEN_LABEL = { peanuts: 'peanuts', 'tree-nuts': 'tree nuts', eggs: 'eggs', milk: 'milk', wheat: 'wheat', fish: 'fish', shellfish: 'shellfish', soy: 'soy', sesame: 'sesame' };
/** @param {string} w */
const aOrAn = (w) => (/^[aeiou]/i.test(w) ? 'an' : 'a');
/** @param {string[]} w */
const listWords = (w) => (w.length < 2 ? w.join('') : `${w.slice(0, -1).join(', ')} and ${w[w.length - 1]}`);

/**
 * One line telling the language model which recipes fit the foods and wish in a question, so it can pick well.
 * Null when the question names none.
 * @param {string} question
 * @param {MatchRecipe[]} recipes
 */
export function requestHint(question, recipes) {
  const r = applyRequest(question, recipes, []);
  if (!r.foods.length && !r.cuisine && !r.wish) return null;
  const what = [r.cuisine && `${r.cuisine} food`, r.foods.join(' and ')].filter(Boolean).join(' with ');
  if (r.foods.length || r.cuisine) {
    const both = r.cuisine && r.foods.length;
    const fits = recipes.filter((x) => (!r.cuisine || x.cuisine === r.cuisine) && requestedFoods(question).every((g) => g.has && x.ingredients.some((i) => g.has.test(i))));
    if (fits.length) return `The child asked for ${what}. Only these recipes fit${r.wish ? `, ${r.wish.label} first` : ''}: ${r.ids.join(', ')}.`;
    if (both) return `The child asked for ${what}. No recipe has both: say so plainly, and offer these ${r.cuisine} dishes instead: ${r.ids.join(', ')}.`;
    return `The child asked for ${what}. No recipe on the list has it: say so plainly and choose no recipes.`;
  }
  return `The child wants ${r.wish?.label}: prefer recipes with ${r.wish?.lower ? 'less' : 'more'} ${r.wish?.key} per serving.`;
}
