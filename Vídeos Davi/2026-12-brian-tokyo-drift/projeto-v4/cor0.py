# acha no pacote o quadro que ele usou e guarda pares de pixel
import cv2,numpy as np,sys
P=sys.argv[1]; J=dict(a=[(160,"kai",1030,1075),(205,"kai",2900,3030)],b=[(250,"fq",60,118),(265,"fq",4900,5160)],c=[(310,"fq",1520,1700),(324,"fq",2490,2560)],d=[(340,"fq",3070,3180),(355,"fq",4180,4270)])[P]
R=cv2.VideoCapture("ref.mp4"); s=cv2.SIFT_create(1500); X=[];Y=[]
for q,p,a,b in J:
    R.set(1,q); r=R.read()[1]; m=np.full((576,576),255,np.uint8); m[440:,470:]=0; m[455:495,250:330]=0; k,d=s.detectAndCompute(cv2.cvtColor(r,6),m); v=cv2.VideoCapture(f"../e5/pk/{p}.mp4"); best=(0,)
    v.set(1,a)
    for i in range(a,b):
        f=v.read()[1]
        if (i-a)%4: continue
        h,w=f.shape[:2]; e=.6 ; g=cv2.resize(f,None,fx=e,fy=e,interpolation=3); k2,d2=s.detectAndCompute(cv2.equalizeHist(cv2.cvtColor(g,6)) if 0 else cv2.convertScaleAbs(cv2.cvtColor(g,6),alpha=1.6),None)
        if d2 is None: continue
        z=[x for x,y in cv2.BFMatcher().knnMatch(d2,d,k=2) if x.distance<.75*y.distance]
        if len(z)<10: continue
        A,n=cv2.estimateAffinePartial2D(np.float32([k2[x.queryIdx].pt for x in z]),np.float32([k[x.trainIdx].pt for x in z]),method=cv2.RANSAC,ransacReprojThreshold=4)
        if A is not None and n.sum()>best[0]: best=(int(n.sum()),i,A,g)
    if best[0]<10: print(q,p,"nao achou",best[0]); continue
    o=cv2.warpAffine(best[3],best[2],(576,576),borderValue=(1,2,3)); ok=(o!=np.array([1,2,3])).any(2)&(m>0); print(q,p,best[1],"pontos",best[0],"escala",round(float(np.hypot(best[2][0,0],best[2][1,0])*.6*(1080/576)),2),flush=True)
    a_,b_=cv2.GaussianBlur(o,(0,0),3),cv2.GaussianBlur(r,(0,0),3); D=np.abs(cv2.Laplacian(cv2.cvtColor(a_,6),5)); ok&=D<np.percentile(D,70); y,x=np.where(ok); I=np.random.default_rng(0).permutation(len(y))[:12000]; X.append(a_[y[I],x[I]]); Y.append(b_[y[I],x[I]]); cv2.imwrite(f"par{q}.jpg",np.hstack([o,r]))
np.savez(f"cor_{P}.npz",X=np.array(X),Y=np.array(Y))
