import React, { useState } from 'react';
import { useApp } from '../store.jsx';
import { inr } from '../market/format.js';
import { Sheet } from '../components/ui.jsx';

/* Add money and Withdraw: bottom sheets that change the trading balance (simulated). */
export default function MoneySheet({ mode }) {
  const { funds, addMoney, withdraw, setSheet } = useApp();
  const add = mode === 'add';
  const [amt, setAmt] = useState(add ? 5000 : Math.min(5000, Math.floor(funds)));
  const [method, setMethod] = useState('UPI');
  const [busy, setBusy] = useState(false);
  const max = add ? 1000000 : Math.floor(funds);
  const bad = !amt || amt < 100 || amt > max;
  const submit = () => {
    if (bad) return;
    setBusy(true);
    setTimeout(() => { (add ? addMoney : withdraw)(amt); setSheet(null); }, 900);
  };
  return (
    <Sheet title={add ? 'Add money' : 'Withdraw'} onClose={() => setSheet(null)}>
      <p className="t-label c-3 num">{add ? 'Available to trade' : 'Withdrawable'}: {inr(funds)}</p>
      <label className="card row g2" style={{ alignItems: 'baseline' }}>
        <span className="t-title c-3">₹</span>
        <input aria-label="Amount" inputMode="numeric" value={amt ? amt.toLocaleString('en-IN') : ''} onChange={(e) => setAmt(+e.target.value.replace(/\D/g, '') || 0)}
          style={{ flex: 1, minWidth: 0, background: 'none', border: 0, outline: 0, color: 'var(--text)', font: 'var(--t-hero)', fontVariantNumeric: 'tabular-nums' }} />
      </label>
      <div className="row g2">
        {(add ? [1000, 5000, 10000, 25000] : [1000, 5000, Math.floor(funds)]).map((v, i) => (
          <button key={i} className={'chip' + (amt === v ? ' on' : '')} onClick={() => setAmt(v)}>{!add && i === 2 ? 'All' : (add ? '+' : '') + inr(v, 0)}</button>
        ))}
      </div>
      {add ? (
        <div className="row g3" role="radiogroup" aria-label="Payment method">
          {[['UPI', 'Instant · no fee'], ['Net banking', 'Instant · no fee']].map(([m, s]) => (
            <button key={m} role="radio" aria-checked={method === m} className={'choice' + (method === m ? ' on' : '')} onClick={() => setMethod(m)}>
              <span className="t-body w6">{m}</span><span className="t-label c-3">{s}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="tile kv"><span className="t-label c-2">To HDFC Bank ••4821</span><span className="t-label w6">By tomorrow</span></div>
      )}
      {bad && amt > 0 && <p className="t-label c-down">{amt > max ? `You can withdraw up to ${inr(max, 0)}` : 'Minimum is ₹100'}</p>}
      <button className={'btn ' + (add ? 'btn-primary' : 'btn-ghost')} disabled={bad || busy} onClick={submit}>
        {busy ? 'Processing…' : `${add ? `Add ${inr(amt || 0, 0)} via ${method}` : `Withdraw ${inr(amt || 0, 0)}`}`}
      </button>
      <p className="t-caption c-3" style={{ textAlign: 'center' }}>Simulated: no real money moves.</p>
    </Sheet>
  );
}
