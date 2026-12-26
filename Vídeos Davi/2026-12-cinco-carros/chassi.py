"""chassi tubular em 3 peças (base, meio, gaiola). blender -b -P chassi.py -- pasta hdri"""
import bpy,sys,math
from mathutils import Vector as Ve
S,H=sys.argv[sys.argv.index('--')+1:][:2];bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
def mat(n,c,m,r):
    M=bpy.data.materials.new(n);M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Metallic'].default_value=m;b.inputs['Roughness'].default_value=r;return M
ACO=mat('aco',(.80,.80,.82),.95,.26);ESC=mat('esc',(.05,.05,.055),.6,.35);DIS=mat('dis',(.55,.55,.57),1,.30);PIN=mat('pin',(.55,.02,.02),.1,.3);COL={}
for n in('base','meio','gaiola'):COL[n]=bpy.data.collections.new(n);sc.collection.children.link(COL[n])
def poe(o,n,m):
    for c in o.users_collection:c.objects.unlink(o)
    COL[n].objects.link(o);o.data.materials.clear();o.data.materials.append(m);return o
def tubo(n,P,r=.024,m=ACO,esp=True,suave=False):
    for s in((1,-1) if esp else(1,)):
        c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=5;c.use_fill_caps=True
        if suave:
            q=c.splines.new('NURBS');q.points.add(len(P)-1);q.order_u=3;q.use_endpoint_u=True
        else:q=c.splines.new('POLY');q.points.add(len(P)-1)
        for a,p in zip(q.points,P):a.co=(p[0]*s,p[1],p[2],1)
        o=bpy.data.objects.new('t',c);COL[n].objects.link(o);c.materials.append(m)
def cil(n,p,r,h,m,e=(0,math.pi/2,0),v=48,b=.006):
    for s in(1,-1):
        bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=(p[0]*s,p[1],p[2]),rotation=(e[0],e[1]*s,e[2]),vertices=v);o=poe(bpy.context.object,n,m);z=o.modifiers.new('b','BEVEL');z.width=b;z.segments=2
def cx(n,p,d,m,b=.012):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.scale=d;bpy.ops.object.transform_apply(location=False,scale=True);poe(o,n,m);z=o.modifiers.new('b','BEVEL');z.width=b;z.segments=3
# base: longarinas, travessas, radiador, braços de baixo, discos
tubo('base',[(.40,-1.9,.20),(.42,-1.0,.18),(.72,-.6,.16),(.76,1.4,.16)],.034)
tubo('base',[(-.62,-1.95,.24),(.62,-1.95,.24)],.036,esp=False);tubo('base',[(-.56,-1.88,.42),(.56,-1.88,.42)],.028,esp=False)
tubo('base',[(.56,-1.88,.42),(.62,-1.95,.24)],.026);tubo('base',[(.28,-1.9,.42),(.28,-1.95,.24)],.02);tubo('base',[(0,-1.9,.42),(.28,-1.95,.24)],.016)
cx('base',(0,-1.72,.31),(.84,.07,.20),ESC)
for i in range(13):cx('base',(-.36+i*.06,-1.765,.31),(.012,.02,.17),DIS,.002)
for y in(-1.3,-.6,.2,1.0):tubo('base',[(-.72 if y>-.7 else -.42,y,.17),(.72 if y>-.7 else .42,y,.17)],.024,esp=False)
tubo('base',[(.42,-1.55,.20),(.80,-1.28,.24)],.020);tubo('base',[(.42,-1.0,.20),(.80,-1.24,.24)],.020)
cil('base',(.86,-1.26,.34),.20,.028,DIS);cil('base',(.83,-1.26,.34),.075,.09,ACO);cil('base',(.90,-1.26,.34),.09,.05,ESC)
for s in(1,-1):cx('base',(.86*s,-1.42,.37),(.085,.09,.19),PIN,.02)
# meio: torres, molas, braços de cima, parede corta-fogo, direção
tubo('meio',[(.42,-1.75,.30),(.46,-1.30,.66),(.60,-.62,.74)],.030);tubo('meio',[(.42,-1.0,.20),(.46,-1.30,.66)],.022);tubo('meio',[(.42,-1.55,.20),(.46,-1.30,.66)],.022)
tubo('meio',[(-.46,-1.30,.66),(.46,-1.30,.66)],.026,esp=False);tubo('meio',[(-.60,-.62,.74),(.60,-.62,.74)],.030,esp=False);tubo('meio',[(.46,-1.30,.66),(0,-.62,.74)],.020)
tubo('meio',[(.60,-.62,.74),(.74,-.6,.18)],.028);tubo('meio',[(.60,-.62,.74),(0,-.60,.18)],.018)
tubo('meio',[(.46,-1.38,.50),(.80,-1.28,.46)],.018);tubo('meio',[(.46,-1.12,.50),(.80,-1.24,.46)],.018)
P=[(.74-.24*k/90+.055*math.cos(k*.42),-1.27+.055*math.sin(k*.42),.30+.38*k/90) for k in range(91)];tubo('meio',P,.013,PIN);tubo('meio',[(.76,-1.27,.28),(.49,-1.27,.70)],.022,DIS)
tubo('meio',[(-.40,-1.52,.36),(.40,-1.52,.36)],.016,DIS,esp=False);tubo('meio',[(.40,-1.52,.36),(.80,-1.45,.34)],.012,DIS)
# gaiola
tubo('gaiola',[(.60,-.62,.74),(.52,.02,1.18),(.50,.12,1.22),(.50,.9,1.22),(.64,1.35,.80),(.72,1.4,.16)],.030)
tubo('gaiola',[(.70,.55,.16),(.70,.55,.80),(.54,.55,1.20),(.46,.55,1.245)],.030);tubo('gaiola',[(-.46,.55,1.245),(.46,.55,1.245)],.030,esp=False);tubo('gaiola',[(-.52,.02,1.19),(.52,.02,1.19)],.030,esp=False)
tubo('gaiola',[(.50,.04,1.20),(-.46,.55,1.245)],.020);tubo('gaiola',[(.68,.55,.30),(-.54,.55,1.18)],.022);tubo('gaiola',[(-.70,.55,.62),(.70,.55,.62)],.022,esp=False)
tubo('gaiola',[(.76,-.5,.30),(.72,.55,.62)],.022);tubo('gaiola',[(.76,-.5,.56),(.72,.55,.30)],.022);tubo('gaiola',[(.74,-.6,.18),(.60,-.62,.74)],.026)
bpy.ops.mesh.primitive_torus_add(location=(-.32,-.12,.78),rotation=(math.radians(68),0,0),major_radius=.16,minor_radius=.016);poe(bpy.context.object,'gaiola',ESC);tubo('gaiola',[(-.32,-.5,.62),(-.32,-.12,.78)],.02,ESC,esp=False)
for s in(1,-1):cx('gaiola',(.33*s,.40,.62),(.40,.10,.62),ESC,.05)
# luz e câmera
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;e=w.node_tree.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(H);w.node_tree.links.new(e.outputs[0],w.node_tree.nodes['Background'].inputs[0]);w.node_tree.nodes['Background'].inputs[1].default_value=.8
def luz(p,t,e,d):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=d;o=bpy.data.objects.new('l',l);o.location=p;o.rotation_euler=(Ve(t)-Ve(p)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
luz((0,-3,4.5),(0,-.6,.5),170,2.5);luz((-4,-3,1.5),(0,-1,.5),90,1.2);luz((4,-3,1.5),(0,-1,.5),90,1.2)
c=bpy.data.cameras.new('c');c.lens=85;co=bpy.data.objects.new('c',c);co.location=(0,-8.2,1.75);co.rotation_euler=(Ve((0,-.8,.64))-co.location).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(co);sc.camera=co
sc.render.engine='CYCLES';sc.cycles.samples=72;sc.cycles.use_denoising=True;sc.render.film_transparent=True;sc.render.resolution_x=1400;sc.render.resolution_y=1000;sc.view_settings.view_transform='AgX';sc.render.threads_mode='FIXED';sc.render.threads=2
for n in COL:
    for m in COL:COL[m].hide_render=m!=n
    sc.render.filepath=f'{S}/ch_{n}.png';bpy.ops.render.render(write_still=True)
