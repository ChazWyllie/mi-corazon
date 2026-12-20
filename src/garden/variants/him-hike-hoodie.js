// Him dressed for a cool hike: dark green zip hoodie, half unzipped over a
// charcoal tee, hood down, heather grey joggers, white sneakers, gold chain
// with a cross, stud earrings, curly mushroom top with a fade.
import { THREE, put, sphere, cyl, lathe, build, makeRng } from '../kit.js';

const L = {
  skin: '#c08867',
  hair: '#141010', // black curls, also brows and eyes
  fade: '#45373a',
  stubble: '#7a5443',
  lips: '#9c5d4a',
  hoodie: '#36573f', // forest green
  hoodieShade: '#223a2a',
  tee: '#41434b', // charcoal
  joggers: '#6e7078', // heather grey
  white: '#efebe6', // sneakers, drawstrings
  silver: '#dcdad6', // zipper, studs
  gold: '#d9b25c',
};

export default {
  who: 'him',
  label: 'Hike: green zip hoodie, grey joggers, white sneakers',
  dims: {
    height: 1.83,
    shoulder: [0.222, 1.39],
    hip: [0.1, 0.93],
    handDrop: 0.67,
    armRest: 0.1,
    legs: 'swing',
  },
  build: buildHim,
};

function buildHim() {
  const head = { y: 1.655, s: [0.105, 0.119, 0.116] };
  const hz = 0.72;

  const body = [
    // Waistband and seat of the joggers.
    [L.joggers, 'cloth', put(lathe([[0.148, 0.84], [0.155, 0.885], [0.148, 0.95]], 16), { s: [1.04, 1, 0.7] })],
    // Zip hoodie: ribbed hem band, roomy body, broad shoulders.
    [L.hoodie, 'cloth', put(lathe([
      [0.176, 0.875], [0.178, 0.915], [0.185, 0.93], [0.184, 1.04], [0.188, 1.14], [0.206, 1.26],
      [0.214, 1.35], [0.198, 1.41], [0.162, 1.45], [0.105, 1.484], [0.07, 1.5],
    ], 16), { s: [1.07, 1, hz] })],
    // Half unzipped: a V of the tee, the zipper below it.
    [L.tee, 'cloth', put(new THREE.ConeGeometry(0.06, 0.19, 3), { p: [0, 1.39, 0.136], r: [0.32, 0, Math.PI], s: [1, 1, 0.3] })],
    [L.silver, 'silver', put(new THREE.BoxGeometry(0.008, 0.42, 0.012), { p: [0, 1.085, 0.137], r: [0.065, 0, 0] })],
    [L.silver, 'silver', put(new THREE.BoxGeometry(0.014, 0.024, 0.006), { p: [0, 1.29, 0.153], r: [0.1, 0, 0] })],
    // Split front pockets.
    [L.hoodieShade, 'cloth', put(new THREE.BoxGeometry(0.008, 0.11, 0.012), { p: [0.098, 0.99, 0.122], r: [0, 0.6, -0.45] })],
    [L.hoodieShade, 'cloth', put(new THREE.BoxGeometry(0.008, 0.11, 0.012), { p: [-0.098, 0.99, 0.122], r: [0, -0.6, 0.45] })],
    // Hood collar round the neck and the hood lying on the back.
    [L.hoodie, 'cloth', put(new THREE.TorusGeometry(0.076, 0.016, 6, 16), { p: [0, 1.497, -0.008], r: [Math.PI / 2 - 0.3, 0, 0], s: [1.08, 1, 0.95] })],
    [L.hoodie, 'cloth', put(sphere(1, 14, 8), { p: [0, 1.37, -0.12], r: [-0.2, 0, 0], s: [0.165, 0.115, 0.055] })],
    [L.hoodieShade, 'cloth', put(sphere(1, 10, 6), { p: [0, 1.445, -0.135], r: [-0.2, 0, 0], s: [0.115, 0.022, 0.035] })],
    // Drawstrings.
    [L.white, 'cloth', put(cyl(0.004, 0.004, 0.17, 5), { p: [0.05, 1.37, 0.143], r: [-0.22, 0, 0] })],
    [L.white, 'cloth', put(cyl(0.004, 0.004, 0.15, 5), { p: [-0.05, 1.38, 0.141], r: [-0.22, 0, 0.03] })],
    // Neck.
    [L.skin, 'skin', put(cyl(0.058, 0.064, 0.15), { p: [0, 1.535, 0] })],
    // Head: cranium plus a firmer jaw.
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.085, 12, 8), { p: [0, 1.6, 0.02], s: [1, 0.95, 1.05] })],
    // Ears and stud earrings.
    [L.skin, 'skin', put(sphere(0.028, 8, 6), { p: [0.104, 1.652, 0], s: [0.45, 1, 0.8] })],
    [L.skin, 'skin', put(sphere(0.028, 8, 6), { p: [-0.104, 1.652, 0], s: [0.45, 1, 0.8] })],
    [L.silver, 'silver', put(sphere(0.008, 6, 4), { p: [0.112, 1.626, 0.006] })],
    [L.silver, 'silver', put(sphere(0.008, 6, 4), { p: [-0.112, 1.626, 0.006] })],
    // Face: small eyes, brows, nose, lips.
    [L.hair, 'hair', put(sphere(0.0095, 8, 6), { p: [0.038, 1.667, 0.105], s: [1.3, 0.85, 0.5] })],
    [L.hair, 'hair', put(sphere(0.0095, 8, 6), { p: [-0.038, 1.667, 0.105], s: [1.3, 0.85, 0.5] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.036, 0.007, 0.01), { p: [0.04, 1.692, 0.101], r: [0, 0.25, -0.06] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.036, 0.007, 0.01), { p: [-0.04, 1.692, 0.101], r: [0, -0.25, 0.06] })],
    [L.skin, 'skin', put(sphere(0.014, 8, 6), { p: [0, 1.64, 0.113], s: [0.85, 1.3, 0.95] })],
    [L.lips, 'skin', put(sphere(0.02, 8, 6), { p: [0, 1.598, 0.103], s: [1.3, 0.38, 0.45] })],
    // Thin mustache and chin stubble.
    [L.stubble, 'skin', put(sphere(0.022, 8, 4), { p: [0, 1.613, 0.106], s: [1.35, 0.2, 0.35] })],
    [L.stubble, 'skin', put(sphere(0.03, 8, 6), { p: [0, 1.563, 0.093], s: [0.75, 0.3, 0.4] })],
    // Gold chain with a small cross, resting on the tee in the open zip.
    [L.gold, 'gold', put(new THREE.TorusGeometry(0.072, 0.0045, 3, 16), { p: [0, 1.48, 0.03], r: [Math.PI / 2 - 0.6, 0, 0] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.008, 0.03, 0.006), { p: [0, 1.405, 0.148], r: [-0.3, 0, 0] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.02, 0.007, 0.006), { p: [0, 1.412, 0.146], r: [-0.3, 0, 0] })],
    ...himHair(head),
  ];

  // Long sleeve with a ribbed cuff at the wrist.
  const arm = (side) => [
    [L.hoodie, 'cloth', put(sphere(0.074, 10, 8), { p: [side * 0.004, -0.005, 0], s: [1, 0.95, 0.95] })],
    [L.hoodie, 'cloth', put(lathe([
      [0.046, -0.625], [0.048, -0.595], [0.056, -0.585], [0.06, -0.45], [0.066, -0.25], [0.072, -0.08], [0.074, 0],
    ], 10), { p: [side * 0.004, 0, 0] })],
    [L.skin, 'skin', put(sphere(0.045, 8, 6), { p: [0, -0.67, 0.005], s: [0.75, 1.3, 1] })],
  ];

  // Tapered joggers with cuffed ankles, white sneakers.
  const leg = () => [
    [L.joggers, 'cloth', put(cyl(0.08, 0.074, 0.47, 10), { p: [0, -0.215, 0] })],
    [L.joggers, 'cloth', put(sphere(0.074, 10, 6), { p: [0, -0.45, 0] })],
    [L.joggers, 'cloth', put(cyl(0.074, 0.052, 0.36, 10), { p: [0, -0.63, 0] })],
    [L.joggers, 'cloth', put(cyl(0.05, 0.05, 0.05, 10), { p: [0, -0.83, 0] })],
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
