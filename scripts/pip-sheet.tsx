// Development: renders every Pip concept in every expression to docs/pip/sheet.html (for checking the art).
import { writeFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { FACE_LABEL, PIP_FACES, PIP_FOODS, PipConcept } from '../src/art/pipFoods';

const rows = PIP_FOODS.map((f) => (
  <div className="row" key={f}>
    {PIP_FACES.map((x) => (
      <figure key={x}>
        <PipConcept food={f} face={x} size={110} />
        <figcaption>{FACE_LABEL[x]}</figcaption>
      </figure>
    ))}
  </div>
));
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#FFF7E3;font:600 12px system-ui}.row{display:flex;gap:4px;padding:6px}figure{margin:0;text-align:center}</style><div id="sheet">${renderToStaticMarkup(<>{rows}</>)}</div>`;
writeFileSync('docs/pip/sheet.html', html);
