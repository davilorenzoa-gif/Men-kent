import bpy, mathutils, sys
bpy.ops.wm.read_factory_settings(use_empty=True)
def imp(p):
    before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=p)
    ms=[o for o in set(bpy.data.objects)-before if o.type=='MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]
    if len(ms)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    return o
def bb(o):
    vs=[o.matrix_world@mathutils.Vector(c) for c in o.bound_box]
    mn=mathutils.Vector([min(v[i] for v in vs) for i in range(3)]); mx=mathutils.Vector([max(v[i] for v in vs) for i in range(3)])
    return mn,mx
alvo=imp('sf90-full.glb'); alvo.name='alvo'
fonte=imp('mv35-raw.glb'); fonte.name='fonte'
a0,a1=bb(alvo); f0,f1=bb(fonte)
print('ALVO',a1-a0,'FONTE',f1-f0)
# encaixa a fonte na caixa do alvo, eixo por eixo
s=mathutils.Vector([(a1[i]-a0[i])/(f1[i]-f0[i]) for i in range(3)])
for v in fonte.data.vertices:
    p=v.co; v.co=mathutils.Vector([a0[i]+(p[i]-f0[i])*s[i] for i in range(3)])
print('escala',s)
# imagem de saída no material do alvo
img=bpy.data.images.new('bake',2048,2048); img.colorspace_settings.name='sRGB'
for m in alvo.data.materials:
    nt=m.node_tree; n=nt.nodes.new('ShaderNodeTexImage'); n.image=img; nt.nodes.active=n
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=4
bk=sc.render.bake; bk.use_selected_to_active=True; bk.use_pass_direct=False; bk.use_pass_indirect=False; bk.use_pass_color=True
L=max(a1-a0); bk.cage_extrusion=L*0.012; bk.max_ray_distance=L*0.03; bk.margin=8
bpy.ops.object.select_all(action='DESELECT'); fonte.select_set(True); alvo.select_set(True); bpy.context.view_layer.objects.active=alvo
bpy.ops.object.bake(type='DIFFUSE')
img.filepath_raw='/tmp/claude-0/s/554629957145/scratchpad/sf90/cor-nova-na-forma-velha.png'; img.file_format='PNG'; img.save()
print('OK')
