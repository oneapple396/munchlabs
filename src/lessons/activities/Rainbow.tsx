import { FoodArt } from '../../art/foodArt';
import { COLOR_INFO, getFood } from '../../foods/foods';
import { COLORS, type FoodColor } from '../../foods/types';
import { Icon } from '../../art/icons';
import { groupSentence } from '../../ui/FoodCard';
import type { ActivityProps, RainbowActivity } from '../types';

interface RainbowState {
  turn: number;
  met: string[];
  color: FoodColor | null;
}

const STEP = 360 / COLORS.length;
const wedge = (i: number) => {
  const at = (deg: number, r: number) => `${100 + r * Math.sin((deg * Math.PI) / 180)} ${100 - r * Math.cos((deg * Math.PI) / 180)}`;
  const from = i * STEP - STEP / 2;
  return `M100 100L${at(from, 94)}A94 94 0 0 1 ${at(from + STEP, 94)}Z`;
};

export function Rainbow({ activity, state, setState, say, find }: ActivityProps<RainbowActivity>) {
  const s = (state as RainbowState | undefined) ?? { turn: 0, met: [], color: null };

  const choose = (color: FoodColor, extra = 0) => {
    const i = COLORS.indexOf(color);
    // Turn forwards until this wedge points up.
    const goal = -i * STEP;
    let turn = s.turn;
    const diff = (((goal - turn) % 360) + 360) % 360;
    turn += diff + extra * 360;
    setState({ ...s, turn, color });
    find(`rainbow:${color}`);
    say(activity.colorText[color], color === 'white' ? 'wow' : 'happy');
  };
  const spin = () => {
    const others = COLORS.filter((c) => c !== s.color);
    choose(others[Math.floor(Math.random() * others.length)]!, 1);
  };
  const meet = (id: string) => {
    const f = getFood(id);
    if (!s.met.includes(id)) setState({ ...s, met: [...s.met, id] });
    say(`${f.name}! ${f.blurb} ${groupSentence(id)}`, 'wow');
  };
  const foods = s.color ? activity.foods.filter((id) => getFood(id).color === s.color) : [];

  return (
    <div className="rainbow">
      <div className="wheel-side">
        <div className="wheel">
          <svg viewBox="0 0 200 200" className="wheel-art" style={{ transform: `rotate(${s.turn}deg)` }} aria-hidden="true">
            <circle cx={100} cy={100} r={99} fill="#fff" />
            {COLORS.map((c, i) => (
              <path key={c} d={wedge(i)} fill={COLOR_INFO[c].fill} className="wheel-wedge" onClick={() => choose(c)} />
            ))}
            {COLORS.map((c, i) => (
              <circle key={c} cx={100 + 66 * Math.sin((i * STEP * Math.PI) / 180)} cy={100 - 66 * Math.cos((i * STEP * Math.PI) / 180)} r={9} fill="#fff" opacity={0.55} pointerEvents="none" />
            ))}
          </svg>
          <span className="wheel-pointer" aria-hidden="true" />
          <button type="button" className="wheel-spin" onClick={spin}>
            <Icon id="replay" size={24} /> Spin
          </button>
        </div>
        <div className="wheel-colors" role="group" aria-label="Choose a color">
          {COLORS.map((c) => (
            <button key={c} type="button" className="color-dot" style={{ background: COLOR_INFO[c].fill }} aria-label={COLOR_INFO[c].name} aria-pressed={s.color === c} onClick={() => choose(c)} />
          ))}
        </div>
      </div>
      <div className="rainbow-foods" role="group" aria-label={s.color ? `${COLOR_INFO[s.color].name} foods` : 'Foods appear here'}>
        {!s.color && <p className="rainbow-empty">Spin the wheel to meet some foods!</p>}
        {s.color && <p className="rainbow-note">Want to try one for real? Ask a grown-up first.</p>}
        {foods.map((id, i) => {
          const met = s.met.includes(id);
          return (
            <button key={id} type="button" className={`mystery ${met ? 'is-met' : ''}`} style={{ animationDelay: `${i * 70}ms` }} aria-label={met ? getFood(id).name : `Mystery food ${i + 1}`} onClick={() => meet(id)}>
              <span className="mystery-art">
                <FoodArt id={id} size="100%" shadow={met} />
                {!met && <b>?</b>}
              </span>
              <span className="shelf-name">{met ? getFood(id).name : 'Who is it?'}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
