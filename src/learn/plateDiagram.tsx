import { useEffect, useState } from 'react';
import { groupLine } from './speech';
import { play } from '../audio/sound';
import { FoodArt } from '../art/foodArt';
import { Icon } from '../art/icons';
import { getFood, GROUP_INFO } from '../foods/foods';
import type { FoodGroup } from '../foods/types';
import type { Controller } from './screens';
import type { Screen } from './types';

/**
 * The food-group plate, drawn to the proportions of Harvard's Kid's Healthy Eating Plate:
 * vegetables and fruits fill half the plate (stated exactly); grains and protein share the other half (the
 * guide says "split", so each is drawn as a quarter and labeled "about"). The guide gives no exact split between
 * vegetables and fruits; as in its picture (and MyPlate's), vegetables are drawn a little larger, the half is labeled
 * once outside the plate, and the wedges say only "more" and "less" so no one reads either as a half.
 * Dairy is a cup beside the plate ("smaller amounts"), and water is the drink of choice.
 */
type Props = { screen: Extract<Screen, { kind: 'plate-groups' }>; ctl: Controller };

const CX = 170;
const CY = 175;
const R = 132;
const polar = (r: number, deg: number) => [CX + r * Math.cos(((deg - 90) * Math.PI) / 180), CY + r * Math.sin(((deg - 90) * Math.PI) / 180)] as const;
function wedge(a0: number, a1: number, r = R) {
  const [x0, y0] = polar(r, a0);
  const [x1, y1] = polar(r, a1);
  return `M${CX} ${CY}L${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}Z`;
}
function arc(a0: number, a1: number, r: number) {
  const [x0, y0] = polar(r, a0);
  const [x1, y1] = polar(r, a1);
  return `M${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
}

/** Angles in degrees, clockwise from 12 o'clock. Left half: vegetables and fruits. Right half: grains, protein. */
const PARTS: { group: Exclude<FoodGroup, 'dairy'>; from: number; to: number; share: string }[] = [
  { group: 'grain', from: 0, to: 90, share: 'about ¼' },
  { group: 'protein', from: 90, to: 180, share: 'about ¼' },
  // Fruits and vegetables share half the plate; the source gives no exact split between them.
  { group: 'vegetable', from: 180, to: 288, share: 'a bit more' },
  { group: 'fruit', from: 288, to: 360, share: 'a bit less' },
];

export function PlateGroups({ screen, ctl }: Props) {
  const [on, setOn] = useState<FoodGroup | null>(null);
  const [seen, setSeen] = useState<FoodGroup[]>([]);
  const all = seen.length === 5;
  useEffect(() => {
    ctl.setAction({ label: all ? 'Continue' : `Tap ${5 - seen.length} more`, enabled: all, run: () => ctl.next() });
  }, [ctl, all, seen.length]);
  const pick = (g: FoodGroup) => {
    play('pop');
    setOn(g);
    setSeen((x) => (x.includes(g) ? x : [...x, g]));
    ctl.say(groupLine(g, screen.groups[g].text));
  };
  const keys = (g: FoodGroup) => (e: React.KeyboardEvent) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(g));
  const info = on ? screen.groups[on] : null;
  return (
    <div className="screen diagram-screen">
      <header className="screen-head">
        <h1 tabIndex={-1} className="screen-title">
          {screen.title}
        </h1>
        <p className="screen-sub">{screen.prompt}</p>
      </header>
      <div className="plate-diagram">
        <svg viewBox="0 0 470 395" className="plate-svg" role="group" aria-label="A plate divided into food groups, with dairy and water beside it">
          {/* plate */}
          <ellipse cx={CX + 6} cy={CY + 10} rx={154} ry={150} fill="#1F2A55" opacity={0.08} />
          <circle cx={CX} cy={CY} r={150} fill="#fff" stroke="#DCE6F5" strokeWidth={5} />
          {PARTS.map((p) => {
            const g = GROUP_INFO[p.group];
            const mid = (p.from + p.to) / 2;
            const [lx, ly] = polar(76, mid);
            const active = on === p.group;
            return (
              <g key={p.group} className={`plate-part ${active ? 'is-on' : ''} ${on && !active ? 'is-dim' : ''}`} role="button" tabIndex={0} aria-pressed={active} aria-label={`${g.name}${p.share ? `, ${p.share} of the plate` : ', part of the vegetables and fruits half'}`} onClick={() => pick(p.group)} onKeyDown={keys(p.group)}>
                <path d={wedge(p.from, p.to)} fill={g.color} />
                {active &&
                  screen.groups[p.group].foods.slice(0, 2).map((f, i) => {
                    const [fx, fy] = polar(98, p.from + ((p.to - p.from) * (i + 1)) / 3);
                    return (
                      <g key={f} className="plate-food" style={{ animationDelay: `${i * 90}ms` }} transform={`translate(${fx - 18} ${fy - 18})`}>
                        <FoodArt id={f} size={36} shadow={false} />
                      </g>
                    );
                  })}
                <text x={lx} y={ly - 2} textAnchor="middle" className="plate-label">
                  {g.name.replace(' foods', '')}
                </text>
                {p.share && (
                  <text x={lx} y={ly + 16} textAnchor="middle" className="plate-share">
                    {p.share}
                  </text>
                )}
              </g>
            );
          })}
          {/* the vegetables-and-fruits half, with no stated split */}
          <path d={`M${CX} ${CY}L${polar(R, 288)[0]} ${polar(R, 288)[1]}`} stroke="#fff" strokeWidth={3} strokeDasharray="6 6" pointerEvents="none" />
          <path d={`M${CX} ${CY - R}V${CY + R}`} stroke="#fff" strokeWidth={5} pointerEvents="none" />
          {/* bracket labels outside the plate */}
          <path d={arc(182, 358, 162)} fill="none" stroke="#FF8066" strokeWidth={4} strokeLinecap="round" />
          <text x={4} y={CY + 184} className="plate-bracket">
            Left half: ½ (50%)
          </text>
          <text x={4} y={CY + 200} className="plate-bracket small">
            vegetables and fruits together
          </text>
          <path d={arc(2, 178, 162)} fill="none" stroke="#9B7BF5" strokeWidth={4} strokeLinecap="round" />
          <text x={CX + 18} y={CY + 184} className="plate-bracket">
            Right half: ½ (50%)
          </text>
          <text x={CX + 18} y={CY + 200} className="plate-bracket small">
            grains and protein share it
          </text>
          {/* dairy cup */}
          {(() => {
            const active = on === 'dairy';
            return (
              <g className={`plate-part cup ${active ? 'is-on' : ''} ${on && !active ? 'is-dim' : ''}`} role="button" tabIndex={0} aria-pressed={active} aria-label="Dairy and soy, a cup beside the plate, in smaller amounts" onClick={() => pick('dairy')} onKeyDown={keys('dairy')}>
                <path d="M350 40h66l-7 76a6 6 0 0 1-6 5h-40a6 6 0 0 1-6-5Z" fill="#fff" stroke="#DCE6F5" strokeWidth={4} />
                <path d="M353.500 62h59l-5.200 52a5 5 0 0 1-5 4H363.700a5 5 0 0 1-5-4Z" fill={GROUP_INFO.dairy.color} />
                <text x={383} y={136} textAnchor="middle" className="plate-label">
                  Dairy
                </text>
                <text x={383} y={152} textAnchor="middle" className="plate-share">
                  smaller amounts
                </text>
              </g>
            );
          })()}
          {/* water glass: information only */}
          <g aria-hidden="true">
            <path d="M362 200h42l-5 58a5 5 0 0 1-5 4h-22a5 5 0 0 1-5-4Z" fill="#E8F3FF" stroke="#BCD6F5" strokeWidth={3} />
            <path d="M364.500 222h37l-3.400 34a4 4 0 0 1-4 3.400H371.900a4 4 0 0 1-4-3.400Z" fill="#9ED0FF" />
          </g>
          <text x={383} y={282} textAnchor="middle" className="plate-label">
            Water
          </text>
          <text x={383} y={298} textAnchor="middle" className="plate-share">
            drink of choice
          </text>
          {/* Daily water from drinks (Dietary Reference Intakes: 1.2 L ages 4–8; 1.6–1.8 L ages 9–13). Food adds more. */}
          <text x={383} y={318} textAnchor="middle" className="plate-share plate-water">
            Ages 4–8: about 5 cups
          </text>
          <text x={383} y={334} textAnchor="middle" className="plate-share plate-water">
            Ages 9–13: about 7–8 cups
          </text>
          <text x={383} y={350} textAnchor="middle" className="plate-share">
            of drinks a day, plus food
          </text>
        </svg>
        <div className="plate-side">
          {info && on ? (
            <div className="callout" key={on} style={{ ['--tone' as string]: GROUP_INFO[on].color }} aria-live="polite">
              <b className="callout-title">{GROUP_INFO[on].name}</b>
              <span className="callout-foods">
                {info.foods.map((f) => (
                  <span key={f} className="callout-food">
                    <FoodArt id={f} size={52} />
                    <small>{getFood(f).name}</small>
                  </span>
                ))}
              </span>
              <span>{info.text}</span>
            </div>
          ) : (
            <div className="callout is-empty">
              <Icon id="star" size={22} /> Tap a part of the plate, or the cup.
            </div>
          )}
          <p className="plate-note">
            <Icon id="info" size={18} /> {screen.note}
          </p>
          <span className="seen-dots" aria-label={`${seen.length} of 5 groups explored`}>
            {(['fruit', 'vegetable', 'grain', 'protein', 'dairy'] as FoodGroup[]).map((g) => (
              <i key={g} className={seen.includes(g) ? 'is-on' : ''} style={{ ['--c' as string]: GROUP_INFO[g].color }} />
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}
