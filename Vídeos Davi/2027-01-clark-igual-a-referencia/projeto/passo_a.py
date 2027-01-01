# passo_a.py plano q0 q1 : para cada quadro, base limpa em 1080 -> LUT -> estatisticas de luz contra a referencia (est/<plano>/<q>.npz)
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
import importlib,os,time
from multiprocessing import Pool
pl,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); 
from luz import *
cv2.setNumThreads(1)
mod=importlib.import_module(pl)
def um(q):
    o=S+f'est/{pl}/{q:05d}.npz'
    if os.path.exists(o): return 0
    O,P=mod.base_cor(q,1080); r=cv2.imread(S+f'rf/{q:05d}.jpg').astype(np.float32); w=mod.livre_q(q); s=estat(O,r,w,P); np.savez(o+'.tmp.npz',**s); os.rename(o+'.tmp.npz',o); return 1
if __name__=='__main__':
    os.makedirs(S+f'est/{pl}',exist_ok=True); t=time.time()
    with Pool(int(os.environ.get('P','3'))) as p:
        n=0
        for k,v in enumerate(p.imap(um,range(a,b),chunksize=4)):
            n+=v
            if k%60==0: print(k,round(time.time()-t),flush=True)
    print('pronto',n,round(time.time()-t))
