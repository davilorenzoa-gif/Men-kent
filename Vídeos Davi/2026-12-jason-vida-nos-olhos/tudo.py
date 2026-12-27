import sys,cv2,numpy as np
c=cv2.VideoCapture(sys.argv[1]);r=[];i=0
while 1:
    ok,x=c.read()
    if not ok:break
    if i%9==0:r.append(cv2.resize(x,(108,192),interpolation=3))
    i+=1
while len(r)%20:r.append(r[0]*0)
cv2.imwrite('tudo.jpg',np.vstack([np.hstack(r[k:k+20]) for k in range(0,len(r),20)]),[1,88])
