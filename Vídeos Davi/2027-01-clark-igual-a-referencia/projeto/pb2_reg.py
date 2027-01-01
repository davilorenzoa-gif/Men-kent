# encaixe da segunda volta do P&B (1858-1895) -> cam/pb2_reg.json
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from volta2 import *
from multiprocessing import Pool
def um(q):
    N=540; f=lambda x:cv2.GaussianBlur(cv2.resize(cv2.cvtColor(np.float32(np.clip(x,0,255)),6),(N,N),interpolation=3),(0,0),4)/255
    R=f(cv2.imread(S+f'rf/{q:05d}.jpg')); O=f(pb_limpo(q-365,1080,None,False)); m=np.full((N,N),255,np.uint8); m[330:,90:]=0
    try: c,M=cv2.findTransformECC(R,O,np.eye(2,3,dtype=np.float32),cv2.MOTION_AFFINE,(3,150,1e-6),m,5); return q,M.tolist(),c
    except Exception as e: return q,None,0
if __name__=='__main__':
    cv2.setNumThreads(1); os.path.exists(S+'cam/pb2_reg.json') and os.remove(S+'cam/pb2_reg.json')
    with Pool(4) as p: L=p.map(um,range(1860,1896),chunksize=1)
    for q,M,c in L[::3]: print(q,None if M is None else np.round(np.array(M),3).tolist(),round(c,3))
    from scipy.ndimage import gaussian_filter1d as g
    L=[(q,M) for q,M,c in L if M is not None and c>.8]; Q=np.arange(1852,1896); A=np.array([[[np.interp(t,[q for q,_ in L],[M[i][j] for _,M in L]) for j in range(3)] for i in range(2)] for t in Q]); json.dump(dict(q0=1852,M=g(A,1.,axis=0,mode='nearest').tolist()),open(S+'cam/pb2_reg.json','w'))
