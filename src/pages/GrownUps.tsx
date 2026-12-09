import { useEffect, useRef, useState } from 'react';
import { href } from '../app/router';
import { BRAND } from '../brand/brand';
import { SOURCES } from '../foods/sources';
import { makeCode, readCode } from '../progress/codes';
import { store, useProgress } from '../progress/store';
import { Button } from '../ui/ui';
import { SHOWN_GAMES } from '../games/games';
import { cleanName, forgetName, NAME_MAX, setFirstName, useFirstName } from '../profile/name';

const WHY = {
  empty: 'Type or paste a code first.',
  typo: 'That code does not look complete. Please check it and try again. Nothing was changed.',
  newer: `That code comes from a newer version of ${BRAND.name}. Nothing was changed.`,
} as const;

export function GrownUps() {
  const progress = useProgress();
  const code = makeCode(progress);
  const [copied, setCopied] = useState('');
  const [entry, setEntry] = useState('');
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirm, setConfirm] = useState(false);
  const keep = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (confirm) keep.current?.querySelector('button')?.focus();
  }, [confirm]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied('Copied.');
    } catch {
      setCopied('Copying is not available here. Please select the code and copy it.');
    }
  };
  const restore = () => {
    const r = readCode(entry);
    if (!r.ok) {
      setResult({ ok: false, text: WHY[r.reason] });
      return;
    }
    store.restore(r.progress);
    setEntry('');
    const games = SHOWN_GAMES.length ? r.progress.unlockedGames.length : 0;
    setResult({ ok: true, text: `Progress restored${games ? `, with ${games} ${games === 1 ? 'game' : 'games'} in the Arcade` : ''}. Anything already on this device was kept.` });
  };

  return (
    <main className="grown">
      <h1>For grown-ups</h1>
      <section>
        <h2>What this is</h2>
        <p>
          {BRAND.name} is a free learning adventure about food for children of about 3 to 12. Short interactive lessons come first, and the story leads into games that use the same ideas. It teaches what different foods provide and why variety is useful. It never counts calories, scores eating, or calls foods good or bad.
        </p>
        <p>
          It is for general education. It is not medical or dietary advice, and it does not know about your child’s allergies or needs. If a lesson makes your child curious about a food, please help them explore it safely. Some foods shown here, such as nuts, popcorn and raw carrots, are choking hazards for children younger than 4. Food groups here follow common US teaching; families and cultures eat in many ways.
        </p>
      </section>
      <section>
        <h2>Privacy</h2>
        <p>There are no accounts, ads or trackers. The only personal detail asked for is a first name, which your child may skip; it stays in this browser and is never sent to this site’s server or any AI service. Progress stays in this browser too. Reading aloud plays recordings that come with the site, made ahead of time, so no text is sent away to be spoken.</p>
        <p>The Recipe Helper in the Kitchen and the Pip chatbot in lessons send the question a child types or says, and nothing else, to an AI service (OpenAI) through this site’s server to write a short answer. This site does not save it, and no name or other identifier goes with it. Questions about weight, dieting, health or other worries are answered on the device and never sent. If the AI service can’t be reached, the Recipe Helper answers on the device instead.</p>
        <p>Snap your fridge (in the Kitchen) is for a grown-up to use: the photo is made smaller on the device, sent once to the same AI service to spot the foods in it, and not saved. Please photograph food only, with no people in the picture.</p>
        <p>Talking instead of typing uses the browser’s own speech recognition. Where the browser can do this on the device, the sound stays there; some browsers send the sound to their own speech service (such as Google’s or Apple’s) to turn it into words. This site never records or receives the sound. Pip’s and the Recipe Helper’s answers are read aloud in a child’s voice: in Microsoft Edge that is Microsoft’s “Ana” voice, which sends the answer’s words (never your child’s words or voice) to Microsoft’s speech service to be read; elsewhere the device’s own voice is used, raised in pitch. In the Kitchen, Chef Rosa (a made-up kid cooking-show host) talks children through every recipe in a young voice: her lines are written ahead of time and never include your child’s name. To sound natural she may use the browser’s online voices (Microsoft’s “Ana” in Edge, Google’s voice in Chrome), which receive only those lines.</p>
        <p>Pip’s Food Quest (in the Arcade) sends the choices your child taps (a place, a time in history, characters and two foods) and the short story they type or say to an AI, which writes its own story from them. The page asks children not to include names or where they live, and the AI service does not keep it. A story your child chooses to save stays only in this browser (My stories), where it can be deleted. Worries about weight or bodies are answered on the device, and the story is not sent.</p>
        <p>Pip’s Food Check-up (in the Arcade) sends only your child’s answers to its ten questions about what they usually eat and drink: foods they tap, the plate they build and the cups of water they drink. Fixed rules find what is going well and two small level-ups, and an AI writes them up and suggests two Kitchen recipes. It is a game, not a medical or nutrition assessment, and it never tells a child that anything is wrong. Nothing is stored.</p>
      </section>
      <NameSection />
      <section>
        <h2>Back up or move progress</h2>
        <p>Progress is saved only in this browser. Clearing browsing data removes it, and some browsers clear it on their own after a while without visits. A code lets you bring it back here or on another device. It holds lesson and game progress only.</p>
        {!store.saving && (
          <p className="notice" role="alert">
            {store.loadStatus === 'newer' ? `Progress on this device was saved by a newer version of ${BRAND.name}. It is being kept safe, so changes made now will not be saved.` : 'This browser is not letting us save progress. Copy the code below before you close the page.'}
          </p>
        )}
        {store.loadStatus === 'broken' && <p className="notice">The progress saved on this device could not be read, so a new start was made. If you have a code, you can restore it here.</p>}
        <label className="field">
          Your code
          <input className="code" readOnly value={code} onFocus={(e) => e.target.select()} />
        </label>
        <div className="row">
          <Button tone="blue" onClick={copy}>
            Copy code
          </Button>
          <span role="status">{copied}</span>
        </div>
        <label className="field">
          Restore from a code
          <input className="code" value={entry} onChange={(e) => setEntry(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={300} placeholder={`${BRAND.restorePrefix}-`} />
        </label>
        <div className="row">
          <Button tone="mint" onClick={restore}>
            Restore
          </Button>
          <span role="status" className={result ? (result.ok ? 'is-good' : 'is-problem') : ''}>
            {result?.text}
          </span>
        </div>
      </section>
      <section>
        <h2>Start over</h2>
        {confirm ? (
          <div className="confirm" role="alertdialog" aria-label="Erase all progress?" ref={keep}>
            <p>
              This erases lessons, games and discoveries saved in this browser. It cannot be undone unless you keep this code: <b className="code-inline">{code}</b>
            </p>
            <div className="row">
              <Button tone="plain" onClick={() => setConfirm(false)}>
                Keep progress
              </Button>
              <Button
                tone="coral"
                onClick={() => {
                  store.reset();
                  setConfirm(false);
                  setResult({ ok: true, text: 'Progress was erased.' });
                }}
              >
                Erase progress
              </Button>
            </div>
          </div>
        ) : (
          <Button tone="plain" onClick={() => setConfirm(true)}>
            Reset progress
          </Button>
        )}
      </section>
      <section>
        <h2>Sources</h2>
        <p>Lesson facts and food data come from these pages. The job icons light up when one listed serving has at least 10 percent of the FDA Daily Value for a nutrient tied to that job. Daily Values are set for the general population, so they are used here only to compare foods, not as goals for a child.</p>
        <ul className="sources">
          {Object.values(SOURCES).map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer noopener">
                {s.name}
              </a>
              <br />
              {s.supports} <span className="muted">Read {s.accessed}.</span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Credits</h2>
        <p>
          Read-aloud voice: Kokoro-82M (Apache-2.0 license), voice af_heart, recorded ahead of time so nothing is sent anywhere. Fonts: Outfit and Plus Jakarta Sans (SIL Open Font License). Sound effects are made in the browser.
        </p>
      </section>
      <p>
        <a href={href.adventure}>Back to the Adventure</a>
      </p>
    </main>
  );
}

/** Change or forget the first name Pip uses (kept in this browser only, not in the progress code). */
function NameSection() {
  const name = useFirstName();
  const [raw, setRaw] = useState(name);
  const clean = cleanName(raw);
  return (
    <section>
      <h2>Your child’s name</h2>
      <p>{name ? `Pip calls your child “${name}”. The name stays in this browser only and isn’t part of the progress code.` : 'No name is saved. Pip says “explorer” instead.'}</p>
      <label className="field">
        First name
        <input className="code is-name" value={raw} maxLength={NAME_MAX + 5} autoComplete="off" placeholder="First name" onChange={(e) => setRaw(e.target.value)} />
      </label>
      <div className="row">
        <Button tone="mint" disabled={!clean || clean === name} onClick={() => setFirstName(clean)}>
          Save name
        </Button>
        {name && (
          <Button
            tone="plain"
            onClick={() => {
              forgetName();
              setRaw('');
            }}
          >
            Forget the name
          </Button>
        )}
      </div>
    </section>
  );
}
