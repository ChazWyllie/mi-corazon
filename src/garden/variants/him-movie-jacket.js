// Him at the movies: charcoal work jacket worn open over a black crew tee,
// dark jeans, black sneakers with white soles, gold chain with a cross,
// stud earrings, curly mushroom top with a low taper fade.
import { THREE, put, sphere, cyl, lathe, build, makeRng } from '../kit.js';

const L = {
  skin: '#c08867',
  hair: '#141010', // black curls
  fade: '#45373a', // short faded sides
  stubble: '#7a5443',
  eyes: '#1a1210', // also the black sneakers
  lips: '#9c5d4a',
  tee: '#1c1b20', // black
  jacket: '#4c4a54', // charcoal
  jeans: '#3c4250', // dark wash
  white: '#efebe6', // soles, stud earrings
  gold: '#d9b25c',
};

const JACKET = { roughness: 0.85, glow: 0.18, side: 'double' };

export default {
  who: 'him',
  label: 'Movie night: charcoal work jacket, black tee, dark jeans',
  dims: {
    height: 1.83,
    shoulder: [0.218, 1.39],
    hip: [0.1, 0.93],
    handDrop: 0.67,
    armRest: 0.12, // a touch wider for the jacket
    legs: 'swing',
  },
  build: buildHim,
};

function buildHim() {
  const head = { y: 1.655, s: [0.105, 0.119, 0.116] };
  const gap = 0.42; // open front of the jacket

  const body = [
    // Hips and seat of the jeans.
    [L.jeans, 'denim', put(lathe([[0.15, 0.84], [0.162, 0.9], [0.158, 1.0]], 12), { s: [1, 1, 0.72] })],
    // Black crew tee: broad chest, narrower waist.
    [L.tee, 'cloth', put(lathe([
      [0.16, 0.9], [0.165, 0.95], [0.163, 1.04], [0.172, 1.14], [0.196, 1.26], [0.206, 1.35],
      [0.19, 1.41], [0.155, 1.45], [0.095, 1.485], [0.065, 1.5],
    ], 14), { s: [1.08, 1, 0.7] })],
    // Work jacket, open down the front, hanging straight to the hips.
    [L.jacket, JACKET, put(lathe([
      [0.19, 0.855], [0.188, 0.95], [0.186, 1.04], [0.192, 1.14], [0.212, 1.26], [0.22, 1.35],
      [0.207, 1.41], [0.172, 1.45], [0.114, 1.485], [0.088, 1.502],
    ], 16, gap, Math.PI * 2 - gap * 2), { s: [1.08, 1, 0.75] })],
    // Fold-down collar around the back of the neck.
    [L.jacket, JACKET, put(lathe([[0.125, 1.452], [0.128, 1.472], [0.104, 1.508], [0.086, 1.522]], 16, 0.62, Math.PI * 2 - 1.24), { s: [1.08, 1, 0.8] })],
    // Chest pockets with flaps.
    ...[1, -1].flatMap((side) => [
      [L.jacket, JACKET, put(new THREE.BoxGeometry(0.055, 0.068, 0.012), { p: [side * 0.132, 1.262, 0.13], r: [0, side * 0.62, 0] })],
      [L.jacket, JACKET, put(new THREE.BoxGeometry(0.06, 0.02, 0.018), { p: [side * 0.133, 1.297, 0.131], r: [0, side * 0.62, 0] })],
    ]),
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
    // Face: small eyes, brows, nose, lips.
    [L.eyes, 'dark', put(sphere(0.011, 8, 6), { p: [0.038, 1.668, 0.104], s: [1.2, 0.8, 0.5] })],
    [L.eyes, 'dark', put(sphere(0.011, 8, 6), { p: [-0.038, 1.668, 0.104], s: [1.2, 0.8, 0.5] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.038, 0.0075, 0.01), { p: [0.04, 1.693, 0.101], r: [0, 0.25, -0.06] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.038, 0.0075, 0.01), { p: [-0.04, 1.693, 0.101], r: [0, -0.25, 0.06] })],
    [L.skin, 'skin', put(sphere(0.014, 8, 6), { p: [0, 1.64, 0.113], s: [0.85, 1.3, 0.95] })],
    [L.lips, 'skin', put(sphere(0.02, 8, 6), { p: [0, 1.598, 0.103], s: [1.3, 0.38, 0.45] })],
    // Thin mustache and chin stubble.
    [L.stubble, 'skin', put(sphere(0.022, 8, 4), { p: [0, 1.613, 0.106], s: [1.35, 0.2, 0.35] })],
    [L.stubble, 'skin', put(sphere(0.03, 8, 6), { p: [0, 1.563, 0.093], s: [0.75, 0.3, 0.4] })],
    // Gold chain with a small cross over the tee.
    [L.gold, 'gold', put(new THREE.TorusGeometry(0.075, 0.0045, 3, 16), { p: [0, 1.47, 0.03], r: [Math.PI / 2 - 0.55, 0, 0] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.008, 0.032, 0.006), { p: [0, 1.405, 0.13] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.022, 0.007, 0.006), { p: [0, 1.412, 0.13] })],
    ...himHair(head),
  ];

  const arm = (side) => [
    // Long jacket sleeve with a cuff, then the wrist and hand.
    [L.jacket, JACKET, put(sphere(0.071, 10, 8), { p: [side * 0.004, -0.005, 0], s: [1, 0.95, 0.95] })],
    [L.jacket, JACKET, put(cyl(0.073, 0.066, 0.33, 10), { p: [side * 0.004, -0.15, 0] })],
    [L.jacket, JACKET, put(cyl(0.066, 0.058, 0.3, 10), { p: [side * 0.002, -0.45, 0] })],
    [L.jacket, JACKET, put(cyl(0.06, 0.06, 0.035, 10), { p: [0, -0.592, 0] })],
    [L.skin, 'skin', put(cyl(0.04, 0.043, 0.05, 8), { p: [0, -0.615, 0] })],
    [L.skin, 'skin', put(sphere(0.045, 8, 6), { p: [0, -0.67, 0.005], s: [0.75, 1.3, 1] })],
  ];

  const leg = () => [
    [L.jeans, 'denim', put(cyl(0.088, 0.068, 0.47, 9), { p: [0, -0.22, 0] })],
    [L.jeans, 'denim', put(cyl(0.068, 0.061, 0.42, 9), { p: [0, -0.66, 0] })],
    // Black sneaker on a white sole.
    [L.eyes, 'dark', put(new THREE.CapsuleGeometry(0.05, 0.17, 3, 8), { p: [0, -0.878, 0.045], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.75] })],
    [L.white, 'cloth', put(new THREE.CapsuleGeometry(0.053, 0.172, 3, 8), { p: [0, -0.914, 0.045], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.3] })],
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
    const front = Math.max(0, Math.cos(a));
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
