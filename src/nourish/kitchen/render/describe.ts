/** Plain-words description of a scene, for screen readers and as the static alternative. */
import { friendlyName } from '../guide/names';
import type { ContainerId, Scene } from '../scene/schema';

const PLACE: Record<ContainerId, string> = { board: 'on a cutting board', bowl: 'in a bowl', pan: 'in a frying pan on the stove', pot: 'in a pot on the stove', tray: 'on a baking tray', dish: 'in a baking dish', muffin: 'in a muffin tin', plate: 'on a plate', jar: 'in a jar', mug: 'in a mug', blender: 'in a blender' };
const STATE: Partial<Record<string, string>> = { sliced: 'slices', diced: 'small cubes', chopped: 'small pieces', grated: 'shreds', halved: 'two halves', mashed: 'a mash', melted: 'liquid' };

function list(xs: string[]): string {
  return xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`;
}

export function describeScene(s: Scene): string {
  const names = list(s.items.slice(0, 5).map((i) => friendlyName(i.ingredientId)));
  const inside = list(s.contents.slice(0, 5).map((c) => friendlyName(c.ingredientId)));
  const what = names || inside || 'the food';
  const where = PLACE[s.container];
  const to = s.items[0] ? STATE[s.items[0].to] : undefined;
  const into = to ? ` It ends up as ${to}.` : '';
  switch (s.action) {
    case 'still':
      return `Picture: ${[names, inside].filter(Boolean).join(', with ') || 'the equipment'} ${where}.`;
    case 'slice':
    case 'dice':
    case 'chop':
      return `Animation: a knife ${s.action === 'slice' && s.items[0]?.to === 'halved' ? 'cuts the ' + what + ' in half' : `${s.action === 'chop' ? 'chops' : s.action === 'dice' ? 'dices' : 'slices'} the ${what}`} ${where}.${into}`;
    case 'grate':
      return `Animation: ${what} is rubbed down a grater.${into}`;
    case 'crack':
      return `Animation: an egg is tapped on the rim, opened, and dropped ${s.container === 'pan' ? 'into the pan' : 'into a bowl'}.`;
    case 'pour':
      return `Animation: ${what} is poured ${where}${inside ? `, over ${inside}` : ''}.`;
    case 'add':
      return `Animation: ${what} is tipped ${where}${inside ? `, with ${inside}` : ''}.`;
    case 'sprinkle':
      return `Animation: ${what} is sprinkled ${where}${inside ? `, over ${inside}` : ''}.`;
    case 'stir':
      return `Animation: a spoon stirs ${what}${names && inside ? ` into ${inside}` : ''} ${where} until combined.`;
    case 'whisk':
      return `Animation: a ${s.tool === 'fork' ? 'fork' : 'whisk'} beats ${what} ${where} until blended.`;
    case 'mash':
      return `Animation: a fork presses down on ${what} ${where} until it is mashed.`;
    case 'spread':
      return `Animation: ${what} is spread ${where}${inside ? `, over ${inside}` : ''}.`;
    case 'flip':
      return 'Animation: a spatula slides under the food in the pan, lifts it and turns it over.';
    case 'transfer':
      return `Animation: a spoon moves ${what} ${s.container === 'plate' ? 'onto a plate' : s.container === 'tray' ? 'onto a tray' : 'into a bowl'}.`;
    case 'cook':
      return `Animation: ${what} cooks ${where}.`;
    case 'simmer':
      return `Animation: ${what} bubbles gently ${where}.`;
    case 'bake':
      return `Animation: ${what} goes into a hot oven ${where}.`;
    case 'preheat':
      return `Animation: an oven is switched on${s.readout ? ` and set to ${s.readout}` : ''} and heats up.`;
    case 'microwave':
      return `Animation: ${what} heats in a microwave.${into}`;
    case 'toast':
      return `Animation: ${what} goes down in a toaster and comes up browned.`;
    case 'blend':
      return `Animation: ${what} is blended smooth.`;
    case 'chill':
      return `Animation: ${what} goes into the fridge or freezer ${where}.`;
    case 'drain':
      return `Animation: ${what} is rinsed and drained in a strainer.`;
    case 'wrap':
      return s.cut === 'halves' ? `Animation: the ${what} is folded in half over its filling.` : `Animation: the ${what} is folded at the sides and rolled up.`;
    case 'dip':
      return `Animation: ${what} is dipped into ${inside || 'a bowl'}.`;
    case 'rest':
      return `Animation: ${inside || 'the food'} rests ${where} while a clock hand turns.`;
  }
}
