import bpy,json,sys,math,numpy as np
from mathutils import Matrix,Vector
a=sys.argv[sys.argv.index('--')+1:];out=a[0];amos=int(a[1]);esc=int(a[2]);quad=[float(x) for x in a[3:]]   # lista de giros em graus
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;D=np.load('k/biw.npz');C=json.load(open('cam.json'))
me=bpy.data.meshes.new('b');F=[[i for i in f if i>=0] for f in D['F'].tolist()];me.from_pydata(D['V'].tolist(),[],F);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));R=np.random.default_rng(4);n=int(D['M'].max())+1
for k in range(6):
    m=bpy.data.materials.new('m%d'%k);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];g=.34+.05*k;b.inputs['Base Color'].default_value=(g*.97,g*.99,g*1.03,1);b.inputs['Metallic'].default_value=.85;b.inputs['Roughness'].default_value=.36+.03*k;me.materials.append(m)
cor=R.integers(0,6,n);me.polygons.foreach_set('material_index',cor[D['M']].astype(np.int32));o=bpy.data.objects.new('b',me);S.collection.objects.link(o)
md=o.modifiers.new('e','EDGE_SPLIT');md.split_angle=math.radians(34)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;t=w.node_tree;e=t.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(a and '/home/user/Men-kent/gudev/efeitos/hdri/'+__import__('os').environ['HDRI']);t.links.new(e.outputs[0],t.nodes['Background'].inputs[0]);t.nodes['Background'].inputs[1].default_value=.33
def luz(p,e,s):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=s;q=bpy.data.objects.new('l',l);q.location=p;q.rotation_euler=(Vector((-2.4,0,.6))-Vector(p)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(q)
luz((-1,2,6),150,3);luz((4,1.5,2.5),75,1.6);luz((-6,5,2),70,2)
c=bpy.data.cameras.new('c');q=bpy.data.objects.new('c',c);S.collection.objects.link(q);S.camera=q;r=np.array(C['R']);r=np.stack([r[0],-r[1],-r[2]],1);M=Matrix.Identity(4)
for i in range(3):
    for j in range(3):M[i][j]=r[i][j]
    M[i][3]=C['c'][i]
q.matrix_world=M;S.render.resolution_x=1080;S.render.resolution_y=1920;c.sensor_fit='HORIZONTAL';c.sensor_width=36;c.lens=C['f']/1080*36;S.render.resolution_percentage=esc
S.render.use_border=True;S.render.use_crop_to_border=False;S.render.border_min_x=.05;S.render.border_max_x=1;S.render.border_min_y=.29;S.render.border_max_y=.56
S.render.engine='CYCLES';S.cycles.samples=amos;S.cycles.use_denoising=True;S.cycles.max_bounces=5;S.render.film_transparent=True;S.view_settings.view_transform='Standard';S.render.image_settings.color_mode='RGBA';S.render.threads_mode='FIXED';S.render.threads=int(__import__('os').environ.get('TH',4));S.render.use_persistent_data=True
piv=Vector((-2.4,0,0))
for i,g in enumerate(quad):
    o.matrix_world=Matrix.Translation(piv)@Matrix.Rotation(math.radians(g),4,'Z')@Matrix.Translation(-piv);S.render.filepath=f'{out}_{i:03d}.png' if len(quad)>1 else out+'.png';bpy.ops.render.render(write_still=True)
