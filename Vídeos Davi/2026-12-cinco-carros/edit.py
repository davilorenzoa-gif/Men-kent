"""5 carros · refeito igual à referência (@quentin.fx1): recortes que pulam, clarão, próxima cena dentro da roda e do farol, chassi montando, loop.
LISTA="10 20" SAIDA=q SUB=2 python3 edit.py   |   tudo: blocos.sh"""
import cv2,numpy as np,os
from functools import lru_cache
cv2.setNumThreads(1);f32=np.float32;W,H=1080,1920;FPS=60;SUB=int(os.environ.get('SUB',1));PAD=1700
B0,DB=.006,.39632;b=lambda k:B0+DB*k                          # grade medida no bumbo
FIM=b(32);N=int(round(FIM*FPS))
cl=lambda x:min(1.,max(0.,x))
def S(t,c,l,p=2.6):
    """vai de 0 a 1 com a velocidade máxima exatamente na batida c"""
    x=cl((t-c)/l+.5);return .5*(2*x)**p if x<.5 else 1-.5*(2-2*x)**p
def sai(t,c,l):x=cl((t-c)/l);return 1-(1-x)**3
def entra(t,c,l):x=cl((t-c)/l);return x**3
mix=lambda a,b_,k:a+(b_-a)*k
DER=[np.eye(3)]                                               # deriva de câmera: fecha 8 voltas exatas, emenda no loop
@lru_cache(None)
def I(n):return np.load(f'b/{n}.npy',mmap_mode=None)
Q=dict(pretoF=.55,verdeF=.75,vermF=.75,brancoF=.75,azulF=.75)
C=dict(pretoF=(1305,850,.405),verdeF=(1275,1010,.60),vermF=(1400,935,.575),brancoF=(1280,1000,.62),azulF=(1220,930,.52),azulR=(686,1239,1.24),vermQ=(1400,1080,.92),verdeQ2=(1165,1205,.95),brancoQ=(1150,1200,.80),pretoC=(330,390,1.9))
def M(px,py,X,Y,s,r=0):
    c,d=np.cos(np.radians(r))*s,np.sin(np.radians(r))*s;return np.array([[c,-d,X-c*px+d*py],[d,c,Y-d*px-c*py],[0,0,1.]])
def cam(z=1,r=0,X=540,Y=960,cx=540,cy=960):return M(cx,cy,X,Y,z,r)
def base(k,X=540,Y=930):x,y,s=C[k];return M(x,y,X,Y,s)
def placa(k,A,borda=cv2.BORDER_REPLICATE):
    q=Q.get(k,1);K=np.array([[1/q,0,0],[0,1/q,-PAD],[0,0,1.]]);m=(DER[0]@A@K)[:2];im=I(k);s=np.hypot(m[0,0],m[1,0])
    if s<.42:im=I2(k);m=m@np.diag([2,2,1.])
    return cv2.warpAffine(im,m.astype(np.float64),(W,H),flags=1,borderMode=borda).astype(f32)
@lru_cache(None)
def I2(n):return cv2.resize(I(n),None,fx=.5,fy=.5,interpolation=3)
@lru_cache(None)
def pir(n):
    L=[I(n)]
    while min(L[-1].shape[:2])>60:L.append(cv2.resize(L[-1],None,fx=.5,fy=.5,interpolation=3))
    return L
def cola(o,n,A,op=1.,luz=1.):
    """recorte com alfa (pré-multiplicado), só na área que ele ocupa"""
    A=DER[0]@A;L=pir(n);s=np.sqrt(abs(np.linalg.det(A[:2,:2])));k=0
    while s*2**k<.5 and k<len(L)-1:k+=1
    im=L[k];m=A@np.diag([2.**k,2.**k,1]);h,w=im.shape[:2];p=(m@np.array([[0,w,w,0],[0,0,h,h],[1,1,1,1.]]))[:2];x0,y0=np.maximum(np.floor(p.min(1)).astype(int),0);x1,y1=np.minimum(np.ceil(p.max(1)).astype(int),(W,H))
    if x1<=x0 or y1<=y0 or op<=0:return o
    m=np.array([[1,0,-x0],[0,1,-y0],[0,0,1.]])@m;c=cv2.warpAffine(im,m[:2],(int(x1-x0),int(y1-y0)),flags=1).astype(f32);r=o[y0:y1,x0:x1];o[y0:y1,x0:x1]=r*(1-c[...,3:]/255*op)+c[...,:3]*op*luz;return o
@lru_cache(None)
def aura(n):
    a=pir(n)[1][...,3];h,w=a.shape;s=200/w;a=cv2.resize(a,None,fx=s,fy=s,interpolation=3);a=cv2.copyMakeBorder(a,60,60,60,60,0).astype(f32);g=cv2.GaussianBlur(a,(0,0),6)*.75+cv2.GaussianBlur(a,(0,0),17)*.55;return g.clip(0,255),2/s
def brilha(o,n,A,c,f):
    if f<=0:return o
    g,k=aura(n);m=DER[0]@A@np.array([[k,0,-60*k],[0,k,-60*k],[0,0,1.]]);x=cv2.warpAffine(g,m[:2],(W,H),flags=1);return o+(255-o).clip(0)*(x/255*f)[...,None]*(f32(c)/255)
def sombra(o,n,A,f):
    if f<.01:return o
    g,k=aura(n);m=DER[0]@A@np.array([[k,0,-60*k],[0,k,-60*k],[0,0,1.]]);return o*(1-(cv2.warpAffine(g,m[:2],(W,H),flags=1)/255*f)[...,None])
# ---------- buracos
@lru_cache(None)
def furo(k):
    z=np.zeros((1750,2560),np.uint8)
    if k=='azulR':cv2.ellipse(z,(686,1239),(166,175),0,0,360,255,-1,16)
    if k=='pretoC':cv2.ellipse(z,(330,392),(150,212),-4,0,360,255,-1,16)
    if k=='vermQ':cv2.fillPoly(z,[suave(HV)],255,16)
    if k=='verdeQ2':cv2.fillPoly(z,[suave(HG)],255,16)
    return z
HV=[(1102,1002),(1165,990),(1300,1012),(1500,1052),(1620,1072),(1712,1088),(1690,1122),(1600,1152),(1480,1160),(1350,1152),(1255,1140),(1190,1098)]
HG=[(985,1222),(1060,1183),(1180,1138),(1295,1106),(1338,1104),(1346,1122),(1325,1168),(1290,1212),(1230,1250),(1130,1280),(1025,1297),(1000,1285)]
def suave(P):
    P=np.array(P,float);n=len(P);o=[]
    for i in range(n):
        p0,p1,p2,p3=P[i-1],P[i],P[(i+1)%n],P[(i+2)%n]
        for u in np.linspace(0,1,8,endpoint=False):o.append(.5*((2*p1)+(-p0+p2)*u+(2*p0-5*p1+4*p2-p3)*u*u+(-p0+3*p1-3*p2+p3)*u**3))
    return np.int32(np.round(o))
def furar(k,A):return cv2.warpAffine(furo(k),(DER[0]@A)[:2],(W,H),flags=1).astype(f32)[...,None]/255
@lru_cache(None)
def peca(k):
    """a própria roda / o próprio farol, recortado"""
    x=I(k)[PAD:PAD+1750][:furo(k).shape[0]];z=furo(k)[:x.shape[0]];ys,xs=np.where(z>0);y0,y1,x0,x1=ys.min()-6,ys.max()+6,xs.min()-6,xs.max()+6;w=z[y0:y1,x0:x1,None].astype(f32)/255;return np.dstack([x[y0:y1,x0:x1]*w,w*255]).astype(np.uint8),x0,y0
def poepeca(o,k,A,s=1,sx=None,op=1.,r=0):
    im,x0,y0=peca(k);h,w=im.shape[:2]
    if 'pc_'+k not in FEITO:FEITO['pc_'+k]=1;pirs(k,im)
    return cola(o,'pc_'+k,A@M(w/2,h/2,x0+w/2,y0+h/2,1,r)@np.array([[sx or s,0,w/2*(1-(sx or s))],[0,s,h/2*(1-s)],[0,0,1.]]),op)
FEITO={};_I=I
def pirs(k,im):EXTRA['pc_'+k]=im
EXTRA={}
def I(n):return EXTRA[n] if n in EXTRA else _I(n)
@lru_cache(None)
def fechado():
    """farol da M4 fechado: a lataria toma o lugar, com o vinco"""
    a=I('vermQ')[PAD:PAD+1738].astype(f32);z=cv2.dilate(furo('vermQ')[:1738],np.ones((33,33)));w=(z<10).astype(f32);v=np.zeros_like(a);n=np.zeros(w.shape,f32)
    for s in(6,14,30,60):
        g=cv2.GaussianBlur(w,(0,0),s);c=cv2.GaussianBlur(a*w[...,None],(0,0),s)/np.maximum(g,1e-4)[...,None];u=np.clip(g/.12,0,1)*(1-n);v+=c*u[...,None];n+=u
    v=cv2.GaussianBlur(v/np.maximum(n,1e-3)[...,None],(0,0),12);cv2.polylines(v,[suave(HV)],True,(12,14,60),3,16);cv2.polylines(v,[suave(HV)+np.int32([0,4])],True,(90,110,240),2,16)
    z=cv2.dilate(furo('vermQ')[:1738],np.ones((9,9)));w=cv2.GaussianBlur(z,(0,0),2).astype(f32)[...,None]/255;return np.dstack([v*w,w*255]).clip(0,255).astype(np.uint8)
# ---------- texto em relevo
@lru_cache(None)
def texto():
    from PIL import Image,ImageDraw,ImageFont
    F=ImageFont.truetype(os.environ.get('FONTE','/tmp/claude-0/s/485978440373/scratchpad/g/fonte.ttf'),300);w=1700;im=Image.new('L',(w,520),0);d=ImageDraw.Draw(im);T=os.environ.get('NOME','DAVI.FX');bb=d.textbbox((0,0),T,font=F);d.text(((w-bb[2]+bb[0])/2-bb[0],60-bb[1]),T,255,font=F);a=np.array(im)
    y,x=np.mgrid[0:520,0:w].astype(f32);a=cv2.remap(a,(w/2+(x-w/2)*1.0).astype(f32),(y+55*((x-w/2)/(w/2))**2-30).astype(f32),1)
    o=np.zeros((520,w,4),f32)
    for k in range(46,-1,-1):
        s=1-.0006*k;m=cv2.warpAffine(a,M(w/2,-500,w/2,-500+k*1.35,s)[:2],(w,520)).astype(f32)[...,None]/255;c=f32([62,60,58])*(1-.55*k/46)+18 if k else None
        if k==0:g=np.linspace(255,176,520)[:,None,None]*f32([1,.995,.985]);e=(cv2.GaussianBlur(a,(0,0),2).astype(f32)-cv2.GaussianBlur(np.roll(a,4,0),(0,0),2))[...,None];c=np.clip(g+e*.25,0,255)
        o[...,:3]=o[...,:3]*(1-m)+c*m;o[...,3:]=np.maximum(o[...,3:],m*255)
    return o.clip(0,255).astype(np.uint8)
EXTRA_L=lambda:EXTRA.setdefault('txt',texto())
# ---------- os cinco de frente
COR=dict(brancoF=(255,250,245),vermF=(60,60,255),azulF=(255,120,70),verdeF=(150,255,170))
FL=[0,b(4),b(6),b(7),b(8)];ATOR=['pretoF','verdeF','brancoF','vermF','azulF']
ALTO={'brancoF':(236,452,-11),'vermF':(540,436,0),'azulF':(846,440,11)}
def voa(o,n,x,y,w,r,f=1.,luz=1.):
    im=I(n+'_c');s=w/im.shape[1];A=M(im.shape[1]/2,im.shape[0]/2,x,y,s,r);o=brilha(o,n+'_c',A,COR[n],.62*f);return cola(o,n+'_c',A,1.,luz)
def cresce(o,n,t,c,x,y,w,d=.16):
    """o recorte cresce até virar a cena, encostando no tamanho certo na batida"""
    k=entra(t,c-d,d);px,py,s=C[n];X0,Y0,q=np.load(f'b/{n}_o.npy');im=I(n+'_c');W1=im.shape[1]*q*s;cx=540+(X0+im.shape[1]*q/2-px)*s;cy=930+(Y0+im.shape[0]*q/2-py)*s;return voa(o,n,mix(x,cx,k),mix(y,cy,k),float(np.exp(mix(np.log(w),np.log(W1),k))),0,1-k)
def frente(t):
    i=max(k for k in range(5) if t>=FL[k]);n=ATOR[i];u=t-FL[i];ate=FL[i+1]-t if i<4 else 9
    z=1.13-.13*sai(u,0,.42)+.02*u;A=cam(z*(1+.10*entra(-ate,-.12,.12)))@base(n)
    if i==0:A=cam(1+.22*(1-sai(u,0,.36))+.015*u,0,540,960+70*(1-sai(u,0,.36)))@base(n)
    o=placa(n,A);POP=[.81,1.01,1.20,1.385]
    if i==0:
        k=cl((t-.12)/.36)                                     # reflexo que varre a lataria
        if 0<k<1:
            Y,X=GR();d=(X+.48*Y)-(mix(250,1650,k));e=(np.exp(-(d/36)**2)*.9+np.exp(-(d/110)**2)*.28)*np.sin(np.pi*k)**.5;im=I(n+'_c');X0,Y0,q=np.load(f'b/{n}_o.npy');a=cv2.warpAffine(im[...,3],(DER[0]@A@M(0,0,X0,Y0,q))[:2],(W,H),flags=1).astype(f32)/255;o=o+(255-o)*(e*a*.62)[...,None]
        for n2,c in zip(('brancoF','vermF','azulF'),POP):
            k=sai(t,c-.02,.20)
            if t>c-.02:x,y,r=ALTO[n2];over=np.sin(np.pi*cl((t-c-.02)/.34))*.10;o=voa(o,n2,mix(540,x,k),mix(840,y,k),250*(.12+.88*k)*(1+over),r*k-8*(1-k),k)
        c=POP[3]
        if t>c-.02:
            k=sai(t,c-.02,.14);o=cresce(o,'verdeF',t,b(4),540,mix(900,1400,k),255*(.12+.88*k),.09)
    if i==1:
        k=S(t,b(5),.26);o=voa(o,'vermF',540,mix(436,1400,k),255*(1+.18*np.sin(np.pi*k)),0)
        k=S(t,2.185,.24);x,y,r=ALTO['azulF'];o=voa(o,'azulF',mix(x,540,k),mix(y,372,k)-50*np.sin(np.pi*k),255,r*(1-k))
        x,y,r=ALTO['brancoF'];X=mix(x,540,k);o=cresce(o,'brancoF',t,b(6),X,mix(y,600,k),mix(255,330,k),.13) if k>=1 else voa(o,'brancoF',X,mix(y,600,k),mix(255,330,k),r*(1-k))
    if i==2:o=voa(o,'azulF',540,372,255,0);o=cresce(o,'vermF',t,b(7),540,1400,255,.17)
    if i==3:o=cresce(o,'azulF',t,b(8),540,372,255,.17)
    f=np.exp(-u/.075) if u<.5 else 0
    if i==0:f=np.exp(-u/.085)
    return o+(255-o)*min(1,1.12*f)
@lru_cache(None)
def GR():Y,X=np.mgrid[0:H,0:W].astype(f32);return Y,X
# ---------- cena dentro de cena
def dentro(t,k,A,fora_):
    """pinta a cena k por cima, deixando ver 'fora_' pelo buraco"""
    m=furar(k,A);return placa(k,A)*(1-m)+fora_*m
def lg(a,c,k):return float(np.exp(mix(np.log(a),np.log(c),k)))
def azul_roda(t):
    k1=S(t,b(10)-.055,.62,3.2);k2=S(t,b(12),.56,3.0)
    ang=mix(mix(0,-17,k1),0,k2);z=mix(1,.66,k1)*mix(1,.42,k2)*(1+.012*(t-b(8)))
    o=placa('azulF',cam(z,ang,540,mix(960,930,k1))@base('azulF')) if k2<.999 else None
    if t<b(10)-.37:return frente(t)
    s=lg(lg(8.5,2.62,k1),1,k2);A=cam(s,mix(ang,0,k2),540,960)@base('azulR',540,960);r=mix(.17*S(t,b(10)-.05,.5),1,k2)
    o=dentro(t,'azulR',A,o) if o is not None else placa('azulR',A)
    return poepeca(o,'azulR',A,max(.01,r),r=-70*(1-k1)+-50*(1-k2)*k2*4*.5)
def roda_verm(t):
    if t<b(14)-.26:
        s=1+.02*(t-b(12));return placa('azulR',cam(s)@base('azulR',540,960)) if t>b(12)+.28 else azul_roda(t)
    k1=S(t,b(14),.50,3.0);k2=S(t,b(15),.42,2.8);k3=S(t,b(16),.40,3.0);s=lg(lg(lg(1.012,1.95,k1),2.75,k2),9,k3);an=mix(mix(mix(0,-24,k1),38,k2),0,k3)
    iz=lg(lg(lg(.34,.50,k1),.86,k2),1,k3);o=placa('vermQ',cam(iz,an)@base('vermQ',540,960))
    A=cam(s,an*(1-.25*k2))@base('azulR',540,960)
    if k3<.98:o=dentro(t,'azulR',A,o)
    r=mix(1,.47,k1)*(1-k2)                                    # a roda encolhe até virar o farol
    if r>.02:o=poepeca(o,'azulR',A,r,r=-120*k1*(1-k2)*k2*2,op=cl((1-k2)*2.2))
    return o
def verm_verde(t):
    k=S(t,b(18),.54,3.0);k2=S(t,b(20),.60,3.0);A0=base('vermQ',540,960);zz=1+.05*sai(t,b(16)+.2,.6)
    f=S(t,6.70,.17,2)-S(t,6.93,.17,2);iz=lg(lg(zz,.60,k),.20,k2);an=mix(mix(0,14,k),0,k2);A=cam(iz,an,540,960)@A0
    if t<b(20)+.3:
        o=placa('vermQ',A)
        if f>.01:o=cola(o,'fech',A);o=poepeca(o,'vermQ',A,1-f,sx=1.) if f<.985 else o
    if t<b(18)-.28:return o
    s=lg(lg(11,2.75,k),1,k2);r=mix(mix(74,56,k),0,k2);G_=cam(s,r)@base('verdeQ2',540,960)
    if k2<.999:o=dentro(t,'verdeQ2',G_,o)
    else:o=placa('verdeQ2',G_)
    c=S(t,b(20)+.13,.34,2)                                    # o farol verde fecha a janela, correndo de um lado pro outro
    if c>0:o=corre(o,'verdeQ2',G_,c)
    return o
def corre(o,k,A,c):
    im,x0,y0=peca(k);n='cr';w=im.shape[1];x=np.arange(w,dtype=f32);g=np.clip((x-(w*(1-c)*1.12-w*.12))/(w*.10),0,1)[None,:,None];q=(im*g).astype(np.uint8);m=(DER[0]@A@M(0,0,x0,y0,1))[:2];z=cv2.warpAffine(q,m,(W,H),flags=1).astype(f32);return o*(1-z[...,3:]/255)+z[...,:3]
def branco(t,A):
    o=placa('brancoF',A);T=EXTRA.setdefault('txt',texto());return cola(o,'txt',A@M(T.shape[1]/2,150,1280,1500,.98))
def verde_branco(t):
    k=S(t,b(22),.46,3.0);k2=S(t,b(23),.38,2.8);k3=S(t,b(24),.42,3.0);s0=1.03
    s=lg(lg(lg(s0,1.85,k),4.3,k2),17,k3);r=mix(mix(mix(0,-26,k),-34,k2),-12,k3);iz=lg(lg(lg(.18,.27,k),.62,k2),1,k3);ir=mix(mix(mix(0,-20,k),17,k2),0,k3)
    G_=cam(s,r)@base('verdeQ2',540,960)
    if k<=0:return placa('verdeQ2',cam(1+.03*cl((t-b(20)-.3)/.45))@base('verdeQ2',540,960))
    o=branco(t,cam(iz,ir)@base('brancoF'))
    if k3<.99:
        o=dentro(t,'verdeQ2',G_,o);c=1-cl(k*2.2)
        if c>0:o=corre(o,'verdeQ2',G_,c)
    return o
CH=dict(base=(0,470),gaiola=(0,-520),meio=(0,0));CHS=.50
def chassi(o,t,junta,esc=1.,onde=(540,985),f=.5,op=1.):
    """as três peças: cada uma aparece na sua batida e todas se juntam"""
    for n,c in(('gaiola',b(27)),('meio',10.905),('base',10.515)):
        if t<c-.02:continue
        k=sai(t,c-.02,.17);dx,dy=CH[n];x,y=onde[0]+dx*(1-junta),onde[1]+dy*(1-junta);de=dict(base=200,gaiola=-160,meio=0)[n]*(1-k);q=mix(.25,1,k)*(1+.10*np.sin(np.pi*cl((t-c)/.26)))*CHS*esc
        A=M(705,680,x-(260*(1-k) if n=='meio' else 0),y+de,q,(-16 if n=='meio' else 0)*(1-k));o=sombra(o,'ch_'+n,A,.62*k*junta*op);o=brilha(o,'ch_'+n,A,(255,250,245),.42*k*f*2*(1-.75*junta)*op);o=cola(o,'ch_'+n,A,cl(k*3)*op)
    return o
def quina(t,cor=1):
    s=1+.05*cl((t-b(28))/.8);return cam(s,-3,540,960)@base('brancoQ',600,1090)
def branco_chassi(t):
    k=S(t,b(26),.46,3.0);z=1+.045*sai(t,b(24)+.2,.6);j=S(t,b(28)-.02,.20,2.4)
    A=cam(z*mix(1,1.95,k)*(1+.35*j),mix(0,-19,k),mix(540,260,k),mix(960,1010,k))@base('brancoF');o=None;u=cl((t-b(28)-.04)/.34)
    if u<1:
        o=branco(t,A)
        if k>.02:l=cv2.GaussianBlur(cv2.resize(o,(270,480),interpolation=3),(0,0),.4+4.2*k);o=cv2.resize(l,(W,H),interpolation=1)*(.82 if k>.9 else 1-.18*k) if k>.25 else o*(1-k/.25)+cv2.resize(l,(W,H),interpolation=1)*(k/.25)
    if u>0:
        p=placa('brancoQ',quina(t))
        if u>=1:o=p
        else:Y,X=GR();m=np.clip((u*1.5-RUI())/.18,0,1)[...,None];o=o*(1-m)+p*m
    if k>0 and u<1:
        X0,Y0,q=np.load('b/brancoQ_o.npy');E=quina(t)@M(0,0,X0,Y0,q);dx=mix(950,95,k)*(1-j);E=np.array([[1,0,dx],[0,1,mix(60,-10,k)*(1-j)],[0,0,1.]])@M(540,960,540,960,1,mix(10,0,k))@E;o=cola(o,'brancoQ_c',E)
    if t>10.4:o=chassi(o,t,j)
    v=t-b(28);f=.9*np.exp(-v/.07) if v>=0 else .9*np.exp(v/.03);return o+(255-o)*f if f>.01 else o
@lru_cache(None)
def RUI():r=cv2.GaussianBlur(np.random.default_rng(5).normal(0,1,(480,270)).astype(f32),(0,0),22);r=(r-r.min())/np.ptp(r);r=cv2.resize(r,(W,H),interpolation=2);Y,X=GR();return r*.7+.6*np.hypot(X-540,(Y-960)*.7)/1200
PS=.185/.4
def fecho(t):
    k=S(t,b(30),.50,3.0);z=lg(1.03,.66,k);o=placa('brancoQ',cam(z,8*k,540,960)@quina(b(30)))
    A=cam(lg(7,1.0,k)*(1+.07*cl((t-b(30))/.8)),mix(-30,-4,k))@M(330,392,540,985,1.55);o=dentro(t,'pretoC',A,o) if k>0 else o
    fim=entra(t,b(32)-.17,.15);j=S(t,b(32)-.17,.17,2);q=(PS*.4)/.405                # tudo encaixa e cresce até virar o primeiro quadro
    g=lg(1,.405/(PS*.4),fim);cy=mix(985,930,fim);o=o*(1-.55*fim);o=chassi(o,t,1,g*.94,(540,cy),op=1-cl((t-b(32)+.13)/.05))
    for n,c,dy in(('frente',b(30)+.20,430),('teto',b(31),-505),('capo',b(31)+DB/2,0)):
        if t<c-.02:continue
        e=sai(t,c-.02,.16);dy=dy*(1-j);s=PS*g*mix(.3,1,e)*(1+.08*np.sin(np.pi*cl((t-c)/.24)));A=M(1305*.4,850*.4,540,cy+dy+(-170 if n=='capo' else np.sign(dy)*-150)*(1-e),s);o=brilha(o,'p_'+n,A,(255,250,245),.60*e*(1-fim));o=cola(o,'p_'+n,A,cl(e*3),1.35-.35*fim)
    f=cl((t-(b(32)-.035))/.035)**2;return o+(255-o)*f
def cena(t):
    t=min(max(t,0),FIM-1e-4);w=2*np.pi*t/(4*DB);DER[0]=M(540,960,540,960,1.018+.016*np.sin(w),.55*np.cos(w));EXTRA.setdefault('fech',fechado())
    for a,f in((b(29),fecho if t>b(30)-.25 else branco_chassi),(b(25),branco_chassi),(b(21),verde_branco),(b(17),verm_verde),(b(13),roda_verm),(b(9),azul_roda)):
        if t>=a:return f(t)
    return frente(t)
def final(o,f):
    Y,X=GR();o=o*(1.04-.20*(((X-540)/540)**2*.35+((Y-960)/960)**2*.65))[...,None];r=np.random.default_rng(f).normal(0,1.1,(H,W,1)).astype(f32);return np.clip(o+r+.5,0,255).astype(np.uint8)
RAP=[(c-.30,c+.34) for c in(b(10),b(12),b(14),b(15),b(16),b(18),b(20),b(22),b(23),b(24),b(26),b(30))]+[(.76,1.62),(1.85,2.40),(2.58,2.80),(2.98,3.19),(6.58,7.05),(10.48,11.2),(12.05,12.7),(0,.3)]
def frame(f):
    t=f/FPS;r=any(a<=t<=c for a,c in RAP);n=(4 if r else 1) if SUB>1 else (16 if r else 2);d=.95/FPS
    FLS=[c for c in FL[1:] if t<c<t+d];d=min([d]+[c-t-1e-4 for c in FLS]);return sum(cena(t+d*j/n) for j in range(n))/n
if __name__=='__main__':
    O=os.environ.get('SAIDA','out');os.makedirs(O,exist_ok=True)
    for f in map(int,os.environ['LISTA'].split()):cv2.imwrite(f'{O}/{f:05d}.png',final(frame(f),f),[cv2.IMWRITE_PNG_COMPRESSION,1])
