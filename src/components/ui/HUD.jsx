import { useEffect, useState } from 'react';
import { useShopStore } from '../../store/useShopStore';
import { useCartStore, selectCartCount } from '../../store/useCartStore';
import VirtualJoystick from './VirtualJoystick';
import InteractButton from './InteractButton';
import CameraButton from './CameraButton';
import FullscreenButton from './FullscreenButton';
import RackPanel from './RackPanel';
import CartPanel from './CartPanel';

const TOAST_MS = 2200;

function CartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="20" r="1.5" />
      <circle cx="18" cy="20" r="1.5" />
      <path d="M2 3h3l2.6 12.4a1 1 0 0 0 1 .8h9.7a1 1 0 0 0 1-.8L21 7H6" />
    </svg>
  );
}

// Everything the player sees while inside the shop. The root has pointer
// events off, and only real controls turn them back on, so empty areas of
// the screen still reach the 3D scene for look input.
export default function HUD() {
  const isTouch = useShopStore((s) => s.isTouchDevice);
  const activeRackId = useShopStore((s) => s.activeRackId);
  const nearby = useShopStore((s) => s.nearbyInteractable);
  const toast = useShopStore((s) => s.toast);
  const clearToast = useShopStore((s) => s.clearToast);
  const cartCount = useCartStore(selectCartCount);
  const [cartOpen, setCartOpen] = useState(false);

  // Auto-dismiss toasts. A new toast object restarts the timer.
  useEffect(() => {
    if (!toast) return undefined;
    const id = window.setTimeout(clearToast, TOAST_MS);
    return () => window.clearTimeout(id);
  }, [toast, clearToast]);

  // Escape closes the cart panel.
  useEffect(() => {
    if (!cartOpen) return undefined;
    const onKey = (e) => {
      if (e.code === 'Escape') setCartOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartOpen]);

  const showCart = cartOpen && !activeRackId;

  return (
    <div className="hud">
      <header className="hud-top">
        <div className="hud-brand display-font">Virtual Mobile Store</div>
        <div className="hud-actions">
          <button
            className="icon-btn"
            onClick={() => setCartOpen((open) => !open)}
            aria-expanded={showCart}
            aria-label={`Cart, ${cartCount} items`}
          >
            <CartIcon />
            <span className="cart-badge">{cartCount}</span>
          </button>
          <FullscreenButton />
        </div>
      </header>

      {showCart && <CartPanel onClose={() => setCartOpen(false)} />}

      {!isTouch && !activeRackId && nearby && (
        <div className="prompt-chip" role="status">
          <kbd>E</kbd>
          <span>{nearby.label}</span>
        </div>
      )}

      {!isTouch && !activeRackId && (
        <div className="hints">W A S D move · Shift run · E interact · C camera</div>
      )}

      {isTouch && !activeRackId && <VirtualJoystick />}

      <div className="action-stack">
        <CameraButton />
        <InteractButton />
      </div>

      {toast && (
        <div key={toast.id} className="toast" role="status">
          {toast.message}
        </div>
      )}

      {activeRackId && <RackPanel />}
    </div>
  );
}