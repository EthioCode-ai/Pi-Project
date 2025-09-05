
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './App.css';

// 🔄 FORCE COMPLETE CACHE CLEAR - Fixes fake stats display issue
console.log('🧹 Clearing ALL browser cache to show real API data instead of cached fake values...');
if ('caches' in window) {
  caches.keys().then(names => {
    names.forEach(name => {
      caches.delete(name);
      console.log('🗑️ Cleared cache:', name);
    });
  });
}
localStorage.clear();
sessionStorage.clear();
console.log('✅ Cache clearing complete - should show real earnings data now!');

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<App />);
