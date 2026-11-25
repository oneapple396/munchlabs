import { FoodArt } from '../../art/foodArt';
import { getFood, GROUP_INFO, groupsCovered, listWords } from '../../foods/foods';
import { GROUPS } from '../../foods/types';
import { Button, GroupBadge, IconButton } from '../../ui/ui';
import type { ActivityProps, MixerActivity } from '../types';

interface MixerState {
  at: number[];
  liked: string[];
}

export function Mixer({ activity, state, setState, say, find }: ActivityProps<MixerActivity>) {
  const s = (state as MixerState | undefined) ?? { at: activity.reels.map(() => 0), liked: [] };
  const foods = activity.reels.map((r, i) => r.foods[s.at[i]!]!);
  const names = foods.map((id) => getFood(id).name);
  const title = `${names[0]} with ${listWords(names.slice(1).map((n) => n.toLowerCase()))}`;
  const covered = groupsCovered(foods);
  const key = foods.join('+');

  const turn = (reel: number, by: number) => {
    const n = activity.reels[reel]!.foods.length;
    const at = s.at.map((v, i) => (i === reel ? (v + by + n) % n : v));
    setState({ ...s, at });
    say(`${getFood(activity.reels[reel]!.foods[at[reel]!]!).name}!`);
  };
  const surprise = () => {
    let at = s.at;
    while (at.join() === s.at.join()) at = activity.reels.map((r) => Math.floor(Math.random() * r.foods.length));
    setState({ ...s, at });
    const ids = activity.reels.map((r, i) => getFood(r.foods[at[i]!]!).name);
    say(`How about ${ids[0]!.toLowerCase()} with ${listWords(ids.slice(1).map((n) => n.toLowerCase()))}?`, 'wow');
  };
  const like = () => {
    const liked = s.liked.includes(key) ? s.liked : [...s.liked, key];
    setState({ ...s, liked });
    find('mixer:first');
    if (liked.length >= 3) find('mixer:three');
    if (liked.length >= 6) find('mixer:six');
    say(`${title}! That team has ${listWords(covered.map((g) => GROUP_INFO[g].name.toLowerCase()))}. ${liked.length === 1 ? 'Can you mix a different one?' : 'So many ways to mix a meal!'}`, 'cheer');
  };

  return (
    <div className="mixer">
      <div className="reels">
        {activity.reels.map((r, i) => {
          const f = getFood(foods[i]!);
          return (
            <div className="reel" key={r.label} role="group" aria-label={r.label}>
              <span className="reel-label">{r.label}</span>
              <IconButton icon="back" label={`${r.label}: previous food`} onClick={() => turn(i, -1)} />
              <span className="reel-window" key={f.id}>
                <FoodArt id={f.id} size={84} />
                <span className="shelf-name">{f.name}</span>
              </span>
              <IconButton icon="next" label={`${r.label}: next food`} onClick={() => turn(i, 1)} />
            </div>
          );
        })}
      </div>
      <div className="mix-result">
        <div className="mix-bowl">
          <svg viewBox="0 0 240 150" aria-hidden="true" className="mix-back">
            <ellipse cx={120} cy={138} rx={96} ry={10} fill="#1F2A55" opacity={0.13} />
            <ellipse cx={120} cy={62} rx={112} ry={28} fill="#2F6BD6" />
            <ellipse cx={120} cy={62} rx={102} ry={23} fill="#DDEBFF" />
          </svg>
          <span className="mix-foods" key={key}>
            {foods.map((id) => (
              <FoodArt key={id} id={id} size="100%" shadow={false} />
            ))}
          </span>
          <svg viewBox="0 0 240 150" aria-hidden="true" className="mix-front">
            <path d="M8 62C10 112 60 140 120 140S230 112 232 62C222 84 172 92 120 92S18 84 8 62Z" fill="#4385F5" />
            <path d="M150 138C196 130 230 104 232 62 222 84 190 88 168 90 178 110 172 128 150 138Z" fill="#2F6BD6" />
            <path d="M34 98c10 16 26 26 44 32" stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.4} />
          </svg>
        </div>
        <h3 className="mix-title">{title}</h3>
        <div className="badge-row">
          {GROUPS.map((g) => (
            <GroupBadge key={g} group={g} on={covered.includes(g)} size={38} name={false} />
          ))}
        </div>
        <div className="mix-actions">
          <Button tone="plain" icon="shuffle" onClick={surprise}>
            Surprise me
          </Button>
          <Button tone="mint" icon="check" onClick={like}>
            I made this!
          </Button>
        </div>
      </div>
    </div>
  );
}
