export interface CheckupAnswer {
  id: string;
  label: string;
  strength: string | null;
  fix: string | null;
}
export interface CheckupQuestion {
  id: string;
  ask: string;
  answers: CheckupAnswer[];
}
export const CHECKUP: CheckupQuestion[];
export const STRENGTHS: Record<string, { title: string; text: string }>;
export const LEVEL_UPS: Record<string, { title: string; tip: string; why: string; recipes: string[] }>;
