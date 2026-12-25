"""BMW M3 · a montagem 2.0. A câmera nunca para: volta contínua no carro (f/W), M3 andando (f/D), cada corte sai acelerando e entra na mesma direção.
Usa as cenas da 1.0 (edit.py). SAIDA=out2 SUB=1 python3 edit2.py A B PASSO"""
import edit as e,cv2,numpy as np,os,sys
from edit import W,H,SUB,FPS,G,lisa,L,f32,mat as mat0
from functools import lru_cache
FIM=e.FIM;N=e.N;K=[np.eye(3)]
e.mat=lambda n,v,extra=None:K[0]@mat0(n,v)
for k in('S0','S2','S16'):p=list(e.P[k]);p[4]=0;p[6]=0;e.P[k]=tuple(p)
e.P['S2']=(G(1),G(2),(560,1030,L(1.06),0),(570,1010,L(1.34),0),0,1,0,1);e.TAM.update(W=(1920,1080),D=(1080,1920))
# ---------- a volta no carro: quadros reais, com os saltos internos do clipe costurados
SALTO=[43,76,109,126,134,140,174,189,225,240,272,305,313,317,357,371,403,420,437,454,489,502,534,567,583,618,632,665,698,714];J=4.
def qual(d,i,x):
    h=cv2.cvtColor(x,cv2.COLOR_BGR2HSV);hh=h[...,0].astype(int);s=h[...,1]/255.;y=x.astype(f32)/255
    if d=='D':y=np.clip(y*1.55,0,1)
    l=(y@f32([.11,.59,.30]))[...,None];k=np.zeros(l.shape[:2],f32);ver=((hh>167)|(hh<5))&(s>.55)
    if d=='W':
        if i>=585:k=ver.astype(f32);k[760:]*=np.linspace(1,0,320)[:,None].astype(f32) if i<612 else 1
        elif 455<=i<490:k=ver.astype(f32);k[:420]=0
        elif 500<=i<568:k=(((hh>165)|(hh<8))&(s>.45)).astype(f32);k[:,:260]*=0
        elif i<272:k=((hh>92)&(hh<125)&(s>.5)&(np.abs(np.arange(1920)[None]-MIRA(i)[0])<200)).astype(f32)
        k=cv2.resize(cv2.GaussianBlur(cv2.resize(k,None,fx=.5,fy=.5),(0,0),1.5),(k.shape[1],k.shape[0]))
    k=k[...,None];b=.10;y=l+(y-l)*(b+(1.12-b)*k);y=y*f32([1.05,1.,.965]);g=1.24 if d=='W' else 1.;y=np.clip(y*g,0,1);y=y+.34*(y-.40)*(1-np.abs(2*y-1));return (np.clip(y,0,1)*255).astype(np.uint8)
@lru_cache(10)
def q(d,i):return qual(d,i,cv2.imread(f'f/{d}/{i:04d}.jpg'))
def zz(z,dx=0):return np.array([[z,0,960*(1-z)+dx],[0,z,540*(1-z)],[0,0,1.]])
FORCA={502:(zz(2.1),(0,)),567:(zz(1.0,-820),(600,))}      # dentro do carro e saída: não há o que alinhar, vira mergulho e corrida
@lru_cache(None)
def costura(i):
    """similaridade que leva o quadro i no i+1 (salto do clipe)"""
    a,b=[cv2.imread(f'f/W/{k:04d}.jpg',0) for k in(i,i+1)];s=cv2.SIFT_create(4000);ka,da=s.detectAndCompute(a,None);kb,db=s.detectAndCompute(b,None);m=[x[0] for x in cv2.BFMatcher().knnMatch(da,db,k=2) if x[0].distance<.78*x[1].distance]
    if i in FORCA:return FORCA[i][0]
    c=MIRA(i)[0];m=[x for x in m if abs(ka[x.queryIdx].pt[0]-c)<420 and ka[x.queryIdx].pt[1]>150]          # só pontos do carro, não do fundo
    if len(m)>8:
        M,ok=cv2.estimateAffinePartial2D(np.float32([ka[x.queryIdx].pt for x in m]),np.float32([kb[x.trainIdx].pt for x in m]),ransacReprojThreshold=12)
        if M is not None and ok.sum()>14 and .4<np.hypot(M[0,0],M[1,0])<2.5:return np.vstack([M,[0,0,1]])
    return None
def frac(M,u):
    """fração u da similaridade, em volta do centro"""
    C=np.array([[1,0,960],[0,1,540],[0,0,1.]]);A=np.linalg.inv(C)@M@C;z=np.hypot(A[0,0],A[1,0])**u;r=np.arctan2(A[1,0],A[0,0])*u;return C@np.array([[z*np.cos(r),-z*np.sin(r),A[0,2]*u],[z*np.sin(r),z*np.cos(r),A[1,2]*u],[0,0,1]])@np.linalg.inv(C)
@lru_cache(12)
def fluxo(d,i):
    a,b=[cv2.cvtColor(cv2.resize(q(d,k),None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),6) for k in(i,i+1)];o=cv2.DISOpticalFlow_create(1);f=o.calc(a,b,None);h,w=q(d,i).shape[:2];return cv2.resize(f,(w,h))*4
GY,GX={},{}
def virt(i):return i+sum(J-1 for s in SALTO if s<i)
def real(s):
    """tempo virtual -> (quadro, fração, é salto)"""
    a=0;i=0
    for c in SALTO:
        v=virt(c)
        if s<v:break
        if s<v+J:return c,(s-v)/J,True
        a+=J-1
    i=s-a;return int(i),i-int(i),False
CX=[(0,840),(36,890),(84,940),(120,945),(144,975),(156,955),(174,960),(190,1040),(204,1080),(228,1130),(240,1110),(272,900),(290,1040),(306,1020),(330,900),(357,950),(372,860),(403,850),(420,860),(437,980),(454,1070),(489,1040),(492,1230),(503,900),(534,980),(552,900),(567,950),(576,900),(612,950),(624,1060),(640,980),(666,940),(698,1080),(742,1010)]
CY=[(0,540),(742,540)]
def MIRA(i):return np.interp(i,*zip(*CX)),540.
def alvo(d,s,M):
    """desenha o clipe no tempo s; M leva pontos do clipe na tela"""
    lar=1920 if d=='W' else 1080
    if d=='W':i,u,sal=real(s)
    else:i,u,sal=int(s),s-int(s),False
    if sal:
        A=costura(i);h=lisa((u-.38)/.24)
        if A is None:A=np.array([[1.25,0,-240],[0,1.25,-135],[0,0,1.]])
        a=e.desenha(q(d,i),M@frac(A,u),lar).astype(f32);b=e.desenha(q(d,i+1),M@frac(np.linalg.inv(A),1-u),lar).astype(f32);return passa(a,b,lisa((u-.2)/.6),FORCA[i][1]) if i in FORCA else a*(1-h)+b*h
    if u<.03 or i+1>(742 if d=='W' else 175):return e.desenha(q(d,i),M,lar).astype(f32)
    f=fluxo(d,i);h,w=f.shape[:2]
    # campo amostrado já na tela: um remap só por quadro
    R=np.linalg.inv(M);Y,X=e_grid();x=(R[0,0]*X+R[0,1]*Y+R[0,2]).astype(f32);y=(R[1,0]*X+R[1,1]*Y+R[1,2]).astype(f32);F=cv2.remap(f,x,y,1,borderMode=cv2.BORDER_REPLICATE)
    a=cv2.remap(q(d,i),(x-F[...,0]*u).astype(f32),(y-F[...,1]*u).astype(f32),1,borderMode=cv2.BORDER_REFLECT_101).astype(f32);b=cv2.remap(q(d,i+1),(x+F[...,0]*(1-u)).astype(f32),(y+F[...,1]*(1-u)).astype(f32),1,borderMode=cv2.BORDER_REFLECT_101).astype(f32);return a*(1-u)+b*u
@lru_cache(None)
def e_grid():Y,X=np.mgrid[0:H,0:W].astype(f32);return Y,X
def ramp(u,k=.62):u=np.clip(u,0,1);return u+k*np.sin(2*np.pi*u)/(2*np.pi)
def volta(t,a,b,i0,i1,z0=1.80,z1=1.92,r0=0,r1=0,dy=0,k=.62):
    u=(t-a)/(b-a);s=virt(i0)+(virt(i1)-virt(i0))*ramp(u,k)+max(0,u-1)*20;i,fr,sal=real(s);c=MIRA(i+(fr if not sal else fr))
    v=(c[0],540+dy,L(z0+(z1-z0)*u),r0+(r1-r0)*u);return alvo('W',s,K[0]@mat0('W',v))
# ---------- cenas
BATS=[.74,1.09,1.45,1.66]
_v=e.vista
def v0(k,t):
    v=_v(k,t)
    if k=='S0':
        c=min(t/.62,1);c=1-(1-c)**3;v=np.array([560+30*(1-c),1050,L(1.52-.42*c)+.16*max(0,t-.5),7*(1-c)-1.6*max(0,t-.62)])
    return v
e.vista=v0
def montagem(t):return e.S0(t)
def contorno(t):return e.S2(t)
def vD(t):
    u=(t-G(6))/(G(7)-G(6));return np.array([590-60*max(0,u),1040+30*u,L(1.26+.16*np.clip(u,-1,1)),-2.5*u])
def sD(t):
    """0..62 dentro da lanterna, 62..166 depois do mergulho, acelerando pra passar rente"""
    a=t-G(6);return float(np.clip(62+a*66 if a<0 else 62+a*62+a*a*74,0,174))
def anda(t,M=None):return alvo('D',sD(t),M if M is not None else K[0]@mat0('D',vD(t)))
def p7(v,cc,s):
    """o que aparece na janela da lanterna: a M3 vindo"""
    M=mat0('D',np.array([590,1110,L(.92),-14])*(1-s)+vD(TT[0])*s);k=(1-s)
    if cc is not None:M=np.array([[1,0,(cc[0]+20/SUB-W/2)*k],[0,1,(cc[1]-H/2)*k],[0,0,1.]])@M
    return anda(TT[0],K[0]@M if s>=1 else M)
TT=[0];e.plano7=p7
def lanterna(t):TT[0]=t;return e.S6(t)
def T3(dx,dy,s,r,c):return e.T(dx,dy,s,r,c)
def dupla(t):
    """dois carros e a traseira em camadas: cada camada anda numa velocidade (parallax)"""
    a=t-G(7);b=t-G(8);v=np.array([600,1010,L(1.34),2.5]);u=lisa((a+.02)/.40);v=v*(1-u)+np.array([330,1010,L(1.03),0])*u;v=v+np.array([46,6,.11,-1.6])*max(0,a)
    h=lisa((a-.26)/.36)*(1-lisa((b+.22)/.40));v=v+np.array([-95,45,.16,-1.2])*h                 # 8,13: chega no da esquerda
    r=lisa((b+.22)/.44);v=v+np.array([330,20,.24,1.5])*r;f=max(0,(t-(G(9)-.30))/.30)**2.6;v=v+np.array([120,20,.55,0])*f
    M=e.mat('frente',v);z=np.array([[1,0,-420],[0,1,0],[0,0,1.]]);o=e.desenha(e.chapa('frenteL'),M@z,1500).astype(f32)
    s=lisa((a+.04)/.40);X=M@e.T(-560+(1-s)*-560-130*r-120*a,72+14*a,1.42+.10*a,0,(560,1262))
    if s>0:o=e.sombra(o,X,520,1258,390,26,.8);o=e.poe(o,e.corte('tres',None,True),X,1080)
    if r>0:d=1-r;Z=M@e.T(700-150*max(0,b)+900*d-160*f,150,1.42+.16*max(0,b),0,(560,1262));o=e.sombra(o,Z,560,1262,400,30,.8);o=e.poe(o,e.corte('tras'),Z,1080)
    return o
AF=lambda t:volta(t,G(9),G(10)+.35,667,740,1.80,1.92,0,0,k=.55)
def portal(t):
    a,b,c=G(10),G(11),G(11.5);u=lisa((t-(a-.24))/.62);sai=max(0,(t-(c-.30))/.36);d=max(0,t-a)
    v=np.array([1062+26*np.sin(d*2.2),612-49*u,L(5.4)*(1-u)+L(1.86+.34*d)*u,-7*(1-u)*0+5*np.sin(d*2.4)]);v[2]+=1.55*min(1,sai)**2.6;ka=K[0]
    giro=-150*(1-lisa((t-a-.05)/.62))-120*max(0,1-(t-a)/.84)**2+150*(1-1)
    if t<G(10.5):
        fecha=lisa((t-(a+.12))/.30)
        if fecha<1:s=1-.36*u;p=e.pt(e.mat('roda',v),*e.ANEL[:2]);w=(1-s)/.36;K[0]=np.array([[1,0,W/2*(1-w)+p[0]*w],[0,1,H/2*(1-w)+p[1]*w],[0,0,1.]])@np.diag([s,s,1.])@np.array([[1,0,-W/2],[0,1,-H/2],[0,0,1.]])@(ka if u<.5 else np.eye(3));I=AF(t);K[0]=ka
        else:I=0
        return e.roda(v,giro,1.02*(1-fecha),I)
    ab=lisa((t-(b-.12))/.30);k=lisa((t-(c-.30))/.36);s=.60+.40*k;p=e.pt(e.mat('roda',v),*e.ANEL[:2]);w=1-k
    if ab>0:K[0]=np.array([[1,0,W/2*(1-w)+p[0]*w],[0,1,H/2*(1-w)+p[1]*w],[0,0,1.]])@np.diag([s,s,1.])@np.array([[1,0,-W/2],[0,1,-H/2],[0,0,1.]]);I=EMB(t);K[0]=ka
    else:I=0
    return e.roda(v,giro+90*ab,1.02*ab,I)
EMB=lambda t:volta(t,G(11)-.1,G(12),111,166,1.80,2.0,-4,3,k=-.35)
C=[ # (início, cena, saída do plano anterior, entrada deste) : (dx,dy,log2 zoom,giro) em 1080 de largura
 (0,montagem,None,None),
 (G(0),lambda t:volta(t,G(0),G(1),82,133,1.80,2.0,5,-2),(0,-40,1.15,6),(0,0,-.40,-7)),
 (G(1),contorno,(0,60,1.05,-6),(60,0,-.12,9)),
 (G(2),lambda t:volta(t,G(2),G(3),176,239,1.80,1.95,-3,2),(360,0,.75,4),(-520,0,-.15,-5)),
 (G(3),lambda t:volta(t,G(3),G(4),404,486,1.80,1.98,3,-2),(620,0,.35,3),(-560,0,-.15,-4)),
 (G(4),lambda t:volta(t,G(4),G(4)+.80,585,640,1.80,1.98,-3,3,k=.35),(620,0,.35,3),(-520,0,-.15,-4)),
 (G(5)-.17,lanterna,(0,0,.75,-6),(0,0,-.25,5)),
 (G(6),anda,None,None),
 (G(7),dupla,(520,0,.35,3),(-330,0,-.05,-4)),
 (G(9),AF,(520,0,.35,3),(-520,0,-.15,-4)),
 (G(10)-.24,portal,None,None),
 (G(11.5)+.06,EMB,None,None),
 (G(12),lambda t:volta(t,G(12),G(13),273,345,1.80,2.0,-6,4),(0,40,1.10,7),(0,0,-.40,-8)),
 (G(13),lambda t:volta(t,G(13),G(14),504,564,1.80,1.98,-4,2),(560,-60,.45,4),(-500,60,-.15,-5)),
 (G(14),lambda t:volta(t,G(14),G(15),570,628,1.80,1.95,-2,3),(620,0,.35,3),(-520,0,-.15,-4)),
 (G(15),lambda t:volta(t,G(15),G(16),12,98,1.80,2.05,3,-2),(600,0,.35,3),(-420,0,-.15,-4)),
 (G(16),e.S16,(0,0,1.15,-5),(0,0,-.10,7))]
TS,TE=.27,.44
# trancos: (tempo, força). Fortes na troca, leves no meio
TR=[(.74,.5),(1.09,.5),(1.45,.55),(1.66,.6)]+[(G(k),f) for k,f in zip(range(17),(1.3,1,.9,.9,.8,.9,1.4,.9,.9,.8,.7,.8,1.4,.9,1,.8,1.6))]+[(4.78,.7),(8.13,.6),(11.49,.6)]+[(G(k+.5),.3) for k in(0,1,2,4,5,6,8,9,10,12,13,14)]
def desloca(p):
    dx,dy,lz,r=p;z=2**lz;c,s=np.cos(np.radians(r))*z,np.sin(np.radians(r))*z;q=1/SUB;return np.array([[1,0,W/2-dx*q],[0,1,H/2-dy*q],[0,0,1.]])@np.array([[c,-s,0],[s,c,0],[0,0,1.]])@np.array([[1,0,-W/2],[0,1,-H/2],[0,0,1.]])
def tranco(t):
    z=x=y=r=0.
    for b,f in TR:
        a=t-b
        if 0<=a<.6:d=np.exp(-a/.13)*f*min(1,a/.025);z+=.075*d;x+=9*d*np.sin(a*52);y+=13*d*np.cos(a*46);r+=.55*d*np.sin(a*40+1)
    return np.array([x,y,z,r])
def cam(k,t):
    p=tranco(t)
    if C[k][3]:p=p+np.array(C[k][3])*max(0,1-max(0,t-C[k][0])/TE)**3
    if k+1<len(C) and C[k+1][2]:p=p+np.array(C[k+1][2])*np.clip((t-(C[k+1][0]-TS))/TS,0,1)**3
    return desloca(p)
def um(k,t):K[0]=cam(k,t);return C[k][1](t)
FU=.034
def passa(A,B,u,d):
    """a nova imagem empurra a antiga: de lado se a câmera corre pro lado, do centro pra fora se ela mergulha"""
    Y,X=e_grid()
    if abs(d[0])>200:m=np.clip((X/W-1+u*1.5)/.5,0,1) if d[0]>0 else np.clip((u*1.5-X/W)/.5,0,1)
    else:r=np.hypot((X-W/2)/H,(Y-H/2)/H)/.575;m=np.clip((u*1.5-r)/.5,0,1)
    m=(m*m*(3-2*m)).astype(f32)[...,None];return A*(1-m)+B*m
def cena(t):
    t=min(t,FIM-1e-4);k=max(i for i in range(len(C)) if C[i][0]<=t)
    for j in(k,k+1):
        if 0<j<len(C) and C[j][2] and abs(t-C[j][0])<FU:
            return passa(um(j-1,t),um(j,t),(t-C[j][0]+FU)/(2*FU),C[j][2])
    return um(k,t)
RAP=[(0,1.84)]+[(c[0]-TS*.85,c[0]+TE*.7) for c in C[1:]]+[(b-.02,b+.12) for b,f in TR if f>.5]+[(G(5)-.2,G(5)+.3),(G(6)-.3,G(6)+.05),(G(8)-.24,G(8)+.24),(G(10)-.24,G(10)+.66),(G(11)-.12,G(12)),(G(7)-.35,G(7))]
def frame(f):
    t=f/FPS;x=any(a<=t<=b for a,b in RAP);n=(5 if x else 2) if SUB>1 else (13 if x else 4);o=sum(cena(t+.95/FPS*j/n) for j in range(n))/n
    g=sum(.30*fo*np.exp(-(t-b)/.07) for b,fo in TR if fo>=.7 and 0<=t-b<.5 and b<15);return o*(1+g)
if __name__=='__main__':
    a,b,p=map(int,sys.argv[1:4]);O=os.environ.get('SAIDA','out2');os.makedirs(O,exist_ok=True)
    fs=[int(x) for x in os.environ['LISTA'].split()] if os.environ.get('LISTA') else range(a,min(b,N),p)
    for f in fs:cv2.imwrite(f'{O}/{f:05d}.png',e.tom(frame(f),f),[cv2.IMWRITE_PNG_COMPRESSION,1])
