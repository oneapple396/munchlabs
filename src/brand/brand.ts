/**
 * Everything that would change if the product were renamed lives here (and in Logo.tsx).
 * vite.config.ts also reads this file for the page title and description.
 * `storageKey` is deliberately not derived from the name: a rename must never orphan saved progress.
 */
export const BRAND = {
  name: 'Nourish',
  /** The words next to the logo (the second one in the brand colour). */
  nameParts: ['Nourish', 'Education'] as const,
  tagline: 'Explore food. Play with ideas.',
  description: 'A free learning adventure about food, with lessons and games for curious kids.',
  guide: 'Pip',
  storageKey: 'ml.progress',
  restorePrefix: 'ML',
} as const;
