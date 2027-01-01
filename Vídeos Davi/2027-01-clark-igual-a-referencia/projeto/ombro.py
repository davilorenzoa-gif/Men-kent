# ombro.py : plano de abertura (q 0..105). uma captura so, zoom puro medido + residuo de movimento das pessoas na grade da captura; faixas = mesma cena 1.8625x com desfoque
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from campo import *; from look import aplica_lut
from scipy.interpolate import UnivariateSpline
ID='27971057'; C0=(959.75,541.6); GX,GY=240,135; FB=1.8625; SB=12.3
_Z=np.load(S+'cam/ombro_raft.npy'); _sp=UnivariateSpline(_Z[:,0],np.log(_Z[:,1]),k=3,s=len(_Z)*(.0012**2))
def z(t): return float(np.exp(_sp(np.clip(t,0,105))))
def prepara():
    """residuo (px da captura) na grade GX x GY da captura, suavizado no tempo"""
    u=(np.arange(GX)+.5)*8-.5; v=(np.arange(GY)+.5)*8-.5; U,V=np.meshgrid(u.astype(np.float32),v.astype(np.float32)); D=[];Wt=[]
    for q in range(106):
        b=bruto('ombro',f'{q:05d}',ID); d,w=b; M=mapa_abs(d)-HP/z(q); zz=z(q); xr=(U-C0[0])*zz+539.5; yr=(V-C0[1])*zz+539.5; mx=np.float32((xr+.5)*K5-.5); my=np.float32((yr+.5)*K5-.5)
        P0=np.stack([(Xg/K5-539.5)/zz+C0[0],(Yg/K5-539.5)/zz+C0[1]],-1); r=np.float32(M-P0); w=np.float32(w*(np.hypot(r[...,0],r[...,1])<14)); r=cv2.remap(r,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT); ww=cv2.remap(w,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT); ww[(xr<4)|(xr>1075)|(yr<4)|(yr>1075)]=0; ww[:2]=0; ww[-2:]=0; D.append(r); Wt.append(ww)
    D=np.stack(D);Wt=np.stack(Wt); O=[]
    for q in range(106):
        n=0;s=0
        for a in range(-7,8):
            if 0<=q+a<106: g=np.exp(-.5*(a/2.6)**2); n=n+D[q+a]*(Wt[q+a]*g)[...,None]; s=s+Wt[q+a]*g
        o=None; s=np.minimum(s/4,1.)
        n=n/4
        for sg in (30,12,5,2.2,1.1): a=cv2.GaussianBlur(np.dstack([n,s]).astype(np.float32),(0,0),sg); o=a[...,:2]/np.maximum(a[...,2:],1e-4) if o is None else (a[...,:2]+.04*o)/(a[...,2:]+.04)
        O.append(o)
    np.save(S+'src/ombro_res.npy',np.stack(O).astype(np.float16))
_R=None
def res(q):
    global _R
    if _R is None: _R=np.load(S+'src/ombro_res.npy').astype(np.float32)
    a=int(np.clip(np.floor(q),0,105)); u=float(np.clip(q-a,0,1)); return np.float32(_R[a]*(1-u)+_R[min(a+1,105)]*u)
@functools.lru_cache(2)
def fonte(k): 
    if k==2: return cv2.imread(S+f'fc/x2/{ID}.png')
    return cv2.imread(S+f'fc/hd/{ID}.jpg')
@functools.lru_cache(6)
def piram(e):
    """fonte filtrada pra escala e (px saida por px captura), passos de 4%"""
    s=float(np.exp(e*.04))
    if s>=1.05: return 2,fonte(2)
    k=2 if s>.9 else 1; f=fonte(k); z_=s/k
    return k,(cv2.GaussianBlur(f,(0,0),.5*np.sqrt(max(1/z_**2-1,0))) if z_<.97 else f)
EC=(-.0017,-.0012,.0026)   # aberracao cromatica radial (B,G,R), constante no espaco da captura
_T=np.load(S+'src/ombro_fino.npy') if os.path.exists(S+'src/ombro_fino.npy') else np.zeros((2,4)); _Ts=cv2.GaussianBlur(np.pad(_T[:,1:],((8,8),(0,0)),'edge').astype(np.float32).reshape(-1,1,3),(1,0),sigmaX=.1,sigmaY=2.).reshape(-1,3)[8:-8]
def fino(q): return [float(np.interp(q,_T[:,0],_Ts[:,j])) for j in range(3)]
def quadro(q,W,zz,r,cromo=True):
    """cena com zoom zz em W x W (uint8)"""
    s=W/1080; k,f=piram(int(round(np.log(zz*s)/.04))); c=(np.arange(W,dtype=np.float32)+.5)/s-.5; e_,dx_,dy_=fino(q); x=((c-539.5)*(1+e_/1000)+dx_)/zz; y=((c-539.5)*(1+e_/1000)+dy_)/zz; X,Y=np.meshgrid(x.astype(np.float32),y.astype(np.float32)); d=cv2.remap(r,(X+C0[0]+.5)/8-.5,(Y+C0[1]+.5)/8-.5,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); dx=d[...,0]+C0[0]+.5; dy=d[...,1]+C0[1]+.5
    if not cromo: return cv2.remap(f,np.float32((X+dx)*k-.5),np.float32((Y+dy)*k-.5),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    ch=canais(k,int(round(np.log(zz*s)/.04)))
    return cv2.merge([cv2.remap(ch[j],np.float32((X*(1+e)+dx)*k-.5),np.float32((Y*(1+e)+dy)*k-.5),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE) for j,e in enumerate(EC)])
@functools.lru_cache(4)
def canais(k,e): return [np.ascontiguousarray(c) for c in cv2.split(piram(e)[1])]
OB=1.0   # fracao do quadro com o obturador aberto
def tempos(q,W,ob=None):
    ob=OB if ob is None else ob; v=abs(np.log(z(min(q+.5,105))/z(max(q-.5,0)))); e=v*ob*W*.62; n=int(np.clip(np.ceil(e/1.6),1,24)); return [1.] if n==1 else None,n,ob
def dentro(q,W,zz,macio=1.2):
    s=W/1080; h=540*zz; c=(np.arange(W,dtype=np.float32)+.5)/s-.5; a=539.5+(0-C0[1]-.5)*zz; b=539.5+(1080-C0[1]-.5)*zz; return np.clip((c-a)*s/macio+.5,0,1)*np.clip((b-c)*s/macio+.5,0,1)
def base(q,W,ob=None,pessoa=False):
    _,n,ob=tempos(q,W,ob); r=res(q); A=0; M=0
    for j in range(n):
        t=q+((j+.5)/n-.5)*ob; zz=z(t); m=dentro(q,W,zz); A=A+quadro(q,W,zz,r).astype(np.float32)*m[:,None,None]; M=M+m
    M=M/n; A=A/n
    if M.min()<.999:
        n2=270; zz=z(q)*FB; B=quadro(q,540,zz,r,False).astype(np.float32); B=cv2.GaussianBlur(B,(0,0),SB/2); B=cv2.resize(B,(W,W),interpolation=cv2.INTER_CUBIC); A=A+B*(1-M)[:,None,None]
    P=np.repeat(M[:,None],W,1).astype(np.float32); return (A,P) if pessoa else A
def bordas(q): zz=z(q); return 539.5+(0-C0[1]-.5)*zz,539.5+(1080-C0[1]-.5)*zz
_L=None
def base_cor(q,W):
    global _L
    if _L is None: _L=np.load(S+'src/ombro_lut.npy')
    O,P=base(q,W,pessoa=True); return aplica_lut(O,_L),P
def livre_q(q):
    m=livre(q).copy(); a,b=bordas(q)
    for y in (a,b): y0,y1=int(y-17),int(y+17); m[max(y0,0):max(y1,0)]=0
    return m
if __name__=='__main__':
    if 'prep' in sys.argv: prepara(); print('residuo ok',np.abs(np.load(S+'src/ombro_res.npy')).mean())
    if 'lut' in sys.argv:
        from look import ajusta_lut; X=[];Y=[];Wt=[]; rg=np.random.default_rng(1)
        for q in list(range(0,10,3))+list(range(28,106,6)):
            O,P=base(q,1080,pessoa=True); R=cv2.imread(S+f'rf/{q:05d}.jpg').astype(np.float32); w=livre_q(q)*(P>.99); a=cv2.GaussianBlur(O,(0,0),2.2); b=cv2.GaussianBlur(R,(0,0),2.2); yy,xx=np.where(w>0); j=rg.integers(0,len(yy),26000); X.append(a[yy[j],xx[j]]); Y.append(b[yy[j],xx[j]])
        X=np.concatenate(X);Y=np.concatenate(Y); L=ajusta_lut(X,Y,lam=.05); W_=np.ones(len(X))
        for _ in range(3): e=np.abs(aplica_lut(X[None],L)[0]-Y).mean(1); W_=1/(1+(e/12)**2); L=ajusta_lut(X,Y,W_,lam=.05)
        print('LUT erro',np.median(e),e.mean()); np.save(S+'src/ombro_lut.npy',L)
