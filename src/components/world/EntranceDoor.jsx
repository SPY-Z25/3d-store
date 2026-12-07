import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useShopStore } from '../../store/useShopStore';
import { SHOP } from '../../config/shopConfig';
import { getGlassMaterial, getEmissiveMaterial, getMaterial } from '../../utils/materials';
import { getBoxGeometry } from '../../utils/geometry';
import { doorRuntime } from '../../store/worldRuntime';

const DOOR_W = SHOP.door.width;
const DOOR_H = SHOP.door.height;
const FRAME = 0.07;
const HINGE = [-DOOR_W / 2, 0, SHOP.door.z - SHOP.exterior.wallThickness / 2];
const OPEN_ANGLE = Math.PI * 0.42; // swings into the shop

export default function EntranceDoor() {
  const doorOpen = useShopStore((s) => s.doorOpen);
  const pivotRef = useRef(null);
  const angle = useRef(0);

  useFrame((_, delta) => {
    const target = doorOpen ? OPEN_ANGLE : 0;
    // Frame-rate independent easing. The rate is tied to openDuration so the
    // door settles in roughly that many seconds.
    const k = 1 - Math.exp(-delta * (3 / SHOP.door.openDuration));
    angle.current += (target - angle.current) * k;
    // Publish the live angle so the analytic door solid follows the swing.
    doorRuntime.angle = angle.current;
    if (pivotRef.current) {
      pivotRef.current.rotation.y = angle.current;
    }
  });

  const glass = getGlassMaterial();
  const frame = getMaterial('frameMetal');
  const handle = getMaterial('chrome');
  const indicator = getEmissiveMaterial('#7cf7c6', 2.2);

  return (
    <group position={HINGE}>
      {/* Static indicator strip above the doorway */}
      <mesh
        position={[DOOR_W / 2, DOOR_H - 0.04, 0.02]}
        geometry={getBoxGeometry(DOOR_W - 0.2, 0.025, 0.02)}
        material={indicator}
      />

      <group ref={pivotRef}>
        {/* Glass leaf */}
        <mesh
          position={[DOOR_W / 2, DOOR_H / 2, 0]}
          geometry={getBoxGeometry(DOOR_W - FRAME * 2, DOOR_H - FRAME * 2, 0.04)}
          material={glass}
          castShadow={false}
          receiveShadow={false}
        />

        {/* Frame rails and stiles */}
        <mesh
          position={[DOOR_W / 2, DOOR_H - FRAME / 2, 0]}
          geometry={getBoxGeometry(DOOR_W, FRAME, 0.09)}
          material={frame}
          castShadow
        />
        <mesh
          position={[DOOR_W / 2, FRAME / 2, 0]}
          geometry={getBoxGeometry(DOOR_W, FRAME, 0.09)}
          material={frame}
          castShadow
        />
        <mesh
          position={[FRAME / 2, DOOR_H / 2, 0]}
          geometry={getBoxGeometry(FRAME, DOOR_H, 0.09)}
          material={frame}
          castShadow
        />
        <mesh
          position={[DOOR_W - FRAME / 2, DOOR_H / 2, 0]}
          geometry={getBoxGeometry(FRAME, DOOR_H, 0.09)}
          material={frame}
          castShadow
        />

        {/* Pull handles on both faces, near the latch edge */}
        <mesh
          position={[DOOR_W - 0.22, 1.6, 0.075]}
          geometry={getBoxGeometry(0.035, 1.4, 0.035)}
          material={handle}
        />
        <mesh
          position={[DOOR_W - 0.22, 1.6, -0.075]}
          geometry={getBoxGeometry(0.035, 1.4, 0.035)}
          material={handle}
        />
      </group>
    </group>
  );
}