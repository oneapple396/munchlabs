import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/**
 * One draggable button used everywhere. A tap (or Enter/Space) always works instead of dragging.
 * Drop areas are any element with a data-drop attribute.
 */
interface Props {
  label: string;
  onTap: () => void;
  onDrop?: (target: string | null, x: number, y: number) => void;
  ghost: ReactNode;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  pressed?: boolean;
  disabled?: boolean;
  /** The direction the surrounding list scrolls, so touch scrolling still works there. */
  scroll?: 'x' | 'y' | 'none';
  testId?: string;
}

const THRESHOLD = 8;

const targetAt = (x: number, y: number): Element | null => {
  if (!document.elementsFromPoint) return null;
  for (const el of document.elementsFromPoint(x, y)) {
    const hit = el.closest('[data-drop]');
    if (hit) return hit;
  }
  return null;
};

export function Draggable({ label, onTap, onDrop, ghost, children, className, style, pressed, disabled, scroll = 'none', testId }: Props) {
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const dragged = useRef(false);
  const over = useRef<Element | null>(null);
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);

  const clearOver = () => {
    over.current?.removeAttribute('data-over');
    over.current = null;
  };
  useEffect(() => clearOver, []);

  const end = () => {
    start.current = null;
    clearOver();
    setAt(null);
  };

  return (
    <>
      <button
        type="button"
        className={`drag ${at ? 'is-dragging' : ''} ${className ?? ''}`}
        style={{ ...style, touchAction: scroll === 'x' ? 'pan-x' : scroll === 'y' ? 'pan-y' : 'none' }}
        aria-label={label}
        aria-pressed={pressed}
        aria-disabled={disabled || undefined}
        data-testid={testId}
        onPointerDown={(e) => {
          if (disabled || !onDrop || e.button !== 0) return;
          start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
          dragged.current = false;
          // Capture now, so even a very quick flick keeps sending its moves here.
          e.currentTarget.setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => {
          const s = start.current;
          if (!s || s.id !== e.pointerId) return;
          if (!dragged.current) {
            if (Math.hypot(e.clientX - s.x, e.clientY - s.y) < THRESHOLD) return;
            dragged.current = true;
          }
          setAt({ x: e.clientX, y: e.clientY });
          const hit = targetAt(e.clientX, e.clientY);
          if (hit !== over.current) {
            clearOver();
            over.current = hit;
            hit?.setAttribute('data-over', '');
          }
        }}
        onPointerUp={(e) => {
          const s = start.current;
          if (!s || s.id !== e.pointerId) return;
          if (dragged.current) onDrop?.(targetAt(e.clientX, e.clientY)?.getAttribute('data-drop') ?? null, e.clientX, e.clientY);
          end();
        }}
        onPointerCancel={end}
        onClick={() => {
          if (dragged.current) {
            dragged.current = false;
            return;
          }
          if (!disabled) onTap();
        }}
        onKeyDown={() => {
          dragged.current = false;
        }}
      >
        {children}
      </button>
      {at &&
        createPortal(
          <div className="drag-ghost" style={{ left: at.x, top: at.y }} aria-hidden="true">
            {ghost}
          </div>,
          document.body,
        )}
    </>
  );
}
