import pickle,glob,cv2,sys,os
sys.argv=["x","2"];cw=os.getcwd();os.chdir("../../f1");sys.path.insert(0,".");import esr;os.chdir(cw)
D=[pickle.load(open(f,"rb")) for f in sorted(glob.glob("cl/mo_*.pkl"))];from collections import Counter
C=Counter(i for d in D for i in d["t"]);print([i for i in C if C[i]>1])
import numpy as np
v=cv2.VideoCapture("../pk/moff.mp4");n=0;R={i for i in C if C[i]>1};G={}
for i in range(max(R)+1):
    v.grab()
    if i in R:G[i]=v.retrieve()[1]
for d in D:
    for i in d["t"]:
        if i not in R: continue
        o=(d["w"],d["h"]) if "w" in d else None
        j=[x for x in d["t"] if x not in R][0];h,w=cv2.imread(f"cl/mo_{j:05d}.jpg").shape[:2];k=d["k"];f=G[i][d["y0"]:d["y0"]+int(np.ceil(h/k)),d["x0"]:d["x0"]+int(np.ceil(w/k))]
        r=.31 if i<1759 else .6;u=esr.sr(cv2.resize(f,None,fx=r,fy=r,interpolation=3));g=cv2.resize(u,(w,h),interpolation=3).astype(np.float32)*.82+cv2.resize(f,(w,h),interpolation=2).astype(np.float32)*.18;cv2.imwrite(f"cl/mo_{i:05d}_{d['t'][0]}.jpg",np.uint8(np.clip(g,0,255)),[1,97]);n+=1
print(n)
