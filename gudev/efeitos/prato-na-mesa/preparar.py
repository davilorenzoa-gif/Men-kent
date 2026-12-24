# Deixa o modelo no tamanho REAL e leve, e tira a foto de espera no mesmo ângulo do site.
# blender -b -P preparar.py -- <entrada.glb> <largura em metros> <pasta modelo> [giro em graus: lado bonito pra frente]
# Sem meshopt/draco de propósito: o visualizador do Android (Scene Viewer) precisa abrir o GLB puro.
import bpy, sys, math
from mathutils import Vector
ent, larg, saida = sys.argv[sys.argv.index('--') + 1:][:3]; larg = float(larg); resto = sys.argv[sys.argv.index('--') + 4:]; giro = math.radians(-float(resto[0]) if resto else 0)
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=ent)
ms = [o for o in bpy.data.objects if o.type == 'MESH']; bpy.ops.object.select_all(action='DESELECT')
for o in ms: o.select_set(True)
bpy.context.view_layer.objects.active = ms[0]
if len(ms) > 1: bpy.ops.object.join()
o = bpy.context.view_layer.objects.active; bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
n = len(o.data.polygons)
if n > 45000: m = o.modifiers.new('d', 'DECIMATE'); m.ratio = 45000 / n; bpy.ops.object.modifier_apply(modifier='d')
v = [p.co for p in o.data.vertices]; mn = Vector(map(min, *v)); mx = Vector(map(max, *v)); t = mx - mn; k = larg / max(t.x, t.y)
for p in o.data.vertices: p.co = Vector(((p.co.x - (mn.x + mx.x) / 2) * k, (p.co.y - (mn.y + mx.y) / 2) * k, (p.co.z - mn.z) * k))
o.rotation_mode = 'XYZ'; o.rotation_euler = (0, 0, giro); bpy.ops.object.transform_apply(rotation=True)
for x in list(bpy.data.objects):
    if x != o: bpy.data.objects.remove(x)
for i in bpy.data.images:
    print('IMG', i.name, i.size[:], i.colorspace_settings.name)
    alvo = 1536 if i.colorspace_settings.name == 'sRGB' else 768
    if i.size[0] > alvo: i.scale(alvo, alvo)
print('TAMANHO cm', [round(a * k * 100, 1) for a in t], 'faces', n, '->', len(o.data.polygons))
bpy.ops.export_scene.gltf(filepath=saida + '/lanche.glb', export_format='GLB', export_image_format='JPEG', export_jpeg_quality=82, export_yup=True)
