/**
 * The Kitchen helper's voice for children. Nourish's engine writes its answers for adults ("With what you have,
 * try…", "Nutrition effects are calculated from USDA data…"). These rules re-say the same thing simply and warmly,
 * without changing what was recommended. The engine itself is left untouched, so it stays identical to Nourish.
 */
type Rule = [RegExp, string | ((...m: string[]) => string)];

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Whole sentences: matched on the full line. */
const LINES: Rule[] = [
  [/^Try (.+)\.$/, (_, r) => `Ooh, how about ${low(r)}? Yum!`],
  [/^How about (.+)\?$/, (_, r) => `How about ${low(r)}? Sounds tasty!`],
  [/^Here’s another option: (.+)\.$/, (_, r) => `Here’s another idea: ${low(r)}!`],
  [/^Here’s something quicker: (.+)\.$/, (_, r) => `Here’s a quicker one: ${low(r)}!`],
  [/^For (\w+), try this: (.+)\.$/, (_, m, r) => `For ${m === 'snack' || m === 'dessert' ? `a ${m}` : m}, you could make ${low(r)}!`],
  [/^With what you have, try (.+)\.$/, (_, r) => `You can make ${low(r)} with what you have!`],
  [/^Here’s how to make (.+), step by step\.$/, (_, r) => `Let’s make ${r}! Tap “Cook it” to see every step.`],
  [/^Here’s (.+) for (\d+)\.$/, (_, r, n) => `Here’s ${r}, now enough for ${n} people!`],
  [/^For (.+?) in (.+), (.+) is a good place to start\.$/, (_, a, _r, b) => `Instead of ${a}, try ${b}!`],
  [/^For (.+?), (.+) is a good place to start\.$/, (_, a, b) => `Instead of ${a}, try ${b}!`],
  [/^Good news — (.+?) is already (\w+) in its ingredient list, so it still works\.$/, (_, r, d) => `Good news! ${cap(r)} is already ${d}.`],
  [/^Good news — (.+?) has no (.+?) in its ingredient list, so it still works\.$/, (_, r, x) => `Good news! ${cap(r)} doesn’t need any ${x}.`],
  [/^I don’t write poems or stories.*$/, 'I’m a kitchen helper, so I can’t write poems or stories. But I love finding recipes! What do you feel like eating?'],
  [/^Anything I can help you find\?$/, 'What would you like to cook?'],
  [/^Anything else\?$/, 'What else would you like to cook?'],
  [/^Here’s what I found\.$/, 'Here’s what I know!'],
  [/^You’re welcome!.*$/, 'You’re welcome! Happy cooking!'],
  [/^(Good (morning|afternoon|evening)|Hi|Hello)! I’m Nourish\.$/, (_, g) => `${g}! I’m the Kitchen helper.`],
  [/^I’m Nourish/, 'I’m the Kitchen helper'],
  [/^I don’t recognise “(.+?)” as an ingredient yet.*$/, (_, x) => `I’m not sure about ${x}, so ask a grown-up to check the recipe with you.`],
  [/^I’ll remember that you have (.+) for the rest of this chat\.$/, (_, x) => `Got it! You have ${x}.`],
  [/^I’ll remember that you don’t have (.+?) for the rest of this chat.*$/, (_, x) => `Got it! No ${x}. I’ll skip recipes that need them.`],
  [/^I read “.+$/, (s) => s.replace(/^I read /, 'I think you meant: ').replace(/ as /g, ' → ')],
  [/^Some steps use a hot stove\..*$/, 'Some steps use a hot stove, so a grown-up helps with those.'],
  [/^Heads up: this one isn’t (\w+).*$/, (_, x) => `This one isn’t ${x}, but it’s the closest I have!`],
  [/^I don’t have that exact dish yet.*$/, 'I don’t have that exact recipe, but this one is close!'],
  [/^Nothing (like that|fits).*closest match\.$/, 'I couldn’t find one with everything, but this one is close!'],
  [/^I didn’t find a (\w+) recipe that fits everything.*$/, (_, m) => `I couldn’t find a ${m} that fits, so here’s something else you might like!`],
  [/^Fits ([\w-]+) \(based on its ingredient list\)$/, (_, d) => `${cap(d.replace('-free', ''))}-free: none in the ingredients (check labels with a grown-up)`],
  [/^No (.+) ingredients in the recipe$/, (_, x) => `No ${x} in this recipe`],
  [/^(.+), just as you asked$/, (_, x) => `${x}, just like you wanted!`],
  [/^Ready in (\d+) min with no cooking$/, (_, n) => `Ready in ${n} minutes, no cooking!`],
  [/^Ready in (\d+) min$/, (_, n) => `Ready in ${n} minutes`],
  [/^Works well for (\w+)$/, (_, m) => `Great for ${m}`],
  [/^Uses your (.+)$/, (_, x) => `Uses your ${x}`],
  [/^You’ll also need: (.+)$/, (_, x) => `You’ll also need ${x}`],
];

/** Lines that are for grown-ups (data sources, disclaimers, technical caveats): left out for children. */
const DROP = [/USDA|FoodData Central|SR Legacy/, /not medical advice/i, /^Substitutions rarely behave/, /^Scaled from \d+ to \d+ servings/, /Nourish recipes/, /Dietary Guidelines/];

/** Suggested next questions, said the way a child would ask them. */
const CHIPS: Record<string, string> = {
  'Another option': 'Show me another!',
  'Something faster': 'Something quicker',
  'Make it quicker': 'Something quicker',
  'More fiber': 'Add more fiber',
  'Make it higher in fiber': 'Add more fiber',
  'A snack idea': 'A snack idea!',
  'What should I eat for dinner?': 'Ideas for dinner',
  'What should I eat for lunch?': 'Ideas for lunch',
  'Can I make this myself?': 'Can I make this myself?',
  'How do I know when it’s done?': 'How do I know it’s done?',
  'Something different': 'Something different',
};

/** One line in the children's voice, or null when it is for grown-ups only. */
export function kidSay(line: string): string | null {
  const t = line.trim();
  if (!t || DROP.some((d) => d.test(t))) return null;
  for (const [re, to] of LINES) {
    const m = t.match(re);
    if (m) return typeof to === 'string' ? t.replace(re, to) : t.replace(re, (...args) => (to as (...a: string[]) => string)(...(args.slice(0, m.length) as string[])));
  }
  return t;
}
export const kidSayAll = (xs: string[]) => xs.map(kidSay).filter((x): x is string => !!x);
export const kidChip = (x: string) => CHIPS[x] ?? x.replace(/^I don't have /, 'I don’t have ');
