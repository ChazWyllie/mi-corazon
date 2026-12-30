#!/usr/bin/env bash
# Copies the Rocketbox avatars and clips the specs use into $RB_ROOT/src.
# Reuses a clone at $RB_CLONE if given; otherwise makes a blobless clone and
# downloads only the files needed (about 0.55 GB, not the whole repo).
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
root=${RB_ROOT:-$here/build}
clone=${RB_CLONE:-$root/rocketbox}
if [ ! -d "$clone/.git" ]; then
  git clone --filter=blob:none --no-checkout --depth 1 \
    https://github.com/microsoft/Microsoft-Rocketbox.git "$clone"
fi
avatars="Female_Adult_08 Female_Adult_11 Female_Adult_15 Male_Adult_01 Male_Adult_02 Male_Adult_04 Male_Adult_08"
for a in $avatars; do
  mkdir -p "$root/src/$a"
  dir="Assets/Avatars/Adults/$a"
  { echo "Export/$a.fbx"; git -C "$clone" ls-tree --name-only HEAD "$dir/Textures/" | sed "s|^$dir/||"; } |
  while IFS= read -r f; do
    out="$root/src/$a/$(basename "$f")"
    [ -s "$out" ] || git -C "$clone" show "HEAD:$dir/$f" > "$out"
  done
  echo "$a"
done
for g in f m; do
  for c in "xy/${g}_walk_fast_01" "static/${g}_idle_neutral_01"; do
    out="$root/src/$(basename "$c").fbx"
    [ -s "$out" ] || git -C "$clone" show "HEAD:Assets/Animations/all_animations_max_motextr_$c.max.fbx" > "$out"
    echo "$(basename "$c")"
  done
done
