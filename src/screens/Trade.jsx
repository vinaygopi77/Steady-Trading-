import React, { useState } from 'react';
import { useApp } from '../store.jsx';
import { charges } from '../market/engine.js';
import { inr } from '../market/format.js';
import { Icon, Price, Segmented, Stepper, TopBar } from '../components/ui.jsx';

export default function Trade({ sym, side }) {
  const { prices, holdings, funds, placeOrder, nav, notify } = useApp();
  const owned = holdings[sym]?.qty || 0;
  const [qty, setQty] = useState(side === 'SELL' ? Math.min(10, owned) : 10);
  const [product, setProduct] = useState('Delivery');
  const [type, setType] = useState('Limit');
  const [open, setOpen] = useState(false);
  const ltp = prices[sym];
  const limit = Math.round(ltp * 20) / 20;
  const px = type === 'Limit' ? limit : ltp;
  const c = charges({ qty, price: px, product, side });
  const buy = side === 'BUY';
  const short = buy && c.net > funds;
  const place = () => {
    if (short) return notify('Not enough funds. Lower the quantity.');
    const id = placeOrder({ kind: 'equity', side, symbol: sym, qty, price: px, type, product, total: c.net });
    nav.replace('order', { id });
  };
  return (
    <div className="screen">
      <TopBar title={`${buy ? 'Buy' : 'Sell'} ${sym}`} subtitle={<>LTP <Price value={ltp}>{inr(ltp)}</Price> · live</>} />
      <div className="scroll stack g4" style={{ paddingTop: 0 }}>
        <Segmented label="Product" options={['Delivery', 'Intraday']} value={product} onChange={setProduct} />

        <div className="card row between">
          <div><p className="t-caption c-3">Quantity{!buy && ` · you own ${owned}`}</p><p className="t-title num">{qty}</p></div>
          <Stepper label="quantity" value={qty} onChange={setQty} min={1} max={buy ? 9999 : owned} />
        </div>

        <div className="row g3" role="radiogroup" aria-label="Order type">
          {[['Market', 'Best price now'], ['Limit', `At ${inr(limit)}`]].map(([t, s]) => (
            <button key={t} role="radio" aria-checked={type === t} className={'choice' + (type === t ? ' on' : '')} onClick={() => setType(t)}>
              <span className="t-body w6">{t}</span><span className="t-label c-3 num">{s}</span>
            </button>
          ))}
        </div>

        <div className="card flush">
          <div className="kv" style={{ padding: '14px 16px' }}><span className="t-body c-2">Order value</span><span className="t-body w6 num">{inr(c.value)}</span></div>
          <div className="divider" />
          <button className="kv" style={{ padding: '14px 16px', width: '100%' }} aria-expanded={open} onClick={() => setOpen(!open)}>
            <span className="t-body c-2">Taxes &amp; charges <span className="c-acc w6">{open ? 'Hide' : 'See all'}</span></span>
            <span className="t-body w6 num">{inr(c.total)}</span>
          </button>
          {open && (
            <div className="stack g2 fade-in" style={{ padding: '0 16px 14px' }}>
              {c.rows.map(([k, v]) => <div key={k} className="kv t-label c-2"><span>{k}</span><span className="num">{inr(v)}</span></div>)}
              <p className="t-caption c-3" style={{ marginTop: 4 }}>Estimated with standard NSE rates.{buy && product === 'Delivery' ? ' A DP charge of about ₹15 applies when you later sell.' : ''}</p>
            </div>
          )}
          <div className="divider" />
          <div className="kv" style={{ padding: '14px 16px' }}><span className="t-headline">{buy ? 'You pay' : 'You receive'}</span><span className="t-headline num">{inr(c.net)}</span></div>
        </div>

        <div className="kv t-label"><span className="c-3">Available to trade</span><span className={`num w6 ${short ? 'c-down' : ''}`}>{inr(funds)}</span></div>
        {short && <div className="banner warn"><Icon name="alert" size={18} /><p className="t-label">This order needs {inr(c.net - funds)} more than you have.</p></div>}
      </div>
      <div className="footer">
        <button className={'btn ' + (buy ? 'btn-buy' : 'btn-sell')} disabled={short || qty < 1} onClick={place}>
          {short ? 'Not enough funds' : `${buy ? 'Buy' : 'Sell'} ${qty} · ${inr(c.net)}`}
        </button>
      </div>
    </div>
  );
}
