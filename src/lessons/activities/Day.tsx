import { Backdrop } from '../../art/Backdrop';
import { Buddy } from '../../art/Buddy';
import { Picture } from '../../art/propArt';
import type { ActivityProps, DayActivity } from '../types';

interface DayState {
  at: number;
  found: string[];
}

export function Day({ activity, state, setState, say, find }: ActivityProps<DayActivity>) {
  const s = (state as DayState | undefined) ?? { at: 0, found: [] };
  const stop = activity.stops[s.at]!;
  const move = (at: number) => {
    const next = activity.stops[at];
    if (!next || at === s.at) return;
    setState({ ...s, at });
    say(next.text, next.mood);
  };
  return (
    <div className="day">
      <Backdrop id={stop.backdrop} />
      <div className="day-sun">
        <input
          type="range"
          className={`sun-slider ${stop.id === 'night' ? 'is-moon' : ''}`}
          min={0}
          max={activity.stops.length - 1}
          step={1}
          value={s.at}
          aria-label="Time of day"
          aria-valuetext={stop.label}
          onChange={(e) => move(Number(e.target.value))}
        />
        <div className="sun-stops">
          {activity.stops.map((x, i) => (
            <button key={x.id} type="button" className={`sun-stop ${i === s.at ? 'is-on' : ''}`} aria-pressed={i === s.at} onClick={() => move(i)}>
              {x.label}
            </button>
          ))}
        </div>
      </div>
      <div className="day-stage" key={stop.id}>
        {findButton(stop.finds[0]!)}
        <div className={`day-pip day-${stop.id}`}>
          <span className="sparks" aria-hidden="true">
            {Array.from({ length: stop.sparks }, (_, i) => (
              <i key={i} style={{ left: `${12 + ((i * 41) % 76)}%`, animationDelay: `${(i * 0.37) % 2}s` }} />
            ))}
          </span>
          <Buddy mood={stop.mood} pose={stop.pose} scarf size="100%" label={`Pip, ${stop.label.toLowerCase()}`} />
        </div>
        {findButton(stop.finds[1]!)}
      </div>
    </div>
  );

  function findButton(f: DayActivity["stops"][number]["finds"][number]) {
    const done = s.found.includes(f.id);
    return (
      <button
        type="button"
        className={`find ${done ? 'is-found' : ''}`}
        aria-label={f.label}
        onClick={() => {
          find(f.id);
          if (!done) setState({ ...s, found: [...s.found, f.id] });
          say(f.text, stop.mood);
        }}
      >
        <Picture id={f.art} size="100%" />
      </button>
    );
  }
}
