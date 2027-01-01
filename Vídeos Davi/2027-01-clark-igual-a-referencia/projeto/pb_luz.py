# pb_luz.py : luz do plano P&B como ganho de baixa frequencia por canal (sem achatar contraste) -> campo/pb_ganho.npz
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
import numpy as np,cv2,functools; S='/tmp/claude-0/s/511899159780/scratchpad/'
def azul(o):   # camiseta azul da foto: na referencia nao aparece
    e=np.clip((o[...,0]-np.maximum(o[...,2],o[...,1]*.85)-28)/30,0,1)[...,None]; return o*(1-e)+(o.min(2,keepdims=True)*.45+6)*e
def um(q):
    from cor2 import base2; from drop import ref; from drop_gn import area; import texto_pb as X; X.TXT='MARCIN_FUTURE'
    N=270; r=lambda z:cv2.resize(np.float32(np.clip(z,0,255)),(N,N),interpolation=3); w=r(area('pb',q).astype(np.float32)*255)/255; w=np.squeeze(w); w=(w>.9).astype(np.float32); B=r(base2('pb',q,1080)[0]); R=r(ref(q)); g=lambda z:cv2.GaussianBlur(z,(0,0),8)
    B=azul(B); d=g(w)[...,None]+.03; G=(g(R*w[...,None])+4*d+.03*100)/(g(B*w[...,None])+4*d+.03*100); return q,cv2.resize(np.clip(G,.35,2.2),(68,68),interpolation=3)
@functools.lru_cache(1)
def _g(): z=np.load(S+'campo/pb_ganho.npz'); return z['q'],z['g']
def luz_pb(o,q,W):
    Q,g=_g(); i=float(np.clip(q-Q[0],0,len(Q)-1.001)); a=int(i); G=cv2.resize(g[a]*(1-i+a)+g[a+1]*(i-a),(W,W),interpolation=cv2.INTER_CUBIC); o=azul(np.clip(o,0,262)); return o*G
if __name__=='__main__':
    from multiprocessing import Pool
    from scipy.ndimage import gaussian_filter1d
    cv2.setNumThreads(1)
    with Pool(3) as p: R=sorted(p.map(um,range(1487,1531),chunksize=2),key=lambda r:r[0])
    np.savez(S+'campo/pb_ganho.npz',q=np.array([r[0] for r in R]),g=gaussian_filter1d(np.array([r[1] for r in R]),.8,axis=0,mode='nearest').astype(np.float32))
