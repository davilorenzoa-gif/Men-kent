import cv2,numpy as np,glob,json
from multiprocessing import Pool
cv2.setNumThreads(1)
sift=cv2.SIFT_create(700); cl=cv2.createCLAHE(4,(6,6))
def feat(p):
    a=cv2.imread(p,0); a=cv2.resize(a,None,fx=.5,fy=.5,interpolation=3); a=cl.apply(np.uint8(255*(a/255)**.6)); r=sift.detectAndCompute(a,None); return [k.pt for k in r[0]],r[1]
B=sorted(glob.glob("bl/*.jpg"))
def fb(i): return i,feat(B[i])
def fo(i): return i,feat(f"ro/{i:04d}.jpg")
bf=cv2.BFMatcher()
def cmp(a,b):
    if a[1] is None or b[1] is None or len(a[0])<8 or len(b[0])<8: return 0,None
    m=[x for x,y in bf.knnMatch(b[1],a[1],k=2) if x.distance<.78*y.distance]
    if len(m)<6: return 0,None
    M,inl=cv2.estimateAffinePartial2D(np.float32([b[0][x.queryIdx] for x in m]),np.float32([a[0][x.trainIdx] for x in m]),ransacReprojThreshold=4)
    if M is None or not .5<np.hypot(M[0,0],M[1,0])<5 or abs(np.degrees(np.arctan2(M[1,0],M[0,0])))>30: return 0,None
    return int(inl.sum()),M
def job(i):
    a=O[i]; best=(0,None,-1)
    for j in S:
        if j%8==0:
            n,M=cmp(a,S[j]); 
            if n>best[0]: best=(n,M,j)
    if best[0]>=8:
        for j in range(best[2]-7,best[2]+8,1):
            if j in S:
                n,M=cmp(a,S[j])
                if n>best[0]: best=(n,M,j)
    n,M,j=best
    if M is None: return i,0,-1,0,0,0,0
    s=float(np.hypot(M[0,0],M[1,0])); r=float(np.degrees(np.arctan2(M[1,0],M[0,0])))
    # centro da tela em coords da fonte (px cheios)
    inv=cv2.invertAffineTransform(M); c=inv@np.array([270,270,1])
    return i,n,j,round(s,3),round(r,1),round(float(c[0]*2)),round(float(c[1]*2))
if __name__=="__main__":
    with Pool(4) as p:
        S=dict(p.map(fb,range(0,len(B),2),chunksize=20)); O=dict(p.map(fo,range(0,552,3),chunksize=20))
    with Pool(4) as p: R=p.map(job,sorted(O),chunksize=6)
    json.dump(R,open("mede.json","w"))
    for r in R: print(*r)
