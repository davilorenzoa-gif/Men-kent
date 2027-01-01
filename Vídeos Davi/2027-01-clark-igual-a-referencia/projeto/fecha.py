# fecha.py : poe texto em brasa e legendas nos quadros da fala -> fin/ (os demais quadros sao link)
import sys,os; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
import cv2,numpy as np
from multiprocessing import Pool
S='/tmp/claude-0/s/511899159780/scratchpad/'
import legenda as L, brasa as B
LQ={q for a,b,*_ in L.LG for q in range(a,b+1)}|set(range(1124,1269))
def um(q):
    f=S+f'rasc/{q:05d}.png'; g=S+f'fin/{q:05d}.png'
    if os.path.lexists(g): os.remove(g)
    if q not in LQ: os.symlink(f,g); return
    o=np.float32(cv2.imread(f))
    if 1124<=q<=1268: o=B.desenha(o,q,1080)
    o=L.desenha(o,q,1080); cv2.imwrite(g,np.uint8(np.clip(np.round(o),0,255)))
if __name__=='__main__':
    os.makedirs(S+'fin',exist_ok=True); cv2.setNumThreads(1); a,b=int(sys.argv[1]),int(sys.argv[2])
    with Pool(3) as p: p.map(um,range(a,b),chunksize=8)
