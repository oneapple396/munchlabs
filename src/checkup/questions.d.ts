export type Group = 'fruit' | 'veg' | 'grain' | 'protein' | 'dairy' | 'sweet' | 'water' | 'none';
export interface Choice {
  id: string;
  label: string;
  icon: string;
  g: Group;
  whole?: boolean;
}
export interface PickQuestion {
  id: string;
  kind: 'pick';
  ask: string;
  hint: string;
  choices: Choice[];
}
export interface PlateQuestion {
  id: 'plate';
  kind: 'plate';
  ask: string;
  hint: string;
}
export interface WaterQuestion {
  id: 'water';
  kind: 'water';
  ask: string;
  hint: string;
}
export type Question = PickQuestion | PlateQuestion | WaterQuestion;
export const CHECKUP: Question[];
export const PLATE_GROUPS: { id: string; label: string; color: string; icon: string }[];
export const GUIDE_PLATE: Record<'veg' | 'fruit' | 'grain' | 'protein' | 'dairy', number>;
export const WATER_GOAL: number;
export const WATER_MAX: number;
export const STRENGTHS: Record<string, { title: string; text: string }>;
export const LEVEL_UPS: Record<string, { title: string; tip: string; why: string; recipes: string[] }>;
