import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='sf90-liso.glb')
ob=[o for o in bpy.context.scene.objects if o.type=='MESH'][0]
s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=128; s.cycles.device='CPU'
img=bpy.data.images.new('ao',1024,1024); 
mat=ob.data.materials[0]; nt=mat.node_tree
n=nt.nodes.new('ShaderNodeTexImage'); n.image=img; nt.nodes.active=n
bpy.context.view_layer.objects.active=ob; ob.select_set(True)
s.render.bake.margin=8
s.world=bpy.data.worlds.new('w')
bpy.ops.object.bake(type='AO')
img.filepath_raw='ao.png'; img.file_format='PNG'; img.save()
print('ok')
