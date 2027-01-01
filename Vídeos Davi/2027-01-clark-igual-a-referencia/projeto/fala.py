# fala.py : base (fonte limpa registrada) dos planos falados em qualquer quadro/tamanho
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from campo import *; import camadas
@functools.lru_cache(24)
def m2(pl,t,i):
    p=S+f'mov2/{pl}/{t}_{i[-4:]}.npz'
    if not os.path.exists(p): return None
    z=np.load(p); return z['f'].astype(np.float32),cv2.resize(z['b'].astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC)
def mapas(pl,i,ta,tb,u):
    a=m2(pl,ta,i); b=m2(pl,tb,i) if u>0 else a
    if a is None: a=b
    if b is None: b=a
    return [x*(1-u)+y*u for x,y in zip(a,b)] if u>0 else a
def compoe(i,F,Bk,W,k):
    f,b,a=camadas.cam(i,k); 
    if W<=540: 
        s=.42*1080*k/W; f,b,a=_mini(i,k,W)
    X=desenha(f,F,W,k).astype(np.float32); Y=desenha(b,Bk,W,k).astype(np.float32); A=desenha(a,F,W,k).astype(np.float32)/255; A=np.clip(A,0,1)[...,None]; return X*A+Y*(1-A),A[...,0]
@functools.lru_cache(8)
def _mini(i,k,W):
    s=.42*1080*k/W; return tuple(cv2.GaussianBlur(x,(0,0),s) for x in camadas.cam(i,k))
