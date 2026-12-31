import cv2,numpy as np,os
from plano import P
from collections import defaultdict
CR={"black":(0,250,1080,1010),"nozk2":(0,0,720,720),"nozk1":(0,0,720,720),"kiril":(0,0,1080,1080)}
def crop(n):
    if n in CR: return CR[n]
    return (0,420,1080,1080)
g=defaultdict(list)
for k,(a,b,n,i,j,p) in P.items(): g[n].append((k,i,j,p))
from multiprocessing import Pool
def f(n):
    c=cv2.VideoCapture(f"pk/{n}.mp4"); x,y,w,h=crop(n); q=0; m=max(t[2] for t in g[n])
    while q<=m:
        ok,a=c.read()
        if not ok: break
        for k,i,j,p in g[n]:
            if i<=q<=j and (q-i)%p==0: os.makedirs(f"cl/{k}",exist_ok=True); cv2.imwrite(f"cl/{k}/{(q-i)//p:03d}.jpg",a[y:y+h,x:x+w],[1,96])
        q+=1
if __name__=="__main__":
    with Pool(4) as p: p.map(f,list(g),chunksize=1)
