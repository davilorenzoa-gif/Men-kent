# dele em cima, nosso embaixo, no mesmo x do corte. uso: par.py saida ini fim (indices de troca)
import sys,cv2,numpy as np; from multiprocessing import Pool
a=sys.argv[:]; sys.argv=a[:1]
from motor import quadro,S
from roteiro import k
V=__import__('glob').glob('../mf/7720*.mp4')[0]
REF={0:36.25,.5:36.69,1:37.03,2:37.75,3:38.47,4:39.23,4.5:39.72,5:39.98,6:40.75,7:41.51}
REF.update({q+8:v+5.995 for q,v in list(REF.items())})
OF=[-15,-10,-7,-5,-3,-1,0,1,2,4,6,9,13,18,24]; Z=150
def f(q): return [cv2.resize(quadro(int(round(k(q)*60))+o),(Z,Z),interpolation=3) for o in OF]
if __name__=='__main__':
    Q=[float(x) for x in a[2:]]; c=cv2.VideoCapture(V); w={round(REF[q]*60)+o for q in Q for o in OF}; D={}; n=0
    while n<=max(w) and c.grab():
        if n in w: D[n]=cv2.resize(c.retrieve()[1],(Z,Z),interpolation=3)
        n+=1
    with Pool(4) as p: N=p.map(f,Q,chunksize=1)
    L=[]
    for q,m in zip(Q,N):
        r=[D[round(REF[q]*60)+o].copy() for o in OF]
        for g,o in zip(r,OF): cv2.putText(g,f'k{q:g} {o:+d}',(3,12),0,.4,(0,255,255),1)
        L+=[np.hstack(r),np.hstack(m),np.zeros((6,Z*len(OF),3),np.uint8)]
    cv2.imwrite(a[1],np.vstack(L))
