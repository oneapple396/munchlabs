import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../app/App';
import { parseRoute } from '../app/router';
import { BRAND } from '../brand/brand';
import { FUEL_UP } from '../lessons/fuelUp';
import { narrator } from '../narration/narration';
import { makeCode } from '../progress/codes';
import { emptyProgress } from '../progress/schema';
import { reloadStore, store } from '../progress/store';

const goTo = (hash: string) =>
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
const open = (hash: string) => {
  window.location.hash = hash;
  return render(<App />);
};
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const bubble = () => screen.getByRole('status').textContent ?? '';
const next = () => click(/^(Next|Picnic time!)$/);
const saved = () => JSON.parse(localStorage.getItem(BRAND.storageKey) ?? '{}');
const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const shelf = (id: string) => fireEvent.click(screen.getByTestId(`shelf-${id}`));
const onPlate = () => screen.queryAllByTestId(/^placed-/).map((e) => e.getAttribute('data-testid')!.replace('placed-', ''));
const unlock = () => {
  store.completeChapter('fuel-up');
};

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
});
afterEach(() => {
  vi.useRealTimers();
});

describe('routes', () => {
  it('understands every address, and sends unknown ones to the Adventure', () => {
    expect(parseRoute('#/arcade')).toEqual({ page: 'arcade' });
    expect(parseRoute('#/lesson/fuel-up/3')).toEqual({ page: 'lesson', chapter: 'fuel-up', scene: 2 });
    expect(parseRoute('#/lesson/fuel-up/x')).toEqual({ page: 'lesson', chapter: 'fuel-up', scene: null });
    expect(parseRoute('#/play/build-a-plate/lunchbox')).toEqual({ page: 'play', game: 'build-a-plate', mission: 'lunchbox' });
    for (const h of ['', '#', '#/nope', '#/lesson']) expect(parseRoute(h)).toEqual({ page: 'adventure' });
  });
});

describe('a new child', () => {
  it('sees one open chapter and an empty, welcoming arcade', () => {
    open('#/adventure');
    expect(screen.getByRole('heading', { name: 'Fuel Up' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Start' })).toHaveAttribute('href', '#/lesson/fuel-up');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getAllByRole('link').map((l) => l.textContent?.trim())).toEqual(['Adventure', 'Arcade']);
    // Later chapters are places, not controls.
    expect(screen.queryByRole('link', { name: /Build and Move/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /Build and Move/ })).toBeNull();
    goTo('#/arcade');
    expect(screen.getByText('Your shelf is ready')).toBeInTheDocument();
    expect(screen.queryByText(/Snack Blaster|Grocery Quest/)).toBeNull();
  });
  it('cannot open a game before finding it', () => {
    open('#/play/build-a-plate');
    expect(screen.getByText(/find this game along the Adventure/)).toBeInTheDocument();
  });
  it('gets a friendly page for a chapter that is not built', () => {
    open('#/lesson/build-and-move');
    expect(screen.getByText(/still being built/)).toBeInTheDocument();
  });
});

describe('moving through a lesson', () => {
  it('goes forward and back freely without doing anything first', () => {
    open('#/lesson/fuel-up');
    for (const s of FUEL_UP.scenes.slice(0, -1)) {
      expect(screen.getByRole('heading', { level: 1, name: s.title })).toBeInTheDocument();
      next();
    }
    expect(screen.getByRole('heading', { level: 1, name: FUEL_UP.scenes.at(-1)!.title })).toBeInTheDocument();
    click('Back');
    expect(screen.getByRole('heading', { level: 1, name: FUEL_UP.scenes.at(-2)!.title })).toBeInTheDocument();
    expect(saved().chapters['fuel-up']).toMatchObject({ position: 5, furthest: 6, completed: false });
    expect(saved().unlockedGames).toEqual([]);
  });
  it('resumes where the child left off', () => {
    store.setPosition('fuel-up', 3);
    open('#/lesson/fuel-up');
    expect(screen.getByRole('heading', { level: 1, name: FUEL_UP.scenes[3]!.title })).toBeInTheDocument();
  });
  it('lets seen scenes be revisited and keeps unseen ones for later', () => {
    open('#/lesson/fuel-up');
    next();
    next();
    expect(screen.getByRole('button', { name: /^Scene 2/ })).toBeEnabled();
    expect(screen.getByRole('button', { name: /^Scene 6/ })).toBeDisabled();
    click(/^Scene 1/);
    expect(screen.getByRole('heading', { level: 1, name: FUEL_UP.scenes[0]!.title })).toBeInTheDocument();
  });
  it('ignores a scene number that is out of range', () => {
    open('#/lesson/fuel-up/99');
    expect(screen.getByRole('heading', { level: 1, name: FUEL_UP.scenes.at(-1)!.title })).toBeInTheDocument();
  });
  it('follows the address when it changes', () => {
    open('#/lesson/fuel-up/6');
    goTo('#/lesson/fuel-up/2');
    expect(screen.getByRole('heading', { level: 1, name: FUEL_UP.scenes[1]!.title })).toBeInTheDocument();
    next();
    expect(screen.getByRole('heading', { level: 1, name: FUEL_UP.scenes[2]!.title })).toBeInTheDocument();
    expect(window.location.hash).toBe('#/lesson/fuel-up/3');
  });
  it('survives very fast navigation', () => {
    open('#/lesson/fuel-up/2');
    click('Give Pip Banana');
    next();
    click('Back');
    next();
    tick(20000);
    expect(screen.getByRole('heading', { level: 1, name: FUEL_UP.scenes[2]!.title })).toBeInTheDocument();
  });
});

describe('scenes', () => {
  it('day: the sun changes the scene, and finds are remembered', () => {
    open('#/lesson/fuel-up/1');
    fireEvent.change(screen.getByRole('slider', { name: 'Time of day' }), { target: { value: '4' } });
    expect(bubble()).toContain('sleeping body still uses energy');
    click('Moon');
    expect(bubble()).toContain('heart keeps pumping');
    expect(saved().chapters['fuel-up'].finds).toContain('day:moon');
    next();
    click('Back');
    expect(screen.getByRole('slider')).toHaveValue('4');
  });
  it('questions answer kindly, and never block', () => {
    open('#/lesson/fuel-up/1');
    click('Pip wonders');
    click('A battery');
    expect(bubble()).toContain('Bodies get their energy from food');
    click('Food');
    expect(bubble()).toContain('Yes!');
    next();
    expect(screen.getByRole('heading', { level: 1, name: FUEL_UP.scenes[1]!.title })).toBeInTheDocument();
  });
  it('trail: any food works, digestion takes time, and the hike can be repeated', () => {
    open('#/lesson/fuel-up/2');
    for (const food of ['Cookie', 'Carrot', 'Egg']) {
      click(`Give Pip ${food}`);
      tick(2700);
      expect(bubble()).toContain('hours');
      tick(3700);
      tick(1900);
    }
    expect(bubble()).toContain('lookout');
    expect(saved().chapters['fuel-up'].finds).toEqual(expect.arrayContaining(['trail:cookie', 'trail:lookout']));
    click('Hike again');
    expect(screen.getByRole('button', { name: 'Give Pip Banana' })).toBeInTheDocument();
  });
  it('trail: extra taps while Pip is busy do nothing', () => {
    open('#/lesson/fuel-up/2');
    click('Give Pip Banana');
    click('Give Pip Egg');
    expect(bubble()).toContain('banana');
  });
  it('market: explains a wrong stall kindly and accepts right ones', () => {
    open('#/lesson/fuel-up/3');
    click('Pick up Apple');
    click('Put Apple on the Grains stall');
    expect(bubble()).toMatch(/Good try/);
    expect(screen.getByRole('button', { name: 'Pick up Apple' })).toBeInTheDocument();
    click('Pick up Apple');
    click('Put Apple on the Fruits stall');
    expect(bubble()).toMatch(/^Yes!/);
    expect(screen.queryByRole('button', { name: 'Pick up Apple' })).toBeNull();
  });
  it('market: beans fit two stalls, and a stall can be heard without carrying food', () => {
    for (const stall of ['Vegetables', 'Protein foods']) {
      const view = open('#/lesson/fuel-up/3');
      click('Pick up Black beans');
      click(`Put Black beans on the ${stall} stall`);
      expect(bubble()).toContain('Surprise!');
      view.unmount();
    }
    open('#/lesson/fuel-up/3');
    click(/^Dairy and soy stall/);
    expect(bubble()).toContain('fortified soy drink');
  });
  it('scanner: two foods together, and no doubles', () => {
    open('#/lesson/fuel-up/4');
    click('Scan Milk');
    click('Scan Milk');
    expect(bubble()).toContain('already in the scanner');
    click('Scan Orange');
    expect(screen.getByRole('button', { name: 'Take Orange out of the scanner' })).toBeInTheDocument();
    click('Take Milk out of the scanner');
    expect(screen.getByRole('button', { name: /Empty scanner spot 1/ })).toBeInTheDocument();
  });
  it('rainbow: colors reveal mystery foods', () => {
    open('#/lesson/fuel-up/5');
    click('White, tan, brown and black');
    expect(bubble()).toContain('not the whole story');
    click('Mystery food 1');
    expect(screen.getByRole('button', { name: 'Mushrooms' })).toBeInTheDocument();
    click('Spin');
    expect(screen.queryByRole('button', { name: 'Mushrooms' })).toBeNull();
  });
  it('mixer: every row turns, and any mix can be made', () => {
    open('#/lesson/fuel-up/6');
    const before = screen.getByRole('heading', { level: 3 }).textContent;
    click('Add: next food');
    expect(screen.getByRole('heading', { level: 3 }).textContent).not.toBe(before);
    click('Surprise me');
    click('I made this!');
    expect(bubble()).toContain('That team has');
    expect(saved().chapters['fuel-up'].finds).toContain('mixer:first');
  });
});

describe('from the lesson into the game', () => {
  it('finishing the story unlocks Build a Plate once and carries the plate across', () => {
    open('#/lesson/fuel-up/7');
    for (const f of ['strawberries', 'rice', 'black-beans']) shelf(f);
    next();
    expect(screen.getByRole('heading', { name: 'The picnic table is yours!' })).toBeInTheDocument();
    expect(saved().unlockedGames).toEqual(['build-a-plate']);
    click('Sit down and play');
    goTo(window.location.hash);
    expect(window.location.hash).toBe('#/play/build-a-plate/first-picnic');
    expect(onPlate()).toEqual(['strawberries', 'rice', 'black-beans']);
    click('Serve it');
    tick(1400);
    expect(bubble()).toContain('Three groups');
    expect(saved().games['build-a-plate'].missions).toEqual(['first-picnic']);
    goTo('#/arcade');
    expect(screen.getByRole('link', { name: 'Play Build a Plate' })).toBeInTheDocument();
  });
  it('does not celebrate the unlock again on a second visit', () => {
    unlock();
    open('#/lesson/fuel-up/7');
    next();
    expect(screen.getByRole('heading', { name: 'Picnic time!' })).toBeInTheDocument();
    expect(store.get().unlockedGames).toEqual(['build-a-plate']);
  });
  it('works with an empty plate', () => {
    open('#/lesson/fuel-up/7');
    next();
    expect(screen.getByRole('button', { name: 'Sit down and play' })).toBeInTheDocument();
  });
  it('stays unlocked after the page is reopened', () => {
    unlock();
    reloadStore();
    open('#/arcade');
    expect(screen.getByRole('link', { name: 'Play Build a Plate' })).toBeInTheDocument();
  });
});

describe('Build a Plate', () => {
  beforeEach(unlock);

  it('lists guests and a free table', () => {
    open('#/play/build-a-plate');
    expect(screen.getAllByRole('link').filter((l) => l.className.includes('guest'))).toHaveLength(10);
  });
  it('adds, removes, moves, swaps and clears', () => {
    open('#/play/build-a-plate/first-picnic');
    ['apple', 'bread', 'egg'].forEach(shelf);
    expect(onPlate()).toEqual(['apple', 'bread', 'egg']);
    fireEvent.click(screen.getByTestId('placed-apple'));
    click('Move');
    expect(onPlate()).toEqual(['bread', 'apple', 'egg']);
    click('Swap');
    shelf('mango');
    expect(onPlate()).toEqual(['bread', 'mango', 'egg']);
    fireEvent.click(screen.getByTestId('placed-egg'));
    click('Take off');
    expect(onPlate()).toEqual(['bread', 'mango']);
    click('Clear');
    expect(onPlate()).toEqual([]);
    expect(screen.getByRole('button', { name: 'Serve it' })).toBeDisabled();
  });
  it('drags from the shelf to the plate, between spots, and off the plate', () => {
    open('#/play/build-a-plate/first-picnic');
    const surface = screen.getByRole('group', { name: /^Your plate/ });
    let target: Element | null = surface;
    document.elementsFromPoint = () => (target ? [target] : []);
    surface.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100, x: 0, y: 0, toJSON: () => '' });
    const drag = (el: Element, x: number, y: number) => {
      fireEvent.pointerDown(el, { pointerId: 1, button: 0, clientX: 300, clientY: 300 });
      fireEvent.pointerMove(el, { pointerId: 1, clientX: x, clientY: y });
      fireEvent.pointerUp(el, { pointerId: 1, clientX: x, clientY: y });
      fireEvent.click(el);
    };
    drag(screen.getByTestId('shelf-kiwi'), 50, 50);
    drag(screen.getByTestId('shelf-rice'), 50, 50);
    expect(onPlate()).toEqual(['kiwi', 'rice']);
    drag(screen.getByTestId('placed-kiwi'), 70, 50);
    expect(onPlate()).toEqual(['rice', 'kiwi']);
    target = null;
    drag(screen.getByTestId('placed-kiwi'), 500, 500);
    expect(onPlate()).toEqual(['rice']);
    drag(screen.getByTestId('shelf-egg'), 500, 500);
    expect(onPlate()).toEqual(['rice']);
  });
  it('a full plate explains itself instead of failing', () => {
    open('#/play/build-a-plate/one-more-group');
    shelf('egg');
    expect(onPlate()).toHaveLength(5);
    expect(bubble()).toContain('full');
  });
  it('responds kindly when a mission is not met yet, keeps the plate, and then completes', () => {
    open('#/play/build-a-plate/first-picnic');
    shelf('apple');
    click('Serve it');
    tick(1400);
    expect(bubble()).toMatch(/Thank you.*1 group so far/);
    expect(onPlate()).toEqual(['apple']);
    shelf('bread');
    shelf('cheese');
    click('Serve it');
    tick(1400);
    expect(screen.getByRole('button', { name: 'Next guest' })).toBeInTheDocument();
    click('Another way');
    expect(onPlate()).toEqual([]);
    expect(store.game('build-a-plate').missions).toEqual(['first-picnic']);
  });
  it('serving is safe to press many times', () => {
    open('#/play/build-a-plate/first-picnic');
    ['apple', 'bread', 'cheese'].forEach(shelf);
    const serve = screen.getByRole('button', { name: 'Serve it' });
    fireEvent.click(serve);
    fireEvent.click(serve);
    tick(3000);
    expect(store.game('build-a-plate').missions).toEqual(['first-picnic']);
  });
  it('the two-plate mission asks for a different second plate', () => {
    open('#/play/build-a-plate/taco-twice');
    ['tortilla', 'egg', 'apple'].forEach(shelf);
    click('Serve it');
    tick(1400);
    expect(bubble()).toContain('second one');
    ['tortilla', 'egg', 'apple'].forEach(shelf);
    click('Serve it');
    tick(1400);
    expect(store.game('build-a-plate').missions).toEqual([]);
    click('Clear');
    ['tortilla', 'tofu', 'mango'].forEach(shelf);
    click('Serve it');
    tick(1400);
    expect(store.game('build-a-plate').missions).toEqual(['taco-twice']);
  });
  it('new-to-me marks are never saved', () => {
    open('#/play/build-a-plate/explorer-plate');
    ['apple', 'kiwi'].forEach(shelf);
    fireEvent.click(screen.getByTestId('placed-kiwi'));
    click('New to me');
    // Choosing the food again puts the tools away.
    fireEvent.click(screen.getByTestId('placed-kiwi'));
    click('Serve it');
    tick(1400);
    expect(store.game('build-a-plate').missions).toEqual(['explorer-plate']);
    expect(localStorage.getItem(BRAND.storageKey)).not.toMatch(/kiwi|isNew/);
  });
  it('finds meal ideas, including at the free table, and keeps them in the book', () => {
    open('#/play/build-a-plate/free');
    ['tortilla', 'cheese'].forEach(shelf);
    tick(100);
    expect(bubble()).toContain('Quesadilla');
    click('Ta-da!');
    tick(1400);
    expect(store.game('build-a-plate').missions).toEqual([]);
    goTo('#/play/build-a-plate');
    click('Meal ideas, 1 found');
    expect(within(screen.getByRole('dialog')).getByText('Quesadilla')).toBeInTheDocument();
    expect(within(screen.getByRole('dialog')).getAllByText('A mystery meal').length).toBeGreaterThan(10);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('shows food facts by choice', () => {
    open('#/play/build-a-plate/free');
    shelf('kiwi');
    fireEvent.click(screen.getByTestId('placed-kiwi'));
    click('About');
    expect(within(screen.getByRole('dialog')).getByText(/Bright green inside/)).toBeInTheDocument();
  });
  it('shelf filters show the right foods', () => {
    open('#/play/build-a-plate/free');
    click('Dairy and soy');
    expect(screen.getAllByTestId(/^shelf-/)).toHaveLength(4);
    click('Mixed and treats');
    expect(screen.getAllByTestId(/^shelf-/)).toHaveLength(4);
    click('All');
    expect(screen.getAllByTestId(/^shelf-/)).toHaveLength(35);
  });
  it('an unknown mission shows the table', () => {
    open('#/play/build-a-plate/nope');
    expect(screen.getByText('Who will you make a plate for?')).toBeInTheDocument();
  });
});

describe('for grown-ups', () => {
  it('restores a good code, rejects a bad one, and changes nothing on failure', () => {
    open('#/grown-ups');
    const box = screen.getByLabelText('Restore from a code');
    fireEvent.change(box, { target: { value: 'ML-NOPE' } });
    click('Restore');
    expect(screen.getByText(/does not look complete/)).toBeInTheDocument();
    expect(store.get().unlockedGames).toEqual([]);
    const p = emptyProgress();
    p.chapters['fuel-up'] = { position: 0, furthest: 6, completed: true, finds: [] };
    p.unlockedGames = ['build-a-plate'];
    fireEvent.change(box, { target: { value: makeCode(p) } });
    click('Restore');
    expect(screen.getByText(/Progress restored, with 1 game/)).toBeInTheDocument();
    expect(saved().unlockedGames).toEqual(['build-a-plate']);
  });
  it('resets only after a clear confirmation', () => {
    unlock();
    open('#/grown-ups');
    click('Reset progress');
    click('Keep progress');
    expect(store.get().unlockedGames).toEqual(['build-a-plate']);
    click('Reset progress');
    click('Erase progress');
    expect(store.get().unlockedGames).toEqual([]);
    goTo('#/arcade');
    expect(screen.getByText('Your shelf is ready')).toBeInTheDocument();
  });
  it('explains itself, privacy and sources', () => {
    open('#/grown-ups');
    expect(screen.getByText(/not medical or dietary advice/)).toBeInTheDocument();
    expect(screen.getByText(/no accounts, ads or trackers/)).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /KidsHealth|MedlinePlus|FDA|USDA|NIDDK|eCFR/ }).length).toBeGreaterThan(10);
  });
});

describe('reading aloud in the app', () => {
  it('says so when no voice is available, and everything still works', () => {
    open('#/lesson/fuel-up');
    expect(screen.getByText('No voice')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Read to me' })).toBeNull();
    next();
  });
  it('plays, stops, replays, follows scenes, and stops on leaving', () => {
    const speak = vi.spyOn(narrator, 'speak');
    const stop = vi.spyOn(narrator, 'stop');
    vi.spyOn(narrator, 'get').mockReturnValue(AVAILABLE);
    open('#/lesson/fuel-up');
    click('Listen');
    expect(speak).toHaveBeenLastCalledWith(expect.stringContaining('big day'));
    click('Listen again');
    expect(speak).toHaveBeenCalledTimes(2);
    click('Read to me');
    expect(store.get().settings.readAloud).toBe(true);
    const before = stop.mock.calls.length;
    next();
    expect(stop.mock.calls.length).toBeGreaterThan(before);
    expect(speak).toHaveBeenLastCalledWith(expect.stringContaining('Food gives you energy'));
    click('Give Pip Banana');
    expect(speak).toHaveBeenLastCalledWith(expect.stringContaining('banana'));
    const left = stop.mock.calls.length;
    goTo('#/adventure');
    expect(stop.mock.calls.length).toBeGreaterThan(left);
  });
  it('shows Stop while its own text is being read', () => {
    vi.spyOn(narrator, 'get').mockReturnValue({ available: true, speaking: true, text: 'Pip’s big day. Pip’s body is busy all day long. Slide the sun. Tap what you find!' });
    const stop = vi.spyOn(narrator, 'stop');
    open('#/lesson/fuel-up');
    click('Stop');
    expect(stop).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Start over' })).toBeInTheDocument();
  });
});
const AVAILABLE = { available: true, speaking: false, text: null };

describe('reduced motion', () => {
  it('shortens waits so nothing depends on long animations', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
    open('#/lesson/fuel-up/2');
    click('Give Pip Banana');
    tick(400);
    expect(bubble()).toContain('hours');
    tick(400);
    expect(bubble()).toContain('hike');
    vi.unstubAllGlobals();
  });
});
