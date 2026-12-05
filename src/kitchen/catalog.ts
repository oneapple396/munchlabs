import { ingredientName } from '../nourish/engine/data/ingredients';
import { RECIPE_BY_ID } from '../nourish/engine/data/recipes';
import { kidNutrition, kidRecipes, type KidNutrition } from './kidKitchen';

/**
 * The Kitchen's recipes as the server-side language model sees them (api/_lib/kitchen-catalog.json).
 * Only kid-safe recipes (kidRecipes) are listed, so the model can only ever pick from these. It never writes recipes,
 * steps or amounts: the page shows the real recipe from src/nourish. Regenerate with `npm run kitchen:catalog`;
 * a test fails if the JSON is out of date.
 */
export interface CatalogRecipe {
  id: string;
  title: string;
  summary: string;
  group: string;
  minutes: number;
  cuisine?: string;
  /** Grown-up steps (knife, heat…). */
  grownUp: number;
  allergens: string[];
  flavors: string[];
  textures: string[];
  ingredients: string[];
  /** One serving, grams (sodium mg). No calories. */
  perServing: KidNutrition | null;
}

let cache: CatalogRecipe[] | null = null;
export function kitchenCatalog(): CatalogRecipe[] {
  return (cache ??= kidRecipes().map((k) => {
    const r = RECIPE_BY_ID[k.id]!;
    return {
      id: k.id,
      title: k.title,
      summary: r.summary,
      group: k.group,
      minutes: k.minutes,
      ...(k.cuisine ? { cuisine: k.cuisine } : {}),
      grownUp: k.grownUpSteps,
      allergens: k.allergens,
      flavors: r.flavors,
      textures: r.textures,
      ingredients: [...new Set(r.ingredients.filter((l) => !l.optional).map((l) => ingredientName(l.ingredientId)))],
      perServing: kidNutrition(k.id),
    };
  }));
}
