# Steady — a calmer trading app (v2)

A working prototype of a mobile stock and F&O trading app, designed around the problems users report most in Indian trading apps such as Groww, Zerodha Kite and Dhan: outages at market open, not knowing whether an order went through, hidden charges, and F&O losses.

**Live app:** https://vinaygopi77.github.io/Steady-Trading-/
**All data is simulated. Nothing connects to a real broker.**

| Dark | | | Light | |
|---|---|---|---|---|
| ![Home](docs/screens/Dark-01-home.jpg) | ![Buy with charges](docs/screens/Dark-04-buy.jpg) | ![Option risk ticket](docs/screens/Dark-08-option-confirmed.jpg) | ![Home light](docs/screens/Light-01-home.jpg) | ![Trading health](docs/screens/Light-11-health.jpg) |

## What it does

- **Live market feel:** prices tick every 1.5s and flash green or red; charts, P&L and portfolio value update live.
- **Charges before you buy or sell:** STT, stamp duty, exchange fees, GST and DP charge, recalculated as you change quantity, product or order type.
- **Order tracker:** placed → funds checked → received by NSE → filled, with times and an exchange order ID. Cancel while it's open.
- **Option risk ticket:** max loss, breakeven, payoff, time decay and share of funds. Above your own limit, you confirm before Buy unlocks.
- **Positions:** exit one or all, from a bottom sheet you can drag down to close.
- **Degraded mode:** tap the status pill to simulate a market-open outage; the app says what is delayed and what still works.
- **Trading health:** monthly F&O results, daily loss limit, max per trade, cool-off and expiry-day reminders.
- **Dark and light themes**, remembered between visits. Installable as an app on phones and laptops.

## Design system

Typography, colour and spacing come from one token set in [`design-system/`](design-system/README.md), reusable in any project:

- **Type:** Inter only, a 6-step scale (34 / 24 / 18 / 15 / 13 / 11), every line height on the 4pt grid, tabular figures for prices.
- **Colour:** 60-30-10 (background / surfaces / one indigo accent). Gain and loss matched in brightness and always paired with ▲▼ and +/−. Every text colour passes WCAG AA (4.5:1) in both themes, checked by `npm run check:contrast`.
- **Spacing:** 4-point grid, 20px screen edges, 16px card padding, 44px minimum touch targets.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:5173. On Windows you can also double-click `Start-Steady.bat`.

| Command | What it does |
|---|---|
| `npm run dev` | Start the app locally |
| `npm run build` | Production build into `dist/` |
| `npm run tokens` | Regenerate `design-system/tokens.css` from `tokens.json` |
| `npm run check:contrast` | WCAG contrast check of every text colour, both themes |
| `npm run test:flow` | End-to-end demo flow + screenshots (needs Python Playwright and a running preview) |

## Project structure

```
design-system/   tokens.json → tokens.css, contrast checker (reusable)
src/
  App.jsx        app shell: status bar, screen stack with transitions, tab bar
  store.jsx      app state: prices, holdings, orders, positions, limits, theme
  market/        simulated price feed, chart series, charges; Indian number formats
  components/    Icon, StatusBar, TopBar, Price (live flash), LineChart, Toggle,
                 Segmented, Stepper, Sheet, Toast, TabBar
  screens/       Home, Watchlist, Stock, Trade, Option, Order, Positions, Health
  styles/        base.css — layout, typography and component styles (tokens only)
tests/flow.py    automated demo flow
```

## Publishing

Every push to `main` builds the app and publishes it to the `gh-pages` branch, which GitHub Pages serves (`.github/workflows/deploy.yml`). The build fails if any text colour drops below WCAG AA.

Version 1 is kept on the `v1` branch.
