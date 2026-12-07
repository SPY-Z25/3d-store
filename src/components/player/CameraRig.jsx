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

const WALL_MARGIN = 0.3; // how far third-person camera keeps from solids
const MIN_CAMERA_Y = 0.35;
const TRANSITION_TIME = 0.9; // seconds of blended movement after a mode change

// Drives the single camera. Each frame it computes the target pose for the
// current mode, then moves the real camera toward it. Mode changes therefore
// glide, and entering the shop is a smooth move from the street inside.
export default function CameraRig() {
  const { camera } = useThree();
  const isMobile = useIsMobile();

  const targetPos = useRef(new THREE.Vector3());
  const targetLook = useRef(new THREE.Vector3());
  const lookCurrent = useRef(INTRO_LOOK.clone());
  const lastMode = useRef('intro');
  const transitionT = useRef(TRANSITION_TIME);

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
    } else {
      // Third person: orbit the pivot above the player. Pitch raises or lowers
      // the camera, and walls pull it in so it never clips through.
      const dist = PLAYER.thirdPerson.distance;
      const pivotY = PLAYER.thirdPerson.lookAtHeight;
      const cp = Math.cos(rt.pitch);
      const sp = Math.sin(rt.pitch);
      const backX = -Math.sin(rt.yaw) * cp * dist;
      const backZ = -Math.cos(rt.yaw) * cp * dist;

      const free = occludeCamera(rt.x, rt.z, rt.x + backX, rt.z + backZ, WALL_MARGIN);
      const camY = Math.max(MIN_CAMERA_Y, pivotY + sp * dist);

      targetPos.current.set(free.x, camY, free.z);
      targetLook.current.set(rt.x, pivotY, rt.z);
      rate = 18;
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