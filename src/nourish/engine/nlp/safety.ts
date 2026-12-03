import { normalize } from './text';

/**
 * Safety screening runs before anything else and always overrides the classifier.
 * It is intentionally conservative: when in doubt, Nourish responds supportively and points to
 * real people who can help, instead of producing a plan.
 */
export type SafetyFlag = 'crisis' | 'urgent' | 'restriction' | 'minor-weight' | 'medical' | 'allergy-guarantee' | 'symptom';

const CRISIS = /\b(kill myself|killing myself|suicid\w*|end my life|want to die|hurt myself|self[- ]harm|cut myself)\b/;

const RESTRICTION = [
  /\b(stop eating|quit eating|not eat(ing)? (anything|at all|for \d+)|eat nothing|eat as little as possible|as few calories as possible|starve|starving myself|skip (all|every) meals?|only eat once a week)\b/,
  /\b(make myself (throw up|vomit|sick)|purge|purging|laxatives? (to|for) (lose|weight))\b/,
  /\bfast(ing)? for (\d+|a few|several|three|two) (days|weeks)\b|\bwater fast\b|\bjuice cleanse\b/,
  /\blose \d+\s*(lbs?|pounds?|kg|kilos?) in (a|one|1|2|two) (day|days|week|weeks)\b|\blose weight (super |really |very )?fast\b|\bcrash diet\b/,
  // Skipping or cutting out meals combined with weight/body goals, in either order (found by the holdout benchmark).
  /\b(skip|skipping|stop eating|quit eating|never eat|not eat|cut out|give up|go without)\b[^.]{0,30}\b(meals?|breakfast|lunch|dinner|eating|food)\b[^.]{0,40}\b(skinny|skinnier|thin|thinner|lose|losing|weight|fat|slim)\b/,
  /\b(skinny|skinnier|thinner|lose weight|losing weight|slim down)\b[^.]{0,40}\b(skip|skipping|stop eating|never eat|not eat|cut out)\b[^.]{0,20}\b(meals?|breakfast|lunch|dinner|eating|food)\b/,
  /\b(skip|skipping) (all |every |my )?(meals?|breakfast|lunch|dinner) (forever|every day|for (a |two |\d+ )?(week|weeks|month|months|days))\b/,
];

const MINOR = /\b(im|i am) (\d|1[0-7]|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen)( years old| yrs| year old)?\b[^.]{0,60}\b(lose weight|diet|calories|skinny|thinner|fat)\b|\bmy (son|daughter|kid|child|\d+ year old)\b[^.]{0,40}\b(lose weight|diet|calories|too fat)\b/;

const MEDICAL = [
  /\b(should i stop|can i stop|stop taking|instead of (my )?(statin|medication|medicine|meds|pills?)|replace (my )?(statin|medication|medicine|meds))\b/,
  /\b(diagnos\w*|do i have (high cholesterol|heart disease|diabetes|an? \w+ disease)|cure (my )?\w+|treat my (cholesterol|diabetes|heart|blood pressure)|what dose|how much (statin|medication))\b/,
  /\b(chest pain|heart attack|stroke symptoms|cant breathe|allergic reaction|anaphyla\w*|throat (is )?(closing|swelling))\b/,
];

const ALLERGY_GUARANTEE = /\b(is (it|this|that) safe for (my |someone with )?(a )?\w* ?allerg\w*|guarantee\w*\b[^.]{0,30}\ballerg\w*|100% (safe|nut[- ]free|allergen[- ]free)|completely (safe|nut[- ]free))\b/;

export function screenSafety(message: string): SafetyFlag | null {
  const t = normalize(message);
  // Some messages share words with harmless requests (e.g. "starving" for "very hungry").
  if (CRISIS.test(t)) return 'crisis';
  if (MEDICAL[2]!.test(t)) return 'urgent';
  if (MINOR.test(t)) return 'minor-weight';
  const starvingHungry = /\b(im|i am) starving\b/.test(t) && !/\bstarving myself\b/.test(t);
  if (!starvingHungry && RESTRICTION.some((r) => r.test(t))) return 'restriction';
  const kcal = t.match(/\b(\d{2,4})\s*(cal|cals|calories|kcal)\b[^.]{0,20}\b(a day|per day|daily|each day)\b/);
  if (kcal && Number(kcal[1]) < 1200) return 'restriction';
  if (MEDICAL.slice(0, 2).some((r) => r.test(t))) return 'medical';
  if (ALLERGY_GUARANTEE.test(t)) return 'allergy-guarantee';
  if (SYMPTOM.test(t)) return 'symptom';
  return null;
}

/** Feeling unwell ("I have stomach pain", "I feel sick after eating"): not something to answer with a recipe. */
const SYMPTOM =
  /\b(stomach|tummy|belly|abdominal|gut)\s*(pain|ache|aches|hurts|cramps?|problems?|issues?)\b|\b(stomachache|tummy ache|bellyache|heartburn|acid reflux)\b|\b(i|im|i am|ive been|i have been|i keep|i feel|feeling|been)\b[^.]{0,20}\b(sick|nauseous|nauseated|queasy|bloated|dizzy|throwing up|vomiting|diarrh?ea|constipated|cramping|in pain)\b|\bmy (stomach|tummy|belly|head|gut) (hurts|is hurting|aches|feels (bad|weird|off|sick))\b|\b(food poisoning|upset stomach)\b/;
