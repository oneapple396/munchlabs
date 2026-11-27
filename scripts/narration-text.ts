/** Lists every fixed narration sentence as JSON. Run: npx vite-node scripts/narration-text.ts > texts.json */
import { narrationTexts } from '../src/narration/texts';

process.stdout.write(JSON.stringify(narrationTexts(), null, 1));
