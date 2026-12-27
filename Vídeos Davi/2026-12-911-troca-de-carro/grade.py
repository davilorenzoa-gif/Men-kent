"""quadros do meio de cada clipe, 540 px, com régua a cada 100 px (coordenadas de 1080)"""
import cv2,sys,numpy as np
O=[]
for k in sys.argv[2:]:
    n,_,q=k.partition(':');im=cv2.imread(f'c/{n}/{q}.jpg') if q else cv2.imread(f's/{n}/000.png');im=cv2.resize(im,(540,960),interpolation=3)
    for i in range(0,1920,100):
        cv2.line(im,(0,i//2),(540,i//2),(0,255,255) if i%500==0 else (0,130,130),1);cv2.putText(im,str(i),(2,i//2-2),0,.38,(0,255,0),1)
        if i<1080:cv2.line(im,(i//2,0),(i//2,960),(0,255,255) if i%500==0 else (0,130,130),1)
    cv2.putText(im,k,(150,30),0,.8,(0,0,255),2);O.append(im)
while len(O)%4:O.append(O[0]*0)
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(O[i:i+4]) for i in range(0,len(O),4)]),[1,85])
