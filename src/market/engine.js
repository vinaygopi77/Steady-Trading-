// Simulated market: sample instruments and a random-walk price feed.
// Everything here is sample data. Nothing connects to a real broker.

export const INSTRUMENTS = {
  INFY:      { name: 'Infosys Ltd',                 prev: 1568.95, start: 1588.40 },
  HDFCBANK:  { name: 'HDFC Bank Ltd',               prev: 1735.50, start: 1742.10 },
  TATAPOWER: { name: 'Tata Power Co',               prev: 414.80,  start: 412.65 },
  NIFTYBEES: { name: 'Nippon India Nifty 50 BeES',  prev: 285.73,  start: 286.90 },
  RELIANCE:  { name: 'Reliance Industries',         prev: 1288.00, start: 1296.35 },
  TCS:       { name: 'Tata Consultancy Services',   prev: 3432.00, start: 3410.20 },
};

export const OPTION = { symbol: 'INFY 1600 CE', underlying: 'INFY', strike: 1600, lot: 400, expiry: '29 Dec', thetaPerShare: 0.85, prev: 26.10, start: 24.50 };

export function initialPrices() {
  const p = {};
  for (const k in INSTRUMENTS) p[k] = INSTRUMENTS[k].start;
  p[OPTION.symbol] = OPTION.start;
  return p;
}

// One tick: each price moves a small random step with a slight upward drift.
export function tick(prices) {
  const next = { ...prices };
  for (const k in INSTRUMENTS) next[k] = round2(Math.max(1, next[k] * (1 + (Math.random() - 0.48) * 0.0012)));
  // the option follows its underlying with leverage, plus noise
  const u = next.INFY / prices.INFY - 1;
  next[OPTION.symbol] = round2(Math.max(0.5, prices[OPTION.symbol] * (1 + u * 9 + (Math.random() - 0.5) * 0.006)));
  return next;
}

export const prevClose = (sym) => (sym === OPTION.symbol ? OPTION.prev : INSTRUMENTS[sym].prev);

// Deterministic chart series per symbol and range, ending at the live price.
export function series(sym, range, last) {
  const n = { '1D': 48, '1W': 35, '1M': 30, '1Y': 52, '5Y': 60 }[range] || 40;
  let seed = 0;
  for (const ch of sym + range) seed = (seed * 31 + ch.charCodeAt(0)) % 9973;
  const pts = [];
  let v = 100;
  const drift = last >= prevClose(sym) ? 0.18 : -0.18;
  for (let i = 0; i < n; i++) {
    seed = (seed * 7919 + 13) % 9973;
    v += ((seed / 9973) - 0.5) * 1.3 + drift;
    pts.push(v);
  }
  const scale = last / pts[pts.length - 1];
  return pts.map((p) => p * scale);
}

// Estimated Indian equity charges (sample rates for the prototype).
export function charges({ qty, price, product, side }) {
  const value = qty * price;
  const delivery = product === 'Delivery';
  const brokerage = delivery ? 0 : Math.min(20, value * 0.0003);
  const stt = delivery ? value * 0.001 : side === 'SELL' ? value * 0.00025 : 0;
  const stamp = side === 'BUY' ? value * (delivery ? 0.00015 : 0.00003) : 0;
  const exchange = value * 0.0000297 + value * 0.000001;
  const gst = 0.18 * (brokerage + exchange);
  const dp = side === 'SELL' && delivery ? 15.34 : 0;
  const rows = [['Brokerage', brokerage], ['STT', stt], ['Stamp duty', stamp], ['Exchange + SEBI fees', exchange], ['GST (18%)', gst]];
  if (dp) rows.push(['DP charge', dp]);
  const total = rows.reduce((a, [, v]) => a + v, 0);
  return { value, rows, total, net: side === 'BUY' ? value + total : value - total };
}

const round2 = (n) => Math.round(n * 100) / 100;
