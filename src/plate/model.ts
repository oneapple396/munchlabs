/** The plate itself: what is on it and where. No nutrition rules live here. */
export interface PlateItem {
  key: number;
  food: string;
  /** Marked by the child as new to them, this time only. Never saved. */
  isNew?: boolean;
}
export interface PlateState {
  items: PlateItem[];
  nextKey: number;
}

export const makePlate = (foods: readonly string[] = []): PlateState => ({ items: foods.map((food, i) => ({ key: i + 1, food })), nextKey: foods.length + 1 });

export type PlateAction =
  | { type: 'add'; food: string; max: number; at?: number }
  | { type: 'remove'; key: number }
  | { type: 'replace'; key: number; food: string }
  | { type: 'move'; key: number; to: number }
  | { type: 'mark'; key: number }
  | { type: 'clear' }
  | { type: 'set'; foods: readonly string[] };

export function plateReducer(s: PlateState, a: PlateAction): PlateState {
  switch (a.type) {
    case 'add': {
      if (s.items.length >= a.max) return s;
      const items = [...s.items];
      items.splice(a.at ?? items.length, 0, { key: s.nextKey, food: a.food });
      return { items, nextKey: s.nextKey + 1 };
    }
    case 'remove':
      return { ...s, items: s.items.filter((i) => i.key !== a.key) };
    case 'replace':
      return { items: s.items.map((i) => (i.key === a.key ? { key: s.nextKey, food: a.food } : i)), nextKey: s.nextKey + 1 };
    case 'move': {
      const from = s.items.findIndex((i) => i.key === a.key);
      const to = Math.max(0, Math.min(a.to, s.items.length - 1));
      if (from < 0 || from === to) return s;
      const items = [...s.items];
      // Swap places: the simplest thing for a child to predict.
      [items[from], items[to]] = [items[to]!, items[from]!];
      return { ...s, items };
    }
    case 'mark':
      return { ...s, items: s.items.map((i) => (i.key === a.key ? { ...i, isNew: !i.isNew } : i)) };
    case 'clear':
      return { ...s, items: [] };
    case 'set':
      return makePlate(a.foods);
  }
}

export type SurfaceId = 'plate' | 'lunchbox';
export interface Spot {
  x: number;
  y: number;
  size: number;
}
const spots = (size: number, ...xy: [number, number][]): Spot[] => xy.map(([x, y]) => ({ x, y, size }));

/** Pleasing arrangements for each number of foods, in percent of the surface. */
const PLATE_SPOTS: Spot[][] = [
  [],
  spots(50, [50, 50]),
  spots(39, [32, 50], [68, 50]),
  spots(36, [50, 31], [32, 63], [68, 63]),
  spots(33, [34, 34], [66, 34], [34, 66], [66, 66]),
  spots(30, [50, 25], [25, 44], [75, 44], [35, 73], [65, 73]),
  spots(27, [50, 22], [75, 36], [75, 64], [50, 78], [25, 64], [25, 36]),
];
const BOX_SPOTS = spots(33, [31, 33], [69, 33], [31, 68], [69, 68]);

export const arrange = (surface: SurfaceId, count: number): Spot[] => (surface === 'lunchbox' ? BOX_SPOTS : PLATE_SPOTS[Math.min(count, 6)]!);

/** The index of the spot nearest to a point (percent of the surface). */
export function nearest(list: readonly Spot[], x: number, y: number): number {
  let best = 0;
  list.forEach((s, i) => {
    const b = list[best]!;
    if (Math.hypot(s.x - x, s.y - y) < Math.hypot(b.x - x, b.y - y)) best = i;
  });
  return best;
}
