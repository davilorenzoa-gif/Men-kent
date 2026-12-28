"""Tomadas do filme. blender -b carro.blend -P cena.py -- <tomada> <saida> <ini> <fim> <passo> [escala%] [amostras]
Modos: tomadas T* = túnel com luz; P_* = mesma câmera nos modos cinza / malha / peças / luz."""
import bpy, sys, math, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tunel, base
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index('--')+1:]
TOM, OUT, F0, F1, STEP = A[0], A[1], int(A[2]), int(A[3]), int(A[4]); ESC = int(A[5]) if len(A) > 5 else 100; AM = int(A[6]) if len(A) > 6 else 10
def sm(a, b, x): t = max(0, min(1, (x-a)/(b-a))); return t*t*(3-2*t)
def mix(a, b, u): return tuple(p+(q-p)*u for p, q in zip(a, b))
def bez(ps, u):
    ps = [Vector(p) for p in ps]
    while len(ps) > 1: ps = [a.lerp(b, u) for a, b in zip(ps, ps[1:])]
    return tuple(ps[0])
# ---- tomada: (quadros, câmera(u)->pos,alvo,lente,roll, velocidade m/s, ângulo inicial)
def orb(az, r, z): a = math.radians(az); return (r*math.cos(a), r*math.sin(a), z)
TOMS = {
 'T1': (62, lambda u: (orb(4+38*sm(0, 1, u), 7.6-.7*u, .95), (0.2-.1*u, 0, .95), 33, 0), 32, .0),
 'T2': (38, lambda u: (orb(183-4*u, 6.6+1.6*u, 1.35), (0, 0, 1.15), 31, 0), 34, 1.1),
 'P':  (260, lambda u: (orb(37-3*u, 7.9, 1.22), (0, .05, .98), 32, 0), 4, 2.0),
 'T3': (50, lambda u: (orb(12+25*sm(0, 1, u), 7.3, .72), (.1, 0, .95), 29, math.radians(-2*u)), 34, 3.0),
 'T4': (38, lambda u: ((mix((-4.3, 3.0, .46), (-3.2, 3.15, .42), u)), mix((2.6, .75, .75), (3.0, .95, .75), u), 26, math.radians(3)), 36, 3.6),
 'T5': (50, lambda u: (orb(-153+7*u, 7.0+.5*u, 1.12), (-.1, .0, .98), 30, 0), 34, 4.3),
 'T6': (76, lambda u: (orb(40-9*u, 7.8-1.0*sm(0, 1, u), 1.0-.2*u), (0, 0, .98), 30, 0), 32, 5.0),
}
modo = None
nome = TOM
if TOM.startswith('P_'): nome, modo = 'P', TOM[2:]
N, CAM, VEL, A0 = TOMS[nome]
s = base.render_cfg(720, 1280, AM); s.cycles.use_light_tree = False; s.render.resolution_percentage = ESC
piv, mundo, luzes, MT = tunel.construir(A0-.75, A0+VEL*N/24/tunel.R+.95+(.6 if nome == 'P' else 0))
carro = bpy.data.objects.new('carro', None); s.collection.objects.link(carro)
rodas = {}
for o in list(bpy.data.objects):
    if o.name == 'corpo' or o.name.startswith(('roda_', 'fundo_')): o.parent = carro
    if o.name.startswith('roda_'): rodas[o.name] = o
# faróis de verdade no asfalto e clarão vermelho atrás
def spot(nome, pos, alvo, cor, W, ang, blend=.8, tam=.08):
    l = bpy.data.lights.new(nome, 'SPOT'); l.energy = W; l.color = cor; l.spot_size = math.radians(ang); l.spot_blend = blend; l.shadow_soft_size = tam; l.specular_factor = .06
    o = bpy.data.objects.new(nome, l); s.collection.objects.link(o); o.location = pos; o.rotation_euler = (Vector(alvo)-Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); o.parent = carro; return o
extra = []
for y in (.66, -.66): extra.append(spot('farol', (2.05, y, .62), (14, y*1.6, -.5), (.82, .90, 1), 420, 62))
# recorte: luz de cinema que acompanha o carro (faixa no teto + contraluz fria)
def area(nome, pos, alvo, cor, W, sx, sy):
    l = bpy.data.lights.new(nome, 'AREA'); l.energy = W; l.color = cor; l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy
    o = bpy.data.objects.new(nome, l); s.collection.objects.link(o); o.location = pos; o.rotation_euler = (Vector(alvo)-Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; return o
extra.append(area('faixa', (0, .9, 4.6), (0, 0, 0), (.93, .95, 1), 95, .5, 9)); extra[-1].rotation_euler = (0, 0, math.pi/2) if False else (0, 0, 0); extra[-1].data.size, extra[-1].data.size_y = 9, .5
extra.append(area('lado', (1.5, 5.0, 2.2), (0, 0, .7), (.86, .91, 1), 60, 5, .5)); extra.append(area('lado2', (-1.5, -6.6, 2.2), (0, 0, .7), (.86, .91, 1), 60, 5, .5))
for o in extra[-3:]: o.visible_glossy = True
# colunas que passam na frente da câmera (corte entre as etapas)
W_T = 60                                                     # quadros por etapa
def desloc(f):
    """metros andados: 4 m/s nas etapas técnicas; acelera em 'luz e movimento'"""
    if nome != 'P': return VEL*f/24
    f3 = 3*W_T+14
    return 4*f/24 if f < f3 else 4*f3/24+4*(f-f3)/24+(min(f-f3, 40)/24)**2*7.5+max(0, f-f3-40)/24*25
cols = []
if nome == 'P':
    mc = tunel.concreto('coluna', (.30, .29, .27), .5); mz = tunel.mat('zebra', (.75, .47, .03), .5); mk = tunel.mat('preto', (.02, .02, .02), .6)
    for k in (1, 2, 3):
        x0, y0 = 4.95, 3.55                                  # ponto na frente da lente
        xw = x0+desloc(k*W_T)
        def cubo(sz, z, m):
            bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0)); o = bpy.context.object; o.scale = sz; o.data.materials.append(m); o['x'] = xw; o['y'] = y0; o['z'] = z; cols.append(o); return o
        cubo((.55, .42, 6), 3, mc)
        for i in range(7): cubo((.565, .435, .16), .16+i*.32, mz if i % 2 else mk)
# ---------- modos técnicos ----------
def flat(nome, cor, forca=1):
    m = bpy.data.materials.new(nome); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*cor, 1); e.inputs[1].default_value = forca
    o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0]); return m
def argila(nome, cor):
    """matcap de estúdio, igual ao Blender em modo sólido: cor pela normal vista da câmera + cavidade"""
    m = bpy.data.materials.new(nome); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); L = nt.links.new; N_ = nt.nodes.new
    g = N_('ShaderNodeNewGeometry'); vt = N_('ShaderNodeVectorTransform'); vt.vector_type = 'NORMAL'; vt.convert_from = 'WORLD'; vt.convert_to = 'CAMERA'; L(g.outputs['Normal'], vt.inputs[0])
    d = N_('ShaderNodeVectorMath'); d.operation = 'DOT_PRODUCT'; d.inputs[1].default_value = Vector((-.45, .72, -.55)).normalized(); L(vt.outputs[0], d.inputs[0])
    r = N_('ShaderNodeMapRange'); r.inputs[1].default_value = -.6; r.inputs[3].default_value = .16; r.inputs[4].default_value = 1.0; L(d.outputs['Value'], r.inputs[0])
    ao = N_('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .35; ao.samples = 6
    mm = N_('ShaderNodeMath'); mm.operation = 'MULTIPLY'; L(r.outputs[0], mm.inputs[0]); L(ao.outputs['AO'], mm.inputs[1])
    e = N_('ShaderNodeEmission'); e.inputs[0].default_value = (*cor, 1); L(mm.outputs[0], e.inputs[1]); o = N_('ShaderNodeOutputMaterial'); L(e.outputs[0], o.inputs[0]); return m
def arame(nome, linha, fundo, esp, pix=False):
    m = bpy.data.materials.new(nome); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); L = nt.links.new; N_ = nt.nodes.new
    w = N_('ShaderNodeWireframe'); w.use_pixel_size = pix; w.inputs[0].default_value = esp
    x = N_('ShaderNodeMix'); x.data_type = 'RGBA'; L(w.outputs[0], x.inputs[0]); x.inputs[6].default_value = (*fundo, 1); x.inputs[7].default_value = (*linha, 1)
    e = N_('ShaderNodeEmission'); L(x.outputs[2], e.inputs[0]); o = N_('ShaderNodeOutputMaterial'); L(e.outputs[0], o.inputs[0]); return m
def tudo(o, m): o.data.materials.clear(); o.data.materials.append(m); o.data.polygons.foreach_set('material_index', [0]*len(o.data.polygons))
CARRO = [o for o in bpy.data.objects if o.type == 'MESH' and (o.name == 'corpo' or o.name.startswith(('roda_', 'fundo_')))]
if modo and modo != 'luz':
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.cycles.use_denoising = modo == 'cinza'
    s.world.node_tree.nodes['Background'].inputs[1].default_value = 1
    for o in extra: o.hide_render = True
    luzes.hide_render = True
if modo == 'cinza':
    s.world.node_tree.nodes['Background'].inputs[0].default_value = (.048, .048, .048, 1)
    a, b = argila('arg', (.60, .60, .60)), argila('arg2', (.24, .24, .245))
    for o in CARRO: tudo(o, a)
    for o in [mundo]+cols: tudo(o, b)
if modo == 'malha':
    s.world.node_tree.nodes['Background'].inputs[0].default_value = (.006, .007, .010, 1)
    for o in CARRO:
        if o.name.startswith('fundo_'): o.hide_render = True; continue
        d = o.modifiers.new('d', 'DECIMATE'); n = len(o.data.polygons); d.ratio = (17000 if o.name == 'corpo' else 1900)/n
        tudo(o, arame('w_'+o.name, (1, .42, .05), (.075, .032, .006), .0050))
    w = arame('w_mundo', (.075, .11, .20), (.007, .008, .012), .018)
    for o in [mundo]+cols: tudo(o, w)
if modo in ('pecas', 'id'):
    s.world.node_tree.nodes['Background'].inputs[0].default_value = (.002, .002, .003, 1)
    C = [flat('c%d' % i, c) for i, c in enumerate([(.86, .012, .02), (.02, .52, .95), (1, .86, .12), (1, .10, .45), (.95, .22, .02), (.03, .03, .32), (1, .62, .02), (.45, .05, .75), (.05, .80, .22)])]
    for o in CARRO:
        if o.name.startswith('fundo_'): tudo(o, C[5]); continue
        n = len(o.data.polygons); v = [0]*n; o.data.attributes['classe'].data.foreach_get('value', v); o.data.materials.clear()
        for c in C: o.data.materials.append(c)
        o.data.polygons.foreach_set('material_index', v)
    F = dict(parede=(.05, .20, .24), teto=(.012, .05, .075), asfalto=(.014, .014, .024), faixa=(.38, .38, .38), amarelo=(.85, .55, .02), guia=(.10, .32, .16), escuro=(.006, .02, .03), metal=(.3, .3, .3))
    for i, sl in enumerate(mundo.material_slots):
        k = sl.material.name.split('.')[0]; mundo.data.materials[i] = flat('f_'+k, F.get(k, (.1, .1, .1)))
    luzes.hide_render = False; tudo(luzes, flat('fl', (.95, .92, .6)))
    for i, o in enumerate(cols): tudo(o, flat('fc', (.28, .10, .03)))
    if modo == 'id':
        for o in [mundo, luzes]+cols: o.hide_render = True
        for o in CARRO: tudo(o, flat('br', (1, 1, 1)))
        s.world.node_tree.nodes['Background'].inputs[1].default_value = 0
s.render.use_motion_blur = modo in (None, 'luz'); s.render.motion_blur_shutter = .5
# ---------- anima ----------
def quadro(f):
    d = desloc(f); piv.rotation_euler = (0, 0, -(d/tunel.R)-A0)
    u = max(0, min(1, f/(N-1))); p, a, l, r = CAM(u)
    sh = .006 if modo is None else (.004*sm(3*W_T, 3*W_T+60, f) if nome == 'P' else 0)
    p = Vector(p)+Vector((0, math.sin(f*.9)*sh, math.sin(f*1.37+1)*sh))
    base.camera(p, a, l, r)
    carro.location.z = .004*math.sin(f*.55)+.003*math.sin(f*1.31); carro.rotation_euler = (math.radians(.9), math.radians(.10*math.sin(f*.4)), 0)
    if modo in ('cinza', 'malha', 'pecas', 'id'): carro.location.z = 0; carro.rotation_euler = (0, 0, 0)
    for n, o in rodas.items(): o.rotation_euler = (0, d/(.362 if '_t' in n else .345), math.radians(2.0) if '_d' in n[5:6] or n[5] == 'd' else 0)
    for o in cols: o.location = (o['x']-d, o['y'], o['z'])
    s.camera.data.dof.use_dof = False
objs = [piv, carro, s.camera or base.camera((5, 5, 1), (0, 0, 0))]+list(rodas.values())+cols
def chave(f):
    for o in objs:
        o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_quaternion' if o.rotation_mode == 'QUATERNION' else 'rotation_euler', frame=f)
for f in range(F0-1, F1+2): quadro(f); chave(f)
for o in objs:
    for fc in o.animation_data.action.fcurves:
        for k in fc.keyframe_points: k.interpolation = 'LINEAR'
os.makedirs(OUT, exist_ok=True)
import random; ordem = list(range(F0, F1, STEP))
for f in ordem:
    fp = os.path.join(OUT, '%04d.png' % f)
    if os.path.exists(fp) and os.path.getsize(fp) > 500: continue
    if not os.path.exists(fp): open(fp, 'w').close()
    s.frame_set(f); s.render.filepath = fp; t = time.time(); bpy.ops.render.render(write_still=True); print('QUADRO', TOM, f, round(time.time()-t, 1), flush=True)
