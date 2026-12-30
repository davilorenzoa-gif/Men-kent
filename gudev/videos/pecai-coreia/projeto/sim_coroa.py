# respingo com o simulador de fluido do Blender (Mantaflow). blender -b -P sim.py -- RES QUADROS PASTA [VEL] [VISC]
import json,bpy,sys,os,math,time,bmesh
A=sys.argv[sys.argv.index('--')+1:]; RES,NF=int(A[0]),int(A[1]); OUT=os.path.abspath(A[2]); VEL=float(A[3]) if len(A)>3 else 6.; VISC=float(A[4]) if len(A)>4 else 0
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.fps=30; sc.frame_start,sc.frame_end=1,NF; sc.gravity=(0,0,-9.81)
def ob(n,fn):
    bm=bmesh.new(); fn(bm); me=bpy.data.meshes.new(n); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(n,me); sc.collection.objects.link(o); return o
def fluido(o,t):
    m=o.modifiers.new('Fluid','FLUID'); m.fluid_type=t; return getattr(m,{'DOMAIN':'domain_settings','FLOW':'flow_settings','EFFECTOR':'effector_settings'}[t])
Z0=1.18 # nível do creme na boca do copo
dom=ob('dom',lambda b:bmesh.ops.create_cube(b,size=1)); dom.scale=(2.9,2.9,2.3); dom.location=(0,0,Z0-.25+1.15)
d=fluido(dom,'DOMAIN'); d.domain_type='LIQUID'; d.resolution_max=RES; d.cache_directory=OUT; d.cache_type='ALL'; d.cache_frame_start=1; d.cache_frame_end=NF
TS=json.loads(os.environ.get('TS','null'))
d.time_scale=.22
if TS:
    for fr_,v_ in TS: d.time_scale=v_; dom.keyframe_insert('modifiers["Fluid"].domain_settings.time_scale',frame=fr_)
d.use_speed_vectors=True; d.use_adaptive_timesteps=True; d.timesteps_max=6; d.cfl_condition=3; d.flip_ratio=.97
d.use_mesh=True; d.mesh_scale=2; d.mesh_generator='IMPROVED'; d.mesh_particle_radius=1.55; d.mesh_smoothen_pos=1; d.mesh_smoothen_neg=1; d.mesh_concave_upper=3.5; d.mesh_concave_lower=.4
d.particle_radius=1.0; d.particle_number=3; d.particle_randomness=.25; d.particle_band_width=4
d.surface_tension=.06
if VISC: d.use_viscosity=True; d.viscosity_value=VISC
for b in('front','back','left','right','top'): setattr(d,'use_collision_border_'+b,False)
# base sólida: morro de açaí dentro da boca
def base(b): bmesh.ops.create_uvsphere(b,u_segments=48,v_segments=24,radius=1)
s=ob('solo',base); s.scale=(.44,.44,.20); s.location=(0,0,Z0-.12); e=fluido(s,'EFFECTOR'); e.surface_distance=.3
s2=ob('disco',lambda b:bmesh.ops.create_cone(b,segments=48,radius1=.5,radius2=.5,depth=.3,cap_ends=True)); s2.location=(0,0,Z0-.17); fluido(s2,'EFFECTOR')
def labio(b):
    n=64; P=[(.475,-.10),(.475,.13),(.52,.15),(.60,.02),(.60,-.10)]; V=[[b.verts.new((rr*math.cos(6.28318*i/n),rr*math.sin(6.28318*i/n),z)) for rr,z in P] for i in range(n)]
    for i in range(n):
        for q in range(len(P)): b.faces.new((V[i][q],V[(i+1)%n][q],V[(i+1)%n][(q+1)%len(P)],V[i][(q+1)%len(P)]))
    bmesh.ops.recalc_face_normals(b,faces=b.faces)
s4=ob('labio',labio); s4.location=(0,0,Z0); fluido(s4,'EFFECTOR')
# anel lançado em gomos: cada um com a sua força (a física estica, junta e rompe)
import random; import json
MODO=os.environ.get('MODO','anel'); r=random.Random(int(os.environ.get('SEM','5'))); K=json.loads(os.environ.get('K','{}')); k=lambda n,d:K.get(n,d)
p=ob('poca',lambda b:bmesh.ops.create_cone(b,segments=48,radius1=.43,radius2=.45,depth=.14,cap_ends=True)); p.location=(0,0,Z0+.05); p.scale=(.9,.9,.6); f=fluido(p,'FLOW'); f.flow_type='LIQUID'; f.flow_behavior='GEOMETRY'
if MODO=='bacia':
    def bacia(b):
        n=64; P=[(.20,-.12),(.36,-.04),(.46,.10),(.53,.26),(.56,.26),(.50,.08),(.40,-.10),(.22,-.20)]; V=[[b.verts.new((rr*math.cos(6.2832*i/n),rr*math.sin(6.2832*i/n),z)) for rr,z in P] for i in range(n)]
        for i in range(n):
            for q in range(len(P)): b.faces.new((V[i][q],V[(i+1)%n][q],V[(i+1)%n][(q+1)%len(P)],V[i][(q+1)%len(P)]))
        bmesh.ops.recalc_face_normals(b,faces=b.faces)
    s3=ob('bacia',bacia); s3.location=(0,0,Z0+.05); fluido(s3,'EFFECTOR')
    g=ob('gota',lambda b:bmesh.ops.create_icosphere(b,subdivisions=4,radius=1)); g.scale=(.30,.28,.34); g.location=(.03,-.02,Z0+.55); f=fluido(g,'FLOW'); f.flow_type='LIQUID'; f.flow_behavior='GEOMETRY'; f.use_initial_velocity=True; f.velocity_coord=(.25,.15,-VEL)
else:
    N=int(k('n',30)); a=0; pesos=[r.uniform(.6,1.4) for _ in range(N)]; tt=sum(pesos)
    for q in range(N):
        da=6.28318*pesos[q]/tt; a0,a1=a,a+da*1.02; a+=da; am=(a0+a1)/2; onda=1+k('onda',.10)*math.sin(2*am+.7)+k('onda',.10)*.7*math.sin(3*am+2.1); fr=k('frente',.6); lado=(1-math.sin(am))/2; fo=onda*(1-(1-fr)*lado**1.6)*r.uniform(1-k('var',.22),1+k('var',.22))
        def gomo(b,a0=a0,a1=a1):
            r0,r1,h0,h1=k('r0',.33),k('r1',.45),0,k('alt',.16); V=[]
            for a_ in(a0,(a0+a1)/2,a1): V.append([b.verts.new((rr*math.cos(a_),rr*math.sin(a_),z)) for rr,z in((r0,h0),(r1,h0),(r1,h1),(r0,h1))])
            for u in(0,1):
                for w in range(4): b.faces.new((V[u][w],V[u][(w+1)%4],V[u+1][(w+1)%4],V[u+1][w]))
            b.faces.new(V[0]); b.faces.new(V[2]); bmesh.ops.recalc_face_normals(b,faces=b.faces)
        g=ob('g%d'%q,gomo); g.location=(0,0,Z0+.10); f=fluido(g,'FLOW'); f.flow_type='LIQUID'; f.flow_behavior='GEOMETRY'; f.use_initial_velocity=True; vr=k('vr',1.7)*fo; vt=r.uniform(-.35,.35); f.velocity_coord=(math.cos(am)*vr-math.sin(am)*vt,math.sin(am)*vr+math.cos(am)*vt,VEL*fo)
if MODO=='anel':
    for q in range(int(k('jatos',0))): # fios e gotas que saem na frente da parede
        am=r.uniform(0,6.28318); lado=(1-math.sin(am))/2; fo=(1-(1-k('frente',.6))*lado**1.6)*r.uniform(1.02,1.4); R=r.uniform(.028,.055)
        g=ob('j%d'%q,lambda b:bmesh.ops.create_icosphere(b,subdivisions=2,radius=1)); g.scale=(R,R,R*r.uniform(1,2.4)); rr=r.uniform(.38,.46); g.location=(rr*math.cos(am),rr*math.sin(am),Z0+k('alt',.16)+.10+r.uniform(.02,.10)); f=fluido(g,'FLOW'); f.flow_type='LIQUID'; f.flow_behavior='GEOMETRY'; f.use_initial_velocity=True; vr=k('vr',1.7)*fo*r.uniform(.8,1.3); f.velocity_coord=(math.cos(am)*vr,math.sin(am)*vr,VEL*fo)
bpy.context.view_layer.objects.active=dom; dom.select_set(True); t=time.time()
bpy.ops.fluid.bake_all(); print('ASSOU',round(time.time()-t),'s')
import numpy as np
os.makedirs(OUT+'/m',exist_ok=True)
for f in range(1,NF+1):
    sc.frame_set(f); o=dom.evaluated_get(bpy.context.evaluated_depsgraph_get()); me=o.to_mesh(); me.calc_loop_triangles()
    v=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',v); v=v.reshape(-1,3); M=np.array(o.matrix_world); v=v@M[:3,:3].T+M[:3,3]
    tr=np.empty(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('vertices',tr); np.savez(OUT+'/m/%03d.npz'%f,v=v.astype(np.float32),t=tr.reshape(-1,3)); 
    if f==5: print('atributos',[(a.name,a.domain,a.data_type) for a in me.attributes]); a=me.attributes.get('velocity'); vv=np.empty(len(v)*3,np.float32); (a.data.foreach_get('vector',vv),print('vel',np.abs(vv).max())) if a else 0
    if f%10==1: print(f,len(v),v.min(0).round(2) if len(v) else '',v.max(0).round(2) if len(v) else '')
    o.to_mesh_clear()
