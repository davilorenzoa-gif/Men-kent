# kalel.py : escudo brilhante + KAL-EL 3D sobre o gibi (1400-1486). desenha(im,q,W) em float BGR 0..255
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
import cv2,numpy as np,json,functools,os
S='/tmp/claude-0/s/511899159780/scratchpad/'
SV=np.float32([[138,20],[582,20],[25,129],[695,129],[360,520]]); C4=np.float32([[25,20],[695,20],[695,520],[25,520]])
AM=cv2.imread(S+'svg/am.png',cv2.IMREAD_UNCHANGED)[...,0].astype(np.float32)/255; TD=cv2.imread(S+'svg/todo.png',cv2.IMREAD_UNCHANGED)[...,3].astype(np.float32)/255; CT=cv2.imread(S+'svg/cont.png',cv2.IMREAD_UNCHANGED)[...,0].astype(np.float32)/255
_z=np.load(S+'letras/kal_spr.npz'); SP={k:_z[k].astype(np.float32) for k in _z.files}; HF=560; M=120
def _pir(a,n):
    L=[a]; 
    for _ in range(n): L.append(cv2.pyrDown(L[-1]))
    return L
PS=_pir(np.dstack([AM,TD,CT]),4); PL_={k:_pir(v,6) for k,v in SP.items()}
def cantos(q): J=_J(); qs=J['q']; return np.array([[np.interp(q,qs,J['c'][:,i,j]) for j in (0,1)] for i in range(4)])
@functools.lru_cache(1)
def _J():
    J=json.load(open(S+'cam/escudo_f.json')); qs=np.array(sorted(int(q) for q in J)); return dict(q=qs,c=np.array([J[str(q)] for q in qs]))
def H_(q,W,c=None): e=W/1080; c=cantos(q) if c is None else c; return cv2.getPerspectiveTransform(C4,np.float32((c+.5)*e-.5))
def camadas_esc(q,W,c=None):
    """(amarelo, todo, contorno) em W x W"""
    H=H_(q,W,c); p=cv2.perspectiveTransform(C4[None],H)[0]; k=np.linalg.norm(p[1]-p[0])/(670*3); n=int(np.clip(np.floor(np.log2(1/max(k,1e-3))),0,4)); s=3/2**n; A=np.float64([[1/s,0,(.5/s-.5)+0.0],[0,1/s,(.5/s-.5)],[0,0,1]]); return cv2.warpPerspective(PS[n],H@A,(W,W),flags=1),H
def uv(H,W): Y,X=np.mgrid[0:W,0:W].astype(np.float32); I=np.linalg.inv(H); d=I[2,0]*X+I[2,1]*Y+I[2,2]; return ((I[0,0]*X+I[0,1]*Y+I[0,2])/d-360)/335,((I[1,0]*X+I[1,1]*Y+I[1,2])/d-270)/250
@functools.lru_cache(1)
def _P():
    J=json.load(open(S+'cam/kal_f.json')); return {n:(np.array(v['q'],float),np.array(v['v'],float)) for n,v in J.items()}
def letra(im,n,cx,cy,h,W):
    """compoe a letra n (face centrada em cx,cy; altura h; px de 1080) em im"""
    e=W/1080; h=h*e; cx=(cx+.5)*e-.5; cy=(cy+.5)*e-.5; c={'-':'H','L2':'L'}.get(n,n); s=h/HF; k=int(np.clip(np.floor(np.log2(.8/max(s,1e-3))),0,6)) if s<.8 else 0; a=PL_[c][k]; r=2.**k; H,Wd=SP[c].shape[:2]; x0,y0=int(cx-Wd/2*s)-2,int(cy-H/2*s)-2; w,hh=int(Wd*s)+5,int(H*s)+5; X0,Y0=max(x0,0),max(y0,0); X1,Y1=min(x0+w,W),min(y0+hh,W)
    if X1-X0<2 or Y1-Y0<2: return
    t=cv2.warpAffine(a,np.float32([[s*r,0,cx-X0-Wd/2*s],[0,s*r,cy-Y0-H/2*s]]),(X1-X0,Y1-Y0),flags=1); im[Y0:Y1,X0:X1]=im[Y0:Y1,X0:X1]*(1-t[...,3:])+t[...,:3]*255
def letras(q): return [(n,*[float(np.interp(q,a,v[:,j])) for j in range(3)]) for n,(a,v) in _P().items() if q>=a[0]]
@functools.lru_cache(1)
def _C(): z=np.load(S+'cam/escudo_cor.npz'); return z['q'],z['am'],z['ve']
def cor_esc(q): a,b,c=_C(); i=np.clip(q-a[0],0,len(a)-1); j=int(i); w=i-j; k=min(j+1,len(a)-1); return b[j]*(1-w)+b[k]*w,c[j]*(1-w)+c[k]*w
def alfa_total(q,W):
    L,H=camadas_esc(q,W); m=np.zeros((W,W,3),np.float32); 
    for n,cx,cy,h in letras(q): letra(m_:=np.dstack([m]),n,cx,cy,h,W)
    return L[...,1]
def desenha(im,q,W,let=True):
    L,H=camadas_esc(q,W); u,v=uv(H,W); B=np.dstack([np.ones_like(u),u,v]); am,ve=cor_esc(q); td=L[...,1:2]; a=L[...,0:1]; ct=L[...,2:3]; ca=B@am.T.astype(np.float32); cv_=B@ve.T.astype(np.float32); s=np.clip(ca,0,262)*a+np.clip(cv_,0,262)*(1-a); s=s*(1-.28*ct); im=im*(1-td)+s*td
    if let:
        for n,cx,cy,h in letras(q):
            if h>3: letra(im,n,cx,cy,h,W)
    return im
