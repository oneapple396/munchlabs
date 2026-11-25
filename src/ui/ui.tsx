import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { FoodArt } from '../art/foodArt';
import { Icon } from '../art/icons';
import { GROUP_INFO } from '../foods/foods';
import type { FoodGroup } from '../foods/types';
import { narrator, useNarration } from '../narration/narration';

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

/** Play, stop and replay reading for one piece of text. */
export function Listen({ text, compact }: { text: string; compact?: boolean }) {
  const { available, speaking, text: current } = useNarration();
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
    narrator.speak(text);
    setPlayed(true);
  };
  return (
    <span className="listen">
      <button type="button" className="listen-btn" onClick={play}>
        <Icon id={mine || played ? 'replay' : 'speak'} size={22} /> {mine ? 'Start over' : played ? 'Listen again' : 'Listen'}
      </button>
      {mine && (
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
export function useReducedMotion() {
  return useSyncExternalStore((fn) => {
    const m = window.matchMedia?.(QUERY);
    m?.addEventListener?.('change', fn);
    return () => m?.removeEventListener?.('change', fn);
  }, prefersReducedMotion);
}

/** Timers that are always cleared when the component goes away. With reduced motion they are short. */
export function useTimers() {
  const list = useRef(new Set<number>());
  useEffect(() => {
    const timers = list.current;
    return () => timers.forEach((t) => clearTimeout(t));
  }, []);
  return {
    after(ms: number, fn: () => void) {
      const t = window.setTimeout(
        () => {
          list.current.delete(t);
          fn();
        },
        prefersReducedMotion() ? Math.min(ms, 350) : ms,
      );
      list.current.add(t);
    },
    clear() {
      list.current.forEach((t) => clearTimeout(t));
      list.current.clear();
    },
  };
}

/** A short burst of shapes. Decorative; CSS hides it with reduced motion. */
export const Burst = ({ show }: { show: boolean }) =>
  show ? (
    <span className="burst" aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => (
        <i key={i} style={{ ['--a' as string]: `${i * 25.7}deg`, ['--c' as string]: ['#4385F5', '#48C78E', '#FFD166', '#FF8066', '#9B7BF5'][i % 5], ['--d' as string]: `${80 + ((i * 37) % 60)}px` }} />
      ))}
    </span>
  ) : null;
