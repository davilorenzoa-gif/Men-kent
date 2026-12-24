import bpy,sys,os,math,numpy as np
T=os.environ['TMPV']; nome=sys.argv[-1]; A=np.load(f'{T}/{nome}.npy'); src=open(os.path.dirname(os.path.abspath(__file__))+'/camiseta.py').read().split('def cena')[0]; sys.argv[-1]='x'; exec(src.replace('__file__',repr(os.path.abspath(__file__))))
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
mat=bpy.data.materials.new('m'); mat.use_nodes=True; mat.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(1,.12,.02,1)
for k,i in enumerate(np.linspace(0,len(A)-1,8).astype(int)):
    me=bpy.data.meshes.new('t'); me.from_pydata([(x+(k%4)*2.4,y,z-(k//4)*2.3) for x,y,z in A[i]],[],faces); me.shade_smooth(); me.materials.append(mat); o=bpy.data.objects.new('t',me); bpy.context.collection.objects.link(o)
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=10; o=bpy.data.objects.new('c',c); o.location=(3.6,-9,-1.15); o.rotation_euler=(math.pi/2,0,0); bpy.context.collection.objects.link(o); s.camera=o
l=bpy.data.lights.new('l','SUN'); l.energy=4; o=bpy.data.objects.new('l',l); o.rotation_euler=(.7,.5,0); bpy.context.collection.objects.link(o)
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.6,.7,.9,1)
s.render.engine='CYCLES'; s.cycles.samples=12; s.render.resolution_x=1200; s.render.resolution_y=560; s.view_settings.view_transform='Standard'; s.render.filepath=f'{T}/{nome}.png'; bpy.ops.render.render(write_still=True)
