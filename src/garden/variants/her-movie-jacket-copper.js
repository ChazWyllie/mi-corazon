// Her at the movies: dark puffer jacket, light-wash wide-leg jeans, cream
// sneakers with black stripes and gum soles, copper brown shoulder-length
// hair with face-framing layers under a cream knit beanie.
import { THREE, put, sphere, cyl, lathe, build } from '../kit.js';

const L = {
  skin: '#dca184',
  cheeks: '#df9e8e',
  hair: '#7a3f26', // copper brown
  hairShade: '#5a2c1a',
  brows: '#4a2a1e',
  beanie: '#ead9b5', // cream knit
  eyes: '#1b1210',
  shine: '#fff4ec',
  lips: '#b8364a',
  jacket: '#2b2a33', // near-black puffer, cool so the hair reads warm
  jeans: '#9cb8d0', // light wash
  cream: '#efe1c2',
  sole: '#b88a5a', // gum
};

const PUFF = { roughness: 0.4, metalness: 0.12, glow: 0.22, side: 'double' };

export default {
  who: 'her',
  label: 'Movie night: puffer, wide-leg jeans, copper hair, beanie',
  dims: {
    height: 1.65, // top of the beanie
    shoulder: [0.148, 1.27],
    hip: [0.08, 0.84],
    handDrop: 0.585,
    armRest: 0.13, // a little out from the puffy sides
    legs: 'swing',
  },
  build: buildHer,
};

// Puffer body: quilted channels as soft bumps in the profile.
const JACKET = [
  [0.15, 0.9], [0.154, 0.922], [0.154, 0.958], [0.145, 0.992],
  [0.156, 1.035], [0.158, 1.072], [0.149, 1.108],
  [0.161, 1.152], [0.164, 1.19], [0.155, 1.224],
  [0.16, 1.252], [0.148, 1.292], [0.12, 1.324], [0.09, 1.343], [0.07, 1.35],
];
const JS = [1, 1, 0.78];

function buildHer() {
  const head = { y: 1.5, s: [0.093, 0.108, 0.102] };

  const body = [
    // High-waisted seat of the jeans.
    [L.jeans, 'denim', put(lathe([[0.126, 0.76], [0.142, 0.82], [0.14, 0.88], [0.128, 0.93]], 12), { s: [1, 1, 0.78] })],
    // Puffer jacket and its stand collar, open a little at the throat.
    [L.jacket, PUFF, put(lathe(JACKET, 16), { s: JS })],
    [L.jacket, PUFF, put(lathe([[0.07, 1.338], [0.084, 1.352], [0.087, 1.382], [0.079, 1.4]], 14, 0.35, Math.PI * 2 - 0.7), { s: [1, 1, 0.9] })],
    // Zip line down the front.
    [L.eyes, 'dark', put(new THREE.BoxGeometry(0.006, 0.43, 0.004), { p: [0, 1.115, 0.121] })],
    // Neck.
    [L.skin, 'skin', put(cyl(0.04, 0.043, 0.13), { p: [0, 1.405, 0] })],
    ...herFace(head),
    ...herHair(head),
  ];

  const arm = () => [
    // Puffy sleeve with quilted rings, elastic cuff, then the hand.
    [L.jacket, PUFF, put(sphere(0.056, 10, 8), { p: [0, -0.012, 0], s: [1, 0.95, 0.95] })],
    [L.jacket, PUFF, put(lathe([
      [0.033, -0.537], [0.045, -0.522], [0.049, -0.47], [0.046, -0.42], [0.052, -0.36],
      [0.049, -0.3], [0.055, -0.24], [0.052, -0.18], [0.057, -0.12], [0.054, -0.06], [0.056, 0],
    ], 10))],
    [L.skin, 'skin', put(sphere(0.032, 8, 6), { p: [0, -0.585, 0.004], s: [0.75, 1.3, 0.95] })],
  ];

  const leg = () => [
    // Wide straight leg with a turned-up hem.
    [L.jeans, 'denim', put(cyl(0.072, 0.07, 0.44, 10), { p: [0, -0.2, 0] })],
    [L.jeans, 'denim', put(cyl(0.07, 0.075, 0.36, 10), { p: [0, -0.595, 0] })],
    [L.jeans, 'denim', put(cyl(0.078, 0.078, 0.028, 10), { p: [0, -0.77, 0] })],
    // Low sneaker: cream upper, gum sole, three black stripes each side.
    [L.cream, 'cloth', put(new THREE.CapsuleGeometry(0.037, 0.13, 3, 8), { p: [0, -0.804, 0.035], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.78] })],
    [L.sole, 'leather', put(new THREE.CapsuleGeometry(0.04, 0.132, 3, 8), { p: [0, -0.826, 0.035], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.36] })],
    ...[0, 1, 2].flatMap((i) => [1, -1].map((side) => [L.eyes, 'dark', put(new THREE.BoxGeometry(0.004, 0.036, 0.007), {
      p: [side * 0.0365, -0.806, 0.005 + i * 0.016], r: [0.5, 0, 0],
    })])),
  ];

  return {
    body: build(body),
    armL: build(arm()), armR: build(arm()),
    legL: build(leg()), legR: build(leg()),
  };
}

function herFace(head) {
  const out = [
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.078, 12, 8), { p: [0, 1.462, 0.015], s: [1, 0.95, 1.05] })],
    // Nose and red lips.
    [L.skin, 'skin', put(sphere(0.011, 8, 6), { p: [0, 1.479, 0.101], s: [0.9, 1.15, 1] })],
    [L.lips, 'skin', put(sphere(0.018, 10, 6), { p: [0, 1.445, 0.092], s: [1.2, 0.52, 0.55] })],
  ];
  for (const side of [1, -1]) {
    // Small eyes with a catchlight and a winged liner flick.
    out.push([L.eyes, 'dark', put(sphere(0.0098, 8, 6), { p: [side * 0.034, 1.508, 0.095], s: [1.2, 0.85, 0.5] })]);
    out.push([L.shine, { roughness: 0.3, glow: 0.6 }, put(sphere(0.0028, 6, 4), { p: [side * 0.034 + 0.004, 1.5115, 0.0995] })]);
    out.push([L.eyes, 'dark', put(new THREE.BoxGeometry(0.013, 0.0032, 0.005), { p: [side * 0.047, 1.5115, 0.089], r: [0, side * 0.5, side * 0.45] })]);
    // Arched brows and rosy cheeks.
    out.push([L.brows, 'hair', put(new THREE.BoxGeometry(0.03, 0.0048, 0.006), { p: [side * 0.036, 1.532, 0.091], r: [0, side * 0.3, -side * 0.12] })]);
    out.push([L.cheeks, 'skin', put(sphere(0.014, 8, 6), { p: [side * 0.05, 1.476, 0.082], r: [0, side * 0.6, 0], s: [1.1, 0.6, 0.25] })]);
  }
  return out;
}

// A smooth hair lock along a path of [x, y, z] points (top to bottom),
// flat across its width and thin outward from the body, tapering to a tip.
function lock(pts, w0, w1, th) {
  const curve = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)));
  const n = 10;
  const k = 6;
  const pos = [];
  const idx = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const c = curve.getPoint(u);
    const t = curve.getTangent(u);
    const out = new THREE.Vector3(c.x, 0, c.z).normalize();
    out.addScaledVector(t, -out.dot(t)).normalize();
    const side = new THREE.Vector3().crossVectors(t, out).normalize();
    const tip = u > 0.75 ? 1 - ((u - 0.75) / 0.25) * 0.8 : 1;
    const w = (w0 + (w1 - w0) * u) * tip;
    const d = th * (0.6 + 0.4 * tip);
    for (let j = 0; j < k; j++) {
      const a = (j / k) * Math.PI * 2;
      const v = c.clone().addScaledVector(side, Math.cos(a) * w).addScaledVector(out, Math.sin(a) * d);
      pos.push(v.x, v.y, v.z);
    }
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < k; j++) {
      const a = i * k + j;
      const b = i * k + ((j + 1) % k);
      idx.push(a, a + k, b, b, a + k, b + k);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Shoulder-length hair with face-framing layers, resting on the puffer
// collar, under a cream ribbed beanie tipped back off the brows.
function herHair(head) {
  const [sx, sy, sz] = head.s;
  const y = head.y;
  const out = [];
  // Sides and back over the ears, open at the face.
  out.push([L.hair, 'hair', put(sphere(1, 16, 8, Math.PI / 2 + 0.75, Math.PI * 2 - 1.5, Math.PI * 0.22, Math.PI * 0.38), {
    p: [0, y + 0.002, -0.006], s: [sx * 1.12, sy * 1.08, sz * 1.1],
  })]);
  // Fringe of the middle part peeking out under the cuff.
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', put(sphere(1, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), {
      p: [side * 0.032, 1.546, 0.07], r: [0.5, 0, -side * 0.35], s: [0.042, 0.022, 0.03],
    })]);
  }
  // The fall to the shoulders, ends flipped out over the collar.
  const gap = 0.62;
  const fall = [
    [0.15, 1.315], [0.138, 1.34], [0.122, 1.38], [0.115, 1.43], [0.113, 1.48], [0.105, 1.53],
  ];
  out.push([L.hair, 'hair', put(lathe(fall, 18, gap, Math.PI * 2 - gap * 2), { p: [0, 0, -0.012], s: [1.02, 1, 0.98] })]);
  out.push([L.hairShade, 'hair', put(lathe(fall.map(([r, yy]) => [r - 0.01, yy]), 18, gap, Math.PI * 2 - gap * 2), { p: [0, 0, -0.012], s: [1.02, 1, 0.98] })]);
  // Curtain layers past the cheeks, and a lock to the collar on each side.
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', put(sphere(1, 10, 8), { p: [side * 0.07, 1.49, 0.05], r: [0.1, side * 0.75, side * 0.14], s: [0.028, 0.1, 0.036] })]);
    out.push([L.hair, 'hair', put(lock([
      [side * 0.084, 1.51, 0.028], [side * 0.096, 1.44, 0.045], [side * 0.104, 1.38, 0.066], [side * 0.112, 1.33, 0.088],
    ], 0.026, 0.022, 0.012))]);
  }
  // Beanie: ribbed cuff and a soft crown, tipped back so the front sits
  // above the brows.
  const tip = [-0.24, 0, 0];
  out.push([L.beanie, 'knit', put(lathe([
    [1.0, -0.032], [1.05, -0.022], [1.065, 0.0], [1.055, 0.022], [1.0, 0.034],
  ], 22), { p: [0, 1.563, -0.006], r: tip, s: [sx * 1.14, 1, sz * 1.11] })]);
  out.push([L.beanie, 'knit', put(sphere(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), {
    p: [0, 1.572, -0.01], r: tip, s: [sx * 1.12, sy * 0.72, sz * 1.1],
  })]);
  // Folded slouch at the back of the crown.
  out.push([L.beanie, 'knit', put(sphere(1, 10, 6), { p: [0, 1.626, -0.055], r: [-0.6, 0, 0], s: [0.07, 0.035, 0.05] })]);
  return out;
}
