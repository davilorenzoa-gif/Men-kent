import cv2,numpy as np,sys,pickle
from plano import S
cv2.setNumThreads(1);CAM=pickle.load(open("cam.pkl","rb"));F=np.load("../orig270.npy",mmap_mode="r");REF=cv2.BORDER_REFLECT_101
for n in sys.argv[1:]:
    s=[x for x in S if x[0]==n][0];c=CAM[n];q0=s[1] if n!="g2" else 2027;ini=1988 if n=="g2" else s[1];Q=np.linspace(q0+7,s[2]-4,6).astype(int)
    lo,hi=int(max(0,c[:,0].min()-90)),int(c[:,0].max()+90);v=cv2.VideoCapture(f"../pk/{s[3]}.mp4");i=0;P={}
    st=2 if v.get(5)>50 else 1
    while i<=hi and v.grab():
        if i>=lo and (i-lo)%st==0:P[i]=v.retrieve()[1]
        i+=1
    out=[]
    for q in Q:
        p=c[min(q-ini,len(c)-1)] if n!="g2" else c[q-2027] if len(c)<60 else c[q-ini];b=[]
        r=cv2.GaussianBlur(cv2.resize(np.array(F[q]),(135,135),interpolation=3),(0,0),.8).astype(np.float32)
        z=np.exp(p[3])*135/1080;M=cv2.getRotationMatrix2D((p[1],p[2]),-p[4],z);M[:,2]+=[67.5-p[1],67.5-p[2]]
        for i in P:
            a=cv2.GaussianBlur(cv2.warpAffine(P[i],M,(135,135),flags=3 if z<.5 else 1,borderMode=REF),(0,0),.8).astype(np.float32)
            x=a-a.mean((0,1));y=r-r.mean((0,1));b.append((float((x*y).sum()/np.sqrt((x*x).sum()*(y*y).sum())),i))
        at=max((k for k in b if abs(k[1]-p[0])<=2),default=(0,0));m=max(b);out.append((int(q),m[1],m[0],round(at[0],3),int(p[0])))
    pickle.dump(out,open(f"../al/t_{n}.pkl","wb"));print(n," ".join(f"{q}:{i}({m:.2f}|{int(p)}:{a:.2f})" for q,i,m,a,p in out),flush=True)
