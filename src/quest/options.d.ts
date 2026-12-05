export interface QuestTheme {
  id: string;
  name: string;
  hint: string;
  color: string;
}
export interface QuestPower {
  id: string;
  name: string;
  short: string;
  science: string;
  lessons: string[];
}
export const THEMES: QuestTheme[];
export const POWERS: QuestPower[];
export const QUEST_FOODS: { id: string; name: string }[];
export const MAX_LOVES: number;
export const ROUNDS: number;
