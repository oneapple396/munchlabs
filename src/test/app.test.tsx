import { practiceLesson } from '../learn/practice';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { App, preloadPages, SHOW_JUDGES_TAB } from '../app/App';
import { parseRoute } from '../app/router';
import { BRAND } from '../brand/brand';
import { getFood } from '../foods/foods';
import { helps } from '../foods/helpers';
import { amount } from '../foods/helpers';
import type { Screen } from '../learn/types';
import { UNITS } from '../learn/units';
import { narrator } from '../narration/narration';
import { makeCode, makeFormat1Code } from '../progress/codes';
import { emptyProgress } from '../progress/schema';
import { reloadStore, store } from '../progress/store';

// Restaurant Rush is code-split in the app. These tests drive it synchronously, so they use it directly.
vi.mock('../games/games', async (original) => {
  const real = await original<typeof import('../games/games')>();
  const { Cafe } = await import('../games/cafe/Cafe');
  return { ...real, GAMES: real.GAMES.map((g) => (g.id === 'build-a-plate' ? { ...g, View: Cafe } : g)) };
});

const UNIT = UNITS[0]!;
// Lessons and the grown-up pages load as separate chunks; fetch them first so each test renders them at once.
beforeAll(() => preloadPages());

const goTo = (hash: string) =>
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
const open = (hash: string) => {
  window.location.hash = hash;
  return render(<App />);
};
const btn = (name: string | RegExp) => screen.getByRole('button', { name });
const click = (name: string | RegExp) => fireEvent.click(btn(name));
const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const saved = () => JSON.parse(localStorage.getItem(BRAND.storageKey) ?? '{}');
/** Finishes a lesson the way a child would leave it: done, and any chest or trophy after it opened. */
const pass = (id: string) => {
  store.completeLesson(id);
  for (const r of UNITS.flatMap((u) => u.rewards)) if (r.after === id) store.claimReward(r.id);
};
const finishLessons = (n: number) => UNIT.lessons.slice(0, n).forEach((l) => pass(l.id));
const sheetGo = () => click(/^(Continue|Finish)$/);
const go = () => fireEvent.click(document.querySelector('.runner-go')!);

/** Plays one screen the way a child would, choosing right answers from the lesson data. */
const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** One food from each of the first n groups, so the plate is complete. */
const pickGroups = (foods: string[], n: number) => {
  const used = new Set<string>();
  return foods.filter((f) => {
    const g = getFood(f).groups[0];
    if (!g || used.has(g) || used.size >= n) return false;
    used.add(g);
    return true;
  });
};

function solve(s: Screen) {
  switch (s.kind) {
    case 'learn':
    case 'read':
    case 'story':
    case 'jobs':
    case 'examples':
    case 'ranges':
      return go();
    case 'flavor':
      click('Pinch the nose');
      click('Let go of the nose');
      return go();
    case 'steps':
      for (let i = 0; i < s.steps.length; i++) go();
      return;
    case 'reveal':
      s.cards.forEach((c) => click(new RegExp(`^${c.label}, tap`)));
      return go();
    case 'choose':
      s.choices.forEach((c) => c.correct && fireEvent.click(screen.getByRole(s.multi ? 'checkbox' : 'radio', { name: new RegExp(esc(c.label)) })));
      go();
      return sheetGo();
    case 'sort':
      s.items.forEach((it) => {
        click(`Pick up ${it.label}`);
        click(`Put ${it.label} in ${s.bins.find((b) => b.id === it.bins[0])!.label}`);
      });
      return sheetGo();
    case 'match':
      s.pairs.forEach((p) => {
        click(new RegExp(`^${p.left}$`));
        click(`Match ${p.left} with ${p.right}`);
      });
      return sheetGo();
    case 'order':
      s.steps.forEach((st) => fireEvent.click(within(document.querySelector('.tray-row') as HTMLElement).getByRole('button', { name: st.label })));
      return sheetGo();
    case 'compare': {
      const win = amount(s.foods[0], s.nutrient) >= amount(s.foods[1], s.nutrient) ? s.foods[0] : s.foods[1];
      fireEvent.click(screen.getByRole('button', { name: getFood(win).name }));
      return sheetGo();
    }
    case 'detect':
      s.foods.filter((f) => s.jobs.every((j) => helps(f, j))).forEach((f) => fireEvent.click(screen.getByRole('checkbox', { name: getFood(f).name })));
      go();
      return sheetGo();
    case 'plate-groups':
      ['Fruits', 'Vegetables', 'Grains', 'Protein foods', 'Dairy and soy'].forEach((n) => click(new RegExp(`^${n}`)));
      return go();
    case 'body':
      s.spots.slice(0, s.need).forEach((sp) => click(sp.label));
      return go();
    case 'digestion':
      for (let i = 0; i < s.stops.length; i++) {
        go();
        tick(800);
      }
      return go();
    case 'glucose':
      fireEvent.click(screen.getByRole('button', { name: getFood(s.foods[0]!).name }));
      tick(5000);
      return go();
    case 'protein':
      for (let i = 0; i < 7; i++) click(/Add an amino acid/);
      tick(900);
      click(s.uses[0]!.label);
      return go();
    case 'chart':
      if (s.guess) fireEvent.click(screen.getAllByRole('button', { name: /^Guess / })[0]!);
      return go();
    case 'label':
      document.querySelectorAll<HTMLElement>('.nf-row.is-spot').forEach((el) => fireEvent.click(el));
      return go();
    case 'oxygen':
      go();
      tick(5000);
      fireEvent.click(screen.getAllByRole('button', { name: 'Red blood cell' })[0]!);
      return go();
    case 'bone':
      s.foods.slice(0, 2).forEach((f) => fireEvent.click(within(screen.getByRole('group', { name: 'Foods with calcium' })).getByRole('button', { name: new RegExp(getFood(f).name) })));
      ['Hard outer bone', 'Spongy bone', 'Growth zone'].forEach((n) => click(n));
      return go();
    case 'origin':
      s.trails.slice(0, s.need).forEach((t) => fireEvent.click(within(screen.getByRole('group', { name: 'Foods to trace' })).getByRole('button', { name: new RegExp(getFood(t.food).name) })));
      return go();
    case 'plate':
      pickGroups(s.foods, s.groups).forEach((f) => fireEvent.click(screen.getByTestId(`shelf-${f}`)));
      go();
      return sheetGo();
  }
}

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
});
afterEach(() => {
  vi.useRealTimers();
});

describe('routes', () => {
  it('understand every address, and send unknown ones to the Adventure', () => {
    expect(parseRoute('#/lesson/fuel-carbs')).toEqual({ page: 'lesson', chapter: 'fuel-carbs', scene: null });
    expect(parseRoute('#/play/build-a-plate/cafe-2~rush')).toEqual({ page: 'play', game: 'build-a-plate', mission: 'cafe-2~rush' });
    for (const h of ['', '#', '#/nope', '#/lesson']) expect(parseRoute(h)).toEqual({ page: 'adventure' });
  });
});

describe('a new child', () => {
  it('sees one place to start, locked lessons, every unit, and all three games open', () => {
    open('#/adventure');
    expect(screen.getByRole('heading', { name: 'Fuel Your Body' })).toBeInTheDocument();
    // "Start here!" shows on the Up next card and as the flag on the first stop of the path.
    expect(screen.getAllByText(/^Start here!/).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole('link', { name: 'Start your first lesson' })).toHaveAttribute('href', '#/lesson/fuel-why-eat');
    expect(btn(/Lesson 1: Why do we eat\?\. Ready/)).toBeInTheDocument();
    expect(btn(/Lesson 2: The food journey\. Locked/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Level 1/)).toBeInTheDocument();
    const units = screen.getByRole('navigation', { name: 'Units' });
    // Choosing a locked unit shows what is in it and how to open it, with nothing to start.
    fireEvent.click(within(units).getByRole('link', { name: /Unit 2: Build and Move\. Locked/ }));
    expect(screen.getByLabelText(/Unit 2, Build and Move, locked/)).toBeInTheDocument();
    expect(screen.getByText(/Finish Unit 1, Fuel Your Body, to open it/)).toBeInTheDocument();
    expect(screen.getByText('Muscles on the move')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Lesson 1: Muscles on the move/ })).toBeNull();
    expect(within(units).getAllByRole('link')).toHaveLength(6);
    expect(within(units).getByRole('link', { name: /Unit 6: Meal Makers\. Locked/ })).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getAllByRole('link').map((l) => l.textContent?.trim())).toEqual(['Adventure', 'Arcade', 'Recipes']);
    goTo('#/arcade');
    // The three original games are hidden (ORIGINAL_GAMES_HIDDEN); their code and #/play/ routes stay.
    for (const name of ['Restaurant Rush', 'Snack Blaster', 'Grocery Quest']) expect(screen.queryByRole('link', { name: new RegExp(`^Play ${name}`) })).toBeNull();
    expect(screen.getByRole('link', { name: /Pip’s Food Check-up/ })).toBeInTheDocument();
  });
  it('cannot open a locked lesson, but every game opens from the start', () => {
    open('#/lesson/fuel-carbs');
    expect(screen.getByText(/Finish the lessons before this one/)).toBeInTheDocument();
    goTo('#/play/build-a-plate');
    expect(screen.getByRole('heading', { name: 'Restaurant Rush' })).toBeInTheDocument();
    expect(screen.getByRole('radiogroup', { name: 'Difficulty' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Play/ })).toBeInTheDocument();
  });
  it('opens a lesson from its stop on the path', () => {
    open('#/adventure');
    click(/Lesson 1: Why do we eat/);
    const card = screen.getByRole('dialog', { name: 'Why do we eat?' });
    expect(within(card).getByRole('link', { name: 'Start' })).toHaveAttribute('href', '#/lesson/fuel-why-eat');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

const ALL = UNITS.flatMap((u) => u.lessons.map((l, i) => ({ u, l, i })));
const finishBefore = (id: string) => {
  for (const x of ALL) {
    if (x.l.id === id) return;
    pass(x.l.id);
  }
};

describe('every lesson in Units 2 to 6, played through', () => {
  it.each(ALL.filter((x) => x.u.number > 1).map((x) => [`Unit ${x.u.number}: ${x.l.title}`, x.l.id] as const))('%s', (_title, id) => {
    finishBefore(id);
    const { u, l, i } = ALL.find((x) => x.l.id === id)!;
    open(`#/lesson/${id}`);
    l.screens.forEach((sc, n) => {
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', String(n));
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(sc.title);
      solve(sc);
    });
    expect(screen.getByRole('heading', { name: 'Lesson complete!' })).toBeInTheDocument();
    expect(saved().lessons[id]).toBe(1);
    expect(saved().stickers).toContain(`sticker-${id}`);
    if (i === u.lessons.length - 1) for (const g of u.rewards.at(-1)!.unlocks ?? []) expect(saved().unlockedGames).toContain(g);
  });
});

describe('every Unit 1 lesson, played through', () => {
  it.each(UNIT.lessons.map((l, i) => [l.title, i] as const))('%s', (_title, i) => {
    finishLessons(i);
    const lesson = UNIT.lessons[i]!;
    open(`#/lesson/${lesson.id}`);
    lesson.screens.forEach((s, n) => {
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', String(n));
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(s.title);
      solve(s);
    });
    expect(screen.getByRole('heading', { name: 'Lesson complete!' })).toBeInTheDocument();
    for (const l of lesson.learned) expect(screen.getByText(l)).toBeInTheDocument();
    expect(saved().lessons[lesson.id]).toBe(1);
    expect(saved().stickers).toContain(`sticker-${lesson.id}`);
    if (i === UNIT.lessons.length - 1) {
      // The original games are hidden, so the lesson doesn't announce one (it is still unlocked in the saved progress).
      expect(screen.queryByText(/New in the Arcade/)).toBeNull();
      expect(saved().unlockedGames).toEqual(['build-a-plate']);
    }
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    goTo('#/adventure');
    // A chest right after this lesson has to be opened before the next lesson starts.
    const chest = UNIT.rewards.find((r) => r.after === lesson.id);
    if (UNIT.lessons[i + 1] && chest) {
      expect(btn(new RegExp(`${chest.title}: ready to open`))).toBeInTheDocument();
      expect(btn(new RegExp(`Lesson ${i + 2}: .*Locked`))).toBeInTheDocument();
    } else if (UNIT.lessons[i + 1]) expect(btn(new RegExp(`Lesson ${i + 2}: .*Ready`))).toBeInTheDocument();
  });
});

describe('inside a lesson', () => {
  it('a wrong answer gets a kind hint, a retry, then the answer; nothing is lost; the engine notes the first try only', () => {
    finishLessons(2);
    open('#/lesson/fuel-groups');
    solve(UNIT.lessons[2]!.screens[0]!); // the opening explainer
    solve(UNIT.lessons[2]!.screens[1]!); // the story page
    solve(UNIT.lessons[2]!.screens[2]!);
    solve(UNIT.lessons[2]!.screens[3]!);
    fireEvent.click(screen.getByRole('radio', { name: /Sunny is right/ }));
    go();
    expect(screen.getByText('Not quite. Try again!')).toBeInTheDocument();
    expect(store.get().learner.mis['every-meal-all-groups']?.hits).toBe(1);
    click('Try again');
    fireEvent.click(screen.getByRole('radio', { name: /Sunny is right/ }));
    go();
    expect(screen.getByText('Here’s the answer')).toBeInTheDocument();
    expect(screen.getByText(/The plate is a guide, not a rule/)).toBeInTheDocument();
    expect(store.get().learner.mis['every-meal-all-groups']?.hits).toBe(1);
  });
  it('a prediction is welcomed either way and explained', () => {
    open('#/lesson/fuel-why-eat');
    solve(UNIT.lessons[0]!.screens[0]!); // the opening explainer
    solve(UNIT.lessons[0]!.screens[1]!); // the story page
    fireEvent.click(screen.getByRole('radio', { name: /Only when I run and play/ }));
    go();
    expect(screen.getByText('Not quite! Here’s what really happens')).toBeInTheDocument();
    expect(screen.getByText(/Your body uses energy every moment/)).toBeInTheDocument();
  });
  it('a sorting mistake is explained and the item stays to try again', () => {
    finishLessons(2);
    open('#/lesson/fuel-groups');
    solve(UNIT.lessons[2]!.screens[0]!); // the opening explainer
    solve(UNIT.lessons[2]!.screens[1]!); // the story page
    solve(UNIT.lessons[2]!.screens[2]!);
    click('Pick up Mango');
    click('Put Mango in Grains');
    expect(screen.getByText(/Not that one\. A mango grows from a flower/)).toBeInTheDocument();
    expect(btn('Pick up Mango')).toBeInTheDocument();
  });
  it('checking twice in a row, or tapping fast, never finishes twice', () => {
    open('#/lesson/fuel-why-eat');
    const lesson = UNIT.lessons[0]!;
    lesson.screens.slice(0, -1).forEach(solve);
    const last = lesson.screens.at(-1)!;
    if (last.kind !== 'choose') throw new Error('expected a question');
    fireEvent.click(screen.getByRole('radio', { name: /No, a body uses energy all day/ }));
    go();
    const finish = btn('Finish');
    fireEvent.click(finish);
    fireEvent.click(finish);
    expect(store.get().lessons['fuel-why-eat']).toBe(1);
  });
  it('replaying a finished lesson gives no second sticker', () => {
    finishLessons(1);
    open('#/lesson/fuel-why-eat');
    UNIT.lessons[0]!.screens.forEach(solve);
    expect(screen.getByText('You played it again. Nice practice!')).toBeInTheDocument();
    expect(saved().stickers.filter((s: string) => s === 'sticker-fuel-why-eat')).toHaveLength(1);
    click('Play again');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(UNIT.lessons[0]!.screens[0]!.title);
  });
  it('can be left at any time, back to the path', () => {
    open('#/lesson/fuel-why-eat');
    expect(screen.getByRole('link', { name: 'Leave this lesson' })).toHaveAttribute('href', '#/adventure');
  });
  it('the plate diagram works from the keyboard', () => {
    finishLessons(2);
    open('#/lesson/fuel-groups');
    solve(UNIT.lessons[2]!.screens[0]!); // the opening explainer
    solve(UNIT.lessons[2]!.screens[1]!); // the story page
    const part = screen.getByRole('button', { name: /^Grains/ });
    fireEvent.keyDown(part, { key: 'Enter' });
    expect(part).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/It is not a rule that every meal must match/)).toBeInTheDocument();
  });
});

describe('rewards on the path', () => {
  it('the chest after lesson 6 has to be opened, with three taps, before lesson 7', () => {
    finishLessons(5);
    // Lesson 6 in Unit 1 is Carbs; the halfway chest follows it.
    open('#/adventure');
    expect(btn(/Halfway treat: locked/)).toBeDisabled(); // only Unit 1 is open, so only its chest is on the page
    act(() => void store.completeLesson('fuel-carbs'));
    // The next lesson waits for the chest, and the top card points at it.
    expect(btn(/Lesson 7: .*Locked/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'A chest is waiting!' })).toBeInTheDocument();
    click(/Halfway treat: ready to open/);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    tick(700);
    // Three taps open it; nothing is claimed before the third.
    click(/Open the chest: tap 3 more times/);
    click(/Open the chest: tap 2 more times/);
    expect(saved().rewards ?? []).not.toContain('fuel-chest');
    click(/Open the chest: tap 1 more time$/);
    expect(saved().stickers).toContain('sticker-halfway');
    tick(2000);
    expect(screen.getByRole('heading', { name: 'Halfway star sticker!' })).toBeInTheDocument();
    click('Continue');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(btn(/Halfway treat: opened/)).toBeInTheDocument();
    expect(btn(/Lesson 7: .*Ready/)).toBeInTheDocument();
  });
  it('"Not now" leaves the chest waiting and the next lesson locked', () => {
    finishLessons(5);
    act(() => void store.completeLesson('fuel-carbs'));
    open('#/adventure');
    click(/Open chest/);
    tick(700);
    click('Not now');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(saved().rewards ?? []).not.toContain('fuel-chest');
    expect(btn(/Halfway treat: ready to open/)).toBeInTheDocument();
    expect(btn(/Lesson 7: .*Locked/)).toBeInTheDocument();
  });
  it('the sticker book shows earned and empty stickers', () => {
    finishLessons(2);
    open('#/adventure');
    click(/Stickers/);
    const book = screen.getByRole('dialog', { name: 'Sticker book' });
    expect(within(book).getByRole('img', { name: 'Why do we eat? sticker' })).toBeInTheDocument();
    const total = UNITS.reduce((n, u) => n + u.lessons.length + u.rewards.length, 0);
    expect(within(book).getAllByRole('img', { name: /not yet/ })).toHaveLength(total - 2);
  });
});

describe('Restaurant Rush', () => {

  it('launches in one tap from Easy, Normal or Hard, and the day map shows day 1 open and later days locked', () => {
    open('#/play/build-a-plate');
    fireEvent.click(screen.getByRole('radio', { name: /Hard/ }));
    expect(screen.getByRole('radio', { name: /Hard/ })).toHaveAttribute('aria-checked', 'true');
    goTo('#/play/build-a-plate/days');
    expect(btn(/Day 1: Opening day\. Ready/)).toBeEnabled();
    expect(btn(/Day 2: Chop chop\. Finish the day before/)).toBeDisabled();
    fireEvent.click(screen.getByRole('radio', { name: /Rush/ }));
    expect(screen.getByRole('radio', { name: /Rush/ })).toHaveAttribute('aria-checked', 'true');
  });
  it('plays day 1 with taps: pick, plate, serve, and remembers the stars', () => {
    open('#/play/build-a-plate/cafe-1~relaxed');
    click('Open the café!');
    const serveAll = () => {
      tick(3000);
      for (const seat of document.querySelectorAll('.guest-btn')) {
        const label = seat.getAttribute('aria-label')!;
        const want = label.includes('Fruit plate') ? ['Apple', 'Strawberries'] : label.includes('Cheese toast') ? ['Whole wheat bread', 'Cheese'] : ['Banana', 'Milk'];
        want.forEach((f) => {
          fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${f}`) }));
          fireEvent.click(screen.getByRole('button', { name: /^Plate 1/ }));
        });
        fireEvent.click(screen.getByRole('button', { name: /^Plate 1/ }));
        fireEvent.click(seat);
      }
    };
    for (let i = 0; i < 8 && !screen.queryByText('Day 1 complete!'); i++) serveAll();
    expect(screen.getByText('Day 1 complete!')).toBeInTheDocument();
    expect(screen.getByLabelText('3 of 3 stars')).toBeInTheDocument();
    expect(store.game('build-a-plate').levels['cafe-1']).toBe(3);
    click('Café map');
    goTo('#/play/build-a-plate/days');
    expect(btn(/Day 2: Chop chop\. Ready/)).toBeEnabled();
  });
  it('explains a wrong plate kindly and keeps the food', () => {
    open('#/play/build-a-plate/cafe-1~relaxed');
    click('Open the café!');
    tick(1500);
    fireEvent.click(screen.getByRole('button', { name: /^Cheese/ }));
    fireEvent.click(screen.getByRole('button', { name: /^Plate 1/ }));
    fireEvent.click(screen.getByRole('button', { name: /^Plate 1/ }));
    fireEvent.click(document.querySelector('.guest-btn')!);
    expect(document.querySelector('.guest-note')?.textContent).toMatch(/Almost!/);
    expect(screen.getByRole('button', { name: /^Plate 1: cheese/ })).toBeInTheDocument();
  });
  it('pauses, and an unknown or locked day shows the map', () => {
    open('#/play/build-a-plate/cafe-1~relaxed');
    click('Open the café!');
    click('Pause');
    expect(screen.getByRole('dialog', { name: 'Paused' })).toBeInTheDocument();
    goTo('#/play/build-a-plate/cafe-5');
    expect(screen.getByText('Welcome to the Munch Café!')).toBeInTheDocument();
  });
  it('stays in the Arcade after reopening the page', () => {
    reloadStore();
    open('#/arcade');
    expect(screen.getByRole('link', { name: /Pip’s Food Quest/ })).toBeInTheDocument();
  });
});

describe('for grown-ups', () => {
  it('restores a new code and an old Milestone 1 code, and rejects a bad one', () => {
    open('#/grown-ups');
    const box = screen.getByLabelText('Restore from a code');
    fireEvent.change(box, { target: { value: 'ML-NOPE' } });
    click('Restore');
    expect(screen.getByText(/does not look complete/)).toBeInTheDocument();
    expect(store.get().unlockedGames).toEqual([]);
    fireEvent.change(box, { target: { value: makeFormat1Code({ chapters: { 'fuel-up': { completed: true } }, unlockedGames: ['build-a-plate'] }) } });
    click('Restore');
    expect(store.get().unlockedGames).toEqual(['build-a-plate']);
    const p = { ...emptyProgress(), lessons: { 'fuel-why-eat': 1 }, stickers: ['sticker-fuel-why-eat'] };
    fireEvent.change(box, { target: { value: makeCode(p) } });
    click('Restore');
    expect(store.get().lessons['fuel-why-eat']).toBe(1);
  });
  it('resets only after confirmation', () => {
    finishLessons(2);
    open('#/grown-ups');
    click('Reset progress');
    click('Keep progress');
    expect(Object.keys(store.get().lessons)).toHaveLength(2);
    click('Reset progress');
    click('Erase progress');
    expect(store.get().lessons).toEqual({});
  });
});

describe('sound and reading', () => {
  it('sound can be turned off and stay off', () => {
    open('#/adventure');
    click('Sound is on');
    expect(btn('Sound is off')).toBeInTheDocument();
    expect(saved().settings.sound).toBe(false);
  });
  it('says when no voice is available, and lessons still work', () => {
    open('#/lesson/fuel-why-eat');
    expect(screen.getByText('No voice')).toBeInTheDocument();
    solve(UNIT.lessons[0]!.screens[0]!);
  });
  it('reads each screen, follows the lesson, and stops on leaving', () => {
    vi.spyOn(narrator, 'get').mockReturnValue({ available: true, speaking: false, text: null, part: 0 });
    const speak = vi.spyOn(narrator, 'speak');
    const stop = vi.spyOn(narrator, 'stop');
    // Reading by itself is on to start with: the first screen is read as it opens, and each new one after Continue.
    expect(store.get().settings.autoRead).toBe(true);
    open('#/lesson/fuel-why-eat');
    expect(speak).toHaveBeenLastCalledWith(expect.stringContaining('Your body is like a busy town'));
    const before = stop.mock.calls.length;
    solve(UNIT.lessons[0]!.screens[0]!);
    expect(stop.mock.calls.length).toBeGreaterThan(before);
    expect(speak).toHaveBeenLastCalledWith(expect.stringContaining(UNIT.lessons[0]!.screens[1]!.title));
    // Mute stops the voice and keeps the next screens quiet…
    click('Mute');
    expect(store.get().settings.autoRead).toBe(false);
    const quiet = speak.mock.calls.length;
    solve(UNIT.lessons[0]!.screens[1]!);
    expect(speak.mock.calls.length).toBe(quiet);
    expect(screen.queryByRole('button', { name: 'Mute' })).toBeNull();
    // …until Listen is pressed: it reads this screen and turns reading by itself back on.
    click('Listen');
    expect(store.get().settings.autoRead).toBe(true);
    expect(speak).toHaveBeenLastCalledWith(expect.stringContaining('When is your body using energy'));
    fireEvent.click(screen.getByRole('radio', { name: /All the time, even asleep/ }));
    go();
    expect(speak.mock.calls.length).toBeGreaterThan(quiet + 1);
    const left = stop.mock.calls.length;
    goTo('#/adventure');
    expect(stop.mock.calls.length).toBeGreaterThan(left);
  });
});

describe('reduced motion', () => {
  it('diagram animations finish almost at once', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
    finishLessons(5);
    open('#/lesson/fuel-carbs');
    solve(UNIT.lessons[5]!.screens[0]!); // the opening explainer
    solve(UNIT.lessons[5]!.screens[1]!); // the story page
    solve(UNIT.lessons[5]!.screens[2]!);
    solve(UNIT.lessons[5]!.screens[3]!);
    solve(UNIT.lessons[5]!.screens[4]!);
    fireEvent.click(screen.getByRole('button', { name: 'Whole wheat bread' }));
    tick(450);
    expect(document.querySelector('.glucose.stage-4')).not.toBeNull();
    vi.unstubAllGlobals();
  });
});

describe('targeted practice', () => {
  it('plays a practice session to the end with feedback on every answer, gives XP and records it', () => {
    open('#/practice/protein-only-animals');
    const lesson = practiceLesson('protein-only-animals');
    for (const s of lesson.screens) solve(s);
    expect(screen.getByRole('heading', { name: 'Practice done!' })).toBeInTheDocument();
    expect(store.get().learner.practiced['protein-only-animals']).toBe(1);
    expect(store.get().xp).toBe(15);
    expect(store.get().lessons['practice-protein-only-animals']).toBeUndefined();
  });
});

describe('a game that fails to download', () => {
  it('shows a kind message with Try again, not a blank page', async () => {
    const { LoadGuard } = await import('../app/LoadGuard');
    const Broken = () => {
      throw new TypeError('Failed to fetch dynamically imported module');
    };
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <LoadGuard name="Snack Blaster" back="#/arcade">
        <Broken />
      </LoadGuard>,
    );
    quiet.mockRestore();
    expect(screen.getByRole('alert')).toHaveTextContent('Snack Blaster couldn’t open');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute('href', '#/arcade');
  });
});

describe('for the judges', () => {
  it('the judges page explains the AI, opens every lesson and shows the engine working', async () => {
    const { setJudgeOpenAll } = await import('../app/judge');
    open('#/judges');
    expect(screen.getByRole('heading', { name: 'For the judges' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /Every lesson is open/ })).toBeChecked();
    expect(screen.getByRole('link', { name: 'Water inside you' })).toHaveAttribute('href', '#/lesson/color-water');
    fireEvent.click(screen.getByRole('button', { name: /Answer like a child/ }));
    expect(screen.getByText('Practice offered')).toBeInTheDocument();
    goTo('#/lesson/color-water');
    expect(screen.queryByText(/Finish the lessons before this one/)).toBeNull();
    setJudgeOpenAll(false);
  });
  it('shows the judges tab, and the judges page highlights each part of the site with a link to try it', () => {
    open('#/arcade');
    expect(SHOW_JUDGES_TAB).toBe(true);
    expect(screen.getByRole('link', { name: /For judges/ })).toHaveAttribute('href', '#/judges');
    open('#/judges');
    expect(screen.getByRole('heading', { name: 'For the judges' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Pip’s Food Quest: an AI food story game/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Pip chatbot/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What’s inside Nourish Education' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /whole site can be read aloud/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Music tailored to each country/ })).toBeInTheDocument();
    for (const [name, to] of [[/Play Food Quest/, '#/quest'], [/Try the Check-up/, '#/checkup'], [/Open Recipes/, '#/kitchen']] as const) expect(screen.getByRole('link', { name })).toHaveAttribute('href', to);
  });
});
