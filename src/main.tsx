import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './index.css';

// Pixel-exact visible viewport height lock for iOS Safari, Android Chrome, and
// standalone Home Screen bookmark PWAs (prevents top/bottom clipping from 100dvh quirks).
function syncViewportHeight() {
  const vv = window.visualViewport;
  const h = vv ? Math.min(vv.height, window.innerHeight) : window.innerHeight;
  document.documentElement.style.setProperty('--app-vh', `${Math.floor(h)}px`);
}

syncViewportHeight();
window.addEventListener('resize', syncViewportHeight);
window.addEventListener('orientationchange', () => {
  setTimeout(syncViewportHeight, 60);
  setTimeout(syncViewportHeight, 260);
});
window.addEventListener('pageshow', syncViewportHeight);
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', syncViewportHeight);
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
