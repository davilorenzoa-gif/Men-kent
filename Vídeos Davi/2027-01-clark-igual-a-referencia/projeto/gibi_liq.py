# trecho liquido do gibi (1467-1486): cor do quadro calmo + linhas + grao ANTES do deslocamento, depois o clarao por quantis
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from gibi import *; from gibi import _dq,_ln; from drop_cor import _luts
Q0=1466; GR=dict(sx=1.3,sy=7.,a=5.)
def _campo_calmo():
    A=[]
    for q in range(1461,1467): z=np.load(S+f'campo/peito1/{q:05d}.npz'); A.append({k:z[k].astype(np.float32) for k in z.files})
    return {k:np.mean([a[k] for a in A],0) for k in A[0]}
@functools.lru_cache(1)
def _cc(): return _campo_calmo()
@functools.lru_cache(1)
def _lc(): return np.mean(_dq()[1460-1376:1467-1376],0).astype(np.float32)
def grao(q,W,o):
    """ruido de codec: forte perto de borda, quase nada no liso; veios verticais"""
    k=W/1080; r=np.random.default_rng(9000+q//2); n=cv2.GaussianBlur(r.standard_normal((W,W)).astype(np.float32),(0,0),sigmaX=GR['sx']*k,sigmaY=GR['sy']*k); n/=n.std(); y=lum_(o); g=np.abs(y-cv2.GaussianBlur(y,(0,0),3*k)); g=cv2.GaussianBlur(g,(0,0),7*k); return n*(GR['l']+np.clip(g*GR['a'],0,GR['m']))
GR=dict(sx=1.5,sy=7.,a=.55,l=.7,m=8.)
def antes(q,W):
    """gibi ja na cor, com linhas e grao, antes do escorregao e do liquido"""
    k=W/1080; o,_=plano('peito1').quadro(q,W); o=aplica_lut(cromo(np.float32(o),W),_luts('peito1')[0]); o=K.desenha(o,q,W); o=cv2.GaussianBlur(np.float32(np.clip(o,0,262)),(0,0),1.5*k); o=o+aplica_lut(o,_lc()); o=aplica(o,_cc(),W,None); L=_ln()['L'][1441+(q//2*7)%25-1376].astype(np.float32)*1.7; y=(np.arange(W)+.5)*1080/W-.5; t=np.stack([np.interp(y,np.arange(1080),L[:,c]) for c in range(3)],1); o=o+t[:,None,:]*np.clip(o.mean(2,keepdims=True)/60,.15,1); return o+grao(q,W,o)[...,None]
def liq(q,W,D=None):
    o=np.float32(np.clip(antes(q,W),0,258)); k=W/1080; sh=float(np.interp(q,EQ,ES)); D=float(np.interp(q,DQ,DV)) if D is None else D
    if sh>.05: o=cv2.warpAffine(o,np.float32([[1,0,sh*k],[0,1,0]]),(W,W),flags=1|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REFLECT)
    return desloca(o,lum_(o),D,W)
def nit_(y,w):
    """energia de diferenca horizontal e vertical em 3 escalas (2,5,11 px) na area valida"""
    e=[]
    for d,sg in ((2,.8),(5,1.8),(11,4.)):
        z=cv2.GaussianBlur(y,(0,0),sg)
        for ax in (1,0): g=(z-np.roll(z,d,ax))**2; e.append(float(np.sqrt((g*w).sum()/w.sum())))
    return np.array(e)   # hx2,vy2,hx5,vy5,hx11,vy11
def bor(o,sx,sy): return cv2.GaussianBlur(o,(0,0),sigmaX=max(sx,.05),sigmaY=max(sy,.05)) if max(sx,sy)>.05 else o
PQ=np.array([0,1,3,7,14,24,36,50,64,76,86,93,97,99,100.])
def mede_tom(q):
    o=np.clip(liq(q,1080),0,255); r=ref(q); w=area_g(q)>.5; wf=cv2.erode(w.astype(np.float32),np.ones((25,25))); er=nit_(lum_(r),wf); best=None
    def prova(sx,sy):
        nonlocal best
        z=bor(o,sx,sy); a=np.percentile(lum_(z)[w],PQ); b=np.percentile(lum_(r)[w],PQ); t=tom_(z,a,b); e=nit_(lum_(t),wf); c=float((np.log(e/er)**2*np.array([.5,.5,1,1,1,1])).sum())
        if best is None or c<best[0]: best=(c,sx,sy,e,a,b,t)
    for sx in (0,1,2,3,4.5,6): 
        for sy in (0,1,2,3.5,5,8,12,18): prova(sx,sy)
    c,sx,sy=best[:3]
    for x in (sx*.8,sx,sx*1.2+.2):
        for y in (sy*.8,sy,sy*1.2+.2): prova(x,y)
    _,sx,sy,e,a,b,t=best; cz=lambda z:float(np.median(np.abs(z-lum_(z)[...,None]).sum(2)[w])); S1=float(np.clip(cz(r)/cz(np.clip(t,0,255)),.3,1.15)); t=sat_(t,S1); x=cv2.resize(t,(108,108),interpolation=cv2.INTER_AREA); y=cv2.resize(r,(108,108),interpolation=cv2.INTER_AREA); m=cv2.resize(area_g(q),(108,108),interpolation=cv2.INTER_AREA); f=lambda z:cv2.GaussianBlur(z*m[...,None],(0,0),7)/np.maximum(cv2.GaussianBlur(m,(0,0),7)[...,None],.02); print(q,'sat',round(S1,2),'sx',round(sx,1),'sy',round(sy,1),'nossa',e.round(1),'ref',er.round(1),flush=True); return q,a.astype(np.float32),b.astype(np.float32),(f(y)-f(x)).astype(np.float32),(sx,sy,S1)
def sat_(o,s): y=lum_(o)[...,None]; return y+(o-y)*s
def tom_(o,a,b):
    """mesma curva nos 3 canais (clarao nao muda o matiz)"""
    x=np.maximum.accumulate(a+np.arange(len(a))*1e-3); return np.interp(o,np.r_[0,x,256],np.r_[max(b[0]-a[0],0),b,max(b[-1],255)]).astype(np.float32)
@functools.lru_cache(1)
def _tom(): z=np.load(S+'cam/liq_tom.npz'); return {int(q):(z['a'][i],z['b'][i],z['d'][i],z['s'][i]) for i,q in enumerate(z['q'])}
def gibi_final(q,W):
    """gibi pronto (sem barras e sem cortina) para qualquer quadro 1376..1486"""
    if q<=Q0: return gibi(q,W)
    o=np.clip(liq(q,W),0,255); a,b,d,sg=_tom()[q]; o=sat_(tom_(bor(o,sg[0]*W/1080,sg[1]*W/1080),a,b),float(sg[2]))+cv2.resize(d,(W,W),interpolation=cv2.INTER_CUBIC)
    w=np.clip((q-Q0)/4,0,1)
    return o if w>=1 else o*w+gibi(q,W)*(1-w)
if __name__=='__main__':
    with Pool(3) as p: R=sorted(p.imap(mede_tom,range(1467,1487)),key=lambda r:r[0])
    np.savez(S+'cam/liq_tom.npz',q=[r[0] for r in R],a=[r[1] for r in R],b=[r[2] for r in R],d=[r[3] for r in R],s=[r[4] for r in R]); print('ok')
