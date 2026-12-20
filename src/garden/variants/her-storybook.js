// Her in a storybook style: slightly big round head, soft rounded shapes,
// dot eyes with a tiny wing, rosy cheeks. Red satin dress with a rolled
// hem, copper shoulder-length bob with a middle part.
import { THREE, put, sphere, cyl, lathe, build } from '../kit.js';

const L = {
  skin: '#e0a585',
  hair: '#8a4528', // copper brown
  hairShade: '#63301c',
  eyes: '#22140f',
  blush: '#ef8783',
  lips: '#c02f40',
  dress: '#ac1c34', // red satin
  shoes: '#2a1418',
  gold: '#d9b25c',
};

export default {
  who: 'her',
  label: 'Storybook: red satin dress, copper shoulder-length bob',
  dims: {
    height: 1.35,
    shoulder: [0.125, 1.02],
    hip: [0.06, 0], // feet sit under the dress
    handDrop: 0.42,
    armRest: 0.2,
    legs: 'slide',
  },
  build: buildHer,
};

const arc = (r, tube, len, down = false) => {
  const g = new THREE.TorusGeometry(r, tube, 4, 12, len);
  g.rotateZ((down ? -Math.PI / 2 : Math.PI / 2) - len / 2);
  return g;
};

// A soft ring around y, open at the front by gap radians on each side.
const ring = (r, tube, gap = 0) => {
  const g = new THREE.TorusGeometry(r, tube, 6, 20, Math.PI * 2 - gap * 2);
  g.rotateZ(Math.PI / 2 + gap);
  return g;
};

function buildHer() {
  const head = { y: 1.205, s: [0.117, 0.12, 0.11] };

  const body = [
    // Soft bell of a satin dress with a rolled hem.
    [L.dress, 'dress', put(lathe([
      [0.232, 0.06], [0.23, 0.1], [0.214, 0.25], [0.19, 0.45], [0.16, 0.62],
      [0.128, 0.74], [0.112, 0.8], [0.112, 0.86], [0.122, 0.93], [0.118, 0.985],
    ], 18), { s: [1, 1, 0.82] })],
    [L.dress, 'dress', put(ring(0.226, 0.02), { p: [0, 0.062, 0], r: [Math.PI / 2, 0, 0], s: [1, 0.82, 1] })],
    [L.dress, 'dress', put(new THREE.CircleGeometry(0.23, 18), { p: [0, 0.05, 0], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.82] })],
    // Thin straps.
    [L.dress, 'dress', put(new THREE.BoxGeometry(0.014, 0.08, 0.011), { p: [0.068, 1.008, 0.07], r: [0.32, 0, -0.13] })],
    [L.dress, 'dress', put(new THREE.BoxGeometry(0.014, 0.08, 0.011), { p: [-0.068, 1.008, 0.07], r: [0.32, 0, 0.13] })],
    // Shoulders and neck.
    [L.skin, 'skin', put(lathe([[0.112, 0.96], [0.124, 1.0], [0.112, 1.035], [0.06, 1.062], [0.032, 1.072]], 14), { s: [1.05, 1, 0.74] })],
    [L.skin, 'skin', put(cyl(0.031, 0.034, 0.08), { p: [0, 1.095, 0] })],
    // Round head with a small soft chin.
    [L.skin, 'skin', put(lathe([
      [0.001, 1.085], [0.05, 1.089], [0.082, 1.105], [0.103, 1.13], [0.114, 1.165],
      [0.117, 1.205], [0.112, 1.25], [0.097, 1.29], [0.066, 1.316], [0.001, 1.326],
    ], 18), { s: [1, 1, 0.94] })],
    [L.skin, 'skin', put(sphere(0.01, 8, 6), { p: [0, 1.178, 0.106] })],
    ...face(),
    // Fine gold necklace.
    [L.gold, 'gold', put(new THREE.TorusGeometry(0.048, 0.0028, 3, 16), { p: [0, 1.055, 0.022], r: [Math.PI / 2 - 0.55, 0, 0] })],
    ...herHair(head),
  ];

  const arm = () => [
    [L.skin, 'skin', put(sphere(0.036, 10, 8))],
    [L.skin, 'skin', put(new THREE.CapsuleGeometry(0.03, 0.32, 3, 8), { p: [0, -0.2, 0] })],
    // Round mitten hand.
    [L.skin, 'skin', put(sphere(0.037, 10, 8), { p: [0, -0.42, 0.004], s: [0.9, 1.1, 0.95] })],
  ];

  const foot = () => [
    [L.shoes, 'dark', put(new THREE.CapsuleGeometry(0.036, 0.08, 3, 8), { p: [0, 0.034, 0.15], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.85] })],
  ];

  return {
    body: build(body),
    armL: build(arm()), armR: build(arm()),
    legL: build(foot()), legR: build(foot()),
  };
}

// Simple dot eyes with a tiny winged flick, soft brows, rosy cheeks and a
// small red smile.
function face() {
  const out = [];
  for (const side of [1, -1]) {
    const x = side * 0.042;
    const ry = side * 0.4;
    out.push([L.eyes, 'dark', put(sphere(1, 10, 8), { p: [x, 1.2, 0.101], r: [0, ry, 0], s: [0.0095, 0.0125, 0.006] })]);
    out.push([L.eyes, 'dark', put(new THREE.BoxGeometry(0.012, 0.0035, 0.004), { p: [x + side * 0.011, 1.208, 0.097], r: [0, ry + side * 0.2, side * 0.5] })]);
    out.push([L.hairShade, 'hair', put(arc(0.04, 0.0028, 0.7), { p: [x, 1.19, 0.098], r: [0, ry, side * -0.1], s: [1, 1, 0.6] })]);
    out.push([L.blush, { roughness: 0.8, glow: 0.3 }, put(sphere(0.02, 10, 6), { p: [side * 0.066, 1.168, 0.087], r: [0, side * 0.66, 0], s: [1, 0.7, 0.2] })]);
  }
  out.push([L.lips, 'skin', put(arc(0.012, 0.0038, 1.7, true), { p: [0, 1.152, 0.1], s: [1, 0.8, 0.6] })]);
  return out;
}

// Shoulder-length bob with a middle part, swoops to the temples, curtain
// locks, and a full rounded fall that rolls under at the ends.
function herHair(head) {
  const [sx, sy, sz] = head.s;
  const y = head.y;
  const out = [];
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', put(sphere(1, 12, 8, side > 0 ? Math.PI / 2 : Math.PI * 1.5, Math.PI, 0, Math.PI * 0.32), {
      p: [side * 0.0012, y + 0.004, -0.004], r: [0, 0, -side * 0.03], s: [sx * 1.1, sy * 1.1, sz * 1.13],
    })]);
  }
  out.push([L.hair, 'hair', put(sphere(1, 18, 8, Math.PI / 2 + 0.8, Math.PI * 2 - 1.6, Math.PI * 0.28, Math.PI * 0.36), {
    p: [0, y + 0.002, -0.006], s: [sx * 1.12, sy * 1.1, sz * 1.13],
  })]);
  const gap = 0.7;
  const fall = lathe([
    [0.14, 0.99], [0.133, 1.02], [0.126, 1.07], [0.127, 1.13], [0.129, 1.19], [0.126, 1.25],
  ], 20, gap, Math.PI * 2 - gap * 2);
  out.push([L.hair, 'hair', put(fall, { p: [0, 0, -0.01] })]);
  const inner = lathe([
    [0.128, 0.99], [0.121, 1.02], [0.114, 1.07], [0.115, 1.13], [0.117, 1.19], [0.114, 1.25],
  ], 20, gap, Math.PI * 2 - gap * 2);
  out.push([L.hairShade, 'hair', put(inner, { p: [0, 0, -0.01] })]);
  // Rolled ends.
  out.push([L.hair, 'hair', put(ring(0.132, 0.016, gap), { p: [0, 0.995, -0.01], r: [Math.PI / 2, 0, 0] })]);
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', put(sphere(1, 12, 8), {
      p: [side * 0.047, 1.284, 0.091], r: [-0.35, side * 0.36, side * 0.85], s: [0.02, 0.062, 0.021],
    })]);
    out.push([L.hair, 'hair', put(sphere(1, 12, 8), {
      p: [side * 0.092, 1.17, 0.05], r: [0.08, side * 0.6, side * 0.1], s: [0.028, 0.115, 0.04],
    })]);
  }
  return out;
}
