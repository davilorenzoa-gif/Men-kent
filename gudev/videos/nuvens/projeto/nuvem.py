"""blender -b -P nuvem.py -- <pasta> <semente> : esculpe uma nuvem em voxels e renderiza volumétrica.
R = luz do sol (lado/cima), G = luz do céu (cima), B = contraluz; alfa = densidade. A cor entra na composição."""
import bpy,sys,math,numpy as np
D,S=sys.argv[-2],int(sys.argv[-1]);r=np.random.default_rng(S);N=150
import openvdb as vdb
g=np.stack(np.meshgrid(*[np.linspace(-1,1,N,dtype='f4')]*3,indexing='ij'))
def ruido(k,sd):
    q=np.random.default_rng(sd).random((k+2,)*3).astype('f4');x=(g+1)/2*k;i=np.floor(x).astype(int).clip(0,k);f=x-i;f=f*f*(3-2*f);o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):o=o+q[i[0]+a,i[1]+b,i[2]+c]*(f[0] if a else 1-f[0])*(f[1] if b else 1-f[1])*(f[2] if c else 1-f[2])
    return o
d=np.full((N,)*3,-9.,'f4');larg=.62 if S%3 else .42
for i in range(15):
    x=r.normal(0,larg*.52);y=r.normal(0,.2);z=-.24+abs(r.normal(0,.20))*(1-abs(x));R=r.uniform(.17,.36)*(1-.45*abs(x));d=np.maximum(d,1-np.sqrt((g[0]-x)**2+(g[1]-y)**2+((g[2]-z)*1.08)**2)/max(.08,R))
n=sum(ruido(k,S*10+j)*w for j,(k,w) in enumerate(((5,.5),(10,.27),(21,.15),(44,.10))))
bi=1-np.abs(2*ruido(9,S+77)-1);d=d+(n-.5)*1.9+(bi-.6)*.45-.10
d-=np.clip((-.36-g[2])*5,0,2);borda=np.max(np.abs(g),0);d-=np.clip((borda-.86)*12,0,4)
v=np.clip(d*2.6,0,1);G=vdb.FloatGrid();G.copyFromArray(v);G.name='density';G.transform=vdb.createLinearTransform(2/N);vdb.write(f'{D}/{S}.vdb',grids=[G])
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;R=sc.render;R.engine='CYCLES';c=sc.cycles;c.samples=48;c.use_denoising=True;c.volume_bounces=5;c.max_bounces=6;c.volume_step_rate=1.5;c.volume_max_steps=256
R.resolution_x=R.resolution_y=640;R.film_transparent=True;R.image_settings.file_format='OPEN_EXR';R.image_settings.color_mode='RGBA';sc.view_settings.view_transform='Standard'
bpy.ops.object.volume_import(filepath=f'{D}/{S}.vdb');o=bpy.context.object;o.location=(-1,-1,-1)
m=bpy.data.materials.new('v');m.use_nodes=True;t=m.node_tree;t.nodes.clear();p=t.nodes.new('ShaderNodeVolumePrincipled');q=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(p.outputs[0],q.inputs['Volume']);p.inputs['Color'].default_value=(.97,.97,.97,1);p.inputs['Density'].default_value=22;p.inputs['Anisotropy'].default_value=.25;o.data.materials.clear();o.data.materials.append(m)
from mathutils import Vector
def sol(d,cor,e):
    l=bpy.data.lights.new('s','SUN');l.energy=e;l.color=cor;l.angle=.1;x=bpy.data.objects.new('s',l);sc.collection.objects.link(x);x.rotation_euler=Vector(d).to_track_quat('Z','Y').to_euler()
sol((-.75,-.55,.55),(1,0,0),6);sol((.2,-.3,1),(0,1,0),6);sol((.45,.9,.35),(0,0,1),8)
cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=1.9;co=bpy.data.objects.new('c',cd);sc.collection.objects.link(co);co.location=(0,-5,0);co.rotation_euler=(math.pi/2,0,0);sc.camera=co
R.filepath=f'{D}/n{S}.exr';bpy.ops.render.render(write_still=True)
