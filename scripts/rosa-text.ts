/** Lists every sentence Chef Rosa says (her hello and every recipe as written) as JSON, for her clips. Run: npx vite-node scripts/rosa-text.ts > rosa.json */
import { rosaTexts } from '../src/narration/rosaTexts';

process.stdout.write(JSON.stringify(rosaTexts(), null, 1));
