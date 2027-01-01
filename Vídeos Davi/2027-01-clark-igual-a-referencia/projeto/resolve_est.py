# resolve_est.py plano q0 q1 [sigma] : suaviza as estatisticas no tempo e guarda os campos (campo/<plano>/<q>.npz)
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from luz import *
from multiprocessing import Pool
import functools,time
cv2.setNumThreads(1)
pl,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); SG=float(sys.argv[4]) if len(sys.argv)>4 else 1.3
@functools.lru_cache(12)
def est(q):
    p=S+f'est/{pl}/{q:05d}.npz'
    if not os.path.exists(p): return None
    z=np.load(p); return {k:z[k] for k in z.files}
def um(q):
    R=max(1,int(np.ceil(2.4*SG))); L=[]
    for d in range(-R,R+1):
        if not a<=q+d<b: continue
        s=est(q+d)
        if s is not None: L.append((float(np.exp(-.5*(d/SG)**2)),s))
    c=resolve(soma(L),sum(p for p,_ in L)); np.savez(S+f'campo/{pl}/{q:05d}.npz',**{k:v.astype(np.float16) for k,v in c.items()}); return q
if __name__=='__main__':
    os.makedirs(S+f'campo/{pl}',exist_ok=True); t=time.time()
    with Pool(int(os.environ.get('P','3'))) as p: n=len(list(p.imap(um,range(a,b),chunksize=16)))
    print('campos',pl,n,round(time.time()-t))
