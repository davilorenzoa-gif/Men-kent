"""profundidade por tomada (Depth Anything V2 Small, Apache 2.0), 1 a cada 3 quadros, alisada no tempo. 1 = perto"""
import sys;sys.path.insert(0,'k')
from base import SH,load
import cv2,numpy as np
from multiprocessing import Pool
def faz(n):
    import onnxruntime as ort
    o=ort.SessionOptions();o.intra_op_num_threads=1;s=ort.InferenceSession('m/dav2.onnx',o,providers=['CPUExecutionProvider'])
    L=SH[n][2]-SH[n][1];I=np.arange(0,L+3,3).clip(0,L);D=[]
    for i in I:
        x=load(n,int(i))[...,::-1];h,w=x.shape[:2];H=392;W=392 if w==h else 308
        z=((cv2.resize(x,(W,H),interpolation=3)/255.-[.485,.456,.406])/[.229,.224,.225]).astype('f4').transpose(2,0,1)[None]
        D.append(s.run(None,{s.get_inputs()[0].name:z})[0].squeeze())
    D=np.array(D);a,b=np.percentile(D,2),np.percentile(D,98);D=np.clip((D-a)/(b-a),0,1)
    k=np.array([.25,.5,.25]);P=np.pad(D,((1,1),(0,0),(0,0)),'edge');D=sum(k[j]*P[j:len(D)+j] for j in range(3))
    np.save(f'prof/{n}.npy',D.astype('f2'));return n,D.shape
if __name__=='__main__':
    with Pool(4) as p:
        for r in p.imap_unordered(faz,sys.argv[1:],1):print(r,flush=True)
