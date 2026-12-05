// Writes api/_lib/kitchen-catalog.json from the Kitchen's kid-safe recipes. Run: npm run kitchen:catalog
import fs from 'node:fs';
import path from 'node:path';
import { kitchenCatalog } from '../src/kitchen/catalog';

const out = path.resolve(import.meta.dirname ?? '.', '../api/_lib/kitchen-catalog.json');
fs.writeFileSync(out, JSON.stringify(kitchenCatalog()) + '\n');
console.log(`Wrote ${kitchenCatalog().length} recipes to ${path.relative(process.cwd(), out)}`);
