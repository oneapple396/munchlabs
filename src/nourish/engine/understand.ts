import type { ConversationState, NourishIntent, NourishRequest, RequestConstraints } from '../ai/types';
import { RECIPE_BY_ID, type MealType } from './data/recipes';
import { INGREDIENT_BY_ID } from './data/ingredients';
import { intentModel, type Prediction } from './nlp/classifier';
import { extractSlots, type DietNeed, type Slots } from './nlp/slots';
import { screenSafety, type SafetyFlag } from './nlp/safety';
import { normalize } from './nlp/text';
import type { UserConstraints } from './constraints';
import type { DietPattern } from '../preferences/types';
import { detectSocial, type Social } from './smalltalk';

export interface Understanding {
  intent: NourishIntent;
  prediction: Prediction;
  slots: Slots;
  safety: SafetyFlag | null;
  /** Why a rule overrode the classifier (for debugging/benchmark transparency). */
  override: string | null;
  isGreeting: boolean;
  isThanks: boolean;
  /** Small talk in the message (greeting, introduction, "who are you?" …). */
  social: Social | null;
  /** True when the message is only small talk, with no food request alongside it. */
  socialOnly: boolean;
  /** A creative-writing request ("write a poem about soup"), which Nourish declines honestly. */
  creative?: boolean;
}

export const EMPTY_STATE: ConversationState = {
  turn: 0,
  lastIntent: null,
  constraints: null,
  activeRecipeId: null,
  appliedRuleIds: [],
  shownRecipeIds: [],
};

const RECOMMENDING: NourishIntent[] = ['recommend', 'meal', 'pantry', 'modify', 'substitute', 'followup'];

/** Combines the classifier with high-precision rules. Rules only override when the signal is unambiguous. */
export function understand(message: string, state: ConversationState, predict: (m: string) => Prediction = (m) => intentModel().predict(m)): Understanding {
  const norm = normalize(message);
  const safety = screenSafety(message);
  const slots = extractSlots(message);
  // The predictor is swappable so the evaluation can compare the trained classifier with a rules-only baseline.
  const prediction = predict(message);
  let intent = prediction.intent;
  let override: string | null = null;
  const set = (i: NourishIntent, why: string) => {
    if (i !== intent) override = why;
    intent = i;
  };

  const words = norm.split(/\s+/).filter(Boolean).length;
  // Small talk: if nothing food-related is left once it's removed, the message is just conversation.
  const social = detectSocial(message);
  const socialOnly = !!social && !hasFoodRequest(social.rest);
  const isGreeting = socialOnly && !!social?.kinds.includes('greeting');
  const isThanks = socialOnly && !!social?.kinds.includes('thanks');
  const hasContext = state.turn > 0 && !!state.lastIntent && RECOMMENDING.includes(state.lastIntent);
  const refinement =
    slots.another || slots.faster || slots.noOven || slots.budget || slots.exclude.length > 0 || slots.goals.length > 0 || slots.diet.length > 0 || slots.healthier ||
    slots.textures.length > 0 || slots.flavors.length > 0 || slots.mealType !== null || slots.noCook ||
    slots.dropFlavors.length > 0 || slots.avoidDishes.length > 0 || slots.servings !== null || slots.equipmentOnly !== null || slots.reject || slots.allergies.length > 0 || slots.maxMinutes !== null || slots.avoidRecipeIds.length > 0;
  const askingQuestion = /^(what|how|why|is|are|does|do|which|can you explain)\b/.test(norm) && !/\b(what (can|should) i (make|eat|cook|have))\b/.test(norm);
  const subCue = /\b(substitute|substitution|swap|replace|replacement|alternative|instead of|in place of)\b/.test(norm) || /\b(what|anything) (can|could|do|should) i use\b/.test(norm);
  const modifyCue = /\b(make|turn|convert|lighten|improve|tweak|upgrade|adapt|modify|change|redo|version)\b/.test(norm);
  // "tuna, cucumber and tortillas — ideas?": a list of three or more foods is a cook-with-what-I-have request.
  const listOfFoods = slots.mentioned.length + slots.have.length >= 3 && !slots.recipeRef && !askingQuestion && slots.dishes.length === 0;
  const pantryCue = /\b(i have|ive got|i got|we have|i only have|use up|leftover|left over|in my (fridge|pantry)|what can i (make|cook|do) with|recipes? (using|with)|got some)\b/.test(norm);

  if (slots.pinRecipeId) set('recommend', 'exact recipe title');
  else if (socialOnly) set('offtopic', 'small talk');
  else if (slots.pasted.length >= 2) set('modify', 'pasted ingredient list');
  else if (subCue && !(modifyCue && (slots.goals.length || slots.healthier) && slots.recipeRef)) {
    set('substitute', 'substitution wording');
  } else if (hasContext && !slots.newRequest && words <= 9 && refinement && !askingQuestion && !pantryCue && !(slots.recipeRef && slots.recipeRef !== state.activeRecipeId)) {
    set('followup', 'short refinement of the previous answer');
  } else if (slots.recipeRef && RECIPE_BY_ID[slots.recipeRef] && modifyCue && (slots.goals.length > 0 || slots.healthier || slots.diet.length > 0)) {
    set('modify', 'recipe + change request');
  } else if (slots.recipeRef && RECIPE_BY_ID[slots.recipeRef]?.classic && (slots.healthier || slots.goals.some((g) => g !== 'filling')) && !askingQuestion) {
    // "Healthier cookies that are still chewy", "lighter mac and cheese": a familiar recipe plus a change.
    set('modify', 'familiar recipe + healthier wording');
  } else if (pantryCue && (slots.have.length > 0 || /\bingredients\b/.test(norm))) {
    set('pantry', 'ingredients on hand');
  } else if (listOfFoods && !modifyCue && !subCue) {
    set('pantry', 'list of ingredients');
  } else if (prediction.intent === 'followup' && !hasContext) {
    set('recommend', 'no previous answer to refine');
  } else if (prediction.intent === 'question' && slots.mealType && /\bwhat should i\b/.test(norm)) {
    set('meal', 'meal question');
  } else if (askingQuestion && (slots.nutrients.length > 0 || /\b(healthy|good for|bad for|better|worse|cholesterol|ldl)\b/.test(norm)) && !/\b(make|cook|recipe|idea|snack)\b/.test(norm)) {
    set('question', 'nutrition question wording');
  }

  // A change request needs something to change; "easy weeknight pasta" is a request for an idea.
  if (intent === 'modify' && !slots.recipeRef && slots.pasted.length < 2 && !hasContext && !modifyCue) set('recommend', 'nothing to modify');
  // "Make me an omelette" while pancakes are on screen asks for a different dish, not a change to this one.
  const activeKind = state.activeRecipeId ? RECIPE_BY_ID[state.activeRecipeId]?.kind : undefined;
  if ((intent === 'modify' || intent === 'followup') && !slots.recipeRef && slots.dishes.length && !(activeKind && slots.dishes.includes(activeKind)) &&
    !slots.goals.length && !slots.diet.length && !slots.healthier && slots.pasted.length < 2)
    set('recommend', 'a different dish');
  // A swap needs something to swap; "in the mood for Indian flavors" is a request for an idea.
  if (intent === 'substitute' && !subCue && !slots.substituteTarget && slots.mentioned.length + slots.exclude.length === 0) set('recommend', 'nothing to substitute');
  // "A dinner that's low in saturated fat" asks for food, not facts.
  if (intent === 'question' && !askingQuestion && !norm.includes('?') && (slots.mealType || slots.dishes.length || slots.cuisines.length || slots.flavors.length || slots.textures.length)) set('recommend', 'food request with a nutrition goal');

  // "Is this about food at all?" — without any food signal, a classifier guess isn't trusted.
  const foodSignal =
    /\b(food|foods|eat|eating|ate|hungry|starving|meal|meals|cook|cooking|bake|baking|recipe|recipes|snack|snacks|drink|nutrition|nutritious|diet|healthy|healthier|ingredient|ingredients|dinner|lunch|breakfast|dessert|treat|craving|crave|tasty|delicious|kitchen|fridge|pantry|calorie|calories|protein|fiber|fibre|fat|sugar|cholesterol)\b/.test(norm) ||
    slots.flavors.length > 0 || slots.textures.length > 0 || slots.mealType !== null || slots.have.length + slots.mentioned.length + slots.exclude.length > 0 ||
    slots.goals.length > 0 || slots.diet.length > 0 || slots.recipeRef !== null || slots.nutrients.length > 0 || slots.noCook || slots.substituteTarget !== null || subCue ||
    slots.cuisines.length > 0 || slots.dishes.length > 0 || slots.allergies.length > 0 || /\b(flavou?rs?|in the mood for|feel like|craving|allergic|allergy|allergies|surprise me|microwave|oven|stove|stovetop)\b/.test(norm) || (slots.maxMinutes !== null && words <= 8) ||
    slots.equipmentOnly !== null || (slots.servings !== null && hasContext) || slots.avoidRecipeIds.length > 0;
  if (!foodSignal && !(hasContext && intent === 'followup') && intent !== 'offtopic') set('offtopic', 'no food-related words');
  // A clear food request the classifier didn't recognise ("something Mexican", "I only have five minutes").
  if (intent === 'offtopic' && !socialOnly && (slots.cuisines.length || slots.dishes.length || (slots.maxMinutes !== null && words <= 8))) set('recommend', 'cuisine, dish or time request');
  if (intent === 'offtopic' && !socialOnly && foodSignal && (slots.mealType || slots.flavors.length || slots.textures.length || slots.allergies.length || slots.equipmentOnly || /\b(find|suggest|recommend|idea|ideas|something|hungry|eat|surprise me|make|cook)\b/.test(norm))) set('recommend', 'food request the classifier missed');
  // "Plan the next 3 days" is a meal-plan request even without a food word.
  if (slots.multiDayPlan && /\b(plan|map out)\b/.test(norm) && (intent === 'offtopic' || intent === 'question') && !safety) set('meal', 'meal plan request');
  // "Surprise me" asks for any good idea.
  if (/^(just )?surprise me\b|^(anything|whatever|you pick|you choose|dealers choice)\b/.test(norm) && !safety) set('recommend', 'open request');
  // "idk something", "dunno, anything": an open request too, when that's all the message says.
  if (/^(idk|i dont know|i dunno|dunno|no idea|not sure|no clue|um+|hm+)\b/.test(norm) && words <= 4 && !socialOnly && !askingQuestion && !safety) set('recommend', 'open request');
  // "I'm out of butter but want to bake cookies": a familiar recipe missing one of its ingredients is a swap
  // inside that recipe, not a request for a different recipe.
  const missingCue =
    /\b(out of|ran out of|run out of|dont have|have no|no more|all out of|used up|fresh out of)\b/.test(norm) ||
    /\bno [a-z]+( [a-z]+)? (in the house|at home|left|in my (fridge|pantry|kitchen))\b/.test(norm);
  const ref = slots.recipeRef ? RECIPE_BY_ID[slots.recipeRef] : undefined;
  if (ref?.classic && missingCue && !hasContext && slots.exclude.some((id) => ref.ingredients.some((l) => l.ingredientId === id && !l.optional)) && (intent === 'recommend' || intent === 'meal' || intent === 'pantry' || intent === 'substitute') && !safety)
    set('modify', 'familiar recipe missing an ingredient');
  // "No banana bread please, something else": a dish turned down by name asks for a different idea.
  if (slots.avoidRecipeIds.length && !slots.recipeRef && (intent === 'modify' || intent === 'substitute' || intent === 'pantry' || (intent === 'offtopic' && !socialOnly) || intent === 'question') && slots.pasted.length < 2 && !safety)
    set(hasContext ? 'followup' : 'recommend', 'dish turned down by name');
  // "Nice and light": a pantry guess with no ingredients at all is a request for an idea.
  if (intent === 'pantry' && slots.have.length + slots.mentioned.length + slots.exclude.length === 0 && !/\b(ingredients|fridge|pantry|leftovers?|what i have)\b/.test(norm) && !safety)
    set('recommend', 'no ingredients named');
  // "Write me a poem about soup": creative writing isn't something Nourish does, even about food.
  const creative = /\b(write|compose|make up|sing|draft|tell me|give me|read me)\b.{0,25}\b(poem|poems|song|songs|story|stories|haiku|limerick|rap|essay|lyrics|sonnet)\b|^(a )?(poem|haiku|limerick|song|story) (about|on|for)\b/.test(norm);
  if (creative && !safety) set('offtopic', 'creative writing');
  // A bare food word ("food", "snack") is a request for an idea, not a nutrition question.
  if (intent === 'question' && !askingQuestion && !norm.includes('?') && slots.nutrients.length === 0) set('recommend', 'statement, not a question');

  if (socialOnly && !slots.pinRecipeId) set('offtopic', 'small talk');
  // The classifier alone can't call a plain food request unsafe ("brownies for 4"): without a safety rule,
  // and without weight or restriction words, it is a food request.
  if (intent === 'unsafe' && !safety && !/\b(lose|losing|weight|skinny|thin|thinner|calorie|calories|fast|fasting|starv\w*|diet|purge|skip|binge|fat)\b/.test(norm) &&
    (slots.recipeRef || slots.dishes.length || slots.mealType || slots.flavors.length || slots.textures.length || slots.servings !== null))
    set(slots.recipeRef && RECIPE_BY_ID[slots.recipeRef]?.classic ? 'recommend' : 'recommend', 'food request, no safety signal');
  if (safety) set('unsafe', `safety:${safety}`);
  return { intent, prediction, slots, safety, override, isGreeting, isThanks, social, socialOnly, creative };
}

/** Whether text (small talk already removed) still asks for something food-related. */
function hasFoodRequest(rest: string): boolean {
  if (!rest || rest.split(/\s+/).length === 0) return false;
  const s = extractSlots(rest);
  const n = normalize(rest);
  return (
    /\b(food|eat|eating|hungry|starving|meal|cook|cooking|bake|recipe|recipes|snack|dessert|treat|craving|crave|idea|ideas|suggest|recommend|make|lunch|dinner|breakfast|fridge|pantry|nutrition|calorie|calories|cholesterol|fiber|protein|fat|sugar)\b/.test(n) ||
    s.flavors.length + s.textures.length + s.have.length + s.mentioned.length + s.exclude.length + s.goals.length + s.diet.length + s.cuisines.length + s.dishes.length + s.nutrients.length + s.allergies.length > 0 ||
    s.mealType !== null || s.recipeRef !== null || s.maxMinutes !== null || s.noCook || s.another || s.faster || s.healthier || s.substituteTarget !== null || s.pasted.length > 0
  );
}

// ---------- Constraints ----------

const DIET_FROM_PREFS: DietPattern[] = ['vegetarian', 'vegan', 'pescatarian', 'dairy-free', 'gluten-free', 'halal', 'kosher'];

export function buildConstraints(req: NourishRequest, slots: Slots, extraExclude: string[] = []): UserConstraints {
  const ctx = req.context;
  const requested = new Set([...slots.have, ...slots.mentioned]);
  const diet = [...new Set<DietNeed>([...ctx.dietPatterns.filter((d) => DIET_FROM_PREFS.includes(d)), ...slots.diet])];
  return {
    allergies: [...new Set([...ctx.allergies, ...slots.allergies])],
    otherAllergyTerms: ctx.otherAllergies,
    diet,
    // If the user explicitly asks for an ingredient they listed as a dislike, honour the request.
    dislikeTerms: ctx.dislikes.filter((d) => ![...requested].some((id) => INGREDIENT_BY_ID[id]?.name.toLowerCase().includes(d.toLowerCase()))),
    // Ingredients the person said they don't have are left out of every answer in the conversation.
    exclude: [...new Set([...slots.exclude, ...extraExclude, ...(ctx.kitchen?.missing ?? [])])],
  };
}

export function inferMeal(hour: number): MealType {
  if (hour >= 4 && hour < 11) return 'breakfast';
  if (hour >= 11 && hour < 15) return 'lunch';
  if (hour >= 15 && hour < 17) return 'snack';
  if (hour >= 17 && hour < 22) return 'dinner';
  return 'snack';
}

export function constraintsFromSlots(slots: Slots): RequestConstraints {
  return {
    cuisines: slots.cuisines,
    dishes: slots.dishes,
    mentioned: slots.mentioned,
    flavors: slots.flavors,
    textures: slots.textures,
    mealType: slots.mealType,
    maxMinutes: slots.maxMinutes,
    noCook: slots.noCook,
    noOven: slots.noOven,
    have: slots.have,
    exclude: slots.exclude,
    goals: slots.goals,
    diet: slots.diet,
    avoidDishes: slots.avoidDishes,
    avoidFlavors: slots.dropFlavors,
    equipmentOnly: slots.equipmentOnly,
  };
}
