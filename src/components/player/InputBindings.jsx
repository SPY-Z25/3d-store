import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { PLAYER } from '../../config/shopConfig';
import { inputState } from '../../store/inputState';
import { useShopStore } from '../../store/useShopStore';

// Maps physical keys to movement actions. Arrow keys are included for
// desktop users who prefer them.
const KEY_MAP = {
  KeyW: 'forward',
  ArrowUp: 'forward',
  KeyS: 'backward',
  ArrowDown: 'backward',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  ShiftLeft: 'run',
  ShiftRight: 'run',
};

function isTypingTarget(el) {
  return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
}

function releaseAllKeys() {
  for (const key of Object.keys(inputState.keys)) {
    inputState.keys[key] = false;
  }
}

// Listens for keyboard, mouse and touch, and writes to inputState only.
// Look input starts only from pointers that land on the canvas. The joystick
// and buttons live in the UI layer above it, so their touches never reach
// the look handler. That keeps joystick movement and camera drag independent.
export default function InputBindings() {
  const canvas = useThree((s) => s.gl.domElement);

  useEffect(() => {
    let lookPointer = null;
    let lastX = 0;
    let lastY = 0;

    const sensitivityFor = (e) =>
      e.pointerType === 'touch' ? PLAYER.touchSensitivity : PLAYER.mouseSensitivity;

    // ----- Keyboard -----
    const onKeyDown = (e) => {
      if (isTypingTarget(e.target)) return;

      const action = KEY_MAP[e.code];
      if (action) {
        inputState.keys[action] = true;
        e.preventDefault();
      }

      if (e.repeat) return;

      const store = useShopStore.getState();
      if (e.code === 'KeyE') {
        inputState.interactPressed = true;
      }
      if (e.code === 'KeyC' && store.hasEnteredShop) {
        store.toggleCameraMode();
      }
    };

    const onKeyUp = (e) => {
      const action = KEY_MAP[e.code];
      if (action) inputState.keys[action] = false;
    };

    // ----- Pointer (mouse drag, pointer lock, touch) -----
    const onPointerDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (lookPointer !== null) return;

      lookPointer = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;

      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Capture can fail if the pointer has already gone; drag still works.
      }

      // Mouse users get pointer lock once inside the shop, for true FPS look.
      const store = useShopStore.getState();
      if (
        e.pointerType === 'mouse' &&
        store.hasEnteredShop &&
        document.pointerLockElement !== canvas &&
        canvas.requestPointerLock
      ) {
        const request = canvas.requestPointerLock();
        if (request && typeof request.catch === 'function') request.catch(() => {});
      }
    };

    const onPointerMove = (e) => {
      const sens = sensitivityFor(e);

      if (document.pointerLockElement === canvas) {
        inputState.look.x += e.movementX * sens;
        inputState.look.y += e.movementY * sens;
        return;
      }

      if (e.pointerId !== lookPointer) return;

      inputState.look.x += (e.clientX - lastX) * sens;
      inputState.look.y += (e.clientY - lastY) * sens;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const endLook = (e) => {
      if (e.pointerId !== lookPointer) return;
      lookPointer = null;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // Already released.
      }
    };

    const onContextMenu = (e) => e.preventDefault();
    const onBlur = () => {
      releaseAllKeys();
      lookPointer = null;
    };

    // A rack panel needs a free cursor. Release pointer lock as it opens,
    // otherwise its buttons cannot be clicked and Escape only unlocks.
    const unsubscribeRack = useShopStore.subscribe((state, prev) => {
      if (state.activeRackId && !prev.activeRackId && document.pointerLockElement === canvas) {
        document.exitPointerLock();
      }
    });

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', endLook);
    canvas.addEventListener('pointercancel', endLook);
    canvas.addEventListener('lostpointercapture', endLook);
    canvas.addEventListener('contextmenu', onContextMenu);

    return () => {
      unsubscribeRack();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', endLook);
      canvas.removeEventListener('pointercancel', endLook);
      canvas.removeEventListener('lostpointercapture', endLook);
      canvas.removeEventListener('contextmenu', onContextMenu);
      if (document.pointerLockElement === canvas) document.exitPointerLock();
      releaseAllKeys();
    };
  }, [canvas]);

  return null;
}