import cv2,numpy as np
v=cv2.VideoCapture("mj.mp4"); S=[];T=[];i=0
while 1:
    ok,f=v.read()
    if not ok: break
    S.append(cv2.resize(f,(108,135),interpolation=3).astype(float))
    if i%8==0: T.append(cv2.putText(cv2.resize(f,(140,175),interpolation=3),str(i),(6,16),0,.45,(0,255,0),1))
    i+=1
d=[np.abs(a-b).mean() for a,b in zip(S,S[1:])]; print("quadros",len(S),"parados",[k+1 for k,x in enumerate(d) if x<.35 and k<738]); print("trancos",[(k+1,round(x)) for k,x in enumerate(d) if x>16])
while len(T)%14: T.append(T[0]*0)
cv2.imwrite("tudo.jpg",np.vstack([np.hstack(T[j:j+14]) for j in range(0,len(T),14)]),[1,88])
