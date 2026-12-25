import cv2,numpy as np,onnxruntime as ort
s=ort.InferenceSession('../bgr/medium.onnx');d=ort.InferenceSession('m/dav2.onnx')
R=[]
for k in(27,79,124,170,220,289):
    im=cv2.imread(f'up/{k:05d}.jpg');s0=cv2.imread(f'a/{k:05d}.jpg')[:,:,::-1]
    x=cv2.resize(s0,(1024,1024)).astype(np.float32)/255-.5
    m=s.run(['output'],{'input':x.transpose(2,0,1)[None]})[0][0,0];m=np.clip((m-m.min())/(np.ptp(m)+1e-6),0,1)
    x=((cv2.resize(im[:,:,::-1],(1246,700),interpolation=cv2.INTER_AREA)/255-[.485,.456,.406])/[.229,.224,.225]).astype(np.float32)
    z=d.run(None,{d.get_inputs()[0].name:x.transpose(2,0,1)[None]})[0].squeeze()
    np.savez_compressed(f'g_{k}.npz',m=m.astype(np.float16),d=z)
    mm=cv2.resize(m,(640,360))[...,None];zz=cv2.resize((z-z.min())/np.ptp(z),(640,360))[...,None]*np.ones(3)*255
    q=cv2.resize(im,(640,360));R.append(np.hstack([q,q*mm,zz]))
cv2.imwrite('g.jpg',np.vstack(R))
