// Her on New Year's Eve 2026: red satin maxi dress with thin straps,
// copper brown shoulder-length hair with a middle part and face-framing
// layers, winged liner, red lips, fine gold necklace.
import { THREE, put, sphere, cyl, lathe, build } from '../kit.js';

const L = {
  skin: '#dca184',
  hair: '#7a3f26', // copper brown
  hairShade: '#5a2c1a',
  brows: '#4a2a1e',
  eyes: '#1b1210',
  lips: '#b52c3d',
  dress: '#a81c33', // red satin
  shoes: '#1c1214',
  gold: '#d9b25c',
};

export default {
  who: 'her',
  label: "New Year's Eve: red satin dress, copper shoulder-length hair",
  dims: {
    height: 1.61,
    shoulder: [0.148, 1.27],
    hip: [0.07, 0], // feet sit under the dress
    handDrop: 0.585,
    armRest: 0.05,
    legs: 'slide', // feet slide forward and back under a long skirt
  },
  build: buildHer,
};

function buildHer() {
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
