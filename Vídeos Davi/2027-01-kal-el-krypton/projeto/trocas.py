# tiras das trocas de um video: trocas.py video saida t1 t2...
import cv2,sys,numpy as np
v,o,*ts=sys.argv[1:]; c=cv2.VideoCapture(v); ts=[float(x) for x in ts]; Z=list(range(-20,32,4)); G=np.zeros((len(ts)*190,len(Z)*190,3),'u1'); al={round(t*60)+z:(i,j,t,z) for i,t in enumerate(ts) for j,z in enumerate(Z)}; q=0
while q<=max(al) and c.grab():
    if q in al: i,j,t,z=al[q]; g=cv2.resize(c.retrieve()[1],(190,190)); cv2.putText(g,f'{t:.2f}{z:+d}',(3,14),0,.42,(0,255,255),1); G[i*190:i*190+190,j*190:j*190+190]=g
    q+=1
cv2.imwrite(o,G)
