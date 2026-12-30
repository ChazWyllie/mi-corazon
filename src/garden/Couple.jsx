// The two of you and the walking logic. She walks to wherever the path was
// tapped; he follows a step behind. When she stops they stand side by side,
// face what she is looking at, and hold hands.
import React from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { glowTexture } from './textures.js';
import { makeRig, stepRig, reach as reachHand } from './people.js';

const SPEED = 2.6; // meters per second
const REAL_SPEED = 1.6; // realistic people walk at a real pace
const WALK_LANE = 0.15; // each one's distance from the path center while walking
const PAIR_GAP = 0.33; // each one's distance from the middle when standing together
const REAL_GAP = 0.27; // the same for realistic people, who stand closer
const LIGHT = 5; // the warm light that follows realistic people
const FACE_TURN = 0.6; // how far they turn toward a station, 1 = fully

const noop = () => null;
const HAND = { her: new THREE.Vector3(), him: new THREE.Vector3(), pole: new THREE.Vector3() };
const ease = (k) => k * k * (3 - 2 * k);
const turn = (from, to, k) => {
  const d = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + d * k;
};

function Parts({ list }) {
  return list.map(({ geo, mat }, i) => (
    <mesh key={i} geometry={geo} material={mat} raycast={noop} />
  ));
}

// Inner arm angle that brings each hand halfway across the gap between
// their shoulders when they stand together.
function reachFor(own, other, pairGap) {
  const gap = 2 * pairGap - own.shoulder[0] - other.shoulder[0];
  return Math.asin(Math.min(0.9, (gap / 2 + 0.005) / own.handDrop));
}

export function Figure({ parts, dims, refs }) {
  const [sx, sy] = dims.shoulder;
  const [hx, hy] = dims.hip;
  const shadow = React.useMemo(() => new THREE.MeshBasicMaterial({
    color: '#000000', map: glowTexture(), transparent: true, opacity: 0.5, depthWrite: false,
  }), []);
  return (
    <group ref={refs.root}>
      <Parts list={parts.body} />
      <group ref={refs.armL} position={[-sx, sy, 0]} rotation={[0, 0, -dims.armRest]}><Parts list={parts.armL} /></group>
      <group ref={refs.armR} position={[sx, sy, 0]} rotation={[0, 0, dims.armRest]}><Parts list={parts.armR} /></group>
      <group ref={refs.legL} position={[-hx, hy, 0]}><Parts list={parts.legL} /></group>
      <group ref={refs.legR} position={[hx, hy, 0]}><Parts list={parts.legR} /></group>
      <mesh ref={refs.shadow} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} material={shadow} raycast={noop} renderOrder={-1}>
        <planeGeometry args={[0.95, 0.95]} />
      </mesh>
    </group>
  );
}

// A realistic person: the rigged model plus the same blob shadow.
export function RealFigure({ rig, refs }) {
  const shadow = React.useMemo(() => new THREE.MeshBasicMaterial({
    color: '#000000', map: glowTexture(), transparent: true, opacity: 0.5, depthWrite: false,
  }), []);
  return (
    <group ref={refs.root}>
      <primitive object={rig.scene} />
      <mesh ref={refs.shadow} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} material={shadow} raycast={noop} renderOrder={-1}>
        <planeGeometry args={[0.95, 0.95]} />
      </mesh>
    </group>
  );
}

// Sizes the hand-holding math needs, for a realistic look.
function realDims(rig) {
  const h = rig.height;
  return { height: h, shoulder: [0.11 * h, 0.82 * h], handDrop: 0.36 * h };
}

export const useFigureRefs = () => ({
  root: React.useRef(), armL: React.useRef(), armR: React.useRef(),
  legL: React.useRef(), legR: React.useRef(), shadow: React.useRef(),
});

// walk: shared mutable state, read by the camera too. her and him are looks
// from ./variants/.
export function Couple({ walk, path, stations, onArrive, onNearest, her: herLook, him: himLook }) {
  const herParts = React.useMemo(() => (herLook.build ? herLook.build() : null), [herLook]);
  const himParts = React.useMemo(() => (himLook.build ? himLook.build() : null), [himLook]);
  const herRig = React.useMemo(() => (herLook.gltf ? makeRig(herLook.gltf, herLook) : null), [herLook]);
  const himRig = React.useMemo(() => (himLook.gltf ? makeRig(himLook.gltf, himLook) : null), [himLook]);
  React.useEffect(() => () => { herRig?.mixer.stopAllAction(); himRig?.mixer.stopAllAction(); }, [herRig, himRig]);
  const HER = React.useMemo(() => (herRig ? realDims(herRig) : herLook.dims), [herRig, herLook]);
  const HIM = React.useMemo(() => (himRig ? realDims(himRig) : himLook.dims), [himRig, himLook]);
  const real = Boolean(herRig || himRig);
  const maxSpeed = real ? REAL_SPEED : SPEED;
  const gap = real ? REAL_GAP : PAIR_GAP;
  const REACH = React.useMemo(() => ({ her: reachFor(HER, HIM, gap), him: reachFor(HIM, HER, gap) }), [HER, HIM, gap]);
  const glow = React.useRef();
  const her = useFigureRefs();
  const him = useFigureRefs();
  const nearestId = React.useRef(null);
  const f = React.useMemo(() => ({}), []);
  const fh = React.useMemo(() => ({}), []);
  // pair: 0 walking, 1 standing together. side: which side she stands on.
  const st = React.useMemo(() => ({
    pair: 1, side: 1, face: null, wasMoving: true, handY: 0.85, need: { her: 0, him: 0 },
    her: { x: 0, z: 0, ready: false, step: 0, hold: 0 },
    him: { x: 0, z: 0, ready: false, step: 0, hold: 0 },
  }), []);

  useFrame(({ clock }, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const w = walk.current;
    const t = clock.elapsedTime;

    // Her: move along the path toward the target, slowing down at the end.
    const d = w.target - w.s;
    if (Math.abs(d) > 0.005) {
      const speed = Math.min(maxSpeed, 0.5 + Math.abs(d) * 1.8);
      w.s += Math.sign(d) * Math.min(Math.abs(d), speed * dt);
      w.dir = Math.sign(d);
      w.moving = true;
    } else if (w.moving) {
      w.moving = false;
      const node = w.pendingOpen;
      w.pendingOpen = null;
      if (node) onArrive(node);
    }

    // Him: a step behind while walking, level with her when she stops.
    // He never steps backward to make room: he waits until she is ahead.
    let dh = (w.moving ? w.s - w.dir * 0.95 : w.s) - w.him;
    if (w.moving && dh * w.dir < 0) dh = 0;
    w.him += dh * (1 - Math.exp(-dt * (w.moving ? 5 : 2.5)));

    // When idle near a station she turns to look at it.
    let near = null;
    let nearD = 2.6;
    for (const s of stations) {
      const dd = Math.abs(s.s - w.s);
      if (dd < nearD) { nearD = dd; near = s; }
    }
    // The camera frames a station only once she has arrived at it.
    const arrived = near && nearD < 1 && !w.moving;
    w.nearSide = arrived ? near.side : 0;
    w.nearKind = arrived ? near.kind : null;
    path.frameAt(Math.max(0, Math.min(path.endS, w.s)), f);
    if (near && !w.moving) {
      w.facing = Math.atan2(near.x - f.x, near.z - f.z);
    } else {
      w.facing = null;
    }

    // Where each would be while walking: on the path, a little apart.
    const herWX = f.x + f.rx * WALK_LANE;
    const herWZ = f.z + f.rz * WALK_LANE;
    path.frameAt(Math.max(0, Math.min(path.endS, w.him)), fh);
    const himWX = fh.x - fh.rx * WALK_LANE;
    const himWZ = fh.z - fh.rz * WALK_LANE;

    // The way they face when standing together. At a station they turn
    // most of the way toward it, not all the way, so the camera behind
    // them still sees both of them side by side.
    const ahead = Math.atan2(f.tx * w.dir, f.tz * w.dir);
    const faceGoal = w.facing != null ? turn(Math.atan2(f.tx, f.tz), w.facing, FACE_TURN) : ahead;
    if (st.face == null) st.face = faceGoal;
    if (!w.moving) st.face = turn(st.face, faceGoal, 1 - Math.exp(-dt * 4));
    // Each figure's local +x in the world when facing st.face.
    const ox = Math.cos(st.face);
    const oz = -Math.sin(st.face);
    if (!w.moving && st.wasMoving) {
      // Keep her on the side she is already on, so nobody walks round.
      st.side = Math.sign((herWX - himWX) * ox + (herWZ - himWZ) * oz) || 1;
    }
    st.wasMoving = w.moving;
    st.pair += ((w.moving ? 0 : 1) - st.pair) * (1 - Math.exp(-dt * (w.moving ? 6 : 2.2)));
    const k = ease(Math.min(1, st.pair));

    const herX = herWX + (f.x + ox * gap * st.side - herWX) * k;
    const herZ = herWZ + (f.z + oz * gap * st.side - herWZ) * k;
    const himX = himWX + (f.x - ox * gap * st.side - himWX) * k;
    const himZ = himWZ + (f.z - oz * gap * st.side - himWZ) * k;

    // Hands meet once they stand together. Her inner hand is the one
    // toward him.
    const holding = !w.moving && st.pair > 0.75 ? 1 : 0;
    st.her.hold += (holding - st.her.hold) * (1 - Math.exp(-dt * (holding ? 3 : 10)));
    st.him.hold = st.her.hold;

    // Realistic hands meet a little in front of the point between them.
    const fwdX = Math.sin(st.face);
    const fwdZ = Math.cos(st.face);
    // As low as both arms allow (from last frame), never below a relaxed hand.
    const handGoal = Math.max(0.47 * Math.min(HER.height, HIM.height), Math.max(st.need.her, st.need.him) + 0.015);
    st.handY += (handGoal - st.handY) * (1 - Math.exp(-dt * 6));
    const handY = st.handY;
    const midX = (herX + himX) / 2 + fwdX * 0.07;
    const midZ = (herZ + himZ) / 2 + fwdZ * 0.07;
    const apart = Math.hypot(herX - himX, herZ - himZ) || 1;
    const towardHerX = (herX - himX) / apart;
    const towardHerZ = (herZ - himZ) / apart;
    HAND.her.set(midX + towardHerX * 0.025, handY, midZ + towardHerZ * 0.025);
    HAND.him.set(midX - towardHerX * 0.025, handY, midZ - towardHerZ * 0.025);
    HAND.pole.set(-fwdX, -0.35, -fwdZ);
    // A warm light that walks with them, a little behind (camera side).
    if (glow.current) {
      const back = w.moving ? -w.dir : -1;
      glow.current.position.set(midX + f.tx * back * 1.3, 2.4, midZ + f.tz * back * 1.3);
    }

    animate(her, st.her, herX, herZ, w.moving ? ahead : st.face, w.moving, true);
    animate(him, st.him, himX, himZ, st.face, null, false);

    function animate(refs, s, x, z, restYaw, forceStep, isHer) {
      const g = refs.root.current;
      if (!s.ready) { s.x = x; s.z = z; s.ready = true; g.rotation.y = restYaw; }
      const dx = x - s.x;
      const dz = z - s.z;
      const speed = Math.hypot(dx, dz) / Math.max(dt, 1e-4);
      const stepping = forceStep != null ? forceStep : speed > 0.35;
      // Face the way they walk; when still, face the shared direction.
      const yawGoal = stepping && speed > 0.05 && !isHer ? Math.atan2(dx, dz) : restYaw;
      g.rotation.y = turn(g.rotation.y, yawGoal, 1 - Math.exp(-dt * 8));
      s.step += ((stepping ? 1 : 0) - s.step) * (1 - Math.exp(-dt * 8));
      const rig = isHer ? herRig : himRig;
      if (rig) {
        g.position.set(x, 0, z);
        s.x = x; s.z = z;
        s.v = (s.v || 0) + (speed - (s.v || 0)) * (1 - Math.exp(-dt * 10));
        stepRig(rig, s.step, s.v, dt);
        g.updateMatrixWorld(true);
        // Her inner hand is the one toward him: her right when she stands
        // on the +x side, his left then.
        const side = (st.side > 0) === isHer ? 'R' : 'L';
        st.need[isHer ? 'her' : 'him'] = reachHand(rig, side, isHer ? HAND.her : HAND.him, HAND.pole, ease(s.hold));
        return;
      }
      const phase = t * 9 + (isHer ? 0 : 1.3);
      const bob = Math.abs(Math.sin(phase)) * 0.045 * s.step;
      g.position.set(x, bob, z);
      refs.shadow.current.position.y = 0.015 - bob;
      s.x = x; s.z = z;

      const swing = Math.sin(phase) * s.step;
      const dims = isHer ? HER : HIM;
      const inner = (st.side > 0) === isHer ? refs.armL.current : refs.armR.current;
      const innerSign = inner === refs.armL.current ? -1 : 1;
      const reach = isHer ? REACH.her : REACH.him;
      for (const [arm, sign, dir] of [[refs.armL.current, -1, 1], [refs.armR.current, 1, -1]]) {
        const h = arm === inner ? s.hold : 0;
        const restZ = sign * dims.armRest;
        arm.rotation.z = restZ + (innerSign * reach - restZ) * h;
        arm.rotation.x = swing * 0.45 * dir * (1 - h) - 0.12 * h;
      }
      if (dims.legs === 'slide') {
        // Feet peek out from under a long skirt, a little sway at the hips.
        refs.legL.current.position.z = Math.sin(phase) * 0.11 * s.step;
        refs.legR.current.position.z = -Math.sin(phase) * 0.11 * s.step;
        g.rotation.z = Math.sin(phase) * 0.025 * s.step;
      } else {
        refs.legL.current.rotation.x = -swing * 0.5;
        refs.legR.current.rotation.x = swing * 0.5;
        g.rotation.z = Math.sin(phase) * 0.012 * s.step;
      }
    }

    const id = near ? near.id : null;
    if (id !== nearestId.current) {
      nearestId.current = id;
      onNearest(id);
    }
  });

  return (
    <>
      {herRig ? <RealFigure rig={herRig} refs={her} /> : <Figure parts={herParts} dims={HER} refs={her} />}
      {himRig ? <RealFigure rig={himRig} refs={him} /> : <Figure parts={himParts} dims={HIM} refs={him} />}
      {real && <pointLight ref={glow} color="#ffd3a1" intensity={LIGHT} distance={7} decay={1.6} />}
    </>
  );
}
