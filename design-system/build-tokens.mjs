// Regenerates tokens.css from tokens.json. Run: node design-system/build-tokens.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const dir = new URL('.', import.meta.url);
const t = JSON.parse(readFileSync(new URL('tokens.json', dir)));
const vars = (o) => Object.entries(o).map(([k, v]) => `  --${k}: ${v};`).join('\n');
const type = Object.entries(t.type).map(([k, v]) => `  --t-${k}: ${v.weight} ${v.size}px/${v.line}px var(--font);\n  --t-${k}-tracking: ${v.tracking};`).join('\n');
const space = t.space.map((v, i) => `  --s-${i}: ${v}px;`).join('\n');
const radius = Object.entries(t.radius).map(([k, v]) => `  --r-${k}: ${v}px;`).join('\n');
const motion = Object.entries(t.motion).map(([k, v]) => `  --m-${k}: ${v};`).join('\n');
const css = `/* Steady design tokens — generated from tokens.json by build-tokens.mjs. Reusable in any project. */
:root, [data-theme="dark"] {\n  color-scheme: dark;\n${vars(t.color.dark)}\n}
[data-theme="light"] {\n  color-scheme: light;\n${vars(t.color.light)}\n}
:root {\n  --font: "Inter Variable", "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;\n${type}\n${space}\n${radius}
  --pad-screen: ${t.layout.screenPadding}px;\n  --pad-card: ${t.layout.cardPadding}px;\n  --touch: ${t.layout.touchTarget}px;\n${motion}\n}\n`;
writeFileSync(new URL('tokens.css', dir), css);
console.log('tokens.css written');
