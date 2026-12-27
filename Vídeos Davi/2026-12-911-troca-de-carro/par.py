"""par.py saida pasta f... : ref em cima, nosso embaixo, grande"""
import sys,cv2,numpy as np,os
a=[];b=[]
for f in sys.argv[3:]:
    c=int(float(f)*2);R=cv2.imread(f'r/{c+1:04d}.jpg');p=next(q for q in(f'{sys.argv[2]}/{c:05d}.png',f'../fim/{c:05d}.png') if os.path.exists(q));N=cv2.imread(p)
    for L,x in((a,R),(b,N)):x=cv2.resize(x,(270,480),interpolation=3);cv2.putText(x,f,(3,16),0,.5,(0,255,255),1);L.append(x)
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(a),np.hstack(b)]),[1,88])
