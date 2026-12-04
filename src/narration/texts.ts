import { FOODS } from '../foods/foods';
import { AVOIDS, RECIPES, REQUESTS } from '../games/cafe/menu';
import { orderText } from '../games/cafe/model';
import { practiceLesson, PRACTICE_IDS } from '../learn/practice';
import { foodCardText, screenSpeech } from '../learn/speech';
import type { Lesson } from '../learn/types';
import { ALL_LESSONS } from '../learn/units';
import { groupSentence } from '../ui/FoodCard';
import { narrationKey, partsOf } from './clips';
import { LIVE_TIPS } from '../learn/live/tips';

/**
 * Every sentence the app can read aloud: each lesson and practice screen (introduction, tapped content and every
 * piece of feedback, from `screenSpeech`), lesson completion, food cards and café orders. Pregenerated clips cover
 * exactly this list; a test checks that every sentence has its clip and that the screens speak only these.
 */
export function narrationTexts(): { key: string; text: string }[] {
  const texts = new Set<string>();
  // A reading made of parts plays one clip per part.
  const add = (t?: string) => t && partsOf(t).forEach((p) => texts.add(p.replace(/\s+/g, ' ')));
  const lessons: Lesson[] = [...ALL_LESSONS, ...PRACTICE_IDS.map(practiceLesson)];
  for (const l of lessons) {
    l.screens.forEach((s) => screenSpeech(s).forEach(add));
    add(`Lesson complete! You learned: ${l.learned.join(' ')}`);
  }
  LIVE_TIPS().forEach(add);
  for (const f of FOODS) add(foodCardText(f.id, groupSentence(f.id)));
  const mains = [...Object.keys(RECIPES).map((recipe) => ({ recipe })), ...Object.keys(REQUESTS).map((request) => ({ request }))];
  for (const m of mains) for (const avoid of [undefined, ...Object.keys(AVOIDS)]) add(orderText({ guest: 'pip', ...m, avoid } as Parameters<typeof orderText>[0]));
  return [...texts].map((t) => ({ key: narrationKey(t), text: t }));
}
