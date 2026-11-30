// Development: the Pip identity board (docs/pip/board.html), rendered from the real SVG components.
// Run: npx vite-node scripts/pip-board.tsx
import { readFileSync, writeFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { FACE_LABEL, PIP_FACES, PIP_FOODS, PipConcept, pipFoodName, type PipFood } from '../src/art/pipFoods';
import { BRAND } from '../src/brand/brand';
import { practiceLesson } from '../src/learn/practice';

const motion = readFileSync('src/styles/pip-motion.css', 'utf8');

/** The real practice suggestion text Pip shows (from the coach), for "only animals have protein". */
const practiceTitle = practiceLesson('protein-only-animals').title;
const NUDGE = {
  eyebrow: 'Pip · your learning guide',
  title: 'Pip has a challenge for you!',
  body: `“${practiceTitle}”: a short challenge with a new way to look at it. Lots of people mix this one up.`,
  why: 'two of your answers matched the same common mix-up.',
};

const NOTES: Record<PipFood, { why: string; plus: string; watch: string; swatch: string[] }> = {
  apple: {
    why: 'The simplest food shape there is: two lobes, a stem and one leaf. A yellow-leaning lime, so it does not melt into the brand green.',
    plus: 'Strongest silhouette at every size; the leaf and stem read even at 24 px.',
    watch: 'Still a green character on a green brand: on green buttons it needs its darker edge.',
    swatch: ['#E9FA8C', '#AEDD24', '#5E9A0C', '#23A455'],
  },
  carrot: {
    why: 'A tall, tapering shape with a leafy top: instantly a carrot, and the leaves move like hair.',
    plus: 'Very recognisable; the leaves give lively motion in jumps and waves.',
    watch: 'The face sits in a narrow area, so expressions are smaller. Same orange family as Unit 1.',
    swatch: ['#FFC278', '#FF8A1C', '#C8510A', '#2E9E45'],
  },
  strawberry: {
    why: 'A rounded heart shape with seeds and a leafy cap. Red stands well apart from every green in the interface.',
    plus: 'The most contrast against the brand; the leafy cap reads at small sizes.',
    watch: 'Red is also the usual colour for errors, and the seeds add detail to keep clear of the face.',
    swatch: ['#FF8F98', '#F2273F', '#A80F24', '#FFD45E'],
  },
  pea: {
    why: 'One round pea with the curly tendril that pea plants climb with. The simplest body of all six.',
    plus: 'The roundest, most squashable shape: the best for bouncy animation.',
    watch: 'A single pea is the hardest food to recognise without its pod, and it is the closest to the brand green.',
    swatch: ['#D2F79E', '#7FD43C', '#3A8F1A', '#2E8A3E'],
  },
  orange: {
    why: 'A round orange with a peel texture, a short stem and a leaf. Warm and cheerful next to the cream background.',
    plus: 'Friendly, big face area; very readable expressions.',
    watch: 'At small sizes it can read as a plain ball. Close in colour to the carrot and to Unit 1.',
    swatch: ['#FFD27A', '#FF9F1A', '#D96500', '#23A455'],
  },
  broccoli: {
    why: 'A floret crown that works like hair, on a pale stalk body. The most character-like silhouette.',
    plus: 'Distinctive and funny; the crown gives Pip a hairstyle no other food has.',
    watch: 'The most detailed of the six: the face is smaller and the crown gets busy at 24 px.',
    swatch: ['#6CD15E', '#2FA445', '#1C7A33', '#A7DF6A'],
  },
};

function Concept({ food, n }: { food: PipFood; n: number }) {
  const note = NOTES[food];
  return (
    <section className="concept">
      <header className="concept-head">
        <span className="concept-n">{n}</span>
        <h2>{pipFoodName(food)}</h2>
        <span className="swatches">
          {note.swatch.map((c) => (
            <i key={c} style={{ background: c }} />
          ))}
        </span>
      </header>
      <div className="concept-top">
        <div className="hero">
          <PipConcept food={food} face="neutral" size={190} animate label={`Pip as a ${pipFoodName(food).toLowerCase()}`} />
        </div>
        <div className="side">
          <p className="why">{note.why}</p>
          <div className="sizes">
            <div className="size-row on-cream">
              <PipConcept food={food} size={24} />
              <PipConcept food={food} size={32} />
              <PipConcept food={food} size={48} />
              <small>24 · 32 · 48 px</small>
            </div>
            <div className="size-row on-green">
              <PipConcept food={food} size={32} />
              <PipConcept food={food} size={48} />
              <small>on brand green</small>
            </div>
          </div>
          <div className="nogoggles">
            <PipConcept food={food} face="happy" size={64} goggles={false} />
            <small>without the lab goggles</small>
          </div>
        </div>
      </div>
      <div className="faces">
        {(['neutral', 'happy', 'think', 'celebrate'] as const).map((f) => (
          <figure key={f}>
            <PipConcept food={food} face={f} size={96} animate />
            <figcaption>{FACE_LABEL[f]}</figcaption>
          </figure>
        ))}
      </div>
      <div className="card">
        <PipConcept food={food} face="curious" size={72} animate />
        <div>
          <p className="card-eyebrow">{NUDGE.eyebrow}</p>
          <h3>{NUDGE.title}</h3>
          <p>{NUDGE.body}</p>
          <p className="card-why">
            <b>Why Pip suggests this:</b> {NUDGE.why[0]!.toUpperCase() + NUDGE.why.slice(1)}
          </p>
          <span className="card-btn">Try the challenge</span>
          <span className="card-later">Not now</span>
        </div>
      </div>
      <dl className="notes">
        <dt>Works well</dt>
        <dd>{note.plus}</dd>
        <dt>Watch out</dt>
        <dd>{note.watch}</dd>
      </dl>
    </section>
  );
}

function Board() {
  return (
    <main id="board">
      <header className="board-head">
        <p className="kicker">{BRAND.name} · Pip identity study</p>
        <h1>Six food Pips, side by side</h1>
        <p className="lead">
          All six share one rig: the same big eyes, brows, mouths, stubby arms and legs, ten expressions and the same small lab goggles (a nod to the
          “Labs” in the name). Only the food changes, so the comparison is fair. Every drawing on this page is the real SVG component, not a mock-up;
          the large ones are animated.
        </p>
      </header>
      <div className="grid">
        {PIP_FOODS.map((f, i) => (
          <Concept key={f} food={f} n={i + 1} />
        ))}
      </div>
      <section className="sheet">
        <h2>Every expression</h2>
        <p className="lead">The ten expressions Pip needs, on every concept. Each one uses the eyes, brows, posture and arms, not only the mouth.</p>
        <table>
          <thead>
            <tr>
              <th />
              {PIP_FACES.map((x) => (
                <th key={x}>{FACE_LABEL[x]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PIP_FOODS.map((f) => (
              <tr key={f}>
                <th>{pipFoodName(f)}</th>
                {PIP_FACES.map((x) => (
                  <td key={x}>
                    <PipConcept food={f} face={x} size={92} animate />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <p className="foot">Pip’s suggestions still come only from the existing learner model and Misconception Engine. The redesign changes how Pip looks, not what Pip can do.</p>
    </main>
  );
}

const css = `
:root{--ink:#22283A;--soft:#5b5345;--cream:#FFF7E3;--line:#F1DFBA;--brand:#58CC02;--brand-light:#E3F8CF;--brand-edge:#46A302}
*{box-sizing:border-box}
body{margin:0;background:var(--cream);color:var(--ink);font:500 15px/1.45 'Plus Jakarta Sans',system-ui,sans-serif}
#board{width:1280px;margin:0 auto;padding:36px 32px 40px}
h1,h2,h3{font-family:Outfit,system-ui,sans-serif;margin:0}
.board-head{margin-bottom:26px}
.kicker{margin:0 0 6px;font-weight:800;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#357D00}
h1{font-size:40px;line-height:1.05}
.lead{max-width:860px;margin:10px 0 0;color:var(--soft)}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:22px}
.concept{background:#fff;border:2px solid var(--line);border-radius:24px;box-shadow:0 5px 0 var(--line);padding:18px 20px 16px}
.concept-head{display:flex;align-items:center;gap:10px;margin-bottom:6px}
.concept-n{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#FFC800;box-shadow:0 2px 0 #E0A000;font-weight:800;color:#4a3200}
.concept-head h2{font-size:26px}
.swatches{margin-left:auto;display:flex;gap:5px}
.swatches i{width:20px;height:20px;border-radius:6px;box-shadow:inset 0 0 0 1px rgb(0 0 0/.08)}
.concept-top{display:grid;grid-template-columns:210px 1fr;gap:16px;align-items:center}
.hero{display:grid;place-items:center;height:230px;border-radius:18px;background:radial-gradient(circle at 50% 40%,#fff 0 45%,#FFF1CF 100%)}
.why{margin:0 0 10px;font-size:14px}
.sizes{display:grid;gap:8px}
.size-row{display:flex;align-items:flex-end;gap:10px;padding:8px 12px;border-radius:14px}
.size-row small{margin-left:auto;font-size:11px;font-weight:700;color:var(--soft)}
.on-cream{background:var(--cream)}
.on-green{background:var(--brand);box-shadow:0 4px 0 var(--brand-edge)}
.on-green small{color:#fff}
.nogoggles{display:flex;align-items:center;gap:10px;margin-top:8px}
.nogoggles small{font-size:12px;font-weight:700;color:var(--soft)}
.faces{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:12px 0;padding:10px 6px 6px;border-radius:16px;background:var(--cream)}
.faces figure{margin:0;display:grid;justify-items:center}
figcaption{font-weight:700;font-size:12px;color:var(--soft)}
.card{display:flex;gap:12px;align-items:flex-start;padding:14px 16px;border:2px solid var(--brand);border-radius:18px;background:linear-gradient(105deg,#fff 0%,var(--brand-light) 100%);box-shadow:0 5px 0 var(--brand-edge)}
.card svg{flex:none}
.card-eyebrow{margin:0;font-weight:800;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#357D00}
.card h3{font-size:19px;margin:3px 0 4px}
.card p{margin:0 0 6px;font-size:13.5px}
.card-why{background:#fff;border-radius:10px;padding:6px 9px;box-shadow:inset 0 0 0 1px #B8E68C}
.card-btn{display:inline-block;margin-top:4px;padding:8px 14px;border-radius:12px;background:var(--brand);box-shadow:0 3px 0 var(--brand-edge);color:#fff;font-weight:800;font-size:13px}
.card-later{display:inline-block;margin-left:8px;padding:6px 12px;border-radius:12px;border:2px solid #B8E68C;background:#fff;font-weight:700;font-size:13px}
.notes{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;margin:12px 0 0;font-size:13.5px}
.notes dt{font-weight:800}
.notes dd{margin:0;color:var(--soft)}
.sheet{margin-top:30px;background:#fff;border:2px solid var(--line);border-radius:24px;box-shadow:0 5px 0 var(--line);padding:20px}
.sheet h2{font-size:28px}
table{border-collapse:collapse;margin-top:12px}
th{font:800 12px/1.2 'Plus Jakarta Sans',system-ui;color:var(--soft);padding:2px 2px 6px}
tbody th{text-align:right;padding-right:10px;font-size:13px;color:var(--ink)}
td{padding:0 1px}
.foot{margin:18px 0 0;font-size:13px;color:var(--soft)}
${motion}`;

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pip identity study</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@600;700&family=Plus+Jakarta+Sans:wght@500;700;800&display=swap" rel="stylesheet">
<style>${css}</style></head><body>${renderToStaticMarkup(<Board />)}</body></html>`;
writeFileSync('docs/pip/board.html', html);
// A still copy for the PNG, so no character is caught mid-blink or mid-jump.
writeFileSync('docs/pip/board-still.html', html.replace('</style>', '.pipf,.pipf *{animation:none!important}</style>'));
console.log('docs/pip/board.html', Math.round(html.length / 1024), 'KB');
