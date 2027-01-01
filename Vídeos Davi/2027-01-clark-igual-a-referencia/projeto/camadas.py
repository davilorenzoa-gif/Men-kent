# camadas.py : pessoa (com a faixa da borda andando junto) e fundo sem a pessoa, a partir da captura (k=1 ou 2)
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
import cv2,numpy as np,os,functools
S='/tmp/claude-0/s/511899159780/scratchpad/'
def enche(x,w):
    """preenche onde w=0: piramide puxa-empurra (liso, sem grade)"""
    P=[(x.astype(np.float32)*w[...,None],w.astype(np.float32))]
    while min(P[-1][1].shape)>6: a,b=P[-1]; P.append((cv2.pyrDown(a),cv2.pyrDown(b)))
    o=P[-1][0]/np.maximum(P[-1][1],1e-4)[...,None]
    for a,b in P[-2::-1]: u=cv2.pyrUp(o,dstsize=(b.shape[1],b.shape[0])); m=np.clip(b*5,0,1)[...,None]; o=(a/np.maximum(b,1e-4)[...,None])*m+u*(1-m)
    return o
def img(i,k): return cv2.imread(S+(f'fc/hd/{i}.jpg' if k==1 else f'fc/x2/{i}.png'))
def alfa(i,k):
    a=cv2.imread(S+f'fc/mt/{i}.png',0); return (cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC) if k>1 else a).astype(np.float32)/255
def dist(a,k): return cv2.distanceTransform((a<.35).astype(np.uint8),cv2.DIST_L2,5)/k
def sm(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def faz(i,viz=(),k=1,refaz=False):
    d=S+f'fc/cm/{i}_{k}'; 
    if os.path.exists(d+'_F.png') and not refaz: return
    os.makedirs(S+'fc/cm',exist_ok=True); x=img(i,k).astype(np.float32); a=alfa(i,k); D=dist(a,k); A=np.maximum(a,1-sm(D,2,8)); w=sm(D,7,12); n=x*w[...,None]; s=w.copy()
    for j in viz: Dj=dist(alfa(j,k),k); wj=.015*sm(Dj,20,30); n+=img(j,k)*wj[...,None]; s+=wj
    val=(s>.010).astype(np.float32); B=n/np.maximum(s,1e-4)[...,None]; B=enche(B,cv2.erode(val,np.ones((3,3),np.uint8)))
    cv2.imwrite(d+'_F.png',np.clip(x,0,255).astype(np.uint8)); cv2.imwrite(d+'_B.png',np.clip(B,0,255).astype(np.uint8)); cv2.imwrite(d+'_A.png',(np.clip(A,0,1)*255).astype(np.uint8))
@functools.lru_cache(6)
def cam(i,k): d=S+f'fc/cm/{i}_{k}'; return cv2.imread(d+'_F.png'),cv2.imread(d+'_B.png'),cv2.imread(d+'_A.png',0)
if __name__=='__main__':
    k=int(sys.argv[1]); G=sys.argv[2].split(','); viz='viz' in sys.argv; re='refaz' in sys.argv
    for i in G: faz(i,[j for j in sorted(G,key=lambda z:abs(int(z)-int(i))) if j!=i] if viz else [],k,re); print(i,flush=True)
