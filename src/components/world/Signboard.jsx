import { SHOP } from '../../config/shopConfig';
import { getEmissiveMaterial, getLabelMaterial } from '../../utils/materials';
import { getBoxGeometry, getPlaneGeometry } from '../../utils/geometry';

// The label texture is 2048x320 (6.4:1), so the plane uses the same ratio and
// the text is never stretched.
const SIGN_W = 6.4;
const SIGN_H = SIGN_W / 6.4;
const SIGN_Y = 3.8;
const SIGN_Z = SHOP.door.z + 0.06;

// Brand plate on the storefront header, with a thin warm glow line underneath.
export default function Signboard() {
  const material = getLabelMaterial({
    key: 'sign-v2',
    text: 'Virtual Mobile Store',
    subtext: 'Premium Mobile Accessories',
    accent: '#d9b26f',
    width: 2048,
    height: 320,
  });

  return (
    <group>
      <mesh position={[0, SIGN_Y, SIGN_Z]} geometry={getPlaneGeometry(SIGN_W, SIGN_H)} material={material} />
      <mesh
        position={[0, SIGN_Y - SIGN_H / 2 - 0.05, SIGN_Z - 0.02]}
        geometry={getBoxGeometry(SIGN_W * 0.9, 0.02, 0.02)}
        material={getEmissiveMaterial('#d9b26f', 3)}
      />
    </group>
  );
}
