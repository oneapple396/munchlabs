/**
 * Lists every fixed sentence the narrator reads in lessons and practice, for pregenerating audio.
 * Run: npx vite-node scripts/narration-text.ts > narration-text.json
 */
import { practiceLesson, PRACTICE_IDS } from '../src/learn/practice';
import type { Lesson, Screen } from '../src/learn/types';
import { ALL_LESSONS } from '../src/learn/units';
import { narrationKey, spokenScreen } from '../src/narration/clips';

const texts = new Set<string>();
const add = (t?: string) => t && t.trim() && texts.add(t.trim());
const screenTexts = (s: Screen) => {
  add(spokenScreen(s));
  if (s.kind === 'choose') {
    add(s.reveal);
    if (s.claim) add(s.claim);
    for (const c of s.choices) if (c.correct) add(c.why);
  }
  if (s.kind === 'steps') for (const st of s.steps) add(`${st.title}. ${st.text}`);
  if (s.kind === 'learn') for (const n of s.notes ?? []) add(n.text);
};
const lessons: Lesson[] = [...ALL_LESSONS, ...PRACTICE_IDS.map(practiceLesson)];
for (const l of lessons) {
  l.screens.forEach(screenTexts);
  add(`Lesson complete! You learned: ${l.learned.join(' ')}`);
}
const list = [...texts].map((t) => ({ key: narrationKey(t), text: t }));
process.stdout.write(JSON.stringify(list, null, 1));
