import { useMemo } from 'react';
import PlaceholderProduct from './PlaceholderProduct';
import { getEmissiveMaterial, getLabelMaterial, getMaterial } from '../../utils/materials';
import { getBoxGeometry, getPlaneGeometry } from '../../utils/geometry';

const SHELF_HEIGHTS = [0.24, 0.92, 1.6];
const SLOTS_PER_SHELF = 4;

// A display rack built in local space. Its front faces +Z, and the
// group's rotation turns it toward the centre of the shop.
export default function ProductRack({ rack }) {
  const [w, h, d] = rack.size;

  const labelMaterial = useMemo(
    () =>
      getLabelMaterial({
        key: rack.id,
        text: rack.title,
        accent: rack.accent,
        width: 1024,
        height: 128,
      }),
    [rack.id, rack.title, rack.accent]
  );

  const body = getMaterial('rackBody');
  const shelf = getMaterial('shelf');
  const rubber = getMaterial('rubber');
  const led = getEmissiveMaterial(rack.accent, 2.6);

  const innerW = w - 0.1;
  const innerD = d - 0.1;
  const slotSpacing = (w - 0.3) / SLOTS_PER_SHELF;
  const slotX = Array.from(
    { length: SLOTS_PER_SHELF },
    (_, i) => -((SLOTS_PER_SHELF - 1) * slotSpacing) / 2 + i * slotSpacing
  );

  return (
    <group position={rack.position} rotation={[0, rack.rotationY, 0]}>
      {/* Plinth */}
      <mesh
        position={[0, 0.05, 0]}
        geometry={getBoxGeometry(w, 0.1, d)}
        material={rubber}
        castShadow
        receiveShadow
      />

      {/* Back panel */}
      <mesh
        position={[0, h / 2, -d / 2 + 0.02]}
        geometry={getBoxGeometry(w, h, 0.04)}
        material={body}
        castShadow
        receiveShadow
      />

      {/* Side panels */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * (w / 2 - 0.025), h / 2, 0]}
          geometry={getBoxGeometry(0.05, h, d)}
          material={body}
          castShadow
          receiveShadow
        />
      ))}

      {/* Top cap */}
      <mesh
        position={[0, h + 0.02, 0]}
        geometry={getBoxGeometry(w, 0.04, d)}
        material={body}
        castShadow
      />

      {/* Signage header and label */}
      <mesh
        position={[0, h + 0.24, d / 2 - 0.025]}
        geometry={getBoxGeometry(w, 0.44, 0.05)}
        material={body}
        castShadow
      />
      <mesh
        position={[0, h + 0.24, d / 2 + 0.004]}
        geometry={getPlaneGeometry(w - 0.2, (w - 0.2) / 8)}
        material={labelMaterial}
      />

      {/* Shelves, front LED strips and products */}
      {SHELF_HEIGHTS.map((y, shelfIndex) => (
        <group key={`shelf-${shelfIndex}`}>
          <mesh
            position={[0, y, 0]}
            geometry={getBoxGeometry(innerW, 0.04, innerD)}
            material={shelf}
            castShadow
            receiveShadow
          />
          <mesh
            position={[0, y - 0.015, innerD / 2 + 0.006]}
            geometry={getBoxGeometry(innerW, 0.012, 0.012)}
            material={led}
          />
          {slotX.map((x, slotIndex) => (
            <PlaceholderProduct
              key={`slot-${slotIndex}`}
              kind={rack.id}
              accent={rack.accent}
              variant={shelfIndex * SLOTS_PER_SHELF + slotIndex}
              position={[x, y + 0.02, 0]}
            />
          ))}
        </group>
      ))}
    </group>
  );
}