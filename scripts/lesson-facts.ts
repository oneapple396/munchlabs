// Writes api/_lib/lesson-facts.json: what Ask Pip may use for each lesson. Run: npm run pip:facts
import fs from 'node:fs';
import path from 'node:path';
import { lessonFacts } from '../src/learn/lessonFacts';

const out = path.resolve(import.meta.dirname ?? '.', '../api/_lib/lesson-facts.json');
const facts = lessonFacts();
fs.writeFileSync(out, JSON.stringify(facts) + '\n');
console.log(`Wrote ${Object.keys(facts).length} lessons to ${path.relative(process.cwd(), out)}`);
