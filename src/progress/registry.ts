/**
 * Append-only lists that give every saveable thing a fixed number for restore codes.
 * Never reorder, rename or remove an entry: old codes would then restore the wrong things.
 * Add new entries at the end. A test checks that all content is registered.
 */
export const REGISTRY = {
  // Format 1 (Milestone 1). Kept so old codes still restore.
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
  // Format 2 (Milestone 2A).
  lessons: ['fuel-why-eat', 'fuel-groups', 'fuel-carbs', 'fuel-building', 'fuel-jobs', 'fuel-detective', 'fuel-meal', 'fuel-challenge'],
  stickers: [
    'sticker-fuel-why-eat', 'sticker-fuel-groups', 'sticker-fuel-carbs', 'sticker-fuel-building', 'sticker-fuel-jobs', 'sticker-fuel-detective', 'sticker-fuel-meal', 'sticker-fuel-challenge',
    'sticker-halfway', 'sticker-fuel-trophy',
  ],
  rewards: ['fuel-chest', 'fuel-trophy'],
  levels: ['cafe-1', 'cafe-2', 'cafe-3', 'cafe-4', 'cafe-5', 'cafe-6', 'cafe-7', 'cafe-8'],
} as const;
