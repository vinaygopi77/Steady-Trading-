// Indian number formatting helpers.
const nf = (d) => new Intl.NumberFormat('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
const cache = {};
const fmt = (n, d = 2) => (cache[d] ||= nf(d)).format(Math.abs(n));

export const inr = (n, d = 2) => (n < 0 ? '−' : '') + '₹' + fmt(n, d);
export const signedInr = (n, d = 2) => (n >= 0 ? '+' : '−') + '₹' + fmt(n, d);
export const pct = (n) => (n >= 0 ? '+' : '−') + Math.abs(n).toFixed(2) + '%';
export const arrow = (n) => (n >= 0 ? '▲' : '▼');
export const tone = (n) => (n >= 0 ? 'c-up' : 'c-down');
export const clock = () => new Date().toLocaleTimeString('en-IN', { hour12: false });
export const shortClock = () => { const d = new Date(); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); };
