// WCAG contrast check for every text/background pair the app uses, in both themes.
import { readFileSync } from 'node:fs';
const t = JSON.parse(readFileSync(new URL('./tokens.json', import.meta.url)));
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const lin = c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const L = h => { const [r, g, b] = hex(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const pairs = [
  ['text', 'bg'], ['text', 'surface'], ['text', 'raised'], ['text-2', 'surface'], ['text-2', 'raised'], ['text-2', 'bg'],
  ['text-3', 'surface'], ['text-3', 'bg'], ['text-3', 'raised'], ['accent-text', 'surface'], ['accent-text', 'bg'],
  ['gain', 'surface'], ['gain', 'bg'], ['loss', 'surface'], ['loss', 'bg'], ['warn-text', 'surface'], ['warn-text', 'bg'],
  ['accent-ink', 'accent'], ['buy-ink', 'buy'], ['sell-ink', 'sell']
];
let fail = 0;
for (const theme of ['dark', 'light']) {
  const c = t.color[theme];
  for (const [fg, bg] of pairs) {
    const r = ratio(c[fg], c[bg]); const ok = r >= 4.5;
    if (!ok) fail++;
    console.log(`${theme.padEnd(5)} ${(fg + ' on ' + bg).padEnd(26)} ${r.toFixed(2).padStart(5)}:1 ${ok ? 'AA pass' : 'FAIL'}`);
  }
}
if (fail) { console.error(`\n${fail} pair(s) below 4.5:1`); process.exit(1); } else console.log('\nAll text pairs pass WCAG AA (4.5:1).');
