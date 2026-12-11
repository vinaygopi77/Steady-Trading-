# Steady: a calmer trading app (prototype)

A working UX prototype of a mobile trading app, built from research into user complaints about Groww, Zerodha Kite and Dhan.

**All data is sample data. Nothing connects to a real broker.**

## What it shows

- **Live system status:** tap the status pill to simulate a market-open outage (degraded mode).
- **Charges before Buy:** STT, stamp duty, exchange fees and GST recalculate as you change quantity or order type.
- **Order tracker:** placed → funds checked → received by NSE → filled, with times and an exchange order ID.
- **Option risk ticket:** max loss, breakeven, payoff, time decay and share of funds; above your limit you must confirm.
- **Positions:** exit one or exit all, with a confirmation sheet.
- **Trading health:** daily loss limit, max per trade, cool-off, expiry-day reminder.
- **Dark and light mode:** the sun/moon button on Home, or Trading health → Appearance.

## Run it locally

You need Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173). To open it on your phone, run `npm run dev -- --host` and visit the network address it prints, on the same Wi-Fi.

## Run it like a real app on a laptop

**Windows, easiest:** double-click `Start-Steady.bat`. It installs on first run, starts the app and opens it in a phone-sized window. Keep the black window open while you use it.


After `npm run dev` is running, open it in its own phone-sized window with no browser bars:

- **Windows** (Command Prompt): `start chrome --app=http://localhost:5173 --window-size=430,932`
- **Mac** (Terminal): `open -na "Google Chrome" --args --app=http://localhost:5173 --window-size=430,932`

Or install it: open http://localhost:5173 in Chrome or Edge → install icon at the right of the address bar (or menu → **Cast, save and share → Install page as app**). It gets its own window, icon and taskbar/Dock entry.

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository, on the `main` branch.
2. In the repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Run the workflow from the **Actions** tab (**Deploy to GitHub Pages → Run workflow**). The live link appears in the run and under Settings → Pages.

GitHub Pages works on public repos, or private repos on a paid plan. Alternatively run `npm run build` and drag the `dist` folder onto Netlify Drop (app.netlify.com/drop).

## Install on a phone

Open the hosted link in Safari (iPhone) → Share → **Add to Home Screen**, or Chrome (Android) → menu → **Install app**. It opens full-screen with its own icon.

## Project structure

- `src/App.jsx` — the whole app: screens, state, live price simulation and theme tokens
- `src/index.css` — base styles and animations
- `scripts/make-icons.mjs` — draws the app icons at build time
- `vite.config.js` — Vite + React config (relative base path, so it works on GitHub Pages)
