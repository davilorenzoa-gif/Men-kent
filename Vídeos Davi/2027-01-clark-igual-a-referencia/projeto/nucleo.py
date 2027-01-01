# nucleo.py : borrao de zoom medido: ref = soma_k w_k(canal) * zoom_k(base), pesos >=0 (NNLS), centro por busca
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
import cv2,numpy as np
from scipy.optimize import nnls
S='/tmp/claude-0/s/511899159780/scratchpad/'
def zoom(im,z,c,W,rot=0.,borda=cv2.BORDER_REFLECT_101):
    """c em px de 1080; z>1 aproxima"""
    k=W/1080; cx,cy=(c[0]+.5)*k-.5,(c[1]+.5)*k-.5; r=np.radians(rot); a,b=np.cos(r)*z,np.sin(r)*z; M=np.float32([[a,-b,cx-a*cx+b*cy],[b,a,cy-b*cx-a*cy]]); return cv2.warpAffine(im,M,(W,W),flags=cv2.INTER_LINEAR,borderMode=borda)
def ajusta(base,ref,w,c,zs,lam=.0,N=216,rots=None,cte=True):
    """base,ref (H,W,3) float; devolve pesos (k,3), erro"""
    b=cv2.resize(base,(N,N),interpolation=cv2.INTER_AREA); r=cv2.resize(ref,(N,N),interpolation=cv2.INTER_AREA); m=(cv2.resize(w.astype(np.float32),(N,N),interpolation=cv2.INTER_AREA)>.9); rots=rots if rots is not None else np.zeros(len(zs)); Z=np.stack([zoom(b,z,c,N,ro) for z,ro in zip(zs,rots)],0); P=[]; E=0
    for ch in range(3):
        A=Z[...,ch][:,m].T; y=r[...,ch][m]
        if cte: A=np.c_[A,np.full(len(y),20.)]
        K=A.shape[1]; AtA=A.T@A/len(y); Aty=A.T@y/len(y)
        L=np.linalg.cholesky(AtA+np.eye(K)*(1e-3*np.trace(AtA)/K)); p,_=nnls(L.T,np.linalg.solve(L,Aty)); P.append(p); E+=float(((A@p-y)**2).mean())
    return np.stack(P,1),np.sqrt(E/3)
def aplica_nucleo(base,P,c,zs,W,rots=None,cte=True,den=4):
    """refaz com mais passos de zoom (interpola os pesos) pra nao aparecer degrau"""
    O=np.zeros((W,W,3),np.float32); rots=np.zeros(len(zs)) if rots is None else rots
    if cte: O+=P[-1][None,None]*20; P=P[:-1]
    zs=np.asarray(zs,float); n=len(zs); zf=np.interp(np.linspace(0,n-1,(n-1)*den+1),np.arange(n),zs); rf=np.interp(np.linspace(0,n-1,(n-1)*den+1),np.arange(n),rots)
    Pf=np.stack([np.interp(np.linspace(0,n-1,(n-1)*den+1),np.arange(n),P[:,c_]) for c_ in range(3)],1)/den; Pf[0]*=1; Pf*=P.sum(0)/np.maximum(Pf.sum(0),1e-9)
    for z,ro,p in zip(zf,rf,Pf):
        if p.max()<1e-4: continue
        O+=zoom(base,z,c,W,ro)*p[None,None].astype(np.float32)
    return O
def ajusta2(base,ref,w,K,N=180,ridge=2e-3,cte=True):
    """K: lista de (z,cx,cy,rot). devolve pesos (len(K)+1,3) e erro"""
    b=cv2.resize(base,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32); r=cv2.resize(ref,(N,N),interpolation=cv2.INTER_AREA); m=(cv2.resize(w.astype(np.float32),(N,N),interpolation=cv2.INTER_AREA)>.9); Z=np.stack([zoom(b,z,(cx,cy),N,ro) for z,cx,cy,ro in K],0); P=[];E=0
    for ch in range(3):
        A=Z[...,ch][:,m].T.astype(np.float64); y=r[...,ch][m].astype(np.float64)
        if cte: A=np.c_[A,np.full(len(y),20.)]
        n=A.shape[1]; AtA=A.T@A/len(y); Aty=A.T@y/len(y); L=np.linalg.cholesky(AtA+np.eye(n)*(ridge*np.trace(AtA)/n)); p,_=nnls(L.T,np.linalg.solve(L,Aty),maxiter=20*n); P.append(p); E+=float(((A@p-y)**2).mean())
    return np.stack(P,1),np.sqrt(E/3)
def aplica2(base,P,nz,ncol,zs,cens,W,rots=None,cte=True,den=3,corte=2e-4):
    """pesos em grade [coluna(centro)][z]; interpola em z"""
    O=np.zeros((W,W,3),np.float32)
    if cte: O+=(P[-1]*20)[None,None].astype(np.float32); P=P[:-1]
    P=P.reshape(ncol,nz,3); t=np.linspace(0,nz-1,(nz-1)*den+1); zf=np.exp(np.interp(t,np.arange(nz),np.log(zs)))
    for i,c in enumerate(cens):
        Pf=np.stack([np.interp(t,np.arange(nz),P[i,:,k]) for k in range(3)],1)
        for k in range(3): s=Pf[:,k].sum(); Pf[:,k]*=(P[i,:,k].sum()/s if s>1e-9 else 0)
        ro=0. if rots is None else rots[i]
        for z,p in zip(zf,Pf):
            if p.max()>corte: O+=zoom(base,z,c,W,ro)*p[None,None].astype(np.float32)
    return O
