// Third-person camera that follows her from behind, along the path's
// forward direction. Dragging turns it around her; it eases back behind
// her once she walks again. When she stops at a station it swings a little
// to the other side so she and the station are both in view, which matters
// on a tall phone screen where the view is narrow side to side.
import React from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

const BACK = 7.6;
const UP = 4.3;
const AHEAD = 4;
const FRAME_ANGLE = 0.3; // radians to swing when framing a station
const USER_HOLD = 4; // seconds a manual drag wins over auto framing

export function CameraRig({ walk, path }) {
  const { camera, size } = useThree();

  // Tall screens see little side to side, so widen the vertical view.
  React.useEffect(() => {
    const aspect = size.width / size.height;
    camera.fov = aspect < 0.7 ? 66 : aspect < 1 ? 60 : 52;
    camera.updateProjectionMatrix();
  }, [camera, size]);
  const f = React.useMemo(() => ({}), []);
  const fa = React.useMemo(() => ({}), []);
  const fb = React.useMemo(() => ({}), []);
  const look = React.useMemo(() => new THREE.Vector3(), []);
  const desired = React.useMemo(() => new THREE.Vector3(), []);
  const ready = React.useRef(false);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const w = walk.current;
    if (w.dragging) w.lastDrag = performance.now();
    const userHolds = performance.now() - (w.lastDrag || -1e9) < USER_HOLD * 1000;
    if (!w.dragging) {
      if (w.moving) {
        w.orbit *= Math.exp(-dt * 1.5);
      } else if (!userHolds) {
        const goal = -w.nearSide * FRAME_ANGLE;
        w.orbit += (goal - w.orbit) * (1 - Math.exp(-dt * 1.4));
      }
    }
    path.frameAt(Math.max(0, w.s), f);
    // Aim along where the path heads over the next meters (a chord), not
    // the direction at her feet, so bends ahead stay in view.
    path.frameAt(Math.max(0, w.s - 3), fa);
    path.frameAt(Math.min(path.endS, w.s + 7), fb);
    let hx = fb.x - fa.x;
    let hz = fb.z - fa.z;
    const hl = Math.hypot(hx, hz) || 1;
    hx /= hl; hz /= hl;
    const rx = -hz;
    const rz = hx;
    const cos = Math.cos(w.orbit);
    const sin = Math.sin(w.orbit);
    // Behind her, turned by the drag angle.
    const bx = -hx * cos + rx * sin;
    const bz = -hz * cos + rz * sin;
    const zoom = w.zoom;
    desired.set(f.x + bx * BACK * zoom, UP * (0.6 + 0.4 * zoom), f.z + bz * BACK * zoom);
    const lx = f.x - bx * AHEAD;
    const lz = f.z - bz * AHEAD;
    if (!ready.current) {
      camera.position.copy(desired);
      look.set(lx, 1.1, lz);
      ready.current = true;
    }
    const k = 1 - Math.exp(-dt * 3.2);
    camera.position.lerp(desired, k);
    look.x += (lx - look.x) * k;
    const lookY = w.nearKind === 'heart' && !w.moving ? 2.6 : 1.1;
    look.y += (lookY - look.y) * k;
    look.z += (lz - look.z) * k;
    camera.lookAt(look);
  });
  return null;
}
