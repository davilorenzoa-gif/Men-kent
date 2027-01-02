# onde trava: passo da cena (quadros da fonte por quadro do edit) e repeticao de quadro na fonte
import sys,cv2,numpy as np; sys.path.insert(0,sys.argv[1]); from roteiro import *
ult=None
def g(q): return cv2.resize(cv2.imread(f'fr/{q+1:04d}.jpg',0),(320,180),interpolation=3).astype('f4')
for s in S[3:-1]:
    n=np.arange(int(np.ceil(s['t0']*60)),int(s['t1']*60)); f=np.array([qf(s,x/60) for x in n]); d=np.diff(f); r=np.array([fonte(s,x/60) for x in n]); dr=np.diff(r)
    a,b=int(s['a']),int(np.ceil(s['b'])); F=[g(q) for q in range(a,b+1)]; e=[abs(F[i+1]-F[i]).mean() for i in range(len(F)-1)]; md=np.median(e)
    print(f"{s['n']:8s} veloc {24/24*dr.mean()*60/23.98:.2f}x  quadros repetidos {100*(d==0).mean():3.0f}%  tremor do passo {np.std(d-dr)/dr.mean()*100:4.0f}%  fonte: {len(e)} passos, duplicados {[a+i for i,x in enumerate(e) if x<.25*md]}, cortes {[a+i for i,x in enumerate(e) if x>4*md]}")
