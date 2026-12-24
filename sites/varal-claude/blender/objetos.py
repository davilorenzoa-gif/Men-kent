"""Peças da lavadora e do cenário, com sombra de contato (AO) assada na cor dos vértices. Saída: modelo/pecas.glb
Blender: Z pra cima, frente = -Y (no site vira Y pra cima, frente = +Z). Uso: blender -b -P blender/objetos.py"""
import bpy, bmesh, math, os
from mathutils import Vector
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True); C = bpy.context; S = C.scene
MATS = dict(esmalte=(.93, .92, .87), azul=(.005, .047, .5), laranja=(1, .14, .028), branco=(.92, .92, .9), metal=(.6, .62, .66), tinta=(.005, .02, .09), ceu=(.55, .78, .95))
for n, c in MATS.items():
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Metallic'].default_value = 1 if n == 'metal' else 0
def novo(n, v, f, mat, liso=True):
    me = bpy.data.meshes.new(n); me.from_pydata(v, [], f); me.materials.append(bpy.data.materials[mat]); o = bpy.data.objects.new(n, me); C.collection.objects.link(o)
    if liso: me.shade_smooth()
    return o
def loft(secs, mat, n, fecha=True):
    k = len(secs[0]); v = [p for s in secs for p in s]; f = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(len(secs) - 1) for j in range(k)]
    if fecha: f += [tuple(range(k))[::-1], tuple(range((len(secs) - 1) * k, len(secs) * k))]
    o = novo(n, v, f, mat); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def tubo(ps, r, mat, n='t', lados=10):
    c = bpy.data.curves.new(n, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 3; c.use_fill_caps = True; c.resolution_u = 6
    s = c.splines.new('NURBS'); s.points.add(len(ps) - 1); s.use_endpoint_u = True; s.order_u = 3
    for p, q in zip(s.points, ps): p.co = (*q, 1)
    o = bpy.data.objects.new(n, c); C.collection.objects.link(o); return converte(o, mat)
def converte(o, mat):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active = o; bpy.ops.object.convert(target='MESH'); o = C.object; o.data.materials.clear(); o.data.materials.append(bpy.data.materials[mat]); o.data.shade_smooth(); return o
def mod(o, t, **k):
    m = o.modifiers.new(t, t)
    for a, b in k.items(): setattr(m, a, b)
    C.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.modifier_apply(modifier=m.name); return o
def caixa(n, d, p, mat, bev=.05, seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p); o = C.object; o.name = n; o.scale = d; bpy.ops.object.transform_apply(scale=True); o.data.materials.append(bpy.data.materials[mat]); mod(o, 'BEVEL', width=bev, segments=seg); o.data.shade_smooth(); mod(o, 'WEIGHTED_NORMAL', keep_sharp=True); return o
def cil(n, r, h, p, mat, bev=.03, eixo='y', v=64):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=v, location=p, rotation=(math.pi / 2, 0, 0) if eixo == 'y' else (0, 0, 0)); o = C.object; o.name = n; bpy.ops.object.transform_apply(rotation=True); o.data.materials.append(bpy.data.materials[mat])
    if bev: mod(o, 'BEVEL', width=bev, segments=4, limit_method='ANGLE')
    o.data.shade_smooth(); mod(o, 'WEIGHTED_NORMAL', keep_sharp=True); return o
def junta(n, os_, dens=0):
    bpy.ops.object.select_all(action='DESELECT')
    for o in os_: o.select_set(True)
    C.view_layer.objects.active = os_[0]; 
    if len(os_) > 1: bpy.ops.object.join()
    o = C.object; o.name = n; o.data.name = n; return o

# ---- corpo da lavadora: 2,0 x 2,3 x 1,6, visor em (0, 0) ----
co = caixa('corpo', (2, 1.6, 2.36), (0, 0, .12), 'esmalte', .27, 8)
f = cil('furo', .74, 4, (0, 0, 0), 'esmalte', 0, v=96); mod(co, 'BOOLEAN', object=f, operation='DIFFERENCE', solver='EXACT'); bpy.data.objects.remove(f)
mod(co, 'WEIGHTED_NORMAL', keep_sharp=True)
gav = caixa('g', (.66, .06, .2), (-.52, -.8, .98), 'esmalte', .028); pux = caixa('p', (.3, .05, .045), (-.52, -.83, .94), 'azul', .02)
vis = caixa('v', (.3, .05, .13), (.18, -.8, .98), 'tinta', .024)
bot = cil('b', .15, .13, (.66, -.83, .98), 'laranja', .035); ris = caixa('r', (.03, .03, .13), (.66, -.905, 1.0), 'branco', .012, 2)
corpo = junta('corpo', [co, gav, pux, vis, bot, ris])
# ---- porta (origem na dobradiça, x = -.86) ----
sec = []
for k in range(72):
    a = 2 * math.pi * k / 72; perfil = [(.665, .0), (.655, -.07), (.69, -.135), (.76, -.15), (.83, -.125), (.862, -.06), (.862, .0)]
    sec.append([(r * math.cos(a), y, r * math.sin(a)) for r, y in perfil])
sec.append(sec[0]); por = loft(sec, 'azul', 'aro', False)
mod(por, 'WELD', merge_threshold=.0005)
alca = caixa('al', (.09, .09, .3), (.775, -.17, 0), 'esmalte', .035)
dob = caixa('do', (.1, .09, .34), (-.85, -.06, 0), 'metal', .03)
porta = junta('porta', [por, alca, dob])
# ---- tênis: comprimento em -Y (bico pra frente), origem no tornozelo ----
def pe(t):   # t 0 calcanhar → 1 bico : (y, meia largura, topo)
    larg = [.0, .17, .2, .19, .185, .205, .235, .245, .22, .15, .0]; topo = [.3, .47, .52, .5, .43, .35, .29, .25, .22, .17, .08]
    i = min(9, int(t * 10)); u = t * 10 - i; u = u * u * (3 - 2 * u); return .3 - .92 * t, larg[i] + (larg[i + 1] - larg[i]) * u, topo[i] + (topo[i + 1] - topo[i]) * u
def secao(t, z0, inf=1, topo=None):
    y, w, h = pe(t); w = max(.012, w) * inf; h = topo if topo else h; P = []
    for k in range(20):
        a = 2 * math.pi * k / 20; cx, sz = math.cos(a), math.sin(a); P.append((w * math.copysign(abs(cx) ** .75, cx), y, z0 + h / 2 + (h / 2) * math.copysign(abs(sz) ** .75, sz)))
    return P
ts = [.02, .05, .1, .16, .23, .3, .37, .44, .51, .58, .65, .72, .79, .86, .92, .96, .985]
cab = loft([secao(t, -.42) for t in ts], 'laranja', 'cabedal'); mod(cab, 'SUBSURF', levels=1)
def sola_(z, inf): 
    o = []
    for t in [.0, .012, .03, .06, .1, .2, .3, .4, .5, .6, .7, .8, .88, .94, .97, .988, 1.0]: y, w, _ = pe(min(1, max(0, .02 + t * .96))); o.append((max(.05 if 0 < t < 1 else .0, w) * inf, (.3 - .92 * t) * (1.03) - .0))
    cont = [(w, y, z) for w, y in o] + [(-w, y, z) for w, y in o[-2:0:-1]]; return cont
sol = loft([sola_(-.5, .98), sola_(-.485, 1.1), sola_(-.37, 1.12), sola_(-.345, 1.06)], 'branco', 'sola'); mod(sol, 'BEVEL', width=.012, segments=2, limit_method='ANGLE', angle_limit=.7)
cano = loft([[((.155 + dr) * math.cos(a), .1 + (.17 + dr) * math.sin(a), z) for a in [2 * math.pi * k / 24 for k in range(24)]] for dr, z in ((.02, -.02), (.045, .06), (.04, .1), (.0, .11), (-.03, .07), (-.04, -.02))], 'azul', 'cano', False)
lac = []
for t in (.36, .45, .54):
    y, w, h = pe(t); lac.append(tubo([(-w * .8, y, -.42 + h * .72), (-w * .45, y, -.42 + h * 1.0), (0, y - .01, -.42 + h * 1.08), (w * .45, y, -.42 + h * 1.0), (w * .8, y, -.42 + h * .72)], .024, 'branco'))
for l in (-1, 1): 
    P = []
    for t, hh in ((.2, .75), (.32, .42), (.46, .38), (.58, .62)): y, w, h = pe(t); P.append((l * w * 1.0, y, -.42 + h * hh))
    lac.append(tubo(P, .03, 'azul'))
tenis = junta('tenis', [cab, sol, cano] + lac)
# ---- luva de 4 dedos (metaball): palma na origem, dedos pra +Z ----
mb = bpy.data.metaballs.new('l'); mb.resolution = .035; mo = bpy.data.objects.new('l', mb); C.collection.objects.link(mo)
def bola(p, r): e = mb.elements.new(); e.co = p; e.radius = r * 1.75
for p, r in (((0, 0, .02), .16), ((.05, 0, .08), .14), ((-.05, 0, .08), .14)): bola(p, r)
for x, dx, L in ((-.12, -.05, .3), (0, 0, .34), (.12, .05, .3)):
    for k in range(6): u = k / 5; bola((x + dx * u, -.05 * u * u, .14 + (L - .12) * u), .067)
for k in range(5): u = k / 4; bola((-.13 - .13 * u, -.03, .0 + .1 * u), .064)
C.view_layer.update(); luva = converte(mo, 'branco'); mod(luva, 'SMOOTH', factor=.5, iterations=3)
pun = loft([[((.13 + dr) * math.cos(a), (.12 + dr) * math.sin(a), z) for a in [2 * math.pi * k / 24 for k in range(24)]] for dr, z in ((-.05, -.17), (.0, -.18), (.02, -.14), (.0, -.1), (-.04, -.09))], 'azul', 'pu', False)
luva = junta('luva', [luva, pun])
# ---- ferro: bico pra +X, base em z = 0 ----
def base(z, e):
    P = []
    for k in range(40):
        a = 2 * math.pi * k / 40; x = math.cos(a); y = math.sin(a); w = .3 * (1 - max(0, x) ** 1.7 * .82); P.append(((.52 * x + (.12 * max(0, x) ** 3)) * e, y * w * e * (1.05 if x < 0 else 1), z))
    return P
cha = loft([base(0, .97), base(.012, 1), base(.05, 1)], 'metal', 'chapa')
cor_ = loft([base(.055, .95), base(.07, .98), base(.13, .95), base(.2, .84), base(.26, .66), base(.29, .42), base(.295, .1)], 'azul', 'corpo_f'); mod(cor_, 'SUBSURF', levels=1)
fai = loft([base(.075, .985), base(.09, .995), base(.105, .985)], 'laranja', 'faixa', False)
alc = tubo([(-.4, 0, .16), (-.46, 0, .36), (-.4, 0, .53), (-.1, 0, .54), (.16, 0, .53), (.27, 0, .42), (.28, 0, .22)], .06, 'azul'); pun = tubo([(-.28, 0, .54), (0, 0, .54), (.1, 0, .535)], .068, 'branco')
dia = cil('d', .1, .06, (-.02, 0, .3), 'branco', .015, 'z', 32)
ferro = junta('ferro', [cha, cor_, fai, alc, pun, dia])
# ---- cesto de roupa ----
def ret(rx, ry, z, k=48): return [(rx * math.copysign(abs(math.cos(a)) ** .45, math.cos(a)), ry * math.copysign(abs(math.sin(a)) ** .45, math.sin(a)), z) for a in [2 * math.pi * i / k for i in range(k)]]
pc = []
for e, z, r in ((1, .62, .045), (.94, .42, .02), (.88, .23, .02), (.82, .03, .035)):
    P = ret(.62 * e, .44 * e, z); P.append(P[0]); pc.append(tubo(P, r, 'ceu'))
A, B = ret(.62, .44, .62, 28), ret(.5, .35, .03, 28)
for a, b in zip(A, B): pc.append(tubo([a, tuple((Vector(a) + Vector(b)) / 2), b], .021, 'ceu'))
pc.append(loft([ret(.5, .35, .0), ret(.5, .35, .03)], 'ceu', 'f'))
for l in (-1, 1): pc.append(tubo([(l * .62, -.13, .62), (l * .72, -.1, .68), (l * .74, 0, .69), (l * .72, .1, .68), (l * .62, .13, .62)], .035, 'azul'))
cesto = junta('cesto', pc)
# ---- pregador e cabide ----
preg = junta('pregador', [caixa('a', (.07, .035, .34), (0, -.022, 0), 'laranja', .012, 2), caixa('b', (.07, .035, .34), (0, .022, 0), 'laranja', .012, 2), tubo([(-.045, 0, .03), (0, -.05, .03), (.045, 0, .03), (0, .05, .03), (-.045, 0, .03)], .012, 'metal')])
cabide = junta('cabide', [tubo([(-.5, 0, -.16), (-.44, 0, -.1), (0, 0, .06), (.44, 0, -.1), (.5, 0, -.16)], .035, 'azul'), tubo([(0, 0, .04), (0, 0, .2), (.0, 0, .26), (.1, 0, .31), (.1, 0, .44), (-.02, 0, .47), (-.1, 0, .4)], .018, 'metal')])
# ---- AO nos vértices ----
S.render.engine = 'CYCLES'; S.cycles.samples = 48; w = bpy.data.worlds.new('w'); S.world = w; w.light_settings.distance = .5
todos = [corpo, porta, tenis, luva, ferro, cesto, preg, cabide]
for o in todos:
    for q in todos: q.hide_render = q is not o
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active = o
    ca = o.data.color_attributes.new('Col', 'BYTE_COLOR', 'POINT'); o.data.color_attributes.active_color = ca
    if o is corpo:
        for d in ca.data: d.color = (1, 1, 1, 1)
    else: bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    print(o.name, len(o.data.vertices), len(o.data.polygons))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=AQUI + '/modelo/pecas-cru.glb', export_format='GLB', export_yup=True, export_texcoords=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True)
# prova
if os.environ.get('TMPV'):
    for q in todos: q.hide_render = False
    corpo.location = (0, 0, 0); porta.location = (0, -.82, 0); pos = [(tenis, 1.8, -.4), (luva, 1.8, .6), (ferro, 3.1, -.6), (cesto, 3.1, .3), (preg, 2.4, .7), (cabide, 3.1, 1.3)]
    for o, x, z in pos: o.location = (x, -.3, z)
    tenis.rotation_euler.z = 1.0; ferro.rotation_euler.z = .4; ferro.rotation_euler.x = .3
    cam = bpy.data.cameras.new('c'); cam.lens = 70; o = bpy.data.objects.new('c', cam); o.location = (2.5, -10.5, 1.6); o.rotation_euler = (math.radians(82), 0, math.radians(6)); C.collection.objects.link(o); S.camera = o
    l = bpy.data.lights.new('l', 'AREA'); l.energy = 900; l.size = 4; o = bpy.data.objects.new('l', l); o.location = (-2, -5, 6); o.rotation_euler = (.7, -.2, 0); C.collection.objects.link(o)
    w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.7, .82, 1, 1); S.cycles.samples = 24; S.render.resolution_x = 1300; S.render.resolution_y = 760; S.view_settings.view_transform = 'Standard'; S.render.filepath = os.environ['TMPV'] + '/obj.png'; bpy.ops.render.render(write_still=True)
