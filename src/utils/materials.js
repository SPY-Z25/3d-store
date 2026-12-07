import * as THREE from 'three';
import { SHOP } from '../config/shopConfig';

// Materials and canvas textures are cached, so each is created once and shared.
// Textures stay at 1024px or less to keep the load light on Android GPUs.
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
  // Exterior
  facade: { color: '#1b1d22', roughness: 0.45, metalness: 0.5 },
  wallExterior: { color: '#1b1d22', roughness: 0.45, metalness: 0.5 }, // Block.jsx default
  pavement: { color: '#2b2d33', roughness: 0.85 },
  ground: { color: '#0d0e12', roughness: 1 },

  // Interior
  wallLight: { color: '#eef0f2', roughness: 0.85 },
  ceiling: { color: '#f5f5f3', roughness: 0.9 },

  // Metals and trim
  brass: { color: '#d2a862', roughness: 0.26, metalness: 1 },
  brushedSteel: { color: '#b8bec9', roughness: 0.34, metalness: 1 },
  chrome: { color: '#e4e8f0', roughness: 0.1, metalness: 1 },
  frameMetal: { color: '#1c1e24', roughness: 0.3, metalness: 0.9 },
  charcoal: { color: '#22252c', roughness: 0.5, metalness: 0.2 },

  // Gondolas: white-grey metal, a dark plinth and a shelf finish
  gondola: { color: '#eceef2', roughness: 0.35, metalness: 0.35 },
  gondolaDark: { color: '#2b2f38', roughness: 0.4, metalness: 0.4 },
  shelfMetal: { color: '#c8cdd6', roughness: 0.3, metalness: 0.5 },

  // Misc
  walnut: { color: '#4a3322', roughness: 0.48 },
  oak: { color: '#a8875f', roughness: 0.62 },
  marble: { color: '#ece8e1', roughness: 0.16 },
  stone: { color: '#e6e1d8', roughness: 0.25 },
  rackBody: { color: '#15171c', roughness: 0.35, metalness: 0.4 },
  shelf: { color: '#2a2d35', roughness: 0.2, metalness: 0.2 },
  rubber: { color: '#0d0e11', roughness: 0.8 },
  cardboard: { color: '#c9b08a', roughness: 0.9 },
  planter: { color: '#262523', roughness: 0.9 },
  foliage: { color: '#2d5a46', roughness: 0.8 },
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
        color: '#d6eef5',
        transparent: true,
        opacity: 0.14,
        roughness: 0.03,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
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

// Deterministic pseudo-random numbers, so the textures match on every load.
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

// Wood-plank floor. Each plank has its own tone, grain and staggered end joints.
// The texture covers 2 m, with 8 planks of about 0.25 m each.
function createWoodFloorTexture() {
  const size = 1024;
  const rows = 8;
  const plankH = size / rows;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = seeded(11);
  const tones = ['#b07a4b', '#a86f43', '#bb8756', '#9e6a3f', '#b98352'];

  for (let r = 0; r < rows; r++) {
    const y0 = r * plankH;
    let x = -Math.floor(rand() * size);
    while (x < size) {
      const len = 300 + rand() * 340;
      ctx.fillStyle = tones[Math.floor(rand() * tones.length)];
      ctx.fillRect(x, y0, len, plankH);

      // Grain lines along the plank.
      for (let g = 0; g < 10; g++) {
        const gy = y0 + rand() * plankH;
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.bezierCurveTo(x + len * 0.3, gy + (rand() - 0.5) * 6, x + len * 0.6, gy + (rand() - 0.5) * 6, x + len, gy);
        ctx.strokeStyle = `rgba(60, 35, 18, ${0.08 + rand() * 0.12})`;
        ctx.lineWidth = 1 + rand() * 1.5;
        ctx.stroke();
      }

      // Dark seam at the end joint.
      ctx.fillStyle = 'rgba(40, 25, 14, 0.7)';
      ctx.fillRect(x, y0, 2, plankH);
      x += len;
    }

    // Seam between this row and the next.
    ctx.fillStyle = 'rgba(40, 25, 14, 0.75)';
    ctx.fillRect(0, y0, size, 2);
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
    const map = createWoodFloorTexture();
    const innerW = SHOP.exterior.width - 2 * SHOP.exterior.wallThickness;
    const innerD = SHOP.exterior.depth - 2 * SHOP.exterior.wallThickness;
    map.repeat.set(innerW / 2, innerD / 2);
    return new THREE.MeshStandardMaterial({ map, roughness: 0.38, metalness: 0 });
  });
}

// Ceiling tiles on a 600 mm grid. The texture covers 2.4 m.
function createCeilingTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f7f7f5';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(150, 150, 150, 0.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    const p = (i * size) / 4;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

export function getCeilingMaterial() {
  return cached('ceiling-tiles', () => {
    const map = createCeilingTexture();
    const innerW = SHOP.exterior.width - 2 * SHOP.exterior.wallThickness;
    const innerD = SHOP.exterior.depth - 2 * SHOP.exterior.wallThickness;
    map.repeat.set(innerW / 2.4, innerD / 2.4);
    return new THREE.MeshStandardMaterial({ map, roughness: 0.9, metalness: 0 });
  });
}

// Flat, glowing sign panel (wall brand boards, gondola headers, shop sign).
// The label font falls back to Inter if Hind Siliguri has not loaded.
export function getSignMaterial({ key, text, sub = '', bg = '#15171c', fg = '#f6efe2', width = 512, height = 160 }) {
  return cached(`sign:${key}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = bg;
    roundRectPath(ctx, 0, 0, width, height, height * 0.14);
    ctx.fill();

    // Thin inner highlight for a finished look.
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = Math.max(2, height * 0.018);
    roundRectPath(ctx, height * 0.06, height * 0.06, width - height * 0.12, height * 0.88, height * 0.1);
    ctx.stroke();

    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const titleSize = Math.round(height * (sub ? 0.36 : 0.46));
    ctx.font = `700 ${titleSize}px "Hind Siliguri", Orbitron, Inter, sans-serif`;
    ctx.fillText(text, width / 2, sub ? height * 0.42 : height / 2);

    if (sub) {
      ctx.font = `500 ${Math.round(height * 0.18)}px "Hind Siliguri", Inter, sans-serif`;
      ctx.globalAlpha = 0.9;
      ctx.fillText(sub, width / 2, height * 0.73);
      ctx.globalAlpha = 1;
    }

    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return new THREE.MeshStandardMaterial({
      map,
      emissiveMap: map,
      emissive: '#ffffff',
      emissiveIntensity: 0.3,
      roughness: 0.42,
      metalness: 0,
    });
  });
}

// Six materials for a product box, in BoxGeometry face order (+x, -x, +y, -y, +z, -z).
// The +z face (the shelf-facing front) carries the printed label. Other faces take
// a darker shade of the same colour, so the box still reads as packaging.
export function getPackMaterials({ label, sub, bg, fg }) {
  return cached(`pack:${label}:${bg}`, () => {
    const W = 192;
    const H = 240;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, bg);
    grad.addColorStop(1, bg);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Top band and a white brand badge
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.fillRect(0, 0, W, H * 0.22);
    ctx.beginPath();
    ctx.arc(W / 2, H * 0.34, 26, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.fill();
    ctx.fillStyle = bg;
    ctx.font = '700 30px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label.charAt(0), W / 2, H * 0.34 + 2);

    ctx.fillStyle = fg;
    ctx.font = '700 28px Orbitron, Inter, sans-serif';
    ctx.fillText(label.toUpperCase().slice(0, 11), W / 2, H * 0.62);
    ctx.font = '500 18px Inter, sans-serif';
    ctx.globalAlpha = 0.85;
    ctx.fillText(sub.slice(0, 16), W / 2, H * 0.76);
    ctx.globalAlpha = 1;

    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 2;

    const side = new THREE.MeshStandardMaterial({ color: bg, roughness: 0.5, metalness: 0.05 });
    const front = new THREE.MeshStandardMaterial({ map, roughness: 0.45, metalness: 0 });
    // Order: +x, -x, +y, -y, +z (front), -z
    return [side, side, side, side, front, side];
  });
}

// Brass-framed glowing label used by the exterior shop sign.
export function getLabelMaterial({ key, text, subtext = '', accent = '#d9b26f', width = 1024, height = 128 }) {
  return cached(`label:${key}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const pad = Math.round(height * 0.05);

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#0d0b09');
    grad.addColorStop(1, '#1d1812');
    ctx.fillStyle = grad;
    roundRectPath(ctx, pad, pad, width - pad * 2, height - pad * 2, height * 0.12);
    ctx.fill();

    ctx.lineWidth = Math.max(3, height * 0.02);
    ctx.strokeStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = height * 0.1;
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const titleSize = Math.round(height * (subtext ? 0.34 : 0.42));
    ctx.font = `600 ${titleSize}px Orbitron, Inter, sans-serif`;
    ctx.fillStyle = '#f6efe2';
    ctx.shadowColor = accent;
    ctx.shadowBlur = height * 0.06;
    ctx.fillText(text.toUpperCase(), width / 2, subtext ? height * 0.42 : height / 2);

    if (subtext) {
      ctx.font = `500 ${Math.round(height * 0.17)}px Inter, sans-serif`;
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
      emissiveIntensity: 0.5,
      roughness: 0.4,
      metalness: 0,
    });
  });
}
