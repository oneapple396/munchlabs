import type { HelperId, NutrientKey } from '../foods/helpers';
import type { SourceId } from '../foods/sources';

/**
 * A picture by name: a food id, a prop id, `buddy:<who>:<mood>:<pose>`, `group:<group>`, or several joined with `+`.
 * Every name used in lessons is checked by a test.
 */
export type Art = string;

export interface Choice {
  label: string;
  art?: Art;
  correct: boolean;
  /** Why this answer is or is not right. Shown kindly either way. */
  why: string;
}

export type Screen =
  /** A short explanation, optionally with notes to tap open. */
  | { kind: 'learn'; title: string; body: string; art?: Art; notes?: { label: string; art?: Art; text: string }[] }
  /** Cards to turn over one by one. */
  | { kind: 'reveal'; title: string; body?: string; cards: { art: Art; label: string; text: string }[] }
  /** Pick one answer, or every right answer when `multi`. */
  | { kind: 'choose'; title: string; prompt?: string; art?: Art; multi?: boolean; choices: Choice[] }
  /** Put things into groups. An item can belong in more than one bin. */
  | { kind: 'sort'; title: string; prompt: string; bins: { id: string; label: string; art?: Art }[]; items: { art: Art; label: string; bins: string[]; why: string }[] }
  /** Join each thing on the left with its partner on the right. */
  | { kind: 'match'; title: string; prompt: string; pairs: { left: string; leftArt?: Art; right: string; rightArt?: Art; why: string }[] }
  /** Tap steps in the right order. */
  | { kind: 'order'; title: string; prompt: string; steps: { art: Art; label: string; text: string }[] }
  /** Which of two foods has more of a nutrient. Amounts come from USDA data. */
  | { kind: 'compare'; title: string; prompt: string; foods: [string, string]; nutrient: NutrientKey; why: string }
  /** Two foods side by side, showing which jobs each helps with. */
  | { kind: 'jobs'; title: string; body: string; foods: [string, string] }
  /** Tap places on a picture of Pip. */
  | { kind: 'explore'; title: string; prompt: string; spots: { label: string; x: number; y: number; art: Art; text: string }[]; need: number }
  /** Find every food that helps with a job, worked out from USDA data. */
  | { kind: 'detect'; title: string; prompt: string; jobs: HelperId[]; foods: string[]; why: string }
  /** Tap pieces to build something. */
  | { kind: 'assemble'; title: string; prompt: string; parts: { art: Art; label: string }[]; result: { art: Art; title: string; text: string }; note: string }
  /** Put a meal together on a plate. */
  | { kind: 'plate'; title: string; prompt: string; foods: string[]; groups: number };

export interface Lesson {
  /** Stable forever: saved progress and restore codes refer to it. */
  id: string;
  title: string;
  icon: Art;
  objective: string;
  /** One sentence to remember. */
  takeaway: string;
  /** What the completion screen says was learned. */
  learned: string[];
  sources: SourceId[];
  screens: Screen[];
}

/** A special stop on the path. Opening it gives a sticker; the last one can open a game. */
export interface RewardStop {
  id: string;
  kind: 'chest' | 'trophy';
  title: string;
  after: string;
  sticker: { id: string; art: Art; label: string };
  unlocks?: string[];
}

export interface Unit {
  id: string;
  number: number;
  title: string;
  about: string;
  color: string;
  deep: string;
  lessons: Lesson[];
  rewards: RewardStop[];
}

/** A unit still being written: shown on the path as a place to come, never as a button. */
export interface FutureUnit {
  id: string;
  number: number;
  title: string;
  about: string;
}
