"""treme.py video|pasta ini fim : velocidade x/y/zoom/giro do fundo, por quadro de 1/60 s (acha tremida)"""
import cv2,numpy as np,sys
P,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);p=None
if P.endswith('mp4'):v=cv2.VideoCapture(P);v.set(1,a);rd=lambda c:v.read()[1]
else:rd=lambda c:cv2.imread(f'{P}/{c:05d}.png')
for c in range(a,b):
    g=cv2.createCLAHE(4,(8,8)).apply(cv2.cvtColor(cv2.resize(rd(c),(540,960),interpolation=3),6))
    if p is not None:
        q=cv2.goodFeaturesToTrack(p,600,.004,8);o,s,_=cv2.calcOpticalFlowPyrLK(p,g,q,None,winSize=(25,25),maxLevel=4);s=s[:,0]>0;M,i=cv2.estimateAffinePartial2D(q[s],o[s],ransacReprojThreshold=1.5)
        k=M@[270,480,1];print(f'{c/2:.1f}: x{(k[0]-270)*2:+.1f} y{(k[1]-480)*2:+.1f} z{100*(np.hypot(M[0,0],M[1,0])-1):+.2f} r{np.degrees(np.arctan2(M[1,0],M[0,0])):+.2f}',end=' | ')
    p=g
