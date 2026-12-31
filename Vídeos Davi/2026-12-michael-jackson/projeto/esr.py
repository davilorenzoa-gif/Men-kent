import cv2,numpy as np,onnxruntime as ort,sys,time
so=ort.SessionOptions(); so.intra_op_num_threads=int(sys.argv[1]) if len(sys.argv)>1 and sys.argv[1].isdigit() else 4
M=ort.InferenceSession("../e4/esr.onnx",so); I=M.get_inputs()[0]
def sr(f): x=cv2.cvtColor(f,4).astype(np.float32).transpose(2,0,1)[None]/255; o=M.run(None,{I.name:x})[0][0].transpose(1,2,0); return cv2.cvtColor(np.uint8(np.clip(o,0,1)*255),4)
if __name__=="__main__":
    print(I.shape,I.type); L=[]
    for p,q,x in(("sc",1090,.42),("sc",920,.5),("e3",1130,.5),("e3",1010,.5),("th",490,.5),("th",1525,.5)):
        v=cv2.VideoCapture(f"pk/{p}.mp4"); v.set(1,q); f=v.read()[1]; X=int(np.clip(x*1080-432,0,216)); f=f[:,X:X+864]; t=time.time(); g=sr(cv2.resize(f,(576,720),interpolation=3)); print(p,q,g.shape,round(time.time()-t,1))
        L.append(np.hstack([cv2.resize(z,(480,600),interpolation=3) for z in(f,g)]))
    cv2.imwrite("sr.jpg",np.vstack([np.hstack(L[i:i+2]) for i in(0,2,4)]),[1,92])
