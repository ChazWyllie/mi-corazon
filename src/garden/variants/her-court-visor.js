// Her on the court, sporty take: black tank top, white pleated tennis skirt,
// white visor, white socks and sneakers with gum soles, wristband, copper
// brown shoulder-length hair with a middle part and face-framing layers.
import { THREE, put, sphere, cyl, lathe, build } from '../kit.js';

const L = {
  skin: '#dca184',
  blush: '#dd9a87',
  hair: '#7a3f26', // copper brown
  hairShade: '#5a2c1a', // inner hair, brows
  eyes: '#1b1210',
  lips: '#c2485b',
  top: '#2a2731', // black tank, lifted a little for the night light
  white: '#efe6da', // skirt, visor, socks, sneakers (warm, reads white at night)
  sole: '#b0835a', // gum sole
};

// Pleats read as soft facets; double sided so the inside shows from below.
const SKIRT = { roughness: 0.85, glow: 0.14, side: 'double' };

export default {
  who: 'her',
  label: 'Court day: black tank, white skirt, visor, copper hair',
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
    // Fitted tank top with a wide scoop neck; shoulders and neck bare.
    [L.top, 'cloth', put(lathe([
      [0.116, 0.95], [0.112, 1.0], [0.118, 1.05], [0.138, 1.13], [0.146, 1.19],
      [0.152, 1.245], [0.141, 1.288], [0.129, 1.302],
    ], 16), { s: [1.04, 1, 0.72] })],
    [L.skin, 'skin', put(lathe([[0.118, 1.24], [0.131, 1.28], [0.126, 1.305], [0.07, 1.345], [0.044, 1.36]], 14), { s: [1.03, 1, 0.68] })],
    // White pleated skirt from the waist to mid-thigh, shorts underneath.
    [L.white, SKIRT, put(pleats(0.126, 0.205, 1.0, 0.705, 13), { s: [1, 1, 0.8] })],
    [L.white, SKIRT, put(lathe([[0.1, 0.71], [0.128, 0.77], [0.13, 0.86], [0.127, 0.98]], 12), { s: [1, 1, 0.78] })],
    [L.white, 'cloth', put(lathe([[0.126, 0.985], [0.13, 1.0], [0.127, 1.017]], 16), { s: [1, 1, 0.8] })],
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
    [L.hairShade, 'hair', put(new THREE.BoxGeometry(0.032, 0.005, 0.006), { p: [0.036, 1.532, 0.091], r: [0, 0.3, -0.12] })],
    [L.hairShade, 'hair', put(new THREE.BoxGeometry(0.032, 0.005, 0.006), { p: [-0.036, 1.532, 0.091], r: [0, -0.3, 0.12] })],
    [L.blush, 'skin', put(sphere(0.011, 8, 6), { p: [0.05, 1.479, 0.081], r: [0, 0.6, 0], s: [1.2, 0.65, 0.4] })],
    [L.blush, 'skin', put(sphere(0.011, 8, 6), { p: [-0.05, 1.479, 0.081], r: [0, -0.6, 0], s: [1.2, 0.65, 0.4] })],
    [L.skin, 'skin', put(sphere(0.011, 8, 6), { p: [0, 1.479, 0.101], s: [0.9, 1.15, 1] })],
    [L.lips, 'skin', put(sphere(0.018, 10, 6), { p: [0, 1.445, 0.092], s: [1.25, 0.55, 0.55] })],
    ...herHair(head),
    ...visor(),
  ];

  const arm = (band) => [
    [L.skin, 'skin', put(sphere(0.037, 10, 8))],
    [L.skin, 'skin', put(cyl(0.036, 0.028, 0.53, 8), { p: [0, -0.29, 0] })],
    [L.skin, 'skin', put(sphere(0.032, 8, 6), { p: [0, -0.585, 0.004], s: [0.75, 1.3, 0.95] })],
    ...(band ? [[L.white, 'cloth', put(cyl(0.033, 0.033, 0.045, 10), { p: [0, -0.525, 0] })]] : []),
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
    armL: build(arm(false)), armR: build(arm(true)),
    legL: build(leg()), legR: build(leg()),
  };
}

// White visor: a band around the head over the hair, and a brim in front.
function visor() {
  const out = [];
  out.push([L.white, 'cloth', put(cyl(0.95, 1, 0.028, 18), { p: [0, 1.556, -0.004], r: [0.05, 0, 0], s: [0.098, 1, 0.107] })]);
  out.push([L.white, 'cloth', put(new THREE.CylinderGeometry(0.1, 0.1, 0.009, 12, 1, false, -Math.PI / 2, Math.PI), {
    p: [0, 1.549, 0.035], r: [0.22, 0, 0], s: [0.8, 1, 1.33],
  })]);
  return out;
}

// Shoulder length with a middle part and face-framing curtain layers.
function herHair(head) {
  const [sx, sy, sz] = head.s;
  const y = head.y;
  const out = [];
  // Crown in two halves tipped apart a little, which draws the part.
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', put(sphere(1, 10, 8, side > 0 ? Math.PI / 2 : Math.PI * 1.5, Math.PI, 0, Math.PI * 0.3), {
      p: [side * 0.001, y + 0.004, -0.004], r: [0, 0, -side * 0.02], s: [sx * 1.1, sy * 1.08, sz * 1.1],
    })]);
  }
  // Back of the crown under the halves, so the part shows only in front.
  out.push([L.hair, 'hair', put(sphere(1, 10, 6, Math.PI, Math.PI, 0, Math.PI * 0.32), {
    p: [0, y + 0.004, -0.004], s: [sx * 1.095, sy * 1.075, sz * 1.095],
  })]);
  // Sides and back over the ears, open at the face.
  out.push([L.hair, 'hair', put(sphere(1, 16, 8, Math.PI / 2 + 0.75, Math.PI * 2 - 1.5, Math.PI * 0.28, Math.PI * 0.32), {
    p: [0, y + 0.002, -0.006], s: [sx * 1.12, sy * 1.08, sz * 1.1],
  })]);
  // The fall to the shoulders, with a soft flip at the ends.
  const gap = 0.62;
  const fall = lathe([
    [0.142, 1.255], [0.13, 1.29], [0.117, 1.35], [0.113, 1.42], [0.112, 1.48], [0.104, 1.53],
  ], 18, gap, Math.PI * 2 - gap * 2);
  out.push([L.hair, 'hair', put(fall, { p: [0, 0, -0.012], s: [1.02, 1, 0.98] })]);
  const inner = lathe([
    [0.132, 1.255], [0.121, 1.29], [0.108, 1.35], [0.104, 1.42], [0.104, 1.48], [0.097, 1.53],
  ], 18, gap, Math.PI * 2 - gap * 2);
  out.push([L.hairShade, 'hair', put(inner, { p: [0, 0, -0.012], s: [1.02, 1, 0.98] })]);
  // Curtain layers from the part down past the cheeks.
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', put(sphere(1, 10, 8), {
      p: [side * 0.07, 1.49, 0.05], r: [0.1, side * 0.75, side * 0.14], s: [0.028, 0.1, 0.036],
    })]);
  }
  return out;
}
