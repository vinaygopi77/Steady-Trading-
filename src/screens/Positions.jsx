import React from 'react';
import { useApp } from '../store.jsx';
import { OPTION } from '../market/engine.js';
import { inr, signedInr, arrow, tone } from '../market/format.js';
import { Icon, Price, Sheet } from '../components/ui.jsx';

export default function Positions() {
  const { prices, positions, degraded, toggleDegraded, sheet, setSheet, exitPositions } = useApp();
  const pnl = (p) => (prices[p.symbol] - p.avg) * p.qty;
  const total = positions.reduce((a, p) => a + pnl(p), 0);
  const target = sheet?.kind === 'exit' ? (sheet.ids.length > 1 ? null : positions.find((p) => p.id === sheet.ids[0])) : null;
  const sheetPnl = sheet?.kind === 'exit' ? positions.filter((p) => sheet.ids.includes(p.id)).reduce((a, p) => a + pnl(p), 0) : 0;
  return (
    <div className="screen">
      <div className="scroll stack g4">
        <h1 className="t-title" style={{ paddingTop: 8 }}>Positions</h1>
        {degraded && (
          <div className="banner warn fade-in" role="status">
            <Icon name="alert" size={20} />
            <div className="stack g1">
              <p className="t-body w6">Prices delayed by about 8 seconds</p>
              <p className="t-label">Heavy load at market open. Orders and exits are going through normally. Exit buttons stay available.</p>
            </div>
          </div>
        )}
        <div className="card row between">
          <div><p className="t-label c-2">Today’s P&amp;L</p><p className={`t-hero num ${tone(total)}`}>{signedInr(total)}</p></div>
          <p className="t-label c-3 right">{positions.length} open<br />{degraded ? 'Delayed' : 'Live'}</p>
        </div>
        {positions.length ? (
          <>
            <div className="card flush">
              {positions.map((p) => {
                const v = pnl(p);
                return (
                  <div key={p.id} className="list-row">
                    <div className="flex1">
                      <p className="t-body w6">{p.symbol}</p>
                      <p className="t-label c-3 num">{p.product} · {p.qty} qty · avg {inr(p.avg)}</p>
                      <p className="t-label num">LTP <Price value={prices[p.symbol]}>{inr(prices[p.symbol])}</Price> · <span className={`w6 ${tone(v)}`}>{arrow(v)} {signedInr(v)}</span></p>
                    </div>
                    <button className="btn btn-ghost btn-sm" onClick={() => setSheet({ kind: 'exit', ids: [p.id] })}>Exit</button>
                  </div>
                );
              })}
            </div>
            <button className="btn btn-sell" onClick={() => setSheet({ kind: 'exit', ids: positions.map((p) => p.id) })}>Exit all positions</button>
          </>
        ) : (
          <div className="card stack g2" style={{ alignItems: 'center', padding: 32, borderStyle: 'dashed' }}>
            <span className="c-up"><Icon name="check" size={28} /></span>
            <p className="t-body w6">No open positions</p>
            <p className="t-label c-3">Your exits are complete.</p>
          </div>
        )}
        <button className="btn-text" style={{ alignSelf: 'center', color: 'var(--text-3)', fontWeight: 500 }} onClick={toggleDegraded}>Demo: {degraded ? 'end outage' : 'simulate a market-open outage'}</button>
      </div>
      {sheet?.kind === 'exit' && (
        <Sheet title={target ? `Exit ${target.symbol}?` : `Exit all ${sheet.ids.length} positions?`} onClose={() => setSheet(null)}>
          <p className="t-body c-2">{target ? 'A market order goes out now.' : 'Market orders go out for every position.'} Estimated P&amp;L if filled now: <span className={`w6 num ${tone(sheetPnl)}`}>{signedInr(sheetPnl)}</span></p>
          <div className="stack g2">
            <button className="btn btn-sell" onClick={() => { exitPositions(sheet.ids); setSheet(null); }}>{target ? 'Exit at market' : 'Exit all at market'}</button>
            <button className="btn btn-ghost" onClick={() => setSheet(null)}>Keep positions</button>
          </div>
        </Sheet>
      )}
    </div>
  );
}

export { OPTION };
