#!/usr/bin/env bash
# Builds every spec (or the ones named) into src/garden/people/<id>.glb.
# Needs Python 3.13 with: pip install bpy==5.3.1 pillow numpy
# usage: tools/people/build.sh [id ...]   (PYTHON=path/to/python to pick one)
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
out=$here/../../src/garden/people
py=${PYTHON:-python3}
ids=("$@")
[ ${#ids[@]} -gt 0 ] || ids=($(cd "$here/specs" && ls *.json | sed 's/\.json$//'))
for id in "${ids[@]}"; do
  "$py" -I "$here/make.py" "$here/specs/$id.json" "$out/$id.glb" | grep -E "^wrote|Error|Traceback" || true
  [ -s "$out/$id.glb" ] || { echo "build failed: $id" >&2; exit 1; }
done
