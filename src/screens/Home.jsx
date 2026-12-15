import React from 'react';
import { useApp } from '../store.jsx';
import { INSTRUMENTS, prevClose } from '../market/engine.js';
import { inr, signedInr, pct, arrow, tone } from '../market/format.js';
import { Icon, Price, SystemPill, Skeleton } from '../components/ui.jsx';
import MoneySheet from './Money.jsx';

export default function Home() {
  const { prices, holdings, theme, setTheme, nav, loading, limits, funds, sheet, setSheet, sips, alerts } = useApp();
  let value = 0, invested = 0, day = 0;
  const rows = Object.entries(holdings).map(([sym, h]) => {
    const p = prices[sym]; value += h.qty * p; invested += h.qty * h.avg; day += (p - prevClose(sym)) * h.qty;
    return { sym, ...h, p, pnl: (p - h.avg) * h.qty, ret: ((p - h.avg) / h.avg) * 100 };
  });
  const total = value - invested;
  const live = alerts.filter((a) => !a.fired).length;
  const quick = [
    ['plus', 'Add money', () => setSheet({ kind: 'money', mode: 'add' })],
    ['down', 'Withdraw', () => setSheet({ kind: 'money', mode: 'withdraw' })],
    ['repeat', 'SIP', () => nav.go('sip'), sips.filter((x) => x.active).length],
    ['bell', 'Alerts', () => nav.go('alerts'), live],
  ];

  return (
    <div className="screen">
      <div className="scroll stack g6">
        <header className="row between" style={{ paddingTop: 8 }}>
          <div className="row g3">
            <div aria-hidden="true" style={{ width: 44, height: 44, borderRadius: 22, background: 'var(--accent-soft)', color: 'var(--accent-text)', display: 'grid', placeItems: 'center', font: 'var(--t-label)', fontWeight: 700 }}>AM</div>
            <div>
              <p className="t-label c-3">Good morning</p>
              <p className="t-headline">Arjun Mehta</p>
            </div>
          </div>
          <div className="row g2">
            <button className="icon-btn ring" aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={20} /></button>
            <button className="icon-btn ring" aria-label="Search" onClick={() => nav.tab('watch')}><Icon name="search" size={20} /></button>
          </div>
        </header>

        <div style={{ marginTop: -8 }}><SystemPill /></div>

        <section className="hero-card stack g1" aria-label="Portfolio">
          <p className="t-label c-2">Portfolio value</p>
          {loading ? <Skeleton w={220} h={40} /> : <p className="t-hero num">{inr(value)}</p>}
          <p className={`t-label w6 num ${tone(day)}`}>{arrow(day)} {signedInr(day, 0)} ({pct((day / (value - day)) * 100)}) today</p>
          <div className="grid2" style={{ marginTop: 16 }}>
            <div className="tile"><p className="t-caption c-3">Invested</p><p className="t-body w6 num">{inr(invested, 0)}</p></div>
            <div className="tile"><p className="t-caption c-3">Overall return</p><p className={`t-body w6 num ${tone(total)}`}>{signedInr(total, 0)}</p></div>
          </div>
          <div className="kv t-label" style={{ marginTop: 12 }}><span className="c-2">Cash to trade</span><span className="w6 num">{inr(funds)}</span></div>
        </section>

        <div className="grid4">
          {quick.map(([i, l, go, badge]) => (
            <button key={l} className="card stack g2" style={{ alignItems: 'center', padding: '12px 4px', position: 'relative' }} onClick={go}>
              {badge > 0 && <span className="num" aria-label={`${badge} active`} style={{ position: 'absolute', top: 8, right: 10, minWidth: 18, height: 18, borderRadius: 9, padding: '0 5px', background: 'var(--accent)', color: 'var(--accent-ink)', font: 'var(--t-caption)', display: 'grid', placeItems: 'center' }}>{badge}</span>}
              <span style={{ width: 36, height: 36, borderRadius: 18, background: 'var(--accent-soft)', color: 'var(--accent-text)', display: 'grid', placeItems: 'center' }}><Icon name={i} size={18} /></span>
              <span className="t-label w6">{l}</span>
            </button>
          ))}
        </div>

        <button className="card row between" onClick={() => nav.tab('health')} style={{ textAlign: 'left' }}>
          <div className="stack g1">
            <p className="t-body w6">December F&amp;O</p>
            <p className="t-label c-3 num">−₹2,150 realised · ₹{limits.lossLimit.toLocaleString('en-IN')} daily limit on</p>
          </div>
          <span className="t-label w6 c-acc row g1">Health <Icon name="chevron" size={16} /></span>
        </button>

        <section className="section" aria-label="Holdings">
          <div className="row between"><h2 className="t-headline">Holdings</h2><span className="t-label c-3">{rows.length} stocks</span></div>
          <div className="card flush">
            {rows.map((r) => (
              <button key={r.sym} className="list-row" onClick={() => nav.go('stock', { sym: r.sym })}>
                <div className="flex1">
                  <p className="t-body w6">{r.sym}</p>
                  <p className="t-label c-3 num">{r.qty} shares · avg {inr(r.avg)}</p>
                </div>
                <div className="right">
                  {loading ? <Skeleton w={80} h={18} /> : <p className="t-body w6"><Price value={r.p}>{inr(r.p)}</Price></p>}
                  <p className={`t-label num ${tone(r.pnl)}`}>{signedInr(r.pnl, 0)} ({pct(r.ret)})</p>
                </div>
              </button>
            ))}
          </div>
          <p className="t-caption c-3" style={{ textAlign: 'center' }}>Sample data · prices are simulated</p>
        </section>
      </div>
      {sheet?.kind === 'money' && <MoneySheet mode={sheet.mode} />}
    </div>
  );
}

export const SYMBOLS = Object.keys(INSTRUMENTS);
