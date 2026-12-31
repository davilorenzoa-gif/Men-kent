import cv2,os,sys,numpy as np
from plano import P
for k in sys.argv[1:]:
    n,a,b,_,_,x0,x1=P[k]; os.makedirs(f"cl/{k}",exist_ok=True); c=cv2.VideoCapture(f"pk/{n}.mp4"); c.set(1,a); j=0;p=None
    for i in range(a,b+1):
        f=c.read()[1]
        if n in("pink","bridge","mc1","audr"): h=f.shape[0]; f=f[int(h*.125):int(h*.835)]
        if n=="f7": f=f[138:942]
        w=f.shape[1]; f=f[:,int(x0*w):int(x1*w)]
        if p is not None and k!="C1" and np.abs(f.astype(int)-p).mean()<.45: continue
        p=f.astype(int); cv2.imwrite(f"cl/{k}/{j:03d}.png",f) ; j+=1
    print(k,j,f.shape)
