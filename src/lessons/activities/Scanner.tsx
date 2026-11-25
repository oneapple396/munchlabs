import { Buddy } from '../../art/Buddy';
import { FoodArt } from '../../art/foodArt';
import { Icon } from '../../art/icons';
import { getFood, listWords } from '../../foods/foods';
import { HELPERS, helpersOf } from '../../foods/helpers';
import { Draggable } from '../../ui/drag';
import type { ActivityProps, ScannerActivity } from '../types';

interface ScannerState {
  slots: [string | null, string | null];
  next: 0 | 1;
}

const PLACES = [
  [50, 9],
  [86, 32],
  [78, 78],
  [22, 78],
  [14, 32],
] as const;

export function Scanner({ activity, state, setState, say, find }: ActivityProps<ScannerActivity>) {
  const s = (state as ScannerState | undefined) ?? { slots: [null, null], next: 0 };
  const [left, right] = s.slots;
  const lit = (id: string | null) => new Set(id ? helpersOf(id).map((h) => h.id) : []);
  const a = lit(left);
  const b = lit(right);

  const put = (food: string, slot?: 0 | 1) => {
    const to = slot ?? (s.slots[0] === null ? 0 : s.slots[1] === null ? 1 : s.next);
    const other = s.slots[to === 0 ? 1 : 0];
    if (other === food) {
      say('That one is already in the scanner. Try it with a different food!', 'think');
      return;
    }
    const slots: [string | null, string | null] = [...s.slots];
    slots[to] = food;
    setState({ slots, next: to === 0 ? 1 : 0 });
    find('scanner:first');
    const f = getFood(food);
    const jobs = helpersOf(food).map((h) => h.name.toLowerCase());
    let text = `${f.name}: ${listWords(jobs)}.`;
    if (other) {
      find('scanner:pair');
      const together = new Set([...helpersOf(food), ...helpersOf(other)].map((h) => h.id)).size;
      const most = Math.max(helpersOf(food).length, helpersOf(other).length);
      if (together === HELPERS.length) {
        find('scanner:all-jobs');
        text += ' Wow! As a team, these two light up every job here.';
      } else if (together > most) text += ' Together they light up more jobs than either one alone.';
      else text += ' Try swapping one to light up something new.';
    }
    say(text, other ? 'wow' : 'happy');
  };
  const clear = (slot: 0 | 1) => {
    const slots: [string | null, string | null] = [...s.slots];
    slots[slot] = null;
    setState({ slots, next: slot });
  };

  const pad = (slot: 0 | 1) => {
    const id = s.slots[slot];
    return (
      <button type="button" className={`pad pad-${slot} ${id ? 'is-full' : ''}`} data-drop={`pad-${slot}`} aria-label={id ? `Take ${getFood(id).name} out of the scanner` : `Empty scanner spot ${slot + 1}`} onClick={() => id && clear(slot)}>
        <span className="pad-glow" aria-hidden="true" />
        {id ? <FoodArt id={id} size="72%" /> : <span className="pad-empty">?</span>}
        <span className="pad-name">{id ? getFood(id).name : 'Food here'}</span>
      </button>
    );
  };

  return (
    <div className="scanner">
      <div className="scanner-view">
        {pad(0)}
        <div className="scan-body">
          <Buddy mood={left || right ? 'wow' : 'happy'} pose={left && right ? 'up' : 'rest'} size="56%" className="scan-pip" label="Pip" />
          {HELPERS.map((h, i) => {
            const on = a.has(h.id) || b.has(h.id);
            return (
              <button
                key={h.id}
                type="button"
                className={`job ${on ? 'is-on' : ''}`}
                style={{ left: `${PLACES[i]![0]}%`, top: `${PLACES[i]![1]}%`, ['--h' as string]: h.color }}
                aria-label={`${h.name}${on ? ', lit up' : ''}`}
                onClick={() => say(on ? `${h.name}: ${listWords([left, right].filter((x): x is string => !!x && lit(x).has(h.id)).map((x) => getFood(x).name.toLowerCase()))} ${left && right && a.has(h.id) && b.has(h.id) ? 'help' : 'can help'} here. This ${h.line}.` : `${h.name}: this ${h.line}. Find a food that lights it up!`, 'happy')}
              >
                <span className="job-disc">
                  <Icon id={h.icon} size={30} />
                  {a.has(h.id) && <i className="job-from job-left" aria-hidden="true" />}
                  {b.has(h.id) && <i className="job-from job-right" aria-hidden="true" />}
                </span>
                <span className="job-name">{h.name}</span>
              </button>
            );
          })}
        </div>
        {pad(1)}
      </div>
      <div className="tray" role="group" aria-label="Foods to scan">
        {activity.foods.map((id) => (
          <Draggable key={id} className="tray-food" scroll="x" label={`Scan ${getFood(id).name}`} pressed={left === id || right === id} ghost={<FoodArt id={id} size={96} />} onTap={() => put(id)} onDrop={(t) => (t === 'pad-0' ? put(id, 0) : t === 'pad-1' ? put(id, 1) : undefined)}>
            <FoodArt id={id} size={68} />
            <span className="shelf-name">{getFood(id).name}</span>
          </Draggable>
        ))}
      </div>
    </div>
  );
}
