export interface QuestOption {
  id: string;
  name: string;
  icon: string;
  color: string;
  hint?: string;
}
export const THEMES: QuestOption[];
export const ERAS: QuestOption[];
export const CHARACTERS: QuestOption[];
export const QUEST_FOODS: { id: string; name: string; fact: string }[];
export const FOOD_PICKS: number;
export const MAX_CHARACTERS: number;
export const STORY_MAX: number;
