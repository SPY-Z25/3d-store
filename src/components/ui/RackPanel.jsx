import { useEffect } from 'react';
import { RACKS } from '../../config/shopConfig';
import { useShopStore } from '../../store/useShopStore';
import { useCartStore } from '../../store/useCartStore';

// Product list for the rack the player is standing at. Opening the panel
// pauses movement (see Player.jsx). Escape, the close button, the backdrop,
// or the interact control all close it.
export default function RackPanel() {
  const activeRackId = useShopStore((s) => s.activeRackId);
  const closeRack = useShopStore((s) => s.closeRack);
  const showToast = useShopStore((s) => s.showToast);
  const addItem = useCartStore((s) => s.addItem);

  const rack = RACKS.find((r) => r.id === activeRackId) ?? null;

  useEffect(() => {
    if (!rack) return undefined;
    const onKey = (e) => {
      if (e.code === 'Escape') closeRack();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [rack, closeRack]);

  if (!rack) return null;

  const handleAdd = (product) => {
    addItem(product);
    showToast(`${product.name} added to cart`);
  };

  return (
    <div className="rack-overlay" onClick={closeRack}>
      <section
        className="rack-panel glass-panel fade-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rack-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="rack-header">
          <div>
            <p className="rack-eyebrow">Product rack</p>
            <h2 id="rack-title" className="display-font">
              {rack.title}
            </h2>
          </div>
          <button className="icon-btn" onClick={closeRack} aria-label="Close rack">
            ×
          </button>
        </header>

        <ul className="product-list">
          {rack.products.map((product) => (
            <li key={product.id} className="product-row">
              <span className="product-swatch" style={{ background: rack.accent }} />
              <div className="product-info">
                <span className="product-name">{product.name}</span>
                <span className="product-price">${product.price.toFixed(2)}</span>
              </div>
              <button className="btn-small" onClick={() => handleAdd(product)}>
                Add to cart
              </button>
            </li>
          ))}
        </ul>

        <p className="rack-footnote">
          Placeholder items for the layout preview. Live product data connects in a later phase.
        </p>
      </section>
    </div>
  );
}