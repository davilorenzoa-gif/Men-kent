import cv2,numpy as np,onnxruntime as ort
s=ort.InferenceSession('dav2.onnx',providers=['CPUExecutionProvider']);n=s.get_inputs()[0].name
for k,f in dict(noite='g13.jpg',vale='g1.jpg',nuvem='g18.jpg',curva='p25.png',mirante='p17.png').items():
    a=cv2.imread(f);h,w=a.shape[:2];H=14*round(518/14);Wd=14*round(518*w/h/14);i=cv2.resize(a,(Wd,H),interpolation=cv2.INTER_AREA)[...,::-1]/255.;i=((i-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype('f')
    d=s.run(None,{n:i})[0][0];d=(d-np.percentile(d,1))/(np.percentile(d,99)-np.percentile(d,1));d=np.clip(d,0,1);cv2.imwrite(f'd-{k}.png',(cv2.resize(d,(w//3,h//3),interpolation=cv2.INTER_CUBIC)*255).clip(0,255).astype('u1'))
