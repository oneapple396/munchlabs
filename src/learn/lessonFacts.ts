import { screenSpeech } from './speech';
import type { Screen } from './types';
import { ALL_LESSONS } from './units';

/**
 * What Ask Pip may use to answer a question about a lesson (api/_lib/lesson-facts.json, written by
 * `npm run pip:facts`; a test checks it stays in step). Every sentence the lesson says aloud, plus the "why" behind
 * each answer, so Pip answers from the lesson itself and not from guesses.
 */
export interface LessonFacts {
  title: string;
  objective: string;
  takeaway: string;
  facts: string;
}

const whys = (s: Screen): string[] => {
  switch (s.kind) {
    case 'choose':
      return [...s.choices.filter((c) => c.correct).map((c) => c.why), s.reveal ?? ''];
    case 'sort':
      return s.items.map((i) => i.why);
    case 'match':
      return s.pairs.map((p) => p.why);
    case 'compare':
      return [s.why];
    default:
      return [];
  }
};

/** Up to about 4,000 characters per lesson: plenty for a short answer, small enough for a quick, cheap request. */
const MAX = 4000;

export function lessonFacts(): Record<string, LessonFacts> {
  const out: Record<string, LessonFacts> = {};
  for (const l of ALL_LESSONS) {
    const lines = [...new Set(l.screens.flatMap((s) => [...screenSpeech(s), ...whys(s)]).map((x) => x.replace(/[\s␞]+/g, ' ').trim()).filter((x) => x.length > 2))];
    let facts = '';
    for (const line of [...l.learned, ...lines]) {
      if (facts.length + line.length + 1 > MAX) break;
      facts += (facts ? '\n' : '') + line;
    }
    out[l.id] = { title: l.title, objective: l.objective, takeaway: l.takeaway, facts };
  }
  return out;
}
