import React from 'react';
import { AppProvider, useApp } from './store.jsx';
import { StatusBar, TabBar, Toast } from './components/ui.jsx';
import Home from './screens/Home.jsx';
import Watchlist from './screens/Watchlist.jsx';
import Stock from './screens/Stock.jsx';
import Trade from './screens/Trade.jsx';
import Option from './screens/Option.jsx';
import Order from './screens/Order.jsx';
import Positions from './screens/Positions.jsx';
import Health from './screens/Health.jsx';
import Sip from './screens/Sip.jsx';
import Alerts from './screens/Alerts.jsx';

const SCREENS = { home: Home, watch: Watchlist, stock: Stock, trade: Trade, option: Option, order: Order, positions: Positions, health: Health, sip: Sip, alerts: Alerts };
const TAB_ROOTS = ['home', 'watch', 'positions', 'health'];

function Shell() {
  const { stack, dir } = useApp();
  const top = stack[stack.length - 1];
  const Screen = SCREENS[top.name];
  const showTabs = stack.length === 1 && TAB_ROOTS.includes(top.name);
  return (
    <div className="app">
      <StatusBar />
      <div key={stack.length + top.name + (top.params?.id || top.params?.sym || '')} className={'screen ' + (dir === 'pop' ? 'pop' : dir === 'push' ? 'push' : 'fade-in')}>
        <Screen {...(top.params || {})} />
      </div>
      {showTabs && <TabBar />}
      <Toast />
    </div>
  );
}

export default function App() {
  return <AppProvider><Shell /></AppProvider>;
}
