# banco.py : borroes do quadro = mistura de filtros (gauss, horizontal, vertical, zoom) achada por minimos quadrados nao negativos ; so onde a original esta mesmo borrada
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
import cv2,numpy as np,json,os,functools; from scipy.optimize import nnls
S='/tmp/claude-0/s/511899159780/scratchpad/'
F=['i']+[f'g{s}' for s in (1.5,3,5,9,16,30,55)]+[f'x{s}' for s in (5,14,36,90)]+[f'y{s}' for s in (5,14,36,90)]+[f'z{r}' for r in (1.5,4,9,18)]+[f'o{r}' for r in (4,9,18)]   # z: zoom centrado dos dois lados (%), o: so pra fora
def filtro(im,f,W):
    k=W/1080; t=f[0]; 
    if t=='i': return im
    s=float(f[1:])
    if t in 'gxy':
        sg=s*k
        if t=='g':
            if sg>10: d=int(sg//5); m=cv2.resize(im,(W//d,W//d),interpolation=cv2.INTER_AREA); return cv2.resize(cv2.GaussianBlur(m,(0,0),sg/d),(W,W),interpolation=cv2.INTER_CUBIC)
            return cv2.GaussianBlur(im,(0,0),sg)
        h=int(sg*3)|1; g=cv2.getGaussianKernel(2*h+1,sg,cv2.CV_32F); u=np.ones((1,1),np.float32); return cv2.sepFilter2D(im,-1,g if t=='x' else u,g if t=='y' else u,borderType=cv2.BORDER_REFLECT_101)
    r=s/100; n=int(np.clip(np.ceil(r*W*.7/1.5/(2 if t=='o' else 1)),3,60)); c=(W-1)/2; O=0
    for j in range(n):
        u=(j+.5)/n; z=1+(u-.5)*r if t=='z' else 1+u*r; O=O+cv2.warpAffine(im,np.float32([[1/z,0,c-c/z],[0,1/z,c-c/z]]),(W,W),flags=1|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REFLECT_101)
    return O/n
def _hf(x,a,b): g=cv2.cvtColor(np.float32(x),6); return cv2.GaussianBlur(g,(0,0),a)-cv2.GaussianBlur(g,(0,0),b)
def ajusta(o,r,m,N=540,folga=1.25,volta=False):
    """o,r,m em 1080 -> dict de pesos (soma 1). pixel estourado na original (>=246) ou no preto (<=3) nao conta"""
    o=cv2.resize(np.float32(np.clip(o,0,262)),(N,N),interpolation=cv2.INTER_AREA); r=cv2.resize(np.float32(r),(N,N),interpolation=cv2.INTER_AREA); m=cv2.erode(np.float32(cv2.resize(m,(N,N))),np.ones((5,5)))>.98
    B=[filtro(o,f,N) for f in F]; i=np.flatnonzero(m.ravel()); i=i[np.random.default_rng(0).random(len(i))<min(1,60000/len(i))]
    # peso extra nas bordas da original (onde o borrao se mostra)
    g=cv2.cvtColor(r,6); e=np.hypot(cv2.Sobel(g,5,1,0),cv2.Sobel(g,5,0,1)); e=cv2.GaussianBlur(e,(0,0),4); e=.3+np.minimum(e/(np.median(e[m])+1e-3),4); pe=e.ravel()[i]
    A=np.stack([b.reshape(-1,3)[i] for b in B],-1); R=r.reshape(-1,3)[i]; ok=((R<246)&(R>3)).astype(np.float64); w=np.ones(len(F))/len(F); g=np.ones(3); h=np.zeros(3)
    for it in range(7):
        p=A@w
        for c in range(3): g[c],h[c]=np.polyfit(p[:,c],R[:,c],1,w=np.sqrt(pe*ok[:,c])/(1+(np.abs(p[:,c]*g[c]+h[c]-R[:,c])/25)**2)**.5+1e-6); g[c]=np.clip(g[c],.4,3.5)
        X=np.concatenate([A[:,c]*g[c] for c in range(3)]); Y=np.concatenate([R[:,c]-h[c] for c in range(3)]); e=np.abs(X@w-Y); wt=np.sqrt(np.tile(pe,3)*ok.T.ravel()/(1+(e/20)**2)); k=np.sqrt((wt**2).sum())*40; C=np.vstack([X*wt[:,None],np.full((1,len(F)),k)]); w,_=nnls(C,np.append(Y*wt,k),maxiter=600)
    w=w/w.sum()
    if volta:
        P=sum(w[j]*B[j] for j in range(len(F)) if w[j]>0); e=lambda x:np.sqrt((_hf(x,1.2,3.)[m]**2).mean()); k=g.mean(); er=e(r)*folga; lo,hi=0.,1.
        if k*e(P)<er:
            for _ in range(12): t=(lo+hi)/2; (lo,hi)=(t,hi) if k*e(P*(1-t)+o*t)<er else (lo,t)
            t=(lo+hi)/2; w=w*(1-t); w[0]+=t
    w[w<.006]=0; w/=w.sum(); return {F[j]:round(float(w[j]),4) for j in range(len(F)) if w[j]>0}
def mistura(im,w,W):
    return sum(v*filtro(im,f,W) for f,v in w.items())
@functools.lru_cache(32)
def _b(n): f=S+f'cam/banco_{n}.json'; return json.load(open(f)) if os.path.exists(f) else {}
def aplica_banco(im,n,q,W):
    d=_b(n).get(str(int(q))); return im if not d else mistura(np.float32(np.clip(im,0,262)),d,W)
if __name__=='__main__':
    from nitidez import *
    def um(a):
        n,q,forca=a; o,m=cena(n,q,1080); r=ref(q); ar=(area_g(q) if n=='peito1' else area(n,q))*plano(n).dentro(q,1080); w=ar>.98
        if w.sum()<40000: return q,None,None
        k=np.clip(lum_(r)[w].std()/(lum_(o)[w].std()+1e-3),.3,3.); R=float(np.sqrt((hf(r,2.5,5)[w]**2).mean())/(k*np.sqrt((hf(o,2.5,5)[w]**2).mean())+1e-6)); 
        return q,R,(ajusta(o,r,ar) if R<.66 or forca else None)
    for n in sys.argv[1].split(','):
        qa,qb=(int(os.environ.get('Q0',PL[n]['q0'])),int(os.environ.get('Q1',PL[n]['q1'])))
        with Pool(int(os.environ.get('P','4'))) as po: T=po.map(um,[(n,q,False) for q in range(qa,qb+1)])
        D={}
        for q,R,w in T:
            if w:
                a=float(np.clip((.70-R)/.12,0,1)); w={f:v*a for f,v in w.items()}; w['i']=w.get('i',0)+1-a; D[str(q)]=w
            if R is not None and q%2==0: print(n,q,round(R,2),{f:round(v,2) for f,v in (w or {}).items()})
        json.dump(D,open(S+f'cam/banco_{n}.json','w')); print(n,'pronto',len(D),flush=True)
