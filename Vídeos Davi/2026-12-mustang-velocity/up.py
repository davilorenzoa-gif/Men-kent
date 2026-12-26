import cv2,sys,os,numpy as np,onnxruntime as ort
o=ort.SessionOptions();o.intra_op_num_threads=1;S=ort.InferenceSession('esr.onnx',o);nm=S.get_inputs()[0].name;Q=1.5
def up(a):
    h,w=a.shape[:2];R=np.zeros((h*4,w*4,3),np.float32);t=232;p=12;b=cv2.copyMakeBorder(a,p,p+t,p,p+t,4)
    for y in range(0,h,t):
        for x in range(0,w,t):
            r=S.run(None,{nm:(b[y:y+t+2*p,x:x+t+2*p][...,::-1].astype(np.float32)/255).transpose(2,0,1)[None]})[0][0].transpose(1,2,0)[p*4:(p+t)*4,p*4:(p+t)*4,::-1];hh,ww=min(t*4,h*4-y*4),min(t*4,w*4-x*4);R[y*4:y*4+hh,x*4:x*4+ww]=r[:hh,:ww]
    return R.clip(0,1)*255
for f in sys.argv[1:]:
    n=os.path.basename(f)[:-4];g=f'k/u/{n}.jpg'
    if os.path.exists(g):continue
    a=cv2.imread(f);m=cv2.imread(f'k/k/{n}.png',0)
    if m is None:continue
    ys,xs=np.where(m>90)
    y0,y1,x0,x1=(int(ys.min()),int(ys.max()),int(xs.min()),int(xs.max())) if len(ys)>5000 else (500,1300,0,1080)
    if n[:2]=='06':y0,y1,x0,x1=850,1500,0,1080
    y0,y1=max(0,y0-60),min(1920,y1+60);x0,x1=max(0,x0-60),min(1080,x1+60)
    b=cv2.resize(a,None,fx=Q,fy=Q,interpolation=2).astype(np.float32);e=.6;u=up(cv2.resize(a[y0:y1,x0:x1],None,fx=e,fy=e,interpolation=3))
    Y,X=int(y0*Q),int(x0*Q);l=b[Y:int(y1*Q),X:int(x1*Q)];hh,ww=l.shape[:2];u=cv2.resize(u,(ww,hh),interpolation=3)
    wy=np.minimum(np.arange(hh),np.arange(hh)[::-1]);wx=np.minimum(np.arange(ww)+(9e9 if x0==0 else 0),np.arange(ww)[::-1]+(9e9 if x1==1080 else 0))
    w=(np.clip(wy/60,0,1)[:,None]*np.clip(wx/60,0,1)[None])[...,None]*.75;l[:]=l*(1-w)+u*w
    cv2.imwrite(g,b.clip(0,255).astype(np.uint8),[1,95])
