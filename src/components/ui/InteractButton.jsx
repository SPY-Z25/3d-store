import { useShopStore } from '../../store/useShopStore';
import { inputState } from '../../store/inputState';

// Mobile equivalent of pressing E. It only appears on touch devices, and
// only when there is something to interact with or a rack panel is open.
export default function InteractButton() {
  const isTouch = useShopStore((s) => s.isTouchDevice);
  const activeRackId = useShopStore((s) => s.activeRackId);
  const nearby = useShopStore((s) => s.nearbyInteractable);

  if (!isTouch) return null;
  if (!activeRackId && !nearby) return null;

  const label = activeRackId ? 'Close rack' : nearby.label;

  const press = (e) => {
    e.preventDefault();
    inputState.interactPressed = true;
  };

  return (
    <button className="action-btn interact-btn" onPointerDown={press} aria-label={label}>
      {label}
    </button>
  );
}