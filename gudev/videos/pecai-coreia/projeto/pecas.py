import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from base import *
import numpy as np
def imgtex(m,arq,sock='Base Color'):
    nt=m.node_tree; t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(D+'/'+arq,check_existing=True); t.extension='EXTEND'; nt.links.new(t.outputs[0],nt.nodes['Principled BSDF'].inputs[sock]); return t
def meia(t): # meia-largura do morango (0=cabo, 1=ponta)
    return .5*(max(0,math.sin(math.pi*min(1,(t*.93+.07))**.72))**.62)*(1-.18*t)
def junta(obs,nome):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0]; bpy.ops.object.join(); o=bpy.context.object; o.name=nome; return o
def morango(nome,folhas=True,seed=1,L=1.12):
    # metade: corte olhando -Y, casca pra +Y. origem no centro
    rnd=random.Random(seed)
    mc=mat(nome+'_corte',Roughness=.36,Specular_IOR_Level=.4,Subsurface_Weight=.3,Subsurface_Scale=.05,Coat_Weight=.30,Coat_Roughness=.16); mc.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value=(1,.2,.1); imgtex(mc,'tx_morango.png'); bump(mc,[(14,.35),(60,.18)],.009)
    ms=mat(nome+'_casca',Base_Color=(.50,.006,.008),Roughness=.24,Subsurface_Weight=.25,Subsurface_Scale=.05,Coat_Weight=.6,Coat_Roughness=.1); ms.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value=(1,.1,.05); bump(ms,[(50,.12)],.008)
    me=mat(nome+'_semente',Base_Color=(.62,.36,.07),Roughness=.4)
    seeds=[]; n=0
    for i in range(420):
        t=.05+.92*((i+.5)/420); a=(i*2.39996)%math.tau
        if a<math.pi: seeds.append((t,a))
    sel=[]
    for t,a in seeds:
        w=meia(t); p=Vector((w*math.cos(a),w*math.sin(a),L*(.5-t)))
        if all((p-q[0]).length>.078 for q in sel): sel.append((p,t,a))
    bm=bmesh.new(); uv=bm.loops.layers.uv.new(); NT,NA=170,150; g=[]
    SP=np.array([list(q[0]) for q in sel])
    def desl(t):return .012*noise.noise(Vector((t*4,seed,0)))
    for i in range(NT+1):
        t=i/NT; w=max(meia(t),.002); ln=[]
        for j in range(NA+1):
            a=math.pi*j/NA; p=np.array((w*math.cos(a),w*math.sin(a)*.95,L*(.5-t))); d=np.sqrt(((SP-p)**2).sum(1)).min()
            k=-.020*math.exp(-(d/.023)**2)+.012*noise.noise(Vector(p)*3+Vector((seed,0,0)))
            nn=np.array((math.cos(a),math.sin(a),.3*(t-.4))); p=p+nn*k*min(1,math.sin(a)*4+.3); ln.append(bm.verts.new(p))
        g.append(ln)
    for i in range(NT):
        for j in range(NA): bm.faces.new((g[i][j],g[i][j+1],g[i+1][j+1],g[i+1][j])).material_index=0
    casca=novo('c',bm,ms)
    bm=bmesh.new(); uv=bm.loops.layers.uv.new(); M=40; h=[]
    for i in range(NT+1):
        ln=[]
        for j in range(M+1):
            s=1-2*j/M; e=g_co[i][0 if s>0 else 1] if False else None
            w=max(meia(i/NT),.002)*.996; x=s*w; bev=.022*max(0,(abs(s)-.86)/.14)**2
            ln.append((bm.verts.new((x,-.012+bev+.006*noise.noise(Vector((x*5,i/NT*5,seed)))-.012*math.exp(-(x/.05)**2)*0,L*(.5-i/NT))),(.5+.5*s*.98,1-(.02+.96*i/NT))))
        h.append(ln)
    for i in range(NT):
        for j in range(M):
            q=[h[i][j],h[i+1][j],h[i+1][j+1],h[i][j+1]]; f=bm.faces.new([x[0] for x in q])
            for l,x in zip(f.loops,q): l[uv].uv=x[1]
    corte=novo('k',bm,mc)
    bm=bmesh.new(); base=bmesh.new(); bmesh.ops.create_icosphere(base,subdivisions=2,radius=1); bv=[v.co.copy() for v in base.verts]; bf=[[v.index for v in f.verts] for f in base.faces]
    for p,t,a in sel:
        nn=Vector((math.cos(a),math.sin(a)*.95,.3*(t-.4))).normalized(); tz=Vector((0,0,1)); tx=tz.cross(nn).normalized(); ty=nn.cross(tx); c0=Vector((p.x,p.y*.95,p.z))-nn*.013
        vs=[bm.verts.new(c0+tx*c.x*.0085+ty*c.y*.0145*(1-.25*c.y)+nn*c.z*.007) for c in bv]
        for f in bf: bm.faces.new([vs[k] for k in f])
    sem=novo('s',bm,me); obs=[casca,corte,sem]
    if folhas:
        mf=mat(nome+'_folha',Base_Color=(.07,.17,.015),Roughness=.42,Subsurface_Weight=.0,Transmission_Weight=0,Coat_Weight=.15); nt=mf.node_tree; p=nt.nodes['Principled BSDF']
        uvn=nt.nodes.new('ShaderNodeUVMap'); w=nt.nodes.new('ShaderNodeTexWave'); w.bands_direction='DIAGONAL'; w.inputs['Scale'].default_value=2.2; w.inputs['Distortion'].default_value=3.5; w.inputs['Detail'].default_value=3; nt.links.new(uvn.outputs[0],w.inputs['Vector'])
        cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(.060,.150,.014,1); cr.color_ramp.elements[1].color=(.092,.200,.024,1); nt.links.new(w.outputs['Fac'],cr.inputs[0]); nt.links.new(cr.outputs[0],p.inputs['Base Color'])
        bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.22; bp.inputs['Distance'].default_value=.01; nt.links.new(w.outputs['Fac'],bp.inputs['Height']); nt.links.new(bp.outputs[0],p.inputs['Normal'])
        tr=nt.nodes.new('ShaderNodeBsdfTranslucent'); tr.inputs[0].default_value=(.25,.42,.04,1); mx=nt.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.3; nt.links.new(p.outputs[0],mx.inputs[1]); nt.links.new(tr.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],nt.nodes['Material Output'].inputs[0])
        bm=bmesh.new(); uv=bm.loops.layers.uv.new()
        for f in range(12):
            az=math.radians(-55+f*26+rnd.uniform(-9,9)); comp=rnd.uniform(.40,.58); larg=comp*rnd.uniform(.30,.40); el=rnd.uniform(.55,1.25); cur=rnd.uniform(-1.6,-.4); tor=rnd.uniform(-.7,.7); gr=[]; p=Vector((0,.03,L*.5-.03)); an=el
            for i in range(15):
                u=i/14; di=Vector((math.cos(az)*math.cos(an),math.sin(az)*math.cos(an),math.sin(an))); la=Vector((-math.sin(az),math.cos(az),0)); up=la.cross(di)*-1; ln=[]; b=larg*(math.sin(math.pi*min(1,u*.96+.04))**.75)*(1.25-u*.5)
                for j in range(7):
                    v=(j-3)/3; q=p+(la*math.cos(tor*u)+up*math.sin(tor*u))*v*b*.55+up*(abs(v)**1.5*b*.28); ln.append((bm.verts.new(q),(u,abs(v))))
                gr.append(ln); p=p+di*comp/14; an+=cur/14
            for i in range(14):
                for j in range(6):
                    q=[gr[i][j],gr[i+1][j],gr[i+1][j+1],gr[i][j+1]]; fc=bm.faces.new([x[0] for x in q])
                    for l,x in zip(fc.loops,q): l[uv].uv=x[1]
        fo=novo('f',bm,mf); fo.modifiers.new('s','SOLIDIFY').thickness=.006
        bpy.context.view_layer.objects.active=fo; bpy.ops.object.modifier_apply(modifier='s'); obs.append(fo)
    return junta(obs,nome)
def banana(nome,seed=1,R=.5,E=.36):
    mf=mat(nome+'_face',Roughness=.38,Subsurface_Weight=.22,Subsurface_Scale=.03,Coat_Weight=.25,Coat_Roughness=.2); mf.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value=(1,.7,.35); imgtex(mf,'tx_banana.png'); bump(mf,[(25,.2),(110,.2)],.008)
    ml=mat(nome+'_lado',Base_Color=(.80,.60,.27),Roughness=.5,Subsurface_Weight=.4,Subsurface_Scale=.08); ml.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value=(1,.7,.35); bump(ml,[(20,.25),(90,.25)],.01)
    bm=bmesh.new(); uv=bm.loops.layers.uv.new(); N=200; perfil=[(0,E/2)]+[(R*u,E/2+.004*math.sin(u*9+seed)) for u in np.linspace(.08,.95,16)]+[(R*.98,E/2-.008),(R,E/2-.025)]+[(R*(1+.012*math.sin(z*9)),z) for z in np.linspace(E/2-.05,-E/2+.05,12)]+[(R*.98,-E/2+.01),(R*.9,-E/2),(0,-E/2)]
    g=[]
    for k,(r,z) in enumerate(perfil):
        ln=[]
        for i in range(N):
            a=i/N*math.tau; f=1+.022*math.cos(5*a+seed)+.018*noise.noise(Vector((math.cos(a)*2,math.sin(a)*2,seed)))
            fib=0 if k<17 else -.008*max(0,math.cos(a*17+1.2*noise.noise(Vector((math.cos(a)*3,math.sin(a)*3,z*2)))))**8+.005*noise.noise(Vector((math.cos(a)*14,math.sin(a)*14,z*3)))
            ln.append((bm.verts.new((r*f*math.cos(a)*(1+fib/R),r*f*math.sin(a)*(1+fib/R),z+.006*noise.noise(Vector((r*math.cos(a)*5,r*math.sin(a)*5,seed))))),(.5+.5*r/R*math.cos(a)*.985,.5+.5*r/R*math.sin(a)*.985)))
        g.append(ln)
    for k in range(len(g)-1):
        for i in range(N):
            q=[g[k][i],g[k+1][i],g[k+1][(i+1)%N],g[k][(i+1)%N]]; fc=bm.faces.new([x[0] for x in q]); fc.material_index=0 if (k<17 or k>=len(g)-3) else 1
            for l,x in zip(fc.loops,q): l[uv].uv=x[1]
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); o=novo(nome,bm,mf); o.data.materials.append(ml); return o
def mats_granola():
    r=[]
    for i,c in enumerate([(.62,.30,.07),(.72,.44,.14),(.45,.18,.04),(.80,.56,.25)]):
        m=mat('aveia%d'%i,Base_Color=c,Roughness=.50,Subsurface_Weight=.2,Subsurface_Scale=.02,Coat_Weight=.35,Coat_Roughness=.2); nt=m.node_tree
        n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=22; n.inputs['Detail'].default_value=5; tc=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'],n.inputs[0]); cr=nt.nodes.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].position=.35; e[1].position=.65; e[0].color=(*[x*.55 for x in c],1); e[1].color=(*[min(1,x*1.3) for x in c],1)
        nt.links.new(n.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']); bump(m,[(35,.4),(130,.4)],.006); r.append(m)
    return r
def granola(nome,ms,seed,n):
    rnd=random.Random(seed); bm=bmesh.new(); base=bmesh.new(); bmesh.ops.create_icosphere(base,subdivisions=4,radius=1); bv=[v.co.copy() for v in base.verts]; bf=[[v.index for v in f.verts] for f in base.faces]
    for k in range(n):
        d=Vector((rnd.gauss(0,1),rnd.gauss(0,1),rnd.gauss(0,.8))).normalized()*(.055*n**.42*rnd.uniform(.55,1) if n>1 else 0); q=Euler((rnd.uniform(0,6),rnd.uniform(0,6),rnd.uniform(0,6))).to_matrix()
        a,b,c=rnd.uniform(.075,.10),rnd.uniform(.048,.064),rnd.uniform(.013,.019); of=Vector((rnd.random()*50,)*3); do=rnd.uniform(-1,1); vs=[]
        for v in bv:
            nn=1+.26*noise.noise(v*1.8+of)+.13*noise.noise(v*5+of)+.05*noise.noise(v*13+of); vin=-.38*math.exp(-(v.y/.09)**2)*(1-abs(v.x)**3)
            p=Vector((v.x*a*nn,v.y*b*nn,v.z*c*(1+.25*noise.noise(v*4+of))*(1+vin)+do*.012*(v.x**2))); vs.append(bm.verts.new(q@p+d))
        mi=rnd.choice((0,0,1,1,2,3))
        for f in bf: bm.faces.new([vs[i] for i in f]).material_index=mi
    o=novo(nome,bm)
    for m in ms: o.data.materials.append(m)
    return o
def acai_topo():
    bpy.ops.import_scene.gltf(filepath=D+'/d_acai.glb'); o=[x for x in bpy.context.selected_objects if x.type=='MESH'][0]; o.parent=None
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    o.data.transform(__import__('mathutils').Matrix.Rotation(math.pi/2,4,'Z')); o.name='topo'; o.data.materials.clear(); o.data.materials.append(bpy.data.materials.get('acai') or mat_acai()); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); return o
if __name__=='__main__':
    sc=cena(1100,620,20); c=sc.camera; c.data.dof.use_dof=False; c.data.type='ORTHO'; c.data.sensor_fit='AUTO'; c.data.ortho_scale=5; c.location=(0,-6,1.45); c.rotation_euler=(math.pi/2,0,0)
    a=morango('m1',True,1); a.location=(-1.8,0,1.9); a.rotation_euler=(0,.35,.25); b=morango('m2',False,2); b.location=(-1.8,0,.75); b.rotation_euler=(.2,2.6,math.pi+.5)
    x=banana('b1'); x.location=(-.5,0,1.9); x.rotation_euler=(1.0,.3,0); y=banana('b2',3); y.location=(-.5,0,.8); y.rotation_euler=(1.35,0,.5)
    ms=mats_granola()
    for i in range(8): g=granola('g%d'%i,ms,i,(1,3,5,8,2,6,4,1)[i]); g.location=(.45+(i%4)*.38,0,2.3-(i//4)*.45); g.rotation_euler=(1.2,i,0); g.scale=(1.3,)*3
    t=acai_topo(); t.location=(1.1,0,.75); t.scale=(1.1,)*3
    sc.render.filepath=D+'/pecas.png'; bpy.ops.render.render(write_still=True)
