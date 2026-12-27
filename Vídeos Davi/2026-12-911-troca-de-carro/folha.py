"""folha.py saida ini fim passo : ref em cima, nosso embaixo, com o render pronto (quadros a 60/s)"""
import sys,cv2,numpy as np,os
S,a,b,p=sys.argv[1],*map(int,sys.argv[2:5]);F=list(range(a,b,p))
def g(q,t):x=cv2.imread(q);x=np.zeros((400,225,3),np.uint8) if x is None else cv2.resize(x,(225,400),interpolation=3);cv2.putText(x,t,(4,18),0,.55,(0,255,255),2);return x
L=[]
for i in range(0,len(F),9):
    C=F[i:i+9]
    for r in (0,1):
        l=[g(f'r/{c+1:04d}.jpg' if r==0 else f'f/{c:05d}.png',str(c/2) if r==0 else '') for c in C];l+=[l[0]*0]*(9-len(l));L.append(np.hstack(l))
cv2.imwrite(S,np.vstack(L),[1,85])
