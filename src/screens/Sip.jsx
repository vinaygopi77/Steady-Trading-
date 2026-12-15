import React, { useState } from 'react';
import { useApp } from '../store.jsx';
import { INSTRUMENTS } from '../market/engine.js';
import { inr } from '../market/format.js';
import { Icon, Sheet, Toggle, TopBar } from '../components/ui.jsx';

const ord = (d) => d + (d % 10 === 1 && d !== 11 ? 'st' : d % 10 === 2 && d !== 12 ? 'nd' : d % 10 === 3 && d !== 13 ? 'rd' : 'th');
const shares = (amt, p) => { const n = amt / p; return n >= 1 ? '≈' + Math.floor(n) + ' shares' : '≈' + n.toFixed(2) + ' of a share'; };

export default function Sip() {
  const { sips, toggleSip, removeSip, addSip, sheet, setSheet, prices } = useApp();
  const monthly = sips.filter((s) => s.active).reduce((a, s) => a + s.amount, 0);
  return (
    <div className="screen">
      <TopBar title="SIPs" subtitle="Invest a fixed amount every month" />
      <div className="scroll stack g4" style={{ paddingTop: 0 }}>
        <div className="hero-card stack g1">
          <p className="t-label c-2">Investing every month</p>
          <p className="t-hero num">{inr(monthly, 0)}</p>
          <p className="t-label c-3">{sips.filter((s) => s.active).length} active of {sips.length}</p>
        </div>
        {sips.length ? (
          <div className="card flush">
            {sips.map((s) => (
              <div key={s.id} className="list-row">
                <div className="flex1">
                  <p className="t-body w6">{s.symbol}</p>
                  <p className="t-label c-3 num">{inr(s.amount, 0)} on the {ord(s.day)} · {shares(s.amount, prices[s.symbol])}</p>
                  <p className={'t-caption ' + (s.active ? 'c-up' : 'c-3')}>{s.active ? '● Active' : 'Paused'}</p>
                </div>
                <Toggle label={`${s.active ? 'Pause' : 'Resume'} ${s.symbol} SIP`} checked={s.active} onChange={() => toggleSip(s.id)} />
                <button className="icon-btn" aria-label={`Cancel ${s.symbol} SIP`} onClick={() => removeSip(s.id)}><Icon name="close" size={18} /></button>
              </div>
            ))}
          </div>
        ) : <p className="t-body c-3" style={{ textAlign: 'center', padding: 24 }}>No SIPs yet.</p>}
      </div>
      <div className="footer"><button className="btn btn-primary" onClick={() => setSheet({ kind: 'newSip' })}><Icon name="plus" size={18} /> Start a new SIP</button></div>
      {sheet?.kind === 'newSip' && <NewSip onDone={(v) => { addSip(v); setSheet(null); }} onClose={() => setSheet(null)} />}
    </div>
  );
}

function NewSip({ onDone, onClose }) {
  const [symbol, setSymbol] = useState('NIFTYBEES');
  const [amount, setAmount] = useState(1000);
  const [day, setDay] = useState(5);
  return (
    <Sheet title="Start a SIP" onClose={onClose}>
      <div className="stack g2">
        <p className="eyebrow">Invest in</p>
        <div className="row g2" style={{ flexWrap: 'wrap' }}>
          {Object.keys(INSTRUMENTS).map((s) => <button key={s} className={'chip' + (symbol === s ? ' on' : '')} onClick={() => setSymbol(s)}>{s}</button>)}
        </div>
      </div>
      <div className="stack g2">
        <p className="eyebrow">Every month</p>
        <div className="row g2">{[500, 1000, 2000, 5000].map((v) => <button key={v} className={'chip' + (amount === v ? ' on' : '')} onClick={() => setAmount(v)}>{inr(v, 0)}</button>)}</div>
      </div>
      <div className="stack g2">
        <p className="eyebrow">On date</p>
        <div className="row g2">{[1, 5, 10, 15, 25].map((v) => <button key={v} className={'chip' + (day === v ? ' on' : '')} onClick={() => setDay(v)}>{ord(v)}</button>)}</div>
      </div>
      <button className="btn btn-primary" onClick={() => onDone({ symbol, amount, day })}>Start {inr(amount, 0)}/month in {symbol}</button>
    </Sheet>
  );
}
