# Base do "ACORDA LÁ EM CIMA" (copiada de ../../cinco-mundos/projeto/lib.py; mudam só os tempos da música)
import bpy,bmesh,math,os,sys,random
import numpy as np
from mathutils import Vector,noise,Matrix,Euler
AQ=os.path.dirname(os.path.abspath(__file__))+'/';BT=.41958;O=1.512;FPS=24
fr=lambda b:(O+BT*b)*FPS                       # batida -> quadro
be=lambda f:(f/FPS-O)/BT                       # quadro -> batida
cl=lambda x,a=0,b=1:max(a,min(b,x));P=lambda b,a,d:cl((b-a)/d)
io=lambda x:x*x*x*(x*(6*x-15)+10);out=lambda x:1-(1-x)**3;ent=lambda x:x*x*x;L=lambda a,b,p:a+(b-a)*p
SSS=os.environ.get('SSS','0')=='1';random.seed(4);rng=np.random.default_rng(4)
def inicia(w,h,spp):
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;r=sc.render
    r.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.04
    c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_prefilter='FAST';c.denoising_quality='FAST'
    c.max_bounces=5;c.diffuse_bounces=2;c.glossy_bounces=3;c.transmission_bounces=5;c.transparent_max_bounces=12
    c.sample_clamp_indirect=4;c.sample_clamp_direct=0;c.caustics_reflective=False;c.caustics_refractive=False;c.blur_glossy=.6;c.use_light_tree=False
    r.resolution_x,r.resolution_y=w,h;r.fps=FPS;r.use_motion_blur=True;r.motion_blur_shutter=.45;r.use_persistent_data=True
    sc.view_settings.view_transform='Standard';r.image_settings.file_format='OPEN_EXR';r.image_settings.color_depth='16';r.image_settings.exr_codec='DWAA'
    return sc
# ---- animação: funções da batida, assadas quadro a quadro ----
MOV=[];VAL=[]
def mov(o,loc=None,rot=None,esc=None):MOV.append((o,loc,rot,esc));return o
def val(alvo,prop,fn):VAL.append((alvo,prop,fn))
def assa(f0,f1):
    for f in range(f0-1,f1+2):
        b=be(f)
        for o,l,r,e in MOV:
            if l:o.location=l(b);o.keyframe_insert('location',frame=f)
            if r:o.rotation_euler=r(b);o.keyframe_insert('rotation_euler',frame=f)
            if e:
                q=e(b);o.scale=(q,q,q) if isinstance(q,(int,float)) else q;o.keyframe_insert('scale',frame=f)
        for a,p,fn in VAL:setattr(a,p,fn(b));a.keyframe_insert(p,frame=f)
    for a in bpy.data.actions:
        for c in (a.fcurves if hasattr(a,'fcurves') else []):
            for k in c.keyframe_points:k.interpolation='LINEAR'
def camera(pos,alvo,lente,foco=None,f=2.8,giro=None,cima=None):
    d=bpy.data.cameras.new('c');d.sensor_fit='VERTICAL';d.sensor_height=36;d.clip_start=.005;d.clip_end=2000;o=bpy.data.objects.new('c',d);bpy.context.collection.objects.link(o);bpy.context.scene.camera=o
    d.lens=lente(0) if callable(lente) else lente
    if callable(lente):val(d,'lens',lente)
    def tremor(b,k):return noise.noise(Vector((b*.55,k*7.3,1.7)))
    def rot(b):
        v=Vector(alvo(b))-Vector(pos(b));q=v.to_track_quat('-Z','Y').to_euler()
        if cima:
            z=-v.normalized();x=Vector(cima(b)).cross(z).normalized();q=Matrix((x,z.cross(x),z)).transposed().to_euler()
        q.x+=tremor(b,1)*.0035;q.y+=(giro(b) if giro else 0);q.z+=tremor(b,2)*.0035;return q
    mov(o,pos,rot)
    d.dof.use_dof=True;d.dof.aperture_fstop=f;d.dof.aperture_blades=0
    val(d.dof,'focus_distance',foco or (lambda b:(Vector(alvo(b))-Vector(pos(b))).length));return o
def mundo(hdr=None,forca=.3,cor=(0,0,0),giro=0):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;n=w.node_tree;b=n.nodes['Background'];b.inputs[0].default_value=(*cor,1);b.inputs[1].default_value=forca
    if hdr:
        e=n.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(AQ+'tex/'+hdr+'.hdr');m=n.nodes.new('ShaderNodeMapping');t=n.nodes.new('ShaderNodeTexCoord');m.inputs['Rotation'].default_value[2]=giro
        n.links.new(t.outputs['Generated'],m.inputs[0]);n.links.new(m.outputs[0],e.inputs[0]);n.links.new(e.outputs[0],b.inputs[0])
    return b
# ---- materiais ----
def mat(cor=(.5,.5,.5),rug=.5,metal=0,emit=None,forca=1,vidro=0,ior=1.45,verniz=0,sss=0,alfa=1,nome='m'):
    m=bpy.data.materials.new(nome);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];i=p.inputs
    i['Base Color'].default_value=(*cor,1);i['Roughness'].default_value=rug;i['Metallic'].default_value=metal;i['Transmission Weight'].default_value=vidro;i['IOR'].default_value=ior;i['Coat Weight'].default_value=verniz;i['Coat Roughness'].default_value=.12;i['Alpha'].default_value=alfa
    if sss and SSS:i['Subsurface Weight'].default_value=sss;i['Subsurface Radius'].default_value=(.3,.12,.05);i['Subsurface Scale'].default_value=.12
    if emit:i['Emission Color'].default_value=(*emit,1);i['Emission Strength'].default_value=forca
    return m
def prin(m):return m.node_tree.nodes['Principled BSDF']
def emissor(cor,forca):
    m=bpy.data.materials.new('e');m.use_nodes=True;n=m.node_tree;n.nodes.clear();e=n.nodes.new('ShaderNodeEmission');o=n.nodes.new('ShaderNodeOutputMaterial');n.links.new(e.outputs[0],o.inputs[0]);e.inputs[0].default_value=(*cor,1);e.inputs[1].default_value=forca;return m
def forca_de(m):return m.node_tree.nodes['Emission'].inputs[1]
def imagem(arq,forca=0,rug=.5,alfa=False,verniz=0,seq=None):
    m=mat(rug=rug,verniz=verniz);n=m.node_tree;t=n.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(AQ+arq);p=prin(m);t.extension='EXTEND'
    if seq:t.image.source='SEQUENCE';t.image_user.frame_duration=seq[1];t.image_user.frame_start=seq[0];t.image_user.frame_offset=-1+seq[2];t.image_user.use_auto_refresh=True
    if forca:p.inputs['Base Color'].default_value=(0,0,0,1);n.links.new(t.outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=forca
    else:n.links.new(t.outputs[0],p.inputs['Base Color'])
    if alfa:n.links.new(t.outputs[1],p.inputs['Alpha'])
    return m
def pbr(nome,esc=1,cor=(1,1,1),rug=None,molhado=0,normal=1,metal=0,verniz=0):
    """textura do Poly Haven em coordenada de objeto, projeção em caixa; molhado = poças por ruído"""
    m=mat(metal=metal,verniz=verniz);n=m.node_tree;N=n.nodes.new;K=n.links.new;p=prin(m);tc=N('ShaderNodeTexCoord');mp=N('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/esc,)*3;K(tc.outputs['Object'],mp.inputs[0])
    def tx(s,nc=True):
        t=N('ShaderNodeTexImage');t.image=bpy.data.images.load(AQ+f'tex/{nome}_{s}.jpg',check_existing=True);t.projection='BOX';t.projection_blend=.1
        if nc:t.image.colorspace_settings.name='Non-Color'
        K(mp.outputs[0],t.inputs[0]);return t
    mx=N('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;K(tx('d',False).outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(*cor,1);col=mx.outputs[2]
    ro=tx('r').outputs[0];nm=N('ShaderNodeNormalMap');nm.inputs[0].default_value=normal;K(tx('n').outputs[0],nm.inputs[1])
    if rug is not None:
        mr=N('ShaderNodeMath');mr.operation='MULTIPLY';mr.inputs[1].default_value=rug;K(ro,mr.inputs[0]);ro=mr.outputs[0]
    if molhado:
        z=N('ShaderNodeTexNoise');z.inputs['Scale'].default_value=.55;z.inputs['Detail'].default_value=4;K(tc.outputs['Object'],z.inputs['Vector']);rp=N('ShaderNodeMapRange');rp.inputs[1].default_value=.60-.2*molhado;rp.inputs[2].default_value=.68-.2*molhado;K(z.outputs[0],rp.inputs[0])
        a=N('ShaderNodeMix');a.data_type='FLOAT';K(rp.outputs[0],a.inputs[0]);K(ro,a.inputs[2]);a.inputs[3].default_value=.035;ro=a.outputs[0]
        iv=N('ShaderNodeMapRange');iv.inputs[3].default_value=normal*.7;iv.inputs[4].default_value=.03;K(rp.outputs[0],iv.inputs[0]);K(iv.outputs[0],nm.inputs[0])
        e=N('ShaderNodeMix');e.data_type='RGBA';K(rp.outputs[0],e.inputs[0]);K(col,e.inputs[6]);e.inputs[7].default_value=(.012,.012,.014,1);col=e.outputs[2]
    K(col,p.inputs['Base Color']);K(ro,p.inputs['Roughness']);K(nm.outputs[0],p.inputs['Normal']);return m
# ---- geometria ----
def obj(me,m=None,liso=False,pai=None,nome='o'):
    o=bpy.data.objects.new(nome,me);bpy.context.collection.objects.link(o)
    if m:me.materials.append(m)
    if liso:
        for p in me.polygons:p.use_smooth=True
    if pai:o.parent=pai
    return o
def vazio(loc=(0,0,0),pai=None):
    o=bpy.data.objects.new('v',None);bpy.context.collection.objects.link(o);o.location=loc;o.parent=pai;return o
def malha(v,f):
    me=bpy.data.meshes.new('m');me.from_pydata([tuple(x) for x in v],[],f);me.update();return me
def caixa(c,t,m,bis=0,pai=None,seg=3):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=t,verts=bm.verts)
    if bis:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bis,segments=seg,affect='EDGES',profile=.5)
    me=bpy.data.meshes.new('b');bm.to_mesh(me);bm.free();o=obj(me,m,bis>0,pai);o.location=c;return o
def cil(c,r,h,m,seg=48,pai=None,r2=None,bis=0):
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=h)
    if bis:bmesh.ops.bevel(bm,geom=[e for e in bm.edges if len(e.link_faces)==2 and any(len(f.verts)>4 for f in e.link_faces)],offset=bis,segments=3,affect='EDGES',profile=.5)
    me=bpy.data.meshes.new('b');bm.to_mesh(me);bm.free();o=obj(me,m,False,pai);o.location=c
    for p in me.polygons:p.use_smooth=len(p.vertices)==4
    return o
def torno(perfil,m,seg=64,pai=None):
    v=[];f=[];n=len(perfil)
    for i in range(seg):
        a=2*math.pi*i/seg
        for r,z in perfil:v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(seg):
        for j in range(n-1):a=i*n+j;b=((i+1)%seg)*n+j;f.append((a,b,b+1,a+1))
    return obj(malha(v,f),m,True,pai)
def plano(c,w,h,m,pai=None,rot=(math.pi/2,0,0)):
    """retângulo com UV; de pé, virado pra -y por padrão"""
    me=malha([(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],[(0,1,2,3)]);u=me.uv_layers.new()
    for i,q in enumerate([(0,0),(1,0),(1,1),(0,1)]):u.data[i].uv=q
    o=obj(me,m,False,pai);o.location=c;o.rotation_euler=rot;return o
FT={}
def texto(s,tam,m,ext=0,bis=0,arq='img/Archivo.ttf',tubo=0,alinha='CENTER',pai=None,esp=1):
    c=bpy.data.curves.new('t','FONT');c.body=s;c.size=tam
    if arq not in FT:FT[arq]=bpy.data.fonts.load(AQ+arq)
    c.font=FT[arq];c.align_x=alinha;c.align_y='CENTER';c.space_character=esp
    if tubo:c.fill_mode='NONE';c.bevel_depth=tubo;c.bevel_resolution=2
    else:c.extrude=ext;c.bevel_depth=bis;c.bevel_resolution=2
    c.resolution_u=6;c.materials.append(m);o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);o.rotation_euler=(math.pi/2,0,0);o.parent=pai;return o
def luz(tipo,loc,en,cor=(1,1,1),tam=1,alvo=None,ang=45,pai=None,mistura=.6,tam_y=None):
    d=bpy.data.lights.new('l',tipo);d.energy=en;d.color=cor
    if tipo=='AREA':
        d.size=tam
        if tam_y:d.shape='RECTANGLE';d.size_y=tam_y
    elif tipo=='SUN':d.angle=tam
    else:d.shadow_soft_size=tam
    if tipo=='SPOT':d.spot_size=math.radians(ang);d.spot_blend=mistura
    o=bpy.data.objects.new('l',d);bpy.context.collection.objects.link(o);o.location=loc;o.parent=pai
    if alvo is not None:o.rotation_euler=(Vector(alvo)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    return o
AS={}
def modelo(nome,partes=None,loc=(0,0,0),rot=0,esc=1,zera=True):
    """coloca partes de um modelo do Poly Haven; zera = centro da base da peça vira a origem"""
    if nome not in AS:
        a=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=AQ+f'ph/{nome}/{nome}.gltf');AS[nome]={}
        for o in set(bpy.data.objects)-a:
            if o.type=='MESH':
                me=o.data;me.transform(o.matrix_world);AS[nome][o.name]=me
            bpy.data.objects.remove(o)
    ps=partes or list(AS[nome]);v=np.vstack([[tuple(x) for x in Vb(AS[nome][p])] for p in ps]);mn,mx=v.min(0),v.max(0)
    e=vazio(loc);e.rotation_euler=(0,0,rot);e.scale=(esc,)*3 if isinstance(esc,(int,float)) else esc
    for p in ps:
        o=bpy.data.objects.new(p,AS[nome][p]);bpy.context.collection.objects.link(o);o.parent=e
        if zera:o.location=(-(mn[0]+mx[0])/2,-(mn[1]+mx[1])/2,-mn[2])
    return e
def Vb(me):
    a=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',a);return a.reshape(-1,3)
# ---- celular (unidade: metro; k aumenta) ----
def celular(k=1,tela=None,pai=None,cor=(.035,.033,.034)):
    e=vazio(pai=pai);w,h,t=.0745*k,.158*k,.0082*k;R=.0125*k
    def placa(w,h,t,r,y,m,bis):
        v=[]
        for cx,cz,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
            for i in range(13):a=math.radians(a0+i*7.5);v.append((cx+r*math.cos(a),cz+r*math.sin(a)))
        bm=bmesh.new();fs=[bm.verts.new((x,y-t/2,z)) for x,z in v];ts=[bm.verts.new((x,y+t/2,z)) for x,z in v];n=len(v);bm.faces.new(fs);bm.faces.new(ts[::-1])
        for i in range(n):bm.faces.new((fs[i],ts[i],ts[(i+1)%n],fs[(i+1)%n]))
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        if bis:bmesh.ops.bevel(bm,geom=[q for q in bm.edges if any(len(f.verts)>4 for f in q.link_faces)],offset=bis,segments=3,affect='EDGES',profile=.5)
        uv=bm.loops.layers.uv.new()
        for f in bm.faces:
            for l in f.loops:l[uv].uv=(l.vert.co.x/w+.5,l.vert.co.z/h+.5)
        me=bpy.data.meshes.new('p');bm.to_mesh(me);bm.free();o=obj(me,m,False,e)
        for q in me.polygons:q.use_smooth=len(q.vertices)==4
        return o
    metal=mat((.32,.30,.29),.24,1);placa(w,h,t,R,0,metal,.0011*k);placa(w-.0016*k,h-.0016*k,t+.0006*k,R-.0008*k,0,mat(cor,.09,verniz=1),.0003*k)
    if tela:
        s=placa(w-.0052*k,h-.0052*k,.0001*k,R-.0026*k,-t/2-.00042*k,tela,0);s.name='tela'
    cil((0,-t/2-.0005*k,h/2-.0078*k),.0001*k,.00001*k,mat((0,0,0),.1))
    il=caixa((0,-t/2-.0005*k,h/2-.0085*k),(.019*k,.00012*k,.0052*k),mat((0,0,0),.9),0,e);prin(il.data.materials[0]).inputs['Specular IOR Level'].default_value=0
    ca=caixa((-.0165*k,t/2+.0010*k,h/2-.022*k),(.034*k,.0022*k,.036*k),mat(cor,.2,verniz=1),.001*k,e)
    for x,z in((-.0245,-.0135),(-.0245,-.0305),(-.0085,-.022)):
        c=cil((x*k,t/2+.0026*k,h/2+z*k),.0068*k,.0022*k,metal,40,e);c.rotation_euler=(math.pi/2,0,0);g=cil((x*k,t/2+.0038*k,h/2+z*k),.0052*k,.0004*k,mat((.004,.005,.012),.02,verniz=1),40,e);g.rotation_euler=(math.pi/2,0,0)
    return e
# ---- hambúrguer (raio 1, partes separadas) ----
def ruido(p,e,s=0):return noise.noise(Vector(p)*e+Vector((s,s*1.7,s*.3)))
def _rampa(m,entrada,pontos):
    n=m.node_tree;r=n.nodes.new('ShaderNodeValToRGB');c=r.color_ramp
    while len(c.elements)<len(pontos):c.elements.new(.5)
    for e,(x,k) in zip(c.elements,pontos):e.position=x;e.color=(*k,1)
    n.links.new(entrada,r.inputs[0]);return r.outputs[0]
def _bump(m,esc,f,dist=.02,det=6):
    n=m.node_tree;t=n.nodes.new('ShaderNodeTexCoord');z=n.nodes.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=esc;z.inputs['Detail'].default_value=det;n.links.new(t.outputs['Object'],z.inputs['Vector']);b=n.nodes.new('ShaderNodeBump');b.inputs[0].default_value=f;b.inputs[1].default_value=dist;n.links.new(z.outputs[0],b.inputs['Height']);n.links.new(b.outputs[0],prin(m).inputs['Normal']);return z.outputs[0]
def hamburguer(pai=None):
    M={}
    pao=mat(rug=.34,verniz=.45,sss=.15);n=pao.node_tree;g=n.nodes.new('ShaderNodeTexCoord');s=n.nodes.new('ShaderNodeSeparateXYZ');n.links.new(g.outputs['Object'],s.inputs[0]);z=_bump(pao,9,.22,.02)
    ad=n.nodes.new('ShaderNodeMath');ad.operation='MULTIPLY_ADD';ad.inputs[1].default_value=.22;n.links.new(z,ad.inputs[0]);n.links.new(s.outputs[2],ad.inputs[2])
    n.links.new(_rampa(pao,ad.outputs[0],[(.02,(.80,.52,.24)),(.17,(.74,.38,.12)),(.38,(.50,.17,.035)),(.72,(.30,.075,.012))]),prin(pao).inputs['Base Color'])
    miolo=mat((.86,.66,.38),.8);_bump(miolo,30,.6,.03)
    def desl(o,a,e,s=0):
        for v in o.data.vertices:
            r=ruido(v.co,e,s);v.co+=v.co.normalized()*r*a
    # tampa
    t=vazio(pai=pai);pf=[(0,.0),(.9,.0),(1.0,.05),(1.045,.13),(1.03,.24),(.97,.36),(.86,.48),(.70,.585),(.5,.66),(.28,.70),(.1,.715),(0,.717)]
    fino=[]
    for i in range(len(pf)-1):
        for k in range(4):fino.append((L(pf[i][0],pf[i+1][0],k/4),L(pf[i][1],pf[i+1][1],k/4)))
    c=torno(fino+[pf[-1]],pao,96,t);desl(c,.035,1.6);c.modifiers.new('s','SUBSURF').render_levels=1;cil((0,0,-.004),.93,.02,miolo,64,t)
    se=mat((.86,.70,.42),.4,verniz=.3);bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=10,v_segments=6,radius=1);bmesh.ops.scale(bm,vec=(.036,.021,.012),verts=bm.verts);sm=bpy.data.meshes.new('s');bm.to_mesh(sm);bm.free();sm.materials.append(se)
    for p in sm.polygons:p.use_smooth=True
    r=random.Random(3);co=[v for v in c.data.vertices if v.co.z>.33]
    for v in r.sample(co,150):
        if r.random()>.35+.65*(v.co.xy.length/.95):continue
        o=bpy.data.objects.new('g',sm);bpy.context.collection.objects.link(o);o.parent=t;o.location=v.co*1.004;q=v.normal.to_track_quat('Z','Y');o.rotation_euler=(q@Euler((0,0,r.random()*6.3)).to_quaternion()).to_euler()
    M['tampa']=t
    b=vazio(pai=pai);pf=[(0,0),(.86,0),(.97,.05),(1.02,.13),(1.0,.22),(.94,.26),(0,.262)];fino=[]
    for i in range(len(pf)-1):
        for k in range(4):fino.append((L(pf[i][0],pf[i+1][0],k/4),L(pf[i][1],pf[i+1][1],k/4)))
    q=torno(fino+[pf[-1]],pao,96,b);desl(q,.03,1.6,5);cil((0,0,.262),.93,.02,miolo,64,b);M['base']=b
    # carne
    ca=mat(rug=.42,verniz=.55);h=_bump(ca,7,1,.12,9);ca.node_tree.links.new(_rampa(ca,h,[(.32,(.010,.004,.002)),(.5,(.075,.024,.010)),(.66,(.20,.075,.030))]),prin(ca).inputs['Base Color'])
    for k in(1,2):
        pf=[(0,0),(.4,0),(.8,0),(.98,.03),(1.05,.11),(1.03,.2),(.95,.25),(.7,.262),(.35,.262),(0,.262)];fino=[]
        for i in range(len(pf)-1):
            for j in range(5):fino.append((L(pf[i][0],pf[i+1][0],j/5),L(pf[i][1],pf[i+1][1],j/5)))
        o=torno(fino+[pf[-1]],ca,160,pai)
        for v in o.data.vertices:
            d=ruido(v.co,3.2,k*9)*.07+ruido(v.co,9,k*3)*.045+ruido(v.co,20,k)*.02;u=Vector((v.co.x,v.co.y,(v.co.z-.13)*2)).normalized();v.co+=u*d
        M[f'carne{k}']=o
    # queijo
    qj=mat((1.0,.36,.022),.26,sss=.25,verniz=.35);_bump(qj,3,.08,.02)
    for k in(1,2):
        N=56;v=[];f=[];a=math.radians(12+k*38);S=1.03
        for i in range(N+1):
            for j in range(N+1):
                x=(i/N*2-1)*S;y=(j/N*2-1)*S;x*=.98;X=x*math.cos(a)-y*math.sin(a);Y=x*math.sin(a)+y*math.cos(a);r=math.hypot(X,Y);e=max(0,r-.93)
                an=math.atan2(Y,X);g=1+.35*math.sin(an*5+k);z=-min(.30,(e**1.1)*1.05*g)+.012*ruido((X,Y,k),3);q=1-.50*e/max(r,.01);v.append((X*q*1.09 if e else X*(1+.09*r/.93),Y*q*1.09 if e else Y*(1+.09*r/.93),z))
        for i in range(N):
            for j in range(N):a0=i*(N+1)+j;f.append((a0,a0+N+1,a0+N+2,a0+1))
        o=obj(malha(v,f),qj,True,pai);s=o.modifiers.new('s','SOLIDIFY');s.thickness=.045;s.offset=1;u=o.modifiers.new('b','BEVEL');u.width=.015;u.segments=2;M[f'queijo{k}']=o
    # alface
    al=mat(rug=.38,sss=.0,verniz=.25);n=al.node_tree;g=n.nodes.new('ShaderNodeVertexColor');g.layer_name='c';n.links.new(g.outputs[0],prin(al).inputs['Base Color']);prin(al).inputs['Transmission Weight'].default_value=0;_bump(al,14,.35,.03)
    tr=n.nodes.new('ShaderNodeBsdfTranslucent');n.links.new(g.outputs[0],tr.inputs[0]);ms=n.nodes.new('ShaderNodeMixShader');ms.inputs[0].default_value=.32;ou=n.nodes['Material Output'];n.links.new(prin(al).outputs[0],ms.inputs[1]);n.links.new(tr.outputs[0],ms.inputs[2]);n.links.new(ms.outputs[0],ou.inputs[0])
    A,Rr=260,22;v=[];f=[];c=[]
    for i in range(A):
        t=2*math.pi*i/A
        for j in range(Rr+1):
            q=j/Rr;r=.35+.86*q;e=max(0,q-.45)/.55;d=1+.09*ruido((math.cos(t)*2,math.sin(t)*2,0),1.3)*e
            z=e**1.4*(.13*math.sin(t*17+3*ruido((math.cos(t),math.sin(t),1),2))+.09*math.sin(t*31+1)+.10*ruido((math.cos(t)*3,math.sin(t)*3,q*2),1.4))-.16*e*e
            v.append((r*d*math.cos(t),r*d*math.sin(t),z));w=e*.8+.2*abs(math.sin(t*17));c.append((L(.42,.10,w),L(.60,.30,w),L(.13,.018,w),1))
    for i in range(A):
        for j in range(Rr):a=i*(Rr+1)+j;b0=((i+1)%A)*(Rr+1)+j;f.append((a,b0,b0+1,a+1))
    me=malha(v,f);vc=me.color_attributes.new('c','FLOAT_COLOR','POINT')
    for i,k in enumerate(c):vc.data[i].color=k
    M['alface']=obj(me,al,True,pai)
    # tomate e cebola
    to=vazio(pai=pai);tm=mat((.55,.025,.012),.16,sss=.2,verniz=.8);_bump(tm,8,.12,.02)
    for i,(x,y) in enumerate(((.46,-.12),(-.32,.40),(-.28,-.46))):
        o=cil((x,y,.055+.012*i),.56,.1,tm,64,to,bis=.03);o.rotation_euler=(.03*i,-.04,0)
    M['tomate']=to;ce=vazio(pai=pai);cm=mat((.80,.62,.74),.2,sss=.15,verniz=.5);cr=mat((.32,.03,.16),.22,verniz=.5)
    for x,y,r in((.45,.35,.5),(-.42,.05,.52),(.1,-.5,.48),(.0,.1,.33)):
        for rr,mm in((r,cr),(r-.05,cm)):
            bpy.ops.mesh.primitive_torus_add(major_radius=rr,minor_radius=.034,major_segments=56,minor_segments=10,location=(x,y,.035));o=bpy.context.object;o.data.materials.append(mm);o.parent=ce
            for p in o.data.polygons:p.use_smooth=True
    M['cebola']=ce;return M
PILHA=dict(base=0,alface=.33,tomate=.36,cebola=.47,carne1=.52,queijo1=.80,carne2=.86,queijo2=1.14,tampa=1.17)

def tinge(nome,sat,val_,cor=(1,1,1)):
    """acalma a cor de um material importado"""
    for m in bpy.data.materials:
        if nome in m.name:
            n=m.node_tree;p=prin(m);l=[k for k in n.links if k.to_socket==p.inputs['Base Color']]
            if not l or n.nodes.get('TG'):continue
            h=n.nodes.new('ShaderNodeHueSaturation');h.name='TG';h.inputs[1].default_value=sat;h.inputs[2].default_value=val_;n.links.new(l[0].from_socket,h.inputs[4]);n.links.new(h.outputs[0],p.inputs['Base Color'])
def sem_reflexo(luzes,chao):
    """luzes que não aparecem no chão espelhado (light linking)"""
    c=bpy.data.collections.new('LL')
    for o in bpy.data.objects:
        if o.type in('MESH','CURVE','FONT') and o!=chao:c.objects.link(o)
    for l in luzes:l.light_linking.receiver_collection=c
def so_camera(m,dir_,ind):
    """emissor forte pra câmera e fraco pra cena"""
    n=m.node_tree;e=n.nodes['Emission'];lp=n.nodes.new('ShaderNodeLightPath');r=n.nodes.new('ShaderNodeMapRange');r.inputs[3].default_value=ind;r.inputs[4].default_value=dir_;n.links.new(lp.outputs['Is Camera Ray'],r.inputs[0]);n.links.new(r.outputs[0],e.inputs[1]);return m
