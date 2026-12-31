import cv2,numpy as np,sys,os,onnxruntime as ort
from plano import C
K=list(C)[int(sys.argv[1])::4]; so=ort.SessionOptions(); so.intra_op_num_threads=1; cv2.setNumThreads(1); N=None
for k in K:
    p,a,b,cx,cy,z,_=C[k]; os.makedirs(f"cl/{k}",exist_ok=True); v=cv2.VideoCapture(f"../e5/pk/{p}.mp4"); v.set(1,a)
    for i in range(a,b+1):
        f=v.read()[1]; h,w=f.shape[:2]
        if p in("bridge","mc1","audr","night"): f=f[int(h*.13):int(h*.83)]
        h,w=f.shape[:2]; L=min(w,int(h*1.25)); x=int(np.clip(cx*w-L/2,0,w-L)); f=f[:,x:x+L]
        if p in("bridge","night"):
            if N is None: N=ort.InferenceSession("../e4/esr.onnx",so); nm=N.get_inputs()[0].name
            g=cv2.cvtColor(f,4).astype(np.float32)/255; o=N.run(None,{nm:g.transpose(2,0,1)[None]})[0][0].transpose(1,2,0); o=cv2.cvtColor(np.uint8(np.clip(o,0,1)*255),4); f=np.uint8(.75*cv2.resize(o,(L,h),interpolation=3)+.25*f) if 0 else o
        cv2.imwrite(f"cl/{k}/{i-a:03d}.jpg",cv2.resize(f,(int(round(1080*L/h)),1080),interpolation=3 if f.shape[0]>1080 else 4),[1,96])
    print(k,b-a+1,flush=True)
