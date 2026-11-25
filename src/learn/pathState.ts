/** Remembers, for this visit only, which lesson was just finished, so the path can celebrate the next one. */
let just: string | null = null;
export const markJustFinished = (id: string) => {
  just = id;
};
export const takeJustFinished = (): string | null => {
  const id = just;
  just = null;
  return id;
};
