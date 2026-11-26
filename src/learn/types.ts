import type { HelperId, NutrientKey } from '../foods/helpers';
import type { SourceId } from '../foods/sources';
import type { FoodGroup } from '../foods/types';

export interface BodySpot {
  label: string;
  x: number;
  y: number;
  part: 'brain' | 'eyes' | 'heart' | 'muscles' | 'bones' | 'tummy' | 'knee' | 'blood';
  color: string;
  icon: string;
  text: string;
  foods?: string[];
}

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
  /** A clickable plate: each food group section expands with examples. Dairy is the cup beside it. */
  | { kind: 'plate-groups'; title: string; prompt: string; note: string; groups: Record<FoodGroup, { foods: string[]; text: string }> }
  /** A body diagram with spots to explore. x and y are in a 200 by 300 picture. */
  | { kind: 'body'; title: string; prompt: string; need: number; spots: BodySpot[] }
  /** Send a bite of food through the digestive system, stop by stop. */
  | { kind: 'digestion'; title: string; prompt: string; stops: { place: 'mouth' | 'esophagus' | 'stomach' | 'intestine' | 'blood'; label: string; text: string }[]; time: string }
  /** Watch a carb food become glucose, travel in the blood and power cells. */
  | { kind: 'glucose'; title: string; prompt: string; foods: string[]; steps: [string, string, string] }
  /** Link amino acids, watch the chain fold, then see where proteins go. */
  | { kind: 'protein'; title: string; prompt: string; chain: string; folded: string; uses: { art: Art; label: string; text: string }[]; note: string }
  /** Exact USDA amounts for several foods on one labeled scale. Guess first, then the bars grow. */
  | { kind: 'chart'; title: string; prompt: string; nutrient: NutrientKey; basis: 'serving' | '100g'; foods: string[]; guess?: string; why: string; tags?: Record<string, string> }
  /** A Nutrition Facts label built from USDA data; the listed spots open explanations. */
  | { kind: 'label'; title: string; prompt: string; food: string; spots: { id: string; text: string }[]; guide: string }
  /** Oxygen travels from lungs to muscles in red blood cells; tapping a cell explains iron. */
  | { kind: 'oxygen'; title: string; prompt: string; steps: [string, string, string, string]; iron: string; ironFoods: string[] }
  /** A bone cut open: add calcium foods, then explore its labeled parts. */
  | { kind: 'bone'; title: string; prompt: string; foods: string[]; feed: string; parts: { outer: string; spongy: string; growth: string }; note: string }
  /** Trace foods back to where they come from. */
  | { kind: 'origin'; title: string; prompt: string; need: number; trails: { food: string; steps: { art: Art; label: string; text: string }[] }[] }
  /** Find every food that helps with a job, worked out from USDA data. */
  | { kind: 'detect'; title: string; prompt: string; jobs: HelperId[]; foods: string[]; why: string }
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
