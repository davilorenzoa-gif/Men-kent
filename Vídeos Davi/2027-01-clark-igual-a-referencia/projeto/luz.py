# luz.py : campos locais de cor (a,b) e de nitidez (ganho por faixa) medidos contra a referencia; pessoa e fundo em separado
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
import numpy as np,cv2,os
S='/tmp/claude-0/s/511899159780/scratchpad/'
NG=68; NB=135; FX=(1.,2.,4.,8.)          # faixas: sigmas em px de 1080
SP,SB=10.5,3.4                           # janela (px de 270) da pessoa e do fundo
def g(x,s): return cv2.GaussianBlur(x,(0,0),s)
def lum(x): return x[...,0]*.114+x[...,1]*.587+x[...,2]*.299
def bandas(y,k=1.):
    o=[];a=y
    for s in FX: b=g(a,s*k) if s==FX[0] else g(y,s*k); o.append(a-b); a=b
    return o,a
def rz(x,n,modo=cv2.INTER_AREA):
    if x.ndim==2 or x.shape[2]<=4: return cv2.resize(x,(n,n),interpolation=modo)
    o=[cv2.resize(x[...,i:i+4],(n,n),interpolation=modo) for i in range(0,x.shape[2],4)]; return np.dstack(o)
def pq(x): return rz(x,270)
def sobe(c,W):
    """amplia campo liso sem grade (linear + gauss a 270, depois linear)"""
    k=270/c.shape[0]; z=g(rz(c,270,cv2.INTER_LINEAR),.5*k); return rz(z,W,cv2.INTER_LINEAR)
def _cor(l,r,w,s,n):
    w3=w[...,None]; return rz(g(np.dstack([w,l*w3,r*w3,l*l*w3,l*r*w3]),s),n)
def estat(L,R,w,M=None,fundo=True):
    """L,R 1080 BGR float; w 1080 0/1; M 1080 mascara da pessoa (0..1) -> dict de estatisticas float16-aveis"""
    l,r=pq(np.clip(L,0,255)),pq(R); ww=(pq(w.astype(np.float32))>.97).astype(np.float32); o={}
    if M is None: o['p']=_cor(l,r,ww,SP,NG)
    else: m=pq(M.astype(np.float32)); o['p']=_cor(l,r,ww*(m>.97),SP,NG); o['f']=_cor(l,r,ww*(m<.03),SB,NB)
    wb=cv2.erode(w.astype(np.uint8),np.ones((9,9),np.uint8)).astype(np.float32); E=[]
    for z in (lum(np.clip(L,0,255)),lum(R)):
        B,_=bandas(z)
        for b in B: E.append(cv2.resize(b*b*wb,(270,270),interpolation=cv2.INTER_AREA))
    E.append(pq(wb)); o['n']=rz(g(np.dstack(E),6.),NG).astype(np.float32); return o
def enche(f,w,lim=.12):
    """onde quase nao houve pixel livre, puxa dos vizinhos"""
    w=np.clip(w/lim,0,1)**2; o=None; e=f.shape[0]/68
    for s in (28,14,7,3.5,1.8): n=g(np.dstack([f*w[...,None],w]),s*e); q=n[...,:-1]/np.maximum(n[...,-1:],1e-5); o=q if o is None else (n[...,:-1]+.02*o)/(n[...,-1:]+.02)
    return f*w[...,None]+o*(1-w[...,None])
def reg(st,ep,amax=3.):
    w=np.maximum(st[...,:1],1e-3); m=st[...,1:13]/w; mL,mR,LL,LR=m[...,0:3],m[...,3:6],m[...,6:9],m[...,9:12]; v=np.maximum(LL-mL*mL,0); c=LR-mL*mR; a=np.clip((c+ep*ep)/(v+ep*ep),0,amax); return a,mR-a*mL
def resolve(st,peso=1.,ep=14.,epf=9.):
    """estatisticas somadas no tempo (peso = soma dos pesos) -> dict p (68,68,6), f (135,135,6), n (68,68,4)"""
    a,b=reg(st['p'],ep); c={'p':enche(np.dstack([a,b]),st['p'][...,0]/peso).astype(np.float32)}
    if 'f' in st: a2,b2=reg(st['f'],epf,2.2); c['f']=enche(np.dstack([a2,b2]),st['f'][...,0]/peso).astype(np.float32)
    aY=np.clip(a[...,0]*.114+a[...,1]*.587+a[...,2]*.299,.02,3)
    if 'f' in st: p=np.clip(st['p'][...,0]/peso*2,0,1); af=c['f']; aF=rz(np.clip(af[...,0]*.114+af[...,1]*.587+af[...,2]*.299,.02,3),NG); aY=aY*p+aF*(1-p)
    n=st['n']; wb=np.maximum(n[...,8:9],1e-3); vL=n[...,0:4]/wb; vR=n[...,4:8]/wb; n0=np.array([.55,.5,.5,.6],np.float32)**2; G=np.sqrt(np.maximum(vR-n0*.5,0)+n0*.35)/np.sqrt(vL*aY[...,None]**2+n0); c['n']=enche(np.clip(G,0,3.2),n[...,8]/peso).astype(np.float32); return c
def soma(L):
    """L: lista de (peso, estat)"""
    o={}; 
    for p,s in L:
        for k in s: o[k]=o.get(k,0)+p*s[k].astype(np.float32)
    return o
def aplica(im,c,W,M=None,nit=1.):
    """im ja na cor da LUT; M mascara da pessoa em W"""
    k=W/1080; C=sobe(c['p'],W); x=im*C[...,:3]+C[...,3:6]
    if 'f' in c and M is not None: C=sobe(c['f'],W); y=im*C[...,:3]+C[...,3:6]; m=M[...,None]; x=x*m+y*(1-m)
    G=sobe(c['n'],W); B,_=bandas(lum(x),k); d=0
    for j,b in enumerate(B): d=d+(G[...,j]-1)*nit*b
    return x+d[...,None]
