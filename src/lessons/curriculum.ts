import { FUEL_UP } from './fuelUp';
import type { Lesson } from './types';

/** The whole trail. A chapter without a lesson is shown as a place further along, not as a button. */
export interface Chapter {
  id: string;
  title: string;
  lesson: Lesson | null;
}

export const CHAPTERS: Chapter[] = [
  { id: 'fuel-up', title: 'Fuel Up', lesson: FUEL_UP },
  { id: 'build-and-move', title: 'Build and Move', lesson: null },
  { id: 'colorful-helpers', title: 'Colorful Helpers', lesson: null },
  { id: 'snack-detectives', title: 'Snack Detectives', lesson: null },
  { id: 'food-explorers', title: 'Food Explorers', lesson: null },
  { id: 'meal-makers', title: 'Meal Makers', lesson: null },
];

export const getLesson = (id: string): Lesson | null => CHAPTERS.find((c) => c.id === id)?.lesson ?? null;
