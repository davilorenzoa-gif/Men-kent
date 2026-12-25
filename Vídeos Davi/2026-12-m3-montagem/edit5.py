"""BMW M3 · a montagem 5.0 = 4.1 + peças suspensas que batem em rajada, carro que arranca pra cima da tela, fotos com profundidade 3D, M3 andando e final que explode e volta pro chassi (loop).
SAIDA=out5 SUB=1 python3 edit5.py A B PASSO"""
import edit4 as z,edit3 as y,edit2 as x,edit as e,cv2,numpy as np,os,sys
from edit import W,H,SUB,FPS,G,lisa,L,f32
from functools import lru_cache
N=e.N
# ---------- montagem: chassi 0,155 · frente 0,31 · teto 0,465 · lateral 0,58 · rodas 0,78 · faróis 1,095 · grave 1,425 e arranca
BAT=dict(frente=.310,teto=.465,lado=.580,rodas=.780);z.BAT=BAT;z.FAROL=(1.095,1.425);ARR=1.40
# roda com o contorno do pneu; o arco do para-lama fica na frente e na lateral (na 4.1 ele ia junto com a roda e aparecia parado no ar)
PNEU=(520,[(112,868),(105,800),(108,710),(125,620),(165,490),(205,385),(260,290),(320,237),(385,220),(440,243),(490,310),(530,400),(548,500),(545,600),(525,700),(480,790),(410,875),(360,902),(270,908),(180,900)]),(670,[(792,474),(788,420),(797,310),(813,210),(840,120),(880,55),(920,27),(960,30),(1000,72),(1024,160),(1031,250),(1022,330),(1000,400),(965,455),(930,482),(880,490),(815,486)])
_peca=e.PECA
@lru_cache(None)
def PECA(p):
    q=np.zeros((3840,2160),f32)
    for x0,l in PNEU:cv2.fillPoly(q,[np.int32([((x0+a/4)*2,(1060+b/4)*2) for a,b in l])],1)
    r=np.clip((cv2.GaussianBlur(q,(0,0),5)-.5)*3+.5,0,1);r=cv2.resize(r,(1080,1920),interpolation=cv2.INTER_AREA)
    if p=='rodas':return r
    def d(k,pts):q=np.zeros((3840,2160),f32);cv2.fillPoly(q,[np.int32(np.array(pts)*2)],1);return cv2.GaussianBlur(cv2.resize(q,(1080,1920),interpolation=cv2.INTER_AREA),(0,0),.7)
    t=_peca('teto');f=d(0,[(80,980),(400,1002),(430,1008),(560,1028),(668,1030),(684,1036),(690,1062),(680,1100),(672,1150),(666,1330),(80,1330)])
    return t*(1-r) if p=='teto' else f*(1-r)*(1-t) if p=='frente' else (1-r)*(1-t)*(1-f)
e.PECA=PECA
FORA=dict(frente=(-250,-70,-7,1.10),teto=(30,-330,5,1.08),lado=(300,-60,6,1.10),rodas=(20,190,0,1.))      # onde cada peça espera, no ar
FAISCA=dict(frente=(400,1130),teto=(660,985),lado=(790,1090),rodas=(600,1270));CARRO=(960,985)                   # ponto de onde o carro vem quando arranca
def fuga(t):
    """matriz do carro arrancando: cresce a partir do ponto de fuga, como quem passa pela câmera"""
    u=np.clip((t-ARR)/(G(0)-ARR),0,1.02);return e.T(0,-6*np.sin(np.pi*min(1,u*4)),1/(1-.85*u**2.1),-1.5*u,CARRO)
def S0(t):
    v=e.vista('S0',t);final=lisa((t-BAT['rodas'])/.08);A=fuga(t);M,o=e.rua(v,t,'x',.10+.42*lisa(t/.42)+.46*final,.55+.45*lisa(t/.3));Q=M@A
    c=1-(1-min(t/.24,1))**3;dy=300*(1-min(t/.20,1))**3;op=lisa(t/.05);falta=1-final;o=e.sombra(o,Q,560,1262,400,34,.75*op*max(0,1-dy/200))
    if t<.95:o=e.poe(o,e.chassi(int(round(39*c))),M@e.T(0,dy),1080,op*min(1,falta*6))
    if t<.95:
        for k,(dx,yy,r,s) in FORA.items():
            d=1-z.entra(t,BAT[k],.09);w=min(1,max(0,t-.02)/.13);d=d*(1-.10*lisa(t/.4))+(1-lisa(t/.22))*.9*(d>0.02)      # chega voando, flutua, bate
            q=M@e.T(dx*d,yy*d+dy,1+(s-1)*d,r*d);o=e.poe(o,e.corte('tres',k),q,1080,w,.72+.33*(1-min(1,abs(d))))
    else:o=e.poe(o,e.corte('tres'),Q,1080,1,1.05)
    for k,tb in BAT.items():
        if 0<=t-tb<.18:o=e.brilho(o,e.pt(M,*FAISCA[k]),86,f=1.0*np.exp(-(t-tb)/.05))
    if .80<t<1.12:o=e.varre(o,M,(t-.80)/.28)
    if t>=1.095:
        b=.45*lisa((t-1.095)/.03)+.95*np.exp(-(t-1.095)/.07)+(.9*np.exp(-(t-1.425)/.09) if t>=1.425 else 0);s=np.hypot(A[0,0],A[1,0])
        for q in((212,1090),(452,1140)):o=e.brilho(o,e.pt(Q,*q),58*s,f=b)
    return o
_v=z.vista
def vista(k,t):
    if k=='S0':
        c=1-(1-min(t/.30,1))**3;return np.array([560,1050+14*lisa((t-.8)/.8),L(1.30-.20*c)+.05*max(0,t-.3)+sum(.034*lisa((t-b+.03)/.13) for b in(*BAT.values(),1.095,1.425)),0.])
    return _v(k,t)
e.vista=vista
# ---------- profundidade: a câmera anda em volta da foto. p = passo pro lado, q = passo pra frente
@lru_cache(None)
def fundo(n):d=cv2.imread(f'dep/{n}.png',-1).astype(f32)/65535;h,w=d.shape;return d-float(np.median(d[int(h*.45):int(h*.62),int(w*.4):int(w*.6)]))
PAR=[0.,0.]
def plano(n,v):
    M=e.mat(n,v);im=e.chapa(n)
    if abs(PAR[0])+abs(PAR[1])*500<.3 or not os.path.exists(f'dep/{n}.png'):return e.desenha(im,M,e.TAM[n][0]).astype(f32)
    lar=e.TAM[n][0];k=im.shape[1]/lar;zz=np.hypot(M[0,0],M[1,0])*1/k
    if zz<.55:im=e.reduz(im,zz);k=im.shape[1]/lar
    R=np.linalg.inv(M);Y,X=x.e_grid();a=(R[0,0]*X+R[0,1]*Y+R[0,2]).astype(f32);b=(R[1,0]*X+R[1,1]*Y+R[1,2]).astype(f32);D=fundo(n);j=D.shape[1]/lar;d=0
    for _ in range(2):d=cv2.remap(D,((a-PAR[0]*d-(a-v[0])*PAR[1]*d)*j).astype(f32),((b-(b-v[1])*PAR[1]*d)*j).astype(f32),1,borderMode=cv2.BORDER_REPLICATE)
    return cv2.remap(im,((a-PAR[0]*d-(a-v[0])*PAR[1]*d)*k).astype(f32),((b-(b-v[1])*PAR[1]*d)*k).astype(f32),1,borderMode=cv2.BORDER_REFLECT_101).astype(f32)
e.plano=plano
def com(fn,a,b,p0,p1,q0,q1,bump=False):
    """fn com a câmera andando de p0 a p1; bump = começa e termina em zero (plano que emenda com outro)"""
    def f(t):
        u=np.clip((t-a)/(b-a),0,1);w=1-(1-u)**1.7;PAR[:]=[p0+(p1-p0)*w,q0+(q1-q0)*w] if not bump else [p1*np.sin(np.pi*u)**2,q1*np.sin(np.pi*u)**2];o=fn(t);PAR[:]=[0.,0.];return o
    return f
# ---------- a M3 andando, com o horizonte firme
@lru_cache(None)
def firme(a,b):
    g=[cv2.resize(cv2.imread(f'f/D/{i:04d}.jpg',0),(540,960),interpolation=3)[:470] for i in range(a,b+1)];p=[np.zeros(3)]
    for u,v in zip(g,g[1:]):
        q=cv2.goodFeaturesToTrack(u,400,.01,7);r,s,_=cv2.calcOpticalFlowPyrLK(u,v,q,None,winSize=(25,25),maxLevel=4);A=cv2.estimateAffinePartial2D(q[s==1]*2,r[s==1]*2)[0];p.append(p[-1]+[A[0,0]*540+A[0,1]*600+A[0,2]-540,A[1,0]*540+A[1,1]*600+A[1,2]-600,np.degrees(np.arctan2(A[1,0],A[0,0]))])
    p=np.array(p);t=np.linspace(-1,1,len(p));f=np.stack([np.polyval(np.polyfit(t,p[:,k],2),t) for k in range(3)],1);return f-p
_q=x.q
@lru_cache(10)
def quadro(d,i):
    if d=='W':return _q(d,i)
    im=cv2.imread(f'f/D/{i:04d}.jpg').astype(f32)/255;l=(im@f32([.11,.59,.3]))[...,None];b=np.clip((im[...,0]-im[...,2])/.12,0,1)[...,None];im=l+(im-l)*(.66-.50*b);im=np.clip(im*(1.75+.75*b*lisa((l-.22)/.25)),0,1);return y.cor((im*255).astype(np.uint8))
x.q=quadro
def passa(t):
    a,b=G(14),G(15);u=np.clip((t-a)/(b-a),0,1);s=98+(161-98)*(.80*u+.20*u*u);i=int(s);C=firme(94,164);c=np.array([np.interp(s-94,np.arange(len(C)),C[:,k]) for k in range(3)])
    A=np.eye(3);r=np.radians(c[2]);A[:2,:2]=[[np.cos(r),-np.sin(r)],[np.sin(r),np.cos(r)]];A[:2,2]=np.array([540,600])+c[:2]-A[:2,:2]@[540,600];v=(575-55*u,1075,L(1.20+.10*u),1.5-3*u)
    M=x.K[0]@x.mat0('D',v)@A;f=x.fluxo('D',i);w=s-i;R=np.linalg.inv(M);Y,X=x.e_grid();p=(R[0,0]*X+R[0,1]*Y+R[0,2]).astype(f32);q=(R[1,0]*X+R[1,1]*Y+R[1,2]).astype(f32);F=cv2.remap(f,p,q,1,borderMode=cv2.BORDER_REPLICATE)
    return .5*(cv2.remap(quadro('D',i),(p-F[...,0]*w).astype(f32),(q-F[...,1]*w).astype(f32),2,borderMode=cv2.BORDER_REFLECT_101).astype(f32)+cv2.remap(quadro('D',i+1),(p+F[...,0]*(1-w)).astype(f32),(q+F[...,1]*(1-w)).astype(f32),2,borderMode=cv2.BORDER_REFLECT_101).astype(f32))
# ---------- fim: na pancada o carro se abre no ar, sobra o chassi, que é o primeiro quadro (loop)
def S16(t):
    a=t-G(16);v=np.array([560,1055,L(1.22-.17*(1-np.exp(-a/.12)))-.03*a,0.]);k=np.exp(-max(0,a-.10)/.42);M,o=e.rua(v,t,'x',.08+.75*k,.45+.55*k);ab=1-np.exp(-max(0,a-.015)/.10);cai=max(0,a-.62)/.45;dy=300*cai**2.4;ap=1-lisa((a-.60)/.40)
    o=e.sombra(o,M,560,1262,400,34,.75*ap);o=e.poe(o,e.chassi(39),M@e.T(0,dy),1080,ap,.9+.5*np.exp(-a/.10))
    for n,(dx,yy,r,s) in FORA.items():
        d=ab*(.92+.30*a)+cai**2*1.2;o=e.poe(o,e.corte('tres',n),M@e.T(dx*d,yy*d+dy*.5,1+(s-1)*d,r*d*1.3),1080,ap,(.62+.45*k))
    for q,b in(((212,1090),1.),((452,1140),1.)):o=e.brilho(o,e.pt(M@e.T(FORA['frente'][0]*ab,FORA['frente'][1]*ab),*q),66,f=1.2*np.exp(-a/.16))
    o=o+f32([255,248,240])*(.34*np.exp(-a/.045));return e.contorno(o,M,a*.5,40.,1.25*np.exp(-a/.22))
S=[]
for i,(t0,fn,s,en) in enumerate(y.C):
    if t0==0:fn=S0
    elif i==1:fn,s,en=com(e.S1,G(0),G(1),-46,40,-.03,.05),(0,0,0,0),(40,0,-.34,-3)
    elif t0==G(2):fn=com(fn,G(2),G(3),-60,60,-.10,.14)
    elif t0==4.78:fn=com(fn,4.78,G(4),70,-60,-.08,.10)
    elif t0==G(4):
        g=fn;ini=com(g,G(4),G(5)-.14,-50,34,0,.03);fn=lambda t,g=g,ini=ini:ini(t) if t<G(5)-.14 else fecha(g,t)
    elif fn is e.S9:fn=com(fn,t0,G(10)-.24,0,60,0,.10,True)
    elif fn is e.S11:fn=com(fn,t0,G(12)+.02,0,0,0,.09)
    elif t0==G(12):fn=com(fn,G(12),G(13),-70,60,-.06,.06)
    elif t0==G(14):fn=passa
    elif t0==G(16):fn,en=S16,None
    S.append((t0,fn,s,en))
def fecha(g,t):k=1-lisa((t-G(5)+.14)/.25);PAR[:]=[34*k,.03*k];o=g(t);PAR[:]=[0.,0.];return o
y.C[:]=S
_c=y.curva
y.curva=lambda t:max(_c(t),.05+.22*np.clip((t-ARR-.12)/(G(0)-ARR-.12),0,1)**2 if t<G(0) else 0)
y.RAP[:]=[(0,.24)]+[(b-.11,b+.03) for b in BAT.values()]+[(ARR+.05,G(0)+.26),(G(16)-.01,G(16)+.45)]+[r for r in y.RAP if r[0]>1.9 and not abs(r[0]-(G(16)-.16))<.01]
if __name__=='__main__':
    a,b,p=map(int,sys.argv[1:4]);O=os.environ.get('SAIDA','out5');os.makedirs(O,exist_ok=True)
    fs=[int(i) for i in os.environ['LISTA'].split()] if os.environ.get('LISTA') else range(a,min(b,N),p)
    for f in fs:cv2.imwrite(f'{O}/{f:05d}.png',e.tom(y.frame(f),f),[cv2.IMWRITE_PNG_COMPRESSION,1])
