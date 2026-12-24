"""Modelos do Tripo (cru, ~milhão de faces) → malha leve + textura separada, na escala do site.
Uso: blender -b -P blender/tripo.py -- <nome> <cru.glb> <faces> <px textura> [giro em graus]   (nome: jeans | social | tenis2)"""
import bpy, sys, math, os
from mathutils import Matrix
n, arq, faces, px = sys.argv[-5:-1] if len(sys.argv[sys.argv.index('--'):]) == 6 else sys.argv[-4:]
giro = float(sys.argv[-1]) if len(sys.argv[sys.argv.index('--'):]) == 6 else 0
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); bpy.ops.wm.read_factory_settings(use_empty=True); C = bpy.context
bpy.ops.import_scene.gltf(filepath=arq); M = [o for o in C.scene.objects if o.type == 'MESH']; bpy.ops.object.select_all(action='DESELECT')
for o in M: o.select_set(True)
C.view_layer.objects.active = M[0]
if len(M) > 1: bpy.ops.object.join()
o = C.object; o.data.transform(Matrix.Rotation(math.radians(giro), 4, 'Z') @ o.matrix_world); o.parent = None; o.matrix_world = Matrix(); T = len(o.data.polygons)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=1e-5); bpy.ops.object.mode_set(mode='OBJECT')
m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, int(faces) / T); bpy.ops.object.modifier_apply(modifier='d'); o.data.shade_smooth()
v = [p.co for p in o.data.vertices]; mn = [min(p[i] for p in v) for i in range(3)]; mx = [max(p[i] for p in v) for i in range(3)]; d = [b - a for a, b in zip(mn, mx)]; print('DIM', n, T, len(o.data.polygons), [round(x, 3) for x in d])
if n == 'tenis2':      # endireita: gira até a caixa ficar mais estreita
    def larg(a): x = [p.x * math.cos(a) - p.y * math.sin(a) for p in v]; return max(x) - min(x)
    a = min((math.radians(g / 2) for g in range(-70, 71)), key=larg); print('endireita', math.degrees(a)); o.data.transform(Matrix.Rotation(a, 4, 'Z')); v = [p.co for p in o.data.vertices]
    mn = [min(p[i] for p in v) for i in range(3)]; mx = [max(p[i] for p in v) for i in range(3)]; d = [b - a for a, b in zip(mn, mx)]
if n == 'tenis2':      # bico em -Y, sola em z = -.5, tornozelo perto da origem
    k = 1.06 / d[1]; o.data.transform(Matrix.Translation((0, .33, -.5)) @ Matrix.Scale(k, 4) @ Matrix.Translation((-(mn[0] + mx[0]) / 2, -mx[1], -mn[2])))
else:                  # pendurado: origem no topo, no meio
    k = {'jeans': 2.15, 'social': 1.6}[n] / d[2]; o.data.transform(Matrix.Scale(k, 4) @ Matrix.Translation((-(mn[0] + mx[0]) / 2, -(mn[1] + mx[1]) / 2, -mx[2])))
img = max((i for i in bpy.data.images if i.size[0]), key=lambda i: i.size[0]); img.scale(int(px), int(px)); img.filepath_raw = f'{os.environ["TMPV"]}/{n}.png'; img.file_format = 'PNG'; img.save()
o.name = o.data.name = n; o.data.materials.clear(); m = bpy.data.materials.new(n); o.data.materials.append(m)
bpy.ops.export_scene.gltf(filepath=f'{os.environ["TMPV"]}/{n}.glb', export_format='GLB', export_yup=True, export_materials='NONE')
s = C.scene; mt = bpy.data.materials.new('v'); mt.use_nodes = True; t = mt.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img; mt.node_tree.links.new(t.outputs[0], mt.node_tree.nodes['Principled BSDF'].inputs[0]); mt.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .8; o.data.materials.clear(); o.data.materials.append(mt)
o2 = o.copy(); o2.rotation_mode = 'XYZ'; C.collection.objects.link(o2); o2.location.x = 2.2; o2.rotation_euler.z = .9
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 4.6; q = bpy.data.objects.new('c', c); q.location = (1.1, -8, -.9 if n != 'tenis2' else 1.2); q.rotation_euler = (math.pi / 2 - (.18 if n == 'tenis2' else 0), 0, 0); C.collection.objects.link(q); s.camera = q
l = bpy.data.lights.new('l', 'SUN'); l.energy = 3.5; q = bpy.data.objects.new('l', l); q.rotation_euler = (.8, .4, 0); C.collection.objects.link(q); w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.7, .8, 1, 1)
s.render.engine = 'CYCLES'; s.cycles.samples = 16; s.render.resolution_x = 800; s.render.resolution_y = 520; s.view_settings.view_transform = 'Standard'; s.render.filepath = f'{os.environ["TMPV"]}/{n}-v.png'; bpy.ops.render.render(write_still=True)
