// Hair study: copper brown half-up, the top section tied back with a small
// red satin bow, the rest falling to the shoulders. Same red satin dress.
import { THREE, put, sphere, cyl, lathe, build } from '../kit.js';

const L = {
  skin: '#dca184',
  blush: '#e49a8c',
  hair: '#86401f', // copper brown
  hairLight: '#a55530',
  hairShade: '#57241a',
  brows: '#55291b',
  eyes: '#22140e',
  shine: '#fff2e8',
  lips: '#b52c3d',
  dress: '#a81c33', // red satin
  shoes: '#1c1214',
  gold: '#d9b25c',
};
// Hair a little glossier and warmer than the stock finish so copper holds
// up under the purple night light.
const HAIR = { roughness: 0.48, metalness: 0.06, glow: 0.24, side: 'double' };

const HEAD = { y: 1.5, s: [0.093, 0.108, 0.102] };

export default {
  who: 'her',
  label: 'Red satin dress, copper half-up with a satin bow',
  dims: {
    height: 1.61,
    shoulder: [0.148, 1.27],
    hip: [0.07, 0],
    handDrop: 0.585,
    armRest: 0.05,
    legs: 'slide',
  },
  build: buildHer,
};

function buildHer() {
  const body = [
    ...dress(),
    ...face(),
    ...hair(),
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

function dress() {
  return [
    [L.dress, 'dress', put(lathe([
      [0.255, 0.05], [0.24, 0.2], [0.205, 0.5], [0.178, 0.76], [0.165, 0.88],
      [0.122, 1.0], [0.127, 1.08], [0.147, 1.15], [0.138, 1.215],
    ], 16), { s: [1, 1, 0.76] })],
    [L.dress, 'dress', put(new THREE.CircleGeometry(0.255, 16), { p: [0, 0.05, 0], r: [Math.PI / 2, 0, 0] })],
    [L.dress, 'dress', put(new THREE.BoxGeometry(0.016, 0.1, 0.012), { p: [0.085, 1.265, 0.07], r: [0.35, 0, -0.12] })],
    [L.dress, 'dress', put(new THREE.BoxGeometry(0.016, 0.1, 0.012), { p: [-0.085, 1.265, 0.07], r: [0.35, 0, 0.12] })],
    [L.skin, 'skin', put(lathe(SHOULDER, 14), { s: [1.05, 1, 0.68] })],
    [L.skin, 'skin', put(cyl(0.04, 0.043, 0.13), { p: [0, 1.405, 0] })],
    [L.gold, 'gold', put(new THREE.TorusGeometry(0.058, 0.003, 3, 16), { p: [0, 1.33, 0.025], r: [Math.PI / 2 - 0.6, 0, 0] })],
  ];
}

function face() {
  const out = [
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, HEAD.y, 0], s: HEAD.s })],
    [L.skin, 'skin', put(sphere(0.078, 12, 8), { p: [0, 1.462, 0.015], s: [1, 0.95, 1.05] })],
    [L.skin, 'skin', put(sphere(0.011, 8, 6), { p: [0, 1.479, 0.101], s: [0.9, 1.15, 1] })],
    [L.lips, 'skin', put(sphere(0.018, 10, 6), { p: [0, 1.445, 0.092], s: [1.25, 0.55, 0.55] })],
  ];
  for (const s of [1, -1]) {
    // Small dark eyes with a catchlight and a winged liner flick.
    out.push([L.eyes, 'dark', put(sphere(0.0095, 8, 6), { p: [s * 0.034, 1.508, 0.0945], s: [1.25, 0.8, 0.5] })]);
    out.push([L.shine, 'skin', put(sphere(0.0024, 4, 3), { p: [s * 0.031 + 0.002, 1.511, 0.0995] })]);
    out.push([L.eyes, 'dark', put(new THREE.BoxGeometry(0.012, 0.003, 0.005), { p: [s * 0.0475, 1.512, 0.0885], r: [0, s * 0.5, s * 0.45] })]);
    out.push([L.brows, 'hair', put(new THREE.BoxGeometry(0.03, 0.005, 0.006), { p: [s * 0.036, 1.532, 0.091], r: [0, s * 0.3, -s * 0.12] })]);
    // Rosy cheeks.
    out.push([L.blush, 'skin', put(sphere(0.017, 8, 6), { p: [s * 0.052, 1.474, 0.074], r: [0, s * 0.6, 0], s: [1, 0.65, 0.3] })]);
  }
  return out;
}

// ---- hair ----

const SHOULDER = [[0.135, 1.19], [0.15, 1.25], [0.13, 1.305], [0.07, 1.345], [0.044, 1.36]];
const V = THREE.Vector3;

// Head ellipsoid radius at height y toward phi (0 front, PI/2 her left).
function headR(y, phi) {
  const k = 1 - ((y - HEAD.y) / HEAD.s[1]) ** 2;
  const q = Math.sqrt(Math.max(k, 0));
  return Math.max(0.046, 1 / Math.hypot(Math.sin(phi) / (HEAD.s[0] * q + 1e-6), Math.cos(phi) / (HEAD.s[2] * q + 1e-6)));
}

// Shoulder radius at height y toward phi, so hair rests on them.
function shoulderR(y, phi) {
  let r = y < 1.19 ? 0.15 : 0.04;
  for (let i = 0; i < SHOULDER.length - 1; i++) {
    const [r0, y0] = SHOULDER[i], [r1, y1] = SHOULDER[i + 1];
    if (y >= y0 && y <= y1) r = r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
  }
  return 1 / Math.hypot(Math.sin(phi) / (r * 1.05), Math.cos(phi) / (r * 0.68));
}

// A lock: a tube along pts, flattened against the head, its radius
// following the radii list from root to tip.
function lock(pts, radii, { wide = 1.7, deep = 0.6, seg = 16, rad = 6 } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new V(...p)), false, 'centripetal');
  const geo = new THREE.TubeGeometry(curve, seg, 1, rad, false);
  const pos = geo.attributes.position;
  const c = new V(), tan = new V(), out = new V(), off = new V();
  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    curve.getPointAt(t, c);
    curve.getTangentAt(t, tan);
    out.set(c.x, Math.max(0, c.y - HEAD.y), c.z);
    out.addScaledVector(tan, -out.dot(tan)).normalize();
    const f = t * (radii.length - 1);
    const k = Math.min(Math.floor(f), radii.length - 2);
    const r = radii[k] + (radii[k + 1] - radii[k]) * (f - k);
    for (let j = 0; j <= rad; j++) {
      const n = i * (rad + 1) + j;
      off.fromBufferAttribute(pos, n).sub(c);
      const a = off.dot(out);
      off.addScaledVector(out, -a).multiplyScalar(r * wide).addScaledVector(out, a * r * deep);
      pos.setXYZ(n, c.x + off.x, c.y + off.y, c.z + off.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

// A smooth sheet of hair around the head from phi = from to to,
// hanging from top to end(phi), resting on the shoulders. The ends
// turn under a little so the cut looks blunt and thick.
function sheet({ gap = 0.72, from = gap, to = Math.PI * 2 - gap, top = 1.56, end = () => 1.28, lift = 1.1, margin = 0.02, flare = 0.006, under = 0.008, inset = 0, seg = 26, rows = 12 } = {}) {
  const pts = [];
  for (let j = 0; j <= rows; j++) pts.push(new THREE.Vector2(1, j / rows));
  const geo = new THREE.LatheGeometry(pts, seg, from, to - from);
  const pos = geo.attributes.position;
  for (let n = 0; n < pos.count; n++) {
    const phi = Math.atan2(pos.getX(n), pos.getZ(n));
    const t = pos.getY(n);
    const yEnd = end(phi);
    const y = yEnd + (top - yEnd) * t;
    let r = 0;
    for (let yy = top; yy >= y - 1e-6; yy -= 0.004) r = Math.max(r, headR(yy, phi) * lift, shoulderR(yy, phi) + margin);
    r += flare * (1 - t) ** 2 - inset - (t < 1e-6 ? under : 0);
    pos.setXYZ(n, r * Math.sin(phi), y, r * Math.cos(phi));
  }
  geo.computeVertexNormals();
  return geo;
}

function hair() {
  const [sx, sy, sz] = HEAD.s;
  const y = HEAD.y;
  const out = [];
  // Top section brushed smooth and back, no part.
  out.push([L.hair, HAIR, put(sphere(1, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.34), {
    p: [0, y + 0.004, -0.004], s: [sx * 1.1, sy * 1.1, sz * 1.11],
  })]);
  out.push([L.hair, HAIR, put(sphere(1, 16, 6, Math.PI / 2 + 0.72, Math.PI * 2 - 1.44, Math.PI * 0.26, Math.PI * 0.16), {
    p: [0, y + 0.002, 0], s: [sx * 1.08, sy * 1.08, sz * 1.08],
  })]);
  // Soft lift where the top section gathers at the back of the crown.
  out.push([L.hair, HAIR, put(sphere(0.05, 12, 8), { p: [0, 1.566, -0.08], s: [1.15, 0.6, 0.55] })]);
  out.push([L.hairShade, HAIR, put(sphere(0.014, 8, 6), { p: [0, 1.555, -0.106], s: [1.2, 1, 0.8] })]);
  // Strands drawn back from the temples to the tie.
  for (const s of [1, -1]) {
    const back = [];
    for (let k = 0; k <= 6; k++) {
      const phi = s * (0.75 + ((Math.PI - 1.03) * k) / 6);
      const yy = 1.553 + 0.012 * k / 6;
      const r = headR(yy - 0.004, phi) * 1.12 + 0.007;
      back.push([r * Math.sin(phi), yy, r * Math.cos(phi) - 0.004]);
    }
    out.push([L.hairLight, HAIR, put(lock(back, [0.003, 0.009, 0.011, 0.011, 0.01, 0.006], { wide: 1.6, deep: 0.5, seg: 14 }))]);
    // A loose face-framing tendril by each cheek.
    out.push([L.hair, HAIR, put(lock([
      [s * 0.082, 1.556, 0.06], [s * 0.093, 1.51, 0.057], [s * 0.097, 1.465, 0.06], [s * 0.1, 1.43, 0.068],
    ], [0.003, 0.009, 0.01, 0.005], { wide: 1.6, deep: 0.55, seg: 12 }))]);
  }
  // Small red satin bow over the tie.
  for (const s of [1, -1]) {
    out.push([L.dress, 'dress', put(sphere(0.022, 8, 6), { p: [s * 0.024, 1.557, -0.121], r: [0, 0, s * 0.25], s: [1, 0.62, 0.38] })]);
    out.push([L.dress, 'dress', put(new THREE.BoxGeometry(0.011, 0.034, 0.004), { p: [s * 0.01, 1.532, -0.122], r: [0.1, 0, s * 0.32] })]);
  }
  out.push([L.dress, 'dress', put(sphere(0.009, 8, 6), { p: [0, 1.557, -0.126], s: [1, 1, 0.7] })]);
  // The rest falls loose to the shoulders with a soft flip at the ends.
  const end = (phi) => 1.27 + 0.016 * (1 + Math.cos(phi)) / 2;
  out.push([L.hair, HAIR, put(sheet({ gap: 0.9, top: 1.565, end, lift: 1.135, flare: 0.014 }))]);
  out.push([L.hairShade, HAIR, put(sheet({ gap: 0.94, top: 1.565, end: (p) => end(p) + 0.006, lift: 1.135, inset: 0.008, under: 0, flare: 0.012 }))]);
  return out;
}
