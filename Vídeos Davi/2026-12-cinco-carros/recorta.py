import sys,cv2,numpy as np,onnxruntime as ort
o=ort.SessionOptions();o.intra_op_num_threads=4;s=ort.InferenceSession('../bgr/medium.onnx',o)
for k in sys.argv[1:]:
    a=cv2.imread(f'u/{k}.png');x=cv2.resize(a[...,::-1],(1024,1024),interpolation=3).astype(np.float32)/255-.5;m=s.run(['output'],{'input':x.transpose(2,0,1)[None]})[0][0,0];m=np.clip((m-m.min())/(np.ptp(m)+1e-6),0,1);m=cv2.resize(m,(a.shape[1],a.shape[0]),interpolation=2)
    g=cv2.cvtColor(a,6).astype(np.float32)/255;B=lambda v:cv2.blur(v,(17,17));mg,mm=B(g),B(m);A=(B(g*m)-mg*mm)/(B(g*g)-mg*mg+2e-4);b=mm-A*mg;r=B(A)*g+B(b);m=np.clip((r-.08)/.84,0,1);cv2.imwrite(f'u/{k}_m.png',m*255);print(k,a.shape)
