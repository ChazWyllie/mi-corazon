# Building the realistic people

The `.glb` files in `src/garden/people/` are built from Microsoft
Rocketbox avatars (MIT, see `src/garden/people/LICENSE.md`) by `make.py`,
which runs inside Blender's Python module. Each spec in `specs/` is one look;
its name is the look's id.

```bash
python3.13 -m venv ~/bpyenv && ~/bpyenv/bin/pip install bpy==5.3.1 pillow numpy
tools/people/fetch.sh
PYTHON=~/bpyenv/bin/python tools/people/build.sh her-real-copper
```

- `fetch.sh` copies the 6 avatars and 4 clips into `tools/people/build/src`
  (ignored by git). Set `RB_CLONE` to reuse an existing Rocketbox clone.
- `build.sh` with no ids rebuilds all six, about a minute each.
- Then check the look: `npm run dev`, open
  `/lookbook.html?solo=her&her=her-real-copper` (see
  `src/garden/variants/README.md`).

What `make.py` does, in order: imports the base avatar, swaps in another
avatar's head if `headFrom` (welded at the neck seam), removes or grows hair,
recolors textures (`recolor` keeps each pixel's shading), sets materials,
retargets the walk and idle clips onto the skeleton (the walk plays in place,
its speed saved as `walkSpeed`), and exports a GLB with 1024 px WEBP textures.

## Likeness from a photo

`her-real-photo` and `him-real-photo` are fitted to photos in `photos/`.
`faces/<id>.json` names the photo and how to fit it (see the top of
`face.py`); `faces/<id>/` holds the result, which `build.sh` uses through
the spec's `"face": {"dir": ...}`. To redo the fit after changing a spec or
a face file:

```bash
python3.12 -m venv ~/faceenv && ~/faceenv/bin/pip install mediapipe scipy pillow numpy
PYTHON=~/bpyenv/bin/python FACE_PYTHON=~/faceenv/bin/python tools/people/likeness.sh her-real-photo
PYTHON=~/bpyenv/bin/python tools/people/build.sh her-real-photo
```

What it does: finds 478 face landmarks on the photo and on a render of the
3D head (mediapipe; the model downloads once into `build/`), turns the head
to the photo's pose, moves the face's vertices toward the photo's
proportions and depth, then paints the photo onto the head texture through
those landmarks. It keeps the head's own eyes when the photo's are closed,
mirrors one side when the face is turned or covered, matches the rest of
the skin (and the body) to the photo's tone, and dyes painted hair.
Mediapipe needs libEGL (`apt-get install libegl1`).

A sharper likeness needs a better photo: facing the camera, eyes open,
neutral expression, even light, nothing covering the face.
