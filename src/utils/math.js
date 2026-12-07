// Small numeric helpers shared by the player, camera and interaction systems.

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

// Frame-rate independent smoothing factor. Feed the result into lerp().
// rate is roughly "how many times per second the gap halves".
export function dampFactor(rate, dt) {
  return 1 - Math.exp(-rate * dt);
}

// Wraps an angle into the range (-PI, PI].
export function wrapAngle(angle) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}
// Interpolates between two angles along the shortest arc.
export function lerpAngle(from, to, t) {
  return from + wrapAngle(to - from) * t;
}
