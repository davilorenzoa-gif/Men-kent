import sys;sys.path.insert(0,'k')
from base import *
import onnxruntime as ort,time
o=ort.SessionOptions();o.intra_op_num_threads=3;o.enable_cpu_mem_arena=False
s=ort.InferenceSession('m/birefnet.onnx',o);n0=s.get_inputs()[0].name
import os
for n in sys.argv[1:]:
    d,a,b=SH[n]
    for i in range(b-a+1):
        p=f'mt/{n}_{i}.png'
        if i%2 or os.path.exists(p):continue
        im=load(n,i);x=cv2.resize(im,(1024,1024))[:,:,::-1]/255.;x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype('f4')
        y=s.run(None,{n0:x})[-1][0,0];y=1/(1+np.exp(-y)) if y.max()>1.01 or y.min()<0 else y
        cv2.imwrite(p,cv2.resize((y*255).astype('u1'),im.shape[1::-1]));print(p,flush=True)
