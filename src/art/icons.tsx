import type { ReactNode } from 'react';

const ICONS: Record<string, ReactNode> = {
  knife: (
    <>
      <path d="M4 20L15 9l3 3c-2 4-6 7-11 8Z" fill="currentColor" />
      <path d="M15 9l3-3 2 2-3 3" />
    </>
  ),
  flame: <path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 0 2 1 3 2 3 0-3-1-5 1-8Z" fill="currentColor" />,
  pause: <path d="M8 5v14M16 5v14" />,
  lock: (
    <>
      <rect x={5} y={11} width={14} height={10} rx={2.5} />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  music: (
    <>
      <path d="M9 18V6l10-2v12" />
      <circle cx={6.5} cy={18} r={2.500} fill="currentColor" />
      <circle cx={16.5} cy={16} r={2.500} fill="currentColor" />
    </>
  ),
  'music-off': (
    <>
      <path d="M9 18V6l10-2v12" opacity={0.45} />
      <circle cx={6.5} cy={18} r={2.500} fill="currentColor" opacity={0.45} />
      <path d="M4 4l16 16" />
    </>
  ),
  'heart-icon': <path d="M12 20C5 15.500 3 12 4 8.500 5 5.500 9 5 12 8.500 15 5 19 5.500 20 8.500c1 3.500-1 7-8 11.500Z" fill="currentColor" />,
  next: <path d="M9 5l7 7-7 7" />,
  back: <path d="M15 5l-7 7 7 7" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  check: <path d="M5 13l5 5L19 7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  speak: (
    <>
      <path d="M4 10v4h4l5 4V6L8 10Z" fill="currentColor" />
      <path d="M16.500 9a4.500 4.500 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11" />
    </>
  ),
  mic: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
      <path d="M5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21M8.500 21h7" />
    </>
  ),
  camera: (
    <>
      <path d="M4 8h3l2-3h6l2 3h3v11H4Z" />
      <circle cx="12" cy="13" r="3.500" />
    </>
  ),
  robot: (
    <>
      <rect x="5" y="8" width="14" height="11" rx="3" />
      <path d="M12 4v4M9 13h.01M15 13h.01M9.500 16.500h5" />
      <circle cx="12" cy="3.500" r="1.200" fill="currentColor" />
    </>
  ),
  mute: (
    <>
      <path d="M4 10v4h4l5 4V6L8 10Z" fill="currentColor" />
      <path d="M17 10l4 4M21 10l-4 4" />
    </>
  ),
  stop: <rect x={6} y={6} width={12} height={12} rx={2.500} fill="currentColor" />,
  replay: (
    <>
      <path d="M5 12a7 7 0 1 0 2.500-5.300" />
      <path d="M8 2.500V7H3.500" />
    </>
  ),
  shuffle: <path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3" />,
  swap: <path d="M4 8h14l-4-4M20 16H6l4 4" />,
  trash: <path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13" />,
  info: (
    <>
      <circle cx={12} cy={12} r={9} />
      <path d="M12 11v6M12 7.500v.100" />
    </>
  ),
  star: <path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.8Z" />,
  book: <path d="M12 6C9 4 6 4 3.500 5v14C6 18 9 18 12 20c3-2 6-2 8.500-1V5C18 4 15 4 12 6Zm0 0v14" />,
  clock: (
    <>
      <circle cx={12} cy={12} r={8.5} />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  play: <path d="M8 5.5v13l10.5-6.5Z" />,
  pot: (
    <>
      <path d="M4 10h16v5.5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" />
      <path d="M2.5 10h19M9 6.5c0-1 .8-1.5 1.5-1.5h3c.7 0 1.5.5 1.5 1.5" />
    </>
  ),
  trail: (
    <>
      <path d="M5 20c0-4 6-4 6-8s-5-3-5-7M14 20h6" />
      <path d="M17 16V5l5 2.500-5 2.500" />
    </>
  ),
  /** An apple: the Adventure tab (food learning). */
  apple: (
    <>
      <path d="M12 7.5c-1.5-1-4-1.3-5.5.2C4.8 9.4 4.6 12.5 5.8 15.3 7 18.2 9 20.5 10.8 20c.6-.2.8-.4 1.2-.4s.6.2 1.2.4c1.8.5 3.8-1.8 5-4.7 1.2-2.8 1-5.9-.7-7.6-1.5-1.5-4-1.2-5.5-.2Z" />
      <path d="M12 7.5V5.5c0-1 .4-2 1.2-2.5M12.6 5.4c1.6 0 3.2-.9 3.9-2.6-1.7-.1-3.300.8-3.900 2.600Z" />
    </>
  ),
  arcade: (
    <>
      <rect x={3} y={8} width={18} height={11} rx={5.500} />
      <path d="M8 11.500v4M6 13.500h4" />
      <circle cx={16} cy={13.500} r={1.300} fill="currentColor" />
    </>
  ),
  eye: (
    <>
      <path d="M2.500 12C5 7.500 8.500 5.500 12 5.500s7 2 9.500 6.500c-2.500 4.500-6 6.500-9.500 6.500s-7-2-9.500-6.500Z" />
      <circle cx={12} cy={12} r={3} />
    </>
  ),
  question: (
    <>
      <path d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .6-1.500 1.300-1.500 2.500" />
      <path d="M12 18.500v.100" />
    </>
  ),
  bolt: <path d="M13 2.500L5 13.500h6l-1 8 8-11.500h-6Z" fill="currentColor" />,
  grow: <path d="M12 21V11M12 13C12 8 8 6 3.500 6.500 4 11 7.500 13.500 12 13ZM12 10c0-4 3.500-6.500 8.500-6C20 8.500 17 10.500 12 10Z" />,
  bone: <path d="M8 16l8-8M8 16c-2-1-4.500 0-4.500 2 0 1 .8 1.600 1.700 1.500C5.200 20.600 6 21 7 21c2 0 2.500-3 1-5ZM16 8c2 1 4.500 0 4.500-2 0-1-.8-1.600-1.700-1.500C18.800 3.400 18 3 17 3c-2 0-2.500 3-1 5Z" />,
  tummy: <path d="M9 3c0 4 1 5 1 7-4 1-6 4-5 7 1 4 6 5 10 3 4-1.800 5-6 4-9-1-2.500-4-3-6-2 0-2-1-3-1-6" />,
  skin: <path d="M12 20C5 15.500 3 12 4 8.500 5 5.500 9 5 12 8.500 15 5 19 5.500 20 8.500c1 3.500-1 7-8 11.500Z" />,
};

export type IconId = keyof typeof ICONS;

export function Icon({ id, size = 24 }: { id: string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2.600} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" data-icon={id}>
      {ICONS[id]}
    </svg>
  );
}
