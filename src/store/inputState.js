// Per-frame input state kept OUTSIDE React state on purpose.
// Joystick and keyboard values change every frame; storing them in
// React state would trigger re-renders 60 times per second.
// Systems read this object directly inside useFrame.

export const inputState = {
  // Movement vector: x = strafe (right positive), y = forward (up positive)
  move: { x: 0, y: 0 },
  // Look delta accumulated since last frame (pixels or touch deltas)
  look: { x: 0, y: 0 },
  keys: {
    forward: false,
    backward: false,
    left: false,
    right: false,
    run: false,
  },
  // One-shot flags, consumed by the system that handles them
  interactPressed: false,
  cameraTogglePressed: false,
};

export function resetLookDelta() {
  inputState.look.x = 0;
  inputState.look.y = 0;
}