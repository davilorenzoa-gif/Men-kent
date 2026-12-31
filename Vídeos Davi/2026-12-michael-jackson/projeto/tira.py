import cv2,numpy as np,sys
k,p,a,b=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); cv2.setNumThreads(1); v=cv2.VideoCapture(f"pk/{p}.mp4"); v.set(1,a); F=[]
for i in range(a,b):
    ok,f=v.read()
    if not ok: break
    F.append(f)
s=[cv2.resize(f,(72,72),interpolation=3).astype(float) for f in F]; d=np.array([0]+[np.abs(x-y).mean() for x,y in zip(s,s[1:])]); m=np.median(d); print(k,p,"mov",round(m,1),"cortes",[a+i for i in range(1,len(d)) if d[i]>max(9,4*m)],"parados%",round((d[1:]<.25*m+.02).mean(),2))
T=[]
for i in np.linspace(0,len(F)-1,14).astype(int):
    f=F[i]; h,w=f.shape[:2]; T.append(cv2.putText(cv2.resize(f,(140,int(140*h/w)),interpolation=3),f"{k} {a+i}",(3,13),0,.4,(0,255,0),1))
T=[t[45:200] if t.shape[0]>200 else t for t in T]; cv2.imwrite(f"t_{k}.png",np.hstack(T))
