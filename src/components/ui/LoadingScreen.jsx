import { useShopStore } from '../../store/useShopStore';

export default function LoadingScreen() {
  const progress = useShopStore((s) => s.loadingProgress);

  return (
    <div className="overlay loading-screen" role="status" aria-live="polite">
      <div className="loading-card glass-panel fade-in">
        <p className="loading-eyebrow">Now loading</p>
        <h1 className="display-font loading-title">Virtual Mobile Store</h1>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <p className="loading-meta">Building the store · {progress}%</p>
      </div>
    </div>
  );
}