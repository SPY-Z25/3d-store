import { useCartStore, selectCartTotal } from '../../store/useCartStore';
import { useShopStore } from '../../store/useShopStore';

export default function CartPanel({ onClose }) {
  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const total = useCartStore(selectCartTotal);
  const showToast = useShopStore((s) => s.showToast);

  const checkout = () => {
    showToast('Checkout connects to a payment provider in a later phase');
  };

  return (
    <aside className="cart-panel glass-panel fade-in" aria-label="Shopping cart">
      <header className="cart-header">
        <h2 className="display-font">Your cart</h2>
        <button className="icon-btn" onClick={onClose} aria-label="Close cart">
          ×
        </button>
      </header>

      {items.length === 0 ? (
        <p className="cart-empty">Your cart is empty. Walk up to a rack to add items.</p>
      ) : (
        <ul className="cart-list">
          {items.map((item) => (
            <li key={item.id} className="cart-row">
              <span className="cart-name">
                {item.name} × {item.qty}
              </span>
              <span className="cart-line">${(item.price * item.qty).toFixed(2)}</span>
              <button className="link-btn" onClick={() => removeItem(item.id)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      <footer className="cart-footer">
        <span>Total</span>
        <strong>${total.toFixed(2)}</strong>
        <button className="btn-primary" disabled={items.length === 0} onClick={checkout}>
          Checkout
        </button>
      </footer>
    </aside>
  );
}