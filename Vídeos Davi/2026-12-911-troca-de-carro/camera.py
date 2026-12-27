"""camera.py saida.png ref.mp4 nosso.mp4 : caminho da câmera (x, y, giro, zoom) acumulado, quadro a quadro. Salva .npy"""
import cv2,numpy as np,sys,os;sys.path.insert(0,os.path.dirname(os.path.realpath(__file__)))
from multiprocessing import Pool
def cam(p):
    v=cv2.VideoCapture(p);a=None;R=[]
    while 1:
        k,x=v.read()
        if not k:break
        g=cv2.cvtColor(cv2.resize(x,(540,960),interpolation=3),6)
        if a is not None:
            q=cv2.goodFeaturesToTrack(a,500,.005,9);M=None
            if q is not None and len(q)>8:
                o,s,_=cv2.calcOpticalFlowPyrLK(a,g,q,None,winSize=(25,25),maxLevel=4);s=s[:,0]>0
                if s.sum()>8:M,i=cv2.estimateAffinePartial2D(q[s],o[s],ransacReprojThreshold=1.5)
            if M is None:R.append([0,0,0,0,0])
            else:
                c=M@[270,480,1];R.append([(c[0]-270)*2,(c[1]-480)*2,np.degrees(np.arctan2(M[1,0],M[0,0])),np.log(np.hypot(M[0,0],M[1,0]))*100,i.mean()])
        a=g
    return np.array(R)
if __name__=='__main__':
    with Pool(2) as P:A=P.map(cam,sys.argv[2:4])
    print([len(x) for x in A]);A=[np.pad(x[:1199],((0,1199-len(x[:1199])),(0,0))) for x in A]
    np.save(sys.argv[1]+'.npy',np.array(A))
    from grafico import desenha;desenha(A,sys.argv[1])
