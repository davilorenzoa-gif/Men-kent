import cv2,numpy as np
from plano import *
im=[]
for n,(a,b,f,s,c,x) in C.items():
    for fr in (0,.98):
        k=s+int((b-a)*fr*(1 if f=="P" else .5)); I=cv2.imread(f"fp/{f}{k:05d}.jpg")
        if f=="F": I=I[138:942]
        I=cv2.resize(I,(SX,1088),interpolation=cv2.INTER_CUBIC)[4:1084,-tx(n):1080-tx(n)]; I=cv2.resize(I,(230,230),interpolation=3); cv2.putText(I,f"{n} {k}",(4,18),0,.5,(0,255,255),1); im.append(I)
cv2.imwrite("fo2.jpg",np.vstack([np.hstack(im[i:i+10]) if i+10<=len(im) else np.hstack(im[i:]+[im[0]*0]*(10-len(im)+i)) for i in range(0,len(im),10)]))
