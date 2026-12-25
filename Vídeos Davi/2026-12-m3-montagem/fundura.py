"""mapa de profundidade das fotos (Depth Anything V2 Small, Apache 2.0): dep/<plano>.png, 16 bits, 1 = perto"""
import cv2,numpy as np,onnxruntime as ort,os
s=ort.InferenceSession('dep/m.onnx')
for n in('perto','frente','tras3','lant','tras','farol','emb'):
    p=f'up/{n}.jpg' if os.path.exists(f'up/{n}.jpg') else f'ui/{n}.png';im=cv2.imread(p);h,w=im.shape[:2];k=700/max(h,w);H,W=[int(round(v*k/14))*14 for v in(h,w)]
    x=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA)[...,::-1].astype(np.float32)/255;x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)
    d=s.run(None,{s.get_inputs()[0].name:x})[0].squeeze();a,b=np.percentile(d,[1,99]);d=np.clip((d-a)/(b-a),0,1).astype(np.float32)
    d=cv2.resize(d,(w*1080//min(w,h)//2,h*1080//min(w,h)//2),interpolation=cv2.INTER_CUBIC);d=cv2.dilate(d,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)));d=cv2.GaussianBlur(d,(0,0),5);cv2.imwrite(f'dep/{n}.png',(np.clip(d,0,1)*65535).astype(np.uint16));print(n,im.shape,d.shape)
