import cv2,numpy as np
W=np.array([.114,.587,.299])
for q in (205,310,324,340,355):
    im=cv2.imread(f"par{q}.jpg"); o,r=im[:,:576],im[:,576:]; ok=(o.sum(2)>8); ok[435:]=0; ok[:,:10]=0
    if q==205: ok[180:,:200]=0
    a=cv2.GaussianBlur(o,(0,0),4)[ok]; b=cv2.GaussianBlur(r,(0,0),4)[ok]; la,lb=a@W,b@W
    T=[(int(np.median(la[m])),int(np.median(lb[m])),(b[m]-lb[m][:,None]).mean(0).round().astype(int).tolist()) for x in range(0,250,20) if (m:=(la>=x)&(la<x+20)).sum()>300]
    ca=a-la[:,None]; cb=b-lb[:,None]; g=(ca*cb).sum()/(ca*ca).sum()
    X=np.c_[ca,np.ones(len(ca))*30]; K=np.linalg.lstsq(X/np.maximum(la,20)[:,None],cb/np.maximum(lb,20)[:,None],rcond=None)[0]
    print(q,T,"\n  croma",round(g,2)); print(np.round(K.T,2).tolist())
