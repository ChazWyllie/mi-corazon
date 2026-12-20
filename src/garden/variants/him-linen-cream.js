// Him for a summer garden date, matching her cream sundress: cream linen
// button shirt with long sleeves rolled to the forearm, open collar, gold
// chain with a cross, tan chinos with rolled hems, brown loafers, curly
// mushroom top with a low taper fade.
import { THREE, put, sphere, cyl, lathe, build, makeRng } from '../kit.js';

const L = {
  skin: '#c08867',
  hair: '#141010', // black curls
  fade: '#45373a', // short faded sides
  stubble: '#7a5443',
  eyes: '#1d1410',
  lips: '#9c5d4a',
  linen: '#f5d9a8', // cream, warm so it does not turn lavender at night
  linenShade: '#d9bd8c', // placket, buttons, rolled cuffs
  chinos: '#b98d5c', // tan
  loafers: '#5c3b26', // brown leather
  gold: '#d9b25c',
};

const LINEN = { roughness: 0.92, glow: 0.3 };
const CHINO = { roughness: 0.88, glow: 0.2 };

export default {
  who: 'him',
  label: 'Cream linen shirt, rolled sleeves, tan chinos, loafers',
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

// A lathe whose phi range changes with height. Rows are
// [radius, y, phiFrom, phiTo] from bottom to top; phi 0 is the front.
function band(rows, seg) {
  const pos = [];
  const idx = [];
  for (const [r, y, a, b] of rows) {
    for (let j = 0; j <= seg; j++) {
      const phi = a + (b - a) * (j / seg);
      pos.push(r * Math.sin(phi), y, r * Math.cos(phi));
    }
  }
  for (let i = 0; i < rows.length - 1; i++) {
    for (let j = 0; j < seg; j++) {
      const a = i * (seg + 1) + j, b = a + 1, d = a + seg + 1, c = d + 1;
      idx.push(a, b, d, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

function buildHim() {
  const head = { y: 1.655, s: [0.105, 0.119, 0.116] };
  const T = { s: [1.08, 1, 0.7] };
  const shirt = [
    [0.168, 0.94], [0.164, 1.04], [0.172, 1.14], [0.196, 1.26], [0.206, 1.35],
    [0.19, 1.41], [0.155, 1.45], [0.095, 1.485], [0.065, 1.5],
  ];
  // Placket down the front, below the open collar.
  const placket = shirt.filter(([, y]) => y <= 1.35).map(([r, y]) => [r + 0.003, y, -0.05, 0.05]);
  const zAt = (y) => {
    for (let i = 0; i < shirt.length - 1; i++) {
      const [r0, y0] = shirt[i], [r1, y1] = shirt[i + 1];
      if (y >= y0 && y <= y1) return (r0 + (r1 - r0) * ((y - y0) / (y1 - y0))) * 0.7;
    }
    return 0;
  };

  const body = [
    // Chinos at the hips.
    [L.chinos, CHINO, put(lathe([[0.15, 0.84], [0.162, 0.9], [0.158, 1.0]], 12), { s: [1, 1, 0.72] })],
    // Linen shirt, worn untucked.
    [L.linen, LINEN, put(lathe(shirt, 14), T)],
    [L.linenShade, LINEN, put(band(placket, 2), T)],
    ...[1.0, 1.1, 1.2, 1.3].map((y) => [L.linenShade, LINEN, put(sphere(0.0065, 6, 4), { p: [0, y, zAt(y) + 0.004], s: [1, 1, 0.5] })]),
    // Open collar: a V of skin, a soft collar and its points.
    [L.skin, 'skin', put(new THREE.ConeGeometry(0.05, 0.14, 3), { p: [0, 1.432, 0.121], r: [0, 0, Math.PI], s: [1, 1, 0.35] })],
    [L.linen, LINEN, put(lathe([[0.084, 1.47], [0.073, 1.517]], 12, 0.55, Math.PI * 2 - 1.1))],
    [L.linen, LINEN, put(new THREE.ConeGeometry(0.024, 0.065, 3), { p: [0.05, 1.462, 0.104], r: [0.3, 0.45, 2.6], s: [1, 1, 0.3] })],
    [L.linen, LINEN, put(new THREE.ConeGeometry(0.024, 0.065, 3), { p: [-0.05, 1.462, 0.104], r: [0.3, -0.45, -2.6], s: [1, 1, 0.3] })],
    // Neck.
    [L.skin, 'skin', put(cyl(0.058, 0.064, 0.15), { p: [0, 1.535, 0] })],
    // Head: cranium plus a firmer jaw.
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.085, 12, 8), { p: [0, 1.6, 0.02], s: [1, 0.95, 1.05] })],
    // Ears and stud earrings.
    [L.skin, 'skin', put(sphere(0.028, 8, 6), { p: [0.104, 1.652, 0], s: [0.45, 1, 0.8] })],
    [L.skin, 'skin', put(sphere(0.028, 8, 6), { p: [-0.104, 1.652, 0], s: [0.45, 1, 0.8] })],
    [L.linen, LINEN, put(sphere(0.007, 6, 4), { p: [0.112, 1.627, 0.006] })],
    [L.linen, LINEN, put(sphere(0.007, 6, 4), { p: [-0.112, 1.627, 0.006] })],
    // Face.
    [L.eyes, 'dark', put(sphere(0.0092, 8, 6), { p: [0.038, 1.668, 0.106], s: [1.2, 0.72, 0.5] })],
    [L.eyes, 'dark', put(sphere(0.0092, 8, 6), { p: [-0.038, 1.668, 0.106], s: [1.2, 0.72, 0.5] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.036, 0.0075, 0.01), { p: [0.04, 1.692, 0.101], r: [0, 0.25, -0.06] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.036, 0.0075, 0.01), { p: [-0.04, 1.692, 0.101], r: [0, -0.25, 0.06] })],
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
    // Linen sleeve rolled just below the elbow, then the forearm and hand.
    [L.linen, LINEN, put(sphere(0.066, 10, 8), { p: [side * 0.004, -0.005, 0], s: [1, 0.95, 0.95] })],
    [L.linen, LINEN, put(cyl(0.068, 0.06, 0.33, 10), { p: [side * 0.003, -0.17, 0] })],
    [L.linenShade, LINEN, put(cyl(0.066, 0.066, 0.055, 10), { p: [0, -0.355, 0] })],
    [L.linenShade, LINEN, put(new THREE.RingGeometry(0.048, 0.066, 10), { p: [0, -0.382, 0], r: [Math.PI / 2, 0, 0] })],
    [L.skin, 'skin', put(cyl(0.05, 0.042, 0.3, 8), { p: [0, -0.5, 0] })],
    [L.skin, 'skin', put(sphere(0.045, 8, 6), { p: [0, -0.67, 0.005], s: [0.75, 1.3, 1] })],
  ];

  const leg = () => [
    [L.chinos, CHINO, put(cyl(0.088, 0.066, 0.47, 9), { p: [0, -0.22, 0] })],
    [L.chinos, CHINO, put(cyl(0.066, 0.055, 0.37, 9), { p: [0, -0.635, 0] })],
    // Rolled hem, a bit of ankle, brown loafer.
    [L.chinos, CHINO, put(cyl(0.06, 0.06, 0.035, 9), { p: [0, -0.82, 0] })],
    [L.skin, 'skin', put(cyl(0.036, 0.038, 0.05, 8), { p: [0, -0.86, 0] })],
    [L.loafers, 'leather', put(new THREE.CapsuleGeometry(0.046, 0.17, 3, 8), { p: [0, -0.895, 0.045], r: [Math.PI / 2, 0, 0], s: [0.95, 1, 0.78] })],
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
