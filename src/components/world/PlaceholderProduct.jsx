import { getColorMaterial, getEmissiveMaterial, getMaterial } from '../../utils/materials';
import {
  getBoxGeometry,
  getCylinderGeometry,
  getRoundedBoxGeometry,
  getTorusGeometry,
} from '../../utils/geometry';

const BODY_TONES = ['#171a22', '#e9edf5', '#6d7487', '#2b3346', '#c9cfdc', '#3a2f4a'];

// Procedural stand-ins for real products. Each category has its own silhouette,
// so the racks read clearly from a distance. Shapes are built from shared
// geometry and materials, keeping draw calls low.
export default function PlaceholderProduct({ kind, accent, variant = 0, position = [0, 0, 0] }) {
  const tone = BODY_TONES[variant % BODY_TONES.length];

  const materials = {
    body: getColorMaterial(tone, 0.4, 0.1),
    dark: getColorMaterial('#0c0d12', 0.3, 0.1),
    chrome: getMaterial('chrome'),
    led: getEmissiveMaterial(accent, 2.4),
  };

  return <group position={position}>{renderKind(kind, materials)}</group>;
}

function renderKind(kind, { body, dark, chrome, led }) {
  switch (kind) {
    case 'mobile-covers':
      return (
        <>
          <mesh
            position={[0, 0.28, 0]}
            geometry={getRoundedBoxGeometry(0.34, 0.56, 0.05, 0.012)}
            material={body}
          />
          <mesh position={[-0.07, 0.48, 0.029]} geometry={getBoxGeometry(0.1, 0.1, 0.008)} material={dark} />
        </>
      );

    case 'chargers-cables':
      return (
        <>
          <mesh
            position={[0, 0.06, 0]}
            geometry={getRoundedBoxGeometry(0.2, 0.12, 0.12, 0.03)}
            material={body}
          />
          <mesh position={[-0.035, 0.14, 0]} geometry={getBoxGeometry(0.012, 0.04, 0.012)} material={chrome} />
          <mesh position={[0.035, 0.14, 0]} geometry={getBoxGeometry(0.012, 0.04, 0.012)} material={chrome} />
          <mesh position={[0, 0.09, 0.062]} geometry={getBoxGeometry(0.03, 0.012, 0.004)} material={led} />
          <mesh
            position={[0.14, 0.012, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            geometry={getTorusGeometry(0.06, 0.008, 6, 20)}
            material={dark}
          />
        </>
      );

    case 'earphones-headphones':
      return (
        <>
          <mesh
            position={[0, 0.05, 0]}
            geometry={getTorusGeometry(0.13, 0.018, 8, 28, Math.PI)}
            material={body}
          />
          <mesh
            position={[-0.13, 0.05, 0]}
            rotation={[0, 0, Math.PI / 2]}
            geometry={getCylinderGeometry(0.05, 0.05, 0.05, 16)}
            material={body}
          />
          <mesh
            position={[0.13, 0.05, 0]}
            rotation={[0, 0, Math.PI / 2]}
            geometry={getCylinderGeometry(0.05, 0.05, 0.05, 16)}
            material={body}
          />
        </>
      );

    case 'power-banks':
      return (
        <>
          <mesh
            position={[0, 0.07, 0]}
            geometry={getRoundedBoxGeometry(0.26, 0.14, 0.07, 0.02)}
            material={body}
          />
          <mesh position={[-0.07, 0.07, 0.037]} geometry={getBoxGeometry(0.05, 0.012, 0.004)} material={led} />
          <mesh position={[0.07, 0.07, 0.037]} geometry={getBoxGeometry(0.03, 0.03, 0.004)} material={dark} />
        </>
      );

    case 'smart-watches':
      return (
        <>
          <mesh
            position={[0, 0.07, 0]}
            geometry={getRoundedBoxGeometry(0.11, 0.13, 0.035, 0.01)}
            material={body}
          />
          <mesh position={[0, 0.07, 0.0195]} geometry={getBoxGeometry(0.09, 0.11, 0.004)} material={led} />
        </>
      );

    case 'speakers':
      return (
        <>
          <mesh position={[0, 0.1, 0]} geometry={getCylinderGeometry(0.1, 0.1, 0.2, 24)} material={body} />
          <mesh position={[0, 0.205, 0]} geometry={getCylinderGeometry(0.102, 0.102, 0.012, 24)} material={led} />
        </>
      );

    default:
      return null;
  }
}