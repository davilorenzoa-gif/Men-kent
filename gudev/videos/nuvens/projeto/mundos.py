"""Cenas do "NAS NUVENS". blender -b -P mundos.py -- <plano> <pasta> W H amostras [batidas|-] [n/resto]
Cada mundo dura 4 batidas e sai com fundo transparente; céu, nuvens e texto entram no comp.py."""
import sys,os;AQ_=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,AQ_+'/../../voa/projeto');sys.path.insert(0,AQ_)
from lib import *
from cenas import ilha,aceso,sobe,porta
import json
T_=dict(pingado=21,fornalha=25,faceira=29,sola=33,ancora=37,varal=41,prensa=45,faceta=49,respiga=53,alva=57)
CORTES={k:(a,a+4) for k,a in T_.items()};CORTES.update(orbit=(61,64),tunel=(64,70),galaxia=(70,77),logo=(94.5,107))
LOJAS=[('BARBEARIA',77,79,'barbearia',(.05,.10,.42),(.55,.63,.72)),('PADARIA',79,81,'mercado',(.80,.36,.05),(.95,.80,.55)),('OFICINA',81,83,'mercado',(.02,.02,.02),(.60,.16,.08)),('FLORICULTURA',83,85,'flores',(.52,.08,.24),(.80,.62,.70)),('PET SHOP',85,87,'mercado',(.02,.35,.33),(.60,.86,.80)),('DOCERIA',87,89,'mercado',(.72,.20,.34),(1,.78,.80)),('SUA LOJA',89,94.5,'mercado',(.86,.10,.02),(.92,.72,.56))]
for i,x in enumerate(LOJAS):CORTES[f'loja{i}']=(x[1],x[2])
def faixa(k):a,b=CORTES[k];return max(0,round(fr(a))),round(fr(b))-1
E3=lambda x:math.exp(-max(0,x))
def bat(b,t,d=3.):return math.exp(-(b-t)*d) if b>=t else 0                    # pancada que decai
# ---- luz: cada mundo tem a sua
def ceu(hdr,f=.8,giro=0,sol=(1,.8,.6),es=4,az=-.6,el=.5,fr_=700,cf=(1,.94,.88),con=(1,.9,.8),ec=900):
    mundo(hdr,f,giro=giro);bpy.context.scene.render.film_transparent=True;d=Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)));luz('SUN',d*20,es,sol,.05,(0,0,0))
    luz('AREA',(4,-7,4),fr_,cf,5,(0,0,0));luz('AREA',(-5,5,3),ec,con,4,(0,0,0));luz('AREA',(5,5,-1),ec*.7,con,4,(0,0,0))
DIA='kloofendal_48d_partly_cloudy_puresky';POR='belfast_sunset_puresky';NAS='qwantani_sunrise_puresky'
def folha(w,h,r,m,t=.05,borda=None):
    """janela do site: placa de cantos redondos com aro fino"""
    e=vazio();v=[]
    for cx,cz,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(11):a=math.radians(a0+i*9);v.append((cx+r*math.cos(a),cz+r*math.sin(a)))
    n=len(v);me=malha([(x,0,z) for x,z in v],[tuple(range(n))]);u=me.uv_layers.new()
    for l in me.loops:c=me.vertices[l.vertex_index].co;u.data[l.index].uv=(c.x/w+.5,c.z/h+.5)
    o=obj(me,m,False,e);o.location=(0,-t/2-.004,0);k=1+.045/w
    bm=[(x*k,-t/2,z*(1+.045/h)) for x,z in v]+[(x*k,t/2,z*(1+.045/h)) for x,z in v];f=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
    obj(malha(bm,f),borda or mat((.93,.93,.95),.18,1),False,e);return e
def tela(nome,a,forca=1.15,n=42):
    m=imagem(f'img/telas/{nome}/0001.jpg',forca,rug=.4,seq=(round(fr(a)),n,0));prin(m).inputs['Specular IOR Level'].default_value=.10;return m
def foto(nome,forca=1.1):m=imagem(f'img/telas/{nome}.jpg',forca,rug=.4);prin(m).inputs['Specular IOR Level'].default_value=.08;return m
def janela(nome,a,lado=1,x=.0,y=1.9,z=.85,k=1.12,vira=.30):
    e=folha(2.75*k,5.95*k,.26*k,tela(nome,a));mov(e,lambda b:(x,y,z+.06*math.sin(b*1.3)-9*math.exp(-max(0,b-a+.35)*3.6)),lambda b:(-.03,0,lado*(vira*(1-.35*(b-a)/4)+1.9*math.exp(-max(0,b-a+.35)*2.6))));return e
def voo(a,lado=1,d0=8.7,alvo=(0,0,-.22),lente=36,f=5.6,sai=(0,0,0),alt=.0):
    """chega rápido saindo da nuvem, desliza, e acelera passando do lado do objeto no fim"""
    def pos(b):
        x=b-a;d=d0+20*math.exp(-max(0,x+.12)*4.2)-.32*x;g=ent(P(x,3.35,.65));an=lado*(.26-.13*x)
        return(math.sin(an)*d+sai[0]*g,-math.cos(an)*d+g*(d0-1.0),alt+.10*x+sai[2]*g)
    return camera(pos,lambda b:(alvo[0]+sai[0]*.6*ent(P(b-a,3.35,.65)),alvo[1]+6*ent(P(b-a,3.35,.65)),alvo[2]),lente,foco=lambda b:max(1.2,(Vector(pos(b))-Vector((0,-.8,0))).length),f=f,giro=lambda b:lado*(.05*math.sin((b-a)*.8)+.10*bat(b,a,1.6)))
def cilrot(r0,r1,z0,z1,m,seg=96,pai=None,arco=1):
    """rótulo em volta do cilindro, frente em -y"""
    v=[];f=[];uv=[]
    for i in range(seg+1):
        a=-math.pi/2+(i/seg-.25)*2*math.pi
        v+=[(r0*math.cos(a),r0*math.sin(a),z0),(r1*math.cos(a),r1*math.sin(a),z1)];uv+=[(i/seg,0),(i/seg,1)]
    for i in range(seg):f.append((2*i,2*i+2,2*i+3,2*i+1))
    me=malha(v,f);u=me.uv_layers.new()
    for l in me.loops:u.data[l.index].uv=uv[l.vertex_index]
    return obj(me,m,True,pai)
def gotas(m,n,t0,org,vel,seed,r=(.05,.16),g=9.,vida=3.2,res=.035,col=False):
    """líquido em metaballs: jorra no tempo t0 e cai; as gotas se fundem"""
    R=random.Random(seed);nm=f'liq{seed}'
    if not col:
        bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=3,radius=.62);me=bpy.data.meshes.new(nm);bm.to_mesh(me);bm.free()
    for i in range(n):
        if col:
            mb=bpy.data.metaballs.new(nm);mb.resolution=.16;mb.render_resolution=.085;mb.threshold=.12;q=mb.elements.new();q.radius=1;o=bpy.data.objects.new(nm,mb);bpy.context.collection.objects.link(o)
            if i==0:mb.materials.append(m)
        else:o=obj(me,m if not i else None,True)
        a=R.uniform(0,6.283);h=R.uniform(.35,1)*vel[0];v=(h*math.cos(a),h*math.sin(a)*.8-.25*vel[0],R.uniform(.55,1)*vel[1]);t1=t0+R.uniform(0,.35);s=R.uniform(*r)*2;ox=org[3]*R.random()
        def lc(b,v=v,t1=t1,a=a,ox=ox):t=max(0,(b-t1)*BT);return(org[0]+ox*math.cos(a)+v[0]*t,org[1]+ox*math.sin(a)+v[1]*t,org[2]+v[2]*t-g/2*t*t)
        def ro(b,v=v,t1=t1):t=max(0,(b-t1)*BT);return Vector((v[0],v[1],v[2]-g*t)).to_track_quat('Z','Y').to_euler()
        def es(b,v=v,t1=t1,s=s):
            t=max(0,(b-t1)*BT);k=cl((b-t1)*5)*cl((t1+vida-b)*1.5);e=1+.13*Vector((v[0],v[1],v[2]-g*t)).length;return(max(.001,s*k*.8),max(.001,s*k*.8),max(.001,s*k*e))
        mov(o,lc,ro,es)
    for i in range(12 if col else 0):                                           # coluna que sobe do gargalo e cai
        mb=bpy.data.metaballs.new(nm);q=mb.elements.new();q.radius=1;o=bpy.data.objects.new(nm,mb);bpy.context.collection.objects.link(o);h=i/11
        mov(o,lambda b,h=h:(org[0]+.10*math.sin(h*5+b*3)*h,org[1]+.08*math.cos(h*4+b*2)*h,org[2]+max(-.3,h*(.42*vel[1]*max(0,(b-t0)*BT)-1.0*g/2*max(0,(b-t0)*BT)**2)*1.5)),None,lambda b,h=h:max(.001,(max(org[3],.16)*1.5*(1-.55*h)+r[1]*.6)*cl((b-t0)*6)*cl((t0+1.9-b)*1.6)))
def anel(objs,raio,a,vel,alt=.0,inc=.25,seed=1,esc=1,entra=-.2):
    """objetos em órbita; cada um entra com mola"""
    R=random.Random(seed);n=len(objs)
    for i,o in enumerate(objs):
        f0=i/n*2*math.pi;h=R.uniform(-1,1)*alt;g=[R.uniform(-1.2,1.2) for _ in range(3)];rr=raio*R.uniform(.88,1.12);e0=o.scale[0]
        def lc(b,f0=f0,h=h,rr=rr,i=i):
            an=f0+vel*(b-a);k=1+3.5*math.exp(-max(0,b-a-entra-i*.05)*3.2);return(rr*k*math.cos(an),rr*k*math.sin(an)*.9,h+inc*rr*math.sin(an+.8))
        mov(o,lc,lambda b,g=g,f0=f0:(g[0]*(b-a)+f0,g[1]*(b-a),g[2]*(b-a)+f0*2),lambda b,e0=e0,i=i:max(.001,e0*esc*(1-math.exp(-max(0,b-a-entra-i*.05)*4))*(1+.10*(bat(b,a+1)+bat(b,a+2)+bat(b,a+3)))))
def ph(nome,tam,centro=True):
    e=modelo(nome,None,(0,0,0),0,1);bpy.context.view_layer.update();me=[o for o in e.children];v=np.vstack([Vb(o.data)+np.array(o.location) for o in me]);mn,mx=v.min(0),v.max(0);c=(mn+mx)/2
    for o in me:o.location=Vector(o.location)-Vector(c)
    k=tam/max(mx-mn);e.scale=(k,k,k);return e
def glb(arq):
    a=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=AQ+arq);bpy.context.view_layer.update();r=[]
    for o in set(bpy.data.objects)-a:
        if o.type=='MESH':o.data=o.data.copy();o.data.transform(o.matrix_world);r.append(o)
    for o in r:o.parent=None;o.matrix_world=Matrix()
    for o in set(bpy.data.objects)-a-set(r):bpy.data.objects.remove(o)
    return r
def junta(objs,tam,giro=None):
    """centraliza, dá tamanho e põe num vazio"""
    v=np.vstack([Vb(o.data) for o in objs]);
    if giro:
        for o in objs:o.data.transform(giro)
        v=np.vstack([Vb(o.data) for o in objs])
    mn,mx=v.min(0),v.max(0);c=(mn+mx)/2;k=tam/max(mx-mn);M=Matrix.Scale(k,4)@Matrix.Translation(-Vector(c));e=vazio()
    for o in objs:o.data.transform(M);o.parent=e;[setattr(p,'use_smooth',True) for p in o.data.polygons]
    return e
# ---- objetos-heróis (usados no mundo e no turbilhão)
def copo():
    e=vazio();pa=mat((.90,.85,.76),.55);p=[(0,-1.25),(.70,-1.25),(.72,-1.20),(.985,1.15),(1.03,1.19),(1.045,1.23),(1.02,1.265),(.985,1.25),(.95,1.15),(.90,.92)];torno(p,pa,96,e);cil((0,0,.90),.905,.02,mat((.09,.030,.010),.06,verniz=1),64,e)
    m=imagem('img/r_pingado.png',0,.8);cilrot(.80,.945,-.52,.70,m,pai=e);return e
def pao(seed=1,k=1.):
    m=mat(rug=.8);n=m.node_tree;t=n.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(AQ+'../../../../sites/fornalha/img/pao-assado.jpg');u=n.nodes.new('ShaderNodeUVMap');n.links.new(u.outputs[0],t.inputs[0]);n.links.new(t.outputs[0],prin(m).inputs['Base Color'])
    bp=n.nodes.new('ShaderNodeBump');bp.inputs[0].default_value=.8;bp.inputs[1].default_value=.09;n.links.new(t.outputs[0],bp.inputs['Height']);n.links.new(bp.outputs[0],prin(m).inputs['Normal'])
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=5,radius=1)
    for v in bm.verts:
        z=v.co.z;v.co.z=(z*.66 if z>0 else z*.34);v.co*=1+.05*noise.noise(v.co*2+Vector((seed,0,0)))
        if z>0:v.co.z-=.11*math.exp(-((v.co.x+.15+.12*v.co.y)/.10)**2)*(1-abs(v.co.y)*.8)          # pestana
    me=bpy.data.meshes.new('p');bm.to_mesh(me);bm.free();ul=me.uv_layers.new()
    for l in me.loops:c=me.vertices[l.vertex_index].co;q=.90-.20*max(0,-c.z);ul.data[l.index].uv=(.48+c.x*.435*q,.505+c.y*.445*q)
    e=vazio();o=obj(me,m,True,e);o.scale=(k,k,k);return e
def garrafa(perf,cor,rot,rz,m_t,tampa_z,tampa_r,h=1.,vidro=.55):
    e=vazio();m=mat(cor,.05,vidro=vidro,ior=1.36,verniz=1);o=torno(perf,m,96,e);o.modifiers.new('s','SUBSURF').render_levels=1
    cilrot(rz[0],rz[0],rz[1],rz[2],imagem(rot,0,.6),pai=e);t=cil((0,0,tampa_z),tampa_r,.2*h,m_t,40,e,bis=.02);return e,t
def g_faceira():
    p=[(0,-1.9),(.52,-1.9),(.60,-1.85),(.625,-1.74),(.625,-.1),(.60,.12),(.50,.42),(.36,.75),(.25,1.05),(.215,1.35),(.21,1.70),(.235,1.72),(.235,1.80),(.20,1.82),(0,1.82)]
    e,t=garrafa(p,(.62,.018,.008),'img/r_faceira.png',(.640,-1.42,-.42),mat((.62,.03,.012),.25,.8),1.88,.265,.9,.45);return e,t
def g_prensa():
    s=17.5;p=[(r*s,(z-.105)*s) for r,z in((0,0),(.028,0),(.0335,.004),(.0345,.012),(.0345,.135),(.033,.15),(.024,.168),(.0165,.18),(.0145,.186),(.0145,.205),(0,.206))]
    e,t=garrafa(p,(.10,.42,.022),'img/r_prensa.png',(.0355*s,(.045-.105)*s,(.112-.105)*s),mat((.02,.02,.018),.3),(.213-.105)*s,.0175*s,1.6,.40);return e,t
def so(l,f):
    k=[x for x in l if f(x)];[bpy.data.objects.remove(x) for x in l if x not in k];return k
def tenis():
    o=so(glb('exp/sola.glb'),lambda x:x.name[:2]=='4|');ms=[];cores=[]
    for x in o:
        for s in x.material_slots:
            m=s.material
            if m in ms:continue
            ms.append(m);n=m.node_tree;t=next((q for q in n.nodes if q.type=='TEX_IMAGE'),None)
            if not t:continue
            sp=n.nodes.new('ShaderNodeSeparateColor');n.links.new(t.outputs[0],sp.inputs[0]);ant=None;c3=[]
            for k in range(3):
                mx=n.nodes.new('ShaderNodeMix');mx.data_type='RGBA'
                if ant is None:mx.inputs[6].default_value=(.012,.012,.014,1)
                else:n.links.new(ant,mx.inputs[6])
                mr=n.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=.42;mr.inputs[2].default_value=.62;n.links.new(sp.outputs[k],mr.inputs[0]);n.links.new(mr.outputs[0],mx.inputs[0]);ant=mx.outputs[2];c3.append(mx.inputs[7])
            cores.append(c3);n.links.new(ant,prin(m).inputs['Base Color']);prin(m).inputs['Roughness'].default_value=.6
    return junta(o,3.7),cores
PAL=[((.90,.86,.78),(1,.27,.03),(.95,.93,.88)),((.0,.24,.62),(.95,.93,.88),(1,.27,.03)),((.72,.04,.02),(.02,.02,.02),(.95,.90,.80)),((.05,.30,.12),(.95,.70,.10),(.92,.88,.78))]
def pinta(cores,p):
    for c3 in cores:
        for i,s in enumerate(c3):s.default_value=(*p[i],1)
def relogio():
    o=glb('exp/ancora.glb');k=[x for x in o if '|v|' in x.name and '|v|T|' not in x.name and not any(t in x.name for t in('Basic','Shader','Shadow'))]
    for x in o:
        if x not in k:bpy.data.objects.remove(x)
    return junta(k,7.2),k
def pedra_lap(cor=(.02,.42,.25),r=1.):
    """brilhante redondo (coroa, cintura, pavilhão) com as facetas planas"""
    v=[];f=[];C=lambda R,z,n,o:[(R*math.cos(2*math.pi*(i+o)/n),R*math.sin(2*math.pi*(i+o)/n),z) for i in range(n)]
    v+=C(.56,.34,8,0);v+=C(.82,.20,8,.5);v+=C(1,.03,16,0);v+=C(1,-.03,16,0);v+=C(.55,-.46,8,.5);v+=[(0,0,-.88)]
    T,K,A,B_,V,U=0,8,16,32,48,56;f.append(tuple(range(8)))
    for i in range(8):
        j=(i+1)%8;f+=[(T+i,K+i,T+j),(T+j,K+i,A+(2*j)%16,K+j) if 1 else 0]
        f+=[(K+i,A+2*i,A+2*i+1),(K+i,A+2*i+1,A+(2*i+2)%16)]
        f+=[(B_+2*i,V+i,B_+2*i+1),(B_+2*i+1,V+i,B_+(2*i+2)%16),(V+i,U,V+j,B_+(2*j)%16)]
    f+=[(A+i,B_+i,B_+(i+1)%16,A+(i+1)%16) for i in range(16)]
    m=mat(cor,.0,vidro=1,ior=2.1);bm=bmesh.new();vs=[bm.verts.new(Vector(x)*r) for x in v]
    for q in f:
        try:bm.faces.new([vs[i] for i in q])
        except ValueError:pass
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('g');bm.to_mesh(me);bm.free();e=vazio();obj(me,m,False,e);return e
def balao(c1,c2,k=1.,seed=0):
    e=vazio();ms=[mat(c,.62) for c in(c1,c2,(.95,.86,.68))];G=24;N=26;v=[];f=[];mi=[]
    def r_(t):return 1.0*math.sin(math.pi*min(1,t*1.0)**.82)*(1 if t<.55 else 1) if t<.62 else L(1.0*math.sin(math.pi*.62**.82),.17,((t-.62)/.38)**.86)
    for i in range(G*4):
        a=2*math.pi*i/(G*4);g=1+.035*abs(math.sin(a*G/2))
        for j in range(N+1):t=j/N;v.append((r_(t)*g*math.cos(a),r_(t)*g*math.sin(a),1.15-2.45*t**1.05))
    for i in range(G*4):
        for j in range(N):
            a=i*(N+1)+j;b=((i+1)%(G*4))*(N+1)+j;f.append((a,a+1,b+1,b));q=(i//4+(j//3 if seed%2 else 0))%2;mi.append(2 if j in(9,10) else q)
    me=malha(v,f)
    for m in ms:me.materials.append(m)
    for p,q in zip(me.polygons,mi):p.material_index=q;p.use_smooth=True
    o=obj(me,None,True,e)
    ce=mat((.26,.13,.05),.8);caixa((0,0,-1.95),(.26,.26,.22),ce,.03,e);es=mat((.05,.05,.05),.5)
    for x in(-.12,.12):
        for y in(-.12,.12):cabo2([(x,y,-1.85),(x*1.3,y*1.3,-1.33)],.006,es,e)
    fo=emissor((1,.42,.10),30);cil((0,0,-1.45),.035,.26,fo,12,e,r2=.0);l=luz('POINT',(0,0,-1.0),20*k*k,(1,.5,.18),.1,pai=e);e.scale=(k,k,k);return e,forca_de(fo),l
def cabo2(ps,r,m,pai):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;s=c.splines.new('POLY');s.points.add(len(ps)-1)
    for i,p in enumerate(ps):s.points[i].co=(*p,1)
    c.materials.append(m);o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.parent=pai;return o
def lavadora():
    o=glb('exp/pecas.glb');M=dict(esmalte=mat((.96,.94,.87),.35,verniz=.7),azul=mat((.02,.07,.62),.3,verniz=.7),laranja=mat((1,.17,.03),.45,verniz=.3),branco=mat((.95,.93,.88),.6),metal=mat((.7,.75,.8),.25,1),ceu=mat((.35,.65,1),.4),tinta=mat((.02,.05,.3),.5));d={}
    for x in o:
        for s in x.material_slots:s.material=M.get(s.material.name.split('.')[0],M['branco'])
        d.setdefault(x.name.split('.')[0],[]).append(x)
    return d
def cadeira():
    o=so(glb('exp/respiga.glb'),lambda x:'tripo' in x.name and '|v|' in x.name);m=pbr('walnut_veneer',.9,cor=(1.0,.62,.34),rug=.8)
    for x in o:x.data.materials.clear();x.data.materials.append(m)
    return junta(o,3.5),o
def fone():
    o=glb('exp/fone.glb')
    for x in list(o):
        if 'Basic|v|T' in x.name:o.remove(x);bpy.data.objects.remove(x);continue
        for s in x.material_slots:
            if 'Basic' in x.name:s.material=emissor((.05,.35,1),9)
    return junta(o,3.4)
# ---- mundos
def cena(p):
    a=CORTES[p][0];R=random.Random(7)
    if p=='pingado':
        ceu(NAS,.7,1.2,(1,.74,.45),4.5);janela('pingado',a,1);c=copo();mov(c,lambda b:(.25,-1.0,-.95-7*math.exp(-max(0,b-a+.15)*3.4)+.06*math.sin(b)),lambda b:(.10+.10*math.sin(b*1.1),-.10+.16*bat(b,a+1,2),.26-.13*(b-a)+.05*math.sin(b*2)))
        cf=mat((.055,.016,.004),.04,verniz=1,vidro=.25);gotas(cf,80,a+.85,(.25,-1.0,.1,.75),(1.7,6.4),1,(.022,.085));gotas(cf,80,a+2.0,(.25,-1.0,.1,.75),(2.2,7.4),2,(.022,.09))
        gr=mat((.075,.022,.008),.35,verniz=.5);bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=24,v_segments=16,radius=1)
        for v in bm.verts:v.co.z*=.52;v.co.x*=1.35;v.co.z-=.20*math.exp(-(v.co.y/.11)**2)*(v.co.z>0)
        me=bpy.data.meshes.new('g');bm.to_mesh(me);bm.free();L_=[]
        for i in range(26):o=obj(me,gr if not i else None,True);s=R.uniform(.07,.17);o.scale=(s,s,s);L_.append(o)
        anel(L_,2.2,a,.55,1.6,.2,3);voo(a,1);return
    if p=='fornalha':
        ceu(NAS,.75,1.2,(1,.66,.34),5);janela('fornalha',a,-1);h=pao();mov(h,lambda b:(-.1,-1.4,-.35-6*math.exp(-max(0,b-a+.15)*3.4)+.05*math.sin(b*1.2)),lambda b:(1.02+.10*math.sin(b*.9),.05,.35-.30*(b-a)),lambda b:1.42*(1+.05*(bat(b,a+1)+bat(b,a+2)+bat(b,a+3))))
        L_=[ph('croissant',R.uniform(1.15,1.6)) for _ in range(6)];anel(L_,2.25,a,-.55,1.5,.3,5)
        fa=mat((.95,.88,.76),.95);bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=1,radius=1);me=bpy.data.meshes.new('f');bm.to_mesh(me);bm.free()
        for i in range(150):                                                    # farinha que explode na batida
            o=obj(me,fa if not i else None,True);q=[R.gauss(0,1) for _ in range(3)];n=math.sqrt(sum(x*x for x in q));q=[x/n*R.uniform(.8,3.6) for x in q];s=R.uniform(.006,.022);t0=a+(1,2,3)[i%3]
            mov(o,lambda b,q=q,t0=t0:tuple(o_+x*(1.0+out(cl((b-t0)/1.6))) for o_,x in zip((-.1,-1.4,-.3-.25*max(0,b-t0)),q)),None,lambda b,s=s,t0=t0:s*cl((b-t0)*9)*cl((t0+2.4-b)) +.0001)
        voo(a,-1);return
    if p=='faceira':
        ceu(POR,1.0,.5,(1,.7,.5),4);janela('faceira',a,1);g,t=g_faceira();mov(g,lambda b:(0,-1.3,-.25-7*math.exp(-max(0,b-a+.15)*3.4)),lambda b:(.05*math.sin(b),.20*math.sin((b-a)*1.5)*(b<a+2)+.10*bat(b,a+2,2)*math.sin(b*14),-3.6*math.exp(-max(0,b-a)*1.4)+.26-.13*(b-a)))
        mov(t,lambda b:(0+.9*max(0,(b-a-2)*BT),-1.6*max(0,(b-a-2)*BT),1.88+7*max(0,(b-a-2)*BT)-4.9*max(0,(b-a-2)*BT)**2),lambda b:(14*max(0,(b-a-2)*BT),9*max(0,(b-a-2)*BT),0))
        es=mat((1,.72,.55),.25,verniz=.6);gotas(es,24,a+2.0,(0,-1.3,1.6,.12),(1.5,7.6),3,(.05,.17),col=True);gotas(mat((.75,.05,.02),.05,verniz=1),30,a+2.25,(0,-1.3,1.6,.12),(2.6,7.2),4,(.02,.07))
        voo(a,1);return
    if p=='sola':
        ceu(POR,.55,2.,(1,.62,.30),5,ec=1300);janela('sola',a,-1);e,c=tenis()
        mov(e,lambda b:(0,-1.5,-.62+8*max(0,1-(b-a+.1)/.95)**1.5+(.75*abs(math.sin((b-a-1)*math.pi)) if a+1<b<a+4 else 0)),lambda b:(.10,-.42*max(0,1-(b-a+.1)/.95)+.14*math.sin((b-a)*math.pi),-1.05+.95*(math.floor(b-a)+out(cl((b-a)%1/.6)))),lambda b:tuple(1+q*bat(b,a+round(max(1,b-a-.5)) if b-a<1.02 else a+math.floor(b-a),7)*(b>=a+.99) for q in(.10,.10,-.16)))
        for k in range(4):
            for c3 in c:
                for i,s in enumerate(c3):
                    f=round(fr(a+k)) if k else round(fr(a))-3;s.default_value=(*PAL[k][i],1);s.keyframe_insert('default_value',frame=f)
        for A_ in bpy.data.actions:
            for q in A_.fcurves:
                if 'default_value' in q.data_path:
                    for k in q.keyframe_points:k.interpolation='CONSTANT'
        voo(a,-1,alvo=(0,0,-.3));return
    if p=='ancora':
        ceu(DIA,.9,.4,(1,.92,.82),4);janela('ancora',a,1);e,k=relogio();y=[Vb(o.data)[:,1].mean() for o in k];mn,mx=min(y),max(y)
        D=lambda b:io(P(b,a+.9,.8))*(1-io(P(b,a+2.75,.55)))
        for i,o in enumerate(k):
            q=(y[i]-mn)/(mx-mn)-.5;s=1 if i%2 else -1
            gr=Vb(o.data);c=gr.mean(0);r_=max(np.ptp(gr[:,0]),np.ptp(gr[:,2]))
            mov(o,lambda b,q=q:(0,q*4.9*D(b),0))
        mov(e,lambda b:(.05,-1.2,.0-7*math.exp(-max(0,b-a+.15)*3.4)),lambda b:(.12+.25*D(b),0,-.45+.17*(b-a)-.55*D(b)));voo(a,1,d0=9.4);return
    if p=='varal':
        ceu(DIA,1.0,.4,(1,.95,.86),4);janela('varal-claude',a,-1);d=lavadora();v=np.vstack([Vb(o.data) for o in d['corpo']]);mn,mx=v.min(0),v.max(0);H=mx[2]-mn[2];k=2.5/H;e=vazio();g=vazio(pai=e);g.scale=(k,k,k);print('LAV',mn,mx,{n:[Vb(o.data).min(0).round(2).tolist()+Vb(o.data).max(0).round(2).tolist() for o in q] for n,q in d.items()})
        for n in('corpo','porta'):
            for o in d[n]:o.parent=g
        S=lambda b:(b-a)*math.pi;mov(e,lambda b:(.0,-1.5,-.15+.16*abs(math.sin(S(b)))-7*math.exp(-max(0,b-a+.15)*3.4)),lambda b:(0,.10*math.sin(S(b)),.28-.10*(b-a)))
        pe=mat((1,.17,.03),.5)
        for s in(-1,1):
            t=vazio()
            for o in d['tenis']:n_=o.copy();bpy.context.collection.objects.link(n_);n_.parent=t;n_.name='t'
            w=np.vstack([Vb(o.data) for o in d['tenis']]);kk=.95/max(np.ptp(w,axis=0));t.scale=(kk,)*3
            mov(t,lambda b,s=s:(s*.55,-1.75+.35*math.cos(S(b)+(s>0)*math.pi),-2.05+.42*max(0,math.sin(S(b)+(s>0)*math.pi))-7*math.exp(-max(0,b-a+.15)*3.4)),lambda b,s=s:(-.35*math.sin(S(b)+(s>0)*math.pi),0,.2))
        for o in d['tenis']:o.hide_render=True
        L_=[]
        for n,t_ in(('pregador',.42),('cabide',.95),('cesto',.9),('ferro',.85),('pregador',.42),('luva',.6),('pregador',.42),('cabide',.95)):
            q=[o.copy() for o in d[n]];[setattr(o,'data',o.data.copy()) for o in q];[bpy.context.collection.objects.link(o) for o in q];w=junta(q,t_);L_.append(w)
        for n in('pregador','cabide','cesto','ferro','luva'):
            for o in d[n]:o.hide_render=True
        anel(L_,2.45,a,.5,1.7,.25,4)
        bo=mat((.80,.90,1),.02,vidro=1,ior=1.06,verniz=1,alfa=.35)
        bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1);me=bpy.data.meshes.new('b');bm.to_mesh(me);bm.free()
        for i in range(34):
            o=obj(me,bo if not i else None,True);x,y,z=R.uniform(-2,2),R.uniform(-3,.6),R.uniform(-4,1);s=R.uniform(.04,.20);v=R.uniform(.5,1.1);mov(o,lambda b,x=x,y=y,z=z,v=v:(x+.12*math.sin(b*2+x*5),y,z+v*(b-a)),None,lambda b,s=s:s)
        voo(a,-1,alvo=(0,0,-.25));return
    if p=='prensa':
        ceu(DIA,.95,1.4,(1,.93,.78),4.5);janela('prensa',a,1);g,t=g_prensa();mov(g,lambda b:(0,-1.3,-.15-7*math.exp(-max(0,b-a+.15)*3.4)),lambda b:(.06,.12*math.sin(b*1.2),-4.2*math.exp(-max(0,b-a)*1.2)+.26-.13*(b-a)))
        L_=[ph(n,t_) for n,t_ in(('food_kiwi_01',.85),('food_lime_01',.75),('food_apple_01',.95),('food_ginger_01',1.0),('food_pears_asian_01',.95),('lemon',.80),('food_kiwi_01',.7),('food_lime_01',.65),('lemon',.7))];anel(L_,2.0,a,.95,1.9,.35,2)
        su=mat((.10,.36,.015),.04,verniz=1,vidro=.4);gotas(su,70,a+1.0,(0,-1.3,.4,.8),(3.2,5.2),5,(.02,.075));gotas(su,70,a+2.0,(0,-1.3,-.4,.8),(3.6,6.0),6,(.02,.08));voo(a,1);return
    if p=='faceta':
        bpy.context.scene.cycles.max_bounces=10;bpy.context.scene.cycles.transmission_bounces=10
        ceu(POR,.55,1,(.5,.9,.9),2,cf=(.5,1,.85),fr_=500,con=(.3,.9,1),ec=1500);janela('faceta',a,-1);g=pedra_lap();mov(g,lambda b:(0,-1.6,-.1),lambda b:(.55+.12*math.sin(b),.18,.5*(b-a)+1.2*out(P(b,a+1,1))),lambda b:max(.001,1.75*(.62+.38*out(P(b,a+.9,.35)))*(1+.07*(bat(b,a+2)+bat(b,a+3)))))
        ro=mat((.05,.06,.065),.7);_=pbr('rock_face_03',1.2,cor=(.35,.42,.42),normal=1.4)
        for i in range(30):                                                     # a casca de pedra estoura
            bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1);q=Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))).normalized()
            for v in bm.verts:v.co*=1+.5*noise.noise(v.co*1.2+Vector((i*3,0,0)))
            me=bpy.data.meshes.new('r');bm.to_mesh(me);bm.free();o=obj(me,_,False);s=R.uniform(.30,.50);g3=[R.uniform(-3,3) for _ in range(3)];ve=R.uniform(6,12)
            mov(o,lambda b,q=q,ve=ve:tuple(c+x*(.95+ve*max(0,(b-a-1)*BT)) for c,x in zip((0,-1.6,-.1-1.6*max(0,(b-a-1)*BT)**2),q)),lambda b,g3=g3:tuple(x*(1+max(0,b-a-1)) for x in g3),lambda b,s=s:max(.001,s*(1-.75*cl((b-a-1)/1.2))))
        l=luz('POINT',(0,-1.6,.1),0,(.3,1,.75),.25);l.visible_transmission=l.visible_glossy=l.visible_camera=False;val(l.data,'energy',lambda b:500*bat(b,a+1,1.6)+250*bat(b,a+2,2.5)+250*bat(b,a+3,2.5));voo(a,-1);return
    if p=='respiga':
        ceu(NAS,.9,.6,(1,.86,.66),4);janela('respiga',a,1);e,k=cadeira()
        for i,o in enumerate(k):
            c=Vector(Vb(o.data).mean(0));q=Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))).normalized();v=(c.normalized()*2.2+q*2.0);g3=[R.uniform(-2.6,2.6) for _ in range(3)];t0=a+.35+i*.15
            h=vazio(tuple(c),e);o.data.transform(Matrix.Translation(-c));o.parent=h
            K=lambda b,t0=t0:1-math.exp(-0) if b<t0 else (1-out(cl((b-t0)/.55)))
            mov(h,lambda b,c=c,v=v,K=K:tuple(x+y*(K(b))*(1+.1*math.sin(b*2)) for x,y in zip(c,v)),lambda b,g3=g3,K=K:tuple(x*K(b) for x in g3))
        mov(e,lambda b:(0,-1.4,-.35-5*math.exp(-max(0,b-a+.2)*3.6)-.10*bat(b,a+2.4,4)),lambda b:(.12,0,2.5+.42*(b-a)));voo(a,1,alt=.5);return
    if p=='alva':
        ceu(NAS,.8,1.2,(1,.60,.32),6);janela('alva',a,-1);C=[((.92,.10,.03),(1,.55,.04)),((.03,.10,.42),(.95,.80,.55)),((.60,.03,.10),(.95,.86,.72)),((.02,.32,.32),(1,.60,.10)),((.95,.38,.03),(.10,.03,.18))]
        for i in range(11):
            x,y,z,k=((.15,-1.5,.35,1.32) if not i else (R.choice((-1,1))*R.uniform(2.2,9),R.uniform(5,32),R.uniform(-9,4),R.uniform(1.1,1.9)));e,fo,l=balao(*C[i%5],k,i);w=R.uniform(.5,1.4)
            mov(e,(lambda b,x=x,y=y,z=z:(x+.1*math.sin(b*.8),y,z-7*math.exp(-max(0,b-a+.15)*3.0)+.10*(b-a))) if not i else (lambda b,x=x,y=y,z=z,w=w:(x,y,z+w*(b-a))),lambda b,i=i:(.03*math.sin(b+i),.04*math.sin(b*.9+i),.15*(b-a)+i));val(fo,'default_value',lambda b,i=i:2+60*max(bat(b,a+j+(i%2)*.5,2) for j in range(4)));val(l.data,'energy',lambda b,k=k,i=i:(10+190*max(bat(b,a+j+(i%2)*.5,2) for j in range(4)))*k*k)
        voo(a,-1,alvo=(0,0,-.1));return
    if p=='orbit':                                                              # a música some: o fone fecha em volta da câmera
        ceu(POR,.30,1,(.4,.6,1),1.6,cf=(.7,.8,1),fr_=260,con=(.25,.5,1),ec=1500);e=fone();mov(e,lambda b:(0,0,0),lambda b:(.10*math.sin(b),0,math.pi+.55*(1-out(P(b,a,1.7)))))
        camera(lambda b:(0,L(-13,-7.6,out(P(b,a-.15,1.2)))+7.2*ent(P(b,a+1.5,1.5)),L(.7,-.55,io(P(b,a,2.2)))),lambda b:(0,3,L(.1,-.55,io(P(b,a,2.2)))),36,f=4,foco=lambda b:max(.6,abs(L(-13,-7.6,out(P(b,a-.15,1.2)))+7.2*ent(P(b,a+1.5,1.5)))));return
    if p in('tunel','galaxia'):
        ceu(DIA if p=='tunel' else NAS,.85,1.2,(1,.82,.62),4,fr_=0,ec=0);N=['pingado','fornalha','ancora','varal-claude','faceira','prensa','sola','comal','alva','curva','margarida','oleira','respiga','lacre','cristalina','orbit-audio','mao-firme','nevoa','faceta','fio'];ms={n:foto(n,1.05) for n in N};bo=mat((.93,.93,.95),.18,1)
        H=[];c=copo();H.append(c);H.append(pao(1,1.0));H.append(g_faceira()[0]);t,co=tenis();pinta(co,PAL[0]);H.append(t);H.append(relogio()[0]);H.append(g_prensa()[0]);H.append(cadeira()[0]);H.append(balao((.92,.10,.03),(1,.55,.04),1.3)[0]);H.append(pedra_lap(r=1.4));H.append(fone())
        for o in H[8].children:o.data.materials.clear();o.data.materials.append(mat((.03,.62,.38),.02,vidro=.55,ior=1.8,verniz=1))
        if p=='tunel':
            PS=5.0;R0=5.4
            for i in range(44):
                n=N[(i*7)%20];e=folha(2.75,5.95,.26,ms[n],borda=bo);e.scale=(.98,)*3;an=i*2*math.pi/5.35;y=4+i*PS/2.6
                mov(e,lambda b,an=an,y=y,i=i:((R0+.35*bat(b,64+2*math.floor((b-64)/2),2))*math.cos(an+.10*(b-64)),y,(R0+.35*bat(b,64+2*math.floor((b-64)/2),2))*math.sin(an+.10*(b-64))),None)
                # de frente pra câmera, virada pro eixo
                e.rotation_mode='QUATERNION';nv=Vector((-math.cos(an)*.62,-1,-math.sin(an)*.62)).normalized();x=Vector((0,0,1)).cross(-nv).normalized();z=x.cross(-nv);x,z=(x,z) if z.z>=0 else (-x,-z);e.rotation_quaternion=Matrix((x,-nv,z)).transposed().to_quaternion()
            Y=lambda b:-9+sum(14*(1/(1+math.exp(-(b-t-.30)*7))) for t in(63.9,66,68))+1.0*(b-64)+30*ent(P(b,69.3,.8))
            for i,h in enumerate(H*2):
                an=i*2.4+.6;y=7+i*3.4;r=1.75;s0=h.scale[0]*.72
                if i>=len(H):continue
                mov(h,lambda b,an=an,y=y:(r*math.cos(an),y,r*math.sin(an)),lambda b,i=i:(.4*math.sin(b*.7+i),.3*math.cos(b*.6+i),i+.5*(b-64)),lambda b,s0=s0:s0)
            camera(lambda b:(.35*math.sin(b*.9),Y(b),.35*math.cos(b*.8)),lambda b:(0,Y(b)+12,0),23,foco=lambda b:9,f=6,giro=lambda b:.34*math.sin((b-64)*.75))
        else:
            piv=vazio();S=lambda b:.20*(b-70)+sum(.42/(1+math.exp(-(b-t-.2)*8)) for t in(70,72,74))
            for i in range(46):                                                 # tornado: a coluna de sites abre pra cima
                n=N[(i*7)%20];e=folha(2.75,5.95,.26,ms[n],borda=bo);an=i*.93;q=i/45;r_=2.1+4.6*q**1.25;z=-10.5+20.5*q;k=.50+.42*q;t0=69.7+1.5*q
                mov(e,lambda b,an=an,r_=r_,z=z,t0=t0:((r_*(1+4*math.exp(-max(0,b-t0)*2.4)))*math.cos(an+S(b)*(1.5-.5*r_/7)),(r_*(1+4*math.exp(-max(0,b-t0)*2.4)))*math.sin(an+S(b)*(1.5-.5*r_/7)),z-6*math.exp(-max(0,b-t0)*2)),lambda b,an=an,r_=r_:(-.16,0,an+S(b)*(1.5-.5*r_/7)+math.pi/2),lambda b,k=k:k)
            for i,h in enumerate(H):
                q=(i+.5)/10;z=-8.5+17*((i*3)%10)/9;r_=4.6+4.2*((i*3)%10)/9;an=i*2.4;h2=vazio();s0=h.scale[0]*(.72+.5*((i*3)%10)/9);h.parent=h2
                mov(h2,lambda b,an=an,r_=r_,z=z,i=i:(r_*math.cos(an+S(b)*1.15),r_*math.sin(an+S(b)*1.15),z+.3*math.sin(b+i)),lambda b,i=i:(.25*math.sin(b*.7+i),.15*math.cos(b+i),(i+.7*b) if i!=4 else .4*math.sin(b*.7)),lambda b,s0=s0,i=i:s0*(1-math.exp(-max(0,b-70.1-.08*i)*3))+.001)
            camera(lambda b:(L(3,-2,io(P(b,70,6))),L(-17,-30,out(P(b,70,4.5))),L(-7,-1.5,out(P(b,70,4.5)))),lambda b:(0,0,L(2.5,.6,out(P(b,70,4.5)))),36,f=11,giro=lambda b:.10*math.exp(-(b-70)*.8))
        return
    if p.startswith('loja'):
        n,a,z,tema,ct,pa=LOJAS[int(p[4:])];u=p=='loja6';mundo(DIA,.9,giro=.4);bpy.context.scene.render.film_transparent=True;luz('SUN',(0,0,0),3.6,(1,.84,.64),.05).rotation_euler=(.85,.0,-.6);luz('AREA',(6,-13,7),2200,(1,.92,.84),9,(0,0,1));luz('AREA',(-9,4,4),2600,(1,.75,.5),6,(0,0,2));luz('AREA',(0,-3,-9),900,(.7,.85,1),9,(0,0,-1))
        s=ilha(n,pbr('painted_plaster_wall',1.8,cor=pa),ct,tema,seed=3);aceso(s,1.1)
        def ap(b):                                                              # na pausa da música as luzes caem e voltam
            return 1 if b<92.4 else .10
        if u:
            for q,k in(('dentro',165),('fora',187),('poste',66)):val(s[q].data,'energy',lambda b,k=k:k*ap(b))
            val(forca_de(s['letra']),'default_value',lambda b:5 if b<92.4 else 7)
        gi=lambda b:(-2.6*math.exp(-max(0,b-a+.10)*3.6)+(2.2*ent(P(b,z-.42,.42)) if not u else 0))
        mov(s['q'],lambda b:(0,0,-.55-.35*bat(b,a,3)+.12*math.sin(b*.8)),lambda b:(.02*math.sin(b*.9),0,(-1)**int(p[4:])*.20+gi(b)),lambda b:1+.05*bat(b,a+1,4))
        camera(lambda b:((-1)**int(p[4:])*-.8,L(-14.2,-13.5,P(b,a,2)) if not u else L(-14.2,-11.6,io(P(b,a,5.5))),1.5),lambda b:(0,0,1.15 if not u else L(1.15,1.6,io(P(b,a,5.5)))),34,f=8);return
    if p=='logo':
        ceu(NAS,.62,1.2,(1,.66,.36),3.2,az=.5,fr_=900,ec=1600);R_=json.load(open(AQ+'img/contornos.json'));W_,H_=R_['W'],R_['H'];k=7.6/W_;q=vazio();of=mat((.80,.77,.71),.35,verniz=.4);lj=mat((1,.13,.015),.25,verniz=.6,emit=(1,.12,.015),forca=.12)
        for cs,m in((R_['claro'],of),(R_['laranja'],lj)):
            c=bpy.data.curves.new('l','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=.42;c.bevel_depth=.03;c.bevel_resolution=3
            for A_ in cs:
                s=c.splines.new('POLY');s.points.add(len(A_)-1);s.use_cyclic_u=True
                for i,(x,y) in enumerate(A_):s.points[i].co=((x-W_/2)*k,-(y-H_/2)*k,0,1)
            c.materials.append(m);o=bpy.data.objects.new('l',c);bpy.context.collection.objects.link(o);o.parent=q;o.rotation_euler=(math.pi/2,0,0)
        val(prin(lj).inputs['Emission Strength'],'default_value',lambda b:.12+1.6*bat(b,a+.05,.5)+1.1*bat(b,101,.5)+(.45 if b>=101 else 0))
        mov(q,lambda b:(0,0,-.55+.05*math.sin(b*.7)),lambda b:(0,0,L(-.75,-.03,out(P(b,a-.2,6)))),lambda b:1+1.6*math.exp(-max(0,b-a+.1)*2.2))
        H=[copo(),pao(1,1.0),g_faceira()[0]];t,co=tenis();pinta(co,PAL[0]);H+=[t,relogio()[0],g_prensa()[0],cadeira()[0],pedra_lap(r=1.2),balao((.92,.10,.03),(1,.55,.04),1.2)[0],balao((.03,.10,.42),(.95,.80,.55),1.1)[0]]
        for o in H[7].children:o.data.materials.clear();o.data.materials.append(mat((.03,.62,.38),.02,vidro=.55,ior=1.8,verniz=1))
        PO=[(-3.35,-1,2.75),(3.35,1,5.35),(1.25,-1,3.3),(-1.15,-1.5,2.5),(3.45,-1,2.75),(-3.5,1,5.7),(-1.35,1,5.1),(1.3,1,5.9),(-2.3,4,8.6),(2.5,5,9.0)]
        for i,h in enumerate(H):                                                # tudo que passou no voo fica orbitando a marca
            x,y,z=PO[i];s0=h.scale[0]*(.62 if i not in(3,4) else .60 if i==3 else .45);h2=vazio();h.parent=h2;t0=a+.15+i*.13;K=lambda b,t0=t0:1-math.exp(-max(0,b-t0)*1.7)
            mov(h2,lambda b,x=x,y=y,z=z,i=i,K=K:(x*K(b)+.12*math.sin(b*.5+i),y,z*K(b)+.16*math.sin(b*.8+i*2)),lambda b,i=i,K=K:(.22*math.sin(b*.6+i)+3*(1-K(b)),.12*math.sin(b*.5+i),((i*.8+.30*(b-a)) if i not in(0,2,4,5) else .35*math.sin(b*.45+i))+5*(1-K(b))),lambda b,s0=s0,K=K:s0*K(b)+.001)
        camera(lambda b:(L(-1.2,0,out(P(b,a,7))),L(-11,-17.6,out(P(b,a,4)))-.10*P(b,a+6,8),L(-.4,.9,out(P(b,a,5)))),lambda b:(0,0,L(-.4,1.0,P(b,a,5))),36,f=8);return
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:];p,D=a[0],a[1];sc=inicia(int(a[2]),int(a[3]),int(a[4]));sc.render.image_settings.color_mode='RGBA';sc.render.threads_mode='FIXED';sc.render.threads=int(os.environ.get('TH','2'));cena(p);f0,f1=faixa(p);assa(f0,f1);os.makedirs(D,exist_ok=True)
    cam=sc.camera;j={}
    for f in range(f0,f1+1):
        sc.frame_set(f);m=cam.matrix_world.to_quaternion();d=m@Vector((0,0,-1));u=m@Vector((1,0,0));j[f]=[math.asin(d.z),math.atan2(d.x,d.y),math.asin(u.z),cam.data.lens]
    json.dump(j,open(f'{D}/{p}.json','w'));L_=list(range(f0,f1+1))
    if len(a)>5 and a[5]!='-':L_=[min(f1,round(fr(float(x)))) for x in a[5].split(',')]
    if len(a)>6:n,q=map(int,a[6].split('/'));L_=[f for f in L_ if f%n==q]
    for f in L_:
        o=f'{D}/{p}_{f:04d}.exr'
        if os.path.exists(o):continue
        sc.frame_set(f);sc.render.filepath=o+'.tmp.exr';bpy.ops.render.render(write_still=True);os.rename(o+'.tmp.exr',o)
