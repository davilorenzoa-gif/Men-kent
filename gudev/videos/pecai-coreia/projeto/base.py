# Copo da Péçaí em 3D. 1 unidade = 10 cm. Câmera olha +Y.
import bpy,bmesh,math,random,os
from mathutils import Vector,noise,Euler
D=os.path.dirname(os.path.abspath(__file__)); HD='/home/user/Men-kent/gudev/efeitos/hdri/studio.exr'
H=1.15; RB=.31; RT=.455
def raio(z): return RB+(RT-RB)*z/H
def novo(nome,bm,mat=None,smooth=True):
    me=bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(nome,me); bpy.context.scene.collection.objects.link(o)
    if mat: me.materials.append(mat)
    return o
def torno(nome,perf,seg=128,mat=None):
    bm=bmesh.new(); vs=[bm.verts.new((r,0,z)) for r,z in perf]
    for a,b in zip(vs,vs[1:]): bm.edges.new((a,b))
    bmesh.ops.spin(bm,geom=bm.verts[:]+bm.edges[:],cent=(0,0,0),axis=(0,0,1),angle=math.tau,steps=seg,use_merge=True)
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    return novo(nome,bm,mat)
def mat(nome,**k):
    m=bpy.data.materials.new(nome); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items():
        a=a.replace('_',' ')
        p.inputs[a].default_value=(*v,1) if isinstance(v,tuple) and p.inputs[a].type=='RGBA' else v
    return m
def bump(m,escalas,dist,nome='Normal'):
    nt=m.node_tree; p=nt.nodes['Principled BSDF']; tc=nt.nodes.new('ShaderNodeTexCoord'); prev=None
    for e,f in escalas:
        n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=e; n.inputs['Detail'].default_value=6
        b=nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=f; b.inputs['Distance'].default_value=dist
        nt.links.new(tc.outputs['Object'],n.inputs['Vector']); nt.links.new(n.outputs['Fac'],b.inputs['Height'])
        if prev: nt.links.new(prev.outputs[0],b.inputs['Normal'])
        prev=b
    nt.links.new(prev.outputs[0],p.inputs[nome])
ACAI_MEDIA=(.0945,.0138,.0317) # cor média linear de tx_acai.png
def acai_astra(m,esc,cor):
    # textura do Astra repetida nos 3 lados (caixa com transição), na cor do açaí da marca; claro/escuro vira relevo
    nt=m.node_tree; p=nt.nodes['Principled BSDF']; N=nt.nodes.new; L=nt.links.new
    tc=N('ShaderNodeTexCoord')
    mp=N('ShaderNodeMapping'); mp.inputs['Scale'].default_value=esc; L(tc.outputs['Object'],mp.inputs[0])
    t=N('ShaderNodeTexImage'); t.image=bpy.data.images.load(D+'/tx_acai.png',check_existing=True); t.projection='BOX'; t.projection_blend=.35; L(mp.outputs[0],t.inputs[0])
    mu=N('ShaderNodeVectorMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=[c/k for c,k in zip(cor,ACAI_MEDIA)]; L(t.outputs[0],mu.inputs[0]); L(mu.outputs[0],p.inputs['Base Color'])
    b=N('ShaderNodeBump'); b.inputs['Strength'].default_value=.55; b.inputs['Distance'].default_value=.012; bw=N('ShaderNodeRGBToBW'); L(mu.outputs[0],bw.inputs[0]); mm=N('ShaderNodeMath'); mm.operation='MULTIPLY'; mm.inputs[1].default_value=18; L(bw.outputs[0],mm.inputs[0]); L(mm.outputs[0],b.inputs['Height'])
    ant=p.inputs['Normal'].links; 
    if ant: L(ant[0].from_socket,b.inputs['Normal'])
    L(b.outputs[0],p.inputs['Normal'])
def mat_acai():
    # creme gelado: difuso escuro + SSS curto + cristais de gelo na aspereza
    m=mat('acai',Base_Color=(.13,.008,.055),Roughness=.42,Subsurface_Weight=.25,Subsurface_Scale=.03,Specular_IOR_Level=.5,Coat_Weight=.4,Coat_Roughness=.13)
    m.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value=(1,.15,.35)
    bump(m,[(60,.25),(210,.4)],.012); acai_astra(m,(1.25,)*3,(.15,.010,.060)); return m
def mat_choc():
    # calda de chocolate ao leite, medida na foto da casa (copo-calda.webp): marrom fechado sem laranja, película molhada (reflexo pequeno e nítido), quase sem luz atravessando
    m=mat('choc',Roughness=.24,Subsurface_Weight=.10,Subsurface_Scale=.02,Specular_IOR_Level=.25,Coat_Weight=1.,Coat_Roughness=.012,Coat_IOR=1.5); nt=m.node_tree; p=nt.nodes['Principled BSDF']; N=nt.nodes.new; L=nt.links.new
    p.inputs['Subsurface Radius'].default_value=(1,.38,.16)
    tc=N('ShaderNodeTexCoord'); n=N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=3.4; n.inputs['Detail'].default_value=3; n.inputs['Distortion'].default_value=1.2; L(tc.outputs['Object'],n.inputs[0])
    cr=N('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].position=.35; e[1].position=.70; e[0].color=(*CHOC[0],1); e[1].color=(*CHOC[1],1); L(n.outputs[0],cr.inputs[0]); L(cr.outputs[0],p.inputs['Base Color'])
    g=N('ShaderNodeTexNoise'); g.inputs['Scale'].default_value=7; g.inputs['Detail'].default_value=1; L(tc.outputs['Object'],g.inputs[0]) # leve ondulação: quebra a borda do reflexo
    b=N('ShaderNodeBump'); b.inputs['Strength'].default_value=.18; b.inputs['Distance'].default_value=.02; L(g.outputs[0],b.inputs['Height']); L(b.outputs[0],p.inputs['Normal']); L(b.outputs[0],p.inputs['Coat Normal']); return m
CHOC=((.054,.0172,.0076),(.104,.0360,.0160))
def luz_choc(sc,forca=1.):
    # caixas de luz que só o chocolate enxerga: é o que dá o risco branco nítido de calda molhada
    c=bpy.data.collections.new('brilho')
    for n,loc,al,en,sx,sy in (('faixaE',(-1.7,-2.6,2.5),(0,0,1.45),27,.20,1.7),('faixaD',(2.3,-1.7,2.2),(0,0,1.4),14,.14,1.5),('teto',(.3,-.6,4.2),(0,0,1.4),30,1.0,.26)):
        l=bpy.data.lights.new(n,'AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=en*forca; l.color=(1,.96,.92)
        o=bpy.data.objects.new(n,l); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(al)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; o.light_linking.receiver_collection=c
    return c
def cor_choc(m,c):
    p=m.node_tree.nodes['Principled BSDF']; [m.node_tree.links.remove(l) for l in list(p.inputs['Base Color'].links)]; p.inputs['Base Color'].default_value=(*c,1)
def sombra_clara(m,cor):
    # raio de sombra atravessa o vidro (senão o recheio fica preto sem cáustica)
    nt=m.node_tree; out=nt.nodes['Material Output']; p=nt.nodes['Principled BSDF']; lp=nt.nodes.new('ShaderNodeLightPath'); mx=nt.nodes.new('ShaderNodeMixShader'); tr=nt.nodes.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=(*cor,1)
    ma=nt.nodes.new('ShaderNodeMath'); ma.operation='MAXIMUM'; nt.links.new(lp.outputs['Is Shadow Ray'],ma.inputs[0]); nt.links.new(lp.outputs['Is Diffuse Ray'],ma.inputs[1])
    nt.links.new(ma.outputs[0],mx.inputs[0]); nt.links.new(p.outputs[0],mx.inputs[1]); nt.links.new(tr.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],out.inputs['Surface']); return m
def mat_plast():
    return sombra_clara(mat('plastico',Base_Color=(1,1,1),Roughness=.04,Transmission_Weight=1.,IOR=1.45),(.94,.92,.95))
def cena(w=540,h=960,samp=32):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
    r=sc.render; r.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=samp; c.use_denoising=True; c.use_adaptive_sampling=True; c.adaptive_threshold=.03
    c.max_bounces=5; c.transmission_bounces=2; c.glossy_bounces=5; c.diffuse_bounces=3; c.transparent_max_bounces=4; c.caustics_refractive=False; c.caustics_reflective=False; c.sample_clamp_indirect=4
    r.resolution_x,r.resolution_y=w,h; r.fps=24; r.use_persistent_data=True; sc.frame_start,sc.frame_end=1,240
    sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'; sc.view_settings.exposure=.75
    wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; nt=wd.node_tree; bg=nt.nodes['Background']
    e=nt.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(HD); nt.links.new(e.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.28
    def luz(n,loc,alvo,en,cor,sx,sy):
        l=bpy.data.lights.new(n,'AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=en; l.color=cor
        o=bpy.data.objects.new(n,l); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(alvo)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
    luz('chave',(-2.3,-1.9,3.1),(0,0,1.1),130,(1,.95,.88),1.3,1.8)
    luz('contraE',(-1.9,1.9,1.9),(0,0,1.0),75,(1,.62,.9),.5,2.2)
    luz('contraD',(2.0,1.7,1.7),(0,0,1.0),85,(.82,.62,1),.5,2.2)
    luz('enche',(2.6,-2.4,1.2),(0,0,.9),22,(1,.9,.95),1.6,2)
    # ciclorama roxo com clarão atrás do copo
    bm=bmesh.new(); pts=[(-16,0)]+[(2.6+1.4*math.sin(a),1.4-1.4*math.cos(a)) for a in [i*math.pi/2/16 for i in range(17)]]+[(4,22)]
    ls=[[bm.verts.new((x,y,z)) for x in(-8,8)] for y,z in pts]
    for a,b in zip(ls,ls[1:]): bm.faces.new((a[0],a[1],b[1],b[0]))
    fm=mat('fundo',Base_Color=(.055,.004,.07),Roughness=.33,Specular_IOR_Level=.3); bump(fm,[(40,.04),(3,.03)],.01)
    o=novo('fundo',bm,fm); pm=mat('parede',Base_Color=(.055,.004,.07),Roughness=1,Specular_IOR_Level=0); o.data.materials.append(pm)
    for f in o.data.polygons: f.material_index=int(f.center.y>1.5)
    luz('clarao',(0,2.2,2.2),(0,4.2,1.7),85,(1,.10,.75),.8,.8); bpy.data.objects['clarao'].location=(0,3.1,1.75)
    cam=bpy.data.cameras.new('cam'); co=bpy.data.objects.new('cam',cam); sc.collection.objects.link(co); sc.camera=co
    cam.lens=85; cam.sensor_fit='VERTICAL'; cam.sensor_height=36
    alvo=Vector((0,0,.92)); co.location=(0,-6.1,1.75); co.rotation_euler=(alvo-co.location).to_track_quat('-Z','Y').to_euler()
    cam.dof.use_dof=True; cam.dof.focus_distance=(co.location-Vector((0,-.4,.9))).length; cam.dof.aperture_fstop=1.2 
    return sc
# copos reais da Péçaí (papel, "não é só açaí"): altura do corpo, raio embaixo, raio na boca. 240, 355 e 480 ml: volume conferido com as fotos
TAM=dict(P=(.63,.350,.475),M=(.88,.370,.475),G=(1.15,.388,.475)); OFF={k:H-v[0] for k,v in TAM.items()}
def raio_t(k,z): h,b,t=TAM[k]; return b+(t-b)*(z-OFF[k])/h
def copo_papel(k):
    # tudo no espaço da cobertura: a boca fica em z=H e o copo menor começa mais alto (OFF)
    h,b,t=TAM[k]; z0=OFF[k]
    m=mat('papel_'+k,Roughness=.36,Specular_IOR_Level=.45,Coat_Weight=.22,Coat_Roughness=.16); nt=m.node_tree; p=nt.nodes['Principled BSDF']
    tx=nt.nodes.new('ShaderNodeTexImage'); tx.image=bpy.data.images.load(D+'/tx_copo_%s.jpg'%k.lower()); tx.extension='EXTEND'; nt.links.new(tx.outputs[0],p.inputs['Base Color']); bump(m,[(5,.10),(260,.05)],.006)
    br=bpy.data.materials.get('papel_branco')
    if not br: br=mat('papel_branco',Base_Color=(.80,.78,.74),Roughness=.45,Subsurface_Weight=.15,Subsurface_Scale=.02); bump(br,[(9,.12),(200,.05)],.006)
    N,M=256,70; bm=bmesh.new(); uv=bm.loops.layers.uv.new(); g=[]
    for j in range(M+1):
        z=.006+(h-.006)*j/M; ln=[]
        for i in range(N+1):
            a=-math.pi+math.tau*i/N; R=raio_t(k,z0+z)+.0022*noise.noise(Vector((math.cos(a)*1.7,math.sin(a)*1.7,z*1.6)))-.004*math.exp(-z/.006); ln.append((bm.verts.new((R*math.sin(a),-R*math.cos(a),z0+z)),(i/N,z/h)))
        g.append(ln)
    for j in range(M):
        for i in range(N):
            q=[g[j][i],g[j][i+1],g[j+1][i+1],g[j+1][i]]; f=bm.faces.new([x[0] for x in q])
            for l,x in zip(f.loops,q): l[uv].uv=x[1]
    r=.024; cx,cz=t+.020,H+.010; o=[novo('copo_'+k,bm,m)]
    o.append(torno('borda_'+k,[(cx+r*1.05*math.cos(x),cz+r*math.sin(x)) for x in [math.radians(200-i*400/40) for i in range(41)]],256,br))
    for v in o[1].data.vertices: a=math.atan2(v.co.y,v.co.x); v.co.z+=.0025*noise.noise(Vector((math.cos(a)*2,math.sin(a)*2,3)))
    zf=z0+.05; o.append(torno('dentro_'+k,[(raio_t(k,zf)-.01,zf),(t-.008,H)],128,br)); o.append(torno('fundo_'+k,[(0,zf),(raio_t(k,zf)-.004,zf)],96,br)); return o
def tampo():
    # açaí na boca do copo, embaixo da cobertura: fecha os vãos
    return torno('tampo',[(0,H-.03),(.30,H-.035),(.462,H-.05)],96,bpy.data.materials.get('acai') or mat_acai())
