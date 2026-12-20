// Him on New Year's Eve 2026 in a black short-sleeve polo: real fold-down
// collar, short button placket, ribbed sleeve bands. Light-wash straight
// jeans, white sneakers, stud earrings, curly mushroom top, low taper fade.
import { THREE, put, sphere, cyl, lathe, build, makeRng } from '../kit.js';

const L = {
  skin: '#c08867',
  hair: '#141010', // black curls
  fade: '#45373a', // short faded sides
  stubble: '#7a5443',
  eyes: '#1e1512',
  lips: '#9c5d4a',
  polo: '#1d1c22', // black
  trim: '#2c2b33', // collar, placket and rib bands catch a little more light
  button: '#8d8a94',
  jeans: '#8eaacd', // light wash
  white: '#efebe6', // sneakers
  stud: '#eef0f6',
};

export default {
  who: 'him',
  label: "New Year's Eve: black polo, light straight jeans",
  dims: {
    height: 1.83,
    shoulder: [0.218, 1.39],
    hip: [0.1, 0.93],
    handDrop: 0.67,
    armRest: 0.1,
    legs: 'swing',
  },
  build: buildHim,
};

// A thin bar from a to b.
function bar(a, b, w, t) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const dir = B.clone().sub(A);
  const g = new THREE.BoxGeometry(w, dir.length(), t);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()));
  g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
  return put(g);
}

function buildHim() {
  const head = { y: 1.655, s: [0.105, 0.119, 0.116] };

  const body = [
    // Hips and seat of the jeans.
    [L.jeans, 'denim', put(lathe([[0.152, 0.84], [0.163, 0.9], [0.158, 1.0]], 12), { s: [1, 1, 0.72] })],
    // Polo: broad chest, narrower waist, worn untucked.
    [L.polo, 'cloth', put(lathe([
      [0.168, 0.94], [0.164, 1.04], [0.172, 1.14], [0.196, 1.26], [0.206, 1.35],
      [0.19, 1.41], [0.155, 1.45], [0.11, 1.475], [0.072, 1.49],
    ], 14), { s: [1.08, 1, 0.7] })],
    // Fold-down collar all round the neck, meeting at the front.
    [L.trim, 'cloth', put(lathe([[0.122, 1.462], [0.1, 1.488], [0.072, 1.522], [0.068, 1.528]], 16, 0.32, Math.PI * 2 - 0.64), { s: [1.05, 1, 0.86] })],
    // Collar points lying on the chest.
    [L.trim, 'cloth', bar([0.04, 1.486, 0.083], [0.036, 1.442, 0.112], 0.034, 0.006)],
    [L.trim, 'cloth', bar([-0.04, 1.486, 0.083], [-0.036, 1.442, 0.112], 0.034, 0.006)],
    // Short placket with two buttons; the top one is open.
    [L.skin, 'skin', put(new THREE.ConeGeometry(0.02, 0.05, 3), { p: [0, 1.468, 0.1], r: [-0.55, 0, Math.PI], s: [1, 1, 0.4] })],
    [L.trim, 'cloth', bar([0, 1.36, 0.141], [0, 1.448, 0.112], 0.03, 0.007)],
    [L.button, 'cloth', put(sphere(0.0055, 6, 4), { p: [0, 1.425, 0.124], s: [1, 1, 0.5] })],
    [L.button, 'cloth', put(sphere(0.0055, 6, 4), { p: [0, 1.385, 0.138], s: [1, 1, 0.5] })],
    // Neck.
    [L.skin, 'skin', put(cyl(0.058, 0.064, 0.15), { p: [0, 1.535, 0] })],
    // Head: cranium plus a firmer jaw.
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.085, 12, 8), { p: [0, 1.6, 0.02], s: [1, 0.95, 1.05] })],
    // Ears and stud earrings.
    [L.skin, 'skin', put(sphere(0.028, 8, 6), { p: [0.104, 1.652, 0], s: [0.45, 1, 0.8] })],
    [L.skin, 'skin', put(sphere(0.028, 8, 6), { p: [-0.104, 1.652, 0], s: [0.45, 1, 0.8] })],
    [L.stud, 'silver', put(sphere(0.0075, 6, 4), { p: [0.112, 1.627, 0.006] })],
    [L.stud, 'silver', put(sphere(0.0075, 6, 4), { p: [-0.112, 1.627, 0.006] })],
    // Face: small eyes, straight brows, nose, lips.
    [L.eyes, 'dark', put(sphere(0.0095, 8, 6), { p: [0.038, 1.668, 0.105], s: [1.25, 0.75, 0.45] })],
    [L.eyes, 'dark', put(sphere(0.0095, 8, 6), { p: [-0.038, 1.668, 0.105], s: [1.25, 0.75, 0.45] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.036, 0.007, 0.01), { p: [0.04, 1.692, 0.101], r: [0, 0.25, -0.04] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.036, 0.007, 0.01), { p: [-0.04, 1.692, 0.101], r: [0, -0.25, 0.04] })],
    [L.skin, 'skin', put(sphere(0.014, 8, 6), { p: [0, 1.64, 0.113], s: [0.85, 1.3, 0.95] })],
    [L.lips, 'skin', put(sphere(0.019, 8, 6), { p: [0, 1.599, 0.103], s: [1.3, 0.36, 0.45] })],
    // Light mustache and chin stubble.
    [L.stubble, 'skin', put(sphere(0.022, 8, 4), { p: [0, 1.613, 0.106], s: [1.35, 0.2, 0.35] })],
    [L.stubble, 'skin', put(sphere(0.03, 8, 6), { p: [0, 1.563, 0.093], s: [0.75, 0.3, 0.4] })],
    ...himHair(head),
  ];

  const arm = (side) => [
    // Short polo sleeve over the shoulder with a ribbed band, then the arm.
    [L.polo, 'cloth', put(sphere(0.067, 10, 8), { p: [side * 0.004, -0.005, 0], s: [1, 0.95, 0.95] })],
    [L.polo, 'cloth', put(cyl(0.071, 0.066, 0.17), { p: [side * 0.004, -0.08, 0] })],
    [L.trim, 'cloth', put(cyl(0.066, 0.064, 0.03), { p: [side * 0.004, -0.178, 0] })],
    [L.skin, 'skin', put(cyl(0.059, 0.042, 0.5, 8), { p: [0, -0.4, 0] })],
    [L.skin, 'skin', put(sphere(0.045, 8, 6), { p: [0, -0.67, 0.005], s: [0.75, 1.3, 1] })],
  ];

  const leg = () => [
    // Straight leg: little taper, a soft break over the sneaker.
    [L.jeans, 'denim', put(cyl(0.09, 0.076, 0.47, 9), { p: [0, -0.22, 0] })],
    [L.jeans, 'denim', put(cyl(0.076, 0.074, 0.4, 9), { p: [0, -0.65, 0] })],
    [L.jeans, 'denim', put(cyl(0.074, 0.08, 0.05, 9), { p: [0, -0.86, 0.004] })],
    // White sneaker with a thicker sole.
    [L.white, 'cloth', put(new THREE.CapsuleGeometry(0.05, 0.17, 3, 8), { p: [0, -0.885, 0.045], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.82] })],
    [L.white, 'cloth', put(new THREE.CapsuleGeometry(0.053, 0.17, 3, 8), { p: [0, -0.914, 0.045], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.3] })],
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
  out.push([L.fade, 'hair', put(sphere(1, 16, 10, Math.PI / 2 + 0.85, Math.PI * 2 - 1.7, Math.PI * 0.22, Math.PI * 0.4), {
    p: [0, head.y - 0.004, -0.004], s: [sx * 1.04, sy * 1.03, sz * 1.04],
  })]);
  out.push([L.hair, 'hair', put(sphere(1, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.4), {
    p: [0, head.y + 0.01, -0.004], s: [sx * 1.1, sy * 1.06, sz * 1.1],
  })]);
  const rng = makeRng(7);
  const n = 150;
  for (let i = 0; i < n; i++) {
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
