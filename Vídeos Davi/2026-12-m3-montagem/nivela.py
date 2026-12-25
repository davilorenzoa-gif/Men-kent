"""tira o pulso de nitidez da compressão: junta cada quadro com os vizinhos alinhados (fluxo ótico) e iguala o detalhe. f/W -> f/Wn"""
import cv2,numpy as np,os,sys
f32=np.float32;os.makedirs('f/Wn',exist_ok=True);cv2.setNumThreads(1)
a,b=map(int,sys.argv[1:3]);I={i:cv2.imread(f'f/W/{i:04d}.jpg') for i in range(a,b+1)};g={i:cv2.cvtColor(v,6) for i,v in I.items()};h,w=g[a].shape;Y,X=np.mgrid[0:h,0:w].astype(f32);D=cv2.DISOpticalFlow_create(2);O={}
for i in I:
    s=I[i].astype(f32);n=np.ones((h,w,1),f32)
    for j in(i-2,i-1,i+1,i+2):
        if j not in I:continue
        F=D.calc(g[i],g[j],None);v=cv2.remap(I[j],X+F[...,0],Y+F[...,1],cv2.INTER_CUBIC).astype(f32);e=cv2.GaussianBlur(np.abs(v-I[i]).mean(2),(0,0),2);k=np.exp(-(e/9)**2)[...,None];s+=v*k;n+=k
    O[i]=s/n
det=lambda o:cv2.Laplacian(cv2.GaussianBlur(o@f32([.11,.59,.3]),(0,0),.6),5).std()
d={i:det(O[i]) for i in O};t=np.array(list(O));p=np.polyfit(t-a,[d[i] for i in t],2)
for i in O:
    alvo=1.18*np.polyval(p,i-a);k=0.;H=O[i]-cv2.GaussianBlur(O[i],(0,0),1.2);lo,hi=-.6,2.5
    for _ in range(9):
        k=(lo+hi)/2
        if det(O[i]+k*H)<alvo:lo=k
        else:hi=k
    cv2.imwrite(f'f/Wn/{i:04d}.png',np.clip(O[i]+k*H,0,255).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,1])
s=np.array([cv2.Laplacian(cv2.imread(f'f/Wn/{i:04d}.png',0),5).std() for i in O]);print(a,'pulsa %.1f%%'%(100*np.abs(s[1:-1]-(s[:-2]+s[2:])/2).mean()/s.mean()))
