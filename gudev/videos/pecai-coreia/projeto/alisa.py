# tira a aspereza de partícula da malha simulada (Taubin: alisa sem encolher). alisa.py entrada saida voltas
import numpy as np,sys
from scipy.sparse import coo_matrix,diags
def alisa(v,t,n):
    e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]); e=np.concatenate([e,e[:,::-1]]); A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(v),)*2).tocsr(); A.data[:]=1; g=np.maximum(np.asarray(A.sum(1)).ravel(),1); M=diags(1/g)@A; v=v.astype(float)
    for _ in range(n):
        for l in(.5,-.52): v=v+l*(M@v-v)
    return v.astype(np.float32)
if __name__=='__main__':
    z=np.load(sys.argv[1]); np.savez(sys.argv[2],v=alisa(z['v'],z['t'],int(sys.argv[3])),t=z['t'])
