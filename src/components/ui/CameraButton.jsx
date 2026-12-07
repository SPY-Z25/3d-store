import { useShopStore } from '../../store/useShopStore';

// Shows the view you will switch to, not the one you are in.
export default function CameraButton() {
  const hasEnteredShop = useShopStore((s) => s.hasEnteredShop);
  const cameraMode = useShopStore((s) => s.cameraMode);
  const toggleCameraMode = useShopStore((s) => s.toggleCameraMode);

  if (!hasEnteredShop) return null;

  const nextLabel = cameraMode === 'third' ? 'First person' : 'Third person';

  return (
    <button
      className="action-btn"
      onClick={() => toggleCameraMode()}
      aria-label={`Switch to ${nextLabel.toLowerCase()} camera`}
    >
      {nextLabel}
    </button>
  );
}