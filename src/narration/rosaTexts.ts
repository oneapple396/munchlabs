import { chefIntro, chefShow, KITCHEN_HELLO } from '../kitchen/chefShow';
import { kidGuide, kidRecipes } from '../kitchen/kidKitchen';
import { narrationKey } from './clips';
import { chefSentences } from './narration';

/**
 * Every sentence Chef Rosa says when a recipe is cooked as written: her hello on the recipes page, and each recipe's
 * Get ready lines, steps and finale. Her clips (public/rosa, Kokoro voice bf_isabella) cover exactly this list; lines
 * that change with swaps, and her AI answers, are made by the site's server in the same voice.
 */
export function rosaTexts(): { key: string; text: string }[] {
  const texts = new Set<string>();
  const add = (t: string) => chefSentences(t).forEach((s) => texts.add(s.replace(/\s+/g, ' ')));
  add(KITCHEN_HELLO);
  for (const r of kidRecipes()) {
    const g = kidGuide(r.id);
    if (!g) continue;
    const show = chefShow(g);
    add(chefIntro(show));
    Object.values(show.steps).forEach(add);
    add(show.finale);
  }
  return [...texts].map((t) => ({ key: narrationKey(t), text: t }));
}
