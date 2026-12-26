import cv2,sys,numpy as np,onnxruntime as ort,os
o=ort.SessionOptions();o.intra_op_num_threads=1;s=ort.InferenceSession('bgr/medium.onnx',o)
for f in sys.argv[1:]:
    g=f.replace('k/s/','k/k/')
    if os.path.exists(g):continue
    a=cv2.imread(f);H,W=a.shape[:2];y0,y1=(int(H*.18),int(H*.88));c=a[y0:y1];x=cv2.resize(c[...,::-1],(1024,1024),interpolation=3).astype(np.float32)/255-.5
    m=s.run(['output'],{'input':x.transpose(2,0,1)[None]})[0][0,0];m=np.clip((m-m.min())/(np.ptp(m)+1e-6),0,1);m=cv2.resize(m,(W,y1-y0),interpolation=2);z=np.zeros((H,W),np.uint8);z[y0:y1]=(m*255).clip(0,255);cv2.imwrite(g,z,[1,1])
