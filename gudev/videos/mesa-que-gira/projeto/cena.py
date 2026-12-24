# Notebook sem marca num balcão de madeira, dentro de um restaurante desfocado. Uma câmera parada, zero corte.
# blender -b -P cena.py -- <saida> <amostras> <base|glow> <restaurante.hdr> <madeira.jpg> [giro_hdri]
import bpy, sys, json, math, os
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
a = sys.argv[sys.argv.index('--') + 1:]; OUT, SPP, MODO, HDR, MAD = a[0], int(a[1]), a[2], a[3], a[4]; GIRO = float(a[5]) if len(a) > 5 else 0
ESC = float(a[6]) if len(a) > 6 else 1
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920; sc.render.resolution_percentage = int(100 * ESC)
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = 0
def mat(n, c, r=.5, m=0., e=0.):
    k = bpy.data.materials.new(n); k.use_nodes = True; b = k.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m
    if e: b.inputs['Emission Color'].default_value = (1, 1, 1, 1); b.inputs['Emission Strength'].default_value = e
    return k
def caixa(loc, d, m, bev=0., pai=None):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.scale = [x / 2 for x in d]; bpy.ops.object.transform_apply(scale=True)
    if bev: v = o.modifiers.new('b', 'BEVEL'); v.width = bev; v.segments = 5; bpy.ops.object.shade_smooth()
    o.data.materials.append(m)
    if pai: o.parent = pai
    return o
# balcão
mb = mat('balcao', (.3, .15, .08), .32); nt = mb.node_tree; bs = nt.nodes['Principled BSDF']
im = nt.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(MAD); tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
mp.inputs['Scale'].default_value = (1.1, 1.1, 1.1); nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], im.inputs[0]); nt.links.new(im.outputs[0], bs.inputs['Base Color'])
caixa((0, -.05, -.03), (3, 1.0, .06), mb, .008)
# notebook: base, teclas, tampa inclinada
alu = mat('alu', (.62, .62, .64), .34, 1); preto = mat('preto', (.012, .012, .013), .5)
LW, LD = .36, .245; caixa((0, 0, .008), (LW, LD, .014), alu, .006); caixa((0, .028, .0153), (.292, .112, .0008), preto)
tk = mat('tecla', (.02, .02, .022), .45)
for r in range(5):
    for c in range(13): caixa((-.1335 + c * .02225, -.014 + r * .0212, .0165), (.0188, .0178, .0016), tk, .001)
caixa((0, -.078, .0152), (.125, .075, .0006), mat('pad', (.55, .55, .57), .3, 1))
dob = bpy.data.objects.new('dob', None); sc.collection.objects.link(dob); dob.location = (0, LD / 2 - .004, .016); dob.rotation_euler = (math.radians(-13), 0, 0)
LH = .236; caixa((0, .003, LH / 2), (LW, .006, LH), alu, .004, dob); caixa((0, -.0004, LH / 2), (LW - .004, .0012, LH - .004), preto, .0005, dob)
SW, SH = .342, .342 * 10 / 16; bpy.ops.mesh.primitive_plane_add(size=1); tela = bpy.context.object; tela.scale = (SW, SH, 1); tela.rotation_euler = (math.radians(90), 0, 0)
bpy.ops.object.transform_apply(scale=True, rotation=True); tela.location = (0, -.0016, LH / 2 + .001); tela.parent = dob
tela.data.materials.append(mat('t', (0, 0, 0), .2, 0, 5.) if MODO == 'glow' else mat('t', (.003, .003, .004), .12))
# vida no balcão: prato vazio, guardanapo, copo
lou = mat('louca', (.86, .84, .80), .25)
bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=.095, depth=.012, location=(.30, -.10, .008)); p = bpy.context.object; v = p.modifiers.new('b', 'BEVEL'); v.width = .005; v.segments = 4; bpy.ops.object.shade_smooth(); p.data.materials.append(lou)
caixa((-.29, -.13, .004), (.13, .17, .008), mat('guard', (.55, .06, .04), .9), .003).rotation_euler = (0, 0, .25)
met = mat('talher', (.7, .7, .7), .2, 1); caixa((-.30, -.13, .011), (.012, .17, .003), met, .0014).rotation_euler = (0, 0, .25)
# luz: o próprio restaurante
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n = w.node_tree; e = n.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(HDR)
m2 = n.nodes.new('ShaderNodeMapping'); t2 = n.nodes.new('ShaderNodeTexCoord'); m2.inputs['Rotation'].default_value[2] = math.radians(GIRO)
n.links.new(t2.outputs['Generated'], m2.inputs[0]); n.links.new(m2.outputs[0], e.inputs[0]); n.links.new(e.outputs[0], n.nodes['Background'].inputs[0]); n.nodes['Background'].inputs[1].default_value = 1.0
bpy.ops.object.light_add(type='AREA', location=(-.5, -.7, .9)); l = bpy.context.object; l.data.energy = 3; l.data.size = .7; l.data.color = (1, .82, .62); l.rotation_euler = (Vector((0, 0, .05)) - l.location).to_track_quat('-Z', 'Y').to_euler()
bpy.context.view_layer.update()
cen = tela.matrix_world @ Vector((0, 0, 0))
bpy.ops.object.camera_add(location=(0, -.80, .36)); cam = bpy.context.object; sc.camera = cam
cam.rotation_euler = (cen + Vector((0, 0, .012)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam.data.lens = 53; cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 36 * 1.28; cam.data.dof.use_dof = True; cam.data.dof.focus_object = tela; cam.data.dof.aperture_fstop = 1.8
os.makedirs(OUT, exist_ok=True); sc.render.filepath = f'{OUT}/{MODO}.png'; bpy.ops.render.render(write_still=True)
px = [world_to_camera_view(sc, cam, tela.matrix_world @ v.co) for v in tela.data.vertices]; px = [(p.x * 1080, (1 - p.y) * 1920) for p in px]
cx = sum(p[0] for p in px) / 4; cy = sum(p[1] for p in px) / 4
json.dump({'cantos': sorted(px, key=lambda p: math.atan2(p[1] - cy, p[0] - cx))}, open(f'{OUT}/cantos.json', 'w')); print('CANTOS', px)
