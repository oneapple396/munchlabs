import type { BuddyId } from '../../art/Buddy';
import { colorsCovered, COLOR_INFO, getFood, GROUP_INFO, groupsCovered, listWords } from '../../foods/foods';
import { GROUPS, type FoodGroup } from '../../foods/types';
import type { SurfaceId } from '../../plate/model';

/** Missions are data. Every goal uses only ideas taught in the chapter named by `needs`. */
export type Goal =
  | { kind: 'groups'; min: number }
  | { kind: 'colors'; min: number }
  | { kind: 'foods'; min: number }
  | { kind: 'has-groups'; groups: FoodGroup[] }
  | { kind: 'none-of'; foods: string[] }
  | { kind: 'include'; food: string }
  | { kind: 'known-and-new' }
  | { kind: 'changed'; min: number };

/** The Chapter 1 idea each goal kind practices. A test checks that every idea is taught by a scene. */
export const GOAL_TEACHES: Record<Goal['kind'], string> = {
  groups: 'market',
  colors: 'rainbow',
  foods: 'plate',
  'has-groups': 'market',
  'none-of': 'mixer',
  include: 'mixer',
  'known-and-new': 'rainbow',
  changed: 'mixer',
};

export interface Mission {
  id: string;
  name: string;
  guest: BuddyId;
  ask: string;
  surface: SurfaceId;
  max: number;
  start?: string[];
  /** Shown beside the plate, such as yesterday's meal. */
  show?: { label: string; foods: string[] };
  canMark?: boolean;
  /** How many different plates to serve. */
  servings: number;
  goals: Goal[];
  thanks: string;
  needs: string;
}

export interface Served {
  food: string;
  isNew?: boolean;
}

export const MISSIONS: Mission[] = [
  { id: 'first-picnic', name: 'First picnic', guest: 'pip', ask: 'Can you make me a plate with foods from 3 groups?', surface: 'plate', max: 6, servings: 1, goals: [{ kind: 'groups', min: 3 }], thanks: 'Three groups make a varied plate!', needs: 'fuel-up' },
  { id: 'sunrise-breakfast', name: 'Sunrise breakfast', guest: 'sunny', ask: 'Make me a breakfast with 3 groups. Any food can be breakfast!', surface: 'plate', max: 5, servings: 1, goals: [{ kind: 'foods', min: 3 }, { kind: 'groups', min: 3 }], thanks: 'People eat all kinds of foods for breakfast.', needs: 'fuel-up' },
  { id: 'rainbow-lunch', name: 'Colorful lunch', guest: 'momo', ask: 'I love colors! Can my lunch have 4 of them? White, tan and brown count too.', surface: 'plate', max: 6, servings: 1, goals: [{ kind: 'colors', min: 4 }], thanks: 'So many colors! Color is a fun way to try different foods.', needs: 'fuel-up' },
  { id: 'one-more-group', name: 'Swap shop', guest: 'tiko', ask: 'My plate is full, but it only has 2 groups. Can you swap some foods to make 4 groups?', surface: 'plate', max: 5, start: ['rice', 'pasta', 'bread', 'banana', 'popcorn'], servings: 1, goals: [{ kind: 'groups', min: 4 }], thanks: 'A few swaps brought new groups to the table.', needs: 'fuel-up' },
  { id: 'same-groups', name: 'Same but different', guest: 'bo', ask: 'I had these yesterday. Can you use the same 3 groups, but all different foods?', surface: 'plate', max: 5, show: { label: 'Yesterday', foods: ['apple', 'bread', 'egg'] }, servings: 1, goals: [{ kind: 'has-groups', groups: ['fruit', 'grain', 'protein'] }, { kind: 'none-of', foods: ['apple', 'bread', 'egg'] }], thanks: 'Same groups, new foods. Each group has lots to explore!', needs: 'fuel-up' },
  { id: 'big-feast', name: 'Tiny plate, big feast', guest: 'pip', ask: 'All 5 groups, but only 3 spots! Some mixed foods bring more than one group.', surface: 'plate', max: 3, servings: 1, goals: [{ kind: 'groups', min: 5 }], thanks: 'Five groups in three spots. What a clever plate!', needs: 'fuel-up' },
  { id: 'explorer-plate', name: 'Explorer plate', guest: 'sunny', ask: 'Pick a food you know and a food that is new to you. Tap the new one and choose New to me.', surface: 'plate', max: 5, canMark: true, servings: 1, goals: [{ kind: 'known-and-new' }], thanks: 'Being curious about a food is exploring. You never have to eat it, and a grown-up can help you explore.', needs: 'fuel-up' },
  { id: 'taco-twice', name: 'Tortilla two ways', guest: 'tiko', ask: 'Let’s use a tortilla! Make 2 different plates with 3 groups each.', surface: 'plate', max: 5, servings: 2, goals: [{ kind: 'include', food: 'tortilla' }, { kind: 'groups', min: 3 }, { kind: 'changed', min: 2 }], thanks: 'One tortilla, two meals. There is never just one way!', needs: 'fuel-up' },
  { id: 'lunchbox', name: 'Lunchbox', guest: 'momo', ask: 'Fill all 4 spots with at least 3 groups. Pack something you love!', surface: 'lunchbox', max: 4, servings: 1, goals: [{ kind: 'foods', min: 4 }, { kind: 'groups', min: 3 }], thanks: 'A packed lunchbox with lots inside!', needs: 'fuel-up' },
];

export const getMission = (id: string | null): Mission | null => MISSIONS.find((m) => m.id === id) ?? null;
/** Missions open once the chapter that teaches their ideas is finished. */
export const availableMissions = (completed: (chapter: string) => boolean): Mission[] => MISSIONS.filter((m) => completed(m.needs));

export interface GoalResult {
  label: string;
  met: boolean;
  /** Said kindly when the goal is not met yet. */
  nudge: string;
}

const group = (n: number) => `${n} groups`;

export function checkGoal(goal: Goal, plate: readonly Served[], previous: readonly string[][] = []): GoalResult {
  const ids = plate.map((p) => p.food);
  switch (goal.kind) {
    case 'groups': {
      const have = groupsCovered(ids);
      const missing = GROUPS.filter((g) => !have.includes(g)).map((g) => GROUP_INFO[g].name.toLowerCase());
      return { label: group(goal.min), met: have.length >= goal.min, nudge: `I see ${have.length} ${have.length === 1 ? 'group' : 'groups'} so far. You could try ${missing.slice(0, 2).join(' or ')}.` };
    }
    case 'colors': {
      const have = colorsCovered(ids);
      return { label: `${goal.min} colors`, met: have.length >= goal.min, nudge: have.length ? `I see ${listWords(have.map((c) => COLOR_INFO[c].name.toLowerCase()))}. Can you add another color?` : 'Pick a food in any color to start.' };
    }
    case 'foods':
      return { label: `${goal.min} foods`, met: ids.length >= goal.min, nudge: `There is room for ${goal.min - ids.length} more.` };
    case 'has-groups': {
      const have = groupsCovered(ids);
      const missing = goal.groups.filter((g) => !have.includes(g)).map((g) => GROUP_INFO[g].name.toLowerCase());
      return { label: listWords(goal.groups.map((g) => GROUP_INFO[g].name)), met: missing.length === 0, nudge: `Nearly! Look for something from ${listWords(missing)}.` };
    }
    case 'none-of': {
      const again = ids.filter((id) => goal.foods.includes(id)).map((id) => getFood(id).name.toLowerCase());
      return { label: 'All different foods', met: ids.length > 0 && again.length === 0, nudge: again.length ? `I had ${listWords([...new Set(again)])} yesterday. What else could fit?` : 'Pick any food to start.' };
    }
    case 'include':
      return { label: `Use a ${getFood(goal.food).name.toLowerCase().replace('corn ', '')}`, met: ids.includes(goal.food), nudge: `Don’t forget the ${getFood(goal.food).name.toLowerCase()}!` };
    case 'known-and-new': {
      const fresh = plate.some((p) => p.isNew);
      const known = plate.some((p) => !p.isNew);
      return { label: 'One you know, one new to you', met: fresh && known, nudge: fresh ? 'Now add a food you already know.' : 'Tap a food on the plate and choose New to me. A food you have not had for a while counts too.' };
    }
    case 'changed': {
      const most = previous.length ? Math.min(...previous.map((old) => ids.filter((id) => !old.includes(id)).length)) : goal.min;
      return { label: previous.length ? `${goal.min} foods not on your first plate` : 'Two different plates', met: most >= goal.min, nudge: 'That is close to your first plate. Try changing a couple of foods.' };
    }
  }
}

export interface MissionResult {
  met: boolean;
  goals: GoalResult[];
}
export function checkMission(m: Mission, plate: readonly Served[], previous: readonly string[][] = []): MissionResult {
  const goals = m.goals.map((g) => checkGoal(g, plate, previous));
  return { met: plate.length > 0 && goals.every((g) => g.met), goals };
}

/** Why this plate works, in the plate's own foods. */
export function describePlate(ids: readonly string[]): string {
  const left = [...new Set(ids)];
  const parts: string[] = [];
  const covered = groupsCovered(left);
  const beansUsed = new Set<string>();
  for (const g of covered) {
    const here = left.filter((id) => getFood(id).groups.includes(g));
    // A bean is named with the group it is filling.
    const solo = here.filter((id) => getFood(id).groupMode === 'all');
    const bean = here.find((id) => getFood(id).groupMode === 'either' && !beansUsed.has(id));
    if (!solo.length && bean) beansUsed.add(bean);
    const names = (solo.length ? solo : bean ? [bean] : []).map((id) => getFood(id).name.toLowerCase());
    parts.push(`${GROUP_INFO[g].name}: ${listWords(names)}.`);
  }
  const beans = left.filter((id) => getFood(id).groupMode === 'either' && !beansUsed.has(id)).map((id) => getFood(id).name.toLowerCase());
  if (beans.length) parts.push(`Plus ${listWords(beans)}.`);
  const treats = left.filter((id) => getFood(id).kind === 'treat').map((id) => getFood(id).name.toLowerCase());
  if (treats.length) parts.push(`And a treat: ${listWords(treats)}.`);
  return parts.join(' ');
}
