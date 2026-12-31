import cv2,numpy as np,glob,sys,subprocess,math,os
from functools import lru_cache
from plano import P,Q
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1); W=1080; FIM=Q(58)
F={}
for k in P:
    c=sorted(glob.glob(f"cl/{k}/*.png")); u=sorted(glob.glob(f"up/{k}/*.jpg")); F[k]=u if len(u)==len(c) else c
F["E3"]=F["E3"][:28]
from scipy.interpolate import UnivariateSpline as US
KX={"D2":US([0,4,8,12,14],[.49,.44,.39,.34,.325],s=.0005),"B4":US([0,20,40,60,75,95,125,170,415],[.52,.55,.60,.655,.68,.65,.60,.56,.5],s=.0004),"E3":US([0,3,6,9,12,15,18,21,24,27],[.68,.66,.62,.62,.57,.51,.48,.45,.42,.42],s=.002),"D1":US([0,3,8,13,18,23,28],[.50,.52,.555,.565,.535,.42,.335],s=.0005)}
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
cinza=lambda a:a@np.array([.114,.587,.299],np.float32)
sm=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1))
# c0,c1 centro no comeco e no fim; z0,z1 zoom; g luz; s cor; t (azul,verde,verm) nas sombras; a acelerao; ro giro lento
A={"E1":dict(c0=(.505,.5),c1=(.505,.5),z0=.56,z1=.60,g=2.1,s=0),
"E2":dict(c0=(.50,.5),c1=(.50,.5),z0=1.02,z1=1.09,g=.62,s=.95,a=0),
"E3":dict(c0=(.50,.55),c1=(.33,.56),z0=1.03,z1=1.08,g=1.35,s=.9),
"K1":dict(c0=(0,0),c1=(0,0),z0=1.32,z1=1.37,g=1.0,s=.74,a=0),
"E4":dict(c0=(.43,.48),c1=(.51,.47),z0=1.04,z1=1.12,g=1.75,s=.85),
"E5":dict(c0=(.52,.45),c1=(.68,.42),z0=1.05,z1=1.10,g=1.5,s=.9),
"F1":dict(c0=(.50,.47),c1=(.52,.45),z0=1.16,z1=1.26,g=2.0,s=.8,ro=(-3.5,3.5)),
"C1":dict(c0=(.33,.5),c1=(.68,.5),z0=1.03,z1=1.03,g=.92,s=.82,a=0),
"L1":dict(c0=(.5,.5),c1=(.5,.5),z0=1.0,z1=1.05,g=.95,s=.92),
"S1":dict(c0=(.42,.5),c1=(.48,.5),z0=1.02,z1=1.06,g=.92,s=.8),
"M1":dict(c0=(.53,.47),c1=(.52,.44),z0=1.06,z1=1.02,g=1.2,s=.85),
"D1":dict(c0=(.52,.5),c1=(.37,.52),z0=1.02,z1=1.24,g=.95,s=.85),
"D2":dict(c0=(.50,.50),c1=(.34,.50),z0=1.62,z1=1.30,g=1.7,s=.9,a=0),
"D3":dict(c0=(.56,.5),c1=(.56,.52),z0=1.10,z1=1.02,g=1.5,s=.95,a=0),
"K2":dict(c0=(.52,.46),c1=(.47,.45),z0=1.08,z1=1.14,g=1.25,s=.86),
"B1":dict(c0=(.42,.5),c1=(.36,.5),z0=1.03,z1=1.08,g=.80,s=.80,a=0),
"B2":dict(c0=(.42,.5),c1=(.37,.48),z0=1.03,z1=1.10,g=.80,s=.82,a=0),
"B3":dict(c0=(.42,.5),c1=(.48,.55),z0=1.02,z1=1.16,g=.88,s=.84,a=0),
"B4":dict(c0=(.52,.5),c1=(.53,.5),z0=1.04,z1=1.12,g=.95,s=.84,a=0)}
ORD=list(P); EX={k:[0,0] for k in P}           # sobra antes/depois (dissolve)
DIS={"D3":16,"K2":22,"B1":24,"B2":24,"B3":28}
for k,o in DIS.items(): EX[k][1]=o//2; EX[ORD[ORD.index(k)+1]][0]=o//2
EX["E4"][0]=18
TR={"E2":(0,0,-34,.75),"E3":(-.85,0,0,0),"E4":(0,0,0,.14),"F1":(0,0,24,.45),"S1":(.85,0,0,0),"M1":(0,0,-13,.55),"D1":(0,.55,0,0),"D2":(0,-.55,0,0)}
NI,NO=9,6
CUT={k:(max(Q(P[k][3])-2,0),Q(P[k][4])-2 if k!="B4" else FIM) for k in P}
def grade(a,k):
    j=A[k]; a=np.clip(a*j["g"],0,3); y=cinza(a)
    if k=="E1":                                  # prata, so a iris guarda o azul
        y2=np.clip(y+(y-G(y,20))*.5+(y-G(y,2))*.5,0,None); y2=1-np.exp(-2.1*np.clip(y2-.05,0,None)**1.25); r=np.repeat(y2[...,None],3,2)*np.float32([1.03,1,.98])
        b=np.clip((a[...,0]-a[...,2]*.93)/.05,0,1); h,w=y.shape; m=np.zeros_like(y)
        for x,yy in((.297,.55),(.708,.46)): cv2.ellipse(m,(int(x*w),int(yy*h)),(105,95),0,0,360,1,-1)
        m=G(m,12)*G(b,3); return np.clip(r*(1-m[...,None])+m[...,None]*y2[...,None]*np.float32([2.1,1.35,.55]),0,1.4)
    a=a+(y-G(y,24))[...,None]*.16+(y-G(y,1.5))[...,None]*.30
    y=cinza(np.clip(a,0,None)); a=y[...,None]+(a-y[...,None])*j["s"]
    a=np.clip(a-.018,0,None); a=1-np.exp(-1.55*a**1.16); a=a/(1-math.exp(-1.55))*.98      # preto firme, claro macio
    t=np.clip(cinza(a),0,1)[...,None]; a=a*((1-t)*np.float32([1.07,1.0,.94])+t*np.float32([.97,1.0,1.02]))
    return np.clip(a,0,1.3).astype(np.float32)
@lru_cache(10)
def cru(k,i):
    a=cv2.imread(F[k][i]).astype(np.float32)/255; h,w=a.shape[:2]
    if h!=W: a=cv2.resize(a,(int(w*W/h),W),interpolation=4 if h<W else 3)
    al=None
    if k=="K1": al=cv2.resize(cv2.imread(f"mt/K1/{i:03d}.png",0).astype(np.float32)/255,(W,W),interpolation=2); al=np.clip((al-.3)/.65,0,1)
    return np.clip(a,0,1),al
@lru_cache(6)
def fluxo(k,i):
    I,J=[np.uint8(255*np.clip(cinza(cru(k,j)[0])*A[k]["g"],0,1)**.6) for j in(i,i+1)]; h,w=I.shape; q=cv2.DISOpticalFlow_create(2)
    return cv2.resize(q.calc(cv2.resize(I,(w//2,h//2)),cv2.resize(J,(w//2,h//2)),None),(w,h))*2
@lru_cache(8)
@lru_cache(8)
def rigido(k,i):
    """fluxo do carro como bloco unico (a mureta de luz pisca e rasgaria o fluxo comum)"""
    f=fluxo(k,i); h,w=f.shape[:2]; Y,X=np.mgrid[int(.22*h):int(.72*h):12,int(.25*w):int(.95*w):12]; P0=np.stack([X.ravel(),Y.ravel()],1).astype(np.float32); P1=P0+f[Y.ravel(),X.ravel()]
    M,ok=cv2.estimateAffinePartial2D(P0,P1,method=cv2.RANSAC,ransacReprojThreshold=.004*w,maxIters=5000); s=math.hypot(M[0,0],M[1,0])
    if ok.mean()<.25 or not .9<s<1.12: M=np.float32([[1,0,np.median(P1[:,0]-P0[:,0])],[0,1,np.median(P1[:,1]-P0[:,1])]])
    X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); return np.stack([M[0,0]*X+M[0,1]*Y+M[0,2]-X,M[1,0]*X+M[1,1]*Y+M[1,2]-Y],-1).astype(np.float32)
def clip(k,x):
    n=len(F[k])-1; x=min(max(x,0),n-.001); i=int(x); t=x-i
    if t<.1: a,al=cru(k,i)
    elif t>.9: a,al=cru(k,i+1)
    else:
        f=rigido(k,i) if k=='E3' else fluxo(k,i); h,w=f.shape[:2]; X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); g=lambda im,s:cv2.remap(im,X+s*f[...,0],Y+s*f[...,1],1,borderMode=1)
        (a0,l0),(a1,l1)=cru(k,i),cru(k,i+1); a=(1-t)*g(a0,-t)+t*g(a1,1-t); al=None if l0 is None else (1-t)*g(l0,-t)+t*g(l1,1-t)
    return grade(a,k),al
def N(k): return CUT[k][1]-CUT[k][0]
def tempo(k,d):
    m=len(F[k])-1; n=N(k); e0,e1=EX[k]; u=(d+e0)/(n+e0+e1-1)
    if k=="L1": return float(np.interp(d,[0,44,56,n],[0,3.5,12.5,m]))
    if k=="B4": return float(np.interp(d,[-14,120,165,215,n],[0,118,190,372,m])) if False else b4t(d)
    if k=="D2": return m*u
    return m*(u+A[k].get("a",.06)*math.sin(2*math.pi*u))
B4X=None
def b4t(d):
    global B4X
    if B4X is None:
        v=np.interp(np.arange(-14,N("B4")+1),[-14,78,112,150,182,N("B4")],[.72,.78,1.5,4.6,4.6,1.]); B4X=np.cumsum(v)-v[0]
    return float(min(B4X[int(d)+14],len(F["B4"])-1.01))
@lru_cache(1)
def cabeca():
    r=[]
    for i in range(len(F["K1"])):
        m=cv2.imread(f"mt/K1/{i:03d}.png",0)>128; h,w=m.shape; ys=np.where(m.sum(1)>12)[0]; t=ys[0]; xs=np.where(m[t+int(.02*h):t+int(.20*h)])[1]; r.append((xs.mean()/w,t/h))
    r=np.array(r); K=cv2.getGaussianKernel(41,9).ravel(); return np.stack([np.convolve(np.pad(r[:,c],20,mode="edge"),K,"valid") for c in(0,1)],1)
def nucleo(k,d,w):
    """camera propria do plano: centro, zoom, giro"""
    j=A[k]; n=N(k); u=np.clip(d/n,-.3,1.3); e=u if k not in("C1",) else sm(u)
    cx,cy=[j["c0"][i]+(j["c1"][i]-j["c0"][i])*e for i in(0,1)]; z=j["z0"]*(j["z1"]/j["z0"])**u
    if k in KX: cx=float(KX[k](min(max(tempo(k,d),0),len(F[k])-1)))
    if k=="K1":
        x=min(max(tempo(k,d),0),len(F[k])-1); C=cabeca(); i=int(x); c=C[i]+(C[min(i+1,len(C)-1)]-C[i])*(x-i); cx,cy=c[0],c[1]+.385
    r=0
    if "ro" in j: r=j["ro"][0]+(j["ro"][1]-j["ro"][0])*sm(u)
    return cx,cy,z,r
IR=(.708,.46,92)                                  # iris direita: centro e raio
def mat(k,d,w):
    n=N(k); i=ORD.index(k); cx,cy,z,ro=nucleo(k,d,w); dx=dy=lz=0.; tx,ty=540.,540.
    if k in TR: v=np.clip((d-(n-NO))/NO,0,1.15)**2.3; a=TR[k]; dx+=a[0]*v; dy+=a[1]*v; ro+=a[2]*v; lz+=a[3]*v
    p=ORD[i-1] if i else None
    if p in TR: v=(1-np.clip(d/NI,-.1,1))**2.6; a=TR[p] if k!="K1" else (-.30,0,0,0); dx-=a[0]*v; dy-=a[1]*v; ro-=a[2]*v; lz+=a[3]*v*.5*(1 if k!="E3" else .3)
    if k=="E1":                                   # entra na iris
        v=np.clip((d-(n-34))/34,0,1.05)**2.6; z=z*math.exp(math.log(9.4/A[k]["z1"])*v); f=sm((d-(n-44))/40); cx+=(IR[0]-cx)*f; cy+=(IR[1]-cy)*f; ro+=-38*v; ty+=(925-540)*v
    if k=="E2": v=(1-np.clip(d/20,0,1))**3; ro+=26*v; lz-=.06*v
    if k=="L1":
        v=(1-np.clip(d/24,0,1))**2.6; lz+=.52*v; v=np.clip((d-(n-9))/9,0,1.1)**2.2; lz+=.9*v
    z*=math.exp(lz)
    if k not in("E1","K1"):                       # nunca mostra a borda
        zz=min(z,max(z/math.exp(lz),1.0)); mx=min(540/zz+6,w/2); my=min(540/zz+6,540); cx=min(max(cx*w,mx),w-mx)/w; cy=min(max(cy*W,my),W-my)/W
    ca,sa=math.cos(math.radians(ro))*z,math.sin(math.radians(ro))*z; x0,y0=cx*w,cy*W
    return np.array([[ca,-sa,tx+dx*W-ca*x0+sa*y0],[sa,ca,ty+dy*W-sa*x0-ca*y0]],np.float32)
def warp(im,fm,d,bm=4,bv=0):
    M,B=fm(d-.5),fm(d+.5); iv=np.vstack([cv2.invertAffineTransform(B),[0,0,1]]); c=np.array([[0,0,1],[W,0,1],[0,W,1],[W,W,1]]).T
    t=np.abs(np.vstack([M,[0,0,1]])@iv@c-c).max(); m=int(np.clip(t/3,1,48)); o=dict(flags=1,borderMode=bm,borderValue=bv)
    if m<=2: return cv2.warpAffine(im,fm(d),(W,W),**o)
    r=0
    for u in np.linspace(-.7,.7,m): r=r+cv2.warpAffine(im,fm(d+u),(W,W),**o)
    return r/m
qz=lambda x:round(x*8)/8
def plano(k,d):
    im,_=clip(k,qz(tempo(k,d))); w=im.shape[1]
    return warp(im,lambda t:mat(k,t,w),d,0 if k in("E1","K1") else 4)
# ---------- BRIAN atras dele
@lru_cache(1)
def nome():
    im=Image.new("L",(1400,700),0); dr=ImageDraw.Draw(im); ft=ImageFont.truetype("b.ttf",250); xs=[0]
    s="BRIAN"; L=[ft.getbbox(c) for c in s]; e=16; tot=sum(b[2]-b[0] for b in L)+e*4; x=700-tot/2; cen=0
    for c,b in zip(s,L):
        dr.text((x-b[0],200),c,font=ft,fill=255)
        if c=="I": cen=x+(b[2]-b[0])/2
        x+=b[2]-b[0]+e
    m=np.asarray(im,np.float32)/255; ys=np.where(m.max(1)>.3)[0]; return m,cen,(ys[0]+ys[-1])/2,tot
AZ=np.float32([1.0,.40,.06])
def cenaK1(d):
    n=N("K1"); r,al=clip("K1",qz(tempo("K1",d))); fm=lambda t:mat("K1",t,W)
    v=np.clip((d-(n-20))/20,0,1); g=lambda t:np.clip((t-(n-20))/20,0,1.05)
    def pes(t):                                   # ele passa pela camera na saida
        a=g(t)**2.2; S=np.array([[1+.75*a,0,540-(1+.75*a)*540-900*a],[0,1+.75*a,540-(1+.75*a)*540+430*a],[0,0,1]]); return (S@np.vstack([fm(t),[0,0,1]]))[:2].astype(np.float32)
    fr=warp(r*al[...,None],pes,d,0); m=warp(al,pes,d,0); m=np.clip(m,0,1)[...,None]
    T,cen,cy,tot=nome(); s0=1010/tot
    def tm(t): s=s0*(1+.035*t/n)*math.exp(3.3*g(t)**2.0); x=540+(1-sm(t/30))*26-14*(t/n); return np.float32([[s,0,x-s*cen],[0,s,322-s*cy]])
    t=warp(T,tm,d,0); ent=sm((d+3)/7); t=np.clip(t,0,1)
    ac=ent*(.85+.35*math.exp(-max(d-57,0)/9)*(d>=57))
    bg=warp(r*(1-G(cv2.dilate(al,np.ones((25,25))),5)[...,None]),fm,d,0)*.35*(1-v)
    luz=G(t,16)*.40+G(t,60)*.55
    chao=np.exp(-((np.arange(W)-330)/260.)**2)[:,None]*np.float32(1)
    cor=t[...,None]*AZ*1.05+luz[...,None]*AZ*.7
    if v>0: e4=plano("E4",d-n); f=sm(v/.35); T2=np.clip(t+sm((v-.72)/.28),0,1); cor=cor*(1-f)+f*(T2[...,None]*e4+luz[...,None]*AZ*.25*(1-v)); 
    bg=bg+cor*ac+chao[...,None]*AZ*.05*ent*(1-v)
    ma=m[...,0]; borda=np.clip(G(1-ma,9)-.06,0,1)*ma*(ent*(1-v))    # azul do letreiro pega nele
    fr=fr+(borda*(.12+.9*cinza(fr))*G(luz+t*.6,20)*1.6)[...,None]*AZ
    return (bg*(1-m)+fr)*(1+.5*math.exp(-d/5))+.10*math.exp(-d/6)*AZ
def circ(c,r): 
    m=np.zeros((W,W),np.float32); cv2.circle(m,(int(c[0]*16),int(c[1]*16)),int(max(r,1)*16),1.,-1,16,4); return m
def luma(a,b,t):
    y=G(np.clip(cinza(b),0,1),14); k=sm((t*1.9-(1-y)*.9))[...,None]; return a*(1-k)+b*k
@lru_cache(1)
def painel():
    """o quadro do filme corta o mostrador embaixo: completa com ele mesmo girado em torno do eixo"""
    g,_=clip("E2",0); h,w=g.shape[:2]; cx,cy=.497*w,.925*h; H=int(2*cy); M=np.float32([[-1,0,2*cx],[0,-1,2*cy]])
    b=cv2.warpAffine(g,M,(w,H),borderMode=1); b=G(b,2); o=b.copy(); o[:h]=g; k=np.clip((np.arange(H)-(h-60))/50,0,1)[:,None,None].astype(np.float32); return o*(1-k)+b*k if True else o
def junta(p,a,b,t):
    if p=="D3":                                   # a faisca estoura e vira ceu
        k=float(sm((t-.34)/.30)); l=.75*math.sin(math.pi*min(max(t,0),1))**2; return (a*(1-k)+b*k)*(1-.45*l)+l*np.float32([.70,.80,.90])
    if p=="K2":                                   # atravessa a luz do sol
        k=sm((t-.36)/.28)[...,None] if np.ndim(t) else float(sm((t-.36)/.28)); l=math.sin(math.pi*min(max(t,0),1))**2; return (a*(1-k)+b*k)*(1-.55*l)+l*np.float32([.62,.80,.90])+l*.25*G(a*(1-k)+b*k,60)
    if p=="B1":                                   # faixa de luz varre da direita pra esquerda
        x=np.arange(W,dtype=np.float32)/W; e=1.25-1.5*float(sm(t)); k=sm((x-e+.10)/.20)[None,:,None].astype(np.float32); l=np.exp(-((x-e)/.13)**2)[None,:,None]; return a*(1-k)+b*k+l*np.float32([.35,.52,.60])
    return luma(a,b,t)
def cena(k,d):
    n=N(k)
    if k=="K1": im=cenaK1(d)
    else: im=plano(k,d)
    if k=="E1":
        w=2705; v=np.clip((d-(n-20))/13,0,1)
        if v>0:                                   # o velocimetro nasce dentro da iris
            M=mat("E1",d,w); c=M@np.array([IR[0]*w,IR[1]*W,1]); z=math.hypot(M[0,0],M[1,0]); r=IR[2]*z
            g=painel(); gw=g.shape[1]; Me=mat("E1",n,w); M2=mat("E2",0,gw); E3=lambda m:np.vstack([m,[0,0,1]])
            D=E3(M2)@np.linalg.inv(E3(Me)); f=lambda t:(D_int(D,1)@E3(mat("E1",t,w)))[:2]
            B=E3(mat("E1",d,w))@np.linalg.inv(E3(Me))@E3(M2)       # mesma camera, com o painel preso na iris
            g2=cv2.warpAffine(g,B[:2].astype(np.float32),(W,W),flags=1)*(1+.12*v); m=G(circ(c,r*.97),max(r*.05,1))*sm(v); im=im*(1-m[...,None])+g2*m[...,None]
        im=im*sm((d+4)/26)
    if k=="E2": im=im+np.interp(d,[0,3,12],[.35,.18,0])
    if k=="E5":
        v=np.clip((d-(n-13))/13,0,1)**2
        if v>0: l=np.clip(im-.62,0,1); im=im*(1+1.4*v)+(G(l,20)*2+G(l,90)*7)*v*np.float32([.80,.95,1.05])+v**2*.55
    if k=="F1": e=math.exp(-d/7.5); im=im+e*.95*np.float32([.82,.95,1.0])*np.exp(-0*im)
    if k=="L1":
        v=1-sm((d-4)/13)
        if v>0:                                   # os dois carros encolhem pra dentro do vidro
            c1,_=clip("C1",36); wc=c1.shape[1]; w=clip("L1",0)[0].shape[1]; M=mat("L1",d,w); c=M@np.array([.5*w,.5*W,1]); z=math.hypot(M[0,0],M[1,0]); q=sm(d/24)
            M0=mat("C1",N("C1"),wc); s0=math.hypot(M0[0,0],M0[1,0]); s=s0*math.exp(math.log(.62/s0)*q); u0=M0@np.array([.60*wc,.6*W,1]); px=u0[0]+(c[0]-u0[0])*q; py=u0[1]+(c[1]+.12*W*z-u0[1])*q
            S=np.float32([[s,0,px-s*.60*wc],[0,s,py-s*.6*W]]); xs=(np.arange(W)-S[0,2])/s/wc; av=np.repeat(np.clip(np.minimum(xs,1-xs)/.05+(q<.02),0,1).astype(np.float32)[None],W,0); c1=cv2.warpAffine(c1,S,(W,W),borderMode=4); m=G(circ(c,592*z*.93),5)*v*av; im=im*(1-m[...,None])+c1*m[...,None]
        im=im*(1+.25*sm((d-46)/8))
    if k=="S1": e=math.exp(-d/5); im=im*(1-e*.75)+e*.75*(cinza(im)*.9+.42)[...,None]*np.float32([.45,1.0,.12])
    return im
def D_int(D,t): return D
def fecho(d):
    """o ceu branco e o nome dele"""
    return None
@lru_cache(1)
def paul():
    im=Image.new("L",(W,W),0); dr=ImageDraw.Draw(im); ft=ImageFont.truetype("a.ttf",44); s="FOR PAUL"; e=16; w=sum(ft.getlength(c)+e for c in s)-e; x=540-w/2
    for c in s: dr.text((x,512),c,font=ft,fill=255); x+=ft.getlength(c)+e
    return np.asarray(im,np.float32)/255
def quadro(q):
    k=next(k for k in ORD if CUT[k][0]<=q<CUT[k][1] or k=="B4"); d=q-CUT[k][0]; n=N(k)
    im=cena(k,d); i=ORD.index(k)
    if k in DIS and d>=n-DIS[k]//2: o=DIS[k]; k2=ORD[i+1]; im=junta(k,im,cena(k2,d-n),(d-n+o//2+.5)/o)
    elif i and ORD[i-1] in DIS and d<DIS[ORD[i-1]]//2: p=ORD[i-1]; o=DIS[p]; im=junta(p,cena(p,N(p)+d),im,(d+o//2+.5)/o)
    if k=="E3" and d==0: im=im*0+1
    if k=="B4":
        v=sm((d-168)/40); im=im*(1-v)+v*np.float32([.985,.99,1.0]); t=sm((d-206)/22)*(1-sm((d-(n-16))/14))
        im=im*(1-t*paul()[...,None])+t*paul()[...,None]*.10; im=im*(1-sm((d-(n-12))/12)) if True else im
    im=im.astype(np.float32); l=np.clip(im-.74,0,1); im=im+(G(l,10)*.22+G(l,38)*.22)*(0 if k=="B4" and d>150 else 1)
    yy,xx=np.mgrid[0:W,0:W].astype(np.float32)/540-1; vg=1-.20*np.clip((xx*xx+yy*yy)-.55,0,2)*(1-(sm((d-150)/40) if k=="B4" else 0)); im=im*vg[...,None]
    return np.uint8(np.clip(im,0,1)*255+.5)
if __name__=="__main__":
    a,b,o=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
    if o.endswith(".mp4"):
        p=subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1080x1080 -r 60 -i - -c:v libx264 -preset medium -threads 1 -crf 15 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 {o}".split(),stdin=subprocess.PIPE)
        for q in range(a,b+1): p.stdin.write(quadro(q).tobytes())
        p.stdin.close(); p.wait()
    else:
        os.makedirs(o,exist_ok=True)
        for q in map(int,sys.argv[4].split(",")): cv2.imwrite(f"{o}/{q:04d}.jpg",quadro(q))
