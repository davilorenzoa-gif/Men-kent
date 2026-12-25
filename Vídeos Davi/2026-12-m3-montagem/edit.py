"""BMW M3 · a montagem. Chassi 3D gira e encaixa, as peças da foto chegam na batida, contorno de luz, janela na lanterna e na roda.
Trabalho: up/<plano>.jpg (ampliados), pm/<plano>.png (recortes), k/g/c_NNN.png (chassi do Blender). SAIDA=out SUB=1 python3 edit.py A B PASSO"""
import cv2,numpy as np,os,sys
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1);SUB=int(os.environ.get('SUB',1));OUT=os.environ.get('SAIDA','out');W,H=1080//SUB,1920//SUB;FPS=60
G=lambda k:1.84+.8403*k                       # grade medida na caixa da música
FIM=16.35;N=int(FIM*FPS);RES=1 if SUB>1 else 1
TAM=dict(tres=(1080,1920),frente=(1080,1920),perto=(1080,1920),tras3=(1080,1920),lant=(1080,1920),tras=(1080,1920),roda=(1920,1080),farol=(1920,1080),emb=(1920,1080))
f32=np.float32
def lisa(u):u=np.clip(u,0,1);return u*u*(3-2*u)
# ---------- cor: tudo no mesmo cinza frio, só vermelho e azul do emblema sobrevivem
def cor(im,n):
    x=im.astype(f32)/255;l=(x@f32([.11,.59,.30]))[...,None];hsv=cv2.cvtColor((x*255).astype(np.uint8),cv2.COLOR_BGR2HSV);h,s=hsv[...,0].astype(int),hsv[...,1]/255.
    k=(((h>168)|(h<5))&(s>.55)).astype(f32)
    if n in('roda','farol','emb'):
        yy,xx=np.mgrid[0:x.shape[0],0:x.shape[1]].astype(f32);e=x.shape[1]/1920
        k*=(((xx/e-1058)/235)**2+((yy/e-615)/218)**2<1) if n=='roda' else 0
        if n=='emb':k=np.maximum(k,(((xx/e-EMB[0])**2+(yy/e-EMB[1])**2)<54**2).astype(f32)*(s>.3))
        if n=='roda':k=np.maximum(k,(((xx/e-1056)**2+(yy/e-608)**2)<24**2).astype(f32))
    k=cv2.GaussianBlur(k,(0,0),2)[...,None];base=.30 if n not in('roda','farol','emb') else .12
    y=l+(x-l)*(base+(1.12-base)*k);y=y*f32([1.05,1.0,.965]);y=np.clip(y,0,1);y=y+.30*(y-.42)*(1-np.abs(2*y-1));y=np.clip(y,0,1)
    return (y*255).astype(np.uint8)
EMB=(945,409)
@lru_cache(None)
def chapa(n):
    for p in(f'up/{n}.jpg',f'ui/{n}.png'):
        if os.path.exists(p):im=cv2.imread(p);break
    if SUB>1 and im.shape[1]>2000:im=cv2.resize(im,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
    return cor(im,n)
def mrec(n):
    m=cv2.imread(f'pm/{n}.png',0).astype(f32)/255
    if n=='tras':p=np.zeros_like(m);cv2.fillPoly(p,[np.int32([(215,1150),(905,1150),(890,1268),(230,1268)])],1);m=np.maximum(m,cv2.GaussianBlur(p,(0,0),1.5))
    m[:,:]=np.clip((m-.35)/.45,0,1);g=(m>.5).astype(np.uint8);c,l,s,_=cv2.connectedComponentsWithStats(g);g=(l==1+s[1:,4].argmax()).astype(np.uint8);return m*cv2.dilate(g,np.ones((3,3)))
@lru_cache(None)
def corte(n,peca=None,espelha=False):
    """RGBA premultiplicado do carro (ou de uma peça dele)"""
    im=chapa(n);m=mrec(n)
    if peca:m=m*PECA(peca)
    if espelha:im,m=im[:,::-1],m[:,::-1]
    m=cv2.resize(m,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC).clip(0,1)[...,None];return np.dstack([im.astype(f32)*m,m*255]).astype(np.uint8)
def PECA(p):
    A={'roda1':[(541,1140),(560,1118),(600,1108),(640,1125),(662,1170),(664,1245),(640,1300),(545,1300),(546,1230)],'roda2':[(866,1185),(868,1120),(882,1072),(900,1062),(920,1075),(931,1120),(930,1160),(915,1195)],
       'teto':[(380,1006),(405,955),(510,890),(640,880),(820,890),(925,960),(938,985),(900,993),(780,1013),(772,1040),(700,1036),(668,1030),(560,1028),(430,1008)],
       'frente':[(80,980),(400,1002),(430,1008),(560,1028),(668,1030),(684,1036),(690,1062),(680,1100),(672,1150),(666,1330),(80,1330)]}
    def d(k):
        q=np.zeros((1920*2,1080*2),f32);cv2.fillPoly(q,[np.int32(np.array(A[k])*2)],1);return cv2.GaussianBlur(cv2.resize(q,(1080,1920),interpolation=cv2.INTER_AREA),(0,0),.7)
    r=np.maximum(d('roda1'),d('roda2'))
    if p=='rodas':return r
    if p=='teto':return d('teto')*(1-r)
    if p=='frente':return d('frente')*(1-r)*(1-d('teto'))
    return (1-r)*(1-d('teto'))*(1-d('frente'))
@lru_cache(None)
def limpo():
    """a rua sem o carro: preenche linha por linha (fica escuro no vídeo)"""
    im=cv2.resize(chapa('tres'),(1080,1920),interpolation=cv2.INTER_AREA).astype(f32);m=cv2.dilate((mrec('tres')>.03).astype(np.uint8),np.ones((41,41)));m[1240:1330,60:700]=1;m=m.astype(f32);o=im.copy()
    for y in range(1920):
        z=np.where(m[y]>.5)[0]
        if len(z):
            a,b=max(z[0]-1,0),min(z[-1]+1,1079);A=im[y,max(0,a-30):a+1].mean(0);B=im[y,b:b+30].mean(0) if b<1075 else A;k=np.linspace(0,1,b-a+1)[:,None];o[y,a:b+1]=A*(1-k)+B*k
    g=im@f32([.11,.59,.3]);hp=g-cv2.GaussianBlur(g,(0,0),6);r=np.random.default_rng(2).normal(0,4,(1920,1080)).astype(f32);T0=np.zeros_like(r)
    for y in range(1060,1345):T0[y]=hp[1350+(y-1060)]
    k=lisa((np.arange(1920)-1105)/70)[:,None].astype(f32);r=(r*(1-k)+T0*k*.8)[...,None].astype(f32);s=cv2.GaussianBlur(m,(0,0),6)[...,None];return np.clip(im*(1-s)+cv2.GaussianBlur(o,(0,0),3)*s+r*s,0,255).astype(np.uint8)
@lru_cache(None)
def ceu():
    g=cv2.resize(chapa('tres'),(1080,1920),interpolation=cv2.INTER_AREA)@f32([.11,.59,.3]);m=((g>95).astype(f32));m[800:]=0;m[:640]=1;return cv2.GaussianBlur(m,(0,0),2.5)
@lru_cache(6)
def chassi(i):
    c=cv2.imread(f'k/g/c_{i:03d}.png',-1);
    if c.dtype==np.uint16:c=(c/257).astype(np.uint8)
    a=c[...,3:].astype(f32)/255;return np.dstack([np.clip(c[...,:3].astype(f32)*1.12,0,255)*a,a*255]).astype(np.uint8)
# ---------- câmera virtual: v=(cx,cy,log2 zoom,giro em graus) em pontos da chapa
def mat(n,v,extra=None):
    """chapa (pontos) -> tela"""
    cx,cy,lz,r=v;z=2**lz/SUB;c,s=np.cos(np.radians(r))*z,np.sin(np.radians(r))*z;return np.array([[c,-s,W/2-c*cx+s*cy],[s,c,H/2-s*cx-c*cy],[0,0,1]])
def desenha(im,M,larg,borda=cv2.BORDER_REFLECT_101):
    e=larg/im.shape[1];A=M@np.diag([e,e,1]);z=np.hypot(A[0,0],A[1,0])
    if z<.55:im=reduz(im,z);A=M@np.diag([larg/im.shape[1],larg/im.shape[1],1])
    return cv2.warpAffine(im,A[:2],(W,H),flags=cv2.INTER_LINEAR if z<1.3 else cv2.INTER_CUBIC,borderMode=borda)
RED={}
def reduz(im,z):
    k=.5 if z>.27 else .25;c=(id(im),k)
    if c not in RED:RED[c]=(im,cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA))
    return RED[c][1]
def plano(n,v):return desenha(chapa(n),mat(n,v),TAM[n][0]).astype(f32)
def poe(o,rgba,M,larg,op=1.,luz=1.):
    c=desenha(rgba,M,larg,cv2.BORDER_CONSTANT).astype(f32);return o*(1-c[...,3:]/255*op)+c[...,:3]*op*luz
def T(dx=0,dy=0,s=1,r=0,c=(560,1100)):
    a=np.radians(r);R=np.array([[np.cos(a)*s,-np.sin(a)*s,0],[np.sin(a)*s,np.cos(a)*s,0],[0,0,1]]);return np.array([[1,0,c[0]+dx],[0,1,c[1]+dy],[0,0,1.]])@R@np.array([[1,0,-c[0]],[0,1,-c[1]],[0,0,1.]])
# ---------- planos: (t0, t1, v ini, v fim, entrada, tempo ent., saída, tempo saída)
L=np.log2
P={'S0':(0,G(0),(560,1040,L(1.10),0),(560,1050,L(1.20),0),0,1,(-60,20,1.5,5),.24),
   'S1':(G(0),G(1),(560,900,L(1.10),0),(600,880,L(1.20),-1.5),(-60,40,-.30,-5),.34,(-40,-20,.8,5),.2),
   'S2':(G(1),G(2),(560,1010,L(1.14),0),(560,1015,L(1.22),0),(90,0,.9,-7),.34,(230,0,1.0,3),.17),
   'S3':(G(2),G(3),(540,960,L(1.03),0),(545,975,L(1.10),0),(-330,0,.75,-2),.32,(150,60,.9,-4),.17),
   'S4':(G(3),4.78,(640,1080,L(1.75),-5),(640,1080,L(1.84),-6.5),(-120,-60,-.75,4),.26,0,1),
   'S5':(4.78,G(4),(560,1060,L(1.24),4),(570,1060,L(1.29),4),0,1,(260,40,1.1,-6),.18),
   'S6':(G(4),G(6),(600,960,L(1.12),0),(620,950,L(1.22),0),(-60,-20,-.30,3),.32,0,1),
   'S7':(G(6),G(7),(545,1030,L(1.40),0),(545,1030,L(1.33),0),0,1,0,1),
   'S9':(G(9),G(10),(560,1040,L(1.22),0),(560,1040,L(1.30),0),0,1,0,1),
   'S12':(G(12),G(13),(1190,520,L(1.95),-4),(1200,520,L(2.10),-5),0,1,0,1),
   'S13':(G(13),G(14),(500,1420,L(1.62),7),(540,1430,L(1.75),6),0,1,(-60,-300,.1,-10),.16),
   'S14':(G(14),G(15),(1070,551,L(1.84),0),(1060,556,L(1.95),0),(60,300,-.1,12),.30,(500,0,.2,0),.17),
   'S15':(G(15),G(16),(560,1070,L(1.30),-7),(570,1070,L(1.40),-5),(-260,0,.7,-6),.34,0,1),
   'S16':(G(16),FIM,(560,1045,L(1.16),0),(560,1045,L(1.20),0),0,1,0,1)}
def vista(k,t):
    a,b,v0,v1,e,te,s,ts=P[k];u=(t-a)/(b-a);v=np.array(v0)*(1-u)+np.array(v1)*u
    if e:v=v+np.array(e)*max(0,1-(t-a)/te)**3.2
    if s:v=v+np.array(s)*(1-np.clip((b-t)/ts,0,1))**2.6
    return v
def brilho(o,p,r,c=(255,240,225),f=1.):
    """clarão redondo somado, p em tela"""
    Y,X=np.mgrid[0:H:4,0:W:4].astype(f32);g=np.exp(-((X-p[0])**2+(Y-p[1])**2)/(r/SUB)**2)+.5*np.exp(-((X-p[0])/(r*4.5/SUB))**2-((Y-p[1])/(r*.09/SUB))**2);return o+cv2.resize(g,(W,H))[...,None]*f32(c)*f
def pt(M,x,y):q=M@[x,y,1];return q[:2]
def sombra(o,M,cx,cy,rx,ry,f=.7):
    q=pt(M,cx,cy);z=np.hypot(M[0,0],M[1,0]);Y,X=np.mgrid[0:H:4,0:W:4].astype(f32);g=np.exp(-(np.abs((X-q[0])/(rx*z))**4+((Y-q[1])/(ry*z))**2));return o*(1-f*cv2.resize(g,(W,H))[...,None])
# ---------- cena da rua escura (montagem, contorno e fim)
def rua(v,t,carro,chao,ceuf=1.):
    M=mat('tres',v);b=desenha(limpo() if carro!='foto' else chapa('tres'),M,1080).astype(f32);c=desenha(ceu(),M,1080)[...,None];g=(b@f32([.11,.59,.3]))[...,None]
    claro=np.clip(g*1.15+40,0,255)*ceuf;Y=np.linspace(0,1,H)[:,None,None];esc=(g*.75+b*.25)*chao*(1.05-.55*lisa((Y-.62)/.4));return M,claro*c+esc*(1-c)
def entra(t,tb,dur=.20):
    """0 antes, 1 encaixado em tb: chega acelerando e assenta com um tiquinho de passo além"""
    u=(t-(tb-dur))/dur
    return max(0,u)**2.2 if u<1 else 1+.018*np.sin((t-tb)*34)*np.exp(-(t-tb)*15)
CH=.62                                        # chassi encaixado
BAT=dict(frente=.74,teto=1.09,lado=1.45,rodas=1.66)
def S0(t):
    v=vista('S0',t);final=lisa((t-1.66)/.18);M,o=rua(v,t,'x',.10+.38*lisa(t/1.1)+.5*final,.55+.45*lisa(t/.5))
    i=int(np.clip(t/CH*39,0,39));dy=150*(1-min(1,t/CH))**2.4;op=lisa(t/.12);falta=1-final
    o=sombra(o,M,560,1262,400,34,.75*op*(1-(dy/170)))
    if t<1.80:o=poe(o,chassi(i),M@T(0,dy+22*0),1080,op*min(1,falta*6))
    for k,(dx,dy,r,s) in dict(frente=(-760,-60,-8,1.12),teto=(40,-620,4,1.10),lado=(720,-30,6,1.12),rodas=(0,240,0,1.)).items():
        e=entra(t,BAT[k],.22 if k!='rodas' else .16)
        if e<=0:continue
        d=1-e;o=poe(o,corte('tres',k),M@T(dx*d,dy*d,1+(s-1)*d,r*d),1080,min(1,e*4),.80+.25*final)
    for k,tb in BAT.items():                  # faísca curta onde a peça encaixa
        if 0<=t-tb<.16:x,y=dict(frente=(400,1130),teto=(660,985),lado=(790,1090),rodas=(600,1270))[k];o=brilho(o,pt(M,x,y),70,f=.75*np.exp(-(t-tb)/.05))
    if t>1.50:o=varre(o,M,(t-1.50)/.30)
    return o
def varre(o,M,u,f=150):
    """faixa de luz correndo pela lataria"""
    m=desenha((corte('tres')[...,3]),M,1080,cv2.BORDER_CONSTANT).astype(f32)/255;Y,X=np.mgrid[0:H,0:W].astype(f32);a=pt(M,80,1100)[0];b=pt(M,1080,1100)[0];x=a+(b-a)*(u*1.3-.15);g=np.exp(-((X+.45*(Y-H*.55)-x)/(46/SUB))**2);return o+(g*m)[...,None]*f32([255,245,235])/255*f*(.35+o/255*1.6)
@lru_cache(None)
def linha():
    m=(cv2.GaussianBlur(mrec('tres'),(0,0),2.5)>.5).astype(np.uint8);c=max(cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=len)[:,0].astype(f32);n=len(c)
    k=np.ones(25)/25;c=np.stack([np.convolve(np.r_[c[-12:,j],c[:,j],c[:12,j]],k,'valid') for j in(0,1)],1);from scipy.spatial import cKDTree
    yy,xx=np.mgrid[840:1360,60:1080];q=np.stack([xx.ravel(),yy.ravel()],1);d,i=cKDTree(c).query(q,distance_upper_bound=70);d=np.where(np.isinf(d),99,d);i=np.minimum(i,n-1);return d.reshape(xx.shape).astype(f32),(i/n).reshape(xx.shape).astype(f32)
def contorno(o,M,cab,cauda,f=1.):
    d,s=linha();w=0
    for c in(cab,cab+.5):r=np.mod(c-s,1);w=w+np.where(r<cauda,np.clip(1-r/cauda,0,1)**.7*(np.clip(r/.022,0,1) if cauda<1 else 1),0)
    w=np.clip(w,0,1);g=(np.exp(-(d/1.7)**2)*1.0+np.exp(-d/7)*.55+np.exp(-d/24)*.28)*w;A=M@np.array([[1,0,60],[0,1,840],[0,0,1.]]);l=cv2.warpAffine(g.astype(f32),A[:2],(W,H),flags=cv2.INTER_LINEAR);return o+l[...,None]*f32([255,246,238])*f
@lru_cache(None)
def emblema():
    """tarja de 3 cores + M3 + COMPETITION, desenhado do zero (RGBA premult.), em 3 camadas"""
    Wd,Hd=1400,520;F=ImageFont.truetype('fonte.ttf',300);F2=ImageFont.truetype('fonte.ttf',86);R=[]
    def camada(fn):
        a=Image.new('L',(Wd,Hd),0);fn(ImageDraw.Draw(a));a=np.array(a);A=np.float32([[1,-.26,70],[0,1,0]]);return cv2.warpAffine(a,A,(Wd,Hd),flags=cv2.INTER_AREA).astype(f32)/255
    def junta(m,c,prof=16):
        e=m.copy()
        for i in range(1,prof):e=np.maximum(e,np.roll(np.roll(m,i,0),-i//2,1))
        b=cv2.dilate(m,np.ones((7,7)))-m;rgb=np.zeros((Hd,Wd,3),f32)+f32([34,32,31]);rgb=rgb*(1-m[...,None])+c*m[...,None];al=np.maximum(e,cv2.dilate(m,np.ones((7,7))));rgb=rgb*(1-b[...,None])+f32([215,212,208])*b[...,None];return np.dstack([rgb*al[...,None],al*255]).clip(0,255).astype(np.uint8)
    y=np.linspace(0,1,Hd)[:,None,None]
    for x,c in((60,(232,178,86)),(150,(150,72,28)),(240,(44,30,214))):R.append(junta(camada(lambda d:d.rectangle((x,70,x+88,300),fill=255)),f32(c)*(1.12-.35*y),1))
    met=f32([120,116,112])*(1.35-1.5*np.abs(y-.30));R.append(junta(camada(lambda d:d.text((345,300),'M3',font=F,fill=255,anchor='ls')),np.clip(met,30,255)))
    R.append(junta(camada(lambda d:(d.rectangle((60,350,150,412),fill=255),d.text((180,412),'COMPETITION',font=F2,fill=255,anchor='ls'))),f32([244,243,240])*np.ones((Hd,Wd,3),f32),1));return R
def poe_emblema(o,M,t):
    B=M@np.array([[.52,0,215],[-.045,.52,590],[0,0,1.]])
    for k,c in enumerate(emblema()):
        u=lisa((t-(.03+.045*k))/.20)
        if u<=0:continue
        c=c.astype(f32)
        if k>=3:X=np.linspace(0,1,c.shape[1])[None,:,None];c=c*np.clip((u*1.25-X)/.12,0,1)
        q=(1-u);A=B@np.array([[1,0,(-130 if k<3 else 0)*q],[0,1,(-60 if k<3 else 0)*q],[0,0,1.]]);o=poe(o,np.clip(c*(1+.9*np.exp(-((t-.55)/.10-k*.35)**2)),0,255).astype(np.uint8),A,1400,u)
    return o
def S2(t):
    a=t-G(1);v=vista('S2',t);M,o=rua(v,t,'foto',.50);o=poe(o,corte('tres'),M,1080,1,1.0)
    for x,y in((212,1090),(452,1140)):o=brilho(o,pt(M,x,y),46,f=.65+.35*np.exp(-a/.12))
    o=varre(o,M,(a-.12)/.5,90);o=contorno(o,M,.08+a*.95,.08+.40*lisa(a/.35),1.1);return poe_emblema(o,M,a)
def S1(t):return plano('perto',vista('S1',t))
def risco(o,M,u):
    """dois riscos de luz que passam rente ao chão"""
    if not 0<u<1.3:return o
    c=np.zeros((H,W),f32);p=np.linspace(0,1,60)
    for a,b,d in(((-80,1230),(420,1420),(1180,1190)),((1160,1560),(620,1500),(-60,1700))):
        q=np.outer((1-p)**2,a)+np.outer(2*p*(1-p),b)+np.outer(p**2,d);q=np.stack([pt(M,*z) for z in q]);w=np.exp(-((p-u)/.17)**2)
        for k in range(59):cv2.line(c,tuple(np.int32(q[k])),tuple(np.int32(q[k+1])),float(w[k]),max(1,int(9/SUB*w[k])+1),cv2.LINE_AA)
    return o+(cv2.GaussianBlur(c,(0,0),3/SUB)*230+cv2.GaussianBlur(c,(0,0),22/SUB)*330)[...,None]*f32([1,.97,.93])
def S3(t):v=vista('S3',t);return risco(plano('frente',v),mat('frente',v),(t-G(2)+.02)/.42)
def S4(t):
    v=vista('S4',t);o=plano('frente',v);M=mat('frente',v);a=t-G(3)
    for x,y in((262,1010),(828,1010)):o=brilho(o,pt(M,x,y),60,f=.9*np.exp(-a/.10)+.15)
    return o
def S5(t):return plano('tras3',vista('S5',t))
LAN=np.array([(803,784),(815,797),(832,840),(846,890),(843,920),(826,936),(800,951),(755,968),(700,979),(640,989),(576,1002),(557,995),(540,968),(532,954),(552,953),(600,946),(650,933),(700,918),(745,909),(788,893),(801,880),(803,850),(804,810)],float)
@lru_cache(None)
def lan2():
    """contorno da lanterna, liso e um pouco aberto (a janela)"""
    m=np.zeros((1200,1600),np.uint8);cv2.fillPoly(m,[np.int32((LAN-[480,740])*4)],255);m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)));m=cv2.GaussianBlur(m,(0,0),14);c=max(cv2.findContours((m>127).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=len)[:,0];return c[::6]/4+[480,740]
def forma(pts,M):
    q=np.stack([M[0,0]*pts[:,0]+M[0,1]*pts[:,1]+M[0,2],M[1,0]*pts[:,0]+M[1,1]*pts[:,1]+M[1,2]],1);m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.int32(np.clip(q,-3e4,3e4)*16)],255,cv2.LINE_AA,4);return m.astype(f32)/255
def S6(t):
    tp,te=G(5),G(6);v=vista('S6',t)
    u=lisa((t-(tp-.20))/.46);v=v*(1-u)+np.array([706,925,L(3.05)+.10*(t-tp),-27-3*(t-tp)])*u
    q=max(0,(t-(te-.36))/.36);c=np.array([800,908]);v[:2]=v[:2]*(1-lisa(q*1.6))+c*lisa(q*1.6);v[2]+=6.2*q**3;v[3]+=-8*q*q;M=mat('lant',v);o=plano('lant',v)
    # apagada -> acende da esquerda pra direita na batida
    a=t-G(4);m=forma(LAN,M);X=np.linspace(0,1,W)[None];x0=pt(M,540,960)[0]/W;x1=pt(M,850,900)[0]/W
    if a<.6:k=np.clip((x0+(x1-x0)*(a/.34*1.2)-X)/.10,0,1).astype(f32);lit=.22+.95*k;o=o*(1-m[...,None])+o*(m*lit)[...,None]
    g=cv2.GaussianBlur(cv2.resize(m,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),26/SUB);o=o+cv2.resize(g,(W,H))[...,None]*f32([28,16,205])*(.55*lisa(a/.34)+.7*np.exp(-max(0,a-.34)/.12)*(a>.3))
    if t>tp-.10:
        ab=lisa((t-(tp-.10))/.20);J=lan2();j=forma(J,M);ang=np.radians(v[3]);yy,xx=np.mgrid[0:H,0:W].astype(f32);cc=pt(M,690,930);w=(xx-cc[0])*np.sin(-ang)+(yy-cc[1])*np.cos(ang);j=j*np.clip((ab*2-1)*520/SUB+w*-1+1,0,1) if ab<1 else j
        s=lisa((t-(te-.34))/.34);vi=np.array([545,1040,L(.80),-20])*(1-s)+vista('S7',max(t,te))*s;I=plano7(vi,cc if s<1 else None,s)
        b=cv2.GaussianBlur(j,(0,0),5/SUB);bor=np.clip(b*(1-j)*3,0,1);o=o*(1-.55*bor[...,None])
        sh=np.clip(cv2.GaussianBlur(j,(0,0),9/SUB)*1.25-.25,0,1);o=o*(1-j[...,None])+I*(j*(.55+.45*sh))[...,None]
    return o
def plano7(v,cc,s):
    M=mat('frente',v)
    if cc is not None:k=(1-s);M=np.array([[1,0,(cc[0]+30/SUB-W/2)*k],[0,1,(cc[1]-H/2)*k],[0,0,1.]])@M
    return desenha(chapa('frenteL'),M@np.array([[1,0,-420],[0,1,0],[0,0,1.]]),1500).astype(f32)
def dupla(t):
    """7,70: a câmera recua e aparece outro M3 na esquerda; 8,55: a traseira entra pela direita; 9,40: vai pra ela"""
    a=t-G(7);u=lisa((a+.20)/.42);v=vista('S7',min(t,G(7)));v=v*(1-u)+np.array([330,1010,L(1.03)+.06*max(0,a),0])*u
    r=lisa((t-(G(8)-.20))/.42);v=v+np.array([300,30,.32,0])*r;f=lisa((t-(G(9)-.20))/.40);v=v+np.array([560,0,.35,0])*f
    M=mat('frente',v);o=desenha(chapa('frenteL'),M@np.array([[1,0,-420],[0,1,0],[0,0,1.]]),1500).astype(f32)
    e=lisa((a+.14)/.34);X=M@T(-560+(1-e)*-620-130*r,72,1.42,0,(560,1262))
    if e>0:o=sombra(o,X,520,1258,390,26,.8);o=poe(o,corte('tres',None,True),X,1080)
    if r>0:
        d=1-r;q=lisa((t-(G(9)-.20))/.40);vt=vista('S9',max(t,G(9)));Z1=mat('tras',vt);Z0=M@T(690-60*max(0,t-G(8))+900*d,150,1.42,0,(560,1262));Z=Z0*(1-q)+Z1*q;o=sombra(o,Z,560,1262,400,30,.8*(1-q));o=poe(o,corte('tras'),Z,1080)
        if q>0:o=o*(1-q)+desenha(chapa('tras'),Z,1080).astype(f32)*q
    return o
def S9(t):return plano('tras',vista('S9',t))
ANEL=(1058,615,233,217)
def roda(v,giro,buraco,I):
    """a roda com o miolo girado (giro) e um buraco (0..1) por onde se vê I"""
    M=mat('roda',v);o=plano('roda',v);Y,X=np.mgrid[0:H,0:W].astype(f32);R=np.linalg.inv(M);x=(R[0,0]*X+R[0,1]*Y+R[0,2]-ANEL[0])/ANEL[2];y=(R[1,0]*X+R[1,1]*Y+R[1,2]-ANEL[1])/ANEL[3];d=np.sqrt(x*x+y*y);z=np.hypot(M[0,0],M[1,0])*ANEL[2]
    if abs(giro)>.05:
        K=np.array([[1,0,ANEL[0]-2],[0,1,ANEL[1]-6],[0,0,1.]])@np.diag([ANEL[2],ANEL[3],1.]);c,s=np.cos(np.radians(giro)),np.sin(np.radians(giro));Q=K@np.array([[c,-s,0],[s,c,0],[0,0,1.]])@np.linalg.inv(K);g=desenha(chapa('roda'),M@Q,1920).astype(f32);m=np.clip((.985-d)*z/3,0,1)[...,None];o=o*(1-m)+g*m
    if buraco>0:
        m=np.clip((buraco-d)*z+.5,0,1);b=np.clip(1-(buraco-d)*z/(26/SUB),0,1)*.6;o=o*(1-m[...,None])+I*(m*(1-b))[...,None]
    return o
def portal(t):
    a,b,c=G(10),G(11),G(11.5)
    u=lisa((t-(a-.24))/.62);sai=max(0,(t-(c-.30))/.36);v=np.array([1062,612-49*u,L(5.4)*(1-u)+L(1.86+.10*max(0,t-a))*u,0.]);v[2]+=1.55*min(1,sai)**2.6
    if t<G(10.5):
        fecha=lisa((t-(a+.12))/.30);I=desenha(chapa('tras'),np.array([[1,0,0],[0,1,0],[0,0,1.]])@menor(mat('tras',vista('S9',min(t,a))),1-.36*u,v),1080).astype(f32);return roda(v,-150*(1-lisa((t-a-.05)/.62)),1.02*(1-fecha),I)
    ab=lisa((t-(b-.12))/.30);k=lisa((t-(c-.30))/.36);I=desenha(chapa('emb'),menor(mat('emb',vemb(t)),.52+.48*k,v),1920).astype(f32);return roda(v,60*ab,1.02*ab,I)
def menor(M,s,v):
    p=pt(mat('roda',v),*ANEL[:2]);w=(1-s)/.36;q=np.array([W/2,H/2])*(1-min(1,w))+p*min(1,w);return np.array([[1,0,q[0]],[0,1,q[1]],[0,0,1.]])@np.diag([s,s,1.])@np.array([[1,0,-W/2],[0,1,-H/2],[0,0,1.]])@M
def vemb(t):a=t-G(11.5);return np.array([EMB[0],EMB[1]+110,L(1.80)+.9*lisa((a+.02)/.30)+.12*max(0,a),4*lisa(a/.4)])
def S11(t):return plano('emb',vemb(t))
def S12(t):
    v=vista('S12',t);o=plano('farol',v);M=mat('farol',v);a=t-G(12);o=o*(.62+.38*lisa(a/.12))
    for x,y in FAR:o=brilho(o,pt(M,x,y),150,f=1.5*np.exp(-a/.11)+.22)
    return o
FAR=((988,484),(1408,467))
def S13(t):return plano('lant',vista('S13',t))
def S14(t):a=t-G(14);return roda(vista('S14',t),-300*max(0,1-(a+.17)/.80)**2.4,0,0)
def S15(t):return plano('tras3',vista('S15',t))
def S16(t):
    a=t-G(16);v=vista('S16',t);k=np.exp(-a/.33);M,o=rua(v,t,'foto',.55*k,.75*k);o=poe(o,corte('tres'),M,1080,1,1.0*k+.03)
    for x,y in((212,1090),(452,1140)):o=brilho(o,pt(M,x,y),60,f=1.1*np.exp(-a/.30))
    return contorno(o,M,a*.5,40.,1.25*np.exp(-a/.42)*(1-lisa((a-.6)/.35)))
def cena(t):
    t=min(t,FIM-1e-4)
    if t<G(0):return S0(t)
    if t<G(1):return S1(t)
    if t<G(2):return S2(t)
    if t<G(3):return S3(t)
    if t<4.78:return S4(t)
    if t<G(4):return S5(t)
    if t<G(6):return S6(t)
    if t<G(7)-.20:return plano('frente',vista('S7',t))
    if t<G(9)+.20:return dupla(t)
    if t<G(10)-.24:return S9(t)
    if t<G(11.5)+.06:return portal(t)
    if t<G(12):return S11(t)
    if t<G(13):return S12(t)
    if t<G(14):return S13(t)
    if t<G(15):return S14(t)
    if t<G(16):return S15(t)
    return S16(t)
# onde a câmera corre: rastro de verdade (média de vários instantes). (ini, fim)
RAP=[(0,.66),(.50,.76),(.87,1.11),(1.23,1.47),(1.48,1.68),(G(0)-.2,G(0)+.22),(G(1)-.18,G(1)+.22),(G(2)-.16,G(2)+.22),(G(3)-.16,G(3)+.18),(G(4)-.17,G(4)+.22),(G(5)-.2,G(5)+.26),(G(6)-.3,G(6)+.02),(G(7)-.2,G(7)+.22),(G(8)-.2,G(8)+.22),(G(9)-.2,G(9)+.2),(G(10)-.24,G(10)+.62),(G(11)-.05,G(11.5)+.3),(G(14)-.15,G(14)+.6),(G(15)-.16,G(15)+.24)]
CORTES=[G(k) for k in(0,1,2,3,4,6,12,13,14,15,16)]+[4.78]
def frame(f):
    t=f/FPS;n=1
    if any(a<=t<=b for a,b in RAP):n=6 if SUB>1 else 18
    if n==1:return cena(t)
    fim=t+1.15/FPS
    for c in CORTES:
        if t<c<=fim:fim=c-1e-4
    return sum(cena(t+(fim-t)*j/n) for j in range(n))/n
X_,Y_=np.meshgrid(np.linspace(-1,1,W),np.linspace(-1,1,H));VI=(1-.26*np.clip((X_**2+Y_**2)/2,0,1)**1.3).astype(f32)[...,None];GR=np.random.default_rng(5).normal(0,1.4,(6,H,W,1)).astype(f32)
def tom(o,f):
    x=np.clip(o,0,None)/255;x=np.where(x>.82,.82+.18*(1-np.exp(-(x-.82)/.18)),x).astype(f32);x=x*VI
    if SUB==1:x=x+.25*(x-cv2.GaussianBlur(x,(0,0),1.3))
    return np.clip(x*255+GR[f%6]+.5,0,255).astype(np.uint8)
if __name__=='__main__':
    a,b,p=map(int,sys.argv[1:4]);os.makedirs(OUT,exist_ok=True)
    for f in range(a,min(b,N),p):cv2.imwrite(f'{OUT}/{f:05d}.png',tom(frame(f),f),[cv2.IMWRITE_PNG_COMPRESSION,1])
