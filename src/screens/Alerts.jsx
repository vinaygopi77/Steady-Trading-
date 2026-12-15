import React, { useState } from 'react';
import { useApp } from '../store.jsx';
import { INSTRUMENTS } from '../market/engine.js';
import { inr } from '../market/format.js';
import { Icon, Price, Segmented, Sheet, TopBar } from '../components/ui.jsx';

export default function Alerts() {
  const { alerts, removeAlert, addAlert, sheet, setSheet, prices } = useApp();
  return (
    <div className="screen">
      <TopBar title="Price alerts" subtitle="We tell you the moment a price crosses your target" />
      <div className="scroll stack g4" style={{ paddingTop: 0 }}>
        {alerts.length ? (
          <div className="card flush">
            {alerts.map((a) => {
              const p = prices[a.symbol], gap = ((a.price - p) / p) * 100;
              return (
                <div key={a.id} className="list-row">
                  <span className={a.fired ? 'c-up' : 'c-acc'}><Icon name={a.fired ? 'check' : 'bell'} size={20} /></span>
                  <div className="flex1">
                    <p className="t-body w6">{a.symbol} {a.dir} {inr(a.price)}</p>
                    <p className="t-label c-3 num">Now <Price value={p}>{inr(p)}</Price> · {a.fired ? 'Triggered' : `${Math.abs(gap).toFixed(2)}% away`}</p>
                  </div>
                  <button className="icon-btn" aria-label={`Delete ${a.symbol} alert`} onClick={() => removeAlert(a.id)}><Icon name="close" size={18} /></button>
                </div>
              );
            })}
          </div>
        ) : <p className="t-body c-3" style={{ textAlign: 'center', padding: 24 }}>No alerts yet.</p>}
        <p className="t-caption c-3">Tip: set one just above the current price to see it trigger live.</p>
      </div>
      <div className="footer"><button className="btn btn-primary" onClick={() => setSheet({ kind: 'newAlert' })}><Icon name="plus" size={18} /> New alert</button></div>
      {sheet?.kind === 'newAlert' && <NewAlert prices={prices} onDone={(v) => { addAlert(v); setSheet(null); }} onClose={() => setSheet(null)} />}
    </div>
  );
}

function NewAlert({ prices, onDone, onClose }) {
  const [symbol, setSymbol] = useState('INFY');
  const [dir, setDir] = useState('Above');
  const [offset, setOffset] = useState(0.1);
  const price = Math.round(prices[symbol] * (1 + (dir === 'Above' ? offset : -offset) / 100) * 20) / 20;
  return (
    <Sheet title="New price alert" onClose={onClose}>
      <div className="row g2" style={{ flexWrap: 'wrap' }}>
        {Object.keys(INSTRUMENTS).map((s) => <button key={s} className={'chip' + (symbol === s ? ' on' : '')} onClick={() => setSymbol(s)}>{s}</button>)}
      </div>
      <Segmented label="Direction" options={['Above', 'Below']} value={dir} onChange={setDir} />
      <div className="stack g2">
        <p className="eyebrow">How far from now ({inr(prices[symbol])})</p>
        <div className="row g2">{[0.1, 1, 2, 5].map((v) => <button key={v} className={'chip' + (offset === v ? ' on' : '')} onClick={() => setOffset(v)}>{dir === 'Above' ? '+' : '−'}{v}%</button>)}</div>
      </div>
      <button className="btn btn-primary" onClick={() => onDone({ symbol, dir: dir.toLowerCase(), price })}>Alert me when {symbol} goes {dir.toLowerCase()} {inr(price)}</button>
    </Sheet>
  );
}
