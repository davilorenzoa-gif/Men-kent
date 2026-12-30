# prévia: blender -b -P ver.py -- saida.png LARG pasta:quadro ...
import bpy,sys,numpy as np,math
from mathutils import Vector
A=sys.argv[sys.argv.index('--')+1:]; out=A[0]; W=int(A[1])
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.samples=8; c.use_denoising=True; c.max_bounces=3; sc.render.resolution_x=W; sc.render.resolution_y=int(W*.9); sc.view_settings.view_transform='AgX'
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.12,.3,1); w.node_tree.nodes['Background'].inputs[1].default_value=.7
def luz(l,a,e,s):
    L=bpy.data.lights.new('l','AREA'); L.size=s; L.energy=e; o=bpy.data.objects.new('l',L); sc.collection.objects.link(o); o.location=l; o.rotation_euler=(Vector(a)-Vector(l)).to_track_quat('-Z','Y').to_euler()
luz((-2.3,-2,3.3),(0,0,1.5),160,1.4); luz((2,2,2),(0,0,1.5),90,1)
m=bpy.data.materials.new('c'); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(.06,.02,.008,1); p.inputs['Roughness'].default_value=.12
bpy.ops.mesh.primitive_cylinder_add(radius=.47,depth=1.15,location=(0,0,.575)); mm=bpy.data.materials.new('k'); mm.use_nodes=True; mm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.02,.02,.02,1); bpy.context.object.data.materials.append(mm)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; cam.lens=60; co.location=(0,-6,2.1); co.rotation_euler=(Vector((0,0,1.55))-co.location).to_track_quat('-Z','Y').to_euler()
import os; ims=[]
for k,x in enumerate(A[2:]):
    d,f=x.split(':'); z=np.load('%s/m/%03d.npz'%(d,int(f))); me=bpy.data.meshes.new('x'); me.from_pydata(z['v'].tolist(),[],z['t'].tolist()); me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool)); me.materials.append(m); o=bpy.data.objects.new('x',me); sc.collection.objects.link(o)
    sc.render.filepath=os.path.abspath('/tmp/_v%d.png'%k); bpy.ops.render.render(write_still=True); bpy.data.objects.remove(o); ims.append(sc.render.filepath)
import subprocess; n=len(ims); col=min(n,int(os.environ.get('COL','4')))
subprocess.run(['montage',*ims,'-tile',f'{col}x','-geometry','+2+2',out])
