import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './index.css';

// Detect installed Home Screen bookmark / standalone PWA mode for exact notch clearance
const isStandalone =
  window.matchMedia('(display-mode: standalone)').matches ||
  Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
if (isStandalone) {
  document.documentElement.classList.add('is-standalone');
}

// Pixel-exact visible viewport height + top offset lock for iOS Safari, Android Chrome,
// and standalone Home Screen bookmark PWAs.
function syncViewportHeight() {
  const vv = window.visualViewport;
  const h = vv ? Math.min(vv.height, window.innerHeight) : window.innerHeight;
  const offsetTop = vv ? Math.max(0, vv.offsetTop) : 0;
  document.documentElement.style.setProperty('--app-vh', `${Math.floor(h)}px`);
  document.documentElement.style.setProperty('--app-vt', `${Math.floor(offsetTop)}px`);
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
  window.visualViewport.addEventListener('scroll', syncViewportHeight);
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
