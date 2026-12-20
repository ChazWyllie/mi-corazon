// Her for a dressed-up garden date: deep burgundy velvet gown with
// off-the-shoulder puff sleeves and a flowing skirt, copper brown
// shoulder-length hair in soft waves tucked behind one ear with a red rose,
// gold drop earrings, winged liner, rosy cheeks.
import { THREE, put, sphere, cyl, lathe, build } from '../kit.js';

const L = {
  skin: '#dca184',
  blush: '#e29484',
  hair: '#7a3f26', // copper brown
  hairShade: '#5a2c1a',
  brows: '#4a2a1e',
  eyes: '#24160f',
  lips: '#b52c3d',
  velvet: '#5e0c23', // deep burgundy
  gold: '#d9b25c',
  rose: '#c0182e',
  leaf: '#3f6a34',
};

// Velvet: soft, matte, a little extra glow so it stays red at night.
const VELVET = { roughness: 0.8, metalness: 0.05, glow: 0.34 };
const ROSE = { roughness: 0.6, glow: 0.32, flatShading: true };

export default {
  who: 'her',
  label: 'Burgundy velvet gown, copper waves, rose behind ear',
  dims: {
    height: 1.61,
    shoulder: [0.148, 1.27],
    hip: [0.07, 0], // feet sit under the gown
    handDrop: 0.585,
    armRest: 0.06,
    legs: 'slide',
  },
  build: buildHer,
};

// Lathe whose radius ripples around phi, for folds and waves. amp(y) gives
// the ripple strength at each height. Seam sits at the back.
function rippleLathe(points, seg, phiStart, phiLength, k, amp, twist = () => 0, lift = () => 0) {
  const geo = lathe(points, seg, phiStart, phiLength);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const phi = Math.atan2(x, z);
    const w = Math.sin(phi * k + twist(y));
    const f = 1 + amp(y) * w;
    pos.setXYZ(i, x * f, y + lift(y) * Math.cos(phi * k + twist(y)), z * f);
  }
  geo.computeVertexNormals();
  if (Math.abs(phiLength - Math.PI * 2) < 1e-6) {
    // Average the normals where the lathe closes on itself.
    const n = geo.attributes.normal;
    const rows = points.length;
    for (let j = 0; j < rows; j++) {
      const a = j, b = seg * rows + j;
      const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
      n.setXYZ(a, v.x, v.y, v.z);
      n.setXYZ(b, v.x, v.y, v.z);
    }
  }
  return geo;
}

function buildHer() {
  const head = { y: 1.5, s: [0.093, 0.108, 0.102] };

  const gownPts = [
    [0.3, 0.03], [0.288, 0.12], [0.255, 0.33], [0.215, 0.58], [0.178, 0.8], [0.162, 0.9],
    [0.123, 1.0], [0.128, 1.08], [0.149, 1.15], [0.142, 1.228],
  ];
  // Folds that fade out toward the waist.
  const foldAmp = (y) => (y < 0.95 ? 0.05 * Math.pow(1 - y / 0.95, 1.4) : 0);

  const body = [
    // Velvet gown with soft folds in the skirt.
    [L.velvet, VELVET, put(rippleLathe(gownPts, 28, Math.PI, Math.PI * 2, 9, foldAmp), { s: [1, 1, 0.8] })],
    // Hem underside.
    [L.velvet, VELVET, put(new THREE.CircleGeometry(0.29, 18), { p: [0, 0.032, 0], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.8] })],
    // Off-the-shoulder band across the chest, out to the sleeves.
    [L.velvet, VELVET, put(new THREE.TorusGeometry(0.142, 0.017, 6, 22), { p: [0, 1.228, 0.002], r: [Math.PI / 2, 0, 0], s: [1.11, 0.82, 1] })],
    // Shoulders, neck.
    [L.skin, 'skin', put(lathe([[0.135, 1.19], [0.15, 1.25], [0.13, 1.305], [0.07, 1.345], [0.044, 1.36]], 14), { s: [1.05, 1, 0.68] })],
    [L.skin, 'skin', put(cyl(0.04, 0.043, 0.13), { p: [0, 1.405, 0] })],
    // Head with a soft jaw.
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.078, 12, 8), { p: [0, 1.462, 0.015], s: [1, 0.95, 1.05] })],
    // Ear on the tucked side.
    [L.skin, 'skin', put(sphere(0.022, 8, 6), { p: [0.091, 1.493, -0.004], s: [0.42, 1, 0.75] })],
    // Eyes with winged liner, brows, nose, lips, rosy cheeks.
    [L.eyes, 'dark', put(sphere(0.0098, 8, 6), { p: [0.034, 1.508, 0.096], s: [1.25, 0.78, 0.5] })],
    [L.eyes, 'dark', put(sphere(0.0098, 8, 6), { p: [-0.034, 1.508, 0.096], s: [1.25, 0.78, 0.5] })],
    [L.eyes, 'dark', put(new THREE.BoxGeometry(0.012, 0.003, 0.005), { p: [0.0465, 1.5115, 0.0895], r: [0, 0.5, 0.45] })],
    [L.eyes, 'dark', put(new THREE.BoxGeometry(0.012, 0.003, 0.005), { p: [-0.0465, 1.5115, 0.0895], r: [0, -0.5, -0.45] })],
    [L.brows, 'hair', put(new THREE.BoxGeometry(0.03, 0.0045, 0.006), { p: [0.036, 1.531, 0.091], r: [0, 0.3, -0.12] })],
    [L.brows, 'hair', put(new THREE.BoxGeometry(0.03, 0.0045, 0.006), { p: [-0.036, 1.531, 0.091], r: [0, -0.3, 0.12] })],
    [L.skin, 'skin', put(sphere(0.011, 8, 6), { p: [0, 1.479, 0.101], s: [0.9, 1.15, 1] })],
    [L.lips, 'skin', put(sphere(0.017, 10, 6), { p: [0, 1.445, 0.092], s: [1.25, 0.55, 0.55] })],
    [L.blush, 'skin', put(sphere(0.013, 8, 6), { p: [0.052, 1.474, 0.079], r: [0, 0.6, 0], s: [1.2, 0.7, 0.3] })],
    [L.blush, 'skin', put(sphere(0.013, 8, 6), { p: [-0.052, 1.474, 0.079], r: [0, -0.6, 0], s: [1.2, 0.7, 0.3] })],
    // Gold drop earrings.
    ...[1, -1].flatMap((side) => [
      [L.gold, 'gold', put(sphere(0.0055, 6, 4), { p: [side * 0.094, 1.476, 0.004] })],
      [L.gold, 'gold', put(cyl(0.0018, 0.0018, 0.014, 4), { p: [side * 0.095, 1.465, 0.004] })],
      [L.gold, 'gold', put(sphere(0.0085, 8, 6), { p: [side * 0.096, 1.451, 0.004], s: [0.85, 1.45, 0.85] })],
    ]),
    ...herHair(head),
  ];

  const arm = () => [
    [L.skin, 'skin', put(sphere(0.037, 10, 8))],
    [L.skin, 'skin', put(cyl(0.036, 0.028, 0.53, 8), { p: [0, -0.29, 0] })],
    [L.skin, 'skin', put(sphere(0.032, 8, 6), { p: [0, -0.585, 0.004], s: [0.75, 1.3, 0.95] })],
    // Off-the-shoulder puff sleeve that starts at the neckline band.
    [L.velvet, VELVET, put(lathe([
      [0.036, -0.215], [0.047, -0.2], [0.057, -0.15], [0.058, -0.09], [0.052, -0.05], [0.04, -0.03], [0.03, -0.022],
    ], 12))],
  ];

  // Gold heels peeking out under the hem.
  const foot = () => [
    [L.gold, 'gold', put(new THREE.CapsuleGeometry(0.032, 0.095, 3, 8), { p: [0, 0.03, 0.035], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.8] })],
  ];

  return {
    body: build(body),
    armL: build(arm()), armR: build(arm()),
    legL: build(foot()), legR: build(foot()),
  };
}

// Shoulder length in soft waves, middle part, tucked behind her left ear
// (+x) where the rose sits, curtain layer on the other side.
function herHair(head) {
  const [sx, sy, sz] = head.s;
  const y = head.y;
  const out = [];
  // Crown halves tipped apart a little, which draws the part.
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', put(sphere(1, 10, 8, side > 0 ? Math.PI / 2 : Math.PI * 1.5, Math.PI, 0, Math.PI * 0.3), {
      p: [side * 0.001, y + 0.004, -0.004], r: [0, 0, -side * 0.025], s: [sx * 1.1, sy * 1.08, sz * 1.1],
    })]);
  }
  // Sides and back. On the tucked side the hair stops above the ear.
  const cap = { p: [0, y + 0.002, -0.006], s: [sx * 1.12, sy * 1.08, sz * 1.1] };
  out.push([L.hair, 'hair', put(sphere(1, 6, 6, Math.PI / 2 + 0.75, Math.PI / 2 - 0.4, Math.PI * 0.28, Math.PI * 0.14), cap)]);
  out.push([L.hair, 'hair', put(sphere(1, 12, 8, Math.PI + 0.3, Math.PI * 1.5 - 1.05, Math.PI * 0.28, Math.PI * 0.32), cap)]);
  // The fall to the shoulders in soft waves, open at the face and, on the
  // tucked side, behind the ear.
  const start = Math.PI / 2 + 0.5;
  const len = Math.PI * 2 - 0.62 - start;
  const ends = (y0) => Math.min(1, Math.max(0, (1.5 - y0) / 0.24));
  const wave = (y0) => 0.03 + 0.05 * ends(y0);
  const twist = (y0) => Math.sin((y0 - 1.25) * 22) * 1.1;
  const lift = (y0) => (y0 < 1.26 ? 0.014 : 0); // uneven wavy ends
  // Profile: soft flip at the ends, close to the head at the top.
  const fallPts = [];
  for (let i = 0; i <= 14; i++) {
    const yy = 1.25 + (1.535 - 1.25) * (i / 14);
    const t = (yy - 1.25) / 0.285;
    const r = 0.107 + 0.012 * Math.sin(Math.min(1, t * 1.3) * Math.PI * 0.5) * (1 - t) * 1.8 + 0.032 * Math.pow(1 - t, 3);
    fallPts.push([r, yy]);
  }
  out.push([L.hair, 'hair', put(rippleLathe(fallPts, 26, start, len, 8, wave, twist, lift), { p: [0, 0, -0.012], s: [1.02, 1, 0.98] })]);
  const innerPts = fallPts.map(([r, yy]) => [r - 0.009, yy]);
  out.push([L.hairShade, 'hair', put(rippleLathe(innerPts, 26, start, len, 8, wave, twist, lift), { p: [0, 0, -0.012], s: [1.02, 1, 0.98] })]);
  // Curtain layer on her right side.
  out.push([L.hair, 'hair', put(sphere(1, 10, 8), {
    p: [-0.07, 1.49, 0.05], r: [0.1, -0.75, -0.14], s: [0.028, 0.1, 0.036],
  })]);
  // A wavy end lock on that side, past the cheek.
  out.push([L.hair, 'hair', put(sphere(1, 8, 6), {
    p: [-0.1, 1.335, 0.036], r: [0.1, -0.5, 0.3], s: [0.025, 0.058, 0.03],
  })]);
  // Tucked side: hair swept back over the ear.
  out.push([L.hair, 'hair', put(sphere(1, 10, 6), {
    p: [0.088, 1.527, 0.004], r: [-0.32, 0.12, 0], s: [0.017, 0.02, 0.07],
  })]);
  // Red rose behind the ear, with two leaves.
  const rp = [0.104, 1.52, -0.03];
  out.push([L.rose, ROSE, put(new THREE.DodecahedronGeometry(0.021, 0), { p: rp, r: [0.4, 0.3, 0.2], s: [0.85, 1, 1] })]);
  out.push([L.rose, ROSE, put(new THREE.IcosahedronGeometry(0.014, 0), { p: [rp[0] + 0.012, rp[1] + 0.004, rp[2]], r: [0.2, 0.6, 0.1] })]);
  out.push([L.rose, ROSE, put(new THREE.TorusGeometry(0.012, 0.006, 4, 7), { p: [rp[0] + 0.016, rp[1] + 0.003, rp[2]], r: [0, Math.PI / 2, 0] })]);
  out.push([L.leaf, ROSE, put(sphere(1, 6, 4), { p: [rp[0] + 0.002, rp[1] - 0.012, rp[2] - 0.026], r: [0.7, 0, 0.2], s: [0.006, 0.013, 0.026] })]);
  out.push([L.leaf, ROSE, put(sphere(1, 6, 4), { p: [rp[0] + 0.002, rp[1] + 0.02, rp[2] - 0.02], r: [-0.6, 0, -0.2], s: [0.006, 0.012, 0.024] })]);
  return out;
}
