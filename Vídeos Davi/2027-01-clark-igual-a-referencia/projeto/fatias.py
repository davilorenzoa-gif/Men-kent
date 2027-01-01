# fatias.py : mede fatias horizontais deslocadas e linhas/faixas finas inclinadas (glitch) em 1687-1736 -> cam/fatias.npz ; aplica(o,q,W)
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
import cv2,numpy as np,functools
S='/tmp/claude-0/s/511899159780/scratchpad/'; BH=9; NB=120
def desl(o,d,W):
    """d: deslocamento por faixa (px de 1080)"""
    k=W/1080; y=np.minimum(((np.arange(W)+.5)/k/BH).astype(int),NB-1); mx=np.arange(W,dtype=np.float32)[None]-(d[y]*k).astype(np.float32)[:,None]; my=np.repeat(np.arange(W,dtype=np.float32)[:,None],W,1); return cv2.remap(np.float32(o),np.float32(mx),my,1,borderMode=cv2.BORDER_REFLECT_101)
def perf(o,P,tg,W):
    """P (1080,3) somado ao longo de retas y=y0+tg*(x-540)"""
    k=W/1080; x=(np.arange(W)+.5)/k-.5; y=(np.arange(W)+.5)/k-.5; Y=np.float32(y[:,None]-tg*(x[None]-540)); return np.float32(o)+cv2.remap(np.float32(P)[:,None],np.zeros_like(Y),Y,1,borderMode=cv2.BORDER_CONSTANT)
def mede(q):
    from v_q2 import nome; from cor2 import quadro2,ref
    cv2.setNumThreads(1); o=np.float32(np.clip(quadro2(nome(q),q,1080),0,255)); r=ref(q); g=lambda z:cv2.cvtColor(np.float32(z),6); h=lambda z:z-cv2.GaussianBlur(z,(0,0),14); A=h(g(o))[:,::2]; B=h(g(r))[:,::2]; d=np.zeros(NB); D=range(-70,71)
    for b in range(NB):
        a,c=A[b*BH:b*BH+BH],B[b*BH:b*BH+BH]; nt=[]
        for s in D:
            x,y=(a[:,70:-70],c[:,70+s:c.shape[1]-70+s]); nt.append(float((x*y).sum()/np.sqrt((x*x).sum()*(y*y).sum()+1e3)))
        i=int(np.argmax(nt)); 
        if nt[i]>.55 and nt[i]>nt[70]+.12: d[b]=2*(i-70)
    e=d.copy()
    for b in range(1,NB-1):   # faixa solta entre vizinhas diferentes: ruido
        if abs(d[b]-d[b-1])>4 and abs(d[b]-d[b+1])>4: e[b]=0
    o=desl(o,e,1080); R=r-o; L=h(g(R)); best=(0,0.)
    for tg in np.arange(-.03,.0301,.003):
        Y=np.float32(np.arange(1080)[:,None]+tg*(np.arange(0,1080,6)[None]-540)); X=np.float32(np.repeat(np.arange(0,1080,6)[None],1080,0)); m=np.median(cv2.remap(L,X,Y,1),1); v=float((np.maximum(m,0)**2).sum())
        if v>best[0]: best=(v,tg)
    tg=best[1]; Y=np.float32(np.arange(1080)[:,None]+tg*(np.arange(0,1080,4)[None]-540)); X=np.float32(np.repeat(np.arange(0,1080,4)[None],1080,0)); m=np.median(cv2.remap(np.float32(R),X,Y,1),1); m=m-cv2.GaussianBlur(m.astype(np.float32),(1,0) if 0 else (1,151),25); m=np.maximum(m,0)*(m.max(1,keepdims=True)>6)
    return q,e,m.astype(np.float32),tg
@functools.lru_cache(1)
def _f(): z=np.load(S+'cam/fatias.npz'); return {int(q):(z['d'][i],z['m'][i],float(z['t'][i])) for i,q in enumerate(z['q'])}
def aplica_f(o,q,W):
    f=_f().get(q)
    if f is None: return o
    d,m,t=f; o=desl(o,d,W) if np.abs(d).max()>0 else o; return perf(o,m,t,W)
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool(4) as p: R=sorted(p.imap_unordered(mede,range(1687,1737)),key=lambda r:r[0])
    np.savez(S+'cam/fatias.npz',q=[r[0] for r in R],d=[r[1] for r in R],m=[r[2] for r in R],t=[r[3] for r in R])
    for r in R[::3]: print(r[0],'fatias',int((r[1]!=0).sum()),'linha',round(float(r[2].max())),'em',int(r[2].max(1).argmax()),round(r[3],3))
