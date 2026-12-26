import sys,cv2,numpy as np,onnxruntime as ort
o=ort.SessionOptions();o.intra_op_num_threads=2;S=ort.InferenceSession('../esr.onnx',o);n=S.get_inputs()[0]
print(n.name,n.shape)
def up(a):
    h,w=a.shape[:2];R=np.zeros((h*4,w*4,3),np.float32);t=232;p=12;b=cv2.copyMakeBorder(a,p,p+t,p,p+t,4)
    for y in range(0,h,t):
        for x in range(0,w,t):
            q=b[y:y+t+2*p,x:x+t+2*p][...,::-1].astype(np.float32)/255;r=S.run(None,{n.name:q.transpose(2,0,1)[None]})[0][0].transpose(1,2,0)[...,::-1];r=r[p*4:(p+t)*4,p*4:(p+t)*4];hh,ww=min(t*4,h*4-y*4),min(t*4,w*4-x*4);R[y*4:y*4+hh,x*4:x*4+ww]=r[:hh,:ww]
    return R.clip(0,1)*255
for k in sys.argv[1:]:
    a=cv2.imread(f'o/{k}.png');u=up(a);l=cv2.resize(a,None,fx=4,fy=4,interpolation=2);u=u*.72+l*.28;cv2.imwrite(f'u/{k}.png',cv2.resize(u,None,fx=.625,fy=.625,interpolation=3).clip(0,255).astype(np.uint8));print(k,flush=True)
