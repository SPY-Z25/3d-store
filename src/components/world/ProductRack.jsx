import { useMemo } from 'react';
import { getBoxGeometry, getPlaneGeometry } from '../../utils/geometry';
import { getEmissiveMaterial, getMaterial, getPackMaterials, getSignMaterial } from '../../utils/materials';

const SHELF_YS = [0.25, 0.95, 1.65, 2.35];
const SLOTS = 5;

// Product packs per category: size in metres (width, height, depth).
const PACK_SIZE = {
  'mobile-covers': [0.2, 0.26, 0.03],
  'chargers-cables': [0.12, 0.13, 0.07],
  'earphones-headphones': [0.15, 0.15, 0.05],
  'power-banks': [0.13, 0.19, 0.07],
  'smart-watches': [0.12, 0.14, 0.05],
  speakers: [0.16, 0.18, 0.13],
};

// Retail brands for each category. These are original brand names, not real
// trademarks. Each pack is a coloured box with a printed label.
const BRANDS = {
  'mobile-covers': [
    { label: 'ShieldX', sub: 'Carbon Case', bg: '#1d1d1f', fg: '#ffffff' },
    { label: 'AquaGuard', sub: 'Clear Shell', bg: '#2e7dd7', fg: '#ffffff' },
    { label: 'Pulse', sub: 'Silicone Case', bg: '#ef5b5b', fg: '#ffffff' },
  ],
  'chargers-cables': [
    { label: 'VoltEdge', sub: '30W USB-C', bg: '#f2b705', fg: '#111111' },
    { label: 'NovaCharge', sub: 'Fast Charger', bg: '#1f2a44', fg: '#ffffff' },
    { label: 'CableMax', sub: 'Braided 2m', bg: '#f5f5f5', fg: '#222222' },
  ],
  'earphones-headphones': [
    { label: 'AirBuds', sub: 'ANC Pro', bg: '#1ec8c8', fg: '#ffffff' },
    { label: 'SoundPro', sub: 'Over-Ear', bg: '#1d1d1f', fg: '#ffd23f' },
    { label: 'BeatWave', sub: 'Wireless', bg: '#f5f5f5', fg: '#1b3a8a' },
  ],
  'power-banks': [
    { label: 'PowerMax', sub: '20000 mAh', bg: '#2f5bd1', fg: '#ffffff' },
    { label: 'JuiceBox', sub: '10000 mAh', bg: '#f58220', fg: '#ffffff' },
    { label: 'SlimBank', sub: 'PD 22.5W', bg: '#2e2e33', fg: '#ffd23f' },
  ],
  'smart-watches': [
    { label: 'FitRing', sub: 'AMOLED', bg: '#111111', fg: '#ffffff' },
    { label: 'PulseBand', sub: 'Fitness', bg: '#c2185b', fg: '#ffffff' },
    { label: 'TimeWise', sub: 'Smart Watch', bg: '#e5e7eb', fg: '#111111' },
  ],
  speakers: [
    { label: 'BoomBox', sub: 'Bluetooth', bg: '#e65100', fg: '#ffffff' },
    { label: 'PartySound', sub: 'Waterproof', bg: '#111111', fg: '#ffd23f' },
    { label: 'PocketMini', sub: 'Portable', bg: '#1ec8c8', fg: '#111111' },
  ],
};

// A gondola unit built in local space. Its front faces +Z, and the group's
// rotation turns it toward the aisle. It is a white-grey gondola with a dark
// plinth, a header sign, shelves with warm under-lighting, and product packs.
export default function ProductRack({ rack }) {
  const [w, h, d] = rack.size;
  const kind = rack.kind ?? rack.id;
  const brands = BRANDS[kind] ?? BRANDS['chargers-cables'];
  const [pw, ph, pd] = PACK_SIZE[kind] ?? PACK_SIZE['chargers-cables'];

  const header = useMemo(
    () =>
      getSignMaterial({
        key: `header-${rack.id}`,
        text: rack.title,
        bg: '#15171c',
        fg: '#f6efe2',
        width: 1024,
        height: 192,
      }),
    [rack.id, rack.title]
  );

  const gondola = getMaterial('gondola');
  const dark = getMaterial('gondolaDark');
  const shelf = getMaterial('shelfMetal');
  const led = getEmissiveMaterial('#fff3d6', 2.2);
  const packMaterials = brands.map((b) => getPackMaterials(b));

  const innerW = w - 0.06;
  const innerD = d - 0.08;
  const spacing = (w - 0.3) / SLOTS;
  const slotX = Array.from({ length: SLOTS }, (_, i) => -((SLOTS - 1) * spacing) / 2 + i * spacing);

  return (
    <group position={rack.position} rotation={[0, rack.rotationY, 0]}>
      {/* Dark plinth */}
      <mesh position={[0, 0.05, 0]} geometry={getBoxGeometry(w, 0.1, d)} material={dark} castShadow receiveShadow />

      {/* Side panels */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * (w / 2 - 0.02), h / 2, 0]}
          geometry={getBoxGeometry(0.04, h, d)}
          material={gondola}
          castShadow
          receiveShadow
        />
      ))}

      {/* Back panel */}
      <mesh position={[0, h / 2, -d / 2 + 0.01]} geometry={getBoxGeometry(w, h, 0.02)} material={gondola} receiveShadow />

      {/* Top */}
      <mesh position={[0, h, 0]} geometry={getBoxGeometry(w, 0.04, d)} material={gondola} castShadow />

      {/* Header sign on the front of the top */}
      <mesh position={[0, h + 0.27, d / 2 - 0.02]} geometry={getBoxGeometry(w, 0.5, 0.04)} material={dark} />
      <mesh
        position={[0, h + 0.27, d / 2 + 0.002]}
        geometry={getPlaneGeometry(w - 0.3, (w - 0.3) / (1024 / 192))}
        material={header}
      />

      {/* Shelves with under-lighting and packs */}
      {SHELF_YS.map((y, shelfIndex) => (
        <group key={`shelf-${shelfIndex}`}>
          <mesh position={[0, y, 0]} geometry={getBoxGeometry(innerW, 0.025, innerD)} material={shelf} castShadow receiveShadow />
          <mesh position={[0, y - 0.03, d / 2 - 0.02]} geometry={getBoxGeometry(innerW, 0.012, 0.012)} material={led} />
          {slotX.map((x, slotIndex) => {
            const brandIndex = (shelfIndex + slotIndex) % brands.length;
            return (
              <mesh
                key={`pack-${slotIndex}`}
                position={[x, y + 0.012 + ph / 2, -0.04]}
                geometry={getBoxGeometry(pw, ph, pd)}
                material={packMaterials[brandIndex]}
              />
            );
          })}
        </group>
      ))}
    </group>
  );
}
