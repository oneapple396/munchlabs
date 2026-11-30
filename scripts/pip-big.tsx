// Development: large renders for close inspection (docs/pip/big.html). Usage: pip-big.tsx [food] [faces...]
import { writeFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { PIP_FOODS, PipConcept, type PipFace, type PipFood } from '../src/art/pipFoods';

const [food, ...faces] = process.argv.slice(2);
const items = food && food !== 'all' ? (faces.length ? faces : ['neutral']).map((x) => [food as PipFood, x as PipFace] as const) : PIP_FOODS.map((f) => [f, (faces[0] ?? 'neutral') as PipFace] as const);
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#FFF7E3}#big{display:flex;flex-wrap:wrap;width:1200px}</style><div id="big">${renderToStaticMarkup(<>{items.map(([f, x], i) => <PipConcept key={i} food={f} face={x} size={390} />)}</>)}</div>`;
writeFileSync('docs/pip/big.html', html);
