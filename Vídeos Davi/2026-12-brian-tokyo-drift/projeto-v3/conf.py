import cv2,numpy as np,sys
from plano import *
c=cv2.VideoCapture("../brian-tokyo-drift-v3.mp4"); B=[]
while True:
    ok,f=c.read()
    if not ok: break
    B.append(cv2.resize(f,(320,180),interpolation=3))
A=np.array(B).astype(np.float32); D=np.abs(np.diff(A,axis=0)).mean((1,2,3)); print(len(B),"parados",[i+1 for i in range(len(D)) if D[i]<.03 and 10<i<1690]); print("maiores saltos",sorted([(round(float(D[i])),i+1) for i in range(len(D))],reverse=True)[:30])
for nome,I in(("fim.jpg",range(6,len(B),22)),):
    r=[cv2.putText(B[q].copy(),str(q),(5,20),0,.6,(0,255,0),2) for q in I]
    while len(r)%9: r.append(r[0]*0)
    cv2.imwrite(nome,np.vstack([np.hstack(r[i:i+9]) for i in range(0,len(r),9)]))
