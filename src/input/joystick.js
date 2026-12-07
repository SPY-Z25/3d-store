import { inputState } from '../store/inputState';

// Contract for the Part 4 VirtualJoystick component:
//   x: knob offset to the right, normalised to -1..1 (offset / radius)
//   y: knob offset upward, normalised to -1..1 (negate the screen Y delta)
// The response is continuous: the further the knob moves past the deadzone,
// the faster the player walks, up to the full walk or run speed.

const DEADZONE = 0.12;

export function setJoystickVector(x, y) {
  const magnitude = Math.hypot(x, y);

  if (magnitude <= DEADZONE) {
    inputState.move.x = 0;
    inputState.move.y = 0;
    return;
  }

  const clamped = Math.min(1, magnitude);
  const analog = (clamped - DEADZONE) / (1 - DEADZONE);
  inputState.move.x = (x / magnitude) * analog;
  inputState.move.y = (y / magnitude) * analog;
}

export function releaseJoystick() {
  inputState.move.x = 0;
  inputState.move.y = 0;
}