import { describe, expect, it } from 'vitest';
import { COLS, SLOTS, solid, T, tileAt } from '../games/grocery/layout';
import { blocked, canReach, RADIUS, slotInReach, startWorld, stepWorld, tileOf, type World } from '../games/grocery/world';

/** Holding one direction should get you where you mean to go, not stuck on a corner. */
const hold = (w: World, dx: number, dy: number, s: number) => {
  for (let t = 0; t < s; t += 1 / 60) w = stepWorld(w, { dx, dy }, 1 / 60);
  return w;
};

const SHELF_ROWS = [...new Set(SLOTS.map((s) => s.r))].sort((a, b) => a - b);

describe('Grocery Quest aisles are easy to walk', () => {
  it('every aisle is two tiles wide, including the top one along the back wall', () => {
    for (const r of [SHELF_ROWS[0]! - 3, ...SHELF_ROWS.slice(0, -1)]) {
      for (let c = 1; c < COLS - 1; c++) {
        expect(solid(c, r + 1), `row ${r + 1} col ${c}`).toBe(false);
        expect(solid(c, r + 2), `row ${r + 2} col ${c}`).toBe(false);
      }
    }
  });
  it('pushing up into the corner of a shelf glides into the open gap beside it', () => {
    // The last shelf row has a run at columns 2-5 and a two-tile gap at columns 6-7. Start under the run's right end.
    const row = SHELF_ROWS.at(-1)!;
    expect(tileAt(5, row)).not.toBe('.');
    expect(tileAt(6, row)).toBe('.');
    let w = startWorld(3);
    w = { ...w, shoppers: [], player: { ...w.player, x: 5 * T + T - 8, y: (row + 2) * T + T / 2 } };
    w = hold(w, 0, -1, 2.5);
    expect(tileOf(w.player.x, w.player.y)[1]).toBeLessThan(row - 1);
    expect(blocked(w.player.x, w.player.y, RADIUS - 0.5)).toBe(false);
  });
  it('a shelf is in reach from across the whole two-tile aisle and a tile to the side', () => {
    const shelf = SLOTS.find((s) => s.dept === 'produce' && s.r === SHELF_ROWS[1] && s.side === 0)!;
    const w = startWorld(3);
    // Two rows below: the far side of the aisle, nothing in between.
    const far = { ...w.player, x: shelf.c * T + T / 2, y: (shelf.r + 2) * T + T / 2, dir: 'up' as const };
    expect(canReach(far, shelf)).toBe(true);
    expect(slotInReach(far)?.r).toBe(shelf.r);
    // A tile to the side, still in reach.
    expect(canReach({ ...far, x: shelf.c * T + 0.28 * T + T * 0.9, y: (shelf.r + 1) * T + T / 2 }, shelf)).toBe(true);
    // But never through another shelf.
    expect(canReach({ ...w.player, x: shelf.c * T + T / 2, y: (shelf.r - 4) * T + T / 2, dir: 'down' }, shelf)).toBe(false);
  });
  it('a shelf is in reach from the aisle row beside it, on either side', () => {
    const shelf = SLOTS.find((s) => s.dept === 'produce' && s.r === SHELF_ROWS[1])!;
    for (const r of [shelf.r - 1, shelf.r + 1]) {
      const w = startWorld(3);
      const p = { ...w.player, x: shelf.c * T + T / 2, y: r * T + T / 2, dir: (r < shelf.r ? 'down' : 'up') as 'down' | 'up' };
      expect(slotInReach(p)?.r).toBe(shelf.r);
    }
  });
});
