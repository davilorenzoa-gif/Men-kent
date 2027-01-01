# campo.py : mapa de movimento suavizado no tempo e preenchido sob as letras
import json,os,numpy as np,cv2,functools,glob,sys
S='/tmp/claude-0/s/511899159780/scratchpad/'
sys.path.insert(0,S+'src')
from masc import livre
N=544; K5=N/1080; HP=.5/K5-.5   # o indice i da grade RAFT fica em (i+.5)/K5-.5 px da referencia
Xg,Yg=np.meshgrid(np.arange(N,dtype=np.float32),np.arange(N,dtype=np.float32))
@functools.lru_cache(64)
def bruto(pl,t,i,letras=True):
    """deslocamento (fonte px) relativo a identidade transladada, e peso"""
    p=S+f'mov/{pl}/{t}_{i[-4:]}.npz'
    if not os.path.exists(p): return None
    z=np.load(p); A=z['A']; F=z['F'].astype(np.float32); B=(np.diag([K5,K5,1])@np.vstack([A,[0,0,1]]))[:2]; I=cv2.invertAffineTransform(B.astype(np.float64)); U=Xg+F[...,0]; V=Yg+F[...,1]
    M=np.stack([I[0,0]*U+I[0,1]*V+I[0,2],I[1,0]*U+I[1,1]*V+I[1,2]],-1).astype(np.float32); e=cv2.resize(z['e'].astype(np.float32)/120,(N,N)); w=np.exp(-(e/.75)**2)+.02
    if letras: w=w*(cv2.erode(livre(int(t),N),np.ones((5,5),np.uint8))>0)
    # fora da fonte nao vale
    w=w*((U>-3)&(V>-3)); return M-np.stack([Xg/K5,Yg/K5],-1),w.astype(np.float32)
def conv(d,w,base=None,S_=(1.2,3,8,20,50),eps=.05):
    """convolucao normalizada do grosso pro fino"""
    o=None
    for s in S_[::-1]:
        k=max(1,int(s//3)); 
        a=cv2.resize(np.dstack([d*w[...,None],w]),(N//k,N//k),interpolation=cv2.INTER_AREA) if k>1 else np.dstack([d*w[...,None],w]); a=cv2.GaussianBlur(a,(0,0),s/k); a=cv2.resize(a,(N,N),interpolation=cv2.INTER_LINEAR) if k>1 else a
        n,den=a[...,:2],a[...,2:]
        if o is None: o=n/np.maximum(den,1e-4)
        else: o=(n+eps*o)/(den+eps)
    return o
def suave(pl,ts,j,i,sig=1.4,letras=True,rj=4):
    """ts: lista de nomes de tempo (str) em ordem; j: indice; devolve deslocamento final (N,N,2)"""
    num=0;den=0
    for a in range(-rj,rj+1):
        if not 0<=j+a<len(ts): continue
        b=bruto(pl,ts[j+a],i,letras)
        if b is None: continue
        g=np.exp(-.5*(a/sig)**2); num=num+b[0]*(b[1]*g)[...,None]; den=den+b[1]*g
    den=np.float32(den); d=np.float32(num)/np.maximum(den,1e-4)[...,None]; return conv(d,np.minimum(den,1.2))
def mapa_abs(d): return d+np.stack([Xg/K5,Yg/K5],-1)
def desenha(src,d,W,k=1.):
    m=cv2.resize(d.astype(np.float32),(W,W),interpolation=cv2.INTER_CUBIC); c=(np.arange(W,dtype=np.float32)+.5)*1080/W-.5; X,Y=np.meshgrid(c,c); u=m[...,0]+X-HP; v=m[...,1]+Y-HP
    return cv2.remap(src,(u+.5)*k-.5,(v+.5)*k-.5,cv2.INTER_CUBIC if k>1 else cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
