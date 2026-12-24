# "ACORDA LÁ EM CIMA": blender -b -P cenas.py -- <plano> <pasta> W H amostras [quadros] [n/resto]
# batida b cai em 1,512 + 0,41958·b s. Loja com fundo transparente; o céu real entra no comp.py.
import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
import lib
CORTES=dict(S1=(-3.6,5),S2=(5,8.5),S3=(8.5,13),S4=(13,17),S5=(17,21),S6=(21,29),S7=(29,41),S8=(41,45),S9=(45,58.6))
def faixa(k):a,b=CORTES[k];return max(0,round(fr(a))),round(fr(b))-1
LAR=(1,.17,.025);QUENTE=(1,.60,.28)
def osc(b,s,f=.35,a=1):return a*noise.noise(Vector((b*f,s*5.1,2.2)))
def sobe(b,a,d,de,ate):                                   # sobe com mola curta
    x=(b-a)/d
    if x<=0:return de
    return ate+(de-ate)*math.exp(-4.2*x)*math.cos(5.0*x)
def porta(w,h,m,pai):
    v=[];f=[];n=int(h/.012)
    for i in range(n+1):
        z=h*i/n;y=.028*abs(math.sin(z/.085*math.pi));v+=[(-w/2,y,z),(w/2,y,z)]
    for i in range(n):f.append((2*i,2*i+1,2*i+3,2*i+2))
    o=obj(malha(v,f),m,True,pai);caixa((0,.0,.03),(w,.07,.09),mat((.25,.25,.26),.35,1),.01,o);return o
def pedra(rx,ry,h,seed,m,pai,tampa=None):
    """torrão arrancado: topo reto em z=0, pontas irregulares embaixo"""
    A,B=120,44;v=[];f=[]
    for j in range(B+1):
        q=j/B;rr=(1-q**1.9)**.75
        for i in range(A):
            a=2*math.pi*i/A;c,s=math.cos(a),math.sin(a);sq=(abs(c)**5+abs(s)**5)**(-1/5)      # quase retangular em cima, redondo embaixo
            k=L(sq,1.05,min(1,q*1.5));p=Vector((c*rx*rr*k,s*ry*rr*k,-h*q))
            d=noise.fractal(p*.55+Vector((seed*7,0,0)),1,2.1,6)*.95*min(1,q*7+.12)+noise.fractal(p*2.3+Vector((0,seed*3,0)),.9,2,5)*.26*min(1,q*9+.2)
            v.append((p.x*(1+d*.32),p.y*(1+d*.32),p.z-abs(d)*.55*min(1,q*4)-(.35*noise.noise(Vector((a*2.2,seed,1))) if q>.3 else 0)))
    for j in range(B):
        for i in range(A):a=j*A+i;b=j*A+(i+1)%A;f.append((a,a+A,b+A,b))
    return obj(malha(v,f),m,True,pai)
def cabo(ps,r,m,pai):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=3;s=c.splines.new('NURBS');s.points.add(len(ps)-1)
    for i,p in enumerate(ps):s.points[i].co=(*p,1)
    s.use_endpoint_u=True;c.materials.append(m);o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.parent=pai;return o
def toldo(w,cor,pai,z=2.86,prof=1.05):
    m=mat(cor,.75);cl_=mat((.86,.82,.74),.8);n=11
    for i in range(n):
        x0=-w/2+w*i/n;x1=x0+w/n;v=[];f=[]
        for k in range(9):
            q=k/8;y=-prof*q;zz=z-.42*q**1.25
            v+=[(x0,y-.02,zz),(x1,y-.02,zz)]
        for k in range(8):f.append((2*k,2*k+1,2*k+3,2*k+2))
        b=len(v);y=-prof-.02;zz=z-.42
        for k in range(9):a=math.pi*k/8;v.append((x0+(x1-x0)*k/8,y,zz-.16-.05*math.sin(a)))
        f.append((16,17)+tuple(range(b+8,b-1,-1)));o=obj(malha(v,f),m if i%2==0 else cl_,False,pai);o.modifiers.new('s','SOLIDIFY').thickness=.015
NOITE=False
def ilha(nome,parede,cor_t,tema='mercado',seed=1,det=True,torrao=True):
    """loja inteira num torrão de rua. origem = soleira da porta"""
    q=vazio();W,H,PR=5.0,4.15,3.7;w,h=3.1,2.62;t=.16
    pm=parede;esc=mat((.03,.03,.033),.45,.6);bri=pbr('brick_wall_10',1.7,cor=(.75,.62,.55));lj=pbr('concrete_wall_008',2.2,cor=(.62,.60,.57))
    lat=(W-w)/2
    for s in(-1,1):caixa((s*(w/2+lat/2),t/2,H/2),(lat,t,H),pm,.012,q)
    caixa((0,t/2,(H+h)/2),(w,t,H-h),pm,.012,q)
    for s in(-1,1):caixa((s*(W/2-t/2),PR/2+t/2,H/2-.01),(t,PR,H-.02),bri,.012,q)
    caixa((0,PR+t/2,H/2-.01),(W,t,H-.02),bri,.012,q);caixa((0,PR/2,H-.42),(W-.1,PR,.14),lj,0,q)
    for c,s in(((0,.02,H+.03),(W+.12,.26,.09)),((-W/2+.06,PR/2,H+.03),(.2,PR+.1,.085)),((W/2-.06,PR/2,H+.03),(.2,PR+.1,.085)),((0,PR+.05,H+.03),(W+.12,.26,.09))):caixa(c,s,lj,.012,q)
    [caixa((s*(w/2+lat/2),-.015,.16),(lat+.02,.03,.32),mat((.05,.05,.05),.4),.005,q) for s in(-1,1)]
    for s in(-1,1):caixa((s*w/2,.0,h/2),(.09,.14,h),esc,.012,q)
    # interior
    dn=mat((.42,.25,.13),.7);caixa((0,PR-.10,1.6),(W-.4,.04,3.2),dn,0,q);caixa((0,PR/2,.012),(W-.35,PR,.024),pbr('walnut_veneer',1.6,cor=(.8,.7,.6),rug=.6),0,q)
    for s in(-1,1):caixa((s*(W/2-.19),PR/2,1.6),(.03,PR,3.2),dn,0,q)
    caixa((0,PR/2,3.12),(W-.35,PR,.03),mat((.6,.5,.4),.8),0,q)
    caixa((.15,1.75,.52),(2.0,.55,1.04),pbr('walnut_veneer',1.2,cor=(.75,.55,.42),rug=.7),.02,q);caixa((.15,1.72,1.07),(2.14,.68,.06),mat((.82,.78,.72),.22,verniz=1),.012,q)
    def m_(n,loc,rot=0,esc=1,p=None):
        o=modelo(n,p,loc,rot,esc);o.parent=q;return o
    if tema=='barbearia':
        m_('BarberShopChair_01',(-.75,1.2,.02),2.7,1);m_('BarberShopChair_01',(.75,1.2,.02),3.5,1);m_('ornate_mirror_01',(-.8,PR-.2,1.25),0,1);m_('ornate_mirror_01',(.8,PR-.2,1.25),0,1)
    else:
        for x in(-1.25,.0,1.25):
            for k,z in enumerate((1.35,1.85,2.35)):
                caixa((x,PR-.28,z),(1.12,.30,.04),dn,.006,q);r=random.Random(seed*31+k+int(x*8))
                for i in range(7):
                    hh=r.uniform(.16,.34);cc=r.choice([(.75,.12,.03),(.85,.62,.2),(.12,.32,.26),(.82,.78,.7),(.25,.09,.05),(.9,.35,.08)])
                    cil((x-.46+i*.153,PR-.30,z+.02+hh/2),r.uniform(.04,.062),hh,mat(cc,.3,verniz=.7),20,q,bis=.008)
        if tema=='flores':
            for i in range(6):m_(('periwinkle_plant','flower_gazania','potted_plant_04')[i%3],(-.75+i*.33,1.65+.1*(i%2),1.1),i*1.3,(1.0,1.0,.8)[i%3])
        else:
            m_('wicker_basket_01',(-.45,1.62,1.1),.3,.9);m_('brass_pot_01',(.72,1.7,1.1),1,1)
            for i in range(9):m_('food_apple_01',(-.45+.09*math.cos(i*2.4)*(i%3),1.62+.07*math.sin(i*2.4)*(i%3),1.2+.02*(i%2)),i,1.1)
    lampm=emissor((1,.62,.28),6)
    for x in(-.75,.15,1.05):
        cil((x,1.45,2.42),.006,1.35,esc,8,q);cil((x,1.45,2.26),.15,.13,mat((.05,.05,.05),.3,1),32,q,r2=.05);bpy.ops.mesh.primitive_uv_sphere_add(radius=.062,location=(0,0,0));o=bpy.context.object;o.data.materials.append(lampm);o.parent=q;o.location=(x,1.45,2.16)
    li=luz('AREA',(0,1.5,3.0),0,QUENTE,2.4,(0,1.5,0),pai=q);lf=luz('AREA',(0,.45,2.3),0,(1,.58,.25),2.6,None,pai=q,tam_y=.5);lf.rotation_euler=(math.radians(58),0,0)
    d=porta(w,h+.05,pbr('metal_plate',1.4,cor=(.62,.62,.65),rug=.9,metal=.6),q);d.location=(0,.07,0)
    # letreiro em caixa + toldo
    caixa((0,-.05,3.52),(W-.35,.12,.66),mat((.018,.016,.016),.35,verniz=.6),.02,q);lm=emissor((1,.78,.52),5);tx=texto(nome,.44,lm,ext=.028,bis=.004,pai=q,esp=1.03);tx.location=(0,-.15,3.51);bpy.context.view_layer.update();tx.scale=(min(1,(W-.8)/max(.01,tx.dimensions.x)),)*3
    toldo(w+.5,cor_t,q)
    # calçada
    ca=pbr('concrete_pavers_02',2.0,cor=(.85,.83,.80));caixa((0,-1.05,-.06),(W+.5,2.1,.12),ca,.02,q);caixa((0,-2.2,-.09),(W+.5,.2,.18),lj,.03,q)
    if det:
        m_('potted_plant_02',(-2.0,-.42,0),.4,1.1);m_('potted_plant_02',(2.05,-.42,0),2.1,1.0);m_('standing_chalkboard_01',(1.75,-1.35,0),-.35,1);m_('round_wooden_table_01',(-1.75,-1.35,0),0,.72);m_('painted_wooden_chair_01',(-1.05,-1.45,0),-1.9,1);m_('street_lamp_01',(-2.45,-1.95,0),0,1.0);m_('fire_hydrant',(2.4,-1.95,0),.4,.9)
        lp=luz('POINT',(-2.45,-1.95,3.7),0,QUENTE,.12,pai=q)
        m_('exterior_aircon_unit',(W/2+.16,1.4,2.5),math.pi/2,1,['exterior_aircon_unit_clean'] if 0 else None)
    else:lp=luz('POINT',(-2.45,-1.95,3.7),0,QUENTE,.12,pai=q)
    # caixa d'água e antena
    az=mat((.03,.16,.42),.45);cil((1.2,2.4,H+.12),.62,1.0,az,48,q,r2=.74,bis=.03);cil((1.2,2.4,H+.68),.79,.12,az,48,q,r2=.5,bis=.03);cabo([(-1.5,2.6,H-.4),(-1.5,2.6,H+1.5)],.018,esc,q)
    for k in range(5):cabo([(-1.85+.03*k,2.6,H+.75+k*.16),(-1.15-.03*k,2.6,H+.75+k*.16)],.008,esc,q)
    if torrao:
        ro=pbr('rock_face_03',2.6,cor=(.95,.82,.72),normal=1.4);so=pbr('excavated_soil_wall',2.2,cor=(.80,.84,.86),normal=1.3)
        g=vazio((0,.75,-.12),q);pedra(3.05,3.15,3.5,seed,so,g);r=random.Random(seed)
        for i in range(16):
            a=r.uniform(0,6.28);k=r.uniform(.45,1.0);o=modelo(('rock_07','rock_09')[i%2],None,(2.75*math.cos(a)*k,.75+2.9*math.sin(a)*k,-r.uniform(.5,1.1)-2.0*(1-k)),r.uniform(0,6),1);o.parent=q;mx=max(1e-3,max((v.length for c in o.children for v in [c.dimensions]),default=1));e=r.uniform(.6,1.3)/mx;o.scale=(e,e,e)
        cano=mat((.32,.30,.28),.4,1);pvc=mat((.75,.72,.66),.4);fio=mat((.02,.02,.02),.5)
        for i in range(22):
            a=r.uniform(0,6.28);k=r.uniform(.15,.86);x,y=2.8*math.cos(a)*k,.75+2.8*math.sin(a)*k;z=-1.35-2.0*(1-k);n=r.uniform(.9,2.6);j=r.uniform(-.4,.4)
            cabo([(x*.8,y,z+.6),(x,y,z),(x+j*.4,y+j*.3,z-n*.5),(x+j,y-j*.4,z-n)],r.choice([.012,.018,.03]),r.choice([fio,fio,mat((.17,.09,.045),.9)]),q)
        for x,y,z,n in((-1.7,-1.6,-.55,1.5),(1.2,-1.75,-.8,1.1),(2.2,1.2,-1.0,1.4)):cabo([(x,y+.8,z),(x,y,z),(x,y,z-.05),(x,y,z-n)],.075,pvc if x<0 else cano,q)
        for i in range(2):o=modelo('root_cluster_0%d'%(i+1),None,(-1.0+2.1*i,-1.0,-1.6),i*2,1.4);o.parent=q;o.rotation_euler=(math.pi,0,i*2)
    return dict(q=q,porta=d,letra=lm,dentro=li,fora=lf,lamp=lampm,poste=lp,w=w)
def pro_ceu(giro=0,sol=5.5,frente=520,az=-.5,el=.24,az_f=.6):
    """sol nascendo atrás; preenchimento quente na frente"""
    mundo('qwantani_sunrise_puresky',.55,giro=giro);bpy.context.scene.render.film_transparent=True
    d=Vector((math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),math.sin(el)));s=luz('SUN',d*20,sol,(1,.62,.32),.03,(0,0,0));luz('AREA',(az_f*12,-13,7),frente*4,(1,.86,.74),9,(0,0,1));luz('AREA',(-9,-7,1),frente*1.2,(.62,.74,1),7,(0,0,1));luz('AREA',(0,-3,-9),frente*1.2,(1,.72,.50),9,(0,0,-1));return s
def aceso(s,k=1,ab=1):
    s['dentro'].data.energy=150*k;s['fora'].data.energy=170*k;s['poste'].data.energy=60*k;s['porta'].location.z=2.52*ab;s['porta'].scale.z=1-.93*ab
def entulho(n,b0,seed,alcance,m):
    r=random.Random(seed);bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1)
    for v in bm.verts:v.co*=1+.45*noise.noise(v.co*1.3+Vector((seed,0,0)))
    me=bpy.data.meshes.new('p');bm.to_mesh(me);bm.free()
    for i in range(n):
        e=r.uniform(.02,.10)*(2.4 if r.random()<.12 else 1);x,y=r.uniform(-3,3),r.uniform(-2.7,3.4)
        if r.random()<.5:y=-2.4+r.uniform(-.3,.3)
        v=Vector((r.uniform(-1.2,1.2)+x*.35,r.uniform(-1.5,.3),r.uniform(1.0,4.6)))*alcance;t0=b0+r.uniform(0,1.6);o=obj(me,m if not i else None,True);g=r.uniform(-4,4)
        def lc(b,x=x,y=y,v=v,t0=t0):
            t=max(0,(b-t0)*BT);return(x+v.x*t,y+v.y*t,max(-.6,-.12+v.z*t-3.2*t*t) if b>t0 else -1)
        mov(o,lc,lambda b,g=g,t0=t0:(g*(b-t0)*.3,g*(b-t0)*.4,g));o.scale=(e,e,e)
def noite(p):
    mundo('cobblestone_street_night',.26);lu=luz('SUN',(0,0,0),1.7,(.35,.55,1),.12);lu.rotation_euler=(.8,0,-.6)
    A_=pbr('asphalt_02',3.2,cor=(.5,.5,.55),molhado=1,normal=1.2);C_=pbr('concrete_wall_008',2.2,cor=(.46,.44,.43),molhado=.4);T_=pbr('painted_plaster_wall',1.8,cor=(.20,.19,.21));Z=mat((.004,.004,.005),1)
    # rua com buraco no formato do torrão
    X=2.95
    for s in(-1,1):plano((s*(X+15),-11,-.17),30,18,A_,rot=(0,0,0));caixa((s*(X+15),-1.05,-.11),(30,2.4,.22),C_,.03);caixa((s*(X+15.1),2.4,1.9),(30,4.8,3.9),T_,.02);caixa((s*(X+15.1),2.4,3.9),(30.1,5.0,.12),C_,.02)
    plano((0,-11.3,-.17),2*X,17.4,A_,rot=(0,0,0));caixa((0,4.4,1.9),(2*X+.4,.3,4.2),T_,0)
    for s in(-1,1):caixa((s*(X+.03),1,-1.7),(.06,7,3.2),pbr('excavated_soil_wall',2.2,cor=(.8,.66,.55)),0)
    caixa((0,-2.62,-1.75),(2*X,.06,3.1),pbr('excavated_soil_wall',2.2,cor=(.8,.66,.55)),0);plano((0,1,-3.2),6,8,Z,rot=(0,0,0))
    ch=pbr('metal_plate',1.4,cor=(.20,.22,.26),rug=.9,metal=.6)
    for x in(-6.1,-10.2,6.1,10.2):o=porta(2.6,2.5,ch,None);o.location=(x,-.06,0);caixa((x,-.1,2.62),(3.0,.18,.24),C_,.02)
    modelo('trashbag',None,(4.0,-.55,0),1,1);modelo('trashbag',None,(4.45,-.75,0),2.2,.8);modelo('metal_trash_can',None,(-4.0,-.6,0),0,1);modelo('street_lamp_02',None,(6.4,-1.9,0),0,1.1);luz('POINT',(6.4,-2.2,4.4),190,QUENTE,.15);modelo('utility_box_01',None,(3.6,-.35,0),0,1)
def cena(p):
    sc=bpy.context.scene
    rosa=lambda:pbr('painted_plaster_wall',1.8,cor=(.92,.72,.56))
    if p in('S1','S2'):
        noite(p);s=ilha('SUA LOJA',rosa(),(.86,.10,.02),torrao=p=='S2')
        ac=lambda b:(1 if b<-2.3 else (.5 if b<-1.95 and int(b*17)%3==0 else 0)) if b<0 else (1 if (b>1.1 or int(b*13)%3!=1) else .25)                                    # acende tremendo em b=0
        val(forca_de(s['letra']),'default_value',lambda b:7*ac(b)+.01);val(forca_de(s['lamp']),'default_value',lambda b:8*ac(b));val(s['poste'].data,'energy',lambda b:95*ac(b))
        ab=lambda b:max(0,1-P(b,-3.35,1.05)**2)+(.045*abs(math.sin((b+2.3)*7))*math.exp(-(b+2.3)*3.5) if b>-2.3 else 0) if b<0 else L(.10*out(P(b,0,.5)),1,io(P(b,2.6,2.0)))
        tre=lambda b:(.012*math.sin(b*41)*math.exp(-max(0,b)*.5) if 0<b<2.6 else .010*math.sin(b*47)*math.exp(-(b+2.3)*3) if -2.3<b<0 else 0)
        mov(s['porta'],lambda b:(tre(b),.07,2.52*ab(b)),None,lambda b:(1,1,1-.93*ab(b)))
        val(s['dentro'].data,'energy',lambda b:260*ac(b));val(s['fora'].data,'energy',lambda b:(150+600*math.exp(-abs(b)*.9)*(b>=0)+380*math.exp(-abs(b-4.2)))*ac(b)*min(1,.25+ab(b)))
        # luz laranja saindo das frestas do chão
        fe=lambda b:P(b,2.2,2.6)**2
        me=emissor((1,.30,.06),0)
        for c,t in(((0,-2.42,-.135),(5.9,.05,.02)),((-2.93,-1.1,-.02),(.05,2.6,.02)),((2.93,-1.1,-.02),(.05,2.6,.02))):caixa(c,t,me)
        val(forca_de(me),'default_value',lambda b:38*fe(b)*(1 if b<5 else 1.4));lb=luz('AREA',(0,.6,-2.9),0,(1,.36,.09),4,(0,.6,5));val(lb.data,'energy',lambda b:(300*fe(b) if b<5 else 2600+2200*P(b,5,2)))
        if p=='S1':
            tr=lambda b:.018*fe(b)
            camera(lambda b:(L(.9,0,io(P(b,-3.6,6)))+tr(b)*math.sin(b*37),L(-9.6,-6.6,P(b,-3.6,8.6)**1.2)-.3*math.exp(-abs(b)*3)*(b>0),L(.55,.95,P(b,-3.6,8))+(.05*math.sin(b*50)*math.exp(-(b+2.3)*4) if -2.3<b<0 else 0)+tr(b)*math.sin(b*29+1)),lambda b:(0,0,L(2.9,2.75,P(b,-3.6,8))),29,f=1.4)
            entulho(46,3.3,5,.32,pbr('concrete_wall_008',1.2,cor=(.6,.55,.5)))
        else:
            z=lambda b:.10*P(b,5,.25)+7.6*P(b,5.05,4.2)**2.1
            mov(s['q'],lambda b:(.03*math.sin(b*33)*math.exp(-(b-5)*.9),0,z(b)),lambda b:(.035*math.sin(b*1.7)*P(b,5,1.5),.05*math.sin(b*2.1+1)*P(b,5,1.5),-.10*P(b,5.4,3)))
            entulho(170,5,3,1.0,pbr('concrete_wall_008',1.2,cor=(.62,.56,.5)))
            camera(lambda b:(L(-3.4,-4.6,P(b,5,3.5))+.05*math.sin(b*39)*math.exp(-(b-5)*.8),L(-8.6,-9.6,P(b,5,3.5)),L(.45,.35,P(b,5,3.5))+.05*math.sin(b*31)*math.exp(-(b-5)*.8)),lambda b:(0,0,L(2.5,2.1+z(b)*.72,io(P(b,5,3.5)))),L(26,26,0),f=2.2)
        return
    if p=='S3':                                               # cidade lá embaixo; ela sobe na direção da câmera e entra na nuvem
        bpy.context.scene.render.film_transparent=True;mundo('cobblestone_street_night',.30);luz('SUN',(4,-6,20),1.6,(.42,.60,1),.1,(0,0,0));luz('AREA',(0,0,-14),2600,(1,.52,.2),12,(0,0,0));luz('AREA',(-8,-10,6),900,(.5,.66,1),6,(0,0,0))
        s=ilha('SUA LOJA',rosa(),(.86,.10,.02));aceso(s,1.25);s['poste'].data.energy=120
        mov(s['q'],lambda b:(L(-1.2,.5,P(b,8.5,4.5)),L(4,0,P(b,8.5,4)),L(-17,5.2,P(b,8.3,4.7)**1.35)),lambda b:(L(.10,-.04,P(b,8.5,4.5)),osc(b,3,.5,.22),L(-.75,.55,P(b,8.5,4.5))))
        camera(lambda b:(0,-13.5,10.5),lambda b:(0,0,L(-7.5,2.4,io(P(b,8.3,4.6)))),30,f=4);return
    if p in('S4','S5'):
        pro_ceu(giro=1.2);s=ilha('SUA LOJA',rosa(),(.86,.10,.02));aceso(s)
        if p=='S4':
            mov(s['q'],lambda b:(0,0,sobe(b,12.75,3.0,-9.5,0)),lambda b:(.05*math.exp(-(b-13)*.5)*math.sin(b*1.5),.03*math.sin(b*1.1),L(-.75,-.22,out(P(b,13,4)))))
            camera(lambda b:(0,L(-13.5,-17.0,out(P(b,13,4))),L(.6,2.4,out(P(b,13,4)))),lambda b:(0,0,L(2.4,2.1,P(b,13,4))),34,f=5.6)
        else:
            mov(s['q'],lambda b:(0,0,.12*math.sin(b*.8)),lambda b:(.012*math.sin(b*.9),.02*math.sin(b*.7),0))
            a=lambda b:L(-.86,.40,P(b,17,4)**.9);R=lambda b:L(8.6,7.0,P(b,17,4))
            camera(lambda b:(R(b)*math.sin(a(b)),-R(b)*math.cos(a(b)),L(.3,2.1,P(b,17,4))),lambda b:(0,0,1.55),28,f=2.8)
        return
    if p in('S6','S8'):
        pro_ceu(giro=1.2);am=pbr('painted_plaster_wall',1.8,cor=(.50,.68,.70));ve=pbr('painted_plaster_wall',1.8,cor=(.98,.80,.42));az=pbr('painted_plaster_wall',1.8,cor=(.86,.56,.50))
        s=ilha('SUA LOJA',rosa(),(.86,.10,.02));bb=ilha('BARBEARIA',am,(.03,.10,.20),'barbearia',2,False);fl=ilha('FLORICULTURA',az,(.05,.24,.12),'flores',3,False);la=ilha('LANCHONETE',ve,(.80,.42,.03),'lanche',4,False)
        for q in(s,bb,fl,la):aceso(q)
        if p=='S6':
            pos=((bb,21,(-7.2,9,-1.8),.42),(la,23,(7.4,13,1.6),-.38),(fl,25,(-5.2,25,4.2),.25))
            mov(s['q'],lambda b:(L(0,.6,P(b,21,8)),0,-1.2+.12*math.sin(b*.8)),lambda b:(0,.015*math.sin(b*.7),L(.10,-.18,P(b,21,8))))
            for o,t0,c,r in pos:mov(o['q'],lambda b,t0=t0,c=c:(c[0],c[1],sobe(b,t0-.3,2.6,-16,c[2])+.1*math.sin(b*.7+t0)),lambda b,t0=t0,r=r:(.08*math.exp(-max(0,b-t0)*.6)*math.sin(b*2),0,r+.7*math.exp(-max(0,b-t0)*.8)))
            camera(lambda b:(L(-.8,1.0,P(b,21,8)),L(-15.5,-20.5,io(P(b,21,8))),L(1.0,4.2,io(P(b,21,8)))),lambda b:(0,4,L(2.6,4.9,P(b,21,8))),30,f=8)
        else:                                                 # as lojas passam por cima da câmera
            for i,(o,x,y,z,r) in enumerate(((bb,-3.3,14,3.2,.3),(la,3.6,30,4.8,-.3),(fl,-3.8,46,3.0,.35),(s,.4,66,1.0,0))):mov(o['q'],lambda b,x=x,y=y,z=z:(x,y,z),lambda b,r=r,i=i:(.05*math.sin(b+i),.04*math.cos(b+i),r))
            Y=lambda b:-9+62*io(P(b,40.6,4.7))
            camera(lambda b:(.7*math.sin(P(b,41,4)*math.pi),Y(b)-7,L(1.1,.4,P(b,41,4))),lambda b:(0,Y(b)+9,L(2.7,1.4,P(b,41,4))),24,f=11,foco=lambda b:18,giro=lambda b:.10*math.sin(P(b,41,4)*2*math.pi))
        return
    if p=='S7':
        pro_ceu(giro=1.2,frente=300,az=.55);f0,f1=faixa(p)
        for i,n in enumerate(('katraka','andrade','pecai')):
            a=29+4*i;m=imagem(f'img/seq/{n}/0001.jpg',1.5,rug=.42,seq=(round(fr(a))-4,48,0));prin(m).inputs['Specular IOR Level'].default_value=.06;q=celular(30,m)
            e=vazio();q.parent=e;s=(-1)**i
            def lc(b,a=a,s=s):x=b-a;return(L(0,s*7.5,ent(P(b,a+3.55,.5))) if i<3 else 0,0,sobe(b,a-.25,1.5,-6.5,0)+.05*math.sin(b))
            def ro(b,a=a,s=s):x=b-a;return(-.05,0,s*(1.9*math.exp(-max(0,x+.25)*2.3)+.20-.10*x))
            mov(e,lc,ro)
            for o in q.children_recursive:
                o.hide_render=False
                for f in(f0-1,max(f0,round(fr(a))-3)):o.hide_render=f<max(f0,round(fr(a))-3);o.keyframe_insert('hide_render',frame=f)
                if i<2:o.hide_render=True;o.keyframe_insert('hide_render',frame=round(fr(a+4))+1)
        camera(lambda b:(0,-7.1+.45*((b-29)%4)/4,0),lambda b:(0,0,.32),35,f=5.6);return
    if p=='S9':
        pro_ceu(giro=1.2,sol=3.4,frente=170);R=json.load(open(AQ+'img/contornos.json'));W_,H=R['W'],R['H'];k=8.5/W_
        q=vazio();of=mat((.78,.74,.68),.35,verniz=.4);lj=mat((1,.13,.015),.25,verniz=.6,emit=(1,.12,.015),forca=.12)
        for cs,m in((R['claro'],of),(R['laranja'],lj)):
            c=bpy.data.curves.new('l','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=.42;c.bevel_depth=.03;c.bevel_resolution=3
            for a in cs:
                s=c.splines.new('POLY');s.points.add(len(a)-1);s.use_cyclic_u=True
                for i,(x,y) in enumerate(a):s.points[i].co=((x-W_/2)*k,-(y-H/2)*k,0,1)
            c.materials.append(m);o=bpy.data.objects.new('l',c);bpy.context.collection.objects.link(o);o.parent=q;o.rotation_euler=(math.pi/2,0,0)
        val(prin(lj).inputs['Emission Strength'],'default_value',lambda b:.12+(1.1*math.exp(-max(0,b-50.6)*.5)+.5 if b>=50.6 else 0))
        mov(q,lambda b:(0,0,sobe(b,44.7,3.2,-8,0)+.05*math.sin(b*.7)),lambda b:(0,0,L(-.55,-.03,out(P(b,45,7)))))
        s=ilha('SUA LOJA',pbr('painted_plaster_wall',1.8,cor=(.92,.72,.56)),(.86,.10,.02));aceso(s)
        mov(s['q'],lambda b:(L(2.0,1.7,P(b,45,8)),L(7,9,P(b,45,8)),sobe(b,45.6,4,-16,5.6)+.15*math.sin(b*.6)),lambda b:(.02*math.sin(b*.7),0,L(-.55,-.28,P(b,45,10))))
        camera(lambda b:(L(-1.6,0,out(P(b,45,7))),L(-12.5,-19.5,out(P(b,45,6)))-.10*P(b,51,8),L(-.6,1.3,out(P(b,45,6)))),lambda b:(0,0,L(.4,1.9,P(b,45,6))),36,f=8)
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:];p,D=a[0],a[1];sc=inicia(int(a[2]),int(a[3]),int(a[4]));sc.render.image_settings.color_mode='RGBA';cena(p);f0,f1=faixa(p);assa(f0,f1);os.makedirs(D,exist_ok=True)
    cam=sc.camera;j={}
    for f in range(f0,f1+1):
        sc.frame_set(f);d=cam.matrix_world.to_quaternion()@Vector((0,0,-1));u=cam.matrix_world.to_quaternion()@Vector((1,0,0));j[f]=[math.asin(d.z),math.atan2(d.x,d.y),math.asin(u.z),cam.data.lens]
    json.dump(j,open(f'{D}/{p}.json','w'))
    L_=list(range(f0,f1+1))
    if len(a)>5 and a[5]!='-':L_=[round(fr(float(x))) for x in a[5].split(',')]
    if len(a)>6:n,q=map(int,a[6].split('/'));L_=[f for f in L_ if f%n==q]
    for f in L_:
        o=f'{D}/{p}_{f:04d}.exr'
        if os.path.exists(o):continue
        sc.frame_set(f);sc.render.filepath=o+'.tmp.exr';bpy.ops.render.render(write_still=True);os.rename(o+'.tmp.exr',o)
