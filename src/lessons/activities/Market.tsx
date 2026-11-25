import { useState } from 'react';
import { FoodArt } from '../../art/foodArt';
import { getFood, GROUP_INFO, listWords } from '../../foods/foods';
import { GROUPS, type FoodGroup } from '../../foods/types';
import { Draggable } from '../../ui/drag';
import { Button } from '../../ui/ui';
import type { ActivityProps, MarketActivity } from '../types';

interface MarketState {
  round: number;
  placed: Record<string, FoodGroup>;
}

export function Market({ activity, state, setState, say, find }: ActivityProps<MarketActivity>) {
  const s = (state as MarketState | undefined) ?? { round: 0, placed: {} };
  const [held, setHeld] = useState<string | null>(null);
  const [hint, setHint] = useState<FoodGroup[]>([]);
  const basket = activity.rounds[s.round]!.filter((id) => !s.placed[id]);
  const lastRound = s.round === activity.rounds.length - 1;

  const place = (id: string, group: FoodGroup) => {
    const f = getFood(id);
    setHeld(null);
    if (!f.groups.includes(group)) {
      setHint(f.groups);
      say(`${activity.notHere[group]} Look for the glowing stall for ${f.name.toLowerCase()}.`, 'think');
      return;
    }
    setHint([]);
    setState({ ...s, placed: { ...s.placed, [id]: group } });
    find(`market:${group}`);
    const others = f.groups.filter((g) => g !== group).map((g) => GROUP_INFO[g].name.toLowerCase());
    if (f.kind === 'mixed') {
      find('market:mixed');
      say(`Yes! ${f.name} fits here. It also brings ${listWords(others)}. Mixed foods belong to a few groups.`, 'wow');
    } else if (f.groupMode === 'either') {
      find('market:two-homes');
      say(`Surprise! ${f.name} can go here, or with the ${listWords(others)}.`, 'wow');
    } else say(`Yes! ${f.name} ${f.plural ? 'go' : 'goes'} with the ${GROUP_INFO[group].name.toLowerCase()}. ${f.blurb}`, 'cheer');
  };
  const pick = (id: string) => {
    const next = held === id ? null : id;
    setHeld(next);
    if (next) say(`${getFood(id).name}. Which stall?`, 'think');
  };

  return (
    <div className="market">
      <div className="stalls">
        {GROUPS.map((g) => {
          const info = GROUP_INFO[g];
          const here = Object.keys(s.placed).filter((id) => s.placed[id] === g);
          return (
            <button
              key={g}
              type="button"
              className={`stall ${hint.includes(g) ? 'is-hint' : ''} ${held ? 'is-open' : ''}`}
              style={{ ['--g' as string]: info.color, ['--gd' as string]: info.deep }}
              data-drop={g}
              aria-label={held ? `Put ${getFood(held).name} on the ${info.name} stall` : `${info.name} stall, ${here.length} foods`}
              onClick={() => {
                if (held) place(held, g);
                else {
                  find(`market:${g}`);
                  say(activity.stallText[g], 'happy');
                }
              }}
            >
              <svg className="awning" viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden="true">
                <path d="M10 0H190L200 30H0Z" fill="var(--g)" />
                {[0, 1, 2, 3, 4].map((i) => (
                  <path key={i} d={`M${i * 40} 30h40a20 20 0 0 1-40 0Z`} fill={i % 2 ? '#fff' : 'var(--g)'} />
                ))}
                <path d="M46 0h36l-2 30H40ZM118 0h36l6 30h-40Z" fill="#fff" opacity={0.85} />
              </svg>
              <span className="stall-name">{info.name}</span>
              <span className="stall-foods">
                {here.slice(-4).map((id) => (
                  <FoodArt key={id} id={id} size={52} shadow={false} />
                ))}
              </span>
            </button>
          );
        })}
      </div>
      <div className="tray" role="group" aria-label="Basket of foods">
        {basket.length === 0 ? (
          <Button
            tone="violet"
            icon={lastRound ? 'replay' : 'plus'}
            onClick={() => {
              setHint([]);
              if (lastRound) setState({ round: 0, placed: {} });
              else setState({ ...s, round: s.round + 1 });
              say(lastRound ? 'Let’s fill the market again!' : 'More foods! Where do these go?', 'happy');
            }}
          >
            {lastRound ? 'Start again' : 'More foods'}
          </Button>
        ) : (
          basket.map((id) => (
            <Draggable key={id} className="tray-food" scroll="x" label={`Pick up ${getFood(id).name}`} pressed={held === id} ghost={<FoodArt id={id} size={96} />} onTap={() => pick(id)} onDrop={(t) => t && place(id, t as FoodGroup)}>
              <FoodArt id={id} size={68} />
              <span className="shelf-name">{getFood(id).name}</span>
            </Draggable>
          ))
        )}
      </div>
    </div>
  );
}
