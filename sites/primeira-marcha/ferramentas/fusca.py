# blender -b -P fusca.py -- cena.json   → carro (RGBA linear, EXR) + sombra, na câmera da foto
import bpy,math,sys,json
from mathutils import Vector
import os;P=os.getcwd()+'/';K=json.load(open(sys.argv[-1]))
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
bpy.ops.import_scene.gltf(filepath=P+'f0.glb');malhas=[o for o in bpy.data.objects if o.type=='MESH']
raiz=bpy.data.objects.new('raiz',None);S.collection.objects.link(raiz)
for o in malhas:
    m=o.matrix_world.copy();o.parent=None;o.matrix_world=m
    for p in o.data.polygons:p.use_smooth=True
bpy.context.view_layer.update()
V=[o.matrix_world@v.co for o in malhas for v in o.data.vertices];zmin=min(v.z for v in V);esc=4.1/(max(v.y for v in V)-min(v.y for v in V))
for o in malhas:o.parent=raiz
# rodas: pontos que tocam o chão
R={}
for v in V:
    if v.z<zmin+.03:R.setdefault((v.x>0,v.y>0),[]).append(v)
rodas=[((min(v.x for v in q)+max(v.x for v in q))/2,sum(v.y for v in q)/len(q),max(v.x for v in q)-min(v.x for v in q)) for q in R.values()];raio=.31/esc
print('RODAS',rodas,'esc',esc)
def material(m,i):
    if i==2:
        for q in m.node_tree.nodes:
            if q.type=='TEX_IMAGE' and 'color' in q.image.name:q.image=bpy.data.images.load(P+'cor2.png')
    t=m.node_tree;N=t.nodes;L=t.links;b=N['Principled BSDF'];tex=next(n for n in N if n.type=='TEX_IMAGE' and ('color' in n.image.name or 'cor2' in n.image.name));nm=next(n for n in N if n.type=='NORMAL_MAP');nm.inputs['Strength'].default_value=K.get('nm',[.05,.3,.4,.5])[i]
    def n(k,**a):
        x=N.new(k)
        for q,v in a.items():setattr(x,q,v)
        return x
    def M(op,a,b_=None,c=None,cl=False):
        x=n('ShaderNodeMath',operation=op,use_clamp=cl)
        for j,v in enumerate((a,b_,c)):
            if v is None:continue
            if isinstance(v,(int,float)):x.inputs[j].default_value=v
            else:L.new(v,x.inputs[j])
        return x.outputs[0]
    def mix(f,a,c):
        x=n('ShaderNodeMix',data_type='RGBA');L.new(f,x.inputs[0]) if not isinstance(f,(int,float)) else setattr(x.inputs[0],'default_value',f)
        for s,v in ((6,a),(7,c)):
            if isinstance(v,tuple):x.inputs[s].default_value=(*v,1)
            else:L.new(v,x.inputs[s])
        return x.outputs[2]
    def rampa(f,a,c):return M('MULTIPLY_ADD',f,c-a,a)
    im=n('ShaderNodeTexImage');im.image=bpy.data.images.load(P+f'pm{i}.png');im.image.colorspace_settings.name='Non-Color';sp=n('ShaderNodeSeparateColor');L.new(im.outputs[0],sp.inputs[0]);tinta,cromo=sp.outputs[0],sp.outputs[1]
    tc=n('ShaderNodeTexCoord');tc.object=raiz;xyz=n('ShaderNodeSeparateXYZ');L.new(tc.outputs['Object'],xyz.inputs[0]);X,Y,Z=xyz.outputs
    # dentro de alguma roda? r = distância ao cubo
    dentro=None;rr=None
    for (rx,ry,rw) in rodas:
        q=M('SQRT',M('ADD',M('POWER',M('SUBTRACT',Y,ry),2),M('POWER',M('SUBTRACT',Z,zmin+raio),2)));d=M('MULTIPLY',M('LESS_THAN',M('ABSOLUTE',M('SUBTRACT',X,rx)),rw/2+.05),M('LESS_THAN',q,raio*1.06))
        dentro=d if dentro is None else M('MAXIMUM',dentro,d);rr=M('MULTIPLY',d,q) if rr is None else M('ADD',rr,M('MULTIPLY',d,q))
    r=M('DIVIDE',rr,raio);pneu=M('MULTIPLY',dentro,M('GREATER_THAN',r,.67));calota=M('MULTIPLY',dentro,M('LESS_THAN',r,.37));aro=M('SUBTRACT',M('SUBTRACT',dentro,pneu),calota)
    nr=M('SUBTRACT',1,dentro);tinta=M('MULTIPLY',tinta,nr);cromo=M('MULTIPLY',cromo,nr)
    no=n('ShaderNodeTexNoise');no.inputs['Scale'].default_value=3;no.inputs['Detail'].default_value=9;L.new(tc.outputs['Object'],no.inputs['Vector'])
    fi=n('ShaderNodeTexNoise');fi.inputs['Scale'].default_value=55;fi.inputs['Detail'].default_value=6;L.new(tc.outputs['Object'],fi.inputs['Vector'])
    bo=n('ShaderNodeBevel',samples=3) if 0 else None
    cor=mix(tinta,tex.outputs[0],tuple(K['cor']));cor=mix(cromo,cor,(.62,.61,.6));cor=mix(pneu,cor,(.013,.0125,.012));cor=mix(aro,cor,tuple(K.get('aro',(.5,.47,.4))));cor=mix(calota,cor,(.62,.61,.6))
    # poeira da estrada: mais embaixo, manchada; e fina por cima de tudo
    alt=M('SUBTRACT',1,M('DIVIDE',M('SUBTRACT',Z,zmin),.75/esc),cl=True);po=M('MULTIPLY',M('POWER',alt,1.6),M('MULTIPLY_ADD',no.outputs[0],1.5,-.25),cl=True);po=M('ADD',M('MULTIPLY',po,M('MULTIPLY_ADD',pneu,-.3,K.get('poeira',.4))),M('MULTIPLY',fi.outputs[0],.02),cl=True)
    cor=mix(po,cor,(.19,.155,.12));L.new(cor,b.inputs['Base Color'])
    metal=M('MAXIMUM',cromo,calota);L.new(M('MULTIPLY',metal,M('SUBTRACT',1,po)),b.inputs['Metallic'])
    ro=M('ADD',M('MULTIPLY',tinta,.5),M('ADD',M('MULTIPLY',metal,.13),M('ADD',M('MULTIPLY',pneu,.82),M('MULTIPLY',aro,.4))));resto=M('SUBTRACT',1,M('ADD',tinta,M('ADD',metal,M('ADD',pneu,aro))),cl=True);ro=M('ADD',ro,M('MULTIPLY',resto,.55))
    ro=M('ADD',ro,M('ADD',M('MULTIPLY',po,.5),M('MULTIPLY',M('SUBTRACT',no.outputs[0],.5),.12)),cl=True);L.new(ro,b.inputs['Roughness'])
    L.new(M('MULTIPLY',M('ADD',tinta,aro),M('SUBTRACT',1,M('MULTIPLY',po,.9))),b.inputs['Coat Weight']);L.new(M('MULTIPLY_ADD',no.outputs[0],.09,.0),b.inputs['Coat Roughness'])
    # casca de laranja de leve no verniz
    bu=n('ShaderNodeBump');bu.inputs['Strength'].default_value=.006;bu.inputs['Distance'].default_value=.002;cas=n('ShaderNodeTexNoise');cas.inputs['Scale'].default_value=130;L.new(tc.outputs['Object'],cas.inputs['Vector']);L.new(cas.outputs[0],bu.inputs['Height']);L.new(nm.outputs[0],bu.inputs['Normal']);L.new(bu.outputs[0],b.inputs['Coat Normal'])
    if b.inputs['Alpha'].is_linked:
        # o vidro mora no mesmo material: onde o alfa é baixo vira vidro fino
        al=M('GREATER_THAN',tex.outputs[1],.85);L.remove(b.inputs['Alpha'].links[0]);b.inputs['Alpha'].default_value=1
        tr=n('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=(.72,.78,.75,1);gl=n('ShaderNodeBsdfGlossy');gl.inputs['Roughness'].default_value=.02;ge=n('ShaderNodeNewGeometry');dt=n('ShaderNodeVectorMath',operation='DOT_PRODUCT');L.new(ge.outputs['Normal'],dt.inputs[0]);L.new(ge.outputs['Incoming'],dt.inputs[1]);sch=M('MULTIPLY_ADD',M('POWER',M('SUBTRACT',1,M('ABSOLUTE',dt.outputs['Value']),cl=True),5),.9,.07);mv=n('ShaderNodeMixShader');L.new(sch,mv.inputs[0]);L.new(tr.outputs[0],mv.inputs[1]);L.new(gl.outputs[0],mv.inputs[2])
        df=n('ShaderNodeBsdfDiffuse');df.inputs[0].default_value=(.3,.27,.23,1);mp=n('ShaderNodeMixShader');L.new(M('MULTIPLY',no.outputs[0],.05),mp.inputs[0]);L.new(mv.outputs[0],mp.inputs[1]);L.new(df.outputs[0],mp.inputs[2])
        ms=n('ShaderNodeMixShader');L.new(al,ms.inputs[0]);L.new(mp.outputs[0],ms.inputs[1]);L.new(b.outputs[0],ms.inputs[2]);L.new(ms.outputs[0],N['Material Output'].inputs['Surface'])
    # lanterna acesa (traseira, laranja/vermelho da textura)
    if K.get('lanterna') and i in(0,2):
        hs=n('ShaderNodeSeparateColor',mode='HSV');L.new(tex.outputs[0],hs.inputs[0]);verm=M('MULTIPLY',M('GREATER_THAN',hs.outputs[1],.75),M('MULTIPLY',M('GREATER_THAN',hs.outputs[2],.08),M('MULTIPLY',M('LESS_THAN',Y,-1.2),M('LESS_THAN',M('ABSOLUTE',M('SUBTRACT',M('FRACT',M('ADD',hs.outputs[0],.5)),.5)),.09))))
        L.new(tex.outputs[0],b.inputs['Emission Color']);L.new(M('MULTIPLY',verm,K['lanterna']),b.inputs['Emission Strength'])
for i,m in enumerate(sorted({o.data.materials[0] for o in malhas},key=lambda m:m.name)):material(m,i)
for o in malhas:
    if 'Material01' in o.data.materials[0].name:
        # normais do modelo vinham com ondinha: recalcula
        import bmesh
        bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=2e-4);bm.to_mesh(o.data);bm.free()
        if 'custom_normal' in o.data.attributes:o.data.attributes.remove(o.data.attributes['custom_normal'])
        o.data.set_sharp_from_angle(angle=math.radians(38))
    d=o.modifiers.new('w','WELD');d.merge_threshold=1e-5
    if len(o.data.polygons)<7000 and 'Material01' in o.data.materials[0].name:
        s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=1;s.subdivision_type='CATMULL_CLARK' if 0 else 'SIMPLE'
if K.get('gente'):
    mt=bpy.data.materials.new('g');mt.use_nodes=True;mp=mt.node_tree.nodes['Principled BSDF'].inputs;mp['Base Color'].default_value=(.16,.085,.055,1);mp['Roughness'].default_value=.6
    mr=bpy.data.materials.new('r');mr.use_nodes=True;mr.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.05,.06,.09,1)
    mc=bpy.data.materials.new('cab');mc.use_nodes=True;mc.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.012,.009,.007,1)
    for sx in K['gente']:
        for (x,y,z,a,b,c,m) in [(0,.02,1.14,.075,.09,.115,mt),(0,-.02,1.185,.083,.095,.095,mc),(0,-.02,1.0,.05,.055,.08,mt),(0,-.04,.8,.215,.12,.2,mr),(.17,.06,.78,.06,.12,.13,mr),(-.17,.06,.78,.06,.12,.13,mr)]:
            bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,location=(sx+x,y,z));o=bpy.context.object;o.scale=(a,b,c);o.data.materials.append(m);o.parent=raiz
            for p in o.data.polygons:p.use_smooth=True
raiz.scale=(esc,)*3;raiz.rotation_euler=(0,0,math.radians(K['rumo']));x,z=K['pos'];c,s=1,0;raiz.location=(x,z,-zmin*esc)   # frente do modelo = +Y; rumo 0 = entrando na foto
# chão que só recebe sombra, com o tom do piso da foto
bpy.ops.mesh.primitive_plane_add(size=80,location=(0,20,0));ch=bpy.context.object;ch.is_shadow_catcher=True;mc=bpy.data.materials.new('chao');mc.use_nodes=True;mc.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*K['chao'],1);mc.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.9;ch.data.materials.append(mc)
if K.get('semvidro'):
    for m in bpy.data.materials:
        if m.node_tree and 'Material02' in m.name or 'Material03' in m.name:
            for q in list(m.node_tree.nodes):
                if q.type=='BSDF_GLOSSY' or q.type=='BSDF_DIFFUSE':q.inputs[0].default_value=(0,1,0,1)
                if q.type=='BSDF_TRANSPARENT':q.inputs[0].default_value=(1,1,1,1)
# luz
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;t=w.node_tree;bg=t.nodes['Background'];bg.inputs[1].default_value=K['ceu']
if K.get('hdr'):
    e=t.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(P+K['hdr']);tc=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value[2]=math.radians(K['giro_ceu']);t.links.new(tc.outputs[0],mp.inputs[0]);t.links.new(mp.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],bg.inputs[0])
else:
    tc=t.nodes.new('ShaderNodeTexCoord');sx=t.nodes.new('ShaderNodeSeparateXYZ');t.links.new(tc.outputs[0],sx.inputs[0]);cr=t.nodes.new('ShaderNodeValToRGB');mr=t.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1;t.links.new(sx.outputs[2],mr.inputs[0]);t.links.new(mr.outputs[0],cr.inputs[0]);E=cr.color_ramp.elements;E[0].position=.47;E[0].color=(*K['baixo'],1);E[1].position=.54;E[1].color=(*K['meio'],1);q=E.new(1);q.color=(*K['alto'],1);t.links.new(cr.outputs[0],bg.inputs[0])
if K.get('sol'):
    l=bpy.data.lights.new('sol','SUN');l.energy=K['sol'];l.angle=math.radians(.8);l.color=(1,.95,.88);o=bpy.data.objects.new('sol',l);S.collection.objects.link(o);az,el=map(math.radians,K['sol_dir']);o.rotation_euler=Vector((math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),math.sin(el))).to_track_quat('Z','Y').to_euler()
if K.get('farol'):
    for sx in(-1,1):
        l=bpy.data.lights.new('f','SPOT');l.energy=K['farol'];l.spot_size=math.radians(70);l.spot_blend=1;l.color=(1,.82,.55);l.shadow_soft_size=.08;o=bpy.data.objects.new('f',l);S.collection.objects.link(o);o.parent=raiz;o.location=(sx*.565/esc,1.9/esc,.735/esc+zmin);o.rotation_euler=Vector((0,-1,.12)).to_track_quat('Z','Y').to_euler()
W,H=K['tam'];c=bpy.data.cameras.new('c');c.sensor_width=36;c.lens=K['f']*36/W;c.clip_start=.05;o=bpy.data.objects.new('c',c);S.collection.objects.link(o);S.camera=o;o.location=(0,0,K['alt'])
if K.get('pitch'):o.rotation_euler=(math.pi/2-math.atan((H/2-K['hor'])/K['f']),math.radians(K.get('rola',0)),0)
else:o.rotation_euler=(math.pi/2,0,0);c.shift_y=-(H/2-K['hor'])/W
S.render.engine='CYCLES';C=S.cycles;C.samples=K.get('am',64);C.use_adaptive_sampling=True;C.adaptive_threshold=.02;C.use_denoising=True;C.transparent_max_bounces=16;C.max_bounces=8;C.sample_clamp_indirect=4
S.render.film_transparent=True;C.film_transparent_glass=True;S.render.resolution_x,S.render.resolution_y=W,H;S.render.resolution_percentage=K.get('pc',100)
def borda(B):S.render.use_border=True;S.render.use_crop_to_border=True;S.render.border_min_x,S.render.border_max_x,S.render.border_min_y,S.render.border_max_y=B[0]/W,B[2]/W,1-B[3]/H,1-B[1]/H
S.view_settings.view_transform='Raw';S.render.image_settings.file_format='OPEN_EXR';S.render.image_settings.color_mode='RGBA';S.render.use_persistent_data=True
if 'passos' in K:
    import os
    L=[]
    for n,(x,z,r) in enumerate(K['passos']):
        # caixa: cantos do carro + sombra (que cai pra esquerda 1,7 m)
        q=[]
        for a_ in(-.95,.95):
            for b_ in(-2.2,2.2):
                for h in(0,1.6):
                    for s_ in(0,-1.75):
                        if s_ and h:continue
                        t=math.radians(r);X=x+a_*math.cos(t)-b_*math.sin(t)+s_;Z=max(.8,z+a_*math.sin(t)+b_*math.cos(t));q.append((W/2+X*K['f']/Z,K['hor']+(K['alt']-h)*K['f']/Z))
        B=[max(0,int(min(u[0] for u in q))-14),max(0,int(min(u[1] for u in q))-14),min(W,int(max(u[0] for u in q))+14),min(H,int(max(u[1] for u in q))+14)];L.append(B)
        if B[2]-B[0]<8 or B[3]-B[1]<8:continue
        f=P+f"{K['sai']}{n:03d}.exr"
        if os.path.exists(f) or n%K.get('de',1)!=K.get('parte',0):continue
        raiz.location=(x,z,-zmin*esc);raiz.rotation_euler=(0,0,math.radians(r));borda(B);S.render.filepath=f;bpy.ops.render.render(write_still=True)
    json.dump(L,open(P+K['sai']+'caixas.json','w'))
else:
    borda(K['caixa']);S.render.filepath=P+K['sai'];bpy.ops.render.render(write_still=True)
