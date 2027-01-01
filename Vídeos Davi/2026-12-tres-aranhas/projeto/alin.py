import cv2,numpy as np,sys,pickle
from cenas import C
cv2.setNumThreads(1); sf=cv2.SIFT_create(1100,contrastThreshold=.012); bf=cv2.BFMatcher()
def mn(f,h):
    k=h/min(f.shape[:2]); g=cv2.cvtColor(cv2.resize(f,None,fx=k,fy=k,interpolation=3),6); return cv2.createCLAHE(3.,(8,8)).apply(g),k
def ler(p,a,b):
    v=cv2.VideoCapture(p);i=0;o={}
    while i<b and v.grab():
        if i>=a:o[i]=v.retrieve()[1]
        i+=1
    return o
for n in sys.argv[1:]:
    s=[c for c in C if c[0]==n][0]; T=ler("orig.mp4",s[1],s[2]); R={}
    for q in range(s[1],s[2],2):
        g,k=mn(T[q],540); R[q]=sf.detectAndCompute(g,None)
    for p,c,r in s[3]:
        if r==0:continue
        P=ler(f"pk/{p}.mp4",max(0,c-r),c+r); D={}
        for i in P:
            if P[i] is None or P[i].mean()<2:continue
            g,k2=mn(P[i],540); D[i]=(*sf.detectAndCompute(g,None),k2)
        L=[];last=None
        for q in R:
            kq,dq=R[q]; best=(0,)
            if dq is None or len(kq)<12:continue
            cand=[i for i in D if last is None or abs(i-last)<14] or list(D)
            if last is None and len(cand)>45: cand=cand[::2]
            for i in cand:
                k,d,k2=D[i]
                if d is None or len(k)<12:continue
                m=[a for a,b in (x for x in bf.knnMatch(dq,d,k=2) if len(x)==2) if a.distance<.75*b.distance]
                if len(m)<8:continue
                A,z=cv2.estimateAffinePartial2D(np.float32([k[a.trainIdx].pt for a in m])/k2,np.float32([kq[a.queryIdx].pt for a in m])*2,ransacReprojThreshold=5)
                if A is None:continue
                c2=int(z.sum()); e=np.hypot(A[0,0],A[1,0])
                if c2>best[0] and .3<e<9:best=(c2,i,A,e,np.degrees(np.arctan2(A[1,0],A[0,0])))
            if best[0]>=9: L.append((q,*best)); last=best[1]
        pickle.dump(L,open(f"al/{n}_{p}.pkl","wb")); h=[x[1] for x in L]
        print(n,p,"casados",len(L),"/",len(R),"med",np.median(h) if h else 0,"escala",round(float(np.median([x[4] for x in L])),2) if L else 0,flush=True)
