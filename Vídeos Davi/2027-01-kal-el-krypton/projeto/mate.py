import sys,os,cv2,numpy as np,onnxruntime as ort
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from inter import *
MA=f'{B}/ma{int(R*100)}'; os.makedirs(MA,exist_ok=True)
o=ort.SessionOptions(); o.intra_op_num_threads=2; s=ort.InferenceSession(f'{B}/rvm/rvm.onnx',o,providers=['CPUExecutionProvider'])
for alvo in sys.argv[1:]:
    L=sorted((f,p) for p,(i,f) in lista().items() if S[i]['n']==alvo and not(alvo=='fala' and f<608)); r=[np.zeros((1,1,1,1),'f4')]*4; c=0
    L=L[:12][::-1]+L
    for f,p in L:
        im=cv2.imread(p)[...,::-1].astype('f4').transpose(2,0,1)[None]/255
        q=s.run(None,dict(src=im,r1i=r[0],r2i=r[1],r3i=r[2],r4i=r[3],downsample_ratio=np.array([.4 if R==1 else .8],'f4'))); r=q[2:]
        cv2.imwrite(f"{MA}/{os.path.basename(p)[:-4]}.png",(q[1][0,0]*255).clip(0,255).astype(np.uint8)); c+=1
    print(alvo,c)
