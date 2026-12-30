"""Build one realistic person (a web-ready .glb) from Rocketbox avatars.

usage: python -I make.py <spec.json> <out.glb>   (with Blender's bpy module)

Inputs come from fetch.sh, in $RB_ROOT/src (default: ./build/src next to
this file). Scratch textures go to $RB_ROOT/work/<name>.

spec keys:
  base          avatar for the body (and head, unless headFrom)
  anim          'f' or 'm': which walk and idle clips
  walkClip      walk clip name without the f_/m_ prefix (default walk_fast_01)
  headFrom      take the head (and its hair) from this avatar, welded at the neck
  dropHair      remove the base's own scalp hair cards (keeps brows, lashes)
  curls         grow curly clumps on the scalp: {front, side, back} cut heights
                above eye level (lower sides make a taper), density, base, vol,
                size [min, max], fin, seed, tile, fill, lip, layers, sheet
  hairTint      hex color for hair cards and painted hair
  tintBaseCards also tint hair cards that came with the base avatar
  hairGain      brightness of the hair tint (default 1)
  tintHead      also tint painted hair on the head texture (default true)
  eyes          hex iris color
  necklace      hex color for the bead necklace
  recolor       list of {tex: body|head|opacity, to, hue:[a,b], sat:[a,b],
                val:[a,b], rect:[x0,y0,x1,y1], circle:[u,v,r], gain}; the
                matching pixels get the new color with their own shading
  bodyRough     body roughness (default 0.8)
  tex           texture size (default 1024)
  islands       print head texture islands (debug)
  hairFrom, hairTrim, hairLift, hairScale: older hair transplant (unused)
"""
import bpy, bmesh, sys, os, json, math, colorsys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
from mathutils import Vector

ROOT = os.environ.get('RB_ROOT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build')
spec = json.load(open(sys.argv[1]))
out_path = sys.argv[2]
TEX = spec.get('tex', 1024)
name = os.path.splitext(os.path.basename(out_path))[0]
WORK = os.path.join(ROOT, 'work', name)
os.makedirs(WORK, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30


def fbx(n):
    return f'{ROOT}/src/{n}/{n}.fbx'


def import_fbx(path):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    arm = [o for o in new if o.type == 'ARMATURE'][0]
    mesh = [o for o in new if o.type == 'MESH']
    return arm, (mesh[0] if mesh else None), new


def load_avatar(n, tag):
    A, M, objs = import_fbx(fbx(n))
    for o in objs:
        if o.type == 'EMPTY':
            bpy.data.objects.remove(o)
    A.animation_data_clear()
    bpy.ops.object.select_all(action='DESELECT')
    for o in (A, M):
        o.select_set(True)
    bpy.context.view_layer.objects.active = A
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    A.name, M.name = f'{tag}Arm', f'{tag}Body'
    for a in list(bpy.data.actions):
        bpy.data.actions.remove(a)
    return A, M


def bone_head(A, b):
    return A.matrix_world @ A.data.bones[b].head_local


def mat_index(M, suffix):
    for i, m in enumerate(M.data.materials):
        if m.name.lower().endswith(suffix):
            return i
    return -1


def eyes(A):
    l, r = bone_head(A, 'Bip01 LEye'), bone_head(A, 'Bip01 REye')
    return (l + r) / 2


def face_hair(c, E):
    """Brows, lashes and beard sit in front of the face below the brow line."""
    return c.y < E.y + 0.035 and c.z < E.z + 0.05 and abs(c.x) < 0.085


def opacity_faces(bm, oi, E, want_scalp):
    out = []
    for f in bm.faces:
        if f.material_index != oi:
            continue
        c = f.calc_center_median()
        if face_hair(c, E) != want_scalp:
            out.append(f)
    return out


def prune_slots(M):
    used = {p.material_index for p in M.data.polygons}
    bpy.ops.object.select_all(action='DESELECT')
    M.select_set(True)
    bpy.context.view_layer.objects.active = M
    for i in reversed(range(len(M.data.materials))):
        if i not in used:
            M.active_material_index = i
            with bpy.context.temp_override(object=M):
                bpy.ops.object.material_slot_remove()
    print('materials', [m.name for m in M.data.materials])


def head_shells(bm, hi, min_size=0.06):
    """Faces of the head material that are not the skin: hair shells and
    the like (big pieces apart from the biggest one)."""
    faces = [f for f in bm.faces if f.material_index == hi]
    seen, pieces = set(), []
    for f in faces:
        if f.index in seen:
            continue
        stack, piece = [f], []
        seen.add(f.index)
        while stack:
            g = stack.pop(); piece.append(g)
            for e in g.edges:
                for h in e.link_faces:
                    if h.material_index == hi and h.index not in seen:
                        seen.add(h.index); stack.append(h)
        pieces.append(piece)
    pieces.sort(key=len, reverse=True)
    out = []
    for piece in pieces[1:]:
        co = [v.co for g in piece for v in g.verts]
        lo = Vector((min(c.x for c in co), min(c.y for c in co), min(c.z for c in co)))
        hi_ = Vector((max(c.x for c in co), max(c.y for c in co), max(c.z for c in co)))
        if (hi_ - lo).length >= min_size:
            out += piece
    return out


A, M = load_avatar(spec['base'], 'Av')
E = eyes(A)
head_top = max((M.matrix_world @ v.co).z for v in M.data.vertices)
print('eyes', tuple(round(v, 3) for v in E), 'top', round(head_top, 3))

# --- Head swap: another avatar's head and hair on this body ---------------
E_HEAD = E.copy()
if spec.get('headFrom'):
    D, DM = load_avatar(spec['headFrom'], 'Donor')
    hi, oi = mat_index(M, '_head'), mat_index(M, '_opacity')
    bm = bmesh.new(); bm.from_mesh(M.data)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index in (hi, oi)], context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    seam_b = [v for v in bm.verts if any(e.is_boundary for e in v.link_edges) and v.co.z > E.z - 0.3 and abs(v.co.x) < 0.13]
    seam_b = [v.co.copy() for v in seam_b]
    cb = sum(seam_b, Vector()) / len(seam_b)
    bm.to_mesh(M.data); bm.free()

    dbi, dhi = mat_index(DM, '_body'), mat_index(DM, '_head')
    ED = eyes(D)
    print('donor eyes', tuple(round(v, 3) for v in ED))
    dm = bmesh.new(); dm.from_mesh(DM.data)
    bmesh.ops.delete(dm, geom=[f for f in dm.faces if f.material_index == dbi], context='FACES')
    bmesh.ops.delete(dm, geom=[v for v in dm.verts if not v.link_faces], context='VERTS')
    seam_d = [v for v in dm.verts if v.co.z < ED.z - 0.06 and abs(v.co.x) < 0.13
              and any(e.is_boundary and all(f.material_index == dhi for f in e.link_faces) for e in v.link_edges)]
    cd = sum((v.co for v in seam_d), Vector()) / len(seam_d)
    shift = cb - cd
    E_HEAD = ED + shift  # where the new head's eyes are now
    for v in dm.verts:
        v.co += shift
    # Close the seam: each donor neck vertex lands on the nearest body one.
    for v in seam_d:
        v.co = min(seam_b, key=lambda w: (w - v.co).length).copy()
    print('head swap seam', len(seam_b), len(seam_d), 'shift', tuple(round(x, 3) for x in shift))
    dm.to_mesh(DM.data); dm.free()
    for mod in list(DM.modifiers):
        DM.modifiers.remove(mod)
    DM.parent = None
    bpy.ops.object.select_all(action='DESELECT')
    DM.select_set(True); M.select_set(True)
    bpy.context.view_layer.objects.active = M
    bpy.ops.object.join()
    bpy.data.objects.remove(D)
    bm = bmesh.new(); bm.from_mesh(M.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0005)
    bm.to_mesh(M.data); bm.free()
    prune_slots(M)
    head_top = max(v.co.z for v in M.data.vertices)

# --- Hair: drop the base's own cards ------------------------------------
if spec.get('dropHair'):
    oi = mat_index(M, '_opacity')
    bm = bmesh.new(); bm.from_mesh(M.data)
    kill = opacity_faces(bm, oi, E, want_scalp=True)
    bmesh.ops.delete(bm, geom=kill, context='FACES')
    bm.to_mesh(M.data); bm.free()
    print('dropped base hair faces', len(kill))
if spec.get('dropShells'):
    bm = bmesh.new(); bm.from_mesh(M.data)
    bm.faces.ensure_lookup_table()
    kill = head_shells(bm, mat_index(M, '_head'))
    bmesh.ops.delete(bm, geom=kill, context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    bm.to_mesh(M.data); bm.free()
    print('dropped base hair shells', len(kill))

# --- Hair: borrow cards from another avatar -------------------------------
hair_mats = []
if spec.get('hairFrom'):
    D, DM = load_avatar(spec['hairFrom'], 'Donor')
    ED = eyes(D)
    oi = mat_index(DM, '_opacity')
    bm = bmesh.new(); bm.from_mesh(DM.data)
    keep = set(opacity_faces(bm, oi, ED, want_scalp=True))  # scalp hair only
    dhi = mat_index(DM, '_head')
    if spec.get('hairShells'):
        # Long hair is partly a solid shell drawn with the donor's head texture.
        keep |= set(head_shells(bm, dhi))
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f not in keep], context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    # Fit: move from the donor's eye frame to the base's, then scale.
    sc = Vector(spec.get('hairScale', [1, 1, 1]))
    lift = spec.get('hairLift', 0.0)
    for v in bm.verts:
        p = v.co - ED
        v.co = E_HEAD + Vector((p.x * sc.x, p.y * sc.y, p.z * sc.z + lift))
    # Trim: below a height that depends on the direction around the head.
    tr = spec.get('hairTrim')
    if tr:
        C = Vector((0, E.y + 0.085, E.z))  # middle of the skull

        def cut_at(p):
            d = p - C
            th = abs(math.degrees(math.atan2(d.x, -d.y)))  # 0 front, 180 back
            if th < 90:
                k = th / 90
                return tr['front'] * (1 - k) + tr['side'] * k
            k = (th - 90) / 90
            return tr['side'] * (1 - k) + tr['back'] * k

        dead = [f for f in bm.faces if all((v.co.z - E.z) < cut_at(v.co) - 0.012 for v in f.verts)]
        bmesh.ops.delete(bm, geom=dead, context='FACES')
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
        sq = tr.get('squash', 0.3)
        for v in bm.verts:
            cut = cut_at(v.co)
            h = v.co.z - E.z
            if h < cut:
                v.co.z = E.z + cut + (h - cut) * sq
                # Tuck the ends toward the head so they do not stick out.
                d = Vector((v.co.x - C.x, v.co.y - C.y, 0))
                v.co.x, v.co.y = C.x + d.x * 0.93, C.y + d.y * 0.93
        print('trimmed hair faces', len(dead))
    bm.to_mesh(DM.data); bm.free()
    hair_mats = [m for m in DM.data.materials if m.name.lower().endswith('_opacity')]
    if spec.get('hairShells'):
        # Its own material and texture file, so face edits never touch it.
        sm = DM.data.materials[dhi]
        sm.name = sm.name.rsplit('_', 1)[0] + '_shell'
        for nd in sm.node_tree.nodes:
            if nd.type == 'TEX_IMAGE' and nd.image:
                src = bpy.path.abspath(nd.image.filepath)
                if '_color.' not in os.path.basename(src):
                    sm.node_tree.nodes.remove(nd)  # no normal map for the shell
                    continue
                dst = os.path.join(WORK, os.path.basename(src).replace('_head_', '_shell_'))
                if not os.path.exists(dst):
                    Image.open(src).save(dst)
                nd.image = bpy.data.images.load(dst)
        hair_mats.append(sm)
    # Join into the base mesh (vertex groups merge by bone name).
    for mod in DM.modifiers:
        DM.modifiers.remove(mod)
    DM.parent = None
    bpy.ops.object.select_all(action='DESELECT')
    DM.select_set(True); M.select_set(True)
    bpy.context.view_layer.objects.active = M
    bpy.ops.object.join()
    bpy.data.objects.remove(D)
    prune_slots(M)

# --- Likeness from a photo (see face.py) ----------------------------------
# dump: write the mesh for face.py and stop. face.shape: move vertices by the
# offsets face.py computed (same vertex order, so this runs at the same step).
SPEC_DIR = os.path.dirname(os.path.abspath(sys.argv[1]))


def spec_path(p):
    return p if os.path.isabs(p) else os.path.join(SPEC_DIR, p)


def head_color_path():
    m = M.data.materials[mat_index(M, '_head')]
    for n in m.node_tree.nodes:
        if n.type == 'TEX_IMAGE' and n.image and '_color.' in os.path.basename(n.image.filepath):
            return bpy.path.abspath(n.image.filepath)


FACE = dict(spec.get('face') or {})
DUMP = os.environ.get('RB_DUMP') or spec.get('dump')
if FACE.get('dir') and not DUMP:
    # face.py's output for this look: offsets, painted head, skin tones.
    fdir = spec_path(FACE['dir'])
    FACE.setdefault('shape', os.path.join(fdir, 'shape.npz'))
    FACE.setdefault('texture', os.path.join(fdir, 'head.jpg'))
    info = json.load(open(os.path.join(fdir, 'info.json')))
    FACE.setdefault('skinFrom', info['skin_from'])
    FACE.setdefault('skinTo', info['skin_to'])
if FACE.get('shape') and not DUMP:
    d = np.load(spec_path(FACE['shape']))
    delta = d['delta']
    assert len(delta) == len(M.data.vertices), 'vertex count changed since the dump'
    for v, dv in zip(M.data.vertices, delta):
        v.co += Vector(dv)
    M.data.update()
    print('face shape applied, max move', round(float(np.abs(delta).max()), 4))

if DUMP:
    me = M.data
    me.calc_loop_triangles()
    uvl = me.uv_layers.active.data
    tris = np.array([t.vertices[:] for t in me.loop_triangles], dtype=np.int32)
    tuv = np.array([[uvl[l].uv[:] for l in t.loops] for t in me.loop_triangles], dtype=np.float32)
    tmat = np.array([t.material_index for t in me.loop_triangles], dtype=np.int32)
    V = np.array([(M.matrix_world @ v.co)[:] for v in me.vertices], dtype=np.float32)
    np.savez(DUMP, V=V, tris=tris, tuv=tuv, tmat=tmat,
             mats=np.array([m.name for m in me.materials]), eyes=np.array(E[:]),
             leye=np.array(bone_head(A, 'Bip01 LEye')[:]), reye=np.array(bone_head(A, 'Bip01 REye')[:]),
             head_color=head_color_path())
    print('dumped', DUMP, len(V), 'verts', len(tris), 'tris')
    sys.exit(0)

# --- Hair: grow curly clumps on the scalp -----------------------------------
if spec.get('curls'):
    import random, glob
    cs = spec['curls']
    rnd = random.Random(cs.get('seed', 7))
    sheet_src = glob.glob(f"{ROOT}/src/{cs.get('sheet', 'Male_Adult_04')}/*_opacity_color.tga")[0]
    sheet = np.asarray(Image.open(sheet_src).convert('RGBA'), dtype=np.float32) / 255
    alpha = sheet[..., 3]
    SH = alpha.shape[0]
    box = int(cs.get('tile', 0.1) * SH)
    ii = np.pad(alpha, ((1, 0), (1, 0))).cumsum(0).cumsum(1)
    cands = []
    for y in range(0, SH - box, SH // 64):
        for x in range(0, SH - box, SH // 64):
            s_ = ii[y + box, x + box] - ii[y, x + box] - ii[y + box, x] + ii[y, x]
            if s_ / (box * box) > cs.get('fill', 0.55):
                cands.append((x, y))
    # Atlas of soft-edged clumps: crops of real hair with an irregular round
    # mask, so a quad never shows a straight edge.
    G, TS = 4, 256
    atlas = np.zeros((G * TS, G * TS, 4), dtype=np.float32)
    yy, xx = np.mgrid[0:TS, 0:TS].astype(np.float32) / (TS - 1) * 2 - 1
    ang = np.arctan2(yy, xx)
    for k in range(G * G):
        x, y = rnd.choice(cands)
        crop = Image.fromarray((sheet[y:y + box, x:x + box] * 255).astype(np.uint8), 'RGBA').resize((TS, TS), Image.LANCZOS)
        crop = np.asarray(crop, dtype=np.float32) / 255
        wob = 1 + sum(rnd.uniform(0.05, 0.14) * np.sin(f * ang + rnd.uniform(0, 6.3)) for f in (3, 5, 7))
        rr = np.sqrt(xx ** 2 + yy ** 2) / (0.82 * wob)
        blob = np.clip((1 - rr) / 0.35, 0, 1)
        crop[..., 3] *= blob
        a_ = crop[..., 3]
        L_ = crop[..., :3].mean(-1)
        solid = a_ > 0.5
        mean_ = L_[solid].mean() if solid.any() else 0.3
        shade = np.where(solid, L_ / max(mean_, 1e-3), 0.7)
        crop[..., :3] = np.clip(shade[..., None] * mean_, 0, 1)
        gy, gx = divmod(k, G)
        atlas[gy * TS:(gy + 1) * TS, gx * TS:(gx + 1) * TS] = crop
    atlas_path = os.path.join(WORK, 'curls_opacity_color.png')
    Image.fromarray((atlas * 255).astype(np.uint8), 'RGBA').save(atlas_path)
    tiles = [(gx / G, gy / G) for gy in range(G) for gx in range(G)]
    print('curl tiles', len(cands))

    hi = mat_index(M, '_head')
    bm = bmesh.new(); bm.from_mesh(M.data)
    hv = [v.co.copy() for f in bm.faces if f.material_index == hi for v in f.verts if v.co.z > E.z - 0.02]
    xs, ys = [p.x for p in hv], [p.y for p in hv]
    Cs = Vector(((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, E.z + 0.01))
    top = max(p.z for p in hv)
    print('skull center', tuple(round(v, 3) for v in Cs), 'top', round(top, 3))

    def cut_at(p):
        d = p - Cs
        th = abs(math.degrees(math.atan2(d.x, -d.y)))
        if th < 90:
            k = (th / 90) ** 1.5
            return cs['front'] * (1 - k) + cs['side'] * k
        k = (th - 90) / 90
        return cs['side'] * (1 - k) + cs['back'] * k

    pts = []
    for f in bm.faces:
        if f.material_index != hi:
            continue
        c = f.calc_center_median()
        out = (c - Cs).normalized()
        if f.normal.dot(out) < 0.15 or c.z - E.z < cut_at(c) - 0.004:
            continue
        n = max(0, int(f.calc_area() * cs['density'] + rnd.random()))
        vs = [v.co for v in f.verts]
        for _ in range(n):
            a, b = rnd.random(), rnd.random()
            if a + b > 1:
                a, b = 1 - a, 1 - b
            k = rnd.randrange(1, len(vs) - 1)
            pts.append(vs[0] + (vs[k] - vs[0]) * a + (vs[k + 1] - vs[0]) * b)
    bm.free()
    print('curl clumps', len(pts))

    verts, faces, uvs = [], [], []
    for p in pts:
        r = (p - Cs).normalized()
        span = max(top - E.z - cut_at(p), 1e-3)
        hh = min(1, max(0, (p.z - E.z - cut_at(p)) / span))
        layer = rnd.choices((0, 1, 2), weights=cs.get('layers', (5, 4, 3)))[0]
        off = cs['base'] + cs['vol'] * (layer / 2) * (0.55 + 0.45 * hh)
        q = p + r * off
        # Near the hairline the curls overhang a little, like a mushroom cap.
        if hh < 0.25:
            q += r * cs.get('lip', 0.006) * (1 - hh / 0.25) - Vector((0, 0, 0.004))
        s = rnd.uniform(*cs['size'])
        if rnd.random() < cs.get('fin', 0.3):
            t = r.cross(Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))).normalized()
            n = t
        else:
            n = r
        u = n.cross(Vector((0, 0, 1)) if abs(n.z) < 0.9 else Vector((1, 0, 0))).normalized()
        v = n.cross(u)
        ang = rnd.uniform(0, math.tau)
        u, v = u * math.cos(ang) + v * math.sin(ang), v * math.cos(ang) - u * math.sin(ang)
        base_i = len(verts)
        for du, dv in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            verts.append(q + u * (du * s / 2) + v * (dv * s / 2))
        faces.append((base_i, base_i + 1, base_i + 2, base_i + 3))
        tx, ty = rnd.choice(tiles)
        u0, u1 = tx, tx + 1 / G
        v0, v1 = 1 - (ty + 1 / G), 1 - ty
        uvs.extend([(u0, v0), (u1, v0), (u1, v1), (u0, v1)])

    me = bpy.data.meshes.new('Curls')
    me.from_pydata([tuple(p) for p in verts], [], faces)
    uvl = me.uv_layers.new(name=M.data.uv_layers[0].name)
    for li, loop in enumerate(me.loops):
        uvl.data[li].uv = uvs[loop.vertex_index]
    cm = bpy.data.materials.new('curls_opacity')
    cm.use_nodes = True
    nt = cm.node_tree
    bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.load(atlas_path)
    nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
    nt.links.new(tex.outputs['Alpha'], bsdf.inputs['Alpha'])
    me.materials.append(cm)
    CO = bpy.data.objects.new('Curls', me)
    bpy.context.collection.objects.link(CO)
    vg = CO.vertex_groups.new(name='Bip01 Head')
    vg.add(list(range(len(verts))), 1.0, 'REPLACE')
    bpy.ops.object.select_all(action='DESELECT')
    CO.select_set(True); M.select_set(True)
    bpy.context.view_layer.objects.active = M
    bpy.ops.object.join()
    hair_mats.append(cm)

# --- Islands of the head material, for hair masks -------------------------
def head_islands():
    hi = mat_index(M, '_head')
    bm = bmesh.new(); bm.from_mesh(M.data)
    uv = bm.loops.layers.uv.active
    faces = [f for f in bm.faces if f.material_index == hi]
    seen, islands = set(), []
    for f in faces:
        if f.index in seen:
            continue
        stack, isl = [f], []
        seen.add(f.index)
        while stack:
            g = stack.pop(); isl.append(g)
            for e in g.edges:
                for h in e.link_faces:
                    if h.material_index == hi and h.index not in seen:
                        seen.add(h.index); stack.append(h)
        c = sum((g.calc_center_median() for g in isl), Vector()) / len(isl)
        polys = [[(l[uv].uv.x, 1 - l[uv].uv.y) for l in g.loops] for g in isl]
        islands.append({'n': len(isl), 'c': c, 'polys': polys})
    bm.free()
    return islands


def raster(polys, size):
    im = Image.new('L', (size, size), 0)
    d = ImageDraw.Draw(im)
    for p in polys:
        d.polygon([(x * size, y * size) for x, y in p], fill=255)
    return np.asarray(im, dtype=np.float32) / 255


ISL = head_islands()
if spec.get('islands'):
    for i, s in enumerate(sorted(ISL, key=lambda s: -s['n'])):
        print('island', i, s['n'], tuple(round(v - e, 3) for v, e in zip(s['c'], E)))

# The face island is the biggest; hair shells are the others above the
# eyes or behind the head, bigger than the eyeballs.
face = max(ISL, key=lambda s: s['n'])
def _is_eye(s):
    return abs(s['c'].z - E.z) < 0.03 and s['c'].y < E.y + 0.05 and abs(s['c'].x) < 0.06


hair_isl = [s for s in ISL if s is not face and s['n'] > 40 and not _is_eye(s)
            and (s['c'].z > E.z + 0.0 or s['c'].y > E.y + 0.1)]
print('hair islands', [s['n'] for s in hair_isl])


# --- Texture edits ---------------------------------------------------------
def hexrgb(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32) / 255


def lum(rgb):
    return rgb[..., 0] * 0.299 + rgb[..., 1] * 0.587 + rgb[..., 2] * 0.114


def colorize(rgb, mask, to, gain=1.0):
    """Recolor masked pixels to `to`, keeping their light and shade."""
    if mask.sum() < 1:
        return rgb
    L = lum(rgb)
    mean = (L * mask).sum() / mask.sum()
    shade = np.clip((L / max(mean, 1e-3)) ** gain, 0, 3)[..., None]
    new = np.clip(hexrgb(to)[None, None, :] * shade, 0, 1)
    m = mask[..., None]
    return rgb * (1 - m) + new * m


def hsv_mask(rgb, r):
    mx, mn = rgb.max(-1), rgb.min(-1)
    v = mx
    s = np.where(mx > 1e-4, (mx - mn) / np.maximum(mx, 1e-4), 0)
    d = np.maximum(mx - mn, 1e-4)
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    h = np.where(mx == R, (G - B) / d % 6, np.where(mx == G, (B - R) / d + 2, (R - G) / d + 4)) * 60
    m = np.ones(rgb.shape[:2], dtype=np.float32)
    if 'hue' in r:
        a, b = r['hue']
        m *= ((h >= a) & (h <= b)) if a <= b else ((h >= a) | (h <= b))
    if 'sat' in r:
        m *= (s >= r['sat'][0]) & (s <= r['sat'][1])
    if 'val' in r:
        m *= (v >= r['val'][0]) & (v <= r['val'][1])
    if 'circle' in r:
        H, W = m.shape
        cx, cy, rad = r['circle']
        yy, xx = np.mgrid[0:H, 0:W]
        d = np.sqrt((xx / W - cx) ** 2 + (yy / H - cy) ** 2)
        m *= np.clip((rad - d) / (rad * 0.25), 0, 1)
    if 'rect' in r:
        H, W = m.shape
        x0, y0, x1, y1 = r['rect']
        rm = np.zeros_like(m); rm[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)] = 1
        m *= rm
    return m.astype(np.float32)


def soften(mask, px=2):
    im = Image.fromarray((mask * 255).astype(np.uint8))
    from PIL import ImageFilter
    return np.asarray(im.filter(ImageFilter.GaussianBlur(px)), dtype=np.float32) / 255


def kind_of(img_name):
    n = img_name.lower()
    for k in ('body', 'head', 'opacity', 'shell'):
        if f'_{k}_' in n or n.startswith(k):
            return k
    return '?'


done = set()
for m in M.data.materials:
    for node in m.node_tree.nodes:
        if node.type != 'TEX_IMAGE' or not node.image or node.image.name in done:
            continue
        img = node.image
        done.add(img.name)
        src = bpy.path.abspath(img.filepath)
        base = os.path.basename(src)
        if not os.path.exists(src):
            # Drop it: an image without a file breaks the exported model.
            print('missing image', src)
            for mm in M.data.materials:
                for nd in list(mm.node_tree.nodes):
                    if nd.type == 'TEX_IMAGE' and nd.image == img:
                        mm.node_tree.nodes.remove(nd)
            continue
        kind0 = kind_of(base)
        if kind0 == 'head' and '_color.' in base and FACE.get('texture'):
            src = spec_path(FACE['texture'])
        pil = Image.open(src)
        is_color = '_color.' in base
        mode = 'RGBA' if pil.mode == 'RGBA' else 'RGB'
        pil = pil.convert(mode).resize((TEX, TEX), Image.LANCZOS)
        if is_color:
            arr = np.asarray(pil, dtype=np.float32) / 255
            rgb = arr[..., :3]
            kind = kind_of(base)
            if kind == 'body' and FACE.get('skinFrom') and FACE.get('skinTo'):
                # Body skin to the painted face's tone: find this texture's own
                # skin near the head's original tone, then move it.
                from face import srgb_to_lab, lab_to_srgb, skin_mask
                lab = srgb_to_lab(rgb)
                near = skin_mask(lab, np.array(FACE['skinFrom']), 28) > 0.5
                ref = lab[near].mean(0) if near.sum() > 500 else np.array(FACE['skinFrom'])
                m = skin_mask(lab, ref, FACE.get('skinTol', 20))[..., None]
                rgb = lab_to_srgb(lab + m * (np.array(FACE['skinTo']) - ref))
            rules = list(spec.get('recolor', []))
            if spec.get('eyes'):
                rules.append({'tex': 'head', 'circle': [0.2633, 0.9326, 0.019], 'to': spec['eyes'], 'gain': 1.2})
            for r in rules:
                if r['tex'] == kind:
                    rgb = colorize(rgb, soften(hsv_mask(rgb, r), 1), r['to'], r.get('gain', 1.0))
            tint = spec.get('hairTint')
            if tint and kind == 'shell':
                si = mat_index(M, '_shell')
                uvl = M.data.uv_layers.active.data
                polys = [[(uvl[li].uv.x, 1 - uvl[li].uv.y) for li in p_.loop_indices]
                         for p_ in M.data.polygons if p_.material_index == si]
                rgb = colorize(rgb, soften(raster(polys, TEX), 2), tint, spec.get('hairGain', 1.0))
            if tint and kind == 'opacity':
                own = img in [n.image for hm in hair_mats for n in hm.node_tree.nodes if n.type == 'TEX_IMAGE']
                if own or spec.get('tintBaseCards'):
                    a = arr[..., 3]
                    rgb = colorize(rgb, (a > 0.02).astype(np.float32), tint, spec.get('hairGain', 1.0))
            if spec.get('necklace') and kind == 'head':
                beads = [q for s_ in ISL if s_['n'] <= 60 and s_['c'].z < E.z - 0.12 for q in s_['polys']]
                if beads:
                    rgb = colorize(rgb, soften(raster(beads, TEX), 1), spec['necklace'], 1.3)
            if tint and kind == 'head' and spec.get('tintHead', True):
                hm = soften(raster([p for s in hair_isl for p in s['polys']], TEX), 2)
                # Painted hair on the face island: darker, less skin-like pixels near its edges.
                rgb = colorize(rgb, hm, tint, spec.get('hairGain', 1.0))
            arr[..., :3] = rgb
            pil = Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8), mode)
        outp = os.path.join(WORK, os.path.splitext(base)[0] + '.png')
        pil.save(outp)
        img.filepath = outp
        img.reload()

# --- Materials ---------------------------------------------------------------
for m in M.data.materials:
    nt = m.node_tree
    bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    for l in list(nt.links):
        if l.to_node == bsdf and l.to_socket.name == 'Specular IOR Level':
            nt.links.remove(l)
    n = m.name.lower()
    head, opac = n.endswith('_head'), n.endswith('_opacity')
    bsdf.inputs['Specular IOR Level'].default_value = 0.35 if head else (0.15 if opac else 0.4)
    bsdf.inputs['Roughness'].default_value = 0.62 if head else (0.85 if opac else spec.get('bodyRough', 0.8))
    m.use_backface_culling = not n.endswith('_opacity')
    if head and 'headNormal' in spec:
        # Softer skin relief: the base face's folds age a painted face.
        for node in nt.nodes:
            if node.type == 'NORMAL_MAP':
                node.inputs['Strength'].default_value = spec['headNormal']

# --- Animation ----------------------------------------------------------------
rest_pelvis_z = bone_head(A, 'Bip01 Pelvis').z


def retarget(path, clip_name, in_place):
    B, _, objs = import_fbx(path)
    act = B.animation_data.action
    f0, f1 = (int(round(v)) for v in act.frame_range)
    scene.frame_set(f0)
    k = rest_pelvis_z / (B.matrix_world @ B.pose.bones['Bip01 Pelvis'].matrix).translation.z
    for pb in A.pose.bones:
        if pb.name in B.pose.bones:
            c = pb.constraints.new('COPY_ROTATION')
            c.target, c.subtarget = B, pb.name
            c.target_space = c.owner_space = 'WORLD'
    pel = []
    for f in range(f0, f1 + 1):
        scene.frame_set(f)
        pel.append((B.matrix_world @ B.pose.bones['Bip01 Pelvis'].matrix).translation.copy())
    bpy.ops.object.select_all(action='DESELECT')
    A.select_set(True)
    bpy.context.view_layer.objects.active = A
    bpy.ops.object.mode_set(mode='POSE')
    bpy.ops.pose.select_all(action='SELECT')
    bpy.ops.nla.bake(frame_start=f0, frame_end=f1, only_selected=False, visual_keying=True,
                     clear_constraints=True, use_current_action=False, bake_types={'POSE'})
    bpy.ops.object.mode_set(mode='OBJECT')
    baked = A.animation_data.action
    baked.name = clip_name
    pb = A.pose.bones['Bip01 Pelvis']
    start, end, n = pel[0], pel[-1], len(pel)
    for i, f in enumerate(range(f0, f1 + 1)):
        t = i / (n - 1)
        b = start + (end - start) * t if in_place else start
        p = Vector(((pel[i].x - b.x) * k, (pel[i].y - b.y) * k, pel[i].z * k))
        scene.frame_set(f)
        mt = pb.matrix.copy()
        mt.translation = A.matrix_world.inverted() @ p
        pb.matrix = mt
        pb.keyframe_insert('location', frame=f)
    baked.use_fake_user = True
    A.animation_data.action = None
    for o in objs:
        bpy.data.objects.remove(o)
    return baked, (end - start).length * k / ((f1 - f0) / 30)


g = spec.get('anim', 'm')
walk, speed = retarget(f"{ROOT}/src/{g}_{spec.get('walkClip', 'walk_fast_01')}.fbx", 'walk', True)
idle, _ = retarget(f'{ROOT}/src/{g}_idle_neutral_01.fbx', 'idle', False)
ad = A.animation_data or A.animation_data_create()
for act in (walk, idle):
    tr = ad.nla_tracks.new(); tr.name = act.name
    tr.strips.new(act.name, 0, act).name = act.name
ad.action = None

A.name = 'Avatar'
M.name = 'Body'
A['walkSpeed'] = speed
A['height'] = head_top
bpy.ops.object.select_all(action='DESELECT')
A.select_set(True); M.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=out_path, export_format='GLB', use_selection=True,
    export_image_format='WEBP', export_image_quality=82,
    export_animations=True, export_animation_mode='NLA_TRACKS',
    export_anim_slide_to_zero=True, export_force_sampling=True,
    export_optimize_animation_size=True, export_def_bones=True,
    export_extras=True, export_yup=True,
)
print('speed', round(speed, 3), 'height', round(head_top, 3))
print('wrote', out_path, os.path.getsize(out_path) // 1024, 'KB')
