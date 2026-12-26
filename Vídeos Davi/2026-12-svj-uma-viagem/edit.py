"""Lamborghini Aventador SVJ · uma viagem só. Cada troca de cena nasce de um objeto da cena anterior (lanterna, luz do túnel, roda, fogo, carro que ultrapassa, farol).
Motor: ../2026-12-m3-montagem/edit.py. SAIDA=out SUB=1 python3 edit.py A B PASSO   (ou LISTA="10 20")"""
import sys,os,json
sys.path.insert(1,os.path.join(os.path.dirname(os.path.realpath(__file__)),'..','2026-12-m3-montagem'))
import cv2,numpy as np
from functools import lru_cache
import importlib.util as iu
_s=iu.spec_from_file_location('motor',os.path.join(sys.path[1],'edit.py'));e=iu.module_from_spec(_s);_s.loader.exec_module(e)
W,H,SUB,FPS,lisa,L,f32,brilho,pt,desenha=e.W,e.H,e.SUB,60,e.lisa,np.log2,np.float32,e.brilho,e.pt,e.desenha
PASSO=.80;FIM=14.75;N=int(FIM*FPS);e.VI=1-.6*(1-e.VI);BC=cv2.BORDER_CONSTANT
def cl(x,a=0.,b=1.):return float(np.clip(x,a,b))
def freia(u,p=2.2):return 1-(1-cl(u))**p
def T(dx=0,dy=0,s=1,r=0,c=(530,1150)):a=np.radians(r);k=np.array([[np.cos(a)*s,-np.sin(a)*s,0],[np.sin(a)*s,np.cos(a)*s,0],[0,0,1]]);return np.array([[1,0,c[0]+dx],[0,1,c[1]+dy],[0,0,1.]])@k@np.array([[1,0,-c[0]],[0,1,-c[1]],[0,0,1.]])
def V(q,alvo=(540,960),z=1.,r=0.):
    """câmera: o ponto q da imagem cai no ponto alvo da tela (medidas de 1080x1920)"""
    a=np.radians(r);c,s=np.cos(a)*z/SUB,np.sin(a)*z/SUB;return np.array([[c,-s,alvo[0]/SUB-c*q[0]+s*q[1]],[s,c,alvo[1]/SUB-s*q[0]-c*q[1]],[0,0,1.]])
@lru_cache(None)
def grid():Y,X=np.mgrid[0:H,0:W].astype(f32);return Y,X
def contraste(x,k,c=.40):x=np.clip(x,0,1);return np.clip(x+k*(x-c)*(1-np.abs(2*x-1)),0,1)
# ---------- cor: preto fundo, vermelho vivo, dia escurecido
COR=dict(S=(1.18,.80,.45),T=(1.12,.74,.45),Q=(1.45,.85,.35),R=(.80,.42,.60),K=(.98,.34,.60))
def cor(d,x):
    x=x.astype(f32)/255;g,s,k=COR[d]
    if d=='K':                                  # a pinça desse carro é amarela: vira vermelha, como nas outras cenas
        h=np.clip((np.minimum(x[...,1],x[...,2])-x[...,0]-.10)/.15,0,1);q=np.zeros_like(h);q[430:740,380:1010]=1;h=(h*cv2.GaussianBlur(q,(0,0),12))[...,None];x=x*(1-h)+x[...,2:]*f32([.10,.06,1.])*h
    l=(x@f32([.11,.59,.3]))[...,None];v=np.clip((x[...,2:]-np.maximum(x[...,1:2],x[...,:1])-.16)/.2,0,1);x=(l+(x-l)*(s+(1.18-s)*v))*g*f32([1.04,1.,.98]);j=.62;x=np.where(x>j,j+(1-j)*(1-np.exp(-(x-j)/(1-j))),x);return (contraste(x,k)*255).astype(np.uint8)
@lru_cache(10)
def q_(d,i):return cor(d,cv2.imread(f'f/{d}n/{i:04d}.jpg'))
@lru_cache(10)
def fluxo(d,i):
    a,b=[cv2.cvtColor(cv2.imread(f'f/{d}n/{k:04d}.jpg'),6) for k in(i,i+1)];h,w=a.shape;a,b=[cv2.resize(z,(w//4,h//4),interpolation=3) for z in(a,b)];return cv2.resize(cv2.DISOpticalFlow_create(1).calc(a,b,None),(w,h))*4
SALTO=dict(Q=(88,),T=(161,236,307,461),K=())
def clipe(d,s,M,espelha=False):
    """quadro s (com fração) do clipe d, desenhado pela câmera M"""
    i=int(s);w=s-i;lar=1920 if d=='K' else 1080
    if espelha:M=M@np.array([[-1,0,lar-1],[0,1,0],[0,0,1.]])
    if i in SALTO.get(d,()):w=0
    R=np.linalg.inv(M);Y,X=grid();x=(R[0,0]*X+R[0,1]*Y+R[0,2]).astype(f32);y=(R[1,0]*X+R[1,1]*Y+R[1,2]).astype(f32);B=cv2.BORDER_REFLECT_101
    if w<.02:return cv2.remap(q_(d,i),x,y,1,borderMode=B).astype(f32)
    F=cv2.remap(fluxo(d,i),x,y,1,borderMode=1);return .5*(cv2.remap(q_(d,i),(x-F[...,0]*w).astype(f32),(y-F[...,1]*w).astype(f32),1,borderMode=B).astype(f32)+cv2.remap(q_(d,i+1),(x+F[...,0]*(1-w)).astype(f32),(y+F[...,1]*(1-w)).astype(f32),1,borderMode=B).astype(f32))
# ---------- rastreio: onde está o ponto P (medido no quadro f0) no quadro s
TR=json.load(open('tr.json'))
@lru_cache(None)
def cam(k):
    v=TR[k];m=np.array(v['M']);p=np.array([m[:,0,2],m[:,1,2],m[:,0,0],m[:,1,0]]).T;q=np.pad(p,((3,3),(0,0)),'edge');return v['a'],sum(q[j:len(q)-6+j]*w for j,w in enumerate((.03,.11,.22,.28,.22,.11,.03)))
def onde(k,P,f0,s):
    a,p=cam(k);g=lambda f:[np.interp(f-a,np.arange(len(p)),p[:,j]) for j in range(4)]
    x,y,c,n=g(f0);d=c*c+n*n;u,v=P[0]-x,P[1]-y;X,Y=(c*u+n*v)/d,(-n*u+c*v)/d;x,y,c,n=g(s);return np.array([c*X-n*Y+x,n*X+c*Y+y])
# ---------- a rua do começo e do fim (F = de frente, A = de trás), sem o carro e com o asfalto correndo
VP=dict(F=(522,741),A=(524,799))
@lru_cache(None)
def foto(n):return cor('S',cv2.resize(cv2.imread(f'st/up/{n}.jpg'),(2160,3840),interpolation=cv2.INTER_AREA))
CARRO=dict(F=[(335,915),(340,866),(520,858),(715,866),(718,915),(735,920),(765,960),(797,1030),(800,985),(870,982),(872,1010),(825,1035),(812,1045),(850,1058),(872,1085),(886,1120),(893,1180),(896,1240),(894,1320),(888,1370),(868,1405),(800,1440),(700,1462),(560,1478),(420,1465),(290,1445),(200,1412),(170,1350),(160,1240),(172,1120),(200,1070),(240,1052),(185,1012),(190,985),(258,985),(262,1030),(300,955)],
 A=[(255,985),(312,990),(385,945),(530,940),(672,945),(735,985),(790,985),(792,1015),(745,1018),(815,1062),(855,1045),(884,1060),(886,1095),(868,1105),(882,1160),(897,1240),(895,1330),(880,1366),(780,1385),(740,1412),(250,1415),(170,1370),(162,1280),(168,1160),(190,1100),(180,1085),(180,1050),(200,1050),(205,1062),(265,1060),(300,1012),(255,1012)])
def suave(P,a,b):
    """os pontos a..b viram uma curva (Catmull-Rom)"""
    P=np.float32(P);o=[P[:a]]
    for i in range(a,b):
        p0,p1,p2,p3=P[max(i-1,a)],P[i],P[i+1],P[min(i+2,b)];u=np.linspace(0,1,10,endpoint=False)[:,None];o.append(.5*(2*p1+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u**3))
    return np.concatenate(o+[P[b:]])
CURVA=dict(F=((850,1058),(240,1052)),A=((868,1105),(190,1100)))
@lru_cache(None)
def mrec(n):
    m=cv2.imread(f'st/{n}_m.png',0).astype(f32)/255;p=np.zeros((3840,2160),f32);cv2.fillPoly(p,[np.int32(suave(CARRO[n],CARRO[n].index(CURVA[n][0]),CARRO[n].index(CURVA[n][1]))*2)],1);p=cv2.GaussianBlur(cv2.resize(p,(1080,1920),interpolation=3),(0,0),1.1)
    return np.clip((m-.30)/.45,0,1)*p
@lru_cache(None)
def limpo(n):
    im=cv2.resize(foto(n),(1080,1920),interpolation=3).astype(f32);m=cv2.dilate((mrec(n)>.03).astype(np.uint8),np.ones((31,31)));m[1000:1690 if n=='F' else 1500,60 if n=='F' else 140:(1040 if n=='F' else 930)]=1;o=im.copy();vx,hy=VP[n]
    for y in range(1920):                      # preenche ao longo da linha, com a textura do asfalto do lado
        z=np.where(m[y]>0)[0]
        if len(z):a,b=max(z[0]-1,0),min(z[-1]+1,1079);A=im[y,max(0,a-40):a+1].mean(0) if a>4 else im[y,b:b+40].mean(0);B=im[y,b:b+40].mean(0) if b<1070 else A;k=np.linspace(0,1,b-a+1)[:,None];o[y,a:b+1]=A*(1-k)+B*k
    s=cv2.GaussianBlur(m.astype(f32),(0,0),22)[...,None];s=np.maximum(s,cv2.GaussianBlur(cv2.dilate((mrec(n)>.03).astype(f32),np.ones((25,25))),(0,0),5)[...,None]);g=cv2.GaussianBlur(np.random.default_rng(2).normal(0,1,(1920,1080)).astype(f32),(0,0),1.6);o=im*(1-s)+(cv2.GaussianBlur(o,(0,0),6)+(g/g.std()*3.2*np.clip((np.arange(1920)[:,None]-1000)/400,0,1))[...,None])*s;b=0
    for j in range(16):f=1+.012*j;b=b+cv2.warpAffine(o,f32([[f,0,vx*(1-f)],[0,f,hy*(1-f)]]),(1080,1920),borderMode=cv2.BORDER_REFLECT_101)/16      # rastro saindo do ponto de fuga
    Y=np.arange(1920)[:,None,None];k=lisa((Y-hy-12)/60);return (o*(1-k)+b*k).clip(0,255).astype(np.uint8),o.clip(0,255).astype(np.uint8)
@lru_cache(None)
def granito():r=np.random.default_rng(3).normal(0,1,(512,1024)).astype(f32);r=cv2.GaussianBlur(np.tile(r,(1,1)),(0,0),sigmaX=1.3,sigmaY=3.5);return r/r.std()
def rua(n,M,ando,luz=1.,vel=1.):
    """ando = distância percorrida; vel 0..1 = quanto o asfalto corre"""
    o=sum(desenha(limpo(n)[i],M,1080).astype(f32)*w for i,w in((0,vel),(1,1-vel)) if w>.01);vx,hy=VP[n];R=np.linalg.inv(M);Y,X=grid();x=R[0,0]*X+R[0,1]*Y+R[0,2];y=R[1,0]*X+R[1,1]*Y+R[1,2];h=np.maximum(y-hy,2.);a=(x-vx)/h;z=900./h;g=cv2.remap(granito(),np.mod(a*170+300,1023).astype(f32),np.mod((z*34+ando*60),511).astype(f32),1,borderMode=cv2.BORDER_WRAP);k=np.clip((h-50)/250,0,1)*.13*vel;d=np.mod(z*.9+ando*1.6,1.)
    for th in(-2.05,2.45):o=o+(np.exp(-((a-th)/.035)**2)*(d<.34)*np.clip((h-30)/60,0,1)*vel)[...,None]*f32([120,130,135])    # faixa tracejada
    return o*(1+g*k)[...,None]*luz
# ---------- peças
PF=dict(asa=[(325,925),(325,850),(530,845),(730,850),(730,925),(700,903),(640,893),(530,889),(430,893),(385,898),(352,914)],
 teto=[(250,1063),(300,955),(352,914),(385,898),(430,893),(530,889),(640,893),(700,903),(725,925),(765,965),(805,1035),(808,1062),(680,1087),(530,1092),(380,1087)],
 capo=[(250,1063),(380,1087),(530,1092),(680,1087),(808,1062),(775,1140),(742,1225),(712,1312),(700,1333),(535,1364),(480,1347),(345,1314),(318,1228),(288,1150)],
 frente=[(120,1296),(200,1284),(345,1314),(480,1347),(535,1364),(700,1333),(712,1318),(860,1290),(940,1296),(940,1500),(120,1500)])
@lru_cache(None)
def PECA(p):
    def d(l):q=np.zeros((3840,2160),f32);cv2.fillPoly(q,[np.int32(np.array(l)*2)],1);return cv2.GaussianBlur(cv2.resize(q,(1080,1920),interpolation=3),(0,0),.7)
    r=1
    for k in('asa','teto','capo','frente'):
        if p==k:return d(PF[k])*r
        r=r*(1-d(PF[k]))
    x=np.arange(1080)[None]<530;return r*(x if p=='esq' else ~x)
APAGA=[(235,1215,100),(818,1205,104)]
@lru_cache(None)
def corte(n,peca=None,aceso=True):
    m=mrec(n)*(PECA(peca) if peca else 1);im=foto(n).astype(f32)
    if n=='F' and not aceso:
        Y,X=np.mgrid[0:1920,0:1080].astype(f32);g=0
        for x,y,r in APAGA:g=np.maximum(g,np.exp(-(((X-x)**2+(Y-y)**2)/(r*1.15)**2)**1.6))
        g=cv2.resize(g,(2160,3840))[...,None];im=im*(1-g)+g*(np.clip(im-205,0,50)*1.7+f32([20,19,18]))
    m=cv2.resize(m,(2160,3840),interpolation=cv2.INTER_CUBIC).clip(0,1)[...,None];im=im*1.10 if n=='F' else im;return np.dstack([np.minimum(im,255)*m,m*255]).astype(np.uint8)
def poe(o,c,M,op=1.,luz=1.):c=desenha(c,M,1080,BC).astype(f32);return o*(1-c[...,3:]/255*op)+c[...,:3]*op*luz
@lru_cache(None)
def fio(p):m=mrec('F')*PECA(p);a=cv2.GaussianBlur(m,(0,0),1.1);g=np.clip(a-np.roll(np.roll(a,5,0),2,1),0,1)*m+.45*np.clip(a-np.roll(a,-5,1),0,1)*m;return (np.clip(g,0,1)*255).astype(np.uint8)
@lru_cache(None)
def arame():
    """o carro desenhado só em linha de luz: contorno + vincos da lataria"""
    g=cv2.resize(cv2.imread('st/up/F.jpg',0),(2160,3840),interpolation=3).astype(f32);l=np.log(g+6);d=np.abs(cv2.GaussianBlur(l,(0,0),1.6)-cv2.GaussianBlur(l,(0,0),4.5));m=cv2.resize(mrec('F'),(2160,3840));mi=cv2.erode(m,np.ones((13,13)));Y,X=np.mgrid[0:3840,0:2160].astype(f32)
    v=np.clip((d-.10)/.22,0,1)*mi
    for x,y,r in APAGA:v=v*np.clip((np.hypot(X-2*x,Y-2*y)-2*r*.62)/20,.0,1)
    a=cv2.GaussianBlur(m,(0,0),2);c=np.clip(cv2.dilate(a,np.ones((5,5)))-cv2.erode(a,np.ones((5,5))),0,1)
    for x,y,r in APAGA:cv2.ellipse(c,(2*x,2*y),(int(r*1.0),int(r*.75)),-35 if x<500 else 35,0,360,.8,3,cv2.LINE_AA)
    w=np.clip(v*.75+c,0,1);w=cv2.resize(w,(1080,1920),interpolation=3);return np.clip(w+.5*cv2.GaussianBlur(w,(0,0),5)+.35*cv2.GaussianBlur(w,(0,0),16),0,1.4)
def linhas(o,M,nasce,f=1.):
    """nasce 0..1: a luz sobe do para-choque até a asa"""
    y=np.arange(1920)[:,None];lim=1500-690*nasce;m=np.clip((y-lim)/40,0,1);b=np.exp(-((y-lim)/26.)**2);g=(arame()*(m+1.4*b*(nasce<1))).astype(f32);return o+desenha(g,M,1080,BC)[...,None]*f32([85,72,255])*f
SOLTO=dict(frente=(0,190,0,1.10),capo=(0,-235,0,1.06),teto=(0,-330,0,1.0),esq=(-245,20,-7,1.05),dir=(245,20,7,1.05),asa=(0,-440,0,1.12))
BATE=dict(frente=.28,capo=.47,esq=.61,dir=.61,teto=.73,asa=.83);LIGA=.96;PARTE=1.60;RODA=7;PASSOS=(.28,.47,.61,.73,.83,.96)
FARS=((228,1212),(818,1208));FAISCA=dict(frente=(530,1400),capo=(530,1230),esq=(190,1120),dir=(875,1120),teto=(530,980),asa=(530,870))
def faz_farol(o,M,f,s=1.):
    if f<=.01:return o
    for p in FARS:o=brilho(o,pt(M,*p),78*s,f=f,c=(255,250,235))
    return o
def sombra(o,M,n,f=.75):
    q=pt(M,528,1400 if n=='F' else 1372);z=np.hypot(M[0,0],M[1,0]);Y,X=grid();g=np.exp(-(np.abs((X-q[0])/(430*z))**4+((Y-q[1])/(60*z))**2));return o*(1-f*g)[...,None]
def entra(t,tb,d=.10):u=(t-(tb-d))/d;return max(0,u)**2.2 if u<1 else 1+.016*np.sin((t-tb)*36)*np.exp(-(t-tb)*15)
def montagem(t):
    M=V((525,1130),(540,1090),1.16-.10*freia(t/.5)+.05*t+sum(.022*lisa((t-b+.03)/.12) for b in PASSOS));u=max(0,(t-PARTE)/(1.985-PARTE));fim=lisa((t-.83)/.12)
    s=1/(1-PASSO*min(u,1.02)**2.3);Q=M@T(0,-5*np.sin(np.pi*min(1,u*5)),s,0,VP['F']);o=rua('F',M,max(0,t-PARTE)**2*RODA,.07+.30*lisa(t/.5)+.63*fim,lisa(u*3));o=sombra(o,Q,'F',.8*lisa(t/.2));on=lisa((t-LIGA)/.03)
    if t<.98:
        o=poe(o,np.dstack([corte('F')[...,:3]//30,corte('F')[...,3]]),M,.9*lisa(t/.1));o=linhas(o,M,lisa((t+.03)/.20),.95*(1-lisa((t-.78)/.16)))
        for k,(dx,dy,r,z) in SOLTO.items():
            d=1-entra(t,BATE[k]);a=cl((t-.05)/.10)
            if a<=0:continue
            d=d*(1-.10*lisa(t/.5))+(1-lisa(t/.18))*.7*(d>.02);A=M@T(dx*d,dy*d,1+(z-1)*d,r*d);o=poe(o,corte('F',k,False),A,a,.85+.35*min(1,abs(d)));o=o+desenha(fio(k),A,1080,BC).astype(f32)[...,None]*f32([.95,.92,1.])*.85*min(1,abs(d)*3)*a
        for k,b in BATE.items():
            if 0<=t-b<.16:o=brilho(o,pt(M,*FAISCA[k]),90,f=.55*np.exp(-(t-b)/.045),c=(235,235,255))
    if t>=.94:c=poe(o,corte('F'),Q) if on>.01 else o;b=poe(o,corte('F',None,False),Q);o=b*(1-on)+c*on
    o=faz_farol(o,Q,on*(.22+1.3*np.exp(-(t-LIGA)/.08)+(1.1*np.exp(-(t-1.56)/.09) if t>1.56 else 0)),s)
    if .97<t<1.5:                               # luz correndo pela lataria
        m=desenha(corte('F')[...,3],M,1080,BC).astype(f32)/255;Y,X=grid();x=W*(-.1+1.25*(t-.97)/.42);o=o+(m*np.exp(-((X+.35*(Y-H*.55)-x)/(60/SUB))**2))[...,None]*(22+o*.9)
    return o
# ---------- 1,98 a 4,25: a câmera virou 180°, ele vai embora na mesma rua e a gente vai atrás
LTA=(800,1178)
def foge(t):
    a=t-1.98;g=freia(a/.42,3);u=lisa((a-.85)/1.42);s=(2.9*np.exp(-a/.17)+.60-.05*a);w=cl((t-3.52)/.73);s=s*(1-w)+1.0*w;M0=V((524,1090),(540+(1-g)*760,1010),1.10+.05*a,(1-g)*5);C=T(6*np.sin(a*2.6),0,s,0,VP['A']);q=pt(M0@C,*LTA)*SUB
    if w>0:k=w**1.5;al=(q[0]+(540-q[0])*k,q[1]+(960-q[1])*k);z=1.13*(1.02+(8.0-1.02)*w**3.0);r=-10*w**2;M=V(tuple(np.array((C@[*LTA,1])[:2])),al,z,r)
    else:M=M0
    o=rua('A',M,a*3.2+.8*a*a,1.,1.);Q=M@C;o=sombra(o,Q,'A',.8);o=poe(o,corte('A'),Q,1,1.08);f=.30+.25*w+1.1*np.exp(-a/.12)
    for p in((262,1178),LTA):o=brilho(o,pt(Q,*p),60*np.hypot(Q[0,0],Q[1,0])*SUB,f=f*.55,c=(40,30,255))
    return o
LT1=(470,1262)
def luz_verm(o,p,f,r=420):return brilho(o,(p[0]/SUB,p[1]/SUB),r,f=f,c=(38,26,255)) if f>.01 else o
def tunel1(t):
    a=t-4.25;s=240+64*(.35*freia(a/.35)+.65*a/1.0)*.97;u=freia(a/.46,3);p=onde('T1',LT1,240,s);alv=(540+(430-540)*u,960+(1130-960)*u);o=clipe('T',min(s,305.9),V(p,alv,6.0*(1-u)+(1.12+.10*a)*u,-10*(1-u)));return luz_verm(o,alv,.9*np.exp(-a/.07))
def faixa(o,n,x,larg,cor_=(255,245,228)):
    """barra de luz atravessando em x: antes dela a cena velha, depois a nova"""
    Y,X=grid();w=X+.22*(Y-H*.5)-x/SUB;m=np.clip(w/(4/SUB)+.5,0,1)[...,None];g=(np.exp(-(w/(larg/SUB))**2)+.4*np.exp(-np.abs(w)/(larg*2.6/SUB)))[...,None];return o*(1-m)+n*m+g*f32(cor_)*1.0
def tunel2(t):
    a=t-5.25;s=163+60*cl(a/1.28);p=onde('T2',(302,1515),165,s);w=cl((t-6.16)/.37);z=1.10+.10*a;alv=(p[0]*.9+54,1330)
    if w>0:k=lisa(w*1.4);alv=(alv[0]*(1-k)+540*k,alv[1]*(1-k)+960*k)
    r=-250*w**2.4;return clipe('T',s,V(p,alv,z*(1+3.4*w**2.2),r)),alv,z*(1+3.4*w**2.2)*200
def portal(o,I,c,raio):
    if raio<2:return o
    Y,X=grid();d=np.hypot(X-c[0]/SUB,Y-c[1]/SUB);m=np.clip((raio/SUB-d)*.7+.5,0,1);b=np.clip(1-(raio/SUB-d)/(30/SUB),0,1)*.5;g=np.exp(-np.abs(d-raio/SUB)/(9/SUB));return o*(1-m[...,None])+I*(m*(1-b))[...,None]+g[...,None]*f32([60,50,255])*.6
FQ=(800,1150);FG=((322,1120),(452,1118))
def noite(t):
    a=t-6.53;s=6+82.9*(cl(a/.51)**1.0) if t<7.04 else 89+127*((t-7.04)/.73)**1.15
    if t<7.04:u=freia((a+.10)/.52,2.6);p=onde('Q1',(425,1385),4,min(s,87));z=3.6*(1-u)+1.08*u;return clipe('Q',s,V(p,(540*(1-u)+(p[0]*1.05)*u,960*(1-u)+1240*u),z,210*(1-u)))
    b=t-7.04;p0=np.array(FQ);p1=np.array(((FG[0][0]+FG[1][0])/2,1119.));k=lisa(b/.73);p=p0*(1-k)+p1*k;w=cl((t-7.62)/.15);al=np.array([800-260*lisa(b/.5),1110-150*lisa(b/.6)]);o=clipe('Q',min(s,216.),V(p,al,1.10+.55*k+1.1*w**2+.18*np.exp(-b/.08)));o=brilho(o,(al[0]/SUB,al[1]/SUB),240,f=.95*np.exp(-b/.05),c=(255,215,205));return o
@lru_cache(None)
def ruido():
    r=np.random.default_rng(8);o=0
    fy=np.fft.fftfreq(960)[:,None];fx=np.fft.rfftfreq(1200)[None]
    for s,k in((90,1.),(38,.6),(15,.32),(6,.16)):n=np.fft.irfft2(np.fft.rfft2(r.normal(0,1,(960,1200)))*np.exp(-2*np.pi**2*(s/2)**2*((fy*.62)**2+fx**2)),(960,1200));o=o+k*n/n.std()
    return (o/o.std()).astype(f32)
def queima(t,novo):
    """7,77: o fogo do escape toma a tela e queima até aparecer o dia"""
    a=t-7.77;z=1+3.2*freia(a/.20,2);o=clipe('Q',216.,V(((FG[0][0]+FG[1][0])/2,1119),(540,960),2.75*z));Y,X=grid();y0=(Y*SUB*.5+a*420)%960;n=cv2.remap(ruido(),(X*SUB*.5).astype(f32),y0.astype(f32),1,borderMode=cv2.BORDER_WRAP);d=np.hypot((X-W/2)*SUB,(Y-H/2)*SUB*.86)/1000
    n2=cv2.remap(ruido(),(X*SUB*1.1).astype(f32),((Y*SUB*.7+a*900)%960).astype(f32),1,borderMode=cv2.BORDER_WRAP)
    ch=np.clip(1.75*freia(a/.09)-d*.75+.20*n+.16*n2-.25,0,1.25)[...,None];fogo=np.concatenate([np.clip(ch*1.7-1.25,0,1)*205,np.clip(ch*1.35-.42,0,1)*222,np.clip(ch*2.6,0,1)*255],2);o=o*(1-np.clip(ch*2.2,0,1))+fogo
    r=1.75*cl((a-.055)/.36)**1.2-.22;q=r-d-.13*n;m=np.clip(q/.012,0,1)[...,None];b=np.exp(-np.abs(q)/.030)[...,None]*f32([90,170,255])+np.exp(-np.abs(q)/.10)[...,None]*f32([15,60,255])*.8
    if r<=-.2:return o
    sh=np.clip(1-q/.16,0,1)[...,None];return o*(1-m)+novo*m*(1-.45*sh)+b*cl((.46-a)/.08)
def estrada(t):
    a=t-7.80;s=335+134*(.45*freia(a/.6)+.55*a/1.07);s=min(s,478);return clipe('R',s,V((540-60*lisa(a),1130),(540,1050),1.20+.14*a,1.5-2.5*a))
@lru_cache(None)
def vulto():
    """a SVJ inteira recortada, que passa colada na câmera"""
    import onnxruntime as ort
    f='st/K_m.png'
    if not os.path.exists(f):
        a=cv2.imread('f/K/0150.jpg');x=cv2.resize(a[:,:,::-1],(1024,1024),interpolation=3).astype(f32)/255-.5;m=ort.InferenceSession('../bgr/medium.onnx').run(['output'],{'input':x.transpose(2,0,1)[None]})[0][0,0];m=np.clip((m-m.min())/(m.max()-m.min()),0,1);cv2.imwrite(f,(cv2.resize(m,(1920,1080))*255).astype(np.uint8))
    m=np.clip((cv2.imread(f,0).astype(f32)/255-.3)/.5,0,1)[...,None];im=cor('K',cv2.imread('f/K/0150.jpg')).astype(f32)*.62;im=np.dstack([im*m,m*255]);return cv2.GaussianBlur(im,(0,0),1.2).astype(np.uint8)
def passa(o,t,tb):
    """vulto cobre a tela inteira em tb"""
    u=(t-tb)/.115
    if abs(u)>1.25:return o
    M=V((1000,600),(540+4300*u,1010),5.6,-2.5);c=desenha(vulto(),M,1920,BC).astype(f32);return o*(1-c[...,3:]/255)+c[...,:3]
def tunel4(t):
    a=t-8.85;s=397+62.5*(.35*freia(a/.5)+.65*a/1.03);s=min(s,460.9);p=onde('T4',(550,1430),455,s);w=cl((t-9.52)/.36);k=lisa(w*1.3);o0=(540-40*a,1120+40*a);b=np.array([540.,1080.])*(1-k)+p*k;return clipe('T',s,V(tuple(np.array(o0)*(1-k)+p*k),(540,1010*(1-k)+960*k),1.16+.08*a+2.1*w**2.6,8*w**2))
def farol(t):
    a=t-9.88;s=598+50*cl(a/1.03);P=(1080-555,1165);w=cl((t-10.72)/.19);z=1.12+1.9*np.exp(-a/.075)*0+.30*lisa(a/.95)+.5*np.exp(-a/.12);r=8*np.exp(-a/.12)-3*a;o=clipe('S',s,V(P,(540+20*a,960+70*lisa(a)),z*(1+.35*w**2),r),True);p=(540/SUB,960/SUB);return brilho(o,p,330,f=1.15*np.exp(-a/.09)+.10+.5*w**3,c=(255,250,238))
# ---------- 10,91 a 12,44: o carro fica no lugar, o mundo troca
RD=(235,1067)
def preso(t,tb,d,s,P,Q,esp=False,ent=0.):
    """roda dianteira P travada em RD; Q (farol) dá a escala"""
    a=t-tb;z=400/np.hypot(Q[0]-P[0],Q[1]-P[1]);g=np.degrees(np.arctan2(Q[1]-P[1],Q[0]-P[0]));z=max(z,1.79 if d=='K' else 1.);z=z*(1+.10*np.exp(-a/.09)+.05*a);al=(RD[0]+18*a,RD[1]+ent*np.exp(-a/.08));return clipe(d,s,V(P,al,z,0),esp)
def mundo(t):
    if t<11.42:a=t-10.91;s=614+44*a/.51;P=onde('T5',(212,1370),650,s);Q=onde('T5',(525,1325),650,s);return luz_br(preso(t,10.91,'T',s,P,Q),a)
    if t<11.93:a=t-11.42;return preso(t,11.42,'K',782+22*a/.51,(860+3*a,600),(1090,510))
    a=t-11.93;w=cl((t-12.30)/.14);o=preso(t,11.93,'S',296+50*a/.51,(1080-820,1155),(1080-545,1085),True);return o
def luz_br(o,a):return brilho(o,(630/SUB,1010/SUB),300,f=.9*np.exp(-a/.08),c=(255,250,238))
# ---------- 12,44: gira pra traseira; 12,96: lanterna; volta pra rua, ultrapassa, ele chega e apaga
def tras(t):
    a=t-12.44;s=669+40*cl(a/.52);w=cl((t-12.72)/.24);P=(560,1070);k=lisa(w*1.3);return clipe('S',s,V((540*(1-k)+P[0]*k,1080*(1-k)+P[1]*k),(540,960),1.10+.10*a+3.0*w**2.6,-9*w**2))
def ultrapassa(t):
    a=t-12.96;u=freia(a/.30,3);C=T(0,0,.80,0,VP['A']);w=cl((t-13.20)/.27);s=.80/(1-.72*w**2.0);C=T(0,0,s,0,VP['A']);P=np.array((C@[*LTA,1])[:2]);c0=np.array([524,1090.]);k=u;M=V(tuple(P*(1-k)+c0*k),(540,960*(1-k)+1010*k),8.5*(1-u)+1.10*u,-9*(1-u));o=rua('A',M,20+a*4.5,1.,1.);Q=M@C;o=sombra(o,Q,'A');o=poe(o,corte('A'),Q,1,1.08)
    for p in((262,1178),LTA):o=brilho(o,pt(Q,*p),60*np.hypot(Q[0,0],Q[1,0])*SUB,f=.45,c=(40,30,255))
    return luz_verm(o,(540,960),.8*np.exp(-a/.06))
def chega(t):
    a=t-13.47;u=freia(a/.51,2.4);s=.16+.84*u;b=t-13.98;off=lisa((t-14.44)/.05);v=(1-cl(a/.51))
    if b>0:s=1+.018*np.sin(b*16)*np.exp(-b*8)
    M=V((525,1130),(540,1090),1.06+.10*(1-u)+.035*max(0,b));Q=M@T(0,0,s,0,VP['F']);g=1-lisa((t-14.46)/.22);o=rua('F',M,40-3.2*v**2.4,.07*(1-g)+g,v);o=sombra(o,Q,'F',.8*(g*.8+.2))
    if g>.01:o=o*(1-0)+0;c=poe(o,corte('F'),Q);d=poe(o,corte('F',None,False),Q);o=o*(1-g)+(c*(1-off)+d*off)*g
    if t>14.40:o=poe(o,np.dstack([corte('F')[...,:3]//30,corte('F')[...,3]]),Q,1-g);o=linhas(o,Q,1.,.95*lisa((t-14.44)/.05)*(1-lisa((t-14.56)/.17)))
    f=(.30+.5*(1-u)+(1.3*np.exp(-b/.10) if b>0 else 0)+(.9*np.exp(-(t-14.22)/.07) if t>14.22 else 0))*(1-off);o=faz_farol(o,Q,f,s);return o*(1-lisa((t-14.62)/.12))
def cena(t):
    t=min(max(t,0),FIM-1e-4)
    if t<1.98:return montagem(t)
    if t<4.25:return foge(t)
    if t<5.43:
        o=tunel1(t) if t<5.27 else None;x=1300-1500*((t-5.10)/.30)
        if t<5.10:return o
        n=tunel2(max(t,5.25))[0];o=n if o is None and x<-420 else (tunel1(min(t,5.249)));return faixa(o,n,x,60) if x>-420 else n
    if t<6.53:
        o,c,r=tunel2(t);w=cl((t-6.20)/.33)
        return portal(o,noite(6.53+(t-6.53)*.3),c,r*1.02*lisa(w)) if w>0 else o
    if t<7.77:return noite(t)
    if t<8.28:return queima(t,estrada(max(t,7.80)))
    if t<8.85:return passa(estrada(t),t,8.85)
    if t<9.88:return passa(tunel4(t),t,8.85)
    if t<10.91:return farol(t)
    if 12.27<t<12.61:return gira(t,12.44,mundo,tras)
    if t<12.44:return mundo(t)
    if t<12.96:return tras(t)
    if t<13.47:return ultrapassa(t)
    return chega(t)
CORTES=[1.98,4.25,6.53,7.04,7.77,8.85,9.88,10.91,11.42,11.93,12.96,13.47]
def gira(t,tb,A,B,d=.17):
    """a câmera vira: a cena velha sai por um lado e a nova já vem colada nela"""
    p=lisa(lisa((t-tb+d)/(2*d)));P=1.12*W;Y,X=grid();x=(X+p*P).astype(f32);a=A(min(t,tb-1e-4));b=B(max(t,tb));k=np.clip((x-W*.98)/(W*.14),0,1)[...,None];a=cv2.remap(a.astype(f32),np.minimum(x,W-1).astype(f32),Y,1);b=cv2.remap(b.astype(f32),np.maximum(x-P,0).astype(f32),Y,1);return a*(1-k)+b*k
RAP=[(0,.20)]+[(b-.11,b+.03) for b in BATE.values()]+[(1.66,2.35),(3.95,4.60),(5.05,5.45),(6.18,6.95),(7.03,7.10),(7.60,8.10),(8.62,9.10),(9.66,10.05),(10.74,11.05),(11.40,11.55),(11.91,12.05),(12.27,12.62),(12.78,13.12),(13.22,13.85)]
X_,Y_=np.meshgrid((np.arange(W)-W/2+.5)/(H/2),(np.arange(H)-H/2+.5)/(H/2));R2=(X_*X_+Y_*Y_).astype(f32)
def lente(o,k):f=((1+k*R2)/(1+k*1.32)).astype(f32);return cv2.remap(o,((X_*f+W/H)*(H/2)-.5).astype(f32),((Y_*f+1)*(H/2)-.5).astype(f32),1,borderMode=cv2.BORDER_REFLECT_101)
def curva(t):r=max(np.exp(-(t-c)/.13) if t>=c else np.clip(1+(t-c)/.14,0,1)**2 for c in CORTES);return .04+.18*r
def frame(f):
    t=f/FPS;r=any(a<=t<=b for a,b in RAP);n=((10 if 8.6<t<9.12 else 5) if r else 1) if SUB>1 else ((32 if 8.6<t<9.12 or 12.26<t<12.62 else 16) if r else 3);f1=min([t+.9/FPS]+[c-1e-4 for c in CORTES if t<c]);o=sum(cena(t+(f1-t)*j/n) for j in range(n))/n;return lente(o.astype(f32),curva(t))
if __name__=='__main__':
    a,b,p=map(int,sys.argv[1:4]);O=os.environ.get('SAIDA','out');os.makedirs(O,exist_ok=True);fs=[int(i) for i in os.environ['LISTA'].split()] if os.environ.get('LISTA') else range(a,min(b,N),p)
    for f in fs:cv2.imwrite(f'{O}/{f:05d}.png',e.tom(frame(f),f),[cv2.IMWRITE_PNG_COMPRESSION,1])
