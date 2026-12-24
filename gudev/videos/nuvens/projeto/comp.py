"""python3 comp.py <exr> <png> [batidas|-] [n/resto] : render + céu + nuvens volumétricas em profundidade + texto -> 1080x1920
Abertura (batida < 17) = quadros prontos do ../voa (pasta abre/). TEL=1 no ambiente: só nuvem e texto (animática)."""
import os,cv2,sys,json,math,numpy as np,OpenEXR
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1)
E_,S_=sys.argv[1:3];W,H=1080,1920;w_,h_=540,960;BT,O=.41958,1.512;fr=lambda b:(O+BT*b)*24;be=lambda f:(f/24-O)/BT
MU=['pingado','fornalha','faceira','sola','ancora','varal','prensa','faceta','respiga','alva']
C={k:(21+4*i,25+4*i) for i,k in enumerate(MU)};C.update(voo0=(17,21),orbit=(61,64),tunel=(64,70),galaxia=(70,77),logo=(94.5,107))
LJ=[77,79,81,83,85,87,89,94.5]
for i in range(7):C[f'loja{i}']=(LJ[i],LJ[i+1])
FX={k:(round(fr(a)),round(fr(b))-1) for k,(a,b) in C.items()};N=FX['logo'][1]+1
cl=lambda x:max(0.,min(1.,x));io=lambda x:x*x*(3-2*x);out=lambda x:1-(1-x)**3;V3=lambda *a:np.float32(a)
lin=lambda x:np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4).astype('f4');srgb=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.power(np.maximum(x,1e-6),1/2.4)-.055).astype('f4')
hx=lambda s:lin(np.float32([int(s[i:i+2],16) for i in(0,2,4)])/255)
# céu de cada mundo: topo, horizonte, sombra do mar, luz do mar, nuvem(sol, céu, contraluz), sol(x,força), estrelas
P=dict(voo0=('4a6fa5','ffd2a0','a8705a','ffe6c4',(1.5,1.05,.70),(.55,.45,.50),(1.0,.66,.40),(.30,1.3),0),
 pingado=('8a5a3c','ffdca8','9a5a34','fff0d2',(1.45,1.05,.68),(.62,.44,.32),(1.0,.66,.36),(.75,1.2),0),
 fornalha=('2d4f9a','ffc163','b05a2c','ffe39a',(1.6,1.0,.45),(.45,.42,.62),(1.1,.62,.24),(.25,1.7),0),
 faceira=('8e0f1c','ff7a3a','7a1216','ff9a62',(1.6,.62,.34),(.62,.20,.22),(1.3,.55,.25),(.72,1.4),0),
 sola=('140c14','d8702a','1c1016','e08a44',(1.3,.60,.24),(.20,.13,.17),(1.3,.55,.18),(.30,1.5),.4),
 ancora=('1b2530','9fb2c2','26313c','c4d2dc',(.95,1.0,1.08),(.32,.38,.46),(.8,.86,.95),(.70,.7),0),
 varal=('1450d8','9fd4ff','5a9ae8','ffffff',(1.35,1.32,1.25),(.45,.62,.95),(.7,.8,.95),(.80,.8),0),
 prensa=('0b6a5a','d8f5b0','2c8a5a','f4ffd8',(1.35,1.38,.95),(.36,.62,.48),(.8,.95,.5),(.25,1.0),0),
 faceta=('02060d','0d5a52','031012','1f8a78',(.20,.62,.55),(.05,.14,.18),(.25,.95,.75),(.5,.35),1),
 respiga=('9db4c0','fff1d6','c9a888','fffaf0',(1.45,1.30,1.08),(.62,.58,.56),(1.0,.86,.64),(.70,1.1),0),
 alva=('2c1f63','ff8a4a','5a2a5e','ffb070',(1.6,.75,.42),(.40,.26,.55),(1.3,.55,.30),(.62,1.9),.35),
 orbit=('01020a','0c1c44','02040e','1a3070',(.16,.26,.62),(.03,.05,.14),(.16,.34,.95),(.5,.12),1),
 tunel=('1a48c0','ffe2c0','6a86d8','ffffff',(1.5,1.30,1.10),(.45,.55,.85),(1.0,.80,.62),(.5,2.2),0),
 galaxia=('24306e','ffb15e','8a4a5a','ffdca0',(1.6,1.0,.55),(.42,.36,.55),(1.2,.66,.32),(.5,1.8),.15),
 logo=('03061c','3a4ea8','0c1440','6a86d8',(.42,.52,1.0),(.10,.13,.34),(1.0,.62,.36),(.5,1.0),1))
for i,(a,b,c,d) in enumerate((('1a4a9a','bfe0ff','6a94c8','ffffff'),('3f6ac0','ffd9a0','b08a70','fff0d0'),('5a2018','ffa060','6a2c20','ffc090'),('8a3a7a','ffc4c8','a86a88','ffe6e6'),('0a7a88','c8fff0','4aa8a8','ffffff'),('c8506a','ffe0d8','d08a98','fff4f0'),('2a50a8','ffd0a0','9a6a68','ffecd0'))):
    P[f'loja{i}']=(a,b,c,d,(1.5,1.2,.92),(.5,.5,.66),(1.05,.75,.5),(.2 if i%2 else .8,1.2),0)
P={k:dict(topo=hx(v[0]),hor=hx(v[1])*1.25,som=hx(v[2]),luz=hx(v[3])*1.35,L=np.float32([v[4],v[5],v[6]]),sol=v[7],est=v[8]) for k,v in P.items()}
# ---- viagem: a velocidade dispara nas batidas
GR=[(17,.8),(18,.55),(19,.55),(20,.55)]+[(21+4*i,1) for i in range(11)]+[(64,1),(70,1),(77,1)]+[(x,.8) for x in LJ[1:7]]+[(94.5,1)]
PE=[(21+4*i+j,(.35,.7,.35)[j-1]) for i in range(10) for j in(1,2,3)]+[(66,1),(68,1),(72,.6),(74,.6),(78,.4),(80,.4),(82,.4),(84,.4),(86,.4),(88,.4),(91,.5),(97,.3)]
gb=np.arange(15,109,.01);ve=np.full_like(gb,1.1);ve[(gb>61.2)&(gb<63.6)]=.25;ve[(gb>75.8)&(gb<76.8)]=.15;ve[(gb>92.5)&(gb<94.2)]=.2;ve[gb>97]=.7
for t,k in GR:ve+=30*k*np.exp(-((gb-t-.05)/.30)**2)
for t,k in PE:ve+=11*k*np.exp(-((gb-t-.05)/.17)**2)
sb=np.concatenate([[0],np.cumsum(ve[:-1])*.01]);s=lambda b:float(np.interp(b,gb,sb))
SP=[]
def borda(i):                                                                  # desfaz os lados retos do cubo de voxels
    g=np.random.default_rng(i);n=sum(cv2.resize(g.random((k,k)).astype('f4'),(640,640),interpolation=cv2.INTER_CUBIC)*w for k,w in((7,.5),(15,.3),(34,.2)));y,x=np.mgrid[0:640,0:640].astype('f4')/320-1
    d=((np.abs(x)/.93)**3.2+(np.abs(y)/.93)**3.2)**(1/3.2)+(n-.5)*.75;q=np.clip((.93-d)/.22,0,1);return q*q*(3-2*q)
for i in range(1,11):
    f=f'nuv/n{i}.exr'
    if not os.path.exists(f):continue
    a=np.nan_to_num(OpenEXR.File(f).channels()['RGBA'].pixels.astype('f4'));q=(a[...,3]>.04).astype('u1');n,lb,st,_=cv2.connectedComponentsWithStats(q);k=1+int(np.argmax(st[1:,4]));m=cv2.GaussianBlur(cv2.dilate((lb==k).astype('f4'),np.ones((9,9))),(0,0),3)[...,None];a=a*m
    d=a[...,:3]-cv2.GaussianBlur(a[...,:3],(0,0),5);a[...,:3]=np.maximum(0,a[...,:3]+d*1.1);h=np.maximum(a[...,3],1e-3);u=a[...,1]/h;a[...,1]=h*(u+.42*np.exp(-u/.30));a*=borda(i)[...,None];SP.append(np.ascontiguousarray(a.astype('f4')))
R=np.random.default_rng(12);NV=[]                                             # x,y,z,tamanho,qual,espelho
Z1=sb[-1]+70;z=1.
while z<Z1:                                                                    # corredor: dos lados e embaixo, meio livre
    z+=R.uniform(.35,1.0);an=R.uniform(0,2*math.pi)
    if R.random()<.55:x=R.choice((-1,1))*R.uniform(2.4,9);y=R.uniform(-1.2,3.6)
    else:x=R.uniform(-6,6);y=R.uniform(2.6,5.2)*(1 if R.random()<.8 else -1.1)
    NV.append((x,y,z,R.uniform(2.6,6.0),R.integers(len(SP)),R.random()<.5))
for t,k in GR:                                                                 # parede que a câmera fura na batida
    for i in range(int(13*k)+3):
        d=R.uniform(.7,5.5);NV.append((R.uniform(-.5,.5)*d,R.uniform(-.85,.85)*d,s(t)+d*.9,d*R.uniform(.9,1.5)+.7,R.integers(len(SP)),2+(R.random()<.5)))
for i,(t,k) in enumerate(PE):                                                  # chicotada lateral
    l=-1 if i%2 else 1
    for j in range(3):NV.append((l*R.uniform(.55,1.0),R.uniform(-.8,1.0),s(t)+R.uniform(.7,1.7),R.uniform(.9,1.7)*(.6+.6*k),R.integers(len(SP)),4+(R.random()<.5)))
NV.sort(key=lambda n:-n[2]);NZ=np.array([n[2] for n in NV]);FO=1010.
def desenha(A,sp,cx,cy,w,esp,al):
    k=w/600;kx=-k if esp else k
    if cx+w<0 or cx-w>w_ or cy+w<0 or cy-w>h_:return
    M=np.float32([[kx,0,cx-320*kx],[0,k,cy-320*k]])
    if k<.45:src=cv2.resize(sp,None,fx=.35,fy=.35,interpolation=cv2.INTER_AREA);M=np.float32([[kx/.35,0,cx-320*kx],[0,k/.35,cy-320*k]])
    else:src=sp
    y0,y1=max(0,int(cy-w*.55)),min(h_,int(cy+w*.55)+1);x0,x1=max(0,int(cx-w*.55)),min(w_,int(cx+w*.55)+1)
    if y1<=y0 or x1<=x0:return
    M[0,2]-=x0;M[1,2]-=y0;g=cv2.warpAffine(src,M,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR)*al;S=A[y0:y1,x0:x1];S*=1-g[...,3:];S+=g
def nuvens(b,cort,extra):
    """camadas (R,G,B = luzes; A) em meia resolução: longe, meio, frente"""
    s0,ds=s(b),(s(b+.05)-s(b-.05))*.57;L=[np.zeros((h_,w_,4),'f4') for _ in range(3)]
    i0,i1=np.searchsorted(-NZ,-(s0+46)),np.searchsorted(-NZ,-(s0+.12))
    for x,y,z,t,q,e in NV[i0:i1]:
        d=z-s0;c=0 if d>19 else(1 if d>9 else 2);al=cl((46-d)/14)*cl((d-.12)/.45)
        if e>=4:al*=cl((3.0-d)/1.2);e-=4
        if e>=2:al*=cl((8.5-d)/2.5);e-=2                                       # a parede só existe de perto
        elif c==2 and t>2.55:                                                  # nuvem do corredor não tampa o herói
            ux,uy=abs(FO/2*x/d)-FO/2*t/d*.36,(FO/2*y/d)-FO/2*t/d*.24;al*=cl(max((ux-120)/60,(uy-215)/60,(-uy-FO/2*t/d*.5-380)/60))
        if al<=0:continue
        n=1 if ds<.03*d or d>14 else min(5,2+int(ds/d*9))
        if n==1:desenha(L[c],SP[q],w_/2+FO/2*x/d,h_*.47+FO/2*y/d,FO/2*t/d,e,al)
        else:
            T=np.zeros((h_,w_,4),'f4')
            for j in range(n):
                dd=max(.13,d+ds*((j+.5)/n-.5));U=np.zeros((h_,w_,4),'f4');desenha(U,SP[q],w_/2+FO/2*x/dd,h_*.47+FO/2*y/dd,FO/2*t/dd,e,al);T+=U/n
            L[c]*=1-T[...,3:];L[c]+=T
    for x,y,w,q,al in extra:desenha(L[2],SP[q%len(SP)],x,y,w,q%2,al)
    return L
def fbm(w,h,sx,sy,seed):
    r=np.random.default_rng(seed);a=np.zeros((h,w),'f4');k=1.;t=0
    for o in range(6):g=r.random((max(2,int(h/sy*2**o))+3,max(2,int(w/sx*2**o))+3)).astype('f4');a+=k*cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC);t+=k;k*=.52
    return a/t
FB=fbm(900,1500,330,330,5);CI=fbm(1400,900,900,170,9);YY=np.linspace(0,1,H,dtype='f4')[:,None];XX=np.linspace(0,1,W,dtype='f4')[None]
rs=np.random.default_rng(8);ES=[(rs.uniform(0,W),rs.uniform(0,H),rs.uniform(.3,1)**4,rs.uniform(0,6)) for _ in range(900)]
cap=cv2.VideoCapture('mk/10095.mp4');PL={}
def mar(t):
    n=int(cap.get(7));x=(t*30*1.3)%(2*n-6);x=x if x<n-3 else 2*n-6-x;i=int(x)
    if i not in PL:
        if PL.get('u',-9)!=i-1:cap.set(1,i)
        ok,im=cap.read();PL.clear();PL[i]=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype('f4')/255;PL['u']=i
    return PL[i]
def ceu(p,f,cam):
    b=be(f);q=P[p];pitch,yaw,roll,lens=cam;hy=H*(.60+.55*math.tan(pitch)) if p!='tunel' else H*.52;hy=max(H*.30,min(H*1.05,hy))
    y=np.arange(H,dtype='f4')[:,None];u=np.clip((hy-y)/(hy*.95),0,1)**.62;g=(q['hor']*(1-u[...,None])+q['topo']*u[...,None])*np.ones((1,W,1),'f4')
    ci=cv2.warpAffine(CI,np.float32([[1,0,-120-1.2*(f%260)],[0,.8,0]]),(W,H),borderMode=cv2.BORDER_REFLECT);ci=np.clip((ci-.50)*3.2,0,1)*np.clip((hy-y)/500,0,1)*.38;g=g*(1-ci[...,None])+(q['luz']*.62+q['hor']*.25)*ci[...,None]
    if q['est']:
        st=np.zeros((H,W),'f4')
        for x,yy,m,ph in ES:
            if yy<hy-30:cv2.circle(st,(int(x),int(yy)),1 if m<.5 else 2,float(m*(.7+.3*math.sin(f*.3+ph))),-1)
        g+=cv2.GaussianBlur(st,(0,0),.9)[...,None]*V3(2.2,2.4,3.0)*q['est']
    sx,fo=q['sol'];r2=((XX-sx+yaw*.4)*W)**2+(y-hy+90)**2;g+=q['hor']*fo*(.9*np.exp(-r2/90000)+.55*np.exp(-r2/600000)+2.2*np.exp(-r2/4200))[...,None]
    m=mar(f/24);hh,ww=m.shape;k=2.15 if hh<=1100 else 1.1;y0=int(hh*.225);cs=m[y0:];M=np.float32([[k,0,W/2-ww*k*(.42+.25*yaw)],[0,k,hy]]);c=cv2.warpAffine(cs,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT);c=np.maximum(c,.41+.10*(cv2.warpAffine(FB,np.float32([[1.3,0,-60],[0,.6,hy]]),(W,H),borderMode=cv2.BORDER_REFLECT)-.5))
    v=np.clip((c-.30)/.48,0,1)[...,None];v=v*v*(3-2*v);dp=np.clip((y-hy)/700,0,1)[...,None];sea=q['som']*(1-v)+q['luz']*v;sea=sea*(.55+.45*dp)*.85+q['hor']*(1-dp)**3*.75
    k=np.clip((y-hy+14)/40,0,1)[...,None];return g*(1-k)+sea*k
_f={}
def fonte(t,a=125,w=820):
    k=(t,a,w)
    if k not in _f:
        x=ImageFont.truetype('img/Archivo.ttf',t)
        try:x.set_variation_by_axes([a,w] if x.get_variation_axes()[0]['name'] in(b'Width','Width') else [w,a])
        except Exception:pass
        _f[k]=x
    return _f[k]
NM=dict(pingado=('Pingado','cafeteria inventada'),fornalha=('Fornalha','padaria inventada'),faceira=('Faceira','refrigerante inventado'),sola=('Sola','loja de tênis inventada'),ancora=('Âncora','relojoaria inventada'),varal=('Varal','lavanderia inventada'),prensa=('Prensa','sucos inventados'),faceta=('Faceta','lapidação inventada'),respiga=('Respiga','marcenaria inventada'),alva=('Alva','voo de balão inventado'))
TX=[(17.05,20.8,['E olha o que','tem nas nuvens.'],150,770,'n'),(61.15,63.75,['Nenhum deles','existe.'],150,1290,'n'),(64.4,69.5,['A gente fez','só por fazer.'],150,1240,'h'),(70.5,76.9,['Imagina quando','é pra valer.'],140,215,'h'),
 (92.5,94.4,['Só falta','o seu.'],190,215,'h'),(98,199,['Sites que vendem.'],92,1375,'n'),(99.6,199,['@gudev.ofc'],58,1485,'n')]
for k,(a,b) in NM.items():t=C[k][0];TX+=[(t+.18,t+3.62,[a],176,1318,'h'),(t+.55,t+3.62,[b],56,1530,'n')]
TX+=[(77.05,92.2,['Pode ser'],110,190,'n')]
for i,n in enumerate(('sua barbearia.','sua padaria.','sua oficina.','sua floricultura.','seu pet shop.','sua doceria.','a sua loja.')):TX.append((LJ[i]+.05,LJ[i+1]-.12 if i<6 else 92.2,[n],168,305,'h'))
def camada(f):
    b=be(f);A=np.zeros((H,W),'f4')
    for b0,b1,ls,tm,y,m in TX:
        if not b0<=b<b1:continue
        for i,l in enumerate(ls):
            x=(b-b0-i*.42)/(.75 if m=='n' else .36)
            if x<0:continue
            e=out(cl(x));z=(1+.26*(1-e)) if m=='h' else 1;F=fonte(int(tm),125 if tm>60 else 110,820 if tm>60 else 640);w=F.getlength(l);k=min(1,(W-130)/w)
            im=Image.new('L',(max(W,int(w)+40),int(tm*1.5)));ImageDraw.Draw(im).text((im.width/2,tm*.75),l,font=F,fill=255,anchor='mm');g=np.asarray(im,'f4')/255;h=g.shape[0]
            yy=y+i*tm*k*1.02+h/2+(1-e)*(46 if m=='n' else 0);s_=k*z*(1+.010*min(8,b-b0));M=np.float32([[s_,0,W/2-g.shape[1]/2*s_],[0,s_,yy-h/2*s_]]);al=e*(1 if b1>190 else cl((b1-b)/.28));A=np.maximum(A,cv2.warpAffine(g,M,(W,H),flags=cv2.INTER_LINEAR)*al)
    return A
aces=lambda x:np.clip((x*.8*(2.51*x*.8+.03))/(x*.8*(2.43*x*.8+.59)+.14),0,1)
CJ={};TEL=os.environ.get('TEL')
def tinge(l,L):return l[...,:3]@L,l[...,3:]
def sopros(p,b):
    r=[];a=C[p][0]
    ts=dict(sola=[(a+j,540/2,640,1.) for j in(1,2,3)],varal=[(a+j,270+(-60 if j%2 else 60),690,.6) for j in(1,2,3)],faceta=[(a+1,270,460,1.2)],respiga=[(a+2.35,270,640,.9)],faceira=[(a+2,270,250,.7)]).get(p,[])
    for t,x,y,k in ts:
        q=b-t
        if 0<=q<1.7:
            for i in range(9):an=i/9*2*math.pi+t;e=out(cl(q/1.3));r.append((x+math.cos(an)*300*k*e,y+math.sin(an)*(75 if p!='faceta' else 300)*k*e,(120+230*e)*k,i+int(t),.8*(1-q/1.7)**1.3))
    return r
def faz(f):
    b=be(f);o=f'{S_}/{f:04d}.png'
    if f<FX['voo0'][0]:
        im=cv2.imread(f'abre/{f:04d}.png');cv2.imwrite(o,im,[cv2.IMWRITE_PNG_COMPRESSION,1]);return
    p=next(k for k,(a,z) in FX.items() if a<=f<=z);cam=[0,0,0,36];r=None
    if p!='voo0' and not TEL:
        if p not in CJ:CJ[p]=json.load(open(f'{E_}/{p}.json'))
        cam=CJ[p][str(f)];r=np.nan_to_num(np.clip(OpenEXR.File(f'{E_}/{p}_{f:04d}.exr').channels()['RGBA'].pixels.astype('f4'),0,200));e=r.shape[0]/H
        r=np.maximum(cv2.resize(r,(W,H),interpolation=cv2.INTER_CUBIC),0);d=cv2.GaussianBlur(r,(0,0),1.6);r=np.maximum(0,r+(r-d)*.55)
    q=P[p];L=q['L'].copy();hor=q['hor'];sm=q['luz']
    for t,k in GR:                                                             # cor da parede faz a ponte entre os dois mundos
        if 0<t-b<.5:
            n=next((x for x,(a,z) in C.items() if abs(a-t)<.02),None)
            if n and n!=p:k=io(1-(t-b)/.5)*.5;L=L*(1-k)+P[n]['L']*k
    g=ceu(p,f,cam);n0,n1,n2=nuvens(b,p,sopros(p,b));up=lambda x:cv2.resize(x,(W,H),interpolation=cv2.INTER_LINEAR)
    c,a=tinge(up(n0),L);g=g*(1-a*.92)+(c*.72+hor*a*.26)*.92
    c,a=tinge(up(n1),L);g=g*(1-a)+c*.92+hor*a*.08
    if r is not None:
        al=np.clip(r[...,3:],0,1);lz=cv2.resize(cv2.GaussianBlur(cv2.resize(g,(W//10,H//10)),(0,0),7),(W,H));inv=cv2.GaussianBlur(1-al[...,0],(0,0),9)[...,None]
        ex=dict(orbit=1.1,ancora=.74,faceta=1.1,fornalha=.74,varal=.66,respiga=.76,prensa=.78,alva=.82,pingado=.86).get(p,.92);oc=r[...,:3]*ex
        if p in('loja6',) and b>92.4:g=g*L_apaga(b)
        g=g*(1-al)+oc+al*lz*inv*.20
    fr_=up(n2);c,a=tinge(fr_,L);g=g*(1-a)+c
    for t,k in GR:                                                             # no instante exato, nuvem fecha tudo
        x=(b-t)/.17
        if abs(x)<2.2:
            m=min(1,1.15*k)*math.exp(-x*x);z=1+.5*x;M=np.float32([[z*1.4,0,W/2-450*z*1.4],[0,z*1.4,H/2-750*z*1.4]]);n=cv2.warpAffine(FB,M,(W,H),borderMode=cv2.BORDER_REFLECT)[...,None];mm=np.clip(m*1.5+(n-.5)*2.4*(1-m),0,1)*min(1,m*2.2)
            g=g*(1-mm)+(L[0]*(.25+.75*n)+L[1]*.45+L[2]*.25)*mm*.85
    if p=='loja6' and b>92.4 and r is None:g=g*L_apaga(b)
    pu=sum(.075*k*math.exp(-(b-t)*3.6) for t,k in GR if 0<=b-t<2)+sum(.030*k*math.exp(-(b-t)*5) for t,k in PE if 0<=b-t<1)
    if pu>.002:                                                                # soco de zoom com leve separação de cor
        w=lambda ch,z:cv2.warpAffine(ch,np.float32([[z,0,W/2*(1-z)],[0,z,H/2*(1-z)]]),(W,H),flags=cv2.INTER_LINEAR);g=np.dstack([w(np.ascontiguousarray(g[...,i]),1+pu+(1-i)*pu*.10) for i in range(3)])
    g=g*(1+sum(.45*k*math.exp(-(b-t)*4) for t,k in GR if 0<=b-t<2))
    lo=cv2.resize(g,(W//4,H//4),interpolation=cv2.INTER_AREA);br=np.minimum(np.maximum(lo-1.05,0),6);bl=cv2.GaussianBlur(br,(0,0),5)*.35+cv2.GaussianBlur(br,(0,0),22)*.30;an=cv2.GaussianBlur(br,(0,0),sigmaX=60,sigmaY=1.2)*V3(1,.6,.42)*.32
    g=g+cv2.resize(bl+an,(W,H));vi=1-.30*(((XX-.5)*1.25)**2+((YY-.5)*1.15)**2)*2;g=g*vi[...,None]
    im=srgb(aces(g));lu=im.mean(2,keepdims=True);im=lu+(im-lu)*1.12;A=camada(f)[...,None]
    if A.max()>0:x=cv2.GaussianBlur(A[...,0],(0,0),24)[...,None];im=im*(1-.50*np.clip(x*1.25,0,1));im=im*(1-A)+V3(1,.985,.95)*A
    im=im+np.random.default_rng(f).normal(0,.012,(H,W,1)).astype('f4');cv2.imwrite(o,np.clip(im*255,0,255).astype('u1')[...,::-1],[cv2.IMWRITE_PNG_COMPRESSION,1])
def L_apaga(b):return 1-.80*io(cl((b-92.35)/.25))*(1-io(cl((b-94.15)/.35)))
if __name__=='__main__':
    os.makedirs(S_,exist_ok=True);L=list(range(N)) if len(sys.argv)<4 or sys.argv[3]=='-' else [round(fr(float(x))) for x in sys.argv[3].split(',')]
    if len(sys.argv)>4:n,q=map(int,sys.argv[4].split('/'));L=[f for f in L if f%n==q]
    for f in L:faz(f)
