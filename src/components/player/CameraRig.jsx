import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PLAYER } from '../../config/shopConfig';
import { useShopStore } from '../../store/useShopStore';
import { playerRuntime } from '../../store/worldRuntime';
import { occludeCamera } from '../../utils/collision';
import { dampFactor } from '../../utils/math';
import useIsMobile from '../../hooks/useIsMobile';

// Exterior view shown before the player enters the shop.
const INTRO_POS = new THREE.Vector3(0, 2.6, 20);
const INTRO_LOOK = new THREE.Vector3(0, 1.8, 8.5);

const WALL_MARGIN = 0.35; // keep the third-person camera this far from solids
const MIN_CAMERA_Y = 0.45;
const TRANSITION_TIME = 0.9; // seconds of blended movement after a mode change

// Follow strength. Higher values track the player more tightly.
const FOLLOW_RATE = 14;
// Pulling in from a wall should be quick. Easing back out should be slower.
const COLLIDE_IN_RATE = 22;
const COLLIDE_OUT_RATE = 4;

// Drives the single camera. In third person it orbits the trolley using the
// drag heading and pitch, which gives the Free Fire-style feel. Mode changes
// glide, and entering the shop is a smooth move from the street inside.
export default function CameraRig() {
  const { camera } = useThree();
  const isMobile = useIsMobile();

  const targetPos = useRef(new THREE.Vector3());
  const targetLook = useRef(new THREE.Vector3());
  const lookCurrent = useRef(INTRO_LOOK.clone());
  const lastMode = useRef('intro');
  const transitionT = useRef(TRANSITION_TIME);
  const orbitDist = useRef(PLAYER.thirdPerson.distance);

  // Wider field of view on phones, which have narrow screens.
  useEffect(() => {
    camera.fov = isMobile ? 64 : 55;
    camera.updateProjectionMatrix();
  }, [camera, isMobile]);

  useFrame((_, dt) => {
    const step = Math.min(dt, 1 / 30);
    const state = useShopStore.getState();
    const rt = playerRuntime;

    const mode = state.hasEnteredShop ? state.cameraMode : 'intro';
    if (mode !== lastMode.current) {
      lastMode.current = mode;
      transitionT.current = 0;
    }
    transitionT.current += step;
    const transitioning = transitionT.current < TRANSITION_TIME;

    let rate;

    if (mode === 'intro') {
      targetPos.current.copy(INTRO_POS);
      targetLook.current.copy(INTRO_LOOK);
      rate = 4;
    } else if (mode === 'first') {
      const cp = Math.cos(rt.pitch);
      const sp = Math.sin(rt.pitch);
      const dirX = Math.sin(rt.yaw) * cp;
      const dirZ = Math.cos(rt.yaw) * cp;
      const eyeY = PLAYER.firstPerson.eyeHeight;

      targetPos.current.set(rt.x, eyeY, rt.z);
      targetLook.current.set(rt.x + dirX, eyeY + sp, rt.z + dirZ);
      rate = 0; // steady-state first person is instant, so look has no lag
      orbitDist.current = PLAYER.thirdPerson.distance;
    } else {
      // Third person: orbit the trolley. Heading and pitch come straight from
      // the drag input, so the camera responds instantly to the finger.
      const maxDist = PLAYER.thirdPerson.distance;
      const pivotY = PLAYER.thirdPerson.lookAtHeight;
      const cp = Math.cos(rt.pitch);
      const sp = Math.sin(rt.pitch);
      const backX = -Math.sin(rt.yaw) * cp * maxDist;
      const backZ = -Math.cos(rt.yaw) * cp * maxDist;

      // Walls pull the orbit distance in. It recovers slowly, so the camera
      // doesn't bounce when it passes a corner.
      const free = occludeCamera(rt.x, rt.z, rt.x + backX, rt.z + backZ, WALL_MARGIN);
      const freeDist = Math.hypot(free.x - rt.x, free.z - rt.z) / Math.max(cp, 1e-3);
      const wanted = Math.max(0.5, Math.min(maxDist, freeDist));
      const dRate = wanted < orbitDist.current ? COLLIDE_IN_RATE : COLLIDE_OUT_RATE;
      orbitDist.current += (wanted - orbitDist.current) * dampFactor(dRate, step);

      const d = orbitDist.current;
      const camX = rt.x - Math.sin(rt.yaw) * cp * d;
      const camZ = rt.z - Math.cos(rt.yaw) * cp * d;
      const camY = Math.max(MIN_CAMERA_Y, pivotY + sp * d);

      targetPos.current.set(camX, camY, camZ);
      targetLook.current.set(rt.x, pivotY, rt.z);
      rate = FOLLOW_RATE;
    }

    // During a transition, smooth with a fixed rate. At steady state, first
    // person is exact and third person gets a light follow.
    const k = transitioning ? dampFactor(6, step) : rate === 0 ? 1 : dampFactor(rate, step);

    camera.position.lerp(targetPos.current, k);
    lookCurrent.current.lerp(targetLook.current, k);
    camera.lookAt(lookCurrent.current);
  });

  return null;
}
