"""Máscaras dos carros/rodas e câmera de cada cena, no quadro da imagem do Astra. blender -b carro.blend -P mascaras.py -- SAIDA PLANO 0 0 1 1080 QUADRO"""
import sys, os, json
AQ = os.path.dirname(os.path.realpath(__file__)); exec(open(AQ+'/corrida.py').read())
T = int(A[6]); quadro(T/FPS); bpy.context.view_layer.update()
g, v, c, a, f, gi = estado(T/FPS); inf = dict(cam=[list(r) for r in cam.matrix_world], lens=cam.data.lens, g=g, v=v, T=T)
from bpy_extras.object_utils import world_to_camera_view as w2c
inf['rodas'] = {}
for nome, (e, rs) in (('g', G), ('v', V)):
    for o, mw, cc in rs:
        p = e.matrix_world@cc; ex = e.matrix_world.to_3x3(); pts = [p, p+ex@Vector((.33, 0, 0)), p+ex@Vector((0, 0, .33))]; lado = .16 if cc.y > 0 else -.16; pts = [q+ex@Vector((0, lado, 0)) for q in pts]; inf['rodas'][nome+o.name] = [[w2c(sc, cam, q).x, 1-w2c(sc, cam, q).y, w2c(sc, cam, q).z] for q in pts]
def em(n, cor):
    m = D.materials.new(n); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*cor, 1); o = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0], o.inputs[0]); return m
def pinta(e, rs, cor):
    m1, m2 = em('m', cor), em('r', (*cor[:2], 1)); rr = {o.name for o, *_ in rs}
    for o in e.children:
        if o.type != 'MESH': continue
        for s in o.material_slots: s.link = 'OBJECT'; s.material = m2 if o.name in rr else m1
pr = em('p', (0, 0, 0)); fica = {o.name for x in (G, V) for o in x[0].children}
for o in D.objects:
    if o.name in fica or o.type != 'MESH': continue
    o.hide_render = True
pinta(*G, (1, 0, 0)); pinta(*V, (0, 1, 0)); sc.world.node_tree.nodes.clear(); sc.render.use_motion_blur = False; cy.samples = 16; cy.use_denoising = False; sc.view_settings.view_transform = 'Raw'; sc.view_settings.look = 'None'; sc.view_settings.exposure = 0
sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = f'{OUT}/m{PL}.png'; json.dump(inf, open(f'{OUT}/m{PL}.json', 'w')); bpy.ops.render.render(write_still=True)
