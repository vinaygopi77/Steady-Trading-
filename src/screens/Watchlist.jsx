import React, { useState } from 'react';
import { useApp } from '../store.jsx';
import { INSTRUMENTS, prevClose, series } from '../market/engine.js';
import { inr, pct, arrow, tone } from '../market/format.js';
import { Icon, Price, Sparkline, Skeleton } from '../components/ui.jsx';

export default function Watchlist() {
  const { prices, nav, loading } = useApp();
  const [q, setQ] = useState('');
  const [list, setList] = useState('My list');
  const syms = Object.keys(INSTRUMENTS).filter((s) => (s + INSTRUMENTS[s].name).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="screen">
      <div className="scroll stack g4">
        <h1 className="t-title" style={{ paddingTop: 8 }}>Watchlist</h1>
        <label className="row g2 card" style={{ height: 48, padding: '0 16px', color: 'var(--text-3)' }}>
          <Icon name="search" size={18} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search stocks, F&O, ETFs" aria-label="Search" style={{ flex: 1, background: 'none', border: 0, outline: 0, color: 'var(--text)', font: 'var(--t-body)', fontSize: 16 }} />
        </label>
        <div className="row g2" role="tablist" aria-label="Lists">
          {['My list', 'Nifty 50', 'F&O'].map((l) => <button key={l} role="tab" aria-selected={list === l} className={'chip' + (list === l ? ' on' : '')} onClick={() => setList(l)}>{l}</button>)}
        </div>
        <div className="card flush">
          {syms.map((s) => {
            const p = prices[s], ch = p - prevClose(s);
            return (
              <button key={s} className="list-row" onClick={() => nav.go('stock', { sym: s })}>
                <div className="flex1">
                  <p className="t-body w6">{s}</p>
                  <p className="t-label c-3" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{INSTRUMENTS[s].name}</p>
                </div>
                <Sparkline points={series(s, '1D', p).slice(-20)} up={ch >= 0} />
                <div className="right" style={{ minWidth: 96 }}>
                  {loading ? <Skeleton w={80} h={18} /> : <p className="t-body w6"><Price value={p}>{inr(p)}</Price></p>}
                  <p className={`t-label num ${tone(ch)}`}>{arrow(ch)} {pct((ch / prevClose(s)) * 100)}</p>
                </div>
              </button>
            );
          })}
          {!syms.length && <p className="t-body c-3" style={{ padding: 24, textAlign: 'center' }}>No matches for “{q}”</p>}
        </div>
      </div>
    </div>
  );
}
