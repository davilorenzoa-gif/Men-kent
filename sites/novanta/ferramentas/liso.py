import bpy, sys
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='sf90-web.glb')
ob=[o for o in bpy.context.scene.objects if o.type=='MESH'][0]
bpy.context.view_layer.objects.active=ob; ob.select_set(True)
print('antes', len(ob.data.vertices))
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.remove_doubles(threshold=0.0004)
bpy.ops.object.mode_set(mode='OBJECT')
print('depois merge', len(ob.data.vertices))
lam=float(sys.argv[-1])
m=ob.modifiers.new('lap','LAPLACIANSMOOTH'); m.iterations=int(sys.argv[-2]); m.lambda_factor=lam; m.lambda_border=0; m.use_volume_preserve=True; m.use_normalized=True
bpy.ops.object.modifier_apply(modifier='lap')
bpy.ops.object.shade_smooth()
try:
    bpy.ops.object.shade_auto_smooth(angle=0.75)
except Exception as e: print('autosmooth', e)
for mm in list(ob.modifiers): bpy.ops.object.modifier_apply(modifier=mm.name)
bpy.ops.export_scene.gltf(filepath='sf90-liso.glb', export_format='GLB', use_selection=False, export_image_format='AUTO')
