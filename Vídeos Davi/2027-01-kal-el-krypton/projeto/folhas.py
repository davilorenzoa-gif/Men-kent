import sys,cv2,numpy as np; from multiprocessing import Pool
sys.argv,a=sys.argv[:1],sys.argv[1:]
from motor import quadro
def f(n): 
    im=cv2.resize(quadro(n),(300,300),interpolation=3); cv2.putText(im,f'{n/60:.2f}',(4,18),0,.5,(0,0,0),3); cv2.putText(im,f'{n/60:.2f}',(4,18),0,.5,(0,255,255),1); return im
if __name__=='__main__':
    L=[int(float(x)*60+.5) for x in a[2:]] if len(a)>4 or ':' not in a[2] else list(range(*[int(float(v)*60+.5) for v in a[2].split(':')]))
    with Pool(int(a[1].split('x')[1]) if 'x' in a[1] else 4) as p: R=p.map(f,L,chunksize=1)
    q=int(a[1].split('x')[0]); 
    while len(R)%q: R.append(R[0]*0)
    cv2.imwrite(a[0],np.vstack([np.hstack(R[i:i+q]) for i in range(0,len(R),q)]))
