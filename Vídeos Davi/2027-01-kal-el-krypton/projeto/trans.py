# mede: fracao do plano em que a imagem se move forte, na parte agitada (dele x nosso)
import cv2,sys,numpy as np
for p,a,b in [x.split(':') for x in sys.argv[1:]]:
    v=cv2.VideoCapture(p);fps=v.get(5);F=[]
    while 1:
        ok,f=v.read()
        if not ok:break
        F.append(cv2.GaussianBlur(cv2.resize(cv2.cvtColor(f,6),(120,120),interpolation=3),(0,0),1).astype('f4')); 
    F=np.array(F[int(float(a)*fps):int(float(b)*fps)]); st=max(1,round(fps/30)); F=F[::st]
    nit=np.array([cv2.Laplacian(f,cv2.CV_32F).std()/(f.std()+8) for f in F]); d=np.abs(np.diff(F,axis=0)).mean((1,2))
    print(p[-30:],'mov medio',d.mean().round(1),'| quadros com mov>6:',round((d>6).mean()*100),'% >12:',round((d>12).mean()*100),'% | borrados (<60% da nitidez tipica):',round((nit<.6*np.percentile(nit,80)).mean()*100),'%','| luz oscila',np.abs(np.diff(F.mean((1,2)))).mean().round(1))
