import React from 'react';
import { useApp } from '../store.jsx';
import { Segmented, Toggle } from '../components/ui.jsx';

const DAYS = [[2, 420], [3, -180], [4, -760], [5, 310], [8, -220], [9, -1640], [10, 980], [11, -160]];

export default function Health() {
  const { limits, setLimits, theme, setTheme } = useApp();
  const set = (k) => (v) => setLimits((l) => ({ ...l, [k]: v }));
  const shade = (v) => `color-mix(in srgb, ${v >= 0 ? 'var(--gain)' : 'var(--loss)'} ${Math.abs(v) > 500 ? 100 : 38}%, transparent)`;
  return (
    <div className="screen">
      <div className="scroll stack g6">
        <div className="stack g1" style={{ paddingTop: 8 }}>
          <h1 className="t-title">Trading health</h1>
          <p className="t-label c-3">Your F&amp;O in December and the limits you set</p>
        </div>

        <section className="card stack g4" aria-label="December summary">
          <div className="grid3">
            <div><p className="t-caption c-3">Net P&amp;L</p><p className="t-headline num c-down">−₹2,150</p></div>
            <div><p className="t-caption c-3">Win rate</p><p className="t-headline num">5 of 14</p></div>
            <div><p className="t-caption c-3">Charges</p><p className="t-headline num">₹1,240</p></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, minmax(0, 1fr))', gap: 6 }} role="img" aria-label="Daily results: 3 profit days, 5 loss days">
            {DAYS.map(([d, v]) => (
              <div key={d} className="stack g1" style={{ alignItems: 'center' }}>
                <div style={{ width: '100%', height: 32, borderRadius: 8, background: shade(v) }} />
                <span className="t-caption c-3">{d}</span>
              </div>
            ))}
          </div>
          <p className="t-label c-2">Your biggest loss was on expiry day, 9 Dec. Charges were 58% of your net loss.</p>
        </section>

        <section className="section" aria-label="Your limits">
          <p className="eyebrow">Your limits</p>
          <div className="card flush">
            <div className="list-row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
              <div className="kv"><label htmlFor="loss" className="t-body w6">Daily loss limit</label><span className="t-body w6 num">₹{limits.lossLimit.toLocaleString('en-IN')}</span></div>
              <input id="loss" type="range" min="500" max="10000" step="500" value={limits.lossLimit} onChange={(e) => set('lossLimit')(+e.target.value)} style={{ width: '100%', accentColor: 'var(--accent)' }} />
              <p className="t-label c-3">New F&amp;O orders pause for the day after this.</p>
            </div>
            <div className="list-row">
              <div className="flex1"><p className="t-body w6">Max per trade</p><p className="t-label c-3">Ask me to confirm above this</p></div>
              <div className="row g2">
                {[5, 10, 20].map((v) => <button key={v} className={'chip' + (limits.maxPct === v ? ' on' : '')} aria-pressed={limits.maxPct === v} onClick={() => set('maxPct')(v)}>{v}%</button>)}
              </div>
            </div>
            <div className="list-row">
              <div className="flex1"><p className="t-body w6">Cool-off after 3 losses</p><p className="t-label c-3">30-minute pause before the next F&amp;O order</p></div>
              <Toggle label="Cool-off after 3 losses" checked={limits.cool} onChange={set('cool')} />
            </div>
            <div className="list-row">
              <div className="flex1"><p className="t-body w6">Expiry-day reminder</p><p className="t-label c-3">Show time decay before expiry-day orders</p></div>
              <Toggle label="Expiry-day reminder" checked={limits.expiry} onChange={set('expiry')} />
            </div>
          </div>
        </section>

        <section className="section" aria-label="Appearance">
          <p className="eyebrow">Appearance</p>
          <Segmented label="Theme" options={['Dark', 'Light']} value={theme === 'dark' ? 'Dark' : 'Light'} onChange={(v) => setTheme(v.toLowerCase())} />
        </section>
      </div>
    </div>
  );
}
