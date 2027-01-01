import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from cor2 import *; from drop_gn import area; from multiprocessing import Pool; import texto_pb as X; from pb_luz import luz_pb
PQ=np.array([0,1,3,7,14,24,36,50,64,76,86,93,97,99,100.]); X.TXT='MARCIN_FUTURE'
def um(q):
    o=np.clip(luz_pb(base2('pb',q,1080)[0],q,1080),0,255); r=ref(q); w=area('pb',q)>.5; f=lambda z:cv2.cvtColor(np.float32(z),6)[w]; return q,np.percentile(f(o),PQ),np.percentile(f(r),PQ)
if __name__=='__main__':
    with Pool(4) as p: R=sorted(p.map(um,range(1487,1531)),key=lambda r:r[0])
    np.savez(S+'cam/tom_pb.npz',q=[r[0] for r in R],a=[r[1] for r in R],b=[r[2] for r in R]); print(R[20][1].round(),R[20][2].round())
