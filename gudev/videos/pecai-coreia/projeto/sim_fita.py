# respingo com o simulador de fluido do Blender (Mantaflow). blender -b -P sim.py -- RES QUADROS PASTA [VEL] [VISC]
import json,bpy,sys,os,math,time,bmesh
A=sys.argv[sys.argv.index('--')+1:]; RES,NF=int(A[0]),int(A[1]); OUT=os.path.abspath(A[2]); VEL=float(A[3]) if len(A)>3 else 6.; VISC=float(A[4]) if len(A)>4 else 0
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.fps=30; sc.frame_start,sc.frame_end=1,NF; sc.gravity=(0,0,-2.5)
def ob(n,fn):
    bm=bmesh.new(); fn(bm); me=bpy.data.meshes.new(n); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(n,me); sc.collection.objects.link(o); return o
def fluido(o,t):
    m=o.modifiers.new('Fluid','FLUID'); m.fluid_type=t; return getattr(m,{'DOMAIN':'domain_settings','FLOW':'flow_settings','EFFECTOR':'effector_settings'}[t])
Z0=1.18 # nível do creme na boca do copo
dom=ob('dom',lambda b:bmesh.ops.create_cube(b,size=1)); dom.scale=(2.6,2.6,1.9); dom.location=(0,0,2.36)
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
import random
r=random.Random(int(os.environ.get('SEM','7'))); K=json.loads(os.environ.get('K','{}')); k=lambda n,d:K.get(n,d)
N=int(k('n',150)); ruA=[r.uniform(0,6.28) for _ in range(4)]
def ruido(u,q): return .55*math.sin(u*9+ruA[q])+.45*math.sin(u*21+ruA[q]*2)+.40*math.sin(u*47+ruA[(q+1)%4]*3)*(.4+.6*math.sin(u*7+ruA[(q+2)%4]))
for q in range(N):
    u=(q+.5)/N; a=-2.9+u*6.28318*1.32; R=.76-.33*u; z=2.12+.50*u+.15*math.sin(a+.6); corpo=max(.12,math.sin(math.pi*min(1,max(0,u*1.04-.02)))**.55)
    for lado in(1,-1):
        alt=k('alt',.11)*corpo*max(.25,1+.65*ruido(u,0)); esp=k('esp',.055)*corpo**.5
        g=ob('f%d_%d'%(q,lado),lambda b:bmesh.ops.create_cube(b,size=1)); g.scale=(esp,R*6.28318*1.32/N*2.4+.01,alt); g.rotation_euler=(0,lado*k('abre',.25),a); g.location=(R*math.cos(a),R*math.sin(a),z+lado*alt*.46); f=fluido(g,'FLOW'); f.flow_type='LIQUID'; f.flow_behavior='GEOMETRY'; f.use_initial_velocity=True
        vz=lado*k('vz',.55)*(1+1.0*ruido(u,1 if lado>0 else 2))*(1.25 if lado<0 else 1); vr=k('vr',.45)*(1+.8*ruido(u,3))*(1 if lado>0 else .55); vt=k('vt',.9)*(1+.25*ruido(u,2))
        f.velocity_coord=(math.cos(a)*vr-math.sin(a)*vt,math.sin(a)*vr+math.cos(a)*vt,vz)
for q in range(int(k('jatos',18))):
    u=r.random(); a=-2.9+u*6.28318*1.32; R=.76-.33*u+r.uniform(.0,.12); z=2.12+.50*u+.15*math.sin(a+.6)+r.choice((-1,1))*r.uniform(.12,.22); s_=r.uniform(.022,.045)
    g=ob('j%d'%q,lambda b:bmesh.ops.create_icosphere(b,subdivisions=2,radius=1)); g.scale=(s_,s_,s_*1.5); g.location=(R*math.cos(a),R*math.sin(a),z); f=fluido(g,'FLOW'); f.flow_type='LIQUID'; f.flow_behavior='GEOMETRY'; f.use_initial_velocity=True; f.velocity_coord=(math.cos(a)*.9-math.sin(a)*.9,math.sin(a)*.9+math.cos(a)*.9,(1 if z>2.3 else -1)*r.uniform(.5,1.2))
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
