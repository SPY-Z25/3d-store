import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { PLAYER } from '../../config/shopConfig';
import { useShopStore } from '../../store/useShopStore';
import { inputState, resetLookDelta } from '../../store/inputState';
import { playerRuntime } from '../../store/worldRuntime';
import { moveWithCollision } from '../../utils/collision';
import { clamp, dampFactor, lerpAngle, wrapAngle } from '../../utils/math';
import ShoppingTrolley from './ShoppingTrolley';

// Pitch limits shared by both cameras. Negative pitch lowers the third-person
// camera toward the trolley, and positive pitch lifts it above.
const MIN_PITCH = -0.15;
const MAX_PITCH = 1.0;

// How quickly the trolley turns to face its direction of travel (per second).
const BODY_TURN_RATE = 10;

// Pushing the joystick this far (0..1) starts a sprint, like full-tilt running
// in Free Fire. Keyboard users sprint with Shift instead.
const SPRINT_THRESHOLD = 0.85;

// Owns position, camera heading and movement. Drag input rotates the camera
// heading. Joystick input is relative to that heading, and the trolley turns
// to face where it is going.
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

    // 1. Camera heading and pitch: consume the drag delta from InputBindings.
    if (inputState.look.x !== 0 || inputState.look.y !== 0) {
      rt.yaw = wrapAngle(rt.yaw - inputState.look.x);
      rt.pitch = clamp(rt.pitch - inputState.look.y, MIN_PITCH, MAX_PITCH);
      resetLookDelta();
    }

    // 2. Movement, relative to the camera heading.
    const canMove = state.hasEnteredShop && !state.activeRackId;
    rt.moving = false;
    rt.running = false;
    rt.speed = 0;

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
        // Camera-relative basis on the floor plane.
        const fx = Math.sin(rt.yaw);
        const fz = Math.cos(rt.yaw);
        const rx = -fz;
        const rz = fx;

        const wx = fx * iy + rx * ix;
        const wz = fz * iy + rz * ix;

        const sprinting = k.run || magnitude >= SPRINT_THRESHOLD;
        const top = sprinting ? PLAYER.runSpeed : PLAYER.walkSpeed;
        const speed = top * magnitude;

        const startX = rt.x;
        const startZ = rt.z;
        moveWithCollision(rt, wx * speed * step, wz * speed * step, state.doorOpen);

        // Speed measured after collisions, so the wheels stop when the trolley
        // is blocked by a wall or rack.
        rt.speed = Math.hypot(rt.x - startX, rt.z - startZ) / step;

        // Turn the trolley toward the direction of travel.
        const targetBody = Math.atan2(wx, wz);
        rt.bodyYaw = lerpAngle(rt.bodyYaw, targetBody, dampFactor(BODY_TURN_RATE, step));

        rt.moving = true;
        rt.running = sprinting;
      }
    }

    // 3. Trolley transform: follows the player, visible only in third person.
    if (groupRef.current) {
      groupRef.current.position.set(rt.x, 0, rt.z);
      groupRef.current.rotation.y = rt.bodyYaw;
      groupRef.current.visible = state.hasEnteredShop && state.cameraMode === 'third';
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      <ShoppingTrolley />
    </group>
  );
}
