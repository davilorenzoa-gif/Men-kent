import cv2,sys,os,numpy as np,onnxruntime as ort
# amplia 2x só a faixa que interessa: up.py clipe y0 y1 quadros...
o=ort.SessionOptions();o.intra_op_num_threads=1;S=ort.InferenceSession('esr.onnx',o);n=S.get_inputs()[0].name;k,y0,y1,x0,x1=sys.argv[1],*map(int,sys.argv[2:6]);os.makedirs(f'h/u/{k}',exist_ok=True)
def up(a):
    h,w=a.shape[:2];R=np.zeros((h*4,w*4,3),np.float32);t=232;p=12;b=cv2.copyMakeBorder(a,p,p+t,p,p+t,4)
    for y in range(0,h,t):
        for x in range(0,w,t):
            r=S.run(None,{n:(b[y:y+t+2*p,x:x+t+2*p][...,::-1].astype(np.float32)/255).transpose(2,0,1)[None]})[0][0].transpose(1,2,0)[p*4:(p+t)*4,p*4:(p+t)*4,::-1];hh,ww=min(t*4,h*4-y*4),min(t*4,w*4-x*4);R[y*4:y*4+hh,x*4:x*4+ww]=r[:hh,:ww]
    return R.clip(0,1)*255
for f in sys.argv[6:]:
    g=f'h/u/{k}/{f}.jpg'
    if os.path.exists(g):continue
    a=cv2.imread(f'h/s/{k}/{f}.png');q=1.5;b=cv2.resize(a,None,fx=q,fy=q,interpolation=2).astype(np.float32);c=a[y0:y1,x0:x1];e=.62;u=up(cv2.resize(c,None,fx=e,fy=e,interpolation=3))
    Y,X=int(y0*q),int(x0*q);hh,ww=int((y1-y0)*q),int((x1-x0)*q);u=cv2.resize(u,(ww,hh),interpolation=3);l=b[Y:Y+hh,X:X+ww]
    wy=np.minimum(np.arange(hh)+(9e9 if y0==0 else 0),np.arange(hh)[::-1]);wx=np.minimum(np.arange(ww)+(9e9 if x0==0 else 0),np.arange(ww)[::-1]+(9e9 if x1>=1080 else 0));w=(np.clip(wy/45,0,1)[:,None]*np.clip(wx/45,0,1)[None])[...,None]*.75
    b[Y:Y+hh,X:X+ww]=l*(1-w)+u*w;cv2.imwrite(g,b.clip(0,255).astype(np.uint8),[1,96])
