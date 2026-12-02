import { describe, expect, it } from 'vitest';
import { bodyView } from '../learn/diagrams';
import { ALL_LESSONS } from '../learn/units';

const bodyScreens = ALL_LESSONS.flatMap((l) => l.screens.filter((s) => s.kind === 'body').map((s) => ({ lesson: l.id, screen: s as Extract<typeof s, { kind: 'body' }> })));

describe('body map', () => {
  it('has body screens to check', () => {
    expect(bodyScreens.length).toBeGreaterThanOrEqual(4);
  });

  it('keeps every marker, and its tap area, inside the frame whichever part is picked', () => {
    for (const { lesson, screen } of bodyScreens) {
      for (const picked of [null, ...screen.spots]) {
        const { zoom, tx, ty } = bodyView(screen.spots, picked);
        for (const s of screen.spots) {
          const x = tx + zoom * s.x;
          const y = ty + zoom * s.y;
          expect(x >= 22 && x <= 178 && y >= 22 && y <= 278, `${lesson}: ${s.label} with ${picked?.label ?? 'nothing'} picked is at ${x}, ${y}`).toBe(true);
        }
      }
    }
  });

  it('eases in toward the picked part when that keeps every marker in view, and never zooms out', () => {
    for (const { screen } of bodyScreens) for (const s of screen.spots) expect(bodyView(screen.spots, s).zoom).toBeGreaterThanOrEqual(1);
    const single = bodyScreens.find(({ screen }) => screen.spots.length === 1)!.screen;
    expect(bodyView(single.spots, single.spots[0]!).zoom).toBeGreaterThan(1.5);
  });
});
