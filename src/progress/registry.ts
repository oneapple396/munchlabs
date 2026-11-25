/**
 * Append-only lists that give every saveable thing a fixed number for restore codes.
 * Never reorder, rename or remove an entry: old codes would then restore the wrong things.
 * Add new entries at the end. A test checks that all content is registered.
 */
export const REGISTRY = {
  chapters: ['fuel-up', 'build-and-move', 'colorful-helpers', 'snack-detectives', 'food-explorers', 'meal-makers'],
  games: ['build-a-plate', 'snack-blaster', 'grocery-quest'],
  missions: ['first-picnic', 'sunrise-breakfast', 'rainbow-lunch', 'one-more-group', 'same-groups', 'big-feast', 'explorer-plate', 'taco-twice', 'lunchbox'],
  ideas: ['rice-and-beans', 'taco-night', 'berry-oatmeal', 'banana-oatmeal', 'egg-toast', 'parfait', 'garden-pasta', 'stir-fry', 'salmon-supper', 'lentil-stew', 'quesadilla', 'fruit-salad', 'apple-cheese', 'stuffed-potato', 'mango-yogurt', 'veggie-roast', 'cookies-milk', 'trail-mix'],
  finds: [
    'day:heart', 'day:stretch', 'day:book', 'day:pencil', 'day:ball', 'day:kite', 'day:drum', 'day:hug', 'day:moon', 'day:snore',
    'trail:apple', 'trail:banana', 'trail:carrot', 'trail:rice', 'trail:oatmeal', 'trail:egg', 'trail:cookie', 'trail:lookout',
    'market:fruit', 'market:vegetable', 'market:grain', 'market:protein', 'market:dairy', 'market:two-homes', 'market:mixed',
    'scanner:first', 'scanner:pair', 'scanner:all-jobs',
    'rainbow:red', 'rainbow:orange', 'rainbow:yellow', 'rainbow:green', 'rainbow:blue', 'rainbow:white',
    'mixer:first', 'mixer:three', 'mixer:six',
    'plate:first',
    'wonder:day', 'wonder:scanner', 'wonder:rainbow',
  ],
} as const;
