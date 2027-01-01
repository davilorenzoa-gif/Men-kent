# pb_reg.py : registro afim do plano P&B liquido na referencia (1490-1513) -> cam/pb_reg.json
import sys,json; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from refrao import *; from cor2 import base2; from drop import ref
from multiprocessing import Pool
def um(q):
    N=540; f=lambda x:cv2.GaussianBlur(cv2.resize(cv2.cvtColor(np.float32(np.clip(x,0,255)),6),(N,N),interpolation=3),(0,0),3)/255
    R=f(ref(q)); O=f(base2('pb',q,1080)[0]); m=np.full((N,N),255,np.uint8); m[:110]=0; m[440:]=0; m[355:435,120:520]=0; M=np.eye(2,3,dtype=np.float32); res=(0.,)
    try:
        c0=cv2.findTransformECC(R,O,M.copy(),0,(3,0,0),m,5)[0]
        c,M=cv2.findTransformECC(R,O,M,cv2.MOTION_AFFINE,(3,120,1e-6),m,5)
    except Exception as e: return q,None,0,0
    return q,M.tolist(),c0,c
if __name__=='__main__':
    cv2.setNumThreads(1)
    with Pool(2) as p: L=p.map(um,range(1490,1516),chunksize=1)
    for q,M,a,b in L: print(q,None if M is None else np.round(np.array(M),3).tolist(),round(a,3),round(b,3))
    json.dump([(q,M) for q,M,a,b in L if M is not None and b>.6],open(S+'cam/pb_reg.json','w'))
