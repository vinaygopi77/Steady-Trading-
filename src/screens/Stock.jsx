import React, { useState } from 'react';
import { useApp } from '../store.jsx';
import { INSTRUMENTS, prevClose, series } from '../market/engine.js';
import { inr, signedInr, pct, arrow, tone } from '../market/format.js';
import { Icon, Price, LineChart, SystemPill, TopBar } from '../components/ui.jsx';

export default function Stock({ sym }) {
  const { prices, holdings, nav } = useApp();
  const [range, setRange] = useState('1D');
  const p = prices[sym], ch = p - prevClose(sym), up = ch >= 0;
  const h = holdings[sym];
  const pts = series(sym, range, p);
  const lo = Math.min(...series(sym, '1D', p)), hi = Math.max(...series(sym, '1D', p));
  return (
    <div className="screen">
      <TopBar right={<SystemPill compact />} />
      <div className="scroll stack g6" style={{ paddingTop: 0 }}>
        <div className="stack g1">
          <p className="t-label c-3">{INSTRUMENTS[sym].name} · NSE</p>
          <h1 className="t-title">{sym}</h1>
          <div className="row g3" style={{ alignItems: 'baseline', flexWrap: 'wrap' }}>
            <p className="t-hero"><Price value={p}>{inr(p)}</Price></p>
            <p className={`t-label w6 num ${tone(ch)}`}>{arrow(ch)} {signedInr(ch)} ({pct((ch / prevClose(sym)) * 100)})</p>
          </div>
        </div>

        <div className="card stack g4">
          <LineChart points={pts} up={up} />
          <div className="seg" role="radiogroup" aria-label="Chart range" style={{ background: 'transparent', padding: 0, gap: 6 }}>
            {['1D', '1W', '1M', '1Y', '5Y'].map((r) => (
              <button key={r} role="radio" aria-checked={range === r} className={range === r ? 'on' : ''} onClick={() => setRange(r)} style={range === r ? { background: 'var(--raised)' } : undefined}>{r}</button>
            ))}
          </div>
        </div>

        <div className="card grid2" style={{ rowGap: 16 }}>
          <div><p className="t-caption c-3">Day range</p><p className="t-body w6 num">{inr(lo, 0)} – {inr(hi, 0)}</p></div>
          <div><p className="t-caption c-3">Prev. close</p><p className="t-body w6 num">{inr(prevClose(sym))}</p></div>
          {h && <div><p className="t-caption c-3">Your shares</p><p className="t-body w6 num">{h.qty} · avg {inr(h.avg, 0)}</p></div>}
          {h && <div><p className="t-caption c-3">Your return</p><p className={`t-body w6 num ${tone(p - h.avg)}`}>{signedInr((p - h.avg) * h.qty, 0)}</p></div>}
        </div>

        {sym === 'INFY' && (
          <button className="card row between" onClick={() => nav.go('option')} style={{ textAlign: 'left' }}>
            <div className="row g3">
              <span style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--accent-soft)', color: 'var(--accent-text)', display: 'grid', placeItems: 'center' }}><Icon name="shield" size={20} /></span>
              <div><p className="t-body w6">Trade INFY options</p><p className="t-label c-3">See your max loss before you buy</p></div>
            </div>
            <Icon name="chevron" size={18} className="c-3" />
          </button>
        )}
      </div>
      <div className="footer" style={{ flexDirection: 'row', gap: 12 }}>
        <button className="btn btn-sell" disabled={!h} onClick={() => nav.go('trade', { sym, side: 'SELL' })}>Sell</button>
        <button className="btn btn-buy" onClick={() => nav.go('trade', { sym, side: 'BUY' })}>Buy</button>
      </div>
    </div>
  );
}
