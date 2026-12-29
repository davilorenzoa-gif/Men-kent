"""blender -b carro_mat.blend -P monta_carro.py -- carro.glb carro.blend   devolve a malha pros objetos (no pacote ela vai comprimida em Draco)"""
import bpy, sys
g, s = sys.argv[sys.argv.index('--')+1:]; ja = {o.name: o for o in bpy.data.objects}; bpy.ops.import_scene.gltf(filepath=g)
for o in [o for o in bpy.data.objects if o.type == 'MESH' and o.name not in ja]:
    a = ja[o.name.rsplit('.', 1)[0]]; me = o.data
    for i, m in enumerate(me.materials): me.materials[i] = bpy.data.materials[m.name.rsplit('.', 1)[0]]
    a.data = me; bpy.data.objects.remove(o); print('MALHA', a.name, len(me.polygons), [m.name for m in me.materials])
bpy.ops.wm.save_as_mainfile(filepath=s); print('CARRO OK')
