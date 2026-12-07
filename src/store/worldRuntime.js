import { SHOP } from '../config/shopConfig';

// Per-frame world state, kept outside React so the 60 fps loops never
// trigger re-renders. Systems read and write these objects inside useFrame.

export const playerRuntime = {
  x: SHOP.spawn.position[0],
  z: SHOP.spawn.position[2],
  // Camera heading. Drag input rotates this, and joystick walking is relative to it.
  yaw: SHOP.spawn.yaw,
  pitch: 0,
  // Trolley heading. It turns smoothly toward the direction it is moving.
  bodyYaw: SHOP.spawn.yaw,
  moving: false,
  running: false,
  speed: 0,
  reset() {
    this.x = SHOP.spawn.position[0];
    this.z = SHOP.spawn.position[2];
    this.yaw = SHOP.spawn.yaw;
    this.pitch = 0;
    this.bodyYaw = SHOP.spawn.yaw;
    this.moving = false;
    this.running = false;
    this.speed = 0;
  },
};

// Written by EntranceDoor each frame so collision can follow the real swing.
export const doorRuntime = {
  angle: 0,
};
