import cv2,numpy as np,sys,os,onnxruntime as ort
from plano import C,GENTE
so=ort.SessionOptions(); so.intra_op_num_threads=1; cv2.setNumThreads(1); M=ort.InferenceSession("../e3/mod/rvm.onnx",so)
for k in list(C)[int(sys.argv[1])::4]:
    p,a,b,cx,_,lg=C[k]; os.makedirs(f"cl/{k}",exist_ok=True); v=cv2.VideoCapture(f"../e5/pk/{p}.mp4"); v.set(1,a); r=[np.zeros((1,1,1,1),np.float32)]*4; ant=None; n=0
    for i in range(a,b+1):
        f=v.read()[1]; h,w=f.shape[:2]
        if p!="fq": f=f[int(h*.13):int(h*(.87 if p=="f7" else .83))]
        h,w=f.shape[:2]; L=min(w,int(h*lg*1.22)); x=int(np.clip(cx*w-L/2,0,w-L)); g=cv2.resize(f,(320,180),interpolation=3).astype(float)
        if ant is not None and np.abs(g-ant).mean()<.25 and p=="fq": continue   # quadro repetido
        ant=g; f=cv2.resize(f[:,x:x+L],(int(round(1080*L/h)),1080),interpolation=4); cv2.imwrite(f"cl/{k}/{n:03d}.jpg",f,[1,96])
        if k in GENTE:
            s=cv2.cvtColor(np.uint8(np.clip(f.astype(float)*1.3,0,255)),4).astype(np.float32).transpose(2,0,1)[None]/255
            for _ in range(5 if n==0 else 1): o=M.run(None,{"src":s,"r1i":r[0],"r2i":r[1],"r3i":r[2],"r4i":r[3],"downsample_ratio":np.float32([.35])}); r=o[2:6]
            cv2.imwrite(f"cl/{k}/{n:03d}.png",np.uint8(o[1][0,0]*255))
        n+=1
    print(k,n,flush=True)
