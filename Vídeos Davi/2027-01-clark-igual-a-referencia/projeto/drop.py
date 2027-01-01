# drop.py : planos do refrao em 2 camadas (pessoa/fundo) = camera medida + polinomio residual por camada + obturador real (2 quadros). mapa separavel, exato em qualquer tamanho
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from plano import *
import functools
ND=5   # grau 4
IJ=[(i,j) for i in range(ND) for j in range(ND) if i+j<ND]     # x^i y^j
PL={ # nome: fonte, q0, q1, tem camada de pessoa, graus (fundo,pessoa)
'frente':dict(src='27971068',q0=1338,q1=1430,gb=3,gp=4,tol=1.),
'peito1':dict(src='tela',q0=1376,q1=1486,gb=2,gp=0),
'peito2':dict(src='tela',q0=1614,q1=1624,gb=2,gp=0),
'lee':dict(src='lee',q0=1625,q1=1636,gb=2,gp=0),
'terno':dict(src='terno',q0=1579,q1=1613,gb=2,gp=0),
'pb':dict(src='27970560',q0=1487,q1=1534,gb=3,gp=2),
'tumulo':dict(src='27971101',q0=1535,q1=1578,gb=4,gp=2),
'jaqueta':dict(src='27970616',q0=1637,q1=1670,gb=3,gp=2),
'dois':dict(src='27970916',q0=1671,q1=1714,gb=3,gp=2),
'sol':dict(src='27971117',q0=1715,q1=1756,gb=3,gp=2),
'sobretudo':dict(src='27955542',q0=1757,q1=1793,gb=4,gp=2),
'escuroS':dict(src='27966025',q0=1794,q1=1818,gb=3,gp=2),
'ouro':dict(src='27966232',q0=1819,q1=1851,gb=3,gp=2),
}
def nq_plano(q):
    for n,p in PL.items():
        if p['q0']<=q<=p['q1']: return n
@functools.lru_cache(6)
def cam2(i,k):
    d=S+f'fc/cm/{i}_2'; F,B,A=cv2.imread(d+'_F.png'),cv2.imread(d+'_B.png'),cv2.imread(d+'_A.png',0)
    if k!=2: f=k/2; s=.42/f; F,B,A=[cv2.resize(cv2.GaussianBlur(z,(0,0),s),None,fx=f,fy=f,interpolation=cv2.INTER_AREA) for z in (F,B,A)]
    return F,B,A
class Plano:
    def __init__(s,nome,tol=.5):
        s.n=nome; s.p=PL[nome]; P=pontos(nome); s.cam=Cam(P=P,tol=s.p.get('tol',tol)); s.q0,s.q1=s.p['q0'],s.p['q1']; n=s.q1-s.q0+1; s.C=np.zeros((n,2,2,ND,ND)) ; f=S+f'cam/r_{nome}.npz'   # quadro, camada(0 fundo,1 pessoa), eixo, i, j
        if os.path.exists(f): s.C=np.load(f)['C']
    def coef(s,t):
        u=np.clip(t-s.q0,0,len(s.C)-1); a=int(np.floor(u)); b=min(a+1,len(s.C)-1); w=u-a; return s.C[a]*(1-w)+s.C[b]*w
    def mapa(s,t,c,W,k=1.):
        """mapa da camada c no instante t: (W,W) u,v na captura ampliada k"""
        I=s.cam.inv(t); D=s.coef(t)[c]; x=((np.arange(W)+.5)*1080/W-.5-539.5)/540; V=np.vander(x,ND,increasing=True)   # V[:,i]=x^i
        g=[(V@D[a].T@V.T) for a in (0,1)]   # g[y,x]=sum D[i,j] x^i y^j
        X=x*540+539.5; Xg=X[None,:]+g[0]; Yg=X[:,None]+g[1]; u=I[0,0]*Xg+I[0,1]*Yg+I[0,2]; v=I[1,0]*Xg+I[1,1]*Yg+I[1,2]; return np.float32((u+.5)*k-.5),np.float32((v+.5)*k-.5)
    def sub(s,t,W,k,borda=cv2.BORDER_REFLECT_101):
        F,B,A=cam2(s.p['src'],k); u,v=s.mapa(t,0,W,k); b=cv2.remap(B,u,v,1,borderMode=borda).astype(np.float32); u,v=s.mapa(t,1,W,k); f=cv2.remap(F,u,v,1,borderMode=borda).astype(np.float32); a=cv2.remap(A,u,v,1,borderMode=borda).astype(np.float32)/255; return b*(1-a[...,None])+f*a[...,None],a
    def n_sub(s,t,W,ob,passo,maxn):
        m=0
        for c in (0,1):
            z=np.exp(s.cam(t)[0]); u0,v0=s.mapa(t-ob/2,c,9); u1,v1=s.mapa(t+ob/2,c,9); m=max(m,float(np.hypot(u1-u0,v1-v0).max()*z))
        return int(np.clip(np.ceil(m*W/1080/passo),1,maxn)),m
    def quadro(s,t,W,ob=2.,passo=1.5,maxn=64,k=None):
        z=np.exp(s.cam(t)[0])*W/1080; k=k or (2 if z>1.05 else 1); n,_=s.n_sub(t,W,ob,passo,maxn); O=0;M=0
        for j in range(n): o,a=s.sub(t+((j+.5)/n-.5)*ob,W,k); O=O+o; M=M+a
        return O/n,M/n
    def dentro(s,t,W):
        """1 onde a captura existe (fora = borda espelhada)"""
        u,v=s.mapa(t,0,W); return ((u>2)&(v>2)&(u<1917)&(v<1077)).astype(np.float32)
from look import aplica_lut
def lum_(x): return cv2.cvtColor(np.clip(x,0,255).astype(np.float32),6)
def desloca(im,m,Dy,W,borda=cv2.BORDER_REFLECT_101):
    """mapa de deslocamento do proprio quadro: cada pixel busca a imagem Dy*(lum-.5)*2 px acima/abaixo (px de 1080)"""
    k=W/1080; X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(W,dtype=np.float32)); return cv2.remap(im,X,Y+np.float32(Dy*k*2*(m/255-.5)),1,borderMode=borda)
class PlanoOuro(Plano):
    """pessoa segue o movimento do fundo a partir de 1829 e a cabeca sai no tamanho medido (.79)"""
    def coef(s,t):
        c=Plano.coef(s,t).copy(); w=float(np.clip((t-1827)/5,0,1)); c[1]=c[1]*(1-w)+c[0]*w; return c
    def mapa(s,t,c,W,k=1.):
        u,v=Plano.mapa(s,t,c,W,k)
        if c==0: return u,v
        e=W/1080; cx=float(np.interp(t,[1819,1826,1838,1844,1851],[546,556,557,575,578]))*e; cy=472*e; y,x=np.mgrid[0:W,0:W].astype(np.float32); dx=x-cx; dy=y-cy; r=np.hypot(dx,dy*.85)/e; f=np.interp(r,[0,75,150,2000],[1.27,1.27,1.,1.]).astype(np.float32); return cv2.remap(u,cx+dx*f,cy+dy*f,1,borderMode=1),cv2.remap(v,cx+dx*f,cy+dy*f,1,borderMode=1)
    def quadro(s,t,W,ob=2.,passo=1.5,maxn=64,k=None):
        o,m=Plano.quadro(s,t,W,ob,passo,maxn,k); e=W/1080; cx=float(np.interp(t,[1819,1826,1838,1844,1851],[546,556,557,575,578]))*e; y,x=np.mgrid[0:W,0:W]; r=np.hypot((x-cx)/(52*e),(y-478*e)/(66*e)); w=np.clip((1.15-r)/.4,0,1)[...,None].astype(np.float32)
        o=np.float32(o); h=cv2.GaussianBlur(o,(0,0),30*e); return np.clip(o+(o-h)*1.1*w+18*w,0,255),m*0
class PlanoPb(Plano):
    """plano que abre o refrao: antes de Q0 a camera vem da tendencia e o quadro todo passa pelo mapa de deslocamento (liquido)"""
    Q0=1513; T0=1513.5; A_,P_=(lambda d:(d['a'],d['p']))(json.load(open(S+'cam/liq_pb_lei.json')))
    def __init__(s,nj=9):
        Plano.__init__(s,'pb'); c=s.cam; T=np.arange(s.Q0,s.Q0+nj); V=np.array([c(t) for t in T]); s.pf=[np.polyfit(T-s.Q0,V[:,j],1) for j in range(4)]; s.cam0=c; s.cam=s._cam=_Ext(s); s.L0=np.load(S+'campo/lut_pb0.npy')
        if not os.path.exists(S+'cam/r_pb.npz.liq'):   # 1a vez: residuo anterior a Q0 nao vale
            s.C[:s.Q0-s.q0]=s.C[s.Q0-s.q0:s.Q0-s.q0+3].mean(0)
    def D(s,t): return -s.A_*max(s.T0-t,0)**s.P_
    def alfa0(s,t,W):
        import texto_pb as X; return X.alfa_cru(t,W)
    def quadro(s,t,W,ob=2.,passo=1.5,maxn=64,k=None):
        o,m=Plano.quadro(s,t,W,ob,passo,maxn,k); D=s.D(t); sh=float(np.interp(t,[1487,1488,1489,1490,1491],[50,23,10,2,0]))*W/1080
        if W<300: a=None
        else: a=s.alfa0(t,W)
        o=np.float32(o); m=np.float32(m)
        if t<1515 and os.path.exists(S+'cam/pb_reg_f.json'):   # encaixe medido por ECC (pb_reg.py)
            A=np.array(json.load(open(S+'cam/pb_reg_f.json'))['M']); u=np.clip(t-1487,0,len(A)-1.001); i=int(u); M=np.float32(A[i]*(1-u+i)+A[i+1]*(u-i)); M[:,2]*=W/540; o,m=[cv2.warpAffine(z,M,(W,W),flags=1|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REFLECT) for z in (o,m)]
        if abs(D)>=.3:
            l=lum_(aplica_lut(o,s.L0))
            if a is not None: l=l*(1-a)+255*a
            if sh>.1: M=np.float32([[1,0,sh],[0,1,0]]); f=lambda z:cv2.warpAffine(z,M,(W,W),flags=1|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REFLECT); o,m,l=f(o),f(m),f(l); a=f(a) if a is not None else a
            o,m=desloca(o,l,D,W),desloca(m,l,D,W); a=desloca(a,l,D,W) if a is not None else a
        s.a=a; return o,m
class _Ext:
    def __init__(s,p): s.p=p
    def __call__(s,t): return s.p.cam0(t) if t>=s.p.Q0 else [float(np.polyval(c,t-s.p.Q0)) for c in s.p.pf]
    def inv(s,t):
        l,r,cx,cy=s(t); z=np.exp(l); r=np.radians(r); c,n=np.cos(r)/z,np.sin(r)/z; return np.array([[c,n,cx-c*539.5-n*539.5],[-n,c,cy+n*539.5-c*539.5]])
def NEG(q,W):
    """mascara (W,W) 0/1 do pedaco em negativo; None se nao tem"""
    if q in (1361,1362,1807): return np.ones((W,W),np.float32)
    if q in (1792,1793,1794,1795):
        k=1080/W; x=(np.arange(W)+.5)*k-.5; y=(np.arange(W)+.5)*k-.5; l=531.7+.0153*x; m=np.clip((y[:,None]-l[None])/k+.5,0,1).astype(np.float32); return m if q<1794 else 1-m
def ref(q,cinza=False):
    """quadro da referencia 1080 float, com o negativo desfeito"""
    R=cv2.imread(S+f'rf/{q:05d}.jpg').astype(np.float32); m=NEG(q,1080)
    if 1487<=q<=1534:
        from barra import fator; R=np.clip(R/fator(q,1080),0,255)
    if m is not None: m=m[...,None]; R=R*(1-m)+(255-R)*m
    return cv2.cvtColor(R,6) if cinza else R
FONTE={'tela':('comic/tela.png',3.,-120.,-450.),'lee':('fc/x2/lee.png',2.,0.,0.)}   # arquivo, k, desloc X e Y antes de ampliar
@functools.lru_cache(12)
def nivel(src,n):
    im=cv2.imread(S+FONTE[src][0]) if n==0 else nivel(src,n-1)
    return im if n==0 else cv2.resize(cv2.GaussianBlur(im,(0,0),.84),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
class PlanoTela(Plano):
    """uma camada so, fonte com escala propria; efeito liquido opcional (lei em cam/liq_<nome>_lei.json)"""
    def __init__(s,nome):
        Plano.__init__(s,nome); f=S+f'cam/liq_{nome}_lei.json'; s.lei=json.load(open(f)) if os.path.exists(f) else None; f=S+f'campo/lut_{nome}0.npy'; s.L0=np.load(f) if os.path.exists(f) else None
    def sub(s,t,W,k,borda=cv2.BORDER_REFLECT_101):
        arq,K,ox,oy=FONTE[s.p['src']]; z=np.exp(s.cam(t)[0])*W/1080/K; n=int(np.clip(np.floor(np.log2(1/max(z,1e-3))+.3),0,4)); im=nivel(s.p['src'],n); kk=K/2**n; u,v=s.mapa(t,0,W,1.); u=(u+ox+.5)*kk-.5; v=(v+oy+.5)*kk-.5; return cv2.remap(im,np.float32(u),np.float32(v),1,borderMode=borda).astype(np.float32),np.zeros((W,W),np.float32)
    def dentro(s,t,W):
        arq,K,ox,oy=FONTE[s.p['src']]; h,w=nivel(s.p['src'],0).shape[:2]; u,v=s.mapa(t,0,W); u=u+ox;v=v+oy; return ((u>1)&(v>1)&(u<w/K-2)&(v<h/K-2)).astype(np.float32)
    def D(s,t): 
        l=s.lei; return 0. if l is None else l['s']*l['a']*max(l['dir']*(t-l['t0']),0)**l['p']
    def quadro(s,t,W,ob=2.,passo=1.5,maxn=64,k=None,texto=None):
        o,m=Plano.quadro(s,t,W,ob,passo,maxn,k or 1); D=s.D(t)
        if texto is not None: o=texto(o)
        if abs(D)<.3: return o,m
        l=lum_(aplica_lut(np.float32(o),s.L0) if s.L0 is not None else o); return desloca(np.float32(o),l,D,W),m
from scipy.interpolate import CubicSpline,PchipInterpolator
@functools.lru_cache(4)
def chata(i,n):
    """captura inteira (sem recorte) ampliada 2x, reduzida n vezes"""
    im=cv2.imread(S+f'fc/x2/{i}.png') if n==0 else chata(i,n-1); return im if n==0 else cv2.resize(cv2.GaussianBlur(im,(0,0),.84),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
class PlanoChic(Plano):
    """plano com chicote: nos quadros CH a imagem inteira corre numa camada so, com azulejo espelhado nas bordas"""
    def __init__(s,nome):
        Plano.__init__(s,nome)
        if nome=='jaqueta':
            d=json.load(open(S+'cam/chicote_jaqueta.json')); KU,KV,x=d['KU'],d['KV'],np.array(d['x']); nu,nv=len(KU),len(KV); s.cv=(CubicSpline(KU,x[:nu]*10),PchipInterpolator(KV,x[nu:nu+nv]*6),PchipInterpolator(KV,x[nu+nv:nu+2*nv]*.02),PchipInterpolator(KV,x[nu+2*nv:]*.5)); s.lim=(KU[0],KU[-1]); s.ch=(1663,1670); s.Lx=None
        else:
            Q=[1670,1671,1672,1673,1674,1675,1676,1677,1678,1679,1680]; s.cv=(PchipInterpolator(Q,[372,465,560,655,725,780,829,866,894,915,932]),PchipInterpolator(Q,[540,541,542,544,547,550,552.5,552.5,551.8,550.4,548]),PchipInterpolator(Q,np.log([1.96,1.95,1.9,1.72,1.5,1.35,1.226,1.154,1.114,1.101,1.091])),PchipInterpolator(Q,[-1.5,-1.5,-1.5,-1.5,-1.4,-1.2,-.8,-.34,0,.24,.44])); s.lim=(1670,1680); s.ch=(1671,1677); s.Lx=PchipInterpolator([1671,1672,1673,1674,1675,1676,1677,1678],[600,540,470,360,245,150,100,75])
    def _I(s,t):
        t=np.clip(t,*s.lim); fu,fv,fl,fr=s.cv; z=np.exp(fl(t)); r=np.radians(fr(t)); c,n=np.cos(r)/z,np.sin(r)/z; return np.array([[c,n,fu(t)-c*539.5-n*539.5],[-n,c,fv(t)+n*539.5-c*539.5]]),float(z)
    def quadro(s,t,W,ob=2.,passo=1.5,maxn=90,k=None,texto=None):
        if not s.ch[0]<=t<=s.ch[1]: return Plano.quadro(s,t,W,ob,passo,min(maxn,64),k)
        I,z=s._I(t); n=int(np.clip(np.floor(np.log2(2/max(z*W/1080,1e-3))+.3),0,4)); im=chata(s.p['src'],n); kk=2/2**n; O=0
        L=float(s.Lx(t)) if s.Lx is not None else abs(float(s.cv[0](min(t+1,s.lim[1]))-s.cv[0](max(t-1,s.lim[0]))))*z; m=int(np.clip(np.ceil(L*W/1080/passo),1,maxn))
        for j in (np.arange(m)+.5)/m-.5:
            if s.Lx is None: J,_=s._I(t+j*ob)
            else: J=I.copy(); J[:,2]+=J[:,0]*j*L
            O=O+amostra(im,J,kk,W,borda=cv2.BORDER_REFLECT_101).astype(np.float32)
        return O/m,np.zeros((W,W),np.float32)
    def dentro(s,t,W): return np.ones((W,W),np.float32) if s.ch[0]<=t<=s.ch[1] else Plano.dentro(s,t,W)
@functools.lru_cache(60)
def larga(f,n):
    im=cv2.imread(S+f'pk/terno3/{f}.png') if n==0 else larga(f,n-1); return im if n==0 else cv2.resize(cv2.GaussianBlur(im,(0,0),.84),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
@functools.lru_cache(12)
def flx(f): d=np.load(S+f'pk/terno3/fl_{f}.npz'); return d['F'].astype(np.float32),d['B'].astype(np.float32)
class PlanoTerno(Plano):
    """fonte em movimento (clipe 24 q/s com a esquerda completada): instante tau(t) + interpolacao por fluxo; eco = copia ampliada por cima"""
    def __init__(s,nome):
        Plano.__init__(s,nome); T=np.array(json.load(open(S+'cam/terno_tq.json'))); s.tau=UnivariateSpline(T[:,0],T[:,1],k=3,s=.12); f=S+'cam/eco_terno.json'; s.eco=json.load(open(f)) if os.path.exists(f) else None
    def sub(s,t,W,k,borda=cv2.BORDER_REPLICATE):
        z=np.exp(s.cam(t)[0])*W/1080/2; n=int(np.clip(np.floor(np.log2(1/max(z,1e-3))+.3),0,4)); u,v=s.mapa(t,0,W,1.); ta=float(np.clip(s.tau(t),746,756.999)); f=min(int(ta),756); w=ta-f; F,B=flx(f); X=(u+420+.5)*992/996-.5; Y=(v-1+.5)*768/766-.5; X,Y=np.float32(X),np.float32(Y); r=lambda A:cv2.remap(A,X,Y,1,borderMode=cv2.BORDER_REPLICATE)*(996/992.); F,B=r(F),r(B); g=lambda i,D:cv2.remap(larga(i,n),np.float32((u+D[...,0]+420+.5)*2/2**n-.5),np.float32((v+D[...,1]-1+.5)*2/2**n-.5),1,borderMode=borda).astype(np.float32)
        o=g(f,-(1-w)*w*F+w*w*B)*(1-w)+g(f+1,(1-w)**2*F-w*(1-w)*B)*w; return o,np.zeros((W,W),np.float32)
    def dentro(s,t,W): u,v=s.mapa(t,0,W); return ((u>-415)&(v>3)&(u<572)&(v<763)).astype(np.float32)
    def quadro(s,t,W,ob=2.,passo=1.5,maxn=40,k=None,eco=True):
        o,m=Plano.quadro(s,t,W,ob,passo,maxn,k or 1)
        if s.eco is None or not eco: return o,m
        a,z,cx,cy=[float(np.interp(t,s.eco['q'],s.eco[c])) for c in ('a','z','cx','cy')]
        if a<.004: return o,m
        e=W/1080; cx,cy=(cx+.5)*e-.5,(cy+.5)*e-.5; g=cv2.warpAffine(o,np.float32([[1/z,0,cx-cx/z],[0,1/z,cy-cy/z]]),(W,W),flags=1|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE); return o*(1-a)+g*a,m
@functools.lru_cache(6)
def expr_F(n,k):
    F,_,_=cam2('27971068',2); F=F.copy(); e=cv2.imread(S+f'fc/cm/expr_{n}.png'); F[0:e.shape[0],784:784+e.shape[1]]=e
    return F if k==2 else cv2.resize(cv2.GaussianBlur(F,(0,0),.84),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
class PlanoFrente(Plano):
    """rosto muda de expressao (068 -> 069) de 1360 em diante: nivel n(q) de 0 a 16"""
    NIV=None
    def nivel(s,t):
        if s.NIV is not None: return s.NIV
        f=S+'cam/expr_niv.json'
        if not os.path.exists(f): return 0
        j=json.load(open(f)); return int(round(16*float(np.interp(t,j['q'],j['n']))))
    def sub(s,t,W,k,borda=cv2.BORDER_REFLECT_101):
        F,B,A=cam2(s.p['src'],k); n=s.nivel(t); F=expr_F(n,k) if n else F; u,v=s.mapa(t,0,W,k); b=cv2.remap(B,u,v,1,borderMode=borda).astype(np.float32); u,v=s.mapa(t,1,W,k); f=cv2.remap(F,u,v,1,borderMode=borda).astype(np.float32); a=cv2.remap(A,u,v,1,borderMode=borda).astype(np.float32)/255; return b*(1-a[...,None])+f*a[...,None],a
@functools.lru_cache(16)
def plano(n): return PlanoFrente(n) if n=='frente' else PlanoTerno(n) if n=='terno' else PlanoPb() if n=='pb' else PlanoOuro(n) if n=='ouro' else PlanoTela(n) if PL[n]['src'] in FONTE else PlanoChic(n) if n in ('jaqueta','dois') else Plano(n)
# bordas pretas rasgadas (jaqueta e dois): topo e base (px de 1080) e inclinacao
RQ=[1655,1656,1657,1658,1659,1660,1661,1662,1663,1664,1665,1666,1667,1668,1669,1670,1671,1672,1673,1674,1675,1676,1677,1678,1679,1680,1681,1682,1683,1684,1685,1686,1687,1688,1689,1690,1691,1692,1693]
RT=[-14,2,16,30,41,54,68,80,92,105,117,131,142,153,161,168,161,161,159,154,150,145,139,131,122,113,104,94,84,73,62,51,41,32,20,10,2,-6,-16]
RB=[1094,1079,1064,1047,1033,1019,1005,990,972,957,948,940,928,921,915,910,914,915,917,922,927,934,942,950,958,968,978,988,999,1011,1020,1031,1041,1051,1060,1068,1076,1084,1094]
RIT=[-15]*3+[-20]*13+[-23,-18,-17,-19,-19,-19,-19,-16,-14,-7,-4,3,9,12,15,16,16,18,22,21,15,10,5]
RIB=[-10,-14,-18,-22,-24,-25,-26,-27,-28,-28,-29,-30,-30,-31,-26,-26,-26,-13,-9,-4,-2,2,3,4,6,9,11,12,14,15,18,23,29,32,33,29,18,9,2]
def rasgo(q): return None if not RQ[0]<q<RQ[-1] else [float(np.interp(q,RQ,v)) for v in (RT,RB,RIT,RIB)]
