# Maquete da Pecai no Blender (Cycles). 1 unidade = 10 cm de maquete = 3 m de loja (escala 1:30)
import bpy,sys,os,math,random
from mathutils import Vector,Matrix
A=sys.argv[sys.argv.index('--')+1:]
PH,TELA,REPO,OUT=[os.path.abspath(a) for a in A[:4]]; W=int(A[4]); H=int(A[5]); SPP=int(A[6])
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; col=sc.collection
vl=sc.view_layers[0]
for g in('ambiente','loja','site'): vl.lightgroups.add(name=g)
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple((x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4) for x in c)+(1,)
def img(p,cs=None):
    i=bpy.data.images.load(p,check_existing=True)
    if cs:i.colorspace_settings.name=cs
    return i
def mat(nome,cor='#ffffff',rug=.6,metal=0,tex=None,esc=1,tinta=0,bump=.4,coat=0,grao=0,sujo=0):
    m=bpy.data.materials.new(nome); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links
    b=n['Principled BSDF']; b.inputs['Base Color'].default_value=lin(cor); b.inputs['Roughness'].default_value=rug
    b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat
    tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(esc,)*3
    l.new(tc.outputs['Object'],mp.inputs[0]); saida=None
    def it(f,cs):
        t=n.new('ShaderNodeTexImage'); t.image=img(f'{PH}/t/{tex}/{f}.jpg',cs); t.projection='BOX'; t.projection_blend=.15
        l.new(mp.outputs[0],t.inputs[0]); return t.outputs[0]
    if tex:
        c=it('Diffuse','sRGB')
        if tinta:
            mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[0].default_value=tinta
            l.new(c,mx.inputs[6]); mx.inputs[7].default_value=lin(cor); c=mx.outputs[2]
        saida=c
        if os.path.exists(f'{PH}/t/{tex}/Rough.jpg'): l.new(it('Rough','Non-Color'),b.inputs['Roughness'])
        bw=n.new('ShaderNodeRGBToBW'); l.new(it('Diffuse','sRGB'),bw.inputs[0]); h=bw.outputs[0]
    ns=n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=9; ns.inputs['Detail'].default_value=9
    l.new(tc.outputs['Object'],ns.inputs['Vector'])
    if sujo:   # tinta desigual de pincel e poeira
        r=n.new('ShaderNodeMapRange'); r.inputs[1].default_value=.35; r.inputs[2].default_value=.72; r.inputs[3].default_value=1; r.inputs[4].default_value=1-sujo
        l.new(ns.outputs[0],r.inputs[0]); hs=n.new('ShaderNodeHueSaturation'); l.new(r.outputs[0],hs.inputs['Value'])
        if saida: l.new(saida,hs.inputs['Color'])
        else: hs.inputs['Color'].default_value=lin(cor)
        saida=hs.outputs[0]
    if saida: l.new(saida,b.inputs['Base Color'])
    if tex or grao:
        bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump if tex else grao; bp.inputs['Distance'].default_value=.012
        if tex: l.new(h,bp.inputs['Height'])
        else:
            n2=n.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=55; n2.inputs['Detail'].default_value=6; l.new(tc.outputs['Object'],n2.inputs['Vector']); l.new(n2.outputs[0],bp.inputs['Height'])
        l.new(bp.outputs[0],b.inputs['Normal'])
    return m
def emi(nome,cor,f):
    m=bpy.data.materials.new(nome); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Emission Color'].default_value=lin(cor); b.inputs['Emission Strength'].default_value=f; return m
def imgmat(nome,p,emiss=0,rug=.45,coat=0,alfa=False,base=1):
    m=bpy.data.materials.new(nome); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']
    t=n.new('ShaderNodeTexImage'); t.image=img(p); t.extension='CLIP' if alfa else 'EXTEND'
    b.inputs['Roughness'].default_value=rug; b.inputs['Coat Weight'].default_value=coat
    if base: l.new(t.outputs[0],b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value=(.004,.002,.006,1)
    if emiss: l.new(t.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=emiss
    if alfa: l.new(t.outputs[1],b.inputs['Alpha'])
    return m
def malha(nome,vs,fs,m,bev=0,lg=None,uvs=None):
    me=bpy.data.meshes.new(nome); me.from_pydata(vs,[],fs); me.update(); o=bpy.data.objects.new(nome,me); col.objects.link(o)
    me.materials.append(m)
    if uvs:
        u=me.uv_layers.new()
        for i,c in enumerate(uvs): u.data[i].uv=c
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2; b.limit_method='ANGLE'
    if lg:o.lightgroup=lg
    return o
def box(x0,x1,y0,y1,z0,z1,m,bev=.006,lg=None):
    v=[(x,y,z) for z in(z0,z1) for y in(y0,y1) for x in(x0,x1)]
    return malha('box',v,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)],m,bev,lg)
def quadro(x0,x1,y,z0,z1,m,lg=None):   # plano de frente (normal -y)
    return malha('q',[(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)],[(0,1,2,3)],m,0,lg,[(0,0),(1,0),(1,1),(0,1)])
def torno(perfil,loc,m,seg=40,lg=None,rot=None):
    v=[];f=[]
    for r,z in perfil:
        for i in range(seg): a=i/seg*math.tau; v.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(perfil)-1):
        for i in range(seg): k=(i+1)%seg; f.append((j*seg+i,j*seg+k,(j+1)*seg+k,(j+1)*seg+i))
    o=malha('torno',v,f,m,0,lg); o.location=loc
    if rot:o.rotation_euler=rot
    for p in o.data.polygons:p.use_smooth=True
    return o
def fio(pts,r,m):
    c=bpy.data.curves.new('fio','CURVE'); c.dimensions='3D'; c.bevel_depth=r; s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=True; s.order_u=3
    for p,q in zip(s.points,pts):p.co=(*q,1)
    o=bpy.data.objects.new('fio',c); c.materials.append(m); col.objects.link(o); return o
def luz(tipo,loc,en,cor,tam=.1,alvo=None,lg='ambiente',ang=None):
    d=bpy.data.lights.new('l',tipo); d.energy=en; d.color=lin(cor)[:3]
    if tipo=='AREA': d.size=tam
    else: d.shadow_soft_size=tam
    if ang:d.spot_size=ang; d.spot_blend=.8
    o=bpy.data.objects.new('l',d); col.objects.link(o); o.location=loc; o.lightgroup=lg; o.visible_camera=False
    if alvo:o.rotation_euler=(Vector(alvo)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    return o
cache={}
def modelo(i,loc,esc,rz=0,rx=0,filtro=None):
    a=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{PH}/m/{i}/{i}.gltf'); novos=[o for o in bpy.data.objects if o not in a]
    if filtro:
        for o in list(novos):
            if o.type=='MESH' and not filtro(o.name): novos.remove(o); bpy.data.objects.remove(o)
    M=Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(rx,4,'X')@Matrix.Scale(esc,4)
    raiz=[o for o in novos if o.parent is None]
    for o in raiz:o.matrix_world=M@o.matrix_world
    bpy.context.view_layer.update()
    pts=[o.matrix_world@Vector(c) for o in novos if o.type=='MESH' for c in o.bound_box]
    mn=[min(p[k] for p in pts) for k in range(3)]; mx=[max(p[k] for p in pts) for k in range(3)]
    d=Vector((loc[0]-(mn[0]+mx[0])/2,loc[1]-(mn[1]+mx[1])/2,loc[2]-mn[2]))
    for o in raiz:o.matrix_world=Matrix.Translation(d)@o.matrix_world
    print('MODELO',i,[round(mx[k]-mn[k],2) for k in range(3)],[o.name for o in novos if o.type=='MESH'][:6])
    return novos
E3=1/3  # metros reais -> maquete 1:30
# ---------- materiais
creme=mat('creme','#d9cdb8',tex='painted_plaster_wall',esc=1.1,tinta=.55,bump=.7,sujo=.25)
roxo=mat('roxo','#4a1560',.45,grao=.25,sujo=.25); verde=mat('verde','#2f9a3c',.45,grao=.25,sujo=.2); magenta=mat('magenta','#b3145f',.5,grao=.25,sujo=.12)
branco=mat('branco','#ece8e0',.5,grao=.2,sujo=.08); aco=mat('aco','#c9ccd0',.28,1,grao=.05); cobre=mat('cobre','#c27a4c',.25,1); preto=mat('preto','#121014',.4)
papelao=mat('papelao','#a97c4e',.9,grao=.6,sujo=.2); comp=mat('comp',tex='plywood',esc=.6,bump=.5)
asf=mat('asf','#33343a',tex='asphalt_02',esc=1.1,tinta=.35,bump=1); calc=mat('calc','#8d8a86',tex='concrete_pavement_02',esc=1.2,tinta=.1,bump=.8)
mesaM=mat('mesa',tex='wood_table_worn',esc=.13,bump=.5); tijolo=mat('tij','#7a8c94',tex='painted_brick',esc=1.0,tinta=.35,bump=1,sujo=.3); ocre=mat('ocre','#b9772f',tex='white_plaster_rough_01',esc=1,tinta=.7,bump=.8,sujo=.3)
piso=mat('piso','#cfc8bd',tex='square_tiles',esc=2.2,tinta=.5,bump=.5); azul=mat('dagua','#2467a8',.5,grao=.1,sujo=.2); azulej=mat('azj','#f1efe9',tex='long_white_tiles',esc=2.6,tinta=.45,bump=.6)
vidro=bpy.data.materials.new('vidro'); vidro.use_nodes=True; n=vidro.node_tree.nodes; l=vidro.node_tree.links
g=n.new('ShaderNodeBsdfGlossy'); g.inputs[1].default_value=.03; t=n.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value=(.93,.97,.96,1); f=n.new('ShaderNodeFresnel'); f.inputs[0].default_value=1.5; mx=n.new('ShaderNodeMixShader')
l.new(f.outputs[0],mx.inputs[0]); l.new(t.outputs[0],mx.inputs[1]); l.new(g.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],n['Material Output'].inputs[0])
# ---------- bancada, base, rua
box(-14,14,-8,9,-.32,-.22,mesaM,0)
box(-2.35,2.35,-1.62,1.45,-.22,.0,comp,.012)
box(-2.35,2.35,-1.60,-.80,.0,.06,asf,.01); box(-2.35,2.35,-.79,1.4,.0,.15,calc,.012)
guia=mat('guia','#b9b5ac',.8,grao=.5,sujo=.35)
x=-2.35
while x<2.3: box(x+.004,min(x+.33,2.35)-.004,-.84,-.77,.0,.158,guia,.008); x+=.33
fx=mat('faixa','#d8cfae',.8,grao=.5,sujo=.4)
for i in range(7): box(-2.2+i*.66,-1.84+i*.66,-1.26,-1.225,.06,.064,fx,0)
Z=.15
# ---------- a loja: terreo
box(-.98,.98,-.0,1.2,Z,Z+.02,piso,0); Z0=Z+.02; TE=1.06
box(-1,-.965,0,1.2,Z,TE,creme); box(.965,1,0,1.2,Z,TE,creme)           # laterais
box(-.965,.965,1.12,1.16,Z,TE,magenta,0)                                # fundo
box(-.965,-.30,.98,1.12,.72,TE,verde,0); box(-.965,-.62,.98,1.12,Z,.72,azulej,0)
box(-.32,-.26,.96,1.12,Z,TE,verde)                                      # coluna verde
box(-.965,-.955,0,1.12,Z,TE,verde,0); box(.955,.965,0,1.12,Z,TE,magenta,0)
quadro(-.945,-.335,.975,.735,1.03,imgmat('poster',TELA+'/poster.jpg',.0,.35))
box(-.965,.965,.0,1.16,TE,TE+.03,branco,0)                              # teto
box(-1.0,-.90,-.035,.03,Z,TE,creme); box(.90,1.0,-.035,.03,Z,TE,creme)  # pilares da frente
# porta de servico com escotilhas
box(.18,.62,1.10,1.12,Z0,.72,branco); box(.397,.403,1.095,1.10,Z0,.72,preto,0)
for cx in(.29,.51):
    torno([(0,0),(.05,0),(.055,.006),(.055,.012)],(cx,1.10,.55),aco,24,rot=(math.pi/2,0,0)); torno([(0,.013),(.042,.013)],(cx,1.10,.55),preto,24,rot=(math.pi/2,0,0))
# balcao com vitrines
def vitrine(x0,x1,y0,y1):
    box(x0,x1,y0,y1,Z0,Z0+.20,aco,.006); box(x0+.01,x1-.01,y0-.004,y0,Z0+.03,Z0+.17,branco,0)
    zb=Z0+.20; zt=zb+.15
    for a in((x0,x0+.006),(x1-.006,x1)):
        for b in((y0,y0+.006),(y1-.006,y1)): box(*a,*b,zb,zt,aco,0)
    box(x0,x1,y0,y1,zt,zt+.008,aco,.002); quadro(x0+.006,x1-.006,y0+.001,zb,zt,vidro); box(x0+.01,x1-.01,y0+.02,y1-.02,zb+.07,zb+.073,vidro,0)
    box(x0+.02,x1-.02,y0+.012,y0+.018,zt-.008,zt-.002,emi('fita','#ffe9c8',9),0,'loja')
    return zb,zt
zb,zt=vitrine(-.16,.36,.50,.72); vitrine(.38,.90,.50,.72)
acai=mat('acai','#2c0a26',.35,coat=.5,grao=.5); rosa=mat('morango','#c03545',.4,grao=.4); cre=mat('cupu','#efe6cf',.5,grao=.4)
for k in range(5):
    m=[acai,cre,rosa,acai,cre][k]; x=.44+k*.092
    box(x,x+.078,.53,.68,zb+.0,zb+.03,aco,.003); torno([(.036,0),(.034,.015),(.022,.028),(0,.033)],(x+.039,.605,zb+.022),m,16)
pote_l=imgmat('rotulo',TELA+'/pote.png',0,.35,.2)
def pote(x,y,z,h):   # foto real do pote, em pe como display
    R=h*.361; per=[(0,0),(R*.76,0),(R*.93,h*.84),(R,h*.845),(R,h*.985),(R*.95,h),(0,h)]
    o=torno(per,(x,y,z),pote_l,36); u=o.data.uv_layers.new()
    for lp in o.data.loops:
        v=o.data.vertices[lp.vertex_index].co; u.data[lp.index].uv=(.5+v.x/(2*R)*.985,min(.985,max(.015,v.z/h)))
for k in range(3): pote(-.08+k*.10,.60,zb+.073,.072)
pote(.80,.54,zt+.008,.13); pote(.69,.55,zt+.008,.13)
for i,(m,xx) in enumerate([('food_lime_01',-.10),('food_apple_01',0),('food_pomegranate_01',.10),('food_kiwi_01',.19),('bananas',.29)]): modelo(m,(xx,.60,zb+.003),E3*(1.5 if m!='bananas' else 1),i,filtro=(lambda n:'bunch' in n) if m=='bananas' else None)
# mesinhas dentro e na calcada
def mesa(x,y,m,h=.24):
    torno([(0,h),(.125,h),(.13,h-.008),(.12,h-.014),(.018,h-.018),(.014,.03),(.07,.012),(.075,0)],(x,y,Z0 if y>0 else Z),m)
mesa(-.60,.42,branco); mesa(-.52,-.40,branco); mesa(1.62,-.42,branco)
for x,y,r in((-.78,.36,1.9),(-.43,.50,-1.9),(-.75,-.44,1.7),(-.29,-.36,-1.5),(-.56,-.62,3.0)): modelo('plastic_monobloc_chair_01',(x,y,Z0 if y>0 else Z),E3,r)
pote(-.54,-.41,Z+.24,.085)
abajur=mat('abajur','#ece8e0',.4); q_=abajur.node_tree.nodes['Principled BSDF']; q_.inputs['Emission Color'].default_value=lin('#ffd9a8'); q_.inputs['Emission Strength'].default_value=.32
# luminarias brancas com cobre, iguais as da loja
for x,y,zb_ in((-.55,.35,.78),(.10,.32,.80),(.62,.32,.80)):
    fio([(x,y,TE),(x,y,zb_+.12)],.0028,branco)
    torno([(.012,.12),(.02,.118),(.02,.085),(.014,.083)],(x,y,zb_),cobre,24)
    torno([(.018,.085),(.05,.065),(.072,.03),(.076,0),(.072,0),(.068,.03),(.046,.061),(.0,.078)],(x,y,zb_),abajur,32,'loja')
    torno([(0,.0),(.02,.008),(.026,.028),(.018,.045),(0,.05)],(x,y,zb_+.005),emi('bulbo','#ffd9a0',40),16,'loja')
    luz('SPOT',(x,y,zb_+.0),2.6,'#ffd2a0',.03,(x,y,0),'loja',2.5)
luz('AREA',(.0,.5,TE-.02),12,'#fff0dc',1.1,(0,.55,0),'loja')
luz('AREA',(.25,.85,.72),1.8,'#ffe6cc',.5,(.25,1.12,.5),'loja')
# rolo da porta de aco aberta
torno([(0,0),(.055,0),(.055,1.8),(0,1.8)],(-.9,.05,.985),aco,24,rot=(0,math.pi/2,0))
for k in range(3): box(-.9,.9,.0,.012,.93+k*.026,.953+k*.026,aco,.003)
# faixa e letreiro
box(-1.02,1.02,-.07,.0,TE-.01,TE+.17,roxo,.008); box(-1.02,1.02,-.075,-.0,TE-.035,TE-.01,verde,.004)
# toldo fino de luz sob a faixa
box(-.88,.88,-.045,-.035,TE-.042,TE-.036,emi('led','#ffe2b8',7),0,'loja')
fonte=bpy.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
def texto(s,x,y,z,t,m,al='LEFT',ex=.002,lg=None):
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.size=t; c.font=fonte; c.extrude=ex; c.align_x=al; c.bevel_depth=0; o=bpy.data.objects.new('t',c); col.objects.link(o); o.location=(x,y,z); o.rotation_euler=(math.pi/2,0,0); c.materials.append(m)
    if lg:o.lightgroup=lg
texto('AÇAÍ  ·  SABOR O ANO INTEIRO',0,-.08,TE+.045,.088,emi('letra','#fff3df',1.25),'CENTER',lg='loja')
# ---------- andar de cima = o site
S0=TE+.17; SH=1.343; S1=S0+.05; S2=S1+SH
box(-1,1,.0,1.2,S0-.01,S2+.05,creme,.006)
box(-.96,.96,-.05,.0,S1-.035,S2+.035,preto,.012)
tela=imgmat('tela',TELA+'/site.png',1.9,.22,.35,base=0); quadro(-.92,.92,-.0515,S1,S2,tela,'site')
def P(u,v): return -.92+1.84*u, S1+SH*(1-v)
# cartao com a foto real, solto da tela
cx,cz=P(.60,.735); ca=imgmat('copo',REPO+'/sites/pecai/img/copo-pecai.webp',.75,.35,.5); q=[]
o=box(-.155,.155,-.006,.006,-.232,.232,emi('moldura','#fffaf2',.75),.01,'site'); o2=quadro(-.142,.142,-.0085,-.219,.219,ca,'site')
for k in(o,o2): k.location=(cx,-.30,cz); k.rotation_euler=(0,math.radians(-6),math.radians(-9))
# cubo
def cubo(c,l,rot):
    R=rot.to_matrix().to_4x4(); T=Matrix.Translation(c)@R; h=l/2
    m=bpy.data.materials.new('cubo'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=lin('#3a1048'); b.inputs['Roughness'].default_value=.12; b.inputs['Coat Weight'].default_value=.6
    b.inputs['Emission Color'].default_value=lin('#5a1c78'); b.inputs['Emission Strength'].default_value=.35
    o=box(-h,h,-h,h,-h,h,m,.018,'site'); o.modifiers['b'].segments=4; o.matrix_world=T
    lg=imgmat('logo',REPO+'/sites/pecai/img/logo-pecai.png',1.15,.15,.6,True)
    for r in(Matrix(),Matrix.Rotation(math.pi/2,4,'Z'),Matrix.Rotation(-math.pi/2,4,'Z'),Matrix.Rotation(-math.pi/2,4,'X'),Matrix.Rotation(math.pi/2,4,'X')):
        q=quadro(-h*.93,h*.93,-h-.0015,-h*.93,h*.93,lg,'site'); q.matrix_world=T@r
    ar=emi('aresta','#c26be6',3.2)
    for ax in range(3):
        for s1 in(-1,1):
            for s2 in(-1,1):
                v=[0,0,0]; v[(ax+1)%3]=s1*(h-.005); v[(ax+2)%3]=s2*(h-.005); a=v[:];e=v[:]; a[ax]=-(h-.018); e[ax]=h-.018
                k=fio([a,e],.0035,ar); k.matrix_world=T; k.lightgroup='site'
from mathutils import Euler
cx,cz=P(.80,.47); cubo(Vector((cx+.02,-.46,cz+.05)),.56,Euler((math.radians(17),math.radians(-4),math.radians(27)),'XYZ'))
luz('AREA',(.0,-.35,S1+.2),11,'#9a45d8',1.5,(0,-1.2,0),'site'); luz('POINT',(cx,-.95,cz-.45),.9,'#b45cf0',.15,None,'site')
# telhado
box(-1.03,1.03,-.05,1.23,S2+.05,S2+.085,papelao,.004); box(-1.03,1.03,-.055,.03,S2+.085,S2+.105,branco,.004)
torno([(0,0),(.20,0),(.235,.30),(.25,.30),(.25,.33),(.20,.37),(.06,.40),(0,.40)],(-.55,.55,S2+.12),azul)
box(-.8,-.3,.3,.8,S2+.08,S2+.12,comp)
fio([(.5,.4,S2+.08),(.5,.4,S2+.62)],.006,aco)
for k in range(5): fio([(.5-.13+.012*k,.4,S2+.42+k*.045),(.5+.13-.012*k,.4,S2+.42+k*.045)],.0035,aco)
# ---------- vizinhos apagados
def janela(x,y,z,w,h):
    box(x-w/2-.02,x+w/2+.02,y-.03,y,z-.02,z+h+.02,branco,.004); quadro(x-w/2,x+w/2,y-.031,z,z+h,mat('vd','#0b1016',.08,coat=1))
    box(x-.007,x+.007,y-.037,y-.03,z,z+h,branco,0); box(x-w/2-.04,x+w/2+.04,y-.06,y,z-.045,z-.02,guia,.004)
box(-2.3,-1.03,.02,1.2,Z,2.02,tijolo); box(-2.33,-1.02,.0,1.22,2.02,2.06,papelao); modelo('rollershutter_door',(-1.62,.02,Z),E3*.95,filtro=lambda n:'graff' not in n)
janela(-1.42,.02,1.30,.30,.36); janela(-2.0,.02,1.30,.30,.36); modelo('exterior_aircon_unit',(-1.22,-.05,1.02),E3*.8,filtro=lambda n:'rust' not in n)
box(1.03,2.3,.02,1.2,Z,1.72,ocre); box(1.02,2.33,.0,1.22,1.72,1.76,papelao); modelo('rollershutter_door',(1.62,.02,Z),E3*.95,filtro=lambda n:'graff' not in n); janela(1.40,.02,1.18,.28,.32); janela(1.95,.02,1.18,.28,.32)
# ---------- vida na calcada
modelo('potted_plant_01',(.98,-.16,Z),E3*.75); modelo('pachira_aquatica_01',(-1.16,-.22,Z),E3*.8,filtro=lambda n:'_a' in n[19:]); modelo('plastic_crate_01',(.60,-.22,Z),E3*.95,.3); modelo('plastic_crate_02',(.605,-.215,Z+.076),E3*.95,-.1)
modelo('cardboard_box_01',(.82,-.42,Z),E3*.9,.5); modelo('metal_trash_can',(1.30,-.50,Z),E3*.75,filtro=lambda n:'rust' not in n)
# ---------- bancada de quem fez (tamanho real)
modelo('measuring_tape_01',(.95,-2.15,-.22),4.5,.5); 
def pincel(x,y,r,cabo,cerd):
    ob=[torno([(0,0),(.022,.02),(.045,.5),(.05,1.0),(.036,1.35)],(0,0,0),cabo,20),torno([(.036,1.35),(.042,1.38),(.05,1.62)],(0,0,0),aco,20),torno([(.05,1.62),(.055,1.75),(.035,1.92),(0,2.02)],(0,0,0),cerd,20)]
    for o in ob:o.matrix_world=Matrix.Translation((x,y,-.165))@Matrix.Rotation(r,4,'Z')@Matrix.Rotation(math.pi/2,4,'Y')
pincel(-1.55,-2.45,.18,mat('cabo','#a8321f',.25,coat=.8),mat('cerda','#4a1560',.7,grao=1))
pincel(-1.0,-2.95,.05,mat('cabo2','#c99a56',.35,coat=.6),mat('cerda2','#2f9a3c',.7,grao=1))
for d,c in((0,'#b01818'),(.05,'#15151a')): fio([(2.2,-1.0+d,-.05),(2.5,-1.1+d,-.10),(2.7,-1.5+d,-.205),(3.0,-2.2+d,-.205),(4.2,-2.4-d,-.205)],.014,mat('capa',c,.35))
modelo('spray_paint_bottles',(-2.9,2.6,-.22),10,.4); modelo('desk_lamp_arm_01',(3.2,3.6,-.22),10,2.4)
# fundo da oficina: lampadas longe viram bokeh
r=random.Random(3)
for i in range(16): torno([(0,-.07),(.07,0),(0,.07)],(r.uniform(-7,7),r.uniform(12,17),r.uniform(1.5,8)),emi('bk%d'%i,r.choice(['#ffb060','#ff8a3a','#ffd9a8','#7fa8ff']),r.uniform(8,26)),12,'ambiente')
# ---------- mundo e luzes
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links; e=n.new('ShaderNodeTexEnvironment'); e.image=img(REPO+'/gudev/efeitos/hdri/workshop.exr'); bg=n['Background']; bg.inputs[1].default_value=.09
hs=n.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=.7; l.new(e.outputs[0],hs.inputs['Color']); l.new(hs.outputs[0],bg.inputs[0]); w.lightgroup='ambiente'
luz('AREA',(-5,-3.5,6.5),270,'#7f9fe0',2.2,(0,0,1)); luz('AREA',(4.5,3.5,5),330,'#ffab66',.9,(.3,.2,1.6)); luz('AREA',(3.4,-5.2,2.4),75,'#ffbe80',.8,(.6,-2.4,-.2))
# ---------- camera
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); col.objects.link(cam); sc.camera=cam
cd.sensor_fit='VERTICAL'; cd.sensor_height=24; cd.lens=43; cam.location=(-1.75,-9.0,1.95); alvo=Vector((.02,0,1.17))
cam.rotation_euler=(alvo-cam.location).to_track_quat('-Z','Y').to_euler(); cd.dof.use_dof=True; cd.dof.focus_distance=(Vector((0,-.15,1.4))-cam.location).length; cd.dof.aperture_fstop=.30; cd.dof.aperture_blades=8
# ---------- render: 1 camada por grupo de luz (da pra animar o acender depois)
sc.render.engine='CYCLES'; c=sc.cycles; c.samples=SPP; c.use_adaptive_sampling=True; c.adaptive_threshold=.015; c.use_denoising=False; c.max_bounces=7; c.transparent_max_bounces=12; c.sample_clamp_indirect=4; c.caustics_reflective=c.caustics_refractive=False
sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.use_persistent_data=False
vl.cycles.denoising_store_passes=True
sc.use_nodes=True; nt=sc.node_tree; nt.nodes.clear(); rl=nt.nodes.new('CompositorNodeRLayers')
fo=nt.nodes.new('CompositorNodeOutputFile'); fo.base_path=OUT; fo.format.file_format='OPEN_EXR'; fo.format.color_depth='16'; fo.file_slots.clear()
for g in('ambiente','loja','site'):
    dn=nt.nodes.new('CompositorNodeDenoise'); nt.links.new(rl.outputs['Combined_'+g],dn.inputs[0]); nt.links.new(rl.outputs['Denoising Normal'],dn.inputs[1]); nt.links.new(rl.outputs['Denoising Albedo'],dn.inputs[2])
    fo.file_slots.new(g+'_'); nt.links.new(dn.outputs[0],fo.inputs[-1])
cp=nt.nodes.new('CompositorNodeComposite'); nt.links.new(rl.outputs['Image'],cp.inputs[0])
sc.render.filepath=OUT+'/bruto.png'; bpy.ops.render.render(write_still=True)
