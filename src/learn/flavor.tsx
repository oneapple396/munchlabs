import { useEffect, useState } from 'react';
import { play } from '../audio/sound';
import { FoodArt } from '../art/foodArt';
import { Picture } from '../art/propArt';
import { getFood } from '../foods/foods';
import type { Controller } from './screens';
import type { Screen } from './types';

/**
 * How flavor works: taste cells on the tongue send one part, aromas rising from the back of the mouth to the nose
 * send another, and the brain puts them together with texture and temperature. Pinching the nose shuts off the
 * aroma path, so the same food is "just sweet". A simplified, qualitative picture (no amounts are implied).
 */
export function Flavor({ screen, ctl }: { screen: Extract<Screen, { kind: 'flavor' }>; ctl: Controller }) {
  const [blocked, setBlocked] = useState(false);
  const [tried, setTried] = useState<{ open: boolean; shut: boolean }>({ open: true, shut: false });
  const both = tried.open && tried.shut;
  useEffect(() => {
    ctl.setAction({ label: both ? 'Continue' : 'Pinch the nose to compare', enabled: both, run: () => ctl.next() });
  }, [ctl, both]);
  const toggle = () => {
    play(blocked ? 'pop' : 'flip');
    const next = !blocked;
    setBlocked(next);
    setTried((t) => ({ open: t.open || !next, shut: t.shut || next }));
    ctl.say(next ? screen.blocked : screen.open);
  };
  const name = getFood(screen.food).name.toLowerCase();
  return (
    <div className="screen diagram-screen">
      <header className="screen-head">
        <h1 tabIndex={-1} className="screen-title">
          {screen.title}
        </h1>
        <p className="screen-sub">{screen.prompt}</p>
      </header>
      <figure className={`flavor ${blocked ? 'is-blocked' : ''}`} aria-label={`Flavor of ${name}: ${blocked ? screen.blocked : screen.open}`}>
        <div className="flavor-food">
          <FoodArt id={screen.food} size={84} />
        </div>
        <ol className="flavor-paths">
          <li className="flavor-part">
            <span className="flavor-label">Tongue</span>
            <span className="flavor-icon">
              <Picture id="mouth" size={54} />
            </span>
            <span className="flavor-signal is-on">Taste: {screen.taste}</span>
            <span className="flavor-note">Taste cells in taste buds detect sweet, salty, sour, bitter and umami.</span>
          </li>
          <li className={`flavor-part ${blocked ? 'is-off' : ''}`}>
            <span className="flavor-label">Nose</span>
            <span className="flavor-icon">
              <Picture id="lungs" size={54} />
              {blocked && <span className="flavor-x" aria-hidden="true" />}
            </span>
            <span className={`flavor-signal ${blocked ? '' : 'is-on'}`}>{blocked ? 'Smell: blocked' : `Smell: ${screen.aroma}`}</span>
            <span className="flavor-note">Chewing sends aromas up the back of the mouth into the nose.</span>
          </li>
          <li className="flavor-part brain">
            <span className="flavor-label">Brain</span>
            <span className="flavor-icon">
              <Picture id="brain" size={54} />
            </span>
            <span className="flavor-result">{blocked ? screen.blocked : screen.open}</span>
            <span className="flavor-note">The brain puts taste, smell, texture and temperature together into flavor.</span>
          </li>
        </ol>
        <figcaption>A simplified picture of how flavor works.</figcaption>
      </figure>
      <button type="button" className={`btn btn-big ${blocked ? 'btn-plain' : 'btn-violet'} flavor-toggle`} onClick={toggle} aria-pressed={blocked}>
        {blocked ? 'Let go of the nose' : 'Pinch the nose'}
      </button>
    </div>
  );
}
