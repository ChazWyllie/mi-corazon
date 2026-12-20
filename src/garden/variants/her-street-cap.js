// Her on a warm night out: red lace cami, short black lace skirt with a
// silver chain belt, white baseball cap over long dark brown hair, small
// white sneakers.
import { THREE, put, sphere, cyl, lathe, build } from '../kit.js';

const L = {
  skin: '#dca184',
  hair: '#4a2c1e', // dark brown, also the brows
  eyes: '#1b1210',
  lips: '#b52c3d',
  top: '#b3182e', // red lace
  lace: '#d0475a', // scalloped lace hem of the top
  skirt: '#2a2128', // black lace
  skirtLace: '#43343e',
  silver: '#d8d8e0',
  white: '#f7f0e4', // cap, sneakers, eye glints
  under: '#6e6a72', // under the brim
};

// Matte white that shows from both sides (the thin brim).
const CAP = { roughness: 0.8, glow: 0.2, side: 'double' };
const SKIRT = { roughness: 0.75, glow: 0.24, side: 'double' };

export default {
  who: 'her',
  label: 'Street night: red lace top, black mini, white cap, long hair',
  dims: {
    height: 1.63,
    shoulder: [0.148, 1.27],
    hip: [0.068, 0.83],
    handDrop: 0.585,
    armRest: 0.05,
    legs: 'swing',
  },
  build: buildHer,
};

function buildHer() {
  const head = { y: 1.5, s: [0.093, 0.108, 0.102] };

  const body = [
    // Red lace cami, fitted.
    [L.top, 'cloth', put(lathe([
      [0.124, 0.965], [0.121, 1.0], [0.127, 1.08], [0.147, 1.15], [0.138, 1.215],
    ], 16), { s: [1, 1, 0.76] })],
    // Scalloped lace hem at the waist.
    [L.lace, 'knit', put(lathe([[0.132, 0.94], [0.13, 0.975]], 16), { s: [1, 1, 0.78] })],
    // Thin straps over the shoulders.
    ...[1, -1].map((sd) => [L.top, 'cloth', put(new THREE.TorusGeometry(0.1, 0.006, 3, 10, Math.PI), {
      p: [sd * 0.085, 1.215, 0], r: [0, Math.PI / 2, 0], s: [0.92, 1.28, 1],
    })]),
    // Short black lace skirt, a little flared.
    [L.skirt, SKIRT, put(lathe([
      [0.198, 0.7], [0.186, 0.75], [0.166, 0.82], [0.146, 0.89], [0.134, 0.945],
    ], 16), { s: [1, 1, 0.8] })],
    [L.skirtLace, 'knit', put(lathe([[0.206, 0.685], [0.199, 0.725]], 16), { s: [1, 1, 0.8] })],
    // Silver chain belt, slung low, with a dangling end.
    [L.silver, 'silver', put(new THREE.TorusGeometry(0.146, 0.0055, 4, 20), { p: [0, 0.905, 0], r: [Math.PI / 2, 0, 0.09], s: [1, 0.82, 1] })],
    ...[0, 1, 2, 3].map((i) => [L.silver, 'silver', put(sphere(0.008, 6, 4), { p: [-(0.15 + i * 0.007), 0.878 - i * 0.022, 0.03] })]),
    // Shoulders and neck.
    [L.skin, 'skin', put(lathe([[0.135, 1.19], [0.15, 1.25], [0.13, 1.305], [0.07, 1.345], [0.044, 1.36]], 14), { s: [1.05, 1, 0.68] })],
    [L.skin, 'skin', put(cyl(0.04, 0.043, 0.13), { p: [0, 1.405, 0] })],
    // Head: rounder, softer jaw.
    [L.skin, 'skin', put(sphere(1, 14, 10), { p: [0, head.y, 0], s: head.s })],
    [L.skin, 'skin', put(sphere(0.078, 12, 8), { p: [0, 1.462, 0.015], s: [1, 0.95, 1.05] })],
    // Small eyes with a glint, winged liner, arched brows, red lips.
    ...[1, -1].flatMap((sd) => [
      [L.eyes, 'dark', put(sphere(0.0085, 8, 6), { p: [sd * 0.034, 1.508, 0.096], s: [1.3, 0.85, 0.5] })],
      [L.white, CAP, put(sphere(0.0028, 5, 4), { p: [sd * 0.034 + 0.004, 1.511, 0.1] })],
      [L.eyes, 'dark', put(new THREE.BoxGeometry(0.012, 0.003, 0.005), { p: [sd * 0.0465, 1.5115, 0.09], r: [0, sd * 0.5, sd * 0.45] })],
      [L.hair, 'hair', put(new THREE.BoxGeometry(0.03, 0.005, 0.006), { p: [sd * 0.036, 1.531, 0.092], r: [0, sd * 0.3, -sd * 0.12] })],
    ]),
    [L.skin, 'skin', put(sphere(0.011, 8, 6), { p: [0, 1.479, 0.101], s: [0.9, 1.15, 1] })],
    [L.lips, 'skin', put(sphere(0.018, 10, 6), { p: [0, 1.445, 0.092], s: [1.25, 0.55, 0.55] })],
    ...herCap(head),
    ...herHair(head),
  ];

  const arm = () => [
    [L.skin, 'skin', put(sphere(0.037, 10, 8))],
    [L.skin, 'skin', put(cyl(0.036, 0.028, 0.53, 8), { p: [0, -0.29, 0] })],
    [L.skin, 'skin', put(sphere(0.032, 8, 6), { p: [0, -0.585, 0.004], s: [0.75, 1.3, 0.95] })],
  ];

  // Bare legs from the hip pivot down, then a small white sneaker.
  const leg = () => [
    [L.skin, 'skin', put(lathe([
      [0.026, -0.79], [0.031, -0.74], [0.039, -0.63], [0.04, -0.54], [0.035, -0.46],
      [0.044, -0.41], [0.055, -0.26], [0.06, -0.1], [0.06, 0.0], [0.045, 0.045],
    ], 10))],
    [L.white, CAP, put(new THREE.CapsuleGeometry(0.035, 0.11, 3, 8), { p: [0, -0.802, 0.035], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.8] })],
  ];

  return {
    body: build(body),
    armL: build(arm()), armR: build(arm()),
    legL: build(leg()), legR: build(leg()),
  };
}

// White baseball cap: a low crown, a curved brim, a button on top.
function herCap(head) {
  const y = head.y + 0.052;
  const at = { p: [0, y, -0.014], r: [0.09, 0, 0] };
  return [
    [L.white, CAP, put(sphere(1, 16, 7, 0, Math.PI * 2, 0, Math.PI / 2), { ...at, s: [0.113, 0.088, 0.118] })],
    [L.white, CAP, put(sphere(0.009, 6, 4), { p: [0, y + 0.087, -0.018] })],
    [L.white, CAP, put(lathe([[0.11, 0], [0.0, 0.016]], 12, -Math.PI / 2, Math.PI), { ...at, s: [1, 1, 1.8] })],
    [L.under, 'cloth', put(lathe([[0.108, -0.003], [0.0, 0.013]], 12, -Math.PI / 2, Math.PI), { ...at, s: [1, 1, 1.78] })],
  ];
}

// Long hair falling from under the cap: sides over the ears, a curtain to
// the shoulders open at the face, a long back to mid back, front layers.
function herHair(head) {
  const [sx, sy, sz] = head.s;
  const y = head.y;
  const out = [];
  out.push([L.hair, 'hair', put(sphere(1, 16, 8, Math.PI / 2 + 0.75, Math.PI * 2 - 1.5, Math.PI * 0.3, Math.PI * 0.34), {
    p: [0, y + 0.002, -0.006], s: [sx * 1.13, sy * 1.08, sz * 1.12],
  })]);
  const gap = 0.62;
  out.push([L.hair, 'hair', put(lathe([
    [0.128, 1.2], [0.142, 1.25], [0.131, 1.3], [0.118, 1.35], [0.114, 1.42], [0.113, 1.48], [0.106, 1.54],
  ], 18, gap, Math.PI * 2 - gap * 2), { p: [0, 0, -0.012], s: [1.02, 1, 0.98] })]);
  // The long back, down past the shoulder blades.
  const b = 1.15;
  out.push([L.hair, 'hair', put(lathe([
    [0.112, 0.99], [0.126, 1.04], [0.136, 1.12], [0.146, 1.2], [0.146, 1.27], [0.136, 1.32],
  ], 12, Math.PI - b, b * 2), { p: [0, 0, -0.014], s: [1, 1, 0.95] })]);
  for (const side of [1, -1]) {
    out.push([L.hair, 'hair', put(sphere(1, 10, 8), {
      p: [side * 0.074, 1.47, 0.05], r: [0.1, side * 0.75, side * 0.14], s: [0.028, 0.086, 0.036],
    })]);
  }
  return out;
}
