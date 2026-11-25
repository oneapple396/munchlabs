/** Carries the plate from the end of a lesson into the game, once. Nothing is stored. */
let waiting: string[] | null = null;

export const handOffPlate = (foods: string[]) => {
  waiting = foods;
};
export const peekPlate = (): string[] | null => waiting;
export const clearPlate = () => {
  waiting = null;
};
