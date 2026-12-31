import cv2,numpy as np
from edit import F
for k,L in F.items():
    g=[cv2.resize(cv2.imread(f,0),(96,76),interpolation=3).astype(float) for f in L]; g=[(x-x.mean())/(x.std()+3) for x in g]; d=np.array([np.abs(a-b).mean() for a,b in zip(g,g[1:])]); r=d.max()/np.median(d)
    if r>2.6: print(k,len(L),"pico em",d.argmax(),round(r,1),np.round(d,2).tolist())
