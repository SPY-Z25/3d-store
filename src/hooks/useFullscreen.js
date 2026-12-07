import { useCallback, useEffect, useState } from 'react';

function getFullscreenElement() {
  return document.fullscreenElement || document.webkitFullscreenElement || null;
}

// iOS Safari does not expose document fullscreen, so the button hides itself there.
export function isFullscreenSupported() {
  if (typeof document === 'undefined') return false;
  const el = document.documentElement;
  return Boolean(el.requestFullscreen || el.webkitRequestFullscreen);
}

export default function useFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState(() => Boolean(getFullscreenElement()));

  useEffect(() => {
    const sync = () => setIsFullscreen(Boolean(getFullscreenElement()));
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
    };
  }, []);

  // Must be called from a user gesture (a tap or click), or the browser refuses.
  const toggle = useCallback(async () => {
    try {
      if (getFullscreenElement()) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      } else {
        const el = document.documentElement;
        if (el.requestFullscreen) await el.requestFullscreen();
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      }
    } catch (err) {
      console.warn('Fullscreen request was refused:', err);
    }
  }, []);

  return { isFullscreen, isSupported: isFullscreenSupported(), toggle };
}