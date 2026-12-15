# Cena PRENSA: frutas reais (Poly Haven, CC0) em órbita mergulham na garrafa,
# o suco sobe e a tampa rosqueia. Uso:
# blender -b -P cena.py -- <modo> <saida> [sabor] [frame_ini frame_fim] [res] [samples]
#   modo = seq (sequência) | still (garrafa cheia, 1 quadro)
import bpy, bmesh, math, sys, random, os
from mathutils import Vector, Euler

A = sys.argv[sys.argv.index("--") + 1:]
MODO, OUT = A[0], A[1]
SABOR = A[2] if len(A) > 2 else "verde"
F0 = int(A[3]) if len(A) > 3 else 1
F1 = int(A[4]) if len(A) > 4 else 96
RES = int(A[5]) if len(A) > 5 else 1000
SAMP = int(A[6]) if len(A) > 6 else 40
DIR = os.environ.get("MODELOS", os.path.dirname(os.path.abspath(__file__)))
HDRI = "/home/user/Men-kent/gudev/efeitos/hdri/studio.exr"
N = 144

SABORES = {
    "verde": dict(cor=(0.035, 0.18, 0.008), frutas=["food_kiwi_01", "food_lime_01", "food_apple_01", "food_ginger_01", "food_pears_asian_01", "lemon"]),
    "rubi": dict(cor=(0.42, 0.02, 0.06), frutas=["food_pomegranate_01", "food_lychee_01", "food_apple_01", "food_lychee_01", "food_pomegranate_01", "food_lychee_01", "food_apple_01"]),
    "sol": dict(cor=(0.85, 0.48, 0.03), frutas=["lemon", "food_pears_asian_01", "food_ginger_01", "lemon", "food_pears_asian_01", "lemon", "food_ginger_01"]),
}
SABORES["seu"] = dict(SABORES["verde"])
S = SABORES[SABOR]

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = SAMP
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 10
sc.cycles.transmission_bounces = 10
sc.cycles.glossy_bounces = 4
sc.cycles.diffuse_bounces = 2
sc.cycles.use_adaptive_sampling = True
sc.render.film_transparent = True
sc.cycles.film_transparent_glass = True
sc.render.resolution_x = sc.render.resolution_y = RES
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGBA"
sc.render.image_settings.compression = 30
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = "AgX - Punchy"
sc.frame_start, sc.frame_end = F0, F1

# --- mundo: HDRI de estúdio só pra luz/reflexo
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
nt = w.node_tree; bg = nt.nodes["Background"]
env = nt.nodes.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(HDRI)
nt.links.new(env.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 0.8

def luz(nome, loc, energia, cor, tam):
    l = bpy.data.lights.new(nome, "AREA"); l.energy = energia; l.color = cor; l.size = tam
    o = bpy.data.objects.new(nome, l); sc.collection.objects.link(o); o.location = loc
    d = Vector((0, 0, 0.11)) - Vector(loc); o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return o
luz("key", (0.45, -0.55, 0.55), 60, (1, 0.95, 0.88), 0.35)
luz("rimL", (-0.5, 0.35, 0.3), 45, (1.0, 0.75, 0.45), 0.12)
luz("rimR", (0.5, 0.45, 0.25), 35, (0.8, 0.9, 1.0), 0.12)
luz("top", (0, 0, 0.8), 15, (1, 1, 1), 0.4)

# --- garrafa (perfil girado)
def torno(nome, perfil, segs=96):
    bm = bmesh.new()
    vs = [bm.verts.new((r, 0, z)) for r, z in perfil]
    for a, b in zip(vs, vs[1:]): bm.edges.new((a, b))
    bmesh.ops.spin(bm, geom=bm.verts[:] + bm.edges[:], cent=(0, 0, 0), axis=(0, 0, 1), angle=math.tau, steps=segs, use_merge=True)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(nome, me); sc.collection.objects.link(o); return o

perfil = [(0, 0.0), (0.028, 0.0), (0.0335, 0.004), (0.0345, 0.012), (0.0345, 0.135), (0.033, 0.15),
          (0.024, 0.168), (0.0165, 0.18), (0.0145, 0.186), (0.0145, 0.205), (0.0135, 0.206)]
garrafa = torno("garrafa", perfil)
m = garrafa.modifiers.new("s", "SOLIDIFY"); m.thickness = 0.0022; m.offset = -1
garrafa.modifiers.new("sub", "SUBSURF").levels = 1
vidro = bpy.data.materials.new("vidro"); vidro.use_nodes = True
p = vidro.node_tree.nodes["Principled BSDF"]
p.inputs["Transmission Weight"].default_value = 1; p.inputs["Roughness"].default_value = 0.03
p.inputs["IOR"].default_value = 1.47; p.inputs["Base Color"].default_value = (0.97, 1, 0.98, 1)
garrafa.data.materials.append(vidro)

# --- suco (cilindro que sobe)
suco = torno("suco", [(0, 0.0), (0.026, 0.0), (0.031, 0.003), (0.0321, 0.01), (0.0321, 1.0), (0, 1.0)], 64)
suco.location.z = 0.0025
mat = bpy.data.materials.new("suco"); mat.use_nodes = True
ps = mat.node_tree.nodes["Principled BSDF"]
c = S["cor"]
ps.inputs["Base Color"].default_value = (*c, 1)
ps.inputs["Roughness"].default_value = 0.08
ps.inputs["Transmission Weight"].default_value = 0.12
ps.inputs["IOR"].default_value = 1.34
ps.inputs["Subsurface Weight"].default_value = 0.35
ps.inputs["Subsurface Radius"].default_value = (c[0] + 0.2, c[1] + 0.2, c[2] + 0.1)
ps.inputs["Subsurface Scale"].default_value = 0.01
suco.data.materials.append(mat)

# --- rótulo kraft
rot = torno("rotulo", [(0.0358, 0.045), (0.0358, 0.112)], 96)
# UV cilíndrica simples
me = rot.data; uv = me.uv_layers.new()
for poly in me.polygons:
    for li in poly.loop_indices:
        v = me.vertices[me.loops[li].vertex_index].co
        u = (math.atan2(v.y, v.x) / math.tau) % 1.0
        uv.data[li].uv = (u, (v.z - 0.045) / 0.067)
# conserta a costura
for poly in me.polygons:
    us = [uv.data[li].uv[0] for li in poly.loop_indices]
    if max(us) - min(us) > 0.5:
        for li in poly.loop_indices:
            if uv.data[li].uv[0] < 0.5: uv.data[li].uv[0] += 1
ml = bpy.data.materials.new("rot"); ml.use_nodes = True
pl = ml.node_tree.nodes["Principled BSDF"]; pl.inputs["Roughness"].default_value = 0.95; pl.inputs["Specular IOR Level"].default_value = 0.15
tx = ml.node_tree.nodes.new("ShaderNodeTexImage"); tx.image = bpy.data.images.load(f"{DIR}/" + os.environ.get("ROTULO", f"label_{SABOR}.png"))
ml.node_tree.links.new(tx.outputs[0], pl.inputs["Base Color"])
rot.data.materials.append(ml)


# --- tampa
bpy.ops.mesh.primitive_cylinder_add(vertices=72, radius=0.0168, depth=0.02)
tampa = bpy.context.object; tampa.name = "tampa"
bv = tampa.modifiers.new("b", "BEVEL"); bv.width = 0.0016; bv.segments = 3
mt = bpy.data.materials.new("tampa"); mt.use_nodes = True
pt = mt.node_tree.nodes["Principled BSDF"]
pt.inputs["Base Color"].default_value = (0.02, 0.02, 0.018, 1); pt.inputs["Roughness"].default_value = 0.35
tampa.data.materials.append(mt)
for o in (tampa,): o.data.polygons.foreach_set("use_smooth", [True] * len(o.data.polygons))
# frisos da tampa
bpy.ops.mesh.primitive_cube_add(size=1)
friso = bpy.context.object; friso.scale = (0.0012, 0.0012, 0.0085); friso.location = (0.0172, 0, 0)
friso.data.materials.append(mt)
arr = bpy.data.objects.new("pivo", None); sc.collection.objects.link(arr)
friso.parent = tampa
for i in range(1, 48):
    f2 = friso.copy(); sc.collection.objects.link(f2); a = i / 48 * math.tau
    f2.location = (0.0172 * math.cos(a), 0.0172 * math.sin(a), 0); f2.rotation_euler.z = a; f2.parent = tampa

# --- frutas
def importa(nome):
    antes = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=f"{DIR}/{nome}/{nome}.gltf")
    novos = [o for o in bpy.data.objects if o not in antes and o.type == "MESH"]
    o = novos[0]
    for x in novos[1:]: bpy.data.objects.remove(x)
    o.parent = None
    # origem no centro do volume
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.origin_set(type="ORIGIN_GEOMETRY", center="BOUNDS")
    o.select_set(False)
    return o

frutas = []
cache = {}
for i, nome in enumerate(S["frutas"]):
    if nome in cache:
        o = cache[nome].copy(); sc.collection.objects.link(o)
    else:
        o = importa(nome); cache[nome] = o
    alvo = 0.075 if nome != "food_lychee_01" else 0.055
    o["base"] = alvo / max(o.dimensions)
    frutas.append(o)


random.seed(7)
K = len(frutas)
par = []
for i in range(K):
    par.append(dict(th=i / K * math.tau + random.uniform(-0.2, 0.2), r=random.uniform(0.13, 0.165),
                    z=0.04 + (i % 3) * 0.065 + random.uniform(-0.01, 0.01),
                    rot=Euler((random.uniform(0, 6), random.uniform(0, 6), random.uniform(0, 6))),
                    spin=Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-1, 1))) * 1.6))
# a 1ª fruta (kiwi) começa bem na frente da câmera: o filme abre nela
par[0].update(th=math.radians(-104), r=0.175, z=0.125)

def suave(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)
def entra(x): x = max(0, min(1, x)); return x * x * x

# --- gotas do respingo (12 por fruta), material de suco sem subsuperfície
mg = bpy.data.materials.new("gota"); mg.use_nodes = True
pg = mg.node_tree.nodes["Principled BSDF"]
pg.inputs["Base Color"].default_value = (*S["cor"], 1); pg.inputs["Roughness"].default_value = 0.05
pg.inputs["Transmission Weight"].default_value = 0.6; pg.inputs["IOR"].default_value = 1.34
bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=1)
gota0 = bpy.context.object; gota0.data.materials.append(mg)
for p in gota0.data.polygons: p.use_smooth = True
GOTAS = []
for i in range(K):
    for j in range(12):
        g = gota0 if (i == 0 and j == 0) else gota0.copy()
        if g is not gota0: sc.collection.objects.link(g)
        fi = random.uniform(0, math.tau); h = random.uniform(0.18, 0.42)
        GOTAS.append(dict(o=g, i=i, v=Vector((h * math.cos(fi), h * math.sin(fi), random.uniform(0.55, 1.05))), r=random.uniform(0.003, 0.0058)))

# --- condensação: gotinhas no vidro (uma malha só, some/aparece pelo material)
bm = bmesh.new()
random.seed(11)
for _ in range(650):
    z = random.uniform(0.008, 0.132)
    if 0.043 < z < 0.114 and random.random() < 0.85: continue   # quase nada em cima do rótulo
    a = random.uniform(0, math.tau); rr = random.uniform(0.0007, 0.0019)
    res = bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=5, radius=rr)
    vs = res["verts"]
    n = Vector((math.cos(a), math.sin(a), 0))
    for v in vs:
        # achata na direção da normal do vidro e encosta na superfície
        d = v.co.dot(n); v.co = v.co - n * d * 0.55 + n * (0.0347 + 0.0002) + Vector((0, 0, z))
bm.to_mesh(me2 := bpy.data.meshes.new("cond")); bm.free()
for p in me2.polygons: p.use_smooth = True
cond = bpy.data.objects.new("cond", me2); sc.collection.objects.link(cond)
mc = bpy.data.materials.new("cond"); mc.use_nodes = True
ntc = mc.node_tree; pc = ntc.nodes["Principled BSDF"]
pc.inputs["Transmission Weight"].default_value = 1; pc.inputs["IOR"].default_value = 1.33; pc.inputs["Roughness"].default_value = 0.04
tr = ntc.nodes.new("ShaderNodeBsdfTransparent"); mix = ntc.nodes.new("ShaderNodeMixShader")
out = ntc.nodes["Material Output"]
ntc.links.new(tr.outputs[0], mix.inputs[1]); ntc.links.new(pc.outputs[0], mix.inputs[2]); ntc.links.new(mix.outputs[0], out.inputs[0])
cond.data.materials.append(mc)

T_SEG = 6.0   # a sequência "dura" 6 s pra física das gotas
FIM_ENCHE = 0.135
def janela(i): return 0.22 + i * 0.065, 0.2

def pose(t):
    nivel = 0.004
    for i, o in enumerate(frutas):
        P = par[i]; ini, dur = janela(i)
        k = (t - ini) / dur
        th = P["th"] + t * 1.6 + entra(k) * 4.0
        if k <= 0:
            r, z, s = P["r"], P["z"] + 0.012 * math.sin(t * 9 + i), 1
        else:
            e = entra(k)
            r = P["r"] * (1 - e)
            z = P["z"] + (0.235 - P["z"]) * suave(k * 1.6) - 0.09 * suave((k - 0.6) / 0.4)
            s = 1 - 0.9 * suave(k * 1.2)
            if k >= 1: s = 0
        o.location = (r * math.cos(th), r * math.sin(th), z)
        o.rotation_euler = Euler(tuple(P["rot"][j] + P["spin"][j] * t * 3 for j in range(3)))
        sc_ = max(s, 0.0001) * o["base"]
        o.scale = (sc_, sc_, sc_)
        o.hide_render = s <= 0.001
        o["vis"] = s
        nivel += (FIM_ENCHE - 0.004) / K * suave((k - 0.55) / 0.5)
    suco.scale = (1, 1, max(nivel, 0.002))
    # respingo: quando a fruta some no gargalo (k = 0.82)
    for G in GOTAS:
        ini, dur = janela(G["i"]); te = ini + 0.82 * dur
        dt = (t - te) * T_SEG
        o = G["o"]
        if 0 < dt < 0.34:
            p = Vector((0, 0, 0.208)) + G["v"] * dt + Vector((0, 0, -4.9 * dt * dt))
            if p.z < 0.0: o.hide_render = True; continue
            o.location = p; rr = G["r"] * (1 - 0.5 * dt / 0.34)
            o.scale = (rr, rr, rr * 1.25); o.hide_render = False
        else:
            o.hide_render = True
    # tampa rosqueando
    kt = suave((t - 0.8) / 0.17)
    tampa.location = (0, 0, 0.2105 + 0.12 * (1 - kt))
    tampa.rotation_euler = (0, 0, -(1 - kt) * math.tau * 1.2)
    for ob in [tampa] + list(tampa.children): ob.hide_render = t < 0.74
    # garrafa: gira devagar e, no fim, dá uma volta inteira
    giro = math.radians(-50) * (1 - suave(t)) - math.tau * suave((t - 0.8) / 0.2)
    for ob in (garrafa, rot, suco, cond):
        ob.rotation_euler.z = giro
    mix.inputs[0].default_value = suave((t - 0.84) / 0.14)
    cond.hide_render = t < 0.84

cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam
cam.data.dof.use_dof = True
def camera(t):
    a = math.radians(-90 - 18 + 26 * suave(t))
    dist = 0.64 - 0.17 * suave((t - 0.55) / 0.45)
    alt = 0.19 - 0.05 * suave(t)
    cam.location = (dist * math.cos(a), dist * math.sin(a), alt)
    # abre no kiwi (teleobjetiva, foco raso) e recua até a garrafa
    kr = suave(t / 0.17)
    alvo = frutas[0].matrix_world.translation.copy().lerp(Vector((0, 0, 0.115)), kr) if t < 0.17 else Vector((0, 0, 0.115))
    cam.data.lens = 100 + (55 - 100) * kr
    cam.data.dof.aperture_fstop = 2.2 + (4.0 - 2.2) * kr
    cam.rotation_euler = (alvo - cam.location).to_track_quat("-Z", "Y").to_euler()
    cam.data.dof.focus_distance = (alvo - cam.location).length

def quadro(f):
    t = (f - 1) / (N - 1)
    pose(t); bpy.context.view_layer.update(); camera(t)

from bpy_extras.object_utils import world_to_camera_view
if MODO == "json":
    import json
    dados = []
    for f in range(1, N + 1):
        quadro(f); bpy.context.view_layer.update()
        q = []
        for o in frutas:
            p = world_to_camera_view(sc, cam, o.matrix_world.translation)
            q.append([round(p.x, 4), round(1 - p.y, 4), round(o["vis"], 3)])
        dados.append(q)
    json.dump(dados, open(OUT, "w"))
elif MODO in ("still", "giro"):
    pose(1.0); bpy.context.view_layer.update(); camera(1.0)
    for o in frutas: o.hide_render = True
    CAM = os.environ.get("CAMADA")
    if CAM == "vazia":
        suco.hide_render = True
    elif CAM == "suco":
        for ob in [garrafa, rot, tampa, cond] + list(tampa.children): ob.hide_render = True
        ps.inputs["Base Color"].default_value = (0.8, 0.8, 0.78, 1)
        ps.inputs["Subsurface Radius"].default_value = (1, 1, 1)
    if MODO == "still":
        sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
    else:
        cam.data.lens = float(os.environ.get("LENTE", "55"))
        os.makedirs(OUT, exist_ok=True)
        for f in range(24):
            for ob in (garrafa, rot, suco, cond): ob.rotation_euler.z = f / 24 * math.tau
            sc.render.filepath = f"{OUT}/g{f:02d}.png"; bpy.ops.render.render(write_still=True)
            print("GIRO", f, flush=True)
else:
    os.makedirs(OUT, exist_ok=True)
    for f in range(F0, F1 + 1):
        dst = f"{OUT}/q{f:03d}.png"
        if os.path.exists(dst): continue
        quadro(f); sc.frame_set(f)
        sc.render.filepath = dst
        bpy.ops.render.render(write_still=True)
        print("QUADRO", f, flush=True)
