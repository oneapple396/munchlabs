import { useEffect, useRef, useState } from 'react';
import { href } from '../app/router';
import { FoodArt } from '../art/foodArt';
import { Icon } from '../art/icons';
import { Pip } from '../art/Pip';
import { play } from '../audio/sound';
import { kidSafetyText } from '../kitchen/askKitchen';
import { remoteKitchenEnabled } from '../kitchen/remoteKitchen';
import { narrator } from '../narration/narration';
import { useProgress } from '../progress/store';
import { fallbackQuest } from '../quest/fallback';
import { CHARACTERS, ERAS, FOOD_PICKS, MAX_CHARACTERS, QUEST_FOODS, STORY_MAX, THEMES, type QuestOption } from '../quest/options';
import { deleteStory, saveStory, savedStories, type SavedStory } from '../quest/saved';
import type { Quest as QuestStory, QuestChoices } from '../quest/types';
import { Button } from '../ui/ui';
import { HearIt, MicButton } from '../ui/voice';
import { useFirstName, withName } from '../profile/name';

/**
 * Pip's Food Quest, a story maker in five steps: the child taps a place, a time in history, one or two characters and
 * two foods, then tells their own story with them, by typing or talking. Pip's AI (api/quest.js) then tells its own
 * version just for fun, with a true fact about each food. Nothing is saved. Worries about weight or bodies are answered
 * on the device and the story is not sent; if the AI can't be reached, Pip tells a story made from templates.
 */
export const QUEST_API = '/api/quest';

export async function fetchQuest(choices: QuestChoices, fetcher: typeof fetch = fetch): Promise<QuestStory | null> {
  try {
    const res = await fetcher(QUEST_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(choices), signal: AbortSignal.timeout(60_000) });
    if (!res.ok) return null;
    const q = (await res.json()) as QuestStory;
    return q && Array.isArray(q.parts) && q.parts.length && Array.isArray(q.facts) ? q : null;
  } catch {
    return null;
  }
}

type Step = 'theme' | 'era' | 'characters' | 'foods' | 'story' | 'loading' | 'result' | 'saved';
const STEPS: Step[] = ['theme', 'era', 'characters', 'foods', 'story'];
const WAITING = ['Pip is reading your story…', 'Pip is dreaming up its own version…', 'Adding a little food science…', 'Almost ready, storyteller!'];

const byId = (xs: QuestOption[], id: string | null) => xs.find((x) => x.id === id);
const join = (a: string, b: string) => (a && b ? `${a.trimEnd()} ${b.trim()}` : a || b.trim()).slice(0, STORY_MAX);

export function Quest() {
  // Its answers are read in the site's voice, made by the site's server: get it ready now.
  useEffect(() => narrator.warmUp(), []);
  const progress = useProgress();
  const name = useFirstName();
  const [step, setStep] = useState<Step>('theme');
  const [theme, setTheme] = useState<string | null>(null);
  const [era, setEra] = useState<string | null>(null);
  const [characters, setCharacters] = useState<string[]>([]);
  const [foods, setFoods] = useState<string[]>([]);
  const [story, setStory] = useState('');
  const [result, setResult] = useState<QuestStory | null>(null);
  const [told, setTold] = useState('');
  const [safety, setSafety] = useState<string | null>(null);
  const [ai, setAi] = useState(true);
  const [wait, setWait] = useState(0);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [shelf, setShelf] = useState<SavedStory[]>(() => savedStories());
  const [viewing, setViewing] = useState<SavedStory | null>(null);
  // Spoken words are added after what was already written when the child started talking.
  const storyNow = useRef('');
  const spokenFrom = useRef<string | null>(null);
  storyNow.current = story;

  useEffect(() => () => narrator.stop(), []);
  useEffect(() => {
    if (step !== 'loading') return;
    const t = setInterval(() => setWait((w) => (w + 1) % WAITING.length), 2600);
    return () => clearInterval(t);
  }, [step]);
  useEffect(() => {
    // Some browsers return a promise from scrollTo; an effect must return nothing.
    window.scrollTo?.({ top: 0 });
  }, [step]);

  const go = (s: Step) => {
    play('tap');
    narrator.stop();
    setStep(s);
  };

  const tell = async () => {
    if (!theme || !era || !characters.length || foods.length !== FOOD_PICKS) return;
    const mine = story.trim();
    const worry = mine ? kidSafetyText(mine) : null;
    // A worry is answered here and never sent: Pip writes its version from the picks alone.
    const choices: QuestChoices = { theme, era, characters, foods, story: worry ? '' : mine };
    go('loading');
    setWait(0);
    setTold(mine);
    setSafety(worry);
    setSavedId(null);
    const q = remoteKitchenEnabled() ? await fetchQuest(choices) : null;
    setAi(!!q);
    setResult(q ?? fallbackQuest(choices));
    setStep('result');
  };

  const head = (
    <header className="quest-head">
      <Pip expression={step === 'result' ? 'celebrate' : step === 'loading' ? 'think' : 'wave'} motion={step === 'loading' ? 'think' : 'idle'} size={84} />
      <div>
        <span className="game-tile-tag">Make a story with Pip’s AI</span>
        <h1>Pip’s Food Quest</h1>
      </div>
    </header>
  );

  const picks = <Picks c={{ theme, era, characters, foods }} />;

  if (step === 'theme' || step === 'era' || step === 'characters') {
    const n = STEPS.indexOf(step);
    const list = step === 'theme' ? THEMES : step === 'era' ? ERAS : CHARACTERS;
    const ask = step === 'theme' ? 'Where does your story happen?' : step === 'era' ? 'When does it happen?' : `Who is in your story? Pick 1 or ${MAX_CHARACTERS}.`;
    return (
      <main className="quest">
        {head}
        <p className="quest-step">Step {n + 1} of 5</p>
        <h2 className="quest-ask">{ask}</h2>
        {n > 0 && picks}
        {n === 0 && (
          <Shelf
            stories={shelf}
            onOpen={(s) => {
              setViewing(s);
              go('saved');
            }}
          />
        )}
        <div className="quest-cards is-small" role="group" aria-label={ask}>
          {list.map((o) => {
            const on = step === 'theme' ? theme === o.id : step === 'era' ? era === o.id : characters.includes(o.id);
            const full = step === 'characters' && !on && characters.length >= MAX_CHARACTERS;
            return (
              <button
                key={o.id}
                type="button"
                className={`quest-card ${on ? 'is-on' : ''}`}
                style={{ ['--c' as string]: o.color }}
                aria-pressed={on}
                disabled={full}
                onClick={() => {
                  if (step === 'theme') {
                    setTheme(o.id);
                    go('era');
                  } else if (step === 'era') {
                    setEra(o.id);
                    go('characters');
                  } else {
                    play('tap');
                    setCharacters(on ? characters.filter((x) => x !== o.id) : [...characters, o.id]);
                  }
                }}
              >
                <i className="quest-card-icon" aria-hidden="true">
                  {o.icon}
                </i>
                <b>{o.name}</b>
                {o.hint && <span>{o.hint}</span>}
              </button>
            );
          })}
        </div>
        {n > 0 && (
          <div className="quest-nav is-sticky">
            <Button tone="plain" icon="back" onClick={() => go(STEPS[n - 1]!)}>
              Back
            </Button>
            {step === 'characters' && (
              <Button tone="mint" big iconAfter="next" disabled={!characters.length} onClick={() => go('foods')}>
                {characters.length ? `Next (${characters.length} picked)` : 'Pick a character'}
              </Button>
            )}
          </div>
        )}
      </main>
    );
  }

  if (step === 'foods')
    return (
      <main className="quest">
        {head}
        <p className="quest-step">Step 4 of 5</p>
        <h2 className="quest-ask">Pick {FOOD_PICKS} foods for your story</h2>
        {picks}
        <div className="quest-foods" role="group" aria-label="Foods for your story">
          {QUEST_FOODS.map((f) => {
            const on = foods.includes(f.id);
            const full = !on && foods.length >= FOOD_PICKS;
            return (
              <button
                key={f.id}
                type="button"
                className={`quest-food ${on ? 'is-on' : ''}`}
                aria-pressed={on}
                disabled={full}
                onClick={() => {
                  play('tap');
                  setFoods(on ? foods.filter((x) => x !== f.id) : [...foods, f.id]);
                }}
              >
                <FoodArt id={f.id} size={56} shadow={false} />
                <span>{f.name}</span>
                {on && (
                  <i className="quest-food-check" aria-hidden="true">
                    <Icon id="check" size={16} />
                  </i>
                )}
              </button>
            );
          })}
        </div>
        <div className="quest-nav is-sticky">
          <Button tone="plain" icon="back" onClick={() => go('characters')}>
            Back
          </Button>
          <Button tone="mint" big iconAfter="next" disabled={foods.length !== FOOD_PICKS} onClick={() => go('story')}>
            {foods.length === FOOD_PICKS ? 'Next: tell your story' : `Pick ${FOOD_PICKS - foods.length} more`}
          </Button>
        </div>
      </main>
    );

  if (step === 'story')
    return (
      <main className="quest">
        {head}
        <p className="quest-step">Step 5 of 5</p>
        <h2 className="quest-ask">Now tell your story{withName(name)}!</h2>
        <p className="quest-sub">Use everything you picked. Type it, or tap the microphone and tell it out loud.</p>
        {picks}
        <section className="quest-write">
          <label htmlFor="quest-story">Your story</label>
          <textarea
            id="quest-story"
            value={story}
            maxLength={STORY_MAX}
            rows={7}
            placeholder="Once upon a time…"
            onChange={(e) => setStory(e.target.value)}
          />
          <div className="quest-write-row">
            <MicButton
              onWords={(words) => {
                if (spokenFrom.current === null) spokenFrom.current = storyNow.current;
                setStory(join(spokenFrom.current, words));
              }}
              onAsk={(words) => {
                setStory(join(spokenFrom.current ?? storyNow.current, words));
                spokenFrom.current = null;
              }}
            />
            <span className="quest-count">
              {story.length} / {STORY_MAX}
            </span>
          </div>
          <p className="quest-privacy">
            <Icon id="lock" size={16} /> Don’t put your name or where you live in your story.
          </p>
        </section>
        <div className="quest-nav is-sticky">
          <Button tone="plain" icon="back" onClick={() => go('foods')}>
            Back
          </Button>
          <Button tone="mint" big iconAfter="next" onClick={tell}>
            {story.trim() ? 'Done! Show Pip’s version' : 'Skip and show Pip’s version'}
          </Button>
        </div>
      </main>
    );

  if (step === 'loading' || (step !== 'saved' && !result) || (step === 'saved' && !viewing))
    return (
      <main className="quest">
        {head}
        <div className="quest-loading" role="status">
          <span className="quest-loading-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <p>{WAITING[wait]}</p>
          <div className="quest-loading-foods" aria-hidden="true">
            {foods.map((id) => (
              <FoodArt key={id} id={id} size={64} />
            ))}
          </div>
        </div>
      </main>
    );

  if (step === 'saved' && viewing)
    return (
      <main className="quest is-end">
        {head}
        <p className="quest-step">From My stories · saved {when(viewing.savedAt)}</p>
        <Picks c={viewing.choices} />
        <Stories told={viewing.choices.story} pip={viewing.pip} foods={viewing.choices.foods} name={name} />
        <div className="quest-nav">
          <Button tone="violet" big icon="back" onClick={() => go('theme')}>
            Back to my stories
          </Button>
          <Button
            tone="plain"
            big
            icon="trash"
            onClick={() => {
              deleteStory(viewing.id);
              setShelf(savedStories());
              setViewing(null);
              go('theme');
            }}
          >
            Delete this story
          </Button>
        </div>
      </main>
    );

  return (
    <main className="quest is-end">
      {head}
      {picks}
      {safety && (
        <p className="quest-safety" role="note">
          {safety}
        </p>
      )}
      <Stories told={told} pip={result!} foods={foods} auto={progress.settings.autoRead} name={name} />
      <div className="quest-save">
        {savedId ? (
          <p className="quest-saved" role="status">
            <Icon id="check" size={20} /> Saved! Find it in My stories on the first step.
          </p>
        ) : (
          <Button
            tone="mint"
            big
            icon="book"
            onClick={() => {
              play('right');
              const s = saveStory({ theme: theme!, era: era!, characters, foods, story: told }, result!);
              setSavedId(s.id);
              setShelf(savedStories());
            }}
          >
            Save my story
          </Button>
        )}
        <span>Saved stories stay on this device only.</span>
      </div>
      <div className="quest-nav">
        <Button tone="violet" big icon="replay" onClick={tell}>
          Another Pip version
        </Button>
        <Button tone="plain" big icon="back" onClick={() => go('story')}>
          Change my story
        </Button>
        <Button
          tone="plain"
          big
          onClick={() => {
            narrator.stop();
            setResult(null);
            setStory('');
            setTold('');
            setSafety(null);
            setCharacters([]);
            setFoods([]);
            setTheme(null);
            setEra(null);
            go('theme');
          }}
        >
          Start a new story
        </Button>
      </div>
      <QuestNote ai={ai} />
    </main>
  );
}

const when = (t: number) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

function Picks({ c }: { c: { theme: string | null; era: string | null; characters: string[]; foods: string[] } }) {
  return (
    <ul className="quest-picks" aria-label="Your story picks">
      {[byId(THEMES, c.theme), byId(ERAS, c.era), ...c.characters.map((id) => byId(CHARACTERS, id))].map(
        (o) =>
          o && (
            <li key={o.id} style={{ ['--c' as string]: o.color }}>
              <span aria-hidden="true">{o.icon}</span> {o.name}
            </li>
          ),
      )}
      {c.foods.map((id) => (
        <li key={id} className="is-food">
          <FoodArt id={id} size={28} shadow={false} /> {QUEST_FOODS.find((f) => f.id === id)?.name}
        </li>
      ))}
    </ul>
  );
}

/** The child's story (if they told one), Pip's version, the food facts and Pip's cheer. */
function Stories({ told, pip, foods, auto, name = '' }: { told: string; pip: QuestStory; foods: string[]; auto?: boolean; name?: string }) {
  const pipRead = `${pip.title}. ${pip.parts.join(' ')}`;
  return (
    <>
      <div className={`quest-stories ${told ? '' : 'is-one'}`}>
        {told && (
          <section className="quest-story is-mine" aria-label="Your story">
            <h2>{name ? `${name}’s story` : 'Your story'}</h2>
            <p className="quest-story-text">{told}</p>
            <HearIt text={told} />
          </section>
        )}
        <section className="quest-story is-pip" aria-label="Pip’s version">
          <span className="quest-story-tag">Pip’s version, just for fun</span>
          <h2>{pip.title}</h2>
          {pip.parts.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <HearIt text={pipRead} auto={auto} />
        </section>
      </div>
      <section className="quest-facts" aria-label="Food facts from the story">
        <h3>Food science in the story</h3>
        <ul>
          {pip.facts.map((f, i) => (
            <li key={f.food}>
              {foods[i] && <FoodArt id={foods[i]!} size={48} shadow={false} />}
              <span>
                <b>{f.food}</b> {f.fact}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <p className="quest-cheer">
        <Icon id="star" size={22} /> {name && <b>{name}!</b>} {pip.cheer}
      </p>
    </>
  );
}

/** My stories: the stories saved on this device, newest first. */
function Shelf({ stories, onOpen }: { stories: SavedStory[]; onOpen: (s: SavedStory) => void }) {
  if (!stories.length) return null;
  return (
    <section className="quest-shelf" aria-labelledby="quest-shelf-title">
      <h2 id="quest-shelf-title">
        <Icon id="book" size={22} /> My stories ({stories.length})
      </h2>
      <ul>
        {stories.map((s) => {
          const place = byId(THEMES, s.choices.theme);
          return (
            <li key={s.id}>
              <button type="button" className="quest-shelf-item" style={{ ['--c' as string]: place?.color }} onClick={() => onOpen(s)}>
                <i aria-hidden="true">{place?.icon}</i>
                <b>{s.pip.title}</b>
                <span>
                  {byId(ERAS, s.choices.era)?.name} · {when(s.savedAt)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function QuestNote({ ai }: { ai: boolean }) {
  return (
    <p className="quest-note">
      {ai ? 'An AI wrote Pip’s version from your picks and your story. AI can make mistakes, so check big questions with a grown-up. The AI service doesn’t keep it.' : 'The AI isn’t available right now, so Pip told a story it made from your picks.'}{' '}
      <a href={href.arcade}>Back to the Arcade</a>
    </p>
  );
}
