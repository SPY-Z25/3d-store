import { useEffect } from 'react';
import { useShopStore } from './store/useShopStore';
import GameWorld from './components/world/GameWorld';
import LoadingScreen from './components/ui/LoadingScreen';
import EnterScreen from './components/ui/EnterScreen';
import HUD from './components/ui/HUD';

export default function App() {
  const isLoading = useShopStore((s) => s.isLoading);
  const hasEnteredShop = useShopStore((s) => s.hasEnteredShop);
  const setIsTouchDevice = useShopStore((s) => s.setIsTouchDevice);
  const setIsMobileLayout = useShopStore((s) => s.setIsMobileLayout);

  // Detect device capabilities once, and keep the layout flag in sync on resize.
  useEffect(() => {
    const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    setIsTouchDevice(touch);

    const mq = window.matchMedia('(max-width: 900px)');
    const update = () => setIsMobileLayout(mq.matches || touch);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [setIsTouchDevice, setIsMobileLayout]);

  return (
    <div className="app-root">
      <div className="scene-layer">
        <GameWorld />
      </div>

      <div className="ui-layer">
        {isLoading && <LoadingScreen />}
        {!isLoading && !hasEnteredShop && <EnterScreen />}
        {!isLoading && hasEnteredShop && <HUD />}
      </div>
    </div>
  );
}