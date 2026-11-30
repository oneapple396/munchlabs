// Development: compares Pip's current look with cleaner, more minimal versions (docs/pip/looks.html + looks.png).
// Run: npx vite-node scripts/pip-looks.tsx
import { readFileSync, writeFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { FACE_LABEL, PipConcept, type PipFace, type PipLook } from '../src/art/pipFoods';

const motion = readFileSync('src/styles/pip-motion.css', 'utf8');
const LOOKS: { look: PipLook; name: string; about: string }[] = [
  { look: 'detailed', name: 'A · Today', about: 'What is live now: two-tone light and shade, blue irises, lid lines, eye sockets, goggles with a strap, highlights on hands and shoes.' },
  { look: 'clean', name: 'B · Clean', about: 'Same Pip, about half the shapes: one soft shade, one shine, solid dark pupils, small goggles without the strap, no texture lines.' },
  { look: 'minimal', name: 'C · Minimal', about: 'Clean, and the goggles go too: just the apple, the face and the limbs. The simplest Pip that still feels like a character.' },
];
const FACES: PipFace[] = ['neutral', 'happy', 'think', 'encourage', 'concern', 'celebrate', 'wave'];

function Row({ look, name, about }: (typeof LOOKS)[number]) {
  return (
    <section className="row">
      <div className="hero">
        <PipConcept food="apple" look={look} size={200} square animate />
      </div>
      <div className="body">
        <h2>{name}</h2>
        <p>{about}</p>
        <div className="faces">
          {FACES.map((f) => (
            <figure key={f}>
              <PipConcept food="apple" look={look} face={f} size={88} square animate />
              <figcaption>{FACE_LABEL[f]}</figcaption>
            </figure>
          ))}
        </div>
        <div className="small">
          <span className="chip cream">
            <PipConcept food="apple" look={look} size={24} square />
            <PipConcept food="apple" look={look} size={32} square />
            <PipConcept food="apple" look={look} size={48} square />
          </span>
          <span className="chip green">
            <PipConcept food="apple" look={look} size={32} square />
            <PipConcept food="apple" look={look} size={48} square />
          </span>
          <span className="card">
            <PipConcept food="apple" look={look} face="curious" size={56} square />
            <span>
              <small>Pip · your learning guide</small>
              <b>Pip has a challenge for you!</b>
            </span>
          </span>
        </div>
      </div>
    </section>
  );
}

const css = `
*{box-sizing:border-box}
body{margin:0;background:#FFF7E3;color:#22283A;font:500 15px/1.45 'Plus Jakarta Sans',system-ui,sans-serif}
#looks{width:1280px;margin:0 auto;padding:32px}
h1,h2{font-family:Outfit,system-ui,sans-serif;margin:0}
h1{font-size:36px}
.lead{margin:6px 0 20px;color:#5b5345;max-width:860px}
.row{display:grid;grid-template-columns:240px 1fr;gap:22px;align-items:center;background:#fff;border:2px solid #F1DFBA;border-radius:24px;box-shadow:0 5px 0 #F1DFBA;padding:18px 22px;margin-bottom:18px}
.hero{display:grid;place-items:center;height:240px;border-radius:18px;background:radial-gradient(circle at 50% 40%,#fff 0 45%,#FFF1CF 100%)}
.body h2{font-size:24px}
.body p{margin:4px 0 8px;color:#5b5345;font-size:14px}
.faces{display:flex;gap:4px;padding:8px;border-radius:16px;background:#FFF7E3}
figure{margin:0;display:grid;justify-items:center}
figcaption{font-weight:700;font-size:11.5px;color:#5b5345}
.small{display:flex;gap:10px;align-items:center;margin-top:10px}
.chip{display:inline-flex;align-items:flex-end;gap:8px;padding:6px 10px;border-radius:14px}
.cream{background:#FFF7E3}
.green{background:#58CC02;box-shadow:0 4px 0 #46A302}
.card{display:inline-flex;gap:8px;align-items:center;padding:6px 14px 6px 8px;border:2px solid #58CC02;border-radius:16px;background:linear-gradient(105deg,#fff 0%,#E3F8CF 100%);box-shadow:0 4px 0 #46A302}
.card small{display:block;font-weight:800;font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:#357D00}
.card b{font-family:Outfit,system-ui;font-size:16px}
${motion}`;

const body = renderToStaticMarkup(
  <main id="looks">
    <h1>Pip, simplified</h1>
    <p className="lead">The same green apple Pip at three levels of detail. Proportions, colours, expressions and motion stay the same; only the number of shapes changes.</p>
    {LOOKS.map((l) => (
      <Row key={l.look} {...l} />
    ))}
  </main>,
);
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Pip, simplified</title>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@600;700&family=Plus+Jakarta+Sans:wght@500;700;800&display=swap" rel="stylesheet">
<style>${css}</style></head><body>${body}</body></html>`;
writeFileSync('docs/pip/looks.html', html);
writeFileSync('docs/pip/looks-still.html', html.replace('</style>', '.pipf,.pipf *{animation:none!important}</style>'));
console.log('docs/pip/looks.html');
