# Cena da mesa (estilo "câmera atrás do monitor, sol da janela riscando a mesa").
# blender -b -P mesa.py -- <saida_dir> <amostras> [tela_branca]
# Gera: base.png (tela preta brilhante, com reflexo), glow.png (tela acesa branca: luz que a tela joga na mesa)
# e cantos.json (cantos da tela em pixels, pra encaixar o site gravado).
import bpy, sys, json, math, os
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

argv = sys.argv[sys.argv.index('--') + 1:]
OUT = argv[0]; SPP = int(argv[1]); MODO = argv[2] if len(argv) > 2 else 'base'
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP
sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Base Contrast'
sc.view_settings.exposure = -0.35

def mat(nome, cor, rough=.5, metal=0., emis=None, es=0., transm=0., alpha=1.):
    m = bpy.data.materials.new(nome); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*cor, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if transm: b.inputs['Transmission Weight'].default_value = transm
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    if emis: b.inputs['Emission Color'].default_value = (*emis, 1); b.inputs['Emission Strength'].default_value = es
    return m

def caixa(nome, loc, dim, m, bevel=0.):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.name = nome
    o.scale = (dim[0] / 2, dim[1] / 2, dim[2] / 2); bpy.ops.object.transform_apply(scale=True)
    if bevel:
        bv = o.modifiers.new('b', 'BEVEL'); bv.width = bevel; bv.segments = 4
        bpy.ops.object.shade_smooth()
    o.data.materials.append(m); return o

# ---- materiais
M_mesa = mat('mesa', (.80, .68, .52), .38)          # tampo claro, levemente quente
M_par = mat('parede', (.86, .84, .80), .9)
M_alu = mat('aluminio', (.80, .80, .80), .32, 1.)
M_corpo = mat('corpo', (.90, .89, .87), .35)          # monitor branco-prata, sem logo
M_bord = mat('borda', (.02, .02, .02), .25)
M_tecla = mat('tecla', (.93, .93, .92), .45)
M_cort = mat('cortina', (.95, .93, .88), .8, transm=.55)
M_pis = mat('piso', (.55, .45, .35), .6)
if MODO == 'glow':
    M_tela = mat('tela', (0, 0, 0), .2, emis=(1, 1, 1), es=6.)
else:
    M_tela = mat('tela', (.003, .003, .004), .08)      # vidro preto brilhante: guarda o reflexo da sala

# ---- sala
Z = .75
caixa('tampo', (0, .05, Z - .015), (1.8, .95, .03), M_mesa, .004)
caixa('piso', (0, 0, 0), (6, 6, .01), M_pis)
# parede do fundo com vão da janela (4 peças em volta do vão)
YW = 1.0; caixa('par_baixo', (0, YW, .45), (6, .1, .9), M_par)
caixa('par_cima', (0, YW, 2.55), (6, .1, .7), M_par)
caixa('par_esq', (-2.05, YW, 1.55), (1.9, .1, 1.3), M_par)
caixa('par_dir', (2.05, YW, 1.55), (1.9, .1, 1.3), M_par)
caixa('teto', (0, 0, 2.9), (6, 6, .05), M_par)
caixa('par_lado_e', (-2.2, 0, 1.45), (.05, 6, 2.9), M_par)
caixa('par_lado_d', (2.2, 0, 1.45), (.05, 6, 2.9), M_par)
caixa('par_tras', (0, -2.2, 1.45), (6, .05, 2.9), M_par)
# caixilho: montantes e travessa (fazem as listras de sol na mesa)
for x in (-1.1, -.37, .37, 1.1):
    caixa('mont', (x, YW, 1.55), (.05, .08, 1.3), M_corpo)
caixa('trav', (0, YW + .01, 1.62), (2.2, .05, .04), M_corpo)
# cortinas finas nas pontas
for x in (-.95, .95):
    bpy.ops.mesh.primitive_plane_add(size=1, location=(x, YW - .12, 1.55)); c = bpy.context.object
    c.scale = (.32, 1, 1.35); c.rotation_euler = (math.radians(90), 0, 0)
    w = c.modifiers.new('w', 'WAVE'); w.height = .03; w.width = .12; w.narrowness = 1.2; w.use_y = False
    c.data.materials.append(M_cort)

# ---- monitor genérico 16:9 (tela 0.60 x 0.3375), borda fina, sem logo
SW, SH = .60, .3375; CX, CY, CZ = 0, .22, Z + .14 + SH / 2 + .02
caixa('corpo', (CX, CY + .012, CZ - .01), (SW + .024, .018, SH + .05), M_corpo, .006)
caixa('borda', (CX, CY - .0005, CZ), (SW + .012, .004, SH + .012), M_bord, .002)
bpy.ops.mesh.primitive_plane_add(size=1, location=(CX, CY - .003, CZ)); tela = bpy.context.object; tela.name = 'tela'
tela.scale = (SW, SH, 1); tela.rotation_euler = (math.radians(90), 0, 0)
bpy.ops.object.transform_apply(scale=True, rotation=True); tela.data.materials.append(M_tela)
# pé: haste inclinada + base
caixa('haste', (CX, CY + .07, Z + .10), (.16, .015, .22), M_alu, .004).rotation_euler = (math.radians(-14), 0, 0)
caixa('base', (CX, CY + .06, Z + .004), (.18, .16, .008), M_alu, .003)

# ---- teclado e mouse
KY = -.16
caixa('teclado', (0, KY, Z + .006), (.42, .125, .012), M_alu, .004)
for r in range(5):
    for k in range(14):
        caixa('t', (-.195 + k * .0275 + (r % 2) * .006, KY - .045 + r * .023, Z + .014), (.022, .019, .006), M_tecla, .002)
bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(.20, -.20, Z + .012)); mo = bpy.context.object
mo.scale = (.028, .056, .012); bpy.ops.object.shade_smooth(); mo.data.materials.append(M_tecla)
# caneca e caderno (vida na mesa, fora do centro)
bpy.ops.mesh.primitive_cylinder_add(radius=.042, depth=.10, location=(-.52, -.02, Z + .05)); cn = bpy.context.object
bpy.ops.object.shade_smooth(); cn.data.materials.append(mat('caneca', (.82, .42, .22), .4))
caixa('caderno', (-.45, -.25, Z + .006), (.15, .21, .012), mat('caderno', (.12, .14, .12), .7), .002).rotation_euler = (0, 0, math.radians(12))

# ---- luz: céu + sol baixo vindo de trás (entra pela janela e risca a mesa na direção da câmera)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
nt = w.node_tree; env = nt.nodes.new('ShaderNodeTexEnvironment')   # vista da janela: parque (Poly Haven, CC0)
env.image = bpy.data.images.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../efeitos/hdri/park.exr'))
mp = nt.nodes.new('ShaderNodeMapping'); tc = nt.nodes.new('ShaderNodeTexCoord')
mp.inputs['Rotation'].default_value[2] = math.radians(200)
nt.links.new(tc.outputs['Generated'], mp.inputs[0]); nt.links.new(mp.outputs[0], env.inputs[0])
nt.links.new(env.outputs[0], nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value = .6
bpy.ops.object.light_add(type='SUN', location=(0, 3, 3)); sun = bpy.context.object
sun.data.energy = 9; sun.data.angle = math.radians(1.2); sun.data.color = (1, .76, .52)
d = Vector((.55, -1, -.62)).normalized()   # vem de trás-esquerda, baixo
sun.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
bpy.ops.object.light_add(type='AREA', location=(0, -1.2, 2.2)); fill = bpy.context.object
fill.data.energy = 6; fill.data.size = 2; fill.data.color = (1, .93, .86)

# ---- câmera de celular, quem está sentado olhando por cima do teclado
bpy.ops.object.camera_add(location=(.0, -.74, 1.21)); cam = bpy.context.object; sc.camera = cam
alvo = Vector((CX, CY, CZ - .055))
cam.rotation_euler = (alvo - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam.data.lens = 26; cam.data.sensor_fit = 'AUTO'
cam.data.dof.use_dof = True; cam.data.dof.focus_object = tela; cam.data.dof.aperture_fstop = 2.8

sc.render.filepath = os.path.join(OUT, MODO + '.png')
bpy.ops.render.render(write_still=True)

# cantos da tela em pixels (ordem: sup-esq, sup-dir, inf-dir, inf-esq)
mw = tela.matrix_world; vs = [mw @ v.co for v in tela.data.vertices]
px = [world_to_camera_view(sc, cam, v) for v in vs]
px = [(p.x * 1080, (1 - p.y) * 1920) for p in px]
cx = sum(p[0] for p in px) / 4; cy = sum(p[1] for p in px) / 4
ordem = sorted(px, key=lambda p: math.atan2(p[1] - cy, p[0] - cx))
# atan2 em y para baixo: começa no sup-esq (-135°) e gira horário
json.dump({'cantos': ordem}, open(os.path.join(OUT, 'cantos.json'), 'w'))
print('CANTOS', ordem)
