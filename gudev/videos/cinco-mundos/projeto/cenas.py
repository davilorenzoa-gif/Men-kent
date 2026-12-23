# Planos do filme "5 MUNDOS". blender -b -P cenas.py -- <plano> <pasta> <largura> <altura> <amostras> [quadros separados por vírgula]
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
from lib import _bump
CORTES=dict(A1=(0,4),A2=(4,8),B1=(8,11.5),B2=(11.5,15),C1=(15,18.5),C2=(18.5,22),D1=(22,25.5),D2=(25.5,29),E1=(29,32.5),E2=(32.5,36),F1=(36,39.5),F2=(39.5,43),
 H1=(46,49),H2=(49,54),I1=(54,56),I2=(56,58),I3=(58,60),I4=(60,62),I5=(62,64),J=(64,70))
def faixa(k):a,b=CORTES[k];return round(fr(a)) if a else 0,round(fr(b))-1
LAR=(1,.17,.035);QUE=(1,.62,.30);FRI=(.35,.55,1);VERD=(.05,1,.35)
v3=lambda a,b,p:tuple(L(x,y,p) for x,y in zip(a,b))
cai=lambda b,a,d:ent(P(b,a,d))                                  # queda acelerando
def quique(b,a,h=.06,n=1.1):                                   # depois da batida
    t=b-a;return 0 if t<0 else h*abs(math.sin(t*5))*math.exp(-t*3.2)

def cena_A(p):
    mundo(cor=(.012,.009,.008),forca=1);h=hamburguer();ex=dict(base=-1.5,alface=-.55,tomate=.05,cebola=.55,carne1=1.15,queijo1=1.85,carne2=2.5,queijo2=3.2,tampa=3.9)
    plano((0,7,2),40,30,mat((.02,.012,.01),.6))
    k1=luz('AREA',(-3.5,-2.5,4.5),300,(1,.86,.7),2,(0,0,1.2));k2=luz('AREA',(3.5,3,2.8),700,(1,.40,.12),1.8,(0,0,1.2));k3=luz('AREA',(-3.5,3.2,2),380,(1,.7,.45),1.4,(0,0,1.2))
    ks=list(PILHA)
    if p=='A1':
        for i,k in enumerate(ks):mov(h[k],lambda b,k=k,i=i:(0,0,ex[k]*1.25+.05*math.sin(b*.8+i)),lambda b,i=i:(.10*math.sin(b*.5+i*2),.10*math.cos(b*.43+i),b*.12*(1 if i%2 else -1)))
        g=lambda b:io(P(b,-.6,5.0))
        camera(lambda b:(math.sin(L(-.9,.55,g(b)))*L(3.4,5.6,g(b)),-math.cos(L(-.9,.55,g(b)))*L(3.4,5.6,g(b)),L(5.6,.4,g(b))),lambda b:(0,0,L(4.7,.55,g(b))),42,foco=lambda b:L(2.7,4.7,g(b)),f=.75)
    else:
        for i,k in enumerate(ks):
            t0=4.0+i*.055;z=PILHA[k];mov(h[k],lambda b,k=k,z=z,t0=t0:(0,0,max(z,L(ex[k]*1.25,z,cl((b-3.95)/1.05)**2.6)) if k!='base' else 0),lambda b,i=i:(0,0,(1-cl((b-3.95)/1.05))*(.6 if i%2 else -.6)),
               lambda b:(1+.05*sq(b),1+.05*sq(b),1-.12*sq(b)))
        sq=lambda b:0 if b<5 else math.exp(-(b-5)*4.5)*math.cos((b-5)*11)
        cil((0,0,-.06),1.9,.12,pbr('walnut_veneer',2,rug=.8),96,bis=.02)
        ap=lambda b:1-.985*P(b,7,.10)-(.5 if 6.55<b<6.62 or 6.8<b<6.84 else 0)*(b<7)
        for l,e in((k1,300),(k2,700),(k3,380)):val(l.data,'energy',lambda b,e=e:e*max(.0,ap(b)))
        gr=mat((1,.8,.5),.3,emit=(1,.55,.2),forca=1.5);r=random.Random(5)
        for i in range(90):                                    # farelos do impacto
            a=r.random()*6.28;s=r.uniform(1.2,4);u=r.uniform(.8,3.4);z0=r.uniform(.1,1.1);o=caixa((0,0,-5),(1,.7,.5),gr);q=r.uniform(.008,.024)
            mov(o,lambda b,a=a,s=s,u=u,z0=z0:(math.cos(a)*(1+s*max(0,b-5)*.7),math.sin(a)*(1+s*max(0,b-5)*.7),z0+u*max(0,b-5)-2.3*max(0,b-5)**2) if b>5 else (0,0,-5),lambda b,a=a,s=s:(b*s*3,b*4+a,0),lambda b,q=q:q)
        camera(lambda b:(L(-.6,.5,P(b,4,4)),-L(7.9,6.5,out(P(b,4,4)))-.25*sq(b),L(1.1,1.9,P(b,4,4))),lambda b:(0,0,.95),50,foco=lambda b:L(7.9,6.5,out(P(b,4,4)))-.85,f=.55)

def esfera(lat,lon,r=10):
    a,o=math.radians(lat),math.radians(lon);return Vector((r*math.cos(a)*math.cos(o),r*math.cos(a)*math.sin(o),r*math.sin(a)))
def cena_B(p):
    mundo(cor=(.0015,.002,.004),forca=1);v=[];f=[];U=[];A,B=256,128
    for j in range(B+1):
        for i in range(A+1):v.append(esfera(90-180*j/B,-180+360*i/A));U.append((i/A,1-j/B))
    for j in range(B):
        for i in range(A):a=j*(A+1)+i;f.append((a,a+A+1,a+A+2,a+1))
    def bola(k,m):
        me=malha([x*k for x in v],f);uv=me.uv_layers.new()
        for l in me.loops:uv.data[l.index].uv=U[l.vertex_index]
        return obj(me,m,True)
    m=mat(rug=.62);n=m.node_tree;N=n.nodes.new;K=n.links.new;pr=prin(m)
    def tx(a,nc=0):
        t=N('ShaderNodeTexImage');t.image=bpy.data.images.load(AQ+'tex/'+a);t.interpolation='Cubic'
        if nc:t.image.colorspace_settings.name='Non-Color'
        return t.outputs[0]
    c=N('ShaderNodeHueSaturation');c.inputs[1].default_value=.75;c.inputs[2].default_value=.75;K(tx('earth-blue-marble.jpg'),c.inputs[4]);K(c.outputs[0],pr.inputs['Base Color'])
    bu=N('ShaderNodeBump');bu.inputs[0].default_value=1;bu.inputs[1].default_value=.10;ds=N('ShaderNodeTexNoise');ds.inputs['Scale'].default_value=9;ds.inputs['Detail'].default_value=8;tc=N('ShaderNodeTexCoord');K(tc.outputs['Object'],ds.inputs['Vector'])
    ad=N('ShaderNodeMath');ad.operation='MULTIPLY_ADD';ad.inputs[1].default_value=.16;K(ds.outputs[0],ad.inputs[0]);K(tx('earth-topology.png',1),ad.inputs[2]);K(ad.outputs[0],bu.inputs['Height']);K(bu.outputs[0],pr.inputs['Normal'])
    nt=N('ShaderNodeMix');nt.data_type='RGBA';nt.blend_type='MULTIPLY';nt.inputs[0].default_value=1;K(tx('earth-night.jpg'),nt.inputs[6]);nt.inputs[7].default_value=(1,.55,.22,1);K(nt.outputs[2],pr.inputs['Emission Color']);pr.inputs['Emission Strength'].default_value=2.6
    bola(1,m)
    cm=mat((.9,.93,1),.9);n2=cm.node_tree;t=n2.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(AQ+'tex/clouds.png');mr=n2.nodes.new('ShaderNodeMath');mr.operation='MULTIPLY';mr.inputs[1].default_value=.75 if p=='B1' else .5;n2.links.new(t.outputs[1],mr.inputs[0]);n2.links.new(mr.outputs[0],prin(cm).inputs['Alpha']);nu=bola(1.006,cm);mov(nu,None,lambda b:(0,0,b*.006))
    am=bpy.data.materials.new('atm');am.use_nodes=True;n3=am.node_tree;n3.nodes.clear();e=n3.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(.12,.38,1,1);tr=n3.nodes.new('ShaderNodeBsdfTransparent');mx=n3.nodes.new('ShaderNodeMixShader');g=n3.nodes.new('ShaderNodeNewGeometry');do=n3.nodes.new('ShaderNodeVectorMath');do.operation='DOT_PRODUCT';n3.links.new(g.outputs['Normal'],do.inputs[0]);n3.links.new(g.outputs['Incoming'],do.inputs[1])
    ab=n3.nodes.new('ShaderNodeMath');ab.operation='ABSOLUTE';n3.links.new(do.outputs['Value'],ab.inputs[0]);rp=n3.nodes.new('ShaderNodeMapRange');rp.interpolation_type='SMOOTHERSTEP';rp.inputs[1].default_value=0;rp.inputs[2].default_value=.42;rp.inputs[3].default_value=0;rp.inputs[4].default_value=1;n3.links.new(ab.outputs[0],rp.inputs[0])
    bf=n3.nodes.new('ShaderNodeMath');bf.operation='MULTIPLY';n3.links.new(rp.outputs[0],bf.inputs[0]);n3.links.new(g.outputs['Backfacing'],bf.inputs[1]);n3.links.new(bf.outputs[0],mx.inputs[0]);e.inputs[1].default_value=1.3
    n3.links.new(tr.outputs[0],mx.inputs[1]);n3.links.new(e.outputs[0],mx.inputs[2]);o=n3.nodes.new('ShaderNodeOutputMaterial');n3.links.new(mx.outputs[0],o.inputs[0]);bola(1.045,am)
    sm=emissor((1,1,1),3);r=random.Random(2);bm=bmesh.new()
    for i in range(900 if p=='B1' else 0):
        d=Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(0,1))).normalized()*400;bmesh.ops.create_icosphere(bm,subdivisions=1,radius=r.choice((.26,.34,.6)),matrix=Matrix.Translation(d))
    me=bpy.data.meshes.new('st');bm.to_mesh(me);bm.free();obj(me,sm)
    SP=(-23.5,-46.6);S=esfera(*SP);z=S.normalized();x=Vector((0,0,1)).cross(z).normalized();y=z.cross(x);up=esfera(*SP,1);l=luz('SUN',(0,0,0),3.4,(1,.86,.7),.01);l.rotation_euler=(-(esfera(6,-128,1) if p=='B1' else esfera(-10,-126,1))).to_track_quat('-Z','Y').to_euler();luz('SUN',(0,0,0),.10,(.4,.6,1),.3).rotation_euler=(-up).to_track_quat('-Z','Y').to_euler()
    # pinos
    def pino(pos,s,m,mm):
        e=vazio();e.rotation_euler=pos.to_track_quat('Z','Y').to_euler();e.location=pos
        pf=[(0,0),(.035,.13),(.11,.30),(.185,.45),(.215,.56),(.20,.68),(.14,.77),(.06,.81),(0,.815)];q=torno(pf,m,28,e);q.modifiers.new('s','SUBSURF').render_levels=1
        d=cil((0,-.0,.56),.085,.45,mm,24,e);d.rotation_euler=(math.pi/2,0,0);return e
    br=mat((.95,.93,.9),.35)
    vm=mat((1,.13,.03),.25,verniz=1,emit=(1,.12,.02),forca=1.6);gm=mat((.05,.05,.055),.35,verniz=.6);seu=mat((.05,.05,.055),.3,verniz=.8,emit=(1,.14,.02),forca=0)
    r=random.Random(9);n=170 if p=='B1' else 90
    for i in range(n):
        if p=='B1':la,lo=r.gauss(-14,15),r.gauss(-52,17)
        else:la,lo=SP[0]+r.gauss(0,5.5),SP[1]+r.gauss(0,5.5)
        q=esfera(la,lo)
        dq=q-esfera(*SP)
        if dq.length<(.62 if p!='B1' else .4) or (p!='B1' and dq.dot(y)<-.35 and abs(dq.dot(x))<1.6):continue
        s=(.42 if p=='B1' else .34)*r.uniform(.8,1.2);e=pino(q,s,vm,br);t0=8.6+i/n*2.2 if p=='B1' else 0;mov(e,None,None,lambda b,s=s,t0=t0:max(.0001,s*(out(P(b,t0,.35))+.35*math.sin(P(b,t0,.8)*3.14)*(1-P(b,t0,.8)))))
    
    lo=lambda a,b,c:tuple(S+x*a+y*b+z*c)
    if p=='B1':
        g=lambda b:P(b,7.6,4.1)**1.7;camera(lambda b:v3(tuple(esfera(-8,-66,58)),lo(-1.6,-5.2,5.8),g(b)),lambda b:v3((0,0,0),tuple(S*.985),io(P(b,7.6,3.9))),40,f=4,cima=lambda b:Vector((0,0,1)).lerp(y*.75+z*.65,io(P(b,8.4,3))))
        return
    e=pino(S,.6,seu,br);
    lz=luz('POINT',lo(0,-.25,.55),0,(1,.25,.06),.1)
    if p=='B2':
        fl=lambda b:0 if b>13 else (1 if b<11.9 else (1 if int(b*13)%3 else 0)*(1-P(b,12.0,1)*.6))
        val(prin(seu).inputs['Emission Strength'],'default_value',lambda b:3*fl(b));val(lz.data,'energy',lambda b:14*fl(b));mov(e,None,None,lambda b:.62)
        camera(lambda b:lo(L(-1.0,.35,P(b,11.5,3.5)),L(-2.7,-1.9,io(P(b,11.2,4))),L(1.05,.62,P(b,11.5,3.5))),lambda b:lo(0,.0,.33),36,f=.26,cima=lambda b:z)
    else:
        a=lambda b:out(P(b,54.35,.25));val(prin(seu).inputs['Emission Strength'],'default_value',lambda b:3.6*a(b));val(lz.data,'energy',lambda b:55*a(b)*(1+1.5*math.exp(-max(0,b-54.4)*4)));mov(e,None,None,lambda b:.62+.5*a(b)+.18*math.sin(P(b,54.4,1)*9)*(1-P(b,54.4,1)))
        for k in range(3):
            bpy.ops.mesh.primitive_torus_add(major_radius=1,minor_radius=.012,major_segments=96,minor_segments=8);t=bpy.context.object;t.data.materials.append(emissor(LAR,14));t.rotation_euler=S.to_track_quat('Z','Y').to_euler();t.location=lo(0,0,.05);mov(t,None,None,lambda b,k=k:max(.0001,2.4*out(P(b,54.45+k*.35,1.3))))
        camera(lambda b:lo(L(.2,-.7,P(b,54,2)),L(-2.2,-3.3,out(P(b,54,2))),L(.8,1.5,P(b,54,2))),lambda b:lo(0,0,.5),38,f=.3,cima=lambda b:z)

NM={}
def predio(x0,n,andares=3,lado=1,y=0,luzes=.3,seed=1,escuro=(.28,.24,.24)):
    """andares de cima com os módulos do Poly Haven (3 x 4 m), a partir de z=3.7"""
    r=random.Random(seed);jan=[('wall_window_centered_double_','window_centered_double_',16),('wall_window_centered_large_','window_centered_large_',8),('wall_window_centered_small_','window_centered_small_',12)]
    if 'modular_urban_apartments_facade' not in AS:modelo('modular_urban_apartments_facade',['wall_standard_standard_01'],(0,0,-500))
    D=AS['modular_urban_apartments_facade'];q=vazio((x0,y,0));q.rotation_euler=(0,0,0 if lado==1 else math.pi)
    if not NM:NM['on']=emissor((1,.62,.28),2.2);NM['off']=mat((.01,.012,.02),.05)
    def poe(nome,dx,dz,o0):
        if nome not in D:return
        o=bpy.data.objects.new(nome,D[nome]);bpy.context.collection.objects.link(o);o.parent=q;o.location=(dx-o0[0],-o0[1],dz-o0[2])
    for a in range(andares):
        for i in range(n):
            w,j,ox=jan[r.randrange(3)];k=1+a%2;poe(f'{w}0{k}',i*3,3.7+a*3.4,(ox,0,4*k));poe(f'{j}0{k}',i*3,3.7+a*3.4,(ox,0,4*k));poe('cornice_standard_standard_01',i*3+3,3.7+a*3.4+3,(0,0,3.4));poe('dado_standard_standard_01',i*3+3,3.7+a*3.4-.22,(0,0,-.72))
            plano((i*3+1.5,.32,3.7+a*3.4+1.4),2.9,2.7,NM['on' if r.random()<luzes else 'off'],q)
    for i in range(n):poe('crown_standard_standard_01',i*3+3,3.7+andares*3.4-.2,(0,0,4.0))
    caixa((n*1.5,4.2,3.7+andares*1.7),(n*3,7,andares*3.4+.5),mat((.03,.03,.03),.9),0,q);return q
def porta_enrolar(w,h,m,pai):
    v=[];f=[];n=int(h/.012)
    for i in range(n+1):
        z=h*i/n;y=.028*abs(math.sin(z/.085*math.pi/1))
        v+=[(-w/2,y,z),(w/2,y,z)]
    for i in range(n):f.append((2*i,2*i+1,2*i+3,2*i+2))
    o=obj(malha(v,f),m,True,pai);caixa((0,.0,.03),(w,.07,.09),mat((.25,.25,.26),.35,1),.01,o);return o
def loja(x,w,nome,cor_l,aberta,pai=None):
    """térreo de 3,7 m com vão; devolve (raiz, porta, letreiro, luz interna)"""
    q=vazio((x,0,0));pm=pbr('painted_plaster_wall',1.6,cor=(.30,.27,.26));h=2.75;W=w+1.6
    caixa((-(w/2+.4),.15,1.85),(.8,.3,3.7),pm,.01,q);caixa((w/2+.4,.15,1.85),(.8,.3,3.7),pm,.01,q);caixa((0,.15,(h+3.7)/2),(w,.3,3.7-h),pm,.01,q)
    fr_=mat((.05,.05,.055),.4,1)
    for s in(-1,1):caixa((s*w/2,.02,h/2),(.08,.12,h),fr_,.01,q)
    dn=mat((.16,.07,.035),.7)
    for c,t in(((0,4,1.5),(w+1,.1,3)),((-(w/2+.45),2,1.5),(.1,4,3)),((w/2+.45,2,1.5),(.1,4,3)),((0,2,3.05),(w+1,4,.1))):caixa(c,t,dn,0,q)
    caixa((0,2,.005),(w+1,4,.02),mat((.10,.05,.03),.15),0,q)
    bl=mat((.22,.09,.03),.35,verniz=.5);caixa((0,2.1,.55),(w*.72,.6,1.1),bl,.02,q);caixa((0,2.1,1.13),(w*.76,.72,.06),mat((.75,.7,.65),.2,verniz=1),.01,q)
    for i in range(3):
        l=caixa((-w*.24+i*w*.24,1.6,2.25),(.20,.20,.16),emissor((1,.60,.25),7),.05,q);cil((-w*.24+i*w*.24,1.6,2.65),.008,.7,fr_,8,q)
    mb=caixa((0,3.9,2.1),(.01,.01,.01),dn,0,q);plano((0,3.86,2.05),w*.94,w*.94*.32,imagem('img/painel.png',2.4),q)
    li=luz('AREA',(0,2.2,2.7),0,(1,.60,.28),w*.8,(0,2.2,0),pai=q);lf=luz('AREA',(0,.6,2.4),0,(1,.55,.22),w*.8,None,pai=q,tam_y=.6);lf.rotation_euler=(math.radians(62),0,0)
    d=porta_enrolar(w,h+.1,pbr('metal_plate',1.4,cor=(.75,.74,.76),rug=.9,metal=.7),q);d.location=(0,.10,0)
    ph=caixa((0,-.06,3.22),(w+.9,.16,.72),mat((.02,.018,.018),.3,verniz=.6),.02,q);lm=emissor(cor_l,8);t=texto(nome,.40,lm,ext=.03,bis=.004,pai=q,esp=1.02);t.location=(0,-.18,3.21)
    bpy.context.view_layer.update();lw=t.dimensions.x;t.scale=(min(1,(w+.3)/max(lw,.01)),)*3
    tinge('facade',.45,.55);return dict(q=q,porta=d,letra=lm,dentro=li,fora=lf)
def rua(p,chuva=True):
    mundo('cobblestone_street_night',.22);lu=luz('SUN',(0,0,0),1.0,(.35,.58,1),.15);lu.rotation_euler=(.75,0,-.55);A_=pbr('asphalt_02',3.2,cor=(.5,.5,.55),molhado=1,normal=1.2);C_=pbr('concrete_wall_008',2.2,cor=(.42,.40,.40),molhado=.5)
    plano((0,-9,0),90,18,A_,rot=(0,0,0));caixa((0,-1.0,.0),(90,2.0,.30),C_,.03);caixa((0,-19,0),(90,2,.3),C_,.03)
    lj=mat((.72,.70,.66),.5)
    for i in range(-10,11):caixa((i*3.2,-9.6,.004),(1.7,.13,.006),lj)
def poste(x,y,rot,en=420):
    modelo('street_lamp_01',None,(x,y,.15),rot,1.25);luz('POINT',(x,y,4.6),en,(1,.60,.28),.14)
def pingos(n,x,y,z,b0,semente=1):
    m=mat((.7,.8,1),.05,emit=(.5,.65,1),forca=.22);r=random.Random(semente);e=vazio();bm=bmesh.new()
    for i in range(n):
        a=(r.uniform(*x),r.uniform(*y),r.uniform(0,2*z));bmesh.ops.create_cube(bm,size=1,matrix=Matrix.Translation(a)@Matrix.Diagonal((.003,.003,.20,1)))
    me=bpy.data.meshes.new('c');bm.to_mesh(me);bm.free()
    for k in range(2):
        o=obj(me if not k else me,None if k else m);mov(o,lambda b,k=k:(0,0,((-(b-b0)*5.2+k*2*z)%(4*z))-2*z))
def neon(s,tam,cor,pos,pai=None,forca=22):
    m=emissor(cor,forca);t=texto(s,tam,m,tubo=tam*.022,pai=pai,arq='img/InterTight-700.ttf',esp=1.08);t.location=pos;return m,t
def cena_C(p):
    rua(p);predio(-13.5,9,3,luzes=.22,seed=4)
    s=loja(0,3.9,'SUA HAMBURGUERIA',LAR,False)
    pm=pbr('painted_plaster_wall',1.6,cor=(.20,.19,.20))
    caixa((-8.2,.15,1.85),(10.8,.3,3.7),pm);caixa((8.2,.15,1.85),(10.8,.3,3.7),pm)
    for x in(-5.2,-8.6,5.2,8.6):modelo('rollershutter_window_01',['rollershutter_window_01_graffiti' if x in(-5.2,8.6) else 'rollershutter_window_01'],(x,-.12,.55),0,1.15)
    poste(-3.35,-1.55,0,260);poste(6.6,-1.55,0,420);modelo('covered_car',None,(4.7,-3.6,0),math.pi/2,1)
    modelo('trashbag',None,(3.2,-.75,.15),1,1);modelo('trashbag',None,(3.6,-.55,.15),2.2,.8);modelo('exterior_aircon_unit',['exterior_aircon_unit_rusted'],(3.4,-.25,2.7),0,1);modelo('planter_box_01',None,(-2.7,-.45,.15),0,1)
    mn,tn=neon('ABERTO',.42,(1,.10,.03),(0,-.02,1.62) if p!='C2' else (0,-.03,1.55));ln=luz('POINT',(0,-.45,1.55),0,(1,.16,.05),.15)
    if p=='I2':
        up=lambda b:io(P(b,56.05,.75));mov(s['porta'],lambda b:(0,.10,2.62*up(b)));tn.location=(0,-.09,2.42);tn.scale=(.55,)*3
        val(forca_de(mn),'default_value',lambda b:18);val(ln.data,'energy',lambda b:25);val(forca_de(s['letra']),'default_value',lambda b:11*P(b,56,.3));val(s['dentro'].data,'energy',lambda b:110*up(b));val(s['fora'].data,'energy',lambda b:480*up(b))
        pingos(500,(-5,5),(-9,-.4),4,56)
        camera(lambda b:(L(-.5,.4,P(b,56,2)),L(-10.2,-7.2,io(P(b,55.7,2.6))),L(.75,1.2,P(b,56,2))),lambda b:(0,0,L(2.0,1.85,P(b,56,2))),34,f=.7);return
    # porta despenca e bate no chão em 17
    z=lambda b:2.62*(1-cai(b,16.2,.8))+quique(b,17,.10);mov(s['porta'],lambda b:(0,.10,z(b)))
    ab=lambda b:1-P(b,16.2,.8)
    val(s['dentro'].data,'energy',lambda b:95*ab(b));val(s['fora'].data,'energy',lambda b:420*ab(b));val(forca_de(s['letra']),'default_value',lambda b:9*(b<17.02)+(.9 if b>=17.02 else 0)*(1 if int(b*17)%5==0 and b<18 else .0))
    if p=='C1':
        tn.location=(0,-.09,2.42);tn.scale=(.55,)*3
        val(ln.data,'energy',lambda b:14);pingos(700,(-6,6),(-10,-.4),4.5,15)
        camera(lambda b:(L(1.3,-.2,P(b,15,3.5)),L(-13.5,-8.0,io(P(b,14.2,5))),L(.55,.95,P(b,15,3.5))+.03*math.exp(-max(0,b-17)*4)*(b>=17)*math.sin(b*60)),lambda b:(0,0,L(2.7,1.9,io(P(b,14.6,4)))),32,f=.8)
    else:
        pi=lambda b:(1 if b<20.0 else (1 if (int(b*15)%4) in(0,1) else .06)*(b<21.05));val(forca_de(mn),'default_value',lambda b:24*pi(b)+.05);val(ln.data,'energy',lambda b:60*pi(b));pingos(260,(-1.6,1.6),(-3.4,-.35),2.6,18,3)
        # cadeado
        lt=mat((.75,.52,.18),.28,1);caixa((.0,-.09,.20),(.17,.07,.14),lt,.015)
        bpy.ops.mesh.primitive_torus_add(major_radius=.058,minor_radius=.013,location=(0,-.09,.29),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(mat((.7,.7,.72),.2,1))
        camera(lambda b:(L(1.35,.25,io(P(b,18,4.4))),L(-2.6,-3.5,P(b,18.5,3.5)),L(1.2,1.35,P(b,18.5,3.5))),lambda b:(L(.25,0,P(b,18.5,3)),0,1.52),36,f=.22)

def cena_D(p):
    mundo(cor=(.012,.013,.018),forca=1);ma=pbr('marble_01',3.5,cor=(.62,.60,.60),rug=.35);pa=pbr('concrete_wall_008',4,cor=(.13,.13,.15));lt=mat((.80,.50,.17),.22,1)
    plano((0,6,0),16,40,ma,rot=(0,0,0));plano((0,22,5),16,14,pa);plano((0,6,8.2),16,40,mat((.02,.02,.025),.8),rot=(0,0,0))
    for s in(-1,1):plano((s*4.6,6,5),40,14,pa,rot=(math.pi/2,0,-s*math.pi/2))
    for i in range(5):
        for s in(-1,1):
            y=1.5+i*3.6;cil((s*3.6,y,3.6),.34,7.2,pbr('marble_01',2,cor=(.55,.53,.52),rug=.5),40);caixa((s*3.6,y,.15),(.95,.95,.3),ma,.02);luz('SPOT',(s*3.2,y-1.1,.2),900,(1,.7,.42),.05,(s*3.55,y,5),60)
    for x,y,m,e,r in((-2.55,3.2,'marble_bust_01',2.2,.5),(2.55,3.2,'horse_statue_01',4.6,-1.1),(-2.55,6.8,'horse_statue_01',4.6,.9),(2.55,6.8,'marble_bust_01',2.2,-.5)):
        caixa((x,y,.5),(.62,.62,1.0),ma,.015);modelo(m,None,(x,y,1.0),r,e);luz('SPOT',(x*.6,y-1.6,5),800,(1,.86,.7),.08,(x,y,1.5),24)
    # pedestal, hambúrguer, redoma
    caixa((0,0,.52),(.74,.74,1.04),mat((.022,.021,.023),.22,verniz=.6),.015);caixa((0,0,1.055),(.80,.80,.035),lt,.006);cil((0,0,1.085),.30,.03,mat((.25,.02,.02),.9),64,bis=.008)
    h=hamburguer();e=vazio((0,0,1.10));e.scale=(.19,)*3
    for k,z in PILHA.items():h[k].parent=e;h[k].location.z=z
    pf=[(.335,0),(.335,.34)]+[(.335*math.cos(a),.34+.30*math.sin(a)) for a in [i*math.pi/2/14 for i in range(1,15)]];gl=mat((1,1,1),.0,vidro=1,ior=1.12);pr=prin(gl);pr.inputs['Coat Weight'].default_value=1
    # vidro fino barato: transparente + reflexo de Fresnel
    n=gl.node_tree;tr=n.nodes.new('ShaderNodeBsdfTransparent');gg=n.nodes.new('ShaderNodeBsdfGlossy');gg.inputs['Roughness'].default_value=.02;lw=n.nodes.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.28;mx=n.nodes.new('ShaderNodeMixShader');n.links.new(lw.outputs['Facing'],mx.inputs[0]);n.links.new(tr.outputs[0],mx.inputs[1]);n.links.new(gg.outputs[0],mx.inputs[2]);n.links.new(mx.outputs[0],n.nodes['Material Output'].inputs[0])
    rd=vazio((0,0,1.105));torno(pf,gl,72,rd);pu=torno([(0,.636),(.03,.64),(.022,.665),(.045,.695),(.032,.73),(0,.74)],lt,32,rd)
    mov(e,None,lambda b:(0,0,b*.10));luz('SPOT',(0,-.7,5.4),420,(1,.88,.72),.10,(0,0,1.25),17);luz('AREA',(-1.7,.9,2.1),38,(1,.45,.15),.5,(0,0,1.3));luz('AREA',(1.7,.9,2.2),30,(.4,.6,1),.5,(0,0,1.3))
    # placa
    plc=mat((.62,.40,.15),.48,.55);luz('SPOT',(0,-2.4,2.6),(150 if p!='I3' else 20),(1,.88,.7),.15,(0,-.39,.76),12);tm=mat((.01,.008,.006),.4)
    pl=vazio((0,-.39,.74));caixa((0,0,0),(.60,.022,.25),plc,.006,pl)
    if p=='I3':
        t=texto('R$ 34,00',.125,emissor((1,.17,.035),2.6),ext=.004,bis=.001,pai=pl);t.location=(0,-.017,.0)
    else:
        t=texto('PREÇO',.044,tm,ext=.002,pai=pl,esp=1.25);t.location=(0,-.013,.065);t=texto('CHAMA NO DIRECT',.054,tm,ext=.002,pai=pl);t.location=(0,-.013,-.025)
    # cordão e lasers
    for x in(-1.05,1.05):
        for y in(-1.0,1.0):cil((x,y,.45),.022,.9,lt,20);cil((x,y,.02),.15,.04,lt,32,bis=.008);torno([(0,.95),(.035,.93),(.04,.905),(.02,.88)],lt,20).location=(x,y,0)
    vl=mat((.30,.008,.012),.75)
    def cordao(a,b_):
        c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=.022;s=c.splines.new('POLY');s.points.add(24)
        for i in range(25):u=i/24;q=v3(a,b_,u);s.points[i].co=(q[0],q[1],q[2]-.30*(1-(2*u-1)**2),1)
        c.materials.append(vl);bpy.context.collection.objects.link(bpy.data.objects.new('c',c))
    for a,b_ in(((-1.05,-1,.84),(-1.05,1,.84)),((1.05,-1,.84),(1.05,1,.84)),((-1.05,1,.84),(1.05,1,.84))):cordao(a,b_)
    lz=so_camera(emissor((1,.03,.02),1),14,1.1);r=random.Random(11);LZ=[]
    if p!='I3':
        for i in range(11):
            z=r.uniform(.35,2.5);z2=z+r.uniform(-.9,.9);y=r.uniform(-1.6,-.55);a,b_=Vector((-4.6,y+r.uniform(-.6,.6),z)),Vector((4.6,y+r.uniform(-.6,.6),max(.1,z2)));
            if p=='D2' and (abs((z+z2)/2-.80)<.4 or y<-1.2):continue
            o=cil((a+b_)/2,.0042,(b_-a).length,lz,8);o.rotation_mode='XYZ';q=(b_-a).to_track_quat('Z','Y').to_euler();t0=(23.0+.5*(i%3)) if p=='D1' else 0;mov(o,(lambda b,m=(a+b_)/2,i=i:(m.x,m.y,m.z+.10*math.sin(b*.9+i))),lambda b,q=q:q,lambda b,t0=t0:(1,1,max(.0001,out(P(b,t0,.35)))))
    if p=='D1':camera(lambda b:(L(-.7,.35,P(b,22,3.5)),L(-8.2,-3.3,io(P(b,21,5.0))),L(.35,1.25,io(P(b,21.5,4)))),lambda b:(0,0,L(2.1,1.22,io(P(b,21.5,4)))),30,f=.6)
    elif p=='D2':camera(lambda b:(L(.62,-.05,io(P(b,25.2,3.6))),L(-1.9,-1.72,P(b,25.5,3.5)),L(1.75,.95,io(P(b,25.2,2.4)))),lambda b:(0,-.39,L(1.40,.93,io(P(b,25.4,1.9)))),40,f=.42)
    else:
        up=lambda b:io(P(b,58.0,.9));mov(rd,lambda b:(.55*ent(up(b)),.2*up(b),1.105+1.9*up(b)),lambda b:(0,.5*up(b),0));mov(pl,None,lambda b:(3*math.pi*(1-out(P(b,58.3,.75))),0,0));mov(e,None,lambda b:(0,0,b*.35))
        luz('POINT',(0,-.95,.75),4,(1,.25,.06),.1);camera(lambda b:(L(-.75,.5,P(b,58,2)),L(-2.5,-2.2,P(b,58,2)),L(.95,1.45,P(b,58,2))),lambda b:(0,-.1,1.10),36,foco=lambda b:2.02,f=.5)

def balao(w,h,t,r,m,rabo=-1,pai=None):
    """balão de conversa em 3D, de pé"""
    v=[]
    for cx,cz,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        pts=[(cx+r*math.cos(math.radians(a0+i*9)),cz+r*math.sin(math.radians(a0+i*9))) for i in range(11)]
        if (rabo<0 and a0==180) or (rabo>0 and a0==270):pts=[(rabo*w/2,-h/2+r),(rabo*(w/2+.10*w),-h/2-.0*h),(rabo*(w/2-r*1.3),-h/2)][::1 if rabo<0 else -1]
        v+=pts
    bm=bmesh.new();fs=[bm.verts.new((x,-t/2,z)) for x,z in v];ts=[bm.verts.new((x,t/2,z)) for x,z in v];n=len(v);bm.faces.new(fs);bm.faces.new(ts[::-1])
    for i in range(n):bm.faces.new((fs[i],ts[i],ts[(i+1)%n],fs[(i+1)%n]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bmesh.ops.bevel(bm,geom=[q for q in bm.edges if any(len(f.verts)>4 for f in q.link_faces)],offset=.09,segments=4,affect='EDGES',profile=.5)
    me=bpy.data.meshes.new('b');bm.to_mesh(me);bm.free();return obj(me,m,False,pai)
def duna(x,y):
    r=math.hypot(x,y+2);z=0
    a=noise.noise(Vector((x*.035+3,y*.05,0)));z+=(1-abs(a)*2.2)*3.2;z+=noise.noise(Vector((x*.12,y*.10,4)))*.7;k=cl((r-7)/22);z=z*k**1.2;z+=.9*math.exp(-((x+.5)**2/30+(y-1.0)**2/5));return z-.35
def cena_E(p):
    sc=bpy.context.scene;w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;n=w.node_tree;bg=n.nodes['Background'];N=n.nodes.new
    # céu: gradiente por altura, com cor animada
    tc=N('ShaderNodeTexCoord');sp=N('ShaderNodeSeparateXYZ');n.links.new(tc.outputs['Generated'],sp.inputs[0]);mr=N('ShaderNodeMapRange');mr.interpolation_type='SMOOTHSTEP';mr.inputs[1].default_value=-.02;mr.inputs[2].default_value=.62;n.links.new(sp.outputs[2],mr.inputs[0]);mx=N('ShaderNodeMix');mx.data_type='RGBA';n.links.new(mr.outputs[0],mx.inputs[0])
    es=N('ShaderNodeTexVoronoi');es.inputs['Scale'].default_value=170;n.links.new(tc.outputs['Generated'],es.inputs['Vector']);lt=N('ShaderNodeMapRange');lt.inputs[1].default_value=.0;lt.inputs[2].default_value=.055;lt.inputs[3].default_value=1;lt.inputs[4].default_value=0;n.links.new(es.outputs['Distance'],lt.inputs[0])
    sepc=N('ShaderNodeSeparateColor');n.links.new(es.outputs['Color'],sepc.inputs[0]);pw=N('ShaderNodeMath');pw.operation='POWER';pw.inputs[1].default_value=5;n.links.new(sepc.outputs[0],pw.inputs[0]);mu=N('ShaderNodeMath');mu.operation='MULTIPLY';n.links.new(lt.outputs[0],mu.inputs[0]);n.links.new(pw.outputs[0],mu.inputs[1]);m2=N('ShaderNodeMath');m2.operation='MULTIPLY';n.links.new(mu.outputs[0],m2.inputs[0]);ad=N('ShaderNodeMix');ad.data_type='RGBA';ad.blend_type='ADD';ad.inputs[0].default_value=1;n.links.new(mx.outputs[2],ad.inputs[6]);n.links.new(m2.outputs[0],ad.inputs[7]);n.links.new(ad.outputs[2],bg.inputs[0])
    HZ=[(0,(1.0,.42,.16)),(.35,(.95,.66,.42)),(.62,(1.1,.34,.09)),(.8,(.32,.10,.10)),(1,(.020,.030,.065))];ZE=[(0,(.10,.17,.36)),(.35,(.13,.30,.62)),(.62,(.13,.13,.32)),(.8,(.03,.035,.10)),(1,(.0035,.006,.018))]
    def pega(T,u):
        for (a,x),(b,y) in zip(T,T[1:]):
            if u<=b:return v3(x,y,(u-a)/(b-a))
        return T[-1][1]
    if p=='E1':d=lambda b:L(.04,.80,P(b,29,3.5))
    elif p=='E2':d=lambda b:L(.80,1,P(b,32.5,1.0))
    else:d=lambda b:.02+.10*P(b,60,2)
    val(mx.inputs[6],'default_value',lambda b:(*pega(HZ,d(b)),1));val(mx.inputs[7],'default_value',lambda b:(*pega(ZE,d(b)),1));val(m2.inputs[1],'default_value',lambda b:26*P(d(b),.78,.2));val(bg.inputs[1],'default_value',lambda b:.55)
    sol=luz('SUN',(0,0,0),3,(1,.7,.45),.012);ang=lambda b:math.pi*(.03+.99*d(b)/.80)
    def dr(b):a=ang(b) if d(b)<.8 else math.pi*.7;return Vector((-math.cos(a)*.95,-.42 if p!='E2' else .35,max(-.05,math.sin(a))*.75)).normalized()
    mov(sol,None,lambda b:(-dr(b)).to_track_quat('-Z','Y').to_euler())
    def en(b):
        u=d(b);return L(0,3.6,P(math.sin(ang(b)),0,.25)) if u<.79 else (.0 if u<.86 else 1.1*P(u,.86,.14))
    val(sol.data,'energy',en);val(sol.data,'color',lambda b:v3((1,.36,.12),(1,.84,.64),P(math.sin(ang(b)),0,.7)) if d(b)<.8 else (.5,.65,1))
    ar=mat((.62,.33,.15),.85);nt=ar.node_tree;tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.35,1,1);mp.inputs['Rotation'].default_value=(0,0,.35);nt.links.new(tc.outputs['Object'],mp.inputs[0]);wv=nt.nodes.new('ShaderNodeTexWave');wv.bands_direction='Y';wv.inputs['Scale'].default_value=1.5;wv.inputs['Distortion'].default_value=5;wv.inputs['Detail'].default_value=3;wv.inputs['Detail Scale'].default_value=.8;nt.links.new(mp.outputs[0],wv.inputs[0])
    gn=nt.nodes.new('ShaderNodeTexNoise');gn.inputs['Scale'].default_value=60;nt.links.new(tc.outputs['Object'],gn.inputs['Vector']);sm=nt.nodes.new('ShaderNodeMath');sm.operation='MULTIPLY_ADD';sm.inputs[1].default_value=.18;nt.links.new(gn.outputs[0],sm.inputs[0]);nt.links.new(wv.outputs[1],sm.inputs[2]);bu=nt.nodes.new('ShaderNodeBump');bu.inputs[0].default_value=.8;bu.inputs[1].default_value=.07;nt.links.new(sm.outputs[0],bu.inputs['Height']);nt.links.new(bu.outputs[0],prin(ar).inputs['Normal'])
    G=260;v=[];f=[];ex=lambda u:math.copysign(abs(u)**1.9,u)*130
    for i in range(G+1):
        for j in range(G+1):x,y=ex(i/G*2-1),ex(j/G*2-1);v.append((x,y,duna(x,y)))
    for i in range(G):
        for j in range(G):a=i*(G+1)+j;f.append((a,a+G+1,a+G+2,a+1))
    obj(malha(v,f),ar,True)
    pe=pbr('concrete_wall_008',5,cor=(.80,.76,.72),rug=1,normal=1);q=vazio((0,1,3.1));q.rotation_euler=(.06,-.045,.10);balao(7.4,4.5,1.0,1.0,pe,-1,q);ti=mat((.035,.028,.026),.55)
    for i,s in enumerate(('Oi! Vocês','estão abertos?')):t=texto(s,.98,ti,ext=.06,bis=.008,pai=q,alinha='LEFT',esp=1.04);t.location=(-3.2,-.52,.95-i*1.12)
    hr=texto('19:42',.42,ti,ext=.03,pai=q,alinha='RIGHT',esp=1.04);hr.location=(2.75,-.52,-1.55)
    for k in range(2):
        o=caixa((0,0,0),(.07,.06,.24),ti,.01,q);o.location=(2.98+k*.0,-.52,-1.60);
        o.rotation_euler=(0,math.radians(-42),0);o.location=(2.92,-.52,-1.62)
        if k:o.scale=(1,1,2.1);o.rotation_euler=(0,math.radians(40),0);o.location=(3.13,-.52,-1.53)
    # poste de referência humana: cadeira de plástico vazia no pé do balão
    modelo('bar_chair_round_01',None,(2.9,-1.7,duna(2.9,-1.7)-.05),.5,1.6)
    if p=='E1':camera(lambda b:(L(-3.6,1.6,P(b,29,3.5)),L(-21,-14.5,io(P(b,28.4,5))),L(1.4,2.2,P(b,29,3.5))),lambda b:(0,0,L(4.2,3.5,P(b,29,3.5))),32,f=4)
    elif p=='E2':
        luz('AREA',(5,-7,6),900,(.45,.62,1),4,(0,0,3));camera(lambda b:(L(4.6,2.4,io(P(b,32,4.4))),L(-9.2,-12.8,io(P(b,32,4.4))),L(.75,1.3,P(b,32.5,3.5))),lambda b:(L(.55,.2,P(b,32.5,3.5)),0,L(4.4,5.0,P(b,32.5,3.5))),30,f=1.2)
    else:
        lj=mat((1,.17,.035),.25,verniz=1,emit=(1,.12,.02),forca=.55);q2=vazio();q2.scale=(.84,)*3;balao(7.0,3.4,1.0,1.0,lj,1,q2);tb=mat((1,.97,.93),.4,emit=(1,.95,.9),forca=.35)
        for i,s in enumerate(('Estamos sim!','Pode pedir.')):t=texto(s,.98,tb,ext=.06,bis=.008,pai=q2,alinha='LEFT',esp=1.04);t.location=(-3.0,-.52,.55-i*1.12)
        q.location=(-1.3,2.6,5.7);q.scale=(.86,)*3;zf=1.95;mov(q2,lambda b:(.35,-1.5,zf+16*(1-cai(b,59.9,.75))+quique(b,60.65,.7)),lambda b:(.03,.05+.10*math.exp(-max(0,b-60.65)*4)*math.sin(b*9),-.10));None
        caixa((-1.3,2.9,1.4),(5.5,.8,4.6),pe,.08)
        camera(lambda b:(L(-2.6,-.6,P(b,60,2)),L(-17,-14,io(P(b,59.6,2.6)))+.0,L(1.2,2.0,P(b,60,2))),lambda b:(0,0,4.1+.12*math.exp(-max(0,b-60.65)*5)*math.sin(b*50)*(b>60.65)),32,f=4)

def cena_F(p):
    rua(p);predio(-21,14,2,luzes=.18,seed=8)
    a=loja(-3.1,3.9,'SUA HAMBURGUERIA',LAR,False);v=loja(3.1,3.9,'LANCHES DO VIZINHO',(1,.62,.22),True);pm=pbr('painted_plaster_wall',1.6,cor=(.20,.19,.20))
    caixa((-11.5,.15,1.85),(11,.3,3.7),pm);caixa((11.5,.15,1.85),(11,.3,3.7),pm);caixa((0,.15,1.85),(.9,.3,3.7),pm)
    for x in(-8,-11.5,8,11.5):modelo('rollershutter_window_01',['rollershutter_window_01_graffiti' if x in(-8,11.5) else 'rollershutter_window_01'],(x,-.12,.55),0,1.15)
    poste(-6.4,-1.55,0,200);poste(6.4,-1.55,0,200)
    fix=p=='I5';on=(lambda b:P(b,62,.35)) if fix else (lambda b:0);vz=(lambda b:1-.75*P(b,62,.5)) if fix else (lambda b:1)
    mov(a['porta'],lambda b:(0,.10,2.62 if fix else 0));mov(v['porta'],lambda b:(0,.10,2.62))
    val(a['dentro'].data,'energy',lambda b:110*on(b));val(a['fora'].data,'energy',lambda b:520*on(b));val(forca_de(a['letra']),'default_value',lambda b:12*on(b)+.12);val(v['dentro'].data,'energy',lambda b:105*vz(b));val(v['fora'].data,'energy',lambda b:460*vz(b));val(forca_de(v['letra']),'default_value',lambda b:9*vz(b))
    # rios de luz: cada cliente é um traço que entra na loja
    alvo=-3.1 if fix else 3.1;r=random.Random(6);b0={'F1':36,'F2':39.5,'I5':62}[p]
    for i in range(86):
        sd=r.choice((-1,1)) if p!='F2' else 1;y=r.uniform(-15,-4.5);x0=sd*r.uniform(26,34);z=r.uniform(.25,.9);en=r.uniform(-1.5,1.5);c=bpy.data.curves.new('r','CURVE');c.dimensions='3D';c.bevel_depth=r.uniform(.012,.030);c.bevel_resolution=1;s=c.splines.new('BEZIER');s.bezier_points.add(3)
        pts=[(x0,y,z),(alvo+sd*r.uniform(4,9),y+r.uniform(-.6,.6),z),(alvo+en*.6,-3.2+r.uniform(-.8,.8),z),(alvo+en*.7,2.2,z+.3)]
        for q,co in zip(s.bezier_points,pts):q.co=co;q.handle_left_type=q.handle_right_type='AUTO'
        k=r.random();c.materials.append(emissor(v3((1,.13,.02),(1,.55,.18),k),r.uniform(7,16)));o=bpy.data.objects.new('r',c);bpy.context.collection.objects.link(o)
        t0=b0-1.6+r.uniform(0,4.3 if not fix else 3.1);du=1.7 if not fix else 1.2;val(c,'bevel_factor_end',lambda b,t0=t0,du=du:P(b,t0,du));val(c,'bevel_factor_start',lambda b,t0=t0,du=du:max(0,min(.999,P(b,t0+du*.28,du))))
    if p=='F1':camera(lambda b:(L(-7.5,-1.5,io(P(b,35.5,4.5))),L(-13,-15.5,P(b,36,3.5)),L(13.5,8.2,io(P(b,35.5,4.5)))),lambda b:(L(-1.0,1.4,P(b,36,3.5)),-1.5,L(.6,1.7,P(b,36,3.5))),29,f=1.4)
    elif p=='F2':
        pingos(500,(-7,3),(-9,-.4),4,39);camera(lambda b:(L(-8.2,-5.6,P(b,39.5,3.5)),L(-7.6,-11.2,io(P(b,39,4.4))),L(.55,.8,P(b,39.5,3.5))),lambda b:(L(-1.9,-.5,P(b,39.5,3.5)),0,2.1),23,foco=lambda b:10.2,f=.9)
    else:camera(lambda b:(L(-1.5,-3.4,io(P(b,61.7,2.4))),L(-15.5,-10.2,io(P(b,61.6,2.8))),L(7.6,2.2,io(P(b,61.6,2.6)))),lambda b:(L(-1,-3.1,io(P(b,61.7,2))),0,1.9),30,f=1.0)

def cena_H(p):
    mundo(cor=(.004,.004,.006),forca=1);ag=mat((.006,.006,.008),.06);_bump(ag,1.6,.10,.05,3);CH=plano((0,30,0),200,200,ag,rot=(0,0,0))
    import glob
    if p=='H1':
        f0,f1=faixa('H1');tm=imagem('quadros/s0001.jpg',1.0,seq=(f0-1,f1-f0+3,f0-684));em=prin(tm).inputs['Emission Strength'];lg=lambda b:P(b,47,.25)*(1.0 if b>47.35 else .3+.7*(int(b*30)%2));val(em,'default_value',lambda b:2.1*lg(b))
        e=celular(20,tm);e.location=(0,0,1.62);mov(e,None,lambda b:(0,0,.42-.42*io(P(b,46.8,2.2))))
        lf=luz('AREA',(0,-.35,1.6),0,(1,.36,.12),1.3,None,tam_y=2.8);lf.rotation_euler=(math.pi/2,0,0);val(lf.data,'energy',lambda b:55*lg(b))
        rm=emissor((1,.30,.08),0);val(forca_de(rm),'default_value',lambda b:18*P(b,46.0,1.0))
        for s,en in((-1,500),(1,240)):l=luz('AREA',(s*3.4,3.2,2.6),en,(1,.45,.18) if s<0 else (.5,.65,1),.7,(0,0,1.6),tam_y=4)
        r=random.Random(3);pm=emissor((1,.5,.2),5)
        for i in range(70):
            o=caixa((0,0,0),(.012,.012,.012),pm);x,y,z,f=r.uniform(-3,3),r.uniform(-3,4),r.uniform(0,4.4),r.uniform(.1,.4);mov(o,lambda b,x=x,y=y,z=z,f=f:(x+.1*math.sin(b*f*3+x),y,(z+(b-46)*f)%4.6))
        sem_reflexo([o for o in bpy.data.objects if o.type=='LIGHT' and o!=lf],CH)
        camera(lambda b:(math.sin(L(-.75,.05,io(P(b,45.6,3.6))))*L(4.4,7.2,io(P(b,45.6,3.6))),-math.cos(L(-.75,.05,io(P(b,45.6,3.6))))*L(4.4,7.2,io(P(b,45.6,3.6))),L(.35,1.35,P(b,46,3))),lambda b:(0,0,L(2.1,1.72,P(b,46,3))),38,f=.6)
        return
    f0,f1=faixa('H2');tm=imagem('quadros/s0001.jpg',1.35,seq=(f0-1,f1-f0+3,f0-684));e=celular(20,tm);e.location=(0,0,.10);e.rotation_euler=(-math.pi/2,0,0)
    lp=luz('AREA',(0,-.1,.35),36,(1,.42,.16),1.2,None);lp.rotation_euler=(math.pi,0,0)
    h=hamburguer();q=vazio();C=(0,.45);ks=list(PILHA);S=.74
    for i,k in enumerate(ks):
        t0=49.5+i*.22;z=PILHA[k];h[k].parent=q
        def lc(b,k=k,z=z,t0=t0,i=i):
            u=out(P(b,t0,.8));j=ent(P(b,52.0,1.0));alto=1.2+i*.52+.04*math.sin(b*1.1+i);sob=L(-1.6,alto,u);return(0,0,L(sob,1.05+z,j)+(-quique(b,53,.05) if k!='base' else 0))
        mov(h[k],lc,lambda b,i=i:(.12*math.sin(b*.7+i)*(1-P(b,52,1)),.12*math.cos(b*.6+i)*(1-P(b,52,1)),(b-49)*.25*(1 if i%2 else -1)*(1-P(b,52,1))+0),lambda b,t0=t0:max(.0001,out(P(b,t0,.55))*(1+.07*math.exp(-max(0,b-53)*5)*(b>53))))
    q.location=(0,C[1],.1);q.scale=(S,)*3;mov(q,None,lambda b:(0,0,.25*(b-49)))
    luz('AREA',(-3,-2.2,4.2),210,(1,.86,.7),1.6,(0,.4,1.6));luz('AREA',(3,2.8,2.6),480,(1,.42,.14),1.5,(0,.4,1.6));luz('AREA',(-3,3,1.8),240,(.55,.65,1),1.2,(0,.4,1.6))
    sem_reflexo([o for o in bpy.data.objects if o.type=='LIGHT' and o!=lp],CH)
    camera(lambda b:(L(-1.4,.7,io(P(b,48.6,5.6))),L(-5.8,-6.5,io(P(b,48.6,5))),L(4.2,3.3,io(P(b,48.8,4.6)))),lambda b:(0,L(-.1,.3,P(b,49,3)),L(.7,1.45,io(P(b,49,3)))),38,foco=lambda b:L(6.4,6.6,P(b,49,4)),f=.9)

def cena_J(p):
    import json
    mundo(cor=(.006,.0055,.006),forca=1);R=json.load(open(AQ+'img/contornos.json'));W_,H=R['W'],R['H'];k=4.0/W_
    q=vazio();of=mat((.90,.87,.82),.3,verniz=.8);lj=mat((1,.15,.03),.22,verniz=1,emit=(1,.12,.02),forca=1.2)
    for cs,m in((R['claro'],of),(R['laranja'],lj)):
        c=bpy.data.curves.new('l','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=.13;c.bevel_depth=.014;c.bevel_resolution=3
        for a in cs:
            s=c.splines.new('POLY');s.points.add(len(a)-1);s.use_cyclic_u=True
            for i,(x,y) in enumerate(a):s.points[i].co=((x-W_/2)*k,-(y-H/2)*k,0,1)
        c.materials.append(m);o=bpy.data.objects.new('l',c);bpy.context.collection.objects.link(o);o.parent=q;o.rotation_euler=(math.pi/2,0,0)
    CH=plano((0,20,-.62),160,160,mat((.012,.011,.012),.10),rot=(0,0,0))
    mov(q,lambda b:(0,0,0),lambda b:(0,0,L(-1.15,0,out(P(b,63.9,1.6)))));rx=luz('AREA',(-6,-3,2.4),700,(1,.93,.85),.5,(0,0,0),tam_y=5);mov(rx,lambda b:(L(-7,6.5,io(P(b,64,3.6))),-3.4,2.4));luz('AREA',(3.4,2.6,1.8),420,(1,.30,.08),1,(0,0,.1));luz('AREA',(-3.4,2.6,1.8),260,(1,.55,.25),1,(0,0,.1));luz('AREA',(-1,-7,4),640,(1,.92,.84),3,(0,0,0))
    sem_reflexo([o for o in bpy.data.objects if o.type=='LIGHT'],CH)
    camera(lambda b:(L(.5,0,out(P(b,64,3))),L(-3.4,-11.6,out(P(b,63.7,2.6)))-.10*P(b,66,4),L(.1,.55,out(P(b,64,3)))),lambda b:(0,0,L(0,.15,P(b,64,3))),46,f=1.1)

if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:];p,D=a[0],a[1];sc=inicia(int(a[2]),int(a[3]),int(a[4]));globals()['cena_'+({'I1':'B','I2':'C','I3':'D','I4':'E','I5':'F'}.get(p,p[0]))](p)
    f0,f1=faixa(p);assa(f0,f1);os.makedirs(D,exist_ok=True)
    if len(a)>6:                                     # subquadro de partes: n,resto (dois processos dividem o plano)
        n,q=map(int,a[6].split('/'));L_=[f for f in range(f0,f1+1) if f%n==q]
    else:L_=list(range(f0,f1+1))
    if len(a)>5 and a[5]!='-':L_=[round(fr(float(x))) for x in a[5].split(',')]
    for f in L_:
        o=f'{D}/{p}_{f:04d}.exr'
        if os.path.exists(o):continue
        sc.frame_set(f);sc.render.filepath=o+'.tmp.exr';bpy.ops.render.render(write_still=True);os.rename(o+'.tmp.exr',o)
