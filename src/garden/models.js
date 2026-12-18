// Shared low-poly geometry and materials. Each is built once and reused by
// every station, so 15 lanterns cost 15 small draw calls, not 90.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const cache = {};
const once = (key, make) => cache[key] || (cache[key] = make());

const at = (geo, x, y, z, rx = 0, ry = 0, rz = 0) => {
  geo.rotateX(rx);
  geo.rotateY(ry);
  geo.rotateZ(rz);
  geo.translate(x, y, z);
  return geo;
};

const merge = (parts) => {
  const g = mergeGeometries(parts.map((p) => p.toNonIndexed()));
  g.computeVertexNormals();
  return g;
};

export const COLORS = {
  iron: '#2a1d16',
  lanternLit: '#ffd59a',
  lanternUnlit: '#3b302a',
  glowWarm: '#ffb45e',
  envelope: '#f3e6cf',
  seal: '#b3122c',
  wood: '#5a3b26',
  frame: '#c9a875',
};

// Lantern post: base stone, pole, arm, cage roof. The glass sits at y = 2.0.
export const lanternFrameGeo = () => once('lanternFrame', () => merge([
  at(new THREE.CylinderGeometry(0.22, 0.28, 0.18, 6), 0, 0.09, 0),
  at(new THREE.CylinderGeometry(0.05, 0.065, 2.3, 6), 0, 1.15, 0),
  at(new THREE.BoxGeometry(0.06, 0.06, 0.42), 0, 2.32, 0.18),
  at(new THREE.ConeGeometry(0.3, 0.24, 4), 0, 2.28, 0.38, 0, Math.PI / 4),
  at(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 4), 0, 1.74, 0.38, 0, Math.PI / 4),
]));

export const lanternGlassGeo = () => once('lanternGlass', () =>
  at(new THREE.CylinderGeometry(0.17, 0.14, 0.4, 4), 0, 1.96, 0.38, 0, Math.PI / 4));

// A small envelope hanging from the post, facing out.
export const envelopeGeo = () => once('envelope', () =>
  at(new THREE.BoxGeometry(0.42, 0.28, 0.025), 0, 1.25, 0.08));
export const sealGeo = () => once('seal', () =>
  at(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 10), 0, 1.24, 0.1, Math.PI / 2));

// Easel: two front legs, one back leg, a ledge. The photo frame is separate.
export const easelGeo = () => once('easel', () => merge([
  at(new THREE.BoxGeometry(0.06, 2.1, 0.06), -0.45, 1.0, 0.1, -0.14, 0, 0.12),
  at(new THREE.BoxGeometry(0.06, 2.1, 0.06), 0.45, 1.0, 0.1, -0.14, 0, -0.12),
  at(new THREE.BoxGeometry(0.06, 2.0, 0.06), 0, 0.95, -0.35, 0.3, 0, 0),
  at(new THREE.BoxGeometry(1.1, 0.06, 0.12), 0, 0.72, 0.2, -0.14, 0, 0),
]));

export const signGeo = () => once('sign', () => merge([
  at(new THREE.BoxGeometry(0.1, 1.5, 0.1), -0.55, 0.75, -0.05),
  at(new THREE.BoxGeometry(0.1, 1.5, 0.1), 0.55, 0.75, -0.05),
]));

// Materials
export const mat = {
  iron: () => once('m-iron', () => new THREE.MeshStandardMaterial({ color: COLORS.iron, roughness: 0.7, metalness: 0.3, flatShading: true })),
  wood: () => once('m-wood', () => new THREE.MeshStandardMaterial({ color: COLORS.wood, roughness: 0.9, flatShading: true })),
  lit: () => once('m-lit', () => new THREE.MeshBasicMaterial({ color: COLORS.lanternLit })),
  unlit: () => once('m-unlit', () => new THREE.MeshStandardMaterial({ color: COLORS.lanternUnlit, roughness: 0.4, metalness: 0.2, emissive: '#140a06', flatShading: true })),
  envelope: () => once('m-env', () => new THREE.MeshStandardMaterial({ color: COLORS.envelope, roughness: 0.85 })),
  seal: () => once('m-seal', () => new THREE.MeshStandardMaterial({ color: COLORS.seal, roughness: 0.5 })),
  frame: () => once('m-frame', () => new THREE.MeshStandardMaterial({ color: COLORS.frame, roughness: 0.6, metalness: 0.2 })),
};
