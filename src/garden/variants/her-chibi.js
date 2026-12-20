// Her as a chibi: big round head (a third of her height), small body,
// big shiny eyes with winged liner, rosy blush. Red satin dress with thin
// straps, copper shoulder-length hair with a middle part.
import { THREE, put, sphere, cyl, lathe, build } from '../kit.js';

const L = {
  skin: '#e2a88a',
  hair: '#8a4528', // copper brown
  hairShade: '#63301c',
  iris: '#6a3a22',
  pupil: '#1e120e',
  shine: '#ffffff',
  blush: '#f0857f',
  lips: '#c22f42',
  dress: '#ae1d35', // red satin
  shoes: '#2a1418',
  gold: '#d9b25c',
};

export default {
  who: 'her',
  label: 'Chibi: red satin dress, copper shoulder-length hair',
  dims: {
    height: 0.98,
    shoulder: [0.11, 0.6],
    hip: [0.055, 0], // feet sit under the dress
    handDrop: 0.29,
    armRest: 0.22,
    legs: 'slide',
  },
  build: buildHer,
};

function buildHer() {
  const head = { y: 0.8, s: [0.15, 0.15, 0.14] };

  const body = [
    // Little bell of a satin dress.
    [L.dress, 'dress', put(lathe([
      [0.19, 0.035], [0.188, 0.07], [0.172, 0.16], [0.15, 0.26], [0.126, 0.35],
      [0.104, 0.42], [0.1, 0.46], [0.106, 0.51], [0.102, 0.555],
    ], 16), { s: [1, 1, 0.88] })],
    [L.dress, 'dress', put(new THREE.CircleGeometry(0.19, 16), { p: [0, 0.035, 0], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.88] })],
    // Thin straps.
    [L.dress, 'dress', put(new THREE.BoxGeometry(0.012, 0.06, 0.01), { p: [0.058, 0.578, 0.062], r: [0.3, 0, -0.15] })],
    [L.dress, 'dress', put(new THREE.BoxGeometry(0.012, 0.06, 0.01), { p: [-0.058, 0.578, 0.062], r: [0.3, 0, 0.15] })],
    // Shoulders and a short neck.
    [L.skin, 'skin', put(lathe([[0.1, 0.54], [0.108, 0.575], [0.092, 0.608], [0.05, 0.632], [0.034, 0.64]], 14), { s: [1.05, 1, 0.78] })],
    [L.skin, 'skin', put(cyl(0.032, 0.035, 0.07), { p: [0, 0.655, 0] })],
    // Big round head: widest at the cheeks, a small soft chin.
    [L.skin, 'skin', put(lathe([
      [0.001, 0.648], [0.06, 0.653], [0.104, 0.672], [0.134, 0.705], [0.15, 0.75],
      [0.153, 0.8], [0.146, 0.86], [0.124, 0.905], [0.082, 0.938], [0.001, 0.952],
    ], 18), { s: [1, 1, 0.93] })],
    // Tiny nose.
    [L.skin, 'skin', put(sphere(0.009, 8, 6), { p: [0, 0.762, 0.136] })],
    ...eyes(),
    // Rosy cheeks.
    [L.blush, { roughness: 0.8, glow: 0.3 }, put(sphere(0.026, 10, 6), { p: [0.084, 0.752, 0.108], r: [0, 0.68, 0], s: [1, 0.62, 0.2] })],
    [L.blush, { roughness: 0.8, glow: 0.3 }, put(sphere(0.026, 10, 6), { p: [-0.084, 0.752, 0.108], r: [0, -0.68, 0], s: [1, 0.62, 0.2] })],
    // Fine gold necklace.
    [L.gold, 'gold', put(new THREE.TorusGeometry(0.045, 0.0028, 3, 16), { p: [0, 0.625, 0.02], r: [Math.PI / 2 - 0.55, 0, 0] })],
    ...herHair(head),
  ];

  const arm = () => [
    [L.skin, 'skin', put(sphere(0.034, 10, 8))],
    [L.skin, 'skin', put(cyl(0.031, 0.026, 0.25, 8), { p: [0, -0.135, 0] })],
    [L.skin, 'skin', put(sphere(0.034, 10, 8), { p: [0, -0.29, 0.004], s: [0.9, 1.05, 0.95] })],
  ];

  const foot = () => [
    [L.shoes, 'dark', put(new THREE.CapsuleGeometry(0.033, 0.07, 3, 8), { p: [0, 0.033, 0.12], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.85] })],
  ];

  return {
    body: build(body),
    armL: build(arm()), armR: build(arm()),
    legL: build(foot()), legR: build(foot()),
  };
}

// Big oval eyes: warm brown iris, dark pupil, two white shines, a lash
// line with a little wing, and a soft arched brow.
const arc = (r, tube, len, down = false) => {
  const g = new THREE.TorusGeometry(r, tube, 4, 12, len);
  g.rotateZ((down ? -Math.PI / 2 : Math.PI / 2) - len / 2);
  return g;
};

function eyes() {
  const out = [];
  for (const side of [1, -1]) {
    const x = side * 0.056;
    const ry = side * 0.42;
    out.push([L.iris, { roughness: 0.35, glow: 0.3 }, put(sphere(1, 12, 10), { p: [x, 0.786, 0.125], r: [0, ry, 0], s: [0.021, 0.027, 0.01] })]);
    out.push([L.pupil, 'dark', put(sphere(1, 10, 8), { p: [x, 0.79, 0.129], r: [0, ry, 0], s: [0.012, 0.017, 0.007] })]);
    out.push([L.shine, { roughness: 0.3, glow: 0.9 }, put(sphere(0.0072, 8, 6), { p: [x + side * 0.007, 0.797, 0.134], r: [0, ry, 0], s: [1, 1, 0.5] })]);
    out.push([L.shine, { roughness: 0.3, glow: 0.9 }, put(sphere(0.0034, 6, 4), { p: [x - side * 0.008, 0.775, 0.134] })]);
    // Lash line over the top of the eye, flicking out into a wing.
    out.push([L.pupil, 'dark', put(arc(0.023, 0.0032, 2.3), { p: [x, 0.787, 0.128], r: [0, ry, 0], s: [1, 1.2, 0.6] })]);
    out.push([L.pupil, 'dark', put(new THREE.BoxGeometry(0.014, 0.0045, 0.005), { p: [x + side * 0.026, 0.806, 0.118], r: [0, ry + side * 0.25, side * 0.55] })]);
    out.push([L.hairShade, 'hair', put(arc(0.05, 0.0033, 0.75), { p: [x, 0.795, 0.124], r: [0, ry, side * -0.12], s: [1, 1, 0.6] })]);
  }
  // Small red smile.
  out.push([L.lips, 'skin', put(arc(0.014, 0.0042, 1.7, true), { p: [0, 0.738, 0.131], s: [1, 0.85, 0.6] })]);
  return out;
}

// Chibi bob to the shoulders: middle part, rounded crown, curtain locks
// framing the face, and a full fall at the back with a soft flip.
function herHair(head) {
  const [sx, sy, sz] = head.s;
  const y = head.y;
  const out = [];
  // Crown halves tipped apart a little, which draws the part.
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', put(sphere(1, 12, 8, side > 0 ? Math.PI / 2 : Math.PI * 1.5, Math.PI, 0, Math.PI * 0.32), {
      p: [side * 0.0015, y + 0.004, -0.004], r: [0, 0, -side * 0.03], s: [sx * 1.1, sy * 1.12, sz * 1.13],
    })]);
  }
  // Sides and back, open at the face.
  out.push([L.hair, 'hair', put(sphere(1, 18, 8, Math.PI / 2 + 0.8, Math.PI * 2 - 1.6, Math.PI * 0.28, Math.PI * 0.36), {
    p: [0, y + 0.002, -0.006], s: [sx * 1.12, sy * 1.1, sz * 1.13],
  })]);
  // The fall to the shoulders, flipping out at the ends.
  const gap = 0.72;
  const fall = lathe([
    [0.182, 0.565], [0.17, 0.59], [0.16, 0.64], [0.162, 0.7], [0.166, 0.76], [0.162, 0.82],
  ], 20, gap, Math.PI * 2 - gap * 2);
  out.push([L.hair, 'hair', put(fall, { p: [0, 0, -0.012], s: [1, 1, 0.98] })]);
  const inner = lathe([
    [0.17, 0.565], [0.158, 0.59], [0.148, 0.64], [0.15, 0.7], [0.154, 0.76], [0.15, 0.82],
  ], 20, gap, Math.PI * 2 - gap * 2);
  out.push([L.hairShade, 'hair', put(inner, { p: [0, 0, -0.012], s: [1, 1, 0.98] })]);
  // Two swoops from the part out to the temples.
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', put(sphere(1, 12, 8), {
      p: [side * 0.066, 0.876, 0.114], r: [-0.35, side * 0.45, side * 0.85], s: [0.028, 0.088, 0.03],
    })]);
  }
  // Curtain locks from the part down past the cheeks.
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', put(sphere(1, 12, 8), {
      p: [side * 0.118, 0.76, 0.06], r: [0.08, side * 0.6, side * 0.1], s: [0.035, 0.15, 0.05],
    })]);
  }
  return out;
}
