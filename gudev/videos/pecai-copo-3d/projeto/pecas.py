import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from base import *
import numpy as np
def imgtex(m,arq,sock='Base Color'):
    nt=m.node_tree; t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(D+'/'+arq,check_existing=True); t.extension='EXTEND'; nt.links.new(t.outputs[0],nt.nodes['Principled BSDF'].inputs[sock]); return t
def meia(t): # meia-largura do morango (0=cabo, 1=ponta)
    w=.5*(max(0,math.sin(math.pi*min(1,(t*.93+.07))**.72))**.62)*(1-.18*t)
    return w*(.10+.90*math.sqrt(max(0,1-(1-t/.15)**2))) if t<.15 else w   # ombro redondo, não corte reto
def junta(obs,nome):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0]; bpy.ops.object.join(); o=bpy.context.object; o.name=nome; return o
def calice(nome,rnd,L):
    # cálice de morango: sépalas em estrela saindo do centro, deitadas no ombro, ponta fina virando; cabinho no meio
    mf=mat(nome+'_folha',Roughness=.52,Specular_IOR_Level=.35,Subsurface_Weight=0); nt=mf.node_tree; p=nt.nodes['Principled BSDF']; N=nt.nodes.new; K=nt.links.new
    uvn=N('ShaderNodeUVMap'); sp=N('ShaderNodeSeparateXYZ'); K(uvn.outputs[0],sp.inputs[0])
    # nervuras: saem do meio e sobem em ângulo (u - |v|*0.35), + nervura central clara
    a=N('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=-.30; K(sp.outputs['Y'],a.inputs[0]); K(sp.outputs['X'],a.inputs[2])
    s=N('ShaderNodeMath'); s.operation='MULTIPLY'; s.inputs[1].default_value=58; K(a.outputs[0],s.inputs[0]); sn=N('ShaderNodeMath'); sn.operation='SINE'; K(s.outputs[0],sn.inputs[0])
    pw=N('ShaderNodeMapRange'); pw.inputs['From Min'].default_value=.55; pw.inputs['From Max'].default_value=1; K(sn.outputs[0],pw.inputs[0])
    ce=N('ShaderNodeMapRange'); ce.inputs['From Min'].default_value=.12; ce.inputs['From Max'].default_value=.0; K(sp.outputs['Y'],ce.inputs[0])
    mx=N('ShaderNodeMath'); mx.operation='MAXIMUM'; K(ce.outputs[0],mx.inputs[0]); h=N('ShaderNodeMath'); h.operation='MULTIPLY'; h.inputs[1].default_value=.35; K(pw.outputs[0],h.inputs[0]); K(h.outputs[0],mx.inputs[1])
    tc=N('ShaderNodeTexCoord'); no=N('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=7; no.inputs['Detail'].default_value=5; K(tc.outputs['Object'],no.inputs[0])
    c1=N('ShaderNodeValToRGB'); e=c1.color_ramp.elements; e[0].position=.3; e[1].position=.72; e[0].color=(.026,.080,.009,1); e[1].color=(.085,.185,.022,1); K(no.outputs[0],c1.inputs[0])
    m1=N('ShaderNodeMix'); m1.data_type='RGBA'; m1.inputs['B'].default_value if False else None
    A,B=[x for x in m1.inputs if x.type=='RGBA']; K(mx.outputs[0],m1.inputs[0]); K(c1.outputs[0],A); B.default_value=(.20,.31,.075,1)
    # base mais clara, amarelada, onde encosta na fruta
    bs=N('ShaderNodeMapRange'); bs.inputs['From Min'].default_value=.28; bs.inputs['From Max'].default_value=.0; bs.inputs['To Max'].default_value=.6; K(sp.outputs['X'],bs.inputs[0])
    m2=N('ShaderNodeMix'); m2.data_type='RGBA'; A2,B2=[x for x in m2.inputs if x.type=='RGBA']; o1=[x for x in m1.outputs if x.type=='RGBA'][0]; o2=[x for x in m2.outputs if x.type=='RGBA'][0]; K(bs.outputs[0],m2.inputs[0]); K(o1,A2); B2.default_value=(.26,.34,.09,1); K(o2,p.inputs['Base Color'])
    bp=N('ShaderNodeBump'); bp.invert=True; bp.inputs['Strength'].default_value=.5; bp.inputs['Distance'].default_value=.006; K(mx.outputs[0],bp.inputs['Height']); K(bp.outputs[0],p.inputs['Normal'])
    tr=N('ShaderNodeBsdfTranslucent'); tr.inputs[0].default_value=(.22,.40,.03,1); ms=N('ShaderNodeMixShader'); ms.inputs[0].default_value=.28; K(p.outputs[0],ms.inputs[1]); K(tr.outputs[0],ms.inputs[2]); K(ms.outputs[0],nt.nodes['Material Output'].inputs[0])
    def fora(q,az):  # a sépala deita EM CIMA da fruta: nunca atravessa o corte nem a casca
        t=.5-q.z/L
        if t<=.02: return q
        k=min(1,(t-.02)/.07); k=k*k*(3-2*k); w=meia(min(1,t))+.022; r=math.hypot(q.x,q.y/.95); q=q.copy()
        if math.sin(az)<.10 and abs(q.x)<w:
            if q.y>-.040: q.y+=(-.040-.25*max(0,.10-abs(q.x))*0-q.y)*k
        elif r<w and r>1e-4: f=1+(w/r-1)*k; q.x*=f; q.y*=f
        return q
    topo=Vector((0,.05,L*.5-.035)); bm=bmesh.new(); uv=bm.loops.layers.uv.new(); NU,NV=26,4
    # (quantas, comprimento, largura, inclinação de saída): camada de baixo larga e deitada, a de cima estreita e mais em pé
    for cam,(n,c0,l0,e0) in enumerate([(7,.47,.135,.20),(5,.36,.085,.75)]):
        for f in range(n):
            az=math.radians(-14+208*(f+(.5 if cam else 0)+rnd.uniform(-.2,.2))/(n-1+cam)); frente=max(0,-math.sin(az))
            comp=c0*rnd.uniform(.80,1.12); larg=l0*rnd.uniform(.85,1.12); an=e0+rnd.uniform(-.08,.16)
            cai=-rnd.uniform(1.0,1.5)*(1+.35*frente); sobe=rnd.uniform(1.2,2.6)*(1-.80*frente); tor=rnd.uniform(-.6,.6); lado=rnd.uniform(-.45,.45); fz=rnd.uniform(0,6); q0=topo.copy(); gr=[]
            for i in range(NU+1):
                u=i/NU; azz=az+lado*u*u; di=Vector((math.cos(azz)*math.cos(an),math.sin(azz)*math.cos(an),math.sin(an))); la=Vector((-math.sin(azz),math.cos(azz),0)); up=di.cross(la).normalized()
                if up.z<0: up=-up
                # contorno de sépala: larga perto da base, ponta comprida e fina
                b=larg*(math.sin(math.pi*min(1,.16+.84*u)**.80)**.85)*(1-.10*u) if u<1 else 0.0; b=max(b,.0015)
                ln=[]
                for j in range(-NV,NV+1):
                    v=j/NV; serr=1+.035*math.sin(u*46+fz)*abs(v)**4; t=tor*u
                    q=q0+(la*math.cos(t)+up*math.sin(t))*v*b*serr+up*(abs(v)**1.4*b*.42+.010*math.sin(u*9+fz+v*2)*abs(v))
                    ln.append((bm.verts.new(fora(q,az)),(u,abs(v))))
                gr.append(ln); q0=q0+di*comp/NU; an+=(cai*(u<.42)+sobe*(u>=.42))/NU*1.5
            for i in range(NU):
                for j in range(2*NV):
                    q=[gr[i][j],gr[i+1][j],gr[i+1][j+1],gr[i][j+1]]; fc=bm.faces.new([x[0] for x in q])
                    for l,x in zip(fc.loops,q): l[uv].uv=x[1]
    fo=novo('f',bm,mf); fo.modifiers.new('s','SOLIDIFY').thickness=.007; bpy.context.view_layer.objects.active=fo; bpy.ops.object.modifier_apply(modifier='s')
    # cabinho cortado
    mt=mat(nome+'_cabo',Base_Color=(.17,.24,.055),Roughness=.5,Subsurface_Weight=.15,Subsurface_Scale=.03); bump(mt,[(40,.2)],.006)
    bm=bmesh.new(); an=[]; NS=16
    for i in range(15):
        u=i/14; c=topo+Vector((.05*u*u,.02*u,-.02+.20*u)); r=.034*(1.35-.55*min(1,u*2.2))*(1.12 if i>12 else 1); an.append([bm.verts.new(c+Vector((r*math.cos(k/NS*math.tau),r*math.sin(k/NS*math.tau),0))) for k in range(NS)])
    for x,y in zip(an,an[1:]):
        for k in range(NS): bm.faces.new((x[k],x[(k+1)%NS],y[(k+1)%NS],y[k]))
    bm.faces.new(an[-1]); return [fo,novo('cb',bm,mt)]
def morango(nome,folhas=True,seed=1,L=1.12):
    # metade: corte olhando -Y, casca pra +Y. origem no centro
    rnd=random.Random(seed)
    mc=mat(nome+'_corte',Roughness=.46,Specular_IOR_Level=.28,Subsurface_Weight=.22,Subsurface_Scale=.03,Coat_Weight=.14,Coat_Roughness=.10); mc.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value=(1,.2,.1); ti=imgtex(mc,'../../pecai-coreia/texturas-astra/tx_morango.jpg'); ga=mc.node_tree.nodes.new('ShaderNodeGamma'); ga.inputs[1].default_value=1.45; mc.node_tree.links.new(ti.outputs[0],ga.inputs[0]); mc.node_tree.links.new(ga.outputs[0],mc.node_tree.nodes['Principled BSDF'].inputs['Base Color']); bump(mc,[(14,.35),(60,.18)],.009)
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
        obs+=calice(nome,rnd,L)
    return junta(obs,nome)
def banana(nome,seed=1,R=.5,E=.36):
    mf=mat(nome+'_face',Roughness=.38,Subsurface_Weight=.22,Subsurface_Scale=.03,Coat_Weight=.25,Coat_Roughness=.2); mf.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value=(1,.7,.35); imgtex(mf,'../../pecai-coreia/texturas-astra/tx_banana.jpg'); bump(mf,[(25,.2),(110,.2)],.008)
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
NG=74 # pedaços no topo
def tam(i): return random.Random(900+i).choice((1,1,1,1,2,2,3,4,5))  # muito floco solto, alguns torrões
def mats_granola():
    r=[]
    # 0-3 aveia tostada (clara a escura), 4 casca de amêndoa, 5 uva-passa, 6 mel que gruda
    for i,(c,ru,co) in enumerate([((.55,.245,.036),.46,.22),((.44,.165,.022),.40,.35),((.68,.38,.095),.56,.08),((.20,.058,.009),.38,.4),((.74,.47,.18),.5,.05),((.040,.009,.009),.34,.35),((.36,.115,.010),.20,.65)]):
        m=mat('gra%d'%i,Roughness=ru,Subsurface_Weight=.18,Subsurface_Scale=.02,Coat_Weight=co,Coat_Roughness=.22); nt=m.node_tree; N=nt.nodes.new; K=nt.links.new
        tc=N('ShaderNodeTexCoord'); g=N('ShaderNodeNewGeometry')
        a=N('ShaderNodeTexNoise'); a.inputs['Scale'].default_value=26; a.inputs['Detail'].default_value=6; K(tc.outputs['Object'],a.inputs[0])
        cr=N('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].position=.30; e[1].position=.70; e[0].color=(*[x*k for x,k in zip(c,(.48,.36,.26))],1); e[1].color=(*[min(.9,x*1.30) for x in c],1); K(a.outputs[0],cr.inputs[0])
        hs=N('ShaderNodeHueSaturation'); mr=N('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=.50; mr.inputs['To Max'].default_value=1.35; K(g.outputs['Random Per Island'],mr.inputs[0]); K(mr.outputs[0],hs.inputs['Value']); K(cr.outputs[0],hs.inputs['Color']); K(hs.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
        bump(m,[(34,.7),(110,.8),(300,.4)] if i!=5 else [(16,.9),(45,.5)],.010 if i!=5 else .014); r.append(m)
    return r
_ico={}
def ico(n):
    if n not in _ico:
        b=bmesh.new(); bmesh.ops.create_icosphere(b,subdivisions=n,radius=1); _ico[n]=([v.co.copy() for v in b.verts],[[v.index for v in f.verts] for f in b.faces]); b.free()
    return _ico[n]
def floco(bm,rnd,M,c,k0=1):
    # aveia em flocos: disco oval fino, vinco no meio, borda irregular com 1 ou 2 rachas, levemente empenado
    bv,bf=ico(4 if k0==1 else 3); a=rnd.uniform(.066,.090)*k0; b=a*rnd.uniform(.66,.84); e=rnd.uniform(.0085,.013)*k0**.5; of=Vector((rnd.random()*50,rnd.random()*50,rnd.random()*50)); em=rnd.uniform(-1,1); em2=rnd.uniform(-1,1); ra=[(rnd.uniform(0,6.28),rnd.uniform(.05,.09),rnd.uniform(.12,.30)) for _ in range(rnd.choice((1,2,2,3)))]; vs=[]
    for v in bv:
        an=math.atan2(v.y,v.x); r=math.hypot(v.x,v.y); s=1 if v.z>=0 else -1
        k=1+.10*noise.noise(Vector((math.cos(an)*1.4,math.sin(an)*1.4,0))+of)+.05*noise.noise(Vector((math.cos(an)*5,math.sin(an)*5,0))+of)
        for q,l,d in ra:
            da=abs((an-q+math.pi)%math.tau-math.pi); k-=d*math.exp(-(da/l)**2)*r**5
        rr=r**.72*k; x=math.cos(an)*rr*a; y=math.sin(an)*rr*b
        esp=e*(1-r**7)**.5 if r<1 else 0; esp*=1+.75*noise.noise(Vector((x*34,y*34,s*3))+of)+.35*noise.noise(Vector((x*90,y*90,s*3))+of)
        vin=.60*math.exp(-(y/(.10*b+.002))**2)*(1-min(1,r)**4) if s>0 else 0
        z=s*esp*(1-vin)+em*.9*x*x/a*.35+em2*y*y/b*.35+.006*noise.noise(Vector((x*14,y*14,0))+of); vs.append(bm.verts.new(M@Vector((x,y,z))))
    for f in bf: bm.faces.new([vs[i] for i in f]).material_index=c
def pedaco(bm,rnd,M,t):
    bv,bf=ico(3); of=Vector((rnd.random()*50,)*3); vs=[]
    a,b,c=dict(am=(.085,.055,.010),pa=(.058,.042,.036),ar=(.046,.026,.024),me=(.05,.042,.03))[t]; k=rnd.uniform(.85,1.15)
    for v in bv:
        n=1+dict(am=.05,pa=.45,ar=.15,me=.35)[t]*noise.noise(v*(2.4 if t=='pa' else 1.8)+of); w=1-.38*v.x if t=='am' else 1; vs.append(bm.verts.new(M@Vector((v.x*a*n*k,v.y*b*n*w*k,v.z*c*n*k))))
    for f in bf: bm.faces.new([vs[i] for i in f]).material_index=dict(am=4,pa=5,ar=2,me=6)[t]
def granola(nome,ms,seed,n):
    from mathutils import Matrix
    rnd=random.Random(seed); bm=bmesh.new(); I=Matrix.Identity(4)
    if n==1:
        t=rnd.random()
        if t<.70: floco(bm,rnd,I,rnd.choice((0,0,1,2,3)))
        else: pedaco(bm,rnd,I,'am' if t<.82 else 'pa' if t<.92 else 'ar')
    else:
        R=.036*n**.42; pedaco(bm,rnd,Matrix.Scale(.72*n**.36,4),'me')   # miolo de mel e farelo
        T=int(n*3.6)+2
        for k in range(T):
            z=1-2*(k+.5)/T; an=k*2.39996+rnd.uniform(-.4,.4); d=Vector((math.sqrt(1-z*z)*math.cos(an),math.sqrt(1-z*z)*math.sin(an),z*.8))
            q=(d+Vector([rnd.gauss(0,.55) for _ in range(3)])).normalized().to_track_quat('Z','Y').to_matrix().to_4x4()@Matrix.Rotation(rnd.uniform(0,6.28),4,'Z')
            M=Matrix.Translation(d*R*rnd.uniform(.80,1.30))@q; t=rnd.random()
            if t<.72: floco(bm,rnd,M,rnd.choice((0,0,1,1,2,2,3)),rnd.uniform(.58,.92))
            else: pedaco(bm,rnd,M@Matrix.Scale(.8,4),'am' if t<.79 else 'ar' if t<.88 else 'pa' if t<.92 else 'me')
    o=novo(nome,bm)
    for m in ms: o.data.materials.append(m)
    return o
def acai_topo():
    bpy.ops.import_scene.gltf(filepath=D+'/d_acai.glb'); o=[x for x in bpy.context.selected_objects if x.type=='MESH'][0]; o.parent=None
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    o.data.transform(__import__('mathutils').Matrix.Rotation(math.pi/2,4,'Z')); o.name='topo'; o.data.materials.clear(); o.data.materials.append(bpy.data.materials.get('acai') or mat_acai()); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); return o
if __name__=='__main__':
    # bancada: olhar de perto antes de pôr no copo
    import realismo
    sc=cena(1100,900,40); realismo.aplica(sc); c=sc.camera; c.data.dof.use_dof=False; c.data.type='ORTHO'; c.data.sensor_fit='AUTO'; c.data.ortho_scale=2.9; c.location=(0,-6,2.1); c.rotation_euler=(1.45,0,0)
    a=morango('m1',True,1); a.location=(-.85,0,1.75); a.rotation_euler=(-.10,-.42,.18); a.scale=(.95,)*3
    b=morango('m3',True,5); b.location=(.35,0,1.75); b.rotation_euler=(-.35,.35,2.6); b.scale=(.8,)*3
    ms=mats_granola()
    for i in range(14): g=granola('g%d'%i,ms,300+i,(1,1,3,5,1,4,6,1,2,1,6,3,1,5)[i]); g.location=(-1.15+(i%7)*.38,-.2,.95-(i//7)*.40); g.rotation_euler=(1.0,i,.4*i); g.scale=(1.35,)*3
    x=banana('b1'); x.location=(1.12,0,1.75); x.rotation_euler=(1.3,.2,0); x.scale=(.6,)*3
    sc.render.filepath=D+'/pecas.png'; bpy.ops.render.render(write_still=True)
