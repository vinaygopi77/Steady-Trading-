import React, { useState } from 'react';
import { useApp } from '../store.jsx';
import { OPTION } from '../market/engine.js';
import { inr } from '../market/format.js';
import { Icon, Price, Stepper, TopBar } from '../components/ui.jsx';

export default function Option() {
  const { prices, funds, limits, placeOrder, nav, notify } = useApp();
  const [lots, setLots] = useState(1);
  const [ack, setAck] = useState(false);
  const prem = prices[OPTION.symbol];
  const qty = lots * OPTION.lot;
  const cost = qty * prem;
  const share = (cost / funds) * 100;
  const over = share > limits.maxPct;
  const be = OPTION.strike + prem;
  const move = (be / prices.INFY - 1) * 100;
  const blocked = (over && !ack) || cost > funds;
  // payoff: flat loss until strike (x=150), rising after; breakeven where it crosses zero
  const beX = 150 + ((84 - 56) / (84 - 8)) * 170; // where the payoff line crosses zero
  const buy = () => {
    if (cost > funds) return notify('Not enough funds for this many lots.');
    const id = placeOrder({ kind: 'option', side: 'BUY', symbol: OPTION.symbol, qty, price: prem, type: 'Market', product: 'NRML', total: cost });
    nav.replace('order', { id });
  };
  return (
    <div className="screen">
      <TopBar title={OPTION.symbol} subtitle={`Call · expires ${OPTION.expiry} · lot ${OPTION.lot}`} />
      <div className="scroll stack g4" style={{ paddingTop: 0 }}>
        <div className="row g3">
          <div className="card flex1"><p className="t-caption c-3">Premium · live</p><p className="t-title"><Price value={prem}>{inr(prem)}</Price></p></div>
          <div className="card flex1 row between" style={{ padding: '12px 12px 12px 16px' }}>
            <div><p className="t-caption c-3">Lots</p><p className="t-title num">{lots}</p></div>
            <Stepper label="lots" value={lots} onChange={(v) => { setLots(v); setAck(false); }} min={1} max={10} />
          </div>
        </div>

        <section className="card stack g4" aria-label="Risk before you buy">
          <p className="eyebrow">Before you buy</p>
          <div className="grid2">
            <div><p className="t-label c-2">Most you can lose</p><p className="t-title c-down num">{inr(cost, 0)}</p></div>
            <div><p className="t-label c-2">Breakeven at expiry</p><p className="t-title num">{inr(be)}</p><p className="t-label c-3 num">INFY must rise {move.toFixed(1)}%</p></div>
          </div>
          <svg width="100%" height="96" viewBox="0 0 320 96" role="img" aria-label={`Payoff at expiry: lose up to ${inr(cost, 0)} below ${OPTION.strike}, profit above ${inr(be)}`}>
            <line x1="0" y1="56" x2="320" y2="56" stroke="var(--line-strong)" />
            <line x1="150" y1="8" x2="150" y2="92" stroke="var(--line-strong)" strokeDasharray="3 4" />
            <path d="M0 84 L150 84" stroke="var(--loss)" strokeWidth="2.5" fill="none" />
            <path d={`M150 84 L${beX} 56`} stroke="var(--loss)" strokeWidth="2.5" fill="none" />
            <path d={`M${beX} 56 L320 8`} stroke="var(--gain)" strokeWidth="2.5" fill="none" />
            <circle cx={beX} cy="56" r="5" fill="var(--accent-text)" />
          </svg>
          <div className="row between t-caption c-3" style={{ marginTop: -8 }}><span>Below 1600: lose premium</span><span className="c-acc">● Breakeven</span><span>Profit</span></div>
          <div className="stack g2">
            <div className="kv t-label"><span className="c-2">Share of your funds</span><span className={`w6 num ${over ? 'c-warn' : 'c-up'}`}>{share.toFixed(0)}% · your limit {limits.maxPct}%</span></div>
            <div className="meter" role="meter" aria-valuenow={Math.round(share)} aria-valuemin={0} aria-valuemax={100} aria-label="Share of funds">
              <div className="fill" style={{ width: Math.min(100, share) + '%', background: over ? 'var(--warn)' : 'var(--gain)' }} />
              <div className="mark" style={{ left: limits.maxPct + '%' }} />
            </div>
          </div>
          <p className="t-label c-2 num">Time decay: loses about {inr(OPTION.thetaPerShare * qty, 0)} a day if INFY doesn’t move.</p>
        </section>

        {over && (
          <button className="banner warn" style={{ textAlign: 'left' }} role="checkbox" aria-checked={ack} onClick={() => setAck(!ack)}>
            <span className={'check' + (ack ? ' on' : '')}>{ack && <Icon name="check" size={14} stroke={3} />}</span>
            <span className="t-label num">Above your {limits.maxPct}% limit. I understand I can lose the full {inr(cost, 0)}.</span>
          </button>
        )}
        <p className="t-caption c-3">SEBI study: about 9 in 10 individual F&amp;O traders made a net loss in FY26.</p>
      </div>
      <div className="footer">
        <button className="btn btn-primary" disabled={blocked} onClick={buy}>{over && !ack ? 'Confirm the risk to continue' : `Buy ${lots} lot · ${inr(cost, 0)}`}</button>
        <button className="btn-text" onClick={() => nav.tab('health')}>Change my limits</button>
      </div>
    </div>
  );
}
