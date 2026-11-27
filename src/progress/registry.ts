/**
 * Append-only lists that give every saveable thing a fixed number for restore codes.
 * Never reorder, rename or remove an entry: old codes would then restore the wrong things.
 * Add new entries at the end. A test checks that all content is registered.
 */
export const REGISTRY = {
  // Format 1 (Milestone 1). Kept so old codes still restore.
  chapters: ['fuel-up', 'build-and-move', 'colorful-helpers', 'snack-detectives', 'food-explorers', 'meal-makers'],
  games: ['build-a-plate', 'snack-blaster', 'grocery-quest', /* 2B content unlocks: */ 'blaster:unit4', 'grocery:unit5', 'cafe:unit6', 'grocery:unit6'],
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
  lessons: ['fuel-why-eat', 'fuel-groups', 'fuel-carbs', 'fuel-building', 'fuel-jobs', 'fuel-detective', 'fuel-meal', 'fuel-challenge',
    // Milestone 2B: Units 2-6.
    'move-muscles', 'move-protein', 'move-carbs', 'move-fiber', 'move-fats', 'move-snack', 'move-challenge', 'color-team', 'color-calcium', 'color-iron', 'color-c', 'color-a', 'color-water', 'color-challenge', 'detect-sugar', 'detect-salt', 'detect-fats', 'detect-potato', 'detect-juice', 'detect-yogurt', 'detect-challenge', 'explore-senses', 'explore-texture', 'explore-cooking', 'explore-origin', 'explore-many', 'explore-world', 'explore-challenge', 'meal-label', 'meal-serving', 'meal-dv', 'meal-plate', 'meal-recipe', 'meal-needs', 'meal-final',
    // Milestone 2C.
    'fuel-journey',
    'fuel-processed',
    'fuel-calories',
  ],
  stickers: [
    'sticker-fuel-why-eat', 'sticker-fuel-groups', 'sticker-fuel-carbs', 'sticker-fuel-building', 'sticker-fuel-jobs', 'sticker-fuel-detective', 'sticker-fuel-meal', 'sticker-fuel-challenge',
    'sticker-halfway', 'sticker-fuel-trophy',
    // Milestone 2B: Units 2-6.
    'sticker-move-muscles', 'sticker-move-protein', 'sticker-move-carbs', 'sticker-move-fiber', 'sticker-move-fats', 'sticker-move-snack', 'sticker-move-challenge', 'sticker-color-team', 'sticker-color-calcium', 'sticker-color-iron', 'sticker-color-c', 'sticker-color-a', 'sticker-color-water', 'sticker-color-challenge', 'sticker-detect-sugar', 'sticker-detect-salt', 'sticker-detect-fats', 'sticker-detect-potato', 'sticker-detect-juice', 'sticker-detect-yogurt', 'sticker-detect-challenge', 'sticker-explore-senses', 'sticker-explore-texture', 'sticker-explore-cooking', 'sticker-explore-origin', 'sticker-explore-many', 'sticker-explore-world', 'sticker-explore-challenge', 'sticker-meal-label', 'sticker-meal-serving', 'sticker-meal-dv', 'sticker-meal-plate', 'sticker-meal-recipe', 'sticker-meal-needs', 'sticker-meal-final', 'sticker-move-halfway', 'sticker-move-trophy', 'sticker-color-halfway', 'sticker-color-trophy', 'sticker-detect-halfway', 'sticker-detect-trophy', 'sticker-explore-halfway', 'sticker-explore-trophy', 'sticker-meal-halfway', 'sticker-meal-trophy',
    // Milestone 2C.
    'sticker-fuel-journey',
    'sticker-fuel-processed',
    'sticker-fuel-calories',
  ],
  rewards: ['fuel-chest', 'fuel-trophy', 'move-chest', 'move-trophy', 'color-chest', 'color-trophy', 'detect-chest', 'detect-trophy', 'explore-chest', 'explore-trophy', 'meal-chest', 'meal-trophy'],
  levels: ['cafe-1', 'cafe-2', 'cafe-3', 'cafe-4', 'cafe-5', 'cafe-6', 'cafe-7', 'cafe-8', 'cafe-9'],
  // Milestone 2B: Snack Blaster missions and Grocery Quest missions.
  blasterLevels: ['protein', 'fiber', 'carbs', 'calcium', 'skin', 'low-sodium', 'juicy', 'mixed-easy', 'mixed-normal', 'mixed-hard'],
  groceryLevels: ['gq-rainbow', 'gq-protein', 'gq-breakfast', 'gq-calcium', 'gq-fiber', 'gq-bakery', 'gq-world', 'gq-dinner', 'gq-lunchbox', 'gq-dairy-case', 'gq-picnic', 'gq-smoothie', 'gq-soup', 'gq-hike'],
} as const;
