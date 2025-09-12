
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './App.css';

// EMERGENCY CACHE PURGE - Fix stale Dashboard bundle
console.info('🔥 PURGING ALL CACHES - Dashboard fix deployment');
if ('serviceWorker' in navigator) {
  void navigator.serviceWorker.getRegistrations().then(registrations =>
    Promise.all(registrations.map(registration => registration.unregister()))
  ).then(() => console.info('✅ Service Workers purged'));
}
if ('caches' in globalThis) {
  const c = (globalThis as any).caches;
  void c.keys().then((keys: string[]) => 
    Promise.all(keys.map((k: string) => c.delete(k)))
  ).then(() => console.info('✅ Browser caches purged'));
}

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<App />);
