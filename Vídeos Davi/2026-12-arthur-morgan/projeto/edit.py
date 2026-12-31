import cv2,numpy as np,glob,sys,subprocess,math
from functools import lru_cache
from plano import P
from ajuste import AJ,OLHO
cv2.setNumThreads(1)
W=1080
C3={"S7","S1","S2","T2","T7","C1","C3"}
PRETO={"S4","S8","T10"}
ZF,GF=.50,.45 # v2: vai-e-volta com metade da forca
ck=lambda k:sorted(glob.glob(f"cl/{k}/*.jpg"))
F={k:ck(k) for k in P}
def cinza(a): return a@np.array([.114,.587,.299],np.float32)
def grade(a,al,k):
    """CC medido na referencia: preto esmagado, luz creme-oliva, textura marcada"""
    g=AJ[k].get("g",1.); a=np.clip(a*g,0,1.6)
    y=cinza(a)
    d=y-cv2.GaussianBlur(y,(0,0),14); f=y-cv2.GaussianBlur(y,(0,0),1.6)
    n=AJ[k].get("n",1.); y2=np.clip(y+d*.25*n+f*.30*n,0,None)
    p=AJ[k].get("p",.035); y2=np.clip((y2-p)/(1-p),0,None); y2=y2**1.12*1.12
    y2=1-np.exp(-y2*1.55); 
    c=(a-y[...,None])/(y[...,None]+.05)
    s=AJ[k].get("s",.8); r=y2[...,None]*(1+c*s)
    # sombra oliva, luz creme
    t=np.clip(y2[...,None],0,1); r=r*((1-t)*np.array([.70,.98,.97],np.float32)+t*np.array([.76,.93,1.08],np.float32))
    return np.clip(r,0,1.3)*al[...,None]
@lru_cache(10)
def cru(k,i):
    a=cv2.imread(F[k][i])
    if AJ[k].get("n",1)<1: a=cv2.bilateralFilter(cv2.GaussianBlur(a,(0,0),.8),7,40,5)
    a=a.astype(np.float32)/255; h,w=a.shape[:2]
    if k in PRETO and k!="S9":
        al=np.clip((cv2.GaussianBlur(cinza(a),(0,0),6)-.004)/.02,0,1)
    else:
        al=cv2.imread(f"mt/{k}/{i:03d}.png",0).astype(np.float32)/255; al=cv2.resize(al,(w,h),interpolation=2)
        al=np.clip((al-.35)/.62,0,1)
    if k in("S9","T9") or k[0]=="C":
        b=np.uint8(cv2.GaussianBlur(al,(0,0),2)>.5); c=max(cv2.findContours(b,0,2)[0],key=cv2.contourArea); m=np.zeros_like(b); cv2.drawContours(m,[c],-1,1,-1)
        dentro=cv2.GaussianBlur(cv2.erode(m,np.ones((9,9))).astype(np.float32),(0,0),2); fora=cv2.GaussianBlur(cv2.dilate(m,np.ones((9,9))).astype(np.float32),(0,0),2); al=np.maximum(al,dentro)*fora
    if k=="C4": al=al*np.clip((.84-np.linspace(0,1,w,dtype=np.float32))/.03,0,1)[None]
    if k in PRETO: a[:40]*=np.clip((np.arange(40,dtype=np.float32)-26)/14,0,1)[:,None,None]; a[-26:]*=np.linspace(1,0,26,dtype=np.float32)[:,None,None]
    if k=="S2":
        yy,xx=np.mgrid[0:h,0:w].astype(np.float32); al=al*np.clip(1-np.maximum((xx/w-.60)/.05,0)*np.clip((yy/h-.56)/.05,0,1),0,1)
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32); X,Y=xx/w,yy/h
    if k[0]!="C" and k not in PRETO:
        lx,ly=AJ[k].get("b",(.05,.10)); e=np.clip(np.minimum(X,1-X)/lx,0,1)*np.clip((1-Y)/ly,0,1); e=e*e*(3-2*e); a=a*e[...,None]
        if k in("S1","S10","T11"): al=al*e
    if k=="S3": e=1-np.clip((X+.30*Y-.93)/.05,0,1)*np.clip((Y-.50)/.05,0,1); al=al*e
    if w<1080: a=cv2.resize(a,(1080,int(h*1080/w)),interpolation=4); al=cv2.resize(al,(a.shape[1],a.shape[0]),interpolation=2)
    return np.clip(a,0,1),al
@lru_cache(8)
def fluxo(k,i):
    A,B=[np.uint8(255*np.clip(cinza(cru(k,j)[0])**.6,0,1)) for j in(i,i+1)]; h,w=A.shape
    q=cv2.DISOpticalFlow_create(2); s=(w//2,h//2)
    f=q.calc(cv2.resize(A,s),cv2.resize(B,s),None); return cv2.resize(f,(w,h))*2
@lru_cache(8)
def clip(k,x):
    n=len(F[k])-1; x=min(max(x,0),n-.001); i=int(x); t=x-i
    if t<.12 or i+1>n: a,al=cru(k,i)
    elif t>.88: a,al=cru(k,i+1)
    else:
        f=fluxo(k,i); h,w=f.shape[:2]; X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
        g=lambda im,s:cv2.remap(im,X+s*f[...,0],Y+s*f[...,1],1,borderMode=1)
        a0,l0=cru(k,i); a1,l1=cru(k,i+1); a=(1-t)*g(a0,-t)+t*g(a1,1-t); al=(1-t)*g(l0,-t)+t*g(l1,1-t)
    r=grade(a,al,k)
    if k in OLHO: r=olho(r,k,x,h=r.shape[0])
    return np.dstack([r,al]).astype(np.float32)
OLHOQ=[0.]
def olho(r,k,x,h):
    f=OLHOQ[0]
    if f<=0: return r
    """v3: a propria iris acende, cortada pela palpebra; so um halo pequeno em volta"""
    xs=[p[0] for p in OLHO[k]]; cx=np.interp(x,xs,[p[1] for p in OLHO[k]])*1080; cy=np.interp(x,xs,[p[2] for p in OLHO[k]])*h; rx,ry=AJ[k]["iris"]
    yy,xx=np.mgrid[0:r.shape[0],0:r.shape[1]].astype(np.float32); X,Y=xx-cx,yy-cy; y=cinza(r)
    d=np.hypot(X,Y)/rx; am=ry*np.clip(1-(X/(rx*2.1))**2,0,1)
    fenda=np.clip((am-np.abs(Y))/(ry*.30)+.35,0,1); fenda=fenda*fenda*(3-2*fenda)          # palpebra em amendoa
    disco=np.clip((1.05-d)/.35,0,1); disco=disco*disco*(3-2*disco)*fenda
    sombra=np.clip(.45+.55*(Y+ry)/(ry*.9),.45,1)                                           # palpebra de cima faz sombra
    fibra=1+.10*np.cos(np.arctan2(Y,X)*23+3*d)+.06*np.cos(np.arctan2(Y,X)*11+1)
    I=disco*sombra*(.30+.75*np.exp(-(d/.62)**2)*fibra)
    nuc=np.exp(-(np.hypot(X+rx*.05,Y)/(rx*.20))**2)*fenda
    halo=np.exp(-(np.hypot(X,Y*1.3)/(rx*1.35))**2)*.26+np.exp(-(np.hypot(X*.8,Y)/(rx*3.4))**2)*.09
    luz=I[...,None]*np.array([.03,.03,1.],np.float32)+nuc[...,None]*np.array([.42,.45,.75],np.float32)+(disco*np.clip(y,0,1)*.5)[...,None]
    return r*(1-.80*f*disco[...,None])+f*(luz+(halo*(.30+y*1.7))[...,None]*np.array([.02,.01,1.],np.float32))
# curvas medidas na referencia (quadro desde o corte: escala relativa ao plato, giro). Metade 1 e metade 2 usam a mesma
CV={
1:[(0,2.25,26),(3,1.66,20),(6,1.48,16),(9,1.37,13),(12,1.29,11.5),(15,1.23,9),(18,1.18,8),(21,1.145,6.5),(24,1.115,5),(27,1.09,2),(30,1.067,-1),(33,1.04,-4),(39,1.02,-6.3),(60,1.0,-5),(110,.985,-1),(140,.98,1.5),(156,1.05,-4),(172,1.35,-14)],
2:[(0,.72,13),(6,.82,8),(12,.92,5),(15,.95,4.3),(20,.985,4.1),(26,1,4.6),(32,.995,4.5),(38,.95,3.5),(44,.9,4),(47,.85,3),(51,.76,2)],
3:[(0,1.5,4),(2,1.4,1.2),(5,1.24,-.8),(8,1.14,-2),(11,1.085,-3.5),(17,1.02,-4.3),(23,1,-4.9),(29,1.02,-4.3),(32,1.045,-3.8),(35,1.08,-3),(38,1.145,-1.6),(41,1.25,.1),(46,1.5,3.4)],
4:[(0,.64,-1),(1,.70,1.1),(4,.79,3.2),(7,.85,3.4),(10,.89,4.6),(13,.94,4.5),(16,.98,4.6),(19,.995,5),(25,1,5),(31,.97,4.6),(34,.94,3),(37,.895,4),(40,.845,3.7),(43,.79,2.3),(48,.62,-2)],
5:[(0,1.34,9),(2,1.2,2),(4,1.09,-3),(7,1.02,-4),(10,1,-4.5),(13,1.02,-4.1),(16,1.08,-2.7),(19,1.23,.1),(24,1.6,6)],
6:[(0,.68,-9),(3,.82,-5),(5,.92,-2),(8,.99,0),(11,1,.5),(14,.95,1),(17,.87,3),(21,.7,7)],
7:[(0,1.42,2.5),(1,1.36,1.2),(4,1.26,-.3),(7,1.14,-2.1),(10,1.10,-3.1),(13,1.055,-4.7),(16,1.025,-4.3),(22,1,-4.8),(28,1.01,-4.6),(31,1.03,-4.2),(34,1.057,-3.6),(37,1.1,-2.9),(40,1.165,-1.2),(43,1.28,.7),(47,1.66,4.6)],
8:[(0,.68,9),(2,.74,5.8),(5,.815,4.8),(8,.873,4),(11,.918,3.7),(14,.955,4.2),(17,.976,4.7),(20,.997,4.6),(26,1,4.9),(32,.948,4.7),(35,.915,4.1),(38,.87,4),(41,.807,4.3),(46,.68,8)],
9:[(0,1.34,9),(2,1.27,7),(4,1.17,4),(7,1.08,2),(12,1.015,.6),(20,1,0),(34,1.0,0),(39,1.03,0),(42,1.075,.5),(44,1.14,1),(47,1.34,3)],
10:[(0,.72,0),(2,.79,2.2),(5,.9,3.5),(8,.97,4.5),(11,1,4.9),(14,.97,4.8),(17,.908,4.1),(20,.82,2.9),(23,.68,-1)],
11:[(0,1.4,15),(3,1.26,11),(6,1.05,7.4),(9,1.02,3.9),(12,1,2.5),(15,1.07,2),(18,1.25,-3),(23,1.75,-12)]}
def tipo(k): return int(k[1:])
def curva(c,t):
    x=np.array([p[0] for p in c],float); r=[]
    for j in(1,2):
        y=np.array([p[j] for p in c],float); i=int(np.clip(np.searchsorted(x,t)-1,0,len(x)-2)); u=(t-x[i])/(x[i+1]-x[i])
        m=np.gradient(y,x); h=x[i+1]-x[i]
        if 0<=u<=1: v=(2*u**3-3*u*u+1)*y[i]+(u**3-2*u*u+u)*h*m[i]+(-2*u**3+3*u*u)*y[i+1]+(u**3-u*u)*h*m[i+1]
        else: v=y[i]+(y[i+1]-y[i])*u
        r.append(v)
    return r
DIR={2:(1,.35),3:(-.2,1),4:(1,-.5),5:(0,1),6:(0,1),7:(-1,.3),8:(1,.6),9:(-.6,.5),10:(-1,.2),11:(1,.1),1:(.5,-.3)}
def mat(k,t,n):
    e,r=curva(CV[tipo(k)],t); a=AJ[k]
    if tipo(k)!=1: e=e**ZF; r*=GF
    dx,dy=DIR[tipo(k)]; sg=-1 if k[0]=="T" and tipo(k)!=1 else 1
    f=60*math.exp(-max(t,0)/4.) if tipo(k)>1 else 0; o=60*math.exp(-(n-t)/4.)
    px,py=a["c"]; s=a["z"]*e; tx,ty=a.get("t",(540,540)); r*=sg*a.get("r",1)
    ca,sa=math.cos(math.radians(r))*s,math.sin(math.radians(r))*s; H=1080*a.get("h",1)
    x0,y0=px*1080,py*H; ox=sg*dx*(f-o)+tx; oy=dy*(f-o)+ty
    return np.array([[ca,-sa,ox-ca*x0+sa*y0],[sa,ca,oy-sa*x0-ca*y0]],np.float32)
def warp(im,k,q,n):
    M=[mat(k,q+u,n) for u in(-.45,.45)]; h,w=im.shape[:2]; pt=np.array([[w*.3,h*.2,1],[w*.7,h*.7,1]]).T
    d=np.abs(M[0]@pt-M[1]@pt).max(); m=int(np.clip(d/3,1,18))
    if m==1: return cv2.warpAffine(im,mat(k,q,n),(W,W),flags=1,borderValue=(0,0,0,0))
    r=0
    for u in np.linspace(-.7,.7,m): r=r+cv2.warpAffine(im,mat(k,q+u,n),(W,W),flags=1,borderValue=(0,0,0,0))
    return r/m
def vel(q,n):
    u=q/max(n-1,1); return .55*u+.45*(1-(1-u)**2.4)
def cena(k,q,n):
    m=len(F[k])-1; a=AJ[k]
    if tipo(k)==7:OLHOQ[0]=float(np.interp(q,[3,7,16,30,42],[0,.35,1,1,.0])); clip.cache_clear()
    u=q/(n-1)
    if tipo(k)==1: x=m*u
    else: x=m*vel(q,n)
    if "v" in a: i,j=a["v"]; x=i+(j-i)*(u if tipo(k)==1 else vel(q,n))
    return warp(clip(k,round(x*8)/8),k,q,n)
def hsv(h):
    c=cv2.cvtColor(np.uint8([[[int(h*180)%180,170,255]]]),cv2.COLOR_HSV2BGR)[0,0]; return c.astype(np.float32)/255
HU=[(0,.93),(2,.10),(4,.22),(6,.40),(8,.52),(11,.72),(13,.86),(16,1.1),(18,1.35),(20,1.48),(24,1.8),(27,2.1),(30,2.35),(34,2.6),(36,2.85),(38,3.1),(42,3.35),(45,3.5),(48,3.75)]
def borda(al,cor,f=1):
    """v2: linha fina e lisa por fora do recorte + brilho suave"""
    b=np.clip((cv2.GaussianBlur(al,(0,0),4)-.5)/.12+.5,0,1); d=cv2.GaussianBlur(cv2.dilate(b,cv2.getStructuringElement(2,(9,9))),(0,0),1.2)
    l=np.clip(d-al,0,1); g=cv2.GaussianBlur(l,(0,0),14)*(1-al)*1.5+cv2.GaussianBlur(l,(0,0),9)*al*.5
    return ((l*1.1+g)*f)[...,None]*cor
def caixa(z):
    m=np.zeros((W,W),np.float32); a=int(540-468*z); b=int(540+468*z); r=16; a2=max(a,-40); b2=min(b,W+40)
    cv2.rectangle(m,(a2+r,a2),(b2-r,b2),1,-1); cv2.rectangle(m,(a2,a2+r),(b2,b2-r),1,-1)
    for x in(a2+r,b2-r):
        for y in(a2+r,b2-r): cv2.circle(m,(x,y),r,1,-1,16)
    return cv2.GaussianBlur(m,(0,0),1)
def clone(k,x,lado,z,ap):
    im=clip(k,x); a=AJ[k]; s=a["z"]*(.93+.07*z); H=1080*a.get("h",1); tx=(250 if lado<0 else 830); ty=310
    tx=540+(tx-540)*z; ty=540+(ty-540)*z
    M=np.array([[s,0,tx-s*a["c"][0]*1080],[0,s,ty-s*a["c"][1]*H]],np.float32); r=cv2.warpAffine(im,M,(W,W),flags=1)
    c=r[...,:3]; y=cinza(c)[...,None]; c=np.clip((c*.45+y*.55)*1.25,0,1.05)
    return c*ap+borda(r[...,3],np.array([.92,.80,1.],np.float32),.9)*ap*np.clip((860-np.arange(W,dtype=np.float32))/120,0,1)[:,None,None],r[...,3]*ap
def cena9(k,q,n):
    r=cena(k,q,n); al=np.clip(r[...,3],0,1); c=r[...,:3]*.85; cor=hsv(np.interp(q,*zip(*HU))%1)
    z,_=curva(CV[9],q); t1,t2=12,35; bg=np.zeros((W,W,3),np.float32); L=("C1","C2") if k=="S9" else ("C4","C3")
    if q>=t1:
        fl=lambda t:[1.25,.95,.62,.42,.30,.22,.15,.10,.06,.03][t] if 0<=t<10 else 0
        b=max(fl(q-t1),fl(q-t2)); bg+=b*np.array([1.,.985,1.],np.float32)+.012
        for i,(kk,t,l) in enumerate(((L[0],t1,-1),(L[1],t2,1))):
            if q>=t:
                cc,ca=clone(kk,(q-t)*.22,l,z,1.); bg=bg*(1-ca[...,None])+cc
        mk=caixa(z)[...,None]
    else: mk=1
    o=bg*(1-al[...,None])+c+borda(al,cor,1.0)
    return o*mk
def meio(im,f,q,k):
    """reticula nas luzes, como nos cortes 5 e 6 da referencia"""
    if f<=0: return im
    yy,xx=np.mgrid[0:W,0:W].astype(np.float32); p=15.; u=(xx+yy*.35)/p; v=(yy-xx*.35)/p
    d=np.hypot(u-np.round(u),v-np.round(v)); m=np.clip((d-.20)/.18,0,1) if tipo(k) in(4,6) else np.clip(np.abs(u-np.round(u))/.35,0,1)
    return im*(1-f*.72*(1-m[...,None]))
from PIL import Image,ImageDraw,ImageFont
FT="b.ttf"
def letra(s,t,esp=0,f=None):
    ft=ImageFont.truetype(f or FT,t); w=int(sum(ft.getlength(c)+esp for c in s))+80; im=Image.new("L",(w,int(t*2.6)),0); d=ImageDraw.Draw(im); x=40; pos=[]
    for c in s: d.text((x,t*.4),c,font=ft,fill=255); pos.append((x,ft.getlength(c))); x+=ft.getlength(c)+esp
    return np.asarray(im,np.float32)/255,pos
def cola(m,cx,cy,sx=1,sy=1,sh=0):
    h,w=m.shape; ys=np.where(m.max(1)>.2)[0]; yc=(ys[0]+ys[-1])/2
    return cv2.warpAffine(m,np.array([[sx,sh,cx-sx*w/2-sh*yc],[0,sy,cy-sy*yc]],np.float32),(W,W),flags=1)
TX,_=letra("ARTHUR",38,10)
def texto(im,q):
    """v2: nome no peito, sem piscar e sem cobrir o rosto"""
    if not 550<=q<594: return im
    f=np.interp(q,[550,557,584,594],[0,1,1,0]); m=cola(TX,540,850,1.35+.05*(q-550)/44,1.0)*f
    g=cv2.GaussianBlur(m,(0,0),9)*.6+cv2.GaussianBlur(m,(0,0),30)*.6
    return im*(1-m[...,None])*(1-.35*np.clip(g,0,1))[...,None]+m[...,None]*1.0+(g*.35)[...,None]
LG,LP=letra("MORGAN",76,4); SB,SP=letra("1863 — 1899",25,16,"a.ttf")
COR=[(.10,.10,.95),(.12,.30,1.),(.45,.72,1.),(.80,.95,1.),(.62,.80,.55),(.60,.72,.18)]
def logo(q):
    t=q-926; o=np.zeros((W,W,3),np.float32); h,w=LG.shape; ys=np.where(LG.max(1)>.2)[0]; yc=(ys[0]+ys[-1])/2
    z=.94+.06*min(t/50,1)-(.0 if t<100 else .16*((t-100)/26)**1.6)
    gy=np.clip((np.arange(h)-ys[0])/(ys[-1]-ys[0]),0,1)[:,None].astype(np.float32)
    for i,(x,l) in enumerate(LP):
        a=np.clip((t-1-i*4.4)/9,0,1); a=a*a*(3-2*a)
        if a<=0: continue
        m=np.zeros_like(LG); m[:,int(x-2):int(x+l+3)]=LG[:,int(x-2):int(x+l+3)]
        c=np.array(COR[i],np.float32); c2=c*.45+.55*np.array([.9,.97,1.])
        fx=m[...,None]*(c*(gy[...,None])+c2*(1-gy[...,None])).astype(np.float32); fx=fx+((m-cv2.erode(m,np.ones((5,5))))*.8)[...,None]*c2.astype(np.float32)
        cxl=x+l/2-w/2; s=z*(.45+.55*a); M=np.array([[s,0,540+cxl*z-s*(x+l/2)],[0,s,540-s*yc]],np.float32)
        f=a if (t*7+i*3)%11>1 or a>=1 else a*.4
        o+=cv2.warpAffine(fx.astype(np.float32),M,(W,W),flags=1)*f
    if t>32:
        n=len(SP); hh,ww=SB.shape
        for i,(x,l) in enumerate(SP):
            a=np.clip((t-32-abs(i-n/2)*2.2)/12,0,1)*(.8+.3*math.cos((i-n/2-(t-60)/16)*.6)); m=np.zeros_like(SB); m[:,int(x-3):int(x+l+4)]=SB[:,int(x-3):int(x+l+4)]
            M=np.array([[z,0,540-z*ww/2],[0,z,632-z*hh/2]],np.float32); o+=(cv2.warpAffine(m,M,(W,W),flags=1)*max(a,0))[...,None]*.85
    A=np.zeros((W,W),np.float32); a0=np.interp(t,[40,56],[0,1]); a1=np.interp(t,[66,84],[0,1])
    if a0>a1:
        th=np.linspace(math.radians(22+a1*0),math.radians(-202),160); p=[(540+z*250*math.cos(x),540-z*92+z*46*math.sin(x)) for x in th]
        i0,i1=int(a1*159),int(a0*159)
        if i1>i0+1: cv2.polylines(A,[np.int32(np.array(p[i0:i1+1])*8)],False,1.,6,16,3)
    A3=A[...,None]*np.array([.80,.88,1.],np.float32); o=o+A3*1.0
    yy=np.arange(W)[:,None,None]; o=o*(.88+.12*np.cos(yy*2.1))
    g=sum(cv2.GaussianBlur(o,(0,0),s)*k for s,k in((5,.35),(16,.55),(48,.75))); g+=cv2.GaussianBlur(A3*np.array([.55,.5,1.]).astype(np.float32),(0,0),12)*1.6
    f=np.interp(t,[0,100,118,126],[1,1,.8,.55]); fl=1-.10*((t*5)%7==0)
    return (o*1.02+g)*f*fl
SQ=[(P[k][0],P[k][1],k) for k in P if k[0]!="C"]
def ganho(d,n,t):
    g=1.
    if t>2 and d<4: g=[.42,.62,1.28,1.12][d] if t not in(5,6) else [.30,.60,1.05,1.][d]
    e=n-1-d
    if e<2 and t!=1: g*=([.55,.42] if 1 else [0,0])[e]
    return g
def quadro(q):
    if q>=926: im=logo(q)
    else:
        a,b,k=[s for s in SQ if s[0]<=q<s[1]][0]; d,n=q-a,b-a; T=tipo(k)
        if T==9: im=cena9(k,d,n)
        else: im=cena(k,d,n)[...,:3]
        if T==1:
            f=np.clip((d-132)/30,0,1)
            if f>0:
                yy,xx=np.mgrid[0:W,0:W].astype(np.float32); m=np.exp(-((np.hypot((xx-540)/1.2,yy-400)/(620*(1-f)+95))**3)); im=im*m[...,None]*(1-.0*f)
                im=im*np.interp(d,[155,166,171],[1,.35,.12])
        if T==2 and d<12: im=im*np.interp(d,[0,3,12],[.15,.7,1.])
        im=im*ganho(d,n,T)
        im=texto(im,q)
        l=np.clip(im-.62,0,1); im=im+cv2.GaussianBlur(l,(0,0),10)*.45+cv2.GaussianBlur(l,(0,0),40)*.35
    if q>=1049: im=im*.8
    return np.uint8(np.clip(im,0,1)*255+.5)
if __name__=="__main__":
    a,b,o=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
    if o.endswith(".mp4"):
        p=subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1080x1080 -r 60 -i - -c:v libx264 -preset medium -threads 1 -crf 15 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 {o}".split(),stdin=subprocess.PIPE)
        for q in range(a,b+1): p.stdin.write(quadro(q).tobytes())
        p.stdin.close(); p.wait()
    else:
        import os; os.makedirs(o,exist_ok=True)
        for q in map(int,sys.argv[4].split(",")): cv2.imwrite(f"{o}/{q:04d}.jpg",quadro(q))
