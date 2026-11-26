import { useEffect, useRef, useState } from 'react';
import { go, href } from '../../app/router';
import { play } from '../../audio/sound';
import { Buddy } from '../../art/Buddy';
import { FoodArt } from '../../art/foodArt';
import { Icon } from '../../art/icons';
import { getFood } from '../../foods/foods';
import { store, useProgress } from '../../progress/store';
import { Burst, Button, Dialog, IconButton, prefersReducedMotion } from '../../ui/ui';
import { fitCanvas, foodImage, preloadFoods, roundRect } from '../canvasArt';
import { factFor, getMission, MISSIONS, type Mission } from './missions';
import { H, MODE_INFO, PLAYER_Y, SHOT_R, speedOf, starsFor, startBlaster, step, TARGET_R, timeLeft, W, type BlasterMode, type BlasterState, type Input } from './model';

const GAME = 'snack-blaster';

/* ------------------------------------------------------------------ drawing */

function draw(ctx: CanvasRenderingContext2D, s: BlasterState, scale: number, calm: boolean) {
  const dpr = ctx.canvas.width / (W * scale);
  ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#1d2b5e');
  sky.addColorStop(0.65, '#3a4f9c');
  sky.addColorStop(1, '#6b7fd0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Soft floating dots, drifting slowly (a still pattern when motion is reduced).
  for (let i = 0; i < 26; i++) {
    const x = (i * 97) % W;
    const y = calm ? (i * 61) % H : (((i * 61 + s.time * (10 + (i % 4) * 6)) % (H + 20)) + H + 20) % (H + 20) - 10;
    ctx.fillStyle = `rgba(255,255,255,${0.06 + (i % 3) * 0.04})`;
    ctx.beginPath();
    ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  // Counter at the bottom.
  ctx.fillStyle = '#F3E5D2';
  ctx.fillRect(0, H - 30, W, 30);
  ctx.fillStyle = '#E3D3BE';
  ctx.fillRect(0, H - 30, W, 6);

  // Targets: a bubble with the food inside. The ring never gives away the answer.
  for (const t of s.targets) {
    const wob = calm ? 0 : Math.sin(t.age * 4 + t.phase) * 1.5;
    ctx.save();
    ctx.translate(t.x, t.y);
    if (t.power) {
      ctx.rotate(t.age * 1.5);
      ctx.fillStyle = '#FFD166';
      ctx.strokeStyle = '#E5AE25';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const r = k % 2 ? TARGET_R * 0.45 : TARGET_R;
        const a = (k * Math.PI) / 5 - Math.PI / 2;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      continue;
    }
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.arc(0, 0, TARGET_R + wob, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 4;
    ctx.stroke();
    const img = t.food ? foodImage(t.food) : null;
    if (img) ctx.drawImage(img, -24, -24, 48, 48);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.ellipse(-10, -15, 7, 4, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Shots.
  for (const sh of s.shots) {
    ctx.fillStyle = s.mission.color;
    ctx.beginPath();
    ctx.arc(sh.x, sh.y, SHOT_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(sh.x - 2, sh.y - 2, SHOT_R * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // The cannon: a round little launcher with a face.
  const p = s.player;
  ctx.save();
  ctx.translate(p.x, PLAYER_Y);
  ctx.fillStyle = '#2b3566';
  roundRect(ctx, -9, -40 + p.recoil * 6, 18, 30, 8);
  ctx.fill();
  ctx.fillStyle = s.mission.color;
  ctx.beginPath();
  ctx.arc(0, 0, 26, Math.PI, 0);
  ctx.lineTo(26, 14);
  ctx.quadraticCurveTo(0, 26, -26, 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1F2A55';
  ctx.beginPath();
  ctx.arc(-8, 2, 3.4, 0, Math.PI * 2);
  ctx.arc(8, 2, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1F2A55';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 7, 5, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.restore();

  // Particles and popups.
  if (!calm)
    for (const q of s.particles) {
      ctx.globalAlpha = Math.min(1, q.life * 2);
      ctx.fillStyle = q.color;
      ctx.fillRect(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size);
    }
  ctx.globalAlpha = 1;
  ctx.font = '700 14px Nunito Variable, Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const q of s.popups) {
    const w = ctx.measureText(q.text).width + 20;
    ctx.globalAlpha = Math.min(1, q.life * 2);
    ctx.fillStyle = q.good ? '#E8FFF1' : '#EEF1F8';
    roundRect(ctx, q.x - w / 2, q.y - 14, w, 28, 14);
    ctx.fill();
    ctx.strokeStyle = q.good ? '#2B9E6A' : '#9AA6C2';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#1F2A55';
    ctx.fillText(q.text, q.x, q.y + 1);
  }
  ctx.globalAlpha = 1;
}

/* ------------------------------------------------------------------ playing */

interface Hud {
  score: number;
  combo: number;
  hearts: number | null;
  left: number | null;
  power: string | null;
}

function Round({ mission, mode, onExit }: { mission: Mission; mode: BlasterMode; onExit: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const state = useRef<BlasterState>(startBlaster(mission, mode, (Date.now() & 0xffff) + 1));
  const input = useRef<Input>({ left: false, right: false, fire: false, aimX: null });
  const [hud, setHud] = useState<Hud>({ score: 0, combo: 0, hearts: MODE_INFO[mode].hearts, left: MODE_INFO[mode].seconds, power: null });
  const [paused, setPaused] = useState(false);
  const [help, setHelp] = useState(true);
  const [autoFire, setAutoFire] = useState(false);
  const [done, setDone] = useState<BlasterState | null>(null);
  const [say, setSay] = useState('');
  const running = !paused && !help && !done;
  const calm = prefersReducedMotion();

  useEffect(() => preloadFoods(mission.foods), [mission]);

  // Keyboard.
  useEffect(() => {
    const key = (down: boolean) => (e: KeyboardEvent) => {
      const k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') input.current.left = down;
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') input.current.right = down;
      else if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') input.current.fire = down;
      else if (down && (k === 'p' || k === 'P' || k === 'Escape')) setPaused((x) => !x);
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

  // Size the canvas to the space available, keeping the world's shape.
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

  // The game loop.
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
      const inp = { ...input.current, fire: input.current.fire || autoFire };
      const s = step(state.current, inp, dt);
      state.current = s;
      for (const e of s.events) {
        if (e.type === 'shoot') play('tap');
        else if (e.type === 'right') {
          play(e.combo >= 3 ? 'cheer' : 'right');
          setSay(`Yes! ${e.text}.`);
        } else if (e.type === 'wrong') {
          play('nudge');
          setSay(`Not this one. ${e.text}.`);
        } else if (e.type === 'power') play('unlock');
      }
      if (ctx) draw(ctx, s, scale.current, calm);
      if (now - hudAt > 100) {
        hudAt = now;
        setHud({ score: s.score, combo: s.combo, hearts: s.hearts, left: timeLeft(s), power: s.power ? (s.power.kind === 'triple' ? 'Triple shot' : 'Slow motion') : null });
      }
      if (s.over) {
        play('complete');
        if (mode !== 'endless') store.finishLevel(GAME, mission.id, starsFor(s));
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
  }, [running, autoFire, calm, mission, mode]);

  // Pointer: the cannon follows the finger, and holding down fires.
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

  const stars = done && mode !== 'endless' ? starsFor(done) : 0;
  return (
    <div className="blaster" style={{ ['--m' as string]: mission.color }}>
      <header className="blaster-top">
        <IconButton icon="back" label="Back to the missions" onClick={onExit} />
        <div className="blaster-goal">
          <b>{mission.title}</b>
          <span>{mission.goal}</span>
        </div>
        <IconButton icon={paused ? 'next' : 'pause'} label={paused ? 'Keep playing' : 'Pause'} onClick={() => setPaused(!paused)} />
      </header>
      <div className="blaster-hud" aria-hidden="true">
        <span className="hud-score">
          <Icon id="star" size={18} /> {hud.score}
        </span>
        {hud.combo >= 2 && <span className="hud-combo">Combo ×{Math.min(5, hud.combo)}</span>}
        {hud.power && <span className="hud-power">{hud.power}!</span>}
        {hud.hearts !== null && (
          <span className="hud-hearts">
            {Array.from({ length: MODE_INFO[mode].hearts! }, (_, i) => (
              <span key={i} className={i < hud.hearts! ? 'is-on' : ''}>
                <Icon id="heart-icon" size={18} />
              </span>
            ))}
          </span>
        )}
        {hud.left !== null && <span className="hud-time">{Math.ceil(hud.left)}s</span>}
      </div>
      <div className="blaster-stage" ref={wrap}>
        <canvas
          ref={canvas}
          className="blaster-canvas"
          role="img"
          aria-label={`Snack Blaster. ${mission.goal} Move with the arrow keys and shoot with the space bar, or drag your finger and hold to shoot.`}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        />
      </div>
      <p className="sr-only" aria-live="polite">
        {say}
      </p>
      <div className="blaster-touch" aria-hidden="true">
        Drag to move. Hold to shoot.
      </div>

      {(help || paused) && !done && (
        <Dialog title={help ? 'How to play' : 'Paused'} onClose={() => (setHelp(false), setPaused(false))} className="blaster-help">
          {help ? (
            <>
              <h2>{mission.title}</h2>
              <p className="blaster-goal-big">{mission.goal}</p>
              <ul className="how">
                <li>
                  <Icon id="next" size={22} /> Move: arrow keys, A and D, or drag your finger.
                </li>
                <li>
                  <Icon id="star" size={22} /> Shoot: space bar, or hold your finger down.
                </li>
                <li>
                  <Icon id="check" size={22} /> Missing a snack is fine. Only hits count.
                </li>
              </ul>
            </>
          ) : (
            <h2>Paused</h2>
          )}
          <label className="toggle-row">
            <input type="checkbox" checked={autoFire} onChange={(e) => setAutoFire(e.target.checked)} /> Auto-fire (just move, it shoots for you)
          </label>
          <Button big tone="coral" onClick={() => (setHelp(false), setPaused(false))}>
            {help ? 'Start!' : 'Keep playing'}
          </Button>
          {paused && !help && (
            <Button tone="plain" onClick={onExit}>
              Leave this mission
            </Button>
          )}
        </Dialog>
      )}

      {done && (
        <Dialog title={done.hearts === 0 ? "Round over" : "Mission complete"} onClose={onExit} className="blaster-done">
          <Burst show />
          <h2>{mode === 'endless' ? `Score: ${done.score}` : done.hearts === 0 ? 'Nice try!' : 'Mission complete!'}</h2>
          {mode !== 'endless' && (
            <p className="stars" aria-label={`${stars} of 3 stars`}>
              {[1, 2, 3].map((n) => (
                <span key={n} className={n <= stars ? 'is-on' : ''}>
                  <Icon id="star" size={42} />
                </span>
              ))}
            </p>
          )}
          <p>
            {done.hits} right {done.hits === 1 ? 'hit' : 'hits'}. Best combo: {done.bestCombo}.
          </p>
          {done.found.length > 0 && (
            <ul className="blaster-found" aria-label="Foods you found">
              {done.found.slice(0, 6).map((f) => (
                <li key={f}>
                  <FoodArt id={f} size={36} shadow={false} /> {factFor(mission, f)}
                </li>
              ))}
            </ul>
          )}
          <div className="row center">
            <Button big tone="coral" icon="replay" onClick={() => go(href.play(GAME, `${mission.id}~${mode}~${Date.now()}`))}>
              Play again
            </Button>
            <Button tone="plain" onClick={onExit}>
              Missions
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ missions */

let sessionMode: BlasterMode = 'relaxed';

function Missions() {
  const progress = useProgress();
  const levels = progress.games[GAME]?.levels ?? {};
  const [mode, setMode] = useState<BlasterMode>(sessionMode);
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => head.current?.focus({ preventScroll: true }), []);
  return (
    <div className="blaster-map">
      <header className="cafe-top">
        <IconButton icon="back" label="Back to the Arcade" href={href.arcade} />
        <h1 tabIndex={-1} ref={head}>
          Snack Blaster
        </h1>
        <span />
      </header>
      <div className="cafe-map-hero">
        <Buddy who="tiko" mood="cheer" pose="up" size={104} />
        <div>
          <h2>Blast the right snacks!</h2>
          <p>Each mission picks its targets from real USDA numbers. Every hit shows you the amount.</p>
        </div>
      </div>
      <div className="mode-switch three" role="radiogroup" aria-label="Game mode">
        {(['relaxed', 'challenge', 'endless'] as BlasterMode[]).map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={mode === m}
            className="mode"
            onClick={() => {
              play('tap');
              setMode(m);
              sessionMode = m;
            }}
          >
            <b>{MODE_INFO[m].name}</b>
            <span>{MODE_INFO[m].about}</span>
          </button>
        ))}
      </div>
      <ol className="missions">
        {MISSIONS.map((m) => {
          const open = m.needs === 'base' || progress.unlockedGames.includes(m.needs);
          const stars = levels[m.id] ?? 0;
          const sample = m.foods.filter((f) => m.right(f)).slice(0, 3);
          return (
            <li key={m.id}>
              <button type="button" className={`mission ${open ? '' : 'is-locked'}`} style={{ ['--m' as string]: m.color }} disabled={!open} onClick={() => go(href.play(GAME, `${m.id}~${mode}`))} aria-label={`${m.title}. ${m.goal} ${open ? (stars ? `${stars} stars` : 'Ready') : 'Finish Unit 4 on the Adventure to open it'}`}>
                <span className="mission-foods" aria-hidden="true">
                  {open ? sample.map((f) => <FoodArt key={f} id={f} size={34} shadow={false} />) : <Icon id="lock" size={24} />}
                </span>
                <b>{m.title}</b>
                <span className="mission-goal">{open ? m.goal : 'Opens after Unit 4: Snack Detectives.'}</span>
                <span className="day-stars" aria-hidden="true">
                  {[1, 2, 3].map((n) => (
                    <span key={n} className={n <= stars ? 'is-on' : ''}>
                      <Icon id="star" size={16} />
                    </span>
                  ))}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="blaster-note">Foods are judged per USDA serving{MISSIONS.some((m) => m.basis === '100g') ? ', except Juicy splash, which uses 100 grams' : ''}. Missing a snack never costs anything.</p>
    </div>
  );
}

/** Route: `#/play/snack-blaster` lists missions; `#/play/snack-blaster/fiber~challenge` plays one. */
export function Blaster({ mission }: { mission: string | null }) {
  const [id, m, again] = (mission ?? '').split('~');
  const found = getMission(id);
  const progress = useProgress();
  if (!found || (found.needs !== 'base' && !progress.unlockedGames.includes(found.needs))) return <Missions />;
  const mode: BlasterMode = m === 'challenge' || m === 'endless' ? m : 'relaxed';
  return <Round key={`${found.id}-${mode}-${again ?? ''}`} mission={found} mode={mode} onExit={() => go(href.play(GAME))} />;
}

export const blasterFoods = () => [...new Set(MISSIONS.flatMap((m) => m.foods))].map((f) => getFood(f).id);
export { speedOf };
