# "O PRIMEIRO TOQUE" · cenas em Blender/Cycles.
# blender -b -P filme.py -- <plano> <saida> [ini fim passo] [largura altura amostras]
# 24 q/s, 90 bpm: 1 tempo = 16 quadros, 1 compasso = 64. Todo choque de peça cai na grade.
import bpy, bmesh, math, sys, random, os
import numpy as np
from mathutils import Vector
A=sys.argv[sys.argv.index("--")+1:]
P,OUT=A[0],A[1]
AQUI=os.path.dirname(os.path.abspath(__file__)); TEX=AQUI+"/tex/"
HD=os.path.abspath(AQUI+"/../../../efeitos/hdri")+"/"
PLANOS=dict(A=(0,48),B=(60,168),C=(168,224),D=(224,352),E=(352,416),F=(416,480),G=(480,544),H=(544,608),I=(608,644),J=(644,720),K=(720,976))
F0,F1=PLANOS[P]; F1-=1; PASSO=1
if len(A)>4: F0,F1,PASSO=int(A[2]),int(A[3]),int(A[4])
W,HH,SPP=(int(A[5]),int(A[6]),int(A[7])) if len(A)>7 else (1920,1080,32)
VERT=HH>W
random.seed(7); rng=np.random.default_rng(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; r=sc.render
r.engine="CYCLES"; c=sc.cycles; c.device="CPU"; c.samples=SPP
c.use_adaptive_sampling=True; c.adaptive_threshold=0.03; c.use_denoising=True; c.denoiser="OPENIMAGEDENOISE"
c.denoising_prefilter="FAST"; c.max_bounces=5; c.diffuse_bounces=2; c.glossy_bounces=4; c.transparent_max_bounces=40
c.sample_clamp_indirect=6; c.caustics_reflective=False; c.blur_glossy=0.4
r.resolution_x,r.resolution_y=W,HH; r.fps=24
r.use_motion_blur=True; r.motion_blur_shutter=0.5; r.use_persistent_data=True
sc.view_settings.view_transform="Standard"
r.image_settings.file_format="OPEN_EXR"; r.image_settings.color_depth="16"; r.image_settings.exr_codec="DWAA"

# ---------- física: contato exato entre peças vizinhas ----------
class Peca:
    def __init__(s,x,H,T,W): s.x,s.H,s.T,s.W=x,H,T,W   # x = aresta da frente (pivô)
def apoio(a,b,phi):
    """maior ângulo de a sem atravessar b (b inclinada phi)"""
    bx,bz=b.x-b.T*math.cos(phi), b.T*math.sin(phi); n=(-math.cos(phi),math.sin(phi))
    g=lambda th:(a.x+a.H*math.sin(th)-bx)*n[0]+(a.H*math.cos(th)-bz)*n[1]
    lo,hi=0,math.pi/2
    if g(hi)>0: return hi
    for _ in range(40):
        m=(lo+hi)/2
        if g(m)>0: lo=m
        else: hi=m
    return lo
def cadeia(ps,hits,t,fim=None):
    """ângulos no tempo t. hits[i]= quadro em que i é tocada; fim = quadro em que a última bate no chão/apoio"""
    n=len(ps); th=[0]*n
    if fim:
        u=max(0,(t-hits[-1])/(fim-hits[-1]))
        th[-1]=math.pi/2*min(1,.06*u+.94*u**3.2)
        if u>1:
            k=t-fim; th[-1]=math.pi/2-0.012*abs(math.sin(k*.35))*math.exp(-k*.12)
    for i in range(n-2,-1,-1):
        cont=apoio(ps[i],ps[i+1],th[i+1])
        if t<hits[i]: th[i]=0
        elif t<hits[i+1]:
            u=(t-hits[i])/(hits[i+1]-hits[i]); th[i]=apoio(ps[i],ps[i+1],0)*(.3*u+.7*u**2.4)
        else: th[i]=cont
    return th
def crescente(n,h0,q,gap=.5,prop=(.17,.5),x0=0):
    ps=[];x=x0
    for i in range(n):
        H=h0*q**i; ps.append(Peca(x,H,H*prop[0],H*prop[1])); Hn=H*q; x+=gap*H+Hn*prop[0]
    return ps

# ---------- materiais ----------
def mat(nome,cor=(.5,.5,.5),rough=.4,metal=0,tex=None,esc=1,coat=0,bump=.0,rmul=1,mancha=0,tint=None,sss=0,emi=0):
    m=bpy.data.materials.new(nome); m.use_nodes=True; nt=m.node_tree; N,L=nt.nodes,nt.links
    b=N["Principled BSDF"]; b.inputs["Base Color"].default_value=(*cor,1); b.inputs["Roughness"].default_value=rough
    b.inputs["Metallic"].default_value=metal; b.inputs["Coat Weight"].default_value=coat; b.inputs["Coat Roughness"].default_value=.08
    if emi: b.inputs["Emission Color"].default_value=(*cor,1); b.inputs["Emission Strength"].default_value=emi
    co=N.new("ShaderNodeTexCoord"); mp=N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value=(esc,)*3
    L.new(co.outputs["Object"],mp.inputs[0])
    if tex:
        def im(s,nc):
            t=N.new("ShaderNodeTexImage"); t.image=bpy.data.images.load(TEX+f"{tex}_{s}.jpg"); t.projection="BOX"; t.projection_blend=.15
            if nc: t.image.colorspace_settings.name="Non-Color"
            L.new(mp.outputs[0],t.inputs[0]); return t
        d=im("d",0); rr=im("r",1); n=im("n",1)
        mx=N.new("ShaderNodeMix"); mx.data_type="RGBA"; mx.blend_type="MULTIPLY"; mx.inputs[0].default_value=1
        L.new(d.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(*(tint or (1,1,1)),1); L.new(mx.outputs[2],b.inputs["Base Color"])
        ml=N.new("ShaderNodeMath"); ml.operation="MULTIPLY"; ml.inputs[1].default_value=rmul; L.new(rr.outputs[0],ml.inputs[0]); L.new(ml.outputs[0],b.inputs["Roughness"])
        if bump:
            nm=N.new("ShaderNodeNormalMap"); nm.inputs[0].default_value=bump; L.new(n.outputs[0],nm.inputs[1]); L.new(nm.outputs[0],b.inputs["Normal"])
        rs=ml
    if mancha:  # poças/umidade: rugosidade varia em manchas grandes
        no=N.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value=mancha; no.inputs["Detail"].default_value=5
        L.new(co.outputs["Object"],no.inputs[0])
        rp=N.new("ShaderNodeMapRange"); rp.inputs[1].default_value=.42; rp.inputs[2].default_value=.62; rp.inputs[3].default_value=.12; rp.inputs[4].default_value=1
        L.new(no.outputs[0],rp.inputs[0]); mm=N.new("ShaderNodeMath"); mm.operation="MULTIPLY"
        if tex: L.new(rs.outputs[0],mm.inputs[0])
        else: mm.inputs[0].default_value=rough
        L.new(rp.outputs[0],mm.inputs[1]); L.new(mm.outputs[0],b.inputs["Roughness"])
    return m
def marmore_():
    """mármore claro com veios (procedural, sem emenda)"""
    m=mat("marmore",(.6,.58,.55),.2,coat=.4); N,L=m.node_tree.nodes,m.node_tree.links; b=N["Principled BSDF"]; mp=N["Mapping"]
    mp.inputs["Rotation"].default_value=(.5,.7,.3)
    cor=None
    for sc_,larg,esc_ in ((.55,.035,.75),(1.5,.02,.4)):
        no=N.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value=sc_; no.inputs["Detail"].default_value=9; no.inputs["Roughness"].default_value=.56; no.inputs["Distortion"].default_value=.9; L.new(mp.outputs[0],no.inputs[0])
        d=N.new("ShaderNodeMath"); d.operation="SUBTRACT"; d.inputs[1].default_value=.5; L.new(no.outputs[0],d.inputs[0])
        a=N.new("ShaderNodeMath"); a.operation="ABSOLUTE"; L.new(d.outputs[0],a.inputs[0])
        r_=N.new("ShaderNodeMapRange"); r_.inputs[2].default_value=larg; r_.inputs[3].default_value=1-esc_; r_.inputs[4].default_value=1; L.new(a.outputs[0],r_.inputs[0])
        if cor is None: cor=r_.outputs[0]
        else:
            x=N.new("ShaderNodeMath"); x.operation="MULTIPLY"; L.new(cor,x.inputs[0]); L.new(r_.outputs[0],x.inputs[1]); cor=x.outputs[0]
    mx=N.new("ShaderNodeMixRGB"); mx.inputs[1].default_value=(.07,.066,.07,1); mx.inputs[2].default_value=(.68,.65,.61,1); L.new(cor,mx.inputs[0]); L.new(mx.outputs[0],b.inputs["Base Color"])
    return m
LARANJA=(.82,.13,.022); MARFIM=(.74,.68,.57)
M=dict(
 laranja=mat("laranja",LARANJA,.28,coat=.6), marfim=mat("marfim",MARFIM,.32,coat=.35), preto=mat("preto",(.012,.012,.014),.22,coat=.7),
 latao=mat("latao",(.83,.55,.22),.2,1), nogueira=mat("nogueira",tex="walnut_veneer",esc=.6,coat=.4,bump=.5,rmul=.9),
 marmore=marmore_(), concreto=mat("concreto",tex="concrete_wall_008",esc=.25,bump=1,tint=(.8,.78,.76)),
 cinza=mat("cinza",(.035,.036,.04),.5), aco=mat("aco",(.8,.8,.82),.06,1))

# ---------- geometria ----------
PIPS={1:[(0,0)],2:[(-1,1),(1,-1)],3:[(-1,1),(0,0),(1,-1)],4:[(-1,1),(1,1),(-1,-1),(1,-1)],5:[(-1,1),(1,1),(0,0),(-1,-1),(1,-1)],6:[(-1,1),(1,1),(-1,0),(1,0),(-1,-1),(1,-1)],0:[]}
def domino(p,corpo,furo,cima=1,baixo=1,nome="d",chanfro=.035,verso=None):
    me=bpy.data.meshes.new(nome); bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts: v.co=Vector(((v.co.x-.5)*p.T,v.co.y*p.W,(v.co.z+.5)*p.H))
    bmesh.ops.bevel(bm,geom=bm.edges[:],offset=chanfro*p.H*.6,segments=4,profile=.6,affect="EDGES")
    for f in bm.faces: f.smooth=True
    bm.to_mesh(me); bm.free(); me.materials.append(corpo); me.materials.append(furo)
    if verso: me.materials.append(verso)
    o=bpy.data.objects.new(nome,me); sc.collection.objects.link(o)
    if cima is not None:
        cb=bmesh.new(); a=p.W*.27; R=p.W*.105
        for fx in (0,-p.T):
            for num,cz in ((cima,.745),(baixo,.255)):
                for (px,pz) in PIPS[num]:
                    g=bmesh.ops.create_uvsphere(cb,u_segments=28,v_segments=14,radius=R)
                    for v in g["verts"]: v.co=Vector((v.co.x*.42+fx,v.co.y+px*a,v.co.z+cz*p.H+pz*a))
            g=bmesh.ops.create_cube(cb,size=1)
            for v in g["verts"]: v.co=Vector((v.co.x*p.T*.08+fx,v.co.y*p.W*.8,v.co.z*p.H*.012+p.H*.5))
        cm=bpy.data.meshes.new("c"); cb.to_mesh(cm); cb.free(); cm.materials.append(corpo); cm.materials.append(furo)
        for f in cm.polygons: f.material_index=1; f.use_smooth=True
        co=bpy.data.objects.new("c",cm); sc.collection.objects.link(co)
        md=o.modifiers.new("b","BOOLEAN"); md.object=co; md.operation="DIFFERENCE"; md.solver="EXACT"
        dg=bpy.context.evaluated_depsgraph_get(); nm=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=nm
        bpy.data.objects.remove(co)
    ea=o.data
    ea.set_sharp_from_angle(angle=math.radians(40))
    return o
def chao(m,tam=400):
    bpy.ops.mesh.primitive_plane_add(size=tam); o=bpy.context.object; o.data.materials.append(m); return o
def anima(ps,hits,objs,fim=None):
    for f in range(F0-1,F1+2):
        th=cadeia(ps,hits,f,fim)
        for p,o,a in zip(ps,objs,th):
            o.location=(p.x,0,0); o.rotation_euler=(0,a,0)
            if hasattr(p,'y'): o.location.y=p.y
            o.keyframe_insert("rotation_euler",frame=f); 
    linear()
def linear():
    for a in bpy.data.actions:
        for fc in a.fcurves:
            for k in fc.keyframe_points: k.interpolation="LINEAR"

def area(loc,alvo,en,cor,tam,tamy=None,cam=False):
    l=bpy.data.lights.new("a","AREA"); l.energy=en; l.color=cor; l.size=tam
    if tamy: l.shape="RECTANGLE"; l.size_y=tamy
    o=bpy.data.objects.new("a",l); sc.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(alvo)-Vector(loc)).to_track_quat("-Z","Y").to_euler(); o.visible_camera=cam; return o
def mundo(hdri="studio",forca=.12,rot=0,fundo=(.004,.005,.007)):
    w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; N,L=w.node_tree.nodes,w.node_tree.links
    bg=N["Background"]; e=N.new("ShaderNodeTexEnvironment"); e.image=bpy.data.images.load(HD+hdri+".exr")
    co=N.new("ShaderNodeTexCoord"); mp=N.new("ShaderNodeMapping"); mp.inputs["Rotation"].default_value[2]=rot
    L.new(co.outputs["Generated"],mp.inputs[0]); L.new(mp.outputs[0],e.inputs[0]); L.new(e.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=forca
    b2=N.new("ShaderNodeBackground"); b2.inputs[0].default_value=(*fundo,1); lp=N.new("ShaderNodeLightPath"); mx=N.new("ShaderNodeMixShader")
    L.new(lp.outputs["Is Camera Ray"],mx.inputs[0]); L.new(bg.outputs[0],mx.inputs[1]); L.new(b2.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],N["World Output"].inputs[0])
SOLDIR=None
def amanhecer(az,el=4,forca=.35,solE=3.5):
    """céu Nishita + sol visível atrás da peça gigante. az: direção (rad) de ONDE vem o sol"""
    global SOLDIR
    w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; N,L=w.node_tree.nodes,w.node_tree.links; bg=N["Background"]
    s=N.new("ShaderNodeTexSky"); s.sky_type="NISHITA"; s.sun_disc=False; s.sun_elevation=math.radians(el); s.sun_rotation=math.pi/2-az
    s.dust_density=1.6; s.air_density=1.5; s.ozone_density=4
    # nuvens finas: ruído esticado
    co=N.new("ShaderNodeTexCoord"); mp=N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value=(1.6,1.6,11); L.new(co.outputs["Generated"],mp.inputs[0])
    no=N.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value=1.7; no.inputs["Detail"].default_value=9; no.inputs["Roughness"].default_value=.58; L.new(mp.outputs[0],no.inputs[0])
    mr=N.new("ShaderNodeMapRange"); mr.inputs[1].default_value=.38; mr.inputs[2].default_value=.72; mr.inputs[3].default_value=.45; mr.inputs[4].default_value=1.9; L.new(no.outputs[0],mr.inputs[0])
    ml=N.new("ShaderNodeVectorMath"); ml.operation="SCALE"; L.new(s.outputs[0],ml.inputs[0]); L.new(mr.outputs[0],ml.inputs["Scale"])
    L.new(ml.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=forca
    SOLDIR=Vector((math.cos(az)*math.cos(math.radians(el)),math.sin(az)*math.cos(math.radians(el)),math.sin(math.radians(el))))
    l=bpy.data.lights.new("sol","SUN"); l.energy=solE; l.color=(1,.62,.32); l.angle=math.radians(.8); o=bpy.data.objects.new("sol",l); sc.collection.objects.link(o)
    l2=bpy.data.lights.new('f','SUN'); l2.energy=.7; l2.color=(.5,.68,1); l2.angle=1.2; o2=bpy.data.objects.new('f',l2); sc.collection.objects.link(o2)
    o2.rotation_euler=Vector((SOLDIR.x,SOLDIR.y,-.7)).to_track_quat('-Z','Y').to_euler()
    o.rotation_euler=(-SOLDIR).to_track_quat("-Z","Y").to_euler()
def disco_sol(cam_loc,dist=3000,raio=38,en=60):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=raio,location=Vector(cam_loc)+SOLDIR*dist); o=bpy.context.object
    m=bpy.data.materials.new("s"); m.use_nodes=True; N=m.node_tree.nodes; e=N.new("ShaderNodeEmission"); e.inputs[0].default_value=(1,.66,.33,1); e.inputs[1].default_value=en
    m.node_tree.links.new(e.outputs[0],N["Material Output"].inputs[0]); o.data.materials.append(m)
    o.visible_diffuse=o.visible_shadow=False; return o

cam=bpy.data.cameras.new("c"); co_=bpy.data.objects.new("c",cam); sc.collection.objects.link(co_); sc.camera=co_
cam.sensor_width=36; cam.clip_end=20000; cam.clip_start=.01
if VERT: cam.sensor_fit="VERTICAL"; cam.sensor_height=36
def camera(fn,fstop=None,lam=5):
    """fn(f)->(pos,alvo,lente,foco,rolagem)"""
    if fstop: cam.dof.use_dof=True; cam.dof.aperture_fstop=fstop; cam.dof.aperture_blades=0; cam.dof.aperture_ratio=1.4
    for f in range(F0-1,F1+2):
        p,a,le,fo,ro=(list(fn(f))+[0,0])[:5]; p=Vector(p); d=Vector(a)-p
        # respiro de mão bem leve
        q=d.to_track_quat("-Z","Y"); e=q.to_euler(); e.rotate_axis("Z",ro)
        e.rotate_axis("X",.0012*math.sin(f*.21)+.0007*math.sin(f*.47+1)); e.rotate_axis("Y",.0012*math.sin(f*.17+2))
        if f>F0-1: e.make_compatible(ant)
        ant=e.copy(); co_.location=p; co_.rotation_euler=e; cam.lens=le; cam.dof.focus_distance=fo or d.length
        co_.keyframe_insert("location",frame=f); co_.keyframe_insert("rotation_euler",frame=f); cam.keyframe_insert("lens",frame=f); cam.dof.keyframe_insert("focus_distance",frame=f)
    linear()
def nevoa(cor,ini,prof,quant):
    sc.view_layers[0].use_pass_mist=True; w=sc.world; w.mist_settings.start=ini; w.mist_settings.depth=prof; w.mist_settings.falloff="QUADRATIC"
    sc.use_nodes=True; N,L=sc.node_tree.nodes,sc.node_tree.links
    rl=N.get("Render Layers") or N.new("CompositorNodeRLayers"); cp=N.get("Composite") or N.new("CompositorNodeComposite")
    mt=N.new("CompositorNodeMath"); mt.operation="MULTIPLY"; mt.inputs[1].default_value=quant; mt.use_clamp=True
    mx=N.new("CompositorNodeMixRGB"); mx.inputs[2].default_value=(*cor,1)
    L.new(rl.outputs["Mist"],mt.inputs[0]); L.new(mt.outputs[0],mx.inputs[0]); L.new(rl.outputs["Image"],mx.inputs[1]); L.new(mx.outputs[0],cp.inputs[0])
def poeira(n,caixa,raio,en=3,cor=(1,.75,.5)):
    """partículas no ar: fora de foco viram bokeh"""
    m=bpy.data.materials.new("p"); m.use_nodes=True; N=m.node_tree.nodes; e=N.new("ShaderNodeEmission"); e.inputs[0].default_value=(*cor,1); e.inputs[1].default_value=en
    m.node_tree.links.new(e.outputs[0],N["Material Output"].inputs[0])
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=raio); b=bpy.context.object; b.data.materials.append(m); b.location=(0,0,-50)
    (x0,x1),(y0,y1),(z0,z1)=caixa
    for i in range(n):
        o=bpy.data.objects.new("p",b.data); sc.collection.objects.link(o); s=random.uniform(.4,1.3); o.scale=(s,)*3; o.visible_shadow=False; o.visible_glossy=False; o.visible_diffuse=False
        p=Vector((random.uniform(x0,x1),random.uniform(y0,y1),random.uniform(z0,z1))); v=Vector((random.uniform(-1,1),random.uniform(-1,1),random.uniform(-.2,1)))*(x1-x0)*.0007
        for f in (F0-1,F1+1): o.location=p+v*(f-F0); o.keyframe_insert("location",frame=f)
def ez(t): t=min(1,max(0,t)); return t*t*(3-2*t)
def ezo(t): t=min(1,max(0,t)); return 1-(1-t)**3
def lerp(a,b,t): return tuple(x+(y-x)*t for x,y in zip(a,b)) if hasattr(a,"__len__") else a+(b-a)*t

def fumaca(imp,cartas,cor=(.85,.6,.4)):
    """poeira do impacto: cartas voltadas pra câmera com ruído animado. cartas=(x,y,z,vx,vy,vz,tam0,cres,atraso)"""
    for i,(x,y,z,vx,vy,vz,t0,cr,at) in enumerate(cartas):
        bpy.ops.mesh.primitive_plane_add(size=2); o=bpy.context.object; o.visible_shadow=False; o.visible_glossy=(i%3==0)
        m=bpy.data.materials.new("f"); m.use_nodes=True; N,L=m.node_tree.nodes,m.node_tree.links
        co=N.new("ShaderNodeTexCoord"); no=N.new("ShaderNodeTexNoise"); no.noise_dimensions="4D"; no.inputs["Scale"].default_value=1.5; no.inputs["Detail"].default_value=7; no.inputs["Roughness"].default_value=.62; no.inputs["Distortion"].default_value=.5
        mp=N.new("ShaderNodeMapping"); mp.inputs["Location"].default_value=(i*3.1,i*1.7,0); L.new(co.outputs["Object"],mp.inputs[0]); L.new(mp.outputs[0],no.inputs["Vector"])
        ln=N.new("ShaderNodeVectorMath"); ln.operation="LENGTH"; L.new(co.outputs["Object"],ln.inputs[0])
        fa=N.new("ShaderNodeMapRange"); fa.interpolation_type="SMOOTHSTEP"; fa.inputs[1].default_value=1; fa.inputs[2].default_value=.1; fa.inputs[3].default_value=0; fa.inputs[4].default_value=1; L.new(ln.outputs["Value"],fa.inputs[0])
        nr=N.new("ShaderNodeMapRange"); nr.interpolation_type="SMOOTHSTEP"; nr.inputs[1].default_value=.36; nr.inputs[2].default_value=.72; L.new(no.outputs[0],nr.inputs[0])
        a=N.new("ShaderNodeMath"); a.operation="MULTIPLY"; L.new(fa.outputs[0],a.inputs[0]); L.new(nr.outputs[0],a.inputs[1])
        op=N.new("ShaderNodeMath"); op.operation="MULTIPLY"; L.new(a.outputs[0],op.inputs[0])
        em=N.new("ShaderNodeEmission"); cr_=N.new("ShaderNodeMixRGB"); cr_.inputs[1].default_value=(*[k*.35 for k in cor],1); cr_.inputs[2].default_value=(*cor,1); L.new(no.outputs[0],cr_.inputs[0]); L.new(cr_.outputs[0],em.inputs[0]); em.inputs[1].default_value=1
        tr=N.new("ShaderNodeBsdfTransparent"); mx=N.new("ShaderNodeMixShader"); L.new(op.outputs[0],mx.inputs[0]); L.new(tr.outputs[0],mx.inputs[1]); L.new(em.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],N["Material Output"].inputs[0])
        o.data.materials.append(m); c_=o.constraints.new("COPY_ROTATION"); c_.target=co_
        for f in range(max(F0-1,imp-1),F1+2):
            k=max(0,f-imp-at); g=1-math.exp(-k*.06)
            o.location=(x+vx*g,y+vy*g,z+vz*g+.0*k); s=max(.001,t0+cr*g) if k>0 else .001; o.scale=(s,)*3
            o.keyframe_insert("location",frame=f); o.keyframe_insert("scale",frame=f)
            op.inputs[1].default_value=0 if k<=0 else .62*min(1,k/3)*math.exp(-k*.011); op.inputs[1].keyframe_insert("default_value",frame=f)
            no.inputs["W"].default_value=i*5+f*.012; no.inputs["W"].keyframe_insert("default_value",frame=f)
    linear()

def campo(pts,t0,yaw,cores,p,D,mats,gapx,meia=None):
    """milhares de peças por Geometry Nodes: o ângulo é a curva exata de contato, atrasada por peça"""
    n=40; ps=[Peca(i*gapx,p.H,p.T,p.W) for i in range(n)]; hits=[i*D for i in range(n)]
    dur=D*14+6; K=60; curva=[cadeia(ps,hits,8*D+u*dur/K)[8] for u in range(K+1)]
    base=domino(p,mats[0],mats[0],None,chanfro=.045,verso=mats[1]); me=base.data
    for f in me.polygons:
        if f.normal.x<-.9: f.material_index=2
    base.location=(0,0,-90)
    pm=bpy.data.meshes.new("pts"); pm.from_pydata([tuple(q) for q in pts],[],[]); po=bpy.data.objects.new("pts",pm); sc.collection.objects.link(po)
    for nm,ar in (("t0",t0),("yaw",yaw)): pm.attributes.new(nm,"FLOAT","POINT").data.foreach_set("value",np.asarray(ar,np.float32))
    pm.attributes.new("cor","FLOAT_COLOR","POINT").data.foreach_set("color",np.asarray(np.c_[cores,np.ones(len(cores))],np.float32).ravel())
    g=bpy.data.node_groups.new("g","GeometryNodeTree"); g.interface.new_socket("G",in_out="INPUT",socket_type="NodeSocketGeometry"); g.interface.new_socket("G",in_out="OUTPUT",socket_type="NodeSocketGeometry")
    N,L=g.nodes,g.links; gi=N.new("NodeGroupInput"); go=N.new("NodeGroupOutput")
    ip=N.new("GeometryNodeInstanceOnPoints"); oi=N.new("GeometryNodeObjectInfo"); oi.inputs[0].default_value=base; oi.inputs["As Instance"].default_value=True
    st=N.new("GeometryNodeInputSceneTime"); at=N.new("GeometryNodeInputNamedAttribute"); at.inputs[0].default_value="t0"; ay=N.new("GeometryNodeInputNamedAttribute"); ay.inputs[0].default_value="yaw"
    sb=N.new("ShaderNodeMath"); sb.operation="SUBTRACT"; L.new(st.outputs["Frame"],sb.inputs[0]); L.new(at.outputs[0],sb.inputs[1])
    dv=N.new("ShaderNodeMath"); dv.operation="DIVIDE"; dv.inputs[1].default_value=dur; dv.use_clamp=True; L.new(sb.outputs[0],dv.inputs[0])
    fc=N.new("ShaderNodeFloatCurve"); cv=fc.mapping.curves[0]; L.new(dv.outputs[0],fc.inputs[1])
    for i,v in enumerate(curva):
        y=v/(math.pi/2)
        if i==0: cv.points[0].location=(0,y)
        elif i==K: cv.points[-1].location=(1,y)
        else: cv.points.new(i/K,y)
    for q in cv.points: q.handle_type="VECTOR"
    fc.mapping.update()
    mu=N.new("ShaderNodeMath"); mu.operation="MULTIPLY"; mu.inputs[1].default_value=math.pi/2; L.new(fc.outputs[0],mu.inputs[0])
    cx=N.new("ShaderNodeCombineXYZ"); L.new(mu.outputs[0],cx.inputs[1]); L.new(ay.outputs[0],cx.inputs[2])
    L.new(gi.outputs[0],ip.inputs["Points"]); L.new(oi.outputs["Geometry"],ip.inputs["Instance"]); L.new(cx.outputs[0],ip.inputs["Rotation"]); L.new(ip.outputs[0],go.inputs[0])
    md=po.modifiers.new("g","NODES"); md.node_group=g
    return po
def mat_verso():
    m=bpy.data.materials.new("verso"); m.use_nodes=True; N,L=m.node_tree.nodes,m.node_tree.links; b=N["Principled BSDF"]
    a=N.new("ShaderNodeAttribute"); a.attribute_type="INSTANCER"; a.attribute_name="cor"; L.new(a.outputs["Color"],b.inputs["Base Color"])
    b.inputs["Roughness"].default_value=.34; b.inputs["Coat Weight"].default_value=.3; return m

exec(open(AQUI+"/planos.py").read())
c.denoising_quality='FAST'; c.use_light_tree=False; c.max_bounces=4
sc.frame_start,sc.frame_end=F0,F1
os.makedirs(OUT,exist_ok=True)
import json
from bpy_extras.object_utils import world_to_camera_view as w2c
if SOLDIR is not None:
    js={}
    for f in range(F0,F1+1):
        sc.frame_set(f); q=w2c(sc,co_,co_.matrix_world.translation+SOLDIR*3000); js[f]=[q.x,1-q.y]
    json.dump(js,open(f"{OUT}/sol_{P}.json","w"))
if P=="J":   # projeção por quadro: a poeira do impacto é composta em pos.py
    js={"Gx":G.x}
    for f in range(F0,F1+1):
        sc.frame_set(f); m=cam_ob=co_.calc_matrix_camera(bpy.context.evaluated_depsgraph_get(),x=W,y=HH)@co_.matrix_world.inverted(); js[f]=[list(l) for l in m]
    json.dump(js,open(f"{OUT}/cam.json","w"))
for f in range(F0,F1+1,PASSO):
    fn=f"{OUT}/{f:04d}.exr"
    if os.path.exists(fn): continue
    sc.frame_set(f); r.filepath=fn; bpy.ops.render.render(write_still=True)
