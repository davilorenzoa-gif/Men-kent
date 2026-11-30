# Mapa de profundidade (Depth Anything V2 small, ONNX) pra cada foto: perto = branco.
import sys, os, numpy as np, onnxruntime as ort
from PIL import Image, ImageFilter
modelo=sys.argv[1]; arquivos=sys.argv[2:]
s=ort.InferenceSession(modelo,providers=["CPUExecutionProvider"]); nome=s.get_inputs()[0].name
for f in arquivos:
    im=Image.open(f).convert("RGB"); W,H=im.size; k=644/max(W,H)
    w,h=max(14,round(W*k/14)*14),max(14,round(H*k/14)*14)
    x=np.asarray(im.resize((w,h),Image.BICUBIC),dtype=np.float32)/255.
    x=(x-[0.485,0.456,0.406])/[0.229,0.224,0.225]; x=x.transpose(2,0,1)[None].astype(np.float32)
    d=s.run(None,{nome:x})[0].squeeze()
    d=(d-np.percentile(d,1))/(np.percentile(d,99)-np.percentile(d,1)+1e-6); d=np.clip(d,0,1)
    out=Image.fromarray((d*255).astype(np.uint8)).resize((min(W,1280),round(min(W,1280)*H/W)),Image.BICUBIC).filter(ImageFilter.GaussianBlur(2))
    p=os.path.splitext(f)[0]+".depth.png"; out.save(p); print("ok",p,out.size)
