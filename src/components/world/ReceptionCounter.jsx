import { RECEPTION } from '../../config/shopConfig';
import { getEmissiveMaterial, getLabelMaterial, getMaterial } from '../../utils/materials';
import { getBoxGeometry, getPlaneGeometry } from '../../utils/geometry';

// The counter faces +Z, toward the entrance. The feature board sits behind
// it on the staff side.
export default function ReceptionCounter() {
  const [w, h, d] = RECEPTION.size;
  const boardDepth = 0.08;
  const boardZ = -d / 2 - 0.6;

  const board = getLabelMaterial({
    key: 'reception-board',
    text: 'Welcome',
    subtext: 'Genuine accessories · Expert help',
    accent: '#7cf7c6',
    width: 1024,
    height: 256,
  });

  return (
    <group position={RECEPTION.position}>
      {/* Plinth */}
      <mesh
        position={[0, 0.05, 0]}
        geometry={getBoxGeometry(w - 0.1, 0.1, d - 0.1)}
        material={getMaterial('rubber')}
        castShadow
      />

      {/* Cabinet body */}
      <mesh
        position={[0, 0.1 + (h - 0.18) / 2, 0]}
        geometry={getBoxGeometry(w, h - 0.18, d)}
        material={getMaterial('walnut')}
        castShadow
        receiveShadow
      />

      {/* Stone counter top */}
      <mesh
        position={[0, h - 0.04, 0]}
        geometry={getBoxGeometry(w + 0.1, 0.08, d + 0.1)}
        material={getMaterial('stone')}
        castShadow
        receiveShadow
      />

      {/* Accent LED under the front edge of the top */}
      <mesh
        position={[0, h - 0.12, d / 2 + 0.006]}
        geometry={getBoxGeometry(w - 0.2, 0.015, 0.012)}
        material={getEmissiveMaterial('#7cf7c6', 2.4)}
      />

      {/* POS terminal */}
      <mesh
        position={[0.9, h + 0.03, -0.15]}
        geometry={getBoxGeometry(0.12, 0.06, 0.1)}
        material={getMaterial('frameMetal')}
      />
      <mesh
        position={[0.9, h + 0.2, -0.2]}
        rotation={[-0.3, 0, 0]}
        geometry={getBoxGeometry(0.42, 0.26, 0.03)}
        material={getEmissiveMaterial('#5ec8ff', 1.2)}
        castShadow
      />

      {/* Feature board behind the counter */}
      <mesh
        position={[0, 1.45, boardZ]}
        geometry={getBoxGeometry(5.6, 2.4, boardDepth)}
        material={getMaterial('wallAccent')}
        castShadow
        receiveShadow
      />
      <mesh
        position={[0, 1.45, boardZ + boardDepth / 2 + 0.005]}
        geometry={getPlaneGeometry(3.6, 0.9)}
        material={board}
      />
    </group>
  );
}