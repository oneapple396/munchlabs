/** Keeps numbers inside step text (pieces shaped, water added) consistent when servings change. */
import { formatAmount } from '../../engine/format';

const GLYPH: Record<string, number> = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 };
const WORD: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, six: 6, eight: 8, twelve: 12 };
const NUM_WORD = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];

export function parseNumber(s: string): number {
  const t = s.trim().toLowerCase();
  if (WORD[t]) return WORD[t]!;
  const m = t.match(/^(\d+)?([½¼¾⅓⅔⅛])?$/);
  return m ? Number(m[1] ?? 0) + (m[2] ? GLYPH[m[2]]! : 0) : NaN;
}

const N = '(?:\\d+[½¼¾⅓⅔⅛]?|[½¼¾⅓⅔⅛])';
/** Things whose count follows the amount of food. Times, temperatures, pan sizes and portion sizes never match. */
const WHOLE = 'small mounds|mounds|small balls|balls|squares|patties|wells|cups of a muffin tin';
const PART = 'cups? water|tbsp (?:warm )?water|tablespoons? of water|tbsp ground flaxseed';

export function scaleStepText(text: string, factor: number): string {
  if (factor === 1) return text;
  return text
    .replace(new RegExp(`\\b(${N}) (${WHOLE})\\b`, 'g'), (_a, n: string, u: string) => `${Math.max(1, Math.round(parseNumber(n) * factor))} ${u}`)
    .replace(new RegExp(`(${N})(?:–(${N}))? (${PART})\\b`, 'g'), (_a, lo: string, hi: string | undefined, u: string) => {
      const x = parseNumber(lo) * factor;
      const y = hi ? parseNumber(hi) * factor : undefined;
      return `${formatAmount(x)}${y !== undefined ? `–${formatAmount(y)}` : ''} ${u}`;
    })
    .replace(/\bbetween two bowls\b/g, () => {
      const n = Math.max(1, Math.round(2 * factor));
      return n === 1 ? 'into one bowl' : `between ${NUM_WORD[n] ?? n} bowls`;
    });
}
