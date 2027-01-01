# cor2.py nome [q0 q1] : banco de borrao + campos refeitos com o borrao ja aplicado (planos do refrao, menos o gibi)
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from drop_cor import *; from drop_cor import _luts; from banco import aplica_banco; import nucleo as Nu
NUC=dict(np.load(S+'cam/nuc_escuroS.npz')) if os.path.exists(S+'cam/nuc_escuroS.npz') else None
@functools.lru_cache(2)
def _b1806(W):
    """quadro 1806 do escuroS pronto, no tamanho W (base do borrao radial 1807-1818)"""
    o,m=base2('escuroS',1806,W,True); z=np.load(S+'campo/escuroS/01806.npz'); c={k:z[k].astype(np.float32) for k in z.files}; return np.clip(aplica(o,c,W,m),0,255),m
def base2(n,q,W,puro=False):
    if n=='escuroS' and q>=1807 and NUC is not None and not puro:
        b,m=_b1806(W); qs=list(NUC['q'].astype(int)); 
        if q<qs[0]: return b.copy(),m
        return Nu.aplica2(b,NUC['P'][qs.index(q)],len(NUC['zs']),len(NUC['cens']),NUC['zs'],NUC['cens'],W),m
    o,m=base_cor(n,q,W); o=np.float32(np.clip(o,0,262)); b=aplica_banco(o,n,q,W)
    if n=='sol' and 1735<=q<=1752:   # o banco borrava o close: volta a nitidez e poe clarao
        w=float(np.interp(q,[1735,1737,1742,1747,1752],[0,.85,.75,.6,0])); k=W/1080; h=np.maximum(o-165,0); g=cv2.GaussianBlur(h,(0,0),38*k)*1.5+cv2.GaussianBlur(h,(0,0),12*k)*.6; b=b*(1-w)+(o+g)*w
    return b,m
def um2(a):
    n,q=a; O,P=base2(n,q,1080); r=ref(q); return q,estat(O,r,livre(n,q),P)
def refaz(n,Q,sg=.6,NP=4):
    """refaz os campos dos quadros Q (e usa vizinhos +-2 pra suavizar)"""
    p=PL[n]; Q=sorted({q+d for q in Q for d in (-1,0,1) if p['q0']<=q+d<=p['q1']}); N=sorted({q+d for q in Q for d in range(-2,3) if p['q0']<=q+d<=p['q1']})
    with Pool(NP) as po: E=dict(po.imap_unordered(um2,[(n,q) for q in N]))
    for q in Q:
        L=[(float(np.exp(-.5*(d/sg)**2)),E[q+d]) for d in range(-2,3) if q+d in E and np.exp(-.5*(d/sg)**2)>.01]; c=resolve(soma(L),sum(x for x,_ in L)); np.savez(S+f'campo/{n}/{q:05d}.npz',**{k:v.astype(np.float16) for k,v in c.items()})
    return Q
def quadro2(n,q,W,nit=1.):
    o,m=base2(n,q,W); z=np.load(S+f'campo/{n}/{q:05d}.npz'); c={k:z[k].astype(np.float32) for k in z.files}; return aplica(o,c,W,m,nit)
if __name__=='__main__':
    import banco as Bk
    for n in sys.argv[1].split(','):
        D=json.load(open(S+f'cam/banco_{n}.json')) if os.path.exists(S+f'cam/banco_{n}.json') else {}; Q=[int(q) for q,w in D.items() if w.get('i',0)<.97]; t=time.time(); R=refaz(n,Q) if Q else []; print(n,'refeitos',len(R),round(time.time()-t),flush=True)
