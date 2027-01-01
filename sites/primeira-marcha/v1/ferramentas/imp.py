import bpy,sys,math,os
from mathutils import Vector,Matrix
k,az,name=sys.argv[-3],float(sys.argv[-2]),sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=f'modelos/{k}/{k}.gltf')
O=[o for o in bpy.context.scene.objects if o.type=='MESH']
# modelos com varias plantas lado a lado: fica so a maior
roots=[o for o in O if o.parent is None]
if k in('fern_02','shrub_02','shrub_03','shrub_04','tree_small_02') and len(roots)>1:
    big=max(roots,key=lambda o:o.dimensions.x*o.dimensions.y*o.dimensions.z)
    for o in roots:
        if o is not big: bpy.data.objects.remove(o)
    O=[o for o in bpy.context.scene.objects if o.type=='MESH']
bpy.context.view_layer.update()
lo=Vector((1e9,)*3);hi=Vector((-1e9,)*3)
for o in O:
    for c in o.bound_box:
        w=o.matrix_world@Vector(c)
        for i in range(3): lo[i]=min(lo[i],w[i]);hi[i]=max(hi[i],w[i])
c=(lo+hi)/2;R=max((hi-lo).x,(hi-lo).y,(hi-lo).z)
print('DIM',name,[round(x,2) for x in hi-lo],'R',R)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=20;s.cycles.use_denoising=False;s.cycles.max_bounces=5
s.render.resolution_x=s.render.resolution_y=320;s.render.film_transparent=True
s.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=1.25
s.view_layers[0].use_pass_normal=True
s.use_nodes=True;t=s.node_tree;n=t.nodes;n.clear();rl=n.new('CompositorNodeRLayers')
comp=n.new('CompositorNodeComposite');t.links.new(rl.outputs['Image'],comp.inputs[0])
fo=n.new('CompositorNodeOutputFile');fo.base_path=os.path.abspath('imp');fo.format.file_format='OPEN_EXR';fo.format.color_depth='16';fo.format.color_mode='RGB'
t.links.new(rl.outputs['Normal'],fo.inputs[0])
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);s.collection.objects.link(cam);s.camera=cam;cd.type='ORTHO';cd.ortho_scale=R*1.06;cd.clip_end=1000
os.makedirs('imp',exist_ok=True)
for el in(4,38,78):
    a=math.radians(az);e=math.radians(el);d=Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))
    ce=Vector((c.x,c.y,lo.z+R*.53))
    cam.location=ce+d*R*3;cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
    bpy.context.view_layer.update()
    fo.file_slots[0].path=f'{name}_{el}_n'
    s.render.filepath=os.path.abspath(f'imp/{name}_{el}.png');bpy.ops.render.render(write_still=True)
    M=cam.matrix_world.to_3x3().transposed()
    open(f'imp/{name}_{el}.txt','w').write(' '.join(str(M[i][j]) for i in range(3) for j in range(3)))
