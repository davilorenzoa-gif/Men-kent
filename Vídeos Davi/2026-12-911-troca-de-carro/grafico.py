"""velocidade da câmera (x, y, giro, zoom) por quadro: azul = referência, vermelho = nosso"""
import cv2,numpy as np
def desenha(A,o):
    R=[]
    for i,(n,l) in enumerate((('x px/q',30),('y',30),('giro',1.),('zoom %',3.))):
        z=np.full((330,2460,3),255,np.uint8)
        for t in range(0,600,20):cv2.line(z,(30+t*4,0),(30+t*4,330),(225,225,225),1);cv2.putText(z,str(t),(32+t*4,325),0,.4,(90,90,90),1)
        cv2.line(z,(30,165),(2430,165),(160,160,160),1);cv2.putText(z,f'{n} +-{l}',(34,16),0,.5,(0,0,0),1)
        for d,c in list(zip(A,((200,90,0),(40,40,220))))[::-1]:cv2.polylines(z,[np.int32(np.c_[30+np.arange(len(d))*2,165-np.clip(d[:,i]/l,-1,1)*155])],False,c,2,cv2.LINE_AA)
        R.append(z)
    cv2.imwrite(o,np.vstack(R))
