import React, { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { initialPrices, tick, OPTION } from './market/engine.js';
import { inr, clock } from './market/format.js';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const readTheme = () => { try { return localStorage.getItem('steady-theme') || 'dark'; } catch { return 'dark'; } };

export function AppProvider({ children }) {
  const [prices, setPrices] = useState(initialPrices);
  const [prevTick, setPrevTick] = useState(initialPrices);
  const [loading, setLoading] = useState(true);
  const [theme, setThemeState] = useState(readTheme);
  const [degraded, setDegraded] = useState(false);
  const [funds, setFunds] = useState(42500);
  const [holdings, setHoldings] = useState({
    INFY: { qty: 40, avg: 1402 }, HDFCBANK: { qty: 60, avg: 1610 }, TATAPOWER: { qty: 120, avg: 388 }, NIFTYBEES: { qty: 300, avg: 262 },
  });
  const [positions, setPositions] = useState([
    { id: 'p1', symbol: OPTION.symbol, kind: 'option', qty: 400, avg: 24.5, product: 'NRML' },
    { id: 'p2', symbol: 'TATAPOWER', kind: 'equity', qty: 100, avg: 407.95, product: 'Intraday' },
  ]);
  const [orders, setOrders] = useState([]);
  const [limits, setLimits] = useState({ maxPct: 10, lossLimit: 2000, cool: true, expiry: true });
  const [sips, setSips] = useState([{ id: 's1', symbol: 'NIFTYBEES', amount: 2000, day: 5, active: true }]);
  const [alerts, setAlerts] = useState([{ id: 'a1', symbol: 'INFY', dir: 'above', price: 1600, fired: false }]);
  const [stack, setStack] = useState([{ name: 'home' }]);
  const [dir, setDir] = useState('push');
  const [sheet, setSheet] = useState(null);
  const [toast, setToast] = useState(null);
  const timers = useRef([]);
  const toastTimer = useRef();

  // market feed: slower and patchy in degraded mode
  useEffect(() => {
    const t0 = setTimeout(() => setLoading(false), 700);
    const iv = setInterval(() => {
      if (degraded && Math.random() < 0.8) return;
      setPrices((p) => { setPrevTick(p); return tick(p); });
    }, 1500);
    return () => { clearTimeout(t0); clearInterval(iv); };
  }, [degraded]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // price alerts: fire once when the live price crosses the target
  useEffect(() => {
    const hit = alerts.filter((a) => !a.fired && (a.dir === 'above' ? prices[a.symbol] >= a.price : prices[a.symbol] <= a.price));
    if (!hit.length) return;
    setAlerts((list) => list.map((a) => (hit.some((h) => h.id === a.id) ? { ...a, fired: true } : a)));
    const a = hit[0];
    notify(`Alert: ${a.symbol} is ${a.dir} ${inr(a.price)} (now ${inr(prices[a.symbol])})`);
  }, [prices]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#F4F5F9' : '#0A0C11');
    try { localStorage.setItem('steady-theme', theme); } catch {}
  }, [theme]);

  const notify = useCallback((msg) => {
    setToast(msg); clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const nav = useMemo(() => ({
    go: (name, params) => { setDir('push'); setStack((s) => [...s, { name, params }]); setSheet(null); },
    back: () => { setDir('pop'); setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)); },
    tab: (name) => { setDir('fade'); setStack([{ name }]); setSheet(null); },
    replace: (name, params) => { setDir('push'); setStack((s) => [...s.slice(0, -1), { name, params }]); },
  }), []);

  // Orders move through: placed → funds checked → at exchange → filled.
  const placeOrder = useCallback((o) => {
    const id = 'o' + Date.now();
    const order = { ...o, id, step: 1, stamps: [clock()], exchId: '1100000' + Math.floor(52800000 + Math.random() * 99999) };
    setOrders((list) => [order, ...list]);
    const at = (ms, step) => timers.current.push(setTimeout(() => {
      setOrders((list) => list.map((x) => (x.id === id && x.step < step && x.status !== 'cancelled' ? { ...x, step, stamps: [...x.stamps, clock()] } : x)));
    }, ms));
    at(500, 2); at(1300, 3);
    timers.current.push(setTimeout(() => {
      let filled = false;
      setOrders((list) => list.map((x) => {
        if (x.id !== id || x.status === 'cancelled') return x;
        filled = true; return { ...x, step: 4, status: 'filled', stamps: [...x.stamps, clock()] };
      }));
      setTimeout(() => { if (filled) settle(o); }, 0);
    }, degraded ? 5200 : 3600));
    return id;
  }, [degraded]);

  const settle = (o) => {
    if (o.kind === 'option') {
      setPositions((ps) => {
        const old = ps.find((p) => p.symbol === o.symbol);
        const rest = ps.filter((p) => p.symbol !== o.symbol);
        const qty = (old?.qty || 0) + o.qty;
        const avg = old ? (old.qty * old.avg + o.qty * o.price) / qty : o.price;
        return [{ id: 'p' + Date.now(), symbol: o.symbol, kind: 'option', qty, avg, product: 'NRML' }, ...rest];
      });
      setFunds((f) => f - o.total);
      notify(`Bought ${o.qty / OPTION.lot} lot of ${o.symbol} at ${inr(o.price)}`);
    } else if (o.side === 'BUY') {
      setHoldings((h) => {
        const cur = h[o.symbol] || { qty: 0, avg: 0 };
        const qty = cur.qty + o.qty;
        return { ...h, [o.symbol]: { qty, avg: (cur.qty * cur.avg + o.qty * o.price) / qty } };
      });
      setFunds((f) => f - o.total);
      notify(`Bought ${o.qty} ${o.symbol} at ${inr(o.price)}`);
    } else {
      setHoldings((h) => {
        const cur = h[o.symbol]; const qty = cur.qty - o.qty; const n = { ...h };
        if (qty <= 0) delete n[o.symbol]; else n[o.symbol] = { ...cur, qty };
        return n;
      });
      setFunds((f) => f + o.total);
      notify(`Sold ${o.qty} ${o.symbol} at ${inr(o.price)}`);
    }
  };

  const cancelOrder = (id) => {
    setOrders((list) => list.map((x) => (x.id === id ? { ...x, status: 'cancelled' } : x)));
    const o = orders.find((x) => x.id === id);
    notify(`Order cancelled. ${inr(o ? o.total : 0)} released.`);
  };

  const exitPositions = (ids) => {
    const closing = positions.filter((p) => ids.includes(p.id));
    setPositions((ps) => ps.filter((p) => !ids.includes(p.id)));
    notify(closing.length > 1 ? `${closing.length} exit orders sent. All positions closed.` : `Exited ${closing[0]?.symbol} at market`);
  };

  const addMoney = (amt) => { setFunds((f) => f + amt); notify(`${inr(amt, 0)} added via UPI. Ready to trade.`); };
  const withdraw = (amt) => { setFunds((f) => f - amt); notify(`${inr(amt, 0)} withdrawal requested. Reaches HDFC ••4821 by tomorrow.`); };
  const addSip = (sip) => { setSips((l) => [{ ...sip, id: 's' + Date.now(), active: true }, ...l]); notify(`SIP started: ${inr(sip.amount, 0)} in ${sip.symbol} every month`); };
  const toggleSip = (id) => setSips((l) => l.map((x) => (x.id === id ? { ...x, active: !x.active } : x)));
  const removeSip = (id) => { setSips((l) => l.filter((x) => x.id !== id)); notify('SIP cancelled'); };
  const addAlert = (a) => { setAlerts((l) => [{ ...a, id: 'a' + Date.now(), fired: false }, ...l]); notify(`Alert set: ${a.symbol} ${a.dir} ${inr(a.price)}`); };
  const removeAlert = (id) => setAlerts((l) => l.filter((x) => x.id !== id));

  const value = {
    sips, alerts, addMoney, withdraw, addSip, toggleSip, removeSip, addAlert, removeAlert,
    prices, prevTick, loading, theme, setTheme: setThemeState, degraded, setDegraded, funds, holdings, positions, orders, limits, setLimits,
    stack, dir, nav, sheet, setSheet, toast, notify, placeOrder, cancelOrder, exitPositions,
    toggleDegraded: () => { setDegraded((d) => !d); notify(degraded ? 'All systems normal again' : 'Demo: market-open outage simulated'); },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
