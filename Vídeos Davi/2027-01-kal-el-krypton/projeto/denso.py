# quadros seguidos do ciclo da referencia, de 2 em 2
import cv2,numpy as np,sys
v,o,a,n,st,sz,cl=sys.argv[1],sys.argv[2],float(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),int(sys.argv[6]),int(sys.argv[7])
c=cv2.VideoCapture(v); f0=round(a*60); q=0; M=[]
while len(M)<n and c.grab():
    if q>=f0 and (q-f0)%st==0: g=cv2.resize(c.retrieve()[1],(sz,sz),interpolation=3); cv2.putText(g,f'{q/60:.2f}',(3,13),0,.42,(0,255,255),1); M.append(g)
    q+=1
while len(M)%cl: M.append(M[0]*0)
cv2.imwrite(o,np.vstack([np.hstack(M[i:i+cl]) for i in range(0,len(M),cl)]))
