import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { PLAYER } from '../../config/shopConfig';
import { useShopStore } from '../../store/useShopStore';
import { inputState, resetLookDelta } from '../../store/inputState';
import { playerRuntime } from '../../store/worldRuntime';
import { moveWithCollision } from '../../utils/collision';
import { getColorMaterial } from '../../utils/materials';
import { getCylinderGeometry, getSphereGeometry } from '../../utils/geometry';
import { clamp, wrapAngle } from '../../utils/math';

const MIN_PITCH = -0.6;
const MAX_PITCH = 1.1;

// Owns the player's position, heading and walking. The avatar mesh is only
// visible in third person.
export default function Player() {
  const groupRef = useRef(null);
  const hasEnteredShop = useShopStore((s) => s.hasEnteredShop);

  // On entering, spawn at the entrance and open the door.
  useEffect(() => {
    if (!hasEnteredShop) return;
    playerRuntime.reset();
    const store = useShopStore.getState();
    if (!store.doorOpen) store.toggleDoor();
  }, [hasEnteredShop]);

  useFrame((_, dt) => {
    const step = Math.min(dt, 1 / 30);
    const state = useShopStore.getState();
    const rt = playerRuntime;

    // 1. Look: consume the accumulated delta from InputBindings.
    if (inputState.look.x !== 0 || inputState.look.y !== 0) {
      rt.yaw = wrapAngle(rt.yaw - inputState.look.x);
      rt.pitch = clamp(rt.pitch - inputState.look.y, MIN_PITCH, MAX_PITCH);
      resetLookDelta();
    }

    // 2. Movement: keyboard and joystick are combined into one analog vector.
    const canMove = state.hasEnteredShop && !state.activeRackId;
    rt.moving = false;
    rt.running = false;

    if (canMove) {
      const k = inputState.keys;

      // Keyboard: digital, normalised so diagonals are not faster.
      let kx = (k.right ? 1 : 0) - (k.left ? 1 : 0);
      let ky = (k.forward ? 1 : 0) - (k.backward ? 1 : 0);
      const kLen = Math.hypot(kx, ky);
      if (kLen > 1) {
        kx /= kLen;
        ky /= kLen;
      }

      // Joystick: analog, already shaped by joystick.js.
      let ix = kx + inputState.move.x;
      let iy = ky + inputState.move.y;
      const len = Math.hypot(ix, iy);
      const magnitude = Math.min(1, len);
      if (len > 0) {
        ix /= len;
        iy /= len;
      }

      if (magnitude > 0) {
        // Basis vectors on the floor plane for the current heading.
        const fx = Math.sin(rt.yaw);
        const fz = Math.cos(rt.yaw);
        const rx = -fz;
        const rz = fx;

        const wx = fx * iy + rx * ix;
        const wz = fz * iy + rz * ix;

        const speed = (k.run ? PLAYER.runSpeed : PLAYER.walkSpeed) * magnitude;
        moveWithCollision(rt, wx * speed * step, wz * speed * step, state.doorOpen);

        rt.moving = true;
        rt.running = k.run && magnitude > 0.5;
      }
    }

    // 3. Avatar: follows the player, visible only in third person.
    if (groupRef.current) {
      groupRef.current.position.set(rt.x, 0, rt.z);
      groupRef.current.rotation.y = rt.yaw;
      groupRef.current.visible = state.hasEnteredShop && state.cameraMode === 'third';
    }
  });

  const body = getColorMaterial('#2b3346', 0.6, 0.1);
  const skin = getColorMaterial('#e9d5c0', 0.7, 0);

  return (
    <group ref={groupRef} visible={false}>
      <mesh
        position={[0, 0.55, 0]}
        geometry={getCylinderGeometry(0.22, 0.26, 1.0, 14)}
        material={body}
        castShadow
      />
      <mesh
        position={[0, 1.36, 0]}
        geometry={getSphereGeometry(0.17, 14)}
        material={skin}
        castShadow
      />
    </group>
  );
}