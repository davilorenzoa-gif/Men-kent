# fogo.py : borda em chamas das faixas do plano de abertura. linha quase branca que ondula por turbulencia (mesma onda em cima e embaixo), brilho laranja medido e labaredas finas subindo
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
import numpy as np,cv2,functools
S='/tmp/claude-0/s/511899159780/scratchpad/'
def rug(sem,h,w,sx,sy):
    r=np.random.default_rng(sem).normal(0,1,(h+120,w+400)).astype(np.float32); r=cv2.GaussianBlur(r,(0,0),sigmaX=sx,sigmaY=sy); r/=r.std(); return r[60:-60,200:-200]
@functools.lru_cache(1)
def onda():
    """deslocamento y(t,x) em px: turbulencia com dobras; t = quadros 0..119"""
    h,w=120,1400; b=.60*rug(3,h,w,34,9)+.62*rug(4,h,w,13,4.5)+.5*rug(5,h,w,6,2.6)+.28*rug(6,h,w,2.6,1.6); wx=16*rug(7,h,w,26,8)+6*rug(8,h,w,9,4); wy=4.5*rug(9,h,w,22,7); X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); z=cv2.remap(b,X+wx,Y+wy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); z=(z-z.mean())/z.std(); z=.75*z+.55*np.tanh(2.6*z); z=(z-z.mean())/z.std(); p=np.clip((rug(31,h,w,15,5)-1.35)/.10+.5,0,1); return z*1.02-2.6*p
@functools.lru_cache(1)
def fumo():
    """textura das labaredas (fios verticais tortos), 0..1, altura cresce pra cima"""
    h,w=700,1500; X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); wx=7*rug(41,h,w,16,22)+3*rug(42,h,w,7,10); a=1-np.abs(.85*rug(43,h,w,11,26)+.35*rug(44,h,w,5,12)); a=np.clip(a,0,1)**2.4; e=np.clip(.45+.55*rug(45,h,w,34,40),0,1.4); z=cv2.remap(a*e,X+wx,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); return cv2.GaussianBlur(z,(0,0),sigmaX=2.1,sigmaY=3.)
@functools.lru_cache(1)
def grosso(): return .55*rug(51,120,1400,12,5)+.35*rug(52,120,1400,4,3)
def am(t,x,M):
    a=int(np.clip(np.floor(t),0,118)); u=float(np.clip(t-a,0,1)); l=M[a]*(1-u)+M[a+1]*u; return np.interp(x+160,np.arange(len(l)),l).astype(np.float32)
PF=None
def perfil():
    global PF
    if PF is None:
        try: PF=np.load(S+'src/fogo_perfil.npy')
        except Exception: PF=np.zeros((2,161,3),np.float32)
    return PF
NUC=np.float32([201,245,256])
def banda(q,t,W,y,lado,x):
    """camadas na faixa de +-80 px em volta de y (px de 1080): alfa do nucleo e soma (BGR), na grade vertical pedida"""
    pass
def fogo(O,q,bordas,W,ob=1.,brilho=1.):
    s=W/1080; x=(np.arange(W,dtype=np.float32)+.5)/s-.5; t0=bordas(max(q-.5*ob,0)); t1=bordas(min(q+.5*ob,105)); v=max(abs(t1[0]-t0[0]),abs(t1[1]-t0[1])); n=int(np.clip(np.ceil(v*s/1.1),1,22)); PR=perfil(); GR=am(q,x,grosso())
    for l in (0,1):
        yc=bordas(q)[l]; 
        if (l==0 and yc<-45) or (l==1 and yc>1125): continue
        lo=int(max(np.floor((min(t0[l],t1[l])-78)*s),0)); hi=int(min(np.ceil((max(t0[l],t1[l])+62)*s),W))
        if hi<=lo: continue
        Y=(np.arange(lo,hi,dtype=np.float32)+.5)/s-.5; A=np.zeros((hi-lo,W),np.float32); Gs=np.zeros((hi-lo,W,3),np.float32)
        for j in range(n):
            t=q+((j+.5)/n-.5)*ob; yb=bordas(np.clip(t,0,105))[l]+(-5.0 if l==0 else 5.5); c=yb+am(q+((j+.5)/n-.5)*ob*.0,x,onda()); d=Y[:,None]-c[None]; A+=np.clip((2.8+GR[None]-np.abs(d))/1.8+.5,0,1)
            dy=(Y-yb+80); i=np.clip(dy,0,159.99); a=i.astype(int); u=(i-a)[:,None]; g=PR[l][a]*(1-u)+PR[l][a+1]*u; g=g*((dy>0)&(dy<160))[:,None]; Gs+=g[:,None]
        y0=bordas(q)[l]+(-5.0 if l==0 else 5.5)+am(q,x,onda()); h=y0[None]-Y[:,None]; k=np.clip((h-2)/3,0,1); T=fumo(); f=cv2.remap(T,np.repeat(x[None]+190,hi-lo,0).astype(np.float32),np.float32(np.clip(h,0,90)+60+1.25*q+(300 if l else 0)),cv2.INTER_LINEAR); f=f*np.exp(-np.clip(h,0,None)/22)*np.clip((80-h)/25,0,1)*k-.17*np.exp(-np.clip(h,0,None)/17)*k; Gs+=n*f[...,None]*np.float32([17,58,158])
        A/=n; Gs/=n; A=A[...,None]; o=O[lo:hi]; O[lo:hi]=(np.maximum(o+Gs*brilho,0))*(1-A)+NUC*A
    return O
if __name__=='__main__':
    from final import *; import ombro as M
    if 'perfil' in sys.argv:
        # brilho medio que falta na nossa base em funcao da distancia ate a linha
        P=np.zeros((2,161,3)); N=np.zeros((2,161,1))
        for q in range(46,106,6):
            R=cv2.imread(S+f'rf/{q:05d}.jpg').astype(np.float32); B=sem_letra('ombro',q,1080); d=R-B
            for l in (0,1):
                y=M.bordas(q)[l]+(-5.0 if l==0 else 5.5)
                for k in range(161):
                    yy=int(round(y+k-80)); 
                    if 0<=yy<1080: P[l,k]+=np.median(d[yy],0); N[l,k]+=1
        P=P/np.maximum(N,1); P[:,76:85]=np.nan
        for l in (0,1):
            for c in range(3): v=P[l,:,c]; ok=~np.isnan(v); v[~ok]=np.interp(np.where(~ok)[0],np.where(ok)[0],v[ok]); P[l,:,c]=cv2.GaussianBlur(np.pad(v,20,'edge').astype(np.float32)[None],(0,0),1.6)[0,20:-20]
        w=np.clip((80-np.abs(np.arange(161)-80))/25,0,1)[None,:,None]; P*=w; np.save(S+'src/fogo_perfil.npy',P.astype(np.float32)); print(np.round(P[0,::8]).tolist()); print(np.round(P[1,::8]).tolist())
    L=[]
    for q in (26,32,44,62,64,90):
        R=cv2.imread(S+f'rf/{q:05d}.jpg'); O=fogo(sem_letra('ombro',q,1080),q,M.bordas,1080); a,b=[int(v) for v in M.bordas(q)]; O=np.clip(O,0,255).astype(np.uint8); ya=max(a-60,0); yb=min(b-85,950)
        for z in (R,O): L.append(np.hstack([z[ya:ya+120,150:850],z[yb:yb+125,350:1050][:120]]))
    cv2.imwrite(S+'med/fogo.jpg',np.vstack(L),[1,92])
