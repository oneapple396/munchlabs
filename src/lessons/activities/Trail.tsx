import { useState } from 'react';
import { Buddy, type Mood, type Pose } from '../../art/Buddy';
import { FoodArt } from '../../art/foodArt';
import { getFood } from '../../foods/foods';
import { Draggable } from '../../ui/drag';
import { Button, Burst, useTimers } from '../../ui/ui';
import type { ActivityProps, TrailActivity } from '../types';

const POINTS = [
  [13, 20],
  [36, 28],
  [60, 42],
  [84, 60],
] as const;

type Phase = 'pick' | 'eat' | 'rest' | 'walk';
interface TrailState {
  step: number;
  eaten: string[];
}

export function Trail({ activity, state, setState, say, find }: ActivityProps<TrailActivity>) {
  const s = (state as TrailState | undefined) ?? { step: 0, eaten: [] };
  const [phase, setPhase] = useState<Phase>('pick');
  const [bite, setBite] = useState<string | null>(null);
  const timers = useTimers();
  const done = s.step >= activity.legs.length;
  const busy = phase !== 'pick';
  const [x, y] = POINTS[Math.min(s.step, 3)]!;

  const feed = (food: string) => {
    if (busy || done) return;
    const eaten = [...s.eaten, food];
    const step = s.step;
    setBite(food);
    setPhase('eat');
    find(`trail:${food}`);
    say(activity.lines[food] ?? `${getFood(food).name}! It has energy inside.`, 'chew');
    timers.after(2600, () => {
      setBite(null);
      setPhase('rest');
      say(activity.digest, 'sleep');
      timers.after(3600, () => {
        setPhase('walk');
        setState({ step: step + 1, eaten });
        const last = step + 1 >= activity.legs.length;
        say(last ? activity.arrive : activity.legs[step]!, 'cheer');
        if (last) find('trail:lookout');
        timers.after(1800, () => setPhase('pick'));
      });
    });
  };

  const look: Record<Phase, [Mood, Pose]> = { pick: done ? ['cheer', 'up'] : ['happy', 'wave'], eat: ['chew', 'hold'], rest: ['sleep', 'rest'], walk: ['cheer', 'up'] };
  const [mood, pose] = look[phase];

  return (
    <div className="trail" data-phase={phase}>
      <div className="trail-view" data-drop="pip">
        <svg className="trail-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M13 82C22 84 28 70 36 74 46 78 50 58 60 60 72 62 76 44 84 42" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity={0.85} />
          <path d="M13 82C22 84 28 70 36 74 46 78 50 58 60 60 72 62 76 44 84 42" fill="none" stroke="#F0B95B" strokeWidth={5} strokeDasharray="2 14" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {POINTS.slice(1).map(([px, py], i) => (
          <span key={i} className={`trail-flag ${s.step > i ? 'is-done' : ''}`} style={{ left: `${px}%`, bottom: `${py}%` }} aria-hidden="true">
            <svg viewBox="0 0 40 60" width="100%">
              <path d="M8 58V4" stroke="#A9744A" strokeWidth={5} strokeLinecap="round" />
              <path d="M10 5c10-4 16 6 26 1v20c-10 5-16-5-26-1Z" fill="currentColor" />
            </svg>
          </span>
        ))}
        {phase === 'rest' && (
          <span className="trail-clock" aria-hidden="true">
            <svg viewBox="0 0 60 60" width="100%">
              <circle cx={30} cy={30} r={27} fill="#fff" />
              <circle cx={30} cy={30} r={27} fill="none" stroke="#4385F5" strokeWidth={5} />
              <path className="clock-hand" d="M30 30V12" stroke="#1F2A55" strokeWidth={4} strokeLinecap="round" />
              <circle cx={30} cy={30} r={3.500} fill="#FF8066" />
            </svg>
          </span>
        )}
        <div className={`trail-pip is-${phase}`} style={{ left: `${x}%`, bottom: `${y - 4}%` }}>
          <Buddy mood={mood} pose={pose} scarf size="100%" label="Pip" />
          {bite && (
            <span className="trail-bite" aria-hidden="true">
              <FoodArt id={bite} size="100%" shadow={false} />
            </span>
          )}
          {phase === 'walk' && <span className="trail-energy" aria-hidden="true" />}
          <Burst show={done && phase === 'walk'} />
        </div>
      </div>
      <div className="tray" role="group" aria-label="Foods for Pip">
        {done && !busy ? (
          <Button
            tone="violet"
            icon="replay"
            onClick={() => {
              setState({ step: 0, eaten: [] });
              say('A new hike! Try some different foods this time.', 'happy');
            }}
          >
            Hike again
          </Button>
        ) : (
          activity.foods.map((id) => (
            <Draggable key={id} className="tray-food" scroll="x" label={`Give Pip ${getFood(id).name}`} disabled={busy} ghost={<FoodArt id={id} size={96} />} onTap={() => feed(id)} onDrop={(t) => t === 'pip' && feed(id)}>
              <FoodArt id={id} size={68} />
              <span className="shelf-name">{getFood(id).name}</span>
            </Draggable>
          ))
        )}
      </div>
    </div>
  );
}
