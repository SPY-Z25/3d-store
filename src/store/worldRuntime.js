import { SHOP } from '../config/shopConfig';

// Per-frame world state, kept outside React so the 60 fps loops never
// trigger re-renders. Systems read and write these objects inside useFrame.

export const playerRuntime = {
  x: SHOP.spawn.position[0],
  z: SHOP.spawn.position[2],
  yaw: SHOP.spawn.yaw,
  pitch: 0,
  moving: false,
  running: false,
  reset() {
    this.x = SHOP.spawn.position[0];
    this.z = SHOP.spawn.position[2];
    this.yaw = SHOP.spawn.yaw;
    this.pitch = 0;
    this.moving = false;
    this.running = false;
  },
};

// Written by EntranceDoor each frame so collision can follow the real swing.
export const doorRuntime = {
  angle: 0,
};