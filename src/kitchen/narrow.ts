import type { Allergen } from '../nourish/preferences/types';
import { kitchenCatalog } from './catalog';
import { WORLD, type KidGroup } from './kidKitchen';

/**
 * The Recipe Helper's "three taps" questions, from broad to narrow: what kind of food, then a taste or a part of the
 * world, then any food allergy. The answers become one plain question for the helper ("A snack that’s crunchy. I’m
 * allergic to peanuts."), so the same safety checks and request rules apply as when a child types. An allergy is
 * said as "I’m allergic to…" because that is what the allergy checks read.
 */
export type Kind = KidGroup | 'world';
export const KINDS: { id: Kind; label: string; food: string; words: string }[] = [
  { id: 'breakfast', label: 'Breakfast', food: 'egg', words: 'A breakfast' },
  { id: 'meals', label: 'Lunch or dinner', food: 'pasta', words: 'A lunch or dinner' },
  { id: 'snacks', label: 'A snack', food: 'apple', words: 'A snack' },
  { id: 'treats', label: 'A sweet treat', food: 'cookie', words: 'A sweet treat' },
  { id: 'world', label: 'Food from around the world', food: 'sushi', words: 'Something' },
];

/** Tastes and textures a child might want, with how each reads in the question. */
const TASTES: { id: string; label: string; food: string; words: string }[] = [
  { id: 'crunchy', label: 'Crunchy', food: 'carrot', words: 'that’s crunchy' },
  { id: 'creamy', label: 'Creamy', food: 'yogurt', words: 'that’s creamy' },
  { id: 'warm', label: 'Warm', food: 'pasta', words: 'that’s warm' },
  { id: 'cold', label: 'Cold', food: 'blueberries', words: 'that’s cold' },
  { id: 'fruity', label: 'Fruity', food: 'strawberries', words: 'that’s fruity' },
  { id: 'cheesy', label: 'Cheesy', food: 'cheese', words: 'that’s cheesy' },
  { id: 'chocolate', label: 'Chocolatey', food: 'cookie', words: 'with chocolate' },
  { id: 'spicy', label: 'A little spicy', food: 'taco', words: 'that’s a little spicy' },
  { id: 'savory', label: 'Savory', food: 'broccoli', words: 'that’s savory' },
  { id: 'sweet', label: 'Sweet', food: 'banana', words: 'that’s sweet' },
];

export interface Choice {
  id: string;
  label: string;
  food?: string;
  words: string;
}

/** Question 2: a part of the world, or the tastes that at least two recipes of that kind have (up to six). */
export function secondChoices(kind: Kind): { question: string; choices: Choice[] } {
  if (kind === 'world') return { question: 'Which part of the world?', choices: WORLD.map((w) => ({ id: w.id, label: w.label, food: w.food, words: w.label })) };
  const recipes = kitchenCatalog().filter((r) => r.group === kind);
  const count = (t: string) => recipes.filter((r) => r.flavors.includes(t) || r.textures.includes(t)).length;
  const tastes = TASTES.filter((t) => count(t.id) >= 2)
    .sort((a, b) => count(b.id) - count(a.id))
    .slice(0, 6);
  return { question: 'What sounds yummy?', choices: [...tastes, { id: 'any', label: 'Surprise me!', words: '' }] };
}

/** Question 3: food allergies. */
export const LEAVE_OUT: { id: Allergen | 'none'; label: string }[] = [
  { id: 'none', label: 'No allergies, show me!' },
  { id: 'peanuts', label: 'Peanuts' },
  { id: 'tree-nuts', label: 'Tree nuts' },
  { id: 'eggs', label: 'Eggs' },
  { id: 'milk', label: 'Milk' },
  { id: 'wheat', label: 'Wheat' },
  { id: 'fish', label: 'Fish' },
  { id: 'soy', label: 'Soy' },
  { id: 'sesame', label: 'Sesame' },
];

/** The three answers as one question for the Recipe Helper. */
export function narrowQuestion(kind: Kind, second: Choice, leaveOut: Allergen | 'none'): string {
  const k = KINDS.find((x) => x.id === kind)!;
  const what = kind === 'world' ? `Something ${second.words}` : second.words ? `${k.words} ${second.words}` : k.words;
  const out = LEAVE_OUT.find((x) => x.id === leaveOut);
  return leaveOut === 'none' || !out ? what : `${what}. I’m allergic to ${out.label.toLowerCase()}.`;
}
