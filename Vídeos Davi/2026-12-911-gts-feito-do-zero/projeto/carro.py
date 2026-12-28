"""Modelo do Tripo (duas fotos do Davi) -> carro pronto pro filme.
uso: blender -b -P carro.py -- raw.blend pasta_texturas saida.blend"""
import bpy, numpy as np, sys, math
from mathutils import Matrix
RAW, TEX, OUT = sys.argv[sys.argv.index('--')+1:]
ESC = 4.53
EIXOS = dict(t=(-1.285, .362), d=(1.095, .345))      # x do eixo, raio
# classes: 0 pintura 1 vidro 2 farol 3 lanterna 4 acabamento 5 pneu 6 aro 7 pinça 8 placa
bpy.ops.wm.open_mainfile(filepath=RAW)
o = [x for x in bpy.data.objects if x.type == 'MESH'][0]; me = o.data
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
o.data.transform(Matrix.Scale(ESC, 4)); o.matrix_world = Matrix(); o.name = 'corpo'
nv, nf = len(me.vertices), len(me.polygons)
v = np.empty(nv*3, 'f'); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3)
lv = np.empty(nf*3, 'i'); me.loops.foreach_get('vertex_index', lv); T = lv.reshape(-1, 3)
uv = np.empty(nf*6, 'f'); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 3, 2)
img = bpy.data.images['model_basecolor']; W, H = img.size
px = np.empty(W*H*4, 'f'); img.pixels.foreach_get(px); px = px.reshape(H, W, 4)[..., :3]
if px.max() <= 1.01 and img.colorspace_settings.name == 'sRGB': pass       # .pixels vem em sRGB cru p/ 8 bits
c = uv.mean(1); cor = px[np.clip((c[:, 1]*H).astype(int), 0, H-1), np.clip((c[:, 0]*W).astype(int), 0, W-1)]
P = v[T].mean(1); x, y, z = P.T
L = cor.mean(1); sat = cor.max(1)-cor.min(1); R = cor[:, 0]
pint = (L > .28) & (sat < .10) & (L < .62); verm = (R > .35) & (sat > .22)
cl = np.full(nf, 4)
cl[pint] = 0
cl[(~pint) & (z > .80) & (np.abs(y) < .72)] = 1
fx = (x > 1.35) & (np.abs(y) > .48) & (z > .50) & (z < .84) & ~pint; cl[fx] = 2
cl[(x > 1.7) & (np.abs(y) > .42) & (z > .40) & (z < .55) & (L > .55)] = 2
cl[verm & (x < -1.55)] = 3
cl[(np.abs(y) < .27) & (x > 2.0) & (z > .28) & (z < .47) & ~pint] = 8
cl[(np.abs(y) < .30) & (x < -2.0) & (z > .22) & (z < .42) & ~pint] = 8
grupo = np.zeros(nf, int)
for i, (k, (ex, r)) in enumerate(EIXOS.items()):
    d = np.hypot(x-ex, z-r)
    for j, s in enumerate((1, -1)):
        w = (d < r+.006) & (y*s > .56) & ~((L > .30) & (sat < .10) & (d > .27))
        cal = w & verm; cl[cal] = 7
        g = w & ~cal; grupo[g] = 1+i*2+j
        cl[g] = np.where(d[g] > r*.775, 5, 6)
print('CLASSES', np.bincount(cl), 'GRUPOS', np.bincount(grupo))
a = me.attributes.new('classe', 'INT', 'FACE'); a.data.foreach_set('value', cl.astype('i'))

# máscara de pintura / emissão em textura
def smooth(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
Lp = px.mean(2); sp = px.max(2)-px.min(2)
mk = np.zeros((H, W, 4), 'f'); mk[..., 3] = 1
mk[..., 0] = smooth(.24, .34, Lp)*(1-smooth(.09, .16, sp))*(1-smooth(.56, .66, Lp))
mk[..., 1] = smooth(.55, .8, px[..., 0])*smooth(.25, .45, sp)
mk[..., 2] = smooth(.72, .9, Lp)
im2 = bpy.data.images.new('mascara', W, H, alpha=False, float_buffer=False); im2.colorspace_settings.name = 'Non-Color'
im2.pixels.foreach_set(mk.ravel()); im2.pack()
for i in bpy.data.images:
    if i.name.startswith('model_') and not i.packed_file: i.pack()

def novo(nome):
    m = bpy.data.materials.new(nome); m.use_nodes = True; return m, m.node_tree, m.node_tree.nodes['Principled BSDF'], m.node_tree.links.new
def tx(nt, im, nc=False):
    n = nt.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images[im]; return n
def M(nt, op, a, b=None, c=None):
    n = nt.nodes.new('ShaderNodeMath'); n.operation = op; n.use_clamp = op != 'MULTIPLY'
    for i, q in enumerate((a, b, c)):
        if q is None: continue
        if hasattr(q, 'links'): nt.links.new(q, n.inputs[i])
        else: n.inputs[i].default_value = q
    return n.outputs[0]
m, nt, b, K = novo('carro'); m.cycles.emission_sampling = 'NONE'   # senão 1,9 mi de triângulos viram lâmpada
bc, mm, nr = tx(nt, 'model_basecolor'), tx(nt, 'mascara'), tx(nt, 'model_normal')
sp_ = nt.nodes.new('ShaderNodeSeparateColor'); K(mm.outputs[0], sp_.inputs[0]); pin, red, whi = sp_.outputs
geo = nt.nodes.new('ShaderNodeTexCoord'); xyz = nt.nodes.new('ShaderNodeSeparateXYZ'); K(geo.outputs['Object'], xyz.inputs[0]); X, Y, Z = xyz.outputs
mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; K(pin, mx.inputs[0]); K(bc.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (.135, .141, .160, 1)
K(mx.outputs[2], b.inputs['Base Color'])
vid = M(nt, 'MULTIPLY', M(nt, 'GREATER_THAN', Z, .80), M(nt, 'SUBTRACT', 1, pin))
rg = M(nt, 'ADD', M(nt, 'MULTIPLY', pin, .27), M(nt, 'MULTIPLY', M(nt, 'SUBTRACT', 1, pin), M(nt, 'SUBTRACT', .38, M(nt, 'MULTIPLY', vid, .34))))
K(rg, b.inputs['Roughness']); K(M(nt, 'MULTIPLY', pin, .55), b.inputs['Metallic'])
K(pin, b.inputs['Coat Weight']); b.inputs['Coat Roughness'].default_value = .035
nm = nt.nodes.new('ShaderNodeNormalMap'); nm.inputs[0].default_value = .7; K(nr.outputs[0], nm.inputs[1]); K(nm.outputs[0], b.inputs['Normal'])
# luzes: vermelho da barra (traseira alta) e branco dos faróis (frente, fora da placa)
tra = M(nt, 'MULTIPLY', M(nt, 'MULTIPLY', M(nt, 'LESS_THAN', X, -1.5), M(nt, 'GREATER_THAN', Z, .60)), red)
ab = M(nt, 'ABSOLUTE', Y); fre = M(nt, 'MULTIPLY', M(nt, 'MULTIPLY', M(nt, 'GREATER_THAN', X, 1.2), M(nt, 'GREATER_THAN', ab, .40)), whi)
ec = nt.nodes.new('ShaderNodeMix'); ec.data_type = 'RGBA'; K(fre, ec.inputs[0]); ec.inputs[6].default_value = (1, .012, .02, 1); ec.inputs[7].default_value = (.80, .90, 1, 1)
K(ec.outputs[2], b.inputs['Emission Color'])
lig = nt.nodes.new('ShaderNodeValue'); lig.name = lig.label = 'luzes'; lig.outputs[0].default_value = 1
K(M(nt, 'MULTIPLY', lig.outputs[0], M(nt, 'ADD', M(nt, 'MULTIPLY', tra, 9.0), M(nt, 'MULTIPLY', fre, 26.0))), b.inputs['Emission Strength'])
for n in nt.nodes:                       # soma sem limitar em 1
    if n.type == 'MATH' and n.operation == 'ADD': n.use_clamp = False
pn, _, b2, _ = novo('pneu'); b2.inputs['Base Color'].default_value = (.012, .012, .013, 1); b2.inputs['Roughness'].default_value = .62
ar, nt3, b3, K3 = novo('aro'); t3 = tx(nt3, 'model_basecolor'); K3(t3.outputs[0], b3.inputs['Base Color']); b3.inputs['Roughness'].default_value = .28; b3.inputs['Metallic'].default_value = .5; b3.inputs['Coat Weight'].default_value = .6
me.materials.clear()
for q in (m, pn, ar): me.materials.append(q)
me.polygons.foreach_set('material_index', np.where(cl == 5, 1, np.where(cl == 6, 2, 0)).astype('i'))

# separa as 4 rodas
a = me.attributes.new('grupo', 'INT', 'FACE'); a.data.foreach_set('value', grupo.astype('i'))
nomes = {1: 'roda_te', 2: 'roda_td', 3: 'roda_de', 4: 'roda_dd'}
import bmesh
for g, nome in nomes.items():
    d = me.copy(); w = bpy.data.objects.new(nome, d); bpy.context.collection.objects.link(w)
    bm = bmesh.new(); bm.from_mesh(d); l = bm.faces.layers.int['grupo']
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f[l] != g], context='FACES')
    ex, r = EIXOS['t' if g < 3 else 'd']
    ys = [q.co.y for q in bm.verts]; yc = (min(ys)+max(ys))/2
    bmesh.ops.translate(bm, verts=bm.verts, vec=(-ex, -yc, -r)); bm.to_mesh(d); bm.free(); w.location = (ex, yc, r)
    # fundo escuro atrás dos raios
    s = 1 if yc > 0 else -1
    bpy.ops.mesh.primitive_cylinder_add(radius=r*.78, depth=.02, location=(ex, yc-s*.07, r), rotation=(math.pi/2, 0, 0)); bpy.context.object.name = 'fundo_'+nome; bpy.context.object.data.materials.append(pn)
bm = bmesh.new(); bm.from_mesh(me); l = bm.faces.layers.int['grupo']
bmesh.ops.delete(bm, geom=[f for f in bm.faces if f[l] > 0], context='FACES'); bm.to_mesh(me); bm.free()
bpy.ops.wm.save_as_mainfile(filepath=OUT, compress=False)
