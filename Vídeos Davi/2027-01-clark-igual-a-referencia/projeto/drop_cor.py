# drop_cor.py nome [sigma] : LUT do plano + campos de luz (est -> campo/<nome>) ; W=1080
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from drop import *; from luz import *; from look import ajusta_lut,aplica_lut
from drop_gn import area
from multiprocessing import Pool
import time
cv2.setNumThreads(1)
QL={'frente':[1352,1356,1360,1364,1368,1374,1382,1390],'peito1':[1404,1408,1412,1416,1420,1440,1444,1464],'peito2':range(1617,1621),'lee':range(1628,1634),'terno':range(1585,1607,3),'tumulo':range(1540,1562,3),'sobretudo':range(1764,1786,3),'escuroS':range(1797,1807,2),'ouro':range(1826,1841,2),'jaqueta':range(1642,1660,3),'dois':range(1686,1704,3),'sol':range(1725,1738,2),'pb':range(1508,1530,3)}
def livre(n,q): return area(n,q)
def par(a):
    n,q=a; o,m=plano(n).quadro(q,1080); r=ref(q); w=livre(n,q)*plano(n).dentro(q,1080); b=lambda z:cv2.resize(cv2.GaussianBlur(z,(0,0),3),(180,180),interpolation=cv2.INTER_AREA); x,y,w=b(o),b(r),b(w)
    # casa a exposicao geral do quadro (lampejo) antes: fica pros campos
    return x[w>.98],y[w>.98]
@functools.lru_cache(8)
def _luts(n): return np.load(S+f'campo/lut_{n}.npy'),(np.load(S+f'campo/lutq_{n}.npy').astype(np.float32) if os.path.exists(S+f'campo/lutq_{n}.npy') else None)
def lut(n,q): L,D=_luts(n); return L if D is None else L+D[q-PL[n]['q0']]
EC=.0016   # o vermelho e ~1,6 por mil maior que o azul/verde (aberracao da lente)
def cromo(o,W):
    c=(W-1)/2; z=1+EC; r=cv2.warpAffine(o[...,2],np.float32([[1/z,0,c-c/z],[0,1/z,c-c/z]]),(W,W),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE); o=o.copy(); o[...,2]=r; return o
def base_cor(n,q,W):
    o,m=plano(n).quadro(q,W); return aplica_lut(cromo(np.float32(o),W),lut(n,q)),m
def ajusta_res(X,D,W,n=13,lam=.15,lid=.02):
    """LUT do que falta (D) sobre a LUT do plano, lisa e puxada pra zero"""
    from scipy.sparse import coo_matrix,diags; import scipy.sparse as sp; from scipy.sparse.linalg import factorized
    m=len(X); s=(n-1)/255.; P=np.clip(X,0,255)*s; I=np.minimum(P.astype(int),n-2); F=P-I; rows=[];cols=[];vals=[]
    for a in (0,1):
        for b in (0,1):
            for c in (0,1): w=(F[:,0] if a else 1-F[:,0])*(F[:,1] if b else 1-F[:,1])*(F[:,2] if c else 1-F[:,2]); rows.append(np.arange(m)); cols.append((I[:,0]+a)*n*n+(I[:,1]+b)*n+I[:,2]+c); vals.append(w)
    A=coo_matrix((np.concatenate(vals),(np.concatenate(rows),np.concatenate(cols))),shape=(m,n**3)).tocsr(); AtA=(A.T@diags(W)@A)/W.sum()*n**2; idx=np.arange(n**3).reshape(n,n,n); R=sp.csr_matrix((n**3,n**3))
    for ax in range(3): a=np.take(idx,range(0,n-2),ax).ravel(); b=np.take(idx,range(1,n-1),ax).ravel(); c=np.take(idx,range(2,n),ax).ravel(); k=len(a); S_=coo_matrix((np.concatenate([np.ones(k),-2*np.ones(k),np.ones(k)]),(np.tile(np.arange(k),3),np.concatenate([a,b,c]))),shape=(k,n**3)).tocsr(); R=R+S_.T@S_
    f=factorized((AtA+lam*R+lid*sp.identity(n**3)).tocsc()); return np.stack([f(np.asarray(A.T@(W*D[:,c])).ravel()/W.sum()*n**2) for c in range(3)],-1).reshape(n,n,n,3).astype(np.float32)
def um(a):
    n,q=a; O,P=base_cor(n,q,1080); r=ref(q); return q,estat(O,r,livre(n,q),P)
def campos(n,sg,E):
    p=PL[n]; os.makedirs(S+f'campo/{n}',exist_ok=True)
    for q in range(p['q0'],p['q1']+1):
        L=[(float(np.exp(-.5*(d/sg)**2)),E[q+d]) for d in range(-3,4) if q+d in E and np.exp(-.5*(d/sg)**2)>.01]; c=resolve(soma(L),sum(x for x,_ in L)); np.savez(S+f'campo/{n}/{q:05d}.npz',**{k:v.astype(np.float16) for k,v in c.items()})
if __name__=='__main__':
    n=sys.argv[1]; sg=float(sys.argv[2]) if len(sys.argv)>2 else .6; p=PL[n]; t=time.time(); NP=int(os.environ.get('P','2'))
    with Pool(NP) as po: R=po.map(par,[(n,q) for q in QL[n]])
    X=np.concatenate([r[0] for r in R]); Y=np.concatenate([r[1] for r in R]); W=np.ones(len(X))
    for _ in range(4): L=ajusta_lut(X,Y,W,lam=.05); e=np.abs(aplica_lut(X[None].astype(np.float32),L)[0]-Y).mean(1); W=1/(1+(e/12)**2)
    np.save(S+f'campo/lut_{n}.npy',L); print(n,'lut',len(X),'erro mediano',round(float(np.median(e)),2),round(time.time()-t),flush=True)
    Q=list(range(p['q0'],p['q1']+1))
    with Pool(NP) as po: R=dict(zip(Q,po.map(par,[(n,q) for q in Q])))
    DL=[]
    for q in Q:
        XX=[];DD=[];WW=[]
        for d,w in ((-1,.2),(0,1.),(1,.2)):
            if q+d in R and len(R[q+d][0])>500: x,y=R[q+d]; x=x[::2];y=y[::2]; l=aplica_lut(x[None].astype(np.float32),L)[0]; XX.append(x);DD.append(y-l);WW.append(np.full(len(x),w))
        if not XX: DL.append(np.zeros((13,13,13,3),np.float32)); continue
        XX,DD,WW=np.concatenate(XX),np.concatenate(DD),np.concatenate(WW); w=WW.copy()
        for _ in range(3): D_=ajusta_res(XX,DD,w); e=np.abs(aplica_lut(XX[None].astype(np.float32),D_)[0]-DD).mean(1); w=WW/(1+(e/25)**2)
        DL.append(D_)
    np.save(S+f'campo/lutq_{n}.npy',np.float16(DL)); _luts.cache_clear(); print('luts por quadro',round(time.time()-t),flush=True)
    with Pool(NP) as po: E=dict(po.imap_unordered(um,[(n,q) for q in range(p['q0'],p['q1']+1)]))
    campos(n,sg,E); print('pronto',round(time.time()-t))
