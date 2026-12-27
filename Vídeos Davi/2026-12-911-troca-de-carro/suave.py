"""suave.py pasta ini-fim... : tranco (variação da velocidade da câmera, px/quadro²) e giro; referência, 2.0 e o novo"""
import cv2,numpy as np,sys
def med(P,a,b):
    R=[];p=None
    for c in range(a,b):
        g=cv2.cvtColor(cv2.resize(cv2.imread(P(c)),(540,960),interpolation=3),6)
        if p is not None:
            q=cv2.goodFeaturesToTrack(p,500,.005,9);o,s,_=cv2.calcOpticalFlowPyrLK(p,g,q,None,winSize=(25,25),maxLevel=4);s=s[:,0]>0;M,_=cv2.estimateAffinePartial2D(q[s],o[s],ransacReprojThreshold=1.5);k=M@[270,480,1];R.append([(k[0]-270)*2,(k[1]-480)*2,np.degrees(np.arctan2(M[1,0],M[0,0]))])
        p=g
    R=np.array(R);return np.round([np.median(np.hypot(*R[:,:2].T)),np.median(np.hypot(*np.diff(R[:,:2],axis=0).T)),np.percentile(np.hypot(*np.diff(R[:,:2],axis=0).T),90),np.abs(R[:,2]).mean()],2).tolist()
for w in sys.argv[2:]:
    a,b=map(int,w.split('-'));print(w,'[vel, tranco, tranco p90, giro]',*[n+str(med(P,a,b)) for n,P in(('ref',lambda c:f'../r/{c+1:04d}.jpg'),(' 2.0',lambda c:f'fim2/{c:05d}.png'),(' novo',lambda c:f'{sys.argv[1]}/{c:05d}.png'))])
