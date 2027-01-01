# esr2.py ids... : captura HD ampliada 2x (Real-ESRGAN 4x reduzido + 22% Lanczos) -> fc/x2/<id>.png
import cv2,numpy as np,onnxruntime as ort,sys,time,os
S='/tmp/claude-0/s/511899159780/scratchpad/'; so=ort.SessionOptions(); so.intra_op_num_threads=int(os.environ.get('T','4')); M=ort.InferenceSession(S+'modelos/esr.onnx',so); I=M.get_inputs()[0].name
def sr(f):
    h,w=f.shape[:2]; o=np.zeros((h*2,w*2,3),np.float32); pw=np.zeros((h*2,w*2,1),np.float32); t=480; b=24
    for y in range(0,h,t):
        for x in range(0,w,t):
            y0,x0,y1,x1=max(y-b,0),max(x-b,0),min(y+t+b,h),min(x+t+b,w); z=cv2.cvtColor(f[y0:y1,x0:x1],4).astype(np.float32).transpose(2,0,1)[None]/255; r=M.run(None,{I:z})[0][0].transpose(1,2,0); r=cv2.resize(r,((x1-x0)*2,(y1-y0)*2),interpolation=cv2.INTER_AREA)
            a,c=(y-y0)*2,(x-x0)*2; yy,xx=min(t,h-y)*2,min(t,w-x)*2; o[y*2:y*2+yy,x*2:x*2+xx]=r[a:a+yy,c:c+xx]
    return cv2.cvtColor(np.clip(o,0,1),4)*255
if __name__=='__main__':
    os.makedirs(S+'fc/x2',exist_ok=True)
    for i in sys.argv[1:]:
        p=i if '/' in i else f'fc/hd/{i}.jpg'; n=os.path.basename(p).split('.')[0]; d=S+f'fc/x2/{n}.png'
        if os.path.exists(d): continue
        f=cv2.imread(S+p); t=time.time(); g=sr(f); l=cv2.resize(f,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4).astype(np.float32); cv2.imwrite(d,np.clip(g*.58+l*.42,0,255).astype(np.uint8)); print(n,f.shape,round(time.time()-t,1),flush=True)
