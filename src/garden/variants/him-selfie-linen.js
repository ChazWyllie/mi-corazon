// Him in the night selfie: cream textured linen shirt with a camp collar,
// worn open at the chest, rolled short sleeves, thin gold chain with a
// small cross, stud earrings, dark trousers, dark leather shoes, curly
// mushroom top with a low taper fade.
import { THREE, put, sphere, cyl, lathe, build, makeRng } from '../kit.js';

const L = {
  skin: '#c08867',
  hair: '#141010', // black curls
  fade: '#45373a', // short faded sides
  stubble: '#8a5d48',
  eyes: '#22150f',
  lips: '#9c5d4a',
  shirt: '#f2d6a2', // cream linen, warm so it stays cream under the purple light
  trousers: '#3a3439', // dark charcoal
  shoes: '#3b2419', // dark brown leather
  white: '#efebe6', // stud earrings
  gold: '#d9b25c',
};

// Cream linen: matte, with a stronger warm glow against the lavender sky.
const LINEN = { roughness: 0.92, glow: 0.3 };
// Slightly faceted for the textured weave on the sleeves and hem.
const LINEN_WEAVE = { roughness: 0.95, glow: 0.3, flatShading: true };

export default {
  who: 'him',
  label: 'Cream linen shirt open at the chest, dark trousers',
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

// Shirt profile: [radius, y, half-angle of the front opening].
const SHIRT = [
  [0.18, 0.93, 0], [0.168, 1.0, 0], [0.165, 1.08, 0], [0.174, 1.15, 0],
  [0.188, 1.22, 0], [0.197, 1.27, 0.03], [0.203, 1.315, 0.16], [0.206, 1.355, 0.26],
  [0.192, 1.41, 0.4], [0.158, 1.45, 0.58], [0.1, 1.485, 0.95], [0.07, 1.5, 1.15],
];
const SX = 1.08;
const SZ = 0.7;

// Lathe whose front opening widens row by row, which draws the open V.
function openLathe(rows, seg) {
  const g = lathe(rows.map(([r, y]) => [r, y]), seg);
  const pos = g.attributes.position;
  const n = rows.length;
  for (let i = 0; i <= seg; i++) {
    for (let j = 0; j < n; j++) {
      const [r, y, gap] = rows[j];
      const phi = gap + (i / seg) * (Math.PI * 2 - gap * 2);
      pos.setXYZ(j + i * n, r * Math.sin(phi), y, r * Math.cos(phi));
    }
  }
  g.computeVertexNormals();
  return g;
}

// Radius and opening of the shirt at height y.
function shirtAt(y) {
  for (let j = 1; j < SHIRT.length; j++) {
    const [r1, y1, g1] = SHIRT[j];
    const [r0, y0, g0] = SHIRT[j - 1];
    if (y <= y1) {
      const k = (y - y0) / (y1 - y0);
      return [r0 + (r1 - r0) * k, g0 + (g1 - g0) * k];
    }
  }
  return SHIRT[SHIRT.length - 1];
}
// Point on the shirt surface at (x, y), lifted a little off it. back = -1
// for the back of the shirt.
function onShirt(x, y, lift, back = 1) {
  const [r] = shirtAt(y);
  const a = r * SX;
  const b = r * SZ;
  const q = Math.min(0.98, Math.abs(x) / a);
  return [x, y, back * (b * Math.sqrt(1 - q * q) + lift)];
}

// A vertical lace band on the shirt: a small grid raised in a checker, so
// flat shading draws a fine diamond pattern.
function laceBand(xc, w, y0, y1, back, rng) {
  const cols = 3;
  const rows = 14;
  const grid = [];
  for (let j = 0; j <= rows; j++) {
    const row = [];
    for (let i = 0; i <= cols; i++) {
      const x = xc - w / 2 + (w * i) / cols;
      const y = y0 + ((y1 - y0) * j) / rows;
      const edge = i === 0 || i === cols;
      row.push(onShirt(x, y, 0.003 + (edge ? 0 : ((i + j) % 2) * 0.004 + rng() * 0.001), back));
    }
    grid.push(row);
  }
  const pos = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = grid[j][i], b = grid[j][i + 1], c = grid[j + 1][i], d = grid[j + 1][i + 1];
      if (back > 0) pos.push(...a, ...b, ...c, ...c, ...b, ...d);
      else pos.push(...a, ...c, ...b, ...c, ...d, ...b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

// Camp collar lapel lying on the chest along one edge of the V.
function lapel(side) {
  const ys = [1.27, 1.31, 1.35, 1.39, 1.425, 1.455, 1.478];
  const width = [0.004, 0.018, 0.03, 0.04, 0.048, 0.05, 0.04];
  const verts = [];
  ys.forEach((y, k) => {
    const [r, gap] = shirtAt(y);
    const edge = r * SX * Math.sin(gap);
    verts.push(onShirt(side * (edge - 0.006), y, 0.006), onShirt(side * (edge + width[k]), y - 0.012 * (k / ys.length), 0.008));
  });
  const pos = [];
  for (let k = 0; k < ys.length - 1; k++) {
    const [a, b, c, d] = [verts[k * 2], verts[k * 2 + 1], verts[k * 2 + 2], verts[k * 2 + 3]];
    // Wind so the face points out (+z) on both sides.
    if (side > 0) pos.push(...a, ...b, ...c, ...c, ...b, ...d);
    else pos.push(...a, ...c, ...b, ...c, ...d, ...b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

// Chain as a thin closed tube from the back of the neck down to the cross.
function chain() {
  const half = [[0.045, 1.515, -0.05], [0.067, 1.497, 0.0], [0.071, 1.474, 0.064], [0.056, 1.43, 0.112], [0.03, 1.39, 0.132]];
  const pts = [[0, 1.52, -0.068], ...half, [0, 1.358, 0.137], ...half.slice().reverse().map(([x, y, z]) => [-x, y, z])];
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), true);
  return put(new THREE.TubeGeometry(curve, 40, 0.0028, 4, true));
}

function buildHim() {
  const head = { y: 1.655, s: [0.105, 0.119, 0.116] };

  const rng = makeRng(5);
  const body = [
    // Hips and seat of the trousers.
    [L.trousers, 'cloth', put(lathe([[0.15, 0.84], [0.162, 0.9], [0.158, 0.98]], 12), { s: [1, 1, 0.72] })],
    // Chest and abs under the open shirt, a touch smaller so the V shows skin.
    [L.skin, 'skin', put(lathe([
      [0.18, 1.2], [0.192, 1.27], [0.198, 1.315], [0.2, 1.355], [0.186, 1.41], [0.152, 1.45], [0.095, 1.485], [0.062, 1.5],
    ], 14), { s: [SX * 0.97, 1, SZ * 0.955] })],
    // Pecs, soft, just inside the opening.
    [L.skin, 'skin', put(sphere(0.05, 8, 6), { p: [0.045, 1.34, 0.105], s: [1.2, 0.75, 0.55] })],
    [L.skin, 'skin', put(sphere(0.05, 8, 6), { p: [-0.045, 1.34, 0.105], s: [1.2, 0.75, 0.55] })],
    // Loose untucked linen shirt, open in a deep V.
    [L.shirt, LINEN, put(openLathe(SHIRT, 18), { s: [SX, 1, SZ] })],
    // Hem band, slightly flared.
    [L.shirt, LINEN_WEAVE, put(lathe([[0.186, 0.915], [0.181, 0.955]], 14), { s: [SX, 1, SZ] })],
    // Lace bands down the front and back panels.
    ...[[0.1, 1], [-0.1, 1], [0.075, -1], [-0.075, -1]].map(([x, back]) => [L.shirt, LINEN_WEAVE, laceBand(x, 0.04, 0.96, back > 0 ? 1.27 : 1.38, back, rng)]),
    // Camp collar: lapels on the chest and the collar around the neck.
    [L.shirt, LINEN_WEAVE, lapel(1)],
    [L.shirt, LINEN_WEAVE, lapel(-1)],
    [L.shirt, LINEN_WEAVE, put(lathe([[0.112, 1.462], [0.088, 1.495], [0.074, 1.522]], 14, 0.95, Math.PI * 2 - 1.9), { s: [1.05, 1, 0.95] })],
    // Neck.
    [L.skin, 'skin', put(cyl(0.058, 0.064, 0.15), { p: [0, 1.535, 0] })],
    // Head: cranium plus a firmer jaw.
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.085, 12, 8), { p: [0, 1.6, 0.02], s: [1, 0.95, 1.05] })],
    // Ears and stud earrings.
    [L.skin, 'skin', put(sphere(0.028, 8, 6), { p: [0.104, 1.652, 0], s: [0.45, 1, 0.8] })],
    [L.skin, 'skin', put(sphere(0.028, 8, 6), { p: [-0.104, 1.652, 0], s: [0.45, 1, 0.8] })],
    [L.white, 'silver', put(sphere(0.008, 6, 4), { p: [0.112, 1.626, 0.006] })],
    [L.white, 'silver', put(sphere(0.008, 6, 4), { p: [-0.112, 1.626, 0.006] })],
    // Face: small eyes, brows, nose, lips.
    [L.eyes, 'dark', put(sphere(0.0095, 8, 6), { p: [0.038, 1.668, 0.105], s: [1.25, 0.75, 0.5] })],
    [L.eyes, 'dark', put(sphere(0.0095, 8, 6), { p: [-0.038, 1.668, 0.105], s: [1.25, 0.75, 0.5] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.036, 0.007, 0.01), { p: [0.04, 1.692, 0.101], r: [0, 0.25, -0.06] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.036, 0.007, 0.01), { p: [-0.04, 1.692, 0.101], r: [0, -0.25, 0.06] })],
    [L.skin, 'skin', put(sphere(0.014, 8, 6), { p: [0, 1.64, 0.113], s: [0.85, 1.3, 0.95] })],
    [L.lips, 'skin', put(sphere(0.02, 8, 6), { p: [0, 1.598, 0.103], s: [1.3, 0.38, 0.45] })],
    // Light mustache and chin stubble.
    [L.stubble, 'skin', put(sphere(0.022, 8, 4), { p: [0, 1.613, 0.106], s: [1.35, 0.2, 0.35] })],
    [L.stubble, 'skin', put(sphere(0.034, 10, 6), { p: [0, 1.566, 0.087], s: [0.95, 0.42, 0.45] })],
    // Thin gold chain draped over the collarbones, small cross on the chest.
    [L.gold, 'gold', chain()],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.0075, 0.038, 0.005), { p: [0, 1.328, 0.139], r: [-0.12, 0, 0] })],
    [L.gold, 'gold', put(new THREE.BoxGeometry(0.023, 0.0065, 0.005), { p: [0, 1.336, 0.14], r: [-0.12, 0, 0] })],
    ...himHair(head),
  ];

  const arm = (side) => [
    // Short linen sleeve with a rolled cuff, then the arm and a hand.
    [L.shirt, LINEN, put(sphere(0.068, 10, 8), { p: [side * 0.004, -0.005, 0], s: [1, 0.95, 0.95] })],
    [L.shirt, LINEN, put(cyl(0.072, 0.068, 0.2), { p: [side * 0.004, -0.09, 0] })],
    [L.shirt, LINEN_WEAVE, put(new THREE.TorusGeometry(0.066, 0.012, 5, 12), { p: [side * 0.004, -0.19, 0], r: [Math.PI / 2, 0, 0] })],
    [L.skin, 'skin', put(cyl(0.058, 0.042, 0.5, 8), { p: [0, -0.4, 0] })],
    [L.skin, 'skin', put(sphere(0.045, 8, 6), { p: [0, -0.67, 0.005], s: [0.75, 1.3, 1] })],
  ];

  const leg = () => [
    // Straight dark trousers.
    [L.trousers, 'cloth', put(cyl(0.084, 0.07, 0.46, 9), { p: [0, -0.225, 0] })],
    [L.trousers, 'cloth', put(cyl(0.07, 0.062, 0.42, 9), { p: [0, -0.66, 0] })],
    // Low leather shoe.
    [L.shoes, 'leather', put(new THREE.CapsuleGeometry(0.048, 0.17, 3, 8), { p: [0, -0.888, 0.045], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.7] })],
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
  const rng = makeRng(11);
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
