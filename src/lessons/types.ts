import type { ComponentType } from 'react';
import type { BackdropId } from '../art/Backdrop';
import type { Mood, Pose } from '../art/Buddy';
import type { SourceId } from '../foods/sources';
import type { FoodColor, FoodGroup } from '../foods/types';

/** Lessons are data. Each scene names one activity; LessonPlayer draws everything around it. */
export interface DayStop {
  id: string;
  label: string;
  backdrop: BackdropId;
  mood: Mood;
  pose: Pose;
  /** How busy the energy sparks are. Never shown as a number. */
  sparks: number;
  text: string;
  finds: { id: string; art: string; label: string; text: string }[];
}
export interface DayActivity {
  kind: 'day';
  stops: DayStop[];
}
export interface TrailActivity {
  kind: 'trail';
  foods: string[];
  lines: Record<string, string>;
  digest: string;
  legs: string[];
  arrive: string;
}
export interface MarketActivity {
  kind: 'market';
  rounds: string[][];
  stallText: Record<FoodGroup, string>;
  notHere: Record<FoodGroup, string>;
}
export interface ScannerActivity {
  kind: 'scanner';
  foods: string[];
}
export interface RainbowActivity {
  kind: 'rainbow';
  foods: string[];
  colorText: Record<FoodColor, string>;
}
export interface MixerActivity {
  kind: 'mixer';
  reels: { label: string; foods: string[] }[];
}
export interface PlateActivity {
  kind: 'plate';
  foods: string[];
  prompt: string;
}
export type Activity = DayActivity | TrailActivity | MarketActivity | ScannerActivity | RainbowActivity | MixerActivity | PlateActivity;

/** An optional question. Every answer gets a kind explanation and none of them block anything. */
export interface Wonder {
  id: string;
  question: string;
  options: { label: string; art?: string; right: boolean; reply: string }[];
}

export interface Scene {
  id: string;
  title: string;
  text: string;
  /** What to do, in a few words. */
  todo: string;
  backdrop: BackdropId;
  activity: Activity;
  wonder?: Wonder;
  /** Learning objective and evidence, checked by tests and listed in the docs. */
  objective: string;
  sources: SourceId[];
  nextLabel?: string;
}

export interface Lesson {
  id: string;
  number: number;
  title: string;
  about: string;
  objectives: string[];
  scenes: Scene[];
  unlocks: string[];
}

export interface ActivityProps<A extends Activity = Activity> {
  activity: A;
  /** Kept while the lesson is open, so going back shows the scene as it was left. */
  state: unknown;
  setState: (next: unknown) => void;
  /** Pip says something: shown in the bubble, announced, and read aloud when reading is on. */
  say: (text: string, mood?: Mood) => void;
  /** Records a discovery. */
  find: (id: string) => void;
}
export type ActivityView<A extends Activity> = ComponentType<ActivityProps<A>>;
