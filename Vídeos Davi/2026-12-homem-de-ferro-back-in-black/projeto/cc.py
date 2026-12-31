import cv2,numpy as np
S=[(8,27,1.058),(60,4177,.997),(75,4302,.997),(125,5924,1.012),(156,5605,.996),(199,980,1.002),(253,1170,1),(365,4767,1),(452,486,1.058),(560,758,1.158),(700,908,1.158),(850,6738,1.026),(945,1527,1.006),(986,2463,1.006),(1086,6267,1),(1130,3168,1),(1200,7491,1)]
def go():
    X=[];Y=[]
    for f,i,s in S:
        a=cv2.imread(f"sh/{i:04d}.jpg"); M=np.float32([[s,0,480*(1-s)],[0,s,270*(1-s)]]); a=cv2.warpAffine(a,M,(960,540)); b=cv2.resize(cv2.imread(f"rp/{f:04d}.jpg"),(960,540),interpolation=3)
        a=cv2.GaussianBlur(a,(0,0),3).astype(float);b=cv2.GaussianBlur(b,(0,0),3).astype(float); m=np.ones((540,960),bool); m[380:430,380:580]=0
        d=np.abs(a-b).max(2); k=m&(d<np.percentile(d[m],70))
        A=a[k][::7];B=b[k][::7]; 
        o=[]
        for c in range(3):
            t=[]
            for lo in(4,20,45,90,150,210):
                z=(A[:,c]>lo-4)&(A[:,c]<lo+4); t.append(f"{lo}>{np.median(B[z,c]):.0f}" if z.sum()>30 else '-')
            o.append(' '.join(t))
        print(f,'|'.join(o), 'sat',round(float((A.max(1)-A.min(1)).mean()),1),round(float((B.max(1)-B.min(1)).mean()),1))
go()
import cv2
r=[]
for f,i,s in ((125,5924,1.012),(1130,3168,1),(986,2463,1.006)):
    a=cv2.imread(f"sh/{i:04d}.jpg");b=cv2.resize(cv2.imread(f"rp/{f:04d}.jpg"),(960,540),interpolation=3);r.append(np.hstack([a,b]))
cv2.imwrite("ccv.jpg",np.vstack(r))
