# blender -b -P bonecos.py -- <saida.glb> <pasta_previa>
import bpy, bmesh, math, sys
from mathutils import Vector, Matrix
out, prev = sys.argv[sys.argv.index('--')+1:][:2]
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
def cor(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def novo(bm):
    m=bpy.data.meshes.new('m'); bm.to_mesh(m); bm.free(); o=bpy.data.objects.new('m',m); S.collection.objects.link(o); return o
def rot(r): return Matrix.Rotation(math.radians(r[2]),4,'Z')@Matrix.Rotation(math.radians(r[1]),4,'Y')@Matrix.Rotation(math.radians(r[0]),4,'X')
def bola(p,s,r=(0,0,0),u=20,v=14):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=u,v_segments=v,radius=1)
    s=(s,s,s) if not hasattr(s,'__len__') else s
    bm.transform(Matrix.Translation(p)@rot(r)@Matrix.Diagonal((*s,1))); return novo(bm)
def caixa(p,s,r=(0,0,0),b=.05,seg=4):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bm.transform(Matrix.Diagonal((*s,1)))
    bmesh.ops.bevel(bm,geom=bm.edges[:],offset=b,segments=seg,profile=.5,affect='EDGES')
    bm.transform(Matrix.Translation(p)@rot(r)); return novo(bm)
def torno(perfil,p=(0,0,0),r=(0,0,0),n=40,f=None):
    bm=bmesh.new(); an=[]
    for (x,z) in perfil:
        an.append([bm.verts.new(((x*(f(a) if f else 1))*math.cos(a),(x*(f(a) if f else 1))*math.sin(a),z)) for a in [i/n*2*math.pi for i in range(n)]])
    for A,B in zip(an,an[1:]):
        for i in range(n): bm.faces.new((A[i],A[(i+1)%n],B[(i+1)%n],B[i]))
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=1e-4); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bm.transform(Matrix.Translation(p)@rot(r)); return novo(bm)
def tubo(pts,raio,n=8,cicl=False):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=raio; c.bevel_resolution=3; c.use_fill_caps=True; c.resolution_u=6
    s=c.splines.new('NURBS'); s.points.add(len(pts)-1)
    for q,pt in zip(s.points,pts): q.co=(*pt,1)
    s.use_endpoint_u=not cicl; s.use_cyclic_u=cicl; s.order_u=3
    o=bpy.data.objects.new('c',c); S.collection.objects.link(o)
    d=bpy.context.evaluated_depsgraph_get(); m=bpy.data.meshes.new_from_object(o.evaluated_get(d)); bpy.data.objects.remove(o)
    k=bpy.data.objects.new('m',m); S.collection.objects.link(k)
    pontas=[] if cicl else [bola(pts[0],raio,u=10,v=6),bola(pts[-1],raio,u=10,v=6)]
    return junta([k]+pontas)
def junta(os_):
    for o in bpy.data.objects: o.select_set(False)
    for o in os_: o.select_set(True)
    bpy.context.view_layer.objects.active=os_[0]
    if len(os_)>1: bpy.ops.object.join()
    return bpy.context.view_layer.objects.active
def funde(os_,vox=.035,suave=8,tris=2600):
    o=junta(os_); bpy.context.view_layer.objects.active=o
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=vox
    m=o.modifiers.new('s','SMOOTH'); m.factor=.6; m.iterations=suave
    for x in ('r','s'): bpy.ops.object.modifier_apply(modifier=x)
    n=sum(len(p.vertices)-2 for p in o.data.polygons)
    if n>tris:
        m=o.modifiers.new('d','DECIMATE'); m.ratio=tris/n; bpy.ops.object.modifier_apply(modifier='d')
    return o
def pinta(o,h):
    a=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); c=cor(h)
    for d in a.data: d.color=c
    for p in o.data.polygons: p.use_smooth=True
    return o
PRETO='#14131c'
def olhos(x,y,z,r=.085,fx=1):
    # empties viram olhos no site (pupila que segue o dedo)
    return [('olho',(sx*x,y,z),r) for sx in (-1,1)]
def sorriso(y,z,l=.09,h=.045,raio=.016,x0=0):
    return pinta(tubo([(x0-l,y+.012,z+h*.6),(x0-l*.55,y,z-h*.35),(x0,y-.006,z-h*.8),(x0+l*.55,y,z-h*.35),(x0+l,y+.012,z+h*.6)],raio),PRETO)
T={}
# 1 capivara com laranja na cabeça
M='#a8683a'; E='#6f3f22'
corpo=funde([bola((0,.3,.62),(.5,.68,.47)),bola((0,-.2,.78),(.4,.4,.42)),caixa((0,-.5,1.12),(.62,.74,.56),(8,0,0),.2),
  *[bola((x,y,.2),(.15,.17,.26)) for x in(-.27,.27) for y in(-.2,.68)],
  bola((-.27,-.22,1.44),(.1,.07,.12)),bola((.27,-.22,1.44),(.1,.07,.12))],.035,10,4200)
T['capivara']=([pinta(corpo,M),pinta(funde([caixa((0,-.8,1.03),(.56,.24,.42),(8,0,0),.12)],.03,5,900),E),
  pinta(bola((-.11,-.925,1.12),(.035,.02,.03),u=10,v=8),PRETO),pinta(bola((.11,-.925,1.12),(.035,.02,.03),u=10,v=8),PRETO),
  pinta(bola((0,-.42,1.58),(.2,.2,.185)),'#ff8a1f'),pinta(bola((.07,-.42,1.78),(.1,.055,.022),(0,-22,20)),'#3f9a3a'),
  pinta(tubo([(-.1,-.93,.98),(0,-.945,.955),(.1,-.93,.98)],.014),PRETO)],
  [('olho',(-.315,-.56,1.2),.07),('olho',(.315,-.56,1.2),.07)])
# 2 coxinha de óculos escuros
perf=[(0,0),(.3,.0),(.52,.08),(.63,.27),(.64,.48),(.55,.72),(.38,.95),(.22,1.17),(.11,1.36),(.045,1.48),(0,1.52)]
c=torno(perf,n=40); c=funde([c],.035,3,5200)
import random; random.seed(3)
from mathutils import noise
for v in c.data.vertices: v.co+=v.normal*(.022*noise.noise(v.co*13)+.012*noise.noise(v.co*28))
osc=[pinta(caixa((x,-.56,.72),(.36,.09,.24),(-14,0,x*-52),.07),PRETO) for x in(-.22,.22)]
T['coxinha']=([pinta(c,'#e08a2c'),*osc,pinta(tubo([(-.1,-.66,.77),(0,-.67,.79),(.1,-.66,.77)],.03),PRETO),
  pinta(tubo([(-.38,-.52,.77),(-.56,-.25,.8),(-.62,0,.78)],.025),PRETO),pinta(tubo([(.38,-.52,.77),(.56,-.25,.8),(.62,0,.78)],.025),PRETO),
  sorriso(-.655,.45,.11,.05,.018),
  pinta(tubo([(-.6,-.1,.42),(-.78,-.2,.36),(-.74,-.36,.5)],.05),'#c9721c'),pinta(tubo([(.6,-.1,.42),(.8,-.16,.5),(.84,-.24,.72)],.05),'#c9721c'),
  pinta(caixa((-.22,-.12,-.02),(.24,.36,.13),(0,0,0),.05),'#fff6df'),pinta(caixa((.22,-.12,-.02),(.24,.36,.13),(0,0,0),.05),'#fff6df')],[])
# 3 pato de borracha
A='#ffcf24'
p=funde([bola((0,.12,.42),(.56,.68,.42)),bola((0,-.22,1.02),(.42,.42,.4)),bola((0,.72,.72),(.2,.24,.2),(35,0,0)),bola((0,-.12,.66),(.36,.36,.3))],.035,9,3600)
T['pato']=([pinta(p,A),pinta(funde([bola((-.53,.16,.52),(.13,.36,.22),(-12,0,8))],.03,3,700),'#ffb800'),pinta(funde([bola((.53,.16,.52),(.13,.36,.22),(-12,0,-8))],.03,3,700),'#ffb800'),
  pinta(funde([bola((0,-.66,.99),(.2,.2,.055),(-6,0,0)),bola((0,-.62,.92),(.16,.15,.045),(8,0,0))],.018,3,900),'#ff6a13'),
  pinta(torno([(0,0),(.47,0),(.47,.1),(.4,.13),(0,.13)],(0,.12,0)),'#ffffff')],[('olho',(-.19,-.575,1.15),.085),('olho',(.19,-.575,1.15),.085)])
# 4 cacto
G='#3fa35b'
cor_=torno([(0,.5),(.3,.5),(.36,.7),(.38,1.0),(.36,1.3),(.27,1.52),(.13,1.63),(0,1.66)],n=80,f=lambda a:1+.07*math.cos(a*10))
esp=[]
for i in range(10):
    a=(i+.0)/10*2*math.pi
    for z in(.78,1.0,1.22,1.42):
        if abs(math.sin(a)+1)<.35 and z<1.3: continue
        r=.4 if z<1.3 else .33
        esp.append(bola((r*math.cos(a),r*math.sin(a),z),.018,u=6,v=4))
T['cacto']=([pinta(cor_,G),pinta(tubo([(-.3,0,.95),(-.62,0,.92),(-.68,0,1.05),(-.68,0,1.3)],.125),G),pinta(tubo([(.3,0,1.08),(.58,0,1.06),(.64,0,1.18),(.64,0,1.36)],.11),G),
  pinta(junta(esp),'#fff6df'),pinta(torno([(0,0),(.34,0),(.36,.03),(.45,.42),(.52,.42),(.52,.56),(.46,.58),(.4,.56),(.4,.5),(0,.5)]),'#d9582b'),
  pinta(junta([bola((.13*math.cos(k*1.2566),.13*math.sin(k*1.2566),1.7),(.11,.075,.045),(0,-18,k*72),u=12,v=8) for k in range(5)]),'#ff7fb0'),pinta(bola((0,0,1.73),.065,u=12,v=8),'#ffcf24'),sorriso(-.405,.98)],
  [('olho',(-.15,-.355,1.13),.07),('olho',(.15,-.355,1.13),.07)])
# 5 disco voador
al=funde([bola((0,0,.98),(.25,.23,.24)),bola((0,0,.72),(.17,.15,.2))],.03,5,1200)
T['disco']=([pinta(torno([(0,.2),(.3,.2),(.42,.26),(.85,.44),(.96,.52),(.96,.57),(.85,.63),(.5,.74),(.45,.76),(0,.76)],n=56),'#8f7bf0'),
  pinta(torno([(.47,.74),(.55,.74),(.55,.8),(.47,.8),(.47,.74)],n=48),'#fff6df'),
  pinta(junta([bola((.8*math.cos(k*math.pi/5),.8*math.sin(k*math.pi/5),.655),(.07,.07,.05),u=12,v=8) for k in range(10)]),'#ffcf24'),
  pinta(torno([(0,.1),(.24,.1),(.3,.2),(0,.2)]),'#fff6df'),
  *[pinta(tubo([(.42*math.cos(a),.42*math.sin(a),.3),(.6*math.cos(a),.6*math.sin(a),.04)],.035),'#fff6df') for a in(-math.pi/2,math.pi/6,5*math.pi/6)],
  pinta(al,'#86d94a'),pinta(tubo([(-.08,0,1.17),(-.13,0,1.3)],.016),'#86d94a'),pinta(tubo([(.08,0,1.17),(.13,0,1.3)],.016),'#86d94a'),
  sorriso(-.232,.89,.05,.025,.011)],
  [('olho',(-.095,-.2,1.02),.065),('olho',(.095,-.2,1.02),.065),('vidro',(0,0,.78),.47)])
# 6 fantasma com celular
g=torno([(0,1.5),(.18,1.48),(.36,1.38),(.48,1.2),(.52,.95),(.53,.6),(.56,.3),(.62,.08),(.55,.05),(.45,.25),(0,.3)][::-1],n=64)
for v in g.data.vertices:
    a=math.atan2(v.co.y,v.co.x); k=max(0,1-v.co.z/.7)
    f=1+.13*k*math.cos(a*7); v.co.x*=f; v.co.y*=f
    if v.co.z<.2: v.co.z+=.07*math.cos(a*7)
T['fantasma']=([pinta(g,'#f4f6ff'),pinta(funde([bola((-.55,-.2,.78),(.13,.22,.12),(0,0,-20))],.025,3,500),'#f4f6ff'),pinta(funde([bola((.52,-.3,.8),(.12,.24,.12),(20,0,18))],.025,3,500),'#f4f6ff'),
  pinta(caixa((.44,-.58,.98),(.27,.045,.48),(-14,0,-12),.02,3),'#1b3fe0'),pinta(caixa((.434,-.555,.985),(.22,.045,.41),(-14,0,-12),.015,2),'#bfe6ff'),
  pinta(bola((0,-.535,.83),(.07,.03,.09),u=14,v=10),PRETO)],
  [('olho',(-.17,-.455,1.08),.085),('olho',(.17,-.455,1.08),.085)])
# 7 café
T['cafe']=([pinta(torno([(0,.06),(.36,.06),(.42,.1),(.52,.3),(.55,.6),(.55,1.05),(.53,1.09),(.49,1.07),(.48,.95),(0,.95)],n=56),'#ff6a3d'),
  pinta(torno([(0,.955),(.48,.955),(.485,.99),(.4,1.0),(0,1.0)],n=48),'#4a2412'),
  pinta(junta([bola((-.12,-.08,1.0),(.17,.13,.03)),bola((.08,.05,1.0),(.2,.15,.03)),bola((.02,-.2,1.0),(.09,.07,.025))]),'#f3dcb8'),
  pinta(tubo([(.5,0,.88),(.82,0,.92),(.92,0,.66),(.78,0,.38),(.48,0,.36)],.075),'#ff6a3d'),
  pinta(torno([(0,0),(.5,0),(.74,.09),(.78,.13),(.72,.14),(.45,.07),(0,.07)],n=56),'#fff6df'),
  sorriso(-.555,.52,.08,.03,.017),pinta(bola((-.33,-.45,.53),(.07,.03,.045),(0,0,-36),u=12,v=8),'#ff9f80'),pinta(bola((.33,-.45,.53),(.07,.03,.045),(0,0,36),u=12,v=8),'#ff9f80')],
  [('olho',(-.18,-.53,.68),.085),('olho',(.18,-.53,.68),.085)])
# 8 troféu dourado (material próprio)
est=bmesh.new(); pts=[]
for i in range(10):
    a=math.pi/2+i*math.pi/5; r=.24 if i%2==0 else .11; pts.append((r*math.cos(a),r*math.sin(a)))
fv=[est.verts.new((x,-.05,z)) for x,z in pts]; bv=[est.verts.new((x,.05,z)) for x,z in pts]
est.faces.new(fv); est.faces.new(bv[::-1])
for i in range(10): est.faces.new((fv[i],bv[i],bv[(i+1)%10],fv[(i+1)%10]))
bmesh.ops.recalc_face_normals(est,faces=est.faces[:])
bmesh.ops.bevel(est,geom=est.edges[:],offset=.015,segments=2,affect='EDGES'); est.transform(Matrix.Translation((0,-.56,1.22))); est=novo(est)
OU='#ffb62b'
T['trofeu']=([pinta(torno([(0,.42),(.07,.42),(.08,.5),(.07,.6),(.13,.7),(.3,.8),(.48,1.0),(.55,1.25),(.57,1.55),(.61,1.58),(.6,1.62),(.55,1.61),(.52,1.5),(.48,1.2),(.3,.95),(0,.86)],n=56),OU),
  pinta(tubo([(-.54,0,1.46),(-.86,0,1.5),(-.88,0,1.2),(-.68,0,1.0),(-.42,0,.96)],.05),OU),pinta(tubo([(.54,0,1.46),(.86,0,1.5),(.88,0,1.2),(.68,0,1.0),(.42,0,.96)],.05),OU),
  pinta(torno([(0,.3),(.26,.3),(.24,.36),(.12,.43),(0,.44)]),OU),pinta(est,'#fff2c4'),pinta(caixa((0,0,.15),(.72,.72,.3),(0,0,0),.05),'#1b3fe0'),pinta(caixa((0,-.355,.15),(.4,.03,.14),(0,0,0),.012,2),OU)],[])
mat=bpy.data.materials.new('vinil'); mat.use_nodes=True; n=mat.node_tree; b=n.nodes['Principled BSDF']; vc=n.nodes.new('ShaderNodeVertexColor'); vc.layer_name='Col'; n.links.new(vc.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.35
objs=[]
# cada boneco assa sozinho: os outros ficam longe pra não fazer sombra
for i,(ps,_) in enumerate(T.values()):
    for q in ps: q.hide_render=True
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=24
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1)
for nome,(ps,mk) in T.items():
    o=junta(ps); o.name=nome; o.data.name=nome; o.data.materials.clear(); o.data.materials.append(mat)
    for k in o.data.polygons: k.material_index=0
    a=o.data.color_attributes.new('AO','FLOAT_COLOR','POINT'); o.data.color_attributes.active_color=a
    for q in objs: q.hide_render=True
    o.hide_render=False
    w.light_settings.distance=.8
    S.render.bake.target='VERTEX_COLORS'
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
    bpy.ops.object.bake(type='AO')
    C=o.data.color_attributes['Col'].data; Ao=o.data.color_attributes['AO'].data
    for i in range(len(C)):
        k=max(.0,min(1,Ao[i].color[0])); k=.42+.58*k**.9; c=C[i].color; C[i].color=(c[0]*k,c[1]*k**1.12,c[2]*k**1.12,1)
    o.data.color_attributes.remove(o.data.color_attributes['AO'])
    o.data.color_attributes.active_color=o.data.color_attributes['Col']; o.data.color_attributes.render_color_index=0
    for uv in list(o.data.uv_layers): o.data.uv_layers.remove(uv)
    for i,(t,p,r) in enumerate(mk):
        e=bpy.data.objects.new(f'{t}_{nome}_{i}',None); S.collection.objects.link(e); e.location=p; e.scale=(r,r,r); e.parent=o
    objs.append(o); print(nome,len(o.data.vertices),sum(len(p.vertices)-2 for p in o.data.polygons))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_vertex_color='ACTIVE',export_yup=True,export_texcoords=False,export_materials='EXPORT')
# prévia
for o in objs: o.hide_render=False
pr=bpy.data.materials.new('p'); pr.diffuse_color=(0,0,0,1); pr.use_nodes=True; pr.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(0,0,0,1)
for i,o in enumerate(objs): o.location=((i%4)*2.3,0,-(i//4)*2.3)
bpy.context.view_layer.update()
for e in [e for e in S.objects if e.name.startswith('olho')]:
    k=bola(e.matrix_world.translation,e.scale.x); k.data.materials.append(pr)
l=bpy.data.lights.new('s','AREA'); l.energy=900; l.size=5; lo=bpy.data.objects.new('l',l); S.collection.objects.link(lo); lo.location=(0,-6,6); lo.rotation_euler=(.8,0,-.4)
w.node_tree.nodes['Background'].inputs[1].default_value=.6
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=9.4; co=bpy.data.objects.new('c',cam); S.collection.objects.link(co)
co.location=(3.45,-12,2.6); co.rotation_euler=(math.radians(77),0,0); S.camera=co
S.render.resolution_x=1500; S.render.resolution_y=800; S.view_settings.view_transform='Standard'; S.render.filepath=prev; S.render.image_settings.file_format='PNG'
bpy.ops.render.render(write_still=True)
