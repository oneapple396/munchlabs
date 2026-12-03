import { INGREDIENT_BY_ID } from '../../engine/data/ingredients';
import { formatAmount } from '../../engine/format';
import type { IngredientLine } from '../../engine/nutrition/types';

const UNIT_WORD: Record<string, [string, string]> = { cup: ['cup', 'cups'], slice: ['slice', 'slices'], clove: ['clove', 'cloves'], can: ['can', 'cans'], stick: ['stick', 'sticks'], container: ['container', 'containers'] };

export function amountText(line: IngredientLine): string {
  const n = formatAmount(line.amount);
  if (line.unit === 'piece') return n;
  const u = UNIT_WORD[line.unit];
  return `${n} ${u ? (line.amount > 1 ? u[1] : u[0]) : line.unit}`;
}

/** Everyday name ("milk", not "1% milk"), plural when there's more than one. */
export function friendlyName(id: string, amount = 1, unit = ''): string {
  const ing = INGREDIENT_BY_ID[id];
  if (!ing) return id.replace(/-/g, ' ');
  if (id === 'canned-tomatoes') return 'canned tomatoes';
  if (id === 'celery' && unit === 'piece') return amount > 1 ? 'celery stalks' : 'celery stalk';
  const name = ing.name
    .replace(/^(canned light|canned|dried|frozen|plain nonfat|cooked|1%|unsweetened|low-fat|firm|part-skim|grated|semisweet|air-popped|93% lean|80\/20|boneless, skinless|dry|fresh|elbow) /i, '')
    .replace(/ in water$/, '')
    .replace(/ \(.*\)$/, '');
  if (unit === 'piece' && amount > 1 && !/s$/.test(name)) return /(mato|tato|ch|sh|x)$/.test(name) ? `${name}es` : `${name}s`;
  return name;
}
