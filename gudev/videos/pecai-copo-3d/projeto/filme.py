# filme da Péçaí: blender -b -P filme.py -- prepara | render F0 F1 passo amostras
import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from t3 import *
import json
A=sys.argv[sys.argv.index('--')+1:]; NPZ=D+'/goo_npz'; F_TOPO=24; F_CALDA=26
QUEDA={'m1':106,'m2':113,'b2':121,'b1':129}; F_GRA=128; N=240; G=9.8/24/24
def fx(o,cam,f,v,i='LINEAR'):
    setattr(o,cam,v); o.keyframe_insert(cam,frame=f)
def linear(o):
    for c in o.animation_data.action.fcurves:
        for k in c.keyframe_points: k.interpolation='LINEAR'
def monta(w,h,s):
    sc=cena(w,h,s); copo_papel(); recheio(); ms=mats_granola(); t=topo_pronto(); P=dict(t=t)
    for k,o in dict(m1=morango('m1',True,1),m2=morango('m2',False,2),b1=banana('b1'),b2=banana('b2',3)).items(): poe(o,k); P[k]=o
    return sc,ms,P
def anima(P):
    t=P['t']; z0=t.location.z; s0=Vector(t.scale)
    for f in range(1,F_TOPO+16):
        q=F_TOPO-f
        if q>=0: z=z0+.5*G*q*q*1.0+G*3*q; k=1+.02*min(1,q/4)
        else: k=1-.13*math.exp(q/4.5)*math.cos(-q*.62-math.pi/2)*1.0; z=z0-(1-k)*.27
        t.location.z=z; t.keyframe_insert('location',frame=f); t.scale=(s0.x*(1+(1-k)*.45),s0.y*(1+(1-k)*.45),s0.z*k); t.keyframe_insert('scale',frame=f)
    linear(t)
    for n,L in QUEDA.items():
        o=P[n]; p=o.location.copy(); r=Vector(o.rotation_euler); gi=dict(m1=(.5,-.55,.35),m2=(-.6,.5,-.3),b1=(-.7,.4,.4),b2=(.6,-.45,-.3))[n]
        for f in range(1,L+17):
            q=L-f
            if q>=0: o.location=p+Vector((0,-.004*q,.5*G*q*q+G*5*q)); g=q/14.
            else: a=-q; am=math.exp(-a/3.2)*math.sin(a*.95); o.location=p+Vector((0,0,-.022*am)); g=.10*am
            o.rotation_euler=[r[i]+gi[i]*g for i in range(3)]; o.keyframe_insert('location',frame=f); o.keyframe_insert('rotation_euler',frame=f)
        linear(o)
def calda_f(f,m):
    i=f-F_CALDA
    if i<1: return None
    return liquido(NPZ+'/%04d.npz'%min(i,ULT),m)
ULT=max([int(x[:4]) for x in os.listdir(NPZ)])
if A[0]=='prepara':
    # física da granola: corpo rígido em cima do açaí, da calda e das frutas
    sc,ms,P=monta(200,350,1); m=mat_choc(); c=calda_f(150,m); obst=[P[k] for k in P]+[c]
    bm=bmesh.new(); dg=bpy.context.evaluated_depsgraph_get()
    for o in obst:
        me=o.evaluated_get(dg).to_mesh(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); bm.from_mesh(me)
    ob=novo('obst',bm); bpy.context.view_layer.objects.active=ob; r=ob.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=.014
    borda=torno('borda',[(raio(.05),.05),(RT,H),(RT+.055,H+.004),(RT+.055,H+.028),(RT,H+.028)],64); chao=bpy.data.objects['fundo']
    from mathutils.bvhtree import BVHTree
    from mathutils import Matrix
    from mathutils.kdtree import KDTree
    ob2=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); b2=bmesh.new(); b2.from_mesh(ob2); BV=BVHTree.FromBMesh(b2)
    rnd=random.Random(11); R2=random.Random(21); T0=json.load(open(D+'/granola0.json')); mesa=[k for k in T0 if T0[k][-1][2][3]<.3 and abs(T0[k][-1][0][3])<.95][:9]; print('mesa',len(mesa)); caidos=[]; tr={}; fora=0
    for i in range(58):
        g=granola('gr%d'%i,ms,300+i,rnd.choice((1,2,3,4,5))); rnd.uniform(0,1); rnd.random(); rnd.uniform(0,1); [rnd.uniform(0,6) for _ in range(3)]
        if str(i) in mesa: tr[i]=T0[str(i)]; continue
        VS=[v.co*.62 for v in g.data.vertices][::9]; f0=int(i/58*40); e0=[R2.uniform(0,6) for _ in range(3)]; w=[R2.uniform(-.09,.09) for _ in range(3)]; dx=R2.uniform(-.0015,.0015); ks=None; t=[]; z0=2.42
        if caidos:
            ks=KDTree(len(caidos)); [ks.insert(v,n) for n,v in enumerate(caidos)]; ks.balance()
        def pose(q): return Matrix.Translation((a+dx*q,c,z0-.045*q-.5*G*q*q))@Euler([e0[x]+w[x]*q for x in range(3)]).to_matrix().to_4x4()
        def toca(M):
            n=0
            for v in VS:
                p=M@v; l=BV.ray_cast(p+Vector((0,0,.0)),Vector((0,0,1)))
                h=BV.find_nearest(p)
                if h[3]<.05 and (p-h[0]).dot(h[1])<0: n+=1
                elif ks and ks.find(p)[2]<.011: n+=1
                if n>=4: return True
            return False
        for tent in range(40):
            a=R2.uniform(-.36,.36); c=R2.uniform(-.42,-.08); q=8.; cont=None
            while q<34:
                M=pose(q)
                if M.translation.z<1.95 and toca(M): cont=q; break
                q+=.4
            if cont is None: continue
            zc=pose(cont).translation.z; perto=sum(1 for v in caidos[::20] if (v-pose(cont).translation).length<.10)
            if zc<1.63 and zc>1.2 and perto<9: break
        if cont is None: fora+=1; cont=60
        Mf=pose(cont); 
        for f in range(1,95):
            qq=f-1-f0
            M=pose(min(qq,cont)) if qq>=0 else pose(0)
            if qq>cont: M=Matrix.Translation((0,0,-.004*(1-math.exp(-(qq-cont)/2))))@M
            t.append([list(x) for x in M])
        tr[i]=t
        if cont<60: caidos+=[Mf@v for v in VS]
    print('fora',fora)
    json.dump(tr,open(D+'/granola.json','w')); print('FICOU',sum(1 for v in tr.values() if v[-1][2][3]>1.1))
else:
    F0,F1,PA,S=map(int,A[1:5]); W=int(A[5]) if len(A)>5 else 540; OUT=D+'/'+(A[6] if len(A)>6 else 'q'); os.makedirs(OUT,exist_ok=True)
    sc,ms,P=monta(W,W*16//9,S); anima(P); m=mat_choc(); tr=json.load(open(D+'/granola.json')); rnd=random.Random(11); from mathutils import Matrix
    for i in range(58):
        n=rnd.choice((1,2,3,4,5)); [rnd.random() for _ in range(6)]
        pass
    rnd=random.Random(11); gs=[]
    for i in range(58):
        g=granola('gr%d'%i,ms,300+i,rnd.choice((1,2,3,4,5))); rnd.uniform(0,1); rnd.random(); rnd.uniform(0,1); [rnd.uniform(0,6) for _ in range(3)]
        g.rotation_mode='QUATERNION'; ant=None
        for f in range(F_GRA-1,min(N,F_GRA+93)+1):
            M=Matrix(tr[str(i)][min(93,max(0,f-F_GRA))]); l,q,s=M.decompose()
            fz=tr[str(i)][-1]; rr=math.hypot(fz[0][3],fz[1][3])
            if fz[2][3]<.3 and rr<RB+.17: l.x*=(RB+.17)/rr; l.y*=(RB+.17)/rr  # copo novo é mais largo embaixo
            if ant and ant.dot(q)<0: q.negate()
            ant=q.copy(); g.location=l; g.rotation_quaternion=q; g.scale=s; g.keyframe_insert('location',frame=f); g.keyframe_insert('rotation_quaternion',frame=f)
        g.scale=(.62,)*3; linear(g); gs.append(g)
    if os.environ.get('REAL'): import realismo; realismo.aplica(sc)
    sc.render.use_motion_blur=True; sc.render.motion_blur_shutter=.45; old=None
    for f in range(F0,F1+1,PA):
        out=OUT+'/%04d.png'%f
        if os.path.exists(out): continue
        if old: me=old.data; bpy.data.objects.remove(old); bpy.data.meshes.remove(me)
        old=calda_f(f,m)
        for i,g in enumerate(gs): g.hide_render=f<F_GRA
        sc.frame_set(f); sc.render.filepath=out; bpy.ops.render.render(write_still=True)
