"""blender -b carro.blend -P prepara.py -- PASTA   tira a malha do .blend e guarda à parte, comprimida (190 MB -> ~12 MB)"""
import bpy, sys, os
S = sys.argv[-1]; [bpy.data.images.remove(i) for i in list(bpy.data.images) if not i.packed_file and i.source == 'FILE']
for o in bpy.data.objects: o.select_set(o.type == 'MESH')
bpy.ops.export_scene.gltf(filepath=S+'/carro.glb', use_selection=True, export_materials='EXPORT', export_image_format='NONE', export_apply=False, export_animations=False, export_draco_mesh_compression_enable=True, export_draco_position_quantization=17, export_draco_normal_quantization=11, export_draco_texcoord_quantization=14, export_draco_mesh_compression_level=7)
for o in bpy.data.objects:
    if o.type == 'MESH':
        me = bpy.data.meshes.new(o.name); [me.materials.append(m) for m in o.data.materials]; o.data = me
bpy.ops.outliner.orphans_purge(do_recursive=True); bpy.ops.wm.save_as_mainfile(filepath=S+'/carro_mat.blend', compress=True)
