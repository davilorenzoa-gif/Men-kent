"""f/On (720x1280, limpo) -> f/Ou (1440x2560): Real-ESRGAN 4x em ladrilhos, misturado com o original pra não ficar com cara de pintura. python3 amplia.py PARTE DE"""
import cv2,os,sys,numpy as np,onnxruntime as ort
cv2.setNumThreads(1);o=ort.SessionOptions();o.intra_op_num_threads=1;s=ort.InferenceSession('../esr.onnx',o);p,n=int(sys.argv[1]),int(sys.argv[2]);os.makedirs('f/Ou',exist_ok=True)
USA=[(196,230),(84,152),(1517,1547),(1277,1302),(1078,1106),(886,908),(1013,1038),(1397,1422),(1458,1484)]   # só os quadros que entram no edit
for f in [f'{i:04d}.jpg' for a,b in USA for i in range(a,b+1)][p::n]:
    if os.path.exists('f/Ou/'+f):continue
    a=cv2.imread('f/On/'+f);h,w=a.shape[:2];b=cv2.copyMakeBorder(a,12,12,12,12,1);R=np.zeros((h*2,w*2,3),np.float32)
    for y in range(0,h,256):
        for x in range(0,w,240):
            t=b[y:min(y+256,h)+24,x:x+240+24];z=t.astype(np.float32)
            if (z-cv2.GaussianBlur(z,(0,0),3)).std()<3:                 # céu liso: não gasta a rede
                q=a[y:min(y+256,h),x:x+240];R[y*2:y*2+q.shape[0]*2,x*2:x*2+q.shape[1]*2]=cv2.resize(b,None,fx=2,fy=2,interpolation=2)[(y+12)*2:(y+12+q.shape[0])*2,(x+12)*2:(x+12+q.shape[1])*2];continue
            r=s.run(None,{'input':(t[:,:,::-1].astype(np.float32)/255).transpose(2,0,1)[None]})[0][0].transpose(1,2,0)[48:-48,48:-48,::-1];R[y*2:y*2+r.shape[0]//2,x*2:x*2+r.shape[1]//2]=cv2.resize(r,None,fx=.5,fy=.5,interpolation=3)*255
    c=cv2.resize(a,(w*2,h*2),interpolation=2).astype(np.float32);cv2.imwrite('f/Ou/'+f,np.clip(R*.68+c*.32,0,255).astype(np.uint8),[1,95])
