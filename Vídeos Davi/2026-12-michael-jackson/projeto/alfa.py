import cv2,numpy as np,onnxruntime as ort
so=ort.SessionOptions(); so.intra_op_num_threads=3; M=ort.InferenceSession("../e3/mod/rvm.onnx",so); F=np.load("cl/diana.npy",mmap_mode="r"); r=[np.zeros((1,1,1,1),np.float32)]*4; A=[]
for i,f in enumerate(F):
    s=np.float32(cv2.cvtColor(np.uint8(np.clip(np.array(f)*1.25,0,255)),4)).transpose(2,0,1)[None]/255
    for _ in range(5 if i==0 else 1): o=M.run(None,{"src":s,"r1i":r[0],"r2i":r[1],"r3i":r[2],"r4i":r[3],"downsample_ratio":np.float32([.4])}); r=o[2:6]
    A.append(cv2.resize(o[1][0,0],(720,720),interpolation=3))
np.save("cl/diana_a.npy",np.float16(A)); print(len(A))
