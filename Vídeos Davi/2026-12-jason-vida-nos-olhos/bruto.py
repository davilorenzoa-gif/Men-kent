import sys;sys.path.insert(0,'k')
from base import SH,load
import cv2,numpy as np
from multiprocessing import Pool
def linha(n):
    L=SH[n][2]-SH[n][1];r=[]
    for i in np.linspace(0,L,10).round().astype(int):
        x=load(n,int(i));h,w=x.shape[:2];x=cv2.resize(x,(200,int(200*h/w)),interpolation=3)
        x=x[:200] if h==w else cv2.resize(x,(160,200))
        y=np.zeros((200,200,3),'u1');y[:,:x.shape[1]]=x;cv2.putText(y,f'{n} {i}',(3,14),0,.45,(0,255,255),1);r.append(y)
    return np.hstack(r)
if __name__=='__main__':
    ns=[n for n in SH if not(n[0]=='A' and 12<=int(n[1:])<=20)]
    with Pool(4) as p:R=p.map(linha,ns)
    k=len(R)//3+1
    for i in range(3):cv2.imwrite(f'bruto{i}.jpg',np.vstack(R[i*k:(i+1)*k]),[1,88])
    print(ns)
