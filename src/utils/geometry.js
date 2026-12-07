import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Geometry is cached by its dimensions, so identical meshes share one
// BufferGeometry instead of allocating a new one per component.
const cache = new Map();

function cached(key, factory) {
  let geometry = cache.get(key);
  if (!geometry) {
    geometry = factory();
    cache.set(key, geometry);
  }
  return geometry;
}

export function getBoxGeometry(width, height, depth) {
  return cached(`box:${width}:${height}:${depth}`, () => new THREE.BoxGeometry(width, height, depth));
}

export function getRoundedBoxGeometry(width, height, depth, radius = 0.02, segments = 2) {
  return cached(
    `rbox:${width}:${height}:${depth}:${radius}:${segments}`,
    () => new RoundedBoxGeometry(width, height, depth, segments, radius)
  );
}

export function getCylinderGeometry(radiusTop, radiusBottom, height, radialSegments = 16) {
  return cached(
    `cyl:${radiusTop}:${radiusBottom}:${height}:${radialSegments}`,
    () => new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radialSegments)
  );
}

export function getSphereGeometry(radius, segments = 16) {
  return cached(
    `sphere:${radius}:${segments}`,
    () => new THREE.SphereGeometry(radius, segments, Math.max(8, Math.floor(segments / 2)))
  );
}

export function getTorusGeometry(radius, tube, radialSegments = 8, tubularSegments = 24, arc = Math.PI * 2) {
  return cached(
    `torus:${radius}:${tube}:${radialSegments}:${tubularSegments}:${arc}`,
    () => new THREE.TorusGeometry(radius, tube, radialSegments, tubularSegments, arc)
  );
}

export function getPlaneGeometry(width, height) {
  return cached(`plane:${width}:${height}`, () => new THREE.PlaneGeometry(width, height));
}

// Converts a min/max corner pair into a centre position and size.
export function boxFromMinMax(min, max) {
  return {
    position: [
      (min[0] + max[0]) / 2,
      (min[1] + max[1]) / 2,
      (min[2] + max[2]) / 2,
    ],
    size: [max[0] - min[0], max[1] - min[1], max[2] - min[2]],
  };
}