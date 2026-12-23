"""Sculpts the 3D forms the site is drawn with and saves each as a point cloud.

Every form is a signed-distance sculpture (or the logo hands model), meshed, then
sampled into N points. File layout, little endian, one block after another:
  Int16 x,y,z per point (1.0 = 16384) | Int8 nx,ny,nz per point | Uint8 kind per point
kind: 0 body, 1 flame, 2 red, 3 bright detail

Run: python3 tools/forms/build_forms.py [name ...]   (needs numpy, scikit-image, trimesh)
"""
import json, sys, pathlib
import numpy as np
from skimage import measure
import trimesh

N = 16000
HERE = pathlib.Path(__file__).parent
OUT = HERE.parent.parent / "public/assets/forms"
rng = np.random.default_rng(7)

# ---------- distance helpers; p is (...,3) ----------
def L(v): return np.sqrt((v ** 2).sum(-1))
def ball(p, c, r): return L(p - np.array(c, float)) - r
def egg(p, c, r):
    r = np.array(r, float); q = (p - np.array(c, float)); k0 = L(q / r); k1 = L(q / r ** 2)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def cone(p, a, b, r0, r1):
    a, b = np.array(a, float), np.array(b, float); ab = b - a
    t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1)
    return L(p - a - t[..., None] * ab) - (r0 + (r1 - r0) * t)
def box(p, c, h, r=0.02):
    q = np.abs(p - np.array(c, float)) - (np.array(h, float) - r)
    return L(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - r
def disc(p, c, axis, r, h, rd=0.02):
    q = p - np.array(c, float); y = np.abs(q[..., axis]); o = [i for i in range(3) if i != axis]
    d = np.stack([np.sqrt((q[..., o] ** 2).sum(-1)) - r + rd, y - h + rd], -1)
    return L(np.maximum(d, 0)) + np.minimum(d.max(-1), 0) - rd
def ring(p, c, axis, R, r):
    q = p - np.array(c, float); o = [i for i in range(3) if i != axis]
    return np.sqrt((np.sqrt((q[..., o] ** 2).sum(-1)) - R) ** 2 + q[..., axis] ** 2) - r
def su(a, b, k=0.08):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def ssub(a, b, k=0.05):
    h = np.clip(0.5 - 0.5 * (a + b) / k, 0, 1); return a * (1 - h) - b * h + k * h * (1 - h)
def curve(pts, n=40):
    """Catmull-Rom through pts."""
    P = np.array(pts, float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); out = []
    for i in range(1, len(P) - 2):
        t = np.linspace(0, 1, max(2, n // (len(P) - 3)), endpoint=False)[:, None]; a, b, c, d = P[i - 1:i + 3]
        out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(out + [P[-2][None]])
def tube(p, pts, r, n=40, k=0.0):
    c = curve(pts, n); rs = np.interp(np.linspace(0, 1, len(c)), np.linspace(0, 1, len(np.atleast_1d(r))), np.atleast_1d(r)) if np.ndim(r) else np.full(len(c), r)
    d = np.full(p.shape[:-1], 9.0)
    for i in range(len(c) - 1): d = np.minimum(d, cone(p, c[i], c[i + 1], rs[i], rs[i + 1]))
    return d

# ---------- mesh + sample ----------
def mesh(f, lo=-1.25, hi=1.25, n=112):
    g = np.linspace(lo, hi, n); p = np.stack(np.meshgrid(g, g, g, indexing="ij"), -1).astype(np.float32)
    v, t, _, _ = measure.marching_cubes(f(p), 0, spacing=(g[1] - g[0],) * 3)
    return trimesh.Trimesh(v + lo, t[:, ::-1], process=True)
def sample(m, n, weight=None):
    w = m.area_faces.copy()
    if weight is not None: w = w * weight(m.triangles_center, m.face_normals)
    P, fi = trimesh.sample.sample_surface(m, n, face_weight=w / w.sum(), seed=11)
    nr = m.face_normals[fi]
    if (nr * (P - m.centroid)).sum(-1).mean() < 0: nr = -nr
    return P, nr
def parts(*items):
    """items: (sdf or mesh, kind, share)"""
    tot = sum(i[2] for i in items); P, K, R = [], [], []
    for it in items:
        m = it[0] if isinstance(it[0], trimesh.Trimesh) else mesh(it[0]); n = int(round(N * it[2] / tot))
        a, b = sample(m, n, it[3] if len(it) > 3 else None); P.append(a); R.append(b); K.append(np.full(n, it[1]))
    return np.vstack(P), np.vstack(R), np.concatenate(K)
def line(pts, n, r=0.012, k=300):
    c = curve(pts, k); s = np.r_[0, np.cumsum(L(np.diff(c, axis=0)))]; u = rng.random(n) * s[-1]
    P = np.stack([np.interp(u, s, c[:, i]) for i in range(3)], -1); d = rng.normal(size=(n, 3)); d /= L(d)[:, None]
    return P + d * r, d

# ---------- the forms ----------
def hands():
    data = json.load(open(HERE / "hands.json")); items = {0: [], 1: [], 2: []}
    for d in data:
        v = np.array(d["pos"], float).reshape(-1, 3)
        for t in reversed(d["tr"]):
            x, y, z, w = t["r"]; R = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
            v = (v * t["s"]) @ R.T + t["t"]
        k = 0 if "lum" in d["mat"].lower() else 1 if "lame" in d["mat"].lower() else 2
        m = trimesh.Trimesh(v, np.array(d["idx"]).reshape(-1, 3), process=False); items[k].append(m)
    M = {k: trimesh.util.concatenate(v) for k, v in items.items()}
    return parts((M[0], 0, 62), (M[1], 1, 27), (M[2], 2, 11))

def heart():
    def body(p):
        d = egg(p, (0.0, -0.12, 0), (0.5, 0.56, 0.42)); d = su(d, cone(p, (0, -0.1, 0), (0.24, -0.72, 0.1), 0.42, 0.12), 0.16)
        d = su(d, egg(p, (-0.33, 0.2, 0.05), (0.27, 0.29, 0.27)), 0.09); d = su(d, egg(p, (0.33, 0.27, -0.08), (0.24, 0.24, 0.25)), 0.09)
        g = tube(p, [(0.08, 0.32, 0.42), (0.06, 0.0, 0.47), (0.12, -0.35, 0.4), (0.26, -0.7, 0.2)], 0.035)
        return ssub(d, g, 0.05)
    def vessels(p):
        d = tube(p, [(-0.02, 0.2, 0.02), (-0.08, 0.6, 0.04), (0.04, 0.88, -0.02), (0.28, 0.86, -0.14), (0.36, 0.55, -0.26)], [0.17, 0.16, 0.145, 0.135, 0.12])
        for a, b in (((-0.06, 0.8, 0.0), (-0.13, 1.12, 0.02)), ((0.08, 0.86, -0.04), (0.08, 1.16, -0.02)), ((0.2, 0.86, -0.1), (0.27, 1.12, -0.08))): d = su(d, cone(p, a, b, 0.06, 0.05), 0.04)
        return d
    def pulm(p):
        d = tube(p, [(0.14, 0.2, 0.26), (0.16, 0.48, 0.24), (0.3, 0.66, 0.08), (0.62, 0.66, -0.02)], [0.15, 0.14, 0.12, 0.1])
        return np.minimum(d, tube(p, [(-0.34, 0.2, -0.02), (-0.36, 0.6, 0.0), (-0.34, 0.98, 0.0)], [0.12, 0.11, 0.1]))
    P, R, K = parts((body, 0, 66), (vessels, 2, 14), (pulm, 0, 11))
    cor = []
    for c in ([(0.08, 0.34, 0.41), (0.06, 0.0, 0.47), (0.12, -0.35, 0.41), (0.26, -0.7, 0.23)], [(0.07, 0.08, 0.47), (-0.12, -0.12, 0.45), (-0.2, -0.36, 0.34)],
              [(0.1, -0.02, 0.47), (0.26, -0.14, 0.4), (0.36, -0.34, 0.27)], [(-0.12, 0.2, 0.42), (-0.32, -0.02, 0.36), (-0.4, -0.25, 0.22)]): cor.append(line(c, N * 9 // 400, 0.014))
    return np.vstack([P] + [c[0] for c in cor]), np.vstack([R] + [c[1] * 0.3 + [0, 0, 0.9] for c in cor]), np.r_[K, np.full(sum(len(c[0]) for c in cor), 1)]

def brain():
    def fold(p):
        # winding stripes: 1 on the crest of a gyrus, 0 in a sulcus
        x, y, z = p[..., 0], p[..., 1], np.abs(p[..., 2])
        a = 10.5 * x + 3.0 * np.sin(4.6 * y + 1.1) + 1.7 * np.sin(6.3 * z + 3.1 * x) + 1.5 * np.sin(8.2 * y - 3.7 * x)
        return np.abs(np.sin(a))
    def cer(p):
        # seen from the side, front to the left
        q = p.copy(); q[..., 2] = np.abs(q[..., 2])
        d = egg(q, (-0.05, 0.14, 0.27), (0.84, 0.6, 0.34)); d = su(d, egg(q, (-0.18, -0.2, 0.33), (0.46, 0.25, 0.22)), 0.07)
        return d + 0.07 * (1 - np.clip(fold(p) / 0.6, 0, 1)) ** 1.3
    def cbl(p): return egg(p, (0.5, -0.36, 0), (0.32, 0.23, 0.36)) + 0.022 * np.sin((p[..., 1] + 0.25 * p[..., 0]) * 62)
    def stem(p): return tube(p, [(0.14, -0.2, 0), (0.2, -0.55, 0), (0.3, -0.98, 0)], [0.15, 0.13, 0.085])
    ridge = lambda c, n: (0.04 + np.exp(-((1 - fold(c)) / 0.16) ** 2)) * (np.abs(c[:, 2]) > 0.12)
    P, R, K = parts((mesh(cer, n=150), 0, 78, ridge), (cbl, 1, 14), (stem, 0, 8))
    return P, R, K

def kidneys():
    def bean(p, s):
        q = p.copy(); q[..., 0] = q[..., 0] * s - 0.52; q[..., 1] = q[..., 1] - 0.05 * s  # his left kidney sits a little higher
        a = 0.2; x = q[..., 0] * np.cos(a) + q[..., 1] * np.sin(a); y = -q[..., 0] * np.sin(a) + q[..., 1] * np.cos(a); r = np.stack([x, y - 0.18, q[..., 2]], -1)
        r[..., 0] = r[..., 0] + 0.35 * r[..., 1] ** 2
        d = egg(r, (0, 0, 0), (0.29, 0.52, 0.24)); return ssub(d, egg(r, (-0.32, 0, 0), (0.17, 0.17, 0.2)), 0.09)
    both = lambda p: np.minimum(bean(p, 1), bean(p, -1))
    ART = lambda p: np.minimum(cone(p, (-0.07, 1.0, -0.05), (-0.07, -0.95, -0.05), 0.075, 0.065), np.minimum(tube(p, [(-0.07, 0.3, -0.05), (0.15, 0.3, 0), (0.38, 0.2, 0)], [0.05, 0.035]), tube(p, [(-0.07, 0.24, -0.05), (-0.2, 0.26, 0), (-0.38, 0.2, 0)], [0.05, 0.035])))
    VEIN = lambda p: np.minimum(cone(p, (0.1, 1.0, -0.05), (0.1, -0.95, -0.05), 0.085, 0.075), np.minimum(tube(p, [(0.1, 0.14, -0.05), (0.22, 0.14, 0), (0.38, 0.12, 0)], [0.05, 0.04]), tube(p, [(0.1, 0.1, -0.05), (-0.18, 0.12, 0.06), (-0.38, 0.12, 0)], [0.045, 0.04])))
    mx = lambda p: p * np.array([-1, 1, 1], np.float32)  # vena cava on the patient's right, aorta on the left
    art, vein = (lambda p: ART(mx(p))), (lambda p: VEIN(mx(p)))
    ur = lambda p: np.minimum(tube(p, [(0.36, 0.05, 0), (0.3, -0.3, 0), (0.3, -0.65, 0), (0.2, -1.02, 0.02)], [0.05, 0.03, 0.03]), tube(p, [(-0.36, 0.05, 0), (-0.3, -0.3, 0), (-0.3, -0.65, 0), (-0.2, -1.02, 0.02)], [0.05, 0.03, 0.03]))
    return parts((both, 0, 70), (art, 2, 11), (vein, 1, 11), (ur, 3, 8))

def bone():
    # femur, tilted
    def f(p):
        a = -0.42; q = np.stack([p[..., 0] * np.cos(a) - p[..., 1] * np.sin(a), p[..., 0] * np.sin(a) + p[..., 1] * np.cos(a), p[..., 2]], -1)
        d = tube(q, [(0.02, 0.62, 0), (-0.02, 0.2, 0.03), (-0.01, -0.3, 0.03), (0.0, -0.74, 0)], [0.13, 0.095, 0.095, 0.15])
        d = su(d, cone(q, (0.0, 0.62, 0), (0.27, 0.9, 0), 0.12, 0.1), 0.08); d = su(d, ball(q, (0.32, 0.95, 0), 0.19), 0.035)
        d = su(d, egg(q, (-0.1, 0.74, 0), (0.13, 0.19, 0.13)), 0.08)
        d = su(d, egg(q, (-0.17, -0.92, -0.02), (0.17, 0.18, 0.24)), 0.09); d = su(d, egg(q, (0.17, -0.92, -0.02), (0.17, 0.18, 0.24)), 0.09)
        return ssub(d, cone(q, (0, -1.1, 0.24), (0, -0.85, 0.26), 0.07, 0.05), 0.05)
    return parts((lambda p: f(p * 0.98), 0, 100))

def baby():
    # curled up, facing left, with the cord
    def body(p):
        d = egg(p, (-0.2, 0.42, 0), (0.37, 0.34, 0.31)); d = su(d, egg(p, (-0.4, 0.3, 0), (0.17, 0.16, 0.18)), 0.1); d = su(d, ball(p, (-0.565, 0.32, 0), 0.032), 0.05)
        d = su(d, tube(p, [(0.05, 0.22, 0), (0.33, 0.05, 0), (0.38, -0.25, 0), (0.2, -0.5, 0)], [0.17, 0.25, 0.28, 0.24]), 0.08)
        for z in (0.17, -0.17):
            d = su(d, tube(p, [(0.2, 0.05, z), (0.02, -0.12, z * 1.25), (-0.22, 0.02, z * 1.0)], [0.085, 0.07, 0.05]), 0.04); d = su(d, ball(p, (-0.28, 0.06, z * 0.9), 0.065), 0.04)
            d = su(d, tube(p, [(0.15, -0.5, z * 0.9), (-0.22, -0.28, z * 1.1), (-0.17, -0.58, z * 0.8)], [0.15, 0.105, 0.06], ), 0.05)
            d = su(d, egg(p, (-0.27, -0.65, z * 0.8), (0.12, 0.055, 0.06)), 0.05)
        return su(d, egg(p, (-0.08, 0.38, 0.3), (0.06, 0.085, 0.03)), 0.03)
    P, R, K = parts((body, 0, 80))
    c, cn = line([(-0.02, -0.15, 0.1), (-0.25, -0.2, 0.34), (-0.62, -0.3, 0.3), (-0.72, -0.62, 0.05), (-0.45, -0.88, -0.1)], N * 6 // 100, 0.03)
    u = rng.random(N * 14 // 100) * 2 * np.pi; r = 1.02 + rng.normal(size=u.size) * 0.022
    q = np.stack([np.cos(u) * r * 0.98, np.sin(u) * r, rng.normal(size=u.size) * 0.05], -1)
    return np.vstack([P, c, q]), np.vstack([R, cn, np.tile([0, 0, 1.0], (len(q), 1))]), np.r_[K, np.full(len(c), 2), np.full(len(q), 1)]

def teddy():
    def body(p):
        d = egg(p, (0, -0.38, 0), (0.42, 0.45, 0.36)); d = su(d, egg(p, (0, 0.34, 0.04), (0.43, 0.38, 0.36)), 0.05)
        for s in (1, -1):
            d = su(d, ball(p, (0.34 * s, 0.68, 0), 0.155), 0.03); d = su(d, cone(p, (0.33 * s, -0.12, 0.08), (0.62 * s, -0.42, 0.24), 0.15, 0.13), 0.04)
            d = su(d, cone(p, (0.24 * s, -0.7, 0.1), (0.42 * s, -0.83, 0.42), 0.18, 0.17), 0.04)
        return d
    face = lambda p: np.minimum(egg(p, (0, 0.23, 0.35), (0.17, 0.135, 0.12)), np.minimum(ball(p, (0.34, 0.68, 0.09), 0.09), np.minimum(ball(p, (-0.34, 0.68, 0.09), 0.09), np.minimum(ball(p, (0.45, -0.84, 0.5), 0.105), ball(p, (-0.45, -0.84, 0.5), 0.105)))))
    eyes = lambda p: np.minimum(ball(p, (0.15, 0.42, 0.37), 0.045), np.minimum(ball(p, (-0.15, 0.42, 0.37), 0.045), egg(p, (0, 0.29, 0.47), (0.065, 0.045, 0.04))))
    hrt = lambda p: np.minimum(box(p, (0, -0.32, 0.36), (0.045, 0.13, 0.03)), box(p, (0, -0.32, 0.36), (0.13, 0.045, 0.03)))
    return parts((body, 0, 74), (face, 1, 15), (eyes, 3, 5), (hrt, 2, 6))

def stomach():
    def body(p):
        d = tube(p, [(0.3, 0.52, 0), (0.42, 0.18, 0.03), (0.33, -0.22, 0.06), (0.02, -0.5, 0.06), (-0.3, -0.42, 0.03), (-0.45, -0.26, 0)], [0.28, 0.36, 0.33, 0.25, 0.15, 0.1], 48)
        return d + 0.012 * np.sin(p[..., 0] * 14 + p[..., 1] * 9)
    oes = lambda p: tube(p, [(0.0, 1.1, -0.06), (0.0, 0.75, -0.05), (0.08, 0.5, 0), (0.2, 0.34, 0)], [0.075, 0.075, 0.09, 0.12])
    duo = lambda p: tube(p, [(-0.44, -0.27, 0), (-0.62, -0.18, -0.04), (-0.72, -0.4, -0.08), (-0.66, -0.75, -0.1), (-0.35, -0.86, -0.1), (0.05, -0.85, -0.1), (0.35, -0.95, -0.06)], [0.11, 0.115, 0.11, 0.105, 0.1, 0.095]) + 0.012 * np.sin(p[..., 0] * 48) * np.cos(p[..., 1] * 48)
    return parts((body, 0, 70), (oes, 0, 9), (duo, 1, 21))

def drop():
    def f(p):
        y = p[..., 1]; r = np.sqrt(p[..., 0] ** 2 + p[..., 2] ** 2); a = np.clip((y + 0.98) / 1.98, 0, 1)
        prof = 0.62 * np.sqrt(np.clip(1 - ((a - 0.33) / 0.33) ** 2, 0, 1)) * (a < 0.33) + 0.62 * np.clip(np.cos((a - 0.33) / 0.67 * np.pi / 2), 0, 1) ** 1.35 * (a >= 0.33)
        return np.where((y > 1.0) | (y < -0.98), 0.2, (r - prof) * 0.6)
    P, R, K = parts((f, 2, 60)); hx = []
    # a glucose ring inside the drop
    c = [np.array((0.27 * np.cos(t), -0.32 + 0.27 * np.sin(t), 0.05 * (-1) ** i)) for i, t in enumerate(np.arange(6) * np.pi / 3 + np.pi / 6)]
    for i in range(6):
        hx.append(line([c[i], c[(i + 1) % 6]], N // 60, 0.012, 60)); q = rng.normal(size=(N // 24, 3)); q /= L(q)[:, None]; hx.append((c[i] + q * 0.06, q))
        o = c[i] + (c[i] - [0, -0.32, 0]) * 0.55; hx.append(line([c[i], o], N // 120, 0.01, 40)); q = rng.normal(size=(N // 60, 3)); q /= L(q)[:, None]; hx.append((o + q * 0.035, q))
    return np.vstack([P] + [h[0] for h in hx]), np.vstack([R] + [h[1] for h in hx]), np.r_[K, np.full(sum(len(h[0]) for h in hx), 1)]

def needle():
    # a surgeon's needle drawing its thread through
    P, R, K = [], [], []
    a = np.linspace(-0.25, np.pi * 0.98, 90); pts = np.stack([0.62 * np.cos(a) + 0.1, 0.62 * np.sin(a) + 0.22, 0 * a], -1); r = np.interp(np.linspace(0, 1, 90), [0, 0.1, 0.8, 1], [0.045, 0.05, 0.042, 0.004])
    n = N * 34 // 100; u = rng.random(n) * 89; i = u.astype(int); c = pts[i] + (pts[np.minimum(i + 1, 89)] - pts[i]) * (u - i)[:, None]; d = rng.normal(size=(n, 3)); d /= L(d)[:, None]
    P.append(c + d * np.interp(u, np.arange(90), r)[:, None]); R.append(d); K.append(np.full(n, 3))
    th = [tuple(pts[0]), (0.55, -0.12, 0.05), (0.2, -0.3, 0.18), (-0.25, -0.18, 0.22), (-0.55, -0.35, 0.05), (-0.3, -0.62, -0.15), (0.25, -0.55, -0.12), (0.72, -0.62, 0.05), (0.98, -0.92, 0.1)]
    q, m = line(th, N * 30 // 100, 0.02); P.append(q); R.append(m); K.append(np.full(len(q), 1))
    for x in np.linspace(-0.75, 0.75, 7):  # finished stitches
        q, m = line([(x - 0.05, -0.99, 0), (x, -0.86, 0.14), (x + 0.05, -0.76, 0)], N * 3 // 100, 0.016); P.append(q); R.append(m); K.append(np.full(len(q), 1))
    q, m = line([(-1.0, -0.88, 0), (-0.4, -0.87, 0.03), (0.3, -0.88, 0.0), (1.0, -0.87, 0)], N * 15 // 100, 0.014); P.append(q); R.append(m); K.append(np.full(len(q), 2))
    return np.vstack(P), np.vstack(R), np.concatenate(K)

def pulse():
    x = [(-1.3, 0), (-0.78, 0), (-0.68, 0.13), (-0.56, 0), (-0.42, 0), (-0.34, -0.16), (-0.18, 0.98), (0.0, -0.62), (0.1, 0), (0.28, 0), (0.44, 0.24), (0.62, 0), (1.3, 0)]
    P, R, K = [], [], []
    for z, k, w, r in ((0, 1, 46, 0.03), (0, 2, 14, 0.012), (-0.22, 0, 14, 0.012), (-0.44, 0, 10, 0.012), (0.22, 0, 10, 0.012), (-0.66, 0, 6, 0.012)):
        s = np.array([(a, b * (1 - abs(z) * 0.9), z) for a, b in x], float); seg = L(np.diff(s, axis=0)); c = np.r_[0, np.cumsum(seg)]; n = N * w // 100
        u = rng.random(n) * c[-1]; d = rng.normal(size=(n, 3)); d /= L(d)[:, None]
        P.append(np.stack([np.interp(u, c, s[:, i]) for i in range(3)], -1) + d * r); R.append(d * 0.4 + [0, 0, 0.8]); K.append(np.full(n, k))
    return np.vstack(P) * 0.92, np.vstack(R), np.concatenate(K)

def flask():
    def prof(y): return np.interp(y, [-0.92, -0.84, -0.7, 0.28, 0.42, 0.86, 0.9, 0.98], [0.58, 0.68, 0.68, 0.2, 0.17, 0.17, 0.23, 0.23])
    glass = lambda p: np.where(np.abs(p[..., 1] - 0.03) > 0.95, 0.2, (np.sqrt(p[..., 0] ** 2 + p[..., 2] ** 2) - prof(p[..., 1])) * 0.7)
    liq = lambda p: np.maximum((np.sqrt(p[..., 0] ** 2 + p[..., 2] ** 2) - prof(p[..., 1]) + 0.05) * 0.7, np.maximum(p[..., 1] + 0.28 + 0.03 * np.sin(p[..., 0] * 7), -0.86 - p[..., 1]))
    bub = lambda p: np.minimum.reduce([ball(p, c, r) for c, r in (((0.05, -0.12, 0.05), 0.07), ((-0.09, 0.08, 0), 0.05), ((0.05, 0.3, 0.02), 0.045), ((-0.02, 0.6, 0), 0.05), ((0.05, 1.08, 0), 0.06))])
    return parts((glass, 0, 50), (liq, 2, 40), (bub, 1, 10))

def stethoscope():
    t = lambda p: np.minimum.reduce([tube(p, [(-0.42, 1.0, 0.12), (-0.46, 0.6, 0.02), (-0.34, 0.2, 0), (-0.06, -0.08, 0)], 0.036), tube(p, [(0.3, 1.0, 0.12), (0.34, 0.6, 0.02), (0.22, 0.2, 0), (-0.06, -0.08, 0)], 0.036),
        tube(p, [(-0.06, -0.08, 0), (-0.1, -0.45, 0.04), (0.1, -0.88, 0.05), (0.52, -0.86, 0.04), (0.74, -0.5, 0.02), (0.68, -0.14, 0.02)], 0.042, 60)])
    tips = lambda p: np.minimum(egg(p, (-0.38, 1.04, 0.15), (0.07, 0.06, 0.06)), egg(p, (0.26, 1.04, 0.15), (0.07, 0.06, 0.06)))
    head = lambda p: np.minimum(ring(p, (0.66, 0.1, 0.08), 2, 0.22, 0.035), disc(p, (0.66, 0.1, 0.03), 2, 0.2, 0.06))
    return parts((t, 0, 58), (tips, 1, 8), (head, 1, 34))

def lamp():
    # agal vilakku: the clay lamp that is never allowed to go out
    def bowl(p):
        q = p.copy(); f = np.clip((p[..., 0] - 0.25) / 0.6, 0, 1); q[..., 2] = q[..., 2] * (1 + 1.6 * f); 
        r = np.sqrt(q[..., 0] ** 2 + q[..., 2] ** 2) / (0.68 + 0.28 * f * (p[..., 0] > 0)); y = p[..., 1] + 0.25
        o = np.sqrt((r * 0.68) ** 2 + (y * 1.35) ** 2) - 0.66; i = np.sqrt((r * 0.68) ** 2 + ((y - 0.06) * 1.45) ** 2) - 0.58
        return np.maximum(np.maximum(o, -i), y - 0.06) * 0.6
    foot = lambda p: disc(p, (0, -0.76, 0), 1, 0.3, 0.05)
    def fl(p):
        y = np.clip((p[..., 1] + 0.22) / 1.12, 0, 1); cx = 0.6 + 0.07 * np.sin(y * 4.2); r = np.sqrt((p[..., 0] - cx) ** 2 + p[..., 2] ** 2)
        pr = 0.24 * np.clip(np.sin(np.pi * y ** 0.62), 0, 1) ** 0.95 * (1 - 0.35 * y); return np.where((p[..., 1] < -0.22) | (p[..., 1] > 0.9), 0.2, (r - pr) * 0.6)
    P, R, K = parts((bowl, 0, 55), (foot, 0, 6), (fl, 1, 33), (lambda p: fl((p - [0.6, -0.08, 0]) * 1.9 + [0.6, -0.08, 0]), 3, 6))
    P = P - [0.12, 0, 0]; return P, R, K

def pin():
    def one(p, c, s):
        q = (p - np.array(c)) / s; d = ball(q, (0, 0.42, 0), 0.42); d = su(d, cone(q, (0, 0.3, 0), (0, -0.62, 0), 0.34, 0.01), 0.1); return ssub(d, disc(q, (0, 0.42, 0), 2, 0.17, 1.0), 0.03) * s
    big = lambda p: one(p, (0, 0.0, 0.1), 1.0); two = lambda p: np.minimum(one(p, (-0.72, -0.28, -0.25), 0.55), one(p, (0.74, -0.24, -0.2), 0.55))
    P, R, K = parts((big, 1, 52), (two, 0, 30)); G = []
    for c, s in (((0, -0.62, 0.1), 0.36), ((-0.72, -0.62, -0.25), 0.22), ((0.74, -0.58, -0.2), 0.22)):
        for k in (1, 1.6): u = rng.random(N * 3 // 100) * 6.283; G.append(np.stack([c[0] + np.cos(u) * s * k, np.full(u.size, c[1]), c[2] + np.sin(u) * s * k], -1) + rng.normal(size=(u.size, 3)) * 0.008)
    G = np.vstack(G); return np.vstack([P, G]), np.vstack([R, np.tile([0, 0.3, 0.9], (len(G), 1))]), np.r_[K, np.full(len(G), 3)]

def phone():
    def f(p):
        a = 0.62; q = np.stack([p[..., 0] * np.cos(a) + p[..., 1] * np.sin(a), -p[..., 0] * np.sin(a) + p[..., 1] * np.cos(a), p[..., 2]], -1)
        d = tube(q, [(0.22, 0.72, 0), (-0.2, 0.5, 0), (-0.32, 0, 0), (-0.2, -0.5, 0), (0.22, -0.72, 0)], [0.13, 0.17, 0.14, 0.17, 0.13])
        for s in (1, -1): d = su(d, egg(q, (0.2, 0.62 * s, 0), (0.19, 0.25, 0.23)), 0.09)
        return d
    P, R, K = parts((f, 0, 74)); G = []
    for i, r in enumerate((0.42, 0.64, 0.86)):
        u = np.pi * 0.08 + rng.random(N * (6 + 3 * i) // 100) * np.pi * 0.34; G.append(np.stack([0.22 + np.cos(u) * r, 0.2 + np.sin(u) * r, 0 * u], -1) + rng.normal(size=(u.size, 3)) * 0.012)
    G = np.vstack(G); return np.vstack([P, G]), np.vstack([R, np.tile([0, 0, 1.0], (len(G), 1))]), np.r_[K, np.full(len(G), 1)]

def bed():
    fr = lambda p: np.minimum.reduce([box(p, (0, -0.3, 0), (0.95, 0.035, 0.42))] + [cone(p, (x, -0.3, z), (x, -0.78, z), 0.03, 0.03) for x in (-0.85, 0.85) for z in (-0.36, 0.36)] + [ring(p, (x, -0.82, z), 2, 0.055, 0.025) for x in (-0.85, 0.85) for z in (-0.36, 0.36)]
        + [box(p, (-0.96, 0.02, 0), (0.025, 0.34, 0.42)), box(p, (0.96, -0.1, 0), (0.025, 0.22, 0.42))])
    mat = lambda p: np.minimum(box(p, (0.17, -0.17, 0), (0.76, 0.09, 0.39), 0.06), box(np.stack([p[..., 0] * 0.87 + (p[..., 1]) * -0.5, p[..., 0] * 0.5 + p[..., 1] * 0.87, p[..., 2]], -1), (-0.62, -0.34, 0), (0.3, 0.08, 0.38), 0.06))
    pil = lambda p: egg(np.stack([p[..., 0] * 0.87 - p[..., 1] * 0.5, p[..., 0] * 0.5 + p[..., 1] * 0.87, p[..., 2]], -1), (-0.7, -0.2, 0), (0.18, 0.09, 0.28))
    iv = lambda p: np.minimum(cone(p, (-0.62, -0.82, -0.62), (-0.62, 0.98, -0.62), 0.022, 0.022), np.minimum(cone(p, (-0.8, 0.96, -0.62), (-0.44, 0.96, -0.62), 0.018, 0.018), egg(p, (-0.44, 0.72, -0.62), (0.1, 0.18, 0.06))))
    return parts((fr, 0, 38), (mat, 3, 30), (pil, 1, 12), (iv, 1, 12))

FORMS = dict(hands=hands, heart=heart, brain=brain, kidneys=kidneys, bone=bone, baby=baby, teddy=teddy, stomach=stomach, drop=drop, needle=needle, pulse=pulse, flask=flask, stethoscope=stethoscope, lamp=lamp, pin=pin, phone=phone, bed=bed)

def save(name):
    P, R, K = FORMS[name](); i = rng.choice(len(P), N, replace=len(P) < N); P, R, K = P[i], R[i], K[i]
    c = (P.max(0) + P.min(0)) / 2; P = P - c; P = P / np.abs(P).max(); R = R / np.maximum(L(R)[:, None], 1e-6)
    OUT.mkdir(parents=True, exist_ok=True)
    with open(OUT / f"{name}.bin", "wb") as f:
        f.write((np.round(P * 16384 / 16) * 16).astype("<i2").tobytes()); f.write(np.round(R * 127 / 4).clip(-31, 31).astype("i1").__mul__(4).astype("i1").tobytes()); f.write(K.astype("u1").tobytes())
    print(name, len(P), np.bincount(K, minlength=4))

if __name__ == "__main__":
    for n in (sys.argv[1:] or FORMS): save(n)
