"""McLaren 765LT · pontos de luz. Uso: SAIDA=out SUB=1 python3 edit.py A B PASSO
Som cheio = carro de verdade. Som some = o carro vira nuvem 3D e voa pro próximo ângulo."""
import cv2,numpy as np,os,sys
from numba import njit
cv2.setNumThreads(1)
SUB=int(os.environ.get('SUB',1));W,H=1080//SUB,1920//SUB;OUT=os.environ.get('SAIDA','out')
FPS=60;ON0,PER,CHEIO,NP=181,45,25,15;N=868;F=2600.;NPT=300000
# plano: quadro, centro x,y no original 3840x2160, escala, relevo (px), chão (px abaixo do centro ou None), giro na tela
PL={
 'frente':(220,1890,1040,.50,460,302,0),
 'farol': (27,1930,1010,.53,560,None,-4),
 'tras':  (289,1920,1130,.302,470,262,0),
 'escape':(124,1650,1080,.80,700,None,-7),
 'lado':  (170,1830,1130,.264,240,204,0),
 'roda':  (289,1090,1480,1.02,700,None,6),
 'cabine':(79,2190,1090,.31,380,222,0),
 'asa':   (289,3000,800,.95,700,None,-6),
}
SEQ=['frente','frente','farol','farol','tras','tras','escape','lado','lado','roda','asa','cabine','cabine','frente','frente']
# câmera de cada pulso: giro (graus) no começo e no fim do trecho cheio, inclinação, aproximação
CAM=[(7,1,0,1.0),(-7,-1,1,1.05),(7,-1,0,1.0),(-6,2,1,1.08),(-6,1,0,1.0),(6,0,1,1.06),(-6,2,0,1.0),
     (5,-1,0,1.0),(-5,1,1,1.05),(6,-2,0,1.0),(-6,2,0,1.0),(6,0,0,1.0),(-5,1,1,1.05),(7,1,0,1.0),(-5,0,0,1.0)]
sm=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1))
class Plano:pass
_c={}
def plano(n):
    if n in _c:return _c[n]
    k,cx,cy,s,rel,ch,rot=PL[n];P=Plano();P.ch=ch
    im=cv2.imread(f'up/{k:05d}.jpg');g=np.load(f'g_{k}.npz');h0,w0=im.shape[:2]
    d=cv2.resize(g['d'],(w0,h0),interpolation=cv2.INTER_CUBIC);m=cv2.resize(g['m'].astype(np.float32),(w0,h0),interpolation=cv2.INTER_CUBIC)
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    if k in(27,124):   # detalhe: o recorte por IA falha, vale a profundidade (e parede clara sem cor sai)
        dn=(d-d.min())/np.ptp(d);m=sm((dn-(.10 if k==27 else .2))/.05)
        if k==124:
            par=((hsv[...,1]<60)&(hsv[...,2]>135)).astype(np.uint8);par=cv2.morphologyEx(par,cv2.MORPH_OPEN,np.ones((41,41)))
            m=m*(1-cv2.GaussianBlur(cv2.dilate(par,np.ones((15,15))).astype(np.float32),(0,0),3))
    m=np.clip((m-.12)/.76,0,1).astype(np.float32)
    # matriz original -> tela
    a=np.deg2rad(rot);c,q=np.cos(a)*s,np.sin(a)*s
    M=np.float32([[c,-q,W*SUB/2-c*cx+q*cy],[q,c,H*SUB/2-q*cx-c*cy]]);Mz=M.copy()
    marg=1 # tudo guardado em tela cheia 1080x1920 com margem
    G=160;M[0,2]+=G;M[1,2]+=G;tw,th=1080+2*G,1920+2*G
    fl=cv2.INTER_AREA if s<.6 else cv2.INTER_CUBIC
    if s<.6: im=cv2.GaussianBlur(im,(0,0),.32/s)
    col=cv2.warpAffine(im,M,(tw,th),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)/255
    A=cv2.warpAffine(m,M,(tw,th));
    # borda do quadro original: some em pontos em vez de cortar reto
    v,u=np.mgrid[0:h0:4,0:w0:4].astype(np.float32);e=np.minimum(np.minimum(u,w0-u),np.minimum(v,h0-v))/230
    e=cv2.resize(np.clip(e,0,1),(w0,h0));E=cv2.warpAffine(e,M,(tw,th))
    rn=np.random.default_rng(3).random((th//3+1,tw//3+1)).astype(np.float32);rn=cv2.resize(rn,(tw,th),interpolation=cv2.INTER_NEAREST)[:th,:tw]
    P.A0=A.copy();A=A*np.clip((E*1.5-rn*.5)/.3,0,1);
    dm=d[m>.8];lo,hi=np.percentile(dm,[1,99]);z=np.clip((d-lo)/(hi-lo),-.05,1.05)
    # profundidade vaza pra fora do carro (preenche o fundo com o carro mais perto)
    ms=cv2.resize(m,(640,360))>.7;zs=cv2.resize(z.astype(np.float32),(640,360))
    n1=zs*ms;w1=ms.astype(np.float32);acc=n1.copy();ww=w1.copy()
    for r in(3,9,27,81):
        b=cv2.GaussianBlur(n1,(0,0),r);bw=cv2.GaussianBlur(w1,(0,0),r);k2=ww<.5;acc[k2]=(b/(bw+1e-5))[k2];ww[k2&(bw>.02)]=1
    acc=cv2.GaussianBlur(acc,(0,0),1.2);z=cv2.resize(acc,(w0,h0),interpolation=cv2.INTER_CUBIC)
    Z=cv2.warpAffine(z,M,(tw,th),borderMode=cv2.BORDER_REPLICATE);Z=-(Z-.5)*rel
    # luz: preto fundo, laranja vivo
    L=col.mean(2,keepdims=True);col=np.clip(L+(col-L)*1.18,0,1);col=np.clip(col,0,1)**(1.0 if k==27 else 1.12)*(1.0 if k in(289,27) else 1.18)
    # chão de verdade só embaixo do carro
    P.chao=None
    if ch is not None:
        yy,xx=np.mgrid[0:th,0:tw].astype(np.float32);lin=(yy-th/2-ch)
        x0=np.flatnonzero((A>.5).any(0));xm=(x0[0]+x0[-1])/2;xw=(x0[-1]-x0[0])/2
        f=np.exp(-((xx-xm)/(xw*.95))**4)*np.exp(-np.clip(lin,0,None)/70)*sm((lin+130)/90)*cv2.GaussianBlur(E,(0,0),12)
        fund=1-cv2.GaussianBlur(P.A0,(0,0),1.0)
        A2=np.maximum(A,f*.42*(fund>.3)*fund)
        g3=cv2.cvtColor(col,cv2.COLOR_BGR2GRAY)[...,None]*np.float32([.80,.92,1.05])
        t=(A/(A2+1e-5))[...,None];col=col*t+g3*(1-t)*.7;P.sol=A2
    else:P.sol=A
    P.col=col.astype(np.float32);P.Z=Z.astype(np.float32);P.G=G;P.tw,P.th=tw,th
    # pontos: mais nas arestas e na luz
    gr=cv2.cvtColor(np.clip(col,0,1).astype(np.float32),cv2.COLOR_BGR2GRAY)
    ar=np.abs(cv2.GaussianBlur(gr,(0,0),1)-cv2.GaussianBlur(gr,(0,0),4));p=(P.A0>.6)*(.10+gr*.55+np.clip(ar*9,0,1.4))
    p=p.ravel();r=np.random.default_rng(k);i=r.choice(p.size,NPT,p=p/p.sum());y,x=np.divmod(i,tw)
    ord_=np.argsort(x//24*10000+y+r.normal(0,260,NPT));x,y=x[ord_],y[ord_]
    z=P.Z[y,x];X=(x-tw/2+r.random(NPT))*(1+z/F);Y=(y-th/2+r.random(NPT))*(1+z/F)
    P.p=np.stack([X,Y,z],1).astype(np.float32);cc=P.col[y,x];l=cc.max(1,keepdims=True)
    base=np.float32([.16,.34,.95])   # laranja (BGR)
    cc=np.where(l<.16,base*(.10+l*.9),cc*(1.0+.25*(l<.5)));P.c=cc.astype(np.float32);P.a=P.sol[y,x].astype(np.float32)
    _c[n]=P;return P
def rotM(yaw,pit):
    a,b=np.deg2rad(yaw),np.deg2rad(pit);ca,sa,cb,sb=np.cos(a),np.sin(a),np.cos(b),np.sin(b)
    return np.float32([[ca,0,sa],[sb*sa,cb,-sb*ca],[-cb*sa,sb,cb*ca]])
@njit(cache=True,error_model='numpy')
def splat(img,P,C,w,W,H,sub,F):
    for i in range(P.shape[0]):
        z=P[i,2]
        if not(z>-F*.93):continue
        k=F/(F+z);x=(P[i,0]*k/sub+W*.5);y=(P[i,1]*k/sub+H*.5)
        if not(-4<x<W+4 and -4<y<H+4):continue
        a=w[i]
        if a<=.002:continue
        r=max(.42,.92*k**1.15/sub)
        if r>3.2:r=3.2
        a=a*min(1.,(k*.95)**.5)
        R=int(r*1.6+1);n=1./(1.9*r*r+.35);ix=int(np.floor(x));iy=int(np.floor(y))
        for yy in range(max(0,iy-R),min(H,iy+R+1)):
            for xx in range(max(0,ix-R),min(W,ix+R+1)):
                q=((xx+.5-x)**2+(yy+.5-y)**2)/(r*r+.12)
                if q<4:
                    g=a*np.exp(-q*1.3)*(.45+.55*min(1.,n))
                    img[yy,xx,0]+=C[i,0]*g;img[yy,xx,1]+=C[i,1]*g;img[yy,xx,2]+=C[i,2]*g
def ruido(p,t,e=.0032):
    x,y,z=p[:,0]*e,p[:,1]*e,p[:,2]*e
    return np.stack([np.sin(y*2.1+t)+.6*np.sin(z*3.7+x*1.3-t*.8),np.sin(z*2.3-t*.7+x)+.6*np.cos(x*3.1+t),np.cos(x*1.9+t*.6)+.6*np.sin(y*3.3-t)],1).astype(np.float32)*.6
rg=np.random.default_rng(11);RA=rg.random(NPT).astype(np.float32);RD=rg.normal(0,1,(NPT,3)).astype(np.float32);RD/=np.linalg.norm(RD,axis=1,keepdims=True)
PO=np.stack([rg.uniform(-1500,1500,5200),rg.uniform(-1900,1500,5200),rg.uniform(-2300,2600,5200)],1).astype(np.float32);PB=rg.random(5200).astype(np.float32)**3
gx,gz=np.meshgrid(np.arange(-2600,2601,34),np.arange(-1500,5200,34));CH=np.stack([gx.ravel(),gx.ravel()*0,gz.ravel()],1).astype(np.float32)
from PIL import Image,ImageDraw,ImageFont
def _letras():
    im=Image.new('L',(1400,420),0);ImageDraw.Draw(im).text((700,210),'765LT',font=ImageFont.truetype('font.ttf',330),fill=255,anchor='mm')
    a=np.asarray(im);ys,xs=np.flatnonzero(a.max(1)),np.flatnonzero(a.max(0));a=a[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1];a=cv2.resize(a,None,fx=1,fy=1.95)
    g=5;y,x=np.nonzero(a[::g,::g]>120);k=930/a.shape[1];return np.stack([(x*g-a.shape[1]/2)*k,(y*g-a.shape[0])*k,x*0],1).astype(np.float32)
LE=_letras()
def estado(t):
    """t em quadros. devolve (pulso, fase dentro do ciclo, cheio?)"""
    if t<ON0:return -1,t,False
    k=min(NP-1,int((t-ON0)//PER));f=t-ON0-k*PER;return k,f,f<CHEIO
def camera(t):
    k,f,ch=estado(t)
    if k<0:
        u=sm(t/ON0);y0=CAM[0][0];return 62*(1-u)**1.25+y0,-13*(1-u),1+.55*(1-sm(t/120))**1.5
    a,b,p,z=CAM[k];u=1-(1-min(1,f/CHEIO))**2.4;y=a+(b-a)*u;zz=z*(1.045-.045*u);pp=p*u
    if f>=CHEIO:
        g=(f-CHEIO)/(PER-CHEIO)
        if k+1<NP:
            a2,_,p2,z2=CAM[k+1];e=sm(g);o=np.sin(np.pi*g)*(1 if a2>b else -1)*-15
            y=y+(a2-y)*e+o;pp=pp*(1-e)+np.sin(np.pi*g)*-6;zz=zz+(z2*1.045-zz)*e+.05*np.sin(np.pi*g)
        else:y=y-14*(f-CHEIO)/33;zz=zz+.06*(f-CHEIO)/33
    return y,pp,zz
def onda(p3,t):
    """anéis no chão a cada batida"""
    r=np.hypot(p3[:,0],p3[:,2]*.8-100);h=np.zeros(len(r),np.float32);b=h.copy()
    for k in range(NP):
        d=t-ON0-k*PER
        if 0<=d<75:
            q=np.exp(-((r-120-d*36)/110)**2)*np.exp(-d/32);h+=q*58;b+=q*2.2
    return h,b
def nuvem(img,t,w):
    k,f,ch=estado(t);y,p,z=camera(t);R=rotM(y,p)
    # chão
    if k<0:A=B=plano(SEQ[0]);e=1.
    else:
        A=plano(SEQ[k]);B=plano(SEQ[min(NP-1,k+1)]);e=0. if f<CHEIO else (f-CHEIO)/(PER-CHEIO)
    ya=A.ch;yb=B.ch;va=(ya is not None)*(1-e)+(yb is not None)*e
    if va>.02:
        yy=ya if yb is None else yb if ya is None else ya*(1-e)+yb*e
        c=CH.copy();h,b=onda(c,t);c[:,1]=yy-h;q=c@R.T*z
        far=np.exp(-np.clip(c[:,2],0,None)/1700)*np.exp(-(c[:,0]/1500)**2)
        near=np.exp(-((c[:,0]/620)**2+((c[:,2])/520)**2));ent=sm((t-104)/45)
        br=(.62*far+.35*near+b*far*1.9)*va*ent
        if k==NP-1 and f>CHEIO:br=br*(1-sm((f-CHEIO)/26))
        co=np.float32([.62,.72,.86])*(1-np.clip(near+b,0,1)[:,None])+np.float32([.18,.42,1.])*np.clip(near+b,0,1)[:,None]
        splat(img,q.astype(np.float32),co.astype(np.float32),(br*w*1.5).astype(np.float32),W,H,SUB,F)
    # nome gigante atrás do carro
    va2=va if k>=0 else 0
    if va2>.05:
        d=(t-ON0-k*PER);ac=.20+.95*np.exp(-d/9.)+.5*np.exp(-((LE[:,0]-(-900+d*62))/110)**2)
        if not ch:g=(f-CHEIO)/(PER-CHEIO);ac=ac*(1-np.sin(np.pi*min(1,g))*.75)
        if k==0:ac=ac*sm((LE[:,0]+620-(d-3)*110)/-60+0*LE[:,0])
        if k==NP-1 and f>CHEIO:ac=ac*(1-sm((f-CHEIO)/22))
        L3=LE.copy();r1=RD[:len(LE)];bb=0 if ch else np.sin(np.pi*min(1,(f-CHEIO)/(PER-CHEIO)));L3=L3*1.23+r1*bb*70;L3[:,1]-=265;L3[:,2]+=600
        q=L3@rotM(y*.45,p).T;splat(img,q.astype(np.float32),np.float32([[.62,.78,1.]]).repeat(len(LE),0),(ac*va2*w*4.6*(.7+.4*RA[:len(LE)])).astype(np.float32),W,H,SUB,F)
    # poeira
    d=PO.copy();d[:,1]-=t*.7;d[:,2]=(d[:,2]-t*3.2+2200)%4800-2200;d[:,1]=(d[:,1]+1900)%3400-1900
    q=d@R.T;splat(img,q.astype(np.float32),np.float32([[.35,.55,1.]]).repeat(len(d),0),(PB*.9*w*sm(np.minimum(t/8,(N-t)/26))*sm((d[:,2]+2200)/400)).astype(np.float32),W,H,SUB,F)
    # carro
    if k<0:
        v=np.clip((t+58-RA*62)/(135),0,1);v=(1-(1-v)**3)[:,None];ns=ruido(B.p,t*.03)
        ini=B.p*2.1+ns*620+RD*420;an=(1-v[:,0])*2.6;c,s=np.cos(an),np.sin(an);x=ini[:,0]*c-ini[:,2]*s;zz=ini[:,0]*s+ini[:,2]*c;ini=np.stack([x,ini[:,1],zz],1)
        P=ini*(1-v)+B.p*v;tn=sm((t-132)/45);P=P+(ns*26+RD*30)*tn*(1-sm((t-174)/7))
        # luz de varredura desenhando o carro
        s1=np.exp(-((B.p[:,0]-(-900+t*15))/90)**2)+np.exp(-((B.p[:,0]-(1900-t*14))/80)**2)
        lum=.42+1.7*s1*(t>20);C=B.c;peso=lum*(1-.86*sm((t-140)/36))*(.8+.5*(1-sm(t/70)))
    elif ch:
        P=A.p;C=A.c;s=np.exp(-f/4.);P=P+RD*(RA*70*(1-np.exp(-f/5.)))[:,None]*(RA>.55)[:,None]
        peso=.55*s*(RA>.55)+.42*(1-np.clip(A.a*1.4,0,1))+.05*(RA>.93)
    elif k==NP-1:
        g=(f-CHEIO)/33;q=np.clip(g*1.7-RA*.55-(A.p[:,0]+500)/1000*.25+.1,0,1)[:,None];ns=ruido(A.p,t*.03)
        P=A.p+(ns*330+np.float32([260,-420,-200])+RD*150)*q**1.6;C=A.c;peso=.75*(1-q[:,0])**1.1
    else:
        g=(f-CHEIO)/(PER-CHEIO);g2=np.clip(g*1.22-RA*.22,0,1);same=SEQ[k]==SEQ[k+1]
        ns=ruido(A.p,t*.02);bur=np.clip(np.sin(np.pi*g2),0,1)**.8
        if same:P=A.p+(ns*125+RD*(60+120*RA[:,None])+np.float32([0,0,-160]))*bur[:,None];C=A.c
        else:
            e2=(g2**1.7/(g2**1.7+(1-g2)**1.7+1e-6))[:,None];P=A.p*(1-e2)+B.p*e2+(ns*260+RD*(50+150*RA[:,None])+np.float32([0,0,-260]))*bur[:,None];C=A.c*(1-e2)+B.c*e2
        peso=1.05+.45*bur
        if g>.8:peso=peso*(1+1.1*(g-.8)/.2)
    q=P@R.T*z;splat(img,q.astype(np.float32),C.astype(np.float32),(np.broadcast_to(peso,(NPT,))*w*1.25).astype(np.float32),W,H,SUB,F)
def solido(t):
    k,f,ch=estado(t)
    if k<0:return None
    P=plano(SEQ[k])
    if ch:s=1.
    else:
        s=1-(f-CHEIO+1)/5
        if s<=0:return None
    y,p,z=camera(t);R=rotM(y,p);G=P.G
    v,u=np.mgrid[0:1920:4*1,0:1080:4].astype(np.float32);u=u-540;v=v-960;x,yv=u/z,v/z
    for _ in range(7):
        Z=cv2.remap(P.Z,(x+P.tw/2).astype(np.float32),(yv+P.th/2).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);X=x*(1+Z/F);Y=yv*(1+Z/F)
        a=(R[0,0]*X+R[0,1]*Y+R[0,2]*Z)*z;b=(R[1,0]*X+R[1,1]*Y+R[1,2]*Z)*z;c=(R[2,0]*X+R[2,1]*Y+R[2,2]*Z)*z;q=F/(F+c)
        x=x-(a*q-u)*.85/z;yv=yv-(b*q-v)*.85/z
    # grade 4x4 -> tela
    x=x.astype(np.float32);yv=yv.astype(np.float32);Mx=np.float32([[4/SUB,0,0],[0,4/SUB,0]]);mx=cv2.warpAffine(x+P.tw/2,Mx,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);my=cv2.warpAffine(yv+P.th/2,Mx,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    col=cv2.remap(P.col,mx,my,cv2.INTER_CUBIC);A=cv2.remap(P.sol,mx,my,cv2.INTER_LINEAR)
    if s<1:
        r=cv2.resize(np.random.default_rng(5).random((H//(4//SUB if SUB<4 else 1)+1,W//(4//SUB if SUB<4 else 1)+1)).astype(np.float32),(W,H),interpolation=cv2.INTER_NEAREST);A=A*np.clip((s*1.3-r)/.3,0,1)
    ex=1+.42*np.exp(-f/3.2) if ch else 1.
    # faixa de luz que corre pela lataria no trecho cheio
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32);pos=(f/CHEIO)*1.7-.35;ln=np.exp(-(((xx/W*.8+yy/H*.45)-pos)/.075)**2)
    lum=col.max(2);col=col*(ex+.55*ln*np.clip(lum*2.2-.12,0,1))[...,None]
    return np.clip(col,0,3),A
gra=np.random.default_rng(7).normal(0,.011,(8,H,W)).astype(np.float32)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);VIN=(1-.22*np.clip((((xx-W/2)/W)**2+((yy-H/2)/H)**2)*2.2,0,1))[...,None]
def quadro(t):
    img=np.zeros((H,W,3),np.float32);k,f,ch=estado(t);n=1 if (ch and f>6) else 4
    for j in range(n):
        tt=t+(j/n*.7 if n>1 else 0)
        if estado(tt)[0]==k and estado(tt)[2]==ch:nuvem(img,tt,1/n)
        else:nuvem(img,t,1/n)
    S=solido(t)
    if S is not None:c,A=S;A=A[...,None];img=img*(1-A*.93)+c*A
    b=cv2.resize(img,(W//4,H//4),interpolation=cv2.INTER_AREA);b1=cv2.GaussianBlur(np.clip(b-.25,0,2),(0,0),5/SUB+.6);b2=cv2.GaussianBlur(np.clip(b-.15,0,2),(0,0),22/SUB+1)
    img=img+cv2.resize(b1,(W,H))*.28+cv2.resize(b2,(W,H))*.24
    img=img*VIN;img=np.where(img>.72,.72+(1-np.exp(-(img-.72)/.28*1.))*.28,img)
    img=img+gra[t%8][...,None]*(.4+img.mean(2,keepdims=True))
    if t>N-14:img=img*(1-sm((t-(N-14))/12))
    return (np.clip(img,0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    a,b,p=map(int,sys.argv[1:4]);os.makedirs(OUT,exist_ok=True)
    for t in range(a,min(b,N),p):cv2.imwrite(f'{OUT}/{t:05d}.png',quadro(t),[cv2.IMWRITE_PNG_COMPRESSION,1])
