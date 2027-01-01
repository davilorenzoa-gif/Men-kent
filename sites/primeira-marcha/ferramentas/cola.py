import cv2,numpy as np,sys,json,os
os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import subprocess
def exr(p):  # opencv sem EXR: lê pelo Blender
    n=p[:-4]+'.npy'
    if not os.path.exists(n) or os.path.getmtime(n)<os.path.getmtime(p):
        subprocess.run(['blender','-b','--python-expr',f"import bpy,numpy as np;i=bpy.data.images.load('{os.path.abspath(p)}');w,h=i.size;a=np.empty(w*h*4,'f');i.pixels.foreach_get(a);np.save('{os.path.abspath(n)}',a.reshape(h,w,4)[::-1])"],capture_output=True)
    return np.load(n)
lin=lambda a:np.where(a<.04045,a/12.92,((a+.055)/1.055)**2.4)
srgb=lambda l:np.where(l<.0031308,l*12.92,1.055*np.maximum(l,1e-6)**(1/2.4)-.055)
K=json.load(open(sys.argv[1]));foto=cv2.imread(sys.argv[2])[...,::-1].astype('f')/255;W,H=K['tam'];B=K['caixa']
r=exr(K['sai']);r=cv2.resize(r,(B[2]-B[0],B[3]-B[1]),interpolation=cv2.INTER_CUBIC) if r.shape[1]!=B[2]-B[0] else r
L=np.zeros((H,W,4),'f');L[B[1]:B[3],B[0]:B[2]]=np.maximum(r,0);A=np.clip(L[...,3:],0,1);C=L[...,:3]*K.get('exp',1)
C=C*(C/(C+.06)*1.06)if K.get('contraste') else C
# curva de câmera compacta: segura o estouro
C=np.where(C<.6,C,.6+.4*(1-np.exp(-(C-.6)/.4)))
des=K.get('desfoque',.7);C=cv2.GaussianBlur(C,(0,0),des);A=cv2.GaussianBlur(A,(0,0),des);A=A[...,None] if A.ndim==2 else A
F=lin(foto);som=np.array(K.get('somb',[.03,.05,.09]))  # a sombra da foto não é preta: é azulada
A_s=1-(1-A)**K.get('fundo',1)
so=(C.max(2,keepdims=True)<.004)*A if 0 else 0
chao=F*(1-A_s)+F*A_s*som*(K.get('levanta',1))*np.exp(-C.sum(2,keepdims=True)*60);o=chao+C
if K.get('nevoa'):o=o*(1-K['nevoa']*(A))+np.array(K['cor_nevoa'])*K['nevoa']*A
rng=np.random.default_rng(3);s=srgb(np.clip(o,0,1));g=cv2.GaussianBlur(rng.normal(size=(H,W,3)).astype('f'),(0,0),.8)*K.get('grao',.02);s=s+g*A
cv2.imwrite(sys.argv[3],(np.clip(s,0,1)[...,::-1]*255).astype('u1'),[cv2.IMWRITE_JPEG_QUALITY,94])
