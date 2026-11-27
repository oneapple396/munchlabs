import { practiceLesson, PRACTICE_IDS } from '../learn/practice';
import type { Lesson, Screen } from '../learn/types';
import { ALL_LESSONS } from '../learn/units';
import { narrationKey, spokenScreen } from './clips';

/**
 * Every fixed sentence the narrator reads in lessons and practice: the list that pregenerated clips cover.
 * Used by the clip generator and by a test that checks every sentence has its clip.
 */
export function narrationTexts(): { key: string; text: string }[] {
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
    if (s.kind === 'flavor') {
      add(s.open);
      add(s.blocked);
    }
    if (s.kind === 'learn') for (const n of s.notes ?? []) add(n.text);
  };
  const lessons: Lesson[] = [...ALL_LESSONS, ...PRACTICE_IDS.map(practiceLesson)];
  for (const l of lessons) {
    l.screens.forEach(screenTexts);
    add(`Lesson complete! You learned: ${l.learned.join(' ')}`);
  }
  return [...texts].map((t) => ({ key: narrationKey(t), text: t }));
}
