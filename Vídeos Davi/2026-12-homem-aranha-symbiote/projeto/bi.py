import cv2,numpy as np,onnxruntime as ort,os
o=ort.SessionOptions(); o.intra_op_num_threads=4; s=ort.InferenceSession("mod/biref.onnx",o,providers=["CPUExecutionProvider"]); i0=s.get_inputs()[0]; print(i0.shape,i0.type,flush=True)
os.makedirs("mb/B7",exist_ok=True); n=i0.shape[2] if isinstance(i0.shape[2],int) else 1024
for i in range(6,33):
    a=cv2.imread(f"cl/B7/{i:03d}.jpg"); a=np.uint8(255*(a/255.)**.55)[...,::-1]
    x=((cv2.resize(a,(n,n))/255.-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float16 if "16" in i0.type else np.float32)
    y=np.array(s.run(None,{i0.name:x})[-1]).squeeze().astype(np.float32); y=1/(1+np.exp(-y)) if y.min()<-.01 or y.max()>1.01 else y
    cv2.imwrite(f"mb/B7/{i:03d}.png",cv2.resize(np.uint8(255*y),(1080,1080))); print(i,flush=True)
