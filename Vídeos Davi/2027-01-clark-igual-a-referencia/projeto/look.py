# look.py : cor (LUT 3D), nitidez por faixa e luz de baixa frequencia medidas na referencia e aplicadas na fonte limpa
import numpy as np,cv2,numba as nb
from scipy.sparse import coo_matrix,vstack,diags
from scipy.sparse.linalg import lsqr,spsolve
import scipy.sparse as sp
NL=13
@nb.njit(fastmath=True,cache=True)
def _lut(im,L,n):
    h,w,_=im.shape; o=np.empty((h,w,3),np.float32); s=(n-1)/255.
    for y in range(h):
        for x in range(w):
            b=min(max(im[y,x,0],0.),255.)*s; g=min(max(im[y,x,1],0.),255.)*s; r=min(max(im[y,x,2],0.),255.)*s
            i=min(int(b),n-2); j=min(int(g),n-2); k=min(int(r),n-2); u=b-i; v=g-j; t=r-k
            for c in range(3):
                o[y,x,c]=((1-u)*((1-v)*((1-t)*L[i,j,k,c]+t*L[i,j,k+1,c])+v*((1-t)*L[i,j+1,k,c]+t*L[i,j+1,k+1,c]))+u*((1-v)*((1-t)*L[i+1,j,k,c]+t*L[i+1,j,k+1,c])+v*((1-t)*L[i+1,j+1,k,c]+t*L[i+1,j+1,k+1,c])))
    return o
def aplica_lut(im,L): return _lut(im.astype(np.float32),L.astype(np.float32),L.shape[0])
def ident(n=NL):
    g=np.linspace(0,255,n); return np.stack(np.meshgrid(g,g,g,indexing='ij'),-1).astype(np.float32)
def ajusta_lut(X,Y,W=None,n=NL,lam=.02,lid=1e-3):
    """X,Y: (m,3) BGR 0..255; LUT com suavidade; valores podem passar de 255 (recupera claro estourado)"""
    m=len(X); W=np.ones(m) if W is None else W; s=(n-1)/255.; P=np.clip(X,0,255)*s; I=np.minimum(P.astype(int),n-2); F=P-I; rows=[];cols=[];vals=[]
    for a in (0,1):
        for b in (0,1):
            for c in (0,1):
                w=(F[:,0] if a else 1-F[:,0])*(F[:,1] if b else 1-F[:,1])*(F[:,2] if c else 1-F[:,2]); rows.append(np.arange(m)); cols.append((I[:,0]+a)*n*n+(I[:,1]+b)*n+I[:,2]+c); vals.append(w)
    A=coo_matrix((np.concatenate(vals),(np.concatenate(rows),np.concatenate(cols))),shape=(m,n**3)).tocsr(); D=diags(W); AtA=(A.T@D@A)/W.sum()*n**2
    idx=np.arange(n**3).reshape(n,n,n); R=sp.csr_matrix((n**3,n**3))
    for ax in range(3):
        a=np.take(idx,range(0,n-2),ax).ravel(); b=np.take(idx,range(1,n-1),ax).ravel(); c=np.take(idx,range(2,n),ax).ravel(); k=len(a); S=coo_matrix((np.concatenate([np.ones(k),-2*np.ones(k),np.ones(k)]),(np.tile(np.arange(k),3),np.concatenate([a,b,c]))),shape=(k,n**3)).tocsr(); R=R+S.T@S
    G=ident(n).reshape(-1,3); M=(AtA+lam*R+lid*sp.identity(n**3)).tocsc(); O=np.zeros((n**3,3)); 
    from scipy.sparse.linalg import factorized
    f=factorized(M)
    for c in range(3): O[:,c]=f(np.asarray(A.T@(W*Y[:,c])).ravel()/W.sum()*n**2+lid*G[:,c])
    return O.reshape(n,n,n,3).astype(np.float32)
def g(x,s): return cv2.GaussianBlur(x,(0,0),s)
BD=(.9,1.8,3.6,7.2,14.4)   # sigmas (px de 1080) das faixas
def faixas(y,k=1.):
    o=[];a=y
    for s in BD: b=g(y,s*k); o.append(a-b); a=b
    return o,a
def nitidez(im,S,k=1.):
    """im float BGR; S ganhos por faixa aplicados na luminancia"""
    y=cv2.cvtColor(im.astype(np.float32),cv2.COLOR_BGR2GRAY); f,_=faixas(y,k); d=sum((s-1)*b for s,b in zip(S,f)); return im+d[...,None]
def campos(L,R,w,s=10.5,eps=(10.,10.)):
    """regressao local por canal: R ~ a*L+b ; imagens pequenas (270), w mascara; devolve estatisticas para suavizar no tempo"""
    w3=w[...,None]; st=np.dstack([w,L*w3,R*w3,L*L*w3,L*R*w3]); return g(st,s).astype(np.float32)
def resolve(st,ep=12.,n=68,larg=None):
    w=st[...,:1]; 
    st=st/np.maximum(w,1e-4); mL,mR,LL,LR=st[...,1:4],st[...,4:7],st[...,7:10],st[...,10:13]; v=np.maximum(LL-mL*mL,0); c=LR-mL*mR; a=np.clip((c+ep*ep)/(v+ep*ep),.0,3.); b=mR-a*mL; o=np.dstack([a,b]).astype(np.float32); return cv2.resize(o,(n,n),interpolation=cv2.INTER_AREA)
def aplica_campos(im,ab,ext=None):
    h,w=im.shape[:2]; f=cv2.resize(ab,(w,h),interpolation=cv2.INTER_CUBIC); return im*f[...,:3]+f[...,3:]
