import { useEffect, useRef, useState } from 'react';
import { go, href } from '../../app/router';
import { play } from '../../audio/sound';
import { FoodArt } from '../../art/foodArt';
import { Icon } from '../../art/icons';
import { store, useProgress } from '../../progress/store';
import { Button, Dialog, IconButton, prefersReducedMotion } from '../../ui/ui';
import { fitCanvas, preloadFoods } from '../canvasArt';
import { drawBlaster as draw } from './drawBlaster';
import { BlasterSpace } from './BlasterSpace';
import { Launch } from '../Launch';
import { useFirstTime, HowSteps, HowToDialog, Keys, StepIcon, type HowStep } from '../HowTo';
import { factFor, getMission, MISSIONS, type Mission } from './missions';
import { H, MODE_INFO, starsFor, startBlaster, step, timeLeft, W, type BlasterMode, type BlasterState, type Input } from './model';

const GAME = 'snack-blaster';
const MODES: BlasterMode[] = ['easy', 'normal', 'hard'];

/** How to play Snack Blaster (launch screen, the "?" help, the pause menu). */
const blasterHow = (mode: BlasterMode): HowStep[] => [
  { art: <StepIcon id="eye" color="#9b7bf5" />, title: 'Read the target', text: 'The mission at the top says which snacks to blast, like “lots of fiber”. It changes every few waves.' },
  { art: <Keys rows={[['A', 'D'], ['Space']]} />, title: 'Move and shoot', text: 'Arrow keys or A and D to move, Space to shoot. On a phone, drag to move and hold your finger down to shoot.' },
  {
    art: <StepIcon id="star" color="#ffb020" />,
    title: 'Blast only the matches',
    text: MODE_INFO[mode].hearts === null ? 'Matching snacks give points and build your combo. Missing is fine; a wrong snack just resets the combo.' : `Matching snacks give points and build your combo. A wrong snack costs a heart (you have ${MODE_INFO[mode].hearts}).`,
  },
];

/* ------------------------------------------------------------------ playing */

interface Hud {
  score: number;
  combo: number;
  hearts: number | null;
  left: number | null;
  power: string | null;
  mission: Mission;
}

function Round({ pool, mode, label, onExit, replay }: { pool: Mission[]; mode: BlasterMode; label: string; onExit: () => void; replay: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const state = useRef<BlasterState>(startBlaster(pool, mode, (Date.now() & 0xffff) + 1));
  const input = useRef<Input>({ left: false, right: false, fire: false, aimX: null });
  const [hud, setHud] = useState<Hud>({ score: 0, combo: 0, hearts: MODE_INFO[mode].hearts, left: MODE_INFO[mode].seconds, power: null, mission: pool[0]! });
  const [banner, setBanner] = useState<{ key: number; text: string; sub: string; color: string } | null>(null);
  const [paused, setPaused] = useState(false);
  const firstVisit = useFirstTime('blaster');
  const [howTo, setHowTo] = useState(firstVisit);
  const [autoFire, setAutoFire] = useState(false);
  const [done, setDone] = useState<BlasterState | null>(null);
  const [say, setSay] = useState('');
  const running = !paused && !howTo && !done;
  const calm = prefersReducedMotion();

  useEffect(() => preloadFoods([...new Set(pool.flatMap((m) => m.foods))]), [pool]);

  useEffect(() => {
    const key = (down: boolean) => (e: KeyboardEvent) => {
      const k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') input.current.left = down;
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') input.current.right = down;
      else if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') input.current.fire = down;
      else if (down && (k === 'p' || k === 'P' || k === 'Escape')) setPaused((x) => !x);
      else if (down && (k === '?' || k === 'h' || k === 'H')) setHowTo((x: boolean) => !x);
      else return;
      e.preventDefault();
    };
    const d = key(true);
    const u = key(false);
    window.addEventListener('keydown', d);
    window.addEventListener('keyup', u);
    return () => {
      window.removeEventListener('keydown', d);
      window.removeEventListener('keyup', u);
    };
  }, []);

  const scale = useRef(1);
  useEffect(() => {
    const fit = () => {
      const c = canvas.current;
      const box = wrap.current;
      if (!c || !box) return;
      scale.current = fitCanvas(c, W, H, box.clientWidth, Math.max(260, window.innerHeight - box.getBoundingClientRect().top - 12));
      const ctx = c.getContext?.('2d');
      if (ctx) draw(ctx, state.current, scale.current, calm);
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [calm]);

  useEffect(() => {
    if (!running) return;
    const ctx = canvas.current?.getContext?.('2d') ?? null;
    let raf = 0;
    let last = performance.now();
    let hudAt = 0;
    const onHide = () => document.hidden && setPaused(true);
    document.addEventListener('visibilitychange', onHide);
    const frame = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const s = step(state.current, { ...input.current, fire: input.current.fire || autoFire }, dt);
      state.current = s;
      for (const e of s.events) {
        if (e.type === 'shoot') play('pop');
        else if (e.type === 'right') {
          play(e.combo >= 3 && e.combo % 3 === 0 ? 'combo' : 'blast');
          setSay(`Yes! ${e.text}.`);
        } else if (e.type === 'wrong') {
          play('nudge');
          setSay(`Not this one. ${e.text}.`);
        } else if (e.type === 'power') play('power');
        else if (e.type === 'wave' && (e.changed || e.bonus)) {
          play(e.bonus ? 'power' : 'whoosh');
          const b = e.bonus ? { text: 'Golden wave!', sub: 'Every snack is a target. Blast them all!', color: '#FFD166' } : { text: e.mission.title, sub: e.mission.goal, color: e.mission.color };
          setBanner({ key: e.wave, ...b });
          setSay(`${b.text} ${b.sub}`);
        }
      }
      if (ctx) draw(ctx, s, scale.current, calm);
      if (now - hudAt > 100) {
        hudAt = now;
        setHud({ score: s.score, combo: s.combo, hearts: s.hearts, left: timeLeft(s), power: s.power ? (s.power.kind === 'triple' ? 'Triple shot' : s.power.kind === 'slow' ? 'Slow motion' : 'Big shots') : null, mission: s.mission });
      }
      if (s.over) {
        play('complete');
        store.finishLevel(GAME, pool.length === 1 ? pool[0]!.id : `mixed-${mode}`, starsFor(s));
        setDone(s);
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [running, autoFire, calm, pool, mode]);

  useEffect(() => {
    if (!banner) return;
    const t = window.setTimeout(() => setBanner(null), 2200);
    return () => clearTimeout(t);
  }, [banner]);

  const toWorld = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return ((e.clientX - r.left) / r.width) * W;
  };
  const down = (e: React.PointerEvent) => {
    canvas.current?.setPointerCapture?.(e.pointerId);
    input.current.aimX = toWorld(e);
    input.current.fire = true;
  };
  const move = (e: React.PointerEvent) => {
    if (input.current.aimX !== null) input.current.aimX = toWorld(e);
  };
  const up = () => {
    input.current.aimX = null;
    input.current.fire = false;
  };

  const mult = Math.min(5, 1 + Math.floor(hud.combo / 3));
  const stars = done ? starsFor(done) : 0;
  return (
    <div className="blaster is-space" style={{ ['--m' as string]: hud.mission.color }}>
      <BlasterSpace />
      <header className="blaster-top">
        <span className="blaster-btns">
          <IconButton icon="pause" label="Pause" onClick={() => setPaused(true)} />
          <IconButton icon="question" label="How to play" className="help-btn" onClick={() => setHowTo(true)} />
        </span>
        <div className="blaster-goal" aria-live="polite">
          <small>{label === 'Mixed targets' ? 'Mixed targets' : 'Mission'}</small>
          <b>{hud.mission.title}</b>
          <span>{hud.mission.goal}</span>
        </div>
        <span className="hud-score" aria-label={`Score ${hud.score}`}>
          {hud.score}
        </span>
      </header>
      <div className="blaster-hud" aria-hidden="true">
        <span className={`hud-combo ${mult > 1 ? 'is-hot' : ''}`}>
          Combo ×{mult}
          <i style={{ width: `${((hud.combo % 3) / 3) * 100}%` }} />
        </span>
        {hud.power && <span className="hud-power">{hud.power}!</span>}
        {hud.hearts !== null && (
          <span className="hud-hearts">
            {Array.from({ length: MODE_INFO[mode].hearts! }, (_, i) => (
              <span key={i} className={i < hud.hearts! ? 'is-on' : ''}>
                <Icon id="heart-icon" size={16} />
              </span>
            ))}
          </span>
        )}
        {hud.left !== null && <span className="hud-time">{Math.ceil(hud.left)}s</span>}
      </div>
      <div className="blaster-stage" ref={wrap}>
        <canvas ref={canvas} className="blaster-canvas" role="img" aria-label={`Snack Blaster. ${hud.mission.goal} Move with the arrow keys and shoot with the space bar, or drag your finger and hold to shoot.`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
        {banner && (
          <div key={banner.key} className="blaster-banner" style={{ ['--bc' as string]: banner.color }} aria-hidden="true">
            <b>{banner.text}</b>
            <span>{banner.sub}</span>
          </div>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {say}
      </p>

      {paused && !done && (
        <Dialog title="Paused" onClose={() => setPaused(false)} className="blaster-help">
          <h2>Paused</h2>
          <HowSteps steps={blasterHow(mode)} compact />
          <label className="toggle-row">
            <input type="checkbox" checked={autoFire} onChange={(e) => setAutoFire(e.target.checked)} /> Auto-fire (just move)
          </label>
          <Button big tone="coral" onClick={() => setPaused(false)}>
            Keep playing
          </Button>
          <Button tone="plain" onClick={onExit}>
            Quit
          </Button>
        </Dialog>
      )}

      {howTo && !done && (
        <HowToDialog
          title="Snack Blaster"
          intro={
            <p className="howto-target" style={{ ['--m' as string]: hud.mission.color }}>
              <small>First target</small>
              <b>{hud.mission.title}</b>
              <span>{hud.mission.goal}</span>
            </p>
          }
          steps={blasterHow(mode)}
          onClose={() => setHowTo(false)}
          button="Start blasting!"
        />
      )}

      {done && (
        <Dialog title="Round over" onClose={onExit} className="blaster-done">
          <h2>{done.hearts === 0 ? 'Nice try!' : `${label} done!`}</h2>
          <p className="stars" aria-label={`${stars} of 3 stars`}>
            {[1, 2, 3].map((n) => (
              <span key={n} className={n <= stars ? 'is-on' : ''}>
                <Icon id="star" size={40} />
              </span>
            ))}
          </p>
          <p className="blaster-summary">
            <b>{done.score}</b> points · {done.hits} hits · best combo {done.bestCombo} · wave {done.wave}
          </p>
          {done.found.length > 0 && (
            <ul className="blaster-found" aria-label="Snacks you found">
              {done.found.slice(-4).map((f) => (
                <li key={`${f.mission}-${f.food}`}>
                  <FoodArt id={f.food} size={32} shadow={false} /> {factFor(getMission(f.mission)!, f.food)}
                </li>
              ))}
            </ul>
          )}
          <div className="row center">
            <Button big tone="coral" icon="replay" onClick={() => go(href.play(GAME, `${replay}~${Date.now()}`))}>
              Play again
            </Button>
            <Button tone="plain" onClick={onExit}>
              Done
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ launch and missions */

let sessionMode: BlasterMode = 'easy';

function BlasterArt() {
  const foods = ['apple', 'lentils', 'broccoli', 'milk', 'yellow-pepper'];
  return (
    <div className="ba">
      {foods.map((f, i) => (
        <span key={f} className="ba-food" style={{ ['--i' as string]: i }}>
          <FoodArt id={f} size={56} shadow={false} />
        </span>
      ))}
      <span className="ba-shot" />
      <span className="ba-cannon" />
    </div>
  );
}

function BlasterLaunch() {
  const [mode, setMode] = useState<BlasterMode>(sessionMode);
  return (
    <Launch
      title="Snack Blaster"
      goal="Blast the snacks that match the target. Real food numbers pop out of every hit."
      art={<BlasterArt />}
      theme={{ bg: '#18245a', ink: '#ffffff', accent: '#9B7BF5', edge: '#5b36c9' }}
      how={blasterHow(mode)}
      difficulties={MODES.map((m) => ({ id: m, label: MODE_INFO[m].name, about: MODE_INFO[m].about }))}
      value={mode}
      onChange={(m) => {
        sessionMode = m;
        setMode(m);
      }}
      onPlay={() => go(href.play(GAME, `mixed~${mode}`))}
      extras={
        <a className="launch-link" href={href.play(GAME, 'missions')}>
          <Icon id="star" size={18} /> Pick one target
        </a>
      }
    />
  );
}

function Missions() {
  const progress = useProgress();
  return (
    <div className="blaster-map">
      <header className="cafe-top">
        <IconButton icon="back" label="Back to Snack Blaster" href={href.play(GAME)} />
        <h1>Pick one target</h1>
        <span />
      </header>
      <ol className="missions">
        {MISSIONS.map((m) => {
          const open = m.needs === 'base' || progress.unlockedGames.includes(m.needs);
          return (
            <li key={m.id}>
              <button type="button" className={`mission ${open ? '' : 'is-locked'}`} style={{ ['--m' as string]: m.color }} disabled={!open} onClick={() => go(href.play(GAME, `${m.id}~${sessionMode}`))} aria-label={`${m.title}. ${m.goal} ${open ? 'Ready' : 'Opens after Unit 4 on the Adventure'}`}>
                <span className="mission-foods" aria-hidden="true">
                  {open ? m.foods.filter((f) => m.right(f)).slice(0, 3).map((f) => <FoodArt key={f} id={f} size={34} shadow={false} />) : <Icon id="lock" size={24} />}
                </span>
                <b>{m.title}</b>
                <span className="mission-goal">{open ? m.goal : 'Opens after Unit 4: Snack Detectives.'}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Routes: `/snack-blaster` launch; `/missions`; `/mixed~normal` mixed targets; `/fiber~hard` one target. */
export function Blaster({ mission }: { mission: string | null }) {
  const [id, m, again] = (mission ?? '').split('~');
  const progress = useProgress();
  const mode: BlasterMode = m === 'normal' || m === 'hard' ? m : 'easy';
  const open = MISSIONS.filter((x) => x.needs === 'base' || progress.unlockedGames.includes(x.needs));
  const exit = () => go(href.play(GAME));
  if (id === 'missions') return <Missions />;
  if (id === 'mixed') return <Round key={`mixed-${mode}-${again ?? ''}`} pool={open} mode={mode} label="Mixed targets" replay={`mixed~${mode}`} onExit={exit} />;
  const found = getMission(id);
  if (found && open.includes(found)) return <Round key={`${found.id}-${mode}-${again ?? ''}`} pool={[found]} mode={mode} label={found.title} replay={`${found.id}~${mode}`} onExit={exit} />;
  return <BlasterLaunch />;
}
