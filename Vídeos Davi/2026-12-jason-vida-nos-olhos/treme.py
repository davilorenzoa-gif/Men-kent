import cv2,numpy as np,sys;sys.path.insert(0,'k')
import montagem;from corte import T0,R
c=cv2.VideoCapture(sys.argv[1]);F=[]
while 1:
    ok,x=c.read()
    if not ok:break
    F.append(cv2.cvtColor(cv2.resize(x,(270,480),interpolation=3),6))
D=cv2.DISOpticalFlow_create(0)
for k,r in enumerate(R):
    if not r[1]:continue
    a,b=int(np.ceil(T0[k]*60)),int(min(T0[k+1]*60,len(F)));m=[]
    for i in range(a,b-1):
        f=D.calc(F[i],F[i+1],None);m.append(np.median(f.reshape(-1,2),0)*4)
    m=np.array(m);j=np.diff(m,axis=0);print('%5.2f %-4s mov %.1f px/q  tranco %.2f (max %.1f)  brilho %d'%(r[0],r[1],np.hypot(*m.T).mean(),np.hypot(*j.T).mean(),np.hypot(*j.T).max(),np.mean([F[i].mean() for i in range(a,b,6)])))
