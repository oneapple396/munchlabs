import type { Cue } from '../audio/sound';
import type { CookStep, Scene } from '../nourish/kitchen/scene/schema';
import { KID_SAFETY } from './kidKitchen';

/**
 * Kitchen sounds for the cooking guide's animated pictures, made from the Restaurant Rush café sounds (chop, sizzle,
 * toss, stir, splash, timer ding). Each beat is a moment in one loop of a scene (0 to 1) and the cue to play there.
 * Knife beats land exactly when the knife touches the board in SceneView's Knife (each stroke comes down at 58 %).
 */
export type Beat = { at: number; cue: Cue };

export function beatsFor(scene: Scene): Beat[] {
  switch (scene.action) {
    case 'slice':
    case 'dice':
    case 'chop': {
      const halves = scene.items[0]?.to === 'halved';
      const cuts = halves ? 1 : scene.action === 'dice' ? 7 : scene.action === 'chop' ? 8 : 6;
      return Array.from({ length: cuts }, (_, k) => ({ at: 0.07 + ((k + 0.58) / cuts) * 0.71, cue: k === cuts - 1 ? 'chop-done' : 'chop' }));
    }
    case 'grate':
      return [0.2, 0.32, 0.44, 0.56, 0.68].map((at) => ({ at, cue: 'flip' }));
    case 'crack':
      return [
        { at: 0.4, cue: 'chop' },
        { at: 0.58, cue: 'splash' },
      ];
    case 'pour':
    case 'drain':
      return [{ at: 0.25, cue: 'splash' }];
    case 'add':
    case 'transfer':
    case 'dip':
    case 'spread':
    case 'wrap':
      return [{ at: 0.5, cue: 'pop' }];
    case 'sprinkle':
      return [0.3, 0.55].map((at) => ({ at, cue: 'crackle' }));
    case 'stir':
    case 'whisk':
    case 'mash':
      return [0.2, 0.55].map((at) => ({ at, cue: 'stir' }));
    case 'blend':
      return [0.15, 0.4, 0.65].map((at) => ({ at, cue: 'whoosh' }));
    case 'flip':
      return [{ at: 0.4, cue: 'toss' }];
    case 'cook':
    case 'toast':
      return [
        { at: 0.08, cue: 'sizzle-start' },
        { at: 0.45, cue: 'crackle' },
        { at: 0.75, cue: 'crackle' },
      ];
    case 'simmer':
      return [0.3, 0.7].map((at) => ({ at, cue: 'stir' }));
    case 'bake':
    case 'microwave':
      return [{ at: 0.9, cue: 'cooked' }];
    case 'preheat':
      return [{ at: 0.9, cue: 'ding' }];
    default:
      return [];
  }
}

/** The beats passed when one loop's clock moves from `from` to `to` (a loop that wrapped round counts both ends). */
export function beatsBetween(beats: Beat[], from: number, to: number): Beat[] {
  if (to >= from) return beats.filter((b) => b.at > from && b.at <= to);
  return beats.filter((b) => b.at > from || b.at <= to);
}

/** What is read aloud for one cooking step: the words, what to look for, and the safety notes. */
export function stepSpeech(step: CookStep): string {
  const grownUp = step.safety.find((n) => n.adult);
  const careful = step.safety.filter((n) => !n.adult).map((n) => KID_SAFETY[n.kind]);
  return [step.text, step.lookFor ? `Look for: ${step.lookFor}` : '', ...careful, grownUp ? `Grown-up step. ${KID_SAFETY[grownUp.kind]}` : '']
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => (/[.!?]$/.test(s) ? s : `${s}.`))
    .join(' ');
}
