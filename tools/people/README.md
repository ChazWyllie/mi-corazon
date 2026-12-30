# Building the realistic people

The six `.glb` files in `src/garden/people/` are built from Microsoft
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
