"""Prova que o Blender funciona: modela, ilumina, renderiza em Cycles (CPU), salva .blend e exporta .glb.
blender -b --factory-startup --python-exit-code 1 -P teste.py -- PASTA_DE_SAIDA"""
import bpy, math, os, sys, time
sai = os.path.abspath(sys.argv[sys.argv.index('--') + 1]); os.makedirs(sai, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
c = bpy.context.scene

def mat(nome, cor, **k):
    m = bpy.data.materials.new(nome); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*cor, 1)
    for a, v in k.items(): b.inputs[a.replace('_', ' ')].default_value = v
    return m

bpy.ops.mesh.primitive_plane_add(size=200)
bpy.context.object.data.materials.append(mat('chao', (.025, .025, .03), Roughness=.32))
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, .22)); o = bpy.context.object
o.name = 'traco-gudev'; o.scale = (2.2, .7, .44); bpy.ops.object.transform_apply(location=False, scale=True)
b = o.modifiers.new('Bevel', 'BEVEL'); b.width = .09; b.segments = 6
for p in o.data.polygons: p.use_smooth = True
o.data.materials.append(mat('laranja', (1, .16, .01), Roughness=.28, Coat_Weight=.6))

def luz(loc, rot, tam, w):
    d = bpy.data.lights.new('softbox', 'AREA'); d.energy = w; d.size = tam
    l = bpy.data.objects.new('softbox', d); l.location = loc; l.rotation_euler = [math.radians(a) for a in rot]; c.collection.objects.link(l)
luz((-3, -2, 4), (35, -35, 0), 2.5, 380); luz((3.5, 2.5, 2.5), (-50, 45, 0), 1.5, 260)
c.world = bpy.data.worlds.new('mundo'); c.world.use_nodes = True
c.world.node_tree.nodes['Background'].inputs[0].default_value = (.01, .01, .014, 1)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); cam.data.lens = 60; c.collection.objects.link(cam); c.camera = cam
cam.location = (3.6, -5.2, 2.6); alvo = o.location - cam.location; cam.rotation_euler = alvo.to_track_quat('-Z', 'Y').to_euler()

c.render.engine = 'CYCLES'; c.cycles.device = 'CPU'; c.cycles.samples = 48; c.cycles.use_denoising = True
c.render.resolution_x, c.render.resolution_y = 960, 540; c.render.filepath = sai + '/teste.png'
t = time.time(); bpy.ops.render.render(write_still=True); t = time.time() - t
bpy.ops.wm.save_as_mainfile(filepath=sai + '/teste.blend')
o.select_set(True); bpy.ops.export_scene.gltf(filepath=sai + '/teste.glb', use_selection=True, export_apply=True)
for f in ('teste.png', 'teste.blend', 'teste.glb'):
    assert os.path.getsize(f'{sai}/{f}') > 1000, f
print(f'BLENDER OK | {bpy.app.version_string} | render em {t:.1f} s | {sai}')
