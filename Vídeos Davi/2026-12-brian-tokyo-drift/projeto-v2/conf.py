import cv2,numpy as np,subprocess
from plano import *
c=cv2.VideoCapture("../brian-tokyo-drift-v2.mp4"); B=[]
while True:
    ok,f=c.read()
    if not ok: break
    B.append(cv2.resize(f,(320,180),interpolation=3))
A=np.array(B).astype(np.float32); m=A.mean((1,2,3)); D=np.abs(np.diff(A,axis=0)).mean((1,2,3))
print(len(B),"brancos",[i for i in range(len(B)) if m[i]>253 and i<1650]); print("esperados",[Q(a)-2 for k,a,b in T if a and k not in("estrada","ceu")])
print("parados",[i+1 for i in range(len(D)) if D[i]<.03 and i<1690 and i>10]); cs={Q(a)-2 for _,a,_ in T}|{Q(j[1])-2 for j in J}|{Q(j[2])-2 for j in J}
print("saltos",[(i+1,round(float(D[i]))) for i in range(len(D)) if D[i]>22 and min(abs(i+1-x) for x in cs)>2])
g=lambda p:np.frombuffer(subprocess.run(f"ffmpeg -v error {p} -ac 1 -ar 8000 -f f32le -".split(),capture_output=True).stdout,np.float32)
a=g("-i ../brian-tokyo-drift-v2.mp4"); o=g("-ss 1.97752 -t 24 -i ../e5/mu/full.mp4"); n=24*8000-800; a=a[800:n];
best=max(range(0,1600,1),key=lambda s:float(np.dot(a[8000:40000],o[s+8000:s+40000]))); o=o[best:best+len(a)]; k=min(len(a),len(o)); print("semelhanca com o original em cada 2 s",[round(float(np.corrcoef(a[i:i+16000],o[i:i+16000])[0,1]),3) for i in range(0,k-16000,16000)])
r=[cv2.putText(B[q].copy(),str(q),(5,20),0,.6,(0,255,0),2) for q in range(8,len(B),27)]
while len(r)%8: r.append(r[0]*0)
cv2.imwrite("fim.jpg",np.vstack([np.hstack(r[i:i+8]) for i in range(0,len(r),8)]))
