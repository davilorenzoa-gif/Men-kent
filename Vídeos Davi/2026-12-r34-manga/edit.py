#!/usr/bin/env python3
"""R34 sai do manga. SAIDA=pasta python3 edit.py A B PASSO"""
import cv2,os,sys,numpy as np
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1)
W,H,N=1080,1920,510
PAPEL=np.array([232,240,243],np.float32); PRETO=np.array([18,14,14],np.float32); VERM=np.array([38,30,214],np.float32)
gy,gx=np.mgrid[0:H,0:W].astype(np.float32)
rng=np.random.RandomState(4); GRAO=cv2.GaussianBlur(rng.randn(H,W).astype(np.float32),(0,0),.8)[...,None]*5
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
sai=lambda x:1-(1-np.clip(x,0,1))**4

@lru_cache(8)
def quadro(n): return cv2.rotate(cv2.imread(f'a/{n:05d}.jpg'),cv2.ROTATE_180)
def fonte(x):
    a=int(x);u=float(x-a)
    if u<.12:return quadro(a)
    if u>.88:return quadro(a+1)
    A,B=quadro(a),quadro(a+1);g=[cv2.cvtColor(cv2.resize(i,(960,540)),6) for i in(A,B)]
    f=cv2.resize(cv2.DISOpticalFlow_create(1).calc(g[0],g[1],None),(1920,1080))*2
    Y,X=np.mgrid[0:1080,0:1920].astype(np.float32)
    p=cv2.remap(A,X-f[...,0]*u,Y-f[...,1]*u,1,borderMode=1);q=cv2.remap(B,X+f[...,0]*(1-u),Y+f[...,1]*(1-u),1,borderMode=1)
    return cv2.addWeighted(p,1-u,q,u,0)
@lru_cache(8)
def _m(n):
    for d in(0,1,-1,2,-2):
        i=cv2.imread(f'mt/{n+d:05d}.png',0)
        if i is not None:return cv2.resize(i,(1920,1080)).astype(np.float32)/255
    return np.zeros((1080,1920),np.float32)
def carro(x): a=int(x);return _m(a)*(1-x+a)+_m(a+1)*(x-a)

def af(cx,cy,s,r=0,px=960,py=540):
    c,k=np.cos(np.radians(r))*s,np.sin(np.radians(r))*s
    return np.array([[c,-k,cx-c*px+k*py],[k,c,cy-k*px-c*py],[0,0,1]],np.float64)
def poli(C,P):
    P=np.array(P,np.float64);q=P@C[:2,:2].T+C[:2,2];m=np.zeros((H,W),np.uint8)
    cv2.fillPoly(m,[(q*16).astype(np.int32)],255,cv2.LINE_AA,4);return m.astype(np.float32)/255,q
def borda(im,q,e,cor=PRETO):
    cv2.polylines(im,[(q*16).astype(np.int32)],True,tuple(float(c) for c in cor),max(1,int(e)),cv2.LINE_AA,4)

def tinta(im,ponto=9.,claro=1.25,fase=1.):
    """foto -> nanquim: chapado preto, reticula nos meios-tons, traco por diferenca de gaussianas.
    fase 0..1: primeiro o traco, depois o preto, depois a reticula"""
    f=im.astype(np.float32)/255; g=.55*f.max(2)+.45*(f@np.array([.114,.587,.299],np.float32))
    base=cv2.GaussianBlur(g,(0,0),45); g=np.clip(g*(.42/(base+.16)),0,1.4)*claro; g=cv2.bilateralFilter(g,5,.12,4)
    a=cv2.GaussianBlur(g,(0,0),1.3);b=cv2.GaussianBlur(g,(0,0),2.6)
    tr=np.clip(1-np.clip((b-a)-.014,0,1)*42,0,1)
    k=2*np.pi/ponto/1.414; tela=.5+.25*(np.cos((gx+gy)*k)+np.cos((gx-gy)*k))
    s=cv2.GaussianBlur(g,(0,0),1.6)
    ret=np.clip((s-.24-.36*(1-tela))*7+.5,0,1); chap=np.clip((s-.2)*9+.5,0,1)
    f1,f2=sm(.3,.7,fase),sm(.6,1,fase)
    v=tr*(1-f1*(1-chap)); v=v*(1-f2)+np.minimum(tr,ret)*f2
    return PRETO+(PAPEL-PRETO)*v[...,None]

def riscos(cx,cy,sem,dens=170,ini=.35,cor=PRETO,fundo=PAPEL):
    """linhas de velocidade saindo de um ponto"""
    r=np.random.RandomState(sem); im=np.empty((H,W,3),np.float32); im[:]=fundo; R=2300
    for a in np.sort(r.rand(dens))*2*np.pi:
        i=ini*R*(.55+.7*r.rand())*.6; w=r.uniform(.003,.017); d=np.array([np.cos(a),np.sin(a)])
        o=np.array([cx,cy]);p=[o+d*i,o+R*np.array([np.cos(a-w),np.sin(a-w)]),o+R*np.array([np.cos(a+w),np.sin(a+w)])]
        cv2.fillPoly(im,[(np.array(p)*16).astype(np.int32)],tuple(float(c) for c in cor),cv2.LINE_AA,4)
    return im
def faixas(y0,y1,sem,cor=PRETO,fundo=PAPEL,desl=0,rot=-8):
    r=np.random.RandomState(sem);im=np.empty((H,W,3),np.float32);im[:]=fundo;t=np.tan(np.radians(rot))
    for _ in range(80):
        y=r.uniform(-100,H+100)
        if y0<y<y1 and r.rand()<.8:continue
        L=r.uniform(250,1100);x=(r.uniform(0,2400)+desl*r.uniform(.8,1.4))%2600-900;e=r.uniform(1.5,9)
        p=np.array([[x,y+x*t-e],[x+L,y+(x+L)*t],[x,y+x*t+e]])
        cv2.fillPoly(im,[(p*16).astype(np.int32)],tuple(float(c) for c in cor),cv2.LINE_AA,4)
    return im

@lru_cache(32)
def letra(t,fam):
    f=ImageFont.truetype(f'font/{fam}.ttf',300);b=f.getbbox(t);p=60
    i=Image.new('L',(b[2]-b[0]+2*p,b[3]-b[1]+2*p),0);ImageDraw.Draw(i).text((p-b[0],p-b[1]),t,font=f,fill=255);m=np.array(i)
    k=lambda n:cv2.getStructuringElement(2,(n,n));return m,cv2.dilate(m,k(29)),cv2.dilate(m,k(45))
def som(im,C,t,cx,cy,s,r,cor=PAPEL,con=PRETO,fam='ReggaeOne-Regular',cis=-.12,op=1.):
    if s<=0 or op<=0:return im
    m,d,e=letra(t,fam);h,w=m.shape;c,k=np.cos(np.radians(r))*s/300,np.sin(np.radians(r))*s/300
    A=np.array([[c,-k,0],[k,c,0],[0,0,1.]])@np.array([[1,cis,0],[0,1,0],[0,0,1.]])@np.array([[1,0,-w/2],[0,1,-h/2],[0,0,1.]])
    A=C@(np.array([[1,0,cx],[0,1,cy],[0,0,1.]])@A)
    for M,co in((e,cor),(d,con),(m,cor)):
        a=cv2.warpAffine(M,A[:2],(W,H),flags=cv2.INTER_AREA if s<150 else 1).astype(np.float32)[...,None]/255*op;im=im*(1-a)+np.asarray(co,np.float32)*a
    return im
bate=lambda t,t0,d=5:0 if t<t0 else 1+1.1*(1-sai((t-t0+1)/d))   # escala de carimbo

def cor(im,g=1.12):
    f=im.astype(np.float32)/255;f=np.clip(f*g,0,1)**.86;l=f.mean(2,keepdims=True);return np.clip(l+(f-l)*1.12,0,1)*255
def warp(i,A):return cv2.warpAffine(i,A[:2],(W,H),flags=cv2.INTER_AREA if abs(np.linalg.det(A[:2,:2]))<.5 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)

def quadrinho(im,C,P,n,A,fase=1.,pint=0.,claro=1.25,risca=None,e=9):
    """um quadro da pagina. pint 0..1 = a cor entra em pontos de reticula que crescem"""
    if fase<=0:return im
    z=np.sqrt(np.linalg.det(C[:2,:2]));m,q=poli(C,P);c=warp(fonte(n),C@A);t=tinta(c,9*max(z,.8),claro,fase)
    if pint>0:
        k=2*np.pi/46;tel=.5+.25*(np.cos((gx+gy)*k*.707)+np.cos((gx-gy)*k*.707));g=np.clip((pint*1.35-.12-tel*.95-.12*(1-gy/H))*14,0,1)[...,None]
        t=t*(1-g)+cor(c)*g
    x0,y0=q.min(0);x1,y1=q.max(0)
    u=(gx-x0)/(x1-x0)*.7+(gy-y0)/(y1-y0)*.3
    rev=np.clip((sm(0,.55,fase)*1.3-.12-u+.05*np.sin(gx*.21+gy*.05)+.04*np.sin(gy*.33))*16,0,1)
    a=(m*rev)[...,None];im=im*(1-a)+t*a;borda(im,q,e*z);return im

def solta(im,n,A,vaza=None,C=np.eye(3),luz=1.12,contorno=15):
    """carro em cores, recortado, por cima da pagina, com contorno de adesivo"""
    B=C@A;m=warp(carro(n),B);dentro=cv2.warpAffine(np.ones((1080,1920),np.float32),B[:2],(W,H));m=m*(dentro>.99)
    m=np.clip((m-.35)*2.6,0,1)
    if vaza is not None:m=m*poli(C,vaza)[0]
    k=lambda n:cv2.getStructuringElement(2,(n,n))
    for w,co in((contorno*2+9,PRETO),(contorno*2-3,np.array([255,255,255.]))):
        a=cv2.GaussianBlur(cv2.dilate(m,k(w)),(0,0),1.1)
        if vaza is not None:a=a*poli(C,vaza)[0]
        a=a[...,None];im=im*(1-a)+co*a
    c=cor(warp(fonte(n),B),luz);return im*(1-m[...,None])+c*m[...,None]

# ---------- pagina 1: o manga se desenha
P1=[(36,56),(1044,56),(1044,560),(36,640)];P2=[(36,664),(505,627),(470,1050),(36,1050)];P3=[(530,625),(1044,584),(1044,1050),(495,1050)];P4=[(36,1076),(1044,1076),(1044,1864),(36,1864)]
def cam(t):
    K=[(0,540,330,1.0),(44,540,350,1.07),(56,330,840,1.55),(72,760,840,1.55),(88,740,840,1.5),(102,540,1400,1.18),(126,540,960,1.),(142,540,960,1.),(157,560,1440,1.62)]
    for a,b in zip(K,K[1:]):
        if t<=b[0]:break
    u=sm(a[0],b[0],t);x,y,z=[a[i]+(b[i]-a[i])*u for i in(1,2,3)]
    hw,hh=540/z,960/z;x=np.clip(x,hw,W-hw);y=np.clip(y,hh,H-hh);return np.array([[z,0,540-z*x],[0,z,960-z*y],[0,0,1.]])
def pagina1(t):
    C=cam(t);im=np.empty((H,W,3),np.float32);im[:]=PAPEL;d=lambda x:x//2*2       # desenho anda de 2 em 2
    im=quadrinho(im,C,P1,22+d(t)*.36,af(540,318,.73,0,830,690),(t+3)/26,claro=1.75)
    im=quadrinho(im,C,P2,84+min(6,max(0,(t-49)*.35)),af(262,850,.62,0,1010,480),(t-46)/12,claro=1.3)
    im=quadrinho(im,C,P3,91+min(11,max(0,(t-60)*.3)),af(775,825,.62,0,1020,560),(t-57)/13,claro=1.55)
    luz=sm(143,156,t)
    im=quadrinho(im,C,P4,284+max(0,t-86)*.5,af(560,1470,1.0,0,760,560),(t-84)/18,claro=1.45)
    for i,(t0,x,y,s) in enumerate(((89,170,1190,150),(99,300,1175,125),(108,410,1165,105),(113,500,1160,88))):im=som(im,C,'ゴ',x,y,s*bate(t,t0),-8,cor=PAPEL,con=PRETO)
    im=som(im,C,'ブォン',830,150,120*bate(t,20),6)
    im=som(im,C,'カチッ',160,985,80*bate(t,53),-8,cor=PRETO,con=PAPEL)
    im=som(im,C,'ヴヴヴ',880,985,84*bate(t,79),5)
    if luz>0:                              # silencio: tudo escurece e so os farois acendem, em cor
        n=284+max(0,t-86)*.5;B=C@af(560,1470,1.0,0,760,560);c=warp(fonte(n),B).astype(np.float32)
        q=B[:2,:2]@np.array([[430,1420],[395,490]],float)+B[:2,2:]
        m=np.zeros((H,W),np.float32)
        for (x,y),(a,b) in zip(q.T,((205,85),(60,110))):cv2.ellipse(m,(int(x),int(y)),(int(a*1.6),int(b*1.6)),0,0,360,1,-1)
        f=np.clip((c.max(2)/255-.42)*3,0,1)*cv2.GaussianBlur(m,(0,0),14)*(c[...,2]>c[...,0]*1.02)
        g=cv2.GaussianBlur(f,(0,0),7)*.6+cv2.GaussianBlur(f,(0,0),38)*1.3
        im=im*(1-.93*luz);im=im*(1-(f*luz)[...,None])+cor(c,1.5)*(f*luz)[...,None]+g[...,None]*np.array([40,150,255])*luz*1.1
    return im

# ---------- a pagina rasga
@lru_cache(1)
def cacos():
    r=np.random.RandomState(9);p=np.array([[r.uniform(0,W),r.uniform(0,H)] for _ in range(26)],np.float32)
    s=cv2.Subdiv2D((-9,-9,W+18,H+18));[s.insert((float(a),float(b))) for a,b in p];v,_=s.getVoronoiFacetList([])
    return pagina1(141),v,r.rand(len(v),3)
def rasga(im,t):
    if t>15:return im
    pg,v,r=cacos()
    for f,(a,b,c) in zip(v,r):
        o=f.mean(0);d=(o-np.array([540,1050]))/700;x=o+d*t*(75+85*a)*(.9+t*.03)+np.array([0,t*t*1.5]);ang=(b-.5)*t*13;z=1+t*(.03+.05*c)
        A=af(*x,z,ang,*o);q=f@A[:2,:2].T+A[:2,2]
        if q[:,0].max()<0 or q[:,0].min()>W or q[:,1].max()<0 or q[:,1].min()>H:continue
        m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[(q*16).astype(np.int32)],255,cv2.LINE_AA,4);a_=m.astype(np.float32)[...,None]/255
        s=cv2.GaussianBlur(a_,(0,0),14)[...,None]*.5;im=im*(1-s);w=cv2.warpAffine(pg,A[:2],(W,H));im=im*(1-a_)+np.minimum(w+14,255)*a_
        cv2.polylines(im,[(q*16).astype(np.int32)],True,(255.,255.,255.),4,cv2.LINE_AA,4)
    return im

I=np.eye(3)
def entra(t,t0,x,y,s,r,px,py,vel=(0,0),ini=.16,giro=3):
    u=t-t0;k=1-sai((u+1)/9);return af(x+vel[0]*u,y+vel[1]*u,s*(1+ini*k+.0011*u),r+giro*k,px,py)

def cena(t):
    b=t//2                                                # riscos trocam a cada 2 quadros
    if t<158:return pagina1(t)
    if t<198:                                             # 1 saiu da pagina: tunel
        im=riscos(540,960,b,190,.33,PAPEL,PRETO);A=entra(t,158,540,985,.735,-4,1137,590,ini=.75,giro=-6);n=672+(t-158)*.72
        im=quadrinho(im,I,[(-30,560),(1110,470),(1110,1300),(-30,1390)],n,A,1,0,e=12)
        im=som(im,I,'ドォン',560,370,300*bate(t,160,7),-7,cor=VERM,con=PAPEL);im=solta(im,n,A);return rasga(im,t-158)
    if t<246:                                             # 2 a cor invade o fundo
        A=entra(t,198,540,900,1.42,0,960,580,vel=(-.4,0));n=128+(t-198)*1.1;im=faixas(520,1330,b,desl=t*30)
        im=quadrinho(im,I,[(-30,430),(1110,330),(1110,1330),(-30,1430)],n,A,1,sm(202,226,t),e=12)
        im=solta(im,n,A);return som(im,I,'ギラッ',420,1580,215*bate(t,219),-7,cor=PRETO,con=PAPEL)
    if t<276:                                             # 3 olhar
        A=entra(t,246,560,930,.80,3,830,540);n=283+(t-246)*1.6;im=riscos(520,960,b,170,.38,PAPEL,VERM)
        P=[(-30,520),(1110,610),(1110,1240),(-30,1330)];im=quadrinho(im,I,P,n,A,1,0,e=12)
        im=solta(im,n,A,vaza=[(-30,540),(1110,628),(1110,1920),(-30,1920)]);return som(im,I,'ゴゴゴ',640,390,230*bate(t,256),5,cor=PAPEL)
    if t<324:                                             # 4 tres quadros, um por batida
        im=np.empty((H,W,3),np.float32);im[:]=PAPEL
        Q=((276,[(-20,-20),(1100,-20),(1100,560),(-20,690)],360,af(560,300,.80,0,980,560),1.),(285,[(-20,722),(1100,592),(1100,1190),(-20,1320)],512,af(560,950,.78,0,900,540),1.),(295,[(-20,1352),(1100,1222),(1100,1940),(-20,1940)],590,af(540,1600,.76,0,960,560),0.))
        for t0,P,n,A,_ in Q:
            if t<t0:continue
            k=1-sai((t-t0+1)/8);D=af(540+(1 if t0!=285 else -1)*900*k,960,1,0,540,960)
            im=quadrinho(im,D,P,n+(t-t0)*1.0,A,1,sm(305,319,t) if t>=305 else 0,e=14)
        im=som(im,I,'シュー',250,1180,120*bate(t,290),-8,cor=PRETO,con=PAPEL);return im
    if t<364:                                             # 5 lanternas
        A=entra(t,324,560,985,.80,0,1240,560,giro=-3);n=434+(t-324)*1.6;im=riscos(420,960,b,170,.36,PRETO,PAPEL)
        im=quadrinho(im,I,[(-30,640),(1110,540),(1110,1330),(-30,1430)],n,A,1,0,e=12)
        im=solta(im,n,A);return som(im,I,'キィィ',500,400,270*bate(t,344),-6,cor=VERM,con=PAPEL)
    if t<404:                                             # 6 pe embaixo
        A=entra(t,364,556,960,.73,2,828,690,vel=(-.9,.2));n=30+(t-364)*1.1;im=faixas(560,1360,b,PAPEL,PRETO,desl=t*70)
        im=quadrinho(im,I,[(-30,500),(1110,590),(1110,1290),(-30,1380)],n,A,1,0,e=12)
        im=solta(im,n,A,luz=1.5);return som(im,I,'ブォォン',560,1560,235*bate(t,376),-6,cor=PAPEL)
    if t<424:                                             # 7 passa por cima da camera
        u=(t-404)/20;A=entra(t,404,540-200*u*u,985+130*u*u,.735+.8*u*u,-4,1137,590);n=701+(t-404)*1.0;im=riscos(540,960,b,200,.3,PAPEL,PRETO)
        im=quadrinho(im,I,[(-30,560),(1110,470),(1110,1300),(-30,1390)],n,A,1,1,e=12);im=solta(im,n,A)
        a=sm(417,424,t);return im*(1-a)+PRETO*a
    return pagina2(t)

# ---------- pagina 2: a cor volta pro papel
R1=[(36,56),(1044,56),(1044,800),(36,900)];R2=[(36,926),(560,874),(520,1330),(36,1330)];R3=[(586,872),(1044,826),(1044,1330),(546,1330)];R4=[(36,1356),(1044,1356),(1044,1864),(36,1864)]
def pagina2(t):
    u=sai((t-424)/40);z=2.1-1.1*u;x=540;y=430+530*u;hh=960/z;y=np.clip(y,hh,H-hh);C=np.array([[z,0,540-z*x],[0,z,960-z*y],[0,0,1.]])
    im=np.empty((H,W,3),np.float32);im[:]=PAPEL;p=lambda a:1-sm(a,a+18,t);d=t//2*2-424
    im=quadrinho(im,C,R1,130+d*.6,af(520,470,1.12,0,960,480),1,p(450))
    im=quadrinho(im,C,R2,288+d*.5,af(290,1110,.60,0,620,490),1,p(444))
    im=quadrinho(im,C,R3,440+d*.5,af(790,1090,.62,0,1230,560),1,p(440))
    im=quadrinho(im,C,R4,674+d*.4,af(540,1610,.72,0,1130,600),1,p(434))
    im=som(im,C,'つづく',800,1770,150*bate(t,472,6),-5,cor=VERM,con=PAPEL,fam='DelaGothicOne-Regular',cis=0)
    a=sm(490,507,t);im=im*(1-a)+PAPEL*a
    k=1-sm(424,429,t);return im*(1-k)+PRETO*k

BAT=(158,198,219,246,276,285,295,324,344,364,376,404,472)
def render(t):
    im=cena(t);u=min([t-b for b in BAT if t>=b],default=99)
    if u<7 and t>=158:
        k=(1-u/7)*(15 if t<160+7 else 9);r=np.random.RandomState(t);im=cv2.warpAffine(im,af(540+r.uniform(-k,k),960+r.uniform(-k,k),1.012+.012*(1-u/7),0,540,960)[:2],(W,H),borderMode=cv2.BORDER_REFLECT)
    return np.clip(im+GRAO,0,255).astype(np.uint8)
if __name__=='__main__':
    o=os.environ.get('SAIDA','out');os.makedirs(o,exist_ok=True);a,b,p=map(int,sys.argv[1:4]);s=int(os.environ.get('SUB',1))
    for t in range(a,b,p):
        f=render(t);cv2.imwrite(f'{o}/{t:05d}.'+('jpg' if s>1 else 'png'),cv2.resize(f,None,fx=1/s,fy=1/s,interpolation=3) if s>1 else f,[] if s>1 else [16,1])
