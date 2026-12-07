import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useShopStore } from '../../store/useShopStore';
import useIsMobile from '../../hooks/useIsMobile';
import Lighting from './Lighting';
import ShopExterior from './ShopExterior';
import ShopInterior from './ShopInterior';
import Collisions from '../player/Collisions';
import Player from '../player/Player';
import CameraRig from '../player/CameraRig';
import InputBindings from '../player/InputBindings';
import InteractionSystem from '../interaction/InteractionSystem';

// Everything here is procedural, so there is nothing to download. The
// loading screen instead runs for a fixed number of frames, which lets
// shaders compile and the first frames render before the user sees the scene.
const WARMUP_FRAMES = 48;

export default function GameWorld() {
  const isMobile = useIsMobile();

  return (
    <Canvas
      shadows
      dpr={isMobile ? [1, 1.25] : [1, 1.5]}
      camera={{ position: [0, 2.6, 20], fov: 55, near: 0.05, far: 200 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.1;
        gl.shadowMap.type = THREE.PCFSoftShadowMap;

        // Procedural studio environment. It gives glass, chrome and glossy
        // floors believable reflections, with no HDR download needed.
        const pmrem = new THREE.PMREMGenerator(gl);
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        pmrem.dispose();
      }}
    >
      <color attach="background" args={['#07080c']} />
      <fog attach="fog" args={['#0b0d14', 26, 80]} />

      <PerformanceMonitor>
        <AdaptiveDpr />
      </PerformanceMonitor>

      <Suspense fallback={null}>
        <Physics gravity={[0, -9.81, 0]}>
          <Lighting />
          <ShopExterior />
          <ShopInterior />
          <Collisions />
          <Player />
        </Physics>
        <CameraRig />
        <InteractionSystem />
        <InputBindings />
        <LoadingReporter />
      </Suspense>
    </Canvas>
  );
}

function LoadingReporter() {
  const setLoadingProgress = useShopStore((s) => s.setLoadingProgress);
  const finishLoading = useShopStore((s) => s.finishLoading);
  const { gl, scene, camera } = useThree();
  const frames = useRef(0);
  const reported = useRef(-1);
  const done = useRef(false);

  useEffect(() => {
    // Compile every material's shader before the first visible frame.
    gl.compile(scene, camera);
  }, [gl, scene, camera]);

  useFrame(() => {
    if (done.current) return;

    frames.current += 1;
    const progress = Math.min(100, Math.round((frames.current / WARMUP_FRAMES) * 100));
    if (progress !== reported.current) {
      reported.current = progress;
      setLoadingProgress(progress);
    }

    if (frames.current >= WARMUP_FRAMES) {
      done.current = true;
      finishLoading();
    }
  });

  return null;
}
