import { useShopStore } from '../../store/useShopStore';
import FullscreenButton from './FullscreenButton';

const DESKTOP_CONTROLS = [
  { keys: 'W A S D', action: 'Move' },
  { keys: 'Mouse drag', action: 'Look around' },
  { keys: 'Shift', action: 'Run' },
  { keys: 'E', action: 'Interact with doors and racks' },
  { keys: 'C', action: 'Switch first and third person' },
];

const TOUCH_CONTROLS = [
  { keys: 'Left stick', action: 'Walk and run' },
  { keys: 'Drag screen', action: 'Look around' },
  { keys: 'Camera button', action: 'Switch first and third person' },
  { keys: 'Interact button', action: 'Open doors and browse racks' },
];

export default function EnterScreen() {
  const enterShop = useShopStore((s) => s.enterShop);
  const isTouch = useShopStore((s) => s.isTouchDevice);
  const controls = isTouch ? TOUCH_CONTROLS : DESKTOP_CONTROLS;

  return (
    <div className="overlay enter-screen">
      <div className="overlay-topbar">
        <FullscreenButton />
      </div>

      <section className="enter-card glass-panel fade-in">
        <p className="enter-eyebrow">Interactive 3D store</p>
        <h1 className="display-font enter-title">Virtual Mobile Store</h1>
        <p className="enter-copy">
          Walk through the shop, open the entrance, and browse six product racks for phone
          covers, chargers, audio, power banks, smart watches, and speakers.
        </p>

        <dl className="controls-grid">
          {controls.map((control) => (
            <div key={control.keys} className="controls-row">
              <dt>
                <kbd>{control.keys}</kbd>
              </dt>
              <dd>{control.action}</dd>
            </div>
          ))}
        </dl>

        <button className="btn-primary" onClick={() => enterShop()}>
          Enter Shop
        </button>
      </section>
    </div>
  );
}