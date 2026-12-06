import { useEffect, useRef, useState, type ReactNode } from 'react';
import { FoodArt } from '../art/foodArt';
import { Icon } from '../art/icons';
import { GROUP_INFO } from '../foods/foods';
import type { FoodGroup } from '../foods/types';
import { narrator, useNarration } from '../narration/narration';
import { store, useProgress } from '../progress/store';
import { setSoundEnabled } from '../audio/sound';

type Tone = 'blue' | 'mint' | 'coral' | 'violet' | 'plain';

export function Button({ children, onClick, href, tone = 'blue', icon, iconAfter, big, className, disabled, label }: { children: ReactNode; onClick?: () => void; href?: string; tone?: Tone; icon?: string; iconAfter?: string; big?: boolean; className?: string; disabled?: boolean; label?: string }) {
  const cls = `btn btn-${tone} ${big ? 'btn-big' : ''} ${className ?? ''}`;
  const inner = (
    <>
      {icon && <Icon id={icon} />}
      <span>{children}</span>
      {iconAfter && <Icon id={iconAfter} />}
    </>
  );
  return href ? (
    <a className={cls} href={href} aria-label={label}>
      {inner}
    </a>
  ) : (
    <button type="button" className={cls} onClick={onClick} disabled={disabled} aria-label={label}>
      {inner}
    </button>
  );
}

export function IconButton({ icon, label, onClick, href, className, pressed }: { icon: string; label: string; onClick?: () => void; href?: string; className?: string; pressed?: boolean }) {
  const cls = `icon-btn ${className ?? ''}`;
  return href ? (
    <a className={cls} href={href} aria-label={label} title={label}>
      <Icon id={icon} />
    </a>
  ) : (
    <button type="button" className={cls} onClick={onClick} aria-label={label} title={label} aria-pressed={pressed}>
      <Icon id={icon} />
    </button>
  );
}

/** The one Sound switch: off silences everything (sound effects and the reading voice) at once, on brings both back. */
export function SoundToggle({ className }: { className?: string }) {
  const on = useProgress().settings.sound;
  return (
    <button
      type="button"
      className={`icon-btn sound-toggle ${className ?? ''}`}
      aria-pressed={on}
      aria-label={on ? 'Sound is on' : 'Sound is off'}
      title={on ? 'Sound is on: tap to turn all sound off' : 'Sound is off: tap to turn sound on'}
      onClick={() => setSound(!on)}
    >
      <Icon id={on ? 'speak' : 'mute'} />
    </button>
  );
}
/** Switches sound right away (not only after the next render), so a tap is heard or silenced at once. */
export function setSound(on: boolean) {
  setSoundEnabled(on);
  narrator.setMuted(!on);
  store.setSound(on);
}

/**
 * Play, stop and replay reading for one piece of text. With `auto` (lessons), it also controls reading aloud by
 * itself: while that is on, each new screen is read as soon as it opens and a Mute button shows; Mute stops the voice
 * and keeps new screens quiet, until Listen is pressed again, which turns reading by itself back on.
 */
export function Listen({ text, compact, auto }: { text: string; compact?: boolean; auto?: boolean }) {
  const { available, speaking, text: current } = useNarration();
  const autoOn = useProgress().settings.autoRead;
  const [played, setPlayed] = useState(false);
  useEffect(() => setPlayed(false), [text]);
  const mine = speaking && current === text;
  if (!available)
    return (
      <span className="listen-off" role="note">
        <Icon id="mute" size={18} /> {compact ? 'No voice' : 'No reading voice on this device'}
      </span>
    );
  const play = () => {
    // Pressing Listen while sound is off means "I want to hear this": sound comes back on.
    if (narrator.isMuted()) setSound(true);
    if (auto) store.setAutoRead(true);
    narrator.speak(text);
    setPlayed(true);
  };
  return (
    <span className="listen">
      <button type="button" className="listen-btn" onClick={play} title={auto && !autoOn ? 'Read this screen, and read the next screens by themselves again' : undefined}>
        <Icon id={mine || played ? 'replay' : 'speak'} size={22} /> {mine ? 'Read again' : played ? 'Listen again' : 'Listen'}
      </button>
      {auto ? (
        autoOn && (
          <button
            type="button"
            className="listen-btn is-mute"
            aria-label="Mute"
            title="Stop reading out loud. New screens stay quiet until you press Listen."
            onClick={() => {
              narrator.stop();
              store.setAutoRead(false);
            }}
          >
            <Icon id="mute" size={22} /> Mute
          </button>
        )
      ) : mine && (
        <button type="button" className="listen-btn" onClick={() => narrator.stop()}>
          <Icon id="stop" size={22} /> Stop
        </button>
      )}
    </span>
  );
}

const GROUP_ICON: Record<FoodGroup, string> = { fruit: 'apple', vegetable: 'carrot', grain: 'bread', protein: 'egg', dairy: 'milk' };

export function GroupBadge({ group, on = true, size = 46, name = true }: { group: FoodGroup; on?: boolean; size?: number; name?: boolean }) {
  const info = GROUP_INFO[group];
  return (
    <span className={`group-badge ${on ? 'is-on' : ''}`} style={{ ['--g' as string]: info.color, ['--gd' as string]: info.deep }}>
      <span className="group-dot" style={{ width: size, height: size }}>
        <FoodArt id={GROUP_ICON[group]} size={size * 0.7} shadow={false} />
        {on && (
          <span className="group-check">
            <Icon id="check" size={14} />
          </span>
        )}
      </span>
      {name && <span className="group-name">{info.name}</span>}
      <span className="sr-only">{on ? `${info.name}: on the plate` : `${info.name}: not yet`}</span>
    </span>
  );
}

export function Dialog({ title, onClose, children, className }: { title: string; onClose: () => void; children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    box.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close.current();
      if (e.key !== 'Tab' || !box.current) return;
      const stops = [...box.current.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input, textarea')];
      const first = stops[0];
      const last = stops[stops.length - 1];
      if (!first || !last) return;
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === box.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      before?.focus?.();
    };
  }, []);
  return (
    <div className="dialog-veil" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`dialog ${className ?? ''}`} role="dialog" aria-modal="true" aria-label={title} ref={box} tabIndex={-1}>
        <IconButton icon="close" label="Close" className="dialog-close" onClick={onClose} />
        {children}
      </div>
    </div>
  );
}

const QUERY = '(prefers-reduced-motion: reduce)';
export const prefersReducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.(QUERY).matches;
/** A short burst of shapes. Decorative; CSS hides it with reduced motion. */
export const Burst = ({ show }: { show: boolean }) =>
  show ? (
    <span className="burst" aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => (
        <i key={i} style={{ ['--a' as string]: `${i * 25.7}deg`, ['--c' as string]: ['#4385F5', '#48C78E', '#FFD166', '#FF8066', '#9B7BF5'][i % 5], ['--d' as string]: `${80 + ((i * 37) % 60)}px` }} />
      ))}
    </span>
  ) : null;
