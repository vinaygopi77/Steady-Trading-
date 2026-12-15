# Steady design system

A small, reusable design system: one typeface, a 6-step type scale, a contrast-checked colour palette in dark and light, and a 4-point spacing grid. It powers the Steady trading app and is meant to be dropped into any other project.

## Files

| File | What it is |
|---|---|
| `tokens.json` | The source of truth: colours (dark + light), type scale, spacing, radii, layout, motion |
| `tokens.css` | The same tokens as CSS variables. Import it and use `var(--…)` |
| `build-tokens.mjs` | Regenerates `tokens.css` from `tokens.json` |
| `check-contrast.mjs` | Checks every text colour against its background (WCAG AA, 4.5:1) in both themes |

## Use it in another project

1. Copy this folder into your project.
2. Import the CSS once, at the top of your app:
   ```js
   import './design-system/tokens.css';
   ```
3. Load Inter (`npm i @fontsource-variable/inter` and `import '@fontsource-variable/inter'`).
4. Switch theme by setting `data-theme="dark"` or `data-theme="light"` on `<html>`.
5. Use tokens, never raw values:
   ```css
   .card  { background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-lg); padding: var(--pad-card); }
   .title { font: var(--t-title); letter-spacing: var(--t-title-tracking); color: var(--text); }
   .muted { color: var(--text-2); }
   ```
6. After changing anything in `tokens.json`, run `node build-tokens.mjs` to regenerate `tokens.css`, then `node check-contrast.mjs`.

## The rules

### Typography: Inter only, hierarchy from size and weight
| Token | Size / line | Weight | Use |
|---|---|---|---|
| `--t-hero` | 34 / 40 | 700 | The one big number on a screen |
| `--t-title` | 24 / 32 | 700 | Screen titles |
| `--t-headline` | 18 / 24 | 600 | Card and section titles |
| `--t-body` | 15 / 22 | 400–500 | Rows and descriptions |
| `--t-label` | 13 / 18 | 500 | Secondary info |
| `--t-caption` | 11 / 16 | 600 | Small labels, chart axes |

Scale ratio ≈ 1.2. Every line height is a multiple of 4. Only weights 400/500/600/700. Prices use tabular figures (`font-variant-numeric: tabular-nums`).

### Colour: 60-30-10
- 60% background (`--bg`), 30% surfaces (`--surface`, `--raised`), 10% accent (`--accent`) for what you can act on.
- Depth = lighter surface steps, not shadows (in dark mode).
- Gain/loss are matched in brightness and never used alone: always with ▲/▼ and +/−.
- `--text`, `--text-2`, `--text-3` are the only text greys. All pass 4.5:1 on every surface.

### Spacing: 4-point grid
`--s-1` 4 · `--s-2` 8 · `--s-3` 12 · `--s-4` 16 · `--s-5` 20 · `--s-6` 24 · `--s-7` 32 · `--s-8` 40 · `--s-9` 48.
Screen edge 20, card padding 16, related items 8, sections 24–32. Radii 8 / 12 / 16 / 24. Touch targets ≥ 44px.

### Motion
120ms for taps, 220ms for state, 320ms for screens and sheets, one easing curve. Everything stops under `prefers-reduced-motion`.
