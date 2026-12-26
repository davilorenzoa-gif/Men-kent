"""5 carros 2.0 · tudo em vídeo. Cada clipe fica preso no carro pelo rastro (clipes.py), então o buraco da roda e do farol anda junto com a filmagem.
LISTA="10 20" SAIDA=q SUB=2 python3 edit_video.py   |   tudo: blocos.sh com EDIT=edit_video.py"""
import cv2,numpy as np,os,sys
from functools import lru_cache
sys.path.insert(0,os.path.dirname(os.path.realpath(__file__)))
from clipes import CL,FURO,B0,DB,b,tempo
cv2.setNumThreads(1);f32=np.float32;W,H=1080,1920;FPS=60;SUB=int(os.environ.get('SUB',1));FIM=b(32);CHD=os.environ.get('CHASSI','../g/b')
cl=lambda x:min(1.,max(0.,x))
def S(t,c,l,p=2.6):
    x=cl((t-c)/l+.5);return .5*(2*x)**p if x<.5 else 1-.5*(2-2*x)**p
def sai(t,c,l):x=cl((t-c)/l);return 1-(1-x)**3
def entra(t,c,l):x=cl((t-c)/l);return x**3
mix=lambda a,b_,k:a+(b_-a)*k
lg=lambda a,c,k:float(np.exp(mix(np.log(a),np.log(c),k)))
def M(px,py,X,Y,s,r=0):
    c,d=np.cos(np.radians(r))*s,np.sin(np.radians(r))*s;return np.array([[c,-d,X-c*px+d*py],[d,c,Y-d*px-c*py],[0,0,1.]])
cam=lambda z=1,r=0,X=540,Y=960,cx=540,cy=960:M(cx,cy,X,Y,z,r)
TQ=[0]                                                        # quadro de saída do momento
def nq(k):t0,t1=CL[k][4:6];return int(min(max(TQ[0],int(t0*60)),min(760,int(t1*60))))
@lru_cache(5)
def _im(k,c):return cv2.imread(f'v/{k}/{c}.jpg')
@lru_cache(5)
def _im2(k,c):return cv2.resize(_im(k,c),None,fx=.5,fy=.5,interpolation=3)
@lru_cache(6)
def _pm(k,c):
    m=cv2.imread(f'v/{k}/{c}_m.png',0).astype(f32)/255;m=np.clip((m-.10)/.80,0,1);n,l,s,_=cv2.connectedComponentsWithStats((m>.4).astype(np.uint8))
    if n>2:m=m*(cv2.GaussianBlur((l==1+np.argmax(s[1:,4])).astype(f32),(0,0),3)>.03)
    m=cv2.GaussianBlur(np.minimum(m,cv2.erode(m,np.ones((3,3)))*1.15).clip(0,1),(0,0),.8)
    m=cv2.resize(m,(_im(k,c).shape[1],_im(k,c).shape[0]),interpolation=1)
    return np.dstack([_im(k,c)*m[...,None],m*255]).clip(0,255).astype(np.uint8)
@lru_cache(None)
def _T(k):z=np.load(f"v/{k.replace('pretof','preto')}_t.npz");return z['i'],z['T']
def rastro(k,c=None):
    """referência -> quadro deste instante"""
    c=nq(k) if c is None else c;_,a,z,st,t0,_,f0,v,_=CL[k];f=tempo(k,c/60);i,T=_T(k);f=min(max(f,i[0]),i[-1]);j=min(int(f-i[0]),len(i)-2);w=f-i[0]-j;return T[j]*(1-w)+T[j+1]*w
def simi(T,p):
    q=T@[p[0],p[1],1];A=T[:2,:2];u,_,vt=np.linalg.svd(A);R=u@vt;return q[0],q[1],np.sqrt(abs(np.linalg.det(A))),np.degrees(np.arctan2(R[1,0],R[0,0]))
C=dict(preto=(565,1330,1.42,1090),roxo=(545,960,1.04,980),branco=(600,1010,1.30,1000),azul=(545,1150,1.16,1010),laranja=(462,1050,1.45,990),roda=(546,1172,1.25,960),azulp=(700,985,1.42,960),farol=(385,945,.6,960),branco2=(505,1010,1.24,980),branco3=(560,1010,1.08,960))
C['pretof']=C['preto'];FU=np.eye(3)
def preso(k,X=None,Y=None,s=None,r=0):
    """matriz quadro -> tela com o carro travado"""
    x,y,S0,Y0=C[k];px,py,sf,rf=simi(rastro(k),(x,y))
    if k[:5]=='preto':sf,rf=sf**.35,0                              # esse vem crescendo pra cima da câmera
    return M(px,py,540 if X is None else X,Y0 if Y is None else Y,(s or S0)/sf,r-rf)
def mescla(A,B,k,p):
    """vai de uma pose a outra passando o ponto p em linha reta"""
    d=lambda m:(np.sqrt(np.linalg.det(m[:2,:2])),np.degrees(np.arctan2(m[1,0],m[0,0])),*(m@[p[0],p[1],1])[:2]);a,c=d(A),d(B);return M(p[0],p[1],mix(a[2],c[2],k),mix(a[3],c[3],k),lg(a[0],c[0],k),mix(a[1],c[1],k))
DER=[np.eye(3)]
VIRA=[0]+[b(k) for k in(4,6,7,8,10,12,14,15,16,18,20,22,23,24,26,28)]
def deriva(t):
    """entre uma transição e outra a câmera continua chegando; ela volta escondida no movimento seguinte"""
    i=max(k for k,c in enumerate(VIRA) if t>=c);r=lambda j,t:((t-VIRA[j])*(.04,.10)[j] if j<2 else (t-VIRA[j])*.165,(t-VIRA[j])*(2.2 if j%2 else -2.2)*(.4 if j<2 else 1)) if j>=0 else (0,0)
    if i<4:z,g=r(i,t)
    else:
        n=i+1 if i+1<len(VIRA) else i;z,g=r(i,t);l=.44;k0=S(t,VIRA[i],l,2);p=r(i-1,t) if i>4 else (r(3,t) if False else (0,0))
        if i>4:z,g=mix(p[0],z,k0),mix(p[1],g,k0)
        if n>i:k1=S(t,VIRA[n],l,2);q=r(n,t);z,g=mix(z,q[0],k1),mix(g,q[1],k1)
    f=1-S(t,b(29),.5,2);return M(540,960,540,960,1.012+z*f,g*f)
def placa(k,A):
    c=nq(k);im=_im(k,c);q=im.shape[1]/W;m=DER[0]@A;s=np.hypot(m[0,0],m[1,0])/q
    if s<.55:im=_im2(k,c);q/=2
    return cv2.warpAffine(im,(m@np.diag([1/q,1/q,1]))[:2],(W,H),flags=1 if s<1.3 else 2,borderMode=cv2.BORDER_REFLECT_101).astype(f32).clip(0,255)
def K(im):return np.diag([W/im.shape[1],W/im.shape[1],1.])
def cola(o,im,A,op=1.,luz=1.):
    s=np.sqrt(abs(np.linalg.det(A[:2,:2])));A=DER[0]@A
    if s<.5:
        n=2 if s>.25 else 4;im=cv2.resize(im,None,fx=1/n,fy=1/n,interpolation=3);A=A@np.diag([n,n,1.])
    h,w=im.shape[:2];p=(A@np.array([[0,w,w,0],[0,0,h,h],[1,1,1,1.]]))[:2];x0,y0=np.maximum(np.floor(p.min(1)).astype(int),0);x1,y1=np.minimum(np.ceil(p.max(1)).astype(int),(W,H))
    if x1<=x0 or y1<=y0 or op<=0:return o
    m=np.array([[1,0,-x0],[0,1,-y0],[0,0,1.]])@A;c=cv2.warpAffine(im,m[:2],(int(x1-x0),int(y1-y0)),flags=1).astype(f32);r=o[y0:y1,x0:x1];o[y0:y1,x0:x1]=r*(1-c[...,3:]/255*op)+c[...,:3]*op*luz;return o
def aura_de(a):
    h,w=a.shape;s=270/w;a=cv2.resize(a,None,fx=s,fy=s,interpolation=3);a=cv2.copyMakeBorder(a,60,60,60,60,0).astype(f32);return (cv2.GaussianBlur(a,(0,0),3)*.75+cv2.GaussianBlur(a,(0,0),9)*.55).clip(0,255),1/s
@lru_cache(8)
def aura(k,c):g,e=aura_de(_pm(k,c)[...,3]);return g,e*W/_pm(k,c).shape[1]
@lru_cache(None)
def auraF(n):return aura_de(FX(n)[...,3])
def luzir(o,gk,A,c,f):
    g,k=gk
    if f<=0:return o
    m=DER[0]@A@np.array([[k,0,-60*k],[0,k,-60*k],[0,0,1.]]);x=cv2.warpAffine(g,m[:2],(W,H),flags=1);return o+(255-o).clip(0)*(x/255*f)[...,None]*(f32(c)/255)
def sombra(o,gk,A,f):
    g,k=gk
    if f<.01:return o
    m=DER[0]@A@np.array([[k,0,-60*k],[0,k,-60*k],[0,0,1.]]);return o*(1-(cv2.warpAffine(g,m[:2],(W,H),flags=1)/255*f)[...,None])
# ---------- buracos que acompanham a filmagem
def furo(k,A,folga=1.,qual=None):
    p=FURO[qual or k];c=p.mean(0);p=(p-c)*folga+c;p=(DER[0]@A@rastro(k)@np.c_[p,np.ones(len(p))].T)[:2].T;z=np.zeros((H,W),np.uint8);cv2.fillPoly(z,[np.int32(np.round(p.clip(-9000,9000)*16))],255,cv2.LINE_AA,4);return cv2.GaussianBlur(z,(0,0),.9).astype(f32)[...,None]/255
def fundo_janela(f_,m):
    p=cv2.GaussianBlur(cv2.resize(m,(270,480),interpolation=3),(0,0),9);p=cv2.resize(np.clip((p-.45)/.5,0,1),(W,H),interpolation=1)[...,None];return f_*(.50+.50*p)
def dentro(k,A,f_):m=furo(k,A);return placa(k,A)*(1-m)+fundo_janela(f_,m)*m
def poepeca(o,k,A,s=1,op=1.,r=0):
    """a roda filmada, encolhida no próprio centro"""
    c=rastro(k)@[*FURO[k].mean(0),1];B=A@M(c[0],c[1],c[0],c[1],s,r)
    if op<=0:return o
    m=furo(k,B)*op;return o*(1-m)+placa(k,B)*m if m.max()>0 else o
def corre(o,k,A,c):
    """o farol de verdade volta, varrendo de um lado pro outro"""
    p=(DER[0]@A@rastro(k)@np.c_[FURO[k],np.ones(len(FURO[k]))].T)[:2];x0,x1=p[0].min(),p[0].max();w=x1-x0;x=np.arange(W,dtype=f32);g=np.clip((x-(x1-w*1.15*c))/(w*.12),0,1)[None,:,None];m=furo(k,A,1.02)*g;return o*(1-m)+placa(k,A)*m
# ---------- fixos: letreiro, chassi e peças
@lru_cache(None)
def FX(n):
    if n=='txt':return texto()
    if n[:2]=='ch':return np.load(f'{CHD}/{n}.npy')
@lru_cache(None)
def texto():
    from PIL import Image,ImageDraw,ImageFont
    F=ImageFont.truetype(os.environ.get('FONTE','../g/fonte.ttf'),300);w=1700;im=Image.new('L',(w,520),0);d=ImageDraw.Draw(im);T=os.environ.get('NOME','DAVI.FX');bb=d.textbbox((0,0),T,font=F);d.text(((w-bb[2]+bb[0])/2-bb[0],60-bb[1]),T,255,font=F);a=np.array(im)
    y,x=np.mgrid[0:520,0:w].astype(f32);a=cv2.remap(a,x,(y+55*((x-w/2)/(w/2))**2-30).astype(f32),1);o=np.zeros((520,w,4),f32)
    for k in range(46,-1,-1):
        m=cv2.warpAffine(a,M(w/2,-500,w/2,-500+k*1.35,1-.0006*k)[:2],(w,520)).astype(f32)[...,None]/255;c=f32([62,60,58])*(1-.55*k/46)+18
        if k==0:g=np.linspace(255,176,520)[:,None,None]*f32([1,.995,.985]);e=(cv2.GaussianBlur(a,(0,0),2).astype(f32)-cv2.GaussianBlur(np.roll(a,4,0),(0,0),2))[...,None];c=np.clip(g+e*.25,0,255)
        o[...,:3]=o[...,:3]*(1-m)+c*m;o[...,3:]=np.maximum(o[...,3:],m*255)
    return o.clip(0,255).astype(np.uint8)
@lru_cache(None)
def GR():Y,X=np.mgrid[0:H,0:W].astype(f32);return Y,X
# ---------- os cinco, andando
COR=dict(branco=(255,250,245),laranja=(70,130,255),azul=(255,190,110),roxo=(255,110,150))
FL=[0,b(4),b(6),b(7),b(8)];ATOR=['preto','roxo','branco','azul','laranja']
ALTO=dict(branco=(222,440,-9),azul=(540,400,0),laranja=(858,440,9))
LARG=dict(branco=700,azul=800,laranja=660,roxo=1040);MEIO=dict(branco=(600,1012),azul=(560,1150),laranja=(462,1050),roxo=(540,900))
def voa(o,n,x,y,w,r,f=1.):
    A=preso(n,x,y,w/LARG[n],r);cx,cy=MEIO[n];X,Y,*_=C[n];A=M(0,0,(X-cx)*w/LARG[n],(Y-cy)*w/LARG[n],1)@A;o=luzir(o,aura(n,nq(n)),A,COR[n],.62*f);p=_pm(n,nq(n));return cola(o,p,A@K(p))
def cresce(o,n,t,c,x,y,w,d=.16):
    k=entra(t,c-d,d);A=preso(n,x,y,w/LARG[n]);B=preso(n);p=(rastro(n)@[*C[n][:2],1])[:2];A=mescla(A,B,k,p);o=luzir(o,aura(n,nq(n)),A,COR[n],.62*(1-k));p=_pm(n,nq(n));return cola(o,p,A@K(p))
def frente(t):
    i=max(k for k in range(5) if t>=FL[k]);n=ATOR[i];u=t-FL[i];ate=FL[i+1]-t if i<4 else 9
    if i==0:v=1-sai(u,0,.36);A=cam(1+.22*v+.03*u,0,540,960+70*v)@preso(n)
    else:A=cam((1.13-.13*sai(u,0,.42)+.02*u)*(1+.10*entra(-ate,-.12,.12)))@preso(n)
    o=placa(n,A);POP=[.81,1.01,1.20,1.385]
    if i==0:
        for n2,c in zip(('branco','azul','laranja'),POP):
            if t>c-.02:k=sai(t,c-.02,.20);x,y,r=ALTO[n2];over=np.sin(np.pi*cl((t-c-.02)/.34))*.10;o=voa(o,n2,mix(540,x,k),mix(1040,y,k),290*(.12+.88*k)*(1+over),r*k-8*(1-k),k)
        c=POP[3]
        if t>c-.02:k=sai(t,c-.02,.14);o=cresce(o,'roxo',t,b(4),540,mix(1100,1560,k),300*(.12+.88*k),.09)
    if i==1:
        k=S(t,b(5),.26);x,y,r=ALTO['azul'];o=voa(o,'azul',x,mix(y,1560,k),290*(1+.18*np.sin(np.pi*k)),0)
        k=S(t,2.185,.24);x,y,r=ALTO['laranja'];o=voa(o,'laranja',mix(x,540,k),mix(y,330,k)-50*np.sin(np.pi*k),290,r*(1-k))
        x,y,r=ALTO['branco'];X=mix(x,540,k);o=cresce(o,'branco',t,b(6),X,mix(y,560,k),mix(290,360,k),.13) if k>=1 else voa(o,'branco',X,mix(y,560,k),mix(290,360,k),r*(1-k))
    if i==2:o=voa(o,'laranja',540,330,290,0);o=cresce(o,'azul',t,b(7),540,1560,290,.17)
    if i==3:o=cresce(o,'laranja',t,b(8),540,330,290,.17)
    f=np.exp(-u/(.085 if i==0 else .06)) if u<.5 else 0;return o+(255-o)*min(1,(.80 if i==0 else .80)*f)
# ---------- cena dentro de cena
def lar_roda(t):
    k1=S(t,b(10)-.055,.62,3.2);k2=S(t,b(12),.56,3.0);ang=mix(mix(0,-17,k1),0,k2);z=mix(1,.70,k1)*mix(1,.42,k2)*(1+.012*(t-b(8)))
    if t<b(10)-.37:return frente(t)
    o=cam(z,ang,540,mix(C['laranja'][3],960,k1),540,C['laranja'][3])@preso('laranja');o=placa('laranja',o) if k2<.999 else None
    s=lg(lg(8.5,2.5,k1),1,k2);A=cam(s,mix(ang,0,k2))@preso('roda');r=mix(.21*S(t,b(10)-.05,.5),1,k2);o=dentro('roda',A,o) if o is not None else placa('roda',A)
    return poepeca(o,'roda',A,r) if .01<r<.999 else o
def roda_azul(t):
    if t<b(14)-.26:return placa('roda',cam(1+.02*(t-b(12)))@preso('roda')) if t>b(12)+.28 else lar_roda(t)
    k1=S(t,b(14),.50,3.0);k2=S(t,b(15),.42,2.8);k3=S(t,b(16),.40,3.0);s=lg(lg(lg(1.012,1.95,k1),2.75,k2),10,k3);an=mix(mix(mix(0,-24,k1),30,k2),0,k3);iz=lg(lg(lg(.36,.52,k1),.86,k2),1,k3)*(1+.05*sai(t,b(16)+.2,.6))
    o=placa('azulp',cam(iz,an)@preso('azulp'));A=cam(s,an*(1-.25*k2))@preso('roda')
    if k3<.98:o=dentro('roda',A,o)
    r=mix(1,.45,k1)*(1-k2);return poepeca(o,'roda',A,r,op=cl((1-k2)*2.2)) if r>.02 else o
def pisca(o,A,t):
    """o farol apaga e volta com um golpe de luz"""
    ap=S(t,6.70,.10,2)-S(t,6.93,.06,2);ac=np.exp(-((t-6.95)/.10)) if t>6.95 else 0
    if ap<.01 and ac<.02:return o
    c=(DER[0]@A@rastro('azulp')@[697,1000,1])[:2];s=np.hypot(A[0,0],A[1,0]);Y,X=GR();d=np.hypot(X-c[0],Y-c[1])/s;m=np.exp(-(d/95)**4);l=np.clip((o.min(2)-90)/90,0,1)
    o=o*(1-ap*.86*(m*l))[...,None];g=np.exp(-(d/60)**2)*.9+np.exp(-(d/210)**2)*.55+np.exp(-(abs(Y-c[1])/s/7)**2)*np.exp(-(abs(X-c[0])/s/380)**2)*.6;return o+(255-o)*(np.clip(g*ac,0,1)[...,None]*f32([1,.97,.9]))
livre=lambda z=1.:cam(1.05*z)
def azul_farol(t):
    k=S(t,b(18),.54,3.0);k2=S(t,b(20),.60,3.0);iz=lg(lg(1+.05*sai(t,b(16)+.2,.6),.62,k),.40,k2);an=mix(mix(0,14,k),0,k2);A=cam(iz,an)@preso('azulp')
    if t<b(18)-.28:return pisca(placa('azulp',A),A,t)
    p=(rastro('farol')@[*C['farol'][:2],1])[:2];G_=mescla(cam(lg(26,2.75,k),mix(74,52,k))@preso('farol'),livre(),k2,p)
    if k2>.999:o=placa('farol',G_)
    else:o=placa('azulp',A);o=pisca(o,A,t);o=dentro('farol',G_,o)
    c=S(t,b(20)+.13,.34,2);return corre(o,'farol',G_,c) if 0<c<.999 else (placa('farol',G_) if c>=.999 else o)
def branco(t,A):
    o=placa('branco2',A);T=FX('txt');return cola(o,T,A@rastro('branco2')@M(T.shape[1]/2,150,500,1262,.58,-1))
def farol_branco(t):
    k=S(t,b(22),.46,3.0);k2=S(t,b(23),.38,2.8);k3=S(t,b(24),.42,3.0)
    if k<=0:return placa('farol',livre())
    p=(rastro('farol')@[*C['farol'][:2],1])[:2];L=cam(lg(lg(1.95,4.3,k2),17,k3),mix(mix(-26,-34,k2),-12,k3))@preso('farol');G_=mescla(livre(),L,k,p)
    iz=lg(lg(lg(.42,.52,k),.86,k2),1,k3);ir=mix(mix(mix(0,-20,k),17,k2),0,k3);o=branco(t,cam(iz,ir)@preso('branco2'))
    if k3<.99:
        o=dentro('farol',G_,o);c=1-cl(k*2.2)
        if c>0:o=corre(o,'farol',G_,c)
    return o
CH=dict(base=(0,330),gaiola=(0,-760),meio=(0,-215));CHS=.50
def chassi(o,t,junta,esc=1.,onde=(540,1390),f=.5,op=1.,rot=0.,luz=1.05):
    for n,c in(('gaiola',b(27)),('meio',10.905),('base',10.515)):
        if t<c-.02 or op<=0:continue
        k=sai(t,c-.02,.17);dx,dy=CH[n];x,y=onde[0]+dx*(1-junta),onde[1]+dy*(1-junta);de=dict(base=200,gaiola=-160,meio=0)[n]*(1-k);q=mix(.25,1,k)*(1+.10*np.sin(np.pi*cl((t-c)/.26)))*CHS*esc
        A=M(705,680,x-(260*(1-k) if n=='meio' else 0),y+de,q,rot+(-16 if n=='meio' else 0)*(1-k));g=auraF('ch_'+n);o=sombra(o,g,A,.62*k*junta*op);o=luzir(o,g,A,(255,250,245),.42*k*f*2*(1-.75*junta)*op);o=cola(o,FX('ch_'+n),A,cl(k*3)*op,luz)
    return o
quina=lambda t:cam(1+.05*cl((t-b(27))/.8),-2)@preso('branco3')
@lru_cache(None)
def RUI():r=cv2.GaussianBlur(np.random.default_rng(5).normal(0,1,(480,270)).astype(f32),(0,0),22);r=(r-r.min())/np.ptp(r);r=cv2.resize(r,(W,H),interpolation=2);Y,X=GR();return r*.7+.6*np.hypot(X-540,(Y-960)*.7)/1200
# ---------- a SVJ montada com a própria filmagem do túnel
def pose_tunel(t):
    z,r,dy=1.50,-5.,-60.
    for c,z1,r1,d1 in((b(29),1.42,4.,-20.),(b(30),1.33,-3.,20.),(b(31),1.22,0.,70.)):k=S(t,c,.34,2.6);z,r,dy=mix(z,z1,k),mix(r,r1,k),mix(dy,d1,k)
    return cam(z,r,540,960+dy)@preso('pretof')
PCS=dict(capo=[(392,1286),(520,1296),(690,1300),(800,1320),(850,1396),(760,1400),(640,1398),(570,1372),(480,1335),(395,1330)],teto=[(150,1050),(980,1050),(980,1330),(800,1320),(690,1300),(520,1296),(392,1286),(392,1470),(150,1470)])
@lru_cache(8)
def pecas(c):
    im=_im('pretof',c);h,w=im.shape[:2];e=w/W;T=np.diag([e,e,1])@rastro('pretof',c);m=np.clip((cv2.imread(f'v/pretof/{c}_m.png',0).astype(f32)/255-.10)/.75,0,1);m=cv2.resize(cv2.GaussianBlur(m,(0,0),.8),(w,h),interpolation=1);z=np.zeros((h,w),np.uint8)
    for n,v in(('capo',1),('teto',2)):p=np.c_[np.array(PCS[n],float),np.ones(len(PCS[n]))];cv2.fillPoly(z,[np.int32((T@p.T)[:2].T)],v)
    D={}
    for n,v in(('frente',0),('teto',2),('capo',1)):
        a=m*cv2.GaussianBlur((z==v).astype(f32),(0,0),1.3);D[n]=np.dstack([im*a[...,None],a*255]).clip(0,255).astype(np.uint8)
    D['luz']={n:(lambda g,e2:(g,e2/e))(*aura_de(D[n][...,3])) for n in('frente','teto','capo')};return D
def limpa(A):
    c=nq('pretof');im=_limpa(c);return cv2.warpAffine(im,(DER[0]@A@K(im))[:2],(W,H),flags=1,borderMode=cv2.BORDER_REFLECT_101).astype(f32)
@lru_cache(3)
def _limpa(c):return cv2.imread(f'v/pretof/{c}_f.jpg')
CHP=(552,1352);CHT=.285
def lugar(t):
    """onde o chassi encaixa na pista"""
    B=pose_tunel(t);return simi(B@rastro('pretof'),CHP)
VEM=dict(frente=(b(29),60,900,2.1,-14),teto=(b(30),-160,-1050,1.9,16),capo=(b(31),120,-500,3.6,-24))
def tunel(t,A=None,ch=True):
    B=pose_tunel(t);A=B if A is None else A@B;c=nq('pretof');cheio=cl((t-b(31)-.10)/.12)
    if cheio>=1:o=placa('pretof',A)
    else:
        o=limpa(A);some=1-cl((t-b(31)-.02)/.08)
        if ch:x,y,s_,r=lugar(t);o=chassi(o,t,1,s_*CHT/CHS,(x,y),op=some,rot=r,luz=.92)
        if t>b(29)-.3:
            D=pecas(c)
            for n,(q,dx,dy,z,r) in VEM.items():
                k=S(t,q-.015,.30,3.0)
                if k<=.002:continue
                p=(A@rastro('pretof')@[*CHP,1])[:2];X=M(p[0],p[1],p[0]+dx*(1-k),p[1]+dy*(1-k),lg(z,1,k),r*(1-k))@A;g=np.exp(-max(0,t-q)/.10)*k;o=luzir(o,D['luz'][n],X,(255,245,235),.75*g);o=cola(o,D[n],X@K(D[n]),cl(k*4),1+.7*g+.25*(1-cheio))
        if cheio>0:o=o*(1-cheio)+placa('pretof',A)*cheio
    v=t-b(31)
    if v>0:                                                  # o farol acende quando fecha
        g=np.exp(-v/.13);Y,X=GR();L=0
        for q in((388,1330),(700,1352)):x,y=(DER[0]@A@rastro('pretof')@[*q,1])[:2];d=np.hypot(X-x,Y-y);L=L+np.exp(-(d/70)**2)*.8+np.exp(-(d/260)**2)*.40+np.exp(-(abs(Y-y)/9)**2)*np.exp(-(abs(X-x)/520)**2)*.6
        o=o+(255-o)*(np.clip(L*g,0,1)[...,None]*f32([1,.97,.92]))
    return o
def branco_chassi(t):
    k=S(t,b(26),.46,3.0);A=cam((1+.045*sai(t,b(24)+.2,.6))*mix(1,1.95,k),mix(0,-19,k),mix(540,260,k),mix(960,1010,k))@preso('branco2');u=cl((t-b(27)+.04)/.30);d=S(t,b(28),.52,3.0);o=None
    if d<.999:
        if u<1:
            o=branco(t,A)
            if k>.02:l=cv2.resize(cv2.GaussianBlur(cv2.resize(o,(270,480),interpolation=3),(0,0),.4+4.2*k),(W,H),interpolation=1);w=cl(k/.25);o=(o*(1-w)+l*w)*(1-.30*k)
        if u>0:
            Q=quina(t);G=Q
            if d>.0005:p=(rastro('branco3')@[709,1059,1])[:2];h=Q@[*p,1];G=mescla(Q,M(p[0],p[1],540,960,13,24),d,p)
            p_=placa('branco3',G)
            if d>.0005:
                m=furo('branco3',G,cl(d/.05),'sroda');I=tunel(t,cam(lg(.42,1,d),24*(1-d)),ch=False);p_=p_*(1-m)+fundo_janela(I,m)*m
            if u>=1:o=p_
            else:m=np.clip((u*1.5-RUI())/.18,0,1)[...,None];o=o*(1-m)+p_*m
        if k>0 and u<1:E=np.array([[1,0,mix(1250,0,k)],[0,1,mix(60,0,k)],[0,0,1.]])@cam(1,mix(10,0,k))@quina(t);p=_pm('branco3',nq('branco3'));o=cola(o,p,E@K(p))
    else:o=tunel(t,ch=False)
    if t>10.4:
        j=S(t,b(28)-.03,.24,2.6);e=S(t,b(28)+.02,.46,2.6);x,y,s_,r=lugar(max(t,CL['pretof'][4]+.01));o=chassi(o,t,j,lg(1,s_*CHT/CHS,e),(mix(540,x,e),mix(1390,y,e)),rot=r*e,luz=mix(1.05,.92,e))
    v=t-b(28);f=.35*np.exp(-abs(v)/.05);return o+(255-o)*f if f>.01 else o
def cena(t):
    t=min(max(t,0),FIM-1e-4);DER[0]=deriva(t)
    for a,f in((b(28)+.29,tunel),(b(25),branco_chassi),(b(21),farol_branco),(b(17),azul_farol),(b(13),roda_azul),(b(9),lar_roda)):
        if t>=a:return f(t)
    return frente(t)
def final(o,f):
    Y,X=GR();o=o*(1.04-.22*(((X-540)/540)**2*.35+((Y-960)/960)**2*.65))[...,None];r=np.random.default_rng(f).normal(0,1.1,(H,W,1)).astype(f32);return np.clip(o+r+.5,0,255).astype(np.uint8)
RAP=[(c-.30,c+.34) for c in(b(10),b(12),b(14),b(15),b(16),b(18),b(20),b(22),b(23),b(24),b(26),b(28))]+[(b(27)-.05,b(27)+.3),(0,.3)]
FINO=[(c-.02,c+.16) for c in(.81,1.01,1.20,1.385)]+[(b(4)-.10,b(4)),(b(6)-.15,b(6)),(b(7)-.18,b(7)),(b(8)-.18,b(8)),(1.87,2.33),(10.49,10.66),(b(27)-.02,b(27)+.14),(10.88,11.04),(b(28)-.14,b(28)+.2)]+[(c-.17,c+.15) for c in(b(29),b(30),b(31))]   # aqui o rastro precisa ser liso
def frame(f):
    TQ[0]=f;t=f/FPS;r=any(a<=t<=c for a,c in RAP);p=any(a<=t<=c for a,c in FINO);n=(6 if p else 4 if r else 1) if SUB>1 else (40 if p else 26 if r else 3);d=.95/FPS;d=min([d]+[c-t-1e-4 for c in FL[1:] if t<c<t+d]);return sum(cena(t+d*j/n) for j in range(n))/n
if __name__=='__main__':
    O=os.environ.get('SAIDA','out');os.makedirs(O,exist_ok=True)
    for f in map(int,os.environ['LISTA'].split()):cv2.imwrite(f'{O}/{f:05d}.png',final(frame(f),f),[16,1])
