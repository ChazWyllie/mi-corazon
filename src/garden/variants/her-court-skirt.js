// Her on the pickleball court: fitted black long-sleeve top, short pleated
// tennis skirt, white crew socks, white sneakers with gum soles, long dark
// brown hair in a low ponytail with face-framing pieces.
import { THREE, put, sphere, cyl, lathe, build } from '../kit.js';

const L = {
  skin: '#dca184',
  blush: '#dd9a87',
  hair: '#3e2619', // dark brown
  hairShade: '#2a1910',
  eyes: '#1b1210',
  lips: '#c2485b',
  top: '#2a2731', // black, lifted a little for the night light
  skirt: '#1d1b22',
  white: '#ece8e2', // socks and sneakers
  sole: '#b0835a', // gum sole
};

// Pleats read as soft facets; double sided so the inside shows from below.
const SKIRT = { roughness: 0.85, glow: 0.16, side: 'double' };

export default {
  who: 'her',
  label: 'Court day: black long-sleeve, pleated skirt, dark ponytail',
  dims: {
    height: 1.61,
    shoulder: [0.148, 1.27],
    hip: [0.068, 0.8],
    handDrop: 0.585,
    armRest: 0.05,
    legs: 'swing',
  },
  build: buildHer,
};

// An open cone with every other edge pulled in: a pleated skirt.
function pleats(rTop, rHem, yTop, yHem, n) {
  const seg = n * 2;
  const g = new THREE.CylinderGeometry(rTop, rHem, yTop - yHem, seg, 1, true);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    if ((i % (seg + 1)) % 2 === 0) continue;
    const f = i < seg + 1 ? 0.975 : 0.88; // folds close at the waist
    pos.setX(i, pos.getX(i) * f);
    pos.setZ(i, pos.getZ(i) * f);
  }
  g.translate(0, (yTop + yHem) / 2, 0);
  const flat = g.toNonIndexed();
  flat.computeVertexNormals();
  return flat;
}

function buildHer() {
  const head = { y: 1.5, s: [0.093, 0.108, 0.102] };

  const body = [
    // Fitted long-sleeve top, crew neck.
    [L.top, 'cloth', put(lathe([
      [0.116, 0.95], [0.112, 1.0], [0.118, 1.05], [0.138, 1.13], [0.145, 1.19],
      [0.151, 1.245], [0.134, 1.3], [0.08, 1.335], [0.05, 1.35],
    ], 16), { s: [1.04, 1, 0.72] })],
    // Pleated skirt from the waist to mid-thigh, shorts underneath.
    [L.skirt, SKIRT, put(pleats(0.126, 0.205, 1.0, 0.705, 13), { s: [1, 1, 0.8] })],
    [L.skirt, 'cloth', put(lathe([[0.126, 0.985], [0.13, 1.0], [0.127, 1.017]], 16), { s: [1, 1, 0.8] })],
    [L.skirt, SKIRT, put(lathe([[0.1, 0.71], [0.128, 0.77], [0.13, 0.86], [0.127, 0.98]], 12), { s: [1, 1, 0.78] })],
    // Neck.
    [L.skin, 'skin', put(cyl(0.04, 0.043, 0.13), { p: [0, 1.405, 0] })],
    // Head: rounder, softer jaw.
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.078, 12, 8), { p: [0, 1.462, 0.015], s: [1, 0.95, 1.05] })],
    // Eyes with winged liner, arched brows, rosy cheeks, pink lips.
    [L.eyes, 'dark', put(sphere(0.0115, 8, 6), { p: [0.034, 1.508, 0.095], s: [1.25, 0.8, 0.5] })],
    [L.eyes, 'dark', put(sphere(0.0115, 8, 6), { p: [-0.034, 1.508, 0.095], s: [1.25, 0.8, 0.5] })],
    [L.eyes, 'dark', put(new THREE.BoxGeometry(0.014, 0.0035, 0.005), { p: [0.0485, 1.5125, 0.0885], r: [0, 0.5, 0.45] })],
    [L.eyes, 'dark', put(new THREE.BoxGeometry(0.014, 0.0035, 0.005), { p: [-0.0485, 1.5125, 0.0885], r: [0, -0.5, -0.45] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.032, 0.005, 0.006), { p: [0.036, 1.532, 0.091], r: [0, 0.3, -0.12] })],
    [L.hair, 'hair', put(new THREE.BoxGeometry(0.032, 0.005, 0.006), { p: [-0.036, 1.532, 0.091], r: [0, -0.3, 0.12] })],
    [L.blush, 'skin', put(sphere(0.011, 8, 6), { p: [0.05, 1.479, 0.081], r: [0, 0.6, 0], s: [1.2, 0.65, 0.4] })],
    [L.blush, 'skin', put(sphere(0.011, 8, 6), { p: [-0.05, 1.479, 0.081], r: [0, -0.6, 0], s: [1.2, 0.65, 0.4] })],
    [L.skin, 'skin', put(sphere(0.011, 8, 6), { p: [0, 1.479, 0.101], s: [0.9, 1.15, 1] })],
    [L.lips, 'skin', put(sphere(0.018, 10, 6), { p: [0, 1.445, 0.092], s: [1.25, 0.55, 0.55] })],
    ...ponytail(head),
  ];

  const arm = () => [
    // Long sleeve to the wrist, then the hand.
    [L.top, 'cloth', put(sphere(0.037, 10, 8), { p: [0, -0.006, 0], s: [1, 1, 0.95] })],
    [L.top, 'cloth', put(cyl(0.036, 0.029, 0.54, 8), { p: [0, -0.28, 0] })],
    [L.skin, 'skin', put(cyl(0.026, 0.027, 0.04, 8), { p: [0, -0.555, 0] })],
    [L.skin, 'skin', put(sphere(0.032, 8, 6), { p: [0, -0.585, 0.004], s: [0.75, 1.3, 0.95] })],
  ];

  const leg = () => [
    // Thigh, knee, calf.
    [L.skin, 'skin', put(sphere(0.058, 10, 6), { p: [0, -0.02, 0] })],
    [L.skin, 'skin', put(lathe([[0.04, -0.4], [0.048, -0.3], [0.057, -0.12], [0.058, -0.02]], 10))],
    [L.skin, 'skin', put(lathe([[0.027, -0.7], [0.032, -0.6], [0.042, -0.5], [0.04, -0.41], [0.04, -0.4]], 10))],
    // Crew socks and sneakers with gum soles.
    [L.white, 'cloth', put(cyl(0.032, 0.03, 0.1, 9), { p: [0, -0.72, 0] })],
    [L.white, 'cloth', put(new THREE.CapsuleGeometry(0.036, 0.1, 3, 8), { p: [0, -0.758, 0.03], r: [Math.PI / 2, 0, 0], s: [0.86, 1, 0.82] })],
    [L.sole, 'cloth', put(new THREE.CapsuleGeometry(0.037, 0.1, 3, 8), { p: [0, -0.788, 0.03], r: [Math.PI / 2, 0, 0], s: [0.88, 1, 0.3] })],
  ];

  return {
    body: build(body),
    armL: build(arm()), armR: build(arm()),
    legL: build(leg()), legR: build(leg()),
  };
}

// Hair pulled back from a middle part into a low ponytail that falls down
// the back, with two short face-framing pieces.
function ponytail(head) {
  const [sx, sy, sz] = head.s;
  const y = head.y;
  const out = [];
  // Crown in two halves tipped apart a little, which draws the part.
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', put(sphere(1, 10, 8, side > 0 ? Math.PI / 2 : Math.PI * 1.5, Math.PI, 0, Math.PI * 0.3), {
      p: [side * 0.001, y + 0.004, -0.004], r: [0, 0, -side * 0.025], s: [sx * 1.08, sy * 1.07, sz * 1.08],
    })]);
  }
  // Back of the crown under the halves, so the part shows only in front.
  out.push([L.hair, 'hair', put(sphere(1, 10, 6, Math.PI, Math.PI, 0, Math.PI * 0.32), {
    p: [0, y + 0.004, -0.004], s: [sx * 1.075, sy * 1.065, sz * 1.075],
  })]);
  // Sides and back, sleek, down to the nape; open at the face.
  out.push([L.hair, 'hair', put(sphere(1, 16, 9, Math.PI / 2 + 0.8, Math.PI * 2 - 1.6, Math.PI * 0.28, Math.PI * 0.42), {
    p: [0, y + 0.002, -0.006], s: [sx * 1.09, sy * 1.07, sz * 1.08],
  })]);
  // Gathered hair at the nape and the tie.
  const tie = [0, 1.44, -0.104];
  out.push([L.hair, 'hair', put(sphere(0.03, 10, 6), { p: [0, 1.452, -0.088], s: [1.3, 1, 0.9] })]);
  out.push([L.hairShade, 'hair', put(new THREE.TorusGeometry(0.019, 0.008, 5, 12), { p: tie, r: [Math.PI / 2 + 0.25, 0, 0] })]);
  // The tail: full below the tie, wavy, tapering to a point mid-back.
  const tail = lathe([
    [0.003, -0.4], [0.02, -0.36], [0.034, -0.3], [0.042, -0.24], [0.045, -0.17],
    [0.04, -0.1], [0.032, -0.05], [0.02, -0.012], [0.015, 0],
  ], 12);
  out.push([L.hair, 'hair', put(tail, { p: tie, r: [0.2, 0, 0], s: [1.15, 1, 0.75] })]);
  // A second, shorter lock beside it for volume.
  const lock = lathe([[0.002, -0.3], [0.02, -0.24], [0.027, -0.15], [0.022, -0.06], [0.012, 0]], 10);
  out.push([L.hairShade, 'hair', put(lock, { p: [0.012, tie[1] - 0.02, tie[2] - 0.012], r: [0.24, 0, 0.12], s: [1, 1, 0.75] })]);
  // Face-framing pieces at the temples.
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', put(sphere(1, 10, 8), {
      p: [side * 0.072, 1.49, 0.047], r: [0.1, side * 0.75, side * 0.14], s: [0.022, 0.075, 0.03],
    })]);
  }
  return out;
}
