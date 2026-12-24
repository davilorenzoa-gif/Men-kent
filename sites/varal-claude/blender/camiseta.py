"""Camiseta com simulação de tecido de verdade. Gera modelo/camiseta.json:
repouso (aberta), 'tomba' (girando no tambor) e 'varal' (vento, em laço), cada uma comprimida em poucas componentes (PCA).
Uso: blender -b -P blender/camiseta.py -- tomba  (depois varal, depois junta)"""
import bpy, math, json, base64, os, sys
ETAPA = sys.argv[-1]   # tomba | varal | junta
TMP = os.environ.get('TMPV', '/tmp')
import numpy as np
from mathutils import Matrix, Vector
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NX, NZ, SX, SZ = 25, 32, 9, 11       # colunas e linhas do corpo; colunas da manga e linhas da cava
W, ALT = .60, 1.62                    # meia largura e altura do corpo
verts, faces, uv, idx = [], [], [], {}
def ombro(x): return ALT - .13 * (abs(x) / W) ** 1.2
def gola(x, frente):
    g = .235
    if abs(x) >= g: return 0
    return (.21 if frente else .055) * math.sqrt(max(0, 1 - (x / g) ** 2))
def add(k, p, t):
    if k in idx: return idx[k]
    idx[k] = len(verts); verts.append(p); uv.append(t); return idx[k]
def corpo(i, j, f):
    u = i / (NX - 1); x = (u * 2 - 1) * W; topo = ombro(x) - gola(x, f); z = topo * j / (NZ - 1)
    lado = i in (0, NX - 1)
    noombro = j == NZ - 1 and abs(x) >= .235
    seam = lado and j <= NZ - 1 - SZ + 1
    seam = (lado and j < NZ - SZ + 1) or noombro
    y = 0 if (seam or lado) else (-1 if f else 1) * .11 * math.sin(math.pi * u) ** .5 * (1 - .55 * (j / (NZ - 1)) ** 3)
    if noombro: y = 0
    if lado and not seam: y = (-1 if f else 1) * .05 * math.sin(math.pi * (j - (NZ - SZ)) / (SZ - 1))
    x2 = x * (1 - .045 * math.sin(math.pi * j / (NZ - 1)))
    k = ('c', i, j, 's' if seam or (lado and j in (NZ - SZ, NZ - 1)) else f)
    return add(k, (x2, y, z), (x, z, f))
def manga(l, a, b, f):                # l lado ±1, a 0..SX-1 pra fora, b 0..SZ-1 de baixo pra cima
    if a == 0: return corpo(0 if l < 0 else NX - 1, NZ - SZ + b, f)
    t = a / (SX - 1); v = b / (SZ - 1)
    z0 = (ombro(W)) * (NZ - SZ) / (NZ - 1); z1 = ombro(W)
    top = (W + .43 * t, z1 - .27 * t); bot = (W + .27 * t, z0 - .10 * t)
    x = bot[0] + (top[0] - bot[0]) * v; z = bot[1] + (top[1] - bot[1]) * v
    seam = b in (0, SZ - 1); y = 0 if seam else (-1 if f else 1) * .07 * math.sin(math.pi * v)
    return add(('m', l, a, b, 's' if seam else f), (l * x, y, z), (l * x, z, f, t))
def quad(a, b, c, d, inv): faces.append((a, b, c, d) if not inv else (d, c, b, a))
for f in (True, False):
    for i in range(NX - 1):
        for j in range(NZ - 1): quad(corpo(i, j, f), corpo(i + 1, j, f), corpo(i + 1, j + 1, f), corpo(i, j + 1, f), not f)
    for l in (-1, 1):
        for a in range(SX - 1):
            for b in range(SZ - 1): quad(manga(l, a, b, f), manga(l, a + 1, b, f), manga(l, a + 1, b + 1, f), manga(l, a, b + 1, f), (not f) ^ (l < 0))
verts = [(x, y, z - ALT / 2) for x, y, z in verts]
N = len(verts); print('vertices', N, 'faces', len(faces))

def cena():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.fps = 24; return s
def tecido(pos, pinos=None, q=9, press=0):
    me = bpy.data.meshes.new('t'); me.from_pydata(pos, [], faces); o = bpy.data.objects.new('t', me); bpy.context.collection.objects.link(o)
    if pinos is not None:
        g = o.vertex_groups.new(name='pin')
        for k, w in pinos.items(): g.add([k], w, 'REPLACE')
    m = o.modifiers.new('c', 'CLOTH'); c = m.settings
    c.quality = q; c.mass = .25; c.tension_stiffness = 14; c.compression_stiffness = 14; c.shear_stiffness = 7; c.bending_stiffness = .22
    c.tension_damping = c.compression_damping = 5; c.air_damping = 1.1
    if pinos is not None: c.vertex_group_mass = 'pin'
    k = m.collision_settings; k.collision_quality = 3; k.distance_min = .012; k.use_self_collision = True; k.self_distance_min = .012; k.self_friction = 4
    return o, m
def quadros(o, a, b, passo):
    s = bpy.context.scene; out = []
    for f in range(1, b + 1):
        s.frame_set(f)
        if f >= a and (f - a) % passo == 0:
            e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
            v = np.empty(N * 3); e.vertices.foreach_get('co', v); out.append(v.reshape(N, 3).copy())
    return np.array(out)

if ETAPA == 'tomba':
    # --- 1. tombando no tambor (eixo Y), raio 1,05 -------------------------------------------------
    s = cena(); R = 1.02
    bv, bf = [], []; n = 40
    for k in range(n):
        a = 2 * math.pi * k / n; r = R + .06
        bv += [(r * math.cos(a), -.62, r * math.sin(a)), (r * math.cos(a), .62, r * math.sin(a))]
    for k in range(n): a, b = 2 * k, 2 * ((k + 1) % n); bf.append((a, a + 1, b + 1, b))
    for t in range(3):                    # aletas
        a = 2 * math.pi * t / 3; ps = []
        for da, r in ((-.16, R), (0, R - .24), (.16, R)):
            for y in (-.62, .62): ps.append((r * math.cos(a + da), y, r * math.sin(a + da)))
        q = len(bv); bv += ps; bf += [(q, q + 1, q + 3, q + 2), (q + 2, q + 3, q + 5, q + 4)]
    bv += [(-2, -.62, -2), (2, -.62, -2), (2, -.62, 2), (-2, -.62, 2), (-2, .62, -2), (2, .62, -2), (2, .62, 2), (-2, .62, 2)]
    q = len(bv) - 8; bf += [(q, q + 1, q + 2, q + 3), (q + 4, q + 5, q + 6, q + 7)]
    me = bpy.data.meshes.new('d'); me.from_pydata(bv, [], bf); d = bpy.data.objects.new('d', me); bpy.context.collection.objects.link(d)
    d.modifiers.new('col', 'COLLISION'); d.collision.thickness_outer = .06; d.collision.thickness_inner = .3; d.collision.use_culling = False; d.collision.cloth_friction = 25
    for f, ang in ((1, 0), (300, 300 / 24 * 1.05 * 2 * math.pi * .47)):
        d.rotation_euler.y = -ang; d.keyframe_insert('rotation_euler', frame=f)
    for fc in d.animation_data.action.fcurves:
        for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'
    esc = .86
    o, m = tecido([(x * esc, y * esc, z * esc - .05) for x, y, z in verts])
    s.frame_end = 210; m.point_cache.frame_end = 210
    T = quadros(o, 96, 205, 3) / esc; np.save(TMP + '/T.npy', T); print('tomba', T.shape, np.abs(T).max())


if ETAPA == 'varal':
    # --- 2. no varal com vento --------------------------------------------------------------------
    s = cena()
    pin = {}
    for k, (x, y, z) in enumerate(verts):
        for px in (-.44, .44):
            if abs(x - px) < .05 and z + ALT / 2 > ombro(px) - .05: pin[k] = 1.0
    print('pinos', len(pin))
    o, m = tecido(verts, pin)
    bpy.ops.object.effector_add(type='WIND', location=(0, 3, 0), rotation=(math.radians(90), 0, 0)); w = bpy.context.object
    w.field.noise = 1.2; w.field.seed = 4
    for f, v in ((1, 0), (30, 260), (55, 90), (80, 330), (105, 120), (130, 300), (160, 90), (190, 280)): w.field.strength = v * 3.2; w.field.keyframe_insert('strength', frame=f)
    s.frame_end = 190; m.point_cache.frame_end = 190
    H = quadros(o, 60, 188, 3); print('varal', H.shape, H[:, :, 1].min(), H[:, :, 1].max())
    np.save(TMP + '/H.npy', H)

if ETAPA == 'junta':
    T = np.load(TMP + '/T.npy'); H = np.load(TMP + '/H.npy')
    L = 12                                 # fecha o laço do vento: os últimos quadros voltam pro primeiro
    H0 = H[:L].copy(); H = H[L:].copy()
    for i in range(L):
        a = (i + 1) / (L + 1); a = a * a * (3 - 2 * a); q = len(H) - L + i; H[q] = H[q] * (1 - a) + H0[i] * a
    def yup(a): return np.stack([a[..., 0], a[..., 2], -a[..., 1]], -1)
    def b64(a): return base64.b64encode(a.astype('<i2').tobytes()).decode()
    def pca(F, k):
        F = yup(F); cen = F.mean(1, keepdims=True); F = F - cen; X = F.reshape(len(F), -1); med = X.mean(0); U, S, V = np.linalg.svd(X - med, full_matrices=False)
        C = U[:, :k] * S[:k]; B = V[:k]; e = np.abs((C @ B + med) - X); print('pca', k, 'erro médio', e.mean(), 'max', e.max())
        sc = np.abs(B).max(1); C = C * sc; B = B / sc[:, None]
        return dict(n=len(F), k=k, media=b64(med / 2 * 32767), base=b64(B * 32767), coef=[[round(float(x), 5) for x in l] for l in C], centro=[[round(float(x), 4) for x in c[0]] for c in cen])
    V = yup(np.array(verts))
    U = np.array([[u[0], u[1]] for u in uv]); fr = [1 if u[2] else 0 for u in uv]
    tri = [i for f in faces for i in (f[0], f[1], f[2], f[0], f[2], f[3])]
    json.dump(dict(n=N, pos=b64(V / 2 * 32767), uv=b64(U / 2 * 32767), frente=base64.b64encode(bytes(fr)).decode(), tri=base64.b64encode(np.array(tri, '<u2').tobytes()).decode(), tomba=pca(T, 14), varal=pca(H, 8)), open(AQUI + '/modelo/camiseta.json', 'w'), separators=(',', ':'))
    print('KB', os.path.getsize(AQUI + '/modelo/camiseta.json') / 1024)
