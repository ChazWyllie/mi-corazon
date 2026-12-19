// The two of you, built from simple shapes and merged so each body part is
// one draw call per material. Looks are taken from the photos: him in the
// black shirt and light jeans and her in the red satin dress from New Year's
// Eve 2026; his curly top with a low taper fade, stud earrings and gold
// chain; her face-framing layers, winged liner and red lips.
//
// Every figure stands on y = 0 and faces +z. Change a look in LOOKS below.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeRng } from './rng.js';

export const LOOKS = {
  her: {
    skin: '#dca184',
    hair: '#7a3f26', // copper brown
    hairShade: '#5a2c1a',
    brows: '#4a2a1e',
    eyes: '#1b1210',
    lips: '#b52c3d',
    dress: '#a81c33', // red satin
    shoes: '#1c1214',
    gold: '#d9b25c',
  },
  him: {
    skin: '#c08867',
    hair: '#141010', // black curls
    fade: '#45373a', // short faded sides
    stubble: '#7a5443',
    eyes: '#1a1210',
    lips: '#9c5d4a',
    shirt: '#1c1b20', // black
    jeans: '#86a2c6', // light wash
    white: '#efebe6', // sneakers, stud earrings
    gold: '#d9b25c',
  },
};

// Material settings per kind. Emissive keeps true colors readable under the
// purple night light.
const FINISH = {
  skin: { roughness: 0.65, glow: 0.22 },
  hair: { roughness: 0.6, glow: 0.12 },
  hairCurl: { roughness: 0.75, glow: 0.12, flatShading: true },
  dress: { roughness: 0.42, metalness: 0.12, glow: 0.2 },
  cloth: { roughness: 0.85, glow: 0.16 },
  dark: { roughness: 0.5, glow: 0 },
  gold: { roughness: 0.3, metalness: 0.6, glow: 0.35 },
};

const materials = {};
function material(color, finish) {
  const key = color + finish;
  if (!materials[key]) {
    const f = FINISH[finish];
    const c = new THREE.Color(color);
    materials[key] = new THREE.MeshStandardMaterial({
      color: c,
      roughness: f.roughness,
      metalness: f.metalness || 0,
      flatShading: !!f.flatShading,
      emissive: c.clone().multiplyScalar(f.glow),
      side: f.side || THREE.FrontSide,
    });
  }
  return materials[key];
}

// Scale, rotate, then move a primitive. Keeps only position and normal so
// every piece can be merged.
function put(geo, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } = {}) {
  geo.scale(s[0], s[1], s[2]);
  geo.rotateX(r[0]);
  geo.rotateY(r[1]);
  geo.rotateZ(r[2]);
  geo.translate(p[0], p[1], p[2]);
  const g = geo.index ? geo.toNonIndexed() : geo;
  for (const name of Object.keys(g.attributes)) {
    if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
  }
  return g;
}

const sphere = (r, w = 12, h = 9, ...rest) => new THREE.SphereGeometry(r, w, h, ...rest);
const cyl = (top, bottom, height, seg = 10) => new THREE.CylinderGeometry(top, bottom, height, seg, 1, true);
// Points are [radius, y] from bottom to top; phi 0 is the front (+z).
const lathe = (points, seg = 14, phiStart = 0, phiLength = Math.PI * 2) =>
  new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), seg, phiStart, phiLength);

// A part is a list of [color, finish, geometry]; the result is one mesh per
// material.
function build(pieces) {
  const byMat = new Map();
  for (const [color, finish, geo] of pieces) {
    const m = material(color, finish);
    if (!byMat.has(m)) byMat.set(m, []);
    byMat.get(m).push(geo);
  }
  return [...byMat].map(([mat, geos]) => ({ mat, geo: mergeGeometries(geos) }));
}

// ---------------------------------------------------------------- him

export const HIM = {
  height: 1.83,
  shoulder: [0.218, 1.39], // arm pivots at x = ±0.218
  hip: [0.1, 0.93], // leg pivots
  handDrop: 0.67,
  armRest: 0.1, // arms hang a little away from the body
};

export function buildHim() {
  const L = LOOKS.him;
  const head = { y: 1.655, s: [0.105, 0.119, 0.116] };

  const body = [
    // Hips and seat of the jeans.
    [L.jeans, 'cloth', put(lathe([[0.15, 0.84], [0.162, 0.9], [0.158, 1.0]], 12), { s: [1, 1, 0.72] })],
    // Shirt: broad chest, narrower waist, untucked.
    [L.shirt, 'cloth', put(lathe([
      [0.165, 0.95], [0.163, 1.04], [0.172, 1.14], [0.196, 1.26], [0.206, 1.35],
      [0.19, 1.41], [0.155, 1.45], [0.095, 1.485], [0.065, 1.5],
    ], 14), { s: [1.08, 1, 0.7] })],
    // Open collar: a V of skin at the front.
    [L.skin, 'skin', put(new THREE.ConeGeometry(0.045, 0.11, 3), { p: [0, 1.445, 0.118], r: [0, 0, Math.PI], s: [1, 1, 0.35] })],
    [L.shirt, 'cloth', put(lathe([[0.084, 1.47], [0.072, 1.515]], 12, 0.55, Math.PI * 2 - 1.1))],
    // Neck.
    [L.skin, 'skin', put(cyl(0.058, 0.064, 0.15), { p: [0, 1.535, 0] })],
    // Head: cranium plus a firmer jaw.
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.085, 12, 8), { p: [0, 1.6, 0.02], s: [1, 0.95, 1.05] })],
    // Ears and stud earrings.
    [L.skin, 'skin', put(sphere(0.028, 8, 6), { p: [0.104, 1.652, 0], s: [0.45, 1, 0.8] })],
    [L.skin, 'skin', put(sphere(0.028, 8, 6), { p: [-0.104, 1.652, 0], s: [0.45, 1, 0.8] })],
    [L.white, 'gold', put(sphere(0.008, 6, 4), { p: [0.112, 1.626, 0.006] })],
    [L.white, 'gold', put(sphere(0.008, 6, 4), { p: [-0.112, 1.626, 0.006] })],
    // Face.
    [L.eyes, 'dark', put(sphere(0.0125, 8, 6), { p: [0.038, 1.668, 0.104], s: [1.2, 0.8, 0.5] })],
    [L.eyes, 'dark', put(sphere(0.0125, 8, 6), { p: [-0.038, 1.668, 0.104], s: [1.2, 0.8, 0.5] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.038, 0.0075, 0.01), { p: [0.04, 1.693, 0.101], r: [0, 0.25, -0.06] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.038, 0.0075, 0.01), { p: [-0.04, 1.693, 0.101], r: [0, -0.25, 0.06] })],
    [L.skin, 'skin', put(sphere(0.014, 8, 6), { p: [0, 1.64, 0.113], s: [0.85, 1.3, 0.95] })],
    [L.lips, 'skin', put(sphere(0.02, 8, 6), { p: [0, 1.598, 0.103], s: [1.3, 0.38, 0.45] })],
    // Thin mustache and chin stubble.
    [L.stubble, 'skin', put(sphere(0.022, 8, 4), { p: [0, 1.613, 0.106], s: [1.35, 0.2, 0.35] })],
    [L.stubble, 'skin', put(sphere(0.03, 8, 6), { p: [0, 1.563, 0.093], s: [0.75, 0.3, 0.4] })],
    // Gold chain with a small cross.
    [L.gold, 'gold', put(new THREE.TorusGeometry(0.075, 0.0045, 3, 16), { p: [0, 1.47, 0.03], r: [Math.PI / 2 - 0.55, 0, 0] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.008, 0.032, 0.006), { p: [0, 1.405, 0.13] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.022, 0.007, 0.006), { p: [0, 1.412, 0.13] })],
    ...himHair(head),
  ];

  const arm = (side) => [
    // Short sleeve over the shoulder, then the arm and a hand.
    [L.shirt, 'cloth', put(sphere(0.066, 10, 8), { p: [side * 0.004, -0.005, 0], s: [1, 0.95, 0.95] })],
    [L.shirt, 'cloth', put(cyl(0.07, 0.066, 0.2), { p: [side * 0.004, -0.09, 0] })],
    [L.skin, 'skin', put(cyl(0.058, 0.042, 0.5, 8), { p: [0, -0.4, 0] })],
    [L.skin, 'skin', put(sphere(0.045, 8, 6), { p: [0, -0.67, 0.005], s: [0.75, 1.3, 1] })],
  ];

  const leg = () => [
    [L.jeans, 'cloth', put(cyl(0.088, 0.066, 0.47, 9), { p: [0, -0.22, 0] })],
    [L.jeans, 'cloth', put(cyl(0.066, 0.056, 0.42, 9), { p: [0, -0.66, 0] })],
    // Sneaker.
    [L.white, 'cloth', put(new THREE.CapsuleGeometry(0.05, 0.17, 3, 8), { p: [0, -0.885, 0.045], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.82] })],
  ];

  return {
    body: build(body),
    armL: build(arm(-1)), armR: build(arm(1)),
    legL: build(leg()), legR: build(leg()),
  };
}

// Curly mushroom top: a dark shell for volume, many round curls over it
// that reach down over the forehead, and short faded hair on the sides.
function himHair(head) {
  const L = LOOKS.him;
  const [sx, sy, sz] = head.s;
  const out = [];
  // Faded sides and back, open at the face.
  out.push([L.fade, 'hair', put(sphere(1, 16, 10, Math.PI / 2 + 0.85, Math.PI * 2 - 1.7, Math.PI * 0.22, Math.PI * 0.4), {
    p: [0, head.y - 0.004, -0.004], s: [sx * 1.04, sy * 1.03, sz * 1.04],
  })]);
  // Volume under the curls.
  out.push([L.hair, 'hair', put(sphere(1, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.4), {
    p: [0, head.y + 0.01, -0.004], s: [sx * 1.1, sy * 1.06, sz * 1.1],
  })]);
  const rng = makeRng(7);
  const n = 150;
  for (let i = 0; i < n; i++) {
    // Even spread over the cap (golden angle). The fringe stops above the
    // brows; the edge stands out a little, like a mushroom cut.
    const a = i * 2.399963;
    const u = (i + 0.5) / n;
    const front = Math.max(0, Math.cos(a)); // 1 at the forehead
    const back = Math.max(0, -Math.cos(a));
    const maxT = Math.PI * (0.36 - 0.035 * front + 0.03 * back);
    const t = Math.acos(1 - u * (1 - Math.cos(maxT)));
    const lift = 1.1 + 0.09 * (t / maxT);
    const x = Math.sin(t) * Math.sin(a) * sx * lift;
    const y = Math.cos(t) * sy * lift + 0.018;
    const z = Math.sin(t) * Math.cos(a) * sz * lift;
    const r = 0.024 + rng() * 0.013;
    out.push([L.hair, 'hairCurl', put(new THREE.DodecahedronGeometry(r, 0), {
      p: [x, head.y + y, z - 0.004], r: [rng() * 3, rng() * 3, 0],
    })]);
  }
  return out;
}

// ---------------------------------------------------------------- her

export const HER = {
  height: 1.61,
  shoulder: [0.148, 1.27],
  hip: [0.07, 0], // feet
  handDrop: 0.585,
  armRest: 0.05,
};

export function buildHer() {
  const L = LOOKS.her;
  const head = { y: 1.5, s: [0.093, 0.108, 0.102] };

  const body = [
    // Red satin maxi dress, flowing out from the hips.
    [L.dress, 'dress', put(lathe([
      [0.255, 0.05], [0.24, 0.2], [0.205, 0.5], [0.178, 0.76], [0.165, 0.88],
      [0.122, 1.0], [0.127, 1.08], [0.147, 1.15], [0.138, 1.215],
    ], 16), { s: [1, 1, 0.76] })],
    // Hem underside so the skirt is closed from below.
    [L.dress, 'dress', put(new THREE.CircleGeometry(0.255, 16), { p: [0, 0.05, 0], r: [Math.PI / 2, 0, 0], s: [1, 1, 1] })],
    // Thin straps.
    [L.dress, 'dress', put(new THREE.BoxGeometry(0.016, 0.1, 0.012), { p: [0.085, 1.265, 0.07], r: [0.35, 0, -0.12] })],
    [L.dress, 'dress', put(new THREE.BoxGeometry(0.016, 0.1, 0.012), { p: [-0.085, 1.265, 0.07], r: [0.35, 0, 0.12] })],
    // Shoulders and neck.
    [L.skin, 'skin', put(lathe([[0.135, 1.19], [0.15, 1.25], [0.13, 1.305], [0.07, 1.345], [0.044, 1.36]], 14), { s: [1.05, 1, 0.68] })],
    [L.skin, 'skin', put(cyl(0.04, 0.043, 0.13), { p: [0, 1.405, 0] })],
    // Head: rounder, softer jaw.
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.078, 12, 8), { p: [0, 1.462, 0.015], s: [1, 0.95, 1.05] })],
    // Eyes with winged liner, arched brows, red lips.
    [L.eyes, 'dark', put(sphere(0.0115, 8, 6), { p: [0.034, 1.508, 0.095], s: [1.25, 0.8, 0.5] })],
    [L.eyes, 'dark', put(sphere(0.0115, 8, 6), { p: [-0.034, 1.508, 0.095], s: [1.25, 0.8, 0.5] })],
    [L.eyes, 'dark', put(new THREE.BoxGeometry(0.014, 0.0035, 0.005), { p: [0.0485, 1.5125, 0.0885], r: [0, 0.5, 0.45] })],
    [L.eyes, 'dark', put(new THREE.BoxGeometry(0.014, 0.0035, 0.005), { p: [-0.0485, 1.5125, 0.0885], r: [0, -0.5, -0.45] })],
    [L.brows, 'hair', put(new THREE.BoxGeometry(0.032, 0.005, 0.006), { p: [0.036, 1.532, 0.091], r: [0, 0.3, -0.12] })],
    [L.brows, 'hair', put(new THREE.BoxGeometry(0.032, 0.005, 0.006), { p: [-0.036, 1.532, 0.091], r: [0, -0.3, 0.12] })],
    [L.skin, 'skin', put(sphere(0.011, 8, 6), { p: [0, 1.479, 0.101], s: [0.9, 1.15, 1] })],
    [L.lips, 'skin', put(sphere(0.018, 10, 6), { p: [0, 1.445, 0.092], s: [1.25, 0.55, 0.55] })],
    // Fine gold necklace.
    [L.gold, 'gold', put(new THREE.TorusGeometry(0.058, 0.003, 3, 16), { p: [0, 1.33, 0.025], r: [Math.PI / 2 - 0.6, 0, 0] })],
    ...herHair(head),
  ];

  const arm = () => [
    [L.skin, 'skin', put(sphere(0.037, 10, 8))],
    [L.skin, 'skin', put(cyl(0.036, 0.028, 0.53, 8), { p: [0, -0.29, 0] })],
    [L.skin, 'skin', put(sphere(0.032, 8, 6), { p: [0, -0.585, 0.004], s: [0.75, 1.3, 0.95] })],
  ];

  const foot = () => [
    [L.shoes, 'dark', put(new THREE.CapsuleGeometry(0.034, 0.1, 3, 8), { p: [0, 0.032, 0.03], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.8] })],
  ];

  return {
    body: build(body),
    armL: build(arm()), armR: build(arm()),
    legL: build(foot()), legR: build(foot()),
  };
}

// Shoulder length with a middle part and face-framing curtain layers.
function herHair(head) {
  const L = LOOKS.her;
  const [sx, sy, sz] = head.s;
  const y = head.y;
  const out = [];
  // Crown in two halves tipped apart a little, which draws the part.
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', put(sphere(1, 10, 8, side > 0 ? Math.PI / 2 : Math.PI * 1.5, Math.PI, 0, Math.PI * 0.3), {
      p: [side * 0.001, y + 0.004, -0.004], r: [0, 0, -side * 0.025], s: [sx * 1.1, sy * 1.08, sz * 1.1],
    })]);
  }
  // Sides and back over the ears, open at the face.
  out.push([L.hair, 'hair', put(sphere(1, 16, 8, Math.PI / 2 + 0.75, Math.PI * 2 - 1.5, Math.PI * 0.28, Math.PI * 0.32), {
    p: [0, y + 0.002, -0.006], s: [sx * 1.12, sy * 1.08, sz * 1.1],
  })]);
  // The fall to the shoulders, with a soft flip at the ends.
  const gap = 0.62;
  const fall = lathe([
    [0.142, 1.255], [0.13, 1.29], [0.117, 1.35], [0.113, 1.42], [0.112, 1.48], [0.104, 1.53],
  ], 18, gap, Math.PI * 2 - gap * 2);
  out.push([L.hair, 'hair', put(fall, { p: [0, 0, -0.012], s: [1.02, 1, 0.98] })]);
  const inner = lathe([
    [0.132, 1.255], [0.121, 1.29], [0.108, 1.35], [0.104, 1.42], [0.104, 1.48], [0.097, 1.53],
  ], 18, gap, Math.PI * 2 - gap * 2);
  out.push([L.hairShade, 'hair', put(inner, { p: [0, 0, -0.012], s: [1.02, 1, 0.98] })]);
  // Curtain layers from the part down past the cheeks.
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', put(sphere(1, 10, 8), {
      p: [side * 0.07, 1.49, 0.05], r: [0.1, side * 0.75, side * 0.14], s: [0.028, 0.1, 0.036],
    })]);
  }
  return out;
}
