import { labelled } from '../speech';
import { SCENES } from './scenes';

/** Every tip a live diagram can read aloud, for the narration clips. */
export const LIVE_TIPS = () => Object.values(SCENES).flatMap((s) => Object.values(s.tips).map((t) => labelled(t.name, t.text)));
