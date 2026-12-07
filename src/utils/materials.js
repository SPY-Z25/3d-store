import * as THREE from 'three';

// Materials and canvas textures are cached so each is created once and
// shared across every mesh that uses it. Textures are kept small (512px or
// less) to stay light on Android GPUs.
const cache = new Map();

function cached(key, factory) {
  let value = cache.get(key);
  if (!value) {
    value = factory();
    cache.set(key, value);
  }
  return value;
}

const STANDARD_DEFS = {
  wallExterior: { color: '#d4d9e2', roughness: 0.85, metalness: 0 },
  wallAccent: { color: '#171a22', roughness: 0.55, metalness: 0.15 },
  ceiling: { color: '#f7f6f2', roughness: 0.95 },
  frameMetal: { color: '#252932', roughness: 0.35, metalness: 0.75 },
  chrome: { color: '#d8dfec', roughness: 0.12, metalness: 1 },
  pavement: { color: '#3a3f4a', roughness: 0.95 },
  ground: { color: '#14161d', roughness: 1 },
  rackBody: { color: '#1b1e28', roughness: 0.4, metalness: 0.35 },
  shelf: { color: '#dde2ec', roughness: 0.45, metalness: 0.1 },
  walnut: { color: '#3b2a1f', roughness: 0.5 },
  stone: { color: '#e9e5dd', roughness: 0.3 },
  cardboard: { color: '#b98a58', roughness: 0.9 },
  planter: { color: '#2b2119', roughness: 0.95 },
  foliage: { color: '#21604a', roughness: 0.8 },
  rubber: { color: '#0e1015', roughness: 0.8 },
};

export function getMaterial(name) {
  const def = STANDARD_DEFS[name];
  if (!def) {
    throw new Error(`Unknown material: ${name}`);
  }
  return cached(`std:${name}`, () => new THREE.MeshStandardMaterial({ ...def }));
}

export function getColorMaterial(color, roughness = 0.45, metalness = 0.05) {
  return cached(
    `col:${color}:${roughness}:${metalness}`,
    () => new THREE.MeshStandardMaterial({ color, roughness, metalness })
  );
}

export function getEmissiveMaterial(color, intensity = 2) {
  return cached(
    `emi:${color}:${intensity}`,
    () =>
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: intensity,
        roughness: 0.4,
      })
  );
}

export function getGlassMaterial() {
  return cached(
    'glass',
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#b7e4ff',
        transparent: true,
        opacity: 0.18,
        roughness: 0.05,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
  );
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function createTileTexture() {
  const size = 512;
  const grid = 4;
  const step = size / grid;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Deterministic tone variation so the floor looks natural but stable.
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      const tone = 228 + ((x * 5 + y * 3) % 4) * 2;
      ctx.fillStyle = `rgb(${tone}, ${tone}, ${tone + 2})`;
      ctx.fillRect(x * step, y * step, step, step);
    }
  }

  ctx.strokeStyle = 'rgba(40, 44, 52, 0.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= grid; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * step);
    ctx.lineTo(size, i * step);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

export function getFloorMaterial() {
  return cached('floor', () => {
    const map = createTileTexture();
    // One texture covers 3.2 m; the floor is 13.3 x 17.3 m.
    map.repeat.set(13.3 / 3.2, 17.3 / 3.2);
    return new THREE.MeshStandardMaterial({ map, roughness: 0.3, metalness: 0.02 });
  });
}

// Draws a glowing label (rack titles, signboard, feature wall) onto a canvas.
// The emissive map makes the text glow without needing a light source.
export function getLabelMaterial({
  key,
  text,
  subtext = '',
  accent = '#7cf7c6',
  width = 1024,
  height = 128,
}) {
  return cached(`label:${key}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const pad = Math.round(height * 0.05);

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#0c0e14');
    grad.addColorStop(1, '#161a24');
    ctx.fillStyle = grad;
    roundRectPath(ctx, pad, pad, width - pad * 2, height - pad * 2, height * 0.2);
    ctx.fill();

    ctx.lineWidth = Math.max(3, height * 0.025);
    ctx.strokeStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = height * 0.12;
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const titleSize = Math.round(height * (subtext ? 0.36 : 0.44));
    ctx.font = `700 ${titleSize}px Orbitron, Inter, sans-serif`;
    ctx.fillStyle = '#eef1f7';
    ctx.shadowColor = accent;
    ctx.shadowBlur = height * 0.08;
    ctx.fillText(text.toUpperCase(), width / 2, subtext ? height * 0.42 : height / 2);

    if (subtext) {
      ctx.font = `500 ${Math.round(height * 0.18)}px Inter, sans-serif`;
      ctx.fillStyle = accent;
      ctx.shadowBlur = 0;
      ctx.fillText(subtext, width / 2, height * 0.74);
    }

    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;

    return new THREE.MeshStandardMaterial({
      map,
      emissiveMap: map,
      emissive: '#ffffff',
      emissiveIntensity: 0.55,
      roughness: 0.45,
      metalness: 0,
    });
  });
}