import { useEffect, useMemo, useRef, useState } from 'react';
import { go, href } from '../app/router';
import { play } from '../audio/sound';
import { Buddy } from '../art/Buddy';
import { Icon } from '../art/icons';
import { askKitchen, INTENT_NAME, type KitchenReply } from '../kitchen/askKitchen';
import { askRemote, fromRemote, remoteKitchenEnabled } from '../kitchen/remoteKitchen';
import { allergenWords, foundRecipes, kidIngredient, grownUpStep, markFound, helpLabel, KID_SAFETY, kidGuide, kidNutrition, kidRecipes, kidTips, timeLabel, FILTERS, type KidFilter, type KidRecipe } from '../kitchen/kidKitchen';
import { RECIPE_BY_ID } from '../nourish/engine/data/recipes';
import type { CookingGuide } from '../nourish/kitchen/guide/compile';
import { describeScene } from '../nourish/kitchen/render/describe';
import { KEY_FRAME, SceneView, STAGE } from '../nourish/kitchen/render/SceneView';
import type { CookStep, Scene } from '../nourish/kitchen/scene/schema';
import type { Allergen } from '../nourish/preferences/types';
import { Burst, Button, prefersReducedMotion } from '../ui/ui';
import { foodDrawing } from '../art/foodArt';
import { findFoods } from '../kitchen/fridge';
import { useProgress } from '../progress/store';
import { HearIt, MicButton } from '../ui/voice';
import { beatsBetween, beatsFor, stepSpeech } from '../kitchen/cookSounds';
import { narrator, useNarration } from '../narration/narration';
import { duckMusic, MUSIC_NAME, musicFor, musicOn, playMusic, setMusicOn, stopMusic } from '../audio/music';
import { setSound } from '../ui/ui';
import { KINDS, LEAVE_OUT, narrowQuestion, secondChoices, type Choice, type Kind } from '../kitchen/narrow';
import { useFirstName, withName } from '../profile/name';
import { chefIntro, chefShow, KITCHEN_HELLO, type ChefShow } from '../kitchen/chefShow';
import { ChefFace, ChefSays } from '../kitchen/ChefRosa';

/** A small food picture, for chips and decorations. */
const Bite = ({ id, size = 22 }: { id: string; size?: number }) => (
  <svg className="kitchen-bite" viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
    {foodDrawing(id)}
  </svg>
);
/** Floating shapes and foods behind the Kitchen: its own look, like a picnic tablecloth. */
const Confetti = () => (
  <div className="kitchen-confetti" aria-hidden="true">
    {['strawberries', 'carrot', 'banana', 'broccoli', 'orange', 'blueberries'].map((id, i) => (
      <span key={id} className={`kc-food kc-${i}`}>
        <Bite id={id} size={54} />
      </span>
    ))}
    {Array.from({ length: 8 }, (_, i) => (
      <span key={i} className={`kc-shape kc-s${i}`} />
    ))}
  </div>
);

/**
 * The Kitchen: ask the Kitchen helper for an idea, or pick a recipe, then cook it step by step. The helper is
 * Nourish's food-request AI (src/kitchen/askKitchen.ts around src/nourish/engine): a trained intent classifier plus
 * deterministic rules for recipes, swaps and safety. Each cooking step is an animated scene (src/nourish/kitchen).
 * Steps with a knife, heat, a blender or a grater are grown-up steps: the child confirms a grown-up is helping.
 */
export function Kitchen({ recipe, rules = [] }: { recipe: string | null; rules?: string[] }) {
  const guide = useMemo(() => (recipe ? kidGuide(recipe, rules) : null), [recipe, rules.join('+')]);
  // The Recipe Helper's answers, and Rosa's lines after a swap, are voiced by the site's server: get it ready now.
  useEffect(() => narrator.warmUp(), []);
  if (recipe && guide) return <CookAlong key={recipe + rules.join('+')} guide={guide} />;
  return <RecipeList missing={!!recipe} />;
}

/* ------------------------------------------------------------------ The recipe list */

function RecipeList({ missing }: { missing: boolean }) {
  // Recipes stay hidden until the child asks for one: the helper "finds" it, and it's kept here to cook again.
  const name = useFirstName();
  const [found, setFound] = useState(() => foundRecipes());
  const recipes = kidRecipes().filter((r) => found.includes(r.id));
  return (
    <main className="page kitchen-page">
      <Confetti />
      <header className="page-head kitchen-head">
        <div className="page-head-text">
          <h1>What do you want to cook{withName(name)}?</h1>
          <p className="kitchen-rule">
            <span className="kitchen-rule-icons">
              <Icon id="knife" size={18} />
              <Icon id="flame" size={18} />
            </span>
            Knife or heat? Grab a grown-up!
          </p>
        </div>
      </header>
      <ChefSays text={KITCHEN_HELLO} auto={useProgress().settings.autoRead} />
      {missing && (
        <p className="kitchen-note" role="status">
          That recipe isn’t in the Kitchen. Ask the helper for an idea instead.
        </p>
      )}
      <AskHelper onFound={() => setFound(foundRecipes())} />
      <AllRecipes />
      <section className="kitchen-group" aria-labelledby="kg-found">
        <h2 id="kg-found">
          <Icon id="star" size={22} /> Recipes you’ve learned <span>{recipes.length} of {kidRecipes().length}</span>
        </h2>
        {recipes.length ? (
          <ul className="kitchen-grid">
            {recipes.map((r, i) => (
              <li key={r.id} className={`kc-tone-${i % 5}`}>
                <RecipeCard r={r} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="kitchen-empty">
            <Bite id="cookie" size={40} /> No recipes yet. Ask above!
          </p>
        )}
      </section>
    </main>
  );
}

/** Every Kitchen recipe, shown only after the child taps the button, with a filter for each kind of food. */
function AllRecipes() {
  const [open, setOpen] = useState(false);
  const [group, setGroup] = useState<KidFilter | 'all'>('all');
  const all = kidRecipes();
  const shown = group === 'all' ? all : all.filter(FILTERS.find((f) => f.id === group)!.has);
  return (
    <section className="kitchen-group kitchen-all" aria-labelledby="kg-all">
      {!open ? (
        <button type="button" className="kitchen-all-btn" onClick={() => (play('tap'), setOpen(true))}>
          <Icon id="pot" size={26} />
          <span>
            <b id="kg-all">See all {all.length} recipes</b>
            <small>Breakfasts, lunches and dinners, snacks and sweet treats</small>
          </span>
          <Icon id="next" size={22} />
        </button>
      ) : (
        <>
          <h2 id="kg-all">
            <Icon id="pot" size={22} /> All recipes <span>{shown.length}</span>
          </h2>
          <div className="kitchen-all-filters" role="group" aria-label="Show recipes for">
            {[{ id: 'all' as const, label: 'Everything' }, ...FILTERS].map((g) => (
              <button key={g.id} type="button" className={`kitchen-chip ${group === g.id ? 'is-on' : ''}`} aria-pressed={group === g.id} onClick={() => (play('tap'), setGroup(g.id))}>
                {g.label}
              </button>
            ))}
            <button type="button" className="kitchen-chip kitchen-all-hide" onClick={() => (setOpen(false), setGroup('all'))}>
              Hide all recipes
            </button>
          </div>
          <ul className="kitchen-grid">
            {shown.map((r, i) => (
              <li key={r.id} className={`kc-tone-${i % 5}`}>
                <RecipeCard r={r} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ The Kitchen helper (Nourish's AI) */

function AskHelper({ onFound }: { onFound: () => void }) {
  const [text, setText] = useState('');
  const [turns, setTurns] = useState<{ q: string; a: KitchenReply }[]>([]);
  const [busy, setBusy] = useState(false);
  const state = useRef<KitchenReply['state']>(undefined);
  const answerBox = useRef<HTMLDivElement>(null);
  const remote = remoteKitchenEnabled();
  const show = (message: string, a: KitchenReply) => {
    if (a.recipe) {
      markFound(a.recipe.id);
      onFound();
    }
    setTurns((t) => [...t, { q: message, a }].slice(-3));
    window.setTimeout(() => answerBox.current?.focus({ preventScroll: false }), 0);
  };
  const ask = async (q: string) => {
    const message = q.trim().slice(0, 200);
    if (!message || busy) return;
    play('tap');
    setText('');
    // The on-device engine always runs first: its child-safety screen answers weight, dieting, calorie, medical and
    // crisis messages itself (never sent anywhere), and its answer is the fallback if the AI service can't help.
    const before = state.current;
    const local = askKitchen(message, before);
    state.current = local.state;
    if (!remote || local.safety) return show(message, local);
    setBusy(true);
    const prev = turns[turns.length - 1];
    const previous = prev && prev.a.ai.source === 'llm' ? { question: prev.q, recipeIds: [prev.a.recipe?.id, ...prev.a.alternatives.map((x) => x.id)].filter((x): x is string => !!x) } : undefined;
    const r = await askRemote(message, previous);
    setBusy(false);
    const fromAI = r.ok ? fromRemote(r.reply, r.ms, message, local.state) : null;
    show(message, fromAI ?? (!r.ok && r.message ? { ...local, notice: r.message } : local));
  };
  const last = turns[turns.length - 1];
  return (
    <>
    <section className="kitchen-ask" aria-labelledby="ask-title">
      <div className="kitchen-ask-head">
        <span className="kitchen-ask-buddy kitchen-ask-rosa" aria-hidden="true">
          <ChefFace size={40} />
        </span>
        <h2 id="ask-title">Ask Little Chef Rosa for recipes</h2>
      </div>
      {!last && <ThreeTaps onAsk={ask} busy={busy} />}
      <form
        className="kitchen-ask-form"
        onSubmit={(e) => {
          e.preventDefault();
          ask(text);
        }}
      >
        <label className="sr-only" htmlFor="ask-input">
          What would you like to cook?
        </label>
        <input id="ask-input" value={text} maxLength={200} autoComplete="off" placeholder="Or type your own question…" onChange={(e) => setText(e.target.value)} />
        <MicButton onWords={setText} onAsk={ask} disabled={busy} />
        <Button big iconAfter="next" className="kitchen-blue-btn" disabled={!text.trim() || busy} onClick={() => ask(text)}>
          Ask
        </Button>
      </form>
      {remote && <p className="kitchen-small kitchen-privacy">Your question goes to an AI helper to answer it. Don’t type your name or where you live.</p>}
      {busy && (
        <p className="kitchen-small" role="status">
          Thinking…
        </p>
      )}
      {last && (
        <div className="kitchen-answer" ref={answerBox} tabIndex={-1} aria-live="polite">
          <p className="kitchen-asked">
            You asked: <b>{last.q}</b>
            <button
              type="button"
              className="kitchen-reset"
              onClick={() => {
                state.current = undefined;
                setTurns([]);
              }}
            >
              Start over
            </button>
          </p>
          <Answer a={last.a} onAsk={ask} />
        </div>
      )}
    </section>
    {/* Snap your fridge is its own card, apart from the questions; its recipe answer shows in Rosa's card above. */}
    {remote && !last && (
      <section className="kitchen-ask kitchen-snap" aria-labelledby="snap-title">
        <h2 id="snap-title">Need some inspiration?</h2>
        <SnapFridge onAsk={ask} busy={busy} />
      </section>
    )}
    </>
  );
}

/**
 * Three quick questions, broad to narrow: what kind of food, then a taste (or a part of the world), then any food
 * allergy. The answers go to the Recipe Helper as one question.
 */
function ThreeTaps({ onAsk, busy }: { onAsk: (q: string) => void; busy: boolean }) {
  const [kind, setKind] = useState<Kind | null>(null);
  const [second, setSecond] = useState<Choice | null>(null);
  const step = !kind ? 1 : !second ? 2 : 3;
  const heading = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (step > 1) heading.current?.focus();
  }, [step]);
  const two = kind ? secondChoices(kind) : null;
  const question = step === 1 ? 'What are you in the mood for?' : step === 2 ? two!.question : 'Any food allergies?';
  const picked = [KINDS.find((k) => k.id === kind)?.label, second?.label].filter(Boolean).join(' · ');
  const tap = (f: () => void) => {
    play('tap');
    f();
  };
  return (
    <div className="kitchen-taps" role="group" aria-labelledby="kt-q">
      <div className="kitchen-taps-head">
        <span className="kitchen-taps-count">Question {step} of 3</span>
        {picked && <span className="kitchen-taps-picked">{picked}</span>}
        {step > 1 && (
          <button type="button" className="kitchen-reset" onClick={() => (step === 3 ? setSecond(null) : setKind(null))}>
            Back
          </button>
        )}
      </div>
      <p id="kt-q" className="kitchen-taps-q" ref={heading} tabIndex={-1}>
        {question}
      </p>
      <div className="kitchen-examples">
        {step === 1 &&
          KINDS.map((k, i) => (
            <button key={k.id} type="button" className={`chip kc-chip kc-tone-${i % 5}`} onClick={() => tap(() => setKind(k.id))}>
              <Bite id={k.food} /> {k.label}
            </button>
          ))}
        {step === 2 &&
          two!.choices.map((c, i) => (
            <button key={c.id} type="button" className={`chip kc-chip kc-tone-${i % 5}`} onClick={() => tap(() => setSecond(c))}>
              {c.food && <Bite id={c.food} />} {c.label}
            </button>
          ))}
        {step === 3 &&
          LEAVE_OUT.map((o, i) => (
            <button key={o.id} type="button" disabled={busy} className={`chip kc-chip kc-tone-${i % 5}`} onClick={() => onAsk(narrowQuestion(kind!, second!, o.id))}>
              {o.label}
            </button>
          ))}
      </div>
    </div>
  );
}

/**
 * Snap your fridge: a grown-up takes a photo of the food in the fridge or cupboard, an AI spots the foods the
 * Kitchen's recipes use, the child unticks any it got wrong, and the Recipe Helper is asked "I have …". The photo is
 * shrunk here first, sent once, and never saved.
 */
function SnapFridge({ onAsk, busy }: { onAsk: (q: string) => void; busy: boolean }) {
  const [state, setState] = useState<'idle' | 'looking' | 'found'>('idle');
  const [foods, setFoods] = useState<string[]>([]);
  const [off, setOff] = useState<Set<string>>(new Set());
  const [note, setNote] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const pick = async (file: File | undefined) => {
    if (!file) return;
    setNote(null);
    setState('looking');
    const r = await findFoods(file);
    if (input.current) input.current.value = '';
    if (!r.ok) {
      setState('idle');
      return setNote(r.message);
    }
    if (!r.foods.length) {
      setState('idle');
      return setNote('I couldn’t spot any foods I know in that photo. Try a closer photo of the fridge shelves.');
    }
    play('pop');
    setFoods(r.foods);
    setOff(new Set());
    setState('found');
  };
  const chosen = foods.filter((f) => !off.has(f));
  return (
    <div className="kitchen-fridge">
      <div className="kitchen-fridge-head">
        <span className="kitchen-fridge-icon" aria-hidden="true">
          <Icon id="camera" size={26} />
        </span>
        <div>
          <p className="kitchen-fridge-title">Snap your fridge and AI makes a recipe</p>
          <p className="kitchen-small">Ask a grown-up to take a photo of the food in your fridge or cupboard. Food only, no people! An AI spots the foods, and the photo isn’t saved.</p>
        </div>
        <label className={`btn btn-blue kitchen-blue-btn kitchen-fridge-btn ${state === 'looking' || busy ? 'is-disabled' : ''}`}>
          <Icon id="camera" /> <span>{state === 'looking' ? 'Looking…' : state === 'found' ? 'New photo' : 'Upload a photo'}</span>
          <input ref={input} type="file" accept="image/*" className="sr-only" disabled={state === 'looking' || busy} onChange={(e) => pick(e.target.files?.[0])} />
        </label>
      </div>
      {note && (
        <p className="kitchen-small kitchen-notice" role="status">
          {note}
        </p>
      )}
      {state === 'found' && (
        <div className="kitchen-fridge-found" role="group" aria-label="Foods spotted in the photo">
          <p className="kitchen-small">I can see these. Tap any I got wrong:</p>
          <div className="kitchen-examples">
            {foods.map((f, i) => (
              <button
                key={f}
                type="button"
                aria-pressed={!off.has(f)}
                className={`chip kc-chip kc-tone-${i % 5} ${off.has(f) ? 'is-off' : ''}`}
                onClick={() => setOff((s) => (s.has(f) ? new Set([...s].filter((x) => x !== f)) : new Set([...s, f])))}
              >
                {off.has(f) ? <s>{f}</s> : f}
              </button>
            ))}
          </div>
          <Button tone="coral" iconAfter="next" disabled={!chosen.length || busy} onClick={() => onAsk(`I have ${listWords(chosen.slice(0, 6))}. What can I make?`)}>
            Find recipes with these
          </Button>
        </div>
      )}
    </div>
  );
}

function Answer({ a, onAsk }: { a: KitchenReply; onAsk: (q: string) => void }) {
  const progress = useProgress();
  const r = a.recipe;
  const meta = r ? kidRecipes().find((x) => x.id === r.id) : undefined;
  return (
    <div className={`kitchen-reply ${a.safety ? 'is-safety' : ''}`}>
      {a.notice && (
        <p className="kitchen-small kitchen-notice" role="status">
          {a.notice} Here’s an answer from Little Chef Rosa on this device instead.
        </p>
      )}
      <ChefSays text={a.text} auto={progress.settings.autoRead} live />
      {a.points.length > 0 && (
        <ul className="kitchen-points">
          {a.points.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      )}
      {a.changes && a.changes.length > 0 && (
        <ul className="kitchen-changes" aria-label="Changes to the recipe">
          {a.changes.map((c) => (
            <li key={c.from + c.to}>
              <span>{c.from}</span> <Icon id="next" size={14} /> <b>{c.to}</b>
            </li>
          ))}
        </ul>
      )}
      {a.swaps && (
        <div className="kitchen-swaps">
          <b>Instead of {a.swaps.ingredient}, try:</b>
          <ul>
            {a.swaps.options.slice(0, 4).map((o) => (
              <li key={o.to}>
                <b>{o.to}</b> {o.how}
              </li>
            ))}
          </ul>
        </div>
      )}
      {r && (
        <a className="kitchen-pick" href={href.kitchen(r.id, r.ruleIds)}>
          <span>
            <b>{r.title}</b>
            <small>
              {timeLabel(r.minutes)}
              {meta ? ` · ${helpLabel(meta.grownUpSteps)}` : ''}
              {meta && meta.allergens.length ? ` · has ${listWords(allergenWords(meta.allergens))}` : ''}
            </small>
          </span>
          <span className="kitchen-pick-go">
            Cook it <Icon id="next" size={18} />
          </span>
        </a>
      )}
      {a.alternatives.length > 0 && (
        <p className="kitchen-alts">
          Or:{' '}
          {a.alternatives.map((x, i) => (
            <span key={x.id}>
              {i > 0 && ' · '}
              <a href={href.kitchen(x.id)}>{x.title}</a>
            </span>
          ))}
        </p>
      )}
      {a.notes.length > 0 && <p className="kitchen-small">{a.notes[0]}</p>}
      {a.followUps.length > 0 && (
        <div className="kitchen-examples" role="group" aria-label="Ask next">
          {a.followUps.map((x) => (
            <button key={x} type="button" className="chip" onClick={() => onAsk(x)}>
              {x}
            </button>
          ))}
        </div>
      )}
      <HowItWorked ai={a.ai} />
    </div>
  );
}

/** Shows the trained model's own guess next to the final decision, so it's clear which part is AI and which is rules. */
function HowItWorked({ ai }: { ai: KitchenReply['ai'] }) {
  if (ai.source === 'llm')
    return (
      <details className="kitchen-how">
        <summary>How the helper worked it out</summary>
        <ul>
          <li>
            <b>Language model:</b> an AI language model (from OpenAI) read your question on this site’s server and wrote the answer.
          </li>
          <li>
            <b>Real recipes only:</b> it could only pick from the Kitchen’s own recipes, and the allergies and foods you said to leave out were checked again here.
          </li>
          <li>
            <b>Time:</b> {ai.ms} ms. Your question was sent to answer it. This site doesn’t save it.
          </li>
        </ul>
      </details>
    );
  return (
    <details className="kitchen-how">
      <summary>How the helper worked it out</summary>
      <ul>
        <li>
          <b>Trained model:</b> its classifier (Naive Bayes, trained on 277 example requests) read this as <i>{INTENT_NAME[ai.classifier.intent]}</i>, {Math.round(ai.classifier.confidence * 100)}% sure
          {ai.classifier.runnerUp ? ` (next guess: ${INTENT_NAME[ai.classifier.runnerUp.intent]}, ${Math.round(ai.classifier.runnerUp.confidence * 100)}%)` : ''}.
        </li>
        <li>
          <b>Then rules:</b> {ai.final === 'kid-safety' ? 'a safety check for young cooks answered this one itself.' : <>it went with <i>{INTENT_NAME[ai.final]}</i>, then checked allergies, ranked recipes and worked out any swaps.</>}
        </li>
        {ai.fixes.length > 0 && (
          <li>
            <b>Spelling fixed:</b> {ai.fixes.join(', ')}
          </li>
        )}
        {ai.understood.length > 0 && (
          <li>
            <b>Understood:</b> {ai.understood.join(', ')}
          </li>
        )}
        <li>
          <b>Time:</b> {ai.ms} ms, worked out on this device.
        </li>
      </ul>
    </details>
  );
}

export function RecipeCard({ r }: { r: KidRecipe }) {
  const thumb = useMemo(() => thumbnailOf(r.id), [r.id]);
  return (
    <a className="kitchen-card" href={href.kitchen(r.id)}>
      <span className="kitchen-thumb" aria-hidden="true">
        {thumb && (
          <svg viewBox={`0 0 ${STAGE.w} ${STAGE.h}`}>
            <SceneView scene={thumb} t={KEY_FRAME[thumb.action] ?? 0.5} />
          </svg>
        )}
      </span>
      <span className="kitchen-card-body">
        <b className="kitchen-card-title">{r.title}</b>
        <span className="kitchen-chips">
          <span className="chip">
            <Icon id="clock" size={14} /> {timeLabel(r.minutes)}
          </span>
          <span className={`chip ${r.grownUpSteps ? 'is-grown-up' : 'is-solo'}`}>{helpLabel(r.grownUpSteps)}</span>
          {r.cuisine && <span className="chip is-cuisine">{r.cuisine}</span>}
        </span>
        {r.allergens.length > 0 && <span className="kitchen-allergens">Has {listWords(allergenWords(r.allergens))}</span>}
      </span>
    </a>
  );
}

/** A picture of the recipe: the last animated moment of its last step (usually the dish coming together). */
function thumbnailOf(id: string): Scene | null {
  const g = kidGuide(id);
  if (!g) return null;
  for (const s of [...g.steps].reverse()) {
    const sc = [...s.scenes].reverse().find((x) => x.action !== 'still');
    if (sc) return sc;
  }
  return g.steps[0]?.scenes[0] ?? null;
}

const listWords = (w: string[]) => (w.length < 2 ? w.join('') : `${w.slice(0, -1).join(', ')} and ${w[w.length - 1]}`);

/* ------------------------------------------------------------------ Cooking */

function CookAlong({ guide }: { guide: CookingGuide }) {
  useEffect(() => markFound(guide.recipeId), [guide.recipeId]);
  // -1 is "get ready", then one index per step, then steps.length is "done".
  const [at, setAt] = useState(-1);
  // One promise at the start covers the whole recipe: a grown-up is cooking with the child.
  const [helping, setHelping] = useState(false);
  const [have, setHave] = useState<Set<string>>(new Set());
  const heading = useRef<HTMLHeadingElement>(null);
  const steps = guide.steps;
  const step = at >= 0 && at < steps.length ? steps[at]! : null;
  const needsHelp = at === -1 && guide.adultSteps > 0 && !helping;
  const recipe = RECIPE_BY_ID[guide.recipeId];
  // Chef Rosa hosts every recipe like a cooking show (src/kitchen/chefShow.ts).
  const show = useMemo(() => chefShow(guide), [guide]);
  // Each recipe has its own background tune (src/audio/music.ts), quieter while Rosa talks.
  const soundOn = useProgress().settings.sound;
  const [music, setMusic] = useState(musicOn);
  const mood = musicFor(guide.recipeId, guide.title);
  const { speaking } = useNarration();
  // The music is for the cooking itself: it plays only on the steps (not while getting ready or at the end), and
  // goes silent whenever Rosa talks (duckMusic), coming back softly when she stops.
  const musicLine = '';
  const cooking = at >= 0 && at < steps.length;
  useEffect(() => {
    if (soundOn && music && cooking) playMusic(mood);
    else stopMusic();
  }, [soundOn, music, mood, cooking]);
  useEffect(() => () => stopMusic(), []);
  useEffect(() => duckMusic(speaking), [speaking]);
  const musicButton = (
    <button
      type="button"
      className={`kitchen-music ${music && soundOn ? '' : 'is-off'}`}
      aria-pressed={music && soundOn}
      onClick={() => {
        const on = !(music && soundOn);
        if (on && !soundOn) setSound(true);
        setMusicOn(on);
        setMusic(on);
      }}
    >
      <Icon id="music" size={18} /> {music && soundOn ? `Turn off music: ${MUSIC_NAME[mood]}` : `Turn on music: ${MUSIC_NAME[mood]}`}
    </button>
  );

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo?.({ top: 0 });
  }, [at]);
  const move = (to: number) => {
    play(to > at ? 'pop' : 'tap');
    if (to === steps.length) play('complete');
    setAt(to);
  };

  if (at >= steps.length) return <Finished guide={guide} show={show} onAgain={() => setAt(-1)} music={musicButton} />;

  return (
    <main className="page kitchen-cook">
      <a className="kitchen-back" href={href.kitchen()}>
        <Icon id="back" size={18} /> Recipes
      </a>
      <header className="kitchen-cook-head">
        <div className="kitchen-cook-top">
          <p className="eyebrow">{step ? `Step ${at + 1} of ${steps.length}` : 'Get ready'}</p>
          {musicButton}
        </div>
        <h1 tabIndex={-1} ref={heading}>
          {guide.title}
        </h1>
        <div className="kitchen-progress" role="progressbar" aria-label="Cooking progress" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={Math.max(0, at)}>
          {steps.map((s, i) => (
            <span key={s.id} className={`${i < at ? 'is-done' : i === at ? 'is-on' : ''} ${grownUpStep(s) ? 'is-grown-up' : ''}`} />
          ))}
        </div>
      </header>

      {!step ? (
        <GetReady guide={guide} have={have} onHave={(k) => setHave((x) => toggle(x, k))} tips={kidTips(recipe?.tips ?? [])} allergens={kidRecipes().find((r) => r.id === guide.recipeId)?.allergens ?? []} helping={helping} onHelping={setHelping} show={show} musicLine={musicLine} />
      ) : (
        <StepView key={step.id} step={step} chef={show?.steps[step.id]} />
      )}

      <nav className="kitchen-nav" aria-label="Steps">
        {at > -1 && (
          <Button tone="plain" icon="back" onClick={() => move(at - 1)}>
            Back
          </Button>
        )}
        <Button big iconAfter="next" disabled={needsHelp} onClick={() => move(at + 1)}>
          {at === -1 ? 'Start cooking' : at === steps.length - 1 ? 'Finish' : 'Next step'}
        </Button>
      </nav>
      {needsHelp && (
        <p className="kitchen-nav-hint" role="status">
          Tick “A grown-up is helping me” to start cooking.
        </p>
      )}
    </main>
  );
}

const toggle = (s: Set<string>, k: string) => {
  const n = new Set(s);
  if (n.has(k)) n.delete(k);
  else n.add(k);
  return n;
};
function GetReady({ guide, have, onHave, tips, allergens, helping, onHelping, show, musicLine }: { guide: CookingGuide; have: Set<string>; onHave: (k: string) => void; tips: string[]; allergens: Allergen[]; helping: boolean; onHelping: (v: boolean) => void; show: ChefShow | null; musicLine: string }) {
  return (
    <section className="kitchen-ready">
      {show && (
        <ChefSays text={chefIntro(show, musicLine)} joke={[show.joke.q, show.joke.a]} />
      )}
      {guide.adultSteps > 0 && (
        <div className="kitchen-gate">
          <p className="kitchen-grown-up-banner">
            <Icon id="knife" size={20} /> {guide.adultSteps === 1 ? 'one grown-up step' : `${guide.adultSteps} grown-up steps`}
          </p>
          <p>
            <b>Cook this one together.</b> A grown-up does the {guide.adultSteps === 1 ? 'step' : 'steps'} with a knife, heat or sharp tools.
          </p>
          <label className="kitchen-gate-check">
            <input type="checkbox" checked={helping} onChange={(e) => onHelping(e.target.checked)} /> A grown-up is helping me
          </label>
        </div>
      )}
      {allergens.length > 0 && (
        <p className="kitchen-allergy">
          <Icon id="info" size={20} /> This has {listWords(allergenWords(allergens))}. Allergies? Ask a grown-up first.
        </p>
      )}
      <div className="kitchen-ready-cols">
        <div>
          <h2>You need</h2>
          <ul className="kitchen-list">
            {guide.ingredients.map((g) => ({ key: g.key, optional: g.optional, ...kidIngredient(g) })).map((i) => (
              <li key={i.key}>
                <label>
                  <input type="checkbox" checked={have.has(i.key)} onChange={() => onHave(i.key)} />
                  <span>
                    <b>{i.amount}</b> {i.name}
                    {i.note ? `, ${i.note}` : ''}
                    {i.optional && <em> (if you like)</em>}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>Tools</h2>
          <ul className="kitchen-tools">
            {guide.equipment.map((e) => (
              <li key={e.id}>{e.label}</li>
            ))}
          </ul>
          <p className="kitchen-ready-chips">
            <span className="chip kc-tone-2">Makes {guide.servings}</span>
            <span className="chip kc-tone-3">Wash hands first</span>
          </p>
          {tips.length > 0 && (
            <div className="kitchen-tip">
              <b>Tip</b> {tips[0]}
            </div>
          )}
        </div>
      </div>
      <Inside id={guide.recipeId} ruleIds={guide.ruleIds} />
    </section>
  );
}

/** What one serving holds: grams from USDA data, never calories. */
const INSIDE: { key: 'carbs' | 'fiber' | 'protein' | 'sugars' | 'fat' | 'sodium'; label: string; job: string; unit: string }[] = [
  { key: 'carbs', label: 'Carbs', job: 'energy', unit: 'g' },
  { key: 'fiber', label: 'Fibre', job: 'happy tummy', unit: 'g' },
  { key: 'protein', label: 'Protein', job: 'growing', unit: 'g' },
  { key: 'sugars', label: 'Sugars', job: 'quick energy', unit: 'g' },
  { key: 'fat', label: 'Fat', job: 'brain and body', unit: 'g' },
  { key: 'sodium', label: 'Salt (sodium)', job: 'a little goes far', unit: 'mg' },
];
function Inside({ id, ruleIds }: { id: string; ruleIds: string[] }) {
  const n = useMemo(() => kidNutrition(id, ruleIds), [id, ruleIds.join('+')]);
  if (!n) return null;
  return (
    <section className="kitchen-inside" aria-labelledby="ki-title">
      <h2 id="ki-title">In one serving</h2>
      <ul>
        {INSIDE.map((x, i) => (
          <li key={x.key} className={`kc-tone-${i % 5}`}>
            <b>
              {n[x.key]}
              <small>{x.unit}</small>
            </b>
            <span>{x.label}</span>
            <em>{x.job}</em>
          </li>
        ))}
      </ul>
      <p className="kitchen-small">Sugars include the sugar in fruit and milk. Numbers from USDA food data.</p>
    </section>
  );
}

function StepView({ step, chef }: { step: CookStep; chef?: string }) {
  const [term, setTerm] = useState<string | null>(null);
  const grownUp = step.safety.filter((n) => n.adult);
  const careful = step.safety.filter((n) => !n.adult);
  const meaning = step.terms.find((t) => t.term === term);
  return (
    <section className={`kitchen-step ${grownUp.length ? 'is-grown-up' : ''}`}>
      <ScenePlayer scenes={step.scenes} />
      <div className="kitchen-step-text">
        {chef ? <ChefSays text={chef} /> : <StepVoice step={step} />}
        <p className="kitchen-step-words">{step.text}</p>
        {step.ingredients.length > 0 && (
          <p className="kitchen-step-uses">
            <b>Uses:</b> {step.ingredients.map((g) => kidIngredient(g)).map((i) => `${i.amount} ${i.name}`.trim()).join(' · ')}
          </p>
        )}
        {step.terms.length > 0 && (
          <div className="kitchen-terms">
            <span className="kitchen-small">What does it mean?</span>
            {step.terms.map((t) => (
              <button key={t.term} type="button" className={`chip ${term === t.term ? 'is-on' : ''}`} aria-expanded={term === t.term} onClick={() => setTerm(term === t.term ? null : t.term)}>
                {t.term}
              </button>
            ))}
            {meaning && (
              <p className="kitchen-meaning" role="status">
                <b>{meaning.term}:</b> {meaning.text}
              </p>
            )}
          </div>
        )}
        {step.lookFor && (
          <p className="kitchen-look">
            <Icon id="eye" size={18} /> Look for: {step.lookFor}
          </p>
        )}
        {step.timer && <StepTimer seconds={step.timer.seconds} label={step.timer.label} />}
        {careful.map((n) => (
          <p key={n.kind} className="kitchen-careful">
            <Icon id="info" size={18} /> {KID_SAFETY[n.kind]}
          </p>
        ))}
        {grownUp.length > 0 && (
          <div className="kitchen-gate">
            <p>
              <b>Grown-up step.</b> {KID_SAFETY[grownUp[0]!.kind]}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * Each step is read aloud by itself when it opens (in Pip's kid voice), with a button to hear it again. One switch
 * turns the voice and the kitchen sounds off together, and back on.
 */
function StepVoice({ step }: { step: CookStep }) {
  const on = useProgress().settings.sound;
  return (
    <div className="kitchen-voice">
      <HearIt text={stepSpeech(step)} auto />
      <button type="button" className={`kitchen-mute ${on ? '' : 'is-off'}`} aria-pressed={!on} onClick={() => setSound(!on)}>
        <Icon id={on ? 'speak' : 'mute'} size={20} /> {on ? 'Voice and sounds on' : 'Muted'}
      </button>
    </div>
  );
}

/** A countdown for steps that wait (chill, microwave, rest). It can't tell when food is ready: the words say what to look for. */
function StepTimer({ seconds, label }: { seconds: number; label: string }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (left === null || left <= 0) return;
    const t = window.setTimeout(() => setLeft((x) => (x === null ? x : x - 1)), 1000);
    if (left === 1) play('ding');
    return () => clearTimeout(t);
  }, [left]);
  const long = seconds > 60 * 60;
  const show = (s: number) => (s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
  return (
    <div className="kitchen-timer">
      <Icon id="clock" size={20} />
      <span>
        <b>{label}</b> {left === null ? show(seconds) : left > 0 ? show(left) : 'Time’s up! Check if it’s ready.'}
      </span>
      {!long && (
        <button type="button" className="chip" onClick={() => setLeft(left === null || left <= 0 ? seconds : null)}>
          {left === null || left <= 0 ? 'Start timer' : 'Stop'}
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ The scene player */

/** Plays a step's scenes in order, looping; stills instead with reduced motion. Pauses while off screen or hidden. */
function ScenePlayer({ scenes }: { scenes: Scene[] }) {
  const [reduced] = useState(prefersReducedMotion);
  const [index, setIndex] = useState(0);
  const scene = scenes[Math.min(index, scenes.length - 1)]!;
  const animated = scene.action !== 'still';
  const [playing, setPlaying] = useState(!reduced);
  const [t, setT] = useState(reduced ? (KEY_FRAME[scene.action] ?? 0.5) : 0);
  const clock = useRef(0);
  const visible = useRef(true);
  const box = useRef<HTMLDivElement>(null);
  const beats = useMemo(() => beatsFor(scene), [scene]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || !box.current) return;
    const o = new IntersectionObserver(([e]) => (visible.current = !!e?.isIntersecting));
    o.observe(box.current);
    return () => o.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !animated) return;
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (document.hidden || !visible.current) {
        last = 0;
        return;
      }
      if (!last) last = now;
      const dt = now - last;
      last = now;
      const from = clock.current;
      clock.current += Math.min(dt, 100) / scene.durationMs;
      // Kitchen sounds from Restaurant Rush, in time with the picture; quieter while a step is being read.
      for (const b of beatsBetween(beats, from, Math.min(1, clock.current))) play(b.cue, narrator.get().speaking ? 0.35 : 0.8);
      if (clock.current >= 1) {
        clock.current = 0;
        if (scenes.length > 1) setIndex((i) => nextScene(scenes, i));
      }
      setT(clock.current);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, animated, scene, scenes, beats]);

  const show = (i: number) => {
    setIndex(i);
    clock.current = 0;
    setT(playing ? 0 : (KEY_FRAME[scenes[i]!.action] ?? 0.5));
  };

  return (
    <div className="kitchen-player" ref={box}>
      <svg viewBox={`0 0 ${STAGE.w} ${STAGE.h}`} className="kitchen-scene" role="img" aria-label={describeScene(scene)}>
        <SceneView scene={scene} t={animated ? t : 0} />
      </svg>
      <div className="kitchen-player-bar">
        {animated ? (
          <button
            type="button"
            className="chip"
            onClick={() => {
              if (!playing && clock.current === 0) setT(0);
              setPlaying((p) => !p);
            }}
            aria-label={playing ? 'Pause the picture' : 'Play the picture'}
          >
            <Icon id={playing ? 'pause' : 'play'} size={16} /> {playing ? 'Pause' : 'Play'}
          </button>
        ) : (
          <span className="kitchen-small">{scene.stillReason ?? 'A picture of this step.'}</span>
        )}
        {scenes.length > 1 && (
          <ol className="kitchen-parts" aria-label="Parts of this step">
            {scenes.map((s, i) => (
              <li key={i}>
                <button type="button" className={`chip ${i === index ? 'is-on' : ''}`} aria-current={i === index ? 'step' : undefined} onClick={() => show(i)}>
                  {ACTION_NAME[s.action]}
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

/** Still pictures don't end, so the loop skips past them when there is something to animate. */
function nextScene(scenes: Scene[], i: number): number {
  for (let k = 1; k <= scenes.length; k++) {
    const j = (i + k) % scenes.length;
    if (scenes[j]!.action !== 'still') return j;
  }
  return i;
}

const ACTION_NAME: Record<Scene['action'], string> = {
  slice: 'Slice', dice: 'Dice', chop: 'Chop', grate: 'Grate', crack: 'Crack', pour: 'Pour', add: 'Add', stir: 'Stir', whisk: 'Whisk', mash: 'Mash', spread: 'Spread', sprinkle: 'Sprinkle', flip: 'Flip', transfer: 'Spoon out', cook: 'Cook',
  simmer: 'Simmer', bake: 'Bake', preheat: 'Preheat', microwave: 'Microwave', toast: 'Toast', blend: 'Blend', chill: 'Chill', drain: 'Rinse', wrap: 'Fold', dip: 'Dip', rest: 'Wait', still: 'Picture',
};

/* ------------------------------------------------------------------ Finished */

function Finished({ guide, show, onAgain, music }: { guide: CookingGuide; show: ChefShow | null; onAgain: () => void; music: React.ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  return (
    <main className="page kitchen-done">
      <div className="kitchen-done-card">
        <Burst show />
        <div className="kitchen-done-music">{music}</div>
        {show ? <ChefSays text={show.finale} /> : <Buddy who="sunny" mood="cheer" pose="up" size={150} />}
        <p className="eyebrow">You did it!</p>
        <h1 tabIndex={-1} ref={heading}>
          You made {guide.title.charAt(0).toLowerCase() + guide.title.slice(1)}!
        </h1>
        <p className="page-lead">Enjoy! Then wipe the counter and wash your hands.</p>
        <div className="kitchen-done-actions">
          <Button big iconAfter="next" onClick={() => go(href.kitchen())}>
            Cook something else
          </Button>
          <Button tone="plain" onClick={onAgain}>
            See the steps again
          </Button>
        </div>
      </div>
    </main>
  );
}
