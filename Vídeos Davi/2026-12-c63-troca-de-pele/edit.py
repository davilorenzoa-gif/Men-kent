"""Mercedes-AMG C63 S · troca de pele. Monta prata de dia em rajada; quando a música sobe as peças se soltam, o dia vira noite e no drop o carro fecha preto.
Usa o motor da pasta 2026-12-m3-montagem. SAIDA=out SUB=1 python3 edit.py A B PASSO   (ou LISTA="10 20")"""
import sys,os
sys.path.insert(1,os.path.join(os.path.dirname(os.path.realpath(__file__)),'..','2026-12-m3-montagem'))
import cv2,numpy as np
from functools import lru_cache
import importlib.util as iu
_s=iu.spec_from_file_location('motor',os.path.join(sys.path[1],'edit.py'));e=iu.module_from_spec(_s);_s.loader.exec_module(e)
W,H,SUB,FPS,lisa,L,f32,T,poe,brilho,pt,sombra,desenha=e.W,e.H,e.SUB,60,e.lisa,np.log2,np.float32,e.T,e.poe,e.brilho,e.pt,e.sombra,e.desenha
G=lambda k:.13+.8578*k                        # pancadas medidas na música; drop = G(8) = 6,99
FIM=17.20;N=int(FIM*FPS);K=[np.eye(3)];mat=lambda v:K[0]@e.mat('x',v)
e.VI=1-.5*(1-e.VI)
def contraste(x,k,c=.42):x=np.clip(x,0,1);return np.clip(x+k*(x-c)*(1-np.abs(2*x-1)),0,1)
# ---------- a foto da montagem: dia/prata e noite/preto
@lru_cache(None)
def bruto():
    im=cv2.resize(cv2.imread('st/up/0001.jpg'),(2160,3840),interpolation=cv2.INTER_AREA).astype(f32)/255
    for y in range(2*815,2*834):          # coluna branca refletida no teto preto
        a,b=im[y,2*606:2*612].mean(0),im[y,2*680:2*686].mean(0);k=np.linspace(0,1,2*(680-612))[:,None];im[y,2*612:2*680]=(a*(1-k)+b*k)*.8
    return im
@lru_cache(None)
def mrec():
    m=cv2.imread('st/mat.png',0).astype(f32)/255;p=np.zeros_like(m);cv2.fillPoly(p,[np.int32([(600,816),(640,817),(690,818),(700,850),(600,850)])],1);m=np.maximum(m,cv2.GaussianBlur(p,(0,0),1));m=np.clip((m-.35)/.45,0,1)
    g=(m>.5).astype(np.uint8);_,l,s,_=cv2.connectedComponentsWithStats(g);g=(l==1+s[1:,4].argmax()).astype(np.uint8);return m*cv2.dilate(g,np.ones((3,3)))
LUZ=[[(105,1040),(128,1030),(136,1060),(130,1118),(108,1098)],[(395,1158),(425,1102),(470,1085),(540,1072),(566,1078),(560,1108),(530,1132),(470,1155),(420,1165)]]
@lru_cache(None)
def farois():
    q=np.zeros((1920,1080),f32)
    for l in LUZ:cv2.fillPoly(q,[np.int32(l)],1)
    return cv2.resize(cv2.GaussianBlur(q,(0,0),2),(2160,3840))[...,None]
def grade_dia(x):l=(x@f32([.11,.59,.3]))[...,None];x=(l+(x-l)*.74)*f32([1.07,1.0,.955]);return contraste(np.clip(x*1.24,0,1),.42)
@lru_cache(None)
def dia():return (grade_dia(bruto())*255).astype(np.uint8)
@lru_cache(None)
def preto():
    """a mesma lataria em preto: o corpo escurece, o reflexo continua"""
    x=bruto();l=(x@f32([.11,.59,.3]))[...,None];y=(.15*l+1.0*np.clip((l-.36)/.5,0,1)**1.7)*f32([1.12,1.0,.93]);y=y*.82+.18*x*np.clip((l-.45)/.4,0,1)*.6
    f=farois();y=y*(1-f)+f*np.clip(x*1.35,0,1);return (np.clip(y,0,1)*255).astype(np.uint8)
PNEU=[[(566,1262),(569,1230),(574,1190),(581,1150),(590,1122),(603,1101),(621,1085),(640,1079),(655,1085),(667,1106),(674,1135),(676,1165),(673,1200),(665,1232),(651,1262),(636,1278),(612,1286),(592,1283),(578,1274)],
      [(847,1094),(847,1072),(851,1033),(858,1005),(868,985),(880,978),(890,986),(896,1003),(900,1028),(897,1061),(890,1090),(877,1108),(858,1106)]]
@lru_cache(None)
def PECA(p):
    def d(ls,s=.7):
        q=np.zeros((3840,2160),f32);[cv2.fillPoly(q,[np.int32(np.array(l)*2)],1) for l in ls];return cv2.GaussianBlur(cv2.resize(q,(1080,1920),interpolation=cv2.INTER_AREA),(0,0),s)
    r=np.clip((d(PNEU,2.2)-.5)*2.4+.5,0,1)
    sobra=d([[(676,1205),(700,1205),(700,1300),(590,1300),(612,1284),(636,1276),(651,1260),(664,1232)],[(899,1028),(915,1028),(915,1120),(850,1120),(858,1104),(877,1106),(889,1090),(896,1061)]]);r=np.maximum(r,sobra)      # fiapo entre o pneu e o recorte: vai com a roda
    if p=='rodas':r=r*(1-d([[(550,1225),(568,1232),(572,1250),(579,1266),(590,1278),(606,1290),(550,1300)]],1.2))                      # canto do pneu arredondado
    t=d([[(300,937),(333,938),(439,944),(664,964),(689,977),(772,965),(782,944),(853,904),(866,893),(850,845),(800,800),(480,795),(300,890)]])*(1-r)
    f0=d([[(30,1340),(30,950),(310,938),(333,938),(439,944),(664,964),(689,977),(691,1040),(684,1095),(676,1140),(673,1200),(664,1340)]]);f=f0*(1-r)*(1-t);return dict(rodas=r,teto=t,frente=f,lado=(1-r)*(1-t)*(1-f0))[p]
@lru_cache(None)
def corte(cor,peca=None):
    m=mrec()*(PECA(peca) if peca else 1);im=dia() if cor=='d' else preto();m=cv2.resize(m,(2160,3840),interpolation=cv2.INTER_CUBIC).clip(0,1)[...,None];return np.dstack([im.astype(f32)*m,m*255]).astype(np.uint8)
@lru_cache(None)
def fio(peca):
    """filete de luz na borda de cima da peça, pra preto não sumir no preto"""
    m=mrec()*PECA(peca);a=cv2.GaussianBlur(m,(0,0),1.2);b=np.roll(np.roll(a,5,0),2,1);g=np.clip(a-b,0,1)*m;g=g+.35*np.clip(cv2.GaussianBlur(m,(0,0),3)*0+a-np.roll(a,-5,1),0,1)*m;return (np.clip(g,0,1)*255).astype(np.uint8)
def recorte(o,peca,M,f):return o if f<=.01 else o+desenha(fio(peca),M,1080,cv2.BORDER_CONSTANT).astype(f32)[...,None]*f32([1.,.93,.86])*f
def lata(o,peca,M,k,op=1.,luz=1.):
    """peça na cor k: 0 prata, 1 preto"""
    if k<=.01 or k>=.99:return poe(o,corte('n' if k>.5 else 'd',peca),M,1080,op,luz)
    a=desenha(corte('d',peca),M,1080,cv2.BORDER_CONSTANT).astype(f32);b=desenha(corte('n',peca),M,1080,cv2.BORDER_CONSTANT).astype(f32);c=a*(1-k)+b*k;return o*(1-c[...,3:]/255*op)+c[...,:3]*op*luz
@lru_cache(None)
def limpo():
    im=cv2.resize(bruto(),(1080,1920),interpolation=cv2.INTER_AREA);m=cv2.dilate((mrec()>.03).astype(np.uint8),np.ones((25,25)));m[1200:1345,40:760]=1;o=im.copy()
    for y in range(1920):
        z=np.where(m[y]>0)[0]
        if len(z):
            a,b=max(z[0]-1,0),min(z[-1]+1,1079);A=im[y,max(0,a-26):a+1].mean(0);B=im[y,b:b+26].mean(0) if b<1070 else A;k=np.linspace(0,1,b-a+1)[:,None];o[y,a:b+1]=A*(1-k)+B*k
    g=im@f32([.11,.59,.3]);hp=g-cv2.GaussianBlur(g,(0,0),5);t=np.zeros_like(g)
    for y in range(1050,1400):t[y]=hp[1450+(y-1050)]
    t=np.clip(t,-.05,.035);s=cv2.GaussianBlur(m.astype(f32),(0,0),6)[...,None];return np.clip(im*(1-s)+cv2.GaussianBlur(o,(0,0),2.5)*s+t[...,None]*s,0,1).astype(f32)
@lru_cache(None)
def fundos():
    """(rua de dia, rua de noite): de noite só o saguão e o que era quente e claro fica aceso"""
    x=limpo();l=(x@f32([.11,.59,.3]))[...,None];q=np.clip((x[...,2:]-x[...,:1]-.10)/.25,0,1)*np.clip((l-.38)/.3,0,1);Y=np.arange(1920)[:,None,None];q=q*(1-lisa((Y-800)/60));q=cv2.GaussianBlur(q.astype(f32),(0,0),1.5)[...,None]
    n=(l*.55+x*.45)*f32([.33,.23,.19])*(1.1-.35*lisa((Y-1250)/500))+q*x*f32([.55,.85,1.05])+cv2.GaussianBlur(q,(0,0),40)[...,None]*f32([.05,.13,.2]);return (grade_dia(x)*255).astype(np.uint8),(np.clip(n,0,1)*255).astype(np.uint8)
def rua(v,noite,luz=1.):
    M=mat(v);a,b=fundos();o=0
    if noite<.99:o=o+desenha(a,M,1080).astype(f32)*(1-noite)
    if noite>.01:o=o+desenha(b,M,1080).astype(f32)*noite
    return M,o*luz
@lru_cache(6)
def chassi(i):
    c=cv2.imread(f'k/g/c_{i:03d}.png',-1)
    if c.dtype==np.uint16:c=(c/257).astype(np.uint8)
    a=c[...,3:].astype(f32)/255;return np.dstack([np.clip(c[...,:3].astype(f32)*1.15,0,255)*a,a*255]).astype(np.uint8)
FB=((118,1072),(452,1128))                    # faróis
FORA=dict(frente=(-215,-80,-7,1.09),teto=(25,-300,5,1.08),lado=(250,-75,6,1.09),rodas=(30,185,0,1.))
FAISCA=dict(frente=(350,1150),teto=(560,900),lado=(780,1040),rodas=(620,1270))
FALTA=(930,965)
def acende(o,M,f,s=1.):
    if f<=.01:return o
    for p in FB:o=brilho(o,pt(M,*p),52*s,f=f)
    return o
def varre(o,M,u,f=150,larg=46):
    m=desenha(corte('d')[...,3],M,1080,cv2.BORDER_CONSTANT).astype(f32)/255;Y,X=np.mgrid[0:H,0:W].astype(f32);a=pt(M,60,1100)[0];b=pt(M,910,1100)[0];x=a+(b-a)*(u*1.3-.15);g=np.exp(-((X+.45*(Y-H*.55)-x)/(larg/SUB))**2);return o+(g*m)[...,None]*f32([255,245,235])/255*f*(.35+o/255*1.6)
@lru_cache(None)
def linha():
    m=(cv2.GaussianBlur(mrec(),(0,0),2.5)>.5).astype(np.uint8);c=max(cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=len)[:,0].astype(f32);n=len(c);k=np.ones(25)/25;c=np.stack([np.convolve(np.r_[c[-12:,j],c[:,j],c[:12,j]],k,'valid') for j in(0,1)],1)
    from scipy.spatial import cKDTree
    yy,xx=np.mgrid[740:1390,0:1000];q=np.stack([xx.ravel(),yy.ravel()],1);d,i=cKDTree(c).query(q,distance_upper_bound=70);d=np.where(np.isinf(d),99,d);i=np.minimum(i,n-1);return d.reshape(xx.shape).astype(f32),(i/n).reshape(xx.shape).astype(f32)
def contorno(o,M,cab,cauda,f=1.):
    d,s=linha();w=0
    for c in(cab,cab+.5):r=np.mod(c-s,1);w=w+np.where(r<cauda,np.clip(1-r/cauda,0,1)**.7*(np.clip(r/.022,0,1) if cauda<1 else 1),0)
    w=np.clip(w,0,1);g=(np.exp(-(d/1.7)**2)+np.exp(-d/7)*.55+np.exp(-d/24)*.28)*w;A=M@np.array([[1,0,0],[0,1,740],[0,0,1.]]);return o+cv2.warpAffine(g.astype(f32),A[:2],(W,H))[...,None]*f32([255,246,238])*f
def entra(t,tb,dur):u=(t-(tb-dur))/dur;return max(0,u)**2.2 if u<1 else 1+.018*np.sin((t-tb)*34)*np.exp(-(t-tb)*15)
SMB=lambda o,M,f:sombra(o,M,440,1262,420,40,f)
# ---------- 0 a 1,85: chassi, rajada, faróis, arranca
BAT=dict(frente=.345,teto=.455,lado=.610,rodas=.780);ARR=1.44
def S0(t):
    c=1-(1-min(t/.26,1))**3;v=(485,1050+10*lisa((t-.8)/.8),L(1.30-.20*c)+.05*max(0,t-.3)+sum(.034*lisa((t-b+.03)/.13) for b in(*BAT.values(),.99)),0);fin=lisa((t-.78)/.10)
    u=np.clip((t-ARR)/(G(2)-ARR),0,1.02);A=T(0,-6*np.sin(np.pi*min(1,u*4)),1/(1-.86*u**2.1),-1.5*u,FALTA);M,o=rua(v,0,(.10+.34*lisa(t/.35)+.56*fin));Q=M@A;dy=300*(1-min(t/.18,1))**3;op=lisa(t/.05);o=SMB(o,Q,.7*op*max(0,1-dy/200))
    if t<.95:
        o=poe(o,chassi(int(round(27*c))),M@T(0,dy),1080,op*min(1,(1-fin)*6))
        for k,(dx,yy,r,s) in FORA.items():
            d=1-entra(t,BAT[k],.09);w=min(1,max(0,t-.02)/.13);d=d*(1-.10*lisa(t/.4))+(1-lisa(t/.22))*.9*(d>.02);o=lata(o,k,M@T(dx*d,yy*d+dy,1+(s-1)*d,r*d,(485,1100)),0,w,.74+.28*(1-min(1,abs(d))))
    else:o=lata(o,None,Q,0)
    for k,tb in BAT.items():
        if 0<=t-tb<.18:o=brilho(o,pt(M,*FAISCA[k]),80,f=.9*np.exp(-(t-tb)/.05))
    if .80<t<1.12:o=varre(o,M,(t-.80)/.28,110)
    if t>=.99:o=acende(o,Q,.30*lisa((t-.99)/.03)+.75*np.exp(-(t-.99)/.07)+(.7*np.exp(-(t-1.43)/.09) if t>=1.43 else 0),np.hypot(A[0,0],A[1,0]))
    return o
# ---------- fotos com profundidade
@lru_cache(None)
def fundura():d=cv2.imread('dep/tres.png',-1).astype(f32)/65535;return d
@lru_cache(None)
def grande():return (grade_dia(cv2.imread('st/up/0001.jpg').astype(f32)/255)*255).astype(np.uint8)
def detalhe(t,a,b,v0,v1,p0,p1,foco):
    """câmera andando dentro da foto; foco = ponto que fica no lugar"""
    u=np.clip((t-a)/(b-a),0,1);w=1-(1-u)**1.6;v=np.array(v0)*(1-w)+np.array(v1)*w;p=p0+(p1-p0)*w;M=mat(v);R=np.linalg.inv(M);Y,X=grid();x=(R[0,0]*X+R[0,1]*Y+R[0,2]).astype(f32);y=(R[1,0]*X+R[1,1]*Y+R[1,2]).astype(f32);D=fundura();D0=D[int(foco[1]/2),int(foco[0]/2)];d=0
    for _ in range(2):d=cv2.remap(D,((x-p*d)/2).astype(f32),(y/2).astype(f32),1,borderMode=1)-D0
    im=grande();return cv2.remap(im,((x-p*d)*4).astype(f32),(y*4).astype(f32),1,borderMode=cv2.BORDER_REFLECT_101).astype(f32)
@lru_cache(None)
def grid():Y,X=np.mgrid[0:H,0:W].astype(f32);return Y,X
# ---------- clipes
COR=dict(A=(1.22,.74,.42,(1.07,1,.955)),B=(.80,.55,.55,(1.10,1.,.93)),C=(1.62,.80,.42,(1.05,1.,.97)),E=(1.25,.80,.50,(1.05,1.,.97)))
@lru_cache(10)
def q(d,i):
    x=cv2.imread(f'f/{d}n/{i:04d}.jpg').astype(f32)/255;g,s,k,c=COR[d];l=(x@f32([.11,.59,.3]))[...,None];ver=np.clip((x[...,2:]-np.maximum(x[...,1:2],x[...,:1])-.12)/.2,0,1);x=(l+(x-l)*(s+(1.15-s)*ver))*g*f32(c);j=.7 if d=='A' else .5;x=np.where(x>j,j+(.96-j)*(1-np.exp(-(x-j)/(.96-j))),x);return (contraste(x,k,.38 if d in 'CE' else .42)*255).astype(np.uint8)
@lru_cache(10)
def fluxo(d,i):
    a,b=[cv2.cvtColor(cv2.resize(cv2.imread(f'f/{d}n/{k:04d}.jpg'),(270,480),interpolation=3),6) for k in(i,i+1)];return cv2.resize(cv2.DISOpticalFlow_create(1).calc(a,b,None),(1080,1920))*4
def clipe(d,s,v):
    i=int(s);w=s-i;M=mat(v);f=fluxo(d,i);R=np.linalg.inv(M);Y,X=grid();x=(R[0,0]*X+R[0,1]*Y+R[0,2]).astype(f32);y=(R[1,0]*X+R[1,1]*Y+R[1,2]).astype(f32);F=cv2.remap(f,x,y,1,borderMode=1);B=cv2.BORDER_REFLECT_101
    return .5*(cv2.remap(q(d,i),(x-F[...,0]*w).astype(f32),(y-F[...,1]*w).astype(f32),1,borderMode=B).astype(f32)+cv2.remap(q(d,i+1),(x+F[...,0]*(1-w)).astype(f32),(y+F[...,1]*(1-w)).astype(f32),1,borderMode=B).astype(f32))
def C_(d,a,b,i0,i1,v0,v1,rampa=.5):
    """plano de clipe: chega rápido e desliza até o corte"""
    def f(t):
        u=np.clip((t-a)/(b-a),0,1);w=1-(1-u)**1.8;m=rampa*w+(1-rampa)*u;v=np.array([v0[0],v0[1],L(v0[2]),v0[3]])*(1-w)+np.array([v1[0],v1[1],L(v1[2]),v1[3]])*w;return clipe(d,i0+(i1-i0-.02)*m,v)
    return f
# ---------- 5,28 a 7,85: a música sobe, o carro se abre, anoitece; no drop fecha preto
SOLTA=dict(teto=5.38,lado=5.60,frente=5.81,rodas=6.03);DROP=G(8)
def S6(t):
    n=lisa((t-5.45)/1.15);a=t-DROP;c=np.clip((t-5.28)/(DROP-5.28),0,1);v=(485,1040,L(1.16-.13*lisa(c)) if a<0 else L(1.03)+.20*(1-np.exp(-a/.07))+.05*a,0.);M,o=rua(v,n,1.);o=SMB(o,M,.7)
    if a<.10:
        o=poe(o,chassi(27),M,1080,1,1-.45*n)
        for k,(dx,yy,r,s) in FORA.items():
            ts=SOLTA[k];d=0
            if t>ts:h=t-ts;d=(1-np.exp(-h/.13))*(1+.05*np.sin(h*2.1))+.10*h
            if t>DROP-.075:d=d*max(0,1-((t-DROP+.075)/.075)**1.6)
            cor=lisa((t-ts-.22)/.42);Q=M@T(dx*d,yy*d,1+(s-1)*d,r*d,(485,1100));o=lata(o,k,Q,cor,1,1+(.9 if k=='rodas' else .25)*cor*min(1,d));o=recorte(o,k,Q,.75*cor*min(1,d))
            if 0<t-ts<.2:o=brilho(o,pt(M@T(dx*d,yy*d,1,0),*FAISCA[k]),60,f=.45*np.exp(-(t-ts)/.06))
    else:o=lata(o,None,M,1)
    if a>=0:
        o=acende(o,M,.42+1.2*np.exp(-a/.13)+(.8*np.exp(-(a-.64)/.09) if a>.64 else 0));o=o+f32([255,246,236])*(.30*np.exp(-a/.05));o=contorno(o,M,.08+a*1.0,.08+.42*lisa(a/.3),1.15*(1-.5*lisa((a-.5)/.3)));o=varre(o,M,(a-.10)/.45,70)
    return o
# ---------- 14,71 a 16,43: a luz passa e troca a pele
def S15(t):
    a,b=t-G(17),t-G(18);v=(485,1045,L(1.08+.10*(t-G(17))),0.);M=mat(v)
    def cena(n):M,o=rua(v,n);o=SMB(o,M,.7);o=lata(o,None,M,n);return acende(o,M,.40 if n else .12)
    x0,x1=-H*.168-70/SUB,W+H*.132+70/SUB;vai=lisa((a-.02)/.56);volta=lisa((b-.02)/.50);Y,X=grid();u=x0+(x1-x0)*vai;w=X+.30*(Y-H*.56);z=np.clip((u-w)/(5/SUB)+.5,0,1)      # 1 = já virou prata
    if b>0:u=x1+(x0-x1)*volta;z=np.clip((u-w)/(5/SUB)+.5,0,1)
    m=float(z.max()),float(z.min());o=cena(1) if m[0]<.01 else cena(0) if m[1]>.99 else cena(1)*(1-z[...,None])+cena(0)*z[...,None];g=np.exp(-((w-u)/(9/SUB))**2)+.42*np.exp(-np.abs(w-u)/(46/SUB));return o+g[...,None]*f32([255,244,230])*.95
# ---------- fim: abre no ar, sobra o chassi e apaga (é o 1º quadro)
def S16(t):
    a=t-G(19);v=(485,1055,L(1.24-.16*(1-np.exp(-a/.12)))-.03*a,0.);k=np.exp(-max(0,a-.08)/.30);ap=1-lisa((a-.45)/.32);M,o=rua(v,1,.25+.75*k);o=o*ap+rua(v,0,.10)[1]*(1-ap);ab=1-np.exp(-max(0,a-.015)/.09);cai=max(0,a-.45)/.42;dy=300*cai**2.4;o=SMB(o,M,.7*ap);o=poe(o,chassi(27),M@T(0,dy),1080,ap,.75+.6*np.exp(-a/.10))
    for n,(dx,yy,r,s) in FORA.items():d=ab*(.95+.3*a)+1.2*cai**2;Q=M@T(dx*d,yy*d+dy*.5,1+(s-1)*d,r*d*1.3,(485,1100));o=lata(o,n,Q,1,ap,1.9 if n=='rodas' else 1.25);o=recorte(o,n,Q,.75*ap)
    A=M@T(FORA['frente'][0]*ab,FORA['frente'][1]*ab);o=acende(o,A,1.3*np.exp(-a/.16)+.3*ap);o=o+f32([255,248,240])*(.32*np.exp(-a/.045));return contorno(o,M,a*.5,40.,1.2*np.exp(-a/.085))
C=[ # início, cena, saída do anterior, chegada : (dx,dy,log2 zoom,giro)
 (0,S0,None,None),
 (G(2),C_('A',G(2),G(3),236,400,(560,1040,1.22,-2),(540,1040,1.12,0)),(0,0,0,0),(-60,0,-.34,-3)),
 (G(3),lambda t:detalhe(t,G(3),G(4),(430,1120,L(2.9),-6),(300,1130,L(2.35),-3),-22,26,(300,1120)),(200,0,.35,3),(-260,0,-.20,3)),
 (G(4),C_('A',G(4),G(5),420,560,(560,1060,1.22,2),(545,1060,1.14,0)),(0,30,.80,-3),(0,0,-.38,3)),
 (G(5),lambda t:detalhe(t,G(5),G(6),(690,1120,L(2.2),5),(610,1170,L(2.7),2),30,-24,(640,1150)),(-240,0,.30,2),(280,0,-.15,-2)),
 (G(6),S6,(0,0,-.50,3),(0,0,.45,-2)),
 (G(9),C_('C',G(9),G(10),142,195,(540,960,1.12,-2),(560,960,1.20,0)),(-60,40,.85,3),(0,0,-.40,-3)),
 (G(10),C_('C',G(10),G(11),198,318,(560,960,1.16,2),(560,960,1.08,0)),(260,0,.15,0),(-300,0,.05,0)),
 (G(11),C_('C',G(11),G(12),620,703,(590,960,1.30,-2),(550,960,1.10,0)),(300,0,.12,0),(-320,0,.05,0)),
 (G(12),C_('E',G(12),G(13),321,398,(585,960,1.10,0),(610,980,1.24,0)),(-260,0,.20,2),(300,0,-.10,0)),
 (G(13),C_('C',G(13),G(14),800,948,(560,1020,1.24,3),(560,1040,1.12,0)),(0,-200,.40,4),(0,240,-.25,-4)),
 (G(14),C_('C',G(14),G(15),4,130,(560,1000,1.10,0),(580,1000,1.26,0)),(-60,0,.80,-4),(0,0,-.42,3)),
 (G(15),C_('C',G(15),G(16),342,470,(540,960,1.28,-2),(540,960,1.08,0)),(280,0,.15,0),(-320,0,.05,0)),
 (G(16),C_('E',G(16),G(17),405,454,(560,1000,1.08,0),(560,1010,1.24,0)),(280,0,.15,0),(-300,0,.05,0)),
 (G(17),S15,(0,20,.75,-3),(0,0,-.38,2)),
 (G(19),S16,None,None)]
TS,TAU=.125,.092
def desloca(p):
    """empurrão em volta do centro da tela"""
    z=2**p[2];a=np.radians(p[3]);c,s=z*np.cos(a),z*np.sin(a);x,y=W/2,H/2;return np.array([[c,-s,x-c*x+s*y-p[0]/SUB],[s,c,y-s*x-c*y-p[1]/SUB],[0,0,1.]])
def desvio(k,t):
    p=np.zeros(4)
    if C[k][3]:a=max(0,t-C[k][0]);p=p+np.array(C[k][3],float)*(.86*np.exp(-a/TAU)+.14*np.exp(-a/.30))
    if k+1<len(C) and C[k+1][2]:b=C[k+1][0];p=p+np.array(C[k+1][2],float)*(np.clip((t-(b-TS))/TS,0,1)**2.6*.94+.06*np.clip((t-(b-.24))/.24,0,1)**2)
    return p
def cena(t):
    t=min(max(t,0),FIM-1e-4);k=max(i for i in range(len(C)) if C[i][0]<=t);K[0]=desloca(desvio(k,t));return C[k][1](t)
CORTES=[c[0] for c in C[1:]]
RAP=[(0,.24)]+[(b-.11,b+.03) for b in BAT.values()]+[(ARR+.05,G(2)+.24)]+[(c[0]-TS,c[0]+.24) for c in C[2:]]+[(b-.01,b+.16) for b in SOLTA.values()]+[(DROP-.09,DROP+.16)]+[(G(17),G(17)+.60),(G(18),G(18)+.54)]
X_,Y_=np.meshgrid((np.arange(W)-W/2+.5)/(H/2),(np.arange(H)-H/2+.5)/(H/2));R2=(X_*X_+Y_*Y_).astype(f32)
def lente(o,k):f=((1+k*R2)/(1+k*1.32)).astype(f32);return cv2.remap(o,((X_*f+W/H)*(H/2)-.5).astype(f32),((Y_*f+1)*(H/2)-.5).astype(f32),1,borderMode=cv2.BORDER_REFLECT_101)
def curva(t):
    r=0
    for c in CORTES[:-1]:a=t-c;r=max(r,np.exp(-a/.13) if a>=0 else np.clip(1+a/TS,0,1)**2)
    a=t-DROP;return .05+.20*max(r,.8*np.exp(-a/.12) if a>=0 else 0)
def frame(f):
    t=f/FPS;r=any(a<=t<=b for a,b in RAP);n=(5 if r else 1) if SUB>1 else (28 if 1.70<t<G(2) or G(17)<t<G(17)+.6 or G(18)<t<G(18)+.54 else 15 if r else 3);f1=min([t+.9/FPS]+[c-1e-4 for c in CORTES if t<c]);o=sum(cena(t+(f1-t)*j/n) for j in range(n))/n;return lente(o.astype(f32),curva(t))
if __name__=='__main__':
    a,b,p=map(int,sys.argv[1:4]);O=os.environ.get('SAIDA','out');os.makedirs(O,exist_ok=True);fs=[int(i) for i in os.environ['LISTA'].split()] if os.environ.get('LISTA') else range(a,min(b,N),p)
    for f in fs:cv2.imwrite(f'{O}/{f:05d}.png',e.tom(frame(f),f),[cv2.IMWRITE_PNG_COMPRESSION,1])
