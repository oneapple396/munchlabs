// @ts-check
/**
 * Server-only logic for Pip's Food Quest (used by api/quest.js). From a child's taps (a story theme, a body "power",
 * up to three favourite foods, one food they're not sure about, and the lessons they have finished) the AI writes a
 * short story quest just for them: four story scenes, each with a food-science question about their power that
 * uses their own foods, then a "power plate" made from their favourites and a gentle try-it challenge.
 *
 * Only ids from src/quest/options.js are accepted, so nothing typed and nothing personal reaches the AI. Every line
 * of the reply is checked: exactly one right answer per question, short lengths, and none of the words children's
 * answers must never use (body size, dieting, good/bad foods). A reply that fails is thrown away; the page then
 * plays a quest written ahead of time.
 */
import { LESSONS, pipMaySay } from './pipAI.js';
import { MAX_LOVES, POWERS, QUEST_FOODS, ROUNDS, THEMES } from '../../src/quest/options.js';

const byId = (/** @type {{ id: string }[]} */ list) => new Map(list.map((x) => [x.id, x]));
const THEME = byId(THEMES);
const POWER = /** @type {Map<string, (typeof POWERS)[number]>} */ (byId(POWERS));
const FOOD = /** @type {Map<string, { id: string, name: string }>} */ (byId(QUEST_FOODS));

/** @typedef {{ theme: string, power: string, loves: string[], unsure: string | null, learned: string[] }} QuestInput */
/** @typedef {{ text: string, right: boolean, why: string }} Choice */
/** @typedef {{ scene: string, question: string, choices: Choice[] }} Round */
/** @typedef {{ title: string, intro: string, rounds: Round[], finale: { badge: string, plate: string, tryIt: string } }} Quest */

/**
 * @param {unknown} body
 * @returns {QuestInput | null}
 */
export function readQuestInput(body) {
  const b = /** @type {any} */ (body);
  if (!b || typeof b !== 'object') return null;
  if (typeof b.theme !== 'string' || !THEME.has(b.theme)) return null;
  if (typeof b.power !== 'string' || !POWER.has(b.power)) return null;
  if (!Array.isArray(b.loves) || b.loves.length < 1 || b.loves.length > MAX_LOVES) return null;
  if (!b.loves.every((/** @type {unknown} */ id) => typeof id === 'string' && FOOD.has(id))) return null;
  const loves = [...new Set(/** @type {string[]} */ (b.loves))];
  const unsure = b.unsure == null ? null : typeof b.unsure === 'string' && FOOD.has(b.unsure) && !loves.includes(b.unsure) ? b.unsure : undefined;
  if (unsure === undefined) return null;
  const learned = Array.isArray(b.learned) ? b.learned.filter((/** @type {unknown} */ id) => typeof id === 'string' && Object.hasOwn(LESSONS, id)).slice(0, 60) : [];
  return { theme: b.theme, power: b.power, loves, unsure, learned };
}

const SYSTEM = `You are Pip, a friendly round violet alien who loves food science, and today you are the storyteller of a quest game on a learning website for children aged about 5 to 10.

Write a short story quest made just for this child, from their choices below. The child is the hero and you are their sidekick.

- title: a fun quest name, under 8 words.
- intro: 2 short sentences that start the story in the THEME and say the goal is to grow the POWER.
- rounds: exactly ${ROUNDS}. Each round has:
  - scene: 1 or 2 short sentences moving the story along (something happens, a character needs help).
  - question: one food-science question about the POWER that the hero must answer to go on. Use the child's FAVOURITE FOODS by name in most questions, and use the LESSON FACTS. Mix kinds: which food helps, what a nutrient does, what happens inside the body, which plate gives more of something.
  - choices: exactly 3 short answers (under 10 words each), exactly one with right = true. Wrong answers are plausible to a 7-year-old but clearly wrong once explained.
  - why: for every choice, 1 or 2 short sentences. For the right one, say why it is right. For a wrong one, kindly say what is true instead.
  If the child FINISHED some LESSONS, make at least one question remember one of them and say so in the scene (for example "Remember what you learned about ...?").
- finale:
  - badge: a fun hero title that uses one favourite food (under 6 words), like "Captain Crunchy Carrot".
  - plate: 2 or 3 sentences describing a "power plate" for tonight built from the child's favourite foods, with foods from other groups added to make a balanced plate (about half fruits and vegetables), saying how it helps the POWER.
  - tryIt: if there is a NOT SURE food, 1 or 2 playful sentences inviting one tiny "explorer bite" with a grown-up, saying it's fine not to like it yet and that tasting a food many times helps. If there is none, an empty string.

Rules:
- Simple everyday words a 7-year-old knows. Plain text only: no markdown, lists or emoji.
- True, well-known food science only. Never make up numbers or facts.
- Every food can be part of eating well. Never call foods good, bad, healthy, unhealthy or junk, and never say a favourite food is wrong to eat; talk about what foods do.
- Never talk about body size or weight, losing or gaining weight, dieting or eating less.
- Don't add nuts or peanuts to the plate unless the child picked them.
- Never ask for personal information.`;

const SCHEMA = {
  name: 'food_quest',
  strict: true,
  schema: {
    type: 'object',
    additionalProperties: false,
    required: ['title', 'intro', 'rounds', 'finale'],
    properties: {
      title: { type: 'string' },
      intro: { type: 'string' },
      rounds: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['scene', 'question', 'choices'],
          properties: {
            scene: { type: 'string' },
            question: { type: 'string' },
            choices: {
              type: 'array',
              items: { type: 'object', additionalProperties: false, required: ['text', 'right', 'why'], properties: { text: { type: 'string' }, right: { type: 'boolean' }, why: { type: 'string' } } },
            },
          },
        },
      },
      finale: { type: 'object', additionalProperties: false, required: ['badge', 'plate', 'tryIt'], properties: { badge: { type: 'string' }, plate: { type: 'string' }, tryIt: { type: 'string' } } },
    },
  },
};

/** @param {string} id */
const name = (id) => FOOD.get(id)?.name ?? id;

/** @param {QuestInput} input */
export function questRequest(input, model = process.env.OPENAI_MODEL || 'gpt-5.6-luna') {
  const power = POWER.get(input.power);
  const theme = THEME.get(input.theme);
  const lessonIds = [...new Set([...(power?.lessons ?? []), ...input.learned.filter((id) => !id.endsWith('challenge')).slice(-3)])];
  const facts = lessonIds
    .map((id) => {
      const l = LESSONS[id];
      return l ? `LESSON "${l.title}": ${l.takeaway} ${l.facts.slice(0, 1200)}` : '';
    })
    .filter(Boolean)
    .join('\n\n');
  const finished = input.learned.map((id) => LESSONS[id]?.title).filter(Boolean);
  const child = [
    `THEME: ${theme?.name} (${theme?.hint})`,
    `POWER: ${power?.name}. The science: ${power?.science}.`,
    `FAVOURITE FOODS: ${input.loves.map(name).join(', ')}`,
    `NOT SURE ABOUT: ${input.unsure ? name(input.unsure) : 'none'}`,
    `FINISHED LESSONS: ${finished.length ? finished.join('; ') : 'none yet'}`,
  ].join('\n');
  const reasoning = /^(gpt-5|o\d)/.test(model);
  return {
    model,
    messages: [
      { role: 'system', content: SYSTEM },
      { role: 'system', content: `LESSON FACTS:\n${facts}` },
      { role: 'user', content: child },
    ],
    ...(reasoning ? { max_completion_tokens: 6000 } : { temperature: 0.8, max_tokens: 1800 }),
    store: false,
    response_format: { type: 'json_schema', json_schema: SCHEMA },
  };
}

/** @param {unknown} s @param {number} max */
function line(s, max) {
  if (typeof s !== 'string') return null;
  const t = s.replace(/\*\*|__|[*`#]/g, '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  return t && t.length <= max && pipMaySay(t) ? t : null;
}

/**
 * @param {unknown} completion
 * @param {QuestInput} input
 * @returns {Quest | null}
 */
export function readQuestReply(completion, input) {
  const content = /** @type {any} */ (completion)?.choices?.[0]?.message?.content;
  if (typeof content !== 'string') return null;
  /** @type {any} */
  let out;
  try {
    out = JSON.parse(content);
  } catch {
    return null;
  }
  const title = line(out?.title, 70);
  const intro = line(out?.intro, 360);
  if (!title || !intro || !Array.isArray(out.rounds) || out.rounds.length < ROUNDS - 1) return null;
  /** @type {Round[]} */
  const rounds = [];
  for (const r of out.rounds.slice(0, ROUNDS)) {
    const scene = line(r?.scene, 360);
    const question = line(r?.question, 200);
    if (!scene || !question || !Array.isArray(r.choices) || r.choices.length !== 3) return null;
    /** @type {Choice[]} */
    const choices = [];
    for (const c of r.choices) {
      const text = line(c?.text, 90);
      const why = line(c?.why, 280);
      if (!text || !why || typeof c.right !== 'boolean') return null;
      choices.push({ text, right: c.right, why });
    }
    if (choices.filter((c) => c.right).length !== 1) return null;
    rounds.push({ scene, question, choices });
  }
  const badge = line(out.finale?.badge, 50);
  const plate = line(out.finale?.plate, 420);
  const tryIt = input.unsure ? line(out.finale?.tryIt, 300) : '';
  if (!badge || !plate || tryIt === null) return null;
  return { title, intro, rounds, finale: { badge, plate, tryIt } };
}
