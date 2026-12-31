import onnxruntime as ort,cv2,numpy as np,glob,os,sys
so=ort.SessionOptions(); so.intra_op_num_threads=4; s=ort.InferenceSession("mod/biref.onnx",so); n=s.get_inputs()[0].name; k,j=sys.argv[1],int(sys.argv[2]); os.makedirs(f"mt/{k}",exist_ok=True)
for f in sorted(glob.glob(f"cl/{k}/*.jpg"))[1::2]:
    if os.path.exists(f"mt/{k}/"+os.path.basename(f)[:-3]+"png"): continue
    x=(cv2.resize(cv2.imread(f),(1024,1024))[...,::-1]/255.-[.485,.456,.406])/[.229,.224,.225]; m=s.run(None,{n:x.transpose(2,0,1)[None].astype(np.float32)})[-1][0,0]
    if m.min()<0 or m.max()>1: m=1/(1+np.exp(-m))
    cv2.imwrite(f"mt/{k}/"+os.path.basename(f)[:-3]+"png",np.uint8(m*255))
