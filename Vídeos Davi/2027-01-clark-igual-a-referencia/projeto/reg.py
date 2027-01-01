# reg.py : registro denso fonte HD -> quadro da referencia (similaridade + RAFT). Devolve mapa (x,y) da fonte p/ cada px de saida
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src'); sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/cam')
from fluxo import *
import functools
@functools.lru_cache(40)
def hd(i): return cv2.imread(S+f'fc/hd/{i}.jpg') if len(str(i))==8 and str(i).isdigit() else cv2.imread(S+str(i))
@functools.lru_cache(8)
def refq(q): return cv2.imread(S+f'rf/{q:05d}.jpg')
def ini(src,A,n):
    """fonte levada ao quadro n x n pela afim A (fonte->1080)"""
    k=n/1080; B=(np.diag([k,k,1])@np.vstack([A,[0,0,1]]))[:2]; z=np.hypot(B[0,0],B[1,0]); s=src
    if z<.8: s=cv2.GaussianBlur(s,(0,0),.42/z)
    return cv2.warpAffine(s,B,(n,n),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE),B
def mapa(B,F):
    """mapa saida(n) -> fonte, dado B (fonte->n) e F (ref->ini)"""
    n=F.shape[0]; X,Y=np.meshgrid(np.arange(n,dtype=np.float32),np.arange(n,dtype=np.float32)); I=cv2.invertAffineTransform(B.astype(np.float64)); U=X+F[...,0]; V=Y+F[...,1]
    return np.stack([I[0,0]*U+I[0,1]*V+I[0,2],I[1,0]*U+I[1,1]*V+I[1,2]],-1).astype(np.float32)
def registra(q,i,A,n=544,it=12,r=None):
    src=hd(i); r=refq(q) if r is None else r; r=cv2.resize(r,(n,n),interpolation=3); w,B=ini(src,A,n); F=fluxo([r],[w],it)[0]; return mapa(B,F),F,w,r
def aplica(src,Mp,N,k=1.):
    """desenha em N x N; src pode ser a versao ampliada k vezes"""
    m=cv2.resize(Mp,(N,N),interpolation=cv2.INTER_CUBIC); return cv2.remap(src,m[...,0]*k+(k-1)/2,m[...,1]*k+(k-1)/2,cv2.INTER_LANCZOS4 if k<=1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
