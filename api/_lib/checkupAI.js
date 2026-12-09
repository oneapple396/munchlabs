// @ts-check
/**
 * Server-only logic for Pip's Food Check-up (used by api/checkup.js). The child's tapped foods, plate and water are
 * turned into findings by fixed rules (src/checkup/result.js): what is going well, and at most three food groups to
 * eat more of (level-ups). The AI then writes
 * them up warmly for this child, in its own words, and picks two Kitchen recipes that fit the level-ups. It never
 * says anything is wrong, never diagnoses, and never talks about body size or dieting; every line is checked, and the
 * recipes must be real Kitchen recipes. A reply that fails is thrown away and the page shows ready-made words.
 */
import { LEVEL_UPS, STRENGTHS, CHECKUP, GUIDE_PLATE, PLATE_GROUPS, WATER_GOAL } from '../../src/checkup/questions.js';
import { findings, readAnswers } from '../../src/checkup/result.js';
import catalog from './kitchen-catalog.json' with { type: 'json' };
import { pipMaySay } from './pipAI.js';

/** @type {{ id: string, title: string, group: string, allergens: string[], ingredients: string[], perServing: Record<string, number> | null }[]} */
const RECIPES = /** @type {any} */ (catalog);
const RECIPE_IDS = new Set(RECIPES.map((r) => r.id));

/** @param {unknown} body */
export function readCheckupInput(body) {
  const answers = readAnswers(/** @type {any} */ (body)?.answers);
  return answers ? { answers } : null;
}

const SYSTEM = `You are Pip, a friendly round violet alien who loves food science, on a learning website for children aged about 3 to 12. A child just did a fun "food check-up" by tapping answers about how they usually eat and drink.

Write their result, speaking to the child, warm and encouraging, in simple words a 7-year-old knows:
- headline: one cheerful sentence about their check-up (under 12 words).
- strengths: one item for each thing in GOING WELL (at most 3; if there are none, one item praising them for answering honestly). title: a fun superpower name (under 5 words). text: one sentence saying what it does for their body.
- levelUps: one item for each LEVEL-UP (what their body would love more of), in the same order. title: a fun name (under 5 words). tip: one small, doable thing to try this week, using the foods they tapped (for example, if they like carrots, carrot sticks at lunch; if they drink juice, swap one juice a day for water). why: one sentence of food science saying how it helps.
- recipes: exactly 2 recipes from the RECIPES list that fit the level-ups (ids exactly as written). why: one short sentence linking it to a level-up.
- cheer: one encouraging sentence to finish.

Rules:
- Never say anything the child does is wrong or bad, never scold, and never make them feel guilty. Talk about adding and swapping, not cutting out.
- Never call foods good, bad, healthy, unhealthy or junk, and never talk about body size or weight, losing or gaining weight, dieting or eating less.
- This is a game, not a doctor's check-up: no medical advice or diagnosis.
- True, well-known food science only; no made-up numbers. Plain text only: no markdown, lists or emoji.`;

const SCHEMA = {
  name: 'food_checkup',
  strict: true,
  schema: {
    type: 'object',
    additionalProperties: false,
    required: ['headline', 'strengths', 'levelUps', 'recipes', 'cheer'],
    properties: {
      headline: { type: 'string' },
      strengths: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['title', 'text'], properties: { title: { type: 'string' }, text: { type: 'string' } } } },
      levelUps: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['title', 'tip', 'why'], properties: { title: { type: 'string' }, tip: { type: 'string' }, why: { type: 'string' } } } },
      recipes: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['id', 'why'], properties: { id: { type: 'string' }, why: { type: 'string' } } } },
      cheer: { type: 'string' },
    },
  },
};

/** @param {{ answers: import('../../src/checkup/result.js').Answers }} input */
export function checkupRequest(input, model = process.env.OPENAI_MODEL || 'gpt-5.6-luna') {
  const { strengths, levelUps } = findings(input.answers);
  const a = input.answers;
  const said = [
    ...CHECKUP.flatMap((q) => (q.kind === 'pick' ? [`${q.ask} ${(a.picks[q.id] ?? []).map((id) => q.choices.find((c) => c.id === id)?.label).filter(Boolean).join(', ') || 'nothing tapped'}`] : [])),
    `Their plate: ${PLATE_GROUPS.map((g) => `${g.label} ${a.plate[g.id]}% (guide ${GUIDE_PLATE[/** @type {keyof typeof GUIDE_PLATE} */ (g.id)]}%)`).join(', ')}`,
    `Water: ${a.water} cups a day (guide about ${WATER_GOAL})`,
  ].join('\n');
  const well = strengths.map((s) => `- ${STRENGTHS[/** @type {keyof typeof STRENGTHS} */ (s)].title}: ${STRENGTHS[/** @type {keyof typeof STRENGTHS} */ (s)].text}`).join('\n') || 'none';
  const ups = levelUps.map((l) => `- ${LEVEL_UPS[/** @type {keyof typeof LEVEL_UPS} */ (l)].title}: ${LEVEL_UPS[/** @type {keyof typeof LEVEL_UPS} */ (l)].tip} (${LEVEL_UPS[/** @type {keyof typeof LEVEL_UPS} */ (l)].why})`).join('\n');
  // Recipes that fit the level-ups first, then the rest of the Kitchen, one short line each.
  const fit = new Set(levelUps.flatMap((l) => LEVEL_UPS[/** @type {keyof typeof LEVEL_UPS} */ (l)]?.recipes ?? []));
  const lines = [...RECIPES].sort((a, b) => Number(fit.has(b.id)) - Number(fit.has(a.id))).map((r) => {
    const p = r.perServing ?? {};
    return `${r.id} | ${r.title} | ${r.group} | sugars ${p.sugars ?? '?'}g, fiber ${p.fiber ?? '?'}g, protein ${p.protein ?? '?'}g${fit.has(r.id) ? ' | fits a level-up' : ''}`;
  });
  const reasoning = /^(gpt-5|o\d)/.test(model);
  return {
    model,
    messages: [
      { role: 'system', content: SYSTEM },
      { role: 'system', content: `RECIPES (id | title | kind | one serving):\n${lines.join('\n')}` },
      { role: 'user', content: `THE CHILD'S ANSWERS:\n${said}\n\nGOING WELL:\n${well}\n\nLEVEL-UPS:\n${ups}` },
    ],
    ...(reasoning ? { max_completion_tokens: 4000 } : { temperature: 0.6, max_tokens: 900 }),
    store: false,
    response_format: { type: 'json_schema', json_schema: SCHEMA },
  };
}

/** @param {unknown} s @param {number} max */
function line(s, max) {
  if (typeof s !== 'string') return null;
  const t = s.replace(/\*\*|__|[*`#]/g, '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  return t && t.length <= max && pipMaySay(t) && !/\b(wrong|bad|should not|shouldn[’']t|never eat|stop eating)\b/i.test(t) ? t : null;
}

/**
 * @param {unknown} completion
 * @param {{ answers: import('../../src/checkup/result.js').Answers }} input
 */
export function readCheckupReply(completion, input) {
  const content = /** @type {any} */ (completion)?.choices?.[0]?.message?.content;
  if (typeof content !== 'string') return null;
  /** @type {any} */
  let out;
  try {
    out = JSON.parse(content);
  } catch {
    return null;
  }
  const headline = line(out?.headline, 120);
  const cheer = line(out?.cheer, 200);
  if (!headline || !cheer) return null;
  const want = findings(input.answers).levelUps.length;
  const strengths = (Array.isArray(out.strengths) ? out.strengths : []).slice(0, 3).map((/** @type {any} */ s) => ({ title: line(s?.title, 50), text: line(s?.text, 220) }));
  const levelUps = (Array.isArray(out.levelUps) ? out.levelUps : []).slice(0, want).map((/** @type {any} */ s) => ({ title: line(s?.title, 50), tip: line(s?.tip, 260), why: line(s?.why, 260) }));
  const recipes = (Array.isArray(out.recipes) ? out.recipes : [])
    .filter((/** @type {any} */ r) => typeof r?.id === 'string' && RECIPE_IDS.has(r.id))
    .slice(0, 2)
    .map((/** @type {any} */ r) => ({ id: r.id, why: line(r.why, 200) }));
  if (!strengths.length || levelUps.length !== want || recipes.length !== 2) return null;
  if ([...strengths, ...levelUps, ...recipes].some((x) => Object.values(x).some((v) => v === null))) return null;
  if (recipes[0].id === recipes[1].id) return null;
  return { headline, strengths, levelUps, recipes, cheer };
}
