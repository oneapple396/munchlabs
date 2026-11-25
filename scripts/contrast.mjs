// Checks the text and background pairs used in the app against WCAG AA (4.5:1). Run: node scripts/contrast.mjs
const lum = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const PAIRS = [
  ['body text on sky', '#1f2a55', '#e9f3ff'],
  ['soft text on white', '#475280', '#ffffff'],
  ['soft text on sky', '#475280', '#e9f3ff'],
  ['blue button', '#ffffff', '#2468d8'],
  ['mint button', '#ffffff', '#17794e'],
  ['coral button', '#ffffff', '#cf4327'],
  ['violet button', '#ffffff', '#6b45d6'],
  ['listen button', '#1d55b8', '#e7eefc'],
  ['todo line', '#5b36c9', '#ffffff'],
  ['bubble', '#1f2a55', '#fff5dc'],
  ['stall: fruits', '#b93418', '#ffffff'],
  ['stall: vegetables', '#146c45', '#ffffff'],
  ['stall: grains', '#7a5200', '#ffffff'],
  ['stall: protein', '#5b36c9', '#ffffff'],
  ['stall: dairy', '#1d55b8', '#ffffff'],
  ['violet tag', '#ffffff', '#5b36c9'],
  ['error text', '#b93418', '#e9f3ff'],
  ['good text', '#146c45', '#e9f3ff'],
  ['sun stop chosen', '#ffffff', '#1f2a55'],
  ['link on sky', '#1d55b8', '#e9f3ff'],
];
let bad = 0;
for (const [name, a, b] of PAIRS) {
  const r = ratio(a, b);
  if (r < 4.5) bad++;
  console.log(`${r >= 4.5 ? 'ok  ' : 'LOW '} ${r.toFixed(2)}  ${name}`);
}
process.exit(bad ? 1 : 0);
