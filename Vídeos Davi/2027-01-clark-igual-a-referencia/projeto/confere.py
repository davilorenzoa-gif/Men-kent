import cv2,numpy as np
from multiprocessing import Pool
S='/tmp/claude-0/s/511899159780/scratchpad/'
def um(q):
    f=lambda p:np.float32(cv2.resize(cv2.imread(p),(120,120),interpolation=3)); return f(S+f'rf/{q:05d}.jpg'),f(S+f'fin/{q:05d}.png')
if __name__=='__main__':
    with Pool(3) as p: L=p.map(um,range(2467),chunksize=40)
    R=np.array([a for a,_ in L]); O=np.array([b for _,b in L]); e=np.abs(R-O).mean((1,2,3)); dr=np.abs(np.diff(R,axis=0)).mean((1,2,3)); do=np.abs(np.diff(O,axis=0)).mean((1,2,3))
    print('erro medio',e.mean().round(2),'piores',[(int(i),round(float(e[i]),1)) for i in np.argsort(-e)[:18]])
    print('por trecho',[(a,round(float(e[a:b].mean()),1)) for a,b in ((0,1338),(1338,1487),(1487,1535),(1535,1852),(1852,1900),(1900,2214),(2214,2467))])
    print('congelados', [int(i)+1 for i in np.where(do<.02)[0]][:40])
    pk=lambda d:{int(i)+1 for i in range(1,len(d)-1) if d[i]>14 and d[i]>=d[i-1] and d[i]>=d[i+1]}
    a,b=pk(dr),pk(do); print('golpes ref',len(a),'sem par',[i for i in sorted(a) if not any(j in b for j in (i-1,i,i+1))],'a mais',[i for i in sorted(b) if not any(j in a for j in (i-1,i,i+1))])
    l=lambda X:X.mean((1,2,3)); print('corr luz',np.corrcoef(l(R),l(O))[0,1].round(4),'corr movimento',np.corrcoef(dr,do)[0,1].round(3))
