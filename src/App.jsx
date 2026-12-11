import React from 'react';

function css(str) {
  const o = {};
  for (const part of String(str).split(';')) {
    const i = part.indexOf(':');
    if (i < 0) continue;
    const k = part.slice(0, i).trim(), val = part.slice(i + 1).trim();
    if (!k) continue;
    o[k.startsWith('--') ? k : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = val;
  }
  return o;
}

const NAMES = { INFY: 'Infosys Ltd', HDFCBANK: 'HDFC Bank Ltd', TATAPOWER: 'Tata Power Co', NIFTYBEES: 'Nippon Nifty 50 BeES', RELIANCE: 'Reliance Industries', TCS: 'Tata Consultancy Services' };
const PREV = { INFY: 1568.95, HDFCBANK: 1735.50, TATAPOWER: 414.80, NIFTYBEES: 285.73, RELIANCE: 1288.00, TCS: 3432.00 };
const fmt = (n, d) => Math.abs(n).toLocaleString('en-IN', { minimumFractionDigits: d === undefined ? 2 : d, maximumFractionDigits: d === undefined ? 2 : d });
const INR = (n, d) => '₹' + fmt(n, d);
const SGN = (n, d) => (n >= 0 ? '+' : '−') + INR(n, d);
const PCT = (n) => (n >= 0 ? '+' : '−') + Math.abs(n).toFixed(2) + '%';
let UP = '#2FD18B', DOWN = '#FF6B5E';
const THEMES = {
  dark: { bg: '#0B0D12', surface: '#151922', border: '#232936', divider: '#1F2430', text: '#F2F4F8', 'inv-fg': '#0B0D12', muted: '#8B93A4', sub: '#A9B1C3', sub2: '#C5CBD8', ctrl: '#1C2130', 'ctrl-border': '#2E3546', stroke: '#3A4255', bar: '#0E1118', avatar: '#232A3B', 'accent-fg': '#B7C5FF', 'accent-fg2': '#8FA5FF', 'tab-off': '#7A8296', 'warn-fg': '#F7D9A0', 'ok-fg': '#8FEBC0', 'accent-ring': '#26305A', hero1: '#1B2238', hero2: '#141824', 'hero-border': '#262E44', tile: 'rgba(255,255,255,0.05)', down: '#FF6B5E', up: '#2FD18B' },
  light: { bg: '#F4F5F8', surface: '#FFFFFF', border: '#E3E6EC', divider: '#EDEFF3', text: '#12151C', 'inv-fg': '#FFFFFF', muted: '#5F6675', sub: '#4E5564', sub2: '#3A404B', ctrl: '#F1F3F6', 'ctrl-border': '#D5D9E0', stroke: '#C2C8D2', bar: '#FFFFFF', avatar: '#E4E9FF', 'accent-fg': '#2F48D8', 'accent-fg2': '#2F48D8', 'tab-off': '#6B7280', 'warn-fg': '#7A4A06', 'ok-fg': '#0A6B44', 'accent-ring': '#DCE3FF', hero1: '#E9EDFF', hero2: '#FFFFFF', 'hero-border': '#D9DFF7', tile: 'rgba(47,72,216,0.06)', down: '#C2361F', up: '#0A7D4F' }
};
const clock = () => new Date().toLocaleTimeString('en-IN', { hour12: false });
function series(sym, n, up) {
  let s = 0; for (const ch of sym) s = (s * 31 + ch.charCodeAt(0)) % 9973;
  const pts = []; let v = 50;
  for (let i = 0; i < n; i++) { s = (s * 7919 + 13) % 9973; v += ((s / 9973) - 0.5) * 9 + (up ? 0.9 : -0.9); pts.push(v); }
  return pts;
}
function pathOf(pts, w, h, pad) {
  const min = Math.min(...pts), max = Math.max(...pts), r = max - min || 1;
  return pts.map((p, i) => (i ? 'L' : 'M') + (i * w / (pts.length - 1)).toFixed(1) + ' ' + (pad + (h - 2 * pad) * (1 - (p - min) / r)).toFixed(1)).join(' ');
}
class App extends React.Component {
  constructor(props) {
    super(props);
    const start = props.start || 'home';
    this.timers = [];
    this.state = {
      screen: start, history: [], sym: 'INFY', range: '1D',
      prices: { INFY: 1588.40, HDFCBANK: 1742.10, TATAPOWER: 412.65, NIFTYBEES: 286.90, RELIANCE: 1296.35, TCS: 3410.20 },
      holdings: { INFY: { q: 40, avg: 1402 }, HDFCBANK: { q: 60, avg: 1610 }, TATAPOWER: { q: 120, avg: 388 }, NIFTYBEES: { q: 300, avg: 262 } },
      funds: 42500, degraded: !!props.degradedStart,
      product: 'Delivery', otype: 'Limit', qty: 10, chargesOpen: false,
      lots: 1, prem: 24.50, ack: false, maxPct: 10, lossLimit: 2000, cool: true, expiry: true,
      positions: [{ id: 'opt', name: 'INFY 1600 CE', kind: 'opt', q: 400, avg: 24.50 }, { id: 'tp', name: 'TATAPOWER', kind: 'eq', sym: 'TATAPOWER', q: 100, avg: 407.95 }],
      order: start === 'order' ? { kind: 'eq', qty: 10, sym: 'INFY', price: 1588.40, total: 15898.84, type: 'Limit', step: 3, stamps: [clock(), clock(), clock()] } : null,
      sheet: null, toast: null, theme: props.theme === 'light' ? 'light' : 'dark'
    };
  }
  componentDidMount() { this.iv = setInterval(() => this.tick(), 1500); }
  componentWillUnmount() { clearInterval(this.iv); this.timers.forEach(clearTimeout); }
  tick() {
    if (this.state.degraded && Math.random() < 0.8) return;
    const p = { ...this.state.prices };
    for (const k in p) p[k] = Math.max(1, +(p[k] * (1 + (Math.random() - 0.48) * 0.0011)).toFixed(2));
    const prem = Math.max(5, +(this.state.prem + (Math.random() - 0.5) * 0.25).toFixed(2));
    this.setState({ prices: p, prem });
  }
  go(screen) { this.setState({ screen, history: [...this.state.history, this.state.screen].slice(-10), sheet: null }); }
  tab(screen) { this.setState({ screen, history: [], sheet: null }); }
  back() { const h = [...this.state.history]; const prev = h.pop() || 'home'; this.setState({ screen: prev, history: h }); }
  toast(msg) { this.setState({ toast: msg }); clearTimeout(this.tt); this.tt = setTimeout(() => this.setState({ toast: null }), 2600); }
  charges() {
    const s = this.state, price = s.prices[s.sym], lim = Math.round(price * 20) / 20;
    const px = s.otype === 'Limit' ? lim : price, value = s.qty * px, del = s.product === 'Delivery';
    const brok = del ? 0 : Math.min(20, value * 0.0003), stt = del ? value * 0.001 : 0, stamp = value * (del ? 0.00015 : 0.00003);
    const exch = value * 0.0000297 + value * 0.000001, gst = 0.18 * (brok + exch), total = brok + stt + stamp + exch + gst;
    return { px, lim, value, rows: [['Brokerage', brok], ['STT', stt], ['Stamp duty', stamp], ['Exchange + SEBI fees', exch], ['GST (18%)', gst]], total, pay: value + total };
  }
  runOrder(order, onFill) {
    this.timers.forEach(clearTimeout); this.timers = [];
    this.setState({ order: { ...order, step: 1, stamps: [clock()] } }); this.go('order');
    const at = (ms, step) => this.timers.push(setTimeout(() => { const o = this.state.order; if (!o) return; this.setState({ order: { ...o, step, stamps: [...o.stamps, clock()] } }); if (step === 4) onFill(); }, ms));
    at(500, 2); at(1300, 3); at(this.state.degraded ? 5200 : 3600, 4);
  }
  placeEq() {
    const s = this.state, c = this.charges();
    if (c.pay > s.funds) { this.toast('Not enough funds. Add money or lower the quantity.'); return; }
    const sym = s.sym, qty = s.qty;
    this.runOrder({ kind: 'eq', sym, qty, price: c.px, total: c.pay, type: s.otype }, () => {
      const h = { ...this.state.holdings }, cur = h[sym] || { q: 0, avg: 0 };
      h[sym] = { q: cur.q + qty, avg: (cur.q * cur.avg + qty * c.px) / (cur.q + qty) };
      this.setState({ holdings: h, funds: this.state.funds - c.pay });
      this.toast('Bought ' + qty + ' ' + sym + ' at ' + INR(c.px));
    });
  }
  placeOpt() {
    const s = this.state, cost = s.lots * 400 * s.prem, over = cost / s.funds * 100 > s.maxPct;
    if (over && !s.ack) { this.toast('Tick the confirmation first. This trade is above your limit.'); return; }
    if (cost > s.funds) { this.toast('Not enough funds for this many lots.'); return; }
    const lots = s.lots, prem = s.prem;
    this.runOrder({ kind: 'opt', qty: lots * 400, price: prem, total: cost, type: 'Market', sym: 'INFY 1600 CE' }, () => {
      const pos = this.state.positions.filter(p => p.id !== 'opt'), old = this.state.positions.find(p => p.id === 'opt');
      const q = (old ? old.q : 0) + lots * 400, avg = old ? (old.q * old.avg + lots * 400 * prem) / q : prem;
      this.setState({ positions: [{ id: 'opt', name: 'INFY 1600 CE', kind: 'opt', q, avg }, ...pos], funds: this.state.funds - cost, ack: false });
      this.toast('Bought ' + lots + ' lot of INFY 1600 CE at ' + INR(prem));
    });
  }
  posPnl(p) { return p.kind === 'opt' ? (this.state.prem - p.avg) * p.q : (this.state.prices[p.sym] - p.avg) * p.q; }
  confirmSheet() {
    const sh = this.state.sheet; if (!sh) return;
    if (sh.kind === 'all') { const n = this.state.positions.length; this.setState({ positions: [], sheet: null }); this.toast(n + ' exit orders sent. All positions closed.'); }
    else { const p = this.state.positions.find(x => x.id === sh.id); this.setState({ positions: this.state.positions.filter(x => x.id !== sh.id), sheet: null }); if (p) this.toast('Exited ' + p.name + ' at market'); }
  }
  renderVals() {
    const s = this.state, P = s.prices, scr = s.screen;
    const T = THEMES[s.theme]; UP = T.up; DOWN = T.down;
    const rootStyle = 'width: min(100vw, 430px); height: min(100dvh, 932px); font-family: Inter, sans-serif; display: flex; flex-direction: column; position: relative; overflow: hidden; background: var(--bg); color: var(--text); ' + Object.keys(T).map(k => '--' + k + ': ' + T[k]).join('; ');
    const now = new Date(), clockStr = now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0');
    const isLight = s.theme === 'light';
    const sw = (on) => 'flex-shrink: 0; width: 50px; height: 30px; border-radius: 15px; border: none; padding: 3px; display: flex; justify-content: ' + (on ? 'flex-end' : 'flex-start') + '; background: ' + (on ? '#6E8BFF' : 'var(--stroke)');
    const seg = (on) => 'height: 44px; border-radius: 11px; border: none; font-size: 14px; font-weight: 700; ' + (on ? 'background: var(--text); color: var(--inv-fg)' : 'background: transparent; color: var(--sub)');
    const card = (on) => 'min-height: 58px; border-radius: 14px; font-size: 14px; font-weight: 700; line-height: 1.3; ' + (on ? 'background: rgba(110,139,255,0.14); border: 1.5px solid #6E8BFF; color: var(--text)' : 'background: var(--surface); border: 1px solid var(--border); color: var(--sub2)');
    const cta = (ok, bg, fg) => 'width: 100%; height: 56px; border-radius: 16px; border: none; font-size: 16px; font-weight: 800; ' + (ok ? 'background: ' + bg + '; color: ' + fg : 'background: var(--border); color: var(--muted)');
    // portfolio
    let val = 0, inv = 0, day = 0;
    const holdRows = Object.keys(s.holdings).map(k => {
      const h = s.holdings[k], v = h.q * P[k], pnl = (P[k] - h.avg) * h.q; val += v; inv += h.q * h.avg; day += (P[k] - PREV[k]) * h.q;
      return { sym: k, meta: h.q + ' shares · avg ' + INR(h.avg), price: INR(P[k]), pnl: SGN(pnl, 0) + ' (' + PCT((P[k] - h.avg) / h.avg * 100) + ')', color: pnl >= 0 ? UP : DOWN, open: () => { this.setState({ sym: k }); this.go('stock'); } };
    });
    const dayPct = day / (val - day) * 100;
    // stock
    const sym = s.sym, sp = P[sym], chg = sp - PREV[sym], up = chg >= 0;
    const n = { '1D': 40, '1W': 30, '1M': 34, '1Y': 48, '5Y': 52 }[s.range];
    const pts = series(sym + s.range, n, up); const path = pathOf(pts, 320, 160, 14);
    const hold = s.holdings[sym];
    // order ticket
    const c = this.charges();
    // option
    const cost = s.lots * 400 * s.prem, pct = cost / s.funds * 100, over = pct > s.maxPct, be = 1600 + s.prem;
    // order tracker
    const o = s.order, st = o ? o.step : 0;
    const filled = st >= 4;
    const stepDefs = o ? [
      ['Order placed', o.qty + (o.kind === 'opt' ? ' qty' : ' shares') + ' · ' + o.type],
      ['Funds checked', INR(o.total) + ' blocked from ' + INR(s.funds + (filled ? o.total : 0))],
      ['Received by NSE', 'Exchange order ID 11000000' + (52841237 + o.qty)],
      [filled ? 'Filled' : 'Open, waiting to match', filled ? 'Done at ' + INR(o.price) + '. ' + (o.kind === 'opt' ? 'Added to positions.' : 'Shares arrive in your demat on T+1.') : (o.type === 'Limit' ? 'Fills when a seller matches ' + INR(o.price) + ' or lower. Nothing bought yet.' : 'Matching at the best available price.')]
    ] : [];
    const steps = stepDefs.map((d, i) => {
      const done = i < st || (i === 3 && filled), active = !done && i === st;
      return {
        label: d[0], sub: d[1], time: (o.stamps[i] || ''), tick: done ? '✓' : '', cls: active ? 'pulse' : '',
        dot: 'width: 22px; height: 22px; border-radius: 11px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; flex-shrink: 0; ' + (done ? 'background: #2FD18B; color: #062014' : active ? 'background: #6E8BFF; border: 5px solid var(--accent-ring)' : 'border: 2px solid var(--stroke)'),
        line: i === stepDefs.length - 1 ? 'display: none' : 'width: 2px; flex: 1; min-height: 18px; background: ' + (i < st ? '#2FD18B' : 'var(--ctrl-border)'),
        labelStyle: 'font-size: 14px; font-weight: 700; color: ' + (done ? 'var(--text)' : active ? 'var(--accent-fg)' : 'var(--muted)')
      };
    });
    // positions
    const posRows = s.positions.map(p => { const pl = this.posPnl(p); return { name: p.name, meta: (p.kind === 'opt' ? 'NRML · ' + p.q + ' qty · avg ' + INR(p.avg) + ' · LTP ' + INR(s.prem) : 'Intraday · ' + p.q + ' qty · avg ' + INR(p.avg) + ' · LTP ' + INR(P[p.sym])), pnl: SGN(pl), color: pl >= 0 ? UP : DOWN, exit: () => this.setState({ sheet: { kind: 'one', id: p.id } }) }; });
    const posTotal = s.positions.reduce((a, p) => a + this.posPnl(p), 0);
    const sh = s.sheet, shPos = sh && sh.kind === 'one' ? s.positions.find(x => x.id === sh.id) : null;
    const icons = { home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z', watch: 'M4 6h16M4 12h16M4 18h10', positions: 'M4 19V9M10 19V5M16 19v-7M22 19H2', health: 'M12 21s-8-5-8-11a5 5 0 0 1 8-4 5 5 0 0 1 8 4c0 6-8 11-8 11z' };
    const tabKey = ['home', 'watch', 'positions', 'health'].includes(scr) ? scr : null;
    const heatVals = [[2, 420], [3, -180], [4, -760], [5, 310], [8, -220], [9, -1640], [10, 980], [11, -160]];
    return {
      isHome: scr === 'home', isWatch: scr === 'watch', isStock: scr === 'stock', isBuy: scr === 'buy', isOption: scr === 'option', isOrder: scr === 'order', isPos: scr === 'positions', isHealth: scr === 'health',
      showTabs: !!tabKey,
      tabs: [['home', 'Home'], ['watch', 'Watchlist'], ['positions', 'Positions'], ['health', 'Health']].map(([k, l]) => ({ label: l, icon: icons[k], color: tabKey === k ? 'var(--text)' : 'var(--tab-off)', tap: () => this.tab(k) })),
      back: () => this.back(), goHome: () => this.tab('home'), goWatch: () => this.tab('watch'), goHealth: () => this.tab('health'), goOption: () => this.go('option'), goBuy: () => this.go('buy'),
      degraded: s.degraded, toggleDegraded: () => { this.setState({ degraded: !s.degraded }); this.toast(s.degraded ? 'Back to normal: all systems live' : 'Demo: degraded mode on'); },
      degradedCta: s.degraded ? 'end degraded mode' : 'simulate market-open outage',
      pillStyle: 'align-self: flex-start; display: flex; align-items: center; gap: 8px; border-radius: 999px; padding: 8px 12px; font-size: 13px; font-weight: 600; border: 1px solid ' + (s.degraded ? 'rgba(245,181,71,0.45); background: rgba(245,181,71,0.12); color: var(--warn-fg)' : 'rgba(47,209,139,0.35); background: rgba(47,209,139,0.10); color: var(--ok-fg)'),
      pillStyleSm: 'display: flex; align-items: center; gap: 6px; border-radius: 999px; padding: 6px 10px; font-size: 12px; font-weight: 600; border: 1px solid ' + (s.degraded ? 'rgba(245,181,71,0.45); background: rgba(245,181,71,0.12); color: var(--warn-fg)' : 'rgba(47,209,139,0.35); background: rgba(47,209,139,0.10); color: var(--ok-fg)'),
      pillDot: 'width: 8px; height: 8px; border-radius: 4px; background: ' + (s.degraded ? '#F5B547' : '#2FD18B'),
      pillText: s.degraded ? 'Prices delayed ~8s · orders working' : 'Market open · all systems normal', pillShort: s.degraded ? 'Delayed ~8s' : 'NSE live',
      pfValue: INR(val), pfInvested: INR(inv, 0), dayText: SGN(day, 0) + ' (' + PCT(dayPct) + ')', dayColor: day >= 0 ? UP : DOWN,
      totText: SGN(val - inv, 0), totColor: val >= inv ? UP : DOWN,
      quick: [['+', 'Add money'], ['↓', 'Withdraw'], ['↻', 'SIP'], ['!', 'Alerts']].map(([sy, l]) => ({ sym: sy, label: l, tap: () => this.toast(l + ' is outside this prototype') })),
      holdRows, lossLimit: s.lossLimit, lossLimitStr: fmt(s.lossLimit, 0),
      watchRows: Object.keys(P).map(k => { const ch = P[k] - PREV[k], u = ch >= 0; return { sym: k, name: NAMES[k], price: INR(P[k]), chg: PCT(ch / PREV[k] * 100), color: u ? UP : DOWN, spark: pathOf(series(k, 16, u), 56, 24, 3), open: () => { this.setState({ sym: k }); this.go('stock'); } }; }),
      stSym: sym, stName: NAMES[sym], stPrice: INR(sp), stChg: SGN(chg) + ' (' + PCT(chg / PREV[sym] * 100) + ')', stColor: up ? UP : DOWN,
      stPath: path, stArea: path + ' L320 160 L0 160 Z', stFill: up ? 'rgba(47,209,139,0.10)' : 'rgba(255,107,94,0.10)', stBase: up ? 112 : 48,
      ranges: ['1D', '1W', '1M', '1Y', '5Y'].map(r => ({ label: r, pick: () => this.setState({ range: r }), style: 'height: 34px; border-radius: 10px; border: none; font-size: 13px; font-weight: 700; ' + (s.range === r ? 'background: var(--text); color: var(--inv-fg)' : 'background: var(--ctrl); color: var(--sub)') })),
      stHas: !!hold, stQty: hold ? hold.q + ' · avg ' + INR(hold.avg) : '', stRet: hold ? SGN((sp - hold.avg) * hold.q, 0) : '', stRetColor: hold && sp >= hold.avg ? UP : DOWN, stOpt: sym === 'INFY',
      toastSell: () => this.toast('Sell flow mirrors Buy, with the DP charge shown'),
      segDel: seg(s.product === 'Delivery'), segIntra: seg(s.product === 'Intraday'), setDelivery: () => this.setState({ product: 'Delivery' }), setIntraday: () => this.setState({ product: 'Intraday' }),
      qty: s.qty, qtyUp: () => this.setState({ qty: s.qty + 1 }), qtyDown: () => this.setState({ qty: Math.max(1, s.qty - 1) }),
      segMkt: card(s.otype === 'Market'), segLim: card(s.otype === 'Limit'), setMarket: () => this.setState({ otype: 'Market' }), setLimit: () => this.setState({ otype: 'Limit' }), limitStr: INR(c.lim),
      ordValue: INR(c.value), chTotal: INR(c.total), chRows: c.rows.map(([k, v]) => ({ k, v: INR(v) })), chargesOpen: s.chargesOpen, chargesCta: s.chargesOpen ? 'Hide' : 'See all', toggleCharges: () => this.setState({ chargesOpen: !s.chargesOpen }),
      ordTotal: INR(c.pay), fundsStr: INR(s.funds), fundsColor: c.pay > s.funds ? DOWN : 'var(--text)',
      buyBtn: cta(c.pay <= s.funds, '#2FD18B', '#062014'), buyLabel: c.pay <= s.funds ? 'Buy ' + s.qty + ' · ' + INR(c.pay) : 'Not enough funds', placeEq: () => this.placeEq(),
      premStr: INR(s.prem), lots: s.lots, lotsUp: () => this.setState({ lots: Math.min(10, s.lots + 1), ack: false }), lotsDown: () => this.setState({ lots: Math.max(1, s.lots - 1), ack: false }),
      optCost: INR(cost, 0), beStr: INR(be), beMove: ((be / P.INFY - 1) * 100).toFixed(1) + '%', thetaStr: INR(0.85 * 400 * s.lots, 0),
      pctStr: pct.toFixed(0) + '%', maxPct: s.maxPct, pctColor: over ? 'var(--warn-fg)' : UP,
      pctBar: 'position: absolute; left: 0; top: 0; height: 8px; border-radius: 4px; width: ' + Math.min(100, pct).toFixed(1) + '%; background: ' + (over ? '#F5B547' : UP),
      pctMark: 'position: absolute; top: -4px; width: 2px; height: 16px; background: var(--text); left: ' + s.maxPct + '%',
      overLimit: over, toggleAck: () => this.setState({ ack: !s.ack }), ackTick: s.ack ? '✓' : '',
      ackBox: 'flex-shrink: 0; width: 22px; height: 22px; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 800; ' + (s.ack ? 'background: #F5B547; color: #2A1A00' : 'border: 2px solid #F5B547'),
      optBtn: cta(!over || s.ack, 'var(--text)', 'var(--inv-fg)'), optLabel: over && !s.ack ? 'Confirm the risk to continue' : 'Buy ' + s.lots + ' lot · ' + INR(cost, 0), placeOpt: () => this.placeOpt(),
      ordTitle: o ? (o.kind === 'opt' ? 'Buy ' + o.sym : 'Buy ' + o.qty + ' ' + o.sym) : '', ordSub: o ? o.type + ' · ' + INR(o.total) : '',
      ordHeadline: filled ? '✓ Order complete' : 'Your order is live at NSE',
      ordBanner: 'border-radius: 14px; padding: 12px 14px; font-size: 14px; font-weight: 700; ' + (filled ? 'background: rgba(47,209,139,0.12); color: var(--ok-fg); border: 1px solid rgba(47,209,139,0.35)' : 'background: rgba(110,139,255,0.12); color: var(--accent-fg); border: 1px solid rgba(110,139,255,0.35)'),
      steps, toastSupport: () => this.toast('Chat opened with order details attached'),
      ordBtn: cta(true, filled ? 'var(--text)' : 'var(--ctrl)', filled ? 'var(--inv-fg)' : 'var(--text)'), ordBtnLabel: filled ? (o && o.kind === 'opt' ? 'View positions' : 'View holdings') : 'Cancel order',
      ordDone: () => { if (!filled) { this.timers.forEach(clearTimeout); this.toast('Order cancelled. ' + INR(o ? o.total : 0) + ' released.'); this.tab('home'); return; } this.tab(o && o.kind === 'opt' ? 'positions' : 'home'); },
      posRows, posPnl: SGN(posTotal), posColor: posTotal >= 0 ? UP : DOWN, posCount: s.positions.length + ' position' + (s.positions.length === 1 ? '' : 's'),
      hasPos: s.positions.length > 0, noPos: s.positions.length === 0,
      askExitAll: () => this.setState({ sheet: { kind: 'all' } }),
      hasSheet: !!sh, closeSheet: () => this.setState({ sheet: null }), confirmSheet: () => this.confirmSheet(),
      sheetTitle: sh ? (sh.kind === 'all' ? 'Exit all ' + s.positions.length + ' positions?' : 'Exit ' + (shPos ? shPos.name : '') + '?') : '',
      sheetBody: sh ? (sh.kind === 'all' ? 'Market orders go out for every position. Estimated P&L if filled now: ' + SGN(posTotal) + '.' : 'A market order goes out now. Estimated P&L: ' + (shPos ? SGN(this.posPnl(shPos)) : '') + '.') : '',
      sheetCta: sh ? (sh.kind === 'all' ? 'Exit all at market' : 'Exit at market') : '',
      heat: heatVals.map(([d, v]) => ({ day: String(d), style: 'width: 100%; height: 30px; border-radius: 7px; background: ' + (v >= 0 ? (v > 500 ? '#2FD18B' : 'rgba(47,209,139,0.45)') : (v < -500 ? '#FF6B5E' : 'rgba(255,107,94,0.45)')) })),
      onLoss: (e) => this.setState({ lossLimit: +e.target.value }),
      pctOpts: [5, 10, 20].map(v => ({ label: v + '%', pick: () => this.setState({ maxPct: v }), style: 'width: 48px; height: 36px; border-radius: 10px; font-size: 13px; font-weight: 700; ' + (s.maxPct === v ? 'border: 1.5px solid #6E8BFF; background: rgba(110,139,255,0.14); color: var(--text)' : 'border: 1px solid var(--ctrl-border); background: var(--ctrl); color: var(--sub)') })),
      toggles: [['Cool-off after 3 losses', '30 min pause before the next F&O order', 'cool'], ['Expiry-day reminder', 'Show time decay before expiry-day orders', 'expiry']].map(([t, sub, k]) => ({ title: t, sub, pressed: String(s[k]), track: sw(s[k]), tap: () => this.setState({ [k]: !s[k] }) })),
      hasToast: !!s.toast, toast: s.toast || '',
      rootStyle, clockStr,
      toggleTheme: () => this.setState({ theme: isLight ? 'dark' : 'light' }),
      themeLabel: isLight ? 'Switch to dark mode' : 'Switch to light mode',
      themeIcon: isLight ? 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z' : 'M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
      themeOpts: [['dark', 'Dark'], ['light', 'Light']].map(([k, l]) => ({ label: l, pick: () => this.setState({ theme: k }), style: 'width: 64px; height: 36px; border-radius: 10px; font-size: 13px; font-weight: 700; ' + (s.theme === k ? 'border: 1.5px solid #6E8BFF; background: rgba(110,139,255,0.14); color: var(--text)' : 'border: 1px solid var(--ctrl-border); background: var(--ctrl); color: var(--sub)') }))
    };
  }

  render() {
    const v = this.renderVals();
    return (
<div className="st" style={css(`${v.rootStyle}`)}>
<div className="fake-sb" style={css('height: 44px; flex-shrink: 0; padding: 0 22px 0 30px; display: flex; justify-content: space-between; align-items: center; color: var(--text)')}>
<span className="num" style={css('font-size: 15px; font-weight: 700')}>{v.clockStr}</span>
<div role="img" aria-label="Full signal, Wi-Fi connected, battery 86%" style={css('display: flex; align-items: center; gap: 6px')}>
<svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor"></rect><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor"></rect><rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor"></rect><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor"></rect></svg>
<svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><path d="M1 4.2a10 10 0 0 1 14 0M3.5 6.9a6.4 6.4 0 0 1 9 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"></path><path d="M5.8 9.4a3.2 3.2 0 0 1 4.4 0L8 11.6z" fill="currentColor"></path></svg>
<svg width="27" height="13" viewBox="0 0 27 13" aria-hidden="true"><rect x="0.5" y="0.5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" strokeOpacity="0.45"></rect><rect x="2" y="2" width="17" height="9" rx="2" fill="currentColor"></rect><path d="M25 4.5v4a2 2 0 0 0 0-4z" fill="currentColor" fillOpacity="0.45"></path></svg>
</div>
</div>

{v.isHome && (<>
<div className="screen scroll" style={css('flex: 1; padding: 18px 18px 20px; display: flex; flex-direction: column; gap: 14px')}>
<div style={css('display: flex; justify-content: space-between; align-items: center')}>
<div style={css('display: flex; align-items: center; gap: 10px')}>
<div style={css('width: 40px; height: 40px; border-radius: 20px; background: var(--avatar); display: flex; align-items: center; justify-content: center; font-weight: 700; color: var(--accent-fg)')}>RK</div>
<div><div style={css('font-size: 12px; color: var(--muted)')}>Good morning</div><div style={css('font-size: 16px; font-weight: 700')}>Ravi Kumar</div></div>
</div>
<div style={css('display: flex; gap: 8px')}>
<button aria-label={v.themeLabel} onClick={v.toggleTheme} style={css('width: 44px; height: 44px; border-radius: 22px; border: 1px solid var(--border); background: var(--surface); color: var(--text); display: flex; align-items: center; justify-content: center')}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d={v.themeIcon}></path></svg></button>
<button aria-label="Search" onClick={v.goWatch} style={css('width: 44px; height: 44px; border-radius: 22px; border: 1px solid var(--border); background: var(--surface); display: flex; align-items: center; justify-content: center')}>
<svg width="19" height="19" viewBox="0 0 24 24" fill="none" style={css('stroke: var(--text)')} strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-4-4"></path></svg>
</button>
</div>
</div>
<button onClick={v.toggleDegraded} style={css(`${v.pillStyle}`)}><span style={css(`${v.pillDot}`)}></span>{v.pillText}</button>
<div style={css('background: linear-gradient(160deg, var(--hero1) 0%, var(--hero2) 70%); border: 1px solid var(--hero-border); border-radius: 22px; padding: 18px; display: flex; flex-direction: column; gap: 4px')}>
<div style={css('font-size: 13px; color: var(--sub)')}>Portfolio value</div>
<div className="num" style={css('font-size: 32px; font-weight: 800; letter-spacing: -0.5px')}>{v.pfValue}</div>
<div className="num" style={css(`font-size: 14px; font-weight: 600; color: ${v.dayColor}`)}>{v.dayText} today</div>
<div style={css('display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 12px')}>
<div style={css('background: var(--tile); border-radius: 12px; padding: 10px')}><div style={css('font-size: 11px; color: var(--sub)')}>Invested</div><div className="num" style={css('font-size: 15px; font-weight: 700')}>{v.pfInvested}</div></div>
<div style={css('background: var(--tile); border-radius: 12px; padding: 10px')}><div style={css('font-size: 11px; color: var(--sub)')}>Overall return</div><div className="num" style={css(`font-size: 15px; font-weight: 700; color: ${v.totColor}`)}>{v.totText}</div></div>
</div>
</div>
<div style={css('display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px')}>
{v.quick.map((q, i) => (<React.Fragment key={i}>
<button onClick={q.tap} style={css('background: var(--surface); border: 1px solid var(--border); border-radius: 14px; height: 68px; color: var(--text); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; font-size: 12px; font-weight: 600')}>
<span style={css('width: 26px; height: 26px; border-radius: 13px; background: var(--avatar); color: var(--accent-fg2); display: flex; align-items: center; justify-content: center; font-size: 16px; font-weight: 700')}>{q.sym}</span>{q.label}</button>
</React.Fragment>))}
</div>
<button onClick={v.goHealth} style={css('background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 14px 16px; display: flex; justify-content: space-between; align-items: center; color: var(--text); text-align: left')}>
<div><div style={css('font-size: 14px; font-weight: 700')}>December F&amp;O</div><div className="num" style={css('font-size: 12px; color: var(--muted); margin-top: 2px')}>−₹2,150 realised · ₹{v.lossLimitStr} daily limit on</div></div>
<span style={css('font-size: 13px; color: var(--accent-fg2); font-weight: 600')}>Health →</span>
</button>
<div style={css('display: flex; justify-content: space-between; align-items: baseline')}><span style={css('font-size: 17px; font-weight: 700')}>Holdings</span><span style={css('font-size: 12px; color: var(--muted)')}>Tap a stock</span></div>
<div style={css('background: var(--surface); border: 1px solid var(--border); border-radius: 16px; overflow: hidden')}>
{v.holdRows.map((h, i) => (<React.Fragment key={i}>
<button onClick={h.open} style={css('width: 100%; background: transparent; border: none; border-bottom: 1px solid var(--divider); padding: 13px 16px; display: flex; justify-content: space-between; align-items: center; color: var(--text); text-align: left')}>
<div><div style={css('font-size: 15px; font-weight: 700')}>{h.sym}</div><div className="num" style={css('font-size: 12px; color: var(--muted); margin-top: 2px')}>{h.meta}</div></div>
<div style={css('text-align: right')}><div className="num" style={css('font-size: 15px; font-weight: 600')}>{h.price}</div><div className="num" style={css(`font-size: 12px; color: ${h.color}; margin-top: 2px`)}>{h.pnl}</div></div>
</button>
</React.Fragment>))}
</div>
</div>
</>)}

{v.isWatch && (<>
<div className="screen scroll" style={css('flex: 1; padding: 18px; display: flex; flex-direction: column; gap: 14px')}>
<div style={css('font-size: 24px; font-weight: 800')}>Watchlist</div>
<div style={css('display: flex; align-items: center; gap: 10px; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 0 14px; height: 48px; color: var(--muted); font-size: 14px')}>
<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-4-4"></path></svg>Search stocks, F&amp;O, ETFs
</div>
<div style={css('display: flex; gap: 8px')}>
<span style={css('padding: 8px 14px; border-radius: 999px; background: var(--text); color: var(--inv-fg); font-size: 13px; font-weight: 700')}>My list</span>
<span style={css('padding: 8px 14px; border-radius: 999px; background: var(--surface); border: 1px solid var(--border); color: var(--sub2); font-size: 13px; font-weight: 600')}>Nifty 50</span>
<span style={css('padding: 8px 14px; border-radius: 999px; background: var(--surface); border: 1px solid var(--border); color: var(--sub2); font-size: 13px; font-weight: 600')}>F&amp;O</span>
</div>
<div style={css('background: var(--surface); border: 1px solid var(--border); border-radius: 16px; overflow: hidden')}>
{v.watchRows.map((w, i) => (<React.Fragment key={i}>
<button onClick={w.open} style={css('width: 100%; background: transparent; border: none; border-bottom: 1px solid var(--divider); padding: 13px 16px; display: flex; align-items: center; gap: 12px; color: var(--text); text-align: left')}>
<div style={css('flex: 1')}><div style={css('font-size: 15px; font-weight: 700')}>{w.sym}</div><div style={css('font-size: 12px; color: var(--muted); margin-top: 2px')}>{w.name}</div></div>
<svg width="56" height="24" viewBox="0 0 56 24" aria-hidden="true"><path d={w.spark} fill="none" stroke={w.color} strokeWidth="1.8"></path></svg>
<div style={css('text-align: right; min-width: 92px')}><div className="num" style={css('font-size: 15px; font-weight: 600')}>{w.price}</div><div className="num" style={css(`font-size: 12px; color: ${w.color}; margin-top: 2px`)}>{w.chg}</div></div>
</button>
</React.Fragment>))}
</div>
</div>
</>)}

{v.isStock && (<>
<div className="screen" style={css('flex: 1; display: flex; flex-direction: column; min-height: 0')}>
<div className="scroll" style={css('flex: 1; padding: 10px 18px 16px; display: flex; flex-direction: column; gap: 14px')}>
<div style={css('display: flex; justify-content: space-between; align-items: center')}>
<button aria-label="Back" onClick={v.back} style={css('width: 44px; height: 44px; border: none; background: transparent; color: var(--text); display: flex; align-items: center; padding: 0')}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 5l-7 7 7 7"></path></svg></button>
<button onClick={v.toggleDegraded} style={css(`${v.pillStyleSm}`)}><span style={css(`${v.pillDot}`)}></span>{v.pillShort}</button>
</div>
<div>
<div style={css('font-size: 13px; color: var(--muted)')}>{v.stName} · NSE</div>
<div style={css('font-size: 28px; font-weight: 800')}>{v.stSym}</div>
<div style={css('display: flex; align-items: baseline; gap: 10px; margin-top: 2px')}><span className="num" style={css('font-size: 30px; font-weight: 700')}>{v.stPrice}</span><span className="num" style={css(`font-size: 14px; font-weight: 600; color: ${v.stColor}`)}>{v.stChg}</span></div>
</div>
<div style={css('background: var(--surface); border: 1px solid var(--border); border-radius: 18px; padding: 14px; display: flex; flex-direction: column; gap: 12px')}>
<svg width="100%" height="160" viewBox="0 0 320 160" preserveAspectRatio="none" role="img" aria-label="Price chart">
<line x1="0" y1={v.stBase} x2="320" y2={v.stBase} style={css('stroke: var(--stroke)')} strokeDasharray="4 4"></line>
<path d={v.stArea} fill={v.stFill} stroke="none"></path>
<path d={v.stPath} fill="none" stroke={v.stColor} strokeWidth="2.2"></path>
</svg>
<div style={css('display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px')}>
{v.ranges.map((r, i) => (<React.Fragment key={i}>
<button onClick={r.pick} style={css(`${r.style}`)}>{r.label}</button>
</React.Fragment>))}
</div>
</div>
{v.stHas && (<>
<div style={css('background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 14px 16px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); row-gap: 12px')}>
<div><div style={css('font-size: 12px; color: var(--muted)')}>Your shares</div><div className="num" style={css('font-size: 15px; font-weight: 700')}>{v.stQty}</div></div>
<div><div style={css('font-size: 12px; color: var(--muted)')}>Your return</div><div className="num" style={css(`font-size: 15px; font-weight: 700; color: ${v.stRetColor}`)}>{v.stRet}</div></div>
</div>
</>)}
{v.stOpt && (<>
<button onClick={v.goOption} style={css('background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 14px 16px; display: flex; justify-content: space-between; align-items: center; color: var(--text); text-align: left')}>
<div><div style={css('font-size: 15px; font-weight: 700')}>Trade INFY options</div><div style={css('font-size: 12px; color: var(--muted); margin-top: 2px')}>See your max loss before you buy</div></div>
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={css('stroke: var(--muted)')} strokeWidth="2" aria-hidden="true"><path d="M9 5l7 7-7 7"></path></svg>
</button>
</>)}
</div>
<div style={css('padding: 12px 18px 22px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; border-top: 1px solid var(--divider); background: var(--bar)')}>
<button onClick={v.toastSell} style={css('height: 54px; border-radius: 16px; border: 1.5px solid var(--stroke); background: transparent; color: var(--text); font-size: 16px; font-weight: 700')}>Sell</button>
<button onClick={v.goBuy} style={css('height: 54px; border-radius: 16px; border: none; background: #2FD18B; color: #062014; font-size: 16px; font-weight: 800')}>Buy</button>
</div>
</div>
</>)}

{v.isBuy && (<>
<div className="screen" style={css('flex: 1; display: flex; flex-direction: column; min-height: 0')}>
<div className="scroll" style={css('flex: 1; padding: 10px 18px 16px; display: flex; flex-direction: column; gap: 14px')}>
<div style={css('display: flex; align-items: center; gap: 6px')}>
<button aria-label="Back" onClick={v.back} style={css('width: 44px; height: 44px; border: none; background: transparent; color: var(--text); display: flex; align-items: center; padding: 0')}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 5l-7 7 7 7"></path></svg></button>
<div><div style={css('font-size: 18px; font-weight: 800')}>Buy {v.stSym}</div><div className="num" style={css('font-size: 12px; color: var(--muted)')}>LTP {v.stPrice} · live</div></div>
</div>
<div style={css('display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 4px')}>
<button onClick={v.setDelivery} style={css(`${v.segDel}`)}>Delivery</button>
<button onClick={v.setIntraday} style={css(`${v.segIntra}`)}>Intraday</button>
</div>
<div style={css('background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 14px 16px; display: flex; justify-content: space-between; align-items: center')}>
<div><div style={css('font-size: 12px; color: var(--muted)')}>Quantity</div><div className="num" style={css('font-size: 26px; font-weight: 800')}>{v.qty}</div></div>
<div style={css('display: flex; gap: 10px')}>
<button aria-label="Decrease quantity" onClick={v.qtyDown} style={css('width: 48px; height: 48px; border-radius: 14px; border: 1px solid var(--ctrl-border); background: var(--ctrl); color: var(--text); font-size: 24px; font-weight: 600')}>−</button>
<button aria-label="Increase quantity" onClick={v.qtyUp} style={css('width: 48px; height: 48px; border-radius: 14px; border: 1px solid var(--ctrl-border); background: var(--ctrl); color: var(--text); font-size: 24px; font-weight: 600')}>+</button>
</div>
</div>
<div style={css('display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px')}>
<button onClick={v.setMarket} style={css(`${v.segMkt}`)}>Market<br /><span style={css('font-size: 11px; font-weight: 500; opacity: .75')}>Best price now</span></button>
<button onClick={v.setLimit} style={css(`${v.segLim}`)}>Limit<br /><span className="num" style={css('font-size: 11px; font-weight: 500; opacity: .75')}>At {v.limitStr}</span></button>
</div>
<div style={css('background: var(--surface); border: 1px solid var(--border); border-radius: 16px; overflow: hidden')}>
<div style={css('padding: 14px 16px; display: flex; justify-content: space-between; font-size: 14px')}><span style={css('color: var(--sub2)')}>Order value</span><span className="num" style={css('font-weight: 700')}>{v.ordValue}</span></div>
<button onClick={v.toggleCharges} style={css('width: 100%; border: none; border-top: 1px solid var(--divider); background: transparent; padding: 14px 16px; display: flex; justify-content: space-between; align-items: center; color: var(--text); font-size: 14px')}>
<span style={css('color: var(--sub2)')}>Taxes &amp; charges <span style={css('color: var(--accent-fg2); font-weight: 600')}>{v.chargesCta}</span></span><span className="num" style={css('font-weight: 700')}>{v.chTotal}</span>
</button>
{v.chargesOpen && (<>
<div style={css('padding: 0 16px 12px; display: flex; flex-direction: column; gap: 8px; font-size: 13px; color: var(--sub)')}>
{v.chRows.map((c, i) => (<React.Fragment key={i}>
<div style={css('display: flex; justify-content: space-between')}><span>{c.k}</span><span className="num">{c.v}</span></div>
</React.Fragment>))}
<div style={css('font-size: 12px; color: var(--muted); line-height: 1.45; margin-top: 4px')}>A DP charge of about ₹15 applies when you sell delivery shares. Estimates.</div>
</div>
</>)}
<div style={css('padding: 14px 16px; border-top: 1px solid var(--divider); display: flex; justify-content: space-between; font-size: 16px; font-weight: 800')}><span>You pay</span><span className="num">{v.ordTotal}</span></div>
</div>
<div style={css('display: flex; justify-content: space-between; font-size: 13px; color: var(--muted)')}><span>Available to trade</span><span className="num" style={css(`color: ${v.fundsColor}; font-weight: 600`)}>{v.fundsStr}</span></div>
</div>
<div style={css('padding: 12px 18px 22px; border-top: 1px solid var(--divider); background: var(--bar)')}>
<button onClick={v.placeEq} style={css(`${v.buyBtn}`)}>{v.buyLabel}</button>
</div>
</div>
</>)}

{v.isOption && (<>
<div className="screen" style={css('flex: 1; display: flex; flex-direction: column; min-height: 0')}>
<div className="scroll" style={css('flex: 1; padding: 10px 18px 16px; display: flex; flex-direction: column; gap: 12px')}>
<div style={css('display: flex; align-items: center; gap: 6px')}>
<button aria-label="Back" onClick={v.back} style={css('width: 44px; height: 44px; border: none; background: transparent; color: var(--text); display: flex; align-items: center; padding: 0')}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 5l-7 7 7 7"></path></svg></button>
<div><div style={css('font-size: 18px; font-weight: 800')}>INFY 1600 CE</div><div style={css('font-size: 12px; color: var(--muted)')}>Call option · expires 29 Dec · lot 400</div></div>
</div>
<div style={css('display: flex; gap: 10px')}>
<div style={css('flex: 1; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 10px 12px')}><div style={css('font-size: 11px; color: var(--muted)')}>Premium (live)</div><div className="num" style={css('font-size: 19px; font-weight: 800')}>{v.premStr}</div></div>
<div style={css('flex: 1.3; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 8px 10px; display: flex; align-items: center; justify-content: space-between')}>
<button aria-label="Fewer lots" onClick={v.lotsDown} style={css('width: 40px; height: 40px; border-radius: 12px; border: 1px solid var(--ctrl-border); background: var(--ctrl); color: var(--text); font-size: 20px')}>−</button>
<div style={css('text-align: center')}><div style={css('font-size: 11px; color: var(--muted)')}>Lots</div><div className="num" style={css('font-size: 19px; font-weight: 800')}>{v.lots}</div></div>
<button aria-label="More lots" onClick={v.lotsUp} style={css('width: 40px; height: 40px; border-radius: 12px; border: 1px solid var(--ctrl-border); background: var(--ctrl); color: var(--text); font-size: 20px')}>+</button>
</div>
</div>
<div style={css('background: var(--surface); border: 1px solid var(--border); border-radius: 18px; padding: 16px; display: flex; flex-direction: column; gap: 12px')}>
<div style={css('font-size: 11px; font-weight: 700; color: var(--muted); letter-spacing: 0.8px')}>BEFORE YOU BUY</div>
<div style={css('display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px')}>
<div><div style={css('font-size: 12px; color: var(--muted)')}>Most you can lose</div><div className="num" style={css('font-size: 20px; font-weight: 800; color: var(--down)')}>{v.optCost}</div></div>
<div><div style={css('font-size: 12px; color: var(--muted)')}>Breakeven at expiry</div><div className="num" style={css('font-size: 20px; font-weight: 800')}>{v.beStr}</div><div className="num" style={css('font-size: 12px; color: var(--muted)')}>INFY must rise {v.beMove}</div></div>
</div>
<svg width="100%" height="92" viewBox="0 0 320 92" role="img" aria-label="Payoff at expiry">
<line x1="0" y1="48" x2="320" y2="48" style={css('stroke: var(--stroke)')}></line>
<path d="M0 76 L150 76 L320 8" fill="none" style={css('stroke: var(--text)')} strokeWidth="2.2"></path>
<line x1="150" y1="14" x2="150" y2="88" style={css('stroke: var(--stroke)')} strokeDasharray="3 3"></line>
<circle cx="219" cy="48" r="4.5" style={css('fill: #6E8BFF')}></circle>
<text x="4" y="89" fontSize="10" style={css('fill: var(--sub)')} fontFamily="Inter">Max loss</text>
<text x="227" y="62" fontSize="10" style={css('fill: var(--accent-fg2)')} fontFamily="Inter">Breakeven</text>
<text x="132" y="11" fontSize="10" style={css('fill: var(--sub)')} fontFamily="Inter">1600</text>
</svg>
<div>
<div style={css('display: flex; justify-content: space-between; font-size: 13px')}><span style={css('color: var(--sub2)')}>Share of your funds</span><span className="num" style={css(`font-weight: 700; color: ${v.pctColor}`)}>{v.pctStr} · limit {v.maxPct}%</span></div>
<div style={css('height: 8px; background: var(--border); border-radius: 4px; margin-top: 8px; position: relative')}>
<div style={css(`${v.pctBar}`)}></div>
<div style={css(`${v.pctMark}`)}></div>
</div>
</div>
<div className="num" style={css('font-size: 12px; color: var(--sub)')}>Time decay: this option loses about {v.thetaStr} a day if INFY doesn't move.</div>
</div>
{v.overLimit && (<>
<button onClick={v.toggleAck} style={css('background: rgba(245,181,71,0.12); border: 1px solid rgba(245,181,71,0.4); border-radius: 14px; padding: 12px 14px; display: flex; gap: 12px; align-items: flex-start; text-align: left; color: var(--warn-fg)')}>
<span style={css(`${v.ackBox}`)}>{v.ackTick}</span>
<span className="num" style={css('font-size: 13px; line-height: 1.45')}>This is above your {v.maxPct}% limit. I understand I can lose the full {v.optCost}.</span>
</button>
</>)}
<div style={css('font-size: 12px; color: var(--muted); line-height: 1.45')}>SEBI study: about 9 in 10 individual F&amp;O traders made a net loss in FY26.</div>
</div>
<div style={css('padding: 12px 18px 22px; border-top: 1px solid var(--divider); background: var(--bar)')}>
<button onClick={v.placeOpt} style={css(`${v.optBtn}`)}>{v.optLabel}</button>
</div>
</div>
</>)}

{v.isOrder && (<>
<div className="screen" style={css('flex: 1; display: flex; flex-direction: column; min-height: 0')}>
<div className="scroll" style={css('flex: 1; padding: 10px 18px 16px; display: flex; flex-direction: column; gap: 14px')}>
<div style={css('display: flex; align-items: center; gap: 6px')}>
<button aria-label="Close" onClick={v.goHome} style={css('width: 44px; height: 44px; border: none; background: transparent; color: var(--text); display: flex; align-items: center; padding: 0')}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button>
<div><div style={css('font-size: 18px; font-weight: 800')}>{v.ordTitle}</div><div className="num" style={css('font-size: 12px; color: var(--muted)')}>{v.ordSub}</div></div>
</div>
<div style={css(`${v.ordBanner}`)}>{v.ordHeadline}</div>
<div style={css('background: var(--surface); border: 1px solid var(--border); border-radius: 18px; padding: 18px 16px')}>
{v.steps.map((s, i) => (<React.Fragment key={i}>
<div style={css('display: flex; gap: 14px')}>
<div style={css('display: flex; flex-direction: column; align-items: center; width: 22px')}>
<div className={s.cls} style={css(`${s.dot}`)}>{s.tick}</div>
<div style={css(`${s.line}`)}></div>
</div>
<div style={css('flex: 1; padding-bottom: 16px')}>
<div style={css('display: flex; justify-content: space-between; gap: 8px')}><span style={css(`${s.labelStyle}`)}>{s.label}</span><span className="num" style={css('font-size: 12px; color: var(--muted)')}>{s.time}</span></div>
<div className="num" style={css('font-size: 12px; color: var(--muted); margin-top: 3px; line-height: 1.45')}>{s.sub}</div>
</div>
</div>
</React.Fragment>))}
</div>
<button onClick={v.toastSupport} style={css('background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 14px 16px; display: flex; gap: 12px; align-items: center; color: var(--text); text-align: left')}>
<svg width="22" height="22" viewBox="0 0 24 24" fill="none" style={css('stroke: var(--accent-fg2)')} strokeWidth="1.8" aria-hidden="true"><path d="M4 5h16v11H8l-4 4z"></path></svg>
<div style={css('flex: 1')}><div style={css('font-size: 14px; font-weight: 700')}>Something looks wrong?</div><div style={css('font-size: 12px; color: var(--muted)')}>Chat now. This order is attached for the agent.</div></div>
</button>
</div>
<div style={css('padding: 12px 18px 22px; border-top: 1px solid var(--divider); background: var(--bar)')}>
<button onClick={v.ordDone} style={css(`${v.ordBtn}`)}>{v.ordBtnLabel}</button>
</div>
</div>
</>)}

{v.isPos && (<>
<div className="screen scroll" style={css('flex: 1; padding: 18px; display: flex; flex-direction: column; gap: 14px')}>
<div style={css('font-size: 24px; font-weight: 800')}>Positions</div>
{v.degraded && (<>
<div style={css('background: rgba(245,181,71,0.12); border: 1px solid rgba(245,181,71,0.4); border-radius: 16px; padding: 14px; display: flex; flex-direction: column; gap: 6px')}>
<div style={css('display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 700; color: var(--warn-fg)')}><span style={css('width: 8px; height: 8px; border-radius: 4px; background: #F5B547')}></span>Prices delayed by about 8 seconds</div>
<div style={css('font-size: 13px; color: var(--warn-fg); line-height: 1.45')}>Heavy load at market open. Orders and exits are going through normally. Exit buttons stay available.</div>
</div>
</>)}
<div style={css('background: var(--surface); border: 1px solid var(--border); border-radius: 18px; padding: 16px; display: flex; justify-content: space-between; align-items: center')}>
<div><div style={css('font-size: 12px; color: var(--muted)')}>Today's P&amp;L</div><div className="num" style={css(`font-size: 26px; font-weight: 800; color: ${v.posColor}`)}>{v.posPnl}</div></div>
<div className="num" style={css('text-align: right; font-size: 12px; color: var(--muted); line-height: 1.6')}>{v.posCount} open<br />Live</div>
</div>
{v.hasPos && (<>
<div style={css('background: var(--surface); border: 1px solid var(--border); border-radius: 18px; overflow: hidden')}>
{v.posRows.map((p, i) => (<React.Fragment key={i}>
<div style={css('padding: 14px 16px; border-bottom: 1px solid var(--divider); display: flex; align-items: center; gap: 12px')}>
<div style={css('flex: 1')}><div style={css('font-size: 15px; font-weight: 700')}>{p.name}</div><div className="num" style={css('font-size: 12px; color: var(--muted); margin-top: 2px')}>{p.meta}</div><div className="num" style={css(`font-size: 14px; font-weight: 700; color: ${p.color}; margin-top: 4px`)}>{p.pnl}</div></div>
<button onClick={p.exit} style={css('height: 42px; padding: 0 18px; border-radius: 12px; border: 1.5px solid var(--stroke); background: transparent; color: var(--text); font-size: 14px; font-weight: 700')}>Exit</button>
</div>
</React.Fragment>))}
</div>
<button onClick={v.askExitAll} style={css('height: 54px; border-radius: 16px; border: none; background: #FF6B5E; color: #2A0A06; font-size: 16px; font-weight: 800')}>Exit all positions</button>
</>)}
{v.noPos && (<>
<div style={css('background: var(--surface); border: 1px dashed var(--ctrl-border); border-radius: 18px; padding: 28px 18px; text-align: center; color: var(--sub); font-size: 14px; line-height: 1.5')}>No open positions.<br />Your exits are complete.</div>
</>)}
<button onClick={v.toggleDegraded} style={css('background: transparent; border: none; color: var(--muted); font-size: 12px; text-decoration: underline; padding: 8px')}>Demo: {v.degradedCta}</button>
</div>
</>)}

{v.isHealth && (<>
<div className="screen scroll" style={css('flex: 1; padding: 18px; display: flex; flex-direction: column; gap: 14px')}>
<div><div style={css('font-size: 24px; font-weight: 800')}>Trading health</div><div style={css('font-size: 13px; color: var(--muted); margin-top: 2px')}>Your F&amp;O in December and the limits you set</div></div>
<div style={css('background: var(--surface); border: 1px solid var(--border); border-radius: 18px; padding: 16px; display: flex; flex-direction: column; gap: 14px')}>
<div style={css('display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px')}>
<div><div style={css('font-size: 11px; color: var(--muted)')}>Net P&amp;L</div><div className="num" style={css('font-size: 17px; font-weight: 800; color: var(--down)')}>−₹2,150</div></div>
<div><div style={css('font-size: 11px; color: var(--muted)')}>Win rate</div><div className="num" style={css('font-size: 17px; font-weight: 800')}>5 of 14</div></div>
<div><div style={css('font-size: 11px; color: var(--muted)')}>Charges</div><div className="num" style={css('font-size: 17px; font-weight: 800')}>₹1,240</div></div>
</div>
<div style={css('display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 6px')} role="img" aria-label="Daily results for 8 trading days">
{v.heat.map((d, i) => (<React.Fragment key={i}>
<div style={css('display: flex; flex-direction: column; align-items: center; gap: 4px')}><div style={css(`${d.style}`)}></div><span style={css('font-size: 10px; color: var(--muted)')}>{d.day}</span></div>
</React.Fragment>))}
</div>
<div style={css('font-size: 13px; color: var(--sub2); line-height: 1.45')}>Your biggest loss was on expiry day, 9 Dec. Charges were 58% of your net loss.</div>
</div>
<div style={css('font-size: 11px; font-weight: 700; color: var(--muted); letter-spacing: 0.8px')}>YOUR LIMITS</div>
<div style={css('background: var(--surface); border: 1px solid var(--border); border-radius: 18px; overflow: hidden')}>
<div style={css('padding: 14px 16px; border-bottom: 1px solid var(--divider)')}>
<div style={css('display: flex; justify-content: space-between; align-items: center')}><label htmlFor="st-loss" style={css('font-size: 14px; font-weight: 700')}>Daily loss limit</label><span className="num" style={css('font-size: 15px; font-weight: 800')}>₹{v.lossLimitStr}</span></div>
<input id="st-loss" type="range" min="500" max="10000" step="500" value={v.lossLimit} onChange={v.onLoss} style={css('margin-top: 10px')} />
<div style={css('font-size: 12px; color: var(--muted)')}>New F&amp;O orders pause for the day after this.</div>
</div>
<div style={css('padding: 14px 16px; border-bottom: 1px solid var(--divider); display: flex; justify-content: space-between; align-items: center')}>
<div><div style={css('font-size: 14px; font-weight: 700')}>Max per trade</div><div style={css('font-size: 12px; color: var(--muted)')}>Ask me to confirm above this</div></div>
<div style={css('display: flex; gap: 6px')}>
{v.pctOpts.map((o, i) => (<React.Fragment key={i}><button onClick={o.pick} style={css(`${o.style}`)}>{o.label}</button></React.Fragment>))}
</div>
</div>
{v.toggles.map((t, i) => (<React.Fragment key={i}>
<div style={css('padding: 14px 16px; border-bottom: 1px solid var(--divider); display: flex; justify-content: space-between; align-items: center; gap: 12px')}>
<div><div style={css('font-size: 14px; font-weight: 700')}>{t.title}</div><div style={css('font-size: 12px; color: var(--muted)')}>{t.sub}</div></div>
<button aria-label={t.title} aria-pressed={t.pressed} onClick={t.tap} style={css(`${t.track}`)}><span style={css('width: 24px; height: 24px; border-radius: 12px; background: #FFFFFF; display: block')}></span></button>
</div>
</React.Fragment>))}
</div>
<div style={css('font-size: 11px; font-weight: 700; color: var(--muted); letter-spacing: 0.8px')}>APPEARANCE</div>
<div style={css('background: var(--surface); border: 1px solid var(--border); border-radius: 18px; padding: 14px 16px; display: flex; justify-content: space-between; align-items: center; gap: 12px')}>
<div><div style={css('font-size: 14px; font-weight: 700')}>Theme</div><div style={css('font-size: 12px; color: var(--muted)')}>Applies to every screen</div></div>
<div style={css('display: flex; gap: 6px')}>{v.themeOpts.map((o, i) => (<React.Fragment key={i}><button onClick={o.pick} style={css(`${o.style}`)}>{o.label}</button></React.Fragment>))}</div>
</div>
</div>
</>)}

{v.showTabs && (<>
<nav style={css('height: 74px; padding-bottom: 8px; background: var(--bar); border-top: 1px solid var(--divider); display: grid; grid-template-columns: repeat(4, minmax(0, 1fr))')}>
{v.tabs.map((t, i) => (<React.Fragment key={i}>
<button onClick={t.tap} style={css(`border: none; background: transparent; color: ${t.color}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; font-size: 11px; font-weight: 600`)}>
<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={t.icon}></path></svg>{t.label}</button>
</React.Fragment>))}
</nav>
</>)}

{v.hasSheet && (<>
<div style={css('position: absolute; inset: 0; background: rgba(0,0,0,0.55); display: flex; flex-direction: column; justify-content: flex-end')}>
<button aria-label="Close" onClick={v.closeSheet} style={css('flex: 1; border: none; background: transparent')}></button>
<div className="sheet" style={css('background: var(--surface); border-top-left-radius: 24px; border-top-right-radius: 24px; padding: 10px 20px 26px; display: flex; flex-direction: column; gap: 14px')}>
<div style={css('width: 40px; height: 4px; border-radius: 2px; background: var(--stroke); align-self: center')}></div>
<div style={css('font-size: 19px; font-weight: 800')}>{v.sheetTitle}</div>
<div className="num" style={css('font-size: 14px; color: var(--sub2); line-height: 1.5')}>{v.sheetBody}</div>
<button onClick={v.confirmSheet} style={css('height: 54px; border-radius: 16px; border: none; background: #FF6B5E; color: #2A0A06; font-size: 16px; font-weight: 800')}>{v.sheetCta}</button>
<button onClick={v.closeSheet} style={css('height: 44px; border: none; background: transparent; color: var(--sub2); font-size: 15px; font-weight: 600')}>Keep positions</button>
</div>
</div>
</>)}

{v.hasToast && (<>
<div className="toast" style={css('position: absolute; left: 50%; bottom: 96px; transform: translateX(-50%); background: var(--text); color: var(--inv-fg); border-radius: 14px; padding: 12px 16px; font-size: 13px; font-weight: 600; width: 330px; box-shadow: 0 10px 30px rgba(0,0,0,0.4)')}>{v.toast}</div>
</>)}
</div>
    );
  }
}

export default App;
