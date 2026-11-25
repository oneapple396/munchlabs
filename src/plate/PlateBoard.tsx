import { useRef, useState, type Dispatch, type ReactNode } from 'react';
import { FoodArt } from '../art/foodArt';
import { Lit, circle, rrect } from '../art/Lit';
import { FOODS, getFood, GROUP_INFO } from '../foods/foods';
import { GROUPS, type FoodGroup } from '../foods/types';
import { Draggable } from '../ui/drag';
import { Icon } from '../art/icons';
import { FoodCard } from '../ui/FoodCard';
import { arrange, nearest, type PlateAction, type PlateState, type SurfaceId } from './model';

function Surface({ id }: { id: SurfaceId }) {
  return id === 'plate' ? (
    <svg viewBox="0 0 200 200" className="surface-art" aria-hidden="true">
      <ellipse cx={104} cy={108} rx={94} ry={92} fill="#1F2A55" opacity={0.13} />
      <Lit d={circle(100, 100, 95)} fill="#fff" shade="#CBD8EC" shift={4} />
      <circle cx={100} cy={100} r={86} fill="none" stroke="#8FC0FB" strokeWidth={5} />
      <circle cx={100} cy={100} r={76} fill="#EEF4FC" />
      <circle cx={98} cy={98} r={73} fill="#FAFCFF" />
      <path d="M38 64C50 44 68 32 90 28" stroke="#fff" strokeWidth={7} strokeLinecap="round" fill="none" />
    </svg>
  ) : (
    <svg viewBox="0 0 200 200" className="surface-art" aria-hidden="true">
      <path d={rrect(10, 18, 186, 174, 36)} fill="#1F2A55" opacity={0.13} />
      <Lit d={rrect(6, 10, 186, 174, 36)} fill="#62D3A0" shade="#2B9E6A" shift={4} />
      {[
        [18, 22],
        [103, 22],
        [18, 100],
        [103, 100],
      ].map(([x, y], i) => (
        <g key={i}>
          <path d={rrect(x!, y!, 78, 72, 20)} fill="#2B9E6A" />
          <path d={rrect(x! + 2, y! + 3, 76, 69, 19)} fill="#E4F8EE" />
        </g>
      ))}
    </svg>
  );
}

interface Props {
  plate: PlateState;
  dispatch: Dispatch<PlateAction>;
  foods: readonly string[];
  max: number;
  surface?: SurfaceId;
  /** Lets the child mark foods that are new to them. */
  canMark?: boolean;
  locked?: boolean;
  say: (text: string) => void;
  /** Extra things drawn over the plate, such as the serving cover. */
  overlay?: ReactNode;
  /** Shown beside the plate, such as guests and goals. */
  side?: ReactNode;
  footer?: ReactNode;
}

type Filter = FoodGroup | 'all' | 'mixed';

export function PlateBoard({ plate, dispatch, foods, max, surface = 'plate', canMark, locked, say, overlay, side, footer }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [swapping, setSwapping] = useState(false);
  const [about, setAbout] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');

  const items = plate.items;
  const places = arrange(surface, items.length);
  const full = items.length >= max;
  const picked = items.find((i) => i.key === selected) ?? null;

  const spotAt = (x: number, y: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r || !r.width) return 0;
    return nearest(places.slice(0, items.length), ((x - r.left) / r.width) * 100, ((y - r.top) / r.height) * 100);
  };
  const clearPick = () => {
    setSelected(null);
    setSwapping(false);
  };
  const replace = (key: number, food: string) => {
    const old = items.find((i) => i.key === key);
    if (!old) return;
    dispatch({ type: 'replace', key, food });
    say(`${getFood(old.food).name} out, ${getFood(food).name.toLowerCase()} in!`);
    clearPick();
    // The button that was used is gone, so keep the keyboard at the plate.
    box.current?.focus({ preventScroll: true });
  };
  const add = (food: string, at?: number) => {
    if (swapping && picked) return replace(picked.key, food);
    if (full) {
      say(`The ${surface === 'lunchbox' ? 'lunchbox' : 'plate'} is full. Tap a food on it to swap it or take it off.`);
      return;
    }
    dispatch({ type: 'add', food, max, at });
    clearPick();
    say(`${getFood(food).name}!`);
  };
  const remove = (key: number, food: string) => {
    dispatch({ type: 'remove', key });
    clearPick();
    say(`${getFood(food).name} is back on the shelf.`);
    box.current?.focus({ preventScroll: true });
  };

  const has = (f: Filter) => foods.some((id) => (f === 'all' ? true : f === 'mixed' ? getFood(id).kind !== 'single' : getFood(id).groups.includes(f) && getFood(id).kind === 'single'));
  const filters: Filter[] = (['all', ...GROUPS, 'mixed'] as Filter[]).filter(has);
  const shown = FOODS.filter((f) => foods.includes(f.id)).filter((f) => filter === 'all' || (filter === 'mixed' ? f.kind !== 'single' : f.kind === 'single' && f.groups.includes(filter)));

  return (
    <div className="board">
      <div className="board-stage">
        {side}
        <div className="board-plate">
          <div className={`surface surface-${surface}`} ref={box} tabIndex={-1} data-drop="plate" role="group" aria-label={`Your ${surface}, ${items.length} of ${max} foods`}>
            <Surface id={surface} />
            {items.length === 0 && <p className="surface-empty">Put food here</p>}
            {items.map((item, i) => {
              const f = getFood(item.food);
              const spot = places[i] ?? places[0]!;
              return (
                <Draggable
                  key={item.key}
                  className={`placed ${selected === item.key ? 'is-picked' : ''}`}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%`, width: `${spot.size}%` }}
                  label={`${f.name} on the ${surface}${item.isNew ? ', new to me' : ''}. Choose to change it.`}
                  pressed={selected === item.key}
                  disabled={locked}
                  testId={`placed-${item.food}`}
                  ghost={<FoodArt id={f.id} size={96} />}
                  onTap={() => {
                    setSwapping(false);
                    setSelected(selected === item.key ? null : item.key);
                  }}
                  onDrop={(target, x, y) => (target === 'plate' ? dispatch({ type: 'move', key: item.key, to: spotAt(x, y) }) : remove(item.key, item.food))}
                >
                  <FoodArt id={f.id} size="100%" />
                  {item.isNew && (
                    <span className="new-tag">
                      <Icon id="star" size={16} /> New
                    </span>
                  )}
                </Draggable>
              );
            })}
            {overlay}
          </div>
          <div className="tools" aria-live="off">
            {picked && !locked ? (
              swapping ? (
                <>
                  <span className="tools-hint">Pick a food to swap in</span>
                  <button type="button" className="tool" onClick={() => setSwapping(false)}>
                    <Icon id="back" size={20} /> Never mind
                  </button>
                </>
              ) : (
                <>
                  <button type="button" className="tool" onClick={() => setAbout(picked.food)}>
                    <Icon id="info" size={20} /> About
                  </button>
                  {canMark && (
                    <button type="button" className="tool" aria-pressed={!!picked.isNew} onClick={() => dispatch({ type: 'mark', key: picked.key })}>
                      <Icon id="star" size={20} /> New to me
                    </button>
                  )}
                  <button type="button" className="tool" onClick={() => setSwapping(true)}>
                    <Icon id="swap" size={20} /> Swap
                  </button>
                  {items.length > 1 && (
                    <button type="button" className="tool" onClick={() => dispatch({ type: 'move', key: picked.key, to: (items.findIndex((i) => i.key === picked.key) + 1) % items.length })}>
                      <Icon id="replay" size={20} /> Move
                    </button>
                  )}
                  <button type="button" className="tool" onClick={() => remove(picked.key, picked.food)}>
                    <Icon id="trash" size={20} /> Take off
                  </button>
                </>
              )
            ) : (
              footer
            )}
          </div>
        </div>
      </div>
      <div className={`shelf ${swapping ? 'is-swapping' : ''}`} role="group" aria-label="Foods to choose from">
        <div className="shelf-tabs" role="group" aria-label="Show foods">
          {filters.map((f) => (
            <button key={f} type="button" className="shelf-tab" aria-pressed={filter === f} onClick={() => setFilter(f)} style={f !== 'all' && f !== 'mixed' ? { ['--g' as string]: GROUP_INFO[f].color } : undefined}>
              {f === 'all' ? 'All' : f === 'mixed' ? 'Mixed and treats' : GROUP_INFO[f].name}
            </button>
          ))}
        </div>
        <div className="shelf-foods" onWheel={(e) => { if (!e.deltaX) e.currentTarget.scrollLeft += e.deltaY; }}>
          {shown.map((f) => (
            <Draggable
              key={f.id}
              className="shelf-food"
              scroll="x"
              label={swapping ? `Swap in ${f.name}` : `Add ${f.name}`}
              disabled={locked}
              testId={`shelf-${f.id}`}
              ghost={<FoodArt id={f.id} size={96} />}
              onTap={() => add(f.id)}
              onDrop={(target, x, y) => {
                if (target !== 'plate') return;
                if (full && items.length) replace(items[spotAt(x, y)]!.key, f.id);
                else add(f.id);
              }}
            >
              <FoodArt id={f.id} size={72} />
              <span className="shelf-name">{f.name}</span>
            </Draggable>
          ))}
        </div>
      </div>
      {about && <FoodCard id={about} onClose={() => setAbout(null)} />}
    </div>
  );
}
