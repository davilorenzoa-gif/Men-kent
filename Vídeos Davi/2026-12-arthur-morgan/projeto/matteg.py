import onnxruntime as ort,cv2,numpy as np,glob,os,sys
from plano import P
so=ort.SessionOptions(); so.intra_op_num_threads=1
s=ort.InferenceSession("mod/rvm.onnx",so,providers=["CPUExecutionProvider"])
for k in sys.argv[1:]:
    os.makedirs(f"mt/{k}",exist_ok=True); r=[np.zeros((1,1,1,1),np.float32)]*4; F=sorted(glob.glob(f"cl/{k}/*.jpg"))
    for f in [F[0]]*3+F:
        a=np.uint8(255*(cv2.imread(f)/255.)**.55); b=cv2.resize(a,(720,int(720*a.shape[0]/a.shape[1])),interpolation=3)
        x=(b[...,::-1].astype(np.float32)/255).transpose(2,0,1)[None]
        o=s.run(None,{"src":x,"r1i":r[0],"r2i":r[1],"r3i":r[2],"r4i":r[3],"downsample_ratio":np.array([.45],np.float32)}); r=o[2:]
        cv2.imwrite(f"mt/{k}/"+os.path.basename(f)[:-3]+"png",np.uint8(o[1][0,0]*255))
