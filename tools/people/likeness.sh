#!/usr/bin/env bash
# Paints a look's face from its photo (tools/people/faces/<id>.json) and
# writes tools/people/faces/<id>/, which build.sh then uses.
# PYTHON: a Python with bpy (as for build.sh). FACE_PYTHON: a Python with
# mediapipe, scipy, pillow and numpy (Python 3.12 works).
# usage: tools/people/likeness.sh <id> [...]
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
root=${RB_ROOT:-$here/build}
mkdir -p "$root/work"
for id in "$@"; do
  dump=$root/work/$id-mesh.npz
  RB_DUMP=$dump "${PYTHON:-python3}" -I "$here/make.py" "$here/specs/$id.json" /dev/null | grep -E "^dumped|Error|Traceback" || true
  rm -f "$here/faces/$id/head.jpg"
  log=$root/work/$id-face.log
  if ! "${FACE_PYTHON:-python3}" -I "$here/face.py" "$here/faces/$id.json" "$dump" "$here/faces/$id" > "$log" 2>&1; then
    grep -v -E "^INFO|^(W|I)0000" "$log" | tail -20 >&2
  fi
  grep '^{' "$log" || true
  [ -s "$here/faces/$id/head.jpg" ] || { echo "likeness failed: $id" >&2; exit 1; }
done
