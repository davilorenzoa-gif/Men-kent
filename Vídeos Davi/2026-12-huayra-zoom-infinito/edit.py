"""Pagani Huayra · zoom infinito. Uso: SAIDA=out SUB=1 python3 edit.py A B PASSO
Cada plano mora dentro de um detalhe do plano anterior; a câmera só anda pra frente, e no fim volta tudo de uma vez."""
import cv2,numpy as np,json,os,sys
from functools import lru_cache
cv2.setNumThreads(1);SUB=int(os.environ.get('SUB',1));OUT=os.environ.get('SAIDA','out');W,H=1080//SUB,1920//SUB;FPS=60
K=lambda k:round((.8225+.7495*k)*FPS)+2*(k==1)   # o 1º bumbo da música entra ~40 ms depois da grade
EST=json.load(open('estab.json'))
# plano: (nome, batida em que chega, velocidade do original, quadro do meio)
SEQ=[('frente',None),('farol',1),('tras',2),('roda',4),('tenda',5),('emblema',7),('castelo',8),('lanterna',10),('frente',11)]
VOLTA=(K(12)+8,K(14));N=K(15)+22
CEN=np.array([540,960.])
def T(de,para,s,rot,dc=None):
    """leva o ponto `de` (plano de dentro) pro ponto `para` (plano de fora), escala s, giro em graus: w=a*z+b"""
    a=s*np.exp(1j*np.deg2rad(rot));return a,complex(*para)-a*complex(*de)
c=tuple(CEN)
# (a,b), portal no plano de FORA: centro, raios, inclinação
LIG=[(T((634,1121),(235,1117),.112,-20),(232,1118,30,54,14)),
     (T(c,(690,1013),.20,24),(690,1010,96,116,14)),
     (T((541,969),(194,1162),.232,-10),(194,1162,92,140,8)),
     (T(c,(543,963),.175,-26),(543,963,86,92,0)),
     (T((534,1136),(513,966),.072,0),(513,966,30,26,0)),
     (T(c,(534,1136),.30,-8),(534,1136,205,76,-3)),
     (T((482,806),(148,1096),.109,4),(168,1124,62,62,0)),
     (T(c,(511,1232),.20,20),(511,1232,100,118,0))]
def u_de(t):
    """posição da câmera: inteiro = plano cheio na tela"""
    t=max(t,0)
    if t>=VOLTA[0]:
        x=min(1,(t-VOLTA[0])/(VOLTA[1]-VOLTA[0]));e=x**2.1/(x**2.1+(1-x)**1.35) if x<1 else 1.
        if x>=1:return .035*np.exp(-(t-VOLTA[1])/12.)
        return .035+(8+.055-.035)*(1-e)
    ch=[0]+[K(k) for _,k in SEQ[1:]]+[10**6]
    i=max(j for j in range(9) if t>=ch[j]);a,b=ch[i],ch[i+1]
    if i==8:return 8+.055*(1-np.exp(-(t-a)/16.))
    f=t-a;Tm=b-a;D=min(36 if i else 46,Tm*.8)             # D = quadros de mergulho antes da batida
    dr=((.055 if i%2==0 else .10)*(1-np.exp(-f/13.))+(.0004 if i%2==0 else .0011)*f) if i else .0009*f
    if Tm>60:dr+=.022*(1-np.exp(-max(0,f-45)/6.)) # batida do meio: empurrãozinho
    g=np.clip((f-(Tm-D))/D,0,1);return i+dr+(1-dr)*g**2.7
@lru_cache(4)
def bruto(k):return cv2.imread(f'a/{k:05d}.jpg')
CH=[0]+[K(k) for _,k in SEQ[1:]]
S_=8;LUT=None
def cor(im):
    # o mesmo carro sai rosa num plano e vinho no outro: magenta puxado pro vermelho
    h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);H_=h[...,0].astype(np.float32);k=np.clip((H_-146)/10,0,1);h[...,0]=np.where(H_>146,H_*(1-k)+(178.5-(179-H_)*.25)*k,H_).astype(np.uint8);im=cv2.cvtColor(h,cv2.COLOR_HSV2BGR)
    f=im.astype(np.float32)/255;l=f@np.float32([.11,.59,.30]);f=l[...,None]+(f-l[...,None])*1.10
    f=np.clip(f,0,1);f=f+.10*(f-.5)*(1-np.abs(2*f-1))*2-.012;return np.clip(f,0,1)
_e=np.minimum(np.minimum(np.arange(270),269-np.arange(270))[None,:],np.minimum(np.arange(480),479-np.arange(480))[:,None])
BE4=np.clip(_e/14,0,1)[...,None]
_E=np.minimum(np.minimum(np.arange(1080),1079-np.arange(1080))[None,:],np.minimum(np.arange(1920),1919-np.arange(1920))[:,None]).astype(np.float32)
EDG=np.clip(_E/56,0,1);EDG=[cv2.resize(EDG,None,fx=.5**k,fy=.5**k,interpolation=cv2.INTER_AREA) for k in range(6)]
@lru_cache(5)
def plano(i,q):
    """quadro q (meio-passo) do plano i, travado na referência, em níveis de redução"""
    n=SEQ[i][0];e=EST[n];ks=sorted(map(int,e['m']));k=ks[int(np.clip(q,0,len(ks)-1))]
    M=np.float32(e['m'][str(k)]);im=cv2.warpAffine(bruto(k),M,(1080,1920),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101)
    im=(cor(im)*255+.5).astype(np.uint8);L=[im]
    while L[-1].shape[0]>60:L.append(cv2.resize(L[-1],None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
    # moldura: continuação bem borrada pra fora do quadro (em vez de espelhar o carro)
    q4=L[2];PX,PY=400,360;f=cv2.copyMakeBorder(q4,PY,PY,PX,PX,cv2.BORDER_REPLICATE);h4,w4=q4.shape[:2]
    b1=cv2.blur(cv2.GaussianBlur(f,(0,0),14),(91,31));b1[PY:PY+h4,PX:PX+w4]=np.where(BE4>0,q4*BE4+b1[PY:PY+h4,PX:PX+w4]*(1-BE4),b1[PY:PY+h4,PX:PX+w4]).astype(np.uint8)
    F=[b1]
    while F[-1].shape[0]>90:F.append(cv2.resize(F[-1],None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
    return L,F
def idx(i,t):
    e=EST[SEQ[i][0]]['m'];n=len(e)
    if i==8 or(i==0 and t>=VOLTA[0]):return int(np.clip((t-(CH[8]-40))*.22,0,n-1)) if i==8 else int(np.clip(Q0-(N-t)*.3,0,Q0))   # termina no quadro em que o vídeo começa
    a=CH[i]-36;b=CH[i+1] if i<8 else N;return int(np.clip((t-a)/(b-a),0,1)*(min(n-1,(b-a)*.6)))
Q0=idx(0,0)
def warp(P,a,b,inter=cv2.INTER_LINEAR):
    L,F=P;s=abs(a)/SUB;l=int(np.clip(np.floor(np.log2(1/s)+.35),0,len(L)-1)) if s<1 else 0
    def m(k,ox=0,oy=0):
        a_=a/SUB/k;b_=b/SUB-a_*complex(ox,oy);return np.float32([[a_.real,-a_.imag,b_.real],[a_.imag,a_.real,b_.imag]])
    M=m(L[l].shape[1]/1080);A=cv2.warpAffine(L[l],M,(W,H),flags=inter if s>.9 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    z=(np.array([0,W,0,W])+1j*np.array([0,0,H,H])-b/SUB)/(a/SUB)
    if z.real.min()>-1 and z.real.max()<1081 and z.imag.min()>-1 and z.imag.max()<1921:return A
    j=min(len(F)-1,max(0,l-2));kf=.25*.5**j;f=cv2.warpAffine(F[j],m(kf,400*.5**j,360*.5**j),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    e=cv2.warpAffine(EDG[l if l<6 else 5],m(EDG[l if l<6 else 5].shape[1]/1080),(W,H),flags=cv2.INTER_LINEAR,borderValue=0)[...,None]
    return A*e+f*(1-e)
yy,xx=np.mgrid[0:H:4,0:W:4].astype(np.float32);xx*=SUB;yy*=SUB
def vis(i,f):
    """câmera a uma fração f do caminho entre o plano i e o i+1 (rotação+zoom em torno do ponto fixo)"""
    (a,b),_=LIG[i];p=b/(1-a);v=np.exp(-f*np.log(a));return v,p-v*p
def cena(u,t):
    i=int(min(7,np.floor(u)));f=u-i;v,w=vis(i,f);A=warp(plano(i,idx(i,t)),v,w,cv2.INTER_CUBIC).astype(np.float32)
    if f<.10:return A
    (a,b),(cx,cy,rx,ry,inc)=LIG[i]
    # máscara elíptica que cresce mais rápido que o zoom, até cobrir a tela
    g=np.clip((f-.10)/.62,0,1);gr=np.exp(g**1.5*np.log(1500/(min(rx,ry)/abs(a))))
    if i%2:g=np.clip((f-.35)/.63,0,1);gr=np.exp(g**1.4*np.log(1560/(min(rx,ry)/abs(a))))
    z=(xx+1j*yy-w)/v-complex(cx,cy);z=z*np.exp(-1j*np.deg2rad(inc));r=np.sqrt((z.real/(rx*gr))**2+(z.imag/(ry*gr))**2)
    par=i%2==0       # carro -> o mesmo detalhe de perto: emenda macia; lente/cubo -> outro lugar: beirada nítida
    fe=.55 if par else .16;m=np.clip((1-r)/fe+(.0 if par else .5),0,1);m=m*m*(3-2*m)*np.clip((f-.10)/(.22 if par else .26),0,1)
    B=warp(plano(i+1,idx(i+1,t)),v*a,v*b+w,cv2.INTER_CUBIC);m=cv2.resize(m,(W,H))[...,None]
    o=A*(1-m)+B*m
    if not par:   # sombra da beirada da lente
        s=np.exp(-((r-1)/.13)**2)*.5*np.clip((f-.12)/.2,0,1)*np.clip((.95-f)/.2,0,1);o=o*(1-cv2.resize(s,(W,H))[...,None])
    return o
XX,YY=np.meshgrid(np.linspace(-1,1,W),np.linspace(-1,1,H));VI=(1-.20*np.clip((XX**2+YY**2)/2,0,1)**1.4).astype(np.float32)[...,None]
gra=np.random.default_rng(3).normal(0,1.5,(6,H,W,1)).astype(np.float32)
def quadro(t):
    v=abs(u_de(t+.3)-u_de(t-.3))/.6;n=int(np.clip(2+v*110,1,18)) if v>.004 else 1
    acc=np.zeros((H,W,3),np.float32)
    for j in range(n):acc+=cena(float(np.clip(u_de(t+(((j+.5)/n-.5)*.62 if n>1 else 0)) if not any(t-.31<c<=t for c in CH[1:]) else u_de(t+(j+.5)/n*.31),0,8.2)),t)
    im=acc/n;f=min([t-c for c in CH[1:]+[VOLTA[1]] if t>=c] or [99]);im=im*(1+.13*np.exp(-f/4.))
    im=im*VI+gra[t%6];return np.clip(im+.5,0,255).astype(np.uint8)
if __name__=='__main__':
    a,b,p=map(int,sys.argv[1:4]);os.makedirs(OUT,exist_ok=True)
    for t in range(a,min(b,N),p):cv2.imwrite(f'{OUT}/{t:05d}.png',quadro(t),[cv2.IMWRITE_PNG_COMPRESSION,1])
