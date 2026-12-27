"""amplia.py clipe : dobra a resolução dos quadros da fonte (Real-ESRGAN), misturado ao original pra não ficar plástico"""
import cv2,numpy as np,onnxruntime as o,sys,glob
k=sys.argv[1];s=o.InferenceSession('esr.onnx');nm=s.get_inputs()[0].name
for p in sorted(glob.glob(f's/{k}/[0-9][0-9][0-9].png')):
    x=cv2.imread(p);h,w=x.shape[:2]
    if w>1000:continue
    y=s.run(None,{nm:(x[...,::-1].astype(np.float32)/255).transpose(2,0,1)[None]})[0][0].transpose(1,2,0)[...,::-1]*255
    y=cv2.resize(y,(1296,1296*h//w),interpolation=3);cv2.imwrite(p,(y*.8+cv2.resize(x,(1296,1296*h//w),interpolation=2).astype(np.float32)*.2).clip(0,255).astype(np.uint8),[16,1])
print('ok')
