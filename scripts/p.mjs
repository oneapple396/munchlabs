import fs from 'node:fs';
let c = fs.readFileSync('src/styles/lesson.css', 'utf8');
const swap = (x, y) => {
  if (!c.includes(x)) throw new Error('css: ' + x);
  c = c.replace(x, y);
};
swap('.stage-inner > * {\n  min-width: 0;\n  min-height: 0;\n}', '.stage-inner {\n  overflow: hidden auto;\n  grid-template-columns: minmax(0, 1fr);\n}\n.stage-inner > * {\n  min-width: 0;\n  min-height: 100%;\n  grid-template-columns: minmax(0, 1fr);\n}');
swap('  .mix-bowl {\n    width: 190px;\n    margin-top: 34px;\n  }', '  .mix-bowl {\n    width: 158px;\n    margin-top: 26px;\n  }\n  .mix-actions .btn {\n    padding: 0.4em 0.8em;\n    font-size: 1rem;\n  }\n  .reel-window svg {\n    margin-top: -4px;\n  }');
swap('  .day-stage {\n    padding: 0 2% 5%;\n  }', '  .day-stage {\n    padding: 0 2% 5%;\n  }\n  .day-pip {\n    width: 36vw;\n  }\n  .find {\n    width: 25vw;\n    padding: 9px;\n  }\n  .lesson-plate .surface {\n    width: min(56vw, 25vh);\n    min-width: 170px;\n  }\n  .lesson-plate .tools {\n    min-height: 58px;\n  }');
// These set their own columns.
swap('.rainbow {\n  display: grid;\n', '.stage-inner > .rainbow {\n  display: grid;\n');
swap('.mixer {\n  display: grid;\n', '.stage-inner > .mixer {\n  display: grid;\n');
swap('  .rainbow {\n    grid-template-columns: 1fr;', '  .stage-inner > .rainbow {\n    grid-template-columns: minmax(0, 1fr);');
swap('  .mixer {\n    grid-template-columns: 1fr;', '  .stage-inner > .mixer {\n    grid-template-columns: minmax(0, 1fr);\n    align-content: start;');
fs.writeFileSync('src/styles/lesson.css', c);
let g = fs.readFileSync('src/styles/game.css', 'utf8');
g = g.replace('.board {\n  display: grid;\n  grid-template-rows: 1fr auto;', '.board {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr);\n  grid-template-rows: 1fr auto;');
g = g.replace('.play {\n  display: grid;', '.play {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr);');
g = g.replace('.lesson-plate .board-stage {\n  padding-bottom: 0;\n}', '.lesson-plate .board-stage {\n  padding-bottom: 0;\n}\n.game {\n  grid-template-columns: minmax(0, 1fr);\n}');
fs.writeFileSync('src/styles/game.css', g);
