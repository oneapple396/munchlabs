// @ts-check
/**
 * Server-only logic for Snap your fridge (used by api/fridge.js): a grown-up takes a photo of the food in a fridge or
 * cupboard, and a vision model lists the foods it can see, using ONLY the names of foods the Kitchen's recipes use
 * (from kitchen-catalog.json). The page then asks the Recipe Helper "I have …", so every recipe rule still applies.
 *
 * The photo is shrunk in the browser before it is sent, is sent once at low detail, and is never stored: not here,
 * and OpenAI is asked not to store it. The model is told to ignore anything that isn't food, such as people.
 */
import catalog from './kitchen-catalog.json' with { type: 'json' };

/** The longest photo accepted, as a data URL (about 1 MB of JPEG). The page sends about 100 KB. */
export const MAX_IMAGE = 1_400_000;
export const MAX_FOODS = 10;

/** Plain names for the foods the recipes use ("canned black beans" → "black beans"). */
const plain = (/** @type {string} */ n) =>
  n
    .replace(/\s*\(.*\)$/, '')
    .replace(/^(canned light|canned diced|canned|cooked|frozen|dried|fresh|low-fat|plain nonfat|part-skim|low-sodium|firm|grated|ground|toasted|unsweetened|semisweet|air-popped|1%)\s+/i, '')
    .replace(/ in water$/, '')
    .trim();
/** Foods a photo might show. Seasonings, oils and baking basics are left out: a picture can't tell them apart. */
const BASICS = /^(salt|water|black pepper|cayenne pepper|baking powder|baking soda|chili powder|cumin|curry powder|garlic powder|oregano|paprika|cinnamon|turmeric|vanilla extract|granulated sugar|brown sugar|all-purpose flour|whole-wheat flour|buckwheat flour|canola oil|olive oil|sesame oil|balsamic vinegar|flaxseed)$/i;
/** @type {string[]} */
export const FOOD_NAMES = [...new Set(/** @type {any[]} */ (catalog).flatMap((r) => r.ingredients).map(plain))].filter((n) => !BASICS.test(n)).sort();
const BY_LOWER = new Map(FOOD_NAMES.map((n) => [n.toLowerCase(), n]));

const SYSTEM = `You look at a photo of the inside of a fridge, a cupboard or a kitchen counter and list the foods you can clearly see.

Rules:
- Use ONLY names from the FOODS list below, written exactly as they appear there. Never list anything else.
- Only list a food when you are fairly sure it is there (a carton labelled milk counts as milk). Leave out anything you are unsure of.
- Ignore anything that is not food, including people, faces, hands, pets, writing and papers. Never describe them.
- If the photo shows no food, return an empty list.

FOODS: ${FOOD_NAMES.join(', ')}`;

const SCHEMA = {
  name: 'fridge_foods',
  strict: true,
  schema: { type: 'object', additionalProperties: false, required: ['foods'], properties: { foods: { type: 'array', items: { type: 'string' } } } },
};

const DATA_URL = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

/**
 * @param {unknown} body
 * @returns {{ image: string } | null}
 */
export function readFridgeInput(body) {
  const b = /** @type {any} */ (body);
  if (!b || typeof b !== 'object' || typeof b.image !== 'string') return null;
  if (b.image.length > MAX_IMAGE || !DATA_URL.test(b.image)) return null;
  return { image: b.image };
}

/** @param {{ image: string }} input */
export function fridgeRequest(input, model = process.env.FRIDGE_MODEL || 'gpt-4o') {
  return {
    model,
    messages: [
      { role: 'system', content: SYSTEM },
      {
        role: 'user',
        content: [
          { type: 'text', text: 'Which foods from the list can you see?' },
          { type: 'image_url', image_url: { url: input.image, detail: 'low' } },
        ],
      },
    ],
    temperature: 0,
    max_tokens: 300,
    store: false,
    response_format: { type: 'json_schema', json_schema: SCHEMA },
  };
}

/**
 * Keeps only names on the list (any others are dropped), without repeats.
 * @param {unknown} completion
 * @returns {{ foods: string[] } | null}
 */
export function readFridgeReply(completion) {
  const content = /** @type {any} */ (completion)?.choices?.[0]?.message?.content;
  if (typeof content !== 'string') return null;
  try {
    const out = JSON.parse(content);
    if (!out || !Array.isArray(out.foods)) return null;
    const foods = [...new Set(out.foods.filter((/** @type {unknown} */ x) => typeof x === 'string').map((/** @type {string} */ x) => BY_LOWER.get(x.trim().toLowerCase())).filter(Boolean))];
    return { foods: /** @type {string[]} */ (foods).slice(0, MAX_FOODS) };
  } catch {
    return null;
  }
}
