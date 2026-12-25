import cv2,sys,numpy as np,onnxruntime as ort
o=ort.SessionOptions();o.intra_op_num_threads=1;s=ort.InferenceSession('../bgr/medium.onnx',o)
for n in [int(x) for x in open('lista.txt')][int(sys.argv[1])::4]:
    im=cv2.rotate(cv2.imread(f'a/{n:05d}.jpg'),cv2.ROTATE_180);x=cv2.resize(im[:,:,::-1],(1024,1024),interpolation=3).astype(np.float32)/255-.5
    m=s.run(['output'],{'input':x.transpose(2,0,1)[None]})[0][0,0];m=(m-m.min())/(m.max()-m.min());cv2.imwrite(f'mt/{n:05d}.png',(cv2.resize(m,(960,540)).clip(0,1)*255).astype('uint8'))
