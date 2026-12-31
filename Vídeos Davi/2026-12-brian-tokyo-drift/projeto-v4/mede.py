import cv2,numpy as np,json
import sys
cv2.setNumThreads(1)
c=cv2.VideoCapture("ref.mp4"); Fz=[]
for i in range(604): Fz.append(c.read()[1])
g=[cv2.cvtColor(f,6) for f in Fz]; M=np.full((576,576),255,np.uint8); M[455:495,250:330]=0
def dt(i):
    m=M.copy(); m[:110,:110]=0 if i<153 else 255
    if i>=150: m[440:,470:]=0
    s=cv2.SIFT_create(1200,contrastThreshold=.008); a=g[i].astype(float); a=np.uint8(np.clip((a-a.min())/(np.percentile(a,97)-a.min()+3),0,1)*255); return s.detectAndCompute(a,m)
def par(a):
    cut,mid,end=a; cv2.setNumThreads(1); K=dt(mid); o={}
    for i in range(cut,end):
        q=dt(i)
        if q[1] is None or len(q[0])<8: continue
        z=[x for x,y in cv2.BFMatcher().knnMatch(K[1],q[1],k=2) if x.distance<.78*y.distance]
        if len(z)<7: continue
        A,n=cv2.estimateAffinePartial2D(np.float32([K[0][x.queryIdx].pt for x in z]),np.float32([q[0][x.trainIdx].pt for x in z]),method=cv2.RANSAC,ransacReprojThreshold=6,maxIters=5000)
        if A is None or n.sum()<6: continue
        s=np.hypot(A[0,0],A[1,0]); r=np.degrees(np.arctan2(A[1,0],A[0,0])); p=A@[288,288,1]-288; o[i]=(round(float(s),3),round(float(r),1),int(p[0]),int(p[1]),int(n.sum()))
    return a,o
if __name__=="__main__":
    C=[106,122,137,153,167,175,182,197,212,228,242,257,273,287,296,302,317,333,347,361]; J=[(C[k],{106:113,122:130,137:143,153:159,167:171,175:177,182:190,197:204,212:219,228:235,242:248,257:264,273:279,287:292,296:298,302:309,317:324,333:340,347:354}[C[k]],C[k+1]) for k in range(len(C)-1)]
    n=int(sys.argv[1]); R=[par(j) for j in J[n::4]]
    Y=np.array([x[60:440].mean() for x in g]); lap=[cv2.Laplacian(cv2.resize(x,(288,288),interpolation=3),6).std()/(x.std()+1) for x in g]; O={}
    for a,o in R:
        print(a); k=a[1]
        for i in range(a[0],a[2]): print(i-a[0],o.get(i,"-"),"luz",round(Y[i]/Y[k],2),"nit",round(lap[i]/lap[k],2),end=" | ")
        print(); O[a[0]]={"mid":a[1],"m":o,"luz":[float(Y[i]/Y[k]) for i in range(a[0],a[2])],"nit":[float(lap[i]/lap[k]) for i in range(a[0],a[2])]}
    json.dump(O,open(f"cur{n}.json","w"))
