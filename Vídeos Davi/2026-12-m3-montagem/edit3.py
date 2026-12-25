"""BMW M3 · a montagem 3.0. Os planos da referência, na ordem dela, com a câmera medida nela: sai em 0,1 s, chega freando sozinha (meia-vida curta), desliza liso. Nenhum tranco.
SAIDA=out3 SUB=1 python3 edit3.py A B PASSO"""
import edit2 as x,edit as e,cv2,numpy as np,os,sys
from edit import W,H,SUB,FPS,G,lisa,L,f32
from functools import lru_cache
FIM=e.FIM;N=e.N;mat0=x.mat0
# ---------- cor: natural e fria como a da referência, céu claro, preto fundo, vermelho vivo
def cor(im,n=None):
    y=im.astype(f32)/255;hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);h,s=hsv[...,0].astype(int),hsv[...,1]/255.;l=y@f32([.11,.59,.30])
    ver=(((h>168)|(h<4))&(s>.55)).astype(f32);azul=((h>95)&(h<125)&(s>.45)).astype(f32);quente=((h>=4)&(h<34)).astype(f32)
    k=.92-.50*quente;k=np.maximum(k,1.14*ver);k=np.where(azul>0,1.,k).astype(f32);p=.25;k=cv2.resize(cv2.GaussianBlur(cv2.resize(k,None,fx=p,fy=p,interpolation=cv2.INTER_AREA),(0,0),1),(im.shape[1],im.shape[0]))[...,None]
    l=l[...,None];y=l+(y-l)*k;y=np.clip(y*1.36,0,None);y=np.where(y>.7,.7+.3*(1-np.exp(-(y-.7)/.2)),y);t=lisa(1-np.abs(l*1.36-.42)/.42);y=y+t*f32([.040,.010,-.030])
    y=np.clip(y,0,1);y=y+.40*(y-.44)*(1-np.abs(2*y-1));return (np.clip(y,0,1)*255).astype(np.uint8)
cor0=e.cor
@lru_cache(None)
def ceu():
    g=cv2.resize(cor0(cv2.imread('up/tres.jpg'),'tres'),(1080,1920),interpolation=cv2.INTER_AREA)@f32([.11,.59,.3]);m=(g>95).astype(np.uint8);m[800:]=0;m[:640]=1;_,l=cv2.connectedComponents(m);m=(l==l[100,500]).astype(f32);return cv2.GaussianBlur(m,(0,0),2.5)
e.ceu=ceu
_em=e.emblema
@lru_cache(None)
def emblema():r=list(_em());c=r[3].astype(f32);c[...,:3]*=.50;r[3]=c.astype(np.uint8);return r      # letras escuras: o céu agora é branco
e.emblema=emblema
e.cor=cor;x.qual=lambda d,i,im:cor(im)
e.VI=1-.45*(1-e.VI)
# ---------- planos em foto: deriva que começa solta e vai assentando
P=dict(S1=(G(0),G(1),(520,905,L(1.34),-1.5),(610,870,L(1.12),0)),S2=(G(1),G(2),(545,1025,L(1.10),0),(575,1015,L(1.27),0)),S3=(G(2),G(3),(540,960,L(1.02),0),(548,985,L(1.22),0)),
  S5=(4.78,G(4),(590,1060,L(1.40),3),(560,1060,L(1.24),2)),S6=(G(4),G(6),(620,960,L(1.10),0),(620,950,L(1.24),0)),S7=(G(6),G(7),(545,1030,L(1.32),0),(545,1030,L(1.42),0)),
  S9=(G(9),G(10),(520,1040,L(1.36),-2),(560,1040,L(1.20),0)),S12=(G(12),G(13),(1130,520,L(2.30),-5),(1230,535,L(1.90),-2)),S16=(G(16),FIM,(560,1045,L(1.10),0),(560,1045,L(1.24),0)))
_v0=x.v0
def vista(k,t):
    if k=='S0':
        c=1-(1-min(t/.45,1))**3;u=lisa((t-.45)/1.4);return np.array([560,1050,L(1.42-.30*c+.06*u),0.])
    a,b,v0,v1=P[k];u=(t-a)/(b-a);u=1-(1-min(u,1))**1.7 if u>0 else u*1.7;return np.array(v0)*(1-u)+np.array(v1)*u
e.vista=vista
def _p7(v,cc,s):
    M=mat0('frente',v)
    if cc is not None:k=1-s;M=np.array([[1,0,(cc[0]+30/SUB-W/2)*k],[0,1,(cc[1]-H/2)*k],[0,0,1.]])@M
    return e.desenha(e.chapa('frenteL'),x.K[0]@M@np.array([[1,0,-420],[0,1,0],[0,0,1.]]),1500).astype(f32)
e.plano7=_p7
# ---------- trechos do clipe, sem emenda e com o caminho da câmera alisado
def par(M):return np.array([M[0,0]*960+M[0,1]*540+M[0,2]-960,M[1,0]*960+M[1,1]*540+M[1,2]-540,np.log2(np.hypot(M[0,0],M[1,0])),np.degrees(np.arctan2(M[1,0],M[0,0]))])
def depar(p):z=2**p[2];c,s=z*np.cos(np.radians(p[3])),z*np.sin(np.radians(p[3]));return np.array([[c,-s,960+p[0]-c*960+s*540],[s,c,540+p[1]-s*960-c*540],[0,0,1.]])
@lru_cache(None)
def liso(a,b):
    """correção por quadro: caminho medido -> parábola"""
    g=[cv2.resize(cv2.imread(f'f/W/{i:04d}.jpg',0),(960,540),interpolation=3) for i in range(a,b+1)];p=[np.zeros(4)]
    for u,v in zip(g,g[1:]):q=cv2.goodFeaturesToTrack(u,500,.01,8);r,s,_=cv2.calcOpticalFlowPyrLK(u,v,q,None,winSize=(25,25),maxLevel=4);p.append(p[-1]+par(cv2.estimateAffinePartial2D(q[s==1]*2,r[s==1]*2)[0]))
    p=np.array(p);t=np.linspace(-1,1,len(p));f=np.stack([np.polyval(np.polyfit(t,p[:,k],2),t) for k in range(4)],1);return f-p
def clipe(t,a,b,i0,i1,v0,v1,volta=False):
    u=(t-a)/(b-a);w=1-(1-min(max(u,0),1))**1.7 if u<1 else 1.;s=i0+(i1-i0-.05)*np.clip(.5*(u+w),0,1)
    if volta:s=i0+i1-.05-s
    C=liso(i0,i1);k=s-i0;c=np.array([np.interp(k,np.arange(len(C)),C[:,j]) for j in range(4)])
    m=min(max(u,-.3),0)*1.7+w;v=np.array(v0)*(1-m)+np.array(v1)*m;return x.alvo('W',x.virt(int(s))+s-int(s),x.K[0]@mat0('W',v)@depar(c))
Z=lambda cx,z,r=0:(cx,540,L(z),r)
def luz(t,o,M,ps,b,r=60,f=.9):
    a=t-b
    for p in ps:o=e.brilho(o,e.pt(M,*p),r,f=f*np.exp(-max(a,0)/.16)+.12)
    return o
def S3(t):v=vista('S3',t);return e.risco(e.plano('frente',v),e.mat('frente',v),(t-G(2)+.02)/.55)
C=[ # (início, cena, saída do anterior, chegada deste) : (dx,dy,log2 zoom,giro) em 1080
 (0,e.S0,None,None),
 (G(0),e.S1,(-60,20,.55,3),(130,20,-.42,-4)),
 (G(1),e.S2,(90,-30,-.45,-3),(-130,30,.40,4)),
 (G(2),S3,(60,20,.95,3),(0,0,-.30,0)),
 (G(3),lambda t:clipe(t,G(3),4.78,404,419,Z(800,2.06,3),Z(900,1.84,0)),(240,20,.45,0),(-300,0,-.35,0)),
 (4.78,e.S5,(420,0,.30,0),(-330,0,-.12,0)),
 (G(4),e.S6,(200,0,.40,0),(-230,0,-.25,0)),
 (G(7)-.25,e.dupla,None,None),
 (G(9)+.20,e.S9,None,None),
 (G(10)-.24,e.portal,None,None),
 (G(11.5)+.06,e.S11,None,None),
 (G(12),e.S12,(0,30,.60,3),(0,0,-.40,-3)),
 (G(13),lambda t:clipe(t,G(13),G(14),584,617,Z(1010,2.02,2),Z(1090,1.80,-1)),(300,0,.12,0),(-330,0,.05,0)),
 (G(14),lambda t:clipe(t,G(14),G(15),455,488,Z(1150,2.06,3),Z(1080,1.82,-2),True),(320,0,.12,0),(-330,0,.05,0)),
 (G(15),lambda t:clipe(t,G(15),G(16),666,697,Z(1090,2.02,-3),Z(1010,1.82,1)),(330,0,.12,0),(-330,0,.05,0)),
 (G(16),e.S16,(0,0,.75,0),(0,0,-.30,0))]
TS,TAU=.125,.092
def desvio(k,t):
    p=np.zeros(4)
    if C[k][3]:p=p+np.array(C[k][3],float)*np.exp(-max(0,t-C[k][0])/TAU)
    if k+1<len(C) and C[k+1][2]:p=p+np.array(C[k+1][2],float)*np.clip((t-(C[k+1][0]-TS))/TS,0,1)**2.6
    return p
def um(k,t):x.K[0]=x.desloca(desvio(k,t));return C[k][1](t)
def cena(t):
    t=min(t,FIM-1e-4);return um(max(i for i in range(len(C)) if C[i][0]<=t),t)
RAP=[(0,.66),(.50,.76),(.87,1.11),(1.23,1.47),(1.48,1.68)]+[(c[0]-TS,c[0]+.24) for c in C if c[2]]+[(G(5)-.2,G(5)+.28),(G(6)-.38,G(6)+.06),(G(7)-.22,G(7)+.24),(G(8)-.22,G(8)+.24),(G(9)-.22,G(9)+.22),(G(10)-.24,G(10)+.66),(G(11)-.12,G(11.5)+.34)]
X,Y=np.meshgrid((np.arange(W)-W/2+.5)/(H/2),(np.arange(H)-H/2+.5)/(H/2));R2=(X*X+Y*Y).astype(f32)
def lente(o,k):
    """grande-angular: o meio cresce e as bordas curvam enquanto a câmera corre"""
    f=((1+k*R2)/(1+k*1.32)).astype(f32);return cv2.remap(o,((X*f+W/H)*(H/2)-.5).astype(f32),((Y*f+1)*(H/2)-.5).astype(f32),1,borderMode=cv2.BORDER_REFLECT_101)
def curva(t):
    r=0
    for c in C:
        if c[2]:a=t-c[0];r=max(r,np.exp(-a/.13) if a>=0 else np.clip(1+a/TS,0,1)**2)
    for b in(G(6)-.05,G(7),G(8),G(9),G(11.5)-.03):r=max(r,.8*np.exp(-((t-b)/.13)**2))
    return .05+.20*r
def frame(f):
    t=f/FPS;r=any(a<=t<=b for a,b in RAP);n=(5 if r else 1) if SUB>1 else (15 if r else 3);f1=min([t+.9/FPS]+[c[0]-1e-4 for c in C if c[2] and t<c[0]]);o=sum(cena(t+(f1-t)*j/n) for j in range(n))/n;return lente(o.astype(f32),curva(t))
if __name__=='__main__':
    a,b,p=map(int,sys.argv[1:4]);O=os.environ.get('SAIDA','out3');os.makedirs(O,exist_ok=True)
    fs=[int(i) for i in os.environ['LISTA'].split()] if os.environ.get('LISTA') else range(a,min(b,N),p)
    for f in fs:cv2.imwrite(f'{O}/{f:05d}.png',e.tom(frame(f),f),[cv2.IMWRITE_PNG_COMPRESSION,1])
