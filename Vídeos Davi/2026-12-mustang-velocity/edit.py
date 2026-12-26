# motor: 21 tomadas em curva de velocidade (entra voando, freia, sai voando), corte no pico
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import cv2,numpy as np,json
cv2.setNumThreads(1)
SUB=int(os.environ.get('SUB','2'));W,H=1080//SUB,1920//SUB;PV=SUB>1
D=os.environ.get('BASE','k');G=f'{D}/{"gp" if PV else "g"}';FPS=60;DUR=9.8333
CX=json.load(open(f'{D}/caixa.json'))
def liso(x,a,b):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
# pose = (dx,dy,ln escala carro,ln escala fundo,giro graus,fundo dx,fundo dy)  dx/dy em fracao da largura
Z=(0,0,0,0,0,0,0)
def v(dx=0,dy=0,c=0,b=0,r=0,bx=0,by=0):return np.array([dx,dy,c,b,r,bx,by],np.float32)
# n: t0, freio, t1, escala base, ajuste hx,hy, entrada, saida, modo (v=vai e volta, d=direto)
T={
1:(0,0.33,0.6333,1.10,(0,.0),v(-.10,-.02,-.50,-.02,-3,-.16,.05),v(.02,.02,.20,.14),'d'),
2:(0.6333,0.91,1.2333,1.10,(.05,.0),v(.0,-.01,-.20,-.08),v(-.06,.03,-.45,-.08),'d'),
3:(1.2333,1.42,1.5667,1.10,(0,.0),v(.02,.12,-.34,.10,5,.12,.30),v(.06,.16,-.26,.12,-6,.10,.30),'d'),
4:(1.5667,1.71,1.8667,1.12,(.03,.0),v(-.20,-.08,-.50,.10,-20,.75,0),v(-.20,-.08,-.50,.10,-20,.75,0),'v'),
5:(1.8667,2.015,2.1667,1.12,(-.04,.0),v(.12,.03,-.32,.05,-7,-.75,0),v(.14,.03,-.36,.05,-8,-.80,0),'v'),
6:(2.1667,2.315,2.4667,1.10,(0,.0),v(-.16,.05,-.16,.05,9,.85,.05),v(-.16,.05,-.18,.05,9,.85,.05),'v'),
7:(2.4667,2.76,3.1,1.12,(0,.0),v(-.12,-.05,-.55,-.05,4,.30,.06),v(.02,.0,-.22,.02,0,0,0),'d'),
8:(3.1,3.37,3.7,1.12,(-.04,.0),v(0,.0,-.10,.05,0,-.35,0),v(.30,.02,-.42,.05,7,-.80,.10),'d'),
9:(3.7,3.85,4.0,1.30,(.14,.0),v(.14,.10,.20,.10,-3,-.40,.12),v(-.05,.06,.42,.24,4,.60,.05),'v'),
10:(4.0,4.15,4.3,1.12,(0,.0),v(.0,-.02,-.80,-.12,0,0,0),v(.05,-.02,-.80,-.12,0,.10,0),'v'),
11:(4.3,4.45,4.6,1.05,(0,.0),v(-.10,.16,.55,.16,-6,.10,.24),v(-.10,.18,.55,.16,-6,.10,.24),'v'),
12:(4.6,4.77,4.9333,1.10,(0,.0),v(.10,-.05,-.62,-.08,-5,-.30,.02),v(.12,-.05,-.50,-.08,-5,-.30,.02),'d'),
13:(4.9333,5.22,5.5333,1.10,(0,.0),v(0,-.03,-.24,.18,0,0,.42),v(0,.03,.14,.20,0,0,.42),'d'),
14:(5.5333,5.84,6.1333,1.16,(0,.0),v(0,-.06,-.22,.10,0,0,.36),v(0,-.05,-.36,.10,0,0,.36),'d'),
15:(6.1333,6.285,6.4333,1.10,(0,.0),v(.10,.06,.25,.22,4,0,.55),v(.08,.08,.25,.22,4,0,.55),'v'),
16:(6.4333,6.6,6.7667,1.10,(0,.0),v(.0,-.05,-.52,-.05,14,.35,.10),v(.0,-.05,-.52,-.05,14,.35,.10),'v'),
17:(6.7667,6.92,7.0667,1.10,(0,.0),v(-.04,.03,-.50,.05,-3,.16,.36),v(-.04,.03,-.50,.05,-3,.16,.36),'v'),
18:(7.0667,7.22,7.4,1.10,(-.03,.0),v(-.16,-.03,.24,.28,0,0,.30),v(-.12,.02,.30,.30,-4,0,.34),'d'),
19:(7.4,7.7,8.0167,1.10,(-.03,.0),v(.06,.08,-.40,.10,-6,.18,.20),v(.05,.06,-.20,.08,-5,.36,.10),'d'),
20:(8.0167,8.3,8.6,1.10,(.02,.0),v(-.05,.05,.12,.08,5,.36,.10),v(.04,.09,.20,.12,-7,.50,.22),'d'),
21:(8.6,9.15,9.8333,1.08,(0,.0),v(-.20,.03,-.34,.10,11,.55,.0),v(.20,-.05,.30,.20,-15,-.60,.0),'d')}
P=3.1;_c={}
def ein(n,t):
    t0,tc,t1=T[n][:3];p=2.6 if n in(1,21) else P
    if n==21 and t>tc:                    # segura e so no fim acelera girando
        return 0,(min(1.2,(t-tc)/(t1-tc)))**3.0
    return (min(1.25,(tc-t)/(tc-t0))**p,0) if t<tc else (0,min(1.25,(t-tc)/(t1-tc))**p)
def le(n,j):
    k=(n,j)
    if k not in _c:
        if len(_c)>6:_c.pop(next(iter(_c)))
        a=cv2.imread(f'{G}/{n:02}_{j:02}.jpg');m=cv2.imread(f'{G}/{n:02}_{j:02}_m.png' if n==6 else f'{D}/k/{n:02}_{j:02}.png',0)
        if m.shape!=a.shape[:2]:m=cv2.resize(m,(a.shape[1],a.shape[0]),interpolation=1)
        _c[k]=np.dstack([a,m])
    return _c[k]
def fonte(n,t):
    N=CX[str(n)]['n']-1;a,b=ein(n,t);x=(1-a-b)*N if T[n][7]=='v' else (.5-.5*a+.5*b)*N
    if n==1:x=N*(.5-.5*a+.5*b)
    if T[n][7]=='v':x=x*.75+N*.25*np.clip((t-T[n][0])/(T[n][2]-T[n][0]),0,1)
    else:x=x*.72+N*.28*np.clip((t-T[n][0])/(T[n][2]-T[n][0]),0,1)
    x=float(np.clip(x,0,N));j=int(x);f=x-j
    if f<.03 or j>=N:return le(n,j),x
    if f>.97:return le(n,j+1),x
    A,B=le(n,j),le(n,j+1);h,w=A.shape[:2];k=(n,j,'f')
    if k not in _c:
        g=[cv2.resize(cv2.cvtColor(q[...,:3],6),(360,640),interpolation=3) for q in(A,B)];d=cv2.DISOpticalFlow_create(1);_c[k]=(cv2.GaussianBlur(d.calc(g[0],g[1],None),(0,0),1.5),cv2.GaussianBlur(d.calc(g[1],g[0],None),(0,0),1.5))
    F,R=_c[k];yy,xx=np.mgrid[0:640,0:360].astype(np.float32);s=w/360
    def wa(I,V,q):
        m=np.dstack([xx+V[...,0]*q,yy+V[...,1]*q]);m=cv2.resize(m,(w,h),interpolation=1)*s;return cv2.remap(I,m,None,1,borderMode=2)
    return cv2.addWeighted(wa(A,F,-f),1-f,wa(B,R,-(1-f)),f,0),x
def centro(n,x):
    P=CX[str(n)]['P'];return [float(np.polyval(p,x)) for p in P]
gy,gx=np.mgrid[0:H+15:8,0:W+15:8].astype(np.float32)
def mapa(n,t,x,extra=None,rig=False):
    """mapa saida->fonte. perto do carro vale a escala do carro, longe a do fundo (profundidade continua, sem recorte)"""
    a,b=ein(n,t);E,X=T[n][5],T[n][6];p=E*a+X*b;s0=T[n][3];u=(t-T[n][1])
    cx,cy,bw,bh=centro(n,x);ow=W/1080.
    lim=(s0-1)*540;hx=np.clip((cx-540)*s0+540+T[n][4][0]*1080,0,1080);hx=np.clip(hx,540+(cx-540)*s0-lim,540+(cx-540)*s0+lim);hy=960+(cy-960)*s0
    dc,db=p[2]+.05*u-(.16 if n==1 else 0),p[3]+.09*u           # respira: nunca fica parado
    ox,oy=(hx+p[0]*1080)*ow,(hy+p[1]*1080)*ow
    if rig:p=p.copy();p[5]=p[6]=0;db=dc
    X0,Y0=gx,gy
    if extra:                              # (zoom, ancora x,y, desloca x,y) aplicado por cima
        z,ax,ay,ex,ey=extra;X0=(gx-(ax+ex)*W)/z+ax*W;Y0=(gy-(ay+ey)*H)/z+ay*H
    qx,qy=X0-ox,Y0-oy;sc=np.exp(dc);rx=max(330,bw*.92)*ow*sc*s0;ry=max(300,bh*1.02)*ow*sc*s0
    w=np.exp(-.75*((qx/rx)**2+(qy/ry)**2)**1.6)
    s=s0*np.exp(w*dc+(1-w)*db);qx=qx-(1-w)*p[5]*W*.40;qy=qy-(1-w)*p[6]*W*.40
    r=np.deg2rad(p[4]);c,q=np.cos(r),np.sin(r)
    mx,my=(c*qx+q*qy)/s/ow+cx,(-q*qx+c*qy)/s/ow+cy
    return mx,my
def cam(n,t,extra=None,n_max=64,alfa=False):
    """tomada n no tempo t com borrao por acumulo. extra(t)->transformacao por cima"""
    I,x=fonte(n,t);k=I.shape[1]/1080.;ob=.036;ms=[mapa(n,t+d*ob,x,extra(t+d*ob) if extra else None,alfa) for d in(-.5,.5)]
    mv=np.hypot(ms[1][0]-ms[0][0],ms[1][1]-ms[0][1])*W/1080;N=int(np.clip(np.percentile(mv,96)/(2.6 if SUB==1 else 3),3,n_max));A=np.zeros((H,W,4),np.float32)
    # interpola os mapas das pontas+meio (parabola) para as amostras
    m0=mapa(n,t,x,extra(t) if extra else None,alfa)
    for d in np.linspace(-.5,.5,N):
        e=2*d;c0,c1,c2=e*(e-1)/2,1-e*e,e*(e+1)/2
        M=[cv2.resize((c0*ms[0][q]+c1*m0[q]+c2*ms[1][q]).astype(np.float32)*k,(gx.shape[1]*8,gx.shape[0]*8),interpolation=1)[4:H+4,4:W+4] for q in(0,1)]
        if alfa:
            r=cv2.remap(I,M[0],M[1],1,borderMode=0).astype(np.float32);al=r[...,3:]/255;A+=np.dstack([r[...,:3]*al,r[...,3]])
        else:A+=cv2.remap(I,M[0],M[1],1,borderMode=2)
    return A/N/255
def sobre(b,a):b=b.copy();b[...,:3]=b[...,:3]*(1-a[...,3:])+a[...,:3];return b
def roda(t):
    _,x=fonte(8,t);mx,my=mapa(8,t,x);d=np.hypot(mx-(522-.5*x),my-(1018+.4*x));i,j=np.unravel_index(d.argmin(),d.shape);D=d[max(0,i-1):i+2,max(0,j-1):j+2];w=1/(D+3)**2
    return float((w*gx[max(0,i-1):i+2,max(0,j-1):j+2]).sum()/w.sum()/W),float((w*gy[max(0,i-1):i+2,max(0,j-1):j+2]).sum()/w.sum()/H),.15
RODA=(.50,.545,.155)                       # centro x,y e raio (fracao da largura) da roda da tomada 8, em tela
def quadro(t):
    global RODA
    if 2.86<t<3.26:RODA=roda(max(t,3.10))
    n=next((n for n in T if T[n][0]<=t<T[n][2]),21);Q=None
    if n==7 and t>2.86:                    # o vao da roda da proxima tomada fecha em volta do carro
        u=np.clip((t-2.86)/(3.10-2.86),0,1);z=float(np.exp(np.log(6.0)*(1-u)**.75));cxr,cyr,rr=RODA
        ex=lambda q:(float(np.exp(np.log(6.0)*(1-np.clip((q-2.86)/.24,0,1))**.75)) if q<3.10 else 1.,cxr,cyr,0,0)
        B=cam(7,t);O=cam(8,3.10,ex);yy,xx=np.mgrid[0:H,0:W];d=np.hypot(xx-cxr*W,yy-cyr*H)/W;R=rr*z
        # a tomada 7 encolhe dentro do circulo
        k=min(1,.55+R*.75);M=np.float32([[k,0,cxr*W-k*cxr*W],[0,k,cyr*H-k*(cyr-.0)*H]]);B=cv2.warpAffine(B,M,(W,H),borderMode=2)
        f=1-liso(d,R*.97,R*1.05);so=liso(d,R*1.0,R*1.42)*.9+.1;so=so*(1-.0*u)+0;O[...,:3]*=(so*(1-u**3)+u**3)[...,None]
        Q=B*f[...,None]+O*(1-f[...,None])
    if Q is None:Q=cam(n,t)
    # clarao branco que vira a roda
    if 2.99<t<3.24:
        g=liso(t,2.99,3.075)*(1-liso(t,3.10,3.23));yy,xx=np.mgrid[0:H,0:W];d=np.hypot(xx-RODA[0]*W,yy-RODA[1]*H)/W;r=RODA[2]*(.35+.75*liso(t,2.99,3.085))
        l=(1-liso(d,r*.55,r*1.15))*g+np.exp(-(d/(r*1.7))**2)*.45*g;l=np.clip(l,0,1)[...,None];Q[...,:3]=Q[...,:3]*(1-l)+np.array([1.,.99,.96])*l
    # carro da proxima tomada chega recortado
    for a,b,m,de in((.985,1.2333,3,'cima'),(4.75,4.9333,13,'baixo'),(7.225,7.40,19,'farol')):
        if a<t<b:
            T0=T[m][0]
            def ex(q,a=a,b=b,de=de):
                u=np.clip((q-a)/(b-a),0,1.05);e=1-u**2.6
                if de=='cima':return (1.,.5,.5,0,-.66*e)
                if de=='baixo':return (1.,.5,.5,0,.60*e)
                z=.07+.93*u**1.9;return (z,.5,.5,FAROL[0]*e,FAROL[1]*e)
            _q=cam(m,T0,lambda q:ex(q-T0+t),alfa=True)
            if de=='farol':
                _q[...,:3]=np.minimum(_q[...,:3]*(2.1-1.0*liso(t,a+.05,b)),_q[...,3:]);_q*=float(liso(t,a,a+.025))
                u=(t-a)/(b-a);yy,xx=np.mgrid[0:H,0:W];l=np.exp(-(np.hypot(xx-(.5+FAROL[0])*W,yy-(.5+FAROL[1])*H)/W/(.05+.16*u))**2)*np.sin(np.pi*min(1,u*1.05+.1))**2*.95
                Q=Q.copy();Q[...,:3]+=l[...,None]*np.array([1.,.86,.62])
            Q=sobre(Q,_q)
    Q=Q[...,:3];return acaba(Q,t)
FAROL=(.055,.020)
yv,xv=np.mgrid[0:H,0:W];VIN=1-.42*np.clip(((xv/W-.5)/.80)**2+((yv/H-.47)/.80)**2,0,1)**1.35;VIN=VIN.astype(np.float32)[...,None]
def acaba(Q,t):
    g=cv2.resize(np.clip(Q-.72,0,1),(W//6,H//6),interpolation=3);g=cv2.resize(cv2.GaussianBlur(g,(0,0),W/90),(W,H));Q=Q*1.07+g*.30
    Q=np.clip(Q*VIN,0,1);Q=Q*Q*(3-2*Q)*.30+Q*.70
    return Q
if __name__=='__main__':
    out=os.environ['SAIDA']
    for f in map(int,os.environ['LISTA'].split()):
        q=quadro((f+.5)/FPS);r=np.random.default_rng(f).normal(0,.0045,(H,W,1)).astype(np.float32)
        cv2.imwrite(f'{out}/{f:05d}.png',(np.clip(q+r,0,1)*255+.5).astype(np.uint8),[16,1])
