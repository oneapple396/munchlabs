import { useEffect, useRef, useState } from 'react';
import { Pip } from '../art/Pip';
import { Icon } from '../art/icons';
import { Logo } from '../brand/Logo';
import { BRAND } from '../brand/brand';
import { play } from '../audio/sound';
import { cleanName, NAME_MAX, setFirstName, skipName } from './name';

/** The first screen on a new device: Pip asks for the child's first name (or they skip). */
export function Welcome() {
  const [raw, setRaw] = useState('');
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => box.current?.focus(), []);
  const name = cleanName(raw);
  return (
    <main className="welcome">
      <div className="welcome-card">
        <div className="welcome-brand">
          <Logo size={44} />
          <b>{BRAND.name}</b>
        </div>
        <Pip expression="wave" motion="idle" size={130} />
        <h1>Hi! I’m Pip.</h1>
        <p className="welcome-ask">What’s your first name?</p>
        <form
          className="welcome-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name) return;
            play('right');
            setFirstName(name);
          }}
        >
          <label htmlFor="welcome-name" className="sr-only">
            Your first name
          </label>
          <input
            id="welcome-name"
            ref={box}
            value={raw}
            maxLength={NAME_MAX + 5}
            autoComplete="off"
            autoCapitalize="words"
            spellCheck={false}
            placeholder="First name"
            onChange={(e) => setRaw(e.target.value)}
          />
          <button type="submit" className="btn btn-mint btn-big" disabled={!name}>
            <span>{name ? `I’m ${name}!` : 'Let’s go!'}</span>
            <Icon id="next" />
          </button>
        </form>
        <p className="welcome-privacy">
          <Icon id="lock" size={16} /> Just your first name. It stays on this device and is never sent anywhere.
        </p>
        <button type="button" className="welcome-skip" onClick={skipName}>
          Skip for now
        </button>
      </div>
    </main>
  );
}
