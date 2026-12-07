import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useShopStore } from '../../store/useShopStore';
import { doorRuntime } from '../../store/worldRuntime';
import { SHOP } from '../../config/shopConfig';
import { getBoxGeometry } from '../../utils/geometry';
import { getEmissiveMaterial, getGlassMaterial, getMaterial } from '../../utils/materials';

const DOOR_W = SHOP.door.width;
const DOOR_H = SHOP.door.height;
const FRAME = 0.06;
const HINGE = [-DOOR_W / 2, 0, SHOP.door.z - SHOP.exterior.wallThickness / 2];
const OPEN_ANGLE = Math.PI * 0.42; // swings into the shop

// Full-height glass leaf in a brass frame, with a brushed-steel pull bar.
// The hinge, leaf size and swing angle match the collision solid exactly.
export default function EntranceDoor() {
  const doorOpen = useShopStore((s) => s.doorOpen);
  const pivotRef = useRef(null);
  const angle = useRef(0);

  useFrame((_, delta) => {
    const target = doorOpen ? OPEN_ANGLE : 0;
    const k = 1 - Math.exp(-delta * (3 / SHOP.door.openDuration));
    angle.current += (target - angle.current) * k;
    // Publish the live angle so the analytic door solid follows the swing.
    doorRuntime.angle = angle.current;
    if (pivotRef.current) {
      pivotRef.current.rotation.y = angle.current;
    }
  });

  const glass = getGlassMaterial();
  const brass = getMaterial('brass');
  const steel = getMaterial('brushedSteel');
  const glow = getEmissiveMaterial('#d9b26f', 2.4);

  return (
    <group position={HINGE}>
      {/* Warm indicator strip above the doorway */}
      <mesh
        position={[DOOR_W / 2, DOOR_H + 0.05, 0.02]}
        geometry={getBoxGeometry(DOOR_W - 0.2, 0.025, 0.02)}
        material={glow}
      />

      <group ref={pivotRef}>
        {/* Glass leaf */}
        <mesh
          position={[DOOR_W / 2, DOOR_H / 2, 0]}
          geometry={getBoxGeometry(DOOR_W - FRAME * 2, DOOR_H - FRAME * 2, 0.03)}
          material={glass}
          castShadow={false}
          receiveShadow={false}
        />

        {/* Brass frame: head, sill and stiles */}
        <mesh position={[DOOR_W / 2, DOOR_H - FRAME / 2, 0]} geometry={getBoxGeometry(DOOR_W, FRAME, 0.07)} material={brass} castShadow />
        <mesh position={[DOOR_W / 2, FRAME / 2, 0]} geometry={getBoxGeometry(DOOR_W, FRAME, 0.07)} material={brass} castShadow />
        <mesh position={[FRAME / 2, DOOR_H / 2, 0]} geometry={getBoxGeometry(FRAME, DOOR_H, 0.07)} material={brass} castShadow />
        <mesh position={[DOOR_W - FRAME / 2, DOOR_H / 2, 0]} geometry={getBoxGeometry(FRAME, DOOR_H, 0.07)} material={brass} castShadow />

        {/* Full-height pull bar on both faces, near the latch edge */}
        <mesh position={[DOOR_W - 0.2, DOOR_H / 2, 0.06]} geometry={getBoxGeometry(0.03, 2.1, 0.03)} material={steel} />
        <mesh position={[DOOR_W - 0.2, DOOR_H / 2, -0.06]} geometry={getBoxGeometry(0.03, 2.1, 0.03)} material={steel} />
      </group>
    </group>
  );
}
