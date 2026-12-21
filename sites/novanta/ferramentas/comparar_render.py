import bpy, sys, math, mathutils
a = sys.argv[sys.argv.index('--')+1:]
src, out = a[0], a[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
if len(a)>2:
    novo=bpy.data.images.load(a[2])
    for m in bpy.data.materials:
        if not m.node_tree: continue
        for n in m.node_tree.nodes:
            if n.type=='BSDF_PRINCIPLED':
                l=n.inputs['Base Color'].links
                if l and l[0].from_node.type=='TEX_IMAGE': l[0].from_node.image=novo
objs=[o for o in bpy.context.scene.objects if o.type=='MESH']
mn=mathutils.Vector((1e9,)*3); mx=-mn
for o in objs:
    for c in o.bound_box:
        w=o.matrix_world@mathutils.Vector(c); mn=mathutils.Vector(map(min,mn,w)); mx=mathutils.Vector(map(max,mx,w))
ctr=(mn+mx)/2; size=max(mx-mn)
root=bpy.data.objects.new('r',None); bpy.context.scene.collection.objects.link(root)
for o in objs:
    if o.parent is None: o.parent=root
root.location=-ctr; root.scale=(4.5/size,)*3
bpy.context.view_layer.update()
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=48; sc.cycles.device='CPU'
sc.render.resolution_x=1200; sc.render.resolution_y=640
sc.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(0.6,0.6,0.62,1); w.node_tree.nodes['Background'].inputs[1].default_value=0.6
def area(loc,rot,e,s):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=s; ob=bpy.data.objects.new('a',l); sc.collection.objects.link(ob); ob.location=loc; ob.rotation_euler=rot
area((0,0,5),(0,0,0),900,5); area((6,-6,2),(math.radians(70),0,math.radians(45)),500,3)
cam=bpy.data.cameras.new('c'); cam.lens=70; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
def look(p):
    co.location=p; d=mathutils.Vector((0,0,-0.2))-co.location; co.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
for nm,p in [('lado',(0,-11,0.6)),('q34',(7.5,-8,2.2)),('frente',(11,0,0.8))]:
    look(p); sc.render.filepath=f'{out}-{nm}.png'; bpy.ops.render.render(write_still=True)
