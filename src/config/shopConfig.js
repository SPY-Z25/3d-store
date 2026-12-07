// Central layout and gameplay configuration.
// Every system (geometry, collisions, interactions) reads from here,
// so the shop can be re-laid-out by editing one file.

export const SHOP = {
  // Exterior footprint. Front (entrance) faces +Z.
  exterior: {
    width: 14,
    depth: 24, // elongated shop: deeper than it is wide (was 18)
    height: 4.6,
    wallThickness: 0.35,
  },
  // Usable interior area the player may walk in (inside the walls).
  interiorBounds: {
    minX: -6.4,
    maxX: 6.4,
    minZ: -11.4,
    maxZ: 11.4,
  },
  // Entrance door sits in the front wall.
  door: {
    z: 12, // half of exterior.depth, so the door stays in the front wall
    width: 2.6,
    height: 3.2,
    openDuration: 0.8, // seconds
  },
  // Entrance spawn point (just inside the door, looking into the shop).
  spawn: {
    position: [0, 0, 10.2],
    yaw: Math.PI, // facing -Z
  },
  ceilingHeight: 4.2,
};

export const PLAYER = {
  height: 1.7,
  radius: 0.4, // matches the trolley footprint so its front never clips a rack
  walkSpeed: 3.2,
  runSpeed: 5.0,
  mouseSensitivity: 0.0022,
  touchSensitivity: 0.0042,
  thirdPerson: {
    distance: 3.2,
    lookAtHeight: 0.85, // roughly the trolley handle height
  },
  firstPerson: {
    eyeHeight: 1.6,
  },
};

export const INTERACTION = {
  radius: 2.2, // metres from an interactable to show a prompt
};

// Six product racks. Each rack is a self-contained display unit.
//   position   : [x, y, z] of rack centre on the floor
//   rotationY  : radians; 0 = front faces +Z, PI/2 = front faces +X
//   size       : [width, height, depth] of the rack body
//   accent     : colour used for the rack's signage and LED strip
//   products   : placeholder product names shown in the rack panel
export const RACKS = [
  {
    id: 'mobile-covers',
    title: 'Mobile Covers',
    position: [-5.55, 0, -8.2],
    rotationY: Math.PI / 2,
    size: [3, 2.3, 0.7],
    accent: '#7cf7c6',
    products: [
      { id: 'cover-01', name: 'Crystal Clear Case', price: 12.99 },
      { id: 'cover-02', name: 'Carbon Fibre Shell', price: 19.99 },
      { id: 'cover-03', name: 'Leather Wallet Cover', price: 24.99 },
      { id: 'cover-04', name: 'Matte Silicone Case', price: 9.99 },
    ],
  },
  {
    id: 'chargers-cables',
    title: 'Chargers & Cables',
    position: [-5.55, 0, -3.2],
    rotationY: Math.PI / 2,
    size: [3, 2.3, 0.7],
    accent: '#5ec8ff',
    products: [
      { id: 'chg-01', name: '30W USB-C Charger', price: 22.99 },
      { id: 'chg-02', name: 'Braided Lightning Cable', price: 9.49 },
      { id: 'chg-03', name: 'Wireless Pad 15W', price: 27.99 },
      { id: 'chg-04', name: 'Car Fast Charger', price: 14.99 },
    ],
  },
  {
    id: 'earphones-headphones',
    title: 'Earphones & Headphones',
    position: [5.55, 0, -8.2],
    rotationY: -Math.PI / 2,
    size: [3, 2.3, 0.7],
    accent: '#c9a2ff',
    products: [
      { id: 'ear-01', name: 'Wireless Earbuds Pro', price: 59.99 },
      { id: 'ear-02', name: 'Over-Ear ANC Headphones', price: 129.99 },
      { id: 'ear-03', name: 'Sport Neckband', price: 34.99 },
      { id: 'ear-04', name: 'Gaming Headset', price: 79.99 },
    ],
  },
  {
    id: 'power-banks',
    title: 'Power Banks',
    position: [5.55, 0, -3.2],
    rotationY: -Math.PI / 2,
    size: [3, 2.3, 0.7],
    accent: '#ffd166',
    products: [
      { id: 'pb-01', name: '10000mAh Slim Bank', price: 29.99 },
      { id: 'pb-02', name: '20000mAh PD Bank', price: 44.99 },
      { id: 'pb-03', name: 'Magnetic Power Bank', price: 39.99 },
      { id: 'pb-04', name: 'Solar Travel Bank', price: 52.99 },
    ],
  },
  {
    id: 'smart-watches',
    title: 'Smart Watches',
    position: [5.55, 0, 5.0],
    rotationY: -Math.PI / 2,
    size: [3, 2.3, 0.7],
    accent: '#ff8fab',
    products: [
      { id: 'sw-01', name: 'Fitness Tracker Band', price: 39.99 },
      { id: 'sw-02', name: 'AMOLED Smart Watch', price: 89.99 },
      { id: 'sw-03', name: 'Rugged Outdoor Watch', price: 149.99 },
      { id: 'sw-04', name: 'Kids Smart Watch', price: 49.99 },
    ],
  },
  {
    id: 'speakers',
    title: 'Speakers',
    position: [0, 0, -10.9],
    rotationY: 0,
    size: [3.2, 2.3, 0.7],
    accent: '#ff6b6b',
    products: [
      { id: 'spk-01', name: 'Portable Bluetooth Speaker', price: 49.99 },
      { id: 'spk-02', name: 'Waterproof Party Speaker', price: 89.99 },
      { id: 'spk-03', name: 'Mini Pocket Speaker', price: 19.99 },
      { id: 'spk-04', name: 'Soundbar Mini', price: 119.99 },
    ],
  },
];

// Decorative planters inside the shop. Collision and rendering both read this.
export const PLANTERS = [
  { id: 'planter-left', x: -5.8, z: 10.8 },
  { id: 'planter-right', x: 5.8, z: 10.8 },
];

// Fixed furniture positions, referenced by ShopInterior and collisions.
export const RECEPTION = {
  position: [0, 0, 4.2],
  size: [4.2, 1.1, 1.3],
};

export const STORAGE_SHELVES = [
  { id: 'storage-left', position: [-6.2, 0, 8.4], rotationY: Math.PI / 2, size: [2.4, 2.6, 0.5] },
  { id: 'storage-right', position: [6.2, 0, 8.4], rotationY: -Math.PI / 2, size: [2.4, 2.6, 0.5] },
];