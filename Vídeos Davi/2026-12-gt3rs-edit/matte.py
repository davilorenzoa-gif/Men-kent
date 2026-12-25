import cv2,sys,numpy as np,onnxruntime as ort,os
o=ort.SessionOptions();o.intra_op_num_threads=1
s=ort.InferenceSession('bgr/medium.onnx',o)
for a in sys.stdin.read().split():
    f=f'mt/{int(a):05d}.png'
    if os.path.exists(f): continue
    im=cv2.imread(f'fr/{int(a):05d}.jpg')[:,:,::-1]
    x=cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32)/255-.5
    m=s.run(['output'],{'input':x.transpose(2,0,1)[None]})[0][0,0]
    m=np.clip((m-m.min())/(m.max()-m.min()+1e-6),0,1)
    cv2.imwrite(f,(m*255).astype(np.uint8))
