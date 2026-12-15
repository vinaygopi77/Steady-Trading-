import React from 'react';
import { useApp } from '../store.jsx';
import { inr } from '../market/format.js';
import { Icon, TopBar } from '../components/ui.jsx';

export default function Order({ id }) {
  const { orders, nav, cancelOrder, notify } = useApp();
  const o = orders.find((x) => x.id === id);
  if (!o) return null;
  const filled = o.status === 'filled', cancelled = o.status === 'cancelled';
  const steps = [
    ['Order placed', `${o.kind === 'option' ? o.qty / 400 + ' lot' : o.qty + ' shares'} · ${o.type} · ${o.product}`],
    ['Funds checked', `${inr(o.total)} ${o.side === 'BUY' ? 'blocked' : 'to be credited'}`],
    ['Received by NSE', `Exchange order ID ${o.exchId}`],
    [filled ? 'Filled' : cancelled ? 'Cancelled' : 'Open, waiting to match',
      filled ? `Done at ${inr(o.price)}. ${o.kind === 'option' ? 'Added to positions.' : o.side === 'BUY' ? 'Shares arrive in your demat on T+1.' : 'Money is available to trade now.'}`
        : cancelled ? 'Nothing was traded. Your money is released.'
          : o.type === 'Limit' ? `Fills when the price reaches ${inr(o.price)}. Nothing ${o.side === 'BUY' ? 'bought' : 'sold'} yet.` : 'Matching at the best available price.'],
  ];
  return (
    <div className="screen">
      <TopBar icon="close" onBack={() => nav.tab('home')} title={`${o.side === 'BUY' ? 'Buy' : 'Sell'} ${o.kind === 'option' ? o.symbol : o.qty + ' ' + o.symbol}`} subtitle={`${o.type} · ${inr(o.total)}`} />
      <div className="scroll stack g4" style={{ paddingTop: 0 }}>
        <div className={'banner ' + (filled ? 'ok' : cancelled ? 'warn' : 'info')} role="status" aria-live="polite">
          <Icon name={filled ? 'check' : cancelled ? 'alert' : 'info'} size={20} />
          <p className="t-body w6">{filled ? 'Order complete' : cancelled ? 'Order cancelled' : 'Your order is live at NSE'}</p>
        </div>
        <ol className="card" style={{ listStyle: 'none', margin: 0, padding: '20px 16px 4px' }} aria-label="Order progress">
          {steps.map(([label, sub], i) => {
            const done = i < o.step || (i === 3 && filled);
            const active = !done && i === o.step && !cancelled;
            return (
              <li key={label} className="tl-step">
                <div className="tl-rail">
                  <span className={'tl-dot ' + (done ? 'done' : active ? 'active' : 'todo')}>{done && <Icon name="check" size={14} stroke={3} />}</span>
                  {i < 3 && <span className={'tl-line' + (i < o.step - 1 || filled ? ' done' : '')} />}
                </div>
                <div className="tl-body">
                  <div className="kv"><span className={'t-body w6 ' + (done ? '' : active ? 'c-acc' : 'c-3')}>{label}</span><span className="t-caption c-3 num">{o.stamps[i] || ''}</span></div>
                  <p className="t-label c-3 num" style={{ marginTop: 2 }}>{sub}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <button className="card row g3" style={{ textAlign: 'left' }} onClick={() => notify('Chat opened with this order attached')}>
          <span className="c-acc"><Icon name="chat" /></span>
          <div className="flex1"><p className="t-body w6">Something looks wrong?</p><p className="t-label c-3">Chat now. This order is attached for the agent.</p></div>
          <Icon name="chevron" size={18} className="c-3" />
        </button>
      </div>
      <div className="footer">
        {filled || cancelled
          ? <button className="btn btn-primary" onClick={() => nav.tab(o.kind === 'option' ? 'positions' : 'home')}>{o.kind === 'option' ? 'View positions' : 'View holdings'}</button>
          : <button className="btn btn-ghost" onClick={() => { cancelOrder(o.id); nav.tab('home'); }}>Cancel order</button>}
      </div>
    </div>
  );
}
