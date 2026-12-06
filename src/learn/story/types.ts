/**
 * A lesson's story page: a real experiment a scientist did, or a short story, told in 3 or 4 parts. Each part has
 * words (read aloud, one part at a time) and a little animated scene on the story stage that matches them.
 * Positions are percentages of the stage: x from the left, y from the top, both to the centre of a thing; sizes are a
 * percentage of the stage's width.
 */
export type Setting = 'lab' | 'ship' | 'kitchen' | 'farm' | 'school' | 'body' | 'world' | 'night' | 'party' | 'field' | 'store' | 'hospital';

/** Simple movements that play when a part opens (and loop for the ones that keep going). */
export type Move = 'in-left' | 'in-right' | 'drop' | 'bounce' | 'wobble' | 'pulse' | 'grow' | 'float' | 'shake' | 'spin' | 'walk' | 'fade' | 'shrink' | 'glow' | 'tilt' | 'none';

/**
 * Who or what is on the stage. `art` is a lesson picture name (see Picture), or a person:
 * `person:<look>` with look from PEOPLE in Person.tsx, or a buddy: `buddy:<who>:<mood>:<pose>`, or `pip:<expression>`.
 */
export type Actor = { art: string; x: number; y: number; size?: number; move?: Move; delay?: number; label?: string; flip?: boolean };

export type Fx =
  | { kind: 'arrow'; from: [number, number]; to: [number, number]; label?: string; color?: string }
  | { kind: 'flow'; from: [number, number]; to: [number, number]; color?: string }
  | { kind: 'sparkle' | 'bubbles' | 'steam' | 'drops' | 'zzz' | 'hearts' | 'ring' | 'heat'; x: number; y: number; color?: string }
  | { kind: 'bars'; x: number; y: number; w?: number; h?: number; bars: { label: string; value: number; color: string }[] }
  | { kind: 'say'; x: number; y: number; text: string }
  | { kind: 'tag'; x: number; y: number; text: string; color?: string };

export type Beat = { head: string; text: string; setting: Setting; actors: Actor[]; fx?: Fx[] };

export type StoryTag = 'Real experiment' | 'Science story' | 'Story time' | 'Try it with a grown-up';

export type StoryScreen = { kind: 'story'; title: string; tag: StoryTag; when?: string; beats: Beat[] };
