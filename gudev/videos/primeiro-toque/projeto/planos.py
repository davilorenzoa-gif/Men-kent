PISO=lambda **k: mat("piso",tex="concrete_floor_worn_001",esc=k.pop("esc",.12),bump=k.pop("bump",.6),rmul=k.pop("rmul",.75),tint=k.pop("tint",(.16,.165,.18)),**k)
SALINA=lambda esc=.02,man=.012: mat("salina",tex="concrete_floor_worn_001",esc=esc,bump=.35,rmul=.55,tint=(.3,.29,.3),mancha=man)

def poste(x,y,h):
    pm=M["cinza"]; bpy.ops.mesh.primitive_cylinder_add(radius=h*.014,depth=h,location=(x,y,h/2)); o=bpy.context.object; o.data.materials.append(pm)
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y+h*.09,h)); b=bpy.context.object; b.scale=(h*.03,h*.2,h*.012); b.data.materials.append(pm)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=h*.022,location=(x,y+h*.17,h*.985)); s=bpy.context.object; s.data.materials.append(LAMP)

if P in "BC":
    # miniatura: a primeira peça é a laranja (é ela que vira o "_" do logo)
    n=20; ps=crescente(n,1,1.035,gap=.52); hits=[160]+[168+4*i for i in range(n-1)]
    objs=[]
    for i,p in enumerate(ps):
        objs.append(domino(p,M["laranja"] if i==0 else M["marfim"],M["marfim"] if i==0 else M["preto"],1 if i==0 else (i*2)%6+1,1 if i==0 else (i*5)%6+1,f"d{i}"))
    anima(ps,hits,objs); chao(PISO(esc=.11,rmul=.55))
    mundo("studio",.05,1.2)
    if P=="B":
        for o in objs[1:]: pass
        R=.42; bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=R); b=bpy.context.object; bpy.ops.object.shade_smooth(); b.data.materials.append(M["aco"])
        xi=-ps[0].T-R
        for f in range(F0-1,F1+2):
            k=160-f; x=xi-(k*.062 if k>0 else k*.004); b.location=(x,0,R); b.rotation_euler=(0,(x-xi)/R,0); b.keyframe_insert("location",frame=f); b.keyframe_insert("rotation_euler",frame=f)
        linear()
        area((-2.4,3.4,2.8),(0,0,.5),330,(1,.72,.45),.9); area((3.2,2.6,2.2),(0,0,.6),120,(1,.62,.36),.6); area((2.5,-3.5,1.6),(0,0,.5),16,(.55,.7,1),2.5); area((-5,-1.5,1.5),(0,0,.4),30,(1,.5,.25),.5,3)
        poeira(130,((-6,3),(-3,6),(.1,3)),.009,5)
        def cam_(f):
            u=ez((f-60)/104); return ((lerp(3.9,2.7,u),lerp(-2.9,-2.15,u),lerp(.42,.5,u)),(lerp(-.35,-.12,u),lerp(-.25,.0,u),lerp(.62,.5,u)),lerp(58,66,u),None)
        # as outras só entram no plano C: aqui a laranja está sozinha
        for o in objs[1:]: o.hide_render=True
        camera(cam_,1.1 if not VERT else 1.4); cam.dof.aperture_fstop=.09
    else:
        area((4,6,4.5),(6,0,.4),420,(1,.72,.45),1.4); area((14,5,3),(9,0,.5),260,(1,.55,.28),1); area((5,-6,2.5),(5,0,.5),26,(.5,.66,1),3)
        poeira(120,((-4,18),(-1.5,6),(.1,3)),.011,4)
        def cam_(f):
            u=(f-168)/56; xf=lerp(-.4,ps[14].x+.4,u); return ((xf+1.9,-3.5,.62+.35*u),(xf+.35,0,.52+.1*u),46,None,-.02)
        camera(cam_); cam.dof.use_dof=True; cam.dof.aperture_fstop=.3
    nevoa((.012,.010,.011),4,22,.9)

elif P=="D":
    # 3 braços de espiral: a onda corre de fora pro centro e pinta o chão de laranja
    p=Peca(0,1,.17,.5); pts=[];t0=[];yaw=[];cor=[]; NB=3; passo=.52
    a=0; braço=[]; r1=15.2; k=4.4/(2*math.pi)   # pitch total 4.4 -> entre braços 1.47
    while True:
        R=r1-k*a
        if R<2.3: break
        braço.append((R,a)); a+=passo/R
    nb=len(braço); D=118/nb
    for b in range(NB):
        for i,(R,a) in enumerate(braço):
            an=a+b*2*math.pi/NB; pts.append((R*math.cos(an),R*math.sin(an),0)); yaw.append(an+math.pi/2+math.atan(k/R)); t0.append(222+i*D)
            g=i/nb; cor.append(lerp(LARANJA,(1.0,.33,.06),g*.6))
    campo(pts,t0,yaw,cor,p,D,(M["preto"],mat_verso()),passo)
    pc=Peca(0,2.6,.44,1.3); pc.y=0; oc=domino(pc,M["marfim"],M["preto"],2,3,"centro"); oc.rotation_euler=(0,0,.6)
    chao(PISO(esc=.05,rmul=.7,tint=(.2,.2,.215))); mundo("studio",.06,.4)
    area((-20,13,9),(0,0,0),9500,(1,.74,.5),3); area((18,-14,12),(0,0,0),1400,(.5,.66,1),8); 
    def cam_(f):
        u=(f-224)/128; e=ez(u); h=lerp(11,31,e); an=-.5+1.15*u; inc=lerp(12.5,.8,e)
        return ((inc*math.cos(an),inc*math.sin(an),h),(lerp(3.5,0,e)*math.cos(an+.6),lerp(3.5,0,e)*math.sin(an+.6),0),lerp(33,32,e) if not VERT else 40,None,0)
    camera(cam_); cam.dof.use_dof=True; cam.dof.aperture_fstop=.35

elif P=="E":
    # crescendo em colcheias: cada peça num material mais nobre
    n=11; ps=crescente(n,1,1.17,gap=.5); hits=[344+8*i for i in range(n)]
    ordem=["marfim","nogueira","marfim","latao","preto","nogueira","marfim","latao","marmore","preto","marmore"]
    objs=[domino(p,M[ordem[i]],M["preto"] if ordem[i] in("marfim","marmore","latao") else M["latao"],(i*2)%6+1,(i*3+1)%6+1,f"d{i}") for i,p in enumerate(ps)]
    anima(ps,hits,objs); chao(PISO(esc=.07,rmul=.5)); mundo("studio",.09,2.2)
    L_=ps[-1].x
    area((L_*.5,11,8),(L_*.5,0,1),2600,(1,.74,.48),3.5); area((L_+7,6,4),(L_*.6,0,1.5),1500,(1,.5,.24),2); area((L_*.3,-9,4),(L_*.4,0,1),150,(.5,.66,1),5)
    poeira(120,((-3,L_+8),(-3,12),(.2,7)),.02,3)
    def cam_(f):
        u=(f-352)/64; xf=lerp(ps[1].x,ps[9].x,max(0,u)**1.05); h=lerp(1.2,3.6,u); d=lerp(4.2,9.4,u)
        return ((xf+d*.62,-d*.95,lerp(.55,.75,u)),(xf+lerp(.3,.5,u),0,h*.47),36,None,-.02)
    camera(cam_); cam.dof.use_dof=True; cam.dof.aperture_fstop=.16; nevoa((.016,.012,.012),8,45,.9)

elif P=="F":
    # seminimas: peça do tamanho de uma casa, câmera baixa andando de costas
    n=6; ps=crescente(n,3,1.3,gap=.5); hits=[400+16*i for i in range(n)]
    ordem=["marmore","latao","marmore","concreto","concreto","concreto"]
    for q in ("marmore","concreto"):
        for nd in M[q].node_tree.nodes:
            if nd.type=="MAPPING": nd.inputs["Scale"].default_value=(.13,)*3
    objs=[domino(p,M[ordem[i]],M["preto"],(i+2)%6+1,(i*2+3)%6+1,f"d{i}",.02) for i,p in enumerate(ps)]
    anima(ps,hits,objs); chao(PISO(esc=.05,rmul=.42,mancha=.09)); mundo("warehouse",.10,1.0)
    X=ps[-1].x
    area((X*.2,26,20),(X*.5,0,3),21000,(1,.72,.45),5); area((-14,9,12),(X*.4,0,4),9000,(1,.52,.26),4); area((X+10,-22,9),(X*.6,0,4),2100,(.45,.62,1),8)
    poeira(110,((-3,X+4),(1,14),(.2,11)),.02,2)
    area((X+20,15,10),(X*.7,0,4),9000,(1,.66,.38),3)
    def cam_(f):
        u=(f-416)/64; x=lerp(ps[2].x+8.5,ps[5].x+13,u)
        return ((x,lerp(-6.2,-10.5,u),lerp(.7,.9,u)),(lerp(ps[1].x+.5,ps[4].x,u),0,lerp(2.3,4.6,u)),30,None,.02)
    camera(cam_); cam.dof.use_dof=True; cam.dof.aperture_fstop=.25; nevoa((.02,.015,.014),14,75,.9)

else:
    LAMP=bpy.data.materials.new("lamp"); LAMP.use_nodes=True; _N=LAMP.node_tree.nodes; _e=_N.new("ShaderNodeEmission"); _e.inputs[0].default_value=(1,.55,.2,1); _e.inputs[1].default_value=40; LAMP.node_tree.links.new(_e.outputs[0],_N["Material Output"].inputs[0])
    if P in "GHIJA":
        for nd in M["concreto"].node_tree.nodes:
            if nd.type=="MAPPING": nd.inputs["Scale"].default_value=(.035,)*3
        ps=crescente(4,17,1.52,gap=.5); G=ps[-1]     # 17, 26, 39, 60 "metros"
        hits=[448,480,512,592]
        if P=="A": hits=[-178,-146,-114,-18]; fim=54
        else: fim=672
        chao(SALINA(),6000)
        escuro=mat("mono",tex="concrete_wall_008",esc=.03,bump=1,tint=(.62,.6,.6))
        objs=[domino(p,M["concreto"] if i<3 else escuro,M["preto"],[3,4,5,6][i],[4,5,6,6][i],f"d{i}",.012) for i,p in enumerate(ps)]
        if P in "GH":   # a gigante só encosta: 39 m parada no ombro dela
            anima(ps,hits,objs)
        else: anima(ps,hits,objs,fim)
        for i in range(9):
            if P in "GH": poste(ps[0].x-10+i*22,-19,5)
            elif P=="J": poste(ps[0].x-40+i*24,34,5)
    if P=="G":
        amanhecer(math.radians(62),3.2,.16,2.6); X=ps[1].x
        def cam_(f):
            u=(f-480)/64; return ((lerp(X+34,X+66,u),lerp(-62,-74,u),2.2),(lerp(X-1,ps[2].x+4,u),0,lerp(13,20,ez(u))),30,None,.015)
        camera(cam_); disco_sol((X+50,-68,2)); nevoa((.26,.15,.12),60,900,.3)
    elif P=="H":
        # silêncio: contra-luz, a gigante tapa o sol
        x0=G.x-G.T/2; cx,cy=x0+125,-14
        az=math.atan2(0-cy+4,x0-cx); amanhecer(az,7.5,.13,3)
        def cam_(f):
            u=(f-544)/64; return ((cx-10*u,cy,1.7),(x0,0,lerp(19,24,ez(u))),32,None,0)
        camera(cam_); disco_sol((cx,cy,2),raio=60); nevoa((.24,.14,.10),80,900,.3)
    elif P in "IA":
        x0=G.x-G.T/2; cx,cy=G.x+76,-6; az=math.atan2(4,-1.0*76); amanhecer(math.atan2(3,-76),13,.13,3)
        def cam_(f):
            u=(f-F0)/40; q=max(0,(f-F0)-(16 if P=="I" else 20)); tr=.0009*q*math.sin(f*2.1)
            return ((cx-4*u,cy,1.6),(x0,0,lerp(27,24,u)),21,None,tr)
        camera(cam_); disco_sol((cx,cy,2),raio=70,en=90); nevoa((.24,.14,.10),80,900,.25)
    elif P=="J":
        # perfil: a queda destampa o sol e a poeira sobe no 672 (o ataque da música)
        mx=G.x+22; cy=-150; amanhecer(math.atan2(150,2),6.5,.15,3.2)
        def cam_(f):
            q=max(0,f-672); sh=.010*math.exp(-q*.11) if f>=672 else 0; u=(f-644)/76
            return ((mx+6-10*u,cy+20*ez(u),2.4+sh*60*math.sin(f*2.3)),(mx+4,0,17-4*ez(u)),35,None,sh*math.sin(f*1.9))
        camera(cam_); disco_sol((mx,cy,2),raio=58,en=80)
        rr=random.Random(3); ct=[]
        for i in range(56):
            s=rr.random(); x=G.x+s*62; lado=rr.choice((-1,1)); y=lado*(15+rr.random()*4)
            ct.append((x,y,1.5,rr.uniform(-6,10)+(26 if s>.85 else 0),lado*rr.uniform(10,34),rr.uniform(2,24)*(1 if i%3 else .3),3,rr.uniform(10,24),rr.uniform(0,5)))
        if 0: fumaca(672,ct,(.62,.27,.13))
    elif P=="K":
        # o campo: milhares de peças caem e o verso escreve o logo; o "_" é a peça laranja, cai por último
        z=np.load(AQUI+"/logo.npz"); al,lr=z["a"],z["l"]; hL,wL=al.shape; g=.54
        c0,c1=(-30,166) if not VERT else (-14,150); r0,r1=(-30,64) if not VERT else (-95,120)
        D=(868-716)/(c1-c0); pts=[];t0=[];cor=[]
        for rw in range(r0,r1):
            y=(hL/2-.5-rw)*g
            for cl in range(c0,c1):
                if 112.6<cl<132.6 and 24.2<rw<30.6: continue
                a=float(al[rw,cl]) if 0<=rw<hL and 0<=cl<wL else 0
                a=ez((a-.22)/.5)*(0 if 62<cl<67 and 14<rw<21 else 1); la=bool(lr[rw,cl]) if a>0 else False
                base=(.018,.019,.023); cor.append(lerp(base,(.95,.17,.03) if la else (.86,.82,.74),a**.8))
                pts.append((cl*g,y,0)); t0.append(716+(cl-c0)*D+.0032*(rw-hL/2)**2*(1 if not VERT else .3))
        campo(pts,t0,[0]*len(pts),cor,Peca(0,1,.17,.5),D,(M["preto"],mat_verso()),g)
        # a peça laranja, em escala de monumento
        X_=113.9*g; pg=Peca(X_,17.6*g,1.5,4.7*g); yg=(hL/2-27.4)*g; og=domino(pg,M["laranja"],M["marfim"],1,1,"laranja",.02)
        og.location=(X_,yg,0)
        for f in range(F0-1,F1+2):
            u=(f-868)/28; a=0
            if 846<f<868: a=.016*math.sin((f-846)*.42)*math.exp(-(f-846)*.06)   # as pequenas batem e ela só balança
            if u>0: a=math.pi/2*min(1,.05*u+.95*u**3)
            if u>1: a=math.pi/2-.02*abs(math.sin((f-896)*.5))*math.exp(-(f-896)*.2)
            og.rotation_euler=(0,max(a,-.01),0); og.keyframe_insert("rotation_euler",frame=f)
        linear()
        chao(mat("fundo",(.01,.01,.012),.3)); mundo("studio",.10,.6)
        cx=65.5*g; area((cx-95,45,38),(cx,0,0),105000,(1,.70,.44),16); area((cx+70,-70,50),(cx,0,0),26000,(.5,.66,1),30); area((cx,10,120),(cx,0,0),26000,(1,.93,.85),60)
        def cam_(f):
            u=(f-720)/160; e=ez(min(1,u)); e2=ez(min(1,u*1.05)); fim_=max(0,(f-880)/96)
            # começa de FRENTE pra onda (verso escondido) e sobe girando até o zênite
            alvo=(lerp(5,cx,ez(min(1,u*1.1))),lerp(3,-1.9 if not VERT else 0,e),0); H_=lerp(2.6,(74 if not VERT else 172),e2**1.5)*(1-.035*fim_)
            az=math.radians(lerp(158,90,e2)); el=math.radians(lerp(11,86,ez(min(1,u*1.05))))
            d=H_/math.sin(el)
            return ((alvo[0]-d*math.cos(el)*math.cos(az),alvo[1]-d*math.cos(el)*math.sin(az),H_),alvo,lerp(26,32,e) if not VERT else lerp(26,48*36/36,e),None,0)
        camera(cam_); cam.dof.use_dof=True; cam.dof.aperture_fstop=.9
