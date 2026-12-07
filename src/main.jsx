import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import ErrorBoundary from './components/ui/ErrorBoundary.jsx';
import './styles/global.css';
import './styles/ui.css';

// Shelf and sign labels are painted into canvas textures when they are first
// created. Wait briefly for the Google fonts so those textures use Orbitron and
// Inter instead of the fallback. A timeout keeps the app usable offline.
const FONT_WAIT_MS = 1500;
const FONTS_TO_LOAD = [
  '700 32px Orbitron',
  '500 32px Orbitron',
  '500 32px Inter',
  '400 32px Inter',
  '700 32px "Hind Siliguri"',
  '500 32px "Hind Siliguri"',
];

async function waitForFonts() {
  if (!document.fonts || !document.fonts.load) return;
  const loads = Promise.allSettled(FONTS_TO_LOAD.map((font) => document.fonts.load(font)));
  const timeout = new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS));
  await Promise.race([loads, timeout]);
}

// StrictMode is intentionally omitted: its double-mount behaviour
// creates duplicate Rapier physics worlds during development.
waitForFonts().then(() => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
});
