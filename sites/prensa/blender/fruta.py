import bpy, sys, os, math
from mathutils import Vector
A = sys.argv[sys.argv.index("--")+1:]; nome, out = A[0], A[1]
DIR = os.environ.get("MODELOS", os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine="CYCLES"; sc.cycles.samples=48; sc.cycles.use_denoising=True
sc.render.film_transparent=True; sc.render.resolution_x=sc.render.resolution_y=640
sc.view_settings.view_transform="AgX"; sc.view_settings.look="AgX - Punchy"
w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; nt=w.node_tree
env=nt.nodes.new("ShaderNodeTexEnvironment"); env.image=bpy.data.images.load("/home/user/Men-kent/gudev/efeitos/hdri/studio.exr")
nt.links.new(env.outputs[0], nt.nodes["Background"].inputs[0]); nt.nodes["Background"].inputs[1].default_value=0.8
bpy.ops.import_scene.gltf(filepath=f"{DIR}/{nome}/{nome}.gltf")
ms=[o for o in bpy.data.objects if o.type=="MESH"]; o=ms[0]
for x in ms[1:]: bpy.data.objects.remove(x)
o.parent=None; bpy.context.view_layer.objects.active=o; o.select_set(True)
bpy.ops.object.origin_set(type="ORIGIN_GEOMETRY", center="BOUNDS"); o.location=(0,0,0)
o.rotation_euler=(math.radians(14), math.radians(-18), math.radians(30))
d=max(o.dimensions)
for nm,loc,e,c in [("k",(1,-1.2,1.2),80,(1,.95,.88)),("r",(-1.2,1,0.5),60,(1,.8,.55))]:
    l=bpy.data.lights.new(nm,"AREA"); l.energy=e*d*d*40; l.color=c; l.size=d*2
    lo=bpy.data.objects.new(nm,l); sc.collection.objects.link(lo); lo.location=Vector(loc)*d*3
    lo.rotation_euler=(-lo.location).to_track_quat("-Z","Y").to_euler()
cam=bpy.data.objects.new("c",bpy.data.cameras.new("c")); sc.collection.objects.link(cam); sc.camera=cam
cam.data.type="ORTHO"; cam.data.ortho_scale=d*1.25; cam.location=(0,-d*5,d*0.6)
cam.rotation_euler=(-cam.location).to_track_quat("-Z","Y").to_euler()
sc.render.filepath=out; bpy.ops.render.render(write_still=True)
