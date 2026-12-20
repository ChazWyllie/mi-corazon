// Him on a mountain hike: charcoal crew-neck tee, black athletic shorts,
// a black knee sleeve on his right knee, white crew socks, running shoes,
// gold chain with a cross, stud earrings, curly mushroom top with a fade.
import { THREE, put, sphere, cyl, lathe, build, makeRng } from '../kit.js';

const L = {
  skin: '#c08867',
  hair: '#141010', // black curls, also brows and eyes
  fade: '#45373a',
  stubble: '#7a5443',
  lips: '#9c5d4a',
  tee: '#41434b', // charcoal
  shorts: '#1f2026',
  sleeve: '#121214', // knee sleeve
  white: '#efebe6', // socks, soles, studs
  shoe: '#4a4d57',
  gold: '#d9b25c',
};

export default {
  who: 'him',
  label: 'Hike: charcoal tee, black shorts, knee sleeve',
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

function buildHim() {
  const head = { y: 1.655, s: [0.105, 0.119, 0.116] };

  const body = [
    // Waistband and seat of the shorts.
    [L.shorts, 'cloth', put(lathe([[0.152, 0.84], [0.164, 0.9], [0.16, 1.0]], 12), { s: [1, 1, 0.72] })],
    // Tee: broad chest, narrower waist, untucked.
    [L.tee, 'cloth', put(lathe([
      [0.166, 0.95], [0.164, 1.04], [0.172, 1.14], [0.196, 1.26], [0.206, 1.35],
      [0.19, 1.41], [0.155, 1.45], [0.1, 1.48], [0.066, 1.495],
    ], 14), { s: [1.08, 1, 0.7] })],
    // Crew neck rib.
    [L.tee, 'cloth', put(new THREE.TorusGeometry(0.066, 0.01, 5, 16), { p: [0, 1.488, 0.004], r: [Math.PI / 2 - 0.18, 0, 0], s: [1, 1, 0.92] })],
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
    [L.hair, 'hair', put(sphere(0.0095, 8, 6), { p: [0.038, 1.667, 0.105], s: [1.3, 0.85, 0.5] })],
    [L.hair, 'hair', put(sphere(0.0095, 8, 6), { p: [-0.038, 1.667, 0.105], s: [1.3, 0.85, 0.5] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.036, 0.007, 0.01), { p: [0.04, 1.692, 0.101], r: [0, 0.25, -0.06] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.036, 0.007, 0.01), { p: [-0.04, 1.692, 0.101], r: [0, -0.25, 0.06] })],
    [L.skin, 'skin', put(sphere(0.014, 8, 6), { p: [0, 1.64, 0.113], s: [0.85, 1.3, 0.95] })],
    [L.lips, 'skin', put(sphere(0.02, 8, 6), { p: [0, 1.598, 0.103], s: [1.3, 0.38, 0.45] })],
    // Thin mustache and chin stubble.
    [L.stubble, 'skin', put(sphere(0.022, 8, 4), { p: [0, 1.613, 0.106], s: [1.35, 0.2, 0.35] })],
    [L.stubble, 'skin', put(sphere(0.03, 8, 6), { p: [0, 1.563, 0.093], s: [0.75, 0.3, 0.4] })],
    // Gold chain with a small cross, worn over the tee.
    [L.gold, 'gold', put(new THREE.TorusGeometry(0.078, 0.0045, 3, 16), { p: [0, 1.47, 0.035], r: [Math.PI / 2 - 0.6, 0, 0] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.008, 0.032, 0.006), { p: [0, 1.405, 0.138], r: [-0.3, 0, 0] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.022, 0.007, 0.006), { p: [0, 1.412, 0.136], r: [-0.3, 0, 0] })],
    ...himHair(head),
  ];

  const arm = (side) => [
    // Short sleeve over the shoulder, then the arm and a hand.
    [L.tee, 'cloth', put(sphere(0.066, 10, 8), { p: [side * 0.004, -0.005, 0], s: [1, 0.95, 0.95] })],
    [L.tee, 'cloth', put(cyl(0.07, 0.066, 0.2), { p: [side * 0.004, -0.09, 0] })],
    [L.skin, 'skin', put(cyl(0.058, 0.042, 0.5, 8), { p: [0, -0.4, 0] })],
    [L.skin, 'skin', put(sphere(0.045, 8, 6), { p: [0, -0.67, 0.005], s: [0.75, 1.3, 1] })],
  ];

  const leg = (kneeSleeve) => [
    // Loose athletic shorts to mid thigh.
    [L.shorts, 'cloth', put(cyl(0.1, 0.095, 0.37, 10), { p: [0, -0.16, 0] })],
    // Muscular thigh, knee and calf.
    [L.skin, 'skin', put(lathe([
      [0.044, -0.87], [0.047, -0.8], [0.058, -0.68], [0.065, -0.6], [0.059, -0.52],
      [0.054, -0.46], [0.06, -0.4], [0.073, -0.3], [0.082, -0.18],
    ], 10))],
    // White crew socks.
    [L.white, 'cloth', put(cyl(0.057, 0.049, 0.15, 10), { p: [0, -0.805, 0] })],
    // Running shoe on a white sole.
    [L.shoe, 'cloth', put(new THREE.CapsuleGeometry(0.047, 0.17, 3, 8), { p: [0, -0.875, 0.045], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.82] })],
    [L.white, 'cloth', put(new THREE.CapsuleGeometry(0.051, 0.18, 3, 8), { p: [0, -0.91, 0.045], r: [Math.PI / 2, 0, 0], s: [1.03, 1, 0.42] })],
    ...(kneeSleeve ? [
      [L.sleeve, 'leather', put(lathe([[0.064, -0.54], [0.061, -0.47], [0.067, -0.4]], 10))],
    ] : []),
  ];

  return {
    body: build(body),
    armL: build(arm(-1)), armR: build(arm(1)),
    // legL sits at -x, his own right side, which wears the knee sleeve.
    legL: build(leg(true)), legR: build(leg(false)),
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
