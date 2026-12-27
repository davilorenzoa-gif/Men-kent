"""Linguagem do @marcin_future em codigo. Tudo recebe o quadro (float BGR), t em segundos e z = escala."""
import cv2,numpy as np
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont
P=.7143;D=2.18;B=lambda k:D+k*P
W,H,EY=1080,1920,660
F=lambda t,k:(t-B(k))*60                       # quadros desde a batida k
ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
def rm(x,a,b,i,borderMode=2):return cv2.remap(np.asarray(x,'f4'),np.asarray(a,'f4'),np.asarray(b,'f4'),i,borderMode=borderMode)
@lru_cache(2)
def malha(h,w):y,x=np.mgrid[0:h,0:w].astype('f4');return x,y
def zoomblur(x,c,k,n=14):                      # borrao que sai do olho
    a=np.zeros_like(x);h,w=x.shape[:2]
    for i in range(n):
        s=1+k*i/n;a+=cv2.warpAffine(x,np.float32([[s,0,c[0]*(1-s)],[0,s,c[1]*(1-s)]]),(w,h),borderMode=2)
    return a/n
# ---------- entrada borrada
ENTRA={1:.20,3:.18,5:.20,11:.18,13:.20,15:.22,16:.14,16.5:.14,17:.14,17.5:.14,18:.14,18.5:.14}
def entrada(x,t,z):
    for k,a in ENTRA.items():
        n=F(t,k)
        if 0<=n<9:x=zoomblur(x,(540*z,EY*z),a*np.exp(-n/2.6))
    return x
# ---------- chicote com espelho e barra de luz
CHI={2:1,12:-1}
def chicote(x,t,z):
    for k,s in CHI.items():
        f=lambda n:(.95*np.exp(n/2.3) if n<0 else -.95*np.exp(-n/3.0))*W*z*s
        n=F(t,k)
        if -11<n<17:
            a=np.zeros_like(x);h,w=x.shape[:2];lo,hi=(n-.45,n+.45);
            if n<0:hi=min(hi,-.001)
            else:lo=max(lo,0)
            d=abs(f(hi)-f(lo));N=int(np.clip(d/(5*z),1,48))
            big=cv2.copyMakeBorder(x,0,0,w,w,cv2.BORDER_REFLECT)
            for q in np.linspace(lo,hi,N):a+=cv2.warpAffine(big,np.float32([[1,0,f(q)-w],[0,1,0]]),(w,h),borderMode=2)
            x=a/N;y=ss(-6,7,n)*1.3-.15;e=np.exp(-(n/4.2)**2);yy=malha(h,w)[1][:,:1,None]/h
            x=x+e*(255*np.exp(-((yy-y)/.022)**2)+75*np.exp(-((yy-y)/.12)**2))*np.array([1.05,1.,.92])
    return x
# ---------- metal liquido
@lru_cache(4)
def ruido(h,w,s):
    r=np.random.default_rng(s);a=0
    for n,p in((2,1.),(4,.5),(8,.10)):a=a+p*cv2.resize(r.normal(size=(int(n*h/w)+3,n+3)).astype('f4'),(w+w//2,h+h//4),interpolation=cv2.INTER_CUBIC)
    return cv2.GaussianBlur(a,(0,0),w*.02)
LIQ=(10,20)
def liquido(x,t,z):
    for k in LIQ:
        n=F(t,k)
        if not -15<n<20:continue
        A=(np.exp(n/4.) if n<0 else np.exp(-n/3.));A=max(0,A-.05)/.95;h,w=x.shape[:2];o=int((n+16)*w*.006);R=ruido(h,w,int(k))[o:o+h,o:o+w]
        gx=cv2.Sobel(R,5,1,0,ksize=5)*w/90;gy=cv2.Sobel(R,5,0,1,ksize=5)*w/90;X,Y=malha(h,w);m=A*w*.085
        # protege o centro do rosto so no comeco e no fim, pra ele parecer derreter das bordas
        r=np.hypot((X-540*z)/(w*.55),(Y-EY*z)/(w*.7));m=m*np.clip(r*.9-.1+A*1.1,0,1.25)
        x=rm(x,X+m*gx,Y+m*gy,1,borderMode=2)
        l=x.mean(2)/255;nx,ny=gx*1.6,gy*1.6;nz=1/np.sqrt(1+nx*nx+ny*ny);sp=np.clip((-.55*nx-.6*ny+.6)*nz,0,1)
        cr=.5+.5*np.sin(l*6.5+R*2.6);c=np.clip(A*1.25-.25,0,1)
        g=(255*(cr**1.6*.75+sp**14*1.1))[...,None]*np.array([1.03,1.,.97]);x=x*(1-c*.85)+g*c*.85+(sp**22*230*min(1,A*1.6))[...,None]
        x=x+255*np.exp(-(n/1.5)**2)*.75
    return x
# ---------- anel de luz
ANEL=(4,)
def anel(x,t,z):
    for k in ANEL:
        n=F(t,k)
        if not -22<n<17:continue
        h,w=x.shape[:2];X,Y=malha(h,w);d=np.hypot(X-540*z,Y-EY*z)/z
        if n<1.5:
            u=n+20;r1=17*max(u,0)**1.02+1650*np.clip((n+9)/9,0,1)**3;esp=16+.10*r1
            # a luz puxa a imagem em volta do anel
            q=np.exp(-((d-r1)/(esp*2.4))**2)*(d-r1)/np.maximum(d,1)*.55;x=rm(x,X-q*(X-540*z),Y-q*(Y-EY*z),1,borderMode=2)
            g=np.exp(-((d-r1)/esp)**2)+.45*np.exp(-np.abs(d-r1)/(esp*3.2));r0=1500*np.clip((n+10)/10,0,1)**2.2
            g=g+ss(r0+30+r0*.12,r0-20-r0*.05,d)*(r0>4)+.35*np.exp(-np.maximum(d-r0,0)/60)*(r0>4)
            x=x+255*(g*min(1,(u+1)/4))[...,None]*np.array([1.,.99,.97])*1.15
        else:
            r=1600*(1-np.exp(-(n-1.5)/6.));bb=r*.06+26;a=ss(r-bb,r+bb*.4,d)
            q=np.exp(-((d-r)/(80+r*.1))**2)*.22;x=rm(x,X-q*(X-540*z),Y-q*(Y-EY*z),1,borderMode=2)
            x=x*(1-a[...,None])+255*a[...,None]+200*(np.exp(-((d-r*.93)/(14+r*.018))**2)*np.exp(-n/11))[...,None]
    return x
# ---------- cor que corre
def hsv(h,s=1.):
    c=cv2.cvtColor(np.uint8([[[int(h%360/2),int(255*s),255]]]),cv2.COLOR_HSV2BGR)[0,0].astype('f4')/255;return c
COR={0:(355,-235,20),14:(300,-120,16)}
def cor(x,t,z):
    for k,(h0,dh,dur) in COR.items():
        n=F(t,k)
        if not 0<=n<dur+9:continue
        e=.9*(1-ss(dur*.55,dur+9,n));c=hsv(h0+dh*min(n/dur,1),.9);l=(x@np.float32([.11,.59,.30]))[...,None]
        hi=np.maximum(cv2.resize(x,None,fx=.25,fy=.25,interpolation=3)-135,0)
        for a in(.55,.35):hi=zoomblur(hi,(540*z/4,EY*z/4),a,14)
        hi=cv2.resize(hi,x.shape[1::-1]).mean(2,keepdims=True)
        pele=np.clip((x[...,2:3]-x[...,:1])/70,0,1)*.45   # pele segura a cor dela
        x=x*(1-e*.75*(1-pele))+l*c*1.35*e*.75*(1-pele)+hi*c*2.6*e
    return x
def rajada(x,t,z):                             # cada vida da rajada com uma cor
    n=F(t,19)
    if 0<=n<P*60:
        i=int(n//5);e=.30;c=hsv((330,265,200,20,120,300,220,350,180)[i%9],.8);l=(x@np.float32([.11,.59,.30]))[...,None];x=x*(1-e)+l*c*1.5*e
    return x
# ---------- pulso preto e branco desfocado, entre as batidas
PB=(1.5,2.5,3.5,5.5,9.5,11.5,12.5,14.5,15.5)
def pulso(x,t,z):
    for k in PB:
        n=F(t,k)
        if -4<n<10:
            e=np.exp(-(n/1.6)**2) if n<0 else np.exp(-(n/4.4)**2);s=9*z*e
            if s>.4:x=cv2.GaussianBlur(x,(0,0),s)
            l=(x@np.float32([.11,.59,.30]))[...,None];x=x*(1-e)+e*(l*1.18+4)
    return x
# ---------- faixas de cinema com borda acesa
FX=((2.7,4,2.2),(10.55,12,-2.4))
def faixas(x,t,z):
    for a,b,g in FX:
        if not B(a)<=t<B(b)+.10:continue
        h,w=x.shape[:2];X,Y=malha(h,w);u=1-np.exp(-(t-B(a))/.085);v=ss(B(b)+.10,B(b)-.04,t);q=u*v
        m=np.radians(g*(1-1.5*(t-B(a))/(B(b)-B(a))));al=300*z*q;o=np.tan(m)*(X-w/2)
        s=np.minimum(Y+o-al,(h-al*1.05)-Y+o*.8);k=np.clip(s/(2*z)+.5,0,1)[...,None]
        x=x*k+(np.exp(-np.abs(s)/(5*z))*235*q+np.exp(-np.maximum(s,0)/(38*z))*70*q*(s>0))[...,None]*np.float32([.16,.10,1.])
    return x
def bordas(x,t,z):                             # 2a metade: cor separada so na beira
    if not B(14)<=t<B(20):return x
    h,w=x.shape[:2];s=.016;c=(540*z,EY*z+120*z);o=x.copy()
    for ch,k in((2,1+s),(0,1-s)):o[...,ch]=cv2.warpAffine(x[...,ch],np.float32([[k,0,c[0]*(1-k)],[0,k,c[1]*(1-k)]]),(w,h),borderMode=2)
    X,Y=malha(h,w);r=np.hypot((X-c[0])/(w*.62),(Y-c[1])/(h*.52));m=ss(.55,1.05,r)[...,None];return x*(1-m)+cv2.GaussianBlur(o,(0,0),2.2*z)*m
# ---------- letra curva acesa: aparece letra por letra e apaga ao contrario
FT=ImageFont.truetype('fonts/Sync.ttf',120)
@lru_cache(None)
def glifo(c):
    im=Image.new('L',(260,220));ImageDraw.Draw(im).text((130,170),c,font=FT,fill=255,anchor='ms');return np.array(im)
def curva(sh,tx,cx,cy,larg,vis,fase,z):
    lay=np.zeros(sh,'f4');L=[FT.getlength(c)+10 for c in tx];tot=sum(L);s=larg/tot;x=-tot/2;n=len(tx)
    for i,c in enumerate(tx):
        u=(x+L[i]/2)/(tot/2);x+=L[i];v=np.clip(vis*n-i,0,1)
        if c==' ' or v<=0:continue
        an=.20*u+.05*np.sin(u*3+fase);yy=cy+larg*.055*u*u*1.6+larg*.012*np.sin(u*4+fase);k=s*(1.5-.5*v);ca,sa=np.cos(an)*k,np.sin(an)*k
        A=np.float32([[ca,-sa,0],[sa,ca,0]]);A[0,2]=(cx+u*larg/2)-(ca*130-sa*125);A[1,2]=yy-(sa*130+ca*125);A*=z
        lay=np.maximum(lay,cv2.warpAffine(glifo(c),A,sh[::-1])/255.*v)
    return lay
def acende(x,lay,c,z,forca=1.):
    s=cv2.resize(lay,None,fx=.25,fy=.25,interpolation=3);g=sum(p*cv2.GaussianBlur(s,(0,0),r*z/4) for r,p in((9,.9),(28,1.3),(70,1.5)))
    g=cv2.resize(g,lay.shape[::-1])[...,None];x=x*(1-.55*np.clip(g*1.3,0,1));return x*(1-lay[...,None])+lay[...,None]*(np.float32([255,255,255])*.82+c*46)+g*c*200*forca
def abertura(x,t,z,cam):
    if t>=1.12:return x
    S,ex,ey,_=cam;k=S/373;v=ss(.10,.52,t)*(1-ss(.86,1.10,t));w=ss(.30,.66,t)*(1-ss(.80,1.02,t));f=t*3
    lay=curva(x.shape[:2],'MÃOS PRA CIMA',ex+4,ey+1.62*S,800*k,v,f,z);lay=np.maximum(lay,curva(x.shape[:2],'VOCÊ TÁ CERCADO',ex+4,ey+1.62*S+92*k,600*k,w,f+.6,z))
    r=.5+.5*np.sin(2*np.pi*(t-.04)/P);c=np.float32([1.,.35,.12])*(1-r)+np.float32([.16,.12,1.])*r;return acende(x,lay,c,z)
def marca(x,t,z,cam):                          # assinatura no peito
    a,b=B(9)+.12,B(10)-.10
    if not a<=t<b+.12:return x
    S,ex,ey,_=cam;v=ss(a,a+.16,t)*(1-ss(b-.06,b+.10,t));lay=curva(x.shape[:2],'DAVI',ex+30,ey+1.28*S,420*(S/640),v,0,z)
    return acende(x,lay,np.float32([1.,.62,.30]),z,.9)
# ---------- linha de neon que da a volta nele (passa por tras do que e escuro)
def neon(x,t,z,cam):
    u=(t-B(14)-.06)/(P*.62)
    if not 0<u or t>=B(15):return x
    S,ex,ey,_=cam;k=S/760;p=np.float32([(-760,330),(-520,470),(-250,300),(-330,-120),(-260,-430),(60,-560),(330,-430),(420,-150),(700,-60),(900,-240)])
    q=[]
    for i in range(len(p)-1):
        a,b_,c,d=p[max(i-1,0)],p[i],p[i+1],p[min(i+2,len(p)-1)]
        for s in np.linspace(0,1,26,endpoint=False):q.append(.5*((2*b_)+(c-a)*s+(2*a-5*b_+4*c-d)*s*s+(3*b_-a-3*c+d)*s**3))
    q=np.array(q)*k+[ex+30,ey+40];n=len(q);e=1-(1-min(u,1))**2;i0=int(n*ss(.75,1.9,u)*.6);q=q[i0:max(i0+2,int(n*e))]
    lay=np.zeros(x.shape[:2],'u1');cv2.polylines(lay,[(q*z*16).astype('i4')],False,255,max(1,int(13*z)),cv2.LINE_AA,4);lay=lay/255.
    esc=ss(26,70,cv2.GaussianBlur(x,(0,0),2*z+.1).mean(2));c=np.float32([.85,.18,1.])
    s=cv2.resize(lay.astype('f4'),None,fx=.25,fy=.25,interpolation=3);g=cv2.resize(sum(p_*cv2.GaussianBlur(s,(0,0),r*z/4) for r,p_ in((10,1.2),(34,1.6),(90,1.8))),lay.shape[::-1])
    x=x*(1-.42*ss(0,.5,u))*(1-.35*np.clip(g,0,1)[...,None])*np.float32([1.10,.96,.98]);l=(lay*esc)[...,None];return x*(1-l)+l*np.float32([250,225,255])+(g*(.35+.65*esc))[...,None]*c*190
def giroflex(x,t,z,cam):                       # a policia ja aparece no reflexo do oculos
    if not B(15)<=t<B(16):return x
    S,ex,ey,_=cam;h,w=x.shape[:2];X,Y=malha(h,w);u=(X/z-ex)/S;v=(Y/z-ey)/S;m=0
    for a in(-.21,.24):m=m+np.exp(-(((u-a)/.17)**4+((v-.0)/.12)**4))
    m=m*(1-ss(28,78,cv2.GaussianBlur(x,(0,0),1.5*z+.1).mean(2)));f=2*np.pi*(t-B(15))/(P/2)
    a=np.clip(np.sin(f),0,1);b=np.clip(-np.sin(f),0,1);sw=np.exp(-((u-.35*np.sin(f*.5))/.10)**2)
    return x+(m*(.10+.95*sw+.35*np.exp(-((v+.05)/.03)**2)))[...,None]*(np.float32([20,26,205])*a+np.float32([215,80,22])*b)
