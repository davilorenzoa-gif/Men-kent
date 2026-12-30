# "A Coreia fez uma música" — comercial da Péçaí. blender -b -P clipe.py -- PLANO F0 F1 PASSO AMOSTRAS LARGURA PASTA
# 30 q/s, 150 bpm: 12 quadros = 1 batida, 48 = 1 compasso. Música entra em 14,04 s do trecho oficial.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from t3 import *
from mathutils import Matrix
from mathutils.bvhtree import BVHTree
A=sys.argv[sys.argv.index('--')+1:]; PL=A[0]; F0,F1,PASSO,SAMP,LARG=map(int,A[1:6]); PASTA=A[6]
TAU=math.tau
def lim(x): return max(0.,min(1.,x))
def suave(x): x=lim(x); return x*x*(3-2*x)
def sai(x,p=3): return 1-(1-lim(x))**p
def entra(x,p=3): return lim(x)**p
def mix(a,b,u): return a+(b-a)*u
ROXO=((.055,.004,.07),(1,.10,.75),85); ROSA=((.50,.012,.13),(1,.16,.42),60); LIMA=((.30,.52,.035),(.75,1,.22),55); VERM=((.55,.012,.012),(1,.13,.08),60); AMAR=((.80,.42,.02),(1,.70,.14),50)
sc=cena(LARG,LARG*16//9,SAMP); sc.render.fps=30; sc.render.use_motion_blur=True; sc.render.motion_blur_shutter=.55; cam=sc.camera
def fundo(c):
    for n in('fundo','parede'): bpy.data.materials[n].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*c[0],1)
    l=bpy.data.objects['clarao'].data; l.color=c[1]; l.energy=c[2]
    bpy.data.materials['fundo'].node_tree.nodes['Principled BSDF'].inputs['Specular Tint'].default_value=(*[max(.04,x*x)*.8 for x in c[1]],1)
bpy.data.objects['fundo'].scale=(3,1,1)
giro=bpy.data.objects.new('giro',None); sc.collection.objects.link(giro)
def filho(o): o.parent=giro; return o
# ---- peças
ms=mats_granola()
for m in ms: # tostado claro nesta luz
    for n in m.node_tree.nodes:
        if n.type=='MAP_RANGE': n.inputs['To Min'].default_value=.95; n.inputs['To Max'].default_value=1.9
bpy.data.materials['fundo'].node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.07
for n in('contraE','contraD'): bpy.data.objects[n].data.energy*=.55 # senão vira contorno branco em volta do copo
ex=SEMC=bpy.data.collections.new('sem_chao'); ex.objects.link(bpy.data.objects['fundo']); ex.collection_objects[0].light_linking.link_state='EXCLUDE'
for n in('contraE','contraD'): bpy.data.objects[n].light_linking.receiver_collection=ex # o reflexo delas deixava a mesa cinza
COPO={k:[filho(o) for o in copo_papel(k)] for k in 'PMG'}; TP=filho(tampo())
T=filho(topo_pronto()); mc=mat_choc(); BR=luz_choc(sc,.6 if PL=='A' else 1.)
if PL=='A': mc.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.12; mc.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=.34 # de perto a luz principal cobre a calda de cinza
def choc(arq): o=liquido(arq,mc); BR.objects.link(o); return o
CALS={k:filho(choc(D+'/calda_%s.npz'%k)) for k in 'PMG'}; CAL=CALS['G']; FR={}
TAMANHO=dict(C1='P',C2='M').get(PL,'G'); DZ=OFF[TAMANHO] # quanto o copo menor desce pra ficar no chão
for k in 'PMG':
    for o in COPO[k]+[CALS[k]]: o.hide_render=k!=TAMANHO
POSE.update(m1=((-.27,-.10,1.60),(-.22,-.46,.30),.37),m2=((-.02,.07,1.70),(-.25,.16,-.35),.35),b2=((.21,.03,1.63),(1.10,.16,-.12),.30),b1=((.32,-.17,1.50),(.92,.30,.12),.31))
for k,o in dict(m1=morango('m1',True,1),m2=morango('m2',False,2),b1=banana('b1'),b2=banana('b2',3)).items(): poe(o,k); FR[k]=filho(o)
# granola: pedaços soltos, apoiados por raio de cima
bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); bm=bmesh.new()
for o in [T,CAL]+list(FR.values()):
    me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); bm.from_mesh(me)
BV=BVHTree.FromBMesh(bm); bf=bmesh.new()
for o in FR.values(): me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); bf.from_mesh(me)
BF=BVHTree.FromBMesh(bf); rnd=random.Random(8); GR=[]; pos=[]
while len(GR)<48:
    a=rnd.uniform(0,TAU); r=.46*rnd.random()**.6; x,y=r*math.cos(a),r*math.sin(a)*.95; h=BV.ray_cast(Vector((x,y,3)),Vector((0,0,-1)))
    if h[0] is None or h[0].z<1.16 or h[0].z>1.66 or h[1].z<.25: continue
    p=h[0]+h[1]*.012; q=BF.find_nearest(h[0])
    if q[3]<.05: continue # nada em cima da fruta
    if sum((p-q).length<.085 for q in pos)>=2: continue
    pos.append(p); i=len(GR); g=filho(granola('g%d'%i,ms,500+i,rnd.choice((1,1,2,2,3,4)))); g.scale=(rnd.uniform(.60,.84),)*3; g.location=p; g.rotation_euler=(h[1].to_track_quat('Z','Y')@Euler((rnd.uniform(-.5,.5),rnd.uniform(-.5,.5),rnd.uniform(0,6))).to_quaternion()).to_euler(); GR.append(g)
HERO={o:(o.location.copy(),o.rotation_euler.copy(),o.scale.copy()) for o in [T]+list(FR.values())+GR}
def chave(o,f,**k):
    for c,v in k.items(): setattr(o,c,v); o.keyframe_insert(c,frame=f)
def lineariza():
    for a in bpy.data.actions:
        for c in a.fcurves:
            for k in c.keyframe_points: k.interpolation='LINEAR'
def camera(f,loc,alvo,lens=85,fstop=1.2,foco=None,rol=0):
    loc=Vector(loc); alvo=Vector(alvo); q=(alvo-loc).to_track_quat('-Z','Y')@Euler((0,0,rol)).to_quaternion()
    if 'ant' in camera.__dict__ and camera.ant.dot(q)<0: q.negate()
    camera.ant=q.copy(); cam.rotation_mode='QUATERNION'; chave(cam,f,location=loc,rotation_quaternion=q)
    d=cam.data; d.lens=lens; d.keyframe_insert('lens',frame=f); d.dof.aperture_fstop=fstop; d.dof.keyframe_insert('aperture_fstop',frame=f); d.dof.focus_distance=foco or (alvo-loc).length; d.dof.keyframe_insert('focus_distance',frame=f)
def texto(s,larg,loc,cor,forca=1.,alt=1.35):
    c=bpy.data.curves.new('tx','FONT'); c.font=bpy.data.fonts.load(D+'/Black.ttf',check_existing=True); c.body=s; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=.0; o=bpy.data.objects.new('tx',c); sc.collection.objects.link(o)
    m=bpy.data.materials.new('tx'); m.use_nodes=True; nt=m.node_tree; e=nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(*cor,1); e.inputs[1].default_value=forca; nt.links.new(e.outputs[0],nt.nodes['Material Output'].inputs[0]); c.materials.append(m)
    bpy.context.view_layer.update(); k=larg/o.dimensions.x; o.scale=(k,k,k); o['e']=alt; o.location=loc; o.rotation_euler=(math.pi/2,0,0); o.visible_shadow=False; o.visible_diffuse=False; return o
VAR={} # malhas que trocam por quadro
def some(o,v=True): o.hide_render=v
def balanco(q,am=.12): return am*math.exp(-q/5.)*math.cos(q*.72) if q>=0 else 0.
def copo_jeito(f,ang,s=0,z=0,x=0): chave(giro,f,rotation_euler=(0,0,ang),scale=(1+s*.5,1+s*.5,1-s),location=(x,0,z-DZ*(1-s)))
R=range(F0-2,F1+3)
def rain(n,seed,fun,esc,faixa):
    # cópias leves de morango/banana/granola soltas no espaço
    r=random.Random(seed); out=[]
    for i in range(n):
        src=fun[i%len(fun)]; o=bpy.data.objects.new('ch%d'%i,src.data); sc.collection.objects.link(o); k=src.scale.x*r.uniform(*esc); o.scale=(k,)*3; out.append((o,Vector([r.uniform(*faixa[q]) for q in range(3)]),Vector([r.uniform(0,6) for _ in range(3)]),Vector([r.uniform(-1,1) for _ in range(3)])))
    return out
def colecoes():
    C={}; giro.rotation_euler=(0,0,0); com=[T,TP]+list(FR.values())+GR
    for k in 'PMG':
        c=C[k]=bpy.data.collections.new('um'+k); c.instance_offset=(0,0,OFF[k])
        for o in com+COPO[k]+[CALS[k]]: c.objects.link(o); o.hide_render=False
    for o in com+[x for k in 'PMG' for x in COPO[k]+[CALS[k]]]: sc.collection.objects.unlink(o); o.parent=None
    return C
def inst(C,k,n):
    o=bpy.data.objects.new(n,None); o.instance_type='COLLECTION'; o.instance_collection=C[k]; sc.collection.objects.link(o); return o
FILA=[('P',-.78,-.38),('M',.02,.02),('G',.82,.42)] # P na frente: a letra de cada copo fica do lado direito e ninguém cobre
if PL=='A':
    fundo(ROXO); some(CAL); some(TP); EXR=[[3.265, 2.22, 3.624], [0.393, 0.079, 5.025], [1.406, 5.974, 2.822], [2.858, 3.834, 0.904], [5.208, 3.139, 4.448], [0.384, 4.549, 3.547]]
    DRV=[((0.933, -0.601, 0.787), 0.515), ((-0.07, -0.554, 0.659), 3.693), ((0.284, 0.523, 0.743), 2.076), ((0.206, -0.109, -0.778), 5.012), ((0.189, 0.63, -0.588), 3.235), ((-0.072, 0.456, -0.846), 2.077), ((-0.031, -0.857, 0.105), 4.412), ((-0.154, 0.297, 0.212), 1.285), ((-0.299, 0.991, -0.33), 2.585), ((-0.832, -0.564, -0.669), 5.586), ((0.453, 0.749, 0.973), 3.673)] # deriva das frutas (escolhida: o corte do morango fica fora do reflexo)
    fita=filho(choc(D+'/fita.npz')); r=random.Random(3); EX={}
    EX[T]=(Vector((0,0,1.86)),(.05,.06,.4)); EX[FR['m1']]=(Vector((-.40,-.34,3.02)),(-.22,-.30,.10)); EX[FR['m2']]=(Vector((.10,.36,3.38)),(-.3,.5,-.5)); EX[FR['b1']]=(Vector((.50,-.32,2.92)),(1.28,.25,.35)); EX[FR['b2']]=(Vector((-.30,.42,2.72)),(.9,.4,.8))
    ex=[]
    for i,(k,p) in enumerate([('b1',(.42,.40,3.30)),('m2',(.62,.10,2.45)),('m1',(-.72,.20,2.40)),('b2',(-.62,-.30,3.52)),('b1',(.05,-.62,3.62)),('m2',(-.10,-.15,3.86))]): # extras somem no copo no impacto
        o=filho(bpy.data.objects.new('ex%d'%i,FR[k].data)); sc.collection.objects.link(o); o.scale=FR[k].scale*r.uniform(.72,.95); ex.append(o); HERO[o]=(Vector((.12*math.cos(i),.12*math.sin(i),1.28)),Euler((0,0,0)),o.scale*.8); EX[o]=(Vector(p),EXR[i])
    GR2=[]
    for i in range(60):
        o=filho(bpy.data.objects.new('gx%d'%i,GR[i%48].data)); sc.collection.objects.link(o); o.scale=GR[i%48].scale*r.uniform(.6,1.1); GR2.append(o); HERO[o]=(Vector((0,0,1.3)),Euler((0,0,0)),o.scale*.5)
    pool=[granola('fl%d'%i,ms,900+i,1 if i%5 else 2) for i in range(20)]
    for i,o in enumerate(GR+GR2): o.data=pool[i%20].data
    for o in pool: some(o)
    CLOSE=[(EX[FR['m1']][0],-11.,Vector((.02,-2.1,.10))),(EX[FR['b1']][0],1.,Vector((-.25,-2.1,.42)))]
    def tampa(p): # está entre a câmera e a fruta do close?
        for a,g,d in CLOSE:
            d=Matrix.Rotation(math.radians(-g),3,'Z')@d; x=max(0,min(1,(p-a).dot(d)/d.length_squared))
            if (p-a-d*x).length<.42-.2*x: return True
    for o in GR+GR2:
        while 1:
            a=r.uniform(0,TAU); rr=r.uniform(.45,1.35); p=Vector((rr*math.cos(a),rr*math.sin(a),r.uniform(1.25,4.0)))
            if all((p-EX[FR[k]][0]).length>.33 for k in FR) and not tampa(p): break
        EX[o]=(p,[r.uniform(0,6) for _ in range(3)])
    DR={o:(Vector([r.uniform(-1,1) for _ in range(3)]),r.uniform(0,6)) for o in EX}; h0=fita.location.copy()
    for o,(v,ph) in zip(EX,DRV): DR[o]=(Vector(v),ph)
    GP=lambda f: math.radians(-20+f*.30) if f<119 else math.radians(mix(-20+119*.30,360,suave((f-119)/40)))
    def onde(o,f):
        p,rot=EX[o]; v,ph=DR[o]; p=p+Vector((0,0,.018*math.sin(f/22+ph))); rot=Vector(rot)+v*.010*f
        if o is FR['m1']: # gancho: voa da lente e freia
            u=sai((f+3)/12,3); p=p+Vector((.10,-1.02,-.05))*(1-u); rot=rot+Vector((0,1.5,0))*(1-u)
        return p,rot
    for f in R:
        ang=GP(f); u=entra((f-162)/6,2.4); inch=.07*suave((f-155)/7); copo_jeito(f,ang)
        for o in EX:
            p,rot=onde(o,f); h=HERO[o]; q=p+(p-Vector((0,0,1.6)))*inch; chave(o,f,location=q.lerp(h[0],u),rotation_euler=[mix(rot[i],h[1][i],u) for i in range(3)],scale=(o.scale if f==R[0] else Vector(h[2]) if o in HERO else o.scale))
        k=1-.45*u; chave(fita,f,location=(0,0,mix(0,1.0,u)+2.2*inch*.3),scale=(k,k,mix(1,.25,u)))
        W=lambda o:(Matrix.Rotation(ang,3,'Z')@onde(o,f)[0])
        rot=Matrix.Rotation(ang,3,'Z'); a=W(FR['m1']) if f>9 else rot@EX[FR['m1']][0]; b=W(FR['b1']); c=rot@Vector((.02,-.50,2.42)); g=Vector((0,0,1.92))
        s1=(a+Vector((.02,-2.25+f*.006,.10)),a+Vector((-.03,0,-.03)),1.0); s2=(b+Vector((-.25,-2.1+(f-48)*.005,.42)),b+Vector((-.05,0,.02)),1.0); s3=(c+Vector((.35,-2.2,.10)),c,1.0); s4=(g+Vector((0,-10.6+1.0*suave((f-124)/40),.55)),g,1.4)
        S=[s1,s2,s3,s4]; w=[suave((f-46)/5),suave((f-94)/5),sai((f-119)/16,2.6) if f>119 else 0]; p,t,fs=S[0]
        for v,n in zip(w,S[1:]): p,t,fs=p.lerp(n[0],v),t.lerp(n[1],v),mix(fs,n[2],v)
        camera(f,p,t,85,fs)
elif PL=='B':
    fundo(ROSA); ac=[]; r=random.Random(5)
    ga=mat_acai(); esf=bmesh.new(); bmesh.ops.create_icosphere(esf,subdivisions=3,radius=1); go=novo('gota',esf,ga); some(go)
    for i in range(46):
        o=bpy.data.objects.new('ga%d'%i,go.data); sc.collection.objects.link(o); a=r.uniform(0,TAU); fo=r.uniform(.7,1.5); ac.append((o,Vector((math.cos(a)*1.1*fo,math.sin(a)*1.1*fo,r.uniform(1.8,4.2))),r.uniform(.008,.032),r.uniform(0,6)))
    gv=[(o,Vector((math.cos(a:=r.uniform(0,TAU))*r.uniform(.6,1.7),math.sin(a)*r.uniform(.6,1.7),r.uniform(1.5,4)))) for o in [bpy.data.objects.new('gv%d'%i,GR[i].data) for i in range(34)]]
    for o,_ in gv: sc.collection.objects.link(o); o.scale=(.5,)*3
    from liquidos_tempo import tempo
    for f in R:
        q=f-168; s=balanco(q,.17); copo_jeito(f,0,s); Tt=tempo(max(q,0)); g=Vector((0,0,-2.1))*Tt*Tt
        for o,v,t,ph in ac: chave(o,f,location=Vector((0,0,1.35))+Vector((v.x,v.y,0)).normalized()*.35+v*Tt+g,scale=(t,t,t*1.35),rotation_euler=(v.y*.3,v.x*.3,ph))
        for o,v in gv: chave(o,f,location=Vector((0,0,1.4))+Vector((v.x,v.y,0)).normalized()*.3+v*Tt+g,rotation_euler=(v.x+Tt*9,v.y+Tt*7,v.z))
        tr=.05*math.exp(-max(q,0)/4) if q>=0 else 0; z=sai(q/7,3); u=suave((q-6)/42)
        camera(f,(mix(-.9,.9,u)+tr*math.sin(q*2.7),mix(-5.4,-7.9,z)+.7*u,mix(1.3,2.0,z)+tr*math.cos(q*3.9)),(0,0,mix(1.2,1.36,z)),85,1.6,rol=tr*.8*math.sin(q*3.1))
    VAR['coroa']=lambda f:D+'/coroa_sim/%03d.npz'%max(0,min(48,f-168))
elif PL in('C1','C2','C3','C4'):
    ini=dict(C1=216,C2=240,C3=264,C4=288)[PL]; fundo(dict(C1=LIMA,C2=VERM,C3=AMAR,C4=ROXO)[PL]); CL=(1,.97,.90)
    fl=dict(C1=lambda:rain(9,2,[FR['b1'],FR['m1'],FR['b2'],FR['m2']],(.7,1),((-1.25,1.25),(.5,1.3),(.2,1.55))),C2=lambda:rain(11,4,[FR['m1']],(.8,1.2),((-1.3,1.3),(-.2,1.4),(.3,2.0))),C3=lambda:rain(12,9,[FR['b1'],FR['b2']],(.8,1.2),((-1.0,1.0),(.25,1.2),(.2,2.0))),C4=list)[PL]()
    if PL=='C1': tx=texto('A GENTE',1.36,(0,1.55,1.86),(.055,.0,.05),1.,1.9)
    if PL=='C2': tx=texto('FEZ',1.62,(.10,1.55,2.70),CL,1.3)
    if PL=='C3': tx=texto('O',1.05,(-.10,1.55,2.02),(.055,.0,.05),1.,1.25)
    if PL=='C4': tx=texto('AÇAÍ',2.72,(0,1.55,2.96),(.42,1,.01),1.2,1.6)
    e0=tx.scale.x
    if PL=='C4':
        C=colecoes(); L=[(inst(C,k,'c'+k),x,y,i*4) for i,(k,x,y) in enumerate(FILA)]
    for f in R:
        q=f-ini; e=sai(q/11,4); s=balanco(q,.13)
        copo_jeito(f,{'C1':-4.6,'C2':3.9,'C3':-3.6,'C4':5.2}[PL]*(1-e)*1.0+{'C1':-.05,'C2':-.34,'C3':-.36,'C4':0}[PL]*(1+q*.02),s)
        if PL=='C4':
            for o,x,y,at in L: v=sai((q-at)/9,4); w=q-at; chave(o,f,location=(x,y,(0 if w>=0 else -6)+.42*max(0,math.sin(math.pi*lim(w/7)))),rotation_euler=(0,0,3.4*(1-v)-.16),scale=(1+balanco(w-7,.12)*.5,)*2+(1-balanco(w-7,.12),))
        k=e0*(mix(.6,1,sai(q/6,3))+.0016*q); chave(tx,f,scale=(k,k*tx['e'],k))
        for o,p,r0,v in fl: chave(o,f,location=p+Vector((0,0,-.011*q+(1-sai(q/7,3))*1.2)),rotation_euler=r0+v*(.02*q+1.4*e))
        d=.012*q; z=1-sai(q/5,3)
        if PL=='C1': camera(f,(0,-5.5+d-z*1.1,1.50),(0,0,.98),85,1.5)
        if PL=='C2': camera(f,(-.35,-3.9+d-z,.42),(0,0,1.22),50,1.4)
        if PL=='C3': camera(f,(.25,-6.5+d-z,2.05),(0,.0,1.22),85,1.6)
        if PL=='C4': camera(f,(0,-12.5+d*2-z*1.6,2.10),(0,0,1.40),85,2.2)
elif PL in('D1','D2'):
    sc.render.motion_blur_shutter=.35; ini=312 if PL=='D1' else 360; fundo(ROXO if PL=='D1' else LIMA)
    C=colecoes()
    L=[]
    for j in range(-2,8 if PL=='D1' else 6):
        for i in range(-6,7):
            x=(i+(j%2)*.5)*1.32; y=j*1.2
            if PL=='D2' and j<0: continue
            o=inst(C,'PMG'[(i+2*j+j*j//3)%3],'c%d_%d'%(i,j)); L.append((o,x,y,i,j))
    fu=bpy.data.objects['fundo']; fu.scale=(4,3,2.4); bpy.data.objects['clarao'].location.y=10.; bpy.data.objects['clarao'].data.energy*=5; bpy.data.objects['clarao'].data.size=3; bpy.data.objects['clarao'].data.size_y=2
    for n,k in(('chave',2.6),('contraE',2.4),('contraD',2.4),('enche',3.)): 
        l=bpy.data.objects[n]; l.location=l.location*2.1+Vector((0,2.2,1.5)); l.data.energy*=k*2.2; l.data.size*=2.6; l.data.size_y*=2.2; l.rotation_euler=(Vector((0,2.2,1))-l.location).to_track_quat('-Z','Y').to_euler()
    for f in R:
        q=f-ini
        for o,x,y,i,j in L:
            at=(math.hypot(x,y)*1.5 if PL=='D1' else (abs(i+(j%2)*.5)%2>.9)*12+j*1.0); p=((q-at)%24)/24 if PL=='D2' else ((q-at)%12)/12; am=(.42 if PL=='D1' else .75)*(1 if q>=at-0 else 0); z=am*4*p*(1-p); lado=1 if (i+j)%2 else -1; pr=.13*max(0,1-min(p,1-p)/.13) if am else 0
            chave(o,f,location=(x,y,z),scale=(1+pr*.5,1+pr*.5,1-pr),rotation_euler=(0,lado*.10*math.sin(TAU*p),lado*.35*math.sin(math.pi*(q/12))))
        if PL=='D1': u=sai(q/26,3); camera(f,(mix(0,-1.3,u),mix(-4.4,-8.6,u),mix(1.7,6.6,u)-q*.006),(0,mix(0,1.6,u),mix(1.05,.55,u)),mix(80,58,u),2.4)
        else: camera(f,(mix(1.4,-1.4,suave(q/48)),-7.6+q*.02,1.0),(mix(.25,-.25,suave(q/48)),0,1.32),62,2.)
elif PL=='E':
    fundo(ROXO); r=random.Random(6); cai=[(o,Vector((r.uniform(-1.3,1.3),r.uniform(-1.4,1.3),r.uniform(.4,5.2))),[r.uniform(0,6) for _ in range(3)],r.uniform(.6,1.2)) for o in [bpy.data.objects.new('gc_%d'%i,GR[i%48].data) for i in range(40)]]
    for o,*_ in cai: sc.collection.objects.link(o); o.scale=(.5,)*3
    C=colecoes(); L=[(inst(C,k,'c'+k),x,y,4+4*i) for i,(k,x,y) in enumerate(FILA)]
    for f in R:
        q=f-408
        for o,x,y,at in L: qd=at-q; z=.030*qd*qd+.30*qd if qd>0 else 0; b=balanco(q-at,.16); chave(o,f,location=(x,y,z),rotation_euler=(0,0,-4.2*(1-sai((q-at+5)/14,3))-.16+.06*math.sin((q+at*5)/26)),scale=(1+b*.5,1+b*.5,1-b))
        for o,p,r0,v in cai: chave(o,f,location=p-Vector((0,0,.030*v*q)),rotation_euler=(r0[0]+.05*q*v,r0[1]+.04*q,r0[2]))
        b=.05*math.exp(-max(0,f-450)/4)*(f>=450); camera(f,(0,-12.5+.009*q+b*3,2.35),(0,0,1.36),85,2.2)
lineariza(); os.makedirs(PASTA,exist_ok=True); tmp=None
for f in range(F0,F1+1,PASSO):
    arq=f'{PASTA}/{f:04d}.png'
    if os.path.exists(arq): continue
    for k,fn in VAR.items():
        if tmp: me=tmp.data; bpy.data.objects.remove(tmp); bpy.data.meshes.remove(me)
        tmp=choc(fn(f))
    if PL=='C4': sc.render.use_motion_blur=f not in(288,292,296) # quadro em que o copo aparece: com borrão ficava meio transparente
    if PL=='E': sc.render.motion_blur_shutter=.18 if f<424 else .55 # queda rápida: borrão longo deixava o copo preto com cara de plástico
    if PL=='A' and f>=120 and fita.name not in SEMC.objects: # de longe as contraluzes pintam a ponta da fita de branco, parece papel
        SEMC.objects.link(fita)
        for c in SEMC.collection_objects: c.light_linking.link_state='EXCLUDE'
    sc.frame_set(f); sc.render.filepath=os.path.abspath(arq); bpy.ops.render.render(write_still=True)
