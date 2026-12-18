// The two of you, as simple stand-in figures for now, and the walking logic.
// She walks to wherever the path was tapped; he follows a step behind and
// comes up beside her when she stops.
import React from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

const SPEED = 2.6; // meters per second
const SIDE_GAP = 0.36; // each one's distance from the path center when side by side

const noop = () => null;

function Person({ height, skin, outfit, children, groupRef, armL, armR }) {
  const body = height * 0.46;
  return (
    <group ref={groupRef}>
      <mesh position={[0, body / 2 + 0.2, 0]} raycast={noop}>
        <capsuleGeometry args={[0.2, body, 4, 10]} />
        <meshStandardMaterial color={outfit} roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0, height - 0.17, 0]} raycast={noop}>
        <sphereGeometry args={[0.17, 14, 10]} />
        <meshStandardMaterial color={skin} roughness={0.7} />
      </mesh>
      <group ref={armL} position={[-0.25, height * 0.72, 0]}>
        <mesh position={[0, -0.24, 0]} raycast={noop}>
          <capsuleGeometry args={[0.055, 0.38, 3, 6]} />
          <meshStandardMaterial color={skin} roughness={0.7} />
        </mesh>
      </group>
      <group ref={armR} position={[0.25, height * 0.72, 0]}>
        <mesh position={[0, -0.24, 0]} raycast={noop}>
          <capsuleGeometry args={[0.055, 0.38, 3, 6]} />
          <meshStandardMaterial color={skin} roughness={0.7} />
        </mesh>
      </group>
      {children}
    </group>
  );
}

// Copper brown, shoulder length: a cap over the top and a fall of hair
// around the back and sides, open at the face.
function HerHair({ head }) {
  return (
    <group position={[0, head, 0]}>
      <mesh raycast={noop}>
        <sphereGeometry args={[0.185, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
        <meshStandardMaterial color="#8a4a2b" roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.06, -0.01]} scale={[1, 1.35, 1]} raycast={noop}>
        <sphereGeometry args={[0.2, 16, 10, Math.PI * 0.83, Math.PI * 1.34, 0.1, Math.PI * 0.62]} />
        <meshStandardMaterial color="#7c4126" roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

// Black curly mushroom top with a low taper fade: curls on top and over
// the forehead, short at the sides.
function HisHair({ head }) {
  const curls = React.useMemo(() => {
    const out = [];
    for (let ring = 0; ring < 3; ring++) {
      const count = [1, 7, 11][ring];
      const theta = [0, 0.55, 1.0][ring];
      for (let i = 0; i < count; i++) {
        const phi = (i / count) * Math.PI * 2 + ring;
        // Lower in the front (fringe), higher at the back.
        const front = Math.max(0, Math.cos(phi - Math.PI / 2));
        const t = theta + front * 0.25 * (ring === 2 ? 1 : 0);
        out.push([
          Math.sin(t) * Math.cos(phi) * 0.19,
          Math.cos(t) * 0.19 + 0.02,
          Math.sin(t) * Math.sin(phi) * 0.19,
        ]);
      }
    }
    return out;
  }, []);
  return (
    <group position={[0, head, 0]}>
      {curls.map((p, i) => (
        <mesh key={i} position={p} raycast={noop}>
          <icosahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial color="#141013" roughness={0.9} flatShading />
        </mesh>
      ))}
    </group>
  );
}

// walk: shared mutable state, read by the camera too.
export function Couple({ walk, path, stations, onArrive, onNearest }) {
  const her = React.useRef();
  const him = React.useRef();
  const herArms = [React.useRef(), React.useRef()];
  const himArms = [React.useRef(), React.useRef()];
  const nearestId = React.useRef(null);
  const f = React.useMemo(() => ({}), []);
  const prev = React.useMemo(() => ({ her: new THREE.Vector3(), him: new THREE.Vector3() }), []);

  useFrame(({ clock }, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const w = walk.current;
    const t = clock.elapsedTime;

    // Her: move along the path toward the target, slowing down at the end.
    const d = w.target - w.s;
    if (Math.abs(d) > 0.005) {
      const speed = Math.min(SPEED, 0.5 + Math.abs(d) * 1.8);
      w.s += Math.sign(d) * Math.min(Math.abs(d), speed * dt);
      w.dir = Math.sign(d);
      w.moving = true;
    } else if (w.moving) {
      w.moving = false;
      const node = w.pendingOpen;
      w.pendingOpen = null;
      if (node) onArrive(node);
    }

    // Him: a step behind while walking, beside her when she stops.
    const himTarget = w.moving ? w.s - w.dir * 0.95 : w.s - 0.05;
    w.him += (himTarget - w.him) * (1 - Math.exp(-dt * (w.moving ? 5 : 2.5)));
    w.lane += ((w.moving ? 0.15 : SIDE_GAP) - w.lane) * (1 - Math.exp(-dt * 3));

    const place = (ref, s, lateral, arms, prevPos, isHer) => {
      path.frameAt(Math.max(0, Math.min(path.endS, s)), f);
      const x = f.x + f.rx * lateral;
      const z = f.z + f.rz * lateral;
      const g = ref.current;
      if (!prevPos.ready) { prevPos.set(x, 0, z); prevPos.ready = true; }
      const dx = x - prevPos.x;
      const dz = z - prevPos.z;
      const moved = Math.hypot(dx, dz);
      let targetYaw = g.rotation.y;
      if (moved > 0.002) {
        targetYaw = Math.atan2(dx, dz);
      } else if (isHer && w.facing != null) {
        targetYaw = w.facing;
      }
      // Turn the short way round.
      let dy = targetYaw - g.rotation.y;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      g.rotation.y += dy * (1 - Math.exp(-dt * 8));
      const step = moved / Math.max(dt, 1e-4) > 0.3;
      const phase = t * 9 + (isHer ? 0 : 1.3);
      g.position.set(x, step ? Math.abs(Math.sin(phase)) * 0.05 : 0, z);
      const swing = step ? Math.sin(phase) * 0.45 : 0;
      arms[0].current.rotation.x += (swing - arms[0].current.rotation.x) * 0.3;
      arms[1].current.rotation.x += (-swing - arms[1].current.rotation.x) * 0.3;
      prevPos.set(x, 0, z);
    };

    // When idle near a station she turns to look at it.
    let near = null;
    let nearD = 2.6;
    for (const st of stations) {
      const dd = Math.abs(st.s - w.s);
      if (dd < nearD) { nearD = dd; near = st; }
    }
    // The camera frames a station only once she has arrived at it.
    const arrived = near && nearD < 1 && !w.moving;
    w.nearSide = arrived ? near.side : 0;
    w.nearKind = arrived ? near.kind : null;
    if (near && !w.moving) {
      path.frameAt(w.s, f);
      w.facing = Math.atan2(near.x - f.x, near.z - f.z);
    } else {
      w.facing = null;
    }

    place(her, w.s, w.lane, herArms, prev.her, true);
    place(him, w.him, -w.lane, himArms, prev.him, false);

    const id = near ? near.id : null;
    if (id !== nearestId.current) {
      nearestId.current = id;
      onNearest(id);
    }
  });

  return (
    <>
      <Person groupRef={her} height={1.6} skin="#c99272" outfit="#9c1c32" armL={herArms[0]} armR={herArms[1]}>
        <HerHair head={1.6 - 0.17} />
      </Person>
      <Person groupRef={him} height={1.76} skin="#b5805d" outfit="#e6dac6" armL={himArms[0]} armR={himArms[1]}>
        <HisHair head={1.76 - 0.17} />
      </Person>
    </>
  );
}
