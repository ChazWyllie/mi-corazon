// Realistic people: a rigged glTF model per look (see ./people/), played
// with motion-capture walk and idle clips. The mesh and skeleton come from
// the Microsoft Rocketbox library (MIT, see ./people/LICENSE.md).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const cache = new Map();

export function loadModel(url) {
  if (!cache.has(url)) {
    const p = new GLTFLoader().loadAsync(url);
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return cache.get(url);
}

const noHit = () => null;
const GLOW = 0.16;

// GLTFLoader turns spaces in node names into underscores.
const boneName = (n) => `Bip01_${n.replace(/ /g, '_')}`;

// One playable figure from a loaded model. A model is used by one figure at
// a time (the garden shows each look once).
export function makeRig(gltf, look) {
  const scene = gltf.scene;
  const avatar = scene.getObjectByName('Avatar') || scene;
  const info = avatar.userData || {};
  scene.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    o.raycast = noHit;
    const m = o.material;
    if (/opacity/i.test(m.name)) {
      // Hair and lashes: cut out, not blended, so they sort correctly.
      m.transparent = false;
      m.alphaTest = 0.45;
      m.alphaToCoverage = true;
      m.side = THREE.DoubleSide;
      m.depthWrite = true;
    }
    // A little of their own color glows, like the low-poly figures, so
    // they still read at night away from any lantern.
    if (m.map) {
      m.emissiveMap = m.map;
      m.emissive = new THREE.Color(GLOW, GLOW, GLOW);
    }
  });
  const scale = look.height && info.height ? look.height / info.height : 1;
  scene.scale.setScalar(scale);

  const mixer = new THREE.AnimationMixer(scene);
  const clip = (n) => gltf.animations.find((c) => c.name === n);
  const walk = mixer.clipAction(clip('walk'));
  const idle = mixer.clipAction(clip('idle'));
  walk.play();
  idle.play();
  walk.setEffectiveWeight(0);
  idle.setEffectiveWeight(1);
  idle.time = Math.random() * clip('idle').duration;

  const bone = (n) => scene.getObjectByName(boneName(n));
  const arm = (s) => [bone(`${s} UpperArm`), bone(`${s} Forearm`), bone(`${s} Hand`)];
  return {
    scene,
    mixer,
    walk,
    idle,
    arms: { L: arm('L'), R: arm('R') },
    // Clip speed in the scene's units, after scaling.
    walkSpeed: (info.walkSpeed || 1.5) * scale,
    height: (info.height || 1.7) * scale,
  };
}

// Blend walk and idle by how much the figure is stepping (0..1) and match
// the stride to its real speed so the feet do not slide.
export function stepRig(rig, step, speed, dt) {
  const w = Math.min(1, Math.max(0, step));
  rig.walk.setEffectiveWeight(w);
  rig.idle.setEffectiveWeight(1 - w);
  rig.walk.timeScale = Math.min(1.35, Math.max(0.55, speed / rig.walkSpeed));
  rig.mixer.update(dt);
}

const _s = new THREE.Vector3();
const _e = new THREE.Vector3();
const _h = new THREE.Vector3();
const _d = new THREE.Vector3();
const _p = new THREE.Vector3();
const _goal = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _qd = new THREE.Quaternion();
const _qw = new THREE.Quaternion();
const _qp = new THREE.Quaternion();
const _id = new THREE.Quaternion();

// Turn `bone` (in world space) so the direction `from` points along `to`,
// by `k` of the way.
function aim(bone, from, to, k) {
  _qd.setFromUnitVectors(from.normalize(), to.normalize());
  _q.slerpQuaternions(_id, _qd, k);
  bone.getWorldQuaternion(_qw);
  bone.parent.getWorldQuaternion(_qp);
  _qw.premultiply(_q);
  bone.quaternion.copy(_qp.invert().multiply(_qw));
  bone.updateMatrixWorld(true);
}

// Two-bone reach: bend the upper arm and forearm so the hand meets
// `target` (world), with the elbow pushed toward `pole` (a world direction).
// Returns the lowest height this hand could meet `target` at with the arm
// nearly straight, so the caller can pick a height both hands reach.
export function reach(rig, side, target, pole, k) {
  const [upper, fore, hand] = rig.arms[side];
  if (!upper || !fore || !hand) return 0;
  upper.getWorldPosition(_s);
  fore.getWorldPosition(_e);
  hand.getWorldPosition(_h);
  const a = _s.distanceTo(_e);
  const b = _e.distanceTo(_h);
  const across = Math.hypot(target.x - _s.x, target.z - _s.z);
  const lowest = _s.y - Math.sqrt(Math.max(0, (0.95 * (a + b)) ** 2 - across * across));
  if (k <= 0.001) return lowest;
  _d.subVectors(target, _s);
  const dist = Math.min(a + b - 1e-3, Math.max(Math.abs(a - b) + 1e-3, _d.length()));
  _d.normalize();
  const cosA = (a * a + dist * dist - b * b) / (2 * a * dist);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  _p.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize();
  _goal.copy(_s).addScaledVector(_d, a * cosA).addScaledVector(_p, a * sinA);
  aim(upper, _e.clone().sub(_s), _goal.clone().sub(_s), k);
  fore.getWorldPosition(_e);
  hand.getWorldPosition(_h);
  _goal.copy(_s).addScaledVector(_d, dist);
  aim(fore, _h.clone().sub(_e), _goal.clone().sub(_e), k);
  return lowest;
}
