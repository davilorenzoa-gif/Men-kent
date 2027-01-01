# faixa.py : halo opaco atras das letras (a original cobre o fundo perto do texto). S = luz lisa da referencia em volta das letras; m = quanto cobre, pela distancia ate a letra
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from letra_mod import *; from masc import livre
import os
PERF={'tem':(14,5.),'razao':(14,5.),'estive':(10,6.),'nos':(10,6.),'heroi':(10,6.),'momento':(10,6.),'nao':(10,6.),'passado':(10,6.),'tao':(7,4.),'com':(7,4.)}
def vis(g,i,q,r=6.):
    a,b=FAIXA[g][i]; return float(np.clip((q-a+r)/r,0,1)*np.clip((b+r-q)/r,0,1))
def formas(q,n=540):
    """por grupo: uniao das letras (0..visibilidade) em n x n"""
    k=n/1080; o={}
    for g,i in ativas(q,6):
        v=vis(g,i,q)
        if v<=0: continue
        P=pose(g,i,q); c=quad(g,i,P)*k; x0,y0=np.maximum(np.floor(c.min(0)).astype(int)-3,0); x1,y1=np.minimum(np.ceil(c.max(0)).astype(int)+3,n)
        if x1-x0<2 or y1-y0<2: continue
        a=mapa(g,i,P,int(x0),int(y0),int(x1-x0),int(y1-y0),k); z=o.setdefault(g,np.zeros((n,n),np.float32)); z[y0:y1,x0:x1]=np.maximum(z[y0:y1,x0:x1],np.clip(a*1.6,0,1)*v)
    return o
def mascara(q,n=540):
    k=n/1080; m=np.zeros((n,n),np.float32)
    for g,z in formas(q,n).items(): r,s=PERF[g]; t=max(1,int(round(r*k))); m=np.maximum(m,cv2.GaussianBlur(cv2.dilate(z,cv2.getStructuringElement(2,(2*t+1,2*t+1))),(0,0),s*k))
    return np.clip(m,0,1)
def lisa(R,w,n=270):
    """R 1080 float, w 1 = pixel livre -> imagem lisa n x n x 3 (convolucao normalizada, do grosso pro fino)"""
    f=n/1080; a=cv2.resize(R*w[...,None],(n,n),interpolation=cv2.INTER_AREA); b=cv2.resize(w.astype(np.float32),(n,n),interpolation=cv2.INTER_AREA); o=None
    for s in (70,35,18,9.): A=cv2.GaussianBlur(a,(0,0),s*f); D=cv2.GaussianBlur(b,(0,0),s*f)[...,None]; o=A/np.maximum(D,1e-4) if o is None else (A+.05*o)/(D+.05)
    return o
def livre2(q):
    w=np.ones((540,540),np.uint8)
    for z in formas(q,540).values(): w&=(cv2.dilate((z>.08).astype(np.uint8),cv2.getStructuringElement(2,(5,5)))==0).astype(np.uint8)
    return cv2.resize(w,(1080,1080),interpolation=cv2.INTER_NEAREST).astype(np.float32)
def S_de(q):
    p=S+f'faixa/{q:05d}.npz'; 
    if not os.path.exists(p): return None
    return np.load(p)['s'].astype(np.float32)
def aplica_faixa(B,q,W):
    q=int(round(q)); 
    if not ativas(q,6): return B
    s=S_de(q)
    if s is None: return B
    M=np.clip(cv2.resize(mascara(q),(W,W),interpolation=cv2.INTER_LINEAR),0,1)[...,None]; s=cv2.GaussianBlur(cv2.resize(s,(540,540),interpolation=cv2.INTER_LINEAR),(0,0),1.2); s=cv2.resize(s,(W,W),interpolation=cv2.INTER_LINEAR); return B*(1-M)+s*M
if __name__=='__main__':
    from multiprocessing import Pool
    cv2.setNumThreads(1); os.makedirs(S+'faixa',exist_ok=True); CAD=('caixa',)
    def um(q):
        if not ativas(q,6): return 0
        N=D=0
        for d in (-3,-2,-1,0,1,2,3):
            if (q<106)!=(q+d<106) or (q<574)!=(q+d<574): continue
            R=cv2.imread(S+f'rf/{q+d:05d}.jpg').astype(np.float32); p=np.exp(-.5*(d/1.5)**2); N=N+p*lisa(R,livre2(q+d)); D+=p
        np.savez(S+f'faixa/{q:05d}.npz',s=(N/D).astype(np.float16)); return 1
    a,b=int(sys.argv[1]),int(sys.argv[2])
    with Pool(int(os.environ.get('P','2'))) as P: print('faixa',sum(P.imap(um,range(a,b),chunksize=8)))
