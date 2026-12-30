"""Likeness from a photo: reshape a head and paint the photo's face on it.

usage: python -I face.py <face.json> <dump.npz> <outdir>

Runs outside Blender, with: pip install mediapipe scipy pillow numpy
(mediapipe needs libEGL; on Debian or Ubuntu: apt-get install libegl1).
The landmark model downloads once to ./build/face_landmarker.task.

make.py with "dump" writes the mesh; this writes <outdir>/shape.npz
(vertex offsets) and <outdir>/head.png (the head texture with the face
painted on), which make.py uses through the spec's "face" key.

face.json keys:
  photo       path of the photo, relative to the repo root
  pick        [x, y] a point inside the wanted face (photo pixels)
  shape       how far to move the head toward the photo's proportions (0..1)
  depth       0..1: also follow the photo's estimated depth (nose, lips, chin)
  smooth      smoothing passes over the face surface (softer, younger)
  mirror      'left' or 'right': copy that side of the painted face (as seen
              in the photo) onto the other, for a turned or covered face
  keepEyes    keep the head's own eyes and lids instead of the photo's
  eyeKeep     size of the kept eye area, in eye widths (default 0.85)
  eyeFlat     its height over its width (default 0.45)
  eyeBelow    how much further it reaches below the eye than above
  eyeShape    0..1: with skip 'eyes', still move the lid outline this much
  skip        landmark groups the reshape ignores: 'eyes', 'lips'
  mirrorFrom  meters from the middle of the face where mirroring starts
  skin        [L, a, b] skin color to aim for (the photo's light can tint it)
  hair        hex color to dye hair painted on the head texture
  skipLips    keep the head's own lips; lipKeep: meters around them (default 0.006)
  darkCut     skip photo pixels darker than this lightness (0..100)
  lightness   how much of the lightness change to apply to the rest (0..1)
  skinShift   how far to move the rest of the skin toward the photo's (0..1)
  relight     0..1: replace the photo's light and shadow with the head's
"""
import json
import os
import sys
import urllib.request

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
MODEL_URL = ('https://storage.googleapis.com/mediapipe-models/face_landmarker/'
             'face_landmarker/float16/1/face_landmarker.task')

# Mediapipe face mesh indices.
OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377,
        152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109]
EYE_L = [263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466]
EYE_R = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246]
LIPS = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185]
CHEEKS = [50, 280, 205, 425, 101, 330, 117, 346]


# --- Landmarks --------------------------------------------------------------
_det = None


def detector():
    global _det
    if _det is None:
        import mediapipe as mp
        from mediapipe.tasks import python as mpt
        from mediapipe.tasks.python import vision
        path = os.path.join(HERE, 'build', 'face_landmarker.task')
        if not os.path.exists(path):
            os.makedirs(os.path.dirname(path), exist_ok=True)
            urllib.request.urlretrieve(MODEL_URL, path)
        opts = vision.FaceLandmarkerOptions(
            base_options=mpt.BaseOptions(model_asset_path=path), num_faces=4,
            min_face_detection_confidence=0.2, min_face_presence_confidence=0.2)
        _det = (mp, vision.FaceLandmarker.create_from_options(opts))
    return _det


def landmarks(img, pick=None):
    """478 x 3 landmarks in pixels (z in the same units, smaller is nearer)."""
    mp, det = detector()
    arr = np.ascontiguousarray(np.asarray(img.convert('RGB')))
    r = det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=arr))
    faces = [np.array([[p.x * img.width, p.y * img.height, p.z * img.width] for p in lm])
             for lm in r.face_landmarks]
    if not faces:
        return None
    if pick is None:
        return max(faces, key=lambda f: np.ptp(f[:, 0]))
    return min(faces, key=lambda f: np.linalg.norm(f[:, :2].mean(0) - pick))


# --- Mesh and a tiny renderer ----------------------------------------------
def load_dump(path):
    d = np.load(path)
    mats = [str(m) for m in d['mats']]
    head = next(i for i, m in enumerate(mats) if m.lower().endswith('_head'))
    body = next((i for i, m in enumerate(mats) if m.lower().endswith('_body')), -1)
    return {
        'body': body,
        'V': d['V'].astype(np.float64), 'tris': d['tris'], 'tuv': d['tuv'], 'tmat': d['tmat'],
        'head': head, 'eyes': d['eyes'], 'leye': d['leye'], 'reye': d['reye'],
        'tex': str(d['head_color']),
    }


def rot(yaw=0.0, pitch=0.0, roll=0.0):
    cy, sy, cp, sp, cr, sr = np.cos(yaw), np.sin(yaw), np.cos(pitch), np.sin(pitch), np.cos(roll), np.sin(roll)
    Rz = np.array([[cy, -sy, 0], [sy, cy, 0], [0, 0, 1]])   # yaw about the vertical (z)
    Rx = np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]])   # pitch about x
    Ry = np.array([[cr, 0, sr], [0, 1, 0], [-sr, 0, cr]])   # roll about the view axis (y)
    return Rz @ Rx @ Ry


class View:
    """Orthographic camera looking at the face (along +y), centered on the eyes."""

    def __init__(self, center, R, size=1024, ppm=3600.0):
        self.c, self.R, self.size, self.ppm = center, R, size, ppm

    def project(self, P):
        Q = (P - self.c) @ self.R.T
        x = self.size / 2 + Q[:, 0] * self.ppm
        y = self.size * 0.42 - Q[:, 2] * self.ppm
        return np.stack([x, y, Q[:, 1]], 1)  # depth: larger is farther


def bary(p, a, b, c):
    v0, v1 = b - a, c - a
    v2 = p - a
    d00, d01, d11 = (v0 * v0).sum(-1), (v0 * v1).sum(-1), (v1 * v1).sum(-1)
    d20, d21 = (v2 * v0).sum(-1), (v2 * v1).sum(-1)
    den = d00 * d11 - d01 * d01
    den = np.where(np.abs(den) < 1e-12, 1e-12, den)
    v = (d11 * d20 - d01 * d21) / den
    w = (d00 * d21 - d01 * d20) / den
    return np.stack([1 - v - w, v, w], -1)


def raster(tri2d, size, attrs, depth=None):
    """Rasterize triangles (n, 3, 2) into a size x size grid.

    attrs: (n, 3, k) values interpolated per pixel. With depth (n, 3), the
    nearest triangle wins. Returns (k-channel image, coverage mask, depth)."""
    k = attrs.shape[2]
    out = np.zeros((size, size, k))
    zb = np.full((size, size), np.inf)
    hit = np.zeros((size, size), bool)
    for t in range(len(tri2d)):
        a, b, c = tri2d[t]
        x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int)
        x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int)
        x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, size - 1), min(y1, size - 1)
        if x1 < x0 or y1 < y0:
            continue
        xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        p = np.stack([xs, ys], -1)
        w = bary(p, a, b, c)
        inside = (w >= -1e-4).all(-1)
        if not inside.any():
            continue
        z = (w * depth[t]).sum(-1) if depth is not None else np.zeros(w.shape[:2])
        sub_z = zb[y0:y1 + 1, x0:x1 + 1]
        win = inside & (z < sub_z) if depth is not None else inside
        if not win.any():
            continue
        vals = np.einsum('hwj,jk->hwk', w, attrs[t])
        sub = out[y0:y1 + 1, x0:x1 + 1]
        sub[win] = vals[win]
        sub_z[win] = z[win]
        hit[y0:y1 + 1, x0:x1 + 1] |= win
    return out, hit, zb


def sample(img, xy):
    """Bilinear sample of an (H, W, C) float image at pixel coords (..., 2)."""
    h, w = img.shape[:2]
    x = np.clip(xy[..., 0] - 0.5, 0, w - 1.001)
    y = np.clip(xy[..., 1] - 0.5, 0, h - 1.001)
    x0, y0 = x.astype(int), y.astype(int)
    fx, fy = (x - x0)[..., None], (y - y0)[..., None]
    a, b = img[y0, x0], img[y0, x0 + 1]
    c, d = img[y0 + 1, x0], img[y0 + 1, x0 + 1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def render(M, V, view, tex):
    """Shaded render of the head material: RGB float image, coverage, depth."""
    sel = M['tmat'] == M['head']
    tris = M['tris'][sel]
    P = view.project(V)
    tri2d = P[tris][:, :, :2]
    depth = P[tris][:, :, 2]
    n = np.cross(V[tris[:, 1]] - V[tris[:, 0]], V[tris[:, 2]] - V[tris[:, 0]])
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
    nv = n @ view.R.T
    facing = -nv[:, 1]  # toward the camera (camera looks along +y)
    keep = facing > 0
    uv = M['tuv'][sel].astype(np.float64)
    th, tw = tex.shape[:2]
    texc = np.stack([uv[:, :, 0] * tw, (1 - uv[:, :, 1]) * th], -1)
    light = np.repeat(np.clip(0.35 + 0.65 * facing, 0, 1)[:, None, None], 3, 1)
    attrs = np.concatenate([texc, light], -1)
    img, hit, zb = raster(tri2d[keep], view.size, attrs[keep], depth[keep])
    col = sample(tex, img[..., :2]) * img[..., 2:3]
    bg = np.array([0.45, 0.42, 0.4])
    col = np.where(hit[..., None], col, bg)
    return col, hit, zb


def to_img(a):
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


def load_tex(path, size=None):
    im = Image.open(path).convert('RGB')
    if size:
        im = im.resize((size, size), Image.LANCZOS)
    return np.asarray(im, dtype=np.float64) / 255


# --- Pose and fit -------------------------------------------------------------
P_IMG = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], dtype=np.float64)  # head frame -> image axes


def umeyama(src, dst, rotate=True):
    """s, R, t with dst ~ s R src + t (least squares)."""
    ms, md = src.mean(0), dst.mean(0)
    a, b = src - ms, dst - md
    if not rotate:
        s = np.sqrt((b ** 2).sum() / (a ** 2).sum())
        return s, np.eye(src.shape[1]), md - s * ms
    U, S, Vt = np.linalg.svd(b.T @ a)
    d = np.ones(len(S))
    d[-1] = np.sign(np.linalg.det(U @ Vt))
    R = U @ np.diag(d) @ Vt
    s = (S * d).sum() / (a ** 2).sum()
    return s, R, md - s * R @ ms


def pose_to(M, V, photo_lm, tex, size=768, ppm=3000.0, rounds=2):
    """Turn the head to the photo's pose. Returns (view, render image, landmarks)."""
    R = np.eye(3)
    for _ in range(rounds + 1):
        view = View(M['eyes'], R, size, ppm)
        col, hit, zb = render(M, V, view, tex)
        img = to_img(col)
        L = landmarks(img)
        if L is None:
            raise RuntimeError('no face found on the render')
        if _ == rounds:
            return view, img, L, (col, hit, zb)
        _, Ri, _ = umeyama(L, photo_lm)
        R = P_IMG.T @ Ri @ P_IMG @ R


def fit_error(L_render, L_photo):
    """RMS landmark distance after a 2D similarity fit, in eye distances."""
    s, R, t = umeyama(L_photo[:, :2], L_render[:, :2])
    p = (s * (R @ L_photo[:, :2].T)).T + t
    iod = np.linalg.norm(L_render[468, :2] - L_render[473, :2])  # iris centers
    return float(np.sqrt(((p - L_render[:, :2]) ** 2).sum(1).mean()) / iod), p


# --- Reshape ------------------------------------------------------------------
def polygon_mask(pts, size):
    im = Image.new('L', (size, size), 0)
    ImageDraw.Draw(im).polygon([tuple(p) for p in pts], fill=255)
    return np.asarray(im) > 0


def feather(mask, inside, outside):
    """1 inside the mask, easing to 0 `outside` px out; `inside` px of ramp within."""
    from scipy.ndimage import distance_transform_edt as edt
    d_out = edt(~mask)
    d_in = edt(mask)
    f = np.where(mask, np.clip(0.5 + d_in / max(inside, 1e-6) * 0.5, 0, 1), np.clip(0.5 - d_out / max(outside, 1e-6) * 0.5, 0, 1))
    return f


def components(M):
    """Connected component id per vertex (head and opacity triangles only)."""
    sel = M['tmat'] != body_mat(M)
    tris = M['tris']
    parent = np.arange(len(M['V']))

    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a
    for a, b, c in tris[sel]:
        for x, y in ((a, b), (b, c)):
            rx, ry = find(x), find(y)
            if rx != ry:
                parent[rx] = ry
    return np.array([find(i) for i in range(len(parent))])


def mirror_index(V, center_x=0.0):
    from scipy.spatial import cKDTree
    m = V.copy()
    m[:, 0] = 2 * center_x - m[:, 0]
    d, i = cKDTree(V).query(m)
    return i, d


def lookup(img, xy):
    h, w = img.shape[:2]
    x = np.clip(xy[..., 0].astype(int), 0, w - 1)
    y = np.clip(xy[..., 1].astype(int), 0, h - 1)
    return img[y, x]


def shape_offsets(M, V, Lp, tex, skip=(), fall=0.025, depth=0.0, eye_shape=1.0):
    """Per-vertex offsets (meters) that move the head toward the photo's
    landmark layout, made symmetric. `skip`: landmark indices to ignore
    (closed eyes, a kiss)."""
    from scipy.interpolate import RBFInterpolator
    view, img, L, (col, hit, zb) = pose_to(M, V, Lp, tex)
    err, p = fit_error(L, Lp)
    keep = np.setdiff1d(np.arange(468), np.array([i for i in skip if not (eye_shape and i in EYE_L + EYE_R)], dtype=int))
    D = p - L[:, :2]
    # Depth (how far the nose and lips stand out), from both estimates.
    s_, _, _ = umeyama(Lp[:, :2], L[:, :2])
    zp, zr = Lp[:468, 2] * s_, L[:468, 2]
    Dz = (zp - zp[keep].mean()) - (zr - zr[keep].mean())
    D = np.concatenate([D[:468], Dz[:, None] * depth], 1)
    D0 = D.copy()
    sk = np.array([i for i in skip if i < 468], dtype=int)
    D[sk] = 0
    eyes_ = np.array(EYE_L + EYE_R)
    D[eyes_] = D0[eyes_] * eye_shape  # 1 unless the eyes are skipped
    field = RBFInterpolator(L[keep, :2], D[keep], kernel='thin_plate_spline', smoothing=2.0)
    S = view.project(V)
    d2 = field(S[:, :2])
    # Only where the face is: inside the face outline and on the visible surface.
    hull = feather(polygon_mask(L[OVAL, :2], view.size), 1, fall * view.ppm)
    w = lookup(hull, S[:, :2])
    z = lookup(zb, S[:, :2])
    w *= np.clip(1 - (S[:, 2] - z - 0.008) / 0.025, 0, 1)
    w[M['body_only']] = 0
    d3 = np.stack([d2[:, 0], d2[:, 2], -d2[:, 1]], 1) / view.ppm @ view.R  # back to head axes
    # Symmetric: each vertex takes the better-seen of itself and its mirror.
    mi, md = mirror_index(V, M['eyes'][0])
    md_ok = md < 0.006
    dm = d3[mi] * np.array([-1, 1, 1])
    wm = np.where(md_ok, w[mi], 0)
    tot = w + wm + 1e-9
    out = (d3 * w[:, None] + dm * wm[:, None]) / tot[:, None] * np.maximum(w, wm)[:, None]
    M['_face_w'] = np.maximum(w, wm)
    prot = np.zeros(len(V), bool)
    for eye in (EYE_L, EYE_R):
        c = L[eye, :2].mean(0)
        r = np.ptp(L[eye, 0]) * 0.9
        prot |= np.linalg.norm(S[:, :2] - c, axis=1) < r
    lip = L[LIPS, :2]
    c = lip.mean(0)
    prot |= (np.abs(S[:, 0] - c[0]) < np.ptp(lip[:, 0]) * 0.7) & (np.abs(S[:, 1] - c[1]) < np.ptp(lip[:, 1]) * 0.9)
    M['_protect'] = prot | prot[mi]
    # Small parts (eyeballs, teeth, lash strips) move as one piece.
    comp = M['comp']
    for c in np.unique(comp):
        idx = np.where(comp == c)[0]
        P = V[idx]
        if np.linalg.norm(P.max(0) - P.min(0)) < 0.05:
            out[idx] = out[idx].mean(0)
    return out, err


def prepare(M):
    head_tris = M['tris'][M['tmat'] != body_mat(M)]
    used = np.zeros(len(M['V']), bool)
    used[head_tris.ravel()] = True
    M['body_only'] = ~used
    M['comp'] = components(M)
    # Small parts (eyeballs, teeth): keep their own texture.
    small = np.zeros(len(M['V']), bool)
    for c in np.unique(M['comp']):
        idx = np.where(M['comp'] == c)[0]
        P = M['V'][idx]
        if np.linalg.norm(P.max(0) - P.min(0)) < 0.05:
            small[idx] = True
    M['small'] = small
    # The skin of the head is its biggest piece; hair shells and the rest
    # keep their own texture.
    head_v = np.unique(M['tris'][M['tmat'] == M['head']].ravel())
    ids, counts = np.unique(M['comp'][head_v], return_counts=True)
    M['skin'] = M['comp'] == ids[np.argmax(counts)]
    return M


def body_mat(M):
    return -1 if 'body' not in M else M['body']


# --- Color helpers ------------------------------------------------------------
def srgb_to_lab(rgb):
    c = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    M_ = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ M_.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def lab_to_srgb(lab):
    fy = (lab[..., 0] + 16) / 116
    fx = fy + lab[..., 1] / 500
    fz = fy - lab[..., 2] / 200
    f = np.stack([fx, fy, fz], -1)
    xyz = np.where(f ** 3 > 0.008856, f ** 3, (f - 16 / 116) / 7.787) * np.array([0.95047, 1.0, 1.08883])
    Mi = np.array([[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415], [0.0557, -0.2040, 1.0570]])
    c = np.clip(xyz @ Mi.T, 0, 1)
    return np.where(c <= 0.0031308, 12.92 * c, 1.055 * c ** (1 / 2.4) - 0.055)


def blur(a, px):
    from scipy.ndimage import gaussian_filter
    if a.ndim == 3:
        return np.stack([gaussian_filter(a[..., i], px) for i in range(a.shape[2])], -1)
    return gaussian_filter(a, px)


def skin_mask(lab, ref, tol=18.0):
    d = np.sqrt(((lab - ref) ** 2 * np.array([0.25, 1, 1])).sum(-1))
    return np.clip(1.5 - d / tol, 0, 1)


# --- Paint the face -----------------------------------------------------------
def uv_raster(M, V, view, T):
    """For each texel of the head texture: render-space position, depth and
    how squarely its triangle faces the camera."""
    sel = M['tmat'] == M['head']
    if 'skin' in M:
        sel &= M['skin'][M['tris'][:, 0]]
    tris = M['tris'][sel]
    uv = M['tuv'][sel].astype(np.float64)
    tex2d = np.stack([uv[:, :, 0] * T, (1 - uv[:, :, 1]) * T], -1)
    S = view.project(V)
    n = np.cross(V[tris[:, 1]] - V[tris[:, 0]], V[tris[:, 2]] - V[tris[:, 0]])
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
    facing = -(n @ view.R.T)[:, 1]
    attrs = np.concatenate([S[tris], np.repeat(facing[:, None, None], 3, 1)], -1)
    img, hit, _ = raster(tex2d, T, attrs)
    return img, hit


def front_uv_map(M, V, T, size=1024, ppm=3600.0):
    """Frontal render whose pixels hold texel coordinates (for mirroring)."""
    view = View(M['eyes'], np.eye(3), size, ppm)
    sel = M['tmat'] == M['head']
    tris = M['tris'][sel]
    uv = M['tuv'][sel].astype(np.float64)
    tex2d = np.stack([uv[:, :, 0] * T, (1 - uv[:, :, 1]) * T], -1)
    P = view.project(V)
    img, hit, zb = raster(P[tris][:, :, :2], size, tex2d, P[tris][:, :, 2])
    return view, img, hit, zb


def paint(M, V, Lp, photo, tex_full, cfg):
    from scipy.interpolate import RBFInterpolator
    T = tex_full.shape[0]
    tex_small = np.asarray(Image.fromarray((tex_full * 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS)) / 255.0
    view, img, L, (col, hit, zb) = pose_to(M, V, Lp, tex_small)
    to_photo = RBFInterpolator(L[:468, :2], Lp[:468, :2], kernel='thin_plate_spline', smoothing=1.0)
    U, covered = uv_raster(M, V, view, T)
    ys, xs = np.nonzero(covered)
    S = U[ys, xs]
    vis = S[:, 2] <= lookup(zb, S[:, :2]) + 0.004
    facing = S[:, 3]
    pxy = to_photo(S[:, :2])
    ph = np.asarray(photo, dtype=np.float64) / 255
    colr = sample(ph, pxy)
    # Where to trust the photo: inside the face outline, facing the camera.
    hull_r = feather(polygon_mask(L[OVAL, :2], view.size), cfg.get('edgeIn', 0.012) * view.ppm, 1)
    w = lookup(hull_r, S[:, :2]) * vis * np.clip((facing - 0.2) / 0.35, 0, 1)
    if cfg.get('keepEyes'):
        for eye in (EYE_L, EYE_R):
            # A flat ellipse: the eye and lids, not the brow above.
            c = L[eye, :2].mean(0)
            rx = np.ptp(L[eye, 0]) * cfg.get('eyeKeep', 0.85)
            ry = rx * cfg.get('eyeFlat', 0.45)
            ry = np.where(S[:, 1] > c[1], ry * cfg.get('eyeBelow', 1.0), ry)  # image y grows downward
            dd = np.sqrt(((S[:, 0] - c[0]) / rx) ** 2 + ((S[:, 1] - c[1]) / ry) ** 2)
            w *= np.clip((dd - 1) / 0.3, 0, 1)
    if cfg.get('skipLips'):
        lip = polygon_mask(L[LIPS, :2], view.size)
        w *= 1 - lookup(feather(lip, 1, cfg.get('lipKeep', 0.006) * view.ppm), S[:, :2])
    if cfg.get('darkCut'):
        # Something dark in front of the face (someone else's hair): skip it.
        Lph = srgb_to_lab(colr)[:, 0]
        w *= np.clip((Lph - cfg['darkCut']) / 8, 0, 1)
    P_uv = np.zeros((T, T, 3)); W = np.zeros((T, T))
    P_uv[ys, xs] = colr; W[ys, xs] = w
    # Skin tones: the photo's cheeks against the head texture's cheeks.
    cheek = np.zeros(len(S), bool)
    for i in CHEEKS:
        cheek |= np.linalg.norm(S[:, :2] - L[i, :2], axis=1) < 0.012 * view.ppm
    cheek &= w > 0.5
    ph_lab = srgb_to_lab(colr[cheek]).mean(0)
    tx_lab = srgb_to_lab(tex_full[ys[cheek], xs[cheek]]).mean(0)
    target = np.array(cfg['skin'], dtype=np.float64) if cfg.get('skin') else ph_lab
    if cfg.get('skin'):
        # Pull the photo's colors toward the target skin (flash, warm lights).
        lab = srgb_to_lab(P_uv)
        P_uv = np.where(W[..., None] > 0, lab_to_srgb(lab + (target - ph_lab) * np.array([0.5, 1, 1])), P_uv)
    base_lab = srgb_to_lab(tex_full)
    shift = (target - tx_lab) * cfg.get('skinShift', 1.0) * np.array([cfg.get('lightness', 0.7), 1, 1])
    sk = skin_mask(base_lab, tx_lab) * np.where(W > 0, 1.0, 1.0)
    base = lab_to_srgb(base_lab + shift * sk[..., None])
    # Mirror: fill the far side of the face from the near side.
    side = cfg.get('mirror')
    if side:
        fv, fimg, fhit, fzb = front_uv_map(M, V, T)
        Pf = fv.project(V)
        Ufront, cov_f = uv_raster(M, V, fv, T)
        S2 = Ufront[ys, xs]
        sx = S2[:, 0] - fv.size / 2
        keep_side = (sx < 0) if side == 'left' else (sx > 0)
        mx = np.stack([fv.size - S2[:, 0], S2[:, 1]], 1)
        src = lookup(fimg, mx)
        ok = lookup(fhit, mx)
        src_x, src_y = np.clip(src[:, 0].astype(int), 0, T - 1), np.clip(src[:, 1].astype(int), 0, T - 1)
        start = cfg.get('mirrorFrom', 0.0) * fv.ppm
        ramp = np.clip((np.abs(sx) - start) / (0.008 * fv.ppm), 0, 1)
        P2, W2 = P_uv.copy(), W.copy()
        take = (~keep_side) & ok
        a = ramp[take][:, None]
        P2[ys[take], xs[take]] = P_uv[src_y[take], src_x[take]] * a + P_uv[ys[take], xs[take]] * (1 - a)
        W2[ys[take], xs[take]] = W[src_y[take], src_x[take]] * ramp[take] + W[ys[take], xs[take]] * (1 - ramp[take])
        P_uv, W = P2, W2
    # Replace the photo's broad light and shadow with the head's own.
    rl = cfg.get('relight', 0.5)
    r = 0.02 * T
    Wb = blur(W, r) + 1e-6
    low_p = blur(P_uv * W[..., None], r) / Wb[..., None]
    low_b = blur(base * W[..., None], r) / Wb[..., None]
    edge = 1 - np.clip((blur(W, 0.01 * T) - 0.5) / 0.4, 0, 1)
    k = (rl + (1 - rl) * edge)[..., None]
    P_uv = np.clip(P_uv + k * (low_b - low_p), 0, 1)
    W = blur(W, 1.0)
    out = base * (1 - W[..., None]) + P_uv * W[..., None]
    if cfg.get('hair'):
        # Hair painted on the head (where the head has no separate hair
        # piece): far from the skin tone and darker, outside the face.
        hx = cfg['hair'].lstrip('#')
        to = np.array([int(hx[i:i + 2], 16) for i in (0, 2, 4)]) / 255.0
        lab0 = srgb_to_lab(tex_full)
        hm = (1 - skin_mask(lab0, tx_lab, 16)) * np.clip((tx_lab[0] - 6 - lab0[..., 0]) / 8, 0, 1)
        hm *= 1 - np.clip(W * 3, 0, 1)
        sel = (M['tmat'] == M['head']) & M['small'][M['tris'][:, 0]]
        parts = raster(np.stack([M['tuv'][sel][:, :, 0] * T, (1 - M['tuv'][sel][:, :, 1]) * T], -1).astype(np.float64),
                       T, np.ones((sel.sum(), 3, 1)))[1]
        hm *= ~parts
        hm = blur(hm, 1.5)
        lum = (out * np.array([0.2126, 0.7152, 0.0722])).sum(-1)
        mean = (lum * hm).sum() / max(hm.sum(), 1)
        dyed = np.clip(to * (lum / max(mean, 1e-3))[..., None], 0, 1)
        out = out * (1 - hm[..., None]) + dyed * hm[..., None]
    info = {'skin_from': tx_lab.round(2).tolist(), 'skin_to': (tx_lab + shift).round(2).tolist(),
            'photo_skin': ph_lab.round(2).tolist(), 'landmarks_photo': Lp[:468, :2].round(1).tolist()}
    return out, info, img


# --- Command line -------------------------------------------------------------
SKIP = {'eyes': EYE_L + EYE_R + list(range(468, 478)) + [27, 28, 56, 157, 158, 159, 160, 161, 246, 257, 258, 259, 260, 286, 384, 385, 386, 387, 388, 466],
        'lips': LIPS + [13, 14, 78, 80, 81, 82, 87, 88, 95, 178, 191, 308, 310, 311, 312, 317, 318, 324, 402, 415]}


def main(cfg_path, dump_path, outdir):
    cfg = json.load(open(cfg_path))
    photo = ImageOps.exif_transpose(Image.open(os.path.join(REPO, cfg['photo']))).convert('RGB')
    Lp = landmarks(photo, np.array(cfg['pick'], dtype=np.float64) if cfg.get('pick') else None)
    if Lp is None:
        sys.exit('no face found in the photo')
    M = prepare(load_dump(dump_path))
    tex = load_tex(M['tex'], 1024)
    skip = [i for k in cfg.get('skip', []) for i in SKIP[k]]
    d, err0 = shape_offsets(M, M['V'], Lp, tex, skip, depth=cfg.get('depth', 0.0), eye_shape=cfg.get('eyeShape', 0.0 if 'eyes' in cfg.get('skip', []) else 1.0))
    delta = cfg.get('shape', 1.0) * d
    if cfg.get('smooth'):
        delta = smooth_face(M, M['V'], delta, cfg['smooth'])
    V = M['V'] + delta
    _, _, L1, _ = pose_to(M, V, Lp, tex)
    err1, _ = fit_error(L1, Lp)
    out, info, posed = paint(M, V, Lp, photo, tex, cfg)
    os.makedirs(outdir, exist_ok=True)
    np.savez_compressed(os.path.join(outdir, 'shape.npz'), delta=delta.astype(np.float32))
    to_img(out).save(os.path.join(outdir, 'head.jpg'), quality=92)
    info.pop('landmarks_photo')
    info.update({'fit_before': round(err0, 4), 'fit_after': round(err1, 4),
                 'max_move_mm': round(float(np.abs(delta).max()) * 1000, 1)})
    json.dump(info, open(os.path.join(outdir, 'info.json'), 'w'), indent=1)
    print(json.dumps(info))



def smooth_face(M, V, delta, iters, lam=0.45):
    """Soften creases on the face (younger, rounder) without moving eyes,
    lips or the outline: Laplacian smoothing weighted by the face mask."""
    w = M['_face_w'].copy()
    w[M['small'] | ~M['skin'] | M['_protect']] = 0
    tris = M['tris'][M['tmat'] == M['head']]
    n = len(V)
    import scipy.sparse as sp
    i = np.concatenate([tris[:, 0], tris[:, 1], tris[:, 2], tris[:, 1], tris[:, 2], tris[:, 0]])
    j = np.concatenate([tris[:, 1], tris[:, 2], tris[:, 0], tris[:, 0], tris[:, 1], tris[:, 2]])
    A = sp.coo_matrix((np.ones(len(i)), (i, j)), shape=(n, n)).tocsr()
    A.data[:] = 1
    deg = np.asarray(A.sum(1)).ravel()
    w[deg == 0] = 0  # not on the head surface (lashes, brows cards)
    P = V + delta
    for _ in range(iters):
        avg = (A @ P) / np.maximum(deg, 1)[:, None]
        P = P + (lam * w)[:, None] * (avg - P)
    return P - V


if __name__ == '__main__':
    main(*sys.argv[1:4])
