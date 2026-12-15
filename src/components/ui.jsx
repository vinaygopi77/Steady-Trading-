import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../store.jsx';
import { shortClock } from '../market/format.js';

/* ---------- Icons (24px stroke set) ---------- */
const P = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  list: 'M4 6h16M4 12h16M4 18h10',
  chart: 'M3 20h18M6 16v-5M11 16V7M16 16v-8M21 16v-3',
  heart: 'M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z',
  back: 'M15 5l-7 7 7 7',
  close: 'M6 6l12 12M18 6L6 18',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  chevron: 'M9 5l7 7-7 7',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14z',
  plus: 'M12 5v14M5 12h14',
  down: 'M12 5v14M6 13l6 6 6-6',
  repeat: 'M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4',
  bell: 'M6 9a6 6 0 1 1 12 0c0 6 2.5 8 2.5 8h-17S6 15 6 9zM10 20a2 2 0 0 0 4 0',
  chat: 'M4 5h16v11H9l-5 4z',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  alert: 'M12 9v4M12 17h.01M10.3 3.9L2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01',
  shield: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z',
};
export function Icon({ name, size = 22, stroke = 2, style, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style} className={className}>
      <path d={P[name]} />
    </svg>
  );
}

/* ---------- Status bar (shown on desktop; real phones show their own) ---------- */
export function StatusBar() {
  const [t, setT] = useState(shortClock());
  useEffect(() => { const iv = setInterval(() => setT(shortClock()), 15000); return () => clearInterval(iv); }, []);
  return (
    <div className="statusbar num">
      <span>{t}</span>
      <span className="row g2" role="img" aria-label="Full signal, Wi-Fi connected, battery 86%">
        <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor" /><rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor" /><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" /></svg>
        <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><path d="M1 4.2a10 10 0 0 1 14 0M3.5 6.9a6.4 6.4 0 0 1 9 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /><path d="M5.8 9.4a3.2 3.2 0 0 1 4.4 0L8 11.6z" fill="currentColor" /></svg>
        <svg width="27" height="13" viewBox="0 0 27 13" aria-hidden="true"><rect x="0.5" y="0.5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" strokeOpacity="0.45" /><rect x="2" y="2" width="17" height="9" rx="2" fill="currentColor" /><path d="M25 4.5v4a2 2 0 0 0 0-4z" fill="currentColor" fillOpacity="0.45" /></svg>
      </span>
    </div>
  );
}

/* ---------- Top bar with back button ---------- */
export function TopBar({ title, subtitle, right, onBack, icon = 'back' }) {
  const { nav } = useApp();
  return (
    <div className="topbar">
      <button className="icon-btn" aria-label={icon === 'close' ? 'Close' : 'Back'} onClick={onBack || nav.back}><Icon name={icon} /></button>
      <div className="titles">
        {title && <p className="t-headline">{title}</p>}
        {subtitle && <p className="t-label c-3 num">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

/* ---------- Live system status ---------- */
export function SystemPill({ compact }) {
  const { degraded, toggleDegraded } = useApp();
  return (
    <button className={'pill ' + (degraded ? 'warn' : 'ok')} onClick={toggleDegraded} aria-label={degraded ? 'Prices delayed. Tap to end the outage demo' : 'All systems normal. Tap to simulate an outage'}>
      <span className="dot" />
      {compact ? (degraded ? 'Delayed ~8s' : 'NSE live') : degraded ? 'Prices delayed ~8s · orders working' : 'Market open · all systems normal'}
    </button>
  );
}

/* ---------- Price with green/red flash on every tick ---------- */
export function Price({ value, children, className = '' }) {
  const prev = useRef(value);
  const [flash, setFlash] = useState('');
  useEffect(() => {
    if (value !== prev.current) {
      setFlash(value > prev.current ? 'flash-up' : 'flash-down');
      prev.current = value;
      const t = setTimeout(() => setFlash(''), 700);
      return () => clearTimeout(t);
    }
  }, [value]);
  return <span key={flash ? value : 'still'} className={`num tick ${flash} ${className}`}>{children}</span>;
}

/* ---------- Line chart that fills its box ---------- */
export function LineChart({ points, up, height = 180, baseline = true }) {
  const w = 320, h = height, pad = 12;
  const min = Math.min(...points), max = Math.max(...points), r = max - min || 1;
  const xy = points.map((p, i) => [(i * w) / (points.length - 1), pad + (h - 2 * pad) * (1 - (p - min) / r)]);
  const d = xy.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ');
  const color = up ? 'var(--gain)' : 'var(--loss)';
  const last = xy[xy.length - 1];
  return (
    <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label={up ? 'Price chart, trending up' : 'Price chart, trending down'}>
      <defs>
        <linearGradient id={up ? 'gUp' : 'gDn'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.22" /><stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {baseline && <line x1="0" x2={w} y1={xy[0][1]} y2={xy[0][1]} stroke="var(--line-strong)" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />}
      <path d={d + ` L${w} ${h} L0 ${h} Z`} fill={`url(#${up ? 'gUp' : 'gDn'})`} />
      <path d={d} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r="3.5" fill={color} />
    </svg>
  );
}

export function Sparkline({ points, up }) {
  const w = 64, h = 28;
  const min = Math.min(...points), max = Math.max(...points), r = max - min || 1;
  const d = points.map((p, i) => (i ? 'L' : 'M') + ((i * w) / (points.length - 1)).toFixed(1) + ' ' + (3 + (h - 6) * (1 - (p - min) / r)).toFixed(1)).join(' ');
  return <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true"><path d={d} fill="none" stroke={up ? 'var(--gain)' : 'var(--loss)'} strokeWidth="1.75" strokeLinejoin="round" /></svg>;
}

/* ---------- Controls ---------- */
export function Toggle({ checked, onChange, label }) {
  return <button className="toggle" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}><span /></button>;
}
export function Segmented({ options, value, onChange, label }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((o) => <button key={o} role="radio" aria-checked={value === o} className={value === o ? 'on' : ''} onClick={() => onChange(o)}>{o}</button>)}
    </div>
  );
}
export function Stepper({ value, onChange, min = 1, max = 9999, label }) {
  return (
    <div className="stepper">
      <button aria-label={`Decrease ${label}`} onClick={() => onChange(Math.max(min, value - 1))}>−</button>
      <button aria-label={`Increase ${label}`} onClick={() => onChange(Math.min(max, value + 1))}>+</button>
    </div>
  );
}

/* ---------- Bottom sheet: drag down to close ---------- */
export function Sheet({ title, children, onClose }) {
  const [dy, setDy] = useState(0);
  const start = useRef(null);
  const down = (e) => { start.current = e.clientY; e.currentTarget.setPointerCapture?.(e.pointerId); };
  const move = (e) => { if (start.current != null) setDy(Math.max(0, e.clientY - start.current)); };
  const up = () => { if (dy > 90) onClose(); setDy(0); start.current = null; };
  return (
    <div className="scrim" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} style={{ transform: dy ? `translateY(${dy}px)` : undefined, transition: dy ? 'none' : undefined }}>
        <div onPointerDown={down} onPointerMove={move} onPointerUp={up} style={{ padding: '8px 0', cursor: 'grab' }}><div className="grabber" /></div>
        <p className="t-title">{title}</p>
        {children}
      </div>
    </div>
  );
}

export function Toast() {
  const { toast } = useApp();
  if (!toast) return null;
  return <div className="toast" role="status"><Icon name="check" size={18} />{toast}</div>;
}

export const Skeleton = ({ w = '100%', h = 16, r }) => <div className="sk" style={{ width: w, height: h, borderRadius: r }} />;

/* ---------- Tab bar ---------- */
export function TabBar() {
  const { stack, nav } = useApp();
  const root = stack[0].name;
  const tabs = [['home', 'Home', 'home'], ['watch', 'Watchlist', 'list'], ['positions', 'Positions', 'chart'], ['health', 'Health', 'heart']];
  return (
    <nav className="tabbar" aria-label="Main">
      {tabs.map(([k, l, i]) => (
        <button key={k} aria-current={root === k && stack.length === 1 ? 'page' : undefined} onClick={() => nav.tab(k)}>
          <Icon name={i} size={24} />{l}
        </button>
      ))}
    </nav>
  );
}
