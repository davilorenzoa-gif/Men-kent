import cv2,numpy as np,sys
c=cv2.VideoCapture(sys.argv[1]);p=None;D=[];fps=c.get(5);st=round(fps/30);k=0
while 1:
    o,a=c.read()
    if not o:break
    if k%st==0:
        g=cv2.resize(a,(108,192),interpolation=3).astype(int)
        D.append(0 if p is None else np.abs(g-p).mean());p=g
    k+=1
np.save(sys.argv[2],np.array(D))
