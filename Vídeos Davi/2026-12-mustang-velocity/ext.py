import sys;sys.path.insert(0,'k')
from cl import *;from shots import S
import cv2,os
os.makedirs('k/s',exist_ok=True);os.makedirs('k/k',exist_ok=True)
n=0
for l in 'GNWVT':
    w={}
    for i,(L,a,b,p,e) in S.items():
        if L==l:
            for j,f in enumerate(range(a,b+1,p)):w[f]=(i,j,e)
    v=cv2.VideoCapture(arq(l));f=0
    while f<=max(w):
        o,a=v.read()
        if not o:break
        if f in w:
            i,j,e=w[f];a=a[:,::-1] if e else a;cv2.imwrite(f'k/s/{i:02}_{j:02}.png',a);n+=1
        f+=1
print(n)
